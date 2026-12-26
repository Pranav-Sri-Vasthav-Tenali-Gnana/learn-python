import { lesson } from '../mk.js';

export default {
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
/* == drf-serializers == */
'drf-serializers': lesson({
  min: 36,
  learn: ["Explain the two directions of a serializer and the three states of its data","Place each rule: field, validate_<field>, validate, validator, constraint","Write nested data in one transaction, and update child rows","Choose fields on purpose, and keep read and write apart","Find and remove the queries that a serializer causes","Say when a serializer is the wrong tool"],
  met: ["Input", "Operation", "Result"],
  boxes: [["json","JSON","doc","from the app, to the app"],["ser","Serializer","filter","fields and rules"],["rule","Validation","shield","errors by field"],["db","Models","db","rows and relations"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "An app for the theatre", h: "How does a booking become JSON, and back?", 
      p: ["The Lantern Theatre gets an app for the phone. It wants no HTML pages but data: the programme as JSON, and it sends a booking as JSON. `json.dumps(booking)` fails with a `TypeError`, for a model object is not a dict, and dates and prices are not JSON either. And in the other direction it is worse: whatever comes from outside may be incomplete, wrong or malicious.",
          "**Django REST framework**, DRF for short, is the package that nearly every Django project uses for this. Its heart is the **serializer**. On the way out it makes simple types from objects, which a renderer then writes as JSON. On the way in it checks the data, converts them into Python types, and stores them. If you know forms, you know half of it already: a `ModelSerializer` is to JSON what a `ModelForm` is to HTML."],
      c: ["key","A serializer translates in both directions and checks everything that comes in."], on: ["json"], o: {"mem":{"l":"An app for the theatre","c":["Booking object ⇄ {\"id\": 1, \"name\": \"Ada\"}","out: data, in: validated_data","JSON is made by the renderer"],"hl":[2]}},
      f: [["json","mem","good","out: data, in: validated_data"]], note: "pip install djangorestframework   # INSTALLED_APPS += [\"rest_framework\"]", m: ["Booking object ⇄ {\"id\": 1, \"name\": \"Ada\"}","out: data, in: validated_data","JSON is made by the renderer"] },
    { tag: "THEORY", n: "Two directions", h: "What happens between data and save()?", 
      p: ["**Out**: `BookingSerializer(booking).data` goes through the fields and asks each for its value. **In**: `s = BookingSerializer(data=request.data)`, then `s.is_valid()`. Now there are three states. `s.initial_data` is what was sent. `s.validated_data` is checked and converted: `\"5\"` has become `5`, a text with a date a `datetime`. `s.errors` is a dict from field to messages. `s.save()` calls `create()` or, if you passed an object, `update()`.",
          "With `is_valid(raise_exception=True)` you save the `if`: DRF turns the exception into a response 400 with the errors as JSON. Take only `validated_data` from then on, never `request.data` any more, or you go past your own check. And values that do not come from the client you hand over when saving: `s.save(customer=request.user)`. They land in `validated_data`, without being a field that somebody could send."],
      c: ["key","`initial_data` is raw, `validated_data` checked, `errors` by field. After `is_valid` only `validated_data` counts."], on: ["ser"], o: {"mem":{"l":"Two directions","c":["{\"n\": \"5\", \"d\": \"1.5\"}","is_valid()","{\"n\": 5, \"d\": Decimal(\"1.50\")}"],"hl":[2]}},
      f: [["ser","mem","good","is_valid()"]], note: "s = BookingSerializer(data=request.data); s.is_valid(raise_exception=True); s.save(customer=request.user)", m: ["{\"n\": \"5\", \"d\": \"1.5\"}","is_valid()","{\"n\": 5, \"d\": Decimal(\"1.50\")}"] },
    { tag: "CONCEPT", n: "ModelSerializer", h: "What does it take from the model?", 
      p: ["A `ModelSerializer` reads the model and builds the fields from it: `max_length`, `null`, `choices`, the smallest and largest number, uniqueness, including constraints over two columns. A foreign key becomes a `PrimaryKeyRelatedField` which checks whether the row exists. If you want to see the result, print it: `print(repr(BookingSerializer()))` shows every field with its options, and this is the best way to understand a serializer.",
          "But one thing it does not do: call `full_clean()` or `clean()` of the model. Rules which you have written there do not run in the API. And `fields = \"__all__\"` is comfortable until somebody adds a column `internal_note` to the model: from then on it is public, and nobody has decided that. So always write the list of fields. With `read_only_fields = [\"paid\"]` a field is shown but ignored on the way in, without an error."],
      c: ["key","Fields come from the model, but its `clean()` does not run. Write the list, never `\"__all__\"`."], on: ["ser"], o: {"mem":{"l":"ModelSerializer","c":["POST {\"name\": \"Ada\", \"paid\": true}","paid is in read_only_fields","saved with paid = False, no error"],"hl":[2]}},
      f: [["ser","mem","good","paid is in read_only_fields"]], note: "class Meta: model = Booking; fields = [\"id\", \"show\", \"name\", \"paid\"]; read_only_fields = [\"paid\"]", m: ["POST {\"name\": \"Ada\", \"paid\": true}","paid is in read_only_fields","saved with paid = False, no error"] },
    { tag: "THEORY", n: "Where a rule goes", h: "Four places, which one?", 
      p: ["The check runs from the inside to the outside. First each **field**: is it there, does the type fit, how long is it; then its `validators`; then your method `validate_name(self, value)`, which must return the value. Only if **all** fields are fine does `validate(self, data)` run, and here you can compare several: does the end lie after the beginning, are there enough seats? So a client with a wrong field does not see the errors of `validate` yet.",
          "If `validate` raises `ValidationError(\"…\")`, the message lands under `non_field_errors`; with a dict, `ValidationError({\"tickets\": \"…\"})`, it stands at the field, which the app can show better. And the rule from the lesson on transactions holds here too: a check in `validate` reads, and between reading and writing somebody else may be quicker. The last seat is therefore decided by a constraint or a lock in the service, and the serializer only gives the friendly message earlier."],
      c: ["key","Field → `validate_<field>` → `validate`. And what must hold under pressure stands in the database."], on: ["rule"], o: {"mem":{"l":"Where a rule goes","c":["name wrong and too many tickets","validate_name fails","validate does not run at all"],"hl":[2]}},
      f: [["rule","mem","good","validate_name fails"]], note: "def validate(self, data): if len(data[\"tickets\"]) > data[\"show\"].free: raise serializers.ValidationError({\"tickets\": \"Not enough seats.\"}); return data", m: ["name wrong and too many tickets","validate_name fails","validate does not run at all"] },
    { tag: "PROBLEM", n: "null, blank, missing", h: "What does an empty value mean?", 
      p: ["There are three kinds of “nothing” in JSON, and each has its own option. The key is **missing**: allowed with `required=False` or a `default`. The value is `null`: allowed with `allow_null=True`. The text is empty, `\"\"`: allowed with `allow_blank=True`. If you mix these up, the app sends `null` for “no remark”, and the user reads “This field may not be null”. In `validated_data` a missing field without a default does not occur at all, so take `data.get(\"remark\")`.",
          "With `PATCH` it becomes important: `BookingSerializer(booking, data=…, partial=True)` makes all fields optional. In `validate` then only what was sent is there, and `data[\"show\"]` raises a `KeyError`, thus a 500. Take the old value as a reserve: `data.get(\"show\", getattr(self.instance, \"show\", None))`. Every `validate` which compares two fields needs this line. And unknown keys are ignored silently: a typing error `\"seat\"` instead of `\"seats\"` gives no error at all."],
      c: ["warn","Missing, `null` and `\"\"` are three things. With `partial=True` half of the data is missing in `validate`."], bad: ["rule"], o: {"mem":{"l":"null, blank, missing","c":["PATCH {\"name\": \"Ben\"}","validate reads data[\"show\"]","KeyError → 500"],"hl":[2]}},
      f: [["rule","mem","bad","validate reads data[\"show\"]"]], note: "show = data.get(\"show\", getattr(self.instance, \"show\", None))", m: ["PATCH {\"name\": \"Ben\"}","validate reads data[\"show\"]","KeyError → 500"] },
    { tag: "CONCEPT", n: "Shape the output", h: "How does the title of the play get into the booking?", 
      p: ["Values from related rows: `title = CharField(source=\"show.play.title\", read_only=True)`. Something calculated: `free = SerializerMethodField()` and a method `get_free(self, show)`. Whole objects: another serializer as a field, `show = ShowSerializer(read_only=True)`. Links instead of numbers: `HyperlinkedRelatedField`. If you want to change the whole output, override `to_representation(self, instance)`, but keep that for special cases, since tools that generate documentation do not see it.",
          "Reading and writing often want different things: when booking the app sends the number of the show, when reading it wants title, date and room. One serializer with tricks for both becomes hard to read. Better take **two**: `BookingWriteSerializer` with a few fields, `BookingReadSerializer` with much. Or two fields for one relation: `show = ShowSerializer(read_only=True)` and `show_id = PrimaryKeyRelatedField(source=\"show\", queryset=…, write_only=True)`. In the next lesson the view chooses the right one."],
      c: ["key","`source`, `SerializerMethodField`, nested serializers. For writing and reading take two classes."], on: ["ser"], o: {"mem":{"l":"Shape the output","c":["Booking → show → play","source=\"show.play.title\"","{\"id\": 1, \"title\": \"Hamlet\"}"],"hl":[2]}},
      f: [["ser","mem","good","source=\"show.play.title\""]], note: "title = serializers.CharField(source=\"show.play.title\", read_only=True)", m: ["Booking → show → play","source=\"show.play.title\"","{\"id\": 1, \"title\": \"Hamlet\"}"] },
    { tag: "THEORY", n: "Writing nested data", h: "Why does save() refuse?", 
      p: ["The app sends a booking with its tickets in one go: `{\"show\": 1, \"name\": \"Ada\", \"tickets\": [{\"seat\": \"A1\"}, {\"seat\": \"A2\"}]}`. For this `tickets = TicketSerializer(many=True)` stands in the serializer. The check works at once, and errors come back in the same shape, with the position of the wrong row. But `save()` stops with an `AssertionError`: “does not support writable nested fields by default”. DRF does not guess in which order something is to be written.",
          "So write `create()` yourself: take the list out of `validated_data` with `pop`, create the parent, then the children with `bulk_create`, and all of it in `transaction.atomic()`. Without the transaction a mistake in the second ticket leaves a booking with half of its tickets behind. If the booking also counts, checks and sends mails, `create()` should contain only one line: `return services.book(**validated_data)`. The serializer checks the form, the service does the work."],
      c: ["key","Nested: write `create()` yourself, with `pop`, in one transaction. Or call the service."], on: ["ser"], o: {"mem":{"l":"Writing nested data","c":["{\"name\": \"Ada\", \"tickets\": [2 seats]}","pop, Booking.create, bulk_create in atomic","1 booking, 2 tickets, or nothing at all"],"hl":[2]}},
      f: [["ser","mem","good","pop, Booking.create, bulk_create in atomic"]], note: "def create(self, data): return services.book(**data)", m: ["{\"name\": \"Ada\", \"tickets\": [2 seats]}","pop, Booking.create, bulk_create in atomic","1 booking, 2 tickets, or nothing at all"], hub: [["rest","bulk-operations"]] },
    { tag: "PROBLEM", n: "Changing children", h: "What does PUT with one ticket less mean?", 
      p: ["Ada has tickets A1 and A2. The app sends `PUT` with `\"tickets\": [{\"id\": 7, \"seat\": \"A3\"}]`. Is A1 now changed and A2 deleted? Or is only the first one changed and the second one untouched? The format does not say; you have to decide it and write it down. Usual for `PUT`: the list is complete. Rows with a known `id` are changed, without `id` created, and what is missing is deleted.",
          "Two traps. `id` is read-only in a `ModelSerializer`, so it does not arrive in `validated_data`; you have to declare it, `id = IntegerField(required=False)`. And then you **must** check that the row belongs to this booking, or somebody changes the tickets of others by sending a foreign number. Because of all this many APIs avoid nested updates: `POST /bookings/1/tickets/` and `DELETE /tickets/7/` are simple, clear, and need no comparison of lists."],
      c: ["warn","Nested updates need a rule for what is missing, and a check that each `id` belongs to the parent."], bad: ["ser"], o: {"mem":{"l":"Changing children","c":["PUT tickets = [{\"id\": 7, \"seat\": \"A3\"}, {\"seat\": \"B1\"}]","7 changed, B1 new, 8 missing","8 is deleted"],"hl":[2]}},
      f: [["ser","mem","bad","7 changed, B1 new, 8 missing"]], note: "own = {t.id: t for t in booking.tickets.all()}; if row[\"id\"] not in own: raise ValidationError(…)", m: ["PUT tickets = [{\"id\": 7, \"seat\": \"A3\"}, {\"seat\": \"B1\"}]","7 changed, B1 new, 8 missing","8 is deleted"] },
    { tag: "PROBLEM", n: "34 queries", h: "Why does the list take so long?", 
      p: ["The serializer asks each object for its values, one after the other. For 11 bookings with title and tickets this means: one query for the list, and per booking one for the show, one for the play, one for the tickets. That is 34, and nothing in the serializer tells you so. The same trap waits in a `SerializerMethodField` that calls `show.bookings.count()`, and in each nested serializer with `many=True`.",
          "The serializer cannot solve this, because it gets finished objects. The **queryset** must bring everything along: `select_related(\"show__play\").prefetch_related(\"tickets\")`, and the 34 queries become 2. Counted values go into an `annotate`, and the field is then a simple `IntegerField(read_only=True)`. Many projects write a class method `setup_eager_loading(queryset)` next to the fields, so that both are changed together. And a test with `assertNumQueries` holds it. On the way in there is the same: `PrimaryKeyRelatedField(many=True)` sends one query per number."],
      c: ["warn","Each `source` over a relation, each nested serializer and each method field may cost one query per row."], bad: ["db"], o: {"mem":{"l":"34 queries","c":["11 bookings with title and tickets","1 + 11 × 3 = 34 queries","select_related + prefetch_related: 2"],"hl":[2]}},
      f: [["db","mem","bad","1 + 11 × 3 = 34 queries"]], note: "Booking.objects.select_related(\"show__play\").prefetch_related(\"tickets\")", m: ["11 bookings with title and tickets","1 + 11 × 3 = 34 queries","select_related + prefetch_related: 2"], hub: [["rest","n-plus-one"]] },
    { tag: "CONCEPT", n: "Uniqueness", h: "What do the ready-made validators do?", 
      p: ["If a field is `unique`, the serializer gets a `UniqueValidator`; for a constraint over two columns a `UniqueTogetherValidator`. Each sends a query before saving and gives a clear message: “The fields play, evening must make a unique set.” Note that the second one makes both fields **required**, even if the model has a default. If one of them comes from the server, for instance the user, use `HiddenField(default=CurrentUserDefault())`, or the validator has nothing to compare.",
          "Again the check comes before writing, and two requests at the same moment both pass it. The second then fails at the constraint with an `IntegrityError`, and DRF does not catch that: 500. So catch it in the service and turn it into a `ValidationError` or a 409. With `many=True` it is more obvious still: two equal rows in the same list both pass, because neither is in the database yet."],
      c: ["key","The validators give the friendly message, the constraint gives the certainty. Catch `IntegrityError`."], on: ["rule"], o: {"mem":{"l":"Uniqueness","c":["two equal shows in one list, many=True","both pass the validator","IntegrityError on the second"],"hl":[2]}},
      f: [["rule","mem","good","both pass the validator"]], note: "customer = serializers.HiddenField(default=serializers.CurrentUserDefault())", m: ["two equal shows in one list, many=True","both pass the validator","IntegrityError on the second"] },
    { tag: "CONCEPT", n: "Many rows", h: "How do you save 500 shows?", 
      p: ["`ShowSerializer(data=rows, many=True)` checks a list. Since DRF 3.18 `errors` is a dict from position to messages, `{1: {\"seat\": […]}}`; before, it was a list with an empty dict for each good row. Whoever has an app that reads this list must change it, or set `LIST_SERIALIZER_ERRORS_AS_DICT = False` until 3.20. `save()` calls `create()` for each row: 500 rows, 500 `INSERT`s. If you need it faster, write a `ListSerializer` with `create()` and `bulk_create` and enter it as `list_serializer_class` in the `Meta`. Remember that `bulk_create` calls neither `save()` nor signals.",
          "Limit the length: `max_length` for lists, otherwise somebody sends a million rows. For large outputs the serializer itself becomes the brake, since for each object and each field a Python method runs. First pagination, then fewer fields, then `queryset.values(...)` directly into a `Response`, which leaves out model objects and serializer. That is several times faster, but you lose the documentation and the shape in one place. So only where you have measured."],
      c: ["key","`many=True`: errors by position (a dict since 3.18), one `INSERT` each. Quicker with `ListSerializer` and `bulk_create`."], on: ["db"], o: {"mem":{"l":"Many rows","c":["500 rows, many=True, save()","500 INSERTs","ListSerializer.create with bulk_create: 1 or a few"],"hl":[2]}},
      f: [["db","mem","good","500 INSERTs"]], note: "class Meta: list_serializer_class = ShowListSerializer", m: ["500 rows, many=True, save()","500 INSERTs","ListSerializer.create with bulk_create: 1 or a few"] },
    { tag: "TRADE-OFF", n: "Is it the right tool?", h: "Serializer, Pydantic or neither?", 
      p: ["Take a `ModelSerializer` when the JSON is close to the table: lists, details, simple forms. Take a plain `Serializer` when the request is an **order** and not a row: `{\"show\": 1, \"seats\": 2, \"voucher\": \"AB12\"}`. It then has fields without a model, and the view passes `validated_data` to a service. That is often clearer than a `ModelSerializer` that has been bent until it no longer resembles the model.",
          "A serializer checks at runtime, but your editor does not know which keys are in `validated_data`. Whoever wants types can turn it into a dataclass right behind the check. **Django Ninja** takes another way: Pydantic models with annotations, as in FastAPI, on top of Django. It is quicker and has types, but fewer ready-made parts than DRF: no browsable pages, fewer packages. In an existing project with DRF, staying is almost always right. In a new one with only an API it is a real choice."],
      c: ["key","Row-like data: `ModelSerializer`. An order: plain `Serializer` + service. Types: a dataclass behind it, or Ninja."], on: ["ser"], o: {"mem":{"l":"Is it the right tool?","c":["“book 2 seats with a voucher”","no table looks like this","class BookSerializer(serializers.Serializer)"],"hl":[2]}},
      f: [["ser","mem","good","no table looks like this"]], note: "order = BookOrder(**serializer.validated_data); services.book(order)", m: ["“book 2 seats with a voucher”","no table looks like this","class BookSerializer(serializers.Serializer)"], hub: [["fast","pydantic-advanced"]] },
    { tag: "RECAP", n: "In, out, and few queries", h: "What do you take along?", 
      p: ["A serializer works in two directions. In: field, `validate_<field>`, `validate`, then `validated_data`, then `create` or `update`. Out: each field asks the object for its value. Write the list of fields, keep reading and writing apart, hand over the user when saving. Nested data you write yourself, in one transaction. The queryset brings everything along that the fields will ask for, and a test counts the queries.",
          "In an interview the question about nested writing comes often, and the good answer has two parts: how, that is `pop`, transaction, checking the owner; and whether, that is a call to a service or a separate address for the children. The second favourite is the slow list. Then name the reason, one query per row and relation, before you name the remedy. The next lesson builds the views around it: routers, filters, pages and limits."],
      c: ["key","Check in the serializer, decide in the service, load in the queryset, guarantee in the database."], on: ["ser"], o: {"mem":{"l":"In, out, and few queries","c":["JSON → fields → validate → service → row","each step has one task","errors come back by field"],"hl":[2]}},
      f: [["ser","mem","good","each step has one task"]], note: "s.is_valid(raise_exception=True); booking = services.book(**s.validated_data, customer=request.user)", m: ["JSON → fields → validate → service → row","each step has one task","errors come back by field"],
      table: [["You want","Take","Pay attention"],["check one value","validate_name(self, value)","return the value"],["compare two values","validate(self, data)","with PATCH half is missing"],["show a value of a relation","source=\"show.play.title\"","select_related"],["calculate a value","annotate, or SerializerMethodField","one query per row"],["set the user","save(customer=request.user)","not a field of the client"],["write children","create() with pop and atomic","whose id is it?"],["hold under pressure","constraint, catch IntegrityError","validators only read"]] },
  ],
  code: { title: 'PYTHON', name: "booking_api.py", lib: "Django REST framework 3.18", src: `# Check, write nested data, read again, and count the queries
import json
import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=[f"{__name__}.Box", "rest_framework"], USE_TZ=True, DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}})
django.setup()
from django.db import connection, models, transaction
from django.test.utils import CaptureQueriesContext
from rest_framework import serializers

class Play(models.Model): title = models.CharField(max_length=20)
class Show(models.Model):
    play, evening = models.ForeignKey(Play, on_delete=models.CASCADE), models.IntegerField()
    seats = models.PositiveSmallIntegerField(default=5)
    class Meta: constraints = [models.UniqueConstraint(fields=["play", "evening"], name="one_show")]
class Booking(models.Model):
    show = models.ForeignKey(Show, on_delete=models.CASCADE)
    name, paid = models.CharField(max_length=20), models.BooleanField(default=False)
class Ticket(models.Model):
    booking = models.ForeignKey(Booking, on_delete=models.CASCADE, related_name="tickets")
    seat = models.CharField(max_length=3)
with connection.schema_editor() as editor:                            # creates the tables, without migrations
    for model in apps.get_models(): editor.create_model(model)

class TicketSerializer(serializers.ModelSerializer):
    class Meta: model, fields = Ticket, ["seat"]
class BookingSerializer(serializers.ModelSerializer):
    tickets = TicketSerializer(many=True)
    title = serializers.CharField(source="show.play.title", read_only=True)
    class Meta: model, fields, read_only_fields = Booking, ["id", "show", "title", "name", "paid", "tickets"], ["paid"]
    def validate_name(self, value):
        if not value.istitle(): raise serializers.ValidationError("Write names with a capital letter.")
        return value
    def validate(self, data):                                         # runs only if all fields are fine
        if len(data["tickets"]) > data["show"].seats: raise serializers.ValidationError({"tickets": "Not enough seats."})
        return data
    def create(self, data):
        rows = data.pop("tickets")
        with transaction.atomic():
            booking = Booking.objects.create(**data)
            Ticket.objects.bulk_create([Ticket(booking=booking, **row) for row in rows])
        return booking
class ShowSerializer(serializers.ModelSerializer):
    class Meta: model, fields = Show, ["id", "play", "evening", "seats"]

hamlet = Play.objects.create(title="Hamlet")
Show.objects.create(play=hamlet, evening=1, seats=2)
def post(title, **data):
    s = BookingSerializer(data=data)
    if s.is_valid(): s.save()
    print(f"{title}:", json.dumps(s.data if s.is_valid() else s.errors))
post("good", show=1, name="Ada", paid=True, tickets=[{"seat": "A1"}, {"seat": "A2"}])
post("bad fields", show=9, name="ada", tickets=[{"seat": "A1"}, {"seat": "A2222"}])
post("too many", show=1, name="Ben", tickets=[{"seat": s} for s in ("A1", "A2", "A3")])
post("missing", name="Ben", tickets=5)

s = ShowSerializer(data={"play": 1, "evening": 1}); s.is_valid()
print("same evening:", s.errors["non_field_errors"][0])
s = ShowSerializer(Show.objects.get(pk=1), data={"seats": 7}, partial=True)
print("PATCH:", s.is_valid(), s.validated_data)

for i in range(2, 12):
    booking = Booking.objects.create(show=Show.objects.create(play=hamlet, evening=i), name=f"Guest {i}")
    Ticket.objects.create(booking=booking, seat="B1")
def count(queryset):
    with CaptureQueriesContext(connection) as sent: BookingSerializer(queryset, many=True).data
    return len(sent)
print("11 bookings:", count(Booking.objects.all()), "queries, prepared:", count(Booking.objects.select_related("show__play").prefetch_related("tickets")))`, out: `good: {"id": 1, "show": 1, "title": "Hamlet", "name": "Ada", "paid": false, "tickets": [{"seat": "A1"}, {"seat": "A2"}]}
bad fields: {"show": ["Invalid pk \\"9\\" - object does not exist."], "name": ["Write names with a capital letter."], "tickets": {"1": {"seat": ["Ensure this field has no more than 3 characters."]}}}
too many: {"tickets": ["Not enough seats."]}
missing: {"show": ["This field is required."], "tickets": {"non_field_errors": ["Expected a list of items but got type \\"int\\"."]}}
same evening: The fields play, evening must make a unique set.
PATCH: True {'seats': 7}
11 bookings: 34 queries, prepared: 2
` },
  codes: [{ title: 'PYTHON', name: "mini_serializer.py", src: `# A serializer in small: fields, three states, errors by field, nested lists, partial (standard library)
class Invalid(Exception):
    def __init__(self, detail): self.detail = detail if isinstance(detail, (dict, list)) else [detail]
MISSING = object()

class Field:
    number = 0
    def __init__(self, required=True, read_only=False, allow_null=False, source=None):
        self.required, self.read_only, self.allow_null, self.source = required, read_only, allow_null, source
    def run(self, value):
        if value is None:
            if self.allow_null: return None
            raise Invalid("may not be null")
        return self.to_python(value)
    def to_python(self, value): return value
    def out(self, value): return value
class Int(Field):
    def to_python(self, value):
        try: return int(value)
        except (TypeError, ValueError): raise Invalid("a number is required")
class Text(Field):
    def __init__(self, max_length=99, **more): super().__init__(**more); self.max_length = max_length
    def to_python(self, value):
        value = str(value).strip()
        if not value: raise Invalid("may not be blank")
        if len(value) > self.max_length: raise Invalid(f"at most {self.max_length} characters")
        return value
class Many(Field):
    def __init__(self, child, **more): super().__init__(**more); self.child = child
    def to_python(self, rows):
        done, errors = [], []
        for row in rows:
            s = self.child(data=row); good = s.is_valid()
            errors.append(s.errors); done.append(s.validated_data if good else None)
        if any(errors): raise Invalid(errors)
        return done
    def out(self, rows): return [self.child(row).data for row in rows]

class Serializer:
    def __init_subclass__(cls): cls.fields = {k: v for k, v in vars(cls).items() if isinstance(v, Field)}
    def __init__(self, instance=None, data=None, partial=False): self.instance, self.initial_data, self.partial = instance, data, partial
    def validate(self, data): return data
    def is_valid(self):
        self.validated_data, self.errors = {}, {}
        for name, field in self.fields.items():
            if field.read_only: continue                              # sent or not: ignored
            value = self.initial_data.get(name, MISSING)
            try:
                if value is MISSING:
                    if field.required and not self.partial: raise Invalid("is required")
                    continue
                value = field.run(value)
                self.validated_data[name] = getattr(self, f"validate_{name}", lambda v: v)(value)
            except Invalid as e: self.errors[name] = e.detail
        if not self.errors:                                           # only now compare fields
            try: self.validated_data = self.validate(self.validated_data)
            except Invalid as e: self.errors = e.detail if isinstance(e.detail, dict) else {"non_field_errors": e.detail}
        return not self.errors
    @property
    def data(self):
        result = {}
        for name, field in self.fields.items():
            value = self.instance
            for step in (field.source or name).split("."): value = value[step]
            result[name] = field.out(value)
        return result

class Ticket(Serializer): seat = Text(max_length=3)
class Booking(Serializer):
    id = Int(read_only=True); title = Text(source="show.title", read_only=True)
    seats, name, tickets = Int(), Text(max_length=10), Many(Ticket)
    def validate_name(self, value):
        if not value.istitle(): raise Invalid("capital letter, please")
        return value
    def validate(self, data):
        if "tickets" in data and len(data["tickets"]) > data.get("seats", 99): raise Invalid({"tickets": ["not enough seats"]})
        return data
def check(data, **more): s = Booking(data=data, **more); return s.validated_data if s.is_valid() else s.errors
print("in:", check({"id": 99, "seats": "2", "name": " Ada ", "tickets": [{"seat": "A1"}]}))
print("errors:", check({"seats": "x", "name": "ada", "tickets": [{"seat": "A1"}, {"seat": "A1111"}]}))
print("compare:", check({"seats": 1, "name": "Ada", "tickets": [{"seat": "A1"}, {"seat": "A2"}]}))
print("missing, null, blank:", check({"name": None}), check({"name": ""}, partial=True))
print("partial:", check({"name": "Ben"}, partial=True))
row = {"id": 1, "seats": 2, "name": "Ada", "show": {"title": "Hamlet"}, "tickets": [{"seat": "A1"}]}
print("out:", Booking(row).data)`, out: `in: {'seats': 2, 'name': 'Ada', 'tickets': [{'seat': 'A1'}]}
errors: {'seats': ['a number is required'], 'name': ['capital letter, please'], 'tickets': [{}, {'seat': ['at most 3 characters']}]}
compare: {'tickets': ['not enough seats']}
missing, null, blank: {'seats': ['is required'], 'name': ['may not be null'], 'tickets': ['is required']} {'name': ['may not be blank']}
partial: {'name': 'Ben'}
out: {'id': 1, 'title': 'Hamlet', 'seats': 2, 'name': 'Ada', 'tickets': [{'seat': 'A1'}]}
` }, { title: 'PYTHON', name: "serializers.py", norun: true, src: `# box_office/serializers.py: read and write apart, the service does the work
class BookingReadSerializer(serializers.ModelSerializer):
    title = serializers.CharField(source="show.play.title", read_only=True)
    starts = serializers.DateTimeField(source="show.starts", read_only=True)
    tickets = TicketSerializer(many=True, read_only=True)
    class Meta:
        model = Booking
        fields = ["id", "title", "starts", "name", "paid", "tickets"]

    @staticmethod
    def setup_eager_loading(queryset):                                # stands next to the fields that need it
        return queryset.select_related("show__play").prefetch_related("tickets")

class BookingWriteSerializer(serializers.Serializer):                 # an order, not a row
    show = serializers.PrimaryKeyRelatedField(queryset=Show.objects.filter(open=True))
    seats = serializers.ListField(child=serializers.CharField(max_length=3), min_length=1, max_length=10)
    voucher = serializers.CharField(required=False, allow_blank=True)

    def validate_seats(self, seats):
        if len(set(seats)) != len(seats):
            raise serializers.ValidationError("A seat occurs twice.")
        return seats

    def create(self, data):
        try:
            return services.book(**data)                              # gets customer= from save()
        except services.SoldOut as e:
            raise serializers.ValidationError({"seats": str(e)})

class ShowListSerializer(serializers.ListSerializer):                 # one INSERT for many rows
    def create(self, rows):
        return Show.objects.bulk_create([Show(**row) for row in rows])

class ShowImportSerializer(serializers.ModelSerializer):
    class Meta:
        model = Show
        fields = ["play", "starts", "room", "price"]
        list_serializer_class = ShowListSerializer

# tests.py
def test_list_needs_two_queries(self):
    queryset = BookingReadSerializer.setup_eager_loading(Booking.objects.all())
    with self.assertNumQueries(2):
        BookingReadSerializer(queryset, many=True).data` }],
  quiz: [["save() on a serializer with writable nested tickets raises an AssertionError. What is missing?",["many=True in the parent","A create() of your own that writes parent and children","partial=True"],1,"DRF does not guess how nested data are to be written."],["A PATCH with only a name gives a 500 with KeyError: 'show'. Where is the mistake?",["In validate(), which reads data['show'] although only a part was sent","In the model","In the renderer"],0,"With partial=True only the fields sent are in the data. Take the value of self.instance as a reserve."],["The list of bookings sends 34 queries. Where do you repair that?",["In the serializer, with a cache","In the queryset, with select_related and prefetch_related","In the model, with an index"],1,"The serializer gets finished objects. The queryset must bring along what the fields ask for."]],
  cheat: ["In: `S(data=…)`, `is_valid(raise_exception=True)`, `validated_data`, `save(customer=request.user)`. Out: `S(obj).data`, `S(qs, many=True).data`.","Rules: field → `validate_<field>` (return the value!) → `validate(data)`; error at a field: `ValidationError({\"seats\": \"…\"})`.","Write the list `fields`, never `\"__all__\"`; `read_only_fields` are ignored on the way in. `clean()` of the model does not run.","`required=False` missing, `allow_null` null, `allow_blank` \"\". With `partial=True`: `data.get(\"x\", self.instance.x)`.","Out: `source=\"show.play.title\"`, `SerializerMethodField`, nested `read_only=True`. Two classes for reading and writing.","Nested writing: `create()` with `pop`, `transaction.atomic()`, `bulk_create`; for updates check whose `id` it is. Or call the service.","Queries: `select_related`, `prefetch_related`, `annotate` in the queryset, `assertNumQueries` in the test.","Validators only read: constraint in the database, catch `IntegrityError`. Many rows: `ListSerializer` + `bulk_create`, limit the length."],
}),
/* == end drf-serializers == */
/* == drf-views-routers == */
'drf-views-routers': lesson({
  min: 36,
  learn: ["Follow a request through APIView: content type, login, right, limit, method","Choose between APIView, generic view and ViewSet","Let a router make the addresses, and add actions of your own","Filter, search and sort without opening the whole table","Choose a kind of pagination that stands up to large tables and changing data","Limit the number of requests and answer errors in one format"],
  met: ["Input", "Operation", "Result"],
  boxes: [["url","Router","graph","addresses from a class"],["view","ViewSet","gear","actions on one resource"],["qs","Queryset","filter","filter, order, page"],["out","Response","doc","status, data, headers"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Five addresses", h: "How much code does an API need?", 
      p: ["The app of the Lantern Theatre wants to see the programme, open one evening, and the office wants to add, change and remove evenings. As plain Django views that means: read JSON, check, save, choose a status, write JSON, and all of it five times, for shows, for bookings, for plays. The difference between them is a model and a serializer. Everything else is the same each time.",
          "Django REST framework takes over what is the same. At the end stands a class with three lines and a router with one, and you have five endpoints with checks, errors and status codes. But this brevity has a price: much happens that you do not see. That is why we go through it from below: first the simplest view, then the generic ones, then the ViewSet. Whoever knows which method calls which one can change exactly the right place."],
      c: ["key","The same work for each resource: DRF does it. But know what runs behind three lines."], on: ["view"], o: {"mem":{"l":"Five addresses","c":["shows, bookings, plays × 5 operations","15 views by hand","3 classes, 3 registrations"],"hl":[2]}},
      f: [["view","mem","good","15 views by hand"]], note: "router.register(\"shows\", ShowViewSet)", m: ["shows, bookings, plays × 5 operations","15 views by hand","3 classes, 3 registrations"] },
    { tag: "THEORY", n: "APIView", h: "What happens before your method runs?", 
      p: ["`class ShowList(APIView)` with `def get(self, request)` looks like a class-based view of Django, but `dispatch` does more. It wraps the request: `request.data` contains the parsed body, whether JSON or a form, also for `PUT` and `PATCH`; `request.query_params` is a clearer name for `GET`. Then it checks in a fixed order: which format does the client want, who is it, may they, how often have they already asked. Only after that does your method run.",
          "You return a `Response(data, status=201)` with simple Python types. **Rendering** happens later: JSON for an app, and for a browser a page with forms, the browsable API. Exceptions of the kind `APIException`, but also `Http404` and `PermissionDenied`, become a response with the right status. Everything else stays an exception and gives a 500. For functions there is the same with `@api_view([\"GET\", \"POST\"])`."],
      c: ["key","Format → login → right → limit → method. The answer is data, the renderer makes JSON of them."], on: ["view"], o: {"mem":{"l":"APIView","c":["POST with broken JSON","request.data raises ParseError","400 {\"detail\": \"JSON parse error …\"}"],"hl":[2]}},
      f: [["view","mem","good","request.data raises ParseError"]], note: "return Response(serializer.data, status=status.HTTP_201_CREATED)", m: ["POST with broken JSON","request.data raises ParseError","400 {\"detail\": \"JSON parse error …\"}"] },
    { tag: "CONCEPT", n: "Generic views", h: "What is the same in every list?", 
      p: ["A `GenericAPIView` knows two things more: `queryset` and `serializer_class`. From these come the methods that everything else is built on: `get_queryset()`, `get_object()`, `get_serializer()`, `filter_queryset()`, `paginate_queryset()`. The mixins `ListModelMixin`, `CreateModelMixin` and so on contain the operations themselves, each ten lines long. Ready mixtures have speaking names: `ListCreateAPIView`, `RetrieveUpdateDestroyAPIView`, and each needs only the two attributes to work.",
          "You override the small methods and not the large ones. Only own bookings: `get_queryset`. Another serializer for writing: `get_serializer_class`. Set the user when saving: `perform_create(self, serializer)` with `serializer.save(customer=self.request.user)`. If you rewrite `create()` instead, you lose checks, headers and status. One trap: `queryset` as a class attribute is evaluated anew for each request, because DRF calls `.all()` on it. But if you use `self.queryset` directly in a method, you get a result stored for ever."],
      c: ["key","`queryset` + `serializer_class`, and small hooks: `get_queryset`, `get_serializer_class`, `perform_create`."], on: ["view"], o: {"mem":{"l":"Generic views","c":["POST /bookings/","create → check → perform_create → 201","only perform_create is yours"],"hl":[2]}},
      f: [["view","mem","good","create → check → perform_create → 201"]], note: "def perform_create(self, serializer): serializer.save(customer=self.request.user)", m: ["POST /bookings/","create → check → perform_create → 201","only perform_create is yours"] },
    { tag: "THEORY", n: "ViewSet and router", h: "Where do the addresses come from?", 
      p: ["A `ViewSet` has no `get` and `post` but **actions**: `list`, `create`, `retrieve`, `update`, `partial_update`, `destroy`. So list and detail stand in one class, and `queryset` and rights are written once. Which method calls which action is only decided when it is connected: `ShowViewSet.as_view({\"get\": \"list\", \"post\": \"create\"})`. That is just what the router does for you.",
          "`DefaultRouter().register(\"shows\", ShowViewSet, basename=\"show\")` makes `/shows/` and `/shows/{pk}/`, with the names `show-list` and `show-detail` for `reverse()`, and in addition a start page that lists all resources. `basename` is needed if the class has no attribute `queryset`. A `ModelViewSet` can do all six actions, and that is often too much: whoever forgets that `DELETE` is in it has opened it. Take `ReadOnlyModelViewSet`, or put together from mixins only what is needed."],
      c: ["key","One class, six actions, two addresses. Offer only the actions you want."], on: ["url"], o: {"mem":{"l":"ViewSet and router","c":["DELETE /shows/2/ on a ModelViewSet","nobody had thought of it","204, the row is gone"],"hl":[2]}},
      f: [["url","mem","good","nobody had thought of it"]], note: "class ShowViewSet(ListModelMixin, RetrieveModelMixin, GenericViewSet): …", m: ["DELETE /shows/2/ on a ModelViewSet","nobody had thought of it","204, the row is gone"] },
    { tag: "CONCEPT", n: "Actions of your own", h: "How do you cancel a booking?", 
      p: ["Not everything is create, change or delete. “Cancel the booking” is an operation with rules, refunds and mails. For this there is `@action(detail=True, methods=[\"post\"])` above a method `cancel(self, request, pk=None)`; the router makes `/bookings/7/cancel/` of it. `detail=False` gives an address for the whole collection, for instance `/shows/next/`. The decorator accepts rights, serializer and limits which hold only here: `permission_classes=[IsOwner]`.",
          "Fetch the object with `self.get_object()` and never with `Booking.objects.get(pk=pk)`. For `get_object` goes through `get_queryset`, answers 404 for foreign rows, **and** asks for the rights on the object. Whoever goes past it has opened a hole. Then call the service and answer with the new state. `self.action` tells you in every method which action is running, and by it you choose serializer and rights: `if self.action == \"list\": …`."],
      c: ["key","`@action(detail=True, methods=[\"post\"])` for operations. Always fetch with `self.get_object()`."], on: ["url"], o: {"mem":{"l":"Actions of your own","c":["POST /bookings/7/cancel/","self.get_object() → services.cancel(booking)","200 with the new state"],"hl":[2]}},
      f: [["url","mem","good","self.get_object() → services.cancel(booking)"]], note: "@action(detail=True, methods=[\"post\"]) def cancel(self, request, pk=None): booking = self.get_object(); …", m: ["POST /bookings/7/cancel/","self.get_object() → services.cancel(booking)","200 with the new state"] },
    { tag: "PROBLEM", n: "More addresses than thought", h: "What is open that you do not know of?", 
      p: ["Three lines can open more than you wanted. The default for rights is `AllowAny`: whoever does not set `DEFAULT_PERMISSION_CLASSES` has a public API. The browsable API is active by default and shows visitors forms; in production leave only the `JSONRenderer`. `OPTIONS` describes the fields of each address, also to those who may not write. And `ModelViewSet` brings `PUT` and `DELETE` along.",
          "The best remedy is to look. `python manage.py show_urls` from django-extensions, or five lines over `router.urls`, list each address with its actions. Write a test that compares this list with an expected one, then each new address appears in the pull request. And turn the default round: `IsAuthenticated` in the settings, and what is public says so itself with `permission_classes = [AllowAny]`. So a forgotten line means “locked” and not “open”."],
      c: ["warn","By default an API is open for everybody. Turn that round in the settings."], bad: ["url"], o: {"mem":{"l":"More addresses than thought","c":["REST_FRAMEWORK = {}","DEFAULT_PERMISSION_CLASSES = AllowAny","strangers may write"],"hl":[2]}},
      f: [["url","mem","bad","DEFAULT_PERMISSION_CLASSES = AllowAny"]], note: "REST_FRAMEWORK = {\"DEFAULT_PERMISSION_CLASSES\": [\"rest_framework.permissions.IsAuthenticated\"]}", m: ["REST_FRAMEWORK = {}","DEFAULT_PERMISSION_CLASSES = AllowAny","strangers may write"] },
    { tag: "CONCEPT", n: "Filter, search, sort", h: "What may a client ask for?", 
      p: ["`filter_backends` work on the queryset one after the other. `SearchFilter` with `search_fields = [\"title\"]` understands `?search=ham`, `OrderingFilter` with `ordering_fields = [\"evening\"]` understands `?ordering=-evening`. For exact filters take the package **django-filter**: `filterset_fields = [\"room\", \"state\"]`, or a `FilterSet` with ranges such as `starts_after`. Values from the address are checked there, and wrong ones give a 400 with a message.",
          "Limit what is allowed. Without `ordering_fields` a client may sort by each readable field of the serializer, also by one without an index. `SearchFilter` uses `icontains`, a scan of the whole table; with `^` it searches at the beginning, with `=` exactly. And never pass parameters on without looking: `filter(**request.query_params.dict())` lets somebody ask for `customer__password__startswith=…` and so read hashes letter by letter. Unknown parameters are ignored silently, by the way, so a typing error gives the whole list."],
      c: ["key","Name each field by which clients may filter and sort. Never `filter(**query_params)`."], on: ["qs"], o: {"mem":{"l":"Filter, search, sort","c":["?customer__password__startswith=pbkdf2","filter(**query_params)","the number of results tells the secret"],"hl":[2]}},
      f: [["qs","mem","good","filter(**query_params)"]], note: "filterset_fields = [\"room\"]; search_fields = [\"^title\"]; ordering_fields = [\"starts\"]", m: ["?customer__password__startswith=pbkdf2","filter(**query_params)","the number of results tells the secret"], hub: [["rest","filter-sort-search"]] },
    { tag: "THEORY", n: "Pages", h: "Which page is page 5000?", 
      p: ["`PageNumberPagination` gives `?page=3` and an envelope with `count`, `next`, `previous` and `results`. `count` is a query of its own, `COUNT(*)`, and expensive for millions of rows. And page 5,000 means `OFFSET 100000`: the database reads 100,020 rows and throws 100,000 away. In addition the pages **shift**: if somebody adds an evening at the front while you are leafing through, you see a row twice, or you miss one if something is deleted.",
          "`CursorPagination` remembers where the last page ended: `next` contains a marker, and the query is `WHERE (evening, id) > …`. That is equally fast on every page and nothing shifts, but there is no page 17 and no total, only onwards and back. It needs a fixed order without equal values, so add `id`. For an app with endless scrolling it is ideal, for a table with numbers of pages the first kind. Always set `max_page_size`, otherwise somebody asks for a million at once."],
      c: ["key","Numbers for small tables with jumps, the cursor for large or changing ones. Always an upper limit."], on: ["qs"], o: {"mem":{"l":"Pages","c":["page 5000 of 20 rows each","OFFSET 99980: read and thrown away","cursor: WHERE id > … over the index"],"hl":[2]}},
      f: [["qs","mem","good","OFFSET 99980: read and thrown away"]], note: "class Pages(CursorPagination): page_size = 20; ordering = (\"-starts\", \"id\")", m: ["page 5000 of 20 rows each","OFFSET 99980: read and thrown away","cursor: WHERE id > … over the index"], hub: [["rest","pagination"]] },
    { tag: "CONCEPT", n: "Limits", h: "How often may somebody ask?", 
      p: ["A **throttle** counts requests per client. `AnonRateThrottle` goes by the address, `UserRateThrottle` by the account, `ScopedRateThrottle` gives single views a name: `throttle_scope = \"booking\"` and in the settings `\"booking\": \"10/min\"`. If the limit is reached, 429 with the header `Retry-After` comes back. DRF keeps a list of times in the cache, so a window that moves along, and not a counter that jumps to zero at the full minute.",
          "Know the limits of the limit. The default cache lives in the memory of **one** process: with four workers each counts for itself, and the real limit is four times as high. So use Redis. Behind a proxy all visitors have the same address, unless `NUM_PROXIES` is right, and otherwise a client writes any address into `X-Forwarded-For`. Reading and writing in the cache are two steps, so a few requests too many slip through under load. It is a brake for normal clients, not a protection against an attack; that belongs in front of Django."],
      c: ["key","Throttles slow down clients, 429 with `Retry-After`. They need a shared cache and the right `NUM_PROXIES`."], on: ["view"], o: {"mem":{"l":"Limits","c":["\"booking\": \"3/min\", five requests","201, 201, 201, 429, 429","with 4 workers and LocMem: up to 12"],"hl":[2]}},
      f: [["view","mem","good","201, 201, 201, 429, 429"]], note: "throttle_classes = [ScopedRateThrottle]; throttle_scope = \"booking\"", m: ["\"booking\": \"3/min\", five requests","201, 201, 201, 429, 429","with 4 workers and LocMem: up to 12"], hub: [["rest","rate-limit-algorithms"]] },
    { tag: "CONCEPT", n: "One format for errors", h: "What does the app do with 400?", 
      p: ["By default errors have two shapes: `{\"detail\": \"Not found.\"}` for most of them, and `{\"name\": [\"…\"]}` for the check. An app has to distinguish both. With an `EXCEPTION_HANDLER` of your own you give all of them one shape, for instance that of RFC 9457: `type`, `title`, `status`, `errors`. The function gets exception and context, calls the original, and rebuilds its response. If it returns `None`, the exception goes on, and Django makes a 500.",
          "This is also the place where the exceptions of your services become answers: `SoldOut` → 409, `NotAllowed` → 403. Then no view needs a `try`. But do not catch everything in it: an unknown error must remain a 500, appear in the log and wake somebody, and must not turn into a friendly 400. And change the format only at the beginning or with a new version of the API, since clients depend on it."],
      c: ["key","`EXCEPTION_HANDLER`: one shape for all errors, and services raise their own exceptions."], on: ["out"], o: {"mem":{"l":"One format for errors","c":["services.book() raises SoldOut","handler → 409 {\"title\": \"Sold out\"}","no try in the view"],"hl":[2]}},
      f: [["out","mem","good","handler → 409 {\"title\": \"Sold out\"}"]], note: "def handler(exc, context): response = exception_handler(exc, context); …", m: ["services.book() raises SoldOut","handler → 409 {\"title\": \"Sold out\"}","no try in the view"], hub: [["rest","error-format"]] },
    { tag: "TRADE-OFF", n: "How much magic?", h: "When do you go back to APIView?", 
      p: ["A `ModelViewSet` is ideal when the resource behaves like a table: shows, rooms, plays in the back office. As soon as you override four or five methods, reading becomes difficult, for the course of a request jumps between five classes. Then a plain `APIView` is clearer: ten lines from top to bottom, check, service, answer. That holds above all for operations such as booking, paying, moving.",
          "A good rule: ViewSets for resources, `APIView` for processes, and business logic in neither of them, but in the service. For documentation take **drf-spectacular**, which reads serializers and views and writes an OpenAPI schema; the generator built into DRF is no longer developed further. With an `APIView` you tell it by `@extend_schema` what goes in and out. And versions, `/v1/`, can be fixed by `DEFAULT_VERSIONING_CLASS`; `request.version` is then available everywhere."],
      c: ["key","Resources: ViewSet. Processes: APIView + service. More than four overridden methods are a sign."], on: ["view"], o: {"mem":{"l":"How much magic?","c":["BookingViewSet overrides create, update, destroy, get_object, list","nobody finds the way","class BookView(APIView): def post(…)"],"hl":[2]}},
      f: [["view","mem","good","nobody finds the way"]], note: "s = BookSerializer(data=request.data); s.is_valid(raise_exception=True); booking = services.book(**s.validated_data)", m: ["BookingViewSet overrides create, update, destroy, get_object, list","nobody finds the way","class BookView(APIView): def post(…)"] },
    { tag: "CONCEPT", n: "Tests", h: "How do you test an endpoint?", 
      p: ["`APIClient` sends JSON and logs somebody in without a password: `client.force_authenticate(user)`, then `client.post(url, {...}, format=\"json\")`. Do not forget `format=\"json\"`, because the default is a form, and in it there are no lists of objects and no `null`. Compare `response.status_code` and `response.data`. Take the address from `reverse(\"show-detail\", args=[1])`, so that the test survives a change of the path.",
          "Test per resource the things you are responsible for: that a stranger gets 401 or 403, that a foreign row gives 404, that a wrong field gives 400 **under the right name**, and that the list always needs the same number of queries, whether with 3 rows or with 30. You need not test that a `ModelViewSet` can save. And one test compares the OpenAPI schema with the file in the repository; so every change of the interface is visible in the pull request."],
      c: ["key","`force_authenticate`, `format=\"json\"`, and test what is yours: rights, rows, names of errors, number of queries."], on: ["out"], o: {"mem":{"l":"Tests","c":["client.post(url, {\"tickets\": [{\"seat\": \"A1\"}]}) without format","sent as a form","AssertionError or wrong data"],"hl":[2]}},
      f: [["out","mem","good","sent as a form"]], note: "r = self.client.post(reverse(\"booking-list\"), data, format=\"json\"); self.assertEqual(r.status_code, 201)", m: ["client.post(url, {\"tickets\": [{\"seat\": \"A1\"}]}) without format","sent as a form","AssertionError or wrong data"] },
    { tag: "RECAP", n: "From address to answer", h: "What do you take along?", 
      p: ["The router makes addresses from a class, `as_view` connects methods and actions. Before each action DRF checks format, login, right and limit. `get_queryset` says which rows exist for this client, filters and pages make a small part of it, the serializer makes data, the renderer JSON. You override small hooks. Operations get an `@action` or an `APIView`, and the work is done by the service.",
          "In an interview you are often asked for the difference between `APIView`, generic view and ViewSet. Answer with the question what is given: in the first only the frame, in the second the operations on a queryset, in the third addresses too. And then name the traps, since they show experience: `AllowAny` as the default, `DELETE` in the `ModelViewSet`, `OFFSET` on page 5,000, a throttle that counts per process. The next lesson deals with the first of them: who is asking, and what may they do?"],
      c: ["key","Router → checks → queryset → filter, page → serializer → response. Override the small hooks."], on: ["view"], o: {"mem":{"l":"From address to answer","c":["GET /shows/?search=ham&ordering=-evening&page=2","get_queryset → filters → page → serializer","{\"count\": 4, \"results\": […]}"],"hl":[2]}},
      f: [["view","mem","good","get_queryset → filters → page → serializer"]], note: "class ShowViewSet(ReadOnlyModelViewSet): queryset, serializer_class = Show.objects.all(), ShowSerializer", m: ["GET /shows/?search=ham&ordering=-evening&page=2","get_queryset → filters → page → serializer","{\"count\": 4, \"results\": […]}"],
      table: [["You want","Take","Pay attention"],["full control","APIView","write everything yourself"],["a resource like a table","ModelViewSet + router","DELETE and PUT are in it"],["only own rows","get_queryset","also for @action: get_object()"],["set the user","perform_create","do not rewrite create()"],["an operation","@action(detail=True, methods=[\"post\"])","call the service"],["large or changing lists","CursorPagination","unique order, no total"],["slow clients down","ScopedRateThrottle","shared cache, NUM_PROXIES"]] },
  ],
  code: { title: 'PYTHON', name: "programme_api.py", lib: "Django REST framework 3.18", src: `# A ViewSet with router, filters, pages, an action, a limit and one format for errors
import logging
import django
from django.apps import AppConfig
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=[f"{__name__}.Box", "rest_framework"], ROOT_URLCONF=__name__, ALLOWED_HOSTS=["*"], USE_TZ=True,
    DATABASES={"default": {"ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}},
    REST_FRAMEWORK={"DEFAULT_AUTHENTICATION_CLASSES": [], "UNAUTHENTICATED_USER": None, "DEFAULT_THROTTLE_RATES": {"booking": "3/min"},
                    "DEFAULT_RENDERER_CLASSES": ["rest_framework.renderers.JSONRenderer"], "EXCEPTION_HANDLER": f"{__name__}.handler"})
django.setup(); logging.disable()
from django.db import connection, models
from django.urls import path
from rest_framework import filters, pagination, serializers, throttling, views, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.routers import SimpleRouter
from rest_framework.test import APIClient

class Show(models.Model):
    title, evening = models.CharField(max_length=20), models.IntegerField()
    open = models.BooleanField(default=True)
with connection.schema_editor() as editor: editor.create_model(Show)
class SoldOut(Exception): pass

def handler(exc, context):                                            # one shape for all errors
    if isinstance(exc, SoldOut): return Response({"status": 409, "title": "Sold out"}, status=409)
    response = views.exception_handler(exc, context)
    if response is not None:
        detail = response.data.pop("detail", None)
        response.data = {"status": response.status_code, "title": str(detail or "Invalid input"), **({"errors": response.data} if response.data else {})}
    return response

class ShowSerializer(serializers.ModelSerializer):
    class Meta: model, fields = Show, ["id", "title", "evening"]
class Row(ShowSerializer):
    class Meta: model, fields = Show, ["id", "title"]
class Pages(pagination.PageNumberPagination): page_size, page_size_query_param, max_page_size = 3, "size", 5
class ShowViewSet(viewsets.ModelViewSet):
    pagination_class, filter_backends = Pages, [filters.SearchFilter, filters.OrderingFilter]
    search_fields, ordering_fields = ["title"], ["evening"]
    http_method_names = ["get", "post", "patch"]                      # no DELETE, no PUT
    def get_queryset(self): return Show.objects.filter(open=True).order_by("id")
    def get_serializer_class(self): return Row if self.action == "list" else ShowSerializer
    @action(detail=True, methods=["post"])
    def close(self, request, pk=None):
        show = self.get_object(); show.open = False; show.save()
        return Response({"closed": show.title})
class BookView(views.APIView):                                        # a process, not a table
    throttle_classes, throttle_scope = [throttling.ScopedRateThrottle], "booking"
    def post(self, request):
        if request.data.get("seats", 0) > 2: raise SoldOut()
        return Response({"booked": request.data["seats"]}, status=201)

router = SimpleRouter(); router.register("shows", ShowViewSet, basename="show")
urlpatterns = [*router.urls, path("book/", BookView.as_view())]
for i in range(8): Show.objects.create(title=("Hamlet", "Faust")[i % 2], evening=10 - i)

for url in router.urls: print(url.name, "|", url.pattern, "|", url.callback.actions)
client = APIClient()
def get(url):
    r = client.get(url); d = r.data
    print(f"GET {url}: {r.status_code}", {**d, "results": [s["id"] for s in d["results"]]} if "results" in d else d)
get("/shows/?page=3"); get("/shows/?search=ham&ordering=evening"); get("/shows/?size=1000&page=1"); get("/shows/1/"); get("/shows/99/")
r = client.post("/shows/1/close/"); print("close:", r.status_code, r.data, "| afterwards:", client.get("/shows/1/").status_code)
r = client.post("/shows/", {"title": "Emma"}, format="json"); print("incomplete:", r.status_code, r.data["title"], list(r.data["errors"]))
print("DELETE:", client.delete("/shows/2/").status_code, "| broken JSON:", client.post("/shows/", "{x", content_type="application/json").status_code)
answers = [client.post("/book/", {"seats": n}, format="json") for n in (1, 9, 2, 1, 1)]
print("book:", [r.status_code for r in answers], "| Retry-After given:", "Retry-After" in answers[-1])`, out: `show-list | ^shows/$ | {'get': 'list', 'post': 'create'}
show-detail | ^shows/(?P<pk>[^/.]+)/$ | {'get': 'retrieve', 'put': 'update', 'patch': 'partial_update', 'delete': 'destroy'}
show-close | ^shows/(?P<pk>[^/.]+)/close/$ | {'post': 'close'}
GET /shows/?page=3: 200 {'count': 8, 'next': None, 'previous': 'http://testserver/shows/?page=2', 'results': [7, 8]}
GET /shows/?search=ham&ordering=evening: 200 {'count': 4, 'next': 'http://testserver/shows/?ordering=evening&page=2&search=ham', 'previous': None, 'results': [7, 5, 3]}
GET /shows/?size=1000&page=1: 200 {'count': 8, 'next': 'http://testserver/shows/?page=2&size=1000', 'previous': None, 'results': [1, 2, 3, 4, 5]}
GET /shows/1/: 200 {'id': 1, 'title': 'Hamlet', 'evening': 10}
GET /shows/99/: 404 {'status': 404, 'title': 'No Show matches the given query.'}
close: 200 {'closed': 'Hamlet'} | afterwards: 404
incomplete: 400 Invalid input ['evening']
DELETE: 405 | broken JSON: 400
book: [201, 409, 201, 429, 429] | Retry-After given: True
` },
  codes: [{ title: 'PYTHON', name: "mini_rest.py", src: `# Router, ViewSet, two kinds of pages and a moving window in small (standard library)
import re

class ViewSet:
    rows, page_size = (), 3
    def __init__(self, action): self.action = action
    @classmethod
    def as_view(cls, actions):
        def view(method, **kwargs):
            if method not in actions: return 405, sorted(actions)
            name = actions[method]
            return getattr(cls(name), name)(**kwargs)                 # a new object for each request
        return view
    def get_queryset(self): return list(self.rows)
    def get_object(self, pk): return next((r for r in self.get_queryset() if r["id"] == int(pk)), None)
def action(detail, method="post"):
    def decorator(f): f.route = detail, method; return f
    return decorator

class Router:
    ROUTES = [("", {"get": "list", "post": "create"}), (r"(?P<pk>\\d+)/", {"get": "retrieve", "delete": "destroy"})]
    def __init__(self): self.urls = []
    def register(self, prefix, cls):
        for tail, actions in self.ROUTES:
            present = {m: a for m, a in actions.items() if hasattr(cls, a)}          # only what the class can do
            if present: self.urls.append((f"/{prefix}/{tail}", cls.as_view(present)))
        for name, f in vars(cls).items():
            if hasattr(f, "route"):
                detail, method = f.route
                self.urls.append((f"/{prefix}/" + (r"(?P<pk>\\d+)/" if detail else "") + f"{name}/", cls.as_view({method: name})))
    def call(self, method, url, **more):
        for pattern, view in self.urls:
            if m := re.fullmatch(pattern, url): return view(method, **m.groupdict(), **more)
        return 404, None

class Shows(ViewSet):
    rows = [{"id": i, "evening": 10 - i // 2} for i in range(1, 9)]
    def list(self, page=1): start = (page - 1) * self.page_size; return 200, [r["id"] for r in self.get_queryset()[start:start + self.page_size]]
    def retrieve(self, pk): row = self.get_object(pk); return (200, row) if row else (404, None)
    @action(detail=True)
    def close(self, pk): return 200, f"{pk} closed"
router = Router(); router.register("shows", Shows)
print([pattern for pattern, _ in router.urls])
for request in (("get", "/shows/"), ("get", "/shows/2/"), ("get", "/shows/77/"), ("post", "/shows/2/close/"), ("delete", "/shows/2/"), ("get", "/plays/")): print(*request, "→", *router.call(*request))

rows = [{"id": i} for i in (9, 8, 7, 6, 5, 4)]                         # newest first
def by_number(page, size=2): return [r["id"] for r in rows[(page - 1) * size:page * size]]
def by_cursor(after=None, size=2):
    part = [r["id"] for r in rows if after is None or r["id"] < after][:size]
    return part, part[-1] if part else None
first, (cursor_first, mark) = by_number(1), by_cursor()
rows.insert(0, {"id": 10})                                            # somebody adds a row meanwhile
print("numbers:", first, by_number(2), "| cursor:", cursor_first, by_cursor(mark)[0])

class Throttle:
    def __init__(self, number, seconds): self.number, self.seconds, self.history = number, seconds, {}
    def allow(self, who, now):
        times = [t for t in self.history.get(who, []) if t > now - self.seconds]
        if len(times) >= self.number: return False, times[0] + self.seconds - now       # wait that long
        self.history[who] = times + [now]; return True, 0
t = Throttle(3, 60)
print("limit:", [t.allow("ada", now) for now in (0, 10, 50, 55, 61, 62)], "| ben:", t.allow("ben", 55)[0])`, out: `['/shows/', '/shows/(?P<pk>\\\\d+)/', '/shows/(?P<pk>\\\\d+)/close/']
get /shows/ → 200 [1, 2, 3]
get /shows/2/ → 200 {'id': 2, 'evening': 9}
get /shows/77/ → 404 None
post /shows/2/close/ → 200 2 closed
delete /shows/2/ → 405 ['get']
get /plays/ → 404 None
numbers: [9, 8] [8, 7] | cursor: [9, 8] [7, 6]
limit: [(True, 0), (True, 0), (True, 0), (False, 5), (True, 0), (False, 8)] | ben: True
` }, { title: 'PYTHON', name: "views.py", norun: true, src: `# box_office/views.py
class BookingViewSet(CreateModelMixin, ListModelMixin, RetrieveModelMixin, GenericViewSet):      # no PUT, no DELETE
    permission_classes = [IsAuthenticated]
    pagination_class = BookingPages                                    # cursor, ordering = ("-created", "id")
    filterset_fields = ["show", "paid"]                                # django-filter

    def get_queryset(self):
        queryset = Booking.objects.filter(customer=self.request.user)  # foreign bookings do not exist here
        return BookingReadSerializer.setup_eager_loading(queryset)

    def get_serializer_class(self):
        return BookingWriteSerializer if self.action == "create" else BookingReadSerializer

    def perform_create(self, serializer):
        serializer.save(customer=self.request.user)

    @action(detail=True, methods=["post"], throttle_classes=[ScopedRateThrottle], throttle_scope="cancel")
    def cancel(self, request, pk=None):
        booking = services.cancel(self.get_object(), by=request.user)
        return Response(BookingReadSerializer(booking).data)

# settings.py
REST_FRAMEWORK = {
    "DEFAULT_PERMISSION_CLASSES": ["rest_framework.permissions.IsAuthenticated"],
    "DEFAULT_RENDERER_CLASSES": ["rest_framework.renderers.JSONRenderer"],
    "DEFAULT_FILTER_BACKENDS": ["django_filters.rest_framework.DjangoFilterBackend"],
    "DEFAULT_SCHEMA_CLASS": "drf_spectacular.openapi.AutoSchema",
    "DEFAULT_THROTTLE_RATES": {"booking": "10/min", "cancel": "5/min"},
    "NUM_PROXIES": 1,
    "EXCEPTION_HANDLER": "config.errors.handler",
}

# tests.py
class BookingApiTest(APITestCase):
    def test_foreign_booking_is_404(self):
        self.client.force_authenticate(self.ben)
        self.assertEqual(self.client.get(reverse("booking-detail", args=[self.adas_booking.pk])).status_code, 404)` }],
  quiz: [["In an @action you write Booking.objects.get(pk=pk) instead of self.get_object(). What is lost?",["The transaction","The restriction to get_queryset and the check of the rights on the object","The pagination"],1,"get_object goes through get_queryset and asks for object permissions."],["Which pagination stays fast on “page 5,000” and does not shift when rows are added?",["PageNumberPagination","LimitOffsetPagination","CursorPagination"],2,"It continues behind the last value over the index. In return there is no total and no jumping."],["A throttle of 10/min lets about 40 requests per minute through on the server. Why?",["The time zone is wrong","Each of the four workers counts in a memory of its own","Retry-After is missing"],1,"LocMemCache belongs to one process. Counting needs a shared cache such as Redis."]],
  cheat: ["`APIView.dispatch`: format → login → right → limit → method. `request.data`, `request.query_params`, `Response(data, status=201)`.","Generic: `queryset`, `serializer_class`; hooks `get_queryset`, `get_serializer_class`, `perform_create`. Never `self.queryset` in a method.","`router.register(\"shows\", ShowViewSet, basename=\"show\")` → `show-list`, `show-detail`. `ModelViewSet` contains PUT and DELETE.","`@action(detail=True, methods=[\"post\"])`, object with `self.get_object()`, then the service.","Default `AllowAny`: set `IsAuthenticated` in `REST_FRAMEWORK`; only `JSONRenderer` in production.","`search_fields`, `ordering_fields`, django-filter. Never `filter(**query_params)`.","Pages: numbers (`COUNT`, `OFFSET`) or `CursorPagination` (unique order). `max_page_size` always.","Throttle: 429 + `Retry-After`, needs a shared cache, `NUM_PROXIES`. Errors in one shape by `EXCEPTION_HANDLER`."],
}),
/* == end drf-views-routers == */
/* == django-caching == */
'django-caching': lesson({
  min: 36,
  learn: ["Choose between caching a page, a piece of a page and a single value","Say which requests share an entry, and find the page that shows Ada’s name to Ben","Build keys that contain everything the value depends on","Keep the cache right when data change: delete, new key, or let it expire","Prevent a hundred workers from computing the same value at once","Choose the backend, and say what happens when it is empty or gone"],
  met: ["Input", "Operation", "Result"],
  boxes: [["page","Page cache","layers","whole responses"],["value","Values","box","get, set, get_or_set"],["key","Key","lock","what it depends on"],["fresh","Freshness","clock","expire, delete, version"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The programme page", h: "Why compute the same thing 10,000 times?", 
      p: ["In December everybody looks at the programme of the Lantern Theatre. The page needs 14 queries and 180 milliseconds, and it is called 200 times a second. Yet it changes perhaps five times a day. So the server computes the same text again and again, and the database works for nothing. A **cache** keeps the result once computed, and gives it out until it is too old.",
          "Django has one interface for this and four places to use it: the whole site, one view, a fragment of a template, a single value. The closer to the edge, the more you save, and the less you can distinguish. Before that comes a question that a cache does not answer: why is the page slow? Fourteen queries are often an N+1 that two lines repair. A cache in front of it hides the mistake until the moment it is empty."],
      c: ["key","First repair the queries, then cache. The cache saves repetition, it does not heal slowness."], on: ["value"], o: {"mem":{"l":"The programme page","c":["200 calls per second × 14 queries","cached for 60 seconds","14 queries per minute"],"hl":[2]}},
      f: [["value","mem","good","cached for 60 seconds"]], note: "from django.core.cache import cache", m: ["200 calls per second × 14 queries","cached for 60 seconds","14 queries per minute"] },
    { tag: "THEORY", n: "The small interface", h: "What does the cache give back?", 
      p: ["`cache.set(key, value, timeout)` stores, `cache.get(key)` fetches, and gives `None` if there is nothing. Nothing is guaranteed: the entry may have expired, been pushed out or never been there. Code must therefore work with an empty cache as well. Without a timeout an entry lives for 300 seconds, `timeout=None` means for ever, `timeout=0` means not at all.",
          "Three helpers do in one step what would otherwise be two. `cache.add` stores only if the key is still free, and says whether it worked. `cache.incr` counts up without reading and writing separately. `cache.get_or_set(key, function, timeout)` fetches, or computes and stores. Pass the **function**, not its result: `get_or_set(\"k\", compute())` computes each time, before the cache is even asked. If `None` is a valid value, ask with a sentinel of your own: `cache.get(key, MISSING)`."],
      c: ["key","`get` may always give nothing. Pass the function to `get_or_set`, not the result."], on: ["value"], o: {"mem":{"l":"The small interface","c":["get_or_set(\"plays\", load_plays(), 60)","load_plays() runs before the question","nothing saved"],"hl":[2]}},
      f: [["value","mem","good","load_plays() runs before the question"]], note: "plays = cache.get_or_set(\"plays\", load_plays, timeout=60)", m: ["get_or_set(\"plays\", load_plays(), 60)","load_plays() runs before the question","nothing saved"] },
    { tag: "THEORY", n: "A whole view", h: "What does cache_page keep?", 
      p: ["`@cache_page(60)` above a view keeps the finished response for one minute: text, headers, everything. The next `GET` does not even enter the view. Only `GET` and `HEAD` are cached, only status 200, no streams. The key is a hash of the full address **with** the query string and of the headers that stand in `Vary`. `?page=2` has its own entry, and `?utm=mail` too, although the page is the same.",
          "In addition the decorator writes `Cache-Control: max-age=60` and `Expires`. So the browser and a CDN on the way keep the page as well, and you cannot delete it there. Remember this when you say “I have emptied the cache, but the customer still sees the old price”. If you want only your server to keep it, set the headers separately, or cache the data and not the response."],
      c: ["key","The key is address, query string and the `Vary` headers. Browsers keep the page too."], on: ["page"], o: {"mem":{"l":"A whole view","c":["/programme/?page=1 and /programme/?page=2","two addresses, two keys","two entries"],"hl":[2]}},
      f: [["page","mem","good","two addresses, two keys"]], note: "@cache_page(60 * 5) def programme(request): …", m: ["/programme/?page=1 and /programme/?page=2","two addresses, two keys","two entries"], hub: [["rest","http-caching"]] },
    { tag: "PROBLEM", n: "Hello Ada, says Ben’s page", h: "Who else gets this page?", 
      p: ["The programme gets a line “Hello Ada” at the top. The view already carries `@cache_page(60)`. Ada calls it first, and for one minute **everybody** reads “Hello Ada”, with her number of bookings. But does Django not set `Vary: Cookie` as soon as the session is read? Yes, but the session middleware does so on the way out, and the decorator sits further inside. It has already stored the page, under a key without the cookie.",
          "With `@vary_on_cookie` **below** `cache_page` the header is there in time, and each session gets its own entry. That is right, but saves almost nothing, since every visitor has a different cookie. Better separate: cache the shared part, and add the personal one afterwards, by a fragment or a small request of its own. Pages with personal data get `@never_cache` or `Cache-Control: private`. Then neither Django nor a CDN stores them."],
      c: ["warn","`cache_page` above a view that reads the session gives one person’s page to all others."], bad: ["page"], o: {"mem":{"l":"Hello Ada, says Ben’s page","c":["Ada calls first","stored under a key without the cookie","Ben reads “Hello Ada”"],"hl":[2]}},
      f: [["page","mem","bad","stored under a key without the cookie"]], note: "@cache_page(60) @vary_on_cookie def programme(request): …   # vary_on_cookie stands inside", m: ["Ada calls first","stored under a key without the cookie","Ben reads “Hello Ada”"] },
    { tag: "CONCEPT", n: "The whole site", h: "When does the middleware pay off?", 
      p: ["Two entries in `MIDDLEWARE` cache every page: `UpdateCacheMiddleware` right at the top and `FetchFromCacheMiddleware` right at the bottom. That looks the wrong way round, but it is correct: responses run from bottom to top, so the upper one sees the response last, after session and language have added their `Vary`. So the problem of the last step does not exist here. `CACHE_MIDDLEWARE_SECONDS` sets the time.",
          "This fits sites on which everybody sees the same: a magazine, a manual. As soon as people log in, nearly every response carries `Vary: Cookie`, and the hit rate falls towards zero. A shop or a theatre with accounts does better with single views and fragments. And if the pages really are the same for all, a CDN in front of the server is even better: then the request does not reach Django at all. You control it by the same headers."],
      c: ["key","Update at the top, Fetch at the bottom. Good only for sites where everybody sees the same."], on: ["page"], o: {"mem":{"l":"The whole site","c":["MIDDLEWARE = [Update…, Session…, …, Fetch…]","response passes Session first, then Update","Vary is already there"],"hl":[2]}},
      f: [["page","mem","good","response passes Session first, then Update"]], note: "CACHE_MIDDLEWARE_SECONDS = 600; CACHE_MIDDLEWARE_KEY_PREFIX = \"lantern\"", m: ["MIDDLEWARE = [Update…, Session…, …, Fetch…]","response passes Session first, then Update","Vary is already there"], hub: [["rest","cdn-gateway-cache"]] },
    { tag: "CONCEPT", n: "Fragments", h: "How do you cache half a page?", 
      p: ["In the template `{% load cache %}` and then `{% cache 600 programme month %} … {% endcache %}`: the part in between is rendered once and kept for ten minutes. After the name come all the values on which the piece depends. The greeting stays outside and is always fresh. If the piece looks different for the box office, the role belongs in the list too. If it shows translated text, the language does.",
          "But note what is saved. The view still runs, and if it has already fetched the list, only the rendering is gone. Querysets help here: they are lazy, so a queryset that is used **only** within the fragment is never evaluated on a hit. With `list(...)` in the view the query runs each time. From Python you reach the entry by `make_template_fragment_key(\"programme\", [month])`, and with it you can delete it."],
      c: ["key","Name plus everything the piece depends on. Lazy querysets inside save the query too."], on: ["page"], o: {"mem":{"l":"Fragments","c":["{% cache 600 programme month %} with “Hello Ada” inside","month is the same for all","greeting for everybody"],"hl":[2]}},
      f: [["page","mem","good","month is the same for all"]], note: "cache.delete(make_template_fragment_key(\"programme\", [\"2026-12\"]))", m: ["{% cache 600 programme month %} with “Hello Ada” inside","month is the same for all","greeting for everybody"] },
    { tag: "THEORY", n: "The key", h: "What must be in it?", 
      p: ["A key must contain **everything** the value depends on: id, language, currency, role, page, and the shape of the value itself. Whatever is missing gives somebody the wrong answer, and no test notices it, as long as it only asks once. Write keys in one place, as small functions, not as text spread over five files: `def play_key(pk, lang): return f\"play:{pk}:{lang}\"`.",
          "Django puts something in front: `KEY_PREFIX:VERSION:key`. The prefix separates two sites, or staging and production, on the same Redis. The version lets you throw away everything at once after a new release: when the class of the stored object has changed, an old entry would otherwise break while being read. Values are stored with `pickle`, so whoever can write into your cache can run code in your process. Keep it in the inner network. And no user input goes unchecked into a key: hash it."],
      c: ["key","Everything the value depends on belongs in the key. Prefix per site, version per format."], on: ["key"], o: {"mem":{"l":"The key","c":["key \"programme\" on a site in two languages","first visitor reads French","all read French for ten minutes"],"hl":[2]}},
      f: [["key","mem","good","first visitor reads French"]], note: "CACHES = {\"default\": {…, \"KEY_PREFIX\": \"lantern\", \"VERSION\": 3}}", m: ["key \"programme\" on a site in two languages","first visitor reads French","all read French for ten minutes"] },
    { tag: "CONCEPT", n: "Delete on change", h: "When may the entry go?", 
      p: ["The simplest way to freshness is waiting: 60 seconds old is good enough for a programme. For the price it is not. Then the code that changes the data deletes the entry: `cache.delete(play_key(pk))`, and the next reader computes it again. Delete, do not overwrite: of two simultaneous changes the slower one could otherwise write the older value last.",
          "The moment matters. If you delete **inside** the transaction, another request can read the old row before the commit and store it again, and then the old price stays for the full time. So use `transaction.on_commit(lambda: cache.delete(key))`. A signal `post_save` is a common place for it, but `queryset.update()` and `bulk_create` do not send one. If all changes go through one service function, delete there. And keep a timeout in any case: it repairs what you have forgotten."],
      c: ["key","Delete after the commit, in the service function, and always with a timeout as a net."], on: ["fresh"], o: {"mem":{"l":"Delete on change","c":["delete before the commit","another request reads the old row and stores it","old price for an hour"],"hl":[2]}},
      f: [["fresh","mem","good","another request reads the old row and stores it"]], note: "transaction.on_commit(lambda: cache.delete(play_key(play.pk)))", m: ["delete before the commit","another request reads the old row and stores it","old price for an hour"], hub: [["sql","isolation-levels"]] },
    { tag: "THEORY", n: "A new key instead", h: "Can you do without deleting?", 
      p: ["Often one row stands in many entries: Hamlet is in the programme for December, on the page of its author, in the search, in three languages. To delete them all, you would have to know them all. The other way is to put a **version into the key**: `f\"play:{pk}:{play.changed.timestamp()}\"` or the time of the last change. If the row changes, the key changes, and nobody ever asks for the old entry again. It expires unnoticed.",
          "For groups a counter does it: `v = cache.get_or_set(\"programme:v\", 1, None)` and then keys such as `programme:{v}:{month}:{lang}`. One `cache.incr(\"programme:v\")` makes all entries of the group unreachable. That costs one more question per read, but no list of keys. If the counter itself is pushed out, it must not begin at 1 again, or old entries come back to life. So start it with the current time."],
      c: ["key","A changed value gets a new key. A counter makes a whole group old in one step."], on: ["fresh"], o: {"mem":{"l":"A new key instead","c":["programme:7:2026-12:en, …:fr, …:de","incr(\"programme:v\") → 8","all three are never asked again"],"hl":[2]}},
      f: [["fresh","mem","good","incr(\"programme:v\") → 8"]], note: "v = cache.get_or_set(\"programme:v\", lambda: time.time_ns(), None)", m: ["programme:7:2026-12:en, …:fr, …:de","incr(\"programme:v\") → 8","all three are never asked again"] },
    { tag: "PROBLEM", n: "All at once", h: "What happens the moment it expires?", 
      p: ["The entry expires at 20:00:00, and 200 requests a second arrive. All find nothing, all compute, 180 milliseconds long, 36 at the same time. The database, already under load, becomes slower, so even more pile up. This is a **stampede**, and it hits exactly the most popular pages. `get_or_set` does not protect against it: between asking and storing there is the whole computation.",
          "Three remedies. A **lock** with `cache.add(key + \":lock\", 1, 10)`: only one gets `True` and computes, the others take the old value or wait briefly. For that the old value has to be kept longer than it is fresh, so store the time in it. Second, **scatter**: `timeout=300 + random.randint(0, 60)`, so that 500 entries from the same minute do not all expire together. Third, compute **in advance**: a task renews the entry every minute, and no visitor ever waits."],
      c: ["warn","On expiry everybody computes at once. One may compute, the others take the old value."], bad: ["fresh"], o: {"mem":{"l":"All at once","c":["200 requests per second, 180 ms each","nobody finds an entry","36 computations at the same time"],"hl":[2]}},
      f: [["fresh","mem","bad","nobody finds an entry"]], note: "if cache.add(f\"{key}:lock\", 1, timeout=10): …   # only one gets True", m: ["200 requests per second, 180 ms each","nobody finds an entry","36 computations at the same time"] },
    { tag: "TRADE-OFF", n: "The backend", h: "Where do the entries lie?", 
      p: ["The default is **local memory** (`LocMemCache`): very fast, but each worker process has its own. With four workers there are four truths, a `delete` hits only one of them, and a throttle counts to four times the limit. Fine for development and tests. **Redis** and **Memcached** are shared by all processes and servers, at a price of a trip through the network, about half a millisecond. Redis is the usual choice, built into Django since 4.0.",
          "The **database cache** needs no new service, but a query per question, so it is useful only for expensive values. `DummyCache` stores nothing, which is practical in development. And the failure: if Redis is gone, `cache.get` raises an exception, and the site is down because of a mere accelerator. Set short timeouts for the connection, decide whether to catch the error, and test beforehand whether the database survives without the cache."],
      c: ["key","Local memory per process, Redis for all. Decide what happens when it fails."], on: ["value"], o: {"mem":{"l":"The backend","c":["4 workers with LocMemCache, delete in one","three still have the old value","the price jumps back and forth"],"hl":[2]}},
      f: [["value","mem","good","three still have the old value"]], note: "\"BACKEND\": \"django.core.cache.backends.redis.RedisCache\", \"LOCATION\": \"redis://10.0.0.5:6379/1\"", m: ["4 workers with LocMemCache, delete in one","three still have the old value","the price jumps back and forth"] },
    { tag: "CASE", n: "Not modified", h: "Can you save without storing?", 
      p: ["There is a way without a cache on the server: the **conditional request**. The response carries `ETag` or `Last-Modified`, the browser asks next time “still the same?”, and you answer 304 without a body. `@condition(etag_func=…, last_modified_func=…)` asks your small function **before** the view. One query for the time of the last change instead of fourteen, and the answer is never too old. The price is that a request still comes in.",
          "Finally measure, or you believe in a cache that nobody uses. The **hit rate** is hits divided by questions. Below about half, an entry is rarely worth its risk. Ask the rate per kind of key, since an average hides the bad ones. And write a test for each cached thing that does these three steps: read, change, read again. A second one asks as Ada and then as Ben. These two find nearly all mistakes in this lesson."],
      c: ["key","`@condition` saves work without old data. Measure the hit rate, test read–change–read."], on: ["fresh"], o: {"mem":{"l":"Not modified","c":["If-None-Match: \"v7\"","etag_func gives \"v7\", the view does not run","304, no body"],"hl":[2]}},
      f: [["fresh","mem","good","etag_func gives \"v7\", the view does not run"]], note: "@condition(etag_func=lambda request, pk: f'\"{play_version(pk)}\"')", m: ["If-None-Match: \"v7\"","etag_func gives \"v7\", the view does not run","304, no body"], hub: [["rest","conditional-requests"]] },
    { tag: "RECAP", n: "Kept, but right", h: "What do you take along?", 
      p: ["A cache saves repetition. You can keep the whole page, a fragment or a value, and the interface stays the same: `get`, `set`, `add`, `get_or_set`. The question is never how to store, but **for whom** the entry holds and **until when**. The key answers the first: everything on which the value depends. Expiry, deleting after the commit or a new key answer the second.",
          "Say for each entry four things before you write it: what is in the key, who makes it old, how old it may be at most, and what happens if it is missing. If you cannot answer the second, take a short time. Sixty seconds on a page with 200 calls per second already save nearly everything, and nobody has to delete anything. The next lesson moves the work itself: away from the request, into a task in the background."],
      c: ["key","Key, freshness, highest age, behaviour when empty: four answers for each entry."], on: ["fresh"], o: {"mem":{"l":"Kept, but right","c":["programme, 60 seconds","12,000 calls, computed once","at most a minute old"],"hl":[2]}},
      f: [["fresh","mem","good","12,000 calls, computed once"]], note: "cache_page(60) for all the same · fragment for the shared part · get_or_set for a value", m: ["programme, 60 seconds","12,000 calls, computed once","at most a minute old"],
      table: [["Level","Fits","Danger"],["site middleware","everybody sees the same","logged-in users: no hits"],["cache_page","public view","reads the session: page of another person"],["{% cache %}","shared part of a personal page","a dependency missing in the list"],["get_or_set","one expensive value","stampede on expiry"],["@condition","always fresh, saves the body","a request each time"],["LocMemCache","development, tests","one per process"],["Redis","several workers and servers","what if it is gone?"]] },
  ],
  code: { title: 'PYTHON', name: "leak_and_keys.py", lib: "Django 6.1", src: `# Real caches of Django: address, Vary, the leaked greeting, a fragment, versions and a conditional request
import django
from django.conf import settings
settings.configure(ROOT_URLCONF=__name__, ALLOWED_HOSTS=["*"], SECRET_KEY="k" * 50, SESSION_ENGINE="django.contrib.sessions.backends.signed_cookies",
    CACHES={"default": {"BACKEND": "django.core.cache.backends.locmem.LocMemCache", "KEY_PREFIX": "lantern", "VERSION": 3}},
    MIDDLEWARE=["django.contrib.sessions.middleware.SessionMiddleware"], TEMPLATES=[{"BACKEND": "django.template.backends.django.DjangoTemplates"}])
django.setup()
from django.core.cache import cache
from django.core.cache.utils import make_template_fragment_key
from django.http import HttpResponse
from django.template import engines
from django.test import Client
from django.urls import path
from django.views.decorators.cache import cache_page
from django.views.decorators.http import condition
from django.views.decorators.vary import vary_on_cookie

runs, version = [], {"play": 7}
def login(request): request.session["name"] = request.GET["name"]; return HttpResponse("in")
def programme(request): runs.append("programme"); return HttpResponse("December: Hamlet, Medea")
def hello(request): return HttpResponse(f"Hello {request.session.get('name', 'stranger')}")
@condition(etag_func=lambda request: f'"v{version["play"]}"')
def play(request): runs.append("play"); return HttpResponse("Hamlet, 18 €")
urlpatterns = [path("login/", login), path("programme/", cache_page(60)(programme)), path("leak/", cache_page(60)(hello)),
               path("right/", cache_page(60)(vary_on_cookie(hello))), path("play/", play)]

ada, ben = Client(), Client(); ada.get("/login/?name=Ada"); ben.get("/login/?name=Ben")
r = ada.get("/programme/"); ben.get("/programme/"); print("two visitors, view ran:", len(runs), "|", r["Cache-Control"])
ben.get("/programme/?utm=mail"); print("with ?utm=mail:", len(runs)); runs.clear()
for page in ("leak", "right"): print(f"{page}:", *[c.get(f"/{page}/").content.decode() for c in (ada, ben)], sep=" · ")

print("key:", cache.make_key("play:1:en"), "| get_or_set:", cache.get_or_set("play:1:en", lambda: "Hamlet"), cache.get("play:1:en", version=2))
print("add:", cache.add("lock", 1, 10), cache.add("lock", 1, 10), "| get:", cache.get("nix"), "| timeout 0:", cache.set("now", 1, 0), cache.get("now"))
template = engines["django"].from_string("{% load cache %}Hello {{ name }}: {% cache 600 programme month %}{{ plays|join:', ' }}{% endcache %}")
def lazy(): runs.append("query"); return ["Hamlet", "Medea"]
for name in ("Ada", "Ben"): print("fragment:", template.render({"name": name, "month": "2026-12", "plays": lazy}))
cache.delete(make_template_fragment_key("programme", ["2026-12"])); template.render({"name": "Cem", "month": "2026-12", "plays": lazy})
print("queries for 3 pages and 1 delete:", len(runs)); runs.clear()

first = ada.get("/play/"); again = ada.get("/play/", headers={"if-none-match": first["ETag"]}); version["play"] = 8
later = ada.get("/play/", headers={"if-none-match": first["ETag"]})
print("condition:", first.status_code, first["ETag"], again.status_code, again.content, later.status_code, later["ETag"], "| view ran:", len(runs))`, out: `two visitors, view ran: 1 | max-age=60
with ?utm=mail: 2
leak: · Hello Ada · Hello Ada
right: · Hello Ada · Hello Ben
key: lantern:3:play:1:en | get_or_set: Hamlet None
add: True False | get: None | timeout 0: None None
fragment: Hello Ada: Hamlet, Medea
fragment: Hello Ben: Hamlet, Medea
queries for 3 pages and 1 delete: 2
condition: 200 "v7" 304 b'' 200 "v8" | view ran: 2
` },
  codes: [{ title: 'PYTHON', name: "stampede.py", src: `# Expiry, a stampede and three remedies, with a clock of our own (standard library)
import random
class Cache:
    def __init__(self): self.now, self.data = 0.0, {}
    def get(self, key, default=None):
        value, end = self.data.get(key, (default, float("inf")))
        return value if self.now < end else default
    def set(self, key, value, timeout): self.data[key] = value, self.now + timeout
    def add(self, key, value, timeout): free = self.get(key) is None; free and self.set(key, value, timeout); return free
    def incr(self, key): value, end = self.data[key]; self.data[key] = value + 1, end; return value + 1

def simulate(ask, seconds=130, step=0.005, work=0.18):
    """200 requests per second; whoever finds nothing computes for 0.18 s and only then stores."""
    cache, running, computed, most, stale = Cache(), [], 0, 0, 0
    for i in range(int(seconds / step)):
        cache.now = i * step
        for end, store in [r for r in running if r[0] <= cache.now]: store(cache); running.remove((end, store))
        kind, store = ask(cache)
        if kind == "compute": running.append((cache.now + work, store)); computed += 1; most = max(most, len(running))
        stale += kind == "stale"
    return f"computed {computed:3}, at once {most:2}, old answers {stale}"

def plain(cache): return ("hit", None) if cache.get("k") else ("compute", lambda c: c.set("k", "page", 60))
def locked(cache):                                                    # fresh for 60 s, kept for 120 s
    entry = cache.get("k")
    if entry and cache.now < entry[1]: return "hit", None
    if cache.add("k:lock", 1, 10): return "compute", lambda c: c.set("k", ("page", c.now + 60), 120)
    return ("stale" if entry else "wait"), None
print("get_or_set:", simulate(plain)); print("lock + old:", simulate(locked))

random.seed(4)
def peak(timeouts): ends = [int(t) for t in timeouts]; return max(ends.count(s) for s in set(ends))
print("500 entries, most expiries in one second: same timeout", peak([300] * 500), "| scattered", peak([300 + random.random() * 60 for _ in range(500)]))

cache, queries = Cache(), []
def programme(month, lang):
    key = f"programme:{cache.get('v')}:{month}:{lang}"
    if (value := cache.get(key)) is None: queries.append(key); cache.set(key, value := f"{month} {lang}", 600)
    return value
cache.set("v", 7, float("inf"))
for _ in range(2): [programme("12", lang) for lang in ("en", "fr", "de")]
print("six reads:", len(queries), "queries"); cache.incr("v")
programme("12", "fr"); print("after incr:", queries[-1], "| entries kept:", len(cache.data))

db, price = {"price": 18}, Cache()                                    # delete before or after the commit
def read():
    if price.get("p") is None: price.set("p", db["price"], 3600)
    return price.get("p")
def change(new, before):
    if before: price.data.pop("p", None); read(); db["price"] = new   # another request reads between delete and commit
    else: db["price"] = new; price.data.pop("p", None)
read(); change(20, before=True); print("deleted before the commit:", read(), end=" | ")
change(22, before=False); print("after the commit:", read())`, out: `get_or_set: computed 109, at once 37, old answers 0
lock + old: computed   3, at once  1, old answers 70
500 entries, most expiries in one second: same timeout 500 | scattered 17
six reads: 3 queries
after incr: programme:8:12:fr | entries kept: 5
deleted before the commit: 18 | after the commit: 22
` }, { title: 'PYTHON', name: "caches.py", norun: true, src: `# config/settings/base.py
CACHES = {"default": {
    "BACKEND": "django.core.cache.backends.redis.RedisCache",
    "LOCATION": os.environ["REDIS_URL"],
    "KEY_PREFIX": "lantern", "VERSION": 3, "TIMEOUT": 300,             # VERSION: raise it when a stored format changes
    "OPTIONS": {"socket_connect_timeout": 0.2, "socket_timeout": 0.2}}}

# box_office/caching.py: all keys in one place
def play_key(pk, lang): return f"play:{pk}:{lang}"
def programme_version(): return cache.get_or_set("programme:v", time.time_ns, None)
def programme_key(month, lang): return f"programme:{programme_version()}:{month}:{lang}"

# box_office/services.py: who changes the data makes the entries old
@transaction.atomic
def change_price(*, play, price):
    play.price = price
    play.save(update_fields=["price"])
    transaction.on_commit(partial(forget_play, play.pk))              # not before the commit

def forget_play(pk):
    cache.delete_many([play_key(pk, lang) for lang, _ in settings.LANGUAGES])
    try:
        cache.incr("programme:v")
    except ValueError:                                                # the counter has been pushed out
        pass                                                          # the next reader starts a new one

# box_office/views.py
@cache_page(60)
def programme(request, month): ...                                    # no session, no user in here

@never_cache
@login_required
def my_bookings(request): ...

# {% load cache %}Hello {{ user.first_name }}
# {% cache 600 programme month LANGUAGE_CODE %}{% for show in shows %}…{% endfor %}{% endcache %}` }],
  quiz: [["A view with @cache_page(60) greets the user by name. What happens?",["Each user gets their own page, since the session sets Vary: Cookie","Everybody reads the name of whoever came first","Django refuses to cache it"],1,"The session middleware adds the header only after the decorator has stored the page."],["Where do you delete the entry after changing a price?",["Before save(), so that nobody reads it","In transaction.on_commit()","Nowhere, save() does it"],1,"Before the commit another request can still read the old row and store it again."],["Four workers use LocMemCache, and one calls cache.delete(). What do the visitors see?",["The new value everywhere","Sometimes the new and sometimes the old value","An exception"],1,"Each process has its own memory. Several workers need a shared cache such as Redis."]],
  cheat: ["`cache.get(key, default)`, `set(key, value, timeout)`, `add` (only if free), `incr`, `get_or_set(key, function, timeout)`. Default 300 s, `None` for ever, `0` not at all.","`@cache_page(60)`: GET/HEAD, status 200; key = address + query string + `Vary` headers. The browser keeps it too.","Never `cache_page` above a view that reads session or user. `@vary_on_cookie` inside, or `@never_cache`.","`{% cache 600 name dependency … %}`; delete with `make_template_fragment_key(\"name\", [dependency])`.","Key: everything the value depends on. `KEY_PREFIX` per site, `VERSION` per format.","Change: `transaction.on_commit(lambda: cache.delete(key))`, or a new key by version, time or counter. Always a timeout too.","Stampede: lock with `cache.add`, hand out the old value, scatter the timeouts, or compute in advance.","LocMem is per process, Redis for all. `@condition(etag_func=…)` → 304. Test: read, change, read; Ada, then Ben."],
}),
/* == end django-caching == */
/* == django-tasks-channels == */
'django-tasks-channels': lesson({
  min: 36,
  learn: ["Decide which work may leave the request and which may not","Write tasks with the framework of Django 6.0 and say what it does not contain","Hand over ids after the commit, never objects inside a transaction","Make a task repeatable without damage","Compare a database queue, Celery and RQ by what they cost","Choose between polling, server-sent events and websockets with Channels"],
  met: ["Input", "Operation", "Result"],
  boxes: [["req","Request","send","must answer quickly"],["queue","Queue","list","jobs that wait"],["work","Worker","cpu","a process of its own"],["live","Live connection","link","SSE, websockets"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Four seconds for a click", h: "Must Ada wait for the mail?", 
      p: ["Ada books two seats. The view saves the booking in 20 milliseconds. Then it makes a PDF with the tickets, sends a mail, and tells the accounting. Together that takes four seconds, and Ada looks at a spinning wheel. If the mail server does not answer, she sees a 500, although her booking is saved, and so she clicks once more. The slowest and weakest neighbour decides about your page.",
          "Only the booking has to be finished before the answer. The rest can happen **afterwards**, in another process: the view writes a note, “make the tickets for booking 17”, into a queue, and answers at once. A worker takes the note and does the work. Since version 6.0 Django has an interface of its own for this. The second half of the lesson is about the way back: how does the browser learn that the tickets are ready?"],
      c: ["key","Do in the request only what the answer needs. Everything else goes into a queue."], on: ["req"], o: {"mem":{"l":"Four seconds for a click","c":["save 20 ms, PDF 900 ms, mail 3 s","view: save and put a note into the queue","answer after 25 ms"],"hl":[2]}},
      f: [["req","mem","good","view: save and put a note into the queue"]], note: "send_tickets.enqueue(booking.pk)", m: ["save 20 ms, PDF 900 ms, mail 3 s","view: save and put a note into the queue","answer after 25 ms"], hub: [["rest","background-jobs"]] },
    { tag: "THEORY", n: "The tasks framework", h: "What did Django 6.0 bring?", v: "Django 6.0", 
      p: ["`@task` from `django.tasks` turns a function at module level into a `Task`. `send_tickets.enqueue(17)` hands it over and returns a `TaskResult` with `id`, `status`, `attempts`, `errors` and `return_value`. The status is `READY`, `RUNNING`, `FAILED` or `SUCCESSFUL`. In the decorator stand `priority` from −100 to 100, `queue_name` and `backend`; with `task.using(run_after=…)` you change them for a single call.",
          "Which queue is behind it is decided in the settings `TASKS`, as with caches and databases. A library can so offer tasks without prescribing Celery or Redis to you. Arguments and return values must be JSON: numbers, texts, lists, dicts. A `Booking` object is refused with a `TypeError`. And a tuple arrives as a list. That is deliberate, for between `enqueue` and the work there may be minutes, another process, another machine."],
      c: ["key","`@task` and `enqueue` are the common interface. What carries out the work is a setting."], on: ["queue"], o: {"mem":{"l":"The tasks framework","c":["send_tickets.enqueue(booking)","an object is not JSON","TypeError"],"hl":[2]}},
      f: [["queue","mem","good","an object is not JSON"]], note: "from django.tasks import task", m: ["send_tickets.enqueue(booking)","an object is not JSON","TypeError"] },
    { tag: "PROBLEM", n: "No worker included", h: "What does the default setting do?", 
      p: ["Whoever installs Django 6 and writes `enqueue` expects work in the background. But the default is `ImmediateBackend`: it runs the task **at once, in the same process**, and only then does `enqueue` return. Ada waits four seconds as before. The second built-in one, `DummyBackend`, does nothing and only remembers the calls, for tests. A real queue and a worker are **not** contained in Django.",
          "So you need a package. `django-tasks-db` stores the jobs in a table of your database, and `python manage.py db_worker` works them off. This needs no new service, and is enough for most sites. Other packages use Redis or call Celery. Another surprise of the default: exceptions in the task do not come out of `enqueue`. They end up in `result.errors`, and the status is `FAILED`. If nobody looks there or into the log, the mails are missing silently."],
      c: ["warn","The default runs the task at once, in the request. For the background you need a backend and a worker."], bad: ["work"], o: {"mem":{"l":"No worker included","c":["TASKS not set, task takes 4 s","ImmediateBackend works within enqueue()","Ada waits 4 s"],"hl":[2]}},
      f: [["work","mem","bad","ImmediateBackend works within enqueue()"]], note: "TASKS = {\"default\": {\"BACKEND\": \"django_tasks_db.DatabaseBackend\"}}", m: ["TASKS not set, task takes 4 s","ImmediateBackend works within enqueue()","Ada waits 4 s"] },
    { tag: "PROBLEM", n: "Too early", h: "Why does the worker not find the booking?", 
      p: ["`with transaction.atomic(): booking = …create(…); send_tickets.enqueue(booking.pk)`. Sometimes the worker reports `Booking.DoesNotExist`, but when you look, the booking is there. The worker was faster than the commit: it asked at a moment when only your transaction could see the row. And if the transaction is rolled back afterwards, a mail goes out for a booking that never existed.",
          "So enqueue only after the commit: `transaction.on_commit(partial(send_tickets.enqueue, booking.pk))`. Celery has `delay_on_commit` for it. If your queue lies in the **same database**, there is a finer way: the row of the job is saved in the same transaction as the booking. Then both are there or neither is, and the worker cannot see it too early. With Redis as queue a small gap stays: the process may die between commit and enqueue. Whoever cannot live with that stores the job in a table first, an **outbox**."],
      c: ["warn","Enqueued before the commit, the worker finds nothing, or works for a booking that is rolled back."], bad: ["queue"], o: {"mem":{"l":"Too early","c":["enqueue within atomic, queue in Redis","worker asks before the commit","DoesNotExist"],"hl":[2]}},
      f: [["queue","mem","bad","worker asks before the commit"]], note: "transaction.on_commit(partial(send_tickets.enqueue, booking.pk))", m: ["enqueue within atomic, queue in Redis","worker asks before the commit","DoesNotExist"], hub: [["sql","acid"]] },
    { tag: "CONCEPT", n: "Ids, not objects", h: "What belongs in the job?", 
      p: ["Hand over the **id**, and load the row in the task. Between the two somebody may have changed the booking, and the task should see the newest state, not a photograph from before. If the row is gone, the task simply ends: cancelled in the meantime is not an error. If on the other hand the old state is what matters, for instance the price at the moment of booking, then hand over exactly this value and say so in the name of the argument.",
          "A task also outlives your code. If you roll out a new version while 500 jobs wait, the new worker gets the old arguments. So add new parameters with a default value, do not rename the function in the same step, and leave the old name for one release. Keep jobs small: one job per mail and not one job for 10,000 mails. If that one breaks at number 6,000, nobody knows what has already gone out."],
      c: ["key","Ids in, newest state out. Jobs small, new parameters with a default."], on: ["queue"], o: {"mem":{"l":"Ids, not objects","c":["10,000 mails in one task, crash at 6,000","start again from the beginning","6,000 people get it twice"],"hl":[2]}},
      f: [["queue","mem","good","start again from the beginning"]], note: "@task def send_tickets(booking_id: int, language: str = \"en\"): …", m: ["10,000 mails in one task, crash at 6,000","start again from the beginning","6,000 people get it twice"] },
    { tag: "THEORY", n: "At least once", h: "What if a job runs twice?", 
      p: ["A worker takes a job, sends the mail, and dies before it can write “done”. Has the job been carried out? The queue cannot know. Most give it out again: **at least once**. The alternative would be “at most once”, and then mails get lost. So write each task in such a way that running it twice does no harm. That is called **idempotent**, and it is your task, not that of the queue.",
          "Three ways. Set instead of add: `status = \"paid\"` can be repeated, `count += 1` cannot. Remember that it happened: `Booking.objects.filter(pk=pk, mailed_at=None).update(mailed_at=now)` changes exactly one row the first time and none the second. Or give the other side a key: payment providers accept an `Idempotency-Key` and charge only once. For mails a small gap remains: mark first and one may be lost, mark afterwards and one may come twice. Decide which is worse."],
      c: ["key","The queue delivers at least once. Your task must bear being repeated."], on: ["work"], o: {"mem":{"l":"At least once","c":["worker dies after sending, before “done”","job is given out again","second mail, unless you check"],"hl":[2]}},
      f: [["work","mem","good","job is given out again"]], note: "if not Booking.objects.filter(pk=pk, mailed_at=None).update(mailed_at=now()): return", m: ["worker dies after sending, before “done”","job is given out again","second mail, unless you check"], hub: [["rest","idempotency-keys"]] },
    { tag: "CONCEPT", n: "Try again", h: "How often, and how long in between?", 
      p: ["The mail server is overloaded for ten minutes. If the task tries again at once, it only makes that worse. Wait longer each time: 10 seconds, 20, 40, 80, up to an upper limit. This is **exponential backoff**. And add a random part, otherwise 500 jobs all come back in the same second. After five or six attempts it is over, the job is marked as failed, and somebody gets a message.",
          "Not every error deserves a repetition. A timeout or a 503 may be better in a minute; an invalid address stays invalid. So repeat only for certain exceptions. The interface of Django 6 has **no** setting for retries; the package behind it decides, or your code enqueues again by `run_after`. In Celery you write `autoretry_for`, `retry_backoff=True` and `max_retries`. And set a time limit for every call to the outside, or a silent server occupies a worker for ever."],
      c: ["key","Wait longer each time, with some chance in it, a limited number of times, only for passing errors."], on: ["work"], o: {"mem":{"l":"Try again","c":["attempts 1, 2, 3, 4, 5","10 s, 20 s, 40 s, 80 s + random","then failed and a message"],"hl":[2]}},
      f: [["work","mem","good","10 s, 20 s, 40 s, 80 s + random"]], note: "delay = random.uniform(0, min(600, 10 * 2 ** attempt))", m: ["attempts 1, 2, 3, 4, 5","10 s, 20 s, 40 s, 80 s + random","then failed and a message"] },
    { tag: "TRADE-OFF", n: "Table, Celery or RQ", h: "Which queue for which site?", 
      p: ["A **table** in your PostgreSQL: no new service, jobs in the same transaction, visible in the admin. The worker takes a row with `SELECT … FOR UPDATE SKIP LOCKED`, so that two workers never take the same one. That carries some hundred jobs per second, more than most sites ever have. SQLite does not know this kind of lock, so there only one worker is safe.",
          "**Celery** with Redis or RabbitMQ is the old hand: retries, schedules by `beat`, chains and groups, rates, thousands of jobs per second. In return there are several processes to watch, and many settings with surprising defaults: the job is confirmed **before** it runs, so a crash loses it, unless you set `acks_late=True`. **RQ** is smaller and needs only Redis. Start with the table. Change if you need workflows or real volume, and thanks to `@task` your own code hardly notices."],
      c: ["key","Start with a table in the database. Celery for schedules, chains and large volume."], on: ["queue"], o: {"mem":{"l":"Table, Celery or RQ","c":["2,000 jobs a day, one PostgreSQL","table + db_worker","one process more, no new service"],"hl":[2]}},
      f: [["queue","mem","good","table + db_worker"]], note: "queryset.select_for_update(skip_locked=True).filter(status=\"ready\")[:1]", m: ["2,000 jobs a day, one PostgreSQL","table + db_worker","one process more, no new service"] },
    { tag: "CASE", n: "Work and watch", h: "How do you notice that the queue stands still?", 
      p: ["The worker is a process of its own: systemd or the container platform starts it, restarts it after a crash, and stops it in an orderly way. When it gets `SIGTERM`, it should finish the current job and take no new one. After each deployment it must be restarted too, otherwise it goes on working with yesterday’s code. Give slow and fast work separate **queues**: if 5,000 newsletters stand before Ada’s ticket, she waits an hour.",
          "The most important number is the **age of the oldest waiting job**. Not the length: 500 short jobs are gone in ten seconds. If the age rises for five minutes, the worker is dead or too slow, and this deserves an alarm. The second number is that of failed jobs. Look at them each day, repair the reason, enqueue them again. Finished rows are deleted after some days, or the table grows for ever."],
      c: ["key","Restart workers on deployment, separate queues by urgency, watch the age of the oldest job."], on: ["work"], o: {"mem":{"l":"Work and watch","c":["newsletter 5,000 jobs, then a ticket, one queue","the ticket is number 5,001","an hour late"],"hl":[2]}},
      f: [["work","mem","good","the ticket is number 5,001"]], note: "@task(queue_name=\"urgent\", priority=50) def send_tickets(…): …", m: ["newsletter 5,000 jobs, then a ticket, one queue","the ticket is number 5,001","an hour late"] },
    { tag: "CONCEPT", n: "Is it ready yet?", h: "How does the browser learn of it?", 
      p: ["The page says “Your tickets are being prepared”. The simplest way is **polling**: every two seconds the browser asks `GET /bookings/17/status/`. That is unspectacular and right in most cases. With 200 waiting visitors it is 100 small requests a second. Second, **server-sent events**: one response that never ends, in which the server writes lines `data: ready`. It goes only from server to browser, and the browser connects again by itself.",
          "With SSE each visitor holds a connection. A synchronous worker would be occupied by it completely, so this needs ASGI and an async generator in a `StreamingHttpResponse`. Third, **websockets**: both sides may send at any time. They are right for a chat, for seats that several people choose at once, for games. For “ready” they are too much. Django itself speaks no websockets; for that there is Channels."],
      c: ["key","Polling first, SSE for messages from the server, websockets only if both sides talk."], on: ["live"], o: {"mem":{"l":"Is it ready yet?","c":["“PDF is ready”, once, after 5 s","polling every 2 s","three requests, no new technology"],"hl":[2]}},
      f: [["live","mem","good","polling every 2 s"]], note: "StreamingHttpResponse(events(), content_type=\"text/event-stream\")", m: ["“PDF is ready”, once, after 5 s","polling every 2 s","three requests, no new technology"], hub: [["rest","websockets-sse"]] },
    { tag: "THEORY", n: "Channels", h: "What is a consumer?", 
      p: ["Channels extends Django by websockets. An ASGI server such as Daphne or Uvicorn takes the connection, a `ProtocolTypeRouter` sends HTTP to Django as before and websockets to a **consumer**. That is a class with `connect`, `receive_json` and `disconnect`, one object per connection. Wrap it with `AuthMiddlewareStack`, so that `self.scope[\"user\"]` is known, and with `AllowedHostsOriginValidator`, since the same-origin rule of the browser does **not** hold for websockets.",
          "Many visitors look at the seating plan of the same evening. They sit in different processes, on different servers. So there are **groups**: each consumer joins `show_17`, and whoever sends to the group reaches them all. The messages run through a **channel layer**, usually Redis. `InMemoryChannelLayer` only works within one process. A message to a method is chosen by its type: `{\"type\": \"seat.taken\"}` calls `seat_taken`."],
      c: ["key","A consumer is one connection. Groups reach all, and need Redis between the processes."], on: ["live"], o: {"mem":{"l":"Channels","c":["Ada takes seat C4 in process 1","group_send(\"show_17\", …) via Redis","Ben in process 3 sees it grey"],"hl":[2]}},
      f: [["live","mem","good","group_send(\"show_17\", …) via Redis"]], note: "await self.channel_layer.group_send(\"show_17\", {\"type\": \"seat.taken\", \"seat\": \"C4\"})", m: ["Ada takes seat C4 in process 1","group_send(\"show_17\", …) via Redis","Ben in process 3 sees it grey"] },
    { tag: "PROBLEM", n: "The lost message", h: "What if the connection breaks?", 
      p: ["In the train Ben’s connection breaks for eight seconds. During this time three seats are taken. The channel layer keeps nothing for him: who is not there gets nothing, and if a consumer reads too slowly, messages are dropped as well. After the reconnection his plan shows seats as free that have long been sold. A live connection is a **messenger, not a memory**.",
          "So the truth stays in the database. On connecting the consumer first sends the whole state, then the changes, each with a number. If a number is missing, the client asks for the whole state again. And whether a seat is really free is decided only when booking, by a constraint in the database, never by the colour in the browser. The same goes for sending: do it after the commit, or everybody sees a seat as taken that a rollback has set free again."],
      c: ["warn","Messages may get lost. On connecting send the whole state, and let the database decide."], bad: ["live"], o: {"mem":{"l":"The lost message","c":["offline for 8 s, three messages","nobody stores them for Ben","plan is wrong until the state is sent again"],"hl":[2]}},
      f: [["live","mem","bad","nobody stores them for Ben"]], note: "async def connect(self): await self.accept(); await self.send_json(await plan(self.show))", m: ["offline for 8 s, three messages","nobody stores them for Ben","plan is wrong until the state is sent again"] },
    { tag: "RECAP", n: "Out of the request", h: "What do you take along?", 
      p: ["The request does only what the answer needs. The rest becomes a task: a function at module level, called with ids, enqueued after the commit. Django 6 gives you the interface, and a package gives you the queue and the worker. The queue delivers at least once, so the task must bear repetition. It tries again with growing distances, and somebody watches the age of the oldest job.",
          "For the way back take the simplest thing that is enough: ask again, server-sent events, websockets. Whatever you send live may get lost, so the truth lies in the database. In all of this new places have come up where something can go wrong between two processes. How you test that, together with all the rest, without waiting minutes for the tests, is the topic of the next lesson."],
      c: ["key","Id, after the commit, repeatable, watched. And live messages are hints, not truth."], on: ["queue"], o: {"mem":{"l":"Out of the request","c":["book → commit → enqueue → worker → mark as mailed","browser asks for the status","“Your tickets are ready”"],"hl":[2]}},
      f: [["queue","mem","good","browser asks for the status"]], note: "on_commit(partial(task.enqueue, pk)) · if not …filter(mailed_at=None).update(…): return", m: ["book → commit → enqueue → worker → mark as mailed","browser asks for the status","“Your tickets are ready”"],
      table: [["Question","Answer","If you forget it"],["When to enqueue?","after the commit","DoesNotExist, mail without a booking"],["What to hand over?","id, plain values","old state, TypeError"],["Runs twice?","mark, set, key","two mails, two charges"],["Fails?","backoff, limited, message","lost silently"],["Which backend?","table, then Celery","default works in the request"],["Is it alive?","age of the oldest job","noticed by customers"],["Way back?","polling, SSE, websocket","connections nobody needs"]] },
  ],
  code: { title: 'PYTHON', name: "table_queue.py", lib: "Django 6.1", src: `# The tasks framework with its default backend, and a small real queue in a table with a worker of its own
import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=[f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}}, TASKS={"default": {"BACKEND": "django.tasks.backends.immediate.ImmediateBackend"}, "table": {"BACKEND": f"{__name__}.TableBackend", "QUEUES": ["default", "urgent"]}})
django.setup()
from django.db import connection, models
import logging
from datetime import timedelta
from functools import partial
from django.db import transaction
from django.tasks import task, TaskResult, TaskResultStatus as S
from django.tasks.backends.base import BaseTaskBackend
from django.utils import timezone
from django.utils.crypto import get_random_string
from django.utils.module_loading import import_string
logging.disable()

class Booking(models.Model):
    guest = models.TextField(); mailed_at = models.DateTimeField(null=True)
class Job(models.Model):
    path, queue, args = models.TextField(), models.TextField(), models.JSONField()
    priority, attempts, status = models.IntegerField(), models.IntegerField(default=0), models.TextField(default="ready")
    run_after = models.DateTimeField(null=True)
with connection.schema_editor() as editor:                          # creates the tables, without migrations
    for model in apps.get_models():
        if not model._meta.proxy: editor.create_model(model)
class TableBackend(BaseTaskBackend):                                  # a job is a row
    supports_defer = supports_priority = True
    def enqueue(self, task, args, kwargs):
        self.validate_task(task)
        result = TaskResult(task=task, id=get_random_string(32), status=S.READY, enqueued_at=timezone.now(), started_at=None, finished_at=None,
                            last_attempted_at=None, args=args, kwargs=kwargs, backend=self.alias, errors=[], worker_ids=[])
        Job.objects.create(path=task.module_path, queue=task.queue_name, args=result.args, priority=task.priority, run_after=task.run_after)
        return result
def work(now, max_attempts=3):                                        # what db_worker does in an endless loop
    ready = Job.objects.filter(models.Q(run_after=None) | models.Q(run_after__lte=now), status="ready").order_by("-priority", "pk")
    while job := ready.first():                                       # PostgreSQL: select_for_update(skip_locked=True)
        job.attempts += 1
        try: print(f"   {job.path.split('.')[-1]}{tuple(job.args)}, attempt {job.attempts}:", import_string(job.path).call(*job.args)); job.status = "done"
        except ConnectionError as e:
            job.status = "failed" if job.attempts == max_attempts else "ready"
            job.run_after = now + timedelta(seconds=10 * 2 ** job.attempts); print("  ", e, "→", job.status)
        job.save()

@task
def total(prices): return {"sum": sum(prices), "kind": type(prices).__name__}
@task
def broken(): raise ValueError("no paper")
r = total.enqueue((18, 24)); print("immediate:", r.status, r.return_value, "| attempts", r.attempts)
r = broken.enqueue(); print("error stays inside:", r.status, r.errors[0].exception_class.__name__)
try: total.enqueue([Booking(guest="Ada")])
except TypeError as e: print("object:", type(e).__name__)

mails, down = [], [True]
@task(backend="table", queue_name="urgent", priority=50)
def send_tickets(pk):
    if down and down.pop(): raise ConnectionError("mail server is busy")
    if not Booking.objects.filter(pk=pk, mailed_at=None).update(mailed_at=timezone.now()): return "already sent"
    mails.append(pk); return "sent"
@task(backend="table")
def newsletter(n): return "sent"
newsletter.enqueue(1)
with transaction.atomic():
    ada = Booking.objects.create(guest="Ada"); transaction.on_commit(partial(send_tickets.enqueue, ada.pk))
    print("inside the transaction, jobs:", Job.objects.count())
print("after the commit, jobs:", Job.objects.count())
try:
    with transaction.atomic():
        ben = Booking.objects.create(guest="Ben"); transaction.on_commit(partial(send_tickets.enqueue, ben.pk)); raise RuntimeError
except RuntimeError: print("rolled back, jobs:", Job.objects.count())
now = timezone.now(); work(now); print("20 seconds later:"); work(now + timedelta(seconds=21))
Job.objects.filter(path__endswith="send_tickets").update(status="ready"); print("the same job once more:"); work(now + timedelta(hours=1))
print("mails:", mails)`, out: `immediate: SUCCESSFUL {'sum': 42, 'kind': 'list'} | attempts 1
error stays inside: FAILED ValueError
object: TypeError
inside the transaction, jobs: 1
after the commit, jobs: 2
rolled back, jobs: 2
   mail server is busy → ready
   newsletter(1,), attempt 1: sent
20 seconds later:
   send_tickets(1,), attempt 2: sent
the same job once more:
   send_tickets(1,), attempt 3: already sent
mails: [1]
` },
  codes: [{ title: 'PYTHON', name: "groups.py", src: `# Workers that die, backoff with chance, and live groups with numbered messages (standard library)
import asyncio, random
def deliver(jobs, task, dies):                                        # at least once: a job goes only after “done”
    queue, runs = list(jobs), 0
    while queue:
        runs += 1; task(queue[0])
        if runs in dies: continue                                     # the worker died before it could confirm
        queue.pop(0)
    return runs
sent, marked = [], set()
def careless(pk): sent.append(pk)
def careful(pk):
    if pk not in marked: marked.add(pk); sent.append(pk)
for task in (careless, careful): sent.clear(); print(task.__name__, "runs", deliver([17, 18, 19], task, dies={2}), "mails", sent)

random.seed(3)
print("backoff:", [min(600, 10 * 2 ** n) for n in range(8)])
def busiest(times): times = [int(t) for t in times]; return max(times.count(t) for t in set(times))
print("500 jobs come back, most in one second: fixed", busiest([40] * 500), "| with chance", busiest(random.uniform(0, 40) for _ in range(500)))

class Layer:                                                          # like a channel layer: groups, limited, no memory
    def __init__(self, capacity=3): self.groups, self.capacity = {}, capacity
    def join(self, group): box = asyncio.Queue(self.capacity); self.groups.setdefault(group, set()).add(box); return box
    def leave(self, group, box): self.groups[group].discard(box)
    def send(self, group, message):
        for box in self.groups.get(group, ()):
            if not box.full(): box.put_nowait(message)                # full: this message is lost
class Show:
    def __init__(self, layer): self.taken, self.number, self.layer = set(), 0, layer
    def take(self, seat): self.taken.add(seat); self.number += 1; self.layer.send("show_17", (self.number, seat))
class Visitor:
    def __init__(self, show): self.show, self.loads = show, 0; self.connect()
    def connect(self): self.box = self.show.layer.join("show_17"); self.load()
    def load(self): self.seen, self.number, self.loads = set(self.show.taken), self.show.number, self.loads + 1
    def read(self):
        while not self.box.empty():
            number, seat = self.box.get_nowait()
            if number > self.number + 1: return self.load()           # a number is missing: whole state again
            if number == self.number + 1: self.seen.add(seat); self.number = number
async def evening():
    show = Show(Layer()); ada, ben = Visitor(show), Visitor(show)
    show.take("C4"); ada.read(); ben.read(); print("both see:", ada.seen, ben.seen)
    show.layer.leave("show_17", ben.box); show.take("C5"); show.take("C6"); ada.read()
    print("Ben was offline:", sorted(ada.seen - ben.seen), "missing"); show.layer.groups["show_17"].add(ben.box)
    show.take("C7"); ben.read(); print("next message, gap noticed:", sorted(ben.seen), "| whole state loaded", ben.loads, "times")
asyncio.run(evening())`, out: `careless runs 4 mails [17, 18, 18, 19]
careful runs 4 mails [17, 18, 19]
backoff: [10, 20, 40, 80, 160, 320, 600, 600]
500 jobs come back, most in one second: fixed 500 | with chance 20
both see: {'C4'} {'C4'}
Ben was offline: ['C5', 'C6'] missing
next message, gap noticed: ['C4', 'C5', 'C6', 'C7'] | whole state loaded 2 times
` }, { title: 'PYTHON', name: "live.py", norun: true, src: `# settings: pip install django-tasks-db, then: python manage.py db_worker
INSTALLED_APPS += ["django_tasks_db"]
TASKS = {"default": {"BACKEND": "django_tasks_db.DatabaseBackend", "QUEUES": ["default", "urgent"]}}

# box_office/tasks.py
@task(queue_name="urgent")
def send_tickets(booking_id):
    booking = Booking.objects.filter(pk=booking_id).first()           # newest state
    if booking is None: return
    if not Booking.objects.filter(pk=booking_id, mailed_at=None).update(mailed_at=timezone.now()): return
    booking.send_mail()

# the same in Celery
@shared_task(autoretry_for=(ConnectionError,), retry_backoff=10, retry_backoff_max=600, max_retries=6, acks_late=True)
def send_tickets(booking_id): ...
send_tickets.delay_on_commit(booking.pk)                              # since Celery 5.4

# asgi.py with Channels: pip install channels channels-redis daphne
application = ProtocolTypeRouter({
    "http": get_asgi_application(),
    "websocket": AllowedHostsOriginValidator(AuthMiddlewareStack(URLRouter([path("ws/shows/<int:pk>/", SeatConsumer.as_asgi())])))})
CHANNEL_LAYERS = {"default": {"BACKEND": "channels_redis.core.RedisChannelLayer", "CONFIG": {"hosts": [REDIS_URL]}}}

class SeatConsumer(AsyncJsonWebsocketConsumer):
    async def connect(self):
        if not self.scope["user"].is_authenticated: return await self.close(code=4401)
        self.group = f"show_{self.scope['url_route']['kwargs']['pk']}"
        await self.channel_layer.group_add(self.group, self.channel_name)
        await self.accept()
        await self.send_json(await whole_plan(self.group))            # state first, then changes
    async def disconnect(self, code):
        if hasattr(self, "group"): await self.channel_layer.group_discard(self.group, self.channel_name)
    async def seat_taken(self, event):                                # type "seat.taken"
        await self.send_json({"n": event["n"], "seat": event["seat"]})

# from normal code, after the commit
transaction.on_commit(lambda: async_to_sync(get_channel_layer().group_send)(f"show_{show.pk}", {"type": "seat.taken", "n": n, "seat": "C4"}))` }],
  quiz: [["Django 6 without any setting for TASKS. What does send_tickets.enqueue(17) do?",["It puts the job into the database for a worker","It runs the task at once, and returns only then","It starts a thread"],1,"The default is ImmediateBackend. A queue and a worker come from a package."],["A worker sometimes reports DoesNotExist, but the booking is there later. The cause?",["The job was enqueued before the commit","The queue has lost the id","The worker uses an old version of Python"],0,"transaction.on_commit() solves it, or a queue in the same database."],["Why must a task bear being run twice?",["Because Django calls every task twice","Because a worker can die after the work and before the confirmation","Because two users can click"],1,"The queue delivers at least once. The task checks whether the work is already done."]],
  cheat: ["`@task` from `django.tasks`, `task.enqueue(17)`, `task.using(priority=50, run_after=…)`. Arguments: JSON only.","Django contains only `ImmediateBackend` (default, works at once) and `DummyBackend`. Queue + worker: `django-tasks-db`, `db_worker`.","`transaction.on_commit(partial(task.enqueue, pk))`; Celery: `delay_on_commit`.","Hand over the id, load the newest state, end quietly if the row is gone. Small jobs, new parameters with a default.","At least once: `if not …filter(mailed_at=None).update(mailed_at=now()): return`.","Retry: 10, 20, 40, 80 s + chance, limited, only for passing errors. A timeout on every call to the outside.","Watch: age of the oldest job, number of failed ones. Restart workers on deployment. Separate queue for urgent work.","Way back: polling, then SSE (ASGI), then websockets (Channels + Redis). Whole state on connecting, then numbered changes."],
}),
/* == end django-tasks-channels == */
/* == django-deployment == */
'django-deployment': lesson({
  min: 36,
  learn: ["Split settings so that production cannot start with a missing secret","Serve static files with names that contain their content, and keep uploads elsewhere","Choose server, workers and connections by numbers","Write a liveness and a readiness check that do not make an outage worse","Change a table in use without a second of downtime","Separate the data of several tenants so that forgetting is safe"],
  met: ["Input", "Operation", "Result"],
  boxes: [["conf","Settings","gear","from the environment"],["run","Server","cpu","workers, connections"],["mig","Migration","layers","expand, then contract"],["ten","Tenants","users","whose rows?"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Friday, 18:00", h: "What happens in the 30 seconds of a deployment?", 
      p: ["A new version of the Lantern Theatre goes live. For half a minute **two versions** run side by side: old processes finish their requests, new ones start. The database exists only once. If the new version has renamed a column, the old one asks for a name that is gone, and every booking of this half minute ends in a 500. If the new one starts without its secret, all of them do.",
          "So a good deployment is not a single step but a series of small ones, of which each can be taken back. In this last lesson of the module we go along this way: settings, static files, server and connections, health checks, migrations without downtime. Then a question that comes up as soon as a second theatre wants to use your site: how do the data of two customers stay apart? At the end stands a list that you go through before each start."],
      c: ["key","During a deployment two versions share one database. Every step must bear that."], on: ["run"], o: {"mem":{"l":"Friday, 18:00","c":["v1 and v2 for 30 s, one database","v2 has renamed the column","v1: 500 for each booking"],"hl":[2]}},
      f: [["run","mem","good","v2 has renamed the column"]], note: "build → test → migrate → start new → ready? → stop old", m: ["v1 and v2 for 30 s, one database","v2 has renamed the column","v1: 500 for each booking"], hub: [["rest","deployments"]] },
    { tag: "THEORY", n: "Settings", h: "Where does the difference between test and production lie?", 
      p: ["The code is the same everywhere, only the **environment** differs. So whatever changes from place to place comes from environment variables: database, hosts, keys, the address of Redis. Whatever is always the same stands in the code: apps, middleware, languages. The simplest structure is a package `settings` with `base.py`, and small files `local.py`, `test.py`, `production.py` that import it and change a few lines. `DJANGO_SETTINGS_MODULE` chooses one.",
          "Two rules prevent bad surprises. First, **the strict value is the default**: `DEBUG` is `False` unless somebody switches it on. Second, a missing secret must stop the start: `os.environ[\"SECRET_KEY\"]` raises a `KeyError`, whereas `os.environ.get(\"SECRET_KEY\", \"dev\")` silently runs with a key everybody knows. And remember that environment variables are texts: `bool(\"False\")` is `True`. Turn them into values in one place, with a small function or a package such as `django-environ`."],
      c: ["key","Same code, different environment. Strict by default, and no start without a secret."], on: ["conf"], o: {"mem":{"l":"Settings","c":["DEBUG=False in the environment","bool(\"False\") → True","error pages with source code for all"],"hl":[2]}},
      f: [["conf","mem","good","bool(\"False\") → True"]], note: "DEBUG = os.environ.get(\"DEBUG\", \"\") == \"1\"; SECRET_KEY = os.environ[\"SECRET_KEY\"]", m: ["DEBUG=False in the environment","bool(\"False\") → True","error pages with source code for all"], hub: [["fast","settings-environments"]] },
    { tag: "THEORY", n: "Static files", h: "Why is the logo gone in production?", 
      p: ["During development `runserver` finds CSS and pictures by itself. With `DEBUG = False` it does not, and that is intended. `python manage.py collectstatic` gathers all files from the apps into one folder, `STATIC_ROOT`, and something fast hands them out: the web server in front, a CDN, or **WhiteNoise**, a middleware directly behind `SecurityMiddleware`, which is enough for most sites.",
          "`ManifestStaticFilesStorage` puts a piece of the hash of the content into the name: `site.css` becomes `site.7a1c….css`. If the content changes, so does the name. So the browser may keep the file for a year, and still sees every change at once. `{% static 'site.css' %}` looks the name up in a list, `staticfiles.json`. If a file is missing there, you get a `ValueError` and a 500, not just a missing picture. Therefore run `collectstatic` while **building**, and have one test render a page with this storage."],
      c: ["key","`collectstatic` while building, the hash in the name, a year in the browser."], on: ["run"], o: {"mem":{"l":"Static files","c":["site.css → site.7a1c….css","Cache-Control: max-age=31536000, immutable","new content, new name, new file"],"hl":[2]}},
      f: [["run","mem","good","Cache-Control: max-age=31536000, immutable"]], note: "STORAGES = {\"staticfiles\": {\"BACKEND\": \"whitenoise.storage.CompressedManifestStaticFilesStorage\"}, …}", m: ["site.css → site.7a1c….css","Cache-Control: max-age=31536000, immutable","new content, new name, new file"] },
    { tag: "PROBLEM", n: "Uploads", h: "Where do the posters of the visitors go?", 
      p: ["Pictures that users upload are something else than static files. They arrive while the site runs, and nobody has checked them. If you put them into a folder of the container, they are **gone** after the next deployment, and with two servers only one has them. So they belong into an object store such as S3, by `STORAGES[\"default\"]` and `django-storages`, or onto a shared disk with a backup.",
          "And they are foreign content. An uploaded `invoice.html` or an SVG with a script, delivered from your domain, runs with the cookies of your visitors. Hand them out from a **domain of their own**, `lantern-media.example`, check type and size, and give them names of your own instead of those of the client. Private files, such as tickets, never lie openly: the view checks the right and then redirects to an address that is signed and valid for some minutes."],
      c: ["warn","Uploads do not belong into the container and not on your domain. They are gone, or dangerous."], bad: ["run"], o: {"mem":{"l":"Uploads","c":["poster saved in /app/media, new container","the folder is empty","404 for all posters"],"hl":[2]}},
      f: [["run","mem","bad","the folder is empty"]], note: "MEDIA_URL = \"https://lantern-media.example/\"", m: ["poster saved in /app/media, new container","the folder is empty","404 for all posters"] },
    { tag: "CONCEPT", n: "Server and workers", h: "How many processes does it need?", 
      p: ["`runserver` is for development. In production a WSGI server such as **Gunicorn** starts several worker processes, or **Uvicorn** for ASGI if you hold open connections. A synchronous worker does one request at a time. How many you need follows from Little’s law: requests per second × seconds per request = requests at the same time. With 40 per second and 150 ms that is 6, plus a reserve. A usual start is `2 × cores + 1`.",
          "Threads help if the workers mostly wait for the database: `--workers 4 --threads 4` does 16 at a time, with the memory of four processes. `--timeout 30` stops a worker that hangs. `--max-requests 1000` with `--max-requests-jitter 100` renews processes from time to time, which hides small memory leaks. More workers do not make a slow database faster: they send it even more work at the same time. So measure first where the time goes."],
      c: ["key","Rate × duration = number at the same time. More workers do not heal a slow database."], on: ["run"], o: {"mem":{"l":"Server and workers","c":["40 requests/s × 0.15 s","6 at the same time","4 workers × 4 threads: 16, with reserve"],"hl":[2]}},
      f: [["run","mem","good","6 at the same time"]], note: "gunicorn config.wsgi --workers 4 --threads 4 --timeout 30 --max-requests 1000 --max-requests-jitter 100", m: ["40 requests/s × 0.15 s","6 at the same time","4 workers × 4 threads: 16, with reserve"], hub: [["fast","uvicorn-workers"]] },
    { tag: "CONCEPT", n: "Connections", h: "Who uses up the database?", 
      p: ["By default Django opens a new connection for each request and closes it afterwards. With PostgreSQL that costs a few milliseconds and a process on the server. `CONN_MAX_AGE = 60` keeps it open for a minute, per thread. With `CONN_HEALTH_CHECKS = True` a dead one is noticed before use. Since Django 5.1 there is a real **pool** for PostgreSQL: `\"OPTIONS\": {\"pool\": True}` with psycopg 3, instead of `CONN_MAX_AGE`, which must then be 0.",
          "Now calculate. Three servers × 4 workers × 4 threads are 48 connections, during a deployment twice as many, plus task workers and cron. PostgreSQL allows 100 by default. If they run out, **everything** fails at once, the admin included. Then a pooler such as **PgBouncer** stands in between: a thousand clients share 30 connections. In transaction mode server-side cursors do not work across queries, so set `DISABLE_SERVER_SIDE_CURSORS = True`."],
      c: ["key","Servers × workers × threads × 2 must stay below the limit of the database."], on: ["run"], o: {"mem":{"l":"Connections","c":["3 × 4 × 4 = 48, during deployment 96","+ 10 task workers","106 > 100: “too many clients”"],"hl":[2]}},
      f: [["run","mem","good","+ 10 task workers"]], note: "DATABASES = {\"default\": {…, \"OPTIONS\": {\"pool\": {\"min_size\": 2, \"max_size\": 8}}}}", m: ["3 × 4 × 4 = 48, during deployment 96","+ 10 task workers","106 > 100: “too many clients”"] },
    { tag: "PROBLEM", n: "The health check", h: "Why did the check bring the site down?", 
      p: ["The platform asks each process regularly: are you still there? People like to test everything at this address: database, Redis, mail server. Then Redis hangs for ten seconds. All processes answer “ill”, the platform **restarts all of them**, at the same time, and when Redis is back, no server is left. A small fault has become an outage.",
          "So there are two questions. **Liveness**, `/live/`: is this process itself alive? It answers 200 and asks nobody else; only if it fails does a restart help. **Readiness**, `/ready/`: may I get visitors at the moment? It asks the database briefly, `SELECT 1` with a short time limit. If it fails, the process gets no requests, but stays alive. Do not check things there that the site can do without. And keep both before `ALLOWED_HOSTS`, login and logging, best in a small middleware right at the top."],
      c: ["warn","Whoever checks the database in the liveness probe turns its short failure into a restart of all servers."], bad: ["run"], o: {"mem":{"l":"The health check","c":["database away for 10 s","/live/ 200, /ready/ 503","no restart, back after 10 s"],"hl":[2]}},
      f: [["run","mem","bad","/live/ 200, /ready/ 503"]], note: "def ready(request): connection.ensure_connection(); return HttpResponse(\"ok\")", m: ["database away for 10 s","/live/ 200, /ready/ 503","no restart, back after 10 s"], hub: [["fast","health-observability"]] },
    { tag: "PROBLEM", n: "Rename a column", h: "Why can’t you just do it?", 
      p: ["In the model `guest` becomes `customer_name`. Django makes a migration, on your computer it takes a millisecond. In production there are two gaps. If the migration runs **before** the new code, the old code still asks for `guest`. If it runs afterwards, the new code already asks for `customer_name`. In both cases it breaks for as long as the deployment lasts, and there is no way back: the old version does not fit the new table.",
          "The rule is **expand, then contract**, spread over several deployments. First: add the new column, allowed to be empty. Second: the code writes both and reads the old one; a task fills old rows in portions. Third: read the new one. Fourth: do not write the old one any more. Last: delete it. Every version fits the state before and after it. That is five small steps instead of one, and often there is a cheaper answer: keep the name in the database, with `db_column=\"guest\"`."],
      c: ["warn","Never rename or delete a column in the same deployment that changes the code."], bad: ["mig"], o: {"mem":{"l":"Rename a column","c":["v1 reads guest, v2 reads customer_name, one table","no moment fits both","five small steps, or db_column"],"hl":[2]}},
      f: [["mig","mem","bad","no moment fits both"]], note: "customer_name = models.TextField(db_column=\"guest\")   # new name in Python, old one in the table", m: ["v1 reads guest, v2 reads customer_name, one table","no moment fits both","five small steps, or db_column"] },
    { tag: "THEORY", n: "Migrations under load", h: "Which statement locks the table?", 
      p: ["`ALTER TABLE` needs, for a moment, the strongest lock. That is short, but it waits until running queries are done, and **behind it** all others queue up. One long report, and the site stands still. So set `lock_timeout` to two seconds for migrations: better to fail and try again. Adding a column is quick. With `db_default=…` (since Django 5.0) the default value lies in the database, and so the old code, which does not know the column, can go on inserting.",
          "An ordinary `CREATE INDEX` blocks writing for as long as it runs, with millions of rows for minutes. `AddIndexConcurrently` from `django.contrib.postgres.operations` does not, but needs `atomic = False` in the migration. Constraints are added in two steps: `AddConstraintNotValid`, then `ValidateConstraint`. And data are filled in portions, outside the large transaction, best by a command or a task and not by the migration at all. Read `sqlmigrate` before each one."],
      c: ["key","Short locks, `lock_timeout`, indexes concurrently, data in portions. Read `sqlmigrate`."], on: ["mig"], o: {"mem":{"l":"Migrations under load","c":["CREATE INDEX on 5 million rows","writing blocked for 3 minutes","AddIndexConcurrently: writing goes on"],"hl":[2]}},
      f: [["mig","mem","good","writing blocked for 3 minutes"]], note: "class Migration(migrations.Migration): atomic = False; operations = [AddIndexConcurrently(\"booking\", index)]", m: ["CREATE INDEX on 5 million rows","writing blocked for 3 minutes","AddIndexConcurrently: writing goes on"], hub: [["sql","alembic-migrations"],["sql","locking-deadlocks"]] },
    { tag: "TRADE-OFF", n: "Several theatres", h: "How do you keep tenants apart?", 
      p: ["Forty theatres want to use the site, each with its own plays and customers. Such a customer is called a **tenant**. Three ways. A **database each**: best separation, own backup, but every migration runs forty times, and so do the connections. A **schema each** in PostgreSQL, with `django-tenants`: one server, separate tables, still forty migrations. **One table with a column** `theatre_id`: cheap, scales to thousands of tenants, one migration, but separation is only a `WHERE`.",
          "Start with the column, unless law or contract demands more. The tenant comes from the host name, `leeds.lantern.example`, is set by a middleware, and must be in **every** unique constraint and at the front of nearly every index: `UniqueConstraint(fields=[\"theatre\", \"title\"])`. It belongs in cache keys, file names and task arguments as well. A large customer can get a database of its own later, if all your code goes through the same few places."],
      c: ["key","Column for many small ones, schema or database for few with strict demands."], on: ["ten"], o: {"mem":{"l":"Several theatres","c":["40 tenants, column vs database","1 migration vs 40, 1 pool vs 40","separation: WHERE vs wall"],"hl":[2]}},
      f: [["ten","mem","good","1 migration vs 40, 1 pool vs 40"]], note: "constraints = [models.UniqueConstraint(fields=[\"theatre\", \"title\"], name=\"one_title_per_theatre\")]", m: ["40 tenants, column vs database","1 migration vs 40, 1 pool vs 40","separation: WHERE vs wall"] },
    { tag: "PROBLEM", n: "The forgotten filter", h: "How do you make forgetting safe?", 
      p: ["With the column, one forgotten `.filter(theatre=…)` is enough, and Leeds sees the customers of York. In 200 views this will happen at some time. So the filter must not depend on memory. A **manager** adds it: the middleware puts the tenant into a `ContextVar`, `Show.objects` reads it, and if **none** is set, it raises an exception instead of returning everything. For the few places that really need everything there is a second manager with a conspicuous name.",
          "The manager has gaps: raw SQL, a foreign key from a form, the admin with `_base_manager`, a task without a middleware. As a second wall PostgreSQL offers **row-level security**: a policy on the table compares `theatre_id` with a setting of the session, and the database itself leaves out foreign rows. The app must then log in with a role that does not own the table. And a test creates two tenants with the same data, calls every address, and looks for a name of the other one."],
      c: ["warn","A filter that you can forget will be forgotten. Without a tenant there must be an exception, not all rows."], bad: ["ten"], o: {"mem":{"l":"The forgotten filter","c":["task without a tenant, Show.objects.all()","ContextVar is empty","NoTenant instead of 40 theatres"],"hl":[2]}},
      f: [["ten","mem","bad","ContextVar is empty"]], note: "tenant: ContextVar[Theatre] = ContextVar(\"tenant\")   # .get() raises LookupError if nothing is set", m: ["task without a tenant, Show.objects.all()","ContextVar is empty","NoTenant instead of 40 theatres"] },
    { tag: "CASE", n: "The way there and back", h: "What does one deployment look like?", 
      p: ["The pipeline builds **one** image, with `collectstatic` inside, tests it, and moves the same image through all stages. Then: `check --deploy`, `migrate` once, as a step of its own and not when each container starts, for three containers would otherwise migrate at the same time. New processes start; only when `/ready/` answers do they get visitors. Old ones get `SIGTERM`, finish their requests, and end. Task workers are restarted too.",
          "And back? The previous image is started again, within a minute. That works only because each migration also fits the **previous** code. You do not take back migrations themselves in an emergency: a column deleted is gone with its data. After the deployment watch three numbers for ten minutes: share of errors, response time, age of the oldest task. For dangerous changes use a switch in the settings or the database, so that you can turn a function off without deploying."],
      c: ["key","One image, migrate once, traffic after readiness, and back by the old image."], on: ["mig"], o: {"mem":{"l":"The way there and back","c":["errors 0.1 % → 4 % after deployment","start the previous image","table still fits: back in a minute"],"hl":[2]}},
      f: [["mig","mem","good","start the previous image"]], note: "docker run image python manage.py migrate --noinput   # once, before the new processes", m: ["errors 0.1 % → 4 % after deployment","start the previous image","table still fits: back in a minute"] },
    { tag: "RECAP", n: "In operation", h: "What do you take along?", 
      p: ["The same code runs everywhere, the environment makes the difference, and a missing secret prevents the start. Static files carry their hash in the name, uploads live elsewhere. The number of workers follows from rate and duration, and the connections of all of them must fit into the database. Liveness asks nobody, readiness asks the database. Tables change in small steps, each of which fits two versions. And a tenant is missing loudly, not quietly.",
          "Before each start go through the table below, and ask one question at each line: what happens if this fails at 18:00 on a Friday, and who notices it first? With this you have been through Django from the login over the API to operation. The next module looks at a framework that takes the opposite way: little included, much derived from type hints. There we open the machine and see how FastAPI does it."],
      c: ["key","Small steps, each one reversible, each one fits two versions. And somebody watches the numbers."], on: ["conf"], o: {"mem":{"l":"In operation","c":["settings · static · workers · health · migration · tenant","one question each: what if it fails?","a boring Friday"],"hl":[2]}},
      f: [["conf","mem","good","one question each: what if it fails?"]], note: "check --deploy · collectstatic · migrate · /ready/ · SIGTERM · watch", m: ["settings · static · workers · health · migration · tenant","one question each: what if it fails?","a boring Friday"],
      table: [["Topic","Right","Typical outage"],["secret","os.environ[\"KEY\"]","default value in the code"],["static files","manifest, while building","ValueError on the first page"],["connections","servers × workers × threads × 2","too many clients"],["liveness","asks nobody","restart of all servers"],["column","expand, then contract","old code, new table"],["index","concurrently, lock_timeout","writing stands still"],["tenant","ContextVar + exception","Leeds sees York"]] },
  ],
  code: { title: 'PYTHON', name: "operation.py", lib: "Django 6.1", src: `# Real parts of operation: hashed static files, two health checks, two versions on one table, and tenants
import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=[f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}}, ROOT_URLCONF=__name__, ALLOWED_HOSTS=[".lantern.example"], MIDDLEWARE=[f"{__name__}.health", f"{__name__}.choose_tenant"], STATIC_URL="static/", STATIC_ROOT=f"{__import__('tempfile').mkdtemp()}/out", STATICFILES_DIRS=[__import__('tempfile').mkdtemp()], STORAGES={"staticfiles": {"BACKEND": "django.contrib.staticfiles.storage.ManifestStaticFilesStorage"}})
django.setup()
from django.db import connection, models
import logging, os, shutil
from contextvars import ContextVar
from pathlib import Path
from unittest import mock
from django.contrib.staticfiles.storage import staticfiles_storage
from django.db import OperationalError
from django.http import Http404, HttpResponse, JsonResponse
from django.test import Client
from django.urls import path
logging.disable()

source = Path(settings.STATICFILES_DIRS[0])                           # 1. static files: the content is in the name
def collect(css):
    (source / "site.css").write_text(css); staticfiles_storage.delete("site.css"); staticfiles_storage.save("site.css", open(source / "site.css", "rb"))
    list(staticfiles_storage.post_process({"site.css": (staticfiles_storage, "site.css")})); return staticfiles_storage.url("site.css")
a, b = collect("body { color: navy }"), collect("body { color: black }")
print("static:", a, "→", b, "| still there:", len(list(Path(settings.STATIC_ROOT).glob("site.*.css"))))
try: staticfiles_storage.url("logo.svg")
except ValueError as e: print("not collected:", type(e).__name__)
shutil.rmtree(settings.STATICFILES_DIRS[0]); shutil.rmtree(Path(settings.STATIC_ROOT).parent)

class Theatre(models.Model): host = models.TextField(unique=True)     # 2. tenants: without one there is an exception
tenant = ContextVar("tenant")
class NoTenant(Exception): pass
class TenantManager(models.Manager):
    def get_queryset(self):
        if tenant.get(None) is None: raise NoTenant(self.model.__name__)
        return super().get_queryset().filter(theatre=tenant.get())
class Show(models.Model):
    theatre, title = models.ForeignKey(Theatre, models.CASCADE), models.TextField()
    places = models.IntegerField(db_default=80)                       # 3. the default lies in the database
    objects, all_tenants = TenantManager(), models.Manager()
    class Meta: constraints = [models.UniqueConstraint(fields=["theatre", "title"], name="one_title_per_theatre")]
with connection.schema_editor() as editor:                          # creates the tables, without migrations
    for model in apps.get_models():
        if not model._meta.proxy: editor.create_model(model)
def health(get_response):                                             # above hosts, login and tenant
    def middleware(request):
        if request.path == "/live/": return HttpResponse("ok")
        if request.path == "/ready/":
            try:
                with connection.cursor() as c: c.execute("SELECT 1")
            except OperationalError: return HttpResponse("database", status=503)
            return HttpResponse("ok")
        return get_response(request)
    return middleware
def choose_tenant(get_response):
    def middleware(request):
        theatre = Theatre.objects.filter(host=request.get_host().partition(".")[0]).first()
        if theatre is None: return HttpResponse("unknown theatre", status=404)
        token = tenant.set(theatre)
        try: return get_response(request)
        finally: tenant.reset(token)
    return middleware
def shows(request): return JsonResponse(list(Show.objects.values_list("title", flat=True)), safe=False)
urlpatterns = [path("shows/", shows)]

leeds, york = Theatre.objects.create(host="leeds"), Theatre.objects.create(host="york")
for t, title in ((leeds, "Hamlet"), (york, "Hamlet"), (york, "Medea")): Show.all_tenants.create(theatre=t, title=title)
for host in ("leeds", "york", "bath"): r = Client().get("/shows/", headers={"host": f"{host}.lantern.example"}); print(f"{host}:", r.status_code, r.content.decode())
try: Show.objects.count()
except NoTenant as e: print("task without a tenant: NoTenant", e, "| on purpose:", Show.all_tenants.count())
with connection.cursor() as c: c.execute("INSERT INTO box_show (theatre_id, title) VALUES (%s, 'Faust')", [leeds.pk])   # v1 does not know “places”
print("row of the old version:", Show.all_tenants.values("title", "places").last())
def probe(): return [Client().get(p, headers={"host": "10.0.0.7"}).status_code for p in ("/live/", "/ready/")]
print("live, ready:", probe())
with mock.patch.object(connection, "cursor", side_effect=OperationalError): print("database away:", probe())`, out: `static: /static/site.7a97880cabe2.css → /static/site.8a68ffec370c.css | still there: 2
not collected: ValueError
leeds: 200 ["Hamlet"]
york: 200 ["Hamlet", "Medea"]
bath: 404 unknown theatre
task without a tenant: NoTenant Show | on purpose: 3
row of the old version: {'title': 'Faust', 'places': 80}
live, ready: [200, 200]
database away: [200, 503]
` },
  codes: [{ title: 'PYTHON', name: "two_versions.py", src: `# Two versions on one table: rename at once, or expand and contract; plus settings and numbers (standard library)
import sqlite3
def table(): db = sqlite3.connect(":memory:"); db.execute("CREATE TABLE booking (id INTEGER PRIMARY KEY, guest TEXT)"); db.execute("INSERT INTO booking (guest) VALUES ('old')"); return db
CODE = {                                                              # version: (columns written, column read)
    "v1": (["guest"], "guest"), "v2": (["guest", "name"], "coalesce(name, guest)"), "v3": (["guest", "name"], "name"), "v4": (["name"], "name"),
    "rename": (["name"], "name")}
def works(db, version):
    writes, reads = CODE[version]
    try:
        db.execute(f"INSERT INTO booking ({', '.join(writes)}) VALUES ({', '.join('?' * len(writes))})", ["ada"] * len(writes))
        names = [n for n, in db.execute(f"SELECT {reads} FROM booking")]; return "NULL read" if None in names else "ok"
    except sqlite3.OperationalError as e: return str(e)
def together(db, old, new): return " | ".join(f"{v}: {works(db, v)}" for v in (old, new))

db = table(); db.execute("ALTER TABLE booking RENAME COLUMN guest TO name"); print("renamed:", together(db, "v1", "rename"))
db = table(); print("expand and contract:")
def fill(size=1):
    n = 0
    while db.execute("UPDATE booking SET name = guest WHERE id IN (SELECT id FROM booking WHERE name IS NULL LIMIT ?)", (size,)).rowcount: n += 1
    return n
for sql, old, new in [("ALTER TABLE booking ADD COLUMN name TEXT", "v1", "v2"), ("fill", "v2", "v3"), (None, "v3", "v4"), ("ALTER TABLE booking DROP COLUMN guest", "v4", "v4")]:
    if sql == "fill": print("   filled in", fill(), "portions")
    elif sql: db.execute(sql)
    print("  ", together(db, old, new))

def flag(env, name): return env.get(name, "").lower() in ("1", "true", "yes")
def load(env):                                                        # collect all problems, then stop
    missing = [k for k in ("SECRET_KEY", "DATABASE_URL", "ALLOWED_HOSTS") if not env.get(k)]
    if missing: raise SystemExit(f"missing: {', '.join(missing)}")
    return {"DEBUG": flag(env, "DEBUG"), "ALLOWED_HOSTS": env["ALLOWED_HOSTS"].split(",")}
print("bool('False') =", bool("False"), "| flag:", flag({"DEBUG": "False"}, "DEBUG"))
try: load({"SECRET_KEY": "x"})
except SystemExit as e: print("no start:", e)

def busy(rate, seconds): return rate * seconds
def connections(servers, workers, threads, extra=0, deploying=False): return servers * workers * threads * (2 if deploying else 1) + extra
print("at the same time:", busy(40, .15), "| connections:", connections(3, 4, 4, 10), "during deployment", connections(3, 4, 4, 10, True), "of 100")`, out: `renamed: v1: table booking has no column named guest | rename: ok
expand and contract:
   v1: ok | v2: ok
   filled in 2 portions
   v2: ok | v3: ok
   v3: ok | v4: ok
   v4: ok | v4: ok
bool('False') = True | flag: False
no start: missing: DATABASE_URL, ALLOWED_HOSTS
at the same time: 6.0 | connections: 58 during deployment 106 of 100
` }, { title: 'PYTHON', name: "production.py", norun: true, src: `# config/settings/production.py
from .base import *
DEBUG = False
SECRET_KEY = os.environ["SECRET_KEY"]                                 # no start without it
DATABASES = {"default": {"ENGINE": "django.db.backends.postgresql", "NAME": "lantern", "HOST": os.environ["DB_HOST"],
    "USER": os.environ["DB_USER"], "PASSWORD": os.environ["DB_PASSWORD"], "CONN_HEALTH_CHECKS": True,
    "OPTIONS": {"pool": {"min_size": 2, "max_size": 8, "timeout": 5}}}}
STORAGES = {"default": {"BACKEND": "storages.backends.s3.S3Storage"},
            "staticfiles": {"BACKEND": "whitenoise.storage.CompressedManifestStaticFilesStorage"}}
LOGGING = {"version": 1, "disable_existing_loggers": False, "handlers": {"console": {"class": "logging.StreamHandler"}},
           "root": {"handlers": ["console"], "level": "INFO"}}        # to stdout, the platform collects it

# box_office/migrations/0012_index.py: writing goes on meanwhile
class Migration(migrations.Migration):
    atomic = False
    dependencies = [("box_office", "0011_booking_customer_name")]
    operations = [AddIndexConcurrently("booking", models.Index(fields=["theatre", "created"], name="booking_theatre_created"))]

# box_office/management/commands/fill_names.py: old rows in portions
while True:
    pks = list(Booking.objects.filter(customer_name=None).values_list("pk", flat=True)[:1000])
    if not pks: break
    Booking.objects.filter(pk__in=pks, customer_name=None).update(customer_name=F("guest"))
    time.sleep(0.1)                                                   # leave the others some room

# Dockerfile
# RUN SECRET_KEY=build python manage.py collectstatic --noinput
# CMD ["gunicorn", "config.wsgi", "--bind", "0.0.0.0:8000", "--workers", "4", "--threads", "4", "--timeout", "30", "--graceful-timeout", "25"]

# deploy.sh
# python manage.py check --deploy --fail-level WARNING
# PGOPTIONS="-c lock_timeout=2s" python manage.py migrate --noinput    # once, not in each container
# start new → wait for /ready/ → SIGTERM to the old ones → restart the task workers

# second wall in PostgreSQL
# ALTER TABLE box_office_show ENABLE ROW LEVEL SECURITY;
# CREATE POLICY own_rows ON box_office_show USING (theatre_id = current_setting('app.theatre')::bigint);` }],
  quiz: [["Redis hangs for ten seconds, and afterwards all servers have been restarted. What was wrong?",["The liveness check asked Redis","There were too few workers","Redis had no password"],0,"Liveness asks only whether the process itself is alive. Neighbours belong, if at all, in readiness."],["You want to rename a column without downtime. What comes first?",["RenameField, then the new code","A new column that may be empty, then code that writes both","The new code, then RenameField"],1,"Expand, then contract. Or leave the name in the table with db_column."],["A task calls Show.objects.all(), and no tenant is set. What should happen?",["It returns all shows","It returns an empty list","An exception"],2,"Everything would be a leak, and an empty list would hide the mistake."]],
  cheat: ["Settings: `base`, `local`, `test`, `production`; secrets by `os.environ[\"…\"]`; `DEBUG` is off unless switched on; `bool(\"False\")` is `True`.","Static files: `collectstatic` while building, manifest storage, WhiteNoise or CDN. Uploads: object store, own domain.","Workers: rate × duration + reserve. `gunicorn --workers 4 --threads 4 --timeout 30 --max-requests 1000`.","Connections: servers × workers × threads × 2 (deployment) + tasks < limit. Pool: `\"OPTIONS\": {\"pool\": True}`, or PgBouncer.","`/live/` asks nobody; `/ready/` asks the database. Both right at the top of the middleware.","Column: add (may be empty or `db_default`) → write both → fill in portions → read new → stop writing old → delete.","Locks: `lock_timeout`, `AddIndexConcurrently` with `atomic = False`, constraint NOT VALID then validate. Read `sqlmigrate`.","Tenant: `ContextVar` + manager that raises, tenant in constraints, indexes, cache keys, tasks; second wall: row-level security."],
}),
/* == end django-deployment == */
/* == drf-auth-permissions == */
'drf-auth-permissions': lesson({
  min: 36,
  learn: ["Separate who is asking from what they may do, and place both in DRF","Choose between session, token and JWT for a given client","Store tokens so that a stolen database is worth little","Write permissions for tables and objects, and combine them","Close the gap that object permissions leave in lists","Explain why the same mistake gives 401 once and 403 another time"],
  met: ["Input", "Operation", "Result"],
  boxes: [["cred","Credentials","lock","cookie, token, JWT"],["auth","Authentication","user","sets request.user"],["perm","Permission","shield","True or False"],["rows","Queryset","filter","which rows exist"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Three clients", h: "Who is calling the API?", 
      p: ["Three kinds of callers want into the API of the Lantern Theatre. The website, in the same browser in which Ada is logged in. The app on her phone, which knows no page for the login. And the till of a partner, a program without any person behind it. Each brings different proof: the browser its session cookie, the app a token, the partner a key that somebody once gave them.",
          "DRF separates two questions strictly. **Authentication**: who is it? It reads the proof and sets `request.user` and `request.auth`. **Permission**: may they? It says yes or no, and never asks where the user came from. So the same view can serve all three, and a new way to log in changes not a single rule. In this lesson we go through both, and at the end look at the most frequent gap: the list that shows everything although each object is protected."],
      c: ["key","Authentication says who, permission says whether. Two lists of classes, independent of each other."], on: ["cred"], o: {"mem":{"l":"Three clients","c":["browser, app, partner","cookie, token, key","request.user and request.auth"],"hl":[2]}},
      f: [["cred","mem","good","cookie, token, key"]], note: "authentication_classes = [...]; permission_classes = [...]", m: ["browser, app, partner","cookie, token, key","request.user and request.auth"] },
    { tag: "THEORY", n: "Authentication classes", h: "What does an authenticator return?", 
      p: ["Each class has a method `authenticate(self, request)` with three possible results. A pair `(user, auth)`: recognised, stop searching. `None`: “that is not my kind of proof”, ask the next one. An exception `AuthenticationFailed`: the proof is of my kind, but **wrong**, end at once. The difference between the last two matters: if a wrong token gives only `None`, the caller goes on as a stranger, and public pages answer as if everything were fine.",
          "The search runs lazily, but before the permissions at the latest. If nobody recognises the caller, `request.user` is an `AnonymousUser` and `request.auth` is `None`. In `auth` goes what belongs to the proof and not to the person: the token with its rights, its expiry date, the device. Later a permission can look there: this token may only read, although Ada herself may do more."],
      c: ["key","A pair, `None` or `AuthenticationFailed`. Wrong proof must never count as “no proof”."], on: ["auth"], o: {"mem":{"l":"Authentication classes","c":["Authorization: Bearer nix","AppToken: known scheme, unknown token","AuthenticationFailed → 401"],"hl":[2]}},
      f: [["auth","mem","good","AppToken: known scheme, unknown token"]], note: "def authenticate(self, request): return (user, token)   # or None, or raise AuthenticationFailed(…)", m: ["Authorization: Bearer nix","AppToken: known scheme, unknown token","AuthenticationFailed → 401"] },
    { tag: "CONCEPT", n: "Session", h: "What does the website take?", 
      p: ["`SessionAuthentication` uses the login of Django: the cookie `sessionid`, and nothing else is needed. If your front end runs under the same domain, this is the simplest and safest way. Nothing lies in `localStorage`, where a script that got in could read it, a logout works at once, and there is no refreshing of tokens.",
          "Because the browser sends the cookie along by itself, the CSRF check belongs to it. DRF views are exempt from the middleware, but `SessionAuthentication` makes up for it: for a logged-in user each `POST`, `PUT`, `PATCH` and `DELETE` needs the header `X-CSRFToken`. Otherwise you read “CSRF Failed” with status 403, and many then switch off the session or the check. Send the header instead. By the way: for an **anonymous** request it is not checked, so a login view of your own with DRF needs `@csrf_protect`."],
      c: ["key","Same domain: take the session. In return each change needs `X-CSRFToken`."], on: ["cred"], o: {"mem":{"l":"Session","c":["PATCH /bookings/1/ with a cookie, without the header","“CSRF Failed: CSRF cookie not set.”","403"],"hl":[2]}},
      f: [["cred","mem","good","“CSRF Failed: CSRF cookie not set.”"]], note: "fetch(\"/bookings/1/\", {method: \"PATCH\", headers: {\"X-CSRFToken\": token}, credentials: \"same-origin\"})", m: ["PATCH /bookings/1/ with a cookie, without the header","“CSRF Failed: CSRF cookie not set.”","403"] },
    { tag: "THEORY", n: "Tokens", h: "What is wrong with the built-in one?", 
      p: ["A token is a long random text that the client sends in the header: `Authorization: Token 9944b…`. The server looks it up in a table and finds the user. That costs one query, but you can delete the row, and the token is worthless **at once**. `rest_framework.authtoken` brings a simple version: 40 characters, exactly one per user, without an expiry date, and stored in plain text.",
          "For a prototype that is enough, in operation not. Whoever reads the database, a backup or a log of queries has all tokens. If the phone is lost, logging out one device logs out all. Better write a small model of your own, or take `django-rest-knox`: store only the **SHA-256 hash**, several tokens per user with name, right and expiry, and show the token exactly once. A slow password hash is not needed: 32 random bytes cannot be guessed, unlike “hamlet1”."],
      c: ["key","Store the hash of the token, several per user, with expiry and right."], on: ["cred"], o: {"mem":{"l":"Tokens","c":["secrets.token_urlsafe(32) → client, sha256(token) → table","table stolen","hashes, no usable token"],"hl":[2]}},
      f: [["cred","mem","good","table stolen"]], note: "Key.objects.create(user=user, digest=sha256(raw.encode()).hexdigest(), scope=\"read\", expires=…)", m: ["secrets.token_urlsafe(32) → client, sha256(token) → table","table stolen","hashes, no usable token"] },
    { tag: "TRADE-OFF", n: "JWT", h: "When is a signed token worth it?", 
      p: ["A **JWT** contains the user id and an expiry date, signed by the server. For checking, the key is enough, no query. That is its advantage, and it counts when **other** services check it that cannot reach your database. Within one Django project you load the user anyway, so the saved query is not saved. In return you cannot call it back: who is blocked may continue until the token expires.",
          "The usual package is `djangorestframework-simplejwt`: an access token for 5 minutes and a refresh token for 1 day, those are its defaults. With `ROTATE_REFRESH_TOKENS` and the blacklist app each refresh token holds only once. But then you have a table again. So ask first: is there really a second service that checks? If not, an opaque token is simpler and can be withdrawn. If yes, sign with RS256 or EdDSA, so that the other service gets only the public key."],
      c: ["key","JWT pays off when others check it without your database. Its price: no withdrawal until it expires."], on: ["cred"], o: {"mem":{"l":"JWT","c":["Ada is blocked at 10:00, token valid until 10:05","signature right, not expired","five more minutes of access"],"hl":[2]}},
      f: [["cred","mem","good","signature right, not expired"]], note: "SIMPLE_JWT = {\"ACCESS_TOKEN_LIFETIME\": timedelta(minutes=5), \"ROTATE_REFRESH_TOKENS\": True, \"BLACKLIST_AFTER_ROTATION\": True}", m: ["Ada is blocked at 10:00, token valid until 10:05","signature right, not expired","five more minutes of access"], hub: [["rest","jwt"],["fast","oauth2-password-jwt"]] },
    { tag: "THEORY", n: "Permission classes", h: "When is which method asked?", 
      p: ["A permission has two methods. `has_permission(self, request, view)` runs **before** the view, for every request. `has_object_permission(self, request, view, obj)` runs only when somebody calls `check_object_permissions`, and that is done by `get_object()`. All classes in the list must agree. Ready ones are `IsAuthenticated`, `IsAdminUser` (it means `is_staff`), `IsAuthenticatedOrReadOnly`, and `DjangoModelPermissions`, which translates `POST` into `add`, `PATCH` into `change`, `DELETE` into `delete`.",
          "Your own are short: `def has_object_permission(self, request, view, obj): return obj.customer_id == request.user.pk`. Set `message`, and the client learns the reason. Note that `DjangoModelPermissions` asks no right for `GET`: everybody who is logged in may read. If you want the `view` right, make a subclass and extend `perms_map`. And in a function view or an `APIView` that fetches the object itself nobody asks the second method, unless you do it."],
      c: ["key","`has_permission` for each request, `has_object_permission` only through `get_object()`."], on: ["perm"], o: {"mem":{"l":"Permission classes","c":["APIView with Booking.objects.get(pk=pk)","IsOwner.has_object_permission is never called","foreign booking: 200"],"hl":[2]}},
      f: [["perm","mem","good","IsOwner.has_object_permission is never called"]], note: "self.check_object_permissions(request, booking)   # if you fetched the object yourself", m: ["APIView with Booking.objects.get(pk=pk)","IsOwner.has_object_permission is never called","foreign booking: 200"] },
    { tag: "PROBLEM", n: "The open list", h: "Why does Ada see Ben’s bookings?", 
      p: ["`permission_classes = [IsAuthenticated, IsOwner]`, and `GET /bookings/2/` gives 403 for a foreign booking. Test green, everybody content. Then somebody calls `GET /bookings/`, and there stand all bookings of all customers. For a list there is no `get_object()`, so nobody asks for object rights, and DRF cannot do it either: checking 100,000 objects one by one in Python would be far too slow.",
          "Therefore the queryset is the real protection: `get_queryset()` returns only `Booking.objects.filter(customer=self.request.user)`. Then the list is right, the detail page too, the filters, the count, and each `@action`. The foreign booking gives 404 instead of 403, and so does not reveal that it exists. The object permission stays for finer rules: the owner may read, but cancel only until the evening before. And do not forget the way in: `show` or `customer` in the data must be limited as well."],
      c: ["warn","Object permissions do not hold for lists. `get_queryset()` must limit the rows."], bad: ["rows"], o: {"mem":{"l":"The open list","c":["GET /bookings/ with IsOwner","has_object_permission is not asked","[1, 2], also Ben’s"],"hl":[2]}},
      f: [["rows","mem","bad","has_object_permission is not asked"]], note: "def get_queryset(self): return Booking.objects.filter(customer=self.request.user)", m: ["GET /bookings/ with IsOwner","has_object_permission is not asked","[1, 2], also Ben’s"], hub: [["rest","owasp-api"]] },
    { tag: "CONCEPT", n: "Rights per action", h: "Who may read, who may write?", 
      p: ["Often reading is public and writing is not. `get_permissions(self)` returns the objects for the current action: `if self.action in (\"list\", \"retrieve\"): return [AllowAny()]`, otherwise `[IsBoxOffice()]`. For an `@action` it stands directly in the decorator. Write it so that the **default** is the strict one: list what is open and lock everything else, not the other way round, for a new action is easily forgotten.",
          "Permissions can be combined: `IsAuthenticated & (IsOwner | IsBoxOffice)`, with `~` for the opposite. This is easy to read, but has two traps. Your own `message` is lost, and the client reads only the general sentence. And with `|` both questions belong together: `IsOwner` without a `has_permission` of its own says “yes” to the first one, and only on the object does it decide. For a list it therefore means: everybody. For complicated rules write one class with a clear `if`."],
      c: ["key","List the open actions, lock the rest. Combine with `&`, `|`, `~`, but keep it short."], on: ["perm"], o: {"mem":{"l":"Rights per action","c":["IsOwner OR IsBoxOffice on a list","IsOwner.has_permission is True by default","everybody gets through"],"hl":[2]}},
      f: [["perm","mem","good","IsOwner.has_permission is True by default"]], note: "def get_permissions(self): return [AllowAny()] if self.action in (\"list\", \"retrieve\") else [IsBoxOffice()]", m: ["IsOwner OR IsBoxOffice on a list","IsOwner.has_permission is True by default","everybody gets through"] },
    { tag: "PROBLEM", n: "401 or 403", h: "Why does the app not show the login?", 
      p: ["The app opens its login page at 401. But the API answers 403, although nobody is logged in, and the app shows “forbidden”. The reason: 401 must, according to the HTTP standard, carry a header `WWW-Authenticate` that says **how** to log in. DRF asks the **first** class in `authentication_classes` for it, by `authenticate_header()`. `SessionAuthentication` has none, for there is no such scheme for cookies, and so DRF turns 401 into 403.",
          "Put the token class first, and give your own class the method `authenticate_header(self, request)`, which returns `\"Bearer\"`. Then: no proof or a wrong one, 401; known, but not permitted, 403; not one of your rows, 404. Clients can work with that: at 401 fetch a new token or show the login, at 403 show a message and do **not** repeat. Hold these three in a test, since a change of the order alters them silently."],
      c: ["warn","The first class decides between 401 and 403. Without `authenticate_header` there is no 401."], bad: ["auth"], o: {"mem":{"l":"401 or 403","c":["[SessionAuthentication, AppToken] without login","first class has no scheme","403 instead of 401"],"hl":[2]}},
      f: [["auth","mem","bad","first class has no scheme"]], note: "def authenticate_header(self, request): return \"Bearer\"", m: ["[SessionAuthentication, AppToken] without login","first class has no scheme","403 instead of 401"], hub: [["rest","client-errors"]] },
    { tag: "CONCEPT", n: "What a token may do", h: "Must the till be able to do everything?", 
      p: ["The partner’s till only books seats. If its key is stolen, it should not be able to read customer data. So give a key **scopes**: `bookings:create`, `shows:read`. The authenticator puts the key into `request.auth`, and a permission checks it: `view.required_scope in request.auth.scopes`. What counts is the intersection: Ada must have the right, **and** the token must have it. A token can never do more than its owner.",
          "For programs create a user of their own, without a password and without staff status, and give it a group. Then you see in the history who it was, and can block it without hitting a person. Give each key a name (“till north”), the time of the last use, an expiry date and a visible beginning, such as `lt_live_7kQ…`. By this beginning people find the key in the list, and scanners for secrets find it in a public repository."],
      c: ["key","Rights of the owner **and** of the token. A key of its own for each program, with name and expiry."], on: ["perm"], o: {"mem":{"l":"What a token may do","c":["key “till north” with bookings:create","GET /customers/","403, although the user may"],"hl":[2]}},
      f: [["perm","mem","good","GET /customers/"]], note: "return view.required_scope in getattr(request.auth, \"scopes\", ())", m: ["key “till north” with bookings:create","GET /customers/","403, although the user may"], hub: [["rest","api-keys"],["fast","scopes-refresh"]] },
    { tag: "CASE", n: "Handing out and taking back", h: "What belongs to a login for the app?", 
      p: ["The app sends e-mail and password to `POST /auth/login/`. This view is open (`AllowAny`), so it needs a throttle of its own, by address **and** by account, otherwise it is an invitation to guess. Inside it calls `authenticate()`, the function from the first lesson, so blocked accounts and all backends are respected. Then it makes a token for this device, stores the hash, and returns the text once.",
          "Logout deletes this one row, “log out everywhere” all rows of the user, and a new password should do the same: tokens do not contain the hash of the password as sessions do, so they survive the change unless you delete them. On the phone the token belongs into the key store of the system, not into a file. In a browser take the session, or an `HttpOnly` cookie; whatever a script can read, a foreign script can read too. And never write the header `Authorization` into the log."],
      c: ["key","The login gets a throttle, a token per device, and a new password deletes all tokens."], on: ["auth"], o: {"mem":{"l":"Handing out and taking back","c":["password changed after a theft","sessions end by themselves, tokens do not","Key.objects.filter(user=user).delete()"],"hl":[2]}},
      f: [["auth","mem","good","sessions end by themselves, tokens do not"]], note: "throttle_classes = [LoginByAddress, LoginByAccount]; permission_classes = [AllowAny]", m: ["password changed after a theft","sessions end by themselves, tokens do not","Key.objects.filter(user=user).delete()"] },
    { tag: "CONCEPT", n: "A table of rights", h: "How do you test all this?", 
      p: ["Rights go wrong silently: too much is permitted, and nobody complains. Therefore write a table: down the side the callers (nobody, Ben, Ada, box office, read-only token), across the top the actions (list, read own, read foreign, change, delete), and in each field the expected status. A test goes through it with `subTest`. The table is at the same time the documentation that somebody from outside can read and check.",
          "Use `force_authenticate(user=…, token=…)` for the many cases, since it skips the authentication. In addition test each authentication class two or three times **genuinely**, with a header: right, wrong, expired, blocked account. And add one general test over all routes: without a login each address answers 401, except those on a short list. This one catches the forgotten `permission_classes` in the new view, and it will do so more often than you think."],
      c: ["key","Callers × actions = expected status. And one test: everything is locked without a login."], on: ["perm"], o: {"mem":{"l":"A table of rights","c":["5 callers × 5 actions","25 numbers in a table","one loop, 25 checks"],"hl":[2]}},
      f: [["perm","mem","good","25 numbers in a table"]], note: "for (who, method, url), expected in TABLE.items(): with self.subTest(who=who, url=url): …", m: ["5 callers × 5 actions","25 numbers in a table","one loop, 25 checks"] },
    { tag: "RECAP", n: "Two questions", h: "What do you take along?", 
      p: ["Authentication answers who, with a pair, `None` or an exception; permission answers whether, before the view and on the object. The website takes the session with its CSRF check, apps and programs take tokens of which you store only the hash, and JWT is for other services that cannot ask you. The queryset limits rows, for the list too. The first class decides whether there is a 401. And a table of tests holds all of it.",
          "“How would you secure this API?” is a favourite question in interviews. Go through it in this order: which clients, which proof for each, how it is withdrawn, which rights, which rows, which limits, and how you test it. Say **why** no JWT if there is only one server; that shows more judgement than a list of libraries. The next lesson turns to speed: caching, and with it the danger of showing Ada’s page to Ben."],
      c: ["key","Who, whether, which rows. A proof you can withdraw, and a test for each field of the table."], on: ["auth"], o: {"mem":{"l":"Two questions","c":["no proof · known, not permitted · foreign row","401 · 403 · 404","login · message · “not found”"],"hl":[2]}},
      f: [["auth","mem","good","401 · 403 · 404"]], note: "permission_classes = [IsAuthenticated]; def get_queryset(self): return self.request.user.bookings.all()", m: ["no proof · known, not permitted · foreign row","401 · 403 · 404","login · message · “not found”"],
      table: [["Client","Proof","Pay attention"],["website, same domain","session cookie","X-CSRFToken for changes"],["app on the phone","opaque token","hash in the table, one per device"],["program of a partner","API key with scopes","user of its own, expiry"],["other services check it","JWT, asymmetric","short life, no withdrawal"],["“may they at all?”","has_permission","default IsAuthenticated"],["“this object?”","has_object_permission","only through get_object()"],["“which rows?”","get_queryset","the only protection for lists"]] },
  ],
  code: { title: 'PYTHON', name: "three_answers.py", lib: "Django REST framework 3.18", src: `# Tokens with a hash and a scope, owner rights, the open list, and 401 / 403 / 404
import logging, secrets
from hashlib import sha256
import django
from django.apps import AppConfig
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
C = "django.contrib."
settings.configure(SECRET_KEY="x" * 50, ROOT_URLCONF=__name__, ALLOWED_HOSTS=["*"], USE_TZ=True,
    DATABASES={"default": {"ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}},
    INSTALLED_APPS=[C + "contenttypes", C + "auth", C + "sessions", f"{__name__}.Box", "rest_framework"],
    MIDDLEWARE=[C + "sessions.middleware.SessionMiddleware", C + "auth.middleware.AuthenticationMiddleware"],
    REST_FRAMEWORK={"DEFAULT_RENDERER_CLASSES": ["rest_framework.renderers.JSONRenderer"]})
django.setup(); logging.disable()
from django.contrib.auth.models import User
from django.core.management import call_command
from django.db import connection, models
from rest_framework import permissions, serializers, viewsets
from rest_framework.authentication import BaseAuthentication, SessionAuthentication, get_authorization_header
from rest_framework.exceptions import AuthenticationFailed
from rest_framework.routers import SimpleRouter
from rest_framework.test import APIClient

class Key(models.Model):
    user, scope = models.ForeignKey(User, on_delete=models.CASCADE), models.CharField(max_length=9)
    digest = models.CharField(max_length=64, unique=True)
class Booking(models.Model):
    customer, name = models.ForeignKey(User, on_delete=models.CASCADE), models.CharField(max_length=20)
call_command("migrate", verbosity=0)
with connection.schema_editor() as editor: editor.create_model(Key); editor.create_model(Booking)

class AppToken(BaseAuthentication):
    def authenticate(self, request):
        scheme, _, raw = get_authorization_header(request).partition(b" ")
        if scheme.lower() != b"bearer": return None                   # not my kind: ask the next class
        key = Key.objects.select_related("user").filter(digest=sha256(raw).hexdigest(), user__is_active=True).first()
        if key is None: raise AuthenticationFailed("Invalid token.")  # my kind, but wrong: stop
        return key.user, key
    def authenticate_header(self, request): return "Bearer"
class ScopeAllows(permissions.BasePermission):
    message = "This token may only read."
    def has_permission(self, request, view): return request.method in permissions.SAFE_METHODS or getattr(request.auth, "scope", "write") == "write"
class IsOwner(permissions.BasePermission):
    message = "This booking belongs to somebody else."
    def has_object_permission(self, request, view, obj): return obj.customer_id == request.user.pk
class BookingSerializer(serializers.ModelSerializer):
    class Meta: model, fields = Booking, ["id", "name"]
class BookingViewSet(viewsets.ModelViewSet):
    authentication_classes = [AppToken, SessionAuthentication]
    permission_classes = [permissions.IsAuthenticated, ScopeAllows, IsOwner]
    queryset, serializer_class = Booking.objects.order_by("id"), BookingSerializer
router = SimpleRouter(); router.register("bookings", BookingViewSet); urlpatterns = router.urls

ada, ben = (User.objects.create_user(n) for n in ("ada", "ben"))
for user in (ada, ben): Booking.objects.create(customer=user, name=user.username)
def new_key(user, scope):
    raw = secrets.token_urlsafe(32)
    Key.objects.create(user=user, scope=scope, digest=sha256(raw.encode()).hexdigest()); return raw
write, read = new_key(ada, "write"), new_key(ada, "read")
print("in the table:", len(Key.objects.first().digest), "characters, the token itself:", Key.objects.filter(digest=write).exists())

def call(title, method, url, token=None, client=None):
    headers = {"authorization": f"Bearer {token}"} if token else {}
    r = getattr(client or APIClient(), method)(url, {"name": "new"}, format="json", headers=headers)
    data = [b["name"] for b in r.data] if isinstance(r.data, list) else r.data
    print(f"{title}: {r.status_code}", data.get("detail", data) if isinstance(data, dict) else data)
call("no token", "get", "/bookings/1/")
call("wrong token", "get", "/bookings/1/", "nix")
call("own booking", "get", "/bookings/1/", write)
call("change, read-only token", "patch", "/bookings/1/", read)
call("foreign booking", "get", "/bookings/2/", write)
call("the list", "get", "/bookings/", write)
BookingViewSet.get_queryset = lambda self: Booking.objects.filter(customer=self.request.user).order_by("id")
call("list, own rows", "get", "/bookings/", write)
call("foreign, own rows", "get", "/bookings/2/", write)
browser = APIClient(enforce_csrf_checks=True); browser.force_login(ada)
call("session, change", "patch", "/bookings/1/", client=browser)
BookingViewSet.authentication_classes = [SessionAuthentication, AppToken]
call("no token, session first", "get", "/bookings/1/")
ada.is_active = False; ada.save(); call("blocked", "get", "/bookings/1/", write)`, out: `in the table: 64 characters, the token itself: False
no token: 401 Authentication credentials were not provided.
wrong token: 401 Invalid token.
own booking: 200 {'id': 1, 'name': 'ada'}
change, read-only token: 403 This token may only read.
foreign booking: 403 This booking belongs to somebody else.
the list: 200 ['ada', 'ben']
list, own rows: 200 ['ada']
foreign, own rows: 404 No Booking matches the given query.
session, change: 403 CSRF Failed: CSRF cookie not set.
no token, session first: 403 Authentication credentials were not provided.
blocked: 403 Invalid token.
` },
  codes: [{ title: 'PYTHON', name: "mini_access.py", src: `# Authenticators in a row, permissions that combine with & and |, a table of rights (standard library)
import base64, hashlib, hmac, json

class Failed(Exception): pass
class Permission:
    def has(self, req): return True
    def has_object(self, req, obj): return True
    def __and__(self, other): return Both(self, other)
    def __or__(self, other): return Either(self, other)
class Both(Permission):
    def __init__(self, a, b): self.a, self.b = a, b
    def has(self, req): return self.a.has(req) and self.b.has(req)
    def has_object(self, req, obj): return self.a.has_object(req, obj) and self.b.has_object(req, obj)
class Either(Both):
    def has(self, req): return self.a.has(req) or self.b.has(req)
    def has_object(self, req, obj): return any(p.has(req) and p.has_object(req, obj) for p in (self.a, self.b))
class LoggedIn(Permission):
    def has(self, req): return req["user"] is not None
class Owner(Permission):
    def has_object(self, req, obj): return obj["owner"] == req["user"]
class Office(Permission):
    def has(self, req): return req["user"] == "office"

def b64(data): return base64.urlsafe_b64encode(data).rstrip(b"=").decode()
def sign(text, key=b"secret"): return b64(hmac.new(key, text.encode(), hashlib.sha256).digest())
def make_jwt(user, expires):
    text = ".".join(b64(json.dumps(part).encode()) for part in ({"alg": "HS256"}, {"sub": user, "exp": expires}))
    return f"{text}.{sign(text)}"
def jwt_user(req):
    scheme, _, token = req["header"].partition(" ")
    if scheme != "Bearer": return None
    text, _, signature = token.rpartition(".")
    if not hmac.compare_digest(sign(text), signature): raise Failed("signature")
    body = text.split(".")[1]; data = json.loads(base64.urlsafe_b64decode(body + "=" * (-len(body) % 4)))
    if data["exp"] <= req["now"]: raise Failed("expired")
    return data["sub"]
keys = {hashlib.sha256(b"k-1").hexdigest(): "office"}                 # only hashes in the table
def key_user(req):
    scheme, _, key = req["header"].partition(" ")
    if scheme != "Key": return None
    if (user := keys.get(hashlib.sha256(key.encode()).hexdigest())) is None: raise Failed("unknown key")
    return user

rows = {1: {"id": 1, "owner": "ada"}, 2: {"id": 2, "owner": "ben"}}
def view(header, pk=None, now=0, rule=LoggedIn() & (Owner() | Office())):
    req = {"header": header, "now": now, "user": None}
    try: req["user"] = next((u for f in (jwt_user, key_user) if (u := f(req))), None)
    except Failed as e: return f"401 {e}"
    if not rule.has(req): return 403 if req["user"] else "401 who?"
    if pk is None: return [r["id"] for r in rows.values()]            # nobody asks for the objects here
    return 200 if rule.has_object(req, rows[pk]) else 403
ada = "Bearer " + make_jwt("ada", 300)
forged = "Bearer " + ".".join([ada.split(".")[0][7:], b64(b'{"sub": "office", "exp": 999}'), ada.split(".")[2]])
print("nobody:", view(""), "| wrong key:", view("Key k-9"))
print("ada:", view(ada, 1), view(ada, 2), "| office:", view("Key k-1", 1), view("Key k-1", 2))
print("after 301 seconds:", view(ada, 1, now=301), "| changed content:", view(forged, 1))
print("the list for ada:", view(ada))
TABLE = {("", 1): "401 who?", (ada, 1): 200, (ada, 2): 403, ("Key k-1", 2): 200}
print("table:", all(view(*case) == expected for case, expected in TABLE.items()))
del keys[hashlib.sha256(b"k-1").hexdigest()]
print("withdrawn at once:", view("Key k-1", 1), "| the JWT lives on:", view(ada, 1, now=299))`, out: `nobody: 401 who? | wrong key: 401 unknown key
ada: 200 403 | office: 200 200
after 301 seconds: 401 expired | changed content: 401 signature
the list for ada: [1, 2]
table: True
withdrawn at once: 401 unknown key | the JWT lives on: 200
` }, { title: 'PYTHON', name: "access.py", norun: true, src: `# accounts/models.py
class ApiKey(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="keys")
    name = models.CharField(max_length=50)                             # "Ada's phone", "till north"
    prefix = models.CharField(max_length=12)                           # lt_live_7kQ…, to find it again
    digest = models.CharField(max_length=64, unique=True)
    scopes = models.JSONField(default=list)
    expires = models.DateTimeField()
    last_used = models.DateTimeField(null=True)

    @classmethod
    def issue(cls, user, name, scopes, days=90):
        raw = "lt_live_" + secrets.token_urlsafe(32)
        cls.objects.create(user=user, name=name, scopes=scopes, prefix=raw[:12],
                           digest=sha256(raw.encode()).hexdigest(), expires=timezone.now() + timedelta(days=days))
        return raw                                                     # shown once, never stored

# box_office/permissions.py
class HasScope(BasePermission):
    def has_permission(self, request, view):
        if request.auth is None: return True                           # session: the rights of the person count
        return view.required_scopes.get(view.action) in request.auth.scopes

class CanCancel(BasePermission):
    message = "Cancelling is possible until the evening before."
    def has_object_permission(self, request, view, booking):
        return booking.show.starts.date() > timezone.localdate()

# box_office/views.py
class BookingViewSet(CreateModelMixin, ListModelMixin, RetrieveModelMixin, GenericViewSet):
    authentication_classes = [ApiKeyAuthentication, SessionAuthentication]     # the first one gives the 401
    permission_classes = [IsAuthenticated, HasScope]
    required_scopes = {"list": "bookings:read", "retrieve": "bookings:read", "create": "bookings:create"}
    def get_queryset(self):
        return Booking.objects.filter(customer=self.request.user)      # list, detail and actions

# JWT, if other services check the token: pip install djangorestframework-simplejwt
SIMPLE_JWT = {
    "ACCESS_TOKEN_LIFETIME": timedelta(minutes=5), "REFRESH_TOKEN_LIFETIME": timedelta(days=1),
    "ROTATE_REFRESH_TOKENS": True, "BLACKLIST_AFTER_ROTATION": True,   # needs the app token_blacklist
    "ALGORITHM": "RS256", "SIGNING_KEY": PRIVATE_KEY, "VERIFYING_KEY": PUBLIC_KEY, "AUDIENCE": "lantern-api"}` }],
  quiz: [["GET /bookings/2/ gives 403 for Ada, but GET /bookings/ shows her all bookings. Why?",["IsAuthenticated is missing","Object permissions are only asked in get_object(), not for lists","The serializer is wrong"],1,"The rows must be limited in get_queryset()."],["Without a login the API answers 403 instead of 401. What do you check?",["Whether the first authentication class has an authenticate_header()","Whether ALLOWED_HOSTS is right","Whether the token has expired"],0,"SessionAuthentication has none. Put the token class first."],["Which advantage of a JWT is lost if only one Django project checks it?",["It is signed","It saves the query, but the user is loaded anyway","It has an expiry date"],1,"In return withdrawing it is difficult. An opaque token is then simpler."]],
  cheat: ["Authenticator: returns `(user, auth)`, `None` (not my kind) or raises `AuthenticationFailed`. `authenticate_header()` makes 401 possible.","Website: `SessionAuthentication` + `X-CSRFToken`. App, partner: opaque token, only `sha256` in the table, name, scopes, expiry.","JWT only if others check without your database: 5 minutes, refresh with rotation, asymmetric key. No withdrawal.","`has_permission` for each request, `has_object_permission` only by `get_object()` or `check_object_permissions()`.","Lists: `get_queryset()` limits the rows. Foreign ones then give 404.","Combine: `IsAuthenticated & (IsOwner | IsOffice)`; `message` is lost, and `IsOwner` alone lets lists through.","401: who are you? 403: known, not permitted. 404: does not exist for you.","Login view: throttle by address and account. A new password deletes all tokens. Table of callers × actions as a test."],
}),
/* == end drf-auth-permissions == */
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
def pbkdf2(password, salt, rounds):                                   # one block of hashlib.pbkdf2_hmac, by hand
    u = hmac.digest(password, salt + b"\\0\\0\\0\\1", "sha256"); t = int.from_bytes(u)
    for _ in range(rounds - 1): u = hmac.digest(password, u, "sha256"); t ^= int.from_bytes(u)
    return t.to_bytes(32)
def make(password, rounds=None, salt=None):
    rounds, salt = rounds or ROUNDS, salt or secrets.token_hex(8)
    return f"pbkdf2\${rounds}\${salt}\${pbkdf2(password.encode(), salt.encode(), rounds).hex()}"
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
/* == django-testing == */
'django-testing': lesson({
  min: 36,
  learn: ["Say what TestCase does with transactions, and when you need TransactionTestCase","Test code in on_commit, mails, tasks and time without waiting","Build data with factories that show only what matters","Hold the number of queries, so that an N+1 never comes back","Write the same tests with pytest-django and its fixtures","Keep a suite fast and free of tests that fail now and then"],
  met: ["Input", "Operation", "Result"],
  boxes: [["case","TestCase","flask","a transaction per test"],["data","Factories","box","only what matters"],["query","Queries","db","counted and fixed"],["suite","Suite","check","fast, reliable"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Green, and yet broken", h: "What should a test of a Django site prove?", 
      p: ["The Lantern Theatre has 300 tests, all green. On Friday nobody can cancel a booking any more. The tests had checked that `Booking.__str__` returns a text and that a view answers with 200, but nobody had asked: may Ada cancel, may Ben cancel for her, is the seat free afterwards? A test is worth as much as the mistake it would find. Everything Django itself has tested you need not test again.",
          "So test **behaviour**, from the outside where possible. Most tests of a Django site go through one of two doors: the service function, for rules with many cases, and the test client, for the way from the address to the database. Both use a real database, because constraints, transactions and queries are where the mistakes lie. This lesson shows how that stays fast, and which traps the test tools of Django bring with them."],
      c: ["key","Test behaviour through the service or the client, with a real database. Not Django itself."], on: ["suite"], o: {"mem":{"l":"Green, and yet broken","c":["test: status 200","the page may be empty, or Ben’s","also check content, user and rows"],"hl":[2]}},
      f: [["suite","mem","good","the page may be empty, or Ben’s"]], note: "python manage.py test --parallel", m: ["test: status 200","the page may be empty, or Ben’s","also check content, user and rows"] },
    { tag: "THEORY", n: "TestCase", h: "Why is the database empty after each test?", 
      p: ["`django.test.TestCase` opens a transaction before each test and rolls it back afterwards. Nothing has to be deleted, and that is fast: a rollback takes less than a millisecond. A second transaction lies around the whole class. In `setUpTestData` you create the data that all tests of the class share, **once** instead of forty times. If a test changes an object from it, the next test gets a fresh copy again; for that Django copies such attributes when they are read.",
          "The runner first creates a database of its own, `test_lantern`, runs all migrations and deletes it at the end. Your data are never touched. `--keepdb` keeps it for the next run and saves the migrations, `--parallel` distributes the classes over several processes, each with its own copy. Four classes stand on top of each other: `SimpleTestCase` forbids queries, `TransactionTestCase` empties tables, `TestCase` rolls back, `LiveServerTestCase` starts a server."],
      c: ["key","A transaction per test, rolled back. Shared data once per class in `setUpTestData`."], on: ["case"], o: {"mem":{"l":"TestCase","c":["40 tests, 5 objects each","setUp: 200 INSERTs, setUpTestData: 5","the class runs many times faster"],"hl":[2]}},
      f: [["case","mem","good","setUp: 200 INSERTs, setUpTestData: 5"]], note: "@classmethod def setUpTestData(cls): cls.ada = make_user(\"ada\")", m: ["40 tests, 5 objects each","setUp: 200 INSERTs, setUpTestData: 5","the class runs many times faster"] },
    { tag: "PROBLEM", n: "The commit that never comes", h: "Why is no ticket sent in the test?", 
      p: ["The service books and enqueues the task in `transaction.on_commit`. In production the mail arrives, in the test it does not: `len(mail.outbox) == 0`. The reason is the frame. Within `TestCase` the outer transaction is never committed, so Django never calls the functions that wait for the commit. Many then remove `on_commit`, and with it the protection from the last lesson.",
          "Instead write `with self.captureOnCommitCallbacks(execute=True):` around the call. It collects the waiting functions and runs them at the end of the block. Without `execute=True` you only get the list, and can check that **nothing** waits after an error. The second possibility is `TransactionTestCase`: it commits for real and empties all tables afterwards, ten to a hundred times slower. You need it only when the test needs real commits: two threads, `select_for_update` between connections, isolation levels."],
      c: ["warn","In `TestCase` nothing is ever committed. `on_commit` runs only with `captureOnCommitCallbacks(execute=True)`."], bad: ["case"], o: {"mem":{"l":"The commit that never comes","c":["book(...) in TestCase","the hook waits for the commit of the frame","mail.outbox is empty"],"hl":[2]}},
      f: [["case","mem","bad","the hook waits for the commit of the frame"]], note: "with self.captureOnCommitCallbacks(execute=True): book(user=ada, show=show, seats=2)", m: ["book(...) in TestCase","the hook waits for the commit of the frame","mail.outbox is empty"] },
    { tag: "PROBLEM", n: "The broken transaction", h: "Why does the query after it fail?", 
      p: ["You check that a seat cannot be sold twice: `with self.assertRaises(IntegrityError): Ticket.objects.create(…)`. That works. In the next line you want to count the tickets, and get `TransactionManagementError: You can't execute queries until the end of the 'atomic' block`. The database has refused a statement, and with it the whole transaction is spoiled, that is, the frame around your test.",
          "Put the forbidden statement into an `atomic` of its own: `with self.assertRaises(IntegrityError), transaction.atomic():`. This makes a savepoint, only the inner part is rolled back, and the test may go on. The same rule holds in production code: whoever catches an `IntegrityError` needs an `atomic` around exactly this statement. Usually the test should rather look at the behaviour: the service turns the error into `SeatTaken`, and the test expects that. Then it stays right if the constraint is later called something else."],
      c: ["warn","After an IntegrityError the transaction is unusable. Enclose the statement in its own `atomic()`."], bad: ["case"], o: {"mem":{"l":"The broken transaction","c":["IntegrityError caught, then .count()","the frame is broken","TransactionManagementError"],"hl":[2]}},
      f: [["case","mem","bad","the frame is broken"]], note: "with self.assertRaises(IntegrityError), transaction.atomic(): Ticket.objects.create(show=show, seat=\"C4\")", m: ["IntegrityError caught, then .count()","the frame is broken","TransactionManagementError"] },
    { tag: "CONCEPT", n: "Factories", h: "Where do the data come from?", 
      p: ["A test about cancelling needs a booking, for that a show, a play, a hall, a user. Written out these are twelve lines, of which one is important: that the show begins in three hours. **Factories** turn this round. `make_show(starts_in=hours(3))` fills in everything else with sensible values. Whoever reads the test sees only what matters, and if a mandatory field is added, you change one function and not 80 tests.",
          "A function with keyword arguments is enough for the beginning. `factory_boy` does more: `SubFactory` for related objects, `Sequence` for unique names, traits for typical states. **Fixtures**, that is JSON files with data, look comfortable, but age badly: every new field breaks them, and nobody knows which test needs row 14. Avoid random values, unless the seed is fixed and shown. And beware of hidden defaults: a test that depends on the default price of 18 should set it itself."],
      c: ["key","The test names only what matters, the factory fills in the rest."], on: ["data"], o: {"mem":{"l":"Factories","c":["new mandatory field Hall.city","one change in make_hall()","80 tests stay untouched"],"hl":[2]}},
      f: [["data","mem","good","one change in make_hall()"]], note: "def make_show(*, play=None, starts_in=timedelta(days=7), **more): …", m: ["new mandatory field Hall.city","one change in make_hall()","80 tests stay untouched"] },
    { tag: "THEORY", n: "The test client", h: "How far does a request go in the test?", 
      p: ["`self.client.get(\"/bookings/\")` calls the whole chain, without a network: middleware, address, view, template. The answer has a few extras: `response.context`, `response.templates`, `resolver_match`. `client.force_login(user)` logs in without computing the slow password hash. `assertRedirects`, `assertContains(response, \"Hamlet\")` and `assertFormError` say more on failure than a bare `assertEqual`. `assertContains` checks the status as well, so it cannot be content with the text of an error page.",
          "Three things are different from the browser. CSRF is switched off, `Client(enforce_csrf_checks=True)` turns it on. An exception from the view comes **through** to the test, instead of becoming a 500; that is usually what you want, otherwise `raise_request_exception=False`. And nobody runs JavaScript: for this you need a real browser, for example Playwright with `StaticLiveServerTestCase`, for the three or four most important ways only. For a view alone there is `RequestFactory`, which leaves out middleware."],
      c: ["key","The client goes through everything except network, CSRF and JavaScript."], on: ["case"], o: {"mem":{"l":"The test client","c":["client.get(\"/bookings/2/\") as Ben","middleware, URL, view, template","404, as intended"],"hl":[2]}},
      f: [["case","mem","good","middleware, URL, view, template"]], note: "self.client.force_login(self.ada); response = self.client.post(url, {\"seats\": 2})", m: ["client.get(\"/bookings/2/\") as Ben","middleware, URL, view, template","404, as intended"] },
    { tag: "CONCEPT", n: "Counting queries", h: "How do you hold an N+1 in check?", 
      p: ["`with self.assertNumQueries(3):` around a call fails if there are more **or fewer**, and shows every SQL statement that ran. So the N+1 you repaired cannot come back by a small change in the template. But mind the amount of data: with one show, one and N+1 look almost the same. Create at least two or three rows, with **different** related objects.",
          "A fixed number is strict. If somebody adds a harmless query, a test breaks that has nothing to do with it. Therefore the best form says what you really mean: the number does not grow. Measure with two rows, measure with ten, and compare. `CaptureQueriesContext(connection)` gives you the list, also for a check such as “no query fetches the column `password`”. Queries count in every door: a page, a serializer, the change list of the admin."],
      c: ["key","Not “three queries”, but “as many with ten rows as with two”."], on: ["query"], o: {"mem":{"l":"Counting queries","c":["2 shows: 3 queries, 10 shows: 11","grows with the rows","N+1 found"],"hl":[2]}},
      f: [["query","mem","good","grows with the rows"]], note: "with CaptureQueriesContext(connection) as few: self.client.get(\"/programme/\")", m: ["2 shows: 3 queries, 10 shows: 11","grows with the rows","N+1 found"], hub: [["rest","n-plus-one"]] },
    { tag: "CONCEPT", n: "Time, mail, neighbours", h: "What must not be real in a test?", 
      p: ["“Cancelling until 24 hours before” cannot be tested if the code asks for the time in the middle. Pass it in, `cancel(booking, now=now)`, or replace it: the package `time-machine`, or `mock.patch(\"django.utils.timezone.now\", return_value=…)`. Test the edges: one second before, exactly, one second after. And one test in the week of the clock change, for a day then has 23 or 25 hours.",
          "Django already exchanges the mail backend: everything lands in `django.core.mail.outbox`. For tasks set `ImmediateBackend`, and the task runs at once, or `DummyBackend`, and you only check that it was enqueued. Payment services are replaced at the **border**: your own small class `Payments` gets a double, not `requests.post` deep inside. Whoever replaces too much tests only the replacement. So once a day a test speaks with the real test system of the provider."],
      c: ["key","Time comes in from the outside, mails land in the outbox, foreign services are replaced at the border."], on: ["suite"], o: {"mem":{"l":"Time, mail, neighbours","c":["now = start − 24 h, exactly","one second before, exactly, one after","three tests, one border"],"hl":[2]}},
      f: [["suite","mem","good","one second before, exactly, one after"]], note: "with mock.patch(\"django.utils.timezone.now\", return_value=start - timedelta(hours=24)): …", m: ["now = start − 24 h, exactly","one second before, exactly, one after","three tests, one border"] },
    { tag: "CONCEPT", n: "Settings and cache", h: "What leaks from test to test?", 
      p: ["The database is rolled back. Everything else is not: the cache, class variables, files in `MEDIA_ROOT`, a changed setting, a counter in a module. The result are tests that pass alone and fail in the row, or the other way round. Find them with `--shuffle`, which mixes the order and names the seed, and `--reverse`. `--shuffle 1234` repeats exactly this order.",
          "Change settings only with `@override_settings(…)` or `with self.settings(…)`: both put the old value back. Clear the cache in `setUp`, or give the tests `DummyCache`. Files go to a temporary folder, or `InMemoryStorage`. In the test settings a fast password hash saves a lot: PBKDF2 is slow on purpose, and with 1,500 users in the tests that is minutes. `MD5PasswordHasher` stands there, and only there. With `addCleanup` you undo something right where you did it."],
      c: ["key","Only the database is rolled back. Cache, files and settings you must reset yourself."], on: ["suite"], o: {"mem":{"l":"Settings and cache","c":["test A fills the cache, test B reads it","passes in one order, fails in the other","--shuffle finds it"],"hl":[2]}},
      f: [["suite","mem","good","passes in one order, fails in the other"]], note: "PASSWORD_HASHERS = [\"django.contrib.auth.hashers.MD5PasswordHasher\"]   # settings/test.py only", m: ["test A fills the cache, test B reads it","passes in one order, fails in the other","--shuffle finds it"] },
    { tag: "TRADE-OFF", n: "pytest-django", h: "The same with less writing?", 
      p: ["`pytest-django` runs your old `TestCase` classes unchanged, and allows plain functions with `assert`. Access to the database must be asked for: `@pytest.mark.django_db` for a test, or the fixture `db`. Without it a query fails, and that shows you which tests need no database. With `transaction=True` you get the behaviour of `TransactionTestCase`. Fixtures such as `client`, `admin_client`, `settings`, `mailoutbox`, `django_assert_num_queries` and `django_capture_on_commit_callbacks` replace the methods.",
          "The gain lies in `parametrize`, a table of cases as one test, and in fixtures that you combine freely. The price is a second world beside the documentation of Django, and fixtures from six files, whose origin nobody can see. What suits the team is right; but do not mix both styles in one file. `--reuse-db` corresponds to `--keepdb`, `-n auto` from `pytest-xdist` to `--parallel`."],
      c: ["key","pytest-django: ask for the database, table tests with `parametrize`, fixtures instead of methods."], on: ["suite"], o: {"mem":{"l":"pytest-django","c":["4 callers × 3 actions","@pytest.mark.parametrize","12 tests in one function"],"hl":[2]}},
      f: [["suite","mem","good","@pytest.mark.parametrize"]], note: "@pytest.mark.django_db def test_cancel(client, make_booking, settings): …", m: ["4 callers × 3 actions","@pytest.mark.parametrize","12 tests in one function"], hub: [["rest","api-testing"]] },
    { tag: "CASE", n: "Two at the same time", h: "How do you test a race?", 
      p: ["Two people take the last seat at the same moment. In an ordinary `TestCase` you cannot show this, since both would use the same connection and the same transaction. You need `TransactionTestCase`, two threads, each with its own connection, and a `Barrier`, so that both really start together. At the end close the connection in each thread, otherwise deleting the test database fails.",
          "And you need the **same database as in production**. SQLite locks the whole file, knows no `SELECT … FOR UPDATE`, and compares text differently from PostgreSQL. A suite on SQLite is green and says little about it. A PostgreSQL in a container starts in two seconds; with `fsync=off` and a memory disk it is nearly as fast. One such test per critical place is enough. It should prove that exactly **one** wins and the other gets a clear answer."],
      c: ["key","Races need TransactionTestCase, threads with connections of their own, and the real database."], on: ["case"], o: {"mem":{"l":"Two at the same time","c":["2 threads, 1 seat, Barrier(2)","both read “free”, the constraint decides","one booking, one SeatTaken"],"hl":[2]}},
      f: [["case","mem","good","both read “free”, the constraint decides"]], note: "class LastSeat(TransactionTestCase): …", m: ["2 threads, 1 seat, Barrier(2)","both read “free”, the constraint decides","one booking, one SeatTaken"], hub: [["sql","locking-deadlocks"]] },
    { tag: "CASE", n: "Migrations and settings too", h: "What else belongs in the suite?", 
      p: ["Four short tests find what no test of a view finds. `makemigrations --check --dry-run` ends with an error if somebody changed a model and forgot the migration. `check --deploy --fail-level WARNING` looks at the settings of production. A test that calls all addresses without a login finds forgotten rights. And a data migration deserves a test that moves an example from the old state to the new one, for it runs only once, but on real data.",
          "Watch the time. Over ten minutes nobody waits for the result any more. `--durations 10` (Python 3.12 and later) names the slowest tests; the reasons are nearly always the same: `setUp` instead of `setUpTestData`, real password hashes, `TransactionTestCase` without need, waiting with `sleep`. And a test that fails now and then is repaired or deleted **on the same day**. If people are used to pressing “again”, they also press it for a real mistake."],
      c: ["key","Check migrations, settings and rights too. A flaky test is a broken test."], on: ["suite"], o: {"mem":{"l":"Migrations and settings too","c":["suite takes 14 minutes","--durations 10","setUp, PBKDF2, sleep: 3 minutes remain"],"hl":[2]}},
      f: [["suite","mem","good","--durations 10"]], note: "python manage.py test --parallel --shuffle --durations 10", m: ["suite takes 14 minutes","--durations 10","setUp, PBKDF2, sleep: 3 minutes remain"] },
    { tag: "RECAP", n: "Trust in green", h: "What do you take along?", 
      p: ["`TestCase` puts a transaction around each test and rolls it back. From this follow its speed and its two traps: `on_commit` never runs by itself, and after an `IntegrityError` the frame is broken. Factories show what matters, the client goes through all layers, and the number of queries must not grow with the rows. Time, mail and foreign services come in at borders, where you can exchange them.",
          "Think before each test: which mistake would it find? If you cannot name one, leave it. If a mistake happened in operation, first write the test that shows it, then the repair. In this way the suite grows just where your site really breaks. And if you trust its green, you can roll out on a Friday, which brings us to the next and last lesson of this module: Django in production."],
      c: ["key","First the test that shows the mistake, then the repair. A suite you trust lets you deploy."], on: ["suite"], o: {"mem":{"l":"Trust in green","c":["mistake in operation","test red → repair → test green","never again unnoticed"],"hl":[2]}},
      f: [["suite","mem","good","test red → repair → test green"]], note: "1 red  2 repair  3 green  4 deploy", m: ["mistake in operation","test red → repair → test green","never again unnoticed"],
      table: [["You want to test","Tool","Trap"],["a rule with many cases","service function, subTest","time inside the code"],["the whole way","self.client, force_login","CSRF is off"],["something after the commit","captureOnCommitCallbacks(execute=True)","without it nothing runs"],["a constraint","assertRaises + atomic()","broken transaction"],["no N+1","assertNumQueries, 2 and 10 rows","one row shows nothing"],["a race","TransactionTestCase, threads, PostgreSQL","SQLite proves nothing"],["settings","override_settings","changing settings directly"]] },
  ],
  code: { title: 'PYTHON', name: "suite.py", lib: "Django 6.1", src: `# A real suite in one file: isolation, on_commit, a broken transaction, query counts and mails
import django
from django.apps import AppConfig, apps
from django.conf import settings
class Box(AppConfig): name, label, path = __name__, "box", "."      # this file is the app
settings.configure(INSTALLED_APPS=[f"{__name__}.Box"], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}}, SECRET_KEY="k" * 50, ROOT_URLCONF=__name__, ALLOWED_HOSTS=["testserver"], DEFAULT_FROM_EMAIL="box@lantern.example")
django.setup()
from django.db import connection, models
import io, logging, unittest
from datetime import timedelta
from functools import partial
from unittest import mock
from django.core import mail
from django.db import IntegrityError, transaction
from django.http import HttpResponse, JsonResponse
from django.test import TestCase, TransactionTestCase
from django.test.utils import CaptureQueriesContext, setup_test_environment
from django.urls import path
from django.utils import timezone

class Play(models.Model): title = models.TextField(unique=True)
class Show(models.Model): play = models.ForeignKey(Play, models.CASCADE); starts = models.DateTimeField()
class Ticket(models.Model):
    show, seat, guest = models.ForeignKey(Show, models.CASCADE), models.TextField(), models.TextField()
    class Meta: constraints = [models.UniqueConstraint(fields=["show", "seat"], name="one_seat")]
with connection.schema_editor() as editor:                          # creates the tables, without migrations
    for model in apps.get_models():
        if not model._meta.proxy: editor.create_model(model)
class SeatTaken(Exception): pass
def book(*, show, seat, guest):                                       # the service
    try:
        with transaction.atomic(): ticket = Ticket.objects.create(show=show, seat=seat, guest=guest)
    except IntegrityError: raise SeatTaken(seat) from None
    transaction.on_commit(partial(mail.send_mail, "Your ticket", seat, None, [guest])); return ticket
def may_cancel(show): return timezone.now() <= show.starts - timedelta(hours=24)
def slow(request): return JsonResponse([s.play.title for s in Show.objects.all()], safe=False)
def fast(request): return JsonResponse([s.play.title for s in Show.objects.select_related("play")], safe=False)
urlpatterns = [path("slow/", slow), path("fast/", fast)]

number = iter(range(1, 1000))
def make_show(*, title=None, starts_in=timedelta(days=7)):            # a factory: only what matters is named
    return Show.objects.create(play=Play.objects.create(title=title or f"Play {next(number)}"), starts=timezone.now() + starts_in)
seen = []
class Booking(TestCase):
    @classmethod
    def setUpTestData(cls): seen.append("setUpTestData"); cls.show = make_show(title="Hamlet")
    def test_1_change(self):
        self.show.play.title = "Medea"; self.show.play.save(); make_show(); seen.append(f"{Play.objects.count()} plays")
    def test_2_isolated(self): seen.append(f"{Play.objects.count()} play: {self.show.play.title}")
    def test_3_no_commit(self): book(show=self.show, seat="C4", guest="ada@x.example"); seen.append(f"mails {len(mail.outbox)}")
    def test_4_commit(self):
        with self.captureOnCommitCallbacks(execute=True) as waiting: book(show=self.show, seat="C4", guest="ada@x.example")
        seen.append(f"waiting {len(waiting)}, mails {len(mail.outbox)}")
    def test_5_twice(self):
        book(show=self.show, seat="C4", guest="ada")
        with self.assertRaises(SeatTaken): book(show=self.show, seat="C4", guest="ben")
        self.assertEqual(Ticket.objects.count(), 1)                   # works: the service has a savepoint
    def test_6_broken(self):
        for _ in range(2):
            try: Ticket.objects.create(show=self.show, seat="C4", guest="x")
            except IntegrityError: Ticket.objects.count()             # the frame is broken now
    def test_7_border(self):
        edge = self.show.starts - timedelta(hours=24)
        for name, now, expected in [("before", edge - timedelta(seconds=1), True), ("exactly", edge, True), ("after", edge + timedelta(seconds=1), False)]:
            with self.subTest(name), mock.patch("django.utils.timezone.now", return_value=now): self.assertIs(may_cancel(self.show), expected)
class Queries(TestCase):
    def count(self, url):
        with CaptureQueriesContext(connection) as c: self.client.get(url)
        return len(c)
    def grows(self, url):
        for _ in range(2): make_show()
        two = self.count(url)
        for _ in range(8): make_show()
        seen.append(f"{url} {two} → {self.count(url)}"); self.assertEqual(self.count(url), two)
    def test_fast(self): self.grows("/fast/")
    def test_slow(self): self.grows("/slow/")
class Real(TransactionTestCase):
    def test_commit(self): book(show=make_show(), seat="A1", guest="ada@x.example"); seen.append(f"real commit: mails {len(mail.outbox)}")

setup_test_environment(); load = unittest.defaultTestLoader.loadTestsFromTestCase
result = unittest.TextTestRunner(io.StringIO()).run(unittest.TestSuite(load(c) for c in (Booking, Queries, Real)))
print(*seen, sep="\\n")
for kind, bad in (("error", result.errors), ("failure", result.failures)):
    for test, text in bad: print(f"{kind}: {test.id().split('.', 1)[1]}:", text.strip().splitlines()[-1][:95])
print("tests:", result.testsRun, "| rows left:", Play.objects.count())`, out: `setUpTestData
2 plays
1 play: Hamlet
mails 0
waiting 1, mails 1
/fast/ 1 → 1
/slow/ 3 → 11
real commit: mails 1
error: Booking.test_6_broken: django.db.transaction.TransactionManagementError: An error occurred in the current transaction.
failure: Queries.test_slow: AssertionError: 11 != 3
tests: 10 | rows left: 0
` },
  codes: [{ title: 'PYTHON', name: "frames.py", src: `# Savepoints around tests, a shuffled order that finds a leak, and a race with threads as generators (standard library)
import random, sqlite3
db = sqlite3.connect(":memory:", isolation_level=None)
db.execute("CREATE TABLE ticket (seat TEXT UNIQUE, guest TEXT)")
cache = {}
class Rollback(Exception): pass
class atomic:
    depth = 0
    def __enter__(self):
        self.name = f"s{atomic.depth}"; db.execute("BEGIN" if atomic.depth == 0 else f"SAVEPOINT {self.name}"); atomic.depth += 1
    def __exit__(self, kind, *_):
        atomic.depth -= 1
        if atomic.depth == 0: db.execute("ROLLBACK" if kind else "COMMIT")
        else: db.execute(f"ROLLBACK TO {self.name}" if kind else f"RELEASE {self.name}")
        return kind is Rollback
def count(): return db.execute("SELECT count(*) FROM ticket").fetchone()[0]
def book(seat, guest): db.execute("INSERT INTO ticket VALUES (?, ?)", (seat, guest))

def test_book(): book("C4", "ada"); assert count() == 2
def test_empty(): assert count() == 1, count()                        # only the row of the class
def test_fills_cache(): cache["seats"] = 2
def test_reads_cache(): assert "seats" not in cache, "leak"
def run(tests):
    bad = []
    with atomic():                                                    # frame of the class
        book("A1", "setUpTestData")
        for test in tests:
            with atomic():                                            # frame of the test
                try: test()
                except AssertionError as e: bad.append(f"{test.__name__}: {e}")
                raise Rollback
        raise Rollback
    return bad or "green"
tests = [test_book, test_empty, test_reads_cache, test_fills_cache]
print("in this order:", run(tests), "| rows left:", count()); cache.clear()
for seed in range(5):
    cache.clear(); order = tests[:]; random.Random(seed).shuffle(order); outcome = run(order)
    if outcome != "green": print("shuffle, seed", seed, "→", outcome); break

class Hall:                                                           # check and take, with and without a lock
    def __init__(self, safe): self.free, self.safe, self.locked, self.sold = 1, safe, False, []
    def take(self, guest):                                            # a “thread”: at each yield the other one runs
        if self.safe:
            while self.locked: yield
            self.locked = True
        free = self.free; yield                                       # read … and now it is the other one’s turn
        if free: self.free -= 1; self.sold.append(guest)
        self.locked = False
def together(*threads):
    waiting = list(threads)
    while waiting:
        for t in waiting[:]:
            try: next(t)
            except StopIteration: waiting.remove(t)
for safe in (False, True):
    hall = Hall(safe); together(hall.take("ada"), hall.take("ben"))
    print("with lock:" if safe else "without lock:", len(hall.sold), "sold, free", hall.free)`, out: `in this order: green | rows left: 0
shuffle, seed 1 → ['test_reads_cache: leak']
without lock: 2 sold, free -1
with lock: 1 sold, free 0
` }, { title: 'PYTHON', name: "test_bookings.py", norun: true, src: `# pip install pytest-django factory_boy time-machine; pytest.ini: DJANGO_SETTINGS_MODULE = config.settings.test
class ShowFactory(factory.django.DjangoModelFactory):
    class Meta: model = Show
    play = factory.SubFactory(PlayFactory)
    starts = factory.LazyFunction(lambda: timezone.now() + timedelta(days=7))
    class Params: tonight = factory.Trait(starts=factory.LazyFunction(lambda: timezone.now() + timedelta(hours=3)))

@pytest.mark.django_db
@pytest.mark.parametrize(("who", "status"), [(None, 302), ("ben", 404), ("ada", 302), ("office", 302)])
def test_cancel(client, users, who, status):
    booking = BookingFactory(customer=users["ada"])
    if who: client.force_login(users[who])
    assert client.post(f"/bookings/{booking.pk}/cancel/").status_code == status
    assert Booking.objects.filter(pk=booking.pk, status="cancelled").exists() is (who in ("ada", "office"))

def test_ticket_is_mailed(db, django_capture_on_commit_callbacks, mailoutbox):
    with django_capture_on_commit_callbacks(execute=True):
        book(user=UserFactory(email="ada@x.example"), show=ShowFactory(), seats=2)
    assert mailoutbox[0].to == ["ada@x.example"]

@pytest.mark.django_db(transaction=True)                              # real commits, PostgreSQL
def test_last_seat():
    show, start = ShowFactory(free=1), threading.Barrier(2)
    def take(user):
        try:
            start.wait(); return book(user=user, show=show, seats=1)
        except SeatTaken: return None
        finally: connection.close()                                   # a connection per thread
    with ThreadPoolExecutor() as pool: results = list(pool.map(take, UserFactory.create_batch(2)))
    assert sum(r is not None for r in results) == 1

def test_no_missing_migrations(db): call_command("makemigrations", check=True, dry_run=True)` }],
  quiz: [["In a TestCase the service books and sends a mail in on_commit. mail.outbox stays empty. Why?",["The mail backend is wrong","The frame of the test is never committed","send_mail needs a server"],1,"captureOnCommitCallbacks(execute=True) runs the waiting functions."],["After assertRaises(IntegrityError) the next query fails with TransactionManagementError. What helps?",["with transaction.atomic() around the forbidden statement","A second database","Calling connection.commit()"],0,"The savepoint saves the frame."],["Which test proves best that a page has no N+1?",["assertNumQueries(2) with one row","Same number of queries with two rows and with ten","A time limit of 100 ms"],1,"With one row N+1 and one query hardly differ. What counts is that the number does not grow."]],
  cheat: ["`TestCase`: transaction per test, rolled back; `setUpTestData` once per class. `TransactionTestCase`: real commits, slow.","`with self.captureOnCommitCallbacks(execute=True):` for everything in `on_commit`.","`with self.assertRaises(IntegrityError), transaction.atomic():`, otherwise the frame is broken.","Factories: `make_show(starts_in=…)` names only what matters. No JSON fixtures.","`self.client.force_login(user)`; CSRF off, exceptions come through, no JavaScript.","Queries: `assertNumQueries(n)` or compare two rows with ten by `CaptureQueriesContext`.","Not rolled back: cache, files, settings (`override_settings`), module variables. `--shuffle` finds leaks.","Fast: `--parallel --keepdb`, MD5 hash in test settings, `--durations 10`. Races: threads, own connections, PostgreSQL."],
}),
/* == end django-testing == */
};
