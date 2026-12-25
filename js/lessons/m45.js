import { lesson } from '../mk.js';

export default {
/* == password-storage == */
'password-storage': lesson({
  min: 30,
  learn: ["Explain why SHA-256 is wrong for passwords and Argon2 is right","Say what salt, cost and pepper protect against","Choose parameters by measuring, not by guessing","Raise the cost of old hashes without asking the users","Avoid telling through time or text whether an account exists","Build a reset by token that survives a stolen database"],
  met: ["Input", "Operation", "Result"],
  boxes: [["user","User","user","types a password"],["hash","Hash function","lock","slow on purpose"],["db","Database","db","only salted hashes"],["thief","Stolen copy","bug","unlimited guesses at home"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The day after", h: "What does somebody find who has stolen your user table?", 
      p: ["Every large service has to expect it: a copy of the database gets out, through a backup, an old test server or SQL injection. From this moment on the attacker has time. No rate limit, no lock after five attempts, no log entry, for they work with the copy on their own machines. The question is only: how long does it take until the passwords can be read? With plain text it takes zero seconds. With the right method it takes years for all but the weakest ones.",
          "The damage goes beyond your own application, because people use the same password for their mail account. So a forum for model railways can become the key to somebody’s bank. In this lesson we build storage that holds even after a theft, and use the finished library in the end. The most important rule comes first: the server never needs to know a password. It only has to be able to check whether one is right."],
      c: ["key","Plan for the theft of the table. Good storage makes every single guess expensive."], on: ["thief"], o: {"mem":{"l":"The day after","c":["a stolen table","plain text: 0 s, fast hash: hours, Argon2: years","only the method decides"],"hl":[2]}},
      f: [["thief","mem","good","plain text: 0 s, fast hash: hours, Argon2: years"]], note: "users: id, email, password_hash      # never a column called password", m: ["a stolen table","plain text: 0 s, fast hash: hours, Argon2: years","only the method decides"] },
    { tag: "CONCEPT", n: "One-way functions", h: "How can you check something you do not know?", 
      p: ["A hash function turns any input into a value of fixed length, and there is no way back. At registration you store `hash(password)`, at login you calculate it again and compare. If the two are the same, the password was right. Encryption is something else: there a key exists, and whoever steals the table often gets the key as well, since the application needs it. That is why the sentence “we encrypt passwords” is a warning sign.",
          "A thief cannot reverse the hash but can guess: try a list of candidates, calculate the hash of each, and look whether it occurs in the table. This is called an offline attack, and lists with hundreds of millions of real passwords from older thefts are available to everybody. So all protection is about one number: how many guesses per second are possible? And here the usual hash functions are at their worst."],
      c: ["key","Checking means calculating again and comparing. Nobody can calculate back, but anybody can guess."], on: ["hash"], o: {"mem":{"l":"One-way functions","c":["\"sunshine1\"","hash at login, compare","equal → right password"],"hl":[2]}},
      f: [["hash","mem","good","hash at login, compare"]], note: "stored == hash(typed)      # not: decrypt(stored) == typed", m: ["\"sunshine1\"","hash at login, compare","equal → right password"] },
    { tag: "PROBLEM", n: "Too fast", h: "What is wrong with SHA-256?", 
      p: ["Nothing, as a hash function. It is made for files, signatures and Git, and there speed is a virtue. A graphics card calculates several billion SHA-256 values per second. A list of a billion known passwords is through in under a second, and all combinations of eight small letters and digits, 2.8 trillion, in a few minutes. MD5 and SHA-1 are faster still. It does not matter that they are “broken” in another sense: even an unbroken fast function is unsuitable here.",
          "The second problem: the same password gives the same hash. If 4,000 users have “123456”, 4,000 rows are equal, and one hit opens all of them. In addition there are finished tables for unsalted hashes on the internet, where you only look up. So we need two things that a normal hash function does not have: a different result for each user, and a price for each calculation."],
      c: ["warn","Speed is the enemy. MD5, SHA-1 and SHA-256 alone are wrong for passwords, however “secure” they are."], bad: ["hash"], o: {"mem":{"l":"Too fast","c":["one graphics card","billions of SHA-256 per second","eight characters fall in minutes"],"hl":[2]}},
      f: [["hash","mem","bad","billions of SHA-256 per second"]], note: "hashlib.sha256(password.encode()).hexdigest()      # never like this", m: ["one graphics card","billions of SHA-256 per second","eight characters fall in minutes"] },
    { tag: "CONCEPT", n: "Salt", h: "What does a random value next to the password achieve?", 
      p: ["The salt is a random value, 16 bytes from `secrets.token_bytes(16)`, new for each user and each change of password. It goes into the calculation: `hash(salt, password)`. Now 4,000 users with “123456” have 4,000 different rows. Finished tables are worthless, since nobody can prepare one for 2¹²⁸ salts. And an attacker must work through the list separately for each user, and can no longer try one guess against the whole table.",
          "The salt is not secret. It lies in the same row, because you need it at the login. This surprises many, but its job is only to be different everywhere. It does not slow down the guessing for one single user, and that is why salted SHA-256 is still too fast. Do not use the e-mail address as a salt: it is known in advance, and it is the same in other services. The good libraries create the salt themselves, and you should let them."],
      c: ["key","The salt is public and different for each hash. It prevents tables and mass comparison, not guessing."], on: ["db"], o: {"mem":{"l":"Salt","c":["two users, both “123456”","two random salts","two different hashes"],"hl":[2]}},
      f: [["db","mem","good","two random salts"]], note: "salt = secrets.token_bytes(16)", m: ["two users, both “123456”","two random salts","two different hashes"] },
    { tag: "CONCEPT", n: "Slow on purpose", h: "How do you make a guess expensive?", 
      p: ["By calculating a lot. PBKDF2 calls HMAC-SHA-256 hundreds of thousands of times in a row; the number is the cost. You pay for it once per login, the attacker once per guess. At 100 ms you do not notice it, but instead of billions, only some thousand guesses per second are left. bcrypt works similarly with a cost factor: each step up doubles the time.",
          "Graphics cards, though, have thousands of small cores and can do many simple calculations side by side. What they do not have is much memory per core. scrypt and Argon2 therefore need memory, 64 MB for each calculation for example. A card with 24 GB can then run fewer than 400 at the same time and not hundreds of thousands. This property is called “memory-hard”, and Argon2 won the Password Hashing Competition of 2015 with it. The variant for passwords is Argon2id."],
      c: ["key","Cost in time hurts everybody the same. Cost in memory hurts graphics cards the most."], on: ["hash"], o: {"mem":{"l":"Slow on purpose","c":["64 MB per guess, card with 24 GB","at most 384 side by side","thousands per second, not billions"],"hl":[2]}},
      f: [["hash","mem","good","at most 384 side by side"]], note: "Argon2id: time_cost, memory_cost (KiB), parallelism", m: ["64 MB per guess, card with 24 GB","at most 384 side by side","thousands per second, not billions"],
      table: [["Method","Knobs","Judgement"],["Argon2id","time, memory, lanes","first choice"],["scrypt","N, r, p","good, in the standard library"],["bcrypt","cost","fine; only 72 bytes of the password count"],["PBKDF2","iterations","if a standard demands it (FIPS)"],["SHA-256, MD5","none","never for passwords"]] },
    { tag: "SOLUTION", n: "argon2-cffi", h: "What does the finished solution look like?", 
      p: ["`ph = PasswordHasher()`, then `ph.hash(\"secret\")` at registration and `ph.verify(stored, typed)` at login. The result of `hash` is a single str: `$argon2id$v=19$m=65536,t=3,p=4$<salt>$<hash>`. It contains method, version, parameters and salt, so one column of text is enough, and each row knows how it was made. If the password is wrong, `verify` raises `VerifyMismatchError`; it does not return False.",
          "This is deliberate: a forgotten `if` would otherwise let everybody in. Do not catch `Exception` around it, but this one class, otherwise a damaged hash looks like a wrong password, and nobody notices. Django does everything of this kind for you (`make_password`, `check_password`; Argon2 is one line in the settings), and `pwdlib` offers the same for FastAPI projects. The old `passlib` has had no new version for years, so do not begin new projects with it."],
      c: ["key","One column, one str: method, parameters, salt and hash. `verify` raises an exception, it does not return False."], on: ["hash"], o: {"mem":{"l":"argon2-cffi","c":["ph.hash(\"secret\")","salt inside, 64 MB, 3 rounds","$argon2id$v=19$m=65536,t=3,p=4$…"],"hl":[2]}},
      f: [["hash","mem","good","salt inside, 64 MB, 3 rounds"]], note: "try: ph.verify(user.password_hash, typed)   except VerifyMismatchError: deny()", m: ["ph.hash(\"secret\")","salt inside, 64 MB, 3 rounds","$argon2id$v=19$m=65536,t=3,p=4$…"] },
    { tag: "CONCEPT", n: "Choosing parameters", h: "How slow is right?", 
      p: ["As slow as your login can bear. A usual goal is 50 to 250 ms on the real server, not on your laptop. OWASP names a minimum for Argon2id of 19 MiB, 2 rounds and 1 lane; the default of argon2-cffi is above it, with 64 MiB, 3 rounds, 4 lanes. For PBKDF2 with SHA-256 it is 600,000 iterations, for bcrypt a cost of at least 10. Measure on the target machine, raise the memory first, and then the rounds.",
          "Calculate the load too. With 64 MiB and 20 logins at the same time you need 1.3 GB, more than some containers have. An attacker can use this and send thousands of wrong logins to bring down the server. So limit the attempts before the calculation, the length of the password (at least 64 characters should be allowed, 1,000 are plenty), and in asynchronous code run it in a thread. argon2 and bcrypt release the GIL while they calculate, so threads really help here."],
      c: ["warn","The cost also hits you: memory × simultaneous logins. Limit attempts before you hash."], on: ["hash"], o: {"mem":{"l":"Choosing parameters","c":["64 MiB × 20 logins at once","1.3 GB of memory","limiter first, then the hash"],"hl":[2]}},
      f: [["hash","mem","good","1.3 GB of memory"]], note: "await asyncio.to_thread(ph.verify, stored, typed)", m: ["64 MiB × 20 logins at once","1.3 GB of memory","limiter first, then the hash"] },
    { tag: "CASE", n: "Raise the cost later", h: "How do you improve ten thousand old hashes?", 
      p: ["Computers get faster, so parameters must grow. You cannot calculate old hashes again, because you do not know the passwords. But at the next login you have one for a moment, in plain text. So: check it, and if the hash has old parameters, `ph.check_needs_rehash(stored)`, make a new one and save it. After some months nearly all active users have moved, and nobody has noticed anything.",
          "What about users who never come back and still have MD5? Do not leave it lying there. Wrap it: calculate `argon2(md5_hash)` for all rows in one night, and mark the row as wrapped. At the login you calculate MD5 first and then Argon2, and afterwards store a clean new hash. So the weak values disappear from the table at once, without a single mail. Old backups with the old column must go as well, or all this was for nothing."],
      c: ["key","The login is the only moment with the password in your hand. Use it to renew the hash."], on: ["db"], o: {"mem":{"l":"Raise the cost later","c":["stored with t=2, today t=3","verify, then check_needs_rehash","new hash in the same request"],"hl":[2]}},
      f: [["db","mem","good","verify, then check_needs_rehash"]], note: "if ph.check_needs_rehash(user.password_hash): user.password_hash = ph.hash(typed)", m: ["stored with t=2, today t=3","verify, then check_needs_rehash","new hash in the same request"] },
    { tag: "PROBLEM", n: "The talking clock", h: "How does time tell whether an account exists?", 
      p: ["The usual code: look for the user, not there, so answer at once. If there, calculate the hash and then answer. The text is the same both times, “e-mail or password wrong”, but one answer takes 5 ms and the other 100. With a list of addresses anybody can find out who has an account with you. For a dating site or a clinic this alone is a breach. So calculate in both cases: without a user, compare against a fixed dummy hash and throw the result away.",
          "Registration and “forgot password” often tell even more openly: “this address is not known”. Always answer “If there is an account, we have sent a mail”, and send the mail in the background, so that the time is the same. A second clock is `==` on secrets: it stops at the first different character. For tokens and signatures use `hmac.compare_digest`, which always takes the same time. Password libraries do it internally."],
      c: ["warn","Same text and same time for “unknown user” and “wrong password”."], bad: ["user"], o: {"mem":{"l":"The talking clock","c":["unknown address 5 ms, known one 100 ms","the time is the answer","check against a dummy hash"],"hl":[2]}},
      f: [["user","mem","bad","the time is the answer"]], note: "ph.verify(user.password_hash if user else DUMMY, typed)", m: ["unknown address 5 ms, known one 100 ms","the time is the answer","check against a dummy hash"] },
    { tag: "CONCEPT", n: "Pepper", h: "What if only the database is stolen, and not the server?", 
      p: ["Then a second secret helps which is not in the database: the pepper. It lies in the secret manager or in the environment of the application, is the same for all users, and goes in before the slow function: `argon2(hmac(pepper, password))`. A thief with only the table cannot even begin to guess, since the key of 32 random bytes is missing. If they have the server as well, everything is as before, so it is an addition and no replacement.",
          "It has a price. If the pepper is lost, nobody can log in any more. If it has to be changed, you cannot convert the hashes, so store a version number of the pepper with each row and keep the old ones until everybody has logged in once. For most applications good parameters are more important. Banks and large services use it, often in a hardware module that calculates the HMAC and never hands out the key."],
      c: ["key","Salt: public, per user. Pepper: secret, one for all, stored outside the database."], on: ["hash"], o: {"mem":{"l":"Pepper","c":["the table is stolen, the pepper is not","HMAC key of 32 bytes is missing","no guess can be checked"],"hl":[2]}},
      f: [["hash","mem","good","HMAC key of 32 bytes is missing"]], note: "hmac.new(PEPPER, password.encode(), \"sha256\").digest()", m: ["the table is stolen, the pepper is not","HMAC key of 32 bytes is missing","no guess can be checked"] },
    { tag: "CASE", n: "Forgotten password", h: "How do you build a reset that is not a back door?", 
      p: ["The mail contains a link with a random token, `secrets.token_urlsafe(32)`. Whoever has the token can set a new password, so it is as valuable as the password itself. Therefore the table holds only its hash, and here SHA-256 is right: the token is random and has 256 bits, nobody can guess it, however fast the function is. It is valid for 15 to 60 minutes, only once, and a new request makes the old one invalid.",
          "After the change: end all sessions of the user, since perhaps a thief is still logged in, and send a mail “your password was changed”. Never send a password by mail, neither the old one, which you should not even know, nor a new one. Take the address of the link from the settings and not from the header `Host`. And limit the requests per address, or somebody fills the mailbox of another person with your mails."],
      c: ["key","Random token: SHA-256 is enough. Human password: always a slow function."], on: ["db"], o: {"mem":{"l":"Forgotten password","c":["token_urlsafe(32)","the table has only sha256(token)","once, 30 minutes, then all sessions end"],"hl":[2]}},
      f: [["db","mem","good","the table has only sha256(token)"]], note: "token = secrets.token_urlsafe(32); save(sha256(token), expires, user_id)", m: ["token_urlsafe(32)","the table has only sha256(token)","once, 30 minutes, then all sessions end"] },
    { tag: "TRADE-OFF", n: "Rules for users", h: "Does “at least one capital and one special character” help?", 
      p: ["Hardly. People write `Password1!`, and every list of attackers knows it. The current guideline of NIST (SP 800-63B, revision 4 of 2025) says: length counts, at least 15 characters if the password is the only factor and at least 8 with a second factor; allow at least 64 and all characters, spaces and emoji too; no rules about kinds of characters; no forced change every 90 days, only when there is a suspicion. And check against lists of known passwords.",
          "“Have I Been Pwned” offers this without learning the password: you send only the first five characters of the SHA-1 value and get back some hundred endings, among which you look yourself. Allow pasting, or you will annoy people with password managers, and these have the best passwords. The biggest step, though, is a second factor or a passkey: there is no secret on the server at all, only a public key, and a stolen table is worthless."],
      c: ["key","Length and a list of known passwords, no rules about characters. Better still: passkeys."], on: ["user"], o: {"mem":{"l":"Rules for users","c":["\"Password1!\"","fulfils all rules, is in every list","refuse it because of the list"],"hl":[2]}},
      f: [["user","mem","good","fulfils all rules, is in every list"]], note: "GET https://api.pwnedpasswords.com/range/21BD1", m: ["\"Password1!\"","fulfils all rules, is in every list","refuse it because of the list"] },
    { tag: "INTERVIEW", n: "“How do you store passwords?”", h: "What does a complete answer contain?", 
      p: ["“Never in plain text and not encrypted, but with a slow, memory-hard hash function, Argon2id through argon2-cffi. The salt is random per user and is part of the stored str. I choose the parameters so that a login takes about 100 ms on our server, and renew old hashes at the login. The answer for an unknown user takes the same time. Before the calculation there is a rate limit, because it also costs us.” That is forty seconds, and each half sentence answers a possible question.",
          "Follow-ups: “Why not SHA-256 with a salt?” The salt prevents tables, but a single guess stays cheap. “Is the salt secret?” No. “Why does bcrypt cut at 72 bytes?” Its algorithm takes no more; the Python package has raised a ValueError since version 5.0, where it used to cut in silence. “And how do you store API keys?” Random and long, so a SHA-256 value is enough, and it can be searched with an index."],
      c: ["key","Slow and memory-hard, salt inside, measured, renewed at login, same time, limiter in front."], on: ["db"], o: {"mem":{"l":"“How do you store passwords?”","c":["“SHA-256 with a salt?”","no table possible, but a guess stays cheap","billions per second"],"hl":[2]}},
      f: [["db","mem","good","no table possible, but a guess stays cheap"]], note: "bcrypt.hashpw(b\"x\" * 73, salt)      # ValueError since bcrypt 5.0", m: ["“SHA-256 with a salt?”","no table possible, but a guess stays cheap","billions per second"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Assume the table will be stolen. Store Argon2id hashes in one column of text, made by a library that creates the salt and writes method and parameters into it. Choose the cost by measuring on the server and calculate memory times simultaneous logins. At each login look whether the hash is outdated, and renew it silently.",
          "Do not talk: same text and same time, whether the user exists or not. Compare tokens with `compare_digest`, store them as a SHA-256 value, let them live briefly and only once. Limit attempts before you calculate. Ask for length, check against known lists, allow password managers, offer a second factor or passkeys. And if your framework does all this already, use it: your own cryptography is for lessons, not for production."],
      c: ["key","Slow for people’s passwords, fast for random tokens, and never write your own for production."], on: ["db"], o: {"mem":{"l":"The rules","c":["password / token / API key","Argon2id / SHA-256 / SHA-256","nothing readable in the table"],"hl":[2]}},
      f: [["db","mem","good","Argon2id / SHA-256 / SHA-256"]], note: "ph = PasswordHasher();  ph.hash(...);  ph.verify(...);  ph.check_needs_rehash(...)", m: ["password / token / API key","Argon2id / SHA-256 / SHA-256","nothing readable in the table"],
      table: [["Value","Stored as","Why"],["password","Argon2id","people choose guessable ones"],["reset token","SHA-256, expires","random, cannot be guessed"],["API key","SHA-256 with an index","random, must be found quickly"],["TOTP secret","encrypted","the server needs the value itself"]] },
  ],
  code: { title: 'PYTHON', name: "why_slow.py", src: `import hashlib
import hmac
import secrets
import time

common = ["123456", "password", "sunshine1", "qwerty", "letmein"]          # real lists: 10**9
users = {"ann": "sunshine1", "ben": "sunshine1", "eve": "k7#pLw!x92-vQ"}

# 1. fast and without a salt: calculate each guess once, look it up for everybody
table = {u: hashlib.sha256(p.encode()).hexdigest() for u, p in users.items()}
guesses = {hashlib.sha256(p.encode()).hexdigest(): p for p in common}
print("sha256:", {u: guesses.get(h, "?") for u, h in table.items()})
print("same hash for ann and ben:", table["ann"] == table["ben"])

# 2. a salt: the finished table is useless, but guessing per user is still cheap
salted = {u: (s := secrets.token_bytes(16), hashlib.sha256(s + p.encode()).hexdigest())
          for u, p in users.items()}
print("found in the table:", [u for u, (_, h) in salted.items() if h in guesses])
print("guessed one by one:", [u for u, (s, h) in salted.items()
                              if any(hashlib.sha256(s + g.encode()).hexdigest() == h for g in common)])

# 3. a cost: PBKDF2 by hand, one block
def pbkdf2(password, salt, rounds):
    u = result = hmac.new(password, salt + b"\\0\\0\\0\\1", "sha256").digest()
    for _ in range(rounds - 1):
        u = hmac.new(password, u, "sha256").digest()
        result = bytes(a ^ b for a, b in zip(result, u))
    return result

print(pbkdf2(b"password", b"salt", 2).hex()[:32], "(the published test value for 2 rounds)")

def seconds(f, *args):
    start = time.perf_counter()
    f(*args)
    return time.perf_counter() - start

one = min(seconds(pbkdf2, b"x", b"salt", 20) for _ in range(5))
many = min(seconds(pbkdf2, b"x", b"salt", 2000) for _ in range(3))
print("100 times the rounds cost about 100 times as much:", 30 < many / one < 300)`, out: `sha256: {'ann': 'sunshine1', 'ben': 'sunshine1', 'eve': '?'}
same hash for ann and ben: True
found in the table: []
guessed one by one: ['ann', 'ben']
ae4d0c95af6b46d32d0adff928f06dd0 (the published test value for 2 rounds)
100 times the rounds cost about 100 times as much: True
` },
  codes: [{ title: 'PYTHON', name: "argon2_store.py", lib: "argon2-cffi", src: `from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError

old = PasswordHasher(time_cost=2, memory_cost=19 * 1024, parallelism=1)      # the OWASP minimum
ph = PasswordHasher(time_cost=3, memory_cost=64 * 1024, parallelism=4)       # today
DUMMY = ph.hash("nobody has this password")
db = {"ann@x.example": old.hash("correct horse battery staple")}

def login(email, typed):
    stored = db.get(email)
    try:
        ph.verify(stored or DUMMY, typed)                # the same work with and without a user
    except VerifyMismatchError:
        return "e-mail or password wrong"
    if stored is None:
        return "e-mail or password wrong"
    if ph.check_needs_rehash(stored):
        db[email] = ph.hash(typed)                       # now we have the password: renew
        return "welcome, hash renewed"
    return "welcome"

print(db["ann@x.example"].rsplit("$", 2)[0])
print(login("ann@x.example", "wrong"))
print(login("nobody@x.example", "nobody has this password"))
print(login("ann@x.example", "correct horse battery staple"))
print(db["ann@x.example"].rsplit("$", 2)[0])
print(login("ann@x.example", "correct horse battery staple"))
print("same password, same hash?", ph.hash("a") == ph.hash("a"))`, out: `$argon2id$v=19$m=19456,t=2,p=1
e-mail or password wrong
e-mail or password wrong
welcome, hash renewed
$argon2id$v=19$m=65536,t=3,p=4
welcome
same password, same hash? False
` }, { title: 'PYTHON', name: "reset_token.py", src: `import hashlib
import secrets

class Resets:                                            # a table with hashes of tokens
    def __init__(self, clock, minutes=30):
        self.clock, self.life, self.rows = clock, minutes * 60, {}

    def request(self, email, known):
        if email in known:
            self.rows = {h: r for h, r in self.rows.items() if r[0] != email}     # the old one is void
            token = secrets.token_urlsafe(32)
            self.rows[hashlib.sha256(token.encode()).hexdigest()] = (email, self.clock() + self.life)
            self.mail = f"https://shop.example/reset?token={token}"               # address from the settings
        return "If there is an account, we have sent a mail."

    def use(self, token):
        email, expires = self.rows.pop(hashlib.sha256(token.encode()).hexdigest(), (None, 0))
        return email if self.clock() < expires else None                          # once, and in time

now = [0]
resets = Resets(lambda: now[0])
print(resets.request("eve@x.example", {"ann@x.example"}))
print(resets.request("ann@x.example", {"ann@x.example"}))
first = resets.mail.split("=")[1]
resets.request("ann@x.example", {"ann@x.example"})
second = resets.mail.split("=")[1]
print("token stands in the table:", any(second in str(r) for r in resets.rows.items()))
print("first:", resets.use(first), "| second:", resets.use(second), "| again:", resets.use(second))
resets.request("ann@x.example", {"ann@x.example"})
now[0] += 31 * 60
print("after 31 minutes:", resets.use(resets.mail.split("=")[1]))`, out: `If there is an account, we have sent a mail.
If there is an account, we have sent a mail.
token stands in the table: False
first: None | second: ann@x.example | again: None
after 31 minutes: None
` }],
  quiz: [["Why is salted SHA-256 not enough for passwords?",["The salt is public","A single guess is still far too cheap","SHA-256 has been broken"],1,"The salt prevents tables and mass comparison. Only a slow, memory-hard function makes each guess expensive."],["When can you replace an old hash by a stronger one?",["At any time in the night, from the hash","Only by a mail to all users","At the next successful login"],2,"Only then do you have the password for a moment. Unused MD5 rows can be wrapped with Argon2 meanwhile."],["What should be stored for a reset token?",["Its SHA-256 value and an expiry time","The token itself","An Argon2 hash with a pepper"],0,"The token is random with 256 bits, so nobody can guess it. A fast hash is enough here."]],
  cheat: ["Argon2id: `ph = PasswordHasher()`, `ph.hash(pw)`, `ph.verify(stored, typed)` raises `VerifyMismatchError`.","Never MD5, SHA-1, SHA-256 alone, never encryption, never your own scheme.","Salt: random, per hash, public, inside the str. Pepper: secret, outside the database.","Cost: 50–250 ms on the server. Memory × simultaneous logins must fit. Limiter first.","At login: `if ph.check_needs_rehash(stored): save(ph.hash(typed))`.","Unknown user: verify against a dummy hash, same text, same time.","Tokens: `secrets.token_urlsafe(32)`, store SHA-256, short life, once; `hmac.compare_digest`.","Rules: length ≥ 15 (≥ 8 with a second factor), list of known passwords, no forced changes."],
}),
/* == end password-storage == */
/* == sessions-cookies-python == */
'sessions-cookies-python': lesson({
  min: 30,
  learn: ["Explain how a login survives the next request","Sign a cookie by hand and say what signing does not do","Set `HttpOnly`, `Secure`, `SameSite`, `Path` and `__Host-` for a reason","Choose between signed cookies and server-side sessions","Prevent session fixation and end sessions everywhere","Stop forged requests with `SameSite` and a CSRF token"],
  met: ["Input", "Operation", "Result"],
  boxes: [["br","Browser","user","keeps and sends cookies"],["app","App","server","knows nobody by itself"],["store","Session store","db","Redis or a table"],["evil","Foreign page","bug","wants to use your login"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Every request is a stranger", h: "How does the server know that you are logged in?", 
      p: ["HTTP forgets. The second request knows nothing about the first, even if it comes over the same connection. After a login the server must therefore give the browser something it shows again each time. This something is a cookie: a small text which the server sends with `Set-Cookie`, and which the browser adds to every following request to the same site, by itself, without a line of JavaScript.",
          "“By itself” is the strength and the danger. Whoever gets hold of the cookie is you, without knowing your password, and even the second factor does not help any more. And a foreign page can make your browser send requests with your cookie. In this lesson we build a shop login in three stages: a signed cookie, a session on the server, and protection against theft, fixation and forged requests."],
      c: ["key","A session cookie is a password that the browser types for you with each request."], on: ["app"], o: {"mem":{"l":"Every request is a stranger","c":["POST /login is right","Set-Cookie: sid=…","every later request brings sid"],"hl":[2]}},
      f: [["app","mem","good","Set-Cookie: sid=…"]], note: "Set-Cookie: sid=8Zk…; HttpOnly; Secure; SameSite=Lax; Path=/", m: ["POST /login is right","Set-Cookie: sid=…","every later request brings sid"] },
    { tag: "PROBLEM", n: "The naive cookie", h: "What happens with user_id=7 in a cookie?", 
      p: ["The simplest idea: after the login send `Set-Cookie: user_id=7` and read it at the next request. It works in every test. But the cookie lies in the browser, and the browser belongs to the user. They open the developer tools, change 7 to 8, and are somebody else. With `curl -H \"Cookie: user_id=1\"` it takes one line, and number 1 is often the administrator. No password was guessed, no gap was needed.",
          "The general rule behind it: everything that comes from the client was written by the client. Cookies, hidden form fields, headers, the price in the shopping cart. So the server has two possibilities. It can sign the content, so that it notices every change. Or it can give out only a random number that means nothing, and keep everything important at home. Both are used, and both have their place."],
      c: ["warn","A cookie is input like any other. Never believe an unsigned value in it."], bad: ["br"], o: {"mem":{"l":"The naive cookie","c":["Cookie: user_id=1","the server believes it","logged in as the administrator"],"hl":[2]}},
      f: [["br","mem","bad","the server believes it"]], note: "curl -H \"Cookie: user_id=1\" https://shop.example/admin", m: ["Cookie: user_id=1","the server believes it","logged in as the administrator"] },
    { tag: "CONCEPT", n: "Signing", h: "How does the server notice a changed cookie?", 
      p: ["With an HMAC. The server calculates from the content and a secret key a value, `hmac(key, content)`, and appends it. When the cookie returns, it calculates again and compares with `hmac.compare_digest`. If somebody has changed a single character, the values differ, and without the key nobody can calculate a fitting one. Flask does exactly this with its `session`, through the library itsdangerous, and Django offers `signing`.",
          "Signing is not encrypting. The content is only Base64, and everybody can read it, including the user and every program in the browser. So no secrets, no internal notes, no address. And the signature proves only that you wrote this once, not that it is still true: whoever keeps an old cookie with “admin” can send it after you have taken the right away. Therefore a time belongs in the signed part, and it has to be checked."],
      c: ["key","Signed means: nobody can change it. It does not mean: nobody can read it, or it is still valid."], on: ["app"], o: {"mem":{"l":"Signing","c":["{\"user\": 7}","content + HMAC with the server’s key","one changed character → rejected"],"hl":[2]}},
      f: [["app","mem","good","content + HMAC with the server’s key"]], note: "URLSafeTimedSerializer(key).loads(cookie, max_age=3600)", m: ["{\"user\": 7}","content + HMAC with the server’s key","one changed character → rejected"] },
    { tag: "CONCEPT", n: "The attributes", h: "What do HttpOnly, Secure and SameSite do?", 
      p: ["Each attribute closes one way. `HttpOnly`: JavaScript cannot read the cookie, so a script that was smuggled in cannot carry it away. `Secure`: it is sent only over HTTPS, not in the open WLAN. `SameSite=Lax`: on requests started by foreign pages it stays at home, except when the user follows a link. `Strict` keeps it back even then, and `None` allows everything but demands `Secure`.",
          "`Max-Age` gives the life in seconds; without it the cookie ends with the browser session, though many browsers restore it. `Domain` is a trap: if you leave it out, the cookie goes only to exactly this host; if you set `Domain=example.com`, it goes to all subdomains, including the forgotten blog. The name can carry a promise: a cookie called `__Host-sid` is accepted by the browser only with `Secure`, `Path=/` and without `Domain`. So no subdomain can plant one."],
      c: ["key","The full set for a login: `__Host-` name, `Secure`, `HttpOnly`, `SameSite=Lax`, `Path=/`, no `Domain`."], on: ["br"], o: {"mem":{"l":"The attributes","c":["document.cookie in a foreign script","HttpOnly","the login cookie is not in it"],"hl":[2]}},
      f: [["br","mem","good","HttpOnly"]], note: "Set-Cookie: __Host-sid=…; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=28800", m: ["document.cookie in a foreign script","HttpOnly","the login cookie is not in it"],
      table: [["Attribute","Prevents"],["`HttpOnly`","theft by a script"],["`Secure`","listening in on plain HTTP"],["`SameSite=Lax`","most forged requests"],["`__Host-`","cookies planted by a subdomain"]] },
    { tag: "SOLUTION", n: "Sessions on the server", h: "How does a random number replace the content?", 
      p: ["At the login the server creates `secrets.token_urlsafe(32)`, stores under it who it is, since when and until when, and sends only this number. With each request it looks up the row. The cookie contains nothing readable and nothing changeable: another number simply does not exist, and with 256 random bits nobody can guess one. Django works like this by default, with a table, and Redis is a popular place because rows there expire by themselves.",
          "The great advantage: the server is in charge. Logging out deletes the row, and a stolen copy of the cookie is worthless in the same second. You can list all devices of a user and end one of them. The price is one lookup per request, a fraction of a millisecond in Redis. As with reset tokens, store only the SHA-256 value of the number, so that a stolen table does not open any session."],
      c: ["key","The cookie contains only a random number. Everything else is on the server and can be deleted there."], on: ["store"], o: {"mem":{"l":"Sessions on the server","c":["sid=8Zk…","the store says: ann, until 18:00","log out = delete the row"],"hl":[2]}},
      f: [["store","mem","good","the store says: ann, until 18:00"]], note: "store.set(sha256(sid), {\"user\": 7}, ex=28800)", m: ["sid=8Zk…","the store says: ann, until 18:00","log out = delete the row"] },
    { tag: "TRADE-OFF", n: "Signed or stored?", h: "Which kind of session should you take?", 
      p: ["A signed cookie needs no store, and each server can check it alone. But you cannot call it back: logging out only deletes it in this browser, and a copy lives on until the time runs out. It also grows with its content, is sent with each request, and ends at about 4 KB. For a language, a basket of a guest or a short step in a login this is fine. Flask’s standard session is of this kind, which many people do not know.",
          "For real logins take the session on the server. As soon as you need “log out everywhere”, “block this account now” or “show my devices”, you need state on the server anyway. A compromise is a signed cookie with a version number: the user’s row contains `session_version`, the cookie too, and raising it makes all old cookies void. But then you load the user on each request, so you have the lookup again."],
      c: ["key","If you must be able to end a session, its truth must lie on the server."], on: ["store"], o: {"mem":{"l":"Signed or stored?","c":["a laptop was stolen","delete all rows of the user","the thief is out at once"],"hl":[2]}},
      f: [["store","mem","good","delete all rows of the user"]], note: "Flask session = signed cookie · Django session = row in a table", m: ["a laptop was stolen","delete all rows of the user","the thief is out at once"],
      table: [["Question","Signed cookie","On the server"],["end at once","no","yes"],["lookup per request","no","yes, short"],["size","about 4 KB","any"],["content readable by the user","yes","no"]] },
    { tag: "PROBLEM", n: "Session fixation", h: "Why does the number have to change at the login?", 
      p: ["Many shops give a visitor a session before the login, for the basket. If the same number simply continues after the login, there is an attack. The attacker opens the shop, gets a valid number, and brings the victim to use it, for example through a cookie from an insecure subdomain or an old link with the number in the address. The victim logs in. Now the number of the attacker belongs to a logged-in session, and they did not have to steal anything.",
          "The cure is one line: at each change of rights create a new number, move the content over and delete the old one. So at the login, at the logout, after a change of password, and when somebody becomes an administrator. Django does it in `login()` with `cycle_key()`. In your own code it is easily forgotten, because everything works without it. And never accept a number that you did not give out yourself: unknown means a new one."],
      c: ["warn","After each login a new session number. The old one must stop working."], bad: ["evil"], o: {"mem":{"l":"Session fixation","c":["guest number known to the attacker","login creates a new one","the known number is worthless"],"hl":[2]}},
      f: [["evil","mem","bad","login creates a new one"]], note: "new_sid = store.rotate(old_sid); set_cookie(new_sid)", m: ["guest number known to the attacker","login creates a new one","the known number is worthless"] },
    { tag: "CONCEPT", n: "CSRF", h: "How does a foreign page use your login?", 
      p: ["You are logged in to the shop and open another page in a second tab. It contains an invisible form that sends itself to `https://shop.example/email/change`. Your browser sends the request, and if the cookie goes along, the shop sees a genuine login and changes the address. The foreign page cannot read the answer, and does not need to. This is cross-site request forgery: not the cookie is stolen, but its automatic sending is used.",
          "Three things help together. `SameSite=Lax` keeps the cookie at home on foreign POST requests. A CSRF token, a random value from the session, stands in each form of your own, and the server compares it; a foreign page cannot read it. And the headers `Origin` and `Sec-Fetch-Site` tell where a request comes from. One condition holds for all: a GET must never change anything, for `Lax` lets links through."],
      c: ["key","The browser sends the cookie, no matter who started the request. So demand a second proof that comes only from your own page."], bad: ["evil"], o: {"mem":{"l":"CSRF","c":["a hidden form on a foreign page","POST with your cookie, without a token","403"],"hl":[2]}},
      f: [["evil","mem","bad","POST with your cookie, without a token"]], note: "if request.headers.get(\"Sec-Fetch-Site\") == \"cross-site\": deny()", m: ["a hidden form on a foreign page","POST with your cookie, without a token","403"] },
    { tag: "THEORY", n: "How the CSRF token works", h: "Why can the foreign page not simply fetch the token?", 
      p: ["Because of the same-origin rule. A script on `evil.example` may send requests to your shop, but the browser does not let it read the answers. So it can never see the form in which the token stands. The server compares `form[\"csrf\"]` with the value in the session, in constant time. JavaScript applications read it from a cookie or a `<meta>` and send it as the header `X-CSRF-Token`; a foreign form cannot set own headers.",
          "Without a session you can sign: the token is `hmac(key, session_id)`, so it fits only this session. The simple variant “cookie equals form field” is weaker, since a subdomain could plant both. When do you not need any of this? When no cookie is involved. An API which takes `Authorization: Bearer …` is safe from CSRF, because the browser never adds this header by itself. But then the token lies in reach of JavaScript."],
      c: ["key","A foreign page may send but not read. The token is something it would have to read."], on: ["app"], o: {"mem":{"l":"How the CSRF token works","c":["hmac(key, sid) in the form","the server calculates it again","only our own page knew it"],"hl":[2]}},
      f: [["app","mem","good","the server calculates it again"]], note: "Authorization: Bearer … is never sent by the browser on its own", m: ["hmac(key, sid) in the form","the server calculates it again","only our own page knew it"] },
    { tag: "CASE", n: "How long does a login live?", h: "When does a session end?", 
      p: ["There are two clocks. The idle time: 30 minutes without a request, then it is over; each request moves the end. And the absolute time: after 12 hours or 30 days it ends in any case, no matter how active it was, so that a stolen cookie cannot be kept alive for ever. A bank takes 5 minutes and one day, a forum takes 30 days and a year. Both are checked on the server, for `Max-Age` in the browser is only a polite request.",
          "Do not write the new end at each request, or each page view costs a write: once a minute is enough. For dangerous actions, such as changing the password or the address, or a payment, ask for the password again, even in a valid session. “Stay logged in” should be a second, longer token which only creates new sessions and changes at each use. If an old one of these turns up, it has been stolen."],
      c: ["key","Idle time and absolute time, both checked on the server. Before dangerous actions ask again."], on: ["store"], o: {"mem":{"l":"How long does a login live?","c":["stolen cookie, always used","the absolute end after 12 h","it is over even so"],"hl":[2]}},
      f: [["store","mem","good","the absolute end after 12 h"]], note: "valid = now < last_seen + 1800 and now < created + 43200", m: ["stolen cookie, always used","the absolute end after 12 h","it is over even so"] },
    { tag: "CASE", n: "Cookies in frameworks", h: "Which settings do you check in a new project?", 
      p: ["Flask: `SESSION_COOKIE_SECURE=True` and `SESSION_COOKIE_SAMESITE=\"Lax\"` are not set by default, only `HttpOnly` is. Its session is a signed cookie, so do not put secrets in it, and take Flask-Session for storage on the server. Django: `SESSION_COOKIE_SECURE` and `CSRF_COOKIE_SECURE` must be switched on for production; `manage.py check --deploy` reminds you. Starlette’s `SessionMiddleware` is a signed cookie as well, and `https_only=True` has to be set.",
          "The key deserves its own look. `SECRET_KEY` signs all sessions; whoever has it can write a cookie for any user. So it is not in the repository but in the secret manager, has at least 32 random bytes, and can be changed: Flask since 3.1 has `SECRET_KEY_FALLBACKS`, Django the same name since 4.1. With them old cookies are still accepted for some time, and nobody is thrown out."],
      c: ["warn","The defaults are meant for your laptop. Look at the real `Set-Cookie` line of production."], on: ["app"], o: {"mem":{"l":"Cookies in frameworks","c":["SECRET_KEY in the repository","anybody can sign","a cookie for every user"],"hl":[2]}},
      f: [["app","mem","good","anybody can sign"]], note: "app.config.update(SESSION_COOKIE_SECURE=True, SESSION_COOKIE_SAMESITE=\"Lax\")", m: ["SECRET_KEY in the repository","anybody can sign","a cookie for every user"] },
    { tag: "INTERVIEW", n: "“Where do you keep the login?”", h: "Cookie or localStorage?", 
      p: ["“For a web application in a cookie, with `HttpOnly`, `Secure` and `SameSite=Lax`, and in it only a random number. In `localStorage` any script on the page can read it: one hole in one of two hundred packages, and all logins are gone. With `HttpOnly` a smuggled-in script can still send requests as long as the page is open, but it cannot carry the login away. In return I must think of CSRF, and this can be solved well.” So you name both sides.",
          "Typical follow-ups: “What is session fixation?” The number must change at the login. “How do you log out everywhere?” Delete all rows of the user on the server. “And with several servers?” The store is shared, so each one can answer; sticky sessions at the balancer are only a makeshift. “Do you encrypt the cookie?” Not necessary if it contains only a random number."],
      c: ["key","XSS steals from localStorage, CSRF uses cookies. Against the second there is a complete remedy."], on: ["br"], o: {"mem":{"l":"“Where do you keep the login?”","c":["a script in a foreign package","localStorage: token stolen, HttpOnly: not readable","choose the cookie"],"hl":[2]}},
      f: [["br","mem","good","localStorage: token stolen, HttpOnly: not readable"]], note: "document.cookie   # HttpOnly cookies do not appear here", m: ["a script in a foreign package","localStorage: token stolen, HttpOnly: not readable","choose the cookie"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["A login is a random number of 256 bits in a cookie named `__Host-…`, with `Secure`, `HttpOnly`, `SameSite=Lax` and `Path=/`. The meaning lies on the server, where you can end it at any time. Signed cookies are good for small, harmless things; they are readable and cannot be called back, so nothing secret and nothing that must end at once belongs in them.",
          "Change the number at each login and each change of rights. Let sessions end after idle time and in any case after an absolute time. Protect each changing request with `SameSite` and a token, and let GET change nothing. Keep the key out of the repository and plan its change. And look with your own eyes, in the network tab of the browser, at what your server really sends. A test client is no proof here: many of them send a `Secure` cookie over plain HTTP too."],
      c: ["key","Random number, strict attributes, truth on the server, new number at the login."], on: ["br"], o: {"mem":{"l":"The rules","c":["a new project","look at Set-Cookie, log in, log out, try the old cookie","it must be dead"],"hl":[2]}},
      f: [["br","mem","good","look at Set-Cookie, log in, log out, try the old cookie"]], note: "test: copy the cookie, log out, send it again → 401", m: ["a new project","look at Set-Cookie, log in, log out, try the old cookie","it must be dead"],
      table: [["Danger","Remedy"],["changed cookie","signature or random number"],["stolen by a script","`HttpOnly`"],["fixation","new number at the login"],["forged request","`SameSite` + CSRF token"]] },
  ],
  code: { title: 'PYTHON', name: "signed_cookie.py", src: `import base64
import hashlib
import hmac
import json

KEYS = [b"new key, 32 random bytes in reality", b"old key, valid for some more weeks"]

def b64(raw):
    return base64.urlsafe_b64encode(raw).rstrip(b"=").decode()

def unb64(text):
    return base64.urlsafe_b64decode(text + "=" * (-len(text) % 4))

def mac(key, text):
    return b64(hmac.new(key, text.encode(), hashlib.sha256).digest())

def sign(data, now):
    body = b64(json.dumps(data).encode()) + "." + str(now)
    return body + "." + mac(KEYS[0], body)               # always sign with the newest key

def load(cookie, now, max_age=3600):
    body, _, signature = cookie.rpartition(".")
    if not any(hmac.compare_digest(mac(k, body), signature) for k in KEYS):
        return "rejected: signature"
    data, _, made = body.partition(".")                  # read only after the check
    if now - int(made) > max_age:
        return "rejected: too old"
    return json.loads(unb64(data))

cookie = sign({"user": 7, "role": "customer"}, now=1000)
print("server:  ", load(cookie, now=1500))
data, made, signature = cookie.split(".")
print("reader:  ", unb64(data).decode(), "<- anybody can read it")
forged = b64(b'{"user": 1, "role": "admin"}')
print("forged:  ", load(f"{forged}.{made}.{signature}", now=1500))
print("new time:", load(f"{data}.9999.{signature}", now=9999))
print("too late:", load(cookie, now=9000))
body = f"{data}.{made}"
print("old key: ", load(f"{body}.{mac(KEYS[1], body)}", now=1500))`, out: `server:   {'user': 7, 'role': 'customer'}
reader:   {"user": 7, "role": "customer"} <- anybody can read it
forged:   rejected: signature
new time: rejected: signature
too late: rejected: too old
old key:  {'user': 7, 'role': 'customer'}
` },
  codes: [{ title: 'PYTHON', name: "server_sessions.py", src: `import hashlib
import hmac
import secrets
from http.cookies import SimpleCookie

class Sessions:
    IDLE, TOTAL = 1800, 43200

    def __init__(self, clock):
        self.clock, self.rows = clock, {}                # sha256(sid) -> row

    def _key(self, sid):
        return hashlib.sha256(sid.encode()).hexdigest()

    def create(self, **data):
        sid, now = secrets.token_urlsafe(32), self.clock()
        self.rows[self._key(sid)] = {"data": data, "made": now, "seen": now}
        return sid

    def load(self, sid):
        row, now = self.rows.get(self._key(sid)), self.clock()
        if row is None or now >= row["seen"] + self.IDLE or now >= row["made"] + self.TOTAL:
            self.rows.pop(self._key(sid), None)
            return None
        row["seen"] = now
        return row["data"]

    def login(self, old_sid, user):                      # a new number: no fixation
        data = self.load(old_sid) or {}
        self.rows.pop(self._key(old_sid), None)
        return self.create(**data, user=user, csrf=secrets.token_urlsafe(16))

    def logout_everywhere(self, user):
        self.rows = {k: r for k, r in self.rows.items() if r["data"].get("user") != user}

def set_cookie(sid):
    c = SimpleCookie()
    c["__Host-sid"] = sid
    c["__Host-sid"].update({"path": "/", "secure": True, "httponly": True, "samesite": "Lax"})
    return c["__Host-sid"].OutputString()

now = [0]
s = Sessions(lambda: now[0])
guest = s.create(basket=["tea"])                         # an attacker may know this number
sid = s.login(guest, "ann")
print(set_cookie(sid).replace(sid, "<random>"))
print("old number:", s.load(guest), "| new one:", s.load(sid)["user"], s.load(sid)["basket"])

def change_email(sid, form):
    data = s.load(sid)
    if data is None:
        return 401
    return 200 if hmac.compare_digest(form.get("csrf", ""), data["csrf"]) else 403

print("own form:", change_email(sid, {"csrf": s.load(sid)["csrf"]}), "| foreign form:", change_email(sid, {}))
phone = s.login("", "ann")
s.logout_everywhere("ann")
print("after logout everywhere:", s.load(sid), s.load(phone))
sid = s.login("", "ann")
for now[0] in range(0, 50000, 1000):                     # used all the time
    if s.load(sid) is None:
        break
print("always active, still over after", now[0], "s")`, out: `__Host-sid=<random>; HttpOnly; Path=/; SameSite=Lax; Secure
old number: None | new one: ann ['tea']
own form: 200 | foreign form: 403
after logout everywhere: None None
always active, still over after 44000 s
` }, { title: 'PYTHON', name: "flask_cookie.py", lib: "Flask", src: `from flask import Flask, session

app = Flask(__name__)
app.config.update(SECRET_KEY="only for this lesson", SESSION_COOKIE_NAME="__Host-session",
                  SESSION_COOKIE_SECURE=True, SESSION_COOKIE_SAMESITE="Lax")

@app.post("/login")
def login():
    session.clear()                                      # nothing from before the login stays
    session["user"] = "ann"
    return "ok"

@app.get("/me")
def me():
    return session.get("user", "nobody")

@app.post("/logout")
def logout():
    session.clear()
    return "bye"

client = app.test_client()
line = client.post("/login", base_url="https://shop.example").headers["Set-Cookie"]
value, _, attributes = line.partition("; ")
print(attributes)
print("next request:", client.get("/me", base_url="https://shop.example").text)
copy = value.split("=", 1)[1]                            # a thief has copied the cookie
print(client.post("/logout", base_url="https://shop.example").text,
      "->", client.get("/me", base_url="https://shop.example").text)
thief = app.test_client()
thief.set_cookie("__Host-session", copy, domain="shop.example", secure=True)
print("the copy after the logout:", thief.get("/me", base_url="https://shop.example").text)`, out: `Secure; HttpOnly; Path=/; SameSite=Lax
next request: ann
bye -> nobody
the copy after the logout: ann
` }],
  quiz: [["What does the signature of a cookie guarantee?",["Nobody can read the content","The content is still up to date","The content was written by the server and not changed"],2,"It can be read by everybody, and an old cookie keeps its valid signature."],["Why must the session number change at the login?",["Otherwise a number known to an attacker becomes a logged-in session","Because the cookie would be too long","So that the basket is emptied"],0,"This is session fixation. The content may move, the number may not."],["You must be able to end all sessions of a user at once. What do you need?",["A longer key","Sessions on the server","`SameSite=Strict`"],1,"A signed cookie stays valid until its time runs out, even after a logout."]],
  cheat: ["Login cookie: `__Host-sid=<random>; Path=/; Secure; HttpOnly; SameSite=Lax`, no `Domain`.","Number: `secrets.token_urlsafe(32)`; the store keeps its SHA-256 value.","Signed ≠ encrypted ≠ still valid. Flask session = signed cookie, Django session = row on the server.","New number at login, logout, change of password or rights (fixation).","End: idle time and absolute time, checked on the server. Dangerous action: ask for the password again.","CSRF: `SameSite` + token from the session, compare with `hmac.compare_digest`; GET changes nothing.","`Authorization: Bearer` is never sent automatically → no CSRF, but readable for scripts.","`SECRET_KEY`: 32 random bytes, not in the repository, change with `SECRET_KEY_FALLBACKS`."],
}),
/* == end sessions-cookies-python == */
/* == jwt-python == */
'jwt-python': lesson({
  min: 32,
  learn: ["Take a JWT apart and check its signature by hand","Use PyJWT so that none of the well-known mistakes are possible","Choose between HS256, RS256, ES256 and EdDSA","Check `exp`, `aud`, `iss` and say what each prevents","Change keys without an outage, with `kid` and a JWKS","Revoke tokens although they are made not to be asked about"],
  met: ["Input", "Operation", "Result"],
  boxes: [["login","Login service","key","signs with the private key"],["cli","Client","user","carries the token"],["api","API","server","checks with the public key"],["evil","Attacker","bug","changes, replays, steals"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "A ticket instead of a question", h: "Why do services pass signed tokens around?", 
      p: ["A shop has grown: orders, stock, invoices, each with its own service. If each of them had to ask the login service for each request “who is this?”, this one would be the bottleneck, and its failure would be the failure of all. A JSON Web Token turns it round. The login service writes down who somebody is and until when, signs it, and gives it to the client. Every service can check the signature alone, without a question over the network.",
          "It is like a concert ticket: at the door they look at the stamp and the date, and do not telephone the box office. This also shows the weakness. A lost ticket is valid for whoever has it, and you cannot make it invalid from afar. JWTs have a bad name, but nearly all known attacks come from checking too little. In this lesson you build a token by hand, attack it, and then set up PyJWT so that it holds."],
      c: ["key","A JWT is a signed statement with a date. Checking needs a key, but no question to anybody."], on: ["login"], o: {"mem":{"l":"A ticket instead of a question","c":["login service signs","the client carries it to three services","each checks alone"],"hl":[2]}},
      f: [["login","mem","good","the client carries it to three services"]], note: "Authorization: Bearer eyJhbGciOi…", m: ["login service signs","the client carries it to three services","each checks alone"] },
    { tag: "CONCEPT", n: "Three parts", h: "What does a token consist of?", 
      p: ["Three pieces, joined by dots: header, payload and signature. The header says which method was used, `{\"alg\": \"HS256\", \"typ\": \"JWT\"}`. The payload contains the statements, called claims: `sub` for the person, `exp` for the end, `aud` for the receiver, and what you add yourself. Both are JSON, then Base64 in the variant for addresses, without `=` at the end. The signature is calculated over the first two pieces together with the dot.",
          "Base64 is no protection. Whoever has the token can read it, on jwt.io or with two lines of Python. So no secrets, no address, no internal notes belong in it, and as little as possible in general, for the token goes along with each request. Never paste a real token of a production system into a website; decode it locally. A token of 4 KB is a sign that somebody uses it as a database."],
      c: ["key","Header.Payload.Signature: readable for everybody, changeable for nobody who lacks the key."], on: ["cli"], o: {"mem":{"l":"Three parts","c":["{\"sub\": \"7\", \"exp\": 1700000000}","Base64 + signature","eyJhbGciOi….eyJzdWIiOi….dQw4w9…"],"hl":[2]}},
      f: [["cli","mem","good","Base64 + signature"]], note: "header, payload, signature = token.split(\".\")", m: ["{\"sub\": \"7\", \"exp\": 1700000000}","Base64 + signature","eyJhbGciOi….eyJzdWIiOi….dQw4w9…"],
      table: [["Claim","Meaning","Prevents"],["`exp`","valid until","eternal tokens"],["`aud`","for whom","use at another service"],["`iss`","issued by whom","tokens of a foreign login"],["`sub`","about whom","—"],["`jti`","number of the token","a second use, if you store it"]] },
    { tag: "SOLUTION", n: "PyJWT", h: "What does safe checking look like?", 
      p: ["`jwt.encode({\"sub\": \"7\", \"exp\": …}, key, algorithm=\"HS256\")` creates, and `jwt.decode(token, key, algorithms=[\"HS256\"], audience=\"orders\", issuer=\"https://login.example\")` checks and returns the payload. Everything that is not right raises an exception: `ExpiredSignatureError`, `InvalidAudienceError`, `InvalidSignatureError`, all of them children of `InvalidTokenError`. Catch this one class and answer 401. Which one it was belongs in the log and not in the answer.",
          "Two more options should always be there. `options={\"require\": [\"exp\", \"sub\", \"aud\"]}`: by default an expiry is checked only if it is there, so a token without `exp` would be valid for ever. And `leeway=10` allows ten seconds of difference between the clocks of two servers. Since version 2.10 `sub` has to be a str, so write `str(user.id)`. Put all this in one function, used by all, and forbid `jwt.decode` everywhere else."],
      c: ["key","One function for the whole project: fixed algorithms, audience, issuer, required claims."], on: ["api"], o: {"mem":{"l":"PyJWT","c":["jwt.decode(token, key, algorithms=[…])","signature, exp, aud, iss","payload or InvalidTokenError"],"hl":[2]}},
      f: [["api","mem","good","signature, exp, aud, iss"]], note: "jwt.decode(token, KEY, algorithms=[\"ES256\"], audience=\"orders\", issuer=ISS, options={\"require\": [\"exp\", \"sub\", \"aud\", \"iss\"]})", m: ["jwt.decode(token, key, algorithms=[…])","signature, exp, aud, iss","payload or InvalidTokenError"] },
    { tag: "PROBLEM", n: "The token chooses the method", h: "What is wrong with believing the header?", 
      p: ["The header comes from the token, so from the attacker. Early libraries read `alg` from it and did what it said. The first attack: `\"alg\": \"none\"`, which exists in the standard and means “not signed”. The attacker writes a payload of their choice, leaves the signature empty, and the library says: correct, nothing to check. Whole systems were open because of this.",
          "The second is more subtle. The service uses RS256: signed with a private key, checked with the public one, which everybody may know. The attacker sets `alg` to HS256 and calculates an HMAC, with the text of the public key as the secret. A naive library now takes the same key, which is meant for checking RSA, as the HMAC secret, and it fits. Therefore `algorithms=[…]` is mandatory in PyJWT, and it refuses a public key as an HMAC secret. The rule: the server decides the method, never the token."],
      c: ["warn","Never take `alg` from the token. The list of allowed methods stands in your code and contains one family only."], bad: ["evil"], o: {"mem":{"l":"The token chooses the method","c":["header {\"alg\": \"none\"}","a library that obeys the header","everybody is an administrator"],"hl":[2]}},
      f: [["evil","mem","bad","a library that obeys the header"]], note: "algorithms=[\"RS256\", \"HS256\"]      # never mix the two families", m: ["header {\"alg\": \"none\"}","a library that obeys the header","everybody is an administrator"] },
    { tag: "CONCEPT", n: "Which algorithm?", h: "HS256, RS256, ES256 or EdDSA?", 
      p: ["HS256 is an HMAC: the same secret signs and checks. This is fine as long as one application does both. As soon as three services check, all three have the secret, and each could also issue tokens; one gap in the smallest service, and everybody can be an administrator. In addition the secret must be long: a short word can be guessed offline from a single token. Take 32 random bytes; PyJWT warns about less.",
          "With the others there is a pair of keys. Only the login service has the private one, and all others have the public one, which can check but not sign. RS256 is supported everywhere, with keys of at least 2,048 bits and signatures of 256 bytes. ES256 and EdDSA (Ed25519) have small keys and signatures of 64 bytes, and sign faster. For new systems take one of these two, or RS256 if an older partner has to join in."],
      c: ["key","One application: HS256 with 32 random bytes. Several services: a key pair, so that only one can sign."], on: ["login"], o: {"mem":{"l":"Which algorithm?","c":["three services check","HS256: three can forge; ES256: nobody can","only the login service signs"],"hl":[2]}},
      f: [["login","mem","good","HS256: three can forge; ES256: nobody can"]], note: "jwt.encode(claims, private_key, algorithm=\"ES256\", headers={\"kid\": \"2026-01\"})", m: ["three services check","HS256: three can forge; ES256: nobody can","only the login service signs"],
      table: [["Method","Key","Signature","For"],["HS256","one shared secret","32 bytes","one application"],["RS256","pair, 2,048+ bits","256 bytes","greatest compatibility"],["ES256","pair, P-256","64 bytes","new systems"],["EdDSA","pair, Ed25519","64 bytes","new systems, simplest rules"]] },
    { tag: "PROBLEM", n: "The right token at the wrong door", h: "What are aud and iss for?", 
      p: ["A company runs several applications with one login. Somebody gets a token for the harmless canteen menu, and sends it to the payroll service. The signature is right, since it comes from the same login; it has not expired; so the payroll service lets them in. Or worse: a foreign application to which you once logged in “with Google” keeps your token and shows it to another application that also trusts Google. It was genuine, but it was not meant for this door.",
          "So each token says for whom it is: `aud` contains the name of the service, and each service accepts only its own. PyJWT helps: if the token has an `aud` and you give no `audience`, it raises an error instead of being silent. `iss` says who has issued it, and must be compared with your own login service. The kind of the token belongs here as well: a refresh token or an ID token must not open an API."],
      c: ["warn","A right signature proves only the origin. Check also: for me, from this issuer, of this kind?"], bad: ["api"], o: {"mem":{"l":"The right token at the wrong door","c":["aud = \"canteen\"","the payroll service compares","InvalidAudienceError → 401"],"hl":[2]}},
      f: [["api","mem","bad","the payroll service compares"]], note: "jwt.decode(token, key, algorithms=[\"ES256\"], audience=\"payroll\", issuer=\"https://login.example\")", m: ["aud = \"canteen\"","the payroll service compares","InvalidAudienceError → 401"] },
    { tag: "CONCEPT", n: "Short and long", h: "Why are there two tokens?", 
      p: ["A stolen token is valid until its `exp`, so `exp` has to be near: 5 to 15 minutes. But nobody wants to log in every ten minutes. Therefore the login service gives two: the access token, short, for the APIs, checked without a question. And the refresh token, long, 30 days perhaps, which goes only to the login service, and there it is looked up in a table. With it the client gets a new access token without any action by the user.",
          "This refresh token can be a plain random number, since it is looked up anyway. It is exchanged at each use: the old one becomes invalid, a new one goes back. If an old one turns up a second time, two parties have it, the client and a thief, and the whole family is revoked. So the theft is noticed. In a browser it belongs in an `HttpOnly` cookie with the path of the renewal address, never in `localStorage`."],
      c: ["key","Access: minutes, checked without a question. Refresh: weeks, looked up and exchanged at each use."], on: ["cli"], o: {"mem":{"l":"Short and long","c":["refresh token used twice","client and thief both have it","revoke the whole family"],"hl":[2]}},
      f: [["cli","mem","good","client and thief both have it"]], note: "access 10 min · refresh 30 days, one use each", m: ["refresh token used twice","client and thief both have it","revoke the whole family"] },
    { tag: "CASE", n: "Changing keys", h: "How do you replace a key without an outage?", 
      p: ["Keys have to be changed: once in some months by plan, and at once after a theft. For a while two exist, so each one gets a name. The header contains it, `\"kid\": \"2026-01\"`, and the login service publishes all public keys as a JSON list, the JWKS, at an address such as `/.well-known/jwks.json`. The API looks up the `kid` there and keeps the list in memory. In PyJWT `PyJWKClient(url)` does this, with a cache.",
          "The order is important. First publish the new key and wait until all caches have it. Then sign with it. Only when the last token of the old key has expired, remove the old one. In an emergency you do it in one step, and everybody has to log in again. Two traps: an unknown `kid` must not trigger a query each time, or an attacker lets you hammer your own login service. And never fetch keys from an address that stands in the token, `jku` or `x5u`."],
      c: ["key","Publish, wait, sign, wait, remove. The `kid` chooses only among your own keys."], on: ["login"], o: {"mem":{"l":"Changing keys","c":["kid = \"2026-02\"","JWKS in the cache","the fitting public key"],"hl":[2]}},
      f: [["login","mem","good","JWKS in the cache"]], note: "key = PyJWKClient(\"https://login.example/.well-known/jwks.json\").get_signing_key_from_jwt(token)", m: ["kid = \"2026-02\"","JWKS in the cache","the fitting public key"] },
    { tag: "PROBLEM", n: "Calling back", h: "How do you revoke something nobody asks about?", 
      p: ["An employee is dismissed at 10:00. Their token is valid until 10:12, and each API lets them in, because the signature and the date are right. This is no mistake in the implementation but the price of the idea. There are four answers. Short lifetimes: twelve minutes are acceptable in many cases, and the refresh token is blocked at once. A blocklist: the `jti` of revoked tokens lies in Redis until their `exp`, and each API asks there.",
          "A version number: the token contains `ver: 3`, and the user has 3; if you raise it to 4, all tokens are void. Or an event: the login service reports “user 7 blocked” to all services, which keep it in memory for a quarter of an hour. Look at it honestly: as soon as each request asks somewhere, you have a session with a longer cookie. This is no disgrace, but then a plain random number would have been simpler."],
      c: ["key","Revoking needs state. Keep it small: only the exceptions, and only until their `exp`."], bad: ["api"], o: {"mem":{"l":"Calling back","c":["jti on the blocklist until exp","each check looks there","dismissed at 10:00, out at 10:00"],"hl":[2]}},
      f: [["api","mem","bad","each check looks there"]], note: "redis.set(f\"revoked:{jti}\", 1, ex=exp - now)", m: ["jti on the blocklist until exp","each check looks there","dismissed at 10:00, out at 10:00"] },
    { tag: "THEORY", n: "Service to service", h: "What does a service send when it calls another one?", 
      p: ["The order service gets Ann’s token and has to ask the stock service. The convenient way is to pass the token on. But its `aud` says “orders”, so the stock service must refuse it. If you write all services into `aud` to avoid this, each of them can use a received token at all the others, and one broken service acts as every user everywhere. This is the canteen problem again, only within your own house.",
          "Two ways are clean. For work without a user, such as a nightly report, the service logs in as itself and gets a token with its own `sub`, for example `svc:report` (in OAuth: client credentials). For work on behalf of Ann it exchanges her token at the login service for one with `aud: stock`, in which both stand: Ann as `sub` and the order service as `act`, the acting party. So the log later says who did what for whom, and each token opens exactly one door."],
      c: ["key","One token, one receiver. For the next service get a new one instead of passing on the old one."], on: ["api"], o: {"mem":{"l":"Service to service","c":["Ann’s token for “orders”","exchange at the login service","a token for “stock”, sub: Ann, act: orders"],"hl":[2]}},
      f: [["api","mem","good","exchange at the login service"]], note: "{\"sub\": \"ann\", \"aud\": \"stock\", \"act\": {\"sub\": \"svc:orders\"}, \"exp\": …}", m: ["Ann’s token for “orders”","exchange at the login service","a token for “stock”, sub: Ann, act: orders"] },
    { tag: "TRADE-OFF", n: "Do you need a JWT at all?", h: "When is a session better?", 
      p: ["For a normal web application with one server and one database: no. A random number in an `HttpOnly` cookie is shorter, can be ended at once, betrays nothing, and there is nothing that could be configured wrongly. “We take JWT because it scales” rarely holds, since the user is usually loaded from the database at each request anyway. A lookup in Redis costs less than checking an RSA signature together with the network time of a longer token.",
          "JWTs are right where the checker has no access to the state: between services, for partners, with login by a third party (OpenID Connect prescribes them), for machines, or for a link that is valid for an hour. If you want something without the freedom of choice of JWT, look at PASETO: there each version has exactly one method. For small things within one application `itsdangerous` is enough."],
      c: ["key","One application: session. Several independent checkers: JWT."], on: ["cli"], o: {"mem":{"l":"Do you need a JWT at all?","c":["one shop, one database","session number in a cookie","shorter, can be ended, no keys"],"hl":[2]}},
      f: [["cli","mem","good","session number in a cookie"]], note: "\"stateless\" stays true only until the first request to revoke something", m: ["one shop, one database","session number in a cookie","shorter, can be ended, no keys"] },
    { tag: "INTERVIEW", n: "“What do you check in a JWT?”", h: "What does a complete answer contain?", 
      p: ["“The signature, with a method that stands in my code and not in the token. Then `exp` and perhaps `nbf` with a small tolerance, `aud`, so that it is meant for me, `iss`, so that it is from our login, and that these claims exist at all. After that the authorisation: a valid token says who it is, not that they may see this order. The key comes by `kid` from a cached JWKS.” Whoever adds the difference between authentication and authorisation stands out.",
          "Typical follow-ups: “How do you log out?” The refresh token is deleted, the access token runs out, or a blocklist. “Where does the token lie in the browser?” In an `HttpOnly` cookie, or better in a small backend. “HS256 or RS256?” Several checkers: a key pair. “Is the payload encrypted?” No; that would be JWE, and it is rarely needed. “Why 401 and not 403?” 401: I do not know who you are. 403: I know, but you may not."],
      c: ["key","Signature with a fixed method, exp, aud, iss, required claims, and then the authorisation."], on: ["api"], o: {"mem":{"l":"“What do you check in a JWT?”","c":["valid token of customer 7","GET /orders/99 belongs to 8","403 or 404, in spite of the right signature"],"hl":[2]}},
      f: [["api","mem","good","GET /orders/99 belongs to 8"]], note: "401 unknown · 403 known but not allowed", m: ["valid token of customer 7","GET /orders/99 belongs to 8","403 or 404, in spite of the right signature"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["A JWT is readable, signed and valid until its end. Your code fixes the method and checks signature, `exp`, `aud` and `iss`, in one single function. The server refuses `none`, never mixes HMAC with key pairs, and follows no address that stands in the token. Several checkers need a key pair, so that only the login service can sign.",
          "Keep access tokens short and exchange refresh tokens at each use; a second use reveals a theft. Give each key a name and change it by plan: publish, wait, sign, wait, remove. Decide before you begin how you will call back a token, and be honest: if each request has to ask anyway, then take a session. And a valid token never replaces the question whether this person may do this."],
      c: ["key","Fixed method, checked claims, short life, named keys, and a plan for revoking."], on: ["api"], o: {"mem":{"l":"The rules","c":["before going live","send none, a foreign aud, an old and a changed token","four times 401"],"hl":[2]}},
      f: [["api","mem","good","send none, a foreign aud, an old and a changed token"]], note: "four tests: alg=none, wrong aud, expired, changed payload", m: ["before going live","send none, a foreign aud, an old and a changed token","four times 401"],
      table: [["Attack","Protection"],["`alg: none`, HS/RS mix-up","fixed `algorithms`"],["token for another service","`aud`, `iss`"],["guessed secret","32 random bytes"],["stolen token","short `exp`, rotation, blocklist"]] },
  ],
  code: { title: 'PYTHON', name: "jwt_by_hand.py", src: `import base64
import hashlib
import hmac
import json

SECRET = b"32 random bytes from secrets.token_bytes"

def b64(raw):
    return base64.urlsafe_b64encode(raw).rstrip(b"=").decode()

def unb64(text):
    return base64.urlsafe_b64decode(text + "=" * (-len(text) % 4))

def part(obj):
    return b64(json.dumps(obj, separators=(",", ":")).encode())

def mac(text, key=SECRET):
    return b64(hmac.new(key, text.encode(), hashlib.sha256).digest())

def encode(claims):
    text = part({"alg": "HS256", "typ": "JWT"}) + "." + part(claims)
    return text + "." + mac(text)

def naive_decode(token):                                 # how it must not be: obeys the token
    header, payload, signature = token.split(".")
    if json.loads(unb64(header))["alg"] == "none":
        return json.loads(unb64(payload))
    return json.loads(unb64(payload)) if hmac.compare_digest(mac(f"{header}.{payload}"), signature) else "bad"

def decode(token, now, aud, iss):
    try:
        header, payload, signature = token.split(".")
        if json.loads(unb64(header)).get("alg") != "HS256":          # the server decides
            return "401 algorithm"
        if not hmac.compare_digest(mac(f"{header}.{payload}"), signature):
            return "401 signature"
        c = json.loads(unb64(payload))                   # only now is the content worth reading
    except ValueError:
        return "401 format"
    if not {"exp", "sub", "aud", "iss"} <= c.keys():
        return "401 claim missing"
    if now >= c["exp"]:
        return "401 expired"
    if c["aud"] != aud or c["iss"] != iss:
        return "401 not for me"
    return c["sub"]

claims = {"sub": "7", "exp": 1600, "aud": "orders", "iss": "login"}
token = encode(claims)
head, body, sig = token.split(".")
print("readable for all:", unb64(body).decode())

def check(name, t, now=1000, aud="orders"):
    print(f"{name:16}", decode(t, now, aud, "login"))

check("genuine", token)
none = part({"alg": "none"}) + "." + part({**claims, "sub": "1"}) + "."
check("alg none", none)
print(f"{'  naive says':16}", naive_decode(none)["sub"], "<- everybody is number 1")
check("changed", f"{head}.{part({**claims, 'sub': '1'})}.{sig}")
check("other service", token, aud="payroll")
check("too late", token, now=1600)
check("without exp", encode({"sub": "7", "aud": "orders", "iss": "login"}))`, out: `readable for all: {"sub":"7","exp":1600,"aud":"orders","iss":"login"}
genuine          7
alg none         401 algorithm
  naive says     1 <- everybody is number 1
changed          401 signature
other service    401 not for me
too late         401 expired
without exp      401 claim missing
` },
  codes: [{ title: 'PYTHON', name: "pyjwt_service.py", lib: "PyJWT, cryptography", src: `import time

import jwt
from cryptography.hazmat.primitives.asymmetric import ec

ISS, now = "https://login.example", int(time.time())
keys = {kid: ec.generate_private_key(ec.SECP256R1()) for kid in ("2026-01", "2026-02")}
JWKS = {kid: k.public_key() for kid, k in keys.items()}              # this is all the APIs get
revoked = set()

def issue(sub, aud, kid="2026-02", life=600, **extra):
    claims = {"iss": ISS, "sub": sub, "aud": aud, "iat": now, "exp": now + life, "jti": f"t{sub}", **extra}
    return jwt.encode(claims, keys[kid], algorithm="ES256", headers={"kid": kid})

def current_user(token, service):                        # the only place that decodes
    try:
        key = JWKS[jwt.get_unverified_header(token).get("kid")]      # chooses among OUR keys only
        claims = jwt.decode(token, key, algorithms=["ES256"], audience=service, issuer=ISS, leeway=5,
                            options={"require": ["exp", "sub", "aud", "iss", "jti"]})
    except (jwt.InvalidTokenError, KeyError) as e:
        return f"401 ({type(e).__name__})"               # the name belongs in the log only
    return "401 (revoked)" if claims["jti"] in revoked else claims["sub"]

token = issue("7", "orders")
print("genuine:      ", current_user(token, "orders"))
print("wrong service:", current_user(token, "payroll"))
print("expired:      ", current_user(issue("7", "orders", life=-60), "orders"))
print("3 s too late: ", current_user(issue("7", "orders", life=-3), "orders"), "(leeway)")
print("alg none:     ", current_user(jwt.encode({"sub": "1"}, None, algorithm="none",
                                                headers={"kid": "2026-02"}), "orders"))
print("HMAC forgery: ", current_user(jwt.encode({"sub": "1"}, "x" * 32, headers={"kid": "2026-02"}), "orders"))

old = issue("8", "orders", kid="2026-01")
print("old key:      ", current_user(old, "orders"))
del JWKS["2026-01"]                                      # after the last old token has expired
print("key removed:  ", current_user(old, "orders"))
revoked.add("t7")
print("revoked:      ", current_user(token, "orders"))`, out: `genuine:       7
wrong service: 401 (InvalidAudienceError)
expired:       401 (ExpiredSignatureError)
3 s too late:  7 (leeway)
alg none:      401 (InvalidAlgorithmError)
HMAC forgery:  401 (InvalidAlgorithmError)
old key:       8
key removed:   401 (KeyError)
revoked:       401 (revoked)
` }, { title: 'PYTHON', name: "refresh_rotation.py", src: `import hashlib
import secrets

class Refresh:                                           # table of refresh tokens, hashes only
    def __init__(self):
        self.rows, self.dead = {}, set()                 # hash -> [user, family, used]

    def _new(self, user, family):
        token = secrets.token_urlsafe(32)
        self.rows[hashlib.sha256(token.encode()).hexdigest()] = [user, family, False]
        return token

    def login(self, user):
        return self._new(user, secrets.token_hex(4))

    def exchange(self, token):
        row = self.rows.get(hashlib.sha256(token.encode()).hexdigest())
        if row is None or row[1] in self.dead:
            return "401 log in again"
        if row[2]:                                       # used before: two parties have it
            self.dead.add(row[1])
            return "401 theft! family revoked"
        row[2] = True
        return self._new(row[0], row[1])

r = Refresh()
first = r.login("ann")
phone = r.login("ann")                                   # another device, another family
stolen = first                                           # a thief copies it
second = r.exchange(first)
print("client renews:       ", len(second) == 43)
print("thief tries the old: ", r.exchange(stolen))
print("client’s new one:    ", r.exchange(second))
print("the phone goes on:   ", len(r.exchange(phone)) == 43)`, out: `client renews:        True
thief tries the old:  401 theft! family revoked
client’s new one:     401 log in again
the phone goes on:    True
` }],
  quiz: [["Why must `algorithms=[…]` stand in your code?",["It makes checking faster","Otherwise the token, so the attacker, would choose the method","Because Python needs a type"],1,"`none` and the mix-up of HS256 and RS256 were both possible because libraries obeyed the header."],["A token has a right signature and has not expired, but `aud` names another service. What do you do?",["Accept it, the signature is right","Ask the user","Refuse it with 401"],2,"It is genuine but was not issued for this door."],["A refresh token turns up for the second time. What does that mean?",["Somebody has a copy: revoke the whole family","The clock is wrong","The user has two tabs, ignore it"],0,"Each one is good for exactly one use. A second use reveals a theft."]],
  cheat: ["`jwt.decode(t, key, algorithms=[\"ES256\"], audience=\"orders\", issuer=ISS, options={\"require\": [\"exp\", \"sub\", \"aud\", \"iss\"]})`","Catch `jwt.InvalidTokenError` → 401. One function for the whole project.","Signed, not encrypted: everybody can read the payload.","HS256: one application, 32 random bytes. RS256 / ES256 / EdDSA: only the login service can sign.","Never: `alg` from the token, `none`, HS and RS in one list, keys from `jku`.","Access 5–15 min; refresh: looked up, exchanged at each use, second use = theft.","Key change: publish, wait, sign with the new `kid`, wait, remove the old one.","Revoke: short `exp`, blocklist of `jti` until `exp`, or version number. One application: better a session."],
}),
/* == end jwt-python == */
};
