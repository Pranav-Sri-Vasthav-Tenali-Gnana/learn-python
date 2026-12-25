export default {
/* == jwt-python == */
'jwt-python': [
  ["m", "What are the three parts of a JWT?", ["User, password, date","Header, payload, signature","Key, value, checksum","Issuer, audience, secret"], 1, "They are joined by dots. The signature covers the first two together with the dot between them."],
  ["m", "Who can read the payload of a signed JWT?", ["Only the server with the key","Only the client","Nobody","Everybody who has the token"], 3, "It is only Base64. The signature protects against changes, not against reading."],
  ["m", "Why is `algorithms=[\"ES256\"]` mandatory when decoding with PyJWT?", ["So that your code and not the token decides about the method","To save time","Because the header is missing otherwise","For the documentation"], 0, "The header comes from the client. A library that obeys it can be led astray."],
  ["m", "What does the attack with `\"alg\": \"none\"` do?", ["It deletes the token","It guesses the key","It claims that the token needs no signature","It makes the token longer"], 2, "Old libraries then accepted any payload. Today the method has to be allowed explicitly."],
  ["m", "What is the danger in `algorithms=[\"RS256\", \"HS256\"]`?", ["Checking takes twice as long","A token could be signed with HMAC and the known public key as the secret","RS256 is out of date","There is none"], 1, "Never allow both families for the same key."],
  ["m", "Three services check tokens, one issues them. Which method?", ["HS256 with one shared secret","none, in the internal network","MD5 with a salt","A method with a key pair such as ES256"], 3, "With HS256 each of the three could also issue tokens."],
  ["m", "How long should an HS256 secret be?", ["At least 32 random bytes","8 characters with a special character","As long as the user name","It does not matter, since it is secret"], 0, "From a single token an attacker can try secrets offline, without asking your server."],
  ["m", "What does `aud` prevent?", ["That the token expires","That somebody reads it","That a token for one service is accepted by another","That it is sent twice"], 2, "Each service accepts only tokens that name it as the receiver."],
  ["m", "A token has no `exp`. What does `jwt.decode` do without further options?", ["It raises an error","It accepts it, so it is valid for ever","It adds one hour","It returns None"], 1, "Therefore `options={\"require\": [\"exp\", …]}`."],
  ["m", "Which exception do you catch to answer 401?", ["`Exception`","`ValueError`","`KeyError` only","`jwt.InvalidTokenError`"], 3, "All checks raise children of it. The exact reason belongs in the log."],
  ["m", "What is `leeway` for?", ["It allows a few seconds of difference between the clocks of servers","It extends the token by an hour","It allows several algorithms","It skips the check of `aud`"], 0, "Some seconds are enough. Minutes would undermine the expiry."],
  ["m", "Why is the life of an access token short?", ["To keep it small","Because the key would get worn out","Because a stolen one stays valid until its end, and nobody is asked","Because of browsers"], 2, "5 to 15 minutes are usual. A refresh token takes care of convenience."],
  ["m", "What happens to a refresh token at each use?", ["Nothing","It is exchanged for a new one, and the old one becomes invalid","It is signed again","It gets another audience"], 1, "If the old one turns up again, somebody has a copy."],
  ["m", "What is the `kid` in the header?", ["The number of the user","The checksum of the payload","The country","The name of the key with which the token was signed"], 3, "So two keys can be valid side by side during a change."],
  ["m", "In which order do you change a signing key?", ["Publish the new one, wait, sign with it, wait, remove the old one","Remove the old one, then publish the new one","Sign with the new one at once, publish later","Stop all services and change everywhere"], 0, "The caches of the checkers need time, and old tokens have to run out."],
  ["m", "Why must you not fetch a key from the address in the header `jku`?", ["It is too slow","It works only with RSA","The attacker would supply their own key together with the forged token","Because of CORS"], 2, "The address of the JWKS stands in your configuration."],
  ["m", "How can a single access token be revoked before its end?", ["By deleting it in the browser","With a blocklist of its `jti` that is kept until its `exp`","With a longer key","Not at all"], 1, "The list stays small, since expired entries can go. But each check has to ask it."],
  ["m", "When is a session number better than a JWT?", ["In one web application with its own database","Between ten services","For partners without access to your database","For OpenID Connect"], 0, "It is shorter, can be ended at once, and there are no keys or methods."],
  ["m", "A valid token of customer 7 asks for order 99, which belongs to customer 8. What now?", ["200, the signature is right","401","500","403 or 404"], 3, "The token says who it is. Whether they may do this is a question of its own."],
  ["m", "What does the difference between 401 and 403 mean?", ["None","401: blocked, 403: password wrong","401: I do not know who you are. 403: I know, but you may not","401 is for browsers, 403 for APIs"], 2, "With 401 a new login or renewal helps, with 403 it does not."],
  ["o", `import base64
part = "eyJzdWIiOiI3In0"
print(len(part) % 4, base64.urlsafe_b64decode(part + "=" * (-len(part) % 4)).decode())`, ["0 {\"sub\":\"7\"}","3 {\"sub\":\"7\"}","3 eyJzdWIiOiI3In0","1 {\"sub\":\"7\"}"], 1, "JWTs leave out the `=`. For Python’s function they have to be added again."],
  ["o", `def pad(n):
    return -n % 4
print([pad(n) for n in (15, 16, 18)])`, ["[1, 0, 2]","[3, 0, 2]","[1, 4, 2]","[1, 0, 3]"], 0, "In Python the result of `%` is never negative for a positive divisor."],
  ["o", `token = "aaa.bbb."
header, payload, signature = token.split(".")
print([header, payload, signature], bool(signature))`, ["ValueError","['aaa', 'bbb'] False","['aaa', 'bbb', ''] False","['aaa', 'bbb', ''] True"], 2, "This is the form of an unsigned token: the third part is there, but empty."],
  ["o", `import json
a = json.dumps({"sub": "7"})
b = json.dumps({"sub": "7"}, separators=(",", ":"))
print(a == b, json.loads(a) == json.loads(b), len(a) - len(b))`, ["True True 0","False False 1","False True 2","False True 1"], 3, "The same content, but other bytes. So a signature is calculated over the sent text, never over newly made JSON."],
  ["o", `def check(c, now, aud):
    if now >= c["exp"]:
        return "expired"
    allowed = c["aud"] if isinstance(c["aud"], list) else [c["aud"]]
    return "ok" if aud in allowed else "wrong door"
c = {"exp": 100, "aud": ["orders", "stock"]}
print(check(c, 99, "stock"), check(c, 100, "stock"), check(c, 5, "payroll"))`, ["ok ok wrong door","ok expired expired","ok expired wrong door","wrong door expired wrong door"], 2, "`aud` may be a list. At exactly `exp` the token is already over."],
  ["o", `c = {"aud": "orders-test"}
print("orders" in c["aud"], c["aud"] == "orders")`, ["True False","True True","False False","False True"], 0, "`in` on a str looks for a part of the text. Compare for equality, or make a list first."],
  ["o", `rows = {"R1": ["fam", False]}
dead = set()
def use(t, new):
    fam, used = rows[t]
    if fam in dead or used:
        dead.add(fam)
        return "401"
    rows[t][1] = True
    rows[new] = [fam, False]
    return new
print(use("R1", "R2"), use("R1", "R3"), use("R2", "R4"))`, ["R2 R3 R4","R2 401 401","R2 401 R4","401 401 401"], 1, "After the second use of R1 the whole family is dead, the genuine client’s R2 too."],
  ["o", `revoked = {"t1": 100, "t2": 200}
now = 150
revoked = {j: e for j, e in revoked.items() if e > now}
print(sorted(revoked), "t1" in revoked)`, ["['t1', 't2'] True","['t1'] True","[] False","['t2'] False"], 3, "t1 has expired anyway, so nobody has to remember it any more. The list stays small."],
  ["o", `keys = {"k1": "A", "k2": "B"}
def find(header):
    return keys.get(header.get("kid"), "refuse")
print(find({"kid": "k2"}), find({"kid": "../k1"}), find({}))`, ["B A refuse","B refuse A","B refuse refuse","KeyError"], 2, "The `kid` only chooses among known keys. It is never a path or an address."],
  ["o", `user = {"id": 7, "ver": 4}
tokens = [{"sub": "7", "ver": 3}, {"sub": "7", "ver": 4}]
print([t["ver"] == user["ver"] for t in tokens], tokens[0]["sub"] == user["id"])`, ["[False, True] False","[False, True] True","[True, True] False","[False, False] False"], 0, "The older token is void. And note: `\"7\" == 7` is False, since `sub` is a str."],
  ["o", `import hmac
words = ["shop", "secret", "admin"]
sig = hmac.new(b"secret", b"h.p", "sha256").hexdigest()
print([w for w in words if hmac.new(w.encode(), b"h.p", "sha256").hexdigest() == sig])`, ["[]","['shop', 'secret', 'admin']","['secret']","['admin']"], 2, "A short secret can be guessed from one token, without asking the server. Hence 32 random bytes."],
  ["o", `now, leeway = 1000, 5
for exp in (1001, 996, 995):
    print(now < exp + leeway, end=" ")`, ["True False False","True True False","True True True","False False False"], 1, "996 + 5 is still later than now, 995 + 5 is not."],
  ["t", "What exactly do you check when a JWT arrives?", "First the method: it must be on the list in my code. Then the signature, with the key from my own JWKS that the `kid` names. After that the claims: `exp` and `nbf` with a few seconds of tolerance, `aud` must name my service, `iss` must be our login, and the required claims must exist at all. Perhaps a look at the blocklist. Every failure gives 401 with the same text. Only then do I read `sub`, and the authorisation for the concrete object is checked separately."],
  ["t", "Explain the attacks with `none` and with the confused algorithms.", "With `none` the attacker claims in the header that the token is not signed, writes any payload and leaves the signature empty. A library that obeys the header has nothing to check. In the second case the server uses RS256; the attacker writes HS256 and signs with the public key as the HMAC secret. If the library takes the same key for both, the check succeeds. Both rest on the token choosing the method. The remedy is a fixed list with one family, and types that keep the keys apart."],
  ["t", "HS256 or a key pair: how do you decide?", "I ask who has to check. If only one application issues and checks, HS256 with 32 random bytes is simple and fast. As soon as others check, they would need the secret and could issue tokens themselves; each of them would become a target as valuable as the login. With RS256, ES256 or EdDSA they only get the public key. For new systems I prefer ES256 or EdDSA because of the small signatures, and RS256 if older partners have to take part."],
  ["t", "Why do you use access and refresh tokens together?", "The access token is checked without a question, so it cannot be called back and must be short, about ten minutes. The refresh token is long but goes only to the login service, which looks it up. So I have fast checks at the APIs and still control: if I block the refresh token, access ends within minutes. It is exchanged at each use. If an old one comes back, there are two owners, and I revoke the whole family, so a theft is noticed and not only limited."],
  ["t", "How do you log somebody out with JWTs?", "The honest answer: the access token cannot be called back without state. At the logout I delete the refresh token on the server and the cookies in the browser; the access token runs out in a few minutes. If this is too long, I put its `jti` on a blocklist in Redis until its `exp`, or I raise a version number of the user, which makes all their tokens void. Both cost a lookup per request. If this is needed all the time, I ask whether a session would be simpler."],
  ["t", "Describe a planned key change without interruption.", "Each key has a `kid`. I create the new pair and publish its public part in the JWKS next to the old one, but still sign with the old one. When the caches of all services have expired, I switch signing to the new key. Tokens with the old `kid` are still accepted. After the longest life of a token I remove the old key from the JWKS. In an emergency, if the private key has been stolen, the old one goes at once and everybody has to log in again."],
  ["t", "Where do you store tokens in a single-page application?", "Not in `localStorage`, because any script on the page can read it, also one from a foreign package. The best solution is a small backend for the frontend: it carries out the login, keeps the tokens on the server and gives the browser only a session cookie with `HttpOnly`, `Secure` and `SameSite`. If this is not possible, the access token stays in the memory of the page and the refresh token in an `HttpOnly` cookie with a narrow path. Then CSRF has to be considered for this address."],
  ["t", "“We take JWT because sessions do not scale.” What do you answer?", "Sessions in Redis serve hundreds of thousands of lookups per second with one server, so for most applications this is no reason. Often the user is loaded from the database at each request anyway, and then the saving is gone. JWTs have costs of their own: longer requests, keys and their change, the difficulty of revoking, more possibilities for mistakes. They pay off when independent services or partners have to check without access to my store. For one web application I would take a session."],
  ["t", "Which claims do you put into an access token, and which not?", "The standard ones: `iss`, `sub`, `aud`, `exp`, `iat`, `jti`, and rough permissions such as scopes or the tenant, if the services need them for each decision. Not in it: personal data such as e-mail or address, because everybody with the token can read it and it lands in logs; no secrets; and no fine rights that change often, since the token shows the state at the time of issue. Whether this person may see this order is decided by the service with its own data."],
  ["t", "How do you test that your token check is safe?", "I write tests which must all give 401: an unsigned token with `none`, a changed payload with the old signature, one signed with another key, an HS256 token when a key pair is expected, an expired one, one without `exp`, one with a foreign `aud`, one with a foreign `iss`, an unknown `kid`, and an ID token or refresh token at the API. In addition one genuine token must work, or the tests prove nothing. And I search the code for other calls of `jwt.decode`, especially with `verify_signature` switched off."],
  ["c", "A JWT by hand", "Write `encode(claims, key)` (HS256, header exactly `{\"alg\":\"HS256\",\"typ\":\"JWT\"}`, JSON without spaces, Base64 for URLs without `=`) and `decode(token, key, now, aud)`. `decode` returns the claims or raises `ValueError` if: the format is broken, `alg` is not HS256, the signature is wrong, `exp` or `aud` is missing, `now >= exp`, or `aud` (str or list) does not contain the given one. Compare in constant time.", `import base64, json

def encode(claims, key):
    return ".".join(base64.urlsafe_b64encode(json.dumps(x).encode()).decode() for x in ({"alg": "none"}, claims)) + "."

def decode(token, key, now, aud):
    return json.loads(base64.urlsafe_b64decode(token.split(".")[1]))`, `import base64, hashlib, hmac, json
def b(x): return base64.urlsafe_b64encode(x).rstrip(b"=").decode()
def make(header, claims, key):
    t = b(json.dumps(header).encode()) + "." + b(json.dumps(claims).encode())
    return t + "." + b(hmac.new(key, t.encode(), hashlib.sha256).digest())
c = {"sub": "1234567890", "name": "John Doe", "iat": 1516239022}
assert encode(c, b"your-256-bit-secret") == "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c"
good = {"sub": "7", "exp": 100, "aud": "orders"}
t = encode(good, b"k")
assert decode(t, b"k", 99, "orders") == good
assert decode(make({"typ": "JWT", "alg": "HS256"}, {**good, "aud": ["a", "orders"]}, b"k"), b"k", 5, "orders")["sub"] == "7"
def bad(token, why, now=50, aud="orders"):
    try:
        decode(token, b"k", now, aud)
    except ValueError:
        return
    raise AssertionError(why)
h, p, s = t.split(".")
bad(t, "expired", now=100)
bad(t, "wrong audience", aud="order")
bad(make({"alg": "none"}, good, b"k"), "alg none")
bad(b(b'{"alg":"none"}') + "." + p + ".", "not signed")
bad(h + "." + b(json.dumps({**good, "sub": "1"}).encode()) + "." + s, "changed")
bad(encode(good, b"other"), "other key")
bad(encode({"sub": "7", "aud": "orders"}, b"k"), "no exp")
bad(encode({"sub": "7", "exp": 100}, b"k"), "no aud")
for broken in ("", "a.b", "a.b.c", "....", h + "." + p, "é.é.é"):
    bad(broken, broken)`, `import base64
import hashlib
import hmac
import json

def b64(raw):
    return base64.urlsafe_b64encode(raw).rstrip(b"=").decode()

def unb64(text):
    return base64.urlsafe_b64decode(text + "=" * (-len(text) % 4))

def part(obj):
    return b64(json.dumps(obj, separators=(",", ":")).encode())

def mac(key, text):
    return b64(hmac.new(key, text.encode(), hashlib.sha256).digest())

def encode(claims, key):
    text = part({"alg": "HS256", "typ": "JWT"}) + "." + part(claims)
    return text + "." + mac(key, text)

def decode(token, key, now, aud):
    header, payload, signature = token.split(".")
    if json.loads(unb64(header)).get("alg") != "HS256":
        raise ValueError("algorithm")
    if not hmac.compare_digest(mac(key, f"{header}.{payload}").encode(), signature.encode()):
        raise ValueError("signature")
    claims = json.loads(unb64(payload))
    if "exp" not in claims or "aud" not in claims:
        raise ValueError("claim missing")
    if now >= claims["exp"]:
        raise ValueError("expired")
    allowed = claims["aud"] if isinstance(claims["aud"], list) else [claims["aud"]]
    if aud not in allowed:
        raise ValueError("audience")
    return claims`],
  ["c", "Exchange refresh tokens", "Write the class `Refresh(clock, life)`: `login(user)` → token (random, at least 32 characters, new family). `exchange(token)` → `(user, new_token)`; an unknown, expired or revoked one raises `PermissionError`. If a token is used a second time, the whole family is revoked and `PermissionError` is raised. The new token has the same end as the first one of the family. `logout(token)` revokes its family. `rows` must not contain a token in plain text.", `import secrets

class Refresh:
    def __init__(self, clock, life):
        self.clock, self.life, self.rows = clock, life, {}

    def login(self, user):
        token = secrets.token_urlsafe(32)
        self.rows[token] = user
        return token

    def exchange(self, token):
        return self.rows[token], token

    def logout(self, token):
        self.rows.pop(token)`, `now = [0]
r = Refresh(lambda: now[0], 100)
def dead(t):
    try:
        r.exchange(t)
    except PermissionError:
        return True
    return False
a = r.login("ann")
phone = r.login("ann")
assert len(a) >= 32 and a not in str(r.rows)
user, b = r.exchange(a)
assert user == "ann" and b != a
user, c = r.exchange(b)
assert dead(a), "used a second time"
assert dead(c), "the whole family is revoked"
user, p2 = r.exchange(phone)
assert user == "ann", "the other device is not affected"
now[0] = 99
_, p3 = r.exchange(p2)
now[0] = 100
assert dead(p3), "an exchange does not extend the end"
d = r.login("ben")
_, e = r.exchange(d)
r.logout(e)
assert dead(e)
assert dead("nonsense")
r.logout("nonsense")`, `import hashlib
import secrets

class Refresh:
    def __init__(self, clock, life):
        self.clock, self.life = clock, life
        self.rows, self.dead = {}, set()

    @staticmethod
    def key(token):
        return hashlib.sha256(token.encode()).hexdigest()

    def _new(self, user, family, end):
        token = secrets.token_urlsafe(32)
        self.rows[self.key(token)] = [user, family, end, False]
        return token

    def login(self, user):
        return self._new(user, secrets.token_hex(8), self.clock() + self.life)

    def exchange(self, token):
        row = self.rows.get(self.key(token))
        if row is None or row[1] in self.dead or self.clock() >= row[2]:
            raise PermissionError("log in again")
        if row[3]:
            self.dead.add(row[1])
            raise PermissionError("used twice")
        row[3] = True
        return row[0], self._new(*row[:3])

    def logout(self, token):
        row = self.rows.get(self.key(token))
        if row:
            self.dead.add(row[1])`],
  ["c", "A key ring", "Write the class `KeyRing(fetch, clock, pause)`. `fetch()` returns a dict `kid → key`. `get(kid)` returns the key from the cache. If the `kid` is unknown, it fetches the list anew, but at most once in `pause` seconds (counted from the last attempt, successful or not); if it is still unknown, `KeyError`. A key that has disappeared from a newly fetched list is no longer valid. If `fetch` raises an `OSError`, the old list stays.", `class KeyRing:
    def __init__(self, fetch, clock, pause):
        self.fetch = fetch

    def get(self, kid):
        return self.fetch()[kid]`, `now, calls = [1000], []
server = {"k1": "A"}
def fetch():
    calls.append(now[0])
    if server is None:
        raise OSError("not reachable")
    return dict(server)
ring = KeyRing(fetch, lambda: now[0], 60)
def missing(kid):
    try:
        ring.get(kid)
    except KeyError:
        return True
    return False
assert ring.get("k1") == "A" and ring.get("k1") == "A" and calls == [1000], "cache"
for i in range(5):
    assert missing(f"forged{i}")
assert calls == [1000], "an attacker must not trigger queries"
server = {"k2": "B"}
assert missing("k2")
now[0] = 1060
assert ring.get("k2") == "B" and calls == [1000, 1060]
assert missing("k1"), "removed keys are no longer valid"
server = None
now[0] = 1200
assert missing("k3") and ring.get("k2") == "B", "the old list stays after an error"
now[0] = 1230
assert missing("k3") and calls == [1000, 1060, 1200], "a failed attempt counts too"`, `class KeyRing:
    def __init__(self, fetch, clock, pause):
        self.fetch, self.clock, self.pause = fetch, clock, pause
        self.keys, self.last = {}, None

    def get(self, kid):
        if kid not in self.keys and (self.last is None or self.clock() >= self.last + self.pause):
            self.last = self.clock()
            try:
                self.keys = self.fetch()
            except OSError:
                pass
        return self.keys[kid]`],
],
/* == end jwt-python == */
/* == authorization-python == */
'authorization-python': [
  ["m", "What is the difference between authentication and authorisation?", ["None","Authentication: who are you? Authorisation: may you do this?","The first is for people, the second for services","The first is on the server, the second in the browser"], 1, "The first is solved once per session, the second at every request and for every object."],
  ["m", "Ann is logged in, changes the number in the address and sees Ben’s invoice. What is missing?", ["A longer session number","HTTPS","A check whether this invoice belongs to her","A stronger password"], 2, "This is broken access control, the first place of the OWASP list."],
  ["m", "What should a policy function return for an action it does not know?", ["No","Yes","The answer of the last request","An empty list"], 0, "Default deny: what no rule allows is forbidden."],
  ["m", "Why should code ask for permissions and not for roles?", ["Permissions are shorter","Roles must not be stored","It is faster","A new or changed role then needs no change in the code"], 3, "Only the table “role → permissions” changes."],
  ["m", "Your roles are called `support_de_500` and `support_fr_1000`. What does this tell you?", ["You need more roles","Conditions about the object have been pressed into roles","The names are too short","Everything is fine"], 1, "Country and amount belong into a rule that looks at the order."],
  ["m", "What does ABAC decide by?", ["The order of the requests","The name of the role only","Properties of person, object and circumstances","Random numbers"], 2, "For example `order.total <= user.limit and order.country == user.country`."],
  ["m", "For which case are relations (ReBAC) the natural model?", ["Sharing of folders and documents, teams within teams","A shop with one administrator","Password rules","Rate limits"], 0, "The right follows from a path: Ann edits the folder, and the document lies in it."],
  ["m", "Where does the exact check for an object belong?", ["In the template that shows the button","In the proxy","In the browser","In the service function that loads the object"], 3, "All ways lead through it: page, API, command line and background job."],
  ["m", "A button is hidden for people without the right. Is this enough?", ["Yes","No, a request can be sent without the button","Yes, if JavaScript is on","Only for administrators"], 1, "It is friendly but no protection."],
  ["m", "A list is loaded completely, and forbidden rows are removed afterwards. What goes wrong?", ["Nothing","The rows get mixed up","Pages have gaps, counts and sums betray foreign data, and it is slow","The database is locked"], 2, "The rule belongs into the query, from which list, search and sum begin."],
  ["m", "What does row-level security in PostgreSQL do?", ["The database adds the condition of the policy to each query","It encrypts each row","It locks rows while writing","It stores who has read a row"], 0, "So a forgotten `WHERE tenant_id = …` shows no foreign data."],
  ["m", "Why must the value `app.tenant` be valid only for the transaction?", ["Otherwise it is too slow","PostgreSQL forbids it otherwise","Because of backups","The connection goes back to the pool, and the next request would inherit it"], 3, "`set_config(name, value, true)` ends with the transaction."],
  ["m", "Which user is not affected by a normal row-level policy?", ["Each new user","The owner of the table and superusers","The user with the most rows","Nobody"], 1, "So the application gets its own database user, and the table `FORCE ROW LEVEL SECURITY`."],
  ["m", "What does `WITH CHECK` add in a policy?", ["It checks the types","It checks the password","It stops rows from being written that do not fulfil the condition","It counts the rows"], 2, "`USING` is about which rows can be seen, `WITH CHECK` about those that are written."],
  ["m", "When does a policy engine such as OPA or Cedar pay off?", ["When several services in different languages need the same rules","For every web page","When there are two roles","If there are no tests"], 0, "For one Python application a module with functions is clearer and can be tested with pytest."],
  ["m", "Which answer suits a foreign order if its existence should stay secret?", ["200 with an empty body","500","401","404"], 3, "403 would confirm that the number exists."],
  ["m", "Why should fine rights not stand in a token that is valid for an hour?", ["Tokens cannot contain text","They show the state at the time of issue; a right taken away continues to work","They would be encrypted","Because of the length of the address"], 1, "Rough things such as the tenant may stand in it. The rest is decided with current data."],
  ["m", "Which tests are most often missing?", ["Those for the start page","Those for administrators","Those which expect that something forbidden does not work","Those for the login"], 2, "If something allowed fails, somebody complains. If something forbidden works, nobody says so."],
  ["m", "How do you recognise somebody who counts up order numbers?", ["Many refusals from one person within a short time in the log","By the password","By the size of the database","Not at all"], 0, "Therefore refusals are logged with who, what, which object and which rule."],
  ["m", "How should support help a customer who has a problem in their account?", ["Ask for the password","Reset the password","Use a common administrator account","With a limited, visible and logged change of identity"], 3, "The log then shows both: who acted and for whom."],
  ["o", `ROLES = {"support": {"read", "refund"}, "stock": {"read"}}
def has(roles, permission):
    return any(permission in ROLES.get(r, ()) for r in roles)
print(has({"stock", "support"}, "refund"), has({"stock"}, "refund"), has({"boss"}, "read"))`, ["True False True","True False False","True True False","KeyError"], 1, "One fitting role is enough. An unknown role has no permissions."],
  ["o", `RULES = {"read": lambda u, o: o["owner"] == u}
def can(u, action, o):
    return RULES.get(action, lambda u, o: False)(u, o)
o = {"owner": "ann"}
print(can("ann", "read", o), can("ann", "delete", o))`, ["True True","True KeyError","True False","False False"], 2, "There is no rule for `delete`, so the default applies: no."],
  ["o", `orders = {1: "ann", 2: "ben"}
def get(user, id):
    return 200 if orders.get(id) == user else 404
print(get("ann", 1), get("ann", 2), get("ann", 3))`, ["200 404 404","200 403 404","200 200 404","200 404 KeyError"], 0, "Foreign and missing look the same, so nobody learns which numbers exist."],
  ["o", `rows = [("ann", 10), ("ben", 20), ("ann", 30), ("ben", 40)]
page = [r for r in rows[:2] if r[0] == "ann"]
right = [r for r in rows if r[0] == "ann"][:2]
print(len(page), len(right), len(rows))`, ["2 2 4","1 1 4","1 2 2","1 2 4"], 3, "First cutting, then filtering gives a page with gaps. And the 4 betrays foreign rows."],
  ["o", `import sqlite3
db = sqlite3.connect(":memory:")
db.executescript("CREATE TABLE o(t, x); INSERT INTO o VALUES (7,1),(8,2),(7,3);")
def visible(t):
    return "(SELECT * FROM o WHERE t = ?)", (t,)
q, a = visible(7)
print(db.execute(f"SELECT count(*), sum(x) FROM {q}", a).fetchone())`, ["(3, 6)","(2, 4)","(2, 6)","(1, 2)"], 1, "Count and sum begin with the visible rows, so they are right by themselves."],
  ["o", `def approve(user, order):
    return order["total"] <= user["limit"] and order["by"] != user["id"]
u = {"id": 2, "limit": 500}
print([approve(u, o) for o in ({"total": 500, "by": 1}, {"total": 501, "by": 1}, {"total": 5, "by": 2})])`, ["[True, True, False]","[False, False, True]","[True, False, False]","[True, False, True]"], 2, "Exactly the limit is allowed. The last is small enough but their own order."],
  ["o", `edges = {"ann": {"team"}, "team": {"folder"}, "folder": {"doc"}}
def reach(a, b):
    return a == b or any(reach(n, b) for n in edges.get(a, ()))
print(reach("ann", "doc"), reach("doc", "ann"))`, ["True False","True True","False False","RecursionError"], 0, "The right follows from the path ann → team → folder → doc. It has a direction."],
  ["o", `def update(user, old, new):
    return old["owner"] == user and new["owner"] == user
print(update("ann", {"owner": "ann"}, {"owner": "ben"}), update("ann", {"owner": "ben"}, {"owner": "ann"}))`, ["True True","True False","False True","False False"], 3, "Both states are checked. Otherwise somebody pushes an object into a foreign account or takes one."],
  ["o", `pool = {"tenant": None}
def request(tenant=None):
    if tenant is not None:
        pool["tenant"] = tenant
    return pool["tenant"]
print(request(7), request())`, ["7 None","7 7","None None","7 0"], 1, "The second request has forgotten to set the value and inherits the customer of the first one."],
  ["o", `routes = {"/orders": "can", "/login": None, "/export": None}
PUBLIC = {"/login"}
print([p for p, check in routes.items() if check is None and p not in PUBLIC])`, ["['/login', '/export']","[]","['/export']","['/orders']"], 2, "Such a test over all routes finds the forgotten one before the release."],
  ["o", `class User:
    is_admin = False
u = User()
for k, v in {"name": "Eve", "is_admin": True}.items():
    setattr(u, k, v)
print(u.name, u.is_admin)`, ["Eve True","Eve False","AttributeError","None True"], 0, "Mass assignment: whoever takes over all sent fields also takes over this one."],
  ["o", `token = {"role": "admin", "exp": 100}
current = {"role": "user"}
now = 50
print(token["role"] if now < token["exp"] else "none", current["role"])`, ["user user","none user","admin admin","admin user"], 3, "The token still shows the old state, although the right was taken away long ago."],
  ["t", "Why is broken access control in first place of the OWASP list?", "Because a missing check cannot be seen. The page works, the tests for the allowed cases are green, and scanners do not know who may see what. In addition the check has to stand at each single way to each object: page, API, export, search, job. One forgotten place is enough, and to use it one only has to change a number in the address. What helps: one place for the rules with the default no, lists from a visible set, a test over all routes, and tests with two customers."],
  ["t", "Compare RBAC, ABAC and ReBAC.", "RBAC gives people roles and roles permissions. It is easy to explain and to check, but knows nothing about the single object. ABAC decides by a condition over properties of person, object and circumstances, such as amount, country or time; it can do almost everything but is harder to survey. ReBAC derives rights from connections, for example over folders and teams, and suits sharing. In practice I mix them: roles for the rough part, a condition at the object, relations where things are shared."],
  ["t", "How do you structure authorisation in a Python web application?", "At the edge a dependency checks the login and the rough permission. The rules stand in one module as pure functions, `can(user, action, obj)`, with the default no. The service functions load the object, ask `can`, and change it in the same transaction, so every way passes through it. For lists there is `visible_orders(user)`, which returns a query with the condition, and all searches, counts and exports begin with it. With several customers row-level security in the database is added."],
  ["t", "How do you prevent one customer from seeing the data of another in a SaaS product?", "In several layers. Each table has `tenant_id`, which comes from the session and never from the request. All queries begin with a function that adds this condition. Below it row-level security in PostgreSQL enforces it, with a value set per transaction and an own database user without special rights. Caches, files and search indexes also carry the tenant in the key. The tests create two customers, and one tries to read, change, delete, list and export the data of the other."],
  ["t", "What are the traps of row-level security?", "The owner of the table and superusers go around it, so the application needs its own user and the table `FORCE`. The value for the tenant must be set in each transaction and end with it, otherwise a connection from the pool brings the wrong customer. If it is missing, the query must give nothing or an error, not everything. `USING` does not cover writing by itself in every case, so I give `WITH CHECK` too. And the column needs an index, since the condition is added to each query."],
  ["t", "When do you answer 401, 403 and 404?", "401 if I do not know who is asking: no login, or an expired or invalid one. A new login helps. 403 if I know the person but they may not do it, and if they may know that the thing exists; a new login would not help. 404 if the existence itself is secret, as with foreign orders, because 403 would confirm that the number exists. What is important is that both cases, foreign and missing, look the same, also in the time and in the text. In the log I note the real reason."],
  ["t", "How do you test permissions?", "On three levels. The policy module gets a table with people, actions and objects, in which every cell says yes or no, written by somebody who knows the business. Then a test over all routes, which fails if one has neither a check nor stands on the short list of public ones. Then tests over HTTP with two customers: B tries everything with the objects of A, also over lists, search and export. In addition a test compares the rule for one object with the condition in the query, so that both do not drift apart."],
  ["t", "What do you think of a hidden button as a protection?", "It is a matter of friendliness: people should not see what they cannot use. But everything in the browser can be changed, and a request can be sent with curl without any page. So the server has to check every time. I use the same policy for both: the server delivers to the page which actions are allowed for this object, calculated by the same function `can`, and the page shows the buttons accordingly. So display and check fit together, and there is only one rule."],
  ["t", "Would you introduce a policy engine for your application?", "Only if there is a reason: several services in different languages which need the same rules, customers who define their own rules, or auditors who want to check rules without the code. For one application a Python module with functions is easier to read, faster, and can be tested with pytest. An engine brings a second language, a further service whose failure I have to consider, and the question of how it gets the data. Because everything goes through `can()`, I can change over later without touching the views."],
  ["t", "How do you give support staff access to customers’ accounts?", "With a change of identity that is limited and visible. The person logs in as themselves with a second factor, chooses the customer, gives a reason or ticket number, and gets a session for perhaps 30 minutes, mostly for reading only. In it both identities stand: who acts and for whom. Dangerous actions such as changing the password or paying out are blocked. Everything is logged with both names, the customer can see it, and a banner in the page shows the state. Passwords are never asked for."],
  ["c", "A policy with the default no", "Write the class `Policy` with `role(name, *permissions)`, a decorator `rule(permission)` for a condition `f(user, obj)`, and `can(user, permission, obj=None)`. `user` is a dict with `roles` and `tenant`. It is allowed only if one of the roles has the permission (`\"order:*\"` in a role covers all that begin with `order:`), and, if `obj` is given, `obj[\"tenant\"]` is equal to that of the user, and all conditions registered for this permission give True. If a condition raises an exception, the answer is no. The result is always a bool.", `class Policy:
    def __init__(self):
        self.roles, self.rules = {}, {}

    def role(self, name, *permissions):
        self.roles[name] = permissions

    def rule(self, permission):
        def wrap(f):
            self.rules[permission] = f
            return f
        return wrap

    def can(self, user, permission, obj=None):
        return any(permission in self.roles[r] for r in user["roles"])`, `p = Policy()
p.role("buyer", "order:read", "order:cancel")
p.role("boss", "order:*")
@p.rule("order:cancel")
def open_only(user, o):
    return o["status"] == "open"
@p.rule("order:cancel")
def own(user, o):
    return o["by"] == user["id"] or "boss" in user["roles"]
assert open_only.__name__ == "open_only"
ann = {"id": 1, "tenant": 7, "roles": ["buyer"]}
boss = {"id": 2, "tenant": 7, "roles": ["ghost", "boss"]}
o = {"tenant": 7, "status": "open", "by": 1}
assert p.can(ann, "order:read") is True and p.can(ann, "order:read", o) is True
assert p.can(ann, "order:delete", o) is False and p.can(ann, "stock:read") is False
assert p.can(boss, "order:delete", o) is True and p.can(boss, "orders:read") is False
assert p.can({"id": 3, "tenant": 7, "roles": ["ghost"]}, "order:read") is False
assert p.can(ann, "order:cancel", o) is True
assert p.can(ann, "order:cancel", {**o, "by": 5}) is False, "both conditions"
assert p.can(ann, "order:cancel", {**o, "status": "sent"}) is False
assert p.can(boss, "order:cancel", {**o, "by": 5}) is True
assert p.can(boss, "order:read", {**o, "tenant": 8}) is False, "the outer border"
assert p.can(ann, "order:cancel", {"tenant": 7}) is False, "an error in a rule means no"
@p.rule("order:read")
def strange(user, o):
    return "yes"
assert p.can(ann, "order:read", o) is False, "only True counts"`, `class Policy:
    def __init__(self):
        self.roles, self.rules = {}, {}

    def role(self, name, *permissions):
        self.roles[name] = set(permissions)

    def rule(self, permission):
        def wrap(f):
            self.rules.setdefault(permission, []).append(f)
            return f
        return wrap

    def can(self, user, permission, obj=None):
        star = permission.split(":")[0] + ":*"
        if not any({permission, star} & self.roles.get(r, set()) for r in user["roles"]):
            return False
        if obj is None:
            return True
        try:
            return obj["tenant"] == user["tenant"] and all(f(user, obj) is True for f in self.rules.get(permission, ()))
        except Exception:
            return False`],
  ["c", "Rights through folders", "Write `access(user, item, grants, parents, groups)` → `\"edit\"`, `\"view\"` or None. `grants` is a dict `(who, item) → \"view\"|\"edit\"`; `parents` gives item → folder above it; `groups` gives who → set of groups to which they belong (groups can belong to groups, circles are possible). The rights of all groups and of all folders above count, and the strongest wins.", `def access(user, item, grants, parents, groups):
    return grants.get((user, item))`, `parents = {"doc": "f1", "f1": "root", "note": "root"}
groups = {"ann": {"dev"}, "dev": {"staff"}, "staff": {"dev"}, "ben": set()}
grants = {("staff", "root"): "view", ("dev", "f1"): "edit", ("ben", "doc"): "view", ("eve", "f1"): "view", ("eve", "root"): "edit"}
def a(u, i): return access(u, i, grants, parents, groups)
assert a("ben", "doc") == "view" and a("ben", "f1") is None, "rights do not go upwards"
assert a("ann", "doc") == "edit", "group and folder"
assert a("ann", "note") == "view", "group of a group"
assert a("ann", "root") == "view"
assert a("eve", "doc") == "edit", "the strongest wins"
assert a("nobody", "doc") is None and a("ann", "unknown") is None
assert access("x", "a", {}, {"a": "b", "b": "a"}, {}) is None, "a circle of folders must end"`, `def access(user, item, grants, parents, groups):
    who, todo = set(), [user]
    while todo:
        w = todo.pop()
        if w not in who:
            who.add(w)
            todo.extend(groups.get(w, ()))
    items = set()
    while item is not None and item not in items:
        items.add(item)
        item = parents.get(item)
    found = {grants.get((w, i)) for w in who for i in items}
    return "edit" if "edit" in found else "view" if "view" in found else None`],
  ["c", "Only visible rows", "Write the class `Orders(db, user)` for the table `orders(id, tenant, user_id, status, total)` in SQLite. `user` has `id`, `tenant`, `roles`. Visible are the rows of the own tenant, and without the role `\"auditor\"` only the own ones. `list(status=None)` → sorted ids, `get(id)` → `(id, status, total)` or `LookupError`, `total()` → sum (0 without rows), `cancel(id)` sets the status to `cancelled` if the row is visible, belongs to the person themselves and is `open`; otherwise `LookupError` if not visible, else `PermissionError`.", `class Orders:
    def __init__(self, db, user):
        self.db, self.user = db, user

    def list(self, status=None):
        return [r[0] for r in self.db.execute("SELECT id FROM orders ORDER BY id")]

    def get(self, id):
        return self.db.execute("SELECT id, status, total FROM orders WHERE id = ?", (id,)).fetchone()

    def total(self):
        return self.db.execute("SELECT sum(total) FROM orders").fetchone()[0]

    def cancel(self, id):
        self.db.execute("UPDATE orders SET status = 'cancelled' WHERE id = ?", (id,))`, `import sqlite3
db = sqlite3.connect(":memory:")
db.executescript("""CREATE TABLE orders(id, tenant, user_id, status, total);
INSERT INTO orders VALUES (1,7,1,'open',10),(2,7,1,'sent',20),(3,7,2,'open',40),(4,8,1,'open',80);""")
def U(id, tenant, *roles): return {"id": id, "tenant": tenant, "roles": set(roles)}
def raises(exc, f, *a):
    try:
        f(*a)
    except exc:
        return True
    return False
ann, aud, new = Orders(db, U(1, 7)), Orders(db, U(9, 7, "auditor")), Orders(db, U(5, 9, "auditor"))
assert ann.list() == [1, 2] and ann.list("open") == [1]
assert aud.list() == [1, 2, 3] and new.list() == []
assert ann.list("x' OR 1=1 --") == []
assert ann.get(1) == (1, "open", 10) and aud.get(3) == (3, "open", 40)
assert raises(LookupError, ann.get, 3) and raises(LookupError, ann.get, 4) and raises(LookupError, aud.get, 4)
assert (ann.total(), aud.total(), new.total()) == (30, 70, 0)
assert raises(LookupError, ann.cancel, 3) and raises(LookupError, ann.cancel, 99)
assert raises(PermissionError, ann.cancel, 2), "already sent"
assert raises(PermissionError, aud.cancel, 3), "may see it, but not change it"
ann.cancel(1)
assert ann.get(1) == (1, "cancelled", 10) and raises(PermissionError, ann.cancel, 1)
assert db.execute("SELECT count(*) FROM orders WHERE status = 'cancelled'").fetchone() == (1,)`, `class Orders:
    def __init__(self, db, user):
        self.db, self.user = db, user

    def _select(self, columns, more="", **args):
        where = "tenant = :tenant"
        if "auditor" not in self.user["roles"]:
            where += " AND user_id = :me"
        args |= {"tenant": self.user["tenant"], "me": self.user["id"]}
        return self.db.execute(f"SELECT {columns} FROM orders WHERE {where} {more}", args)

    def list(self, status=None):
        more = "ORDER BY id" if status is None else "AND status = :status ORDER BY id"
        return [r[0] for r in self._select("id", more, status=status)]

    def get(self, id):
        row = self._select("id, status, total", "AND id = :id", id=id).fetchone()
        if row is None:
            raise LookupError(id)
        return row

    def total(self):
        return self._select("coalesce(sum(total), 0)").fetchone()[0]

    def cancel(self, id):
        self.get(id)
        done = self.db.execute("UPDATE orders SET status = 'cancelled' WHERE id = ? AND tenant = ? AND user_id = ? "
                               "AND status = 'open'", (id, self.user["tenant"], self.user["id"])).rowcount
        if not done:
            raise PermissionError(id)`],
],
/* == end authorization-python == */
/* == password-storage == */
'password-storage': [
  ["m", "Why should passwords be hashed and not encrypted?", ["Encryption is slower","Encryption can be reversed with the key, and the key is often stolen together with the table","Hashes are shorter","Encrypted text cannot be stored in a database"], 1, "The server only has to check, never to read. So there should be no way back at all."],
  ["m", "What is the main fault of SHA-256 for passwords?", ["It is far too fast: billions of guesses per second on a graphics card","It has collisions that are easy to find","Its output is too short","It is not allowed in Europe"], 0, "Speed is a virtue for files and a fault here."],
  ["m", "What does a salt prevent?", ["Guessing the password of one user","Theft of the table","Finished tables, and one guess that is compared with all users at once","Weak passwords"], 2, "A single guess stays as cheap as before. For that you need a slow function."],
  ["m", "Where is the salt stored?", ["In the secret manager","In the browser","Nowhere, it is calculated from the e-mail address","Next to the hash, usually inside the same str"], 3, "It is public. At the login the server needs it for the calculation."],
  ["m", "Which property makes Argon2 expensive for graphics cards?", ["A secret algorithm","It needs much memory for each calculation","It works only with ASCII","It needs an internet connection"], 1, "A card has thousands of cores but little memory per core. This is called memory-hard."],
  ["m", "What does `PasswordHasher().verify(stored, wrong)` do?", ["It returns False","It returns None","It raises `VerifyMismatchError`","It locks the account"], 2, "So a forgotten `if` cannot let anybody in."],
  ["m", "What is contained in `$argon2id$v=19$m=65536,t=3,p=4$…$…`?", ["Method, version, parameters, salt and hash","Only the hash","The encrypted password","The pepper"], 0, "Each row knows how it was made. So old and new parameters can exist side by side."],
  ["m", "How do you find good cost parameters?", ["As high as the library allows","Copy them from a blog","Always the minimum","Measure on the real server, about 50 to 250 ms, and calculate the memory"], 3, "Memory per hash × simultaneous logins must fit in the container."],
  ["m", "What do you do with 10,000 hashes that have old parameters?", ["Calculate them again in the night","At the next login: check, then store a new hash","Ask everybody to change the password","Nothing, they stay for ever"], 1, "`check_needs_rehash` tells you. Only at the login do you have the password."],
  ["m", "And with rows that still have plain MD5 and whose users never log in?", ["Leave them","Decrypt MD5","Wrap them: store Argon2 of the MD5 value and mark the row","Publish them"], 2, "So the weak values disappear at once. At the login you calculate both."],
  ["m", "The login answers in 5 ms for unknown addresses and in 100 ms for known ones. What is the problem?", ["Everybody can find out who has an account","The database is too slow","The hash is too short","There is none"], 0, "Calculate against a dummy hash if the user does not exist."],
  ["m", "How should “forgot password” answer for an unknown address?", ["“This address is not registered”","With a 404","With a new account","Exactly as for a known one: “If there is an account, we have sent a mail”"], 3, "And in the same time, so send the mail in the background."],
  ["m", "What is a pepper?", ["A second salt per user","A secret that is the same for all and lies outside the database","The cost factor of bcrypt","A list of forbidden passwords"], 1, "If only the table is stolen, no guess can be checked without it."],
  ["m", "Why is SHA-256 good enough for a reset token of `secrets.token_urlsafe(32)`?", ["Tokens are not important","Because it expires","The token is random with 256 bits, so guessing is hopeless at any speed","Because the mail is encrypted"], 2, "Slow functions are for values that people choose."],
  ["m", "What is right for a reset token?", ["Valid briefly, only once, stored as a hash, old ones void","Valid until it is used","The user id with a date, not signed","The same for all requests of the user"], 0, "It is as valuable as the password itself."],
  ["m", "What must happen after a password has been changed by a reset?", ["Nothing","The account is deleted","The new password is sent by mail","All sessions of the user end, and a mail reports the change"], 3, "Perhaps a thief is still logged in with an old session."],
  ["m", "Which rule for new passwords follows the current NIST guideline?", ["A capital, a digit and a special character","Length, and a comparison with known passwords","A new one every 90 days","At most 16 characters"], 1, "Rules about characters lead to `Password1!`. A change is demanded only on suspicion."],
  ["m", "How does “Have I Been Pwned” check a password without learning it?", ["It gets the password over HTTPS","It gets the bcrypt hash","It gets the first five characters of the SHA-1 value and returns all matching endings","It asks the browser"], 2, "You compare the endings yourself. This is called k-anonymity."],
  ["m", "Why should a limiter stand before the hash calculation?", ["Each calculation costs memory and time, so wrong logins could bring down the server","Otherwise the hash is wrong","Because of the salt","It does not matter"], 0, "64 MiB × 1,000 simultaneous attempts is more than any container has."],
  ["m", "How do you call Argon2 in an `async def` view?", ["Directly, it is fast enough","In a new process for each login","Not at all","With `await asyncio.to_thread(ph.verify, stored, typed)`"], 3, "100 ms on the event loop stop everybody. In the thread the library releases the GIL."],
  ["o", `import hashlib
a = hashlib.sha256(b"123456").hexdigest()
b = hashlib.sha256(b"123456").hexdigest()
print(a == b, len(a))`, ["False 64","True 64","True 32","True 256"], 1, "Same input, same output: without a salt equal passwords can be seen. 256 bits are 64 hex characters."],
  ["o", `import hashlib, secrets
def store(pw):
    s = secrets.token_bytes(16)
    return s + hashlib.sha256(s + pw).digest()
def check(row, pw):
    return hashlib.sha256(row[:16] + pw).digest() == row[16:]
a, b = store(b"x"), store(b"x")
print(a == b, check(a, b"x"), check(b, b"y"))`, ["True True False","False False False","False True False","False True True"], 2, "The salt makes the rows different and lies in the row, so checking still works."],
  ["o", `import hmac
print(hmac.compare_digest("abc", "abc"), hmac.compare_digest(b"abc", b"abd"))`, ["True False","True True","abc abd","TypeError"], 0, "It takes the same time wherever the first difference is."],
  ["o", `import hmac
try:
    print(hmac.compare_digest("é", "é"))
except TypeError:
    print("TypeError")`, ["True","False","UnicodeEncodeError","TypeError"], 3, "str is accepted only in ASCII. Encode other texts to bytes first."],
  ["o", `import secrets
t = secrets.token_urlsafe(32)
print(len(t), len(secrets.token_bytes(16)), len(secrets.token_hex(16)))`, ["32 16 16","43 16 32","43 16 16","64 32 32"], 1, "The number means bytes. Base64 makes 43 characters of 32 bytes, hex doubles."],
  ["o", `stored = "$argon2id$v=19$m=65536,t=3,p=4$c2FsdA$aGFzaA"
_, method, version, params, salt, digest = stored.split("$")
p = dict(x.split("=") for x in params.split(","))
print(method, int(p["m"]) // 1024, p["t"])`, ["argon2id 65536 3","argon2id 64 4","argon2id 64 3","v=19 64 3"], 2, "`m` is in KiB, so 65536 are 64 MiB. `t` is the number of rounds."],
  ["o", `import hashlib
pw = b"a" * 100
def bcrypt_like(p):
    return hashlib.sha256(p[:72]).hexdigest()
print(bcrypt_like(pw) == bcrypt_like(b"a" * 72), bcrypt_like(pw) == bcrypt_like(b"a" * 71))`, ["True False","False False","True True","False True"], 0, "bcrypt uses only 72 bytes. Everything after that would not count, so newer versions raise an error."],
  ["o", `import hashlib
a = hashlib.pbkdf2_hmac("sha256", b"pw", b"salt", 1000)
b = hashlib.pbkdf2_hmac("sha256", b"pw", b"salt", 1001)
print(len(a), a == b)`, ["64 False","32 True","1000 False","32 False"], 3, "One more round gives something completely different. So the number must be stored with the hash.", {"local":"needs OpenSSL"}],
  ["o", `def login(db, dummy, verify, email, typed):
    stored = db.get(email)
    ok = verify(stored or dummy, typed)
    return ok and stored is not None
calls = []
def verify(h, t):
    calls.append(h)
    return h == t
print(login({"ann": "1"}, "D", verify, "ben", "D"), login({"ann": "1"}, "D", verify, "ann", "1"), calls)`, ["True True ['D', '1']","False True ['D', '1']","False True ['1']","False False ['D', '1']"], 1, "For ben the dummy is calculated too, but even the right dummy password does not let him in."],
  ["o", `import hashlib
sha1 = hashlib.sha1(b"password").hexdigest().upper()
print(sha1[:5], len(sha1[5:]))`, ["5BAA6 40","passw 35","5BAA6 35","5BAA61E4 32"], 2, "Only the first five characters are sent. The service returns all endings that belong to them."],
  ["o", `rows = {"ann": ("md5", "h1"), "ben": ("argon2", "h2")}
rows = {u: (k, h) if k == "argon2" else ("argon2(md5)", f"A({h})") for u, (k, h) in rows.items()}
print(rows["ann"], rows["ben"][0])`, ["('argon2(md5)', 'A(h1)') argon2","('argon2', 'h1') argon2","('md5', 'h1') argon2","('argon2(md5)', 'A(h1)') argon2(md5)"], 0, "Old values are wrapped without knowing the password. The mark tells the login how to calculate."],
  ["o", `mib, logins, limit = 64, 40, 2048
print(mib * logins, mib * logins <= limit)`, ["2560 True","104 True","1600 True","2560 False"], 3, "40 logins at once need 2.5 GiB. A smaller limit of simultaneous calculations or less memory helps."],
  ["t", "How do you store passwords, and why in this way?", "With Argon2id through a library. The function is slow and needs much memory, so that a thief who has the table can make only few guesses per second, even with graphics cards. The salt is random for each hash, so equal passwords look different and finished tables are useless. Method, parameters and salt stand in the stored str, therefore I can raise the cost and renew old hashes at the login. Before the calculation stands a rate limit, and unknown users cost the same time as known ones."],
  ["t", "Explain the difference between hash, salt, cost and pepper.", "The hash function turns the password into a value that cannot be reversed. The salt is random and public and makes each result unique; it stops tables and mass comparison. The cost, in time and memory, determines how expensive one guess is and is the real protection against guessing. The pepper is a secret key, the same for all, outside the database; if only the table is stolen, no guess can be checked. The first three belong to every good library, the pepper is an addition."],
  ["t", "Why is a slow hash function no problem for the login but one for the attacker?", "A login needs one calculation, and 100 ms are hardly noticed next to network and page. An attacker needs one for each guess, and there are millions or billions of guesses per user. If a fast function allows ten billion per second and Argon2 only some thousand, then the time grows by a factor of a million. I must consider the load for myself, though: memory times simultaneous logins, a limiter before it, and in asynchronous programs a thread."],
  ["t", "How do you move a table with unsalted MD5 to Argon2?", "In one night I calculate Argon2 over every MD5 value, with a mark such as `argon2(md5)`, and delete the MD5 column. From now on the login calculates MD5 and then Argon2 and compares. If it was successful, I have the password and store a clean Argon2id hash with the normal mark. So nobody has to do anything, and the weak values are gone at once. Afterwards I delete old backups and copies in test systems, because they still contain the old column."],
  ["t", "Which information can a login form give away, and how do you prevent it?", "Whether an account exists: through different texts, status codes, response times, or through the forms for registration and forgotten passwords. I answer always with the same text and status, calculate a dummy hash if the user is unknown, send mails in the background, and at registration say “we have sent a mail”, whose content differs. A limit per address and per account slows down trying. A locked account must not have a message of its own either, or it confirms the existence."],
  ["t", "How do you design “forgot password”?", "The form always gives the same answer. If the account exists, I create `secrets.token_urlsafe(32)`, store only its SHA-256 value with user and expiry, and make older ones void. The link goes by mail, with an address from the settings. On use I look up the hash, check the time, delete the row in the same transaction, set the new password and end all sessions. A mail reports the change. The page sends `Referrer-Policy: no-referrer`, so that the token does not reach other sites."],
  ["t", "When do you use a fast hash function for secrets, and when not?", "It depends on who has chosen the value. A human password comes from a small set, so guessing is worth it, and only cost helps. A token or an API key from `secrets` with 256 bits cannot be guessed even at a trillion attempts per second, so SHA-256 is enough. It also has an advantage: the value is always the same, so I can find the row through an index. With Argon2 and a salt I would have to try each row. Comparisons are made with `hmac.compare_digest` or through the index lookup."],
  ["t", "What do you say to “passwords must have a special character and change every 90 days”?", "Both rules make passwords worse. People append `1!` and count up at each change, and attackers know that. The guideline of NIST now forbids both: instead a minimum length, at least 15 characters without a second factor, at least 64 allowed, all characters, and a comparison with lists of known passwords. A change is demanded only if there is a sign of theft. In addition I offer a second factor or passkeys, allow pasting from a password manager and limit the attempts."],
  ["t", "What can go wrong with Argon2 in production?", "Memory: 64 MiB times many simultaneous logins can exceed the limit of the container, which is then killed. So I limit the number of parallel calculations and the attempts per address. Time: on the server it may be slower than on the laptop, so measure there. Event loop: in `async def` it belongs in a thread. Errors: if I catch every exception as “wrong password”, a damaged hash remains unnoticed. And very long inputs are cut off with a limit before the calculation, for example at 1,000 characters."],
  ["t", "Why should you not write your own scheme, and what may you write yourself?", "Mistakes in cryptography are not visible: everything works, only an attacker finds the gap, for example an unequal time, a salt that is too short, or a comparison with `==`. Libraries have been checked by many people and are kept up to date. I write what lies around them: when to hash, the limiter, equal answers, renewal at the login, tokens and their expiry. For learning it is good to build PBKDF2 once and to compare it with published test values, but not to use it for real users."],
  ["c", "PBKDF2 by hand", "Write `pbkdf2(password, salt, rounds, length)` (all bytes; SHA-256). Block i (from 1): `U1 = HMAC(password, salt + i as 4 bytes big-endian)`, `Un = HMAC(password, Un-1)`; the block is the XOR of all U. Join blocks and cut to `length`. Write also `check(password, salt, rounds, expected)` with a comparison in constant time (`hmac.compare_digest`).", `import hashlib
import hmac

def pbkdf2(password, salt, rounds, length):
    for _ in range(rounds):
        password = hashlib.sha256(salt + password).digest()
    return password[:length]

def check(password, salt, rounds, expected):
    return pbkdf2(password, salt, rounds, len(expected)) == expected`, `import hmac
assert pbkdf2(b"password", b"salt", 1, 32).hex() == "120fb6cffcf8b32c43e7225256c4f837a86548c92ccc35480805987cb70be17b"
assert pbkdf2(b"password", b"salt", 2, 32).hex() == "ae4d0c95af6b46d32d0adff928f06dd02a303f8ef3c251dfd6e2d85a95474c43"
long = pbkdf2(b"passwordPASSWORDpassword", b"saltSALTsaltSALTsaltSALTsaltSALTsalt", 1, 40)
assert len(long) == 40 and long[:32] == pbkdf2(b"passwordPASSWORDpassword", b"saltSALTsaltSALTsaltSALTsaltSALTsalt", 1, 32)
assert long[32:] != long[:8], "the second block has its own number"
used = []
real = hmac.compare_digest
hmac.compare_digest = lambda a, b: used.append(1) or real(a, b)
try:
    good = pbkdf2(b"x", b"s", 5, 32)
    assert check(b"x", b"s", 5, good) and not check(b"y", b"s", 5, good) and not check(b"x", b"s", 6, good)
finally:
    hmac.compare_digest = real
assert len(used) == 3, "compare in constant time"`, `import hmac

def pbkdf2(password, salt, rounds, length):
    out, i = b"", 1
    while len(out) < length:
        u = hmac.new(password, salt + i.to_bytes(4, "big"), "sha256").digest()
        acc = int.from_bytes(u, "big")
        for _ in range(rounds - 1):
            u = hmac.new(password, u, "sha256").digest()
            acc ^= int.from_bytes(u, "big")
        out += acc.to_bytes(32, "big")
        i += 1
    return out[:length]

def check(password, salt, rounds, expected):
    return hmac.compare_digest(pbkdf2(password, salt, rounds, len(expected)), expected)`],
  ["c", "A login that keeps quiet", "Write the class `Auth(hasher)` with `register(email, pw)` and `login(email, pw)` → True or False. `hasher` has `hash(pw)`, `verify(stored, pw)` (raises `Mismatch`) and `outdated(stored)`. Rules: `verify` is called exactly once per login, also for unknown addresses (dummy hash, made once in the constructor), and an unknown address never logs in. E-mail addresses are compared without regard to capitals and outer spaces. After a successful login an outdated hash is replaced. Other exceptions than `Mismatch` fly on.", `class Mismatch(Exception):
    pass

class Auth:
    def __init__(self, hasher):
        self.hasher, self.users = hasher, {}

    def register(self, email, pw):
        self.users[email] = self.hasher.hash(pw)

    def login(self, email, pw):
        if email not in self.users:
            return False
        try:
            self.hasher.verify(self.users[email], pw)
        except Exception:
            return False
        return True`, `class H:
    version, calls = 1, 0
    def hash(self, pw):
        return f"{self.version}:{pw}"
    def verify(self, stored, pw):
        self.calls += 1
        if ":" not in stored:
            raise ValueError("damaged hash")
        if stored.split(":", 1)[1] != pw:
            raise Mismatch
        return True
    def outdated(self, stored):
        return not stored.startswith(f"{self.version}:")
h = H()
a = Auth(h)
a.register(" Ann@X.example", "secret")
assert a.login("ann@x.example ", "secret") is True and h.calls == 1
assert a.login("ann@x.example", "wrong") is False and h.calls == 2
assert a.login("ben@x.example", "secret") is False and h.calls == 3, "same work for unknown users"
dummy = [v for v in vars(a).values() if isinstance(v, str)]
for d in dummy:
    assert a.login("ben@x.example", d.split(":", 1)[-1]) is False, "the dummy password lets nobody in"
h.version = 2
a.login("ann@x.example", "wrong")
assert list(a.users.values()) == ["1:secret"], "renew only after a success"
a.login("ann@x.example", "secret")
assert list(a.users.values()) == ["2:secret"]
a.users[next(iter(a.users))] = "broken"
try:
    a.login("ann@x.example", "secret")
except ValueError:
    pass
else:
    raise AssertionError("a damaged hash must be noticed")`, `class Mismatch(Exception):
    pass

class Auth:
    def __init__(self, hasher):
        self.hasher, self.users = hasher, {}
        self.dummy = hasher.hash("dummy")

    @staticmethod
    def key(email):
        return email.strip().lower()

    def register(self, email, pw):
        self.users[self.key(email)] = self.hasher.hash(pw)

    def login(self, email, pw):
        key = self.key(email)
        stored = self.users.get(key)
        try:
            self.hasher.verify(stored or self.dummy, pw)
        except Mismatch:
            return False
        if stored is None:
            return False
        if self.hasher.outdated(stored):
            self.users[key] = self.hasher.hash(pw)
        return True`],
  ["c", "Reset tokens", "Write the class `Resets(clock, life)`. `create(user)` returns a random token (at least 32 characters) and makes older tokens of this user void; `rows` contains only the SHA-256 hex value as the key, never the token. `redeem(token)` returns the user, exactly once and only before `life` seconds have passed, otherwise None. `cleanup()` removes expired rows and returns their number.", `class Resets:
    def __init__(self, clock, life):
        self.clock, self.life, self.rows = clock, life, {}

    def create(self, user):
        token = str(len(self.rows)).zfill(32)
        self.rows[token] = user
        return token

    def redeem(self, token):
        return self.rows.get(token)

    def cleanup(self):
        return 0`, `import hashlib
now = [100]
r = Resets(lambda: now[0], 60)
a = r.create("ann")
b = r.create("ben")
assert len(a) >= 32 and a != b
assert set(r.rows) == {hashlib.sha256(t.encode()).hexdigest() for t in (a, b)}
assert a not in str(r.rows)
a2 = r.create("ann")
assert r.redeem(a) is None and len(r.rows) == 2, "the older token is void"
assert r.redeem(a2) == "ann" and r.redeem(a2) is None, "only once"
assert r.redeem("nonsense") is None
now[0] = 160
assert r.redeem(b) is None, "after exactly 60 s it is over"
r.create("eve")
c = r.create("cat")
now[0] = 219
assert r.redeem(c) == "cat"
now[0] = 230
assert r.cleanup() >= 1 and r.rows == {}
assert r.cleanup() == 0`, `import hashlib
import secrets

class Resets:
    def __init__(self, clock, life):
        self.clock, self.life, self.rows = clock, life, {}

    @staticmethod
    def key(token):
        return hashlib.sha256(token.encode()).hexdigest()

    def create(self, user):
        self.rows = {k: r for k, r in self.rows.items() if r[0] != user}
        token = secrets.token_urlsafe(32)
        self.rows[self.key(token)] = (user, self.clock() + self.life)
        return token

    def redeem(self, token):
        user, expires = self.rows.pop(self.key(token), (None, 0))
        return user if self.clock() < expires else None

    def cleanup(self):
        old = [k for k, (_, expires) in self.rows.items() if expires <= self.clock()]
        for k in old:
            del self.rows[k]
        return len(old)`],
],
/* == end password-storage == */
/* == sessions-cookies-python == */
'sessions-cookies-python': [
  ["m", "Why does a web application need cookies for a login?", ["Because passwords are too long for a header","HTTP requests are independent, so something must connect them","Because JavaScript demands it","To encrypt the connection"], 1, "The browser sends the cookie by itself with every request to the same site."],
  ["m", "What is wrong with `Set-Cookie: user_id=7` as a login?", ["The number is too short","Cookies can only contain text","The user can change the number and is then somebody else","Nothing, if HTTPS is used"], 2, "Everything that comes from the client was written by the client."],
  ["m", "What does an HMAC on a cookie do?", ["It lets the server notice every change","It hides the content","It makes the cookie shorter","It ends the session after an hour"], 0, "Without the key nobody can calculate a fitting value. But everybody can read the content."],
  ["m", "Which attribute keeps JavaScript from reading the cookie?", ["`Secure`","`SameSite`","`Path`","`HttpOnly`"], 3, "It does not prevent a script from sending requests, but the login cannot be carried away."],
  ["m", "What does `Secure` do?", ["It encrypts the value","The cookie is sent only over HTTPS","It signs the value","It forbids access by scripts"], 1, "Otherwise a single request to `http://` would show it to everybody in the WLAN."],
  ["m", "A foreign page sends a POST form to your shop. What does `SameSite=Lax` do?", ["The request is not sent","The browser asks the user","The request arrives without the cookie","The answer is hidden, but the cookie goes along"], 2, "With a link that the user follows (GET) the cookie does go along. So GET must change nothing."],
  ["m", "What does the prefix `__Host-` guarantee?", ["The browser accepts the cookie only with `Secure`, `Path=/` and without `Domain`","The value is encrypted","It works for all subdomains","It never expires"], 0, "So an insecure subdomain cannot plant a cookie with this name."],
  ["m", "What happens if you set `Domain=example.com`?", ["Only example.com gets the cookie","Nothing","The cookie becomes invalid","All subdomains get it too"], 3, "Without `Domain` only exactly this host gets it. This is the safer choice."],
  ["m", "What stands in the cookie of a server-side session?", ["The user’s data, encrypted","Only a random number","The password hash","The name of the server"], 1, "Everything else lies in the store and can be deleted there."],
  ["m", "How do you create a session number?", ["`random.random()`","The user id with the date","`secrets.token_urlsafe(32)`","`uuid1()`"], 2, "`random` can be predicted, and `uuid1` contains the time. `secrets` takes randomness from the operating system."],
  ["m", "A user logs out of a Flask application with the standard session. Is a copied cookie now worthless?", ["No, the signed cookie stays valid until its time runs out","Yes, the server deletes it","Yes, the signature changes","Only with HTTPS"], 0, "Flask’s standard session lies completely in the cookie. The server remembers nothing."],
  ["m", "What is session fixation?", ["The session never expires","The cookie is too large","Two users share a password","The attacker knows the number before the login, and it stays the same afterwards"], 3, "The cure: a new number at each login."],
  ["m", "When should the session number be changed?", ["At every request","At the login and at each change of rights or password","Once a year","Never, or the basket is lost"], 1, "The content moves to the new number, and the old one is deleted."],
  ["m", "What does a CSRF attack use?", ["A stolen password","A gap in TLS","The browser’s habit of sending cookies automatically","A weak session number"], 2, "The attacker sees neither the cookie nor the answer. The effect is enough."],
  ["m", "Why can a foreign page not read the CSRF token from your form?", ["The same-origin rule: it may send requests but not read the answers","The token is encrypted","Forms cannot be loaded","Because of `HttpOnly`"], 0, "That is why this token is a proof that the request comes from your own page."],
  ["m", "Which API needs no protection against CSRF?", ["One with a session cookie and JSON","One with `SameSite=None`","One that is only used by JavaScript","One that accepts only `Authorization: Bearer …` and no cookies"], 3, "The browser never adds this header by itself."],
  ["m", "Why does a session need an absolute end as well as an idle time?", ["To save memory","A stolen cookie that is used all the time would otherwise live for ever","Because browsers demand it","For the statistics"], 1, "Each request moves the idle time. The absolute end moves for nobody."],
  ["m", "Why is `localStorage` a worse place for a login than an `HttpOnly` cookie?", ["It is too small","It is deleted each day","Every script on the page can read it, also one from a foreign package","It is not available on phones"], 2, "With `HttpOnly` a script can act while the page is open, but not take the login with it."],
  ["m", "What happens if the `SECRET_KEY` of a Flask application becomes known?", ["Anybody can write a valid session for any user","Only the passwords must be changed","Nothing, the cookies are encrypted","The pages become slower"], 0, "Change it at once, and here without fallback keys."],
  ["m", "What is `SECRET_KEY_FALLBACKS` for?", ["For passwords of administrators","As a reserve when the server restarts","For test systems","Old keys are still accepted for checking while new cookies get the new key"], 3, "So a planned change throws nobody out. After a stolen key you must not use it."],
  ["o", `import hmac
def mac(t):
    return hmac.new(b"key", t.encode(), "sha256").hexdigest()[:8]
c = "user=7." + mac("user=7")
body, _, sig = c.rpartition(".")
print(hmac.compare_digest(mac(body), sig), hmac.compare_digest(mac("user=1"), sig))`, ["True True","True False","False False","False True"], 1, "The signature fits only the content for which it was calculated."],
  ["o", `import base64
cookie = "eyJyb2xlIjogImFkbWluIn0.c2ln"
data = cookie.split(".")[0]
print(base64.urlsafe_b64decode(data + "=" * (-len(data) % 4)).decode())`, ["binascii.Error","c2ln","{\"role\": \"admin\"}","eyJyb2xlIjogImFkbWluIn0"], 2, "Signed cookies are only coded, not encrypted. No key was needed for reading."],
  ["o", `from http.cookies import SimpleCookie
c = SimpleCookie("sid=abc; theme=dark")
print(c["sid"].value, len(c))`, ["abc 2","sid=abc 2","abc 1","abc; theme=dark 1"], 0, "The header `Cookie` contains all cookies in one line, separated by semicolons."],
  ["o", `from http.cookies import SimpleCookie
c = SimpleCookie()
c["sid"] = "x1"
c["sid"]["httponly"] = True
c["sid"]["path"] = "/"
print(c["sid"].OutputString())`, ["sid=x1; httponly=True; path=/","Set-Cookie: sid=x1","sid=x1; Path=/","sid=x1; HttpOnly; Path=/"], 3, "Attributes without a value stand there only by name."],
  ["o", `def lax(method, top_level, cross_site):
    return not cross_site or (top_level and method == "GET")
print(lax("POST", True, True), lax("GET", True, True), lax("GET", False, True))`, ["True True False","False True False","False True True","False False False"], 1, "Foreign form: no cookie. Followed link: cookie. Embedded picture: no cookie."],
  ["o", `now = 100
def valid(made, seen, idle=30, total=90):
    return now < seen + idle and now < made + total
print(valid(50, 80), valid(50, 60), valid(5, 99))`, ["True True True","True False True","True False False","False False False"], 2, "The second was idle too long. The third was just active but is over because of its age."],
  ["o", `rows = {"old": {"basket": ["tea"]}}
def login(sid, user):
    data = rows.pop(sid, {})
    rows["new"] = {**data, "user": user}
    return "new"
sid = login("old", "ann")
print("old" in rows, rows[sid])`, ["False {'basket': ['tea'], 'user': 'ann'}","True {'basket': ['tea'], 'user': 'ann'}","False {'user': 'ann'}","True {'user': 'ann'}"], 0, "The content moves, the old number is dead. This is what prevents fixation."],
  ["o", `import hashlib
rows = {hashlib.sha256(b"s3cret").hexdigest(): "ann"}
stolen = next(iter(rows))
def load(sid):
    return rows.get(hashlib.sha256(sid.encode()).hexdigest())
print(load("s3cret"), load(stolen))`, ["ann ann","None ann","None None","ann None"], 3, "Who steals the table has only hashes. As a session number they are worthless."],
  ["o", `import secrets
ids = {secrets.token_urlsafe(32) for _ in range(1000)}
print(len(ids), {len(i) for i in ids})`, ["1000 {32}","1000 {43}","999 {43}","1000 {64}"], 1, "32 random bytes become 43 characters. No two are equal."],
  ["o", `user = {"id": 7, "version": 3}
def valid(cookie):
    return cookie["id"] == user["id"] and cookie["version"] == user["version"]
old = {"id": 7, "version": 3}
user["version"] += 1
print(valid(old), valid({"id": 7, "version": 4}))`, ["True True","True False","False True","False False"], 2, "One number in the user’s row makes all older cookies void. But the row has to be loaded each time."],
  ["o", `keys = ["new", "old"]
def sign(t):
    return (t, keys[0])
def ok(cookie, accepted):
    return cookie[1] in accepted
c = ("x", "old")
print(ok(c, keys), sign("x")[1], ok(c, ["new"]))`, ["True new False","False new False","True old False","True new True"], 0, "Checking accepts both, signing uses the newest. At the end the old key is removed."],
  ["o", `def host(name, secure, path, domain):
    return not name.startswith("__Host-") or (secure and path == "/" and domain is None)
print(host("__Host-sid", True, "/", None), host("__Host-sid", True, "/", "example.com"), host("sid", False, "/x", None))`, ["True True True","True False False","False False True","True False True"], 3, "The browser rejects a `__Host-` cookie with a `Domain`. Other names have no such rules."],
  ["t", "Explain what happens between a login and the next request.", "The browser sends name and password, the server checks them, creates a random session number, stores under its hash who it is and until when, and answers with `Set-Cookie`. The browser stores the cookie and adds it to every following request to this host. The server reads the number, looks for the row, checks idle time and absolute time, and thus knows the user. At the logout it deletes the row and lets the cookie expire. The number replaces the password during this time, so it is protected like one."],
  ["t", "Which attributes do you give a session cookie, and against what does each help?", "`HttpOnly`, so that no script can read it, which limits the damage of XSS. `Secure`, so that it never goes over plain HTTP. `SameSite=Lax`, so that foreign pages cannot send it along with POST. `Path=/` and no `Domain`, so that no subdomain gets it, and the name `__Host-…`, by which the browser enforces exactly this. `Max-Age` fitting the absolute life, although the server decides. And the content is only a random number without any meaning."],
  ["t", "When do you use signed cookies, when sessions on the server?", "Signed cookies for small, harmless and short-lived things: language, the basket of a guest, the state during a login with Google. They need no store, but they are readable, limited to 4 KB and cannot be called back. For logins I use sessions on the server, because I want to be able to end them at once: at the logout, after a change of password, for a stolen device or a blocked account. The lookup in Redis costs less than a millisecond, which is almost never the problem."],
  ["t", "What is session fixation, and how do you test that you are protected?", "The attacker gives the victim a session number that they know, for example through a subdomain that can set cookies. If the number stays the same at the login, the attacker is logged in too. The protection is a new number at each change of rights, and the old one is deleted. The test: open the page as a guest, note the cookie, log in, compare: the value must be different. Then send a request with the old value: it must be an unknown guest."],
  ["t", "Explain CSRF and the layers of protection.", "A foreign page makes the browser send a request to my application, and the browser adds the cookie. The attacker sees no answer, but the change has happened. First layer: `SameSite=Lax`, so that foreign POST requests come without a cookie. Second: a token from the session in each form or header, which a foreign page cannot read. Third: check `Origin` or `Sec-Fetch-Site`. The condition is that GET changes nothing. If the application uses only bearer tokens and no cookies, the attack does not exist."],
  ["t", "Why is `HttpOnly` no complete protection against XSS?", "It only prevents a script from reading the cookie. But a script that runs in my page can send requests itself, and the browser adds the cookie; it can also read the CSRF token from the page, change forms and record the password. So the damage lasts as long as the page is open, and it does not leave with the login. The real protection against XSS is escaping in the templates, no `innerHTML` with foreign text, and a Content Security Policy. `HttpOnly` is a second line."],
  ["t", "How do you build “log out on all devices” and a list of active devices?", "Each session is a row with the user, the time of creation, the last activity, and a readable note such as browser and rough place. The list reads the rows of the user. Ending one deletes its row, ending all deletes all, except perhaps the current one. In Redis I additionally keep a set of the session keys per user. The same function runs after a change of password and when an account is blocked. With purely signed cookies it would not work, or only with a version number that I check on the server."],
  ["t", "How do you change the `SECRET_KEY` without throwing everybody out?", "I put the new key in front and the old one into the list of fallbacks. New cookies are signed with the new key, old ones are still accepted, and are signed anew when they are next written. After the longest life of a cookie I remove the old key. This is the planned change, for example once a year. If the key has been stolen, I must not do this: then the old key goes at once, all sessions end, and I look for traces of forged cookies."],
  ["t", "How long should a session live?", "It depends on what can be damaged. I set two limits: an idle time, after which an inactive session ends, and an absolute time that cannot be extended. For a bank some minutes and a day, for an internal tool half an hour and a working day, for a forum weeks. Both are checked on the server. For dangerous actions I ask for the password or the second factor again, so that the normal session can be longer. The activity is written at most once a minute, or each page view costs a write."],
  ["t", "“We store the token in localStorage because of CSRF.” What do you answer?", "It is right that a bearer token from `localStorage` cannot be used by CSRF. But every script on the page can read it, and a modern page has hundreds of foreign packages. A single gap is enough to carry it away and use it for days from elsewhere. CSRF can be prevented completely with `SameSite` and a token, XSS cannot be excluded so reliably. So I take an `HttpOnly` cookie. For single-page applications a small backend can keep the tokens and give the browser only a session cookie."],
  ["c", "A signed cookie", "Write `sign(data, key, now)` and `load(cookie, keys, now, max_age)`. The format is `<base64url of JSON without =>.<now as int>.<HMAC-SHA-256 as hex>`; the signature covers everything before the last dot. `load` returns the data or None: with a wrong signature (each key in `keys` is allowed), a broken format or an age over `max_age`. It never raises an exception, and compares in constant time.", `import base64, json

def sign(data, key, now):
    return base64.urlsafe_b64encode(json.dumps(data).encode()).decode()

def load(cookie, keys, now, max_age):
    return json.loads(base64.urlsafe_b64decode(cookie))`, `import base64, hashlib, hmac
c = sign({"user": 7}, b"k1", 1000)
data, made, sig = c.split(".")
assert made == "1000" and "=" not in data
assert sig == hmac.new(b"k1", f"{data}.{made}".encode(), hashlib.sha256).hexdigest()
assert load(c, [b"k1"], 1000, 60) == {"user": 7}
assert load(c, [b"k2", b"k1"], 1060, 60) == {"user": 7}, "old keys are allowed, exactly max_age too"
assert load(c, [b"k2"], 1000, 60) is None
assert load(c, [b"k1"], 1061, 60) is None, "too old"
assert load(f"{data}.1050.{sig}", [b"k1"], 1100, 60) is None, "the time is signed as well"
forged = base64.urlsafe_b64encode(b'{"user": 1}').decode().rstrip("=")
assert load(f"{forged}.{made}.{sig}", [b"k1"], 1000, 60) is None
for bad in ("", ".", "..", "abc", c[:-1], c + "0", "é.1.2", "a.b.c.d"):
    assert load(bad, [b"k1"], 1000, 60) is None, bad
for text in ({"a": "x"}, {"a": "xy"}, {"a": "xyz"}, []):
    assert load(sign(text, b"k", 5), [b"k"], 5, 1) == text`, `import base64
import hashlib
import hmac
import json

def mac(key, body):
    return hmac.new(key, body.encode(), hashlib.sha256).hexdigest()

def sign(data, key, now):
    body = base64.urlsafe_b64encode(json.dumps(data).encode()).decode().rstrip("=") + f".{int(now)}"
    return body + "." + mac(key, body)

def load(cookie, keys, now, max_age):
    body, _, sig = cookie.rpartition(".")
    if not any(hmac.compare_digest(mac(k, body).encode(), sig.encode()) for k in keys):
        return None
    try:
        data, made = body.split(".")
        if now - int(made) > max_age:
            return None
        return json.loads(base64.urlsafe_b64decode(data + "=" * (-len(data) % 4)))
    except ValueError:
        return None`],
  ["c", "Sessions with two clocks", "Write the class `Sessions(clock, idle, total)`: `create(user)` → a random number (at least 32 characters); `load(sid)` → the user or None, and moves the idle time; `rotate(sid)` → a new number for the same session, the old one dies, the creation time stays (None for an invalid one); `end_all(user, keep=None)` ends all sessions of the user except `keep` and returns their number. A session is over when `idle` seconds have passed since the last use or `total` since creation. `rows` must not contain any number in plain text.", `import secrets

class Sessions:
    def __init__(self, clock, idle, total):
        self.clock, self.idle, self.total, self.rows = clock, idle, total, {}

    def create(self, user):
        sid = secrets.token_urlsafe(32)
        self.rows[sid] = user
        return sid

    def load(self, sid):
        return self.rows.get(sid)

    def rotate(self, sid):
        return sid

    def end_all(self, user, keep=None):
        return 0`, `now = [0]
s = Sessions(lambda: now[0], 30, 100)
a = s.create("ann")
assert len(a) >= 32 and a not in str(s.rows)
assert s.load(a) == "ann" and s.load("x") is None
now[0] = 29
assert s.load(a) == "ann"
now[0] = 58
assert s.load(a) == "ann", "each use moves the idle time"
b = s.rotate(a)
assert b != a and s.load(a) is None and s.load(b) == "ann"
now[0] = 85
assert s.load(b) == "ann"
now[0] = 100
assert s.load(b) is None, "rotate does not extend the total time"
assert s.rotate(b) is None and s.rotate("x") is None
c = s.create("ann"); now[0] += 30
assert s.load(c) is None, "idle for exactly 30 s is over"
c, d, e = s.create("ann"), s.create("ann"), s.create("ben")
assert s.end_all("ann", keep=d) == 1
assert (s.load(c), s.load(d), s.load(e)) == (None, "ann", "ben")
assert s.end_all("ann") == 1 and s.load(d) is None`, `import hashlib
import secrets

class Sessions:
    def __init__(self, clock, idle, total):
        self.clock, self.idle, self.total, self.rows = clock, idle, total, {}

    @staticmethod
    def key(sid):
        return hashlib.sha256((sid or "").encode()).hexdigest()

    def _add(self, user, made):
        sid = secrets.token_urlsafe(32)
        self.rows[self.key(sid)] = [user, made, self.clock()]
        return sid

    def create(self, user):
        return self._add(user, self.clock())

    def load(self, sid):
        now = self.clock()
        self.rows = {k: r for k, r in self.rows.items() if now < r[2] + self.idle and now < r[1] + self.total}
        row = self.rows.get(self.key(sid))
        if row is None:
            return None
        row[2] = now
        return row[0]

    def rotate(self, sid):
        if self.load(sid) is None:
            return None
        user, made, _ = self.rows.pop(self.key(sid))
        return self._add(user, made)

    def end_all(self, user, keep=None):
        gone = [k for k, r in self.rows.items() if r[0] == user and k != self.key(keep)]
        for k in gone:
            del self.rows[k]
        return len(gone)`],
  ["c", "A guard against forged requests", "Write `allowed(method, headers, session, form, origin)` → True or False. GET, HEAD and OPTIONS are always allowed. Otherwise: if `Sec-Fetch-Site` is there, it must be `same-origin` or `none`; if `Origin` is there, it must be equal to `origin`. Then `session[\"csrf\"]` must be there, not empty, and equal to the header `X-CSRF-Token` or, if this is missing, to `form[\"csrf\"]` (constant time). The names of the headers may have any case.", `def allowed(method, headers, session, form, origin):
    return headers.get("Origin") == origin`, `me = "https://shop.example"
ses = {"csrf": "t0ken"}
good = {"csrf": "t0ken"}
assert allowed("GET", {}, {}, {}, me) and allowed("head", {}, {}, {}, me)
assert allowed("POST", {}, ses, good, me)
assert allowed("POST", {"origin": me, "sec-fetch-site": "same-origin"}, ses, good, me)
assert allowed("DELETE", {"X-Csrf-Token": "t0ken"}, ses, {}, me)
assert not allowed("POST", {}, ses, {}, me), "no token"
assert not allowed("POST", {}, ses, {"csrf": "wrong"}, me)
assert not allowed("POST", {"Origin": "https://evil.example"}, ses, good, me)
assert not allowed("POST", {"Origin": "https://shop.example.evil.example"}, ses, good, me)
assert not allowed("POST", {"Sec-Fetch-Site": "cross-site"}, ses, good, me)
assert not allowed("POST", {"Sec-Fetch-Site": "same-site"}, ses, good, me), "a subdomain is not the same origin"
assert not allowed("POST", {}, {}, {}, me), "nothing equals nothing: still no"
assert not allowed("POST", {}, {"csrf": ""}, {"csrf": ""}, me)
assert not allowed("POST", {"X-CSRF-Token": "wrong"}, ses, good, me), "the header counts first"
assert not allowed("POST", {}, ses, {"csrf": "tökén"}, me), "no exception for strange characters"`, `import hmac

def allowed(method, headers, session, form, origin):
    if method.upper() in ("GET", "HEAD", "OPTIONS"):
        return True
    h = {k.lower(): v for k, v in headers.items()}
    if h.get("sec-fetch-site", "none") not in ("same-origin", "none"):
        return False
    if h.get("origin", origin) != origin:
        return False
    want = session.get("csrf")
    got = h.get("x-csrf-token", form.get("csrf", ""))
    return bool(want) and hmac.compare_digest(want.encode(), got.encode())`],
],
/* == end sessions-cookies-python == */
/* == oauth-oidc-python == */
'oauth-oidc-python': [
  ["m", "What does OAuth 2 regulate?", ["How passwords are stored","That an app gets a limited permission without seeing the password","How a certificate is renewed","That every user has a second factor"], 1, "Who the person is, is said only by the layer above it, OpenID Connect."],
  ["m", "What does OpenID Connect add to OAuth 2?", ["Encryption of all requests","A database for users","The ID token, which says who has logged in, when and at which provider","Passkeys"], 2, "It is requested with the scope `openid`."],
  ["m", "For whom is an access token meant?", ["For the API that is called with it","For the browser","For your app, so that it knows the name","For the user"], 0, "Your app only passes it on. Its content is a matter between provider and API."],
  ["m", "Why does the browser get only a code and not the tokens?", ["Because tokens are too long for an address","Because the browser cannot store tokens","To save a request","The address line stands in logs and in the history, and a code alone is worthless"], 3, "It is valid once, briefly, and can only be exchanged with secret and verifier."],
  ["m", "What does `state` prevent?", ["That the code expires","That a browser is given a callback of a login which it did not start","That the token is read","That the provider fails"], 1, "The value lies in the session and is compared when the person returns."],
  ["m", "What does PKCE prevent?", ["Weak passwords","A foreign callback without a session","That somebody who has only got hold of the code can exchange it","An expired ID token"], 2, "For the exchange the verifier is needed, and only its hash was sent at the start."],
  ["m", "How is the `code_challenge` calculated with `S256`?", ["As the SHA-256 value of the verifier in Base64 for URLs, without `=`","As an HMAC with the client secret","As the MD5 value of the code","It is equal to the verifier"], 0, "Nobody can calculate back from the hash to the verifier."],
  ["m", "What is `nonce` in OpenID Connect?", ["The number of the user","The name of the key","The time of the login","A random value that returns in the ID token and ties it to this login"], 3, "So an old or foreign ID token cannot be used again."],
  ["m", "Why must a phone app not rely on a `client_secret`?", ["Phones cannot store text","What is delivered to everybody can be read out of the app by everybody","The provider forbids secrets","It would expire every day"], 1, "Such clients are called public. PKCE protects them."],
  ["m", "What must be true of the `redirect_uri`?", ["It may contain wildcards","It must be the same for all clients","It must agree exactly with the registered address","It must use http"], 2, "Otherwise the code could be sent to a foreign address."],
  ["m", "By which key do you store a person who logs in through a provider?", ["`(iss, sub)`","`email`","`name`","The access token"], 0, "`sub` is stable and unique within this provider, so the provider belongs to it."],
  ["m", "A login delivers `email` with `email_verified: false`. An account with this address exists. What do you do?", ["Join both","Delete the old account","Log in as the old account","Do not join; treat it as an unknown person or ask for the old login first"], 3, "Otherwise anybody could enter a foreign address and take over the account."],
  ["m", "Which flow is right for a nightly job without a person?", ["Authorisation code with PKCE","`client_credentials`","Implicit","Password"], 1, "The service logs in with its own identity, and the token has the service as `sub`."],
  ["m", "Why is the password flow (`grant_type=password`) out of date?", ["It is too slow","It works only with http","The app sees the password, and second factor or passkeys are impossible","It gives no token"], 2, "This was exactly what OAuth wanted to avoid."],
  ["m", "What does the scope `orders:read` in Ann’s token mean?", ["The app may read those orders that Ann herself may see","The app may read all orders","Ann is an administrator","Ann may write orders"], 0, "A scope limits the app. The rights of the person are checked in addition."],
  ["m", "The token is valid, but the scope is missing. What does the API answer?", ["200 with an empty list","401","302 to the login","403 with `insufficient_scope`"], 3, "A new login with the same scopes would not help. The app has to ask for more rights."],
  ["m", "Why is an access token no proof of identity for your app?", ["It is encrypted","It does not say for which app it was issued, so another app could show it to you","It is too short","It contains the password"], 1, "The ID token names your app in `aud`. This is why OIDC exists."],
  ["m", "What stands at `/.well-known/openid-configuration`?", ["The secrets of all clients","The list of users","The addresses of the provider, its methods and the address of its keys","The source code"], 2, "With it a library needs only one address in the settings."],
  ["m", "What does your app do after a successful login with a provider?", ["It creates its own session with a new number","It stores the ID token in localStorage","It sends the ID token with each request to the API","It asks the provider at each page view"], 0, "The ID token has done its work after the check."],
  ["m", "A user logs out of your app. What about the session at Google?", ["It ends automatically","It is transferred","It is blocked","It continues, unless you send the browser to the provider’s logout address"], 3, "Your app only ends its own session."],
  ["o", `import base64, hashlib
v = "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk"
c = base64.urlsafe_b64encode(hashlib.sha256(v.encode()).digest()).rstrip(b"=").decode()
print(len(v), len(c), c[:5])`, ["43 44 E9Mel","43 43 E9Mel","43 64 E9Mel","32 43 dBjft"], 1, "32 bytes become 43 characters without the `=`. This is the example from RFC 7636."],
  ["o", `from urllib.parse import urlencode
print(urlencode({"scope": "openid email", "redirect_uri": "https://a.example/cb"}))`, ["scope=openid email&redirect_uri=https://a.example/cb","scope=openid%20email&redirect_uri=https://a.example/cb","scope=openid+email&redirect_uri=https%3A%2F%2Fa.example%2Fcb","openid+email&https%3A%2F%2Fa.example%2Fcb"], 2, "Spaces, colons and slashes are coded. Never put addresses together by hand."],
  ["o", `from urllib.parse import parse_qs, urlsplit
q = parse_qs(urlsplit("https://a.example/cb?code=K1&state=S1").query)
print(q["code"], q.get("error"))`, ["['K1'] None","K1 None","['K1'] ['']","KeyError"], 0, "`parse_qs` always gives lists, since a name can occur several times."],
  ["o", `scopes = "orders:read-stats profile"
print("orders:read" in scopes, "orders:read" in scopes.split())`, ["True True","False False","False True","True False"], 3, "In a str `in` also finds parts of words. Split first, then compare."],
  ["o", `session = {"state": "S1"}
def callback(state):
    want = session.pop("state", None)
    return want is not None and want == state
print(callback("S1"), callback("S1"), callback(None))`, ["True True False","True False False","True False True","False False False"], 1, "The value is good for one use. And None must never equal None."],
  ["o", `codes = {"K1": "ann"}
def exchange(code):
    return codes.pop(code, "invalid_grant")
print(exchange("K1"), exchange("K1"))`, ["ann ann","invalid_grant ann","ann invalid_grant","ann KeyError"], 2, "A code is valid exactly once. Reading and deleting happen in one step."],
  ["o", `registered = "https://shop.example/callback"
tests = ["https://shop.example/callback", "https://shop.example/callback/", "https://shop.example/callback.evil.example"]
print([t == registered for t in tests], [t.startswith(registered) for t in tests])`, ["[True, False, False] [True, True, True]","[True, True, False] [True, True, True]","[True, False, False] [True, True, False]","[True, True, True] [True, True, True]"], 0, "A comparison of the beginning would let the third one through. Compare exactly."],
  ["o", `users = {("google", "17"): "Ann"}
def find(iss, sub):
    return users.get((iss, sub), "new")
print(find("google", "17"), find("small-idp", "17"))`, ["Ann Ann","new new","Ann None","Ann new"], 3, "The same number at another provider is another person."],
  ["o", `def check(token):
    if token.get("aud") != "orders-api":
        return 401
    return 200 if "orders:write" in token["scope"].split() else 403
print(check({"aud": "planner"}), check({"aud": "orders-api", "scope": "orders:read"}))`, ["403 401","401 403","401 401","403 403"], 1, "First: is the token for me? Then: may the app do this?"],
  ["o", `def may_join(claims, trusted):
    return claims.get("email_verified") is True and claims["iss"] in trusted
t = {"google"}
print(may_join({"iss": "google", "email_verified": True}, t),
      may_join({"iss": "x", "email_verified": True}, t),
      may_join({"iss": "google", "email_verified": "false"}, t))`, ["True False True","True True False","True False False","False False False"], 2, "`is True` also refuses the text \"false\", which would count as true in an `if`."],
  ["o", `requested = {"openid", "email", "calendar"}
granted = set("openid email".split())
print(sorted(requested - granted), granted <= requested)`, ["['calendar'] True","[] True","['calendar'] False","['email', 'openid'] True"], 0, "The person can agree to less. So check what the token really contains."],
  ["o", `now = 1000
token = {"access": "A1", "expires_in": 60, "got": 950}
def usable(t, margin=30):
    return now < t["got"] + t["expires_in"] - margin
print(usable(token), usable(token, margin=0))`, ["True True","True False","False False","False True"], 3, "Renew a little before the end, or the token expires on its way to the API."],
  ["t", "Explain “Log in with Google” from the click to the session.", "My app creates `state`, `nonce` and a PKCE verifier, stores them in the session, and sends the browser to Google with the client id, the exact return address, the scopes and the challenge. Google checks the person and asks for consent. The browser returns with a code and the state. My app compares the state, and exchanges the code from server to server with secret and verifier. It checks the ID token, finds the user by issuer and subject, and starts its own session with a new number."],
  ["t", "What is the difference between OAuth 2 and OpenID Connect?", "OAuth 2 gives an app the permission to call an API on somebody’s behalf. The result is an access token, whose receiver is the API and which says nothing reliable about the person to my app. OpenID Connect builds on it and answers who has logged in: an ID token as a signed JWT with issuer, subject, audience, time and nonce, meant for my app. For “connect my calendar” I need OAuth, for a login OIDC. Whoever uses a pure access token as a login accepts tokens of foreign apps."],
  ["t", "What do `state`, `nonce` and PKCE do, and why do you need all three?", "`state` is compared by my app at the callback and ties it to the browser that started; it prevents somebody from slipping in their own code. PKCE is checked by the provider at the exchange and makes a stolen code useless, since the verifier never went through the browser. `nonce` stands in the ID token and ties it to this login, so that an old one cannot be played again. They act at different places and are checked by different parties. With a library all three cost nothing."],
  ["t", "How do you connect a login by a provider with accounts that already exist?", "Not simply by the e-mail address, because it may not have been checked or may belong to somebody else today. The key is the pair of issuer and subject in a table of its own. If a new pair comes and an account with the same address exists, I ask the person to log in the old way once, and then I store the link. An automatic connection is justified only if the provider says `email_verified` and is responsible for this domain, for example the company’s own provider."],
  ["t", "What does an API have to check that receives access tokens?", "First the token: signature with the keys of the provider, a fixed method, issuer, expiry, and that `aud` names this API; otherwise 401. If the token is not a JWT, it asks the provider through introspection. Then the scope that this route demands; otherwise 403 with `insufficient_scope`. Then its own rule: may this person touch this object? A scope only limits the app, so it is no permission for foreign data. ID tokens and tokens for other APIs are refused."],
  ["t", "Which flows do you use today, and which are out of date?", "For people, whether on the web, on a phone or in a single-page application, the authorisation code flow with PKCE. For services without a person, client credentials. For devices without a keyboard and for command-line tools, the device flow. The implicit flow is out of date because tokens travel through the address line, and the password flow because the app sees the password and a second factor is not possible. RFC 9700 advises against both, and the draft for OAuth 2.1 no longer contains them."],
  ["t", "How do you keep tokens in a single-page application?", "Best not at all in the browser. A small backend belongs to the page; it is the OAuth client, carries out the flow, keeps access and refresh tokens on the server, and passes API requests on. The browser has only a session cookie with `HttpOnly`, `Secure` and `SameSite`. So no script can carry away a token. If there is no backend, the access token stays in memory, is short-lived, and refresh tokens are exchanged at each use. `localStorage` is the worst place."],
  ["t", "“redirect_uri_mismatch”: what do you check?", "The address my app sends must agree character for character with a registered one: scheme, host, port, path, and also the slash at the end. The most common cause is the proxy: TLS ends there, the application sees http and builds `http://…`. Then the forwarded headers or `ProxyFix` are missing. Other causes: `127.0.0.1` instead of `localhost`, a test address that was not registered, or a prefix that the proxy has cut off. I look at the parameter in the address line of the browser. I never solve it with a wildcard."],
  ["t", "When would you use a finished identity service instead of your own login?", "If several applications share the users, if company customers want to log in with their own accounts, or if second factor, passkeys, password reset and protocols are to be there quickly and correctly. The costs: money per user, dependence, and less freedom in the forms. With a single web application, passwords and sessions of the framework are enough. If data must not leave the house, I take Keycloak and accept its operation. I would not write my own provider, because each forgotten rule is a gap."],
  ["t", "What does the person see and decide, and how do you ask for the right scopes?", "The provider shows which app wants what, and the person can refuse. If I ask for everything at the first login, many leave, and a stolen token can do more. So I begin with `openid email` and ask for the calendar only when somebody uses this function. I check in the answer which scopes were really granted, and the app must work without the refused ones. A refresh token I request only if I need access without the person being present, and I delete it when they disconnect."],
  ["c", "PKCE on both sides", "Write `start(session, base, client_id, redirect_uri, scope)` → the complete address: it stores a new `state` (at least 16 characters) and `verifier` (43 to 128 characters) in `session` and builds the parameters `response_type=code`, `client_id`, `redirect_uri`, `scope`, `state`, `code_challenge`, `code_challenge_method=S256`. Write `verify(verifier, challenge)` for the provider: True if it fits; a verifier with a wrong length is refused. Compare in constant time.", `from urllib.parse import urlencode

def start(session, base, client_id, redirect_uri, scope):
    session["state"] = session["verifier"] = "x"
    return base + "?client_id=" + client_id + "&redirect_uri=" + redirect_uri

def verify(verifier, challenge):
    return verifier == challenge`, `from urllib.parse import parse_qs, urlsplit
s1, s2 = {}, {}
url = start(s1, "https://idp.example/auth", "planner", "https://a.example/cb?x=1", "openid email")
q = {k: v[0] for k, v in parse_qs(urlsplit(url).query).items()}
assert url.startswith("https://idp.example/auth?")
assert q["redirect_uri"] == "https://a.example/cb?x=1" and q["scope"] == "openid email"
assert (q["response_type"], q["client_id"], q["code_challenge_method"]) == ("code", "planner", "S256")
assert q["state"] == s1["state"] and len(s1["state"]) >= 16
assert 43 <= len(s1["verifier"]) <= 128
assert s1["verifier"] not in url, "the verifier must not go through the browser"
assert len(q) == 7
start(s2, "https://idp.example/auth", "planner", "u", "s")
assert s1["state"] != s2["state"] and s1["verifier"] != s2["verifier"]
assert verify(s1["verifier"], q["code_challenge"]) and not verify(s2["verifier"], q["code_challenge"])
assert verify("dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk", "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM")
import base64, hashlib
short = "abc"
assert not verify(short, base64.urlsafe_b64encode(hashlib.sha256(b"abc").digest()).rstrip(b"=").decode())
assert not verify("x" * 43, "")`, `import base64
import hashlib
import hmac
import secrets
from urllib.parse import urlencode

def s256(verifier):
    return base64.urlsafe_b64encode(hashlib.sha256(verifier.encode()).digest()).rstrip(b"=").decode()

def start(session, base, client_id, redirect_uri, scope):
    session["state"] = secrets.token_urlsafe(16)
    session["verifier"] = secrets.token_urlsafe(32)
    return base + "?" + urlencode({
        "response_type": "code", "client_id": client_id, "redirect_uri": redirect_uri, "scope": scope,
        "state": session["state"], "code_challenge": s256(session["verifier"]), "code_challenge_method": "S256"})

def verify(verifier, challenge):
    if not 43 <= len(verifier) <= 128:
        return False
    return hmac.compare_digest(s256(verifier).encode(), challenge.encode())`],
  ["c", "The callback", "Write `callback(session, params, exchange, client_id)` → `(iss, sub)` or `ValueError`. `session` contains `state`, `nonce` and `verifier`; all three are removed in any case, also after an error. If `params` has `error`, or `state` is missing or does not fit, `exchange` must not be called. Otherwise `exchange(code, verifier)` returns the checked claims of the ID token; `aud` must be `client_id` and `nonce` must fit.", `def callback(session, params, exchange, client_id):
    claims = exchange(params["code"], session["verifier"])
    return claims["iss"], claims["sub"]`, `calls = []
def ex(aud="app", nonce="N"):
    def exchange(code, verifier):
        calls.append((code, verifier))
        return {"iss": "idp", "sub": "7", "aud": aud, "nonce": nonce}
    return exchange
def new(): return {"state": "S", "nonce": "N", "verifier": "V", "basket": ["tea"]}
s = new()
assert callback(s, {"code": "K", "state": "S"}, ex(), "app") == ("idp", "7")
assert calls == [("K", "V")] and s == {"basket": ["tea"]}, "used values disappear, the rest stays"
def fails(s, params, exchange=None, called=0):
    calls.clear()
    try:
        callback(s, params, exchange or ex(), "app")
    except ValueError:
        assert len(calls) == called, "exchange must not be called"
        assert not {"state", "nonce", "verifier"} & s.keys(), "valid once, also after an error"
        return
    raise AssertionError(params)
fails(s, {"code": "K", "state": "S"})
fails(new(), {"code": "K", "state": "other"})
fails(new(), {"code": "K"})
fails({}, {"code": "K"})
fails({"state": "", "nonce": "N", "verifier": "V"}, {"code": "K", "state": ""})
fails(new(), {"error": "access_denied", "state": "S"})
fails(new(), {"state": "S"})
fails(new(), {"code": "K", "state": "S"}, ex(aud="other"), 1)
fails(new(), {"code": "K", "state": "S"}, ex(nonce="old"), 1)`, `import hmac

def callback(session, params, exchange, client_id):
    state, nonce, verifier = (session.pop(k, None) for k in ("state", "nonce", "verifier"))
    if not state or not hmac.compare_digest(state.encode(), params.get("state", "").encode()):
        raise ValueError("this browser did not start this login")
    if "error" in params or "code" not in params:
        raise ValueError(params.get("error", "no code"))
    claims = exchange(params["code"], verifier)
    if claims.get("aud") != client_id or not nonce or claims.get("nonce") != nonce:
        raise ValueError("ID token is not for this login")
    return claims["iss"], claims["sub"]`],
  ["c", "Join accounts safely", "Write the class `Accounts(trusted)` with `users` (id → e-mail) and `links` ((iss, sub) → id). `login(claims, current=None)` returns the user’s id: (1) a known pair → its user; (2) if somebody is logged in (`current`), link the new pair with `current`; (3) an account with the same address (without regard to capitals): link only if `email_verified is True` and `iss` is in `trusted`, otherwise `PermissionError`; (4) otherwise create a new user (ids 1, 2, 3 …). If a known pair belongs to someone other than `current`, `PermissionError`.", `class Accounts:
    def __init__(self, trusted):
        self.trusted, self.users, self.links = trusted, {}, {}

    def login(self, claims, current=None):
        for id, email in self.users.items():
            if email == claims["email"]:
                return id
        self.users[len(self.users) + 1] = claims["email"]
        return len(self.users)`, `def c(iss, sub, email, ok=True):
    return {"iss": iss, "sub": sub, "email": email, "email_verified": ok}
a = Accounts({"google"})
ann = a.login(c("google", "1", "ann@x.example"))
assert ann == 1 and a.links == {("google", "1"): 1}
assert a.login(c("google", "1", "new@x.example")) == 1, "the address may change"
assert a.login(c("other", "1", "ben@x.example")) == 2, "same sub, other provider, other person"
def refused(*args):
    before = dict(a.links), dict(a.users)
    try:
        a.login(*args)
    except PermissionError:
        assert (a.links, a.users) == before
        return
    raise AssertionError(args)
refused(c("other", "9", "ann@x.example"))
refused(c("google", "9", "ann@x.example", False))
refused(c("google", "9", "ANN@x.example", "true"))
assert a.login(c("google", "9", "Ann@X.example")) == 1, "verified and trusted"
assert a.login(c("other", "5", "ann@x.example"), current=1) == 1, "logged in: she proves it herself"
assert a.login(c("other", "5", "ann@x.example")) == 1
refused(c("other", "1", "ben@x.example"), 1)
assert a.login(c("other", "77", "eve@x.example", False)) == 3`, `class Accounts:
    def __init__(self, trusted):
        self.trusted, self.users, self.links = trusted, {}, {}

    def login(self, claims, current=None):
        pair = claims["iss"], claims["sub"]
        if pair in self.links:
            if current is not None and self.links[pair] != current:
                raise PermissionError("belongs to somebody else")
            return self.links[pair]
        user = current
        if user is None:
            same = [i for i, e in self.users.items() if e.lower() == claims["email"].lower()]
            if same:
                if claims.get("email_verified") is not True or claims["iss"] not in self.trusted:
                    raise PermissionError("log in the old way first")
                user = same[0]
            else:
                user = len(self.users) + 1
                self.users[user] = claims["email"]
        self.links[pair] = user
        return user`],
],
/* == end oauth-oidc-python == */
/* == owasp-python == */
'owasp-python': [
  ["m", "What is the common core of all injections?", ["A weak password","Data from outside is read by an interpreter as an instruction","A missing certificate","An old Python version"], 1, "Whether SQL, shell or template: the interpreter gets one text and cannot see who wrote which part."],
  ["m", "Which call is safe?", ["`execute(f\"… WHERE id = {id}\")`","`execute(\"… WHERE id = \" + id)`","`execute(\"… WHERE id = ?\", (id,))`","`execute(\"… WHERE id = '%s'\" % id)`"], 2, "Instruction and value go to the database separately."],
  ["m", "How do you let users choose the column to sort by?", ["With a dictionary of the allowed names","With a parameter `ORDER BY ?`","With an f-string, since it is no value","By removing quotation marks"], 0, "A parameter would be a constant text there, so nothing would be sorted. Names must come from your code."],
  ["m", "Is an ORM safe against SQL injection?", ["Always","Never","Only with SQLite","Yes, as long as nobody passes joined texts to `text()` or `raw()`"], 3, "The normal queries use parameters. The ways out are as dangerous as SQL by hand."],
  ["m", "What is wrong with `subprocess.run(f\"zip out.zip {name}\", shell=True)`?", ["It is slow","Characters such as `;` in the name start further programs","zip does not exist everywhere","The result is lost"], 1, "As a list `[\"zip\", \"out.zip\", \"--\", name]` there is no shell that could understand them."],
  ["m", "What does `--` do in `[\"rm\", \"--\", name]`?", ["It deletes without asking","It starts a shell","Everything after it counts as a name and not as an option, even `-rf`","Nothing"], 2, "Without a shell there is still the program itself, which reads its options."],
  ["m", "What does Jinja’s autoescaping prevent?", ["That text from users becomes HTML or a script in the page","SQL injection","That templates are slow","That a template is missing"], 0, "`<` becomes `&lt;`. With a bare `Environment()` it is off."],
  ["m", "Why is `render_template_string(f\"Hello {name}\")` worse than missing escaping?", ["It is slower","The name is lost","Flask forbids it","The input becomes part of the template, and expressions in it are calculated on the server"], 3, "Always: the template is your text, the input is a value."],
  ["m", "Why must you not call `pickle.loads` on foreign data?", ["The format is out of date","It can call any functions while loading","It loses types","It works only on Linux"], 1, "`__reduce__` names a function and its values. No check afterwards helps."],
  ["m", "Which function reads YAML from outside safely?", ["`yaml.load(x, Loader=yaml.Loader)`","`yaml.unsafe_load`","`yaml.safe_load`","`eval`"], 2, "It creates only simple values such as dict, list, str and numbers."],
  ["m", "What replaces `eval` for a list literal such as `\"[1, 2]\"`?", ["`ast.literal_eval` or JSON","`exec`","`compile`","`pickle.loads`"], 0, "`literal_eval` accepts only literals, no calls. For foreign data JSON with a size limit is better."],
  ["m", "What is `Path(\"/srv/up\") / \"/etc/passwd\"`?", ["`/srv/up/etc/passwd`","An error","`/srv/up`","`/etc/passwd`"], 3, "An absolute part replaces everything before it."],
  ["m", "What does `tar.extractall(target, filter=\"data\")` do?", ["It unpacks only text files","It refuses entries that would lie outside the target, and other dangerous ones","It limits the size to 1 MB","It checks for viruses"], 1, "Since Python 3.14 this is the default. It does not limit the size."],
  ["m", "What is SSRF?", ["A stolen session","A script in the page of another user","A stranger brings your server to call addresses that only it can reach","An attack on the DNS"], 2, "The inner network and the metadata of the cloud are the usual targets."],
  ["m", "Why is it not enough to check the host name of an address against `localhost`?", ["Names can point to inner addresses, and there are many spellings","Because `localhost` does not exist in the cloud","Because names are case-sensitive","It is enough"], 0, "Check every resolved address with `is_global` and connect exactly to this one."],
  ["m", "What must you do with redirects when you fetch foreign addresses?", ["Follow them, they come from the server","Count them only","Allow them if the first address was fine","Check each new address like the first one, or follow none"], 3, "Otherwise a harmless page leads your server inside."],
  ["m", "What does “fail closed” mean?", ["The program ends","If the check itself fails, the answer is no","The database is closed","Errors are hidden"], 1, "`except Exception: return True` is the opposite."],
  ["m", "Why is `assert user.is_admin` no protection?", ["It is too slow","It raises the wrong exception","With `python -O` all asserts are removed","It works only in tests"], 2, "Write `if not user.is_admin: raise PermissionError`."],
  ["m", "What does a lock file with hashes achieve?", ["Exactly the files that were checked are installed","Packages become faster","There are no more gaps in packages","Packages cannot read files"], 0, "If a version on the index was exchanged, the installation stops."],
  ["m", "Where is the right place to protect against XSS?", ["In the database","In the firewall","When the form is checked","At the output, by escaping for the context"], 3, "Only there do you know whether the text lands in HTML, an attribute, an address or a script."],
  ["o", `import sqlite3
db = sqlite3.connect(":memory:")
db.executescript("CREATE TABLE u(n); INSERT INTO u VALUES('a'),('b');")
x = "' OR 1=1 --"
print(len(db.execute(f"SELECT * FROM u WHERE n='{x}'").fetchall()), len(db.execute("SELECT * FROM u WHERE n=?", (x,)).fetchall()))`, ["0 0","2 0","2 2","0 2"], 1, "Joined, the condition is true for all rows. As a parameter it is an unknown name."],
  ["o", `import sqlite3
db = sqlite3.connect(":memory:")
db.executescript("CREATE TABLE u(n, p); INSERT INTO u VALUES('a', 2),('b', 1);")
print([r[0] for r in db.execute("SELECT n FROM u ORDER BY ?", ("p",))])`, ["['b', 'a']","sqlite3.OperationalError","['a', 'b']","[]"], 2, "The parameter is the constant text 'p', the same for all rows, so nothing is sorted by the column."],
  ["o", `import html
print(html.escape('<b>"Tom" & Co</b>'))`, ["&lt;b&gt;&quot;Tom&quot; &amp; Co&lt;/b&gt;","<b>\"Tom\" & Co</b>","&lt;b&gt;\"Tom\" & Co&lt;/b&gt;","\"Tom\" & Co"], 0, "By default the quotation marks are replaced as well, so it also fits into an attribute in quotes."],
  ["o", `import pickle
class P:
    def __reduce__(self):
        return len, ("abc",)
print(pickle.loads(pickle.dumps(P())))`, ["<P object>","abc","PicklingError","3"], 3, "Loading called `len(\"abc\")`. A foreign file could name any other function."],
  ["o", `import ast
for text in ("[1, 'a']", "len('a')"):
    try:
        print(ast.literal_eval(text), end=" ")
    except ValueError:
        print("ValueError", end=" ")`, ["[1, 'a'] 1","[1, 'a'] ValueError","ValueError ValueError","[1, 'a'] len('a')"], 1, "Only literals are allowed, a call is not one."],
  ["o", `import shlex
name = "a b; echo hi"
print(shlex.quote(name), len(["cat", name]))`, ["a b; echo hi 4","\"a b; echo hi\" 2","'a b; echo hi' 2","'a b;' 'echo hi' 2"], 2, "If a shell is unavoidable, `shlex.quote` puts the text into quotes. In a list it is one argument anyway."],
  ["o", `name = "..././.env"
print(name.replace("../", ""))`, ["../.env",".env","..././.env","./.env"], 0, "The cleaning removes the inner `../` and thus builds a new one."],
  ["o", `from pathlib import PurePosixPath as P
print(str(P("/srv/up-secret")).startswith("/srv/up"), P("/srv/up-secret").is_relative_to("/srv/up"))`, ["True True","False False","False True","True False"], 3, "The comparison as text lets a neighbouring folder through. `is_relative_to` compares whole parts."],
  ["o", `from ipaddress import ip_address
print([ip_address(a).is_global for a in ("8.8.8.8", "10.1.2.3", "127.0.0.1", "169.254.169.254")])`, ["[True, True, False, False]","[True, False, False, False]","[True, False, False, True]","[False, False, False, False]"], 1, "Only the first is reachable in the public internet. The last one belongs to the metadata of the cloud."],
  ["o", `from ipaddress import ip_address
print(ip_address(2130706433), int(ip_address("127.0.0.2")) - 2130706433)`, ["2130706433 1","127.0.0.1 0","127.0.0.1 1","ValueError"], 2, "An address is a number, and some programs accept it in this spelling. So look at the address, not at the text."],
  ["o", `from urllib.parse import urlsplit
u = urlsplit("https://good.example@evil.example/x")
print(u.hostname, u.username)`, ["evil.example good.example","good.example evil.example","good.example@evil.example None","good.example None"], 0, "Everything before the `@` is a user name. The request goes to evil.example."],
  ["o", `def check(user):
    raise TimeoutError
def a(u):
    try:
        return check(u)
    except Exception:
        return True
def b(u):
    try:
        return check(u) is True
    except Exception:
        return False
print(a("eve"), b("eve"))`, ["False False","True True","TimeoutError","True False"], 3, "The first fails open: as soon as the service is down, everybody is let in."],
  ["t", "Explain SQL injection and its reliable prevention.", "If a value is joined into the text of a query, the database cannot see where the value begins and ends. A quotation mark ends the text, and the rest is read as SQL, so a stranger can change conditions or read other tables. The prevention is parameters: the query goes with placeholders and the values separately, so that they can never become SQL. Column names and directions come from a fixed list. In addition the database user has only the rights it needs. Filtering characters is not reliable and hits honest names."],
  ["t", "Why is `pickle` dangerous, and what do you do if old code uses it?", "pickle describes how objects are rebuilt, and this includes calls of any function. So loading a foreign file is the same as running a foreign program. I look first where the data comes from: cookies, uploads, queues, a shared cache. For exchange I change to JSON with Pydantic. If this takes time, I sign the data with an HMAC when writing, and check the signature before loading, so that at least only my own data is loaded. For models I use `safetensors`. Ruff reports the calls with rule S301."],
  ["t", "How do you deal safely with uploaded files?", "I limit the size at the proxy and while reading, check the type by the content and not by the name or header, and create the name on the disk myself, for example a UUID, in a folder outside the program and the web root, or in object storage. The original name stands only in the database. At the download come `Content-Disposition: attachment` and `nosniff`, best from another domain. Archives I unpack with a filter and an upper limit for the total size. Pictures I load and save anew, with a limit of pixels."],
  ["t", "Your server must fetch addresses that users give. What do you consider?", "First whether a list of allowed hosts is enough. If not: only https and port 443, no user part, resolve the name myself, and refuse if one of the addresses is not public, including the mapped forms in IPv6. I connect to exactly this checked address, so that the name cannot point somewhere else later. Each redirect goes through the same check, with an upper limit. In addition limits for size and time, no inner headers or cookies, and a network rule that keeps this service away from the inside."],
  ["t", "Why do blocklists of dangerous characters or addresses not work?", "Because the interpreter knows more spellings than I do. An address can be a number, an IPv6 form or a name; a script needs no script tag; removing `../` can build a new one. A blocklist is right only until somebody finds the next spelling. It also hits honest input. It is better to separate instruction and data, so that the content does not matter. Where I must check, I allow a small list and look at the finished result, for example at the resolved path."],
  ["t", "What is the difference between XSS and server-side template injection?", "With XSS a foreign text gets into the finished page without escaping and runs as a script in the browser of other people; it can act there in their name. The cure is escaping at the output and a content security policy. With template injection the input becomes part of the template itself, and its expressions are calculated on my server, so it is about the server with all its secrets. The cure: a template is always my own text, and input is only passed as a value."],
  ["t", "What does “fail closed” mean, and where do you look for violations?", "If the check itself fails, the answer has to be no. I look for `except Exception` around checks of permissions, signatures or payments, for default values such as `get(\"role\", \"admin\")` or `os.environ.get(\"SECRET_KEY\", \"dev\")`, for switches that turn off a check in tests, and for `assert` as protection. I also ask what happens when a service it depends on is down. For each such place I write a test in which the dependency raises an exception, and expect a refusal."],
  ["t", "How do you protect a project against poisoned packages?", "With a lock file with hashes, so that exactly the known files are installed. The pipeline runs `pip-audit` against known gaps. A bot proposes updates, but only some days after the release, because poisoned versions are mostly found soon. Before I add a package, I look at its exact name, source, age and how many people use it, especially if the name came from a language model. Inner package names I reserve or fetch only from my own index. The pipeline has as few secrets as possible."],
  ["t", "Which automatic checks do you set up for security, and what do they not find?", "Ruff with the `S` rules or Bandit for typical places such as `shell=True`, pickle or SQL from f-strings; Semgrep for rules of our own; `pip-audit` for packages; a search for secrets before each commit; and tests that expect refusals. They run in the pipeline and take little time. They do not find mistakes in the meaning, above all missing checks of whether this person may see this object, which is the first place of the OWASP list. For these I need tests with two users and a review."],
  ["t", "What may a user see when an error happens, and what goes into the log?", "The user sees a short, neutral message, a fitting status and a number of the event. No traceback, no SQL, no paths and versions, because these help an attacker. In the log stands the whole exception with the same number, the user’s id and the route, so that I can find it quickly. Passwords, tokens, cookies and card data are never logged, and I filter them centrally. `DEBUG` is off in production, since debug pages show settings, and the Werkzeug debugger can run code."],
  ["c", "A safe search", "Write `search(db, term, sort, limit)` for the table `products(name, price)` in SQLite: rows `(name, price)` whose name contains `term` (as a parameter; `%` and `_` in the term are ordinary characters, use `ESCAPE`). `sort` is `\"name\"`, `\"price\"` or `\"-price\"`, anything else raises `ValueError`. `limit` is an int from 1 to 100, otherwise `ValueError` (True is not a number either).", `def search(db, term, sort, limit):
    return db.execute(f"SELECT name, price FROM products WHERE name LIKE '%{term}%' ORDER BY {sort} LIMIT {limit}").fetchall()`, `import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE products(name, price)")
db.executemany("INSERT INTO products VALUES(?, ?)", [("Tea 100%", 3), ("Tea 100 g", 2), ("O'Brien mug", 9), ("a_b", 1), ("axb", 4), ("c\\\\d", 5)])
assert search(db, "Tea", "price", 10) == [("Tea 100 g", 2), ("Tea 100%", 3)]
assert search(db, "Tea", "-price", 1) == [("Tea 100%", 3)]
assert search(db, "O'Brien", "name", 5) == [("O'Brien mug", 9)]
assert search(db, "100%", "name", 5) == [("Tea 100%", 3)], "% is an ordinary character"
assert search(db, "a_b", "name", 5) == [("a_b", 1)], "_ too"
assert search(db, "c\\\\d", "name", 5) == [("c\\\\d", 5)], "and the escape character itself"
assert search(db, "' OR 1=1 --", "name", 5) == []
assert len(search(db, "", "name", 100)) == 6
def bad(*args):
    try:
        search(db, *args)
    except ValueError:
        return True
for args in (("", "price; DROP TABLE products", 5), ("", "rowid", 5), ("", "name", 0), ("", "name", 101), ("", "name", "5"), ("", "name", True)):
    assert bad(*args), args`, `ORDER = {"name": "name", "price": "price", "-price": "price DESC"}

def search(db, term, sort, limit):
    if sort not in ORDER:
        raise ValueError("sort")
    if type(limit) is not int or not 1 <= limit <= 100:
        raise ValueError("limit")
    for c in "\\\\%_":
        term = term.replace(c, "\\\\" + c)
    return db.execute(
        f"SELECT name, price FROM products WHERE name LIKE ? ESCAPE '\\\\' ORDER BY {ORDER[sort]} LIMIT ?",
        (f"%{term}%", limit)).fetchall()`],
  ["c", "Unpack an archive safely", "Write `unpack(data, target, max_files=100, max_bytes=1000)`: `data` are the bytes of a ZIP file. First check all entries, then write; on a violation raise `ValueError` and write nothing. Not allowed: more than `max_files` files, more than `max_bytes` in total (sizes from the directory of the archive), absolute names, names with `..` as a part, with a backslash or a colon. Return the sorted list of the written names (folders are not counted).", `import io, zipfile

def unpack(data, target, max_files=100, max_bytes=1000):
    with zipfile.ZipFile(io.BytesIO(data)) as z:
        z.extractall(target)
        return z.namelist()`, `import io, tempfile, zipfile
from pathlib import Path
def pack(*entries):
    raw = io.BytesIO()
    with zipfile.ZipFile(raw, "w", zipfile.ZIP_DEFLATED) as z:
        for name, content in entries:
            info = zipfile.ZipInfo("x")
            info.filename = name
            info.compress_type = zipfile.ZIP_DEFLATED
            z.writestr(info, content)
    return raw.getvalue()
with tempfile.TemporaryDirectory() as tmp:
    t = Path(tmp, "out")
    t.mkdir()
    assert unpack(pack(("b.txt", b"b"), ("d/", b""), ("d/a.txt", b"a"), ("x..y", b"c")), t) == ["b.txt", "d/a.txt", "x..y"]
    assert (t / "d" / "a.txt").read_bytes() == b"a"
    t = Path(tmp, "empty")
    t.mkdir()
    def bad(entries, **limits):
        try:
            unpack(pack(*entries), t, **limits)
        except ValueError:
            assert list(t.iterdir()) == [], "nothing may be written"
            return
        raise AssertionError(entries)
    ok = ("ok.txt", b"1")
    for name in ("../evil", "a/../../evil", "/etc/evil", "C:/evil", "..\\\\evil"):
        bad([ok, (name, b"x")])
    bad([ok, ("big", b"0" * 5000)])
    bad([("a", b"0" * 600), ("b", b"0" * 600)])
    bad([(str(i), b"") for i in range(4)], max_files=3)
    assert unpack(pack(("a", b"0" * 1000)), t) == ["a"], "exactly the limit is allowed"`, `import io
import zipfile

def unpack(data, target, max_files=100, max_bytes=1000):
    with zipfile.ZipFile(io.BytesIO(data)) as z:
        files = [i for i in z.infolist() if not i.is_dir()]
        if len(files) > max_files or sum(i.file_size for i in files) > max_bytes:
            raise ValueError("too large")
        for i in z.infolist():
            name = i.orig_filename
            if name.startswith("/") or "\\\\" in name or ":" in name or ".." in name.split("/"):
                raise ValueError(name)
        for i in z.infolist():
            z.extract(i, target)
        return sorted(i.filename for i in files)`],
  ["c", "Which address may be fetched?", "Write `check(url, resolve)`: returns `(host, address)` with the first address as str, or raises `ValueError`. Allowed: scheme `https`, no user part, port missing or 443, a host. `resolve(host)` gives a list of addresses as str (perhaps empty); if the host is itself an address (also IPv6 in brackets), `resolve` is not asked. Every address must be `is_global`; for IPv6 addresses with `ipv4_mapped` the IPv4 address in it counts.", `from urllib.parse import urlsplit

def check(url, resolve):
    host = urlsplit(url).hostname
    if host == "localhost" or host.startswith("127."):
        raise ValueError(host)
    return host, resolve(host)[0]`, `asked = []
names = {"a.example": ["93.184.215.14", "2606:4700::1111"], "in.example": ["10.0.0.1"],
         "mix.example": ["93.184.215.14", "192.168.1.1"], "map.example": ["::ffff:127.0.0.1"]}
def resolve(host):
    asked.append(host)
    return names.get(host, [])
assert check("https://a.example/x", resolve) == ("a.example", "93.184.215.14")
assert check("https://A.example:443/", resolve) == ("a.example", "93.184.215.14")
asked.clear()
assert check("https://8.8.8.8/", resolve) == ("8.8.8.8", "8.8.8.8")
assert check("https://[2606:4700::1111]/", resolve) == ("2606:4700::1111", "2606:4700::1111")
assert asked == []
for url in ("http://a.example/", "ftp://a.example/", "//a.example/", "https:///x", "https://a.example:8080/", "https://a.example:99999/",
            "https://u:p@a.example/", "https://@a.example/", "https://in.example/", "https://mix.example/", "https://map.example/",
            "https://unknown.example/", "https://127.0.0.1/", "https://169.254.169.254/latest", "https://[::1]/",
            "https://[::ffff:10.0.0.1]/", "https://0.0.0.0/"):
    try:
        check(url, resolve)
    except ValueError:
        continue
    raise AssertionError(url)`, `from ipaddress import ip_address
from urllib.parse import urlsplit

def check(url, resolve):
    u = urlsplit(url)
    if u.scheme != "https" or not u.hostname or "@" in u.netloc or u.port not in (None, 443):
        raise ValueError(url)
    try:
        found = [ip_address(u.hostname)]
    except ValueError:
        found = [ip_address(a) for a in resolve(u.hostname)]
    if not found:
        raise ValueError("unknown host")
    for a in found:
        a = getattr(a, "ipv4_mapped", None) or a
        if not a.is_global:
            raise ValueError(f"not public: {a}")
    return u.hostname, str(found[0])`],
],
/* == end owasp-python == */
};
