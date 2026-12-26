export default {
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
/* == drf-views-routers == */
'drf-views-routers': [
  ["m", "In which order does DRF check a request before your method runs?", ["Limit, right, login, format","Format, login, right, limit","Right, login, limit, format","The order is random"], 1, "`initial()` does this. Only then `get` or `post` is called."],
  ["m", "What does `request.data` contain in an `APIView`?", ["The parsed body, whether JSON or a form","Only values from the address","The raw bytes","The checked values of the serializer"], 0, "Values from the address are in `request.query_params`."],
  ["m", "Where do you set the user when a booking is created in a generic view?", ["In `create()`, copied from the source code of DRF","In `get_queryset()`","In `perform_create()`, by `serializer.save(customer=self.request.user)`","In `get_serializer_class()`"], 2, "The small hook. Checks, status and headers stay as they are."],
  ["m", "Why should a method never return `self.queryset` directly?", ["It is `None`","It is slower","It contains deleted rows","Its result would be stored and used for all later requests"], 3, "`get_queryset` calls `.all()` and so gets a fresh one for each request."],
  ["m", "What does a router do?", ["It checks the rights","It makes addresses and names from the actions of a ViewSet","It distributes requests to several servers","It writes the documentation"], 1, "It calls `as_view` with a dict from method to action."],
  ["m", "When does `router.register` need a `basename`?", ["When the ViewSet has no attribute `queryset`","Always","When there is more than one action","With `DefaultRouter` only"], 0, "Otherwise the name is derived from the model of the queryset."],
  ["m", "Which danger lies in a `ModelViewSet`?", ["It has no pagination","It cannot check rights","It also offers PUT, PATCH and DELETE","It works only with SQLite"], 2, "Put together only what is needed from mixins, or limit `http_method_names`."],
  ["m", "Which decorator gives `/bookings/7/cancel/`?", ["`@api_view([\"POST\"])`","`@action(detail=False)`","`@router.post(\"cancel\")`","`@action(detail=True, methods=[\"post\"])`"], 3, "`detail=True` stands for one object, `False` for the collection."],
  ["m", "Why `self.get_object()` and not `Booking.objects.get(pk=pk)`?", ["It is shorter","It goes through `get_queryset` and checks the rights on the object","It locks the row","It needs no query"], 1, "Otherwise the action is open for foreign bookings."],
  ["m", "What is the default of `DEFAULT_PERMISSION_CLASSES`?", ["`AllowAny`","`IsAuthenticated`","`IsAdminUser`","`DjangoModelPermissions`"], 0, "Without a setting of your own the API is public."],
  ["m", "Why name `ordering_fields`?", ["Otherwise sorting is not possible","Because of the alphabet","Otherwise clients may sort by every readable field, also without an index","So that the order is random"], 2, "The filter takes all fields of the serializer by default."],
  ["m", "What is dangerous about `filter(**request.query_params.dict())`?", ["It is slow","It works only for texts","It changes the data","A client can filter by any relation, for instance by the beginning of a password hash"], 3, "From the number of results the secret can be read letter by letter."],
  ["m", "Why is page 5,000 slow with `PageNumberPagination`?", ["The JSON is larger","The database reads all rows before it and throws them away","The serializer runs 5,000 times","The router looks for the page"], 1, "`OFFSET` counts, it does not jump."],
  ["m", "What does `CursorPagination` not offer?", ["A total and a jump to page 17","A link to the next page","A fixed size","A link back"], 0, "It continues behind the last value, so it does not know which page this is."],
  ["m", "Which order does `CursorPagination` need?", ["None","By the primary key only","A fixed one without equal values, for example `(\"-starts\", \"id\")`","A random one"], 2, "With equal values rows would be skipped or shown twice."],
  ["m", "Which answer does a throttle give when the limit is reached?", ["403","503","400","429, with `Retry-After`"], 3, "The header tells how many seconds the client should wait."],
  ["m", "Why does a throttle need a shared cache such as Redis?", ["Because of the speed","Otherwise each process counts for itself","Because it stores passwords","Because DRF demands it"], 1, "`LocMemCache` belongs to one process, so with four workers four times as much gets through."],
  ["m", "What is the `EXCEPTION_HANDLER` good for?", ["All errors get one shape, and exceptions of services become the right status","It prevents exceptions","It repeats failed requests","It writes the log only"], 0, "If it returns `None`, the exception goes on and becomes a 500."],
  ["m", "When is a plain `APIView` better than a ViewSet?", ["For a list with filters","When the model has many fields","For a process such as “book and pay” that looks like no table","Never"], 2, "From top to bottom: check, call the service, answer."],
  ["m", "What do you forget most easily with `client.post(url, data)` in a test?", ["The status","The transaction","`reverse()`","`format=\"json\"`"], 3, "By default a form is sent, and it has no nested lists."],
  ["o", `class View:
    def create(self, data): return self.perform_create(dict(data)) or 201
    def perform_create(self, data): saved.append(data)
class Mine(View):
    def perform_create(self, data): saved.append({**data, "by": "ada"})
saved = []
print(View().create({"x": 1}), Mine().create({"x": 2}), saved)`, ["201 None [{'x': 1}, {'x': 2, 'by': 'ada'}]","201 201 [{'x': 1}, {'x': 2, 'by': 'ada'}]","201 201 [{'x': 1}, {'x': 2}]","None None [{'x': 1, 'by': 'ada'}, {'x': 2, 'by': 'ada'}]"], 1, "Only the small hook is replaced, the frame around it stays."],
  ["o", `rows = [9, 8, 7, 6, 5, 4]
def number(p): return rows[(p - 1) * 2:p * 2]
def cursor(after): return [r for r in rows if r < after][:2]
a = number(1)
rows.insert(0, 10)
print(a, number(2), cursor(a[-1]))`, ["[9, 8] [7, 6] [7, 6]","[9, 8] [8, 7] [8, 7]","[9, 8] [8, 7] [7, 6]","[10, 9] [8, 7] [7, 6]"], 2, "With numbers everything shifts by one, and 8 appears twice. The cursor continues behind 8."],
  ["o", `class V:
    queryset = None
    def __init__(self, action): self.action = action
    @classmethod
    def as_view(cls, actions):
        return lambda m: getattr(cls(actions[m]), actions[m])() if m in actions else 405
    def list(self): return "list as " + self.action
    def create(self): return "create"
v = V.as_view({"get": "list"})
print(v("get"), "|", v("post"))`, ["list as list | 405","list as get | create","list as list | create","list | 405"], 0, "Only what is connected can be reached. Everything else gives 405."],
  ["o", `def allowed(times, now, n=3, window=60):
    recent = [t for t in times if t > now - window]
    return len(recent) < n
print(allowed([0, 10, 20], 59), allowed([0, 10, 20], 60), allowed([0, 10, 20], 71), allowed([], 0))`, ["False False True True","True True True True","False True False True","False True True True"], 3, "At 60 the request of second 0 falls out of the window, so there is room again."],
  ["o", `def handler(e):
    known = {"NotFound": 404, "ParseError": 400}
    return known.get(type(e).__name__)
class NotFound(Exception): pass
def dispatch(f):
    try: return f()
    except Exception as e:
        status = handler(e)
        if status is None: return "500 " + type(e).__name__
        return status
def a(): raise NotFound()
def b(): return 1 / 0
print(dispatch(a), dispatch(b), dispatch(lambda: 200))`, ["404 404 200","404 500 ZeroDivisionError 200","404 400 200","500 NotFound 500 ZeroDivisionError 200"], 1, "What the handler does not know remains a real error and must be seen."],
  ["o", `size, max_size = "1000", 50
def page_size(raw, default=20):
    try: n = int(raw)
    except (TypeError, ValueError): return default
    return min(n, max_size) if n > 0 else default
print(page_size("1000"), page_size("abc"), page_size("-5"), page_size(None), page_size("7"))`, ["1000 20 20 20 7","50 50 50 20 7","50 20 20 20 7","50 20 1 20 7"], 2, "Too much is cut off, nonsense falls back to the default."],
  ["o", `import re
def match(path):
    for pattern, name in [(r"/shows/", "list"), (r"/shows/next/", "next"), (r"/shows/(?P<pk>[^/.]+)/", "detail")]:
        if m := re.fullmatch(pattern, path): return name, m.groupdict()
    return 404
print(match("/shows/next/"), match("/shows/7/"), match("/shows/7"))`, ["('next', {}) ('detail', {'pk': '7'}) 404","('detail', {'pk': 'next'}) ('detail', {'pk': '7'}) 404","('next', {}) ('detail', {'pk': 7}) ('detail', {'pk': 7})","('next', {}) ('detail', {'pk': '7'}) ('detail', {'pk': '7'})"], 0, "That is why the router puts `next/` before `{pk}/`. The slash at the end belongs to the address."],
  ["o", `import django
from django.conf import settings
settings.configure(INSTALLED_APPS=["rest_framework"]); django.setup()
from rest_framework import mixins, viewsets
from rest_framework.routers import SimpleRouter
class A(viewsets.ReadOnlyModelViewSet): pass
class B(mixins.CreateModelMixin, viewsets.GenericViewSet): pass
def urls(cls): r = SimpleRouter(); r.register("x", cls, basename="x"); return [(u.name, sorted(u.callback.actions)) for u in r.urls]
print(urls(A), urls(B))`, ["[('x-list', ['get']), ('x-detail', ['get'])] [('x-list', ['get', 'post'])]","[('x-list', ['get', 'post']), ('x-detail', ['delete', 'get'])] [('x-list', ['post'])]","[('x-list', ['get'])] [('x-list', ['post']), ('x-detail', ['post'])]","[('x-list', ['get']), ('x-detail', ['get'])] [('x-list', ['post'])]"], 3, "The router connects only actions that the class really has. No detail action, no detail address.", {"lib":"Django REST framework 3.18"}],
  ["o", `import django
from django.conf import settings
settings.configure(INSTALLED_APPS=["rest_framework"]); django.setup()
from rest_framework import exceptions as e, views
from django.http import Http404
def h(x): r = views.exception_handler(x, {}); return r and (r.status_code, r.data)
print(h(Http404()), h(e.ValidationError({"a": ["x"]})), h(ValueError("x")))`, ["(404, {'detail': ErrorDetail(string='Not found.', code='not_found')}) (400, {'a': 'x'}) (500, {'detail': 'x'})","(404, {}) (400, {'detail': 'x'}) None","(404, {'detail': ErrorDetail(string='Not found.', code='not_found')}) (400, {'a': [ErrorDetail(string='x', code='invalid')]}) None","None (400, {'a': [ErrorDetail(string='x', code='invalid')]}) None"], 2, "Two shapes: `detail`, and field by field. Unknown exceptions are not touched.", {"lib":"Django REST framework 3.18"}],
  ["o", `import django
from django.conf import settings
settings.configure(INSTALLED_APPS=["rest_framework"], ALLOWED_HOSTS=["*"], REST_FRAMEWORK={"DEFAULT_AUTHENTICATION_CLASSES": [], "UNAUTHENTICATED_USER": None}); django.setup()
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework.test import APIRequestFactory
@api_view(["POST"])
def echo(request): return Response([request.data.get("n"), request.query_params.get("q")])
f = APIRequestFactory()
print(echo(f.post("/?q=1", {"n": 5}, format="json")).data, echo(f.post("/", {"n": 5})).data, echo(f.get("/")).status_code)`, ["[5, '1'] ['5', None] 405","[5, 1] [5, None] 405","['5', '1'] ['5', None] 404","[5, '1'] [5, None] 200"], 0, "JSON knows numbers, a form only texts. Everything from the address is text.", {"lib":"Django REST framework 3.18"}],
  ["o", `import django
from django.conf import settings
settings.configure(INSTALLED_APPS=["rest_framework"]); django.setup()
from rest_framework.throttling import UserRateThrottle
class T(UserRateThrottle): rate = "10/min"
class D(UserRateThrottle): rate = "5/day"
print((T().num_requests, T().duration), (D().num_requests, D().duration), T().parse_rate("2/hour"), T().parse_rate(None))`, ["(10, 1) (5, 24) (2, 60) None","(10, 60) (5, 86400) (2, 3600) (None, None)","(10, 60) (5, 24) (2, 3600) (0, 0)","(10, 'min') (5, 'day') (2, 'hour') (None, None)"], 1, "Only the first letter of the period counts: s, m, h, d.", {"lib":"Django REST framework 3.18"}],
  ["o", `sent = 0
def count(): global sent; sent += 1; return 8
def page(n, size=3): global sent; sent += 1; return list(range(8))[(n - 1) * size:n * size]
def by_number(n): total = count(); return {"count": total, "next": n * 3 < total, "results": page(n)}
r = by_number(3)
print(r, sent)`, ["{'count': 8, 'next': True, 'results': [6, 7]} 2","{'count': 2, 'next': False, 'results': [6, 7]} 1","{'count': 8, 'next': False, 'results': [6, 7]} 2","{'count': 8, 'next': False, 'results': [6, 7]} 1"], 2, "Each page costs a second query for the total. With millions of rows this one is the slower."],
  ["t", "What is the difference between APIView, generic views and ViewSets?", "APIView gives the frame: parsed body, login, rights, limits, rendering, errors, and I write get and post myself. Generic views add a queryset and a serializer class, plus the ready operations as mixins, such as ListCreateAPIView. A ViewSet joins list and detail in one class with actions instead of HTTP methods, and a router makes the addresses. I take ViewSets for resources that behave like tables and APIView for processes such as booking or paying."],
  ["t", "Which methods of a generic view do you override most often, and why not create()?", "get_queryset, to limit the rows to the user and to load relations along; get_serializer_class, to choose between reading and writing or by action; get_permissions, if rights depend on the action; and perform_create or perform_update, to hand over the user or call a service. If I rewrite create, I have to repeat validation, status 201 and headers, and lose improvements of later versions. If I need more than four of these, a plain APIView is probably clearer."],
  ["t", "Compare page numbers with a cursor.", "Page numbers are simple, allow jumps and show a total. But the total is a COUNT on each request, OFFSET reads and discards all rows before, so late pages become slow, and when rows are added while leafing through, entries appear twice or are missed. The cursor remembers the last values and asks for rows behind them over an index: every page is equally fast, and nothing shifts. In return there is no total and no page 17, and the order must be fixed and unique. For endless lists I take the cursor, for small tables numbers."],
  ["t", "How do you prevent an API built with DRF from being open by accident?", "The default is AllowAny, so in the settings I put IsAuthenticated and mark public views explicitly. ViewSets are built from the mixins that are needed, not from ModelViewSet by habit, because that includes PUT and DELETE. In production only the JSONRenderer is active. A test lists all routes with their actions and compares them with an expected list, so that every new endpoint is visible in the review, and another one calls each of them without a login and expects 401 or 403."],
  ["t", "What does a throttle in DRF achieve, and what not?", "It counts requests per user, address or named scope in a moving window and answers 429 with Retry-After. That slows down buggy or greedy clients and makes guessing more expensive. It needs a cache shared by all processes, or each worker counts alone, and the right number of proxies, or addresses can be forged. Reading and writing the list is not atomic, so a few requests too many can pass. And the request has already reached Django, so it is no defence against a flood; that belongs in the proxy or CDN."],
  ["t", "How do you design filters for a list endpoint?", "I decide which questions clients really have and list these fields explicitly, with django-filter for exact values and ranges. For each combination that is used often there is an index. The search gets a prefix or a full-text index instead of icontains on a large table. Sorting is limited by ordering_fields, always with the id as the last criterion so that pages are stable. Never do I hand query parameters straight to filter, because then somebody can ask across relations, for example for hashes of passwords."],
  ["t", "How do you give all errors of an API the same shape?", "I write an exception handler and enter it in the settings. It first calls the handler of DRF, which turns APIException, Http404 and PermissionDenied into a response, and then rebuilds the data: status, title, a stable code, and the errors by field. Exceptions of my services, such as sold out, are mapped to 409 there, so views need no try. For unknown exceptions it returns None, so that they become a 500, land in the log and trigger an alarm. The shape is documented and does not change within a version."],
  ["t", "How do you model “cancel a booking” in a REST API with DRF?", "As a POST to /bookings/7/cancel/, that is an action with detail=True on the ViewSet, because it is an operation with rules and not a simple change of a field. In it I fetch the booking with self.get_object, so that the restriction to own rows and object permissions apply, call the service that checks the state, refunds and sends mails, and return the new state. A repeated call must not refund twice, and a cancellation that is too late gives 409. Rights and limits can be set for this action alone."],
  ["t", "What do you test in an API endpoint, and what not?", "I do not test that DRF can save or list. I test my decisions: without a login 401 or 403, a foreign object gives 404, wrong input gives 400 with the error under the right field, the service is called and the answer has the agreed fields. For lists I check that the number of queries stays the same with more rows. I use APITestCase, force_authenticate and format json. In addition a snapshot of the OpenAPI schema shows each change of the interface in the pull request."],
  ["t", "A list endpoint gets slower and slower as the table grows. What could be the reasons?", "Without pagination everything is sent, so a size with an upper limit comes first. With page numbers the COUNT and large offsets grow with the table; a cursor avoids both. Filters or sorting without an index lead to full scans, icontains always does. In the serializer relations may cause a query per row, but that depends on the page, not on the table. I look at the queries in the Debug Toolbar, take the slowest to EXPLAIN, and then decide on an index, another pagination or fewer fields."],
  ["c", "A router", "Write `routes(prefix, cls)` and the decorator `action(detail, methods=(\"get\",), path=None)`. `routes` returns a list of `(address, name, actions)`: `actions` is a dict method → name of the method in the class. First the list address `\"/shows/\"` with the name `\"shows-list\"` (`get` → `list`, `post` → `create`), then the actions with `detail=False` as `\"/shows/next/\"` and `\"shows-next\"`, then `\"/shows/{pk}/\"`, `\"shows-detail\"` (`get` → `retrieve`, `put` → `update`, `patch` → `partial_update`, `delete` → `destroy`), then those with `detail=True` as `\"/shows/{pk}/close/\"`. Only methods which the class has are connected; an address without any is left out. In address and name of an action, `_` becomes `-`; with `path` that is used for both. Methods are written in lower case. Inherited actions count too; actions appear sorted by name. If an action has the name of one of the six standard operations, `ValueError`.", `def action(detail, methods=("get",), path=None):
    def decorator(f):
        f.detail = detail
        return f
    return decorator

def routes(prefix, cls):
    return [(f"/{prefix}/", f"{prefix}-list", {"get": "list"})]`, `class Read:
    def list(self): pass
    def retrieve(self, pk): pass
    @action(False)
    def next_week(self): pass
class Shows(Read):
    def create(self): pass
    @action(True, methods=["POST", "delete"])
    def close(self, pk): pass
    @action(True, path="as-pdf")
    def pdf(self, pk): pass
    def helper(self): pass
assert routes("shows", Shows) == [("/shows/", "shows-list", {"get": "list", "post": "create"}), ("/shows/next-week/", "shows-next-week", {"get": "next_week"}),
    ("/shows/{pk}/", "shows-detail", {"get": "retrieve"}), ("/shows/{pk}/close/", "shows-close", {"post": "close", "delete": "close"}), ("/shows/{pk}/as-pdf/", "shows-as-pdf", {"get": "pdf"})], routes("shows", Shows)
class Only:
    def destroy(self, pk): pass
    def partial_update(self, pk): pass
assert routes("x", Only) == [("/x/{pk}/", "x-detail", {"patch": "partial_update", "delete": "destroy"})]
class Empty: pass
assert routes("x", Empty) == []
class Bad:
    @action(True)
    def update(self, pk): pass
try: routes("x", Bad)
except ValueError: pass
else: raise AssertionError("update is a standard operation")`, `LIST = {"get": "list", "post": "create"}
DETAIL = {"get": "retrieve", "put": "update", "patch": "partial_update", "delete": "destroy"}

def action(detail, methods=("get",), path=None):
    def decorator(f):
        f.detail, f.methods, f.path = detail, [m.lower() for m in methods], path
        return f
    return decorator

def routes(prefix, cls):
    extra = {n: getattr(cls, n) for n in sorted(dir(cls)) if hasattr(getattr(cls, n), "detail")}
    for name in extra:
        if name in (*LIST.values(), *DETAIL.values()):
            raise ValueError(f"{name} is a standard operation")
    result = []
    for detail, standard, start, kind in ((False, LIST, f"/{prefix}/", "list"), (True, DETAIL, f"/{prefix}/{{pk}}/", "detail")):
        actions = {m: a for m, a in standard.items() if hasattr(cls, a)}
        if actions:
            result.append((start, f"{prefix}-{kind}", actions))
        for name, f in extra.items():
            if f.detail == detail:
                part = f.path or name.replace("_", "-")
                result.append((f"{start}{part}/", f"{prefix}-{part}", {m: name for m in f.methods}))
    return result`],
  ["c", "Pages with a cursor", "Write `page(rows, order, size, cursor=None)`. `rows` is a list of dicts, `order` a tuple of field names such as `(\"-evening\", \"id\")`, `-` means descending; the last field is unique, and all values are numbers. Return `(items, cursor)`: at most `size` rows in this order that come **after** the cursor, and a new cursor, or `None` if nothing follows. The cursor is a text for the address (only letters, digits, `-`, `_`) and contains the values of the last row, not a position: rows that are added or deleted between two calls must not lead to doubled or missing rows, even if the row of the cursor itself is gone. A broken cursor raises `ValueError(\"bad cursor\")`. `rows` is not changed.", `def page(rows, order, size, cursor=None):
    start = int(cursor or 0)
    items = rows[start:start + size]
    return items, str(start + size)`, `R = [{"id": i, "evening": e} for i, e in ((1, 5), (2, 9), (3, 5), (4, 7), (5, 9), (6, 1))]
O = ("-evening", "id"); ids = lambda p: [r["id"] for r in p]
a, c = page(R, O, 2); assert ids(a) == [2, 5] and isinstance(c, str) and all(x.isalnum() or x in "-_" for x in c)
b, d = page(R, O, 2, c); assert ids(b) == [4, 1]
e, f = page(R, O, 2, d); assert ids(e) == [3, 6] and f is None, "nothing follows"
changed = [r for r in R if r["id"] != 5] + [{"id": 7, "evening": 10}, {"id": 8, "evening": 9}]
assert ids(page(changed, O, 3, c)[0]) == [8, 4, 1], "row 5 is gone, 7 is before it, 8 behind it"
assert page([], O, 2) == ([], None) and ids(page(R, ("id",), 10)[0]) == [1, 2, 3, 4, 5, 6] and page(R, ("id",), 6)[1] is None
assert ids(page(R, ("-id",), 2, page(R, ("-id",), 2)[1])[0]) == [4, 3] and [r["id"] for r in R] == [1, 2, 3, 4, 5, 6]
for bad in ("x", "%%%", "abcd", c[:-3], page(R, ("id",), 1)[1]):
    try: page(R, O, 2, bad)
    except ValueError as x: assert str(x) == "bad cursor"
    else: raise AssertionError(bad)`, `import base64, json

def page(rows, order, size, cursor=None):
    fields = [(f.lstrip("-"), -1 if f.startswith("-") else 1) for f in order]
    def key(row):
        return [sign * row[name] for name, sign in fields]

    found = sorted(rows, key=key)
    if cursor is not None:
        try:
            last = json.loads(base64.urlsafe_b64decode(cursor + "=" * (-len(cursor) % 4)))
            good = isinstance(last, list) and len(last) == len(fields) and all(type(v) in (int, float) for v in last)
        except ValueError:
            good = False
        if not good:
            raise ValueError("bad cursor")
        found = [r for r in found if key(r) > last]
    items = found[:size]
    if len(found) <= size:
        return items, None
    text = json.dumps(key(items[-1]), separators=(",", ":"))
    return items, base64.urlsafe_b64encode(text.encode()).decode().rstrip("=")`],
  ["c", "A moving window", "Write the class `Throttle(rates, clock)`. `rates` is a dict scope → text such as `\"3/min\"` or `None` (no limit); periods are `s`, `m`, `h`, `d`, and only the first letter counts. A wrong text raises `ValueError` when the object is made. `clock()` gives seconds. `check(scope, who)` returns `None` if the request may pass, otherwise the whole seconds to wait, rounded up and at least 1. Refused requests do **not** count. A request that is exactly as old as the period no longer counts. An unknown scope raises `KeyError`. `client(forwarded, address, proxies)` is a static method: with `proxies=0` or without `forwarded` it returns `address`; otherwise the entry of `forwarded` (separated by commas) that the outermost trusted proxy has written, that is the `proxies`-th from the end, or the first if there are fewer.", `class Throttle:
    def __init__(self, rates, clock): self.rates, self.clock, self.count = rates, clock, {}
    def check(self, scope, who):
        n = self.count[scope, who] = self.count.get((scope, who), 0) + 1
        return None if n <= int(self.rates[scope].split("/")[0]) else 60
    @staticmethod
    def client(forwarded, address, proxies): return forwarded.split(",")[0]`, `now = 0
t = Throttle({"book": "3/min", "all": None, "slow": "1/hour", "fast": "2/s"}, lambda: now)
assert [t.check("book", "ada") for _ in range(4)] == [None, None, None, 60] and t.check("book", "ben") is None
now = 59.5; assert t.check("book", "ada") == 1
now = 60; assert [t.check("book", "ada") for _ in range(4)] == [None, None, None, 60], "refused ones do not count"
assert all(t.check("all", "ada") is None for _ in range(50)) and t.check("slow", "ada") is None and t.check("slow", "ada") == 3600
now = 70.2; assert t.check("book", "ada") == 50 and t.check("fast", "x") is None
for bad in ("3", "x/min", "3/week", "0/min", "3/"):
    try: Throttle({"a": bad}, lambda: 0)
    except ValueError: pass
    else: raise AssertionError(bad)
try: t.check("nix", "ada")
except KeyError: pass
else: raise AssertionError("unknown scope")
c = Throttle.client
assert c(None, "10.0.0.1", 1) == "10.0.0.1" and c("1.1.1.1", "10.0.0.1", 0) == "10.0.0.1"
assert c("6.6.6.6, 1.1.1.1", "10.0.0.1", 1) == "1.1.1.1" and c("6.6.6.6, 1.1.1.1, 10.0.0.2", "10.0.0.1", 2) == "1.1.1.1" and c("1.1.1.1", "10.0.0.1", 3) == "1.1.1.1"`, `import math

class Throttle:
    PERIODS = {"s": 1, "m": 60, "h": 3600, "d": 86400}

    def __init__(self, rates, clock):
        self.rates, self.clock, self.times = {}, clock, {}
        for scope, text in rates.items():
            if text is None:
                self.rates[scope] = None
                continue
            number, _, period = text.partition("/")
            if not number.isdecimal() or int(number) < 1 or period[:1] not in self.PERIODS:
                raise ValueError(f"bad rate {text!r}")
            self.rates[scope] = int(number), self.PERIODS[period[0]]

    def check(self, scope, who):
        rate = self.rates[scope]
        if rate is None:
            return None
        number, period = rate
        now = self.clock()
        times = [t for t in self.times.get((scope, who), []) if now - t < period]
        self.times[scope, who] = times
        if len(times) >= number:
            return max(1, math.ceil(times[0] + period - now))
        times.append(now)
        return None

    @staticmethod
    def client(forwarded, address, proxies):
        if not proxies or not forwarded:
            return address
        entries = [e.strip() for e in forwarded.split(",")]
        return entries[-min(proxies, len(entries))]`],
],
/* == end drf-views-routers == */
/* == django-caching == */
'django-caching': [
  ["m", "What should you do first when a page is slow?", ["Put `@cache_page` above the view","Look at the queries and repair them","Switch on Redis","Add more workers"], 1, "A cache hides an N+1 until the moment it is empty."],
  ["m", "What does `cache.get(\"k\")` return if the entry has expired?", ["It raises `KeyError`","The old value","`None`","`False`"], 2, "And nothing is guaranteed: an entry may also be pushed out early."],
  ["m", "What is wrong with `cache.get_or_set(\"k\", load(), 60)`?", ["`load()` runs each time, before the cache is asked","The timeout is too short","The key needs a prefix","`get_or_set` takes no function"], 0, "Pass the function itself: `get_or_set(\"k\", load, 60)`."],
  ["m", "What is special about `cache.add`?", ["It adds two numbers","It extends the lifetime","It stores under a new version","It stores only if the key is free, and says so"], 3, "That makes it a simple lock."],
  ["m", "Which requests does `cache_page` store?", ["All methods with status below 400","GET and HEAD, with status 200","Only those of logged-in users","Only those without a query string"], 1, "Streams and responses with `private`, `no-cache` or `no-store` are left out too."],
  ["m", "What does the key of `cache_page` consist of?", ["Only the name of the view","Address and user","Address with query string, and the headers named in `Vary`","Time and address"], 2, "So `?utm=mail` gets an entry of its own."],
  ["m", "Why can a price remain old although you emptied the Django cache?", ["The browser and the CDN keep the page, because of `max-age`","Django keeps a copy in the database","`cache.clear()` runs only at night","The session keeps it"], 0, "`cache_page` also sets the headers `Cache-Control` and `Expires`."],
  ["m", "Why does `cache_page` hand Ada’s greeting to Ben?", ["Because sessions share a cookie","Because Redis is not encrypted","Because `Vary: Cookie` is not supported","Because `Vary: Cookie` is added only after the decorator has stored the page"], 3, "The session middleware sits further outside."],
  ["m", "Where does `vary_on_cookie` have to stand?", ["Above `cache_page`","Below `cache_page`, nearer to the function","In `MIDDLEWARE`","In the template"], 1, "Only then does the decorator see the header when it stores."],
  ["m", "In which order do the two cache middlewares stand?", ["Fetch at the top, Update at the bottom","Next to each other in the middle","Update at the top, Fetch at the bottom","The order does not matter"], 2, "Responses run upwards, so the upper one stores last, after all `Vary` headers are there."],
  ["m", "What must follow the name in `{% cache 600 programme … %}`?", ["Every value on which the piece depends","The name of the view","The id of the session, always","The backend"], 0, "If the language is missing, all read the language of the first visitor."],
  ["m", "When does a fragment also save the query?", ["Always","Never","Only with Redis","When the queryset is lazy and used only within the fragment"], 3, "With `list(...)` in the view it runs each time."],
  ["m", "What is `VERSION` in the settings good for?", ["It chooses the version of Redis","Raising it makes all old entries unreachable, for example after a changed format","It counts the hits","It shows the browser a new page"], 1, "The version is part of every key."],
  ["m", "Why should nobody else be able to write into your cache?", ["They could read the source code","It would become too full","Values are read with `pickle`, which can execute code","Django would stop"], 2, "Keep Redis in the inner network, with a password."],
  ["m", "Why delete an entry instead of overwriting it with the new value?", ["With two simultaneous changes the slower one could write the older value last","`set` is slower","Overwriting is forbidden","The timeout would be lost"], 0, "After a delete the next reader fetches the truth from the database."],
  ["m", "Why does the delete belong in `transaction.on_commit`?", ["It is faster there","Otherwise the transaction fails","The cache is locked until then","Before the commit another request can read the old row and store it again"], 3, "Then the old value stays for the full lifetime."],
  ["m", "Which change does **not** trigger a `post_save` signal?", ["`play.save()`","`Play.objects.filter(…).update(price=20)`","`Play.objects.create(…)`","Saving in the admin"], 1, "That is why deleting in the service function is more reliable."],
  ["m", "What is a stampede?", ["Too many keys in the cache","An attack on Redis","Many requests compute the same value at once, because it has just expired","Two caches with different values"], 2, "It hits the most popular pages, at the worst time."],
  ["m", "What happens with `LocMemCache` and four workers when one deletes a key?", ["The other three keep their old value","All four delete it","The workers restart","An exception is raised"], 0, "Each process has its own memory."],
  ["m", "What does `@condition(etag_func=…)` save if nothing has changed?", ["The request","The connection","The call of `etag_func`","The view and the body of the response"], 3, "The small function still runs; its answer is never too old."],
  ["o", `data = {}
def get_or_set(key, value):
    if key not in data: data[key] = value() if callable(value) else value
    return data[key]
calls = []
def load(): calls.append(1); return "plays"
get_or_set("a", load()); get_or_set("a", load()); n = len(calls)
get_or_set("b", load); get_or_set("b", load)
print(n, len(calls))`, ["1 2","2 3","2 4","1 3"], 1, "With `load()` the work is done before the question."],
  ["o", `class Cache:
    def __init__(self): self.d, self.now = {}, 0
    def set(self, k, v, t): self.d[k] = v, self.now + t
    def get(self, k):
        v, end = self.d.get(k, (None, 0))
        return v if self.now < end else None
c = Cache(); c.set("p", 18, 60); a = c.get("p")
c.now = 59; b = c.get("p"); c.now = 60
print(a, b, c.get("p"))`, ["18 18 18","18 None None","18 18 None","None 18 None"], 2, "At second 60 the entry is gone."],
  ["o", `store = {}
def page(path, cookie, vary):
    key = path, cookie if vary else None
    return store.setdefault(key, f"Hello {cookie}")
print(page("/a", "Ada", False), page("/a", "Ben", False), page("/b", "Ada", True), page("/b", "Ben", True), sep=", ")`, ["Hello Ada, Hello Ada, Hello Ada, Hello Ben","Hello Ada, Hello Ben, Hello Ada, Hello Ben","Hello Ada, Hello Ada, Hello Ada, Hello Ada","Hello Ben, Hello Ben, Hello Ada, Hello Ben"], 0, "Without the cookie in the key both get the same entry."],
  ["o", `cache, v = {}, 1
def programme(lang):
    key = f"programme:{v}:{lang}"
    hit = key in cache
    cache[key] = 1
    return hit
r = [programme("en"), programme("en"), programme("fr")]
v += 1
print(r, programme("en"), len(cache))`, ["[False, True, True] False 3","[False, True, False] True 2","[False, True, False] False 1","[False, True, False] False 3"], 3, "The new version makes both old entries unreachable, but they still lie there until they expire."],
  ["o", `db, cache = {"p": 18}, {}
def read(): return cache.setdefault("p", db["p"])
read()
cache.pop("p"); read(); db["p"] = 20
early = read()
db["p"] = 22; cache.pop("p")
print(early, read())`, ["20 22","18 22","18 18","20 20"], 1, "In the first case somebody read between the delete and the change."],
  ["o", `def stampede(rate, seconds): return round(rate * seconds)
def lock(taken, key): return key not in taken and not taken.add(key)
taken = set()
print(stampede(200, 0.18), [lock(taken, "k") for _ in range(3)])`, ["36 [True, False, False]","36 [True, True, True]","1111 [True, False, False]","36 [False, True, True]"], 0, "Number of requests that arrive during one computation; with a lock only one computes."],
  ["o", `hits, questions = {"play": 950, "search": 20}, {"play": 1000, "search": 1000}
total = sum(hits.values()) / sum(questions.values())
print(f"{total:.1%}", {k: f"{hits[k] / questions[k]:.0%}" for k in hits})`, ["97.0% {'play': '95%', 'search': '2%'}","48.5% {'play': '95%', 'search': '20%'}","48.5% {'play': '95%', 'search': '2%'}","48.5% {'play': '49%', 'search': '49%'}"], 2, "The average hides that the entries for the search are useless."],
  ["o", `from django.conf import settings
settings.configure()
from django.core.cache import cache
print(cache.add("k", None), cache.get("k", "default"), "k" in cache, cache.get("x", "default"))`, ["True default False default","False None True default","True default True default","True None True default"], 3, "A stored `None` is a value. Only the default shows whether something was there.", {"lib":"Django 6.1"}],
  ["o", `from django.conf import settings
settings.configure(CACHES={"default": {"BACKEND": "django.core.cache.backends.locmem.LocMemCache", "KEY_PREFIX": "lantern", "VERSION": 3}})
from django.core.cache import cache
cache.set("p", 18)
print(cache.make_key("p"), cache.get("p"), cache.get("p", version=4), cache.incr_version("p"), cache.get("p"))`, ["lantern:3:p 18 None 4 None","lantern:p:3 18 18 4 18","lantern:3:p 18 None 4 18","3:lantern:p 18 None 3 None"], 0, "With the new version the entry has moved; under version 3 there is nothing any more.", {"lib":"Django 6.1"}],
  ["o", `from django.conf import settings
settings.configure()
from django.core.cache import cache
cache.set("n", 5)
a = cache.incr("n"), cache.decr("n", 3)
try: cache.incr("missing")
except ValueError: b = "ValueError"
print(a, b, cache.get_or_set("n", lambda: 99))`, ["(6, 2) ValueError 99","(6, 3) ValueError 3","(5, 3) ValueError 3","(6, 3) ValueError 99"], 1, "`incr` does not create a missing key. `get_or_set` finds the 3 and does not call the function.", {"lib":"Django 6.1"}],
  ["o", `import django
from django.conf import settings
settings.configure(ALLOWED_HOSTS=["*"]); django.setup()
from django.http import HttpResponse
from django.test import RequestFactory
from django.views.decorators.cache import cache_page
n = 0
@cache_page(60)
def view(request):
    global n; n += 1
    return HttpResponse(str(n))
f = RequestFactory()
print([view(r).content.decode() for r in (f.get("/a"), f.get("/a"), f.get("/a?x=1"), f.post("/a"), f.get("/a"))])`, ["['1', '1', '1', '2', '1']","['1', '1', '2', '3', '3']","['1', '1', '2', '3', '1']","['1', '2', '3', '4', '5']"], 2, "The query string gives a new entry, a POST goes past the cache.", {"lib":"Django 6.1"}],
  ["o", `import django
from django.conf import settings
settings.configure(ALLOWED_HOSTS=["*"]); django.setup()
from django.http import HttpResponse
from django.test import RequestFactory
from django.views.decorators.cache import cache_page, never_cache
from django.views.decorators.http import condition
ran = []
@condition(etag_func=lambda request: '"v7"')
def view(request): ran.append(1); return HttpResponse("Hamlet")
f = RequestFactory()
r = [view(f.get("/", headers=h)).status_code for h in ({}, {"if-none-match": '"v7"'}, {"if-none-match": '"v6"'})]
print(r, len(ran), "no-store" in never_cache(view)(f.get("/"))["Cache-Control"])`, ["[200, 200, 200] 3 True","[200, 304, 200] 3 True","[304, 304, 200] 1 False","[200, 304, 200] 2 True"], 3, "For the 304 the view does not run at all.", {"lib":"Django 6.1"}],
  ["t", "How would you introduce caching into a slow Django site?", "First I measure and repair the queries, for a cache hides an N+1 only until it is empty. Then I look for what is read often and changes rarely. Public pages get cache_page with a short time, the shared part of personal pages a fragment, expensive values get_or_set. The backend is Redis, since several workers must see the same. For each entry I write down key, who makes it old, highest age and what happens if it is missing. Afterwards I watch the hit rate for each kind of key and test read, change, read."],
  ["t", "Why can cache_page show one user the page of another, and what do you do?", "cache_page stores the response with a key made from the address and the headers named in Vary. The session middleware adds Vary: Cookie only on the way out, further outside than the decorator, so the page has already been stored without it. The first visitor’s page goes to everybody. I put vary_on_cookie inside, or better keep session and user out of cached views: shared part as a fragment, personal part separately, and never_cache or private for account pages. A test asks as two different users."],
  ["t", "How do you keep a cached value correct when the data change?", "The code that changes the data deletes the entry after the commit, by transaction.on_commit, because before that another request could read the old row and store it again. I delete rather than overwrite, so that two changes cannot leave the older value. It happens in the service function, since update and bulk_create send no signals. If a row stands in many entries, I use a version or the time of change in the key, or a counter for the group. And every entry has a timeout as a net for what was forgotten."],
  ["t", "What is a cache stampede, and how do you prevent it?", "When a popular entry expires, all requests that arrive during the computation find nothing and compute as well. At 200 requests per second and 180 milliseconds that is about 36 at once, and the load makes each of them slower. Against it: a lock by cache.add, so that one computes and the others get the old value, which I keep longer than it is fresh; scattered timeouts, so that many entries do not expire in the same second; or a periodic task which renews the entry before it expires."],
  ["t", "Which backend do you choose, and what happens if it fails?", "In production Redis, or Memcached, because all workers and servers must share the entries. Local memory is separate per process: a delete reaches only one, and throttles count wrongly. It is fine for tests. The database cache fits rare, expensive values without a new service. If Redis fails, cache.get raises an exception, so I set short connection timeouts, decide whether to catch the error and compute, and find out in a load test whether the database survives with an empty cache."],
  ["t", "What belongs in a cache key?", "Everything on which the value depends: id, language, currency, role, page, filters, and the version of the stored format. If something is missing, somebody gets a wrong answer, and tests that ask only once do not notice it. I build keys in small functions in one module. KEY_PREFIX separates sites and environments on one Redis, VERSION throws everything away when the format changes. Long or foreign input is hashed. And what does not influence the result, such as a tracking parameter, should not be in the key."],
  ["t", "What is the difference between caching in Django and HTTP caching by headers?", "The Django cache lies on my server; I can delete it at any time, and the request reaches my application. HTTP caching happens in the browser and the CDN, controlled by Cache-Control; the request does not even arrive, which saves more, but I cannot take a stored page back from a browser. cache_page does both, as it also sets max-age. Conditional requests lie in between: the browser asks with If-None-Match, the server compares the ETag and answers 304 without a body, so the answer is always current."],
  ["t", "When is a fragment better than caching the whole view?", "When the page is personal, but most of it is the same for all, for instance a greeting above a long programme. The fragment keeps the shared piece, everything outside is computed freshly. After the name I list all dependencies, such as month and language. The view still runs, so it only saves the query if the queryset is lazy and used just within the fragment. If the whole page is the same for everybody, cache_page is simpler and saves more, since the view does not run at all."],
  ["t", "How do you test caching?", "For each cached thing two tests. The first reads, changes the data through the service, and reads again; the new value must be there, and since on_commit is involved, I run the callbacks in the test with captureOnCommitCallbacks or use a TransactionTestCase. The second asks as Ada and then as Ben, and in two languages, to find missing parts of the key. Before each test the cache is cleared, or tests influence each other. With assertNumQueries I show that the second read saves its queries."],
  ["t", "When would you not cache at all?", "When the value changes as often as it is read, when it must always be exact, such as free seats at the moment of booking or an account balance, or when the hit rate would be low because every user asks something different. Also when a missing index or an N+1 is the real cause: then the repair is simpler and has no risk. Each cache is a second copy of the truth, with rules for expiry, for keys and for failure. If I cannot say who makes the entry old, I rather leave it, or take just a few seconds."],
  ["c", "A cache with time and limits", "Write the class `Cache(clock, max_entries=3, timeout=300)`. `set(key, value, timeout=...)` stores; without the argument the default applies, `None` means for ever, `0` or less deletes the entry. `get(key, default=None)` returns the value or the default; an entry is gone exactly at `clock() >= end`. A stored `None` is a value. `add(key, value, timeout=...)` stores only if there is no valid entry, and returns `True` or `False`. `incr(key, delta=1)` keeps the expiry and raises `ValueError` if there is no valid entry. `get_or_set(key, default, timeout=...)` calls `default` if it can be called, and only if necessary. If more than `max_entries` are stored after a `set`, expired ones go first, then the ones not used for the longest time (`get` with a hit, `incr` and `set` count as use). `len(cache)` counts the valid ones.", `class Cache:
    def __init__(self, clock, max_entries=3, timeout=300): self.clock, self.max, self.timeout, self.data = clock, max_entries, timeout, {}
    def set(self, key, value, timeout=300): self.data[key] = value
    def get(self, key, default=None): return self.data.get(key) or default
    def add(self, key, value, timeout=300): self.set(key, value); return True
    def get_or_set(self, key, default, timeout=300): return self.get(key) or default()
    def __len__(self): return len(self.data)`, `now = 0
c = Cache(lambda: now, 3, 100)
c.set("a", 1); c.set("n", None, None); assert c.get("a") == 1 and c.get("n", "x") is None and c.get("z", "x") == "x" and len(c) == 2
now = 99; assert c.get("a") == 1
now = 100; assert c.get("a") is None and len(c) == 1 and c.get("n", "x") is None
assert c.add("a", 5, 10) is True and c.add("a", 6, 10) is False and c.get("a") == 5 and c.add("n", 1) is False
assert c.incr("a", 2) == 7; now = 110; assert c.get("a") is None, "incr does not extend the life"
try: c.incr("a")
except ValueError: pass
else: raise AssertionError("missing key")
calls = []
def load(): calls.append(1); return 0
assert c.get_or_set("f", load, 50) == 0 == c.get_or_set("f", load, 50) and len(calls) == 1 and c.get_or_set("g", 7) == 7
c.set("g", 1, 0); assert c.get("g") is None
c = Cache(lambda: now, 3, 100)
for k in "abc": c.set(k, k)
c.get("a"); c.get("nix"); c.set("d", "d"); assert [c.get(k) for k in "abcd"] == ["a", None, "c", "d"], "b was not used for the longest time"
c = Cache(lambda: now, 2, 100); c.set("x", 1, None); c.set("y", 2, 5); now += 5; c.get("y"); c.set("z", 3); assert c.get("x") == 1 and c.get("z") == 3 and len(c) == 2`, `class Cache:
    DEFAULT = object()
    MISSING = object()

    def __init__(self, clock, max_entries=3, timeout=300):
        self.clock, self.max, self.timeout, self.data = clock, max_entries, timeout, {}

    def _valid(self, key):
        return key in self.data and (self.data[key][1] is None or self.clock() < self.data[key][1])

    def _touch(self, key):
        self.data[key] = self.data.pop(key)

    def set(self, key, value, timeout=DEFAULT):
        if timeout is self.DEFAULT:
            timeout = self.timeout
        self.data.pop(key, None)
        if timeout is not None and timeout <= 0:
            return
        self.data[key] = value, None if timeout is None else self.clock() + timeout
        if len(self.data) > self.max:
            self.data = {k: v for k, v in self.data.items() if self._valid(k)}
        while len(self.data) > self.max:
            del self.data[next(iter(self.data))]

    def get(self, key, default=None):
        if not self._valid(key):
            return default
        self._touch(key)
        return self.data[key][0]

    def add(self, key, value, timeout=DEFAULT):
        if self._valid(key):
            return False
        self.set(key, value, timeout)
        return True

    def incr(self, key, delta=1):
        if not self._valid(key):
            raise ValueError(key)
        value, end = self.data[key]
        self.data[key] = value + delta, end
        self._touch(key)
        return value + delta

    def get_or_set(self, key, default, timeout=DEFAULT):
        value = self.get(key, self.MISSING)
        if value is self.MISSING:
            value = default() if callable(default) else default
            self.set(key, value, timeout)
        return value

    def __len__(self):
        return sum(self._valid(k) for k in self.data)`],
  ["c", "The page cache with Vary", "Write `cached(view, clock, seconds)`, which returns a function `(request) -> response`. A request is a dict with `method`, `path`, `query` (dict) and `headers` (lower-case names); a response is a dict with `status`, `body` and `headers` (with names such as `Vary` and `Cache-Control`). Only GET is stored and answered from the store, and only status 200 is kept. Do not store if `Cache-Control` contains `private`, `no-store` or `no-cache`, if `Vary` is `*`, or if the response sets a `Set-Cookie` while `Vary` contains `Cookie`. The key consists of path, the query independent of its order and the values of the headers in `Vary`, where a missing header is different from an empty one. Several variants of one address live side by side. A hit returns a **copy** with the additional header `Age` (whole seconds since storing) and does not call the view; an entry is gone exactly after `seconds`.", `def cached(view, clock, seconds):
    store = {}
    def answer(request):
        if request["path"] not in store:
            store[request["path"]] = view(request)
        return store[request["path"]]
    return answer`, `now, ran, extra = 0, [], {}
def view(r):
    ran.append(r["path"])
    return {"status": 404 if r["path"] == "/no" else 200, "body": f"{len(ran)}", "headers": dict(extra)}
def R(path="/", method="GET", query=None, **h): return {"method": method, "path": path, "query": query or {}, "headers": h}
app = cached(view, lambda: now, 60)
a = app(R()); assert a["body"] == "1" and "Age" not in a["headers"]
now = 7.9; b = app(R()); assert b["body"] == "1" and b["headers"]["Age"] == 7 and len(ran) == 1
b["body"] = "broken"; b["headers"]["X"] = 1; assert app(R())["body"] == "1" and "X" not in app(R())["headers"]
assert app(R(query={"a": 1, "b": 2}))["body"] == "2" == app(R(query={"b": 2, "a": 1}))["body"] and app(R(query={"a": 1}))["body"] == "3"
assert app(R(method="POST"))["body"] == "4" and app(R())["body"] == "1"
now = 60; assert app(R())["body"] == "5"
app(R("/no")); app(R("/no")); assert ran.count("/no") == 2, "only status 200"
extra = {"Vary": "Cookie, Accept-Language"}; ran.clear()
x = [app(R("/v", cookie=c))["body"] for c in "abab"]; assert x == ["1", "2", "1", "2"]
assert app(R("/v"))["body"] == "3" and app(R("/v", cookie=""))["body"] == "4" and app(R("/v"))["body"] == "3", "missing is not empty"
for i, bad in enumerate([{"Cache-Control": "max-age=5, Private"}, {"Cache-Control": "no-store"}, {"Vary": "*"}, {"Vary": "Cookie", "Set-Cookie": "s=1"}]):
    extra = bad; ran.clear(); app(R(f"/{i}x")); app(R(f"/{i}x")); assert len(ran) == 2, bad
extra = {"Set-Cookie": "s=1"}; ran.clear(); app(R("/s")); app(R("/s")); assert len(ran) == 1`, `from copy import deepcopy

def cached(view, clock, seconds):
    vary, store = {}, {}

    def names(text):
        return [part.strip().lower() for part in text.split(",") if part.strip()]

    def key(request, headers):
        return tuple((h, h in request["headers"], request["headers"].get(h)) for h in headers)

    def answer(request):
        if request["method"] != "GET":
            return view(request)
        address = request["path"], tuple(sorted(request["query"].items()))
        full = address, key(request, vary.get(address, ()))
        if full in store and clock() < store[full][1] + seconds:
            response, since = store[full]
            response = deepcopy(response)
            response["headers"]["Age"] = int(clock() - since)
            return response
        response = view(request)
        headers = response["headers"]
        varies = names(headers.get("Vary", ""))
        forbidden = {"private", "no-store", "no-cache"} & set(names(headers.get("Cache-Control", "")))
        personal = "Set-Cookie" in headers and "cookie" in varies
        if response["status"] == 200 and not forbidden and "*" not in varies and not personal:
            vary[address] = tuple(sorted(varies))
            store[address, key(request, vary[address])] = deepcopy(response), clock()
        return response

    return answer`],
  ["c", "Old value and lock", "Write the class `Smooth(clock, fresh, keep)`. `get(key, compute)` returns the value. An entry is fresh for `fresh` seconds and is kept `keep` seconds (`keep > fresh`), both from the moment of storing. Fresh: return it. No longer fresh but still kept: if nobody is computing this key, compute it, store and return it; if somebody is computing it, return the **old** value. Nothing there: compute it; if somebody else is already computing it, raise `Busy`. “Somebody is computing” means that a call of `get` with the same key has not yet returned (in the test `compute` itself calls `get`). If `compute` raises an exception, the lock must be free again; if an old value is still kept, it is returned instead of the exception, and for 5 seconds from then on it counts as fresh, but never longer than it is kept. `stats` counts in a dict `hit`, `stale` (old value given out) and `computed` (successful).", `class Busy(Exception): pass

class Smooth:
    def __init__(self, clock, fresh, keep): self.clock, self.fresh, self.keep, self.data, self.stats = clock, fresh, keep, {}, {"hit": 0, "stale": 0, "computed": 0}
    def get(self, key, compute):
        if key not in self.data: self.data[key] = compute()
        return self.data[key]`, `now = 0
s = Smooth(lambda: now, 60, 120)
def boom(): raise RuntimeError("db")
assert s.get("k", lambda: 1) == 1 and s.get("k", lambda: 2) == 1 and s.stats == {"hit": 1, "stale": 0, "computed": 1}
now = 60; seen = []
def slow(): seen.append(s.get("k", lambda: 99)); return 2
assert s.get("k", slow) == 2 and seen == [1] and s.stats == {"hit": 1, "stale": 1, "computed": 2}
now = 119; assert s.get("k", boom) == 2 and s.stats["hit"] == 2
now = 120; assert s.get("k", boom) == 2 and s.stats["stale"] == 2, "the old value instead of the error"
now = 124; assert s.get("k", lambda: 3) == 2 and s.stats["hit"] == 3
now = 125; assert s.get("k", lambda: 3) == 3
now = 125 + 118; assert s.get("k", boom) == 3
now = 125 + 120; seen.clear()
try: s.get("k", boom)
except RuntimeError: pass
else: raise AssertionError("nothing kept any more")
def nested():
    try: s.get("k", lambda: 0)
    except Busy: seen.append("busy")
    return s.get("other", lambda: 7) + 1
assert s.get("k", nested) == 8 and seen == ["busy"] and s.get("other", boom) == 7
t = Smooth(lambda: now, 1, 2); assert t.get("n", lambda: None) is None and t.get("n", boom) is None, "None is a value"`, `class Busy(Exception): pass

class Smooth:
    def __init__(self, clock, fresh, keep):
        self.clock, self.fresh, self.keep = clock, fresh, keep
        self.data, self.running = {}, set()
        self.stats = {"hit": 0, "stale": 0, "computed": 0}

    def get(self, key, compute):
        now = self.clock()
        entry = self.data.get(key)
        if entry and now >= entry["end"]:
            entry = None
        if entry and now < entry["fresh"]:
            self.stats["hit"] += 1
            return entry["value"]
        if key in self.running:
            if entry is None:
                raise Busy(key)
            return self._old(entry)
        self.running.add(key)
        try:
            value = compute()
        except Exception:
            if entry is None:
                raise
            entry["fresh"] = min(self.clock() + 5, entry["end"])
            return self._old(entry)
        finally:
            self.running.discard(key)
        now = self.clock()
        self.data[key] = {"value": value, "fresh": now + self.fresh, "end": now + self.keep}
        self.stats["computed"] += 1
        return value

    def _old(self, entry):
        self.stats["stale"] += 1
        return entry["value"]`],
],
/* == end django-caching == */
/* == django-tasks-channels == */
'django-tasks-channels': [
  ["m", "Which work must stay in the request?", ["Making the PDF","Sending the mail","Saving the booking the answer speaks about","Informing the accounting"], 2, "Only what the answer needs. Everything else may follow later."],
  ["m", "What does Django 6 contain for tasks?", ["The interface, a backend that works at once, and a dummy","A queue in Redis and a worker","A complete copy of Celery","Only the decorator, without a backend"], 0, "Queue and worker come from a package such as `django-tasks-db`."],
  ["m", "What happens by default when a task raises an exception?", ["`enqueue` raises it","The transaction is rolled back","The task is repeated three times","It stands in `result.errors`, and the status is `FAILED`"], 3, "Nobody notices unless you look there or into the log."],
  ["m", "Why is `task.enqueue(booking)` refused?", ["Because `booking` is not saved","Because arguments must be JSON","Because tasks take no arguments","Because the model is too large"], 1, "Hand over `booking.pk` and load the row in the task."],
  ["m", "Where must a task function be defined?", ["In a class","In `views.py`","At module level","Within another function"], 2, "The worker finds it by its path, `box_office.tasks.send_tickets`."],
  ["m", "A worker reports `DoesNotExist` for a booking that you can see. What was wrong?", ["The job was enqueued before the commit","The id was a text","The worker needs more memory","The database is read-only"], 0, "Before the commit only your own transaction sees the row."],
  ["m", "What is the advantage of a queue in the same database?", ["It is faster than Redis","It needs no worker","Jobs cannot fail","Job and booking are saved in the same transaction: both or neither"], 3, "The gap between commit and enqueue disappears."],
  ["m", "What is an outbox?", ["A folder for sent mails","A table in which the message is stored in the same transaction, before it goes to the queue","The list of failed jobs","A channel layer"], 1, "A second step carries the rows to the queue and repeats that if necessary."],
  ["m", "Why load the row in the task instead of handing over its values?", ["It saves memory in Redis","JSON knows no numbers","Then the task sees the newest state","Otherwise the worker needs a login"], 2, "If the old state matters, for example the price paid, hand over exactly this value."],
  ["m", "What does “at least once” mean?", ["A job may run several times, but is not lost","A job runs exactly once","A job runs at most once","A job runs at least every minute"], 0, "The worker can die after the work and before the confirmation."],
  ["m", "Which statement can be repeated without harm?", ["`count += 1`","`send_mail(...)`","`balance -= 18`","`status = \"paid\"`"], 3, "Setting is idempotent, adding is not."],
  ["m", "What does `filter(pk=pk, mailed_at=None).update(mailed_at=now())` return the second time?", ["`None`","`0`","`1`","It raises an exception"], 1, "The number tells you whether you were the first. Everything happens in one SQL statement."],
  ["m", "Why does backoff need chance?", ["Because timers are inaccurate","To make guessing harder","So that 500 failed jobs do not all return in the same second","Because the interface demands it"], 2, "Otherwise the recovering neighbour is knocked over again."],
  ["m", "Which error should **not** be repeated?", ["An invalid mail address","A timeout","A 503 of the neighbour","A broken connection"], 0, "It will be just as invalid in ten minutes."],
  ["m", "What does `SKIP LOCKED` do for a queue in a table?", ["It deletes finished jobs","It sorts by priority","It makes the table faster to write","Two workers never take the same row, and neither waits for the other"], 3, "SQLite does not know it, so only one worker is safe there."],
  ["m", "When does Celery confirm a job by default?", ["After successful work","Before the function runs","When the result is read","Never"], 1, "With `acks_late=True` it does so afterwards. Then the task must bear repetition."],
  ["m", "Which number shows best that the queue is stuck?", ["The number of all jobs ever","The length of the queue","The age of the oldest waiting job","The memory of the worker"], 2, "500 short jobs are gone in ten seconds; an age that keeps rising is an alarm."],
  ["m", "Ada waits for a PDF that takes five seconds. What do you build first?", ["Polling of a status address every two seconds","A websocket with Channels","A longer timeout","A second server"], 0, "Three small requests are the simplest solution."],
  ["m", "What does a channel layer do with messages for a visitor who is offline?", ["It keeps them for a day","It sends them by mail","It stores them in the database","Nothing, they are lost for this visitor"], 3, "That is why the consumer sends the whole state on connecting."],
  ["m", "Why does a websocket need `AllowedHostsOriginValidator`?", ["For compression","Foreign pages could otherwise open it with the visitor’s cookie","Because Redis demands it","To count the connections"], 1, "The same-origin rule of the browser does not stop websockets."],
  ["o", `import json
def enqueue(*args): return json.loads(json.dumps(args))
a = enqueue((18, 24), {1: "x"})
try: enqueue({1, 2}); b = "ok"
except TypeError: b = "TypeError"
print(a, b)`, ["[(18, 24), {1: 'x'}] ok","[[18, 24], {1: 'x'}] TypeError","[[18, 24], {'1': 'x'}] TypeError","[[18, 24], {'1': 'x'}] ok"], 2, "Tuples become lists, keys become texts, and a set does not go at all."],
  ["o", `sent = []
def run(jobs, dies_after):
    jobs, n = list(jobs), 0
    while jobs:
        n += 1; sent.append(jobs[0])
        if n != dies_after: jobs.pop(0)
run([1, 2, 3], 2)
print(sent)`, ["[1, 2, 2, 3]","[1, 2, 3]","[1, 3]","[1, 1, 2, 3]"], 0, "In the second run the worker dies before the confirmation, so job 2 comes again."],
  ["o", `row = {"mailed": None}
def claim(now):
    if row["mailed"] is None: row["mailed"] = now; return 1
    return 0
out = []
for now in (10, 11, 12):
    if not claim(now): out.append("skip"); continue
    out.append("mail")
print(out, row["mailed"])`, ["['mail', 'mail', 'mail'] 12","['skip', 'mail', 'skip'] 11","['mail', 'skip', 'skip'] 12","['mail', 'skip', 'skip'] 10"], 3, "Only the first one changes the row."],
  ["o", `def delay(n, base=10, top=100): return min(top, base * 2 ** n)
print([delay(n) for n in range(6)], sum(delay(n) for n in range(3)))`, ["[10, 20, 40, 80, 160, 320] 70","[10, 20, 40, 80, 100, 100] 70","[20, 40, 80, 100, 100, 100] 140","[10, 20, 30, 40, 50, 60] 60"], 1, "It doubles each time, up to the upper limit."],
  ["o", `jobs, hooks, rows = [], [], []
def booking(pk, ok):
    mine = [lambda: jobs.append(pk)]
    if ok: rows.append(pk); [h() for h in mine]
def careless(pk, ok):
    jobs.append(pk)
    if ok: rows.append(pk)
booking(1, True); booking(2, False); careless(3, False)
print(rows, jobs)`, ["[1] [1, 3]","[1] [1, 2, 3]","[1, 3] [1, 3]","[1] [1]"], 0, "Job 3 belongs to a booking that was rolled back."],
  ["o", `from collections import deque
class Box(deque): pass
boxes = {"ada": Box(maxlen=None), "ben": Box()}
def send(m):
    for name, b in boxes.items():
        if len(b) < 2: b.append(m)
send(1); send(2); boxes["ada"].popleft(); send(3)
print(list(boxes["ada"]), list(boxes["ben"]))`, ["[2, 3] [1, 2, 3]","[1, 2, 3] [1, 2]","[2, 3] [1, 2]","[2, 3] [2, 3]"], 2, "Ben reads too slowly, his box is full, and message 3 is lost for him."],
  ["o", `import heapq
q = []
for n, (prio, name) in enumerate([(0, "news"), (50, "ticket"), (0, "report"), (50, "refund")]): heapq.heappush(q, (-prio, n, name))
print([heapq.heappop(q)[2] for _ in range(3)])`, ["['news', 'ticket', 'report']","['refund', 'ticket', 'news']","['ticket', 'news', 'refund']","['ticket', 'refund', 'news']"], 3, "High priority first, and within the same one in order of arrival."],
  ["o", `from django.conf import settings
settings.configure()
from django.tasks import task
@task
def add(a, b): return a, b
r = add.enqueue(1, b=(2, 3))
print(r.status, r.return_value, r.is_finished, r.attempts)`, ["READY None False 0","SUCCESSFUL [1, [2, 3]] True 1","SUCCESSFUL (1, (2, 3)) True 1","RUNNING None False 1"], 1, "The default backend has already finished when `enqueue` returns, and tuples have become lists.", {"lib":"Django 6.1"}],
  ["o", `import logging
from django.conf import settings
settings.configure(); logging.disable()
from django.tasks import task
@task
def bad(): return 1 / 0
r = bad.enqueue()
try: r.return_value
except ValueError as e: text = str(e)
print(r.status, len(r.errors), r.errors[0].exception_class.__name__, text)`, ["FAILED 1 ZeroDivisionError Task failed","FAILED 1 ZeroDivisionError division by zero","SUCCESSFUL 0 None None","FAILED 3 ZeroDivisionError Task failed"], 0, "The exception stays in the result. Only reading `return_value` complains.", {"lib":"Django 6.1"}],
  ["o", `from django.conf import settings
settings.configure(TASKS={"default": {"BACKEND": "django.tasks.backends.dummy.DummyBackend"}})
from django.tasks import task, default_task_backend as backend
ran = []
@task
def mail(pk): ran.append(pk)
r = mail.enqueue(17)
print(ran, r.status, [(x.task.name, x.args) for x in backend.results])`, ["[17] SUCCESSFUL [('mail', [17])]","[] READY []","[] READY [('mail', [17])]","[] FAILED [('mail', [17])]"], 2, "The dummy carries out nothing and remembers the calls: practical in tests.", {"lib":"Django 6.1"}],
  ["o", `from django.conf import settings
settings.configure()
from django.tasks import task
from django.tasks.exceptions import InvalidTask
@task(priority=5)
def mail(pk): return pk
out = [mail.priority, mail.using(priority=50).priority, mail.priority]
try: mail.using(priority=500)
except InvalidTask: out.append("InvalidTask")
print(out, mail.name, mail.call(3))`, ["[5, 50, 50, 'InvalidTask'] mail 3","[5, 50, 5] mail 3","[5, 5, 5, 'InvalidTask'] mail None","[5, 50, 5, 'InvalidTask'] mail 3"], 3, "`using` gives a new task and leaves the old one. Allowed are −100 to 100. `call` runs the function directly.", {"lib":"Django 6.1"}],
  ["o", `from datetime import datetime
from django.conf import settings
settings.configure()
from django.tasks import task
from django.tasks.exceptions import InvalidTask
def outer():
    @task
    def inner(): pass
@task
def later(): pass
out = []
for f in (outer, lambda: later.using(run_after=datetime(2027, 1, 1)), lambda: later.using(queue_name="urgent")):
    try: f(); out.append("ok")
    except InvalidTask as e: out.append(str(e).split()[0])
print(out)`, ["['ok', 'ok', 'ok']","['Task', 'Backend', 'Queue']","['ok', 'Backend', 'Queue']","['Task', 'ok', 'ok']"], 1, "Functions within functions cannot be found by a worker, the default backend cannot postpone, and queues must be entered in `QUEUES`.", {"lib":"Django 6.1"}],
  ["t", "How do you decide what goes into a background task?", "I ask what the answer to the user needs. Saving the booking must succeed before I say so; PDF, mail and other systems can follow. Reasons to move work out are long duration, a neighbour that may fail, and the wish to repeat it. In return the user learns the result later, errors are no longer visible directly, and there is a worker to operate. For work of a few milliseconds a task is not worth it. And if the user has to wait for the result anyway, I also need a way back, usually polling."],
  ["t", "What does the tasks framework in Django 6 give you, and what not?", "It gives a common interface: the decorator task, enqueue, a TaskResult with status, errors and return value, priority, queue name and run_after, and the setting TASKS that chooses the backend. So libraries can offer tasks without choosing a queue for me. It does not contain a real queue or a worker: the default runs the task immediately in the request, the dummy only records it. It has no setting for retries, no schedules and no chains. For operation I add a package such as django-tasks-db, or keep Celery if I need those."],
  ["t", "Why should you enqueue after the commit, and what is still not solved by that?", "Before the commit other connections do not see the row, so a quick worker finds nothing; and after a rollback a job would exist for something that never happened. transaction.on_commit solves both. What remains is the moment between the commit and the call of the queue: if the process dies there, the booking exists, but no job. If that is not acceptable, the job is written into a table in the same transaction, either because the queue itself lies in this database or as an outbox that a second process empties."],
  ["t", "What does idempotent mean for a task, and how do you achieve it?", "Running it twice has the same effect as running it once. That is necessary because queues deliver at least once: a worker can die after the work, before the confirmation. I set values instead of adding, I claim the work with an update that contains the old state in its filter and look at the number of changed rows, and I give external services an idempotency key. For mails a small gap remains; I choose whether losing one or sending two is worse, and mark before or after accordingly."],
  ["t", "How do you set up retries sensibly?", "Only for errors that pass, such as timeouts, broken connections, 429 and 503; a wrong address fails at once. The distance doubles, for example from 10 seconds to a limit of 10 minutes, with a random part, so that many jobs do not return together. The number is limited, and after that the job is marked as failed and somebody is told. Each call to the outside has a timeout, or a silent server blocks the worker. And the task must be idempotent, as each repetition may meet half-finished work."],
  ["t", "Database table, RQ or Celery: how do you choose?", "I start with a table in PostgreSQL: no new service, job and data in one transaction, some hundred jobs per second with SKIP LOCKED, and I can look at it with SQL. RQ is small and simple if Redis is there anyway. Celery is worth it for schedules, chains, rate limits and thousands of jobs per second, but it wants a broker, several processes and knowledge of its defaults, such as confirming before the work. Since my code uses the task interface of Django, a later change mostly concerns the settings."],
  ["t", "How do you operate workers?", "As processes of their own, started and restarted by systemd or the container platform. On SIGTERM they finish the current job and take no new one. With each deployment they are restarted, and because old jobs may still wait, new parameters get defaults and functions keep their old name for a release. Urgent and slow work have separate queues. I watch the age of the oldest waiting job and the number of failed ones, with alarms, and delete finished rows after some days. A small heartbeat task shows that the whole chain works."],
  ["t", "Polling, server-sent events or websockets: when do you take which?", "Polling when a result comes once and a second does not matter: no new technology, works everywhere. Server-sent events when the server sends messages again and again and the client only listens, such as progress or notices; the browser reconnects by itself, but every visitor holds a connection, so I need ASGI. Websockets when both sides send often, for a chat or common editing. They cost the most: Channels, Redis between processes, own rules for login, origin and reconnection. I begin with the simplest that is enough."],
  ["t", "How do you build a live seating plan that is still right after a broken connection?", "The truth is in the database. When a visitor connects, the consumer joins the group first and then sends the complete state with a number. After each commit a message with the next number goes to the group. If the client sees that a number is missing, or reconnects, it loads the whole state again, since the channel layer keeps nothing for absent ones and drops messages for slow ones. Whether a seat is free is decided by a unique constraint when booking, and the loser gets a clear message."],
  ["t", "What do you check about security with websockets?", "The browser does not apply the same-origin rule to websockets and sends the cookies along, so I check the Origin header, in Channels with AllowedHostsOriginValidator. The user comes from the session by AuthMiddlewareStack, and connect rejects strangers. For each message I check rights and form again, since a connection may live for hours and the user may have been blocked in the meantime. I limit size and number of messages. No token stands in the address, since addresses land in logs. And it runs only over wss."],
  ["c", "A queue with retries", "Write the class `Queue(clock, tasks, max_attempts=3, base=10)`. `tasks` is a dict from name to function. `enqueue(name, *args, priority=0, delay=0)` returns a number from 1 and stores a job; an unknown name raises `KeyError`. `step()` takes the next job that is due (`clock() >= due time`): highest priority first, then the earliest due time, then the smallest number; it carries it out and returns the number, or `None` if nothing is due. If the function raises `Again`, the job is due again after `base * 2 ** (attempts - 1)` seconds, but after `max_attempts` attempts it is `\"failed\"`; every other exception makes it `\"failed\"` at once. `status(n)` returns `(status, attempts)` with `\"ready\"`, `\"done\"` or `\"failed\"`. `oldest()` returns how many seconds ago the oldest waiting job **became due for the first time** (0 if none is due). `retry_failed()` makes all failed ones ready again at once, with 0 attempts, and returns their number.", `class Again(Exception): pass

class Queue:
    def __init__(self, clock, tasks, max_attempts=3, base=10): self.clock, self.tasks, self.jobs = clock, tasks, []
    def enqueue(self, name, *args, priority=0, delay=0): self.jobs.append((name, args)); return len(self.jobs)
    def step(self):
        name, args = self.jobs.pop(0)
        self.tasks[name](*args)
        return 1`, `now, log, fail = 0, [], []
def mail(x):
    log.append(x)
    if x in fail: raise Again
def bad(): raise ValueError
q = Queue(lambda: now, {"mail": mail, "bad": bad})
assert q.step() is None and q.oldest() == 0
a, b, c, d = q.enqueue("mail", "a"), q.enqueue("mail", "b", priority=5), q.enqueue("mail", "c", delay=20), q.enqueue("mail", "d")
assert (a, b, c, d) == (1, 2, 3, 4) and [q.step() for _ in range(4)] == [2, 1, 4, None] and log == ["b", "a", "d"]
assert q.status(1) == ("done", 1) and q.status(3) == ("ready", 0) and q.oldest() == 0
now = 27; assert q.oldest() == 7 and q.step() == 3 and q.oldest() == 0
e = q.enqueue("bad"); assert q.step() == e and q.status(e) == ("failed", 1)
fail.append("x"); f = q.enqueue("mail", "x"); assert q.step() == f and q.status(f) == ("ready", 1) and q.step() is None
now = 36.9; assert q.step() is None; now = 37; assert q.oldest() == 10 and q.step() == f; now = 56; assert q.step() is None
now = 57; assert q.step() == f and q.status(f) == ("failed", 3) and q.step() is None
fail.clear(); assert q.retry_failed() == 2 and q.status(f) == ("ready", 0); assert [q.step(), q.step()] == [e, f] and q.status(f) == ("done", 1)
try: q.enqueue("nix")
except KeyError: pass
else: raise AssertionError("unknown task")
g = q.enqueue("mail", "g", delay=5); h = q.enqueue("mail", "h", delay=1); now = 100; assert q.step() == h and q.step() == g`, `class Again(Exception): pass

class Queue:
    def __init__(self, clock, tasks, max_attempts=3, base=10):
        self.clock, self.tasks, self.max, self.base, self.jobs = clock, tasks, max_attempts, base, {}

    def enqueue(self, name, *args, priority=0, delay=0):
        self.tasks[name]
        n, due = len(self.jobs) + 1, self.clock() + delay
        self.jobs[n] = {"n": n, "name": name, "args": args, "priority": priority, "due": due, "first": due, "status": "ready", "attempts": 0}
        return n

    def _due(self):
        return [j for j in self.jobs.values() if j["status"] == "ready" and self.clock() >= j["due"]]

    def step(self):
        due = self._due()
        if not due:
            return None
        job = min(due, key=lambda j: (-j["priority"], j["due"], j["n"]))
        job["attempts"] += 1
        try:
            self.tasks[job["name"]](*job["args"])
            job["status"] = "done"
        except Again:
            if job["attempts"] >= self.max:
                job["status"] = "failed"
            else:
                job["due"] = self.clock() + self.base * 2 ** (job["attempts"] - 1)
        except Exception:
            job["status"] = "failed"
        return job["n"]

    def status(self, n):
        return self.jobs[n]["status"], self.jobs[n]["attempts"]

    def oldest(self):
        return max((self.clock() - j["first"] for j in self._due()), default=0)

    def retry_failed(self):
        failed = [j for j in self.jobs.values() if j["status"] == "failed"]
        for j in failed:
            j.update(status="ready", attempts=0, due=self.clock(), first=self.clock())
        return len(failed)`],
  ["c", "The outbox", "Write the class `Shop(send)`, a tiny database with an outbox. `transaction()` is a context manager; within it `book(guest)` stores a booking and in the **same** transaction a message, and returns the id (from 1, numbers of rolled-back bookings may be used again). `book` outside a transaction raises `RuntimeError`, as does a transaction within another. An exception in the block rolls back both and is passed on. `bookings` (dict id → guest) and `waiting` (list of ids) show only committed data, even within the block. `relay(limit=None)` sends waiting messages in order by `send(id)`: a message is removed only after `send` has succeeded; if `send` raises `ConnectionError`, `relay` stops and leaves this message and all later ones. It returns the number of messages sent. `relay` must never run within a transaction (`RuntimeError`).", `from contextlib import contextmanager

class Shop:
    def __init__(self, send): self.send, self.bookings, self.waiting = send, {}, []
    @contextmanager
    def transaction(self): yield
    def book(self, guest):
        self.bookings[len(self.bookings) + 1] = guest
        self.send(len(self.bookings))
        return len(self.bookings)
    def relay(self, limit=None): return 0`, `sent, down = [], []
def send(pk):
    if pk in down: raise ConnectionError
    sent.append(pk)
s = Shop(send)
def refuses(f):
    try: f()
    except RuntimeError: return True
    return False
assert refuses(lambda: s.book("eve"))
with s.transaction():
    a, b = s.book("ada"), s.book("ben")
    assert s.bookings == {} and s.waiting == [] and refuses(s.relay)
    def nested():
        with s.transaction(): pass
    assert refuses(nested)
    s.book("cem")
assert (a, b) == (1, 2) and s.bookings == {1: "ada", 2: "ben", 3: "cem"} and s.waiting == [1, 2, 3] and sent == []
try:
    with s.transaction(): s.book("dan"); raise KeyError("no seat")
except KeyError: pass
else: raise AssertionError("must be passed on")
assert len(s.bookings) == 3 and s.waiting == [1, 2, 3], "neither booking nor message"
down.append(2); assert s.relay() == 1 and sent == [1] and s.waiting == [2, 3] and s.relay() == 0
down.clear(); assert s.relay(limit=1) == 1 and s.waiting == [3] and s.relay() == 1 and sent == [1, 2, 3] and s.relay() == 0
with s.transaction(): assert s.book("eva") == 4
assert s.waiting == [4]`, `from contextlib import contextmanager

class Shop:
    def __init__(self, send):
        self.send, self.bookings, self.waiting, self.open = send, {}, [], None

    @contextmanager
    def transaction(self):
        if self.open is not None:
            raise RuntimeError("transaction already open")
        self.open = {}
        try:
            yield self
        except BaseException:
            self.open = None
            raise
        new, self.open = self.open, None
        self.bookings |= new
        self.waiting += new

    def book(self, guest):
        if self.open is None:
            raise RuntimeError("no transaction")
        pk = max([0, *self.bookings, *self.open]) + 1
        self.open[pk] = guest
        return pk

    def relay(self, limit=None):
        if self.open is not None:
            raise RuntimeError("inside a transaction")
        n = 0
        while self.waiting and (limit is None or n < limit):
            try:
                self.send(self.waiting[0])
            except ConnectionError:
                break
            self.waiting.pop(0)
            n += 1
        return n`],
  ["c", "A live plan without gaps", "Write `Hub(capacity=3)` and `Client(hub)`. The hub keeps a dict `state` and a number. `hub.change(key, value)` changes the state (`None` removes the key), increases the number and puts `(number, key, value)` into the box of every connected client; if a box already holds `capacity` messages, the message is dropped for this client. `Client(hub)` is connected and starts with a copy of the state. `client.read()` works off its box: messages with a number not greater than its own are ignored, the next one is applied, and if one is missing, the client takes the whole state from the hub, empties its box and counts `reloads` up by one. `client.disconnect()`: from now on nothing arrives, its box is emptied; `client.connect()` connects again and takes the whole state (counts as reload too; the first connection does not; calling it while connected does nothing). `client.view` is its state. If messages at the **end** were dropped, `read()` cannot see it; therefore `hub.tick()` sends every connected client `(number, None, None)`, always, even into a full box: it changes nothing, but shows a gap.", `class Hub:
    def __init__(self, capacity=3): self.state, self.number, self.clients, self.capacity = {}, 0, [], capacity
    def change(self, key, value):
        self.state[key] = value
        for c in self.clients: c.box.append((self.number, key, value))
    def tick(self): pass

class Client:
    def __init__(self, hub): self.hub, self.box, self.view, self.reloads = hub, [], hub.state, 0; hub.clients.append(self)
    def read(self):
        for n, key, value in self.box: self.view[key] = value`, `h = Hub(); h.change("A1", "ada"); a, b = Client(h), Client(h)
assert a.view == {"A1": "ada"} and a.reloads == 0
h.change("A2", "ben"); assert a.view == {"A1": "ada"}, "a copy, not the state itself"
a.read(); assert a.view == {"A1": "ada", "A2": "ben"} == h.state and a.reloads == 0
h.change("A1", None); a.read(); assert a.view == {"A2": "ben"} and "A1" not in h.state
b.disconnect(); h.change("B1", "cem"); b.read(); assert "B1" not in b.view and b.reloads == 0
b.connect(); assert b.view == h.state and b.reloads == 1; b.connect(); assert b.reloads == 1
h.change("B2", "dan"); b.read(); assert b.view["B2"] == "dan" and b.reloads == 1
a.read()
for i in range(4): h.change(f"C{i}", i)
a.read(); assert "C3" not in a.view and a.view["C1"] == 1 and a.reloads == 0, "the last one was dropped"
h.tick(); a.read(); assert a.view == h.state and a.reloads == 1
h.tick(); a.read(); assert a.reloads == 1, "no gap"
b.read(); h.change("D", 1); b.read(); assert b.view == h.state and b.reloads == 2
for i in range(5): h.change("E", i)
h.tick(); a.read(); assert a.view["E"] == 4 and a.reloads == 2
h.change("F", 1); c = Client(h); c.read(); assert c.view == h.state and c.reloads == 0 and c.view is not h.state
a.disconnect(); h.tick(); a.read(); assert "F" not in a.view`, `class Hub:
    def __init__(self, capacity=3):
        self.state, self.number, self.clients, self.capacity = {}, 0, [], capacity

    def change(self, key, value):
        self.number += 1
        if value is None:
            self.state.pop(key, None)
        else:
            self.state[key] = value
        for client in self.clients:
            if len(client.box) < self.capacity:
                client.box.append((self.number, key, value))

    def tick(self):
        for client in self.clients:
            client.box.append((self.number, None, None))

class Client:
    def __init__(self, hub):
        self.hub, self.box, self.reloads = hub, [], 0
        self._join()

    def _join(self):
        self.hub.clients.append(self)
        self._load()

    def _load(self):
        self.box.clear()
        self.view, self.number = dict(self.hub.state), self.hub.number

    def connect(self):
        if self not in self.hub.clients:
            self._join()
            self.reloads += 1

    def disconnect(self):
        if self in self.hub.clients:
            self.hub.clients.remove(self)
        self.box.clear()

    def read(self):
        while self.box:
            number, key, value = self.box.pop(0)
            missing = number > self.number if key is None else number > self.number + 1
            if missing:
                self._load()
                self.reloads += 1
                return
            if key is None or number <= self.number:
                continue
            self.number = number
            if value is None:
                self.view.pop(key, None)
            else:
                self.view[key] = value`],
],
/* == end django-tasks-channels == */
/* == django-deployment == */
'django-deployment': [
  ["m", "Why must a new version fit the old state of the database for a while?", ["Because migrations are slow","Because old and new processes run side by side during the deployment","Because Django keeps two databases","Because the cache still holds old pages"], 1, "And because you may want to go back to the old version."],
  ["m", "What does `bool(\"False\")` give in Python?", ["`True`","`False`","It raises `ValueError`","`None`"], 0, "Every non-empty text is true. Environment variables must be translated."],
  ["m", "Why `os.environ[\"SECRET_KEY\"]` and not `.get(\"SECRET_KEY\", \"dev\")`?", ["It is faster","`.get` does not work with secrets","Without the variable the process should not start at all","Django demands it"], 2, "A silent default would be a key that everybody can read in the code."],
  ["m", "What does the manifest storage put into the file name?", ["The date","The version of Django","A random number","A hash of the content"], 3, "New content, new name. So the browser may keep the file for a year."],
  ["m", "A page gives 500 with “Missing staticfiles manifest entry”. The reason?", ["The browser has an old cache","The file was not there when `collectstatic` ran","`DEBUG` is on","The CDN is down"], 1, "Run it while building, and test a page with this storage."],
  ["m", "What happens to uploads in the folder of a container?", ["They are gone after the next deployment","Django copies them into the database","They are given to all servers","They become static files"], 0, "Use an object store or a shared disk with a backup."],
  ["m", "Why serve uploads from a domain of their own?", ["It is cheaper","For better search results","An uploaded HTML or SVG file could otherwise run scripts with the cookies of your site","Because Django demands it"], 2, "A foreign domain has no access to the session."],
  ["m", "40 requests per second, 150 ms each. How many are being worked on at the same time?", ["40","15","267","6"], 3, "Rate × duration. Add a reserve for peaks."],
  ["m", "What do more workers do to a slow database?", ["They relieve it","They send it even more work at the same time","Nothing","They cache its answers"], 1, "First find out where the time goes."],
  ["m", "Which statement about the connection pool (Django 5.1 and later) is right?", ["It works with every database","It replaces PgBouncer in each case","It is for PostgreSQL with psycopg 3, and `CONN_MAX_AGE` must be 0","It is on by default"], 2, "`\"OPTIONS\": {\"pool\": True}` or a dict with sizes."],
  ["m", "What should a liveness check ask?", ["Only whether the process itself answers","Database and Redis","All neighbours","Whether the user is logged in"], 0, "A restart does not repair a database."],
  ["m", "What happens if `/ready/` answers 503?", ["The process is restarted","The deployment is rolled back","The database is restarted","The process gets no requests for the moment, but stays alive"], 3, "As soon as it answers 200 again, visitors come back."],
  ["m", "Which first step fits “expand, then contract” for renaming a column?", ["`RenameField`","Add the new column, allowed to be empty","Delete the old column","Stop all servers"], 1, "Then the code writes both, old rows are filled in, and only at the end is the old one deleted."],
  ["m", "What is often the cheapest way to give a field a better name?", ["A new table","A view in SQL","`db_column` with the old name","Five deployments"], 2, "The table stays as it is, only Python uses the new name."],
  ["m", "What is the advantage of `db_default` over `default`?", ["The database fills the value in, also for code that does not know the column","It can be computed in Python","It is shown in forms","It works without a migration"], 0, "With `default` alone the insert of the old version fails for a NOT NULL column."],
  ["m", "Why does `AddIndexConcurrently` need `atomic = False`?", ["To be faster","Because Django cannot count otherwise","Because of the test database","PostgreSQL does not allow this statement within a transaction"], 3, "In return writing goes on while the index is built."],
  ["m", "What is `lock_timeout` good for in migrations?", ["It ends idle connections","The statement gives up instead of making all others queue behind it","It speeds up `ALTER TABLE`","It locks the table for longer"], 1, "A failed migration is tried again, a standing site is an outage."],
  ["m", "What speaks for one table with a tenant column?", ["Best separation","A backup per customer","One migration and one pool for thousands of tenants","No code is needed"], 2, "In return the separation is only a condition in each query."],
  ["m", "No tenant is set, and the manager is asked. What is best?", ["An exception","An empty list","All rows","The first tenant"], 0, "All rows would be a leak, an empty list a mistake that nobody sees."],
  ["m", "Where should `migrate` run in a deployment with six containers?", ["In each container at the start","On the computer of a developer","After all old processes have ended","Once, as a step of its own before the new processes"], 3, "Otherwise six processes migrate at the same time."],
  ["o", `env = {"DEBUG": "False", "WORKERS": "4"}
def flag(name): return env.get(name, "").lower() in ("1", "true", "yes")
print(bool(env["DEBUG"]), flag("DEBUG"), env["WORKERS"] * 2, flag("NIX"))`, ["False False 8 False","True False 44 False","True True 44 False","True False 8 False"], 1, "All values are texts: `\"False\"` is true, and `\"4\" * 2` is `\"44\"`."],
  ["o", `import hashlib
def name(file, content):
    stem, ext = file.split(".")
    return f"{stem}.{hashlib.md5(content.encode()).hexdigest()[:4]}.{ext}"
a, b, c = name("site.css", "navy"), name("site.css", "black"), name("site.css", "navy")
print(a == c, a == b, len(a))`, ["True True 13","False False 13","True False 13","True False 8"], 2, "Same content, same name; other content, other name."],
  ["o", `def connections(servers, workers, threads, extra): return servers * workers * threads + extra
normal = connections(3, 4, 4, 10)
deploying = connections(3 * 2, 4, 4, 10)
print(normal, deploying, deploying > 100)`, ["58 106 True","58 116 True","48 96 False","58 68 False"], 0, "During the deployment old and new processes run at the same time."],
  ["o", `def cluster(live_asks_redis, redis):
    alive = 4
    for up in redis:
        if live_asks_redis and not up: alive = 0
        elif alive < 4: alive += 1
    return alive
history = [True, False, True, True]
print(cluster(True, history), cluster(False, history))`, ["4 4","0 4","2 2","2 4"], 3, "After the failure all four restart, and they come back only one by one."],
  ["o", `table = {"guest"}
v1, v2, v3 = {"guest"}, {"guest", "name"}, {"name"}
def fits(*versions): return all(v <= table for v in versions)
r = [fits(v1, v2)]
table.add("name"); r += [fits(v1, v2), fits(v2, v3)]
table.discard("guest"); r += [fits(v2, v3), fits(v3)]
print(r)`, ["[True, True, True, True, True]","[False, True, True, False, True]","[False, True, True, True, True]","[False, False, True, False, True]"], 1, "First add, then new code. The old column goes only when nobody asks for it any more."],
  ["o", `from contextvars import ContextVar
tenant = ContextVar("tenant")
rows = [("leeds", "Hamlet"), ("york", "Medea")]
def shows(): return [t for h, t in rows if h == tenant.get()]
try: a = shows()
except LookupError: a = "LookupError"
token = tenant.set("york"); b = shows(); tenant.reset(token)
print(a, b, tenant.get("nobody"))`, ["LookupError ['Medea'] nobody","[] ['Medea'] york","['Hamlet', 'Medea'] ['Medea'] nobody","LookupError ['Medea'] york"], 0, "Without a default `get` raises an exception: forgetting is loud."],
  ["o", `def queue(events, lock_timeout):
    free_at, waits = 0, []
    for start, length, kind in events:
        begin = max(start, free_at)
        if kind == "alter" and begin - start > lock_timeout: waits.append("gave up"); continue
        free_at = begin + length if kind != "read" else free_at
        waits.append(begin - start)
    return waits
events = [(0, 60, "report"), (1, 1, "alter"), (2, 0, "read")]
print(queue(events, 999), queue(events[1:], 999), queue(events, 2)[1])`, ["[0, 59, 0] [0, 0] gave up","[0, 0, 0] [0, 0] 59","[0, 59, 59] [0, 0] gave up","[0, 59, 59] [0, 1] 2"], 2, "Behind the waiting `ALTER` everybody waits. With a limit it gives up."],
  ["o", `from django.conf import settings
settings.configure(DATABASES={"default": {"ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}})
import django; django.setup()
from django.db import connection, models
class Show(models.Model):
    title = models.TextField()
    places = models.IntegerField(db_default=80)
    price = models.IntegerField(default=18)
    class Meta: app_label = "box"
with connection.schema_editor() as e: e.create_model(Show)
def insert(names, values):
    with connection.cursor() as c:
        try: c.execute(f"INSERT INTO box_show ({names}) VALUES ({values})"); return "ok"
        except Exception as e: return type(e).__name__
print(insert("title", "'Hamlet'"), insert("title, price", "'Hamlet', 5"), Show.objects.get().places)`, ["ok ok 80","IntegrityError ok 80","IntegrityError IntegrityError 80","ok ok None"], 1, "`default` lives only in Python, `db_default` in the table.", {"lib":"Django 6.1"}],
  ["o", `from django.conf import settings
settings.configure()
from django.core.checks import run_checks
import django; django.setup()
before = {m.id for m in run_checks(tags=["security"], include_deployment_checks=True)}
print(settings.DEBUG, settings.ALLOWED_HOSTS, "security.W018" in before, "security.W009" in before)`, ["True [] True True","False ['*'] False True","False [] False False","False [] False True"], 3, "`DEBUG` is off by default (W018 would be “DEBUG is on”). The missing key is reported as W009.", {"lib":"Django 6.1"}],
  ["o", `from django.conf import settings
settings.configure(ROOT_URLCONF=__name__, ALLOWED_HOSTS=["lantern.example"], MIDDLEWARE=[f"{__name__}.live", "django.middleware.common.CommonMiddleware"])
import django, logging; django.setup(); logging.disable()
from django.http import HttpResponse
from django.test import Client
from django.urls import path
def live(get_response): return lambda request: HttpResponse("ok") if request.path == "/live/" else get_response(request)
urlpatterns = [path("ready/", lambda request: HttpResponse("ok"))]
probe = Client(headers={"host": "10.0.0.7"})
print([probe.get(p).status_code for p in ("/live/", "/ready/")])`, ["[200, 400]","[400, 400]","[200, 200]","[200, 404]"], 0, "The middleware at the top answers before anybody looks at the host. The other address fails at `ALLOWED_HOSTS`.", {"lib":"Django 6.1"}],
  ["o", `from django.conf import settings
settings.configure(DATABASES={"default": {"ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}})
import django; django.setup()
from django.db import connection, models
class Booking(models.Model):
    customer_name = models.TextField(db_column="guest")
    class Meta: app_label = "box"
with connection.schema_editor() as e: e.create_model(Booking)
Booking.objects.create(customer_name="Ada")
with connection.cursor() as c:
    c.execute("SELECT guest FROM box_booking"); row = c.fetchone()
print(row, Booking.objects.filter(customer_name="Ada").count(), Booking._meta.get_field("customer_name").column)`, ["('Ada',) 0 customer_name","(None,) 1 guest","('Ada',) 1 guest","('Ada',) 1 customer_name"], 2, "The new name exists only in Python, so no migration of the table is necessary.", {"lib":"Django 6.1"}],
  ["o", `from django.conf import settings
settings.configure(DATABASES={"default": {"ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}})
import django; django.setup()
from django.db import IntegrityError, connection, models
class Show(models.Model):
    theatre, title = models.TextField(), models.TextField()
    class Meta: app_label = "box"; constraints = [models.UniqueConstraint(fields=["theatre", "title"], name="u")]
with connection.schema_editor() as e: e.create_model(Show)
out = []
for t, title in (("leeds", "Hamlet"), ("york", "Hamlet"), ("leeds", "Hamlet")):
    try: Show.objects.create(theatre=t, title=title); out.append("ok")
    except IntegrityError: out.append("IntegrityError")
print(out)`, ["['ok', 'IntegrityError', 'IntegrityError']","['ok', 'ok', 'ok']","['ok', 'IntegrityError', 'ok']","['ok', 'ok', 'IntegrityError']"], 3, "With the tenant in the constraint, York may play Hamlet too.", {"lib":"Django 6.1"}],
  ["t", "How do you structure settings for several environments?", "One package with base for everything common and small modules for local, test and production, chosen by DJANGO_SETTINGS_MODULE. What differs from place to place comes from environment variables, above all secrets. The strict value is the default: DEBUG off, no hosts. A missing secret stops the start with a clear message, ideally all missing ones at once. Texts are translated in one place, because bool(\"False\") is True. Production settings are checked in the pipeline by check --deploy. Secrets never stand in Git and differ between the environments."],
  ["t", "Describe a zero-downtime deployment of a Django application.", "One image is built with collectstatic inside and tested. check --deploy runs, then migrate exactly once, with migrations that also fit the running old version. New processes start, and only after their readiness check answers do they receive traffic. Old ones get SIGTERM, finish their requests and end; task workers are restarted as well. Afterwards I watch error rate, response time and the age of the oldest task. Going back means starting the previous image, which works because the table still fits it."],
  ["t", "How do you rename a column that is in constant use?", "First I ask whether db_column is enough: a new name in Python, the old one in the table. If not, expand and contract over several deployments: add the new column that may be empty; deploy code that writes both and still reads the old one; fill old rows in small portions; deploy code that reads the new one; then code that no longer writes the old one; finally remove the column. Each state fits the version before and after, so I can go back at any point except after the last step."],
  ["t", "Which migrations are dangerous on a large table, and what do you do instead?", "Everything that holds a strong lock for long: CREATE INDEX without CONCURRENTLY blocks writing, a constraint that checks all rows, a changed column type that rewrites the table. And even a short ALTER TABLE is dangerous if it waits behind a long query, since all others queue up behind it. So I set lock_timeout, use AddIndexConcurrently with atomic False, add constraints as NOT VALID and validate them later, use db_default for new columns, and fill data in portions outside the migration. I read sqlmigrate before each one."],
  ["t", "What is the difference between liveness and readiness, and what goes wrong if you mix them?", "Liveness asks whether the process itself is alive; if not, the platform restarts it. So it must not ask neighbours, since a restart does not repair them. Readiness asks whether the process can take requests now, for example whether the database answers; if not, it merely gets no traffic. If the database stands in the liveness check, a short failure makes the platform restart all processes at once, and a small fault becomes an outage. Both should be cheap, have a short time limit and need no login or host check."],
  ["t", "How do you calculate the number of workers and database connections?", "Requests at the same time are rate times duration: 40 per second with 150 milliseconds are 6, and I plan two to three times that. For waiting on the database threads are enough, for computing I need processes, about the number of cores. Then I check the other side: servers times workers times threads gives the connections, doubled during deployments, plus task workers, cron and the admin of the database. If this comes near the limit, I use a pool in Django or PgBouncer. More workers never repair slow queries."],
  ["t", "Which ways are there to separate tenants, and how do you choose?", "A database per tenant separates best, with its own backup and place, but migrations and connections multiply. A schema per tenant lies in the middle. One table with a tenant column is the cheapest and scales to thousands, but a forgotten condition shows foreign data. I choose the column unless law, contract or very large customers demand more. Then the tenant belongs into every unique constraint, index, cache key, file path and task, and I leave open the way to move a large customer to a database of its own."],
  ["t", "How do you prevent a forgotten filter from showing foreign data?", "The filter must not depend on memory. A middleware sets the tenant in a ContextVar and resets it, the default manager filters by it and raises an exception if none is set. For work across tenants there is a second manager with a conspicuous name. Because raw SQL, related fields of forms and the admin can go round it, row-level security in PostgreSQL is the second wall, with a role that does not own the tables. A test creates two tenants, calls all addresses and looks for data of the other one."],
  ["t", "How do you deal with static files and uploads in production?", "Static files belong to the code: collectstatic runs while building, the manifest storage puts a hash into the names, and WhiteNoise or a CDN hands them out with a year of caching. Uploads belong to the data: they go to an object store by the default storage, since a container forgets them. They are foreign content, so they come from a domain of their own, with checked type and size and with names I choose. Private files are given out by a view that checks the right and redirects to a signed address that is valid for a short time."],
  ["t", "A deployment raises the error rate from 0.1 to 4 percent. What do you do?", "First back: I start the previous image, which is possible because the migrations fit it, and tell the team. If the function is behind a switch, turning it off may be enough. I do not take migrations back in a hurry, for that could delete data. When the rate is normal again, I look into logs and traces of these minutes, find the request that fails, write a test that shows it, and repair it. Afterwards I ask why the tests and the check before full traffic did not find it, and improve that."],
  ["c", "Settings from the environment", "Write `load(env, spec)`. `spec` is a dict from name to `Var(kind, default=REQUIRED, secret=False)`; `kind` is `str`, `int`, `bool`, `list` or a function. `bool`: `1 true yes on` and `0 false no off`, regardless of case, everything else is an error. `list`: separated by commas, without blanks at the edges and without empty parts. Blanks around every value are removed; an empty value counts as missing. Missing with a default: the default as it is. Collect **all** problems and raise one `ConfigError` whose attribute `problems` is a sorted list of texts: `\"NAME: missing\"` or `\"NAME: invalid 'value'\"`, with `***` instead of the value for secrets (`\"NAME: invalid ***\"`). For names in `env` that begin with `LANTERN_` and are not in `spec`, `\"NAME: unknown\"` is added. The result is an object whose attributes are the names in lower case; its `repr` shows `***` for secrets, in the form `Config(debug=False, key=***)`, in the order of `spec`.", `REQUIRED = object()
class ConfigError(Exception): pass

class Var:
    def __init__(self, kind, default=REQUIRED, secret=False): self.kind, self.default, self.secret = kind, default, secret

def load(env, spec):
    class Config: pass
    c = Config()
    for name, var in spec.items():
        setattr(c, name.lower(), var.kind(env[name]))
    return c`, `spec = {"DEBUG": Var(bool, False), "KEY": Var(str, secret=True), "PORT": Var(int, 8000), "HOSTS": Var(list, None), "RATE": Var(float, 0.5)}
c = load({"KEY": " s3 ", "HOSTS": "a.example, b.example,,"}, spec)
assert (c.debug, c.key, c.port, c.hosts, c.rate) == (False, "s3", 8000, ["a.example", "b.example"], 0.5)
assert repr(c) == "Config(debug=False, key=***, port=8000, hosts=['a.example', 'b.example'], rate=0.5)"
for text, value in {"False": False, "0": False, "off": False, "YES": True, " on ": True, "1": True}.items(): assert load({"KEY": "k", "DEBUG": text}, spec).debug is value, text
assert load({"KEY": "k", "PORT": "  ", "RATE": "0.25"}, spec).port == 8000
def problems(env, s=spec):
    try: load(env, s)
    except ConfigError as e: return e.problems
    return []
assert problems({}) == ["KEY: missing"] and problems({"KEY": ""}) == ["KEY: missing"]
assert problems({"PORT": "80a", "DEBUG": "maybe", "LANTERN_X": "1", "PATH": "/"}) == ["DEBUG: invalid 'maybe'", "KEY: missing", "LANTERN_X: unknown", "PORT: invalid '80a'"]
assert problems({"PIN": "12x"}, {"PIN": Var(int, secret=True)}) == ["PIN: invalid ***"]
assert problems({"LANTERN_A": "1"}, {"LANTERN_A": Var(int)}) == []`, `REQUIRED = object()

class ConfigError(Exception):
    def __init__(self, problems):
        super().__init__("; ".join(problems))
        self.problems = problems

class Var:
    def __init__(self, kind, default=REQUIRED, secret=False): self.kind, self.default, self.secret = kind, default, secret

class Config:
    def __init__(self, values, secrets):
        self.__dict__.update(values)
        self._names, self._secrets = list(values), secrets

    def __repr__(self):
        return f"Config({', '.join(f'{n}=' + ('***' if n in self._secrets else repr(getattr(self, n))) for n in self._names)})"

def convert(kind, text):
    if kind is bool:
        if text.lower() in ("1", "true", "yes", "on"):
            return True
        if text.lower() in ("0", "false", "no", "off"):
            return False
        raise ValueError(text)
    if kind is list:
        return [part.strip() for part in text.split(",") if part.strip()]
    return kind(text)

def load(env, spec):
    values, problems = {}, [f"{name}: unknown" for name in env if name.startswith("LANTERN_") and name not in spec]
    for name, var in spec.items():
        text = env.get(name, "").strip()
        if not text:
            if var.default is REQUIRED:
                problems.append(f"{name}: missing")
            else:
                values[name.lower()] = var.default
            continue
        try:
            values[name.lower()] = convert(var.kind, text)
        except ValueError:
            problems.append(f"{name}: invalid {'***' if var.secret else repr(text)}")
    if problems:
        raise ConfigError(sorted(problems))
    return Config(values, {name.lower() for name, var in spec.items() if var.secret})`],
  ["c", "Does each step fit two versions?", "Write `check(columns, steps)`, which looks at a rollout. `columns` is a dict from column to `\"null\"`, `\"default\"` or `\"required\"` (NOT NULL without a default in the table). A step is `(\"deploy\", name, reads, writes)` with two sets of columns, or one of the changes `(\"add\", column, kind)`, `(\"drop\", column)`, `(\"rename\", old, new)`, `(\"require\", column)` (now `\"required\"`). During a `deploy` the previous **and** the new version run at the same time, afterwards only the new one. A change happens while the version deployed last is running. A version fits if all columns that it reads or writes exist and it writes every column that is `\"required\"`. Return a list of problems `(number of the step from 0, version, text)`, with `\"no column X\"` or `\"must write X\"`; per step first the previous and then the new version, for each version sorted alphabetically by text. Before the first `deploy` there is no version.", `def check(columns, steps):
    problems = []
    for i, step in enumerate(steps):
        if step[0] == "add": columns[step[1]] = step[2]
        elif step[0] == "drop": del columns[step[1]]
    return problems`, `v1 = ("deploy", "v1", {"guest"}, {"guest"}); start = {"guest": "required"}
assert check(start, [v1]) == [] and start == {"guest": "required"}, "do not change the argument"
assert check(start, [v1, ("rename", "guest", "name"), ("deploy", "v2", {"name"}, {"name"})]) == [(1, "v1", "must write name"), (1, "v1", "no column guest"), (2, "v1", "must write name"), (2, "v1", "no column guest")]
assert check(start, [v1, ("deploy", "v2", {"name"}, {"name"})]) == [(1, "v2", "must write guest"), (1, "v2", "no column name")]
good = [v1, ("add", "name", "null"), ("deploy", "v2", {"guest"}, {"guest", "name"}), ("deploy", "v3", {"name"}, {"guest", "name"}), ("add", "x", "default")]
assert check(start, good) == []
early = good[:4] + [("deploy", "v4", {"name"}, {"name"}), ("drop", "guest")]
assert check(start, early) == [(4, "v4", "must write guest")], "guest must become voluntary first"
opt = {"guest": "null"}
assert check(opt, good[:4] + [("deploy", "v4", {"name"}, {"name"}), ("drop", "guest"), ("require", "name")]) == []
assert check(opt, [v1, ("add", "name", "required")]) == [(1, "v1", "must write name")] and check(opt, [v1, ("add", "name", "default")]) == []
assert check(opt, [v1, ("add", "name", "null"), ("deploy", "v2", {"name"}, {"name"}), ("drop", "guest")]) == [] and check(opt, [("add", "z", "required")]) == []`, `def check(columns, steps):
    columns, problems, current = dict(columns), [], None

    def test(i, version):
        _, name, reads, writes = version
        texts = [f"no column {c}" for c in reads | writes if c not in columns]
        texts += [f"must write {c}" for c, kind in columns.items() if kind == "required" and c not in writes]
        problems.extend((i, name, text) for text in sorted(texts))

    for i, step in enumerate(steps):
        match step:
            case ("add", column, kind):
                columns[column] = kind
            case ("drop", column):
                del columns[column]
            case ("rename", old, new):
                columns[new] = columns.pop(old)
            case ("require", column):
                columns[column] = "required"
        if current:
            test(i, current)
        if step[0] == "deploy":
            current = step
            test(i, current)
    return problems`],
  ["c", "Tables with tenants", "Write the class `Tenants` with `use(name)` (context manager) and `table(unique=())`. Without a tenant every access to a table raises `NoTenant`. `use` can be nested, and afterwards the previous one holds again, also after an exception; the tenant must be separate for each thread and each asyncio task (`contextvars`). A table has `add(**row)` → id (from 1, common to all tenants; a value `tenant` in the row is a `ValueError`), `get(id)` → copy of the row with `id` (for foreign and missing ones `KeyError`), `find(**where)` → list of copies in order of the ids, `change(id, **values)` and `remove(id)` (foreign ones: `KeyError`). `unique` is a tuple of columns that must be unique **together per tenant**; violating it raises `ValueError` and changes nothing. No returned row contains the tenant. `table.all_tenants()` returns, without any tenant set, a list of `(tenant, row)`; if a tenant **is** set, that raises `RuntimeError`, so that nobody uses it by accident in a request.", `class NoTenant(Exception): pass

class Tenants:
    def __init__(self): self.current = None
    def use(self, name): self.current = name
    def table(self, unique=()): return Table()

class Table:
    def __init__(self): self.rows = {}
    def add(self, **row): self.rows[len(self.rows) + 1] = row; return len(self.rows)
    def get(self, pk): return self.rows[pk]
    def find(self, **where): return list(self.rows.values())`, `import asyncio
t = Tenants(); shows = t.table(unique=("title",)); free = t.table()
def raises(kind, f, *a, **k):
    try: f(*a, **k)
    except kind: return True
    return False
assert raises(NoTenant, shows.find) and raises(NoTenant, shows.add, title="x") and raises(NoTenant, shows.get, 1) and shows.all_tenants() == []
with t.use("leeds"):
    a = shows.add(title="Hamlet", places=80); assert shows.get(a) == {"id": a, "title": "Hamlet", "places": 80}
    with t.use("york"):
        b = shows.add(title="Hamlet", places=5); c = shows.add(title="Medea", places=5)
        assert [r["id"] for r in shows.find()] == [b, c] and raises(KeyError, shows.get, a) and raises(KeyError, shows.change, a, places=1) and raises(KeyError, shows.remove, a)
    assert [r["title"] for r in shows.find()] == ["Hamlet"] and shows.find(places=5) == []
    assert raises(ValueError, shows.add, title="Hamlet") and raises(ValueError, shows.add, title="x", tenant="york") and len(shows.find()) == 1
    d = shows.add(title="Faust", places=80); assert d == 4 and raises(ValueError, shows.change, d, title="Hamlet") and shows.get(d)["title"] == "Faust"
    shows.change(d, title="Faust", places=1); row = shows.get(d); row["places"] = 99; assert shows.find(title="Faust")[0]["places"] == 1
    assert raises(ValueError, shows.change, d, tenant="york") and raises(RuntimeError, shows.all_tenants)
    shows.remove(d); assert raises(KeyError, shows.get, d) and shows.find(nix=1) == []
    free.add(x=1); free.add(x=1); assert len(free.find()) == 2
def boom():
    with t.use("york"): raise OSError
assert raises(OSError, boom) and raises(NoTenant, shows.find)
assert [(x, r["title"]) for x, r in shows.all_tenants()] == [("leeds", "Hamlet"), ("york", "Hamlet"), ("york", "Medea")]
async def ask(name):
    with t.use(name): await asyncio.sleep(0); return len(shows.find())
async def both(): return await asyncio.gather(ask("leeds"), ask("york"), ask("bath"))
assert asyncio.run(both()) == [1, 2, 0]`, `from contextlib import contextmanager
from contextvars import ContextVar

class NoTenant(Exception): pass

class Tenants:
    def __init__(self): self.current = ContextVar("tenant")

    @contextmanager
    def use(self, name):
        token = self.current.set(name)
        try:
            yield
        finally:
            self.current.reset(token)

    def table(self, unique=()):
        return Table(self.current, unique)

class Table:
    def __init__(self, current, unique):
        self.current, self.unique, self.rows, self.last = current, unique, {}, 0

    def _tenant(self):
        try:
            return self.current.get()
        except LookupError:
            raise NoTenant from None

    def _own(self, pk):
        tenant = self._tenant()
        owner, row = self.rows[pk]
        if owner != tenant:
            raise KeyError(pk)
        return row

    def _check(self, new, pk=None):
        if "tenant" in new:
            raise ValueError("tenant is set by the context")
        if self.unique:
            key = [new.get(c) for c in self.unique]
            for n, (owner, row) in self.rows.items():
                if owner == self._tenant() and n != pk and [row.get(c) for c in self.unique] == key:
                    raise ValueError(f"not unique: {key}")

    def add(self, **row):
        tenant = self._tenant()
        self._check(row)
        self.last += 1
        self.rows[self.last] = tenant, dict(row)
        return self.last

    def get(self, pk):
        return {"id": pk, **self._own(pk)}

    def find(self, **where):
        tenant, missing = self._tenant(), object()
        return [{"id": pk, **row} for pk, (owner, row) in self.rows.items()
                if owner == tenant and all(row.get(k, missing) == v for k, v in where.items())]

    def change(self, pk, **values):
        row = self._own(pk)
        new = {**row, **values}
        self._check(new, pk)
        row.update(values)

    def remove(self, pk):
        self._own(pk)
        del self.rows[pk]

    def all_tenants(self):
        if self.current.get(None) is not None:
            raise RuntimeError("a tenant is set")
        return [(owner, {"id": pk, **row}) for pk, (owner, row) in self.rows.items()]`],
],
/* == end django-deployment == */
/* == drf-auth-permissions == */
'drf-auth-permissions': [
  ["m", "What does authentication decide in DRF?", ["Whether the caller may do something","Who the caller is","Which rows exist","How often somebody may ask"], 1, "It sets `request.user` and `request.auth`. The permission decides about yes or no."],
  ["m", "What does an authenticator return if the header is not of its kind?", ["`None`","`False`","`(None, None)`","It raises `AuthenticationFailed`"], 0, "Then the next class is asked."],
  ["m", "A token has the right scheme but is unknown. What should the class do?", ["Return `None`","Return an anonymous user","Raise `AuthenticationFailed`","Create the token"], 2, "Otherwise the caller goes on as a stranger, and public pages answer as if all were well."],
  ["m", "Which proof fits a website on the same domain best?", ["A JWT in `localStorage`","Basic authentication","An API key in the JavaScript","The session cookie"], 3, "No script can read it, and a logout works at once. Changes need the CSRF header."],
  ["m", "`SessionAuthentication` answers “CSRF Failed”. What is missing?", ["The cookie `sessionid`","The header `X-CSRFToken`","`ALLOWED_HOSTS`","The scheme `Bearer`"], 1, "For logged-in users DRF checks the token itself for each change."],
  ["m", "What is weak about `rest_framework.authtoken`?", ["One token per user, without expiry, stored in plain text","It is too long","It works only over HTTP","It cannot be deleted"], 0, "For operation take several tokens per user, hashed and with an expiry date."],
  ["m", "Why is SHA-256 enough for tokens, but not for passwords?", ["Tokens are not secret","SHA-256 is slower with long texts","32 random bytes cannot be guessed, passwords of people can","Tokens carry a salt"], 2, "Slow hashes protect weak secrets. A random token is not weak."],
  ["m", "When does a JWT pay off?", ["Always, since it is modern","When users must be blocked at once","When there is only one server","When other services check it without your database"], 3, "Its signature replaces the query. In return it cannot be withdrawn until it expires."],
  ["m", "Which key does another service need to check an RS256 token?", ["The private one","The public one","`SECRET_KEY`","None"], 1, "With HS256 it would need the secret itself and could make tokens of its own."],
  ["m", "When is `has_object_permission` asked?", ["When `get_object()` or `check_object_permissions()` is called","Before each request","For every row in a list","When the serializer runs"], 0, "In an `APIView` that fetches the object itself, nobody asks it."],
  ["m", "Why does DRF not check object permissions in lists?", ["By mistake","Lists are always public","It would have to check each row in Python; the rows are limited by `get_queryset`","Because of the pagination"], 2, "A list protected only by `IsOwner` shows everything."],
  ["m", "What right does `DjangoModelPermissions` demand for GET?", ["`view`","`change`","`is_staff`","None, being logged in is enough"], 3, "If you want `view`, extend `perms_map` in a subclass."],
  ["m", "What does `IsAdminUser` check?", ["`is_superuser`","`is_staff`","The group “Admin”","Whether the admin is installed"], 1, "The name is misleading. Staff status is enough."],
  ["m", "What is lost when you combine permissions with `&` or `|`?", ["Your own `message`","`has_object_permission`","The order","`request.auth`"], 0, "The client only reads the general sentence."],
  ["m", "No login, and yet 403 instead of 401. Why?", ["The user is blocked","The token has expired","The first authentication class has no `authenticate_header`","`AllowAny` is missing"], 2, "`SessionAuthentication` has none. Put the token class first."],
  ["m", "What should a client do at 403?", ["Log in again","Repeat the request","Wait for `Retry-After`","Show a message and not repeat it"], 3, "It is known who is asking, but it is not permitted. At 401 a new proof would help."],
  ["m", "Which rights does a token with scopes have?", ["All of its scopes, even if the user has fewer","Those that both the user and the token have","All of the user","Those of the group “API”"], 1, "A token may only narrow what its owner may do."],
  ["m", "What happens to API tokens when the password is changed?", ["Nothing, unless you delete them","They expire at once","They are hashed anew","They become read-only"], 0, "Sessions contain a hash of the password, your tokens do not."],
  ["m", "What does an open login endpoint need in any case?", ["`IsAuthenticated`","A JWT","A throttle, by address and by account","A cache"], 2, "It is an invitation to guess passwords."],
  ["m", "Which test finds a forgotten `permission_classes`?", ["A test with the superuser","A test of the serializer","A test for the number of queries","One that calls all routes without a login and expects 401"], 3, "Except for a short list of public addresses."],
  ["o", `def token(h): return ("ada", "t1") if h == "Bearer good" else None
def key(h): return ("till", "k1") if h.startswith("Key ") else None
def who(h):
    for f in (token, key):
        if r := f(h): return r[0]
    return "anonymous"
print(who("Bearer good"), who("Key 5"), who("Bearer bad"))`, ["ada till 401","ada till anonymous","ada anonymous anonymous","ada till till"], 1, "The wrong token gives `None` here and passes as “no proof”. It should raise an exception."],
  ["o", `class P:
    def has(self, u): return True
    def has_obj(self, u, o): return True
class Owner(P):
    def has_obj(self, u, o): return o == u
class Staff(P):
    def has(self, u): return u == "boss"
def either(u, ps): return any(p.has(u) for p in ps)
print(either("eve", [Owner(), Staff()]), either("eve", [Staff()]), Owner().has_obj("eve", "ada"))`, ["True False False","False False False","True True False","True False True"], 0, "For the first question `Owner` says yes by default. So a list with Owner OR Staff is open."],
  ["o", `rows = {1: "ada", 2: "ben"}
def detail(user, pk): return 200 if rows[pk] == user else 403
def listing(user): return list(rows)
def own(user, pk=None):
    mine = [k for k, v in rows.items() if v == user]
    return mine if pk is None else 200 if pk in mine else 404
print(detail("ada", 2), listing("ada"), own("ada"), own("ada", 2))`, ["403 [1] [1] 404","403 [1, 2] [1, 2] 403","403 [1, 2] [1] 404","404 [1, 2] [1] 404"], 2, "The object is protected, the list is not. Limited rows solve both."],
  ["o", `import hashlib
table = {hashlib.sha256(b"t-1").hexdigest(): "ada"}
def user(token): return table.get(hashlib.sha256(token.encode()).hexdigest())
stolen = next(iter(table))
print(user("t-1"), user(stolen), len(stolen))`, ["ada ada 64","None None 64","ada None 32","ada None 64"], 3, "Whoever steals the table has only hashes, and a hash is no token."],
  ["o", `def allowed(user_rights, scopes, need): return need in user_rights and (scopes is None or need in scopes)
R = {"read", "write"}
print(allowed(R, {"read"}, "write"), allowed({"read"}, {"read", "write"}, "write"), allowed(R, None, "write"))`, ["True False True","False False True","False True True","False False False"], 1, "User and token must both have it. Without a token (session) only the user counts."],
  ["o", `def status(header_of_first, user, permitted, found):
    if user is None: return 401 if header_of_first else 403
    if not found: return 404
    return 200 if permitted else 403
print(status("Bearer", None, 0, 1), status(None, None, 0, 1), status("Bearer", "ada", 0, 1), status("Bearer", "ada", 1, 0))`, ["401 403 403 404","401 401 403 404","403 403 401 404","401 403 403 403"], 0, "A 401 must say how to log in. If the first class cannot do that, it becomes a 403."],
  ["o", `now = 0
blocked = set()
def jwt_ok(t): return t["exp"] > now
def opaque_ok(t): return t["user"] not in blocked
jwt = {"user": "ada", "exp": 300}
opaque = {"user": "ada"}
blocked.add("ada"); now = 100
a = jwt_ok(jwt), opaque_ok(opaque); now = 300
print(a, jwt_ok(jwt))`, ["(False, False) False","(True, True) False","(True, False) False","(True, False) True"], 2, "The block works for the opaque token at once, for the JWT only when it expires."],
  ["o", `import django
from django.conf import settings
settings.configure(INSTALLED_APPS=["rest_framework"]); django.setup()
from rest_framework import permissions as p
from types import SimpleNamespace as N
class Owner(p.BasePermission):
    def has_object_permission(self, r, v, o): return o == r.user.name
user = lambda name, staff=False: N(user=N(name=name, is_staff=staff, is_authenticated=True), method="GET")
rule = (p.IsAuthenticated & (Owner | p.IsAdminUser))()
print(rule.has_permission(user("eve"), None), rule.has_object_permission(user("eve"), None, "ada"), rule.has_object_permission(user("boss", True), None, "ada"))`, ["False False True","True False False","True True True","True False True"], 3, "On the list Eve gets through, on the object not. The staff member gets through both.", {"lib":"Django REST framework 3.18"}],
  ["o", `import django
from django.conf import settings
settings.configure(INSTALLED_APPS=["rest_framework"]); django.setup()
from rest_framework.permissions import DjangoModelPermissions, IsAuthenticatedOrReadOnly, SAFE_METHODS
m = DjangoModelPermissions.perms_map
print(m["GET"], m["POST"], m["DELETE"], sorted(SAFE_METHODS))`, ["['%(app_label)s.view_%(model_name)s'] ['%(app_label)s.add_%(model_name)s'] ['%(app_label)s.delete_%(model_name)s'] ['GET', 'HEAD', 'OPTIONS']","[] ['%(app_label)s.add_%(model_name)s'] ['%(app_label)s.delete_%(model_name)s'] ['GET', 'HEAD', 'OPTIONS']","[] ['add'] ['delete'] ['GET', 'HEAD']","[] ['%(app_label)s.change_%(model_name)s'] ['%(app_label)s.delete_%(model_name)s'] ['GET', 'HEAD', 'OPTIONS']"], 1, "For GET the list is empty: no right is demanded.", {"lib":"Django REST framework 3.18"}],
  ["o", `import django
from django.conf import settings
settings.configure(INSTALLED_APPS=["rest_framework"], REST_FRAMEWORK={"UNAUTHENTICATED_USER": None}); django.setup()
from rest_framework.authentication import BaseAuthentication
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.test import APIRequestFactory
from rest_framework.views import APIView
class A(BaseAuthentication):
    def authenticate(self, request): return None
class B(A):
    def authenticate_header(self, request): return "Bearer"
def status(*classes):
    class V(APIView):
        authentication_classes, permission_classes = classes, [IsAuthenticated]
        def get(self, request): return Response()
    return V.as_view()(APIRequestFactory().get("/")).status_code
print(status(A, B), status(B, A), status(A))`, ["401 401 403","403 401 401","403 401 403","401 401 401"], 2, "Only the first class is asked for the header `WWW-Authenticate`.", {"lib":"Django REST framework 3.18"}],
  ["o", `import django
from django.conf import settings
settings.configure(INSTALLED_APPS=["rest_framework"]); django.setup()
from rest_framework import exceptions as e
print([x().status_code for x in (e.NotAuthenticated, e.AuthenticationFailed, e.PermissionDenied, e.Throttled)], e.PermissionDenied("no").detail)`, ["[401, 401, 403, 429] no","[401, 403, 403, 429] no","[403, 401, 403, 503] no","[401, 401, 404, 429] {'detail': 'no'}"], 0, "No proof and a wrong proof are both 401. In the view DRF turns this into 403 if the header is missing.", {"lib":"Django REST framework 3.18"}],
  ["o", `actions = {"list": "open", "retrieve": "open"}
def rule(action): return actions.get(action, "locked")
def careless(action): return "locked" if action in ("create", "destroy") else "open"
print([(rule(a), careless(a)) for a in ("list", "create", "refund")])`, ["[('open', 'open'), ('locked', 'locked'), ('locked', 'locked')]","[('open', 'open'), ('locked', 'locked'), ('locked', 'open')]","[('open', 'open'), ('open', 'locked'), ('locked', 'open')]","[('locked', 'open'), ('locked', 'locked'), ('open', 'open')]"], 1, "List what is open. The new action `refund` is then locked by itself."],
  ["t", "How would you secure an API that serves a website, a mobile app and a partner?", "For the website on the same domain the session cookie with CSRF check, for the app an opaque token per device in the key store of the phone, for the partner an API key with scopes that belongs to a technical user. All three only set request.user and request.auth; the permissions stay the same. The default is IsAuthenticated, rows are limited in get_queryset, tokens are stored as hashes with expiry. The login has a throttle. A table of callers and actions with expected status codes is tested."],
  ["t", "Object permission is set, and still customers see foreign data. Where do you look?", "First at lists: has_object_permission is only asked by get_object, so a list needs get_queryset limited to the user. Then at actions and APIViews that fetch the object with objects.get instead of get_object. Then at the way in: a client may send the id of a foreign customer or booking in the data, so the querysets of related fields must be limited too. Also filters, exports, counts and nested serializers can reveal foreign rows. I write tests with a second user for each address."],
  ["t", "Session, opaque token or JWT: how do you decide?", "I ask who the client is and who checks the proof. Browser on the same domain: session, because scripts cannot read it and it ends at once. App or program talking to one backend: an opaque random token, looked up in the database by its hash, which can be withdrawn at any time. JWT only if other services must check without asking my database; then short lives, an asymmetric key, checked audience and issuer, and refresh tokens with rotation. The saved query alone is no reason, since the user is loaded anyway."],
  ["t", "What is the difference between 401, 403 and 404 in an API, and how does DRF choose?", "401 means that the proof is missing or invalid, and it must carry WWW-Authenticate; the client should log in or fetch a new token. 403 means that the caller is known but not allowed; repeating is pointless. 404 for foreign rows hides that they exist, and results from a limited queryset. DRF takes the header from the first authentication class; if it has none, as with SessionAuthentication, 401 becomes 403. So I put the token class first and fix the three cases in tests."],
  ["t", "How do you store API tokens, and why not like passwords?", "I generate at least 32 random bytes, show the token once and store only its SHA-256, with owner, name, scopes, expiry, last use and a visible prefix. A stolen table then contains no usable token. A slow hash such as Argon2 is not necessary, because a random value of this length cannot be guessed, and it would make each request slow; also one could not look up the row by the hash because of the salt. Passwords are chosen by people and are therefore weak, so they need the slow method."],
  ["t", "How do you withdraw access when a phone is stolen?", "With opaque tokens I delete the row of this device, and the next request gets 401; the other devices stay logged in. Therefore there is one token per device with a name that the user recognises. With sessions, changing the password ends all of them, but API tokens do not notice that, so my code deletes them as well. With JWT I can only stop the refresh token; the access token works until it expires, so it lives just a few minutes, or I keep a list of blocked ids, which costs the query that I wanted to save."],
  ["t", "How do you write and combine permission classes well?", "A class has one task and a clear name, returns True or False, and has a message. has_permission answers what can be decided without the object, has_object_permission the rest. I combine simple ones with the operators, but I know that my message is then lost and that a class without has_permission says yes to lists. For rules with several conditions I write one class with readable ifs, which calls a function in the domain that the admin and commands can use too. The default for new actions is strict."],
  ["t", "What do you have to watch when writing an authentication class of your own?", "It returns None only if the request does not contain its kind of proof; a wrong or expired one raises AuthenticationFailed. It checks that the user is active. It loads the user with the token in one query. It implements authenticate_header, so that 401 is possible. It compares secrets by their hash or in constant time, writes nothing secret into the log, and updates the time of the last use only now and then, or every read becomes a write. And I test it with real headers, not with force_authenticate."],
  ["t", "Why does SessionAuthentication need CSRF protection and token authentication not?", "The browser attaches cookies by itself to each request to the domain, depending on SameSite, even if a foreign page has started it. So the server cannot conclude that the user wanted the request, and needs a second value that a foreign page cannot know. A token in the Authorization header must be added by the script of the client; a foreign page does not have it and cannot make the browser send it. If you put a token into a cookie, however, the problem is back, and the CSRF check has to be as well."],
  ["t", "How do you make sure that no endpoint is open by mistake?", "The global default is IsAuthenticated, so forgetting something locks it. Public views carry AllowAny visibly. A test goes through all routes of the router and the url patterns, calls each without a login and expects 401, apart from a short list in the test. A second table lists callers and actions with the expected status, including a user with few rights and a read-only token. New routes that are not in the table make the test fail, so nobody can add an address without deciding who may use it."],
  ["c", "Several authenticators", "Write the exception `Failed(text)` and `authenticate(classes, headers)`. Each class is a function with an attribute `scheme` or none (then `scheme` counts as `None`); it gets the text behind the scheme, or the dict `headers` if it has no scheme. It returns `(user, auth)`, `None`, or raises `Failed`. The scheme of the header `authorization` is compared without regard to case; if a scheme matches but nothing or more than one word follows, that is `Failed(\"malformed\")`, without the function being called. Return `(status, user, auth, challenge)`: recognised → `(200, user, auth, None)`; `Failed` → `(401, None, text, challenge)`; nobody recognises it → `(401, None, \"missing\", challenge)`. `challenge` is the scheme of the **first** class. If it has none, the status is 403 and `challenge` is `None`. A user with `active == False` counts as `Failed(\"inactive\")`.", `class Failed(Exception): pass

def authenticate(classes, headers):
    for f in classes:
        result = f(headers.get("authorization", "").split()[-1])
        if result:
            return 200, *result, None
    return 401, None, "missing", None`, `ada, old = {"name": "ada", "active": True}, {"name": "old", "active": False}
calls = []
def bearer(t):
    calls.append(t)
    if t == "good": return ada, "t1"
    if t == "old": return old, "t2"
    raise Failed("invalid")
bearer.scheme = "Bearer"
def key(t): return (ada, "k") if t == "5" else None
key.scheme = "Key"
def session(h): return (ada, None) if h.get("cookie") == "s1" else None
A = lambda classes, **h: authenticate(classes, h)
assert A([bearer, key, session], authorization="bearer good") == (200, ada, "t1", None)
assert A([bearer, key, session], authorization="Key 5") == (200, ada, "k", None) and A([bearer, session], cookie="s1") == (200, ada, None, None)
assert A([bearer, session], authorization="Bearer bad", cookie="s1") == (401, None, "invalid", "Bearer"), "a wrong proof ends the search"
calls.clear(); assert A([bearer], authorization="Bearer") == (401, None, "malformed", "Bearer") and A([bearer], authorization="Bearer a b")[2] == "malformed" and calls == []
assert A([bearer], authorization="Bearer old") == (401, None, "inactive", "Bearer")
assert A([bearer, session]) == (401, None, "missing", "Bearer") and A([session, bearer]) == (403, None, "missing", None)
assert A([session, bearer], authorization="Bearer bad") == (403, None, "invalid", None) and A([key], authorization="Key 6") == (401, None, "missing", "Key")
assert A([bearer], authorization="Basic abc")[2] == "missing" and A([]) == (403, None, "missing", None)`, `class Failed(Exception): pass

def authenticate(classes, headers):
    scheme, _, rest = headers.get("authorization", "").partition(" ")
    challenge = getattr(classes[0], "scheme", None) if classes else None

    def refuse(text):
        return (401 if challenge else 403), None, text, challenge

    try:
        for f in classes:
            wanted = getattr(f, "scheme", None)
            if wanted is None:
                result = f(headers)
            elif wanted.lower() == scheme.lower():
                if len(rest.split()) != 1:
                    raise Failed("malformed")
                result = f(rest.strip())
            else:
                continue
            if result is not None:
                user, auth = result
                if not user["active"]:
                    raise Failed("inactive")
                return 200, user, auth, None
    except Failed as e:
        return refuse(str(e))
    return refuse("missing")`],
  ["c", "Keys with rights and expiry", "Write the class `Keys(clock)`. `issue(user, name, scopes, seconds)` returns the key as text once: `\"lt_\"` plus at least 32 random characters. In the attribute `rows` (list of dicts with `user`, `name`, `prefix`, `digest`, `scopes`, `expires`, `last_used`) the key itself must not occur; `digest` is the SHA-256 in hex, `prefix` the first 8 characters. `check(raw, scope)` returns the user, or raises `PermissionError` with the text `\"unknown\"`, `\"expired\"` or `\"scope\"`, in this order; a key expires exactly at `clock() >= expires`. A scope `\"bookings:*\"` allows everything that begins with `bookings:`, `\"*\"` everything. When a check succeeds, `last_used` is set, but at most every 60 seconds. `revoke(user, name=None)` deletes one or all keys of the user and returns the number. `rotate(raw, keep)` issues a new key with the same user, name and scopes and the same lifetime as at the issue, and lets the old one expire in `keep` seconds, but never later than before; an invalid key raises `PermissionError`.", `import hashlib, secrets

class Keys:
    def __init__(self, clock): self.clock, self.rows = clock, []
    def issue(self, user, name, scopes, seconds):
        raw = "lt_" + secrets.token_hex(4)
        self.rows.append({"user": user, "name": name, "raw": raw, "scopes": scopes})
        return raw
    def check(self, raw, scope): return next(r["user"] for r in self.rows if r["raw"] == raw)`, `now = 0
k = Keys(lambda: now)
def why(raw, scope="x"):
    try: return k.check(raw, scope)
    except PermissionError as e: return "!" + str(e)
a = k.issue("ada", "phone", ["bookings:*", "shows:read"], 1000)
assert a.startswith("lt_") and len(a) >= 35 and a != k.issue("ada", "tablet", ["*"], 1000)
row = k.rows[0]; assert a not in str(k.rows) and row["prefix"] == a[:8] and row["digest"] == hashlib.sha256(a.encode()).hexdigest() and row["last_used"] is None
assert why(a, "bookings:create") == "ada" and why(a, "shows:read") == "ada" and why(a, "shows:write") == "!scope" and why(a, "bookingsx") == "!scope" and why("lt_x") == "!unknown"
now = 30; why(a, "shows:read"); assert row["last_used"] == 0
now = 60; why(a, "shows:read"); assert row["last_used"] == 60
now = 100; why(a, "nix"); assert row["last_used"] == 60
b = k.rotate(a, 50); assert why(a, "shows:read") == "ada" and why(b, "shows:read") == "ada" and k.rows[-1]["expires"] == 1100 and k.rows[-1]["name"] == "phone"
now = 150; assert why(a, "shows:read") == "!expired" and why(b, "shows:read") == "ada" and why(a, "nix") == "!expired"
try: k.rotate(a, 10)
except PermissionError: pass
else: raise AssertionError("expired keys cannot be renewed")
now = 1090; c = k.rotate(b, 500); now = 1100; assert why(b, "shows:read") == "!expired", "never later than before"
k.issue("ben", "phone", [], 10)
assert k.revoke("ada", "phone") == 3 and why(c, "shows:read") == "!unknown" and k.revoke("ada") == 1 and len(k.rows) == 1 and k.revoke("eve") == 0`, `import hashlib, secrets

class Keys:
    def __init__(self, clock): self.clock, self.rows = clock, []

    def issue(self, user, name, scopes, seconds):
        raw = "lt_" + secrets.token_urlsafe(32)
        self.rows.append({"user": user, "name": name, "prefix": raw[:8], "digest": self._digest(raw), "scopes": list(scopes),
                          "expires": self.clock() + seconds, "last_used": None, "seconds": seconds})
        return raw

    @staticmethod
    def _digest(raw): return hashlib.sha256(raw.encode()).hexdigest()

    def _find(self, raw):
        digest = self._digest(raw)
        row = next((r for r in self.rows if r["digest"] == digest), None)
        if row is None:
            raise PermissionError("unknown")
        if self.clock() >= row["expires"]:
            raise PermissionError("expired")
        return row

    def check(self, raw, scope):
        row = self._find(raw)
        if not any(s == scope or s == "*" or s.endswith(":*") and scope.startswith(s[:-1]) for s in row["scopes"]):
            raise PermissionError("scope")
        if row["last_used"] is None or self.clock() - row["last_used"] >= 60:
            row["last_used"] = self.clock()
        return row["user"]

    def revoke(self, user, name=None):
        before = len(self.rows)
        self.rows = [r for r in self.rows if r["user"] != user or name is not None and r["name"] != name]
        return before - len(self.rows)

    def rotate(self, raw, keep):
        row = self._find(raw)
        new = self.issue(row["user"], row["name"], row["scopes"], row["seconds"])
        row["expires"] = min(row["expires"], self.clock() + keep)
        return new`],
  ["c", "Permissions with operators", "Write the class `Rule(has=None, has_object=None, message=\"denied\")`. `has(user)` and `has_object(user, obj)` are functions; without them the answer is yes. Rules can be combined with `&`, `|` and `~`. `check(user)` returns `None` if it is permitted, otherwise the message of the rule that is to blame, and `check_object(user, obj)` the same for the object (it includes the question `has`). For `&` the first rule that refuses is to blame. For `|` one is enough; if both refuse, the messages are joined by `\" and \"`. `~rule` permits exactly what the rule refuses, separately for each of the two questions; its message is `\"not: \"` plus the message of the rule. In `|` each side must fulfil both questions **itself** for an object: having the first from one and the second from the other does not count.", `class Rule:
    def __init__(self, has=None, has_object=None, message="denied"): self.has, self.has_object, self.message = has, has_object, message
    def check(self, user): return None if self.has(user) else self.message
    def check_object(self, user, obj): return None if self.has_object(user, obj) else self.message
    def __and__(self, other): return Rule(lambda u: self.has(u) and other.has(u), message=self.message)`, `login = Rule(lambda u: u is not None, message="log in")
owner = Rule(has_object=lambda u, o: o == u, message="not yours")
staff = Rule(lambda u: u == "boss", message="staff only")
assert login.check(None) == "log in" and login.check("ada") is None and owner.check("eve") is None and Rule().check(None) is None
assert owner.check_object("eve", "ada") == "not yours" and owner.check_object("ada", "ada") is None and staff.check_object("eve", 1) == "staff only"
both = login & owner
assert both.check(None) == "log in" and both.check("eve") is None and both.check_object("eve", "ada") == "not yours" and both.check_object(None, "ada") == "log in"
r = login & (owner | staff)
assert r.check("eve") is None and r.check_object("eve", "ada") == "not yours and staff only" and r.check_object("boss", "ada") is None and r.check_object("ada", "ada") is None
odd = Rule(lambda u: u == "a", lambda u, o: False, "A") | Rule(lambda u: False, lambda u, o: True, "B")
assert odd.check("a") is None and odd.check_object("a", 1) == "A and B", "half from each side does not count"
n = ~staff
assert n.check("boss") == "not: staff only" and n.check("ada") is None and (login & ~staff).check("boss") == "not: staff only"
assert (~owner).check_object("ada", "ada") == "not: not yours" and (~owner).check_object("eve", "ada") is None and (~~staff).check("boss") is None`, `class Rule:
    def __init__(self, has=None, has_object=None, message="denied"):
        self.has, self.has_object, self.message = has, has_object, message

    def check(self, user):
        return None if self.has is None or self.has(user) else self.message

    def check_object(self, user, obj):
        first = self.check(user)
        if first is not None:
            return first
        return None if self.has_object is None or self.has_object(user, obj) else self.message

    def __and__(self, other): return And(self, other)
    def __or__(self, other): return Or(self, other)
    def __invert__(self): return Not(self)

class And(Rule):
    def __init__(self, a, b): self.a, self.b = a, b
    def _ask(self, question):
        first = question(self.a)
        return first if first is not None else question(self.b)
    def check(self, user): return self._ask(lambda r: r.check(user))
    def check_object(self, user, obj): return self._ask(lambda r: r.check_object(user, obj))

class Or(And):
    def _ask(self, question):
        answers = question(self.a), question(self.b)
        return None if None in answers else " and ".join(answers)

class Not(Rule):
    def __init__(self, rule): self.rule = rule
    def __getattr__(self, name):
        if name == "message": return "not: " + self.rule.message
        raise AttributeError(name)
    def check(self, user):
        if type(self.rule) is Rule and self.rule.has is None: return None
        return self.message if self.rule.check(user) is None else None
    def check_object(self, user, obj):
        return self.message if self.rule.check_object(user, obj) is None else None`],
],
/* == end drf-auth-permissions == */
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
def make(pw, rounds, salt): return f"pbkdf2:{rounds}:{salt}:" + hashlib.sha256(f"{salt}{pw}".encode() * rounds).hexdigest()[:8]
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
  ["c", "Passwords that grow stronger", "The function `pbkdf2` is given (it does the same as `hashlib.pbkdf2_hmac`, which is missing in the Python of the browser). Write `make(password, rounds, salt=None)`, which returns `\"pbkdf2$<rounds>$<salt>$<hex>\"` (PBKDF2 with SHA-256, `salt` encoded as UTF-8; without `salt` a random one of 16 hex characters). Write `verify(password, stored, rounds, save)`: return `True` or `False`. Unknown formats give `False`, never an exception: `\"\"`, `\"!abc\"`, a wrong number of parts, another method, rounds that are no positive number. If the password is right and `stored` has **fewer** rounds than `rounds`, call `save(new)` with a new hash (new salt, `rounds`). Hashes with more rounds are left alone. Compare in constant time.", `import hmac, secrets

def pbkdf2(password, salt, rounds):  # one block of hashlib.pbkdf2_hmac, by hand
    u = hmac.digest(password, salt + b"\\0\\0\\0\\1", "sha256"); t = int.from_bytes(u)
    for _ in range(rounds - 1): u = hmac.digest(password, u, "sha256"); t ^= int.from_bytes(u)
    return t.to_bytes(32)

def make(password, rounds, salt=None):
    salt = salt or "salt"
    digest = pbkdf2(password.encode(), salt.encode(), rounds).hex()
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
assert verify("naïve ☃", make("naïve ☃", 5), 5, saved.append)`, `import hmac, secrets

def pbkdf2(password, salt, rounds):  # one block of hashlib.pbkdf2_hmac, by hand
    u = hmac.digest(password, salt + b"\\0\\0\\0\\1", "sha256"); t = int.from_bytes(u)
    for _ in range(rounds - 1): u = hmac.digest(password, u, "sha256"); t ^= int.from_bytes(u)
    return t.to_bytes(32)

def make(password, rounds, salt=None):
    salt = salt or secrets.token_hex(8)
    digest = pbkdf2(password.encode(), salt.encode(), rounds).hex()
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
/* == django-testing == */
'django-testing': [
  ["m", "What should a test of a Django site mainly check?", ["That `Model.save()` works","Behaviour that would hurt if it broke","That each class has a `__str__`","That Django sends status 200"], 1, "Django’s own functions have been tested by Django."],
  ["m", "How does `TestCase` restore the database after each test?", ["It deletes all rows","It creates the database anew","It runs the migrations backwards","It rolls back a transaction"], 3, "That takes less than a millisecond. `TransactionTestCase` empties the tables instead."],
  ["m", "What is `setUpTestData` for?", ["Data that all tests of a class share, created once","Data for one test only","Loading fixtures from JSON","Creating the test database"], 0, "Changes of the objects within a test do not reach the next one."],
  ["m", "A function in `on_commit` does not run in a `TestCase`. Why?", ["`on_commit` is switched off in tests","The mail backend is missing","The transaction around the test is never committed","The test is too fast"], 2, "`captureOnCommitCallbacks(execute=True)` runs what is waiting."],
  ["m", "What does `captureOnCommitCallbacks()` do **without** `execute=True`?", ["It runs the functions twice","It only collects them into a list","It commits the transaction","It raises an error if something is waiting"], 1, "With it you can check that nothing is waiting after an error."],
  ["m", "When do you really need `TransactionTestCase`?", ["For every test with a database","For tests with mails","To count queries","When the test needs real commits, for instance with two threads"], 3, "It is far slower, since it empties the tables."],
  ["m", "After a caught `IntegrityError` the next query fails. What was missing?", ["An `atomic()` of its own around the forbidden statement","A `commit()`","A second connection","`setUpTestData`"], 0, "The savepoint limits the damage. The same holds in production code."],
  ["m", "What is the main advantage of factories over JSON fixtures?", ["They are faster to load","They need no database","The test shows what matters, and a new field is changed in one place","They create random data"], 2, "Fixtures break with every new mandatory field."],
  ["m", "Which values should a test **not** leave to the factory?", ["The primary key","Those on which its expectation depends","The name of the user","All values"], 1, "Otherwise the test breaks when somebody changes a default."],
  ["m", "What is switched off in the test client by default?", ["Middleware","Templates","Sessions","The CSRF check"], 3, "`Client(enforce_csrf_checks=True)` switches it on."],
  ["m", "What does `client.get()` do when the view raises an exception?", ["The exception comes through to the test","It always returns 500","It returns `None`","It repeats the request"], 0, "With `raise_request_exception=False` you get the 500 page instead."],
  ["m", "Why `force_login` instead of `login`?", ["It works without a user","It also tests the password","It saves the slow password hash","It logs in all users"], 2, "Test the login form itself once, separately."],
  ["m", "Why does a query test with one row prove little?", ["One row is not stored","N+1 and a constant number hardly differ","`assertNumQueries` needs two rows","The cache keeps one row"], 1, "Take two and ten rows with different related objects."],
  ["m", "Which statement holds an N+1 best in check?", ["The number of queries is the same with ten rows as with two","Exactly one query in total","The page takes less than 100 ms","`select_related` stands in the code"], 0, "It does not break if somebody adds a harmless query."],
  ["m", "How do you test “until 24 hours before” well?", ["With `time.sleep`","With a show far in the future","By changing the clock of the computer","With fixed times one second before, exactly at, and one second after the limit"], 3, "Mistakes sit at the borders, `<` instead of `<=`."],
  ["m", "Where do you replace a payment service in tests?", ["In `requests.post`","At your own small class at the border","In the database","Nowhere, tests pay for real"], 1, "And now and then a test speaks with the test system of the provider."],
  ["m", "What is **not** reset after a `TestCase`?", ["Rows in the database","Objects from `setUpTestData`","The cache","`mail.outbox`"], 2, "Django empties the outbox before each test, but not the cache."],
  ["m", "What does `--shuffle` find?", ["Tests that depend on the order","Slow tests","Missing migrations","Unused code"], 0, "It names the seed, so that you can repeat the order."],
  ["m", "Why is a suite on SQLite not enough if production uses PostgreSQL?", ["SQLite is too slow","SQLite has no tables","Django forbids it","Locks, constraints and comparison of text behave differently"], 3, "Races above all can be tested only on the real database."],
  ["m", "A test fails about every twentieth time. What do you do?", ["Run it again until it is green","Find the reason now, or delete it","Add a longer `sleep`","Mark it as unimportant"], 1, "Otherwise people also press “again” for a real mistake."],
  ["o", `rows, log = [], []
def run(test):
    before = rows[:]
    test()
    rows[:] = before
def a(): rows.append(1); log.append(len(rows))
def b(): log.append(len(rows))
rows.append(0); run(a); run(b); run(a)
print(log, rows)`, ["[2, 1, 2] [0]","[2, 2, 3] [0, 1, 1]","[2, 1, 2] []","[1, 0, 1] [0]"], 0, "After each test the state is as before, the shared row stays."],
  ["o", `waiting, sent, depth = [], [], 0
def on_commit(f): waiting.append(f) if depth else f()
def book(): on_commit(lambda: sent.append("mail"))
depth = 1; book(); a = len(sent), len(waiting)
for f in waiting: f()
b = len(sent)
depth = 0; book()
print(a, b, len(sent))`, ["(1, 0) 1 2","(0, 0) 0 1","(0, 1) 1 2","(0, 1) 1 1"], 2, "Within the frame the function waits. Outside it runs at once."],
  ["o", `def queries(shows, related): return 1 if related else 1 + shows
def constant(f): return f(2) == f(10)
print(constant(lambda n: queries(n, False)), constant(lambda n: queries(n, True)), queries(1, False), queries(1, True))`, ["False True 1 1","True True 2 1","True False 2 1","False True 2 1"], 3, "With one row it is 2 against 1, hardly to be noticed. With ten it is 11."],
  ["o", `defaults = {"price": 18, "seats": 80}
def make_show(**more): return {**defaults, **more}
a = make_show(price=0)
defaults["hall"] = "big"
print(a, make_show(seats=2))`, ["{'price': 0, 'seats': 80, 'hall': 'big'} {'price': 18, 'seats': 2, 'hall': 'big'}","{'price': 0, 'seats': 80} {'price': 18, 'seats': 2, 'hall': 'big'}","{'price': 18, 'seats': 80} {'price': 18, 'seats': 2}","{'price': 0, 'seats': 80} {'price': 0, 'seats': 2, 'hall': 'big'}"], 1, "A new field needs one change, and every later object has it."],
  ["o", `from datetime import datetime, timedelta
start = datetime(2027, 1, 9, 19)
def may_cancel(now): return now < start - timedelta(hours=24)
edge = start - timedelta(hours=24)
print([may_cancel(edge + timedelta(seconds=s)) for s in (-1, 0, 1)])`, ["[True, False, False]","[True, True, False]","[False, False, True]","[True, True, True]"], 0, "If the rule says “until exactly 24 hours before”, the test at the border finds the missing `=`."],
  ["o", `import random
cache = {}
def fill(): cache["x"] = 1; return True
def empty(): return "x" not in cache
def run(tests): cache.clear(); return [t() for t in tests]
print(run([empty, fill]), run([fill, empty]))`, ["[True, True] [True, True]","[False, True] [True, False]","[True, True] [True, False]","[True, False] [True, True]"], 2, "The second test depends on what the first one leaves behind."],
  ["o", `from unittest import mock
class Payments:
    def charge(self, cents): raise RuntimeError("real money")
def book(payments, cents): return payments.charge(cents)["id"]
p = mock.create_autospec(Payments, instance=True)
p.charge.return_value = {"id": "p1"}
r = book(p, 1800)
try: p.charge(1, 2, 3); s = "ok"
except TypeError: s = "TypeError"
print(r, p.charge.call_args_list, s)`, ["p1 [call(1800), call(1, 2, 3)] ok","p1 [] TypeError","RuntimeError [] ok","p1 [call(1800)] TypeError"], 3, "`create_autospec` knows the signature, so the double refuses a wrong call."],
  ["o", `import unittest
from django.conf import settings
settings.configure()
from django.test import SimpleTestCase, override_settings
class T(SimpleTestCase):
    @override_settings(TIME_ZONE="Asia/Tokyo")
    def inside(self): return settings.TIME_ZONE
t = T("inside")
with t.settings(LANGUAGE_CODE="fr"): a = settings.LANGUAGE_CODE
print(t.inside(), settings.TIME_ZONE, a, settings.LANGUAGE_CODE)`, ["Asia/Tokyo Asia/Tokyo fr fr","Asia/Tokyo America/Chicago fr en-us","America/Chicago America/Chicago en-us en-us","Asia/Tokyo America/Chicago fr fr"], 1, "Both forms put the old value back.", {"lib":"Django 6.1"}],
  ["o", `import django
from django.conf import settings
settings.configure(ROOT_URLCONF=__name__, ALLOWED_HOSTS=["*"]); django.setup()
from django.http import HttpResponse
from django.test import Client
from django.urls import path
import logging; logging.disable()
def bad(request): raise ValueError("no seat")
def ok(request): return HttpResponse(request.GET.get("q", "-") + request.method)
urlpatterns = [path("bad/", bad), path("ok/", ok)]
try: Client().get("/bad/"); a = "answer"
except ValueError: a = "exception"
print(a, Client(raise_request_exception=False).get("/bad/").status_code, Client().get("/ok/", {"q": "x"}).content, Client().get("/nix/").status_code)`, ["exception 500 b'xGET' 404","answer 500 b'xGET' 404","exception 500 b'-GET' 200","exception ValueError b'xGET' 404"], 0, "By default the exception reaches the test, which is more helpful than a 500.", {"lib":"Django 6.1"}],
  ["o", `from django.conf import settings
settings.configure(DATABASES={"default": {"ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}})
import django; django.setup()
from django.db import connection
from django.test.utils import CaptureQueriesContext
with CaptureQueriesContext(connection) as c:
    with connection.cursor() as cur:
        for n in (1, 2, 3): cur.execute("SELECT %s", [n])
with connection.cursor() as cur: cur.execute("SELECT 4")
print(len(c), c.captured_queries[0]["sql"])`, ["4 SELECT 1","3 SELECT %s","3 SELECT 1","0 SELECT 1"], 2, "Only queries within the block count, with the values filled in.", {"lib":"Django 6.1"}],
  ["o", `from django.conf import settings
settings.configure(DATABASES={"default": {"ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}})
import django, unittest; django.setup()
from django.db import transaction
from django.test import TestCase
log = []
class T(TestCase):
    def runTest(self):
        with self.captureOnCommitCallbacks() as a: transaction.on_commit(lambda: log.append("a"))
        with self.captureOnCommitCallbacks(execute=True) as b: transaction.on_commit(lambda: log.append("b"))
        log.append((len(a), len(b)))
unittest.TestSuite([T()]).run(unittest.TestResult())
print(log)`, ["['a', 'b', (1, 1)]","[(1, 1)]","['b', (0, 1)]","['b', (1, 1)]"], 3, "Without `execute=True` the function is only collected.", {"lib":"Django 6.1"}],
  ["o", `from django.conf import settings
settings.configure()
import django; django.setup()
from django.db import connection
from django.http import HttpResponse
from django.test import SimpleTestCase
class T(SimpleTestCase):
    def runTest(self): pass
def tries(f):
    try: f(); return "ok"
    except AssertionError: return "AssertionError"
t, r = T(), HttpResponse("<p>Hamlet &amp; Co</p>", status=404)
print(tries(lambda: t.assertContains(r, "Hamlet")), tries(lambda: t.assertContains(r, "Hamlet", status_code=404)), tries(lambda: t.assertNotContains(r, "Medea", status_code=404)))`, ["ok ok ok","AssertionError ok ok","AssertionError AssertionError ok","ok AssertionError ok"], 1, "`assertContains` expects status 200 unless told otherwise.", {"lib":"Django 6.1"}],
  ["t", "What is the difference between SimpleTestCase, TestCase and TransactionTestCase?", "SimpleTestCase forbids database queries and suits pure functions, forms and templates. TestCase opens a transaction around the class and one around each test and rolls them back, which is very fast; but nothing is ever really committed, so on_commit functions do not run by themselves and a second connection sees nothing. TransactionTestCase commits for real and empties all tables afterwards. It is much slower, so I take it only for races, locks and isolation levels, or when the commit itself is what I test."],
  ["t", "How do you test code that runs in transaction.on_commit?", "In a TestCase the surrounding transaction is never committed, so the function would never run. I put captureOnCommitCallbacks(execute=True) around the call: it collects the functions and runs them at the end of the block. Then I check the mail outbox or the enqueued task. Without execute I get only the list and can prove that nothing waits after an error. pytest-django has the fixture django_capture_on_commit_callbacks for it. I never remove on_commit just to make the test green, since it protects against jobs for bookings that were rolled back."],
  ["t", "How do you prevent an N+1 from coming back?", "I write a test that calls the page or the endpoint and counts the queries. I create several rows with different related objects, because with one row nothing is seen. Either assertNumQueries with a fixed number, whose message shows every statement, or better a comparison: the number with two rows and the number with ten must be equal. This does not break if somebody adds one harmless query. I do this for lists, for serializers with nested objects and for the change list in the admin, as all three load relations unnoticed."],
  ["t", "What are the advantages of factories, and what do you watch out for?", "A factory fills in sensible values for everything that the test does not mention, so the test shows only what matters, and a new mandatory field is one change instead of eighty. I use functions with keyword arguments or factory_boy with SubFactory, sequences for unique values and traits for states. I watch out that a test sets every value on which its expectation rests, that no random values without a seed appear, and that factories do not create half the database, since each object costs queries. JSON fixtures I avoid, as they age badly."],
  ["t", "How do you make a slow suite faster?", "First I measure with --durations, then I look at the usual reasons: setUp instead of setUpTestData, real password hashing, TransactionTestCase where TestCase is enough, sleep instead of a replaced clock, calls to real services, factories that create too much. Then --parallel over the cores and --keepdb to save the migrations. The database of the tests can run without fsync and in memory. I do not move to SQLite for speed, since then locks and constraints are no longer the same as in production."],
  ["t", "A test fails only in the pipeline, now and then. How do you search?", "I take the seed of the shuffled order from the log and repeat exactly this order, for the most frequent reason is state that leaks: cache, files, settings, module variables. Then time: midnight, time zones, the clock change, the end of the month. Then order of results without order_by, random data from factories, parallel processes sharing a file or a Redis. Until I find it, the test is quarantined with an owner and a date, not simply repeated, because otherwise people learn to ignore red."],
  ["t", "How do you test that two people cannot buy the same seat?", "For the rule itself a normal TestCase suffices: book twice, the second one gets SeatTaken, one ticket exists. For the race I take a TransactionTestCase on PostgreSQL, two threads with connections of their own and a Barrier so that they start together, and count that exactly one succeeds. I close the connections at the end. The real protection is a unique constraint or a lock in the database, and the test shows that the service translates its error into a clear answer and leaves no half-finished booking."],
  ["t", "What do you replace by doubles, and what not?", "I replace what is slow, costs money or lies outside my control: payment, mail, SMS, the clock, sometimes a queue. I do it at the border, at a small class of my own with create_autospec, so that the double knows the signature. I do not replace the database, the ORM or my own services, since then the test would only prove that the doubles fit together. For the real provider there is a separate test against its test system that runs once a day, because its behaviour can change without my code changing."],
  ["t", "Django’s own test classes or pytest-django: what speaks for which?", "Django’s classes need no package, are described in the official documentation and everybody knows them. pytest-django runs them unchanged and adds plain assert, parametrize for tables of cases, and fixtures that combine freely; access to the database has to be requested, which shows which tests need none. The price is another layer to learn, and fixtures whose origin is hard to find in big projects. I follow what the project already uses and do not mix both styles in one file. In a new project I would take pytest."],
  ["t", "Which checks besides normal tests belong in the pipeline of a Django project?", "makemigrations --check --dry-run finds models changed without a migration. check --deploy with the production settings finds missing protection. A test that calls every address without a login finds forgotten permissions. Data migrations get a test with an example from the old state. Migrations are also looked at for long locks, by a tool or by reading sqlmigrate. In addition linting, type checking and a scan for vulnerable dependencies. All of it in less than ten minutes, or people will begin to go round it."],
  ["c", "Frames for tests", "Write the class `Store` with a dict `rows` and the context manager `atomic()`. Frames can be nested. If a frame ends with an exception, `rows` is as at its beginning, and the exception is passed on. `on_commit(f)` runs `f` at once if no frame is open; otherwise only when the **outermost** frame ends without an exception, in the order of registration. Functions of a frame that failed are dropped, also those from frames within it. In addition `test_frame()`, a context manager for tests: at the end everything is rolled back **without** an exception, and `on_commit` functions never run (frames within it behave as usual, but are not the outermost). `capture(execute=False)` is a context manager that gives a list: at the end of the block it contains the functions registered in the block and still waiting; with `execute=True` they are run once at the end of the block and no longer wait afterwards.", `from contextlib import contextmanager

class Store:
    def __init__(self): self.rows, self.hooks = {}, []
    @contextmanager
    def atomic(self): yield
    def on_commit(self, f): f()
    @contextmanager
    def test_frame(self): yield
    @contextmanager
    def capture(self, execute=False): yield []`, `s, log = Store(), []
def fails(f):
    try: f()
    except ValueError: return True
    return False
s.on_commit(lambda: log.append("now")); assert log == ["now"]; log.clear()
with s.atomic():
    s.rows["a"] = 1; s.on_commit(lambda: log.append("a"))
    def inner():
        with s.atomic(): s.rows["b"] = 2; s.on_commit(lambda: log.append("b")); raise ValueError
    assert fails(inner) and s.rows == {"a": 1}
    with s.atomic(): s.rows["c"] = 3; s.on_commit(lambda: log.append("c"))
    assert log == []
assert log == ["a", "c"] and s.rows == {"a": 1, "c": 3}; log.clear()
def outer():
    with s.atomic():
        with s.atomic(): s.rows["d"] = 4; s.on_commit(lambda: log.append("d"))
        raise ValueError
assert fails(outer) and "d" not in s.rows and log == []
with s.test_frame():
    with s.atomic(): s.rows["e"] = 5; s.on_commit(lambda: log.append("e"))
    assert s.rows["e"] == 5 and log == []
    with s.capture() as only: s.on_commit(lambda: log.append("f"))
    assert len(only) == 1 and log == []
    with s.capture(execute=True) as run:
        with s.atomic(): s.on_commit(lambda: log.append("g"))
        assert fails(inner) and log == []
    assert len(run) == 1 and log == ["g"]
assert s.rows == {"a": 1, "c": 3} and log == ["g"], "everything rolled back, nothing committed"
s.on_commit(lambda: log.append("h")); assert log == ["g", "h"]`, `from contextlib import contextmanager

class Store:
    def __init__(self):
        self.rows, self.hooks, self.depth = {}, [], 0

    @contextmanager
    def _frame(self):
        rows, hooks = dict(self.rows), len(self.hooks)
        def undo():
            self.rows.clear()
            self.rows.update(rows)
            del self.hooks[hooks:]
        self.depth += 1
        try:
            yield undo
        except BaseException:
            undo()
            raise
        finally:
            self.depth -= 1

    @contextmanager
    def atomic(self):
        with self._frame():
            yield self
        if self.depth == 0:
            waiting, self.hooks = self.hooks, []
            for f in waiting:
                f()

    def on_commit(self, f):
        if self.depth:
            self.hooks.append(f)
        else:
            f()

    @contextmanager
    def test_frame(self):
        with self._frame() as undo:
            yield self
            undo()

    @contextmanager
    def capture(self, execute=False):
        found, start = [], len(self.hooks)
        yield found
        found += self.hooks[start:]
        if execute:
            del self.hooks[start:]
            for f in found:
                f()`],
  ["c", "A small factory", "Write the class `Factory(make, **defaults)`. Calling it, `factory(**more)`, returns `make(**values)`. A default may be: a plain value; a `Seq(f)`, then `f(n)` with a number that starts at 1 in each factory and rises with **each** object; another `Factory`, then it is called; or a `Lazy(f)`, then `f(values)` with a dict of all finished non-lazy values and the lazy ones already computed before it (in the order of the defaults). What the caller passes wins, and then the default is **not** evaluated. With two underscores values go to a related factory: `play__title=\"Medea\"` calls the factory of `play` with `title=\"Medea\"`, over several levels too; if the default is not a factory or `play` itself is passed as well, that is a `TypeError`. `factory.batch(n, **more)` returns a list. `factory.extend(**changes)` returns a new factory with changed defaults, with its own counting.", `class Seq:
    def __init__(self, f): self.f = f
class Lazy:
    def __init__(self, f): self.f = f

class Factory:
    def __init__(self, make, **defaults): self.make, self.defaults = make, defaults
    def __call__(self, **more): return self.make(**{**self.defaults, **more})
    def batch(self, n, **more): return [self(**more)] * n
    def extend(self, **changes): return Factory(self.make, **changes)`, `made = []
def make(kind):
    def f(**kw): made.append(kind); return {"kind": kind, **kw}
    return f
city = Factory(make("city"), name="Leeds")
hall = Factory(make("hall"), name=Seq(lambda n: f"Hall {n}"), city=city)
show = Factory(make("show"), hall=hall, price=18, label=Lazy(lambda v: f"{v['hall']['name']}: {v['price']}"), loud=Lazy(lambda v: v["label"].upper()))
a = show(); assert a == {"kind": "show", "price": 18, "hall": {"kind": "hall", "name": "Hall 1", "city": {"kind": "city", "name": "Leeds"}}, "label": "Hall 1: 18", "loud": "HALL 1: 18"}
assert show(price=5)["label"] == "Hall 2: 5" and show(label="x")["loud"] == "X"
made.clear(); own = {"name": "own"}; b = show(hall=own); assert b["hall"] is own and made == ["show"], "no unnecessary objects"
c = show(hall__name="Big", hall__city__name="York", free=3); assert c["hall"]["name"] == "Big" and c["hall"]["city"]["name"] == "York" and c["free"] == 3
assert show()["hall"]["name"] == "Hall 5", "the number rises with each object, also if it was not needed"
for bad in ({"price__x": 1}, {"nix__x": 1}, {"hall": own, "hall__name": "x"}):
    try: show(**bad)
    except TypeError: pass
    else: raise AssertionError(bad)
xs = hall.batch(3); assert len({x["name"] for x in xs}) == 3 and hall.batch(0) == []
cheap = show.extend(price=1, hall=own); assert cheap()["price"] == 1 and cheap()["hall"] is own and show()["price"] == 18
h2 = hall.extend(city=None); assert h2()["name"] == "Hall 1" and h2()["city"] is None`, `class Seq:
    def __init__(self, f): self.f = f
class Lazy:
    def __init__(self, f): self.f = f

class Factory:
    def __init__(self, make, **defaults):
        self.make, self.defaults, self.n = make, defaults, 0

    def __call__(self, **more):
        values, nested = {}, {}
        for key, value in more.items():
            name, deep, rest = key.partition("__")
            if deep:
                nested.setdefault(name, {})[rest] = value
            else:
                values[key] = value
        for name in nested:
            if name in values or not isinstance(self.defaults.get(name), Factory):
                raise TypeError(f"{name}__… needs a factory")
        self.n += 1
        lazy = []
        for name, default in self.defaults.items():
            if name in values:
                continue
            if isinstance(default, Lazy):
                lazy.append(name)
            elif isinstance(default, Seq):
                values[name] = default.f(self.n)
            elif isinstance(default, Factory):
                values[name] = default(**nested.get(name, {}))
            else:
                values[name] = default
        for name in lazy:
            values[name] = self.defaults[name].f(values)
        return self.make(**values)

    def batch(self, n, **more):
        return [self(**more) for _ in range(n)]

    def extend(self, **changes):
        return Factory(self.make, **{**self.defaults, **changes})`],
  ["c", "Queries that grow", "Write `check(page, make, few=2, many=10)`. `page(run)` builds a page and calls `run(sql)` for each query; `make(n)` creates `n` further rows. The function creates `few` rows, counts the queries, creates more until there are `many`, and counts again. Return a dict: `few` and `many` with the numbers, `grows` (`True` if the second is greater), `per_row` (additional queries per additional row, as a float) and `suspects`: the **shapes** of the statements whose number has grown, most additional ones first, with equal numbers alphabetically, as a list of `(shape, additional)`. The shape of a statement is the text in which each number and each text in single quotes has become `?` (`''` within a text belongs to it), lists of several `?` in `IN (?, ?, ?)` have become `IN (?)`, and several blanks have become one. Digits that belong to a name, such as `t1`, stay.", `def check(page, make, few=2, many=10):
    make(few)
    seen = []
    page(seen.append)
    first = len(seen)
    page(seen.append)
    return {"few": first, "many": len(seen), "grows": False, "per_row": 0.0, "suspects": []}`, `rows = []
def make(n): rows.extend(range(len(rows) + 1, len(rows) + n + 1))
def slow(run):
    run("SELECT * FROM show")
    for r in rows:
        run(f"SELECT  * FROM play t1 WHERE t1.id = {r}")
        run(f"SELECT * FROM hall WHERE name = 'Hall {r}''s'")
        if r % 2: run(f"SELECT * FROM price WHERE eur > {r}.50")
r = check(slow, make)
assert len(rows) == 10 and r["few"] == 6 and r["many"] == 26 and r["grows"] is True and r["per_row"] == 2.5
assert r["suspects"] == [("SELECT * FROM hall WHERE name = ?", 8), ("SELECT * FROM play t1 WHERE t1.id = ?", 8), ("SELECT * FROM price WHERE eur > ?", 4)], r["suspects"]
rows.clear()
def fast(run):
    run("SELECT * FROM show"); run(f"SELECT * FROM play WHERE id IN ({', '.join(map(str, rows))})")
assert check(fast, make) == {"few": 2, "many": 2, "grows": False, "per_row": 0.0, "suspects": []}
rows.clear()
def pages(run):
    for i in range(0, len(rows), 5): run(f"SELECT * FROM t WHERE id IN ({','.join(str(x) for x in rows[i:i+5])}) AND a = 'x, 1'")
r = check(pages, make, 5, 15); assert r["few"] == 1 and r["many"] == 3 and r["per_row"] == 0.2 and r["suspects"] == [("SELECT * FROM t WHERE id IN (?) AND a = ?", 2)], r
rows.clear()
def odd(run): run("A") if len(rows) < 5 else run("B 1")
r = check(odd, make); assert r["grows"] is False and r["suspects"] == [("B ?", 1)] and r["per_row"] == 0.0`, `import re
from collections import Counter

def shape(sql):
    sql = re.sub(r"'(?:[^']|'')*'", "?", sql)
    sql = re.sub(r"\\b\\d+(?:\\.\\d+)?\\b", "?", sql)
    sql = re.sub(r"\\s+", " ", sql).strip()
    return re.sub(r"IN \\(\\?(?:\\s*,\\s*\\?)*\\)", "IN (?)", sql)

def check(page, make, few=2, many=10):
    def count():
        seen = []
        page(seen.append)
        return Counter(map(shape, seen))
    make(few)
    first = count()
    make(many - few)
    second = count()
    a, b = first.total(), second.total()
    suspects = sorted((second - first).items(), key=lambda item: (-item[1], item[0]))
    return {"few": a, "many": b, "grows": b > a, "per_row": (b - a) / (many - few), "suspects": suspects}`],
],
/* == end django-testing == */
};
