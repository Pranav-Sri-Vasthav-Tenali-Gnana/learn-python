export default {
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
};
