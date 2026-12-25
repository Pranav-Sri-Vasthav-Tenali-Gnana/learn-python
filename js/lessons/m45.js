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
/* == oauth-oidc-python == */
'oauth-oidc-python': lesson({
  min: 32,
  learn: ["Tell OAuth (may do) from OpenID Connect (is who)","Follow the authorisation code flow step by step","Say what `state`, `nonce` and PKCE each prevent","Build “Log in with Google” with Authlib","Protect an API as a resource server with scopes","Join accounts without letting a stranger in"],
  met: ["Input", "Operation", "Result"],
  boxes: [["br","Browser","user","carries the code"],["app","Your app","server","the client"],["idp","Provider","key","Google, Keycloak, Entra"],["api","API","db","the resource server"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Without giving away the password", h: "How can an app read your calendar?", 
      p: ["A planning tool wants to read your Google calendar. Around 2007 it asked for your Google password, stored it, and logged in as you. So it could also read all mails and delete the account; you could not take anything back without changing the password, and a theft at the planning tool was a theft at Google. OAuth 2 replaced this with a hotel key card: valid for one room, until Sunday, and the reception can block it.",
          "The tool sends you to Google. There, at the real Google, you log in and agree: “may read the calendar”. The tool gets a token that can do exactly this and nothing more, and never sees the password. “Log in with Google” uses the same route but asks a different question. In this lesson we build both sides with some lines of Python, attack the route, and then let Authlib do the work."],
      c: ["key","The password is typed only at the provider. The app gets a limited token that can be taken back."], on: ["app"], o: {"mem":{"l":"Without giving away the password","c":["planning tool","consent at Google: “read calendar”","token for exactly this"],"hl":[2]}},
      f: [["app","mem","good","consent at Google: “read calendar”"]], note: "scope=calendar.readonly      # one room, not the whole hotel", m: ["planning tool","consent at Google: “read calendar”","token for exactly this"] },
    { tag: "CONCEPT", n: "OAuth or OpenID Connect?", h: "What is the difference between “may” and “is”?", 
      p: ["OAuth 2 is about permission: this app may read the calendar. It says nothing about who the person is. OpenID Connect, OIDC for short, is a thin layer on top and is about identity: this is Ann, she logged in five minutes ago, at this provider. It adds the scope `openid` and a second token, the ID token, a JWT with `sub`, `iss`, `aud` and the time. So a login needs OIDC, not OAuth alone.",
          "The two tokens have different receivers, and mixing them up is the most common mistake. The ID token is meant for your app: it reads it once, checks it, creates its own session, and then no longer needs it. The access token is meant for the API: your app only passes it on and does not look into it, for its format is a matter between provider and API. An API that accepts ID tokens opens its door with the wrong key."],
      c: ["key","Access token: for the API, what may be done. ID token: for your app, who it is."], on: ["idp"], o: {"mem":{"l":"OAuth or OpenID Connect?","c":["scope=openid email","the provider answers with two tokens","ID token → login, access token → API"],"hl":[2]}},
      f: [["idp","mem","good","the provider answers with two tokens"]], note: "{\"iss\": \"https://accounts.google.com\", \"sub\": \"1097…\", \"aud\": \"<your client id>\", \"exp\": …}", m: ["scope=openid email","the provider answers with two tokens","ID token → login, access token → API"],
      table: [["Token","Receiver","Says"],["ID token","your app","who has logged in"],["access token","an API","what may be done"],["refresh token","the provider","give me a new access token"]] },
    { tag: "CONCEPT", n: "The route of the code", h: "What happens between the click and the login?", 
      p: ["Your app sends the browser to the provider, with its `client_id`, the return address `redirect_uri`, the scopes, and two or three random values. The person logs in there and agrees. The provider sends the browser back to the return address, with a short-lived code in the address line. Your server takes this code and exchanges it, directly with the provider and without the browser, for the tokens. For this it proves itself with its `client_secret`.",
          "Why the detour over a code? The address line is a bad place: it stands in the history, in logs, and perhaps in the header `Referer`. So only something passes there that is worthless alone, valid once and for about a minute. The valuable tokens travel over the direct connection between two servers. The older “implicit” flow, which put tokens straight into the address, is no longer recommended for this reason, and the draft for OAuth 2.1 leaves it out."],
      c: ["key","Through the browser goes only a code. The tokens go from server to server."], on: ["br"], o: {"mem":{"l":"The route of the code","c":["code=Kx9… in the address, 60 s, once","exchange with secret and verifier","tokens, never seen by the browser"],"hl":[2]}},
      f: [["br","mem","good","exchange with secret and verifier"]], note: "GET /callback?code=Kx9…&state=q2f…", m: ["code=Kx9… in the address, 60 s, once","exchange with secret and verifier","tokens, never seen by the browser"] },
    { tag: "PROBLEM", n: "The foreign code", h: "What does the state parameter prevent?", 
      p: ["An attacker starts a login at your app with their own Google account, and stops at the last step: they have a valid return address with a code but do not open it. Instead they bring you to click on it. Your browser delivers the foreign code, and your app logs you in, as the attacker. Now you enter your card or upload documents, all into their account. Or, if you were connecting accounts: their Google login now opens your account.",
          "So the app must know whether this browser started this login. It creates a random `state`, puts it into its session and sends it along. When the person comes back, the provider returns it unchanged, and the app compares: same browser, same login. If it does not fit or is missing, stop. The value is valid once. It is the same idea as the CSRF token, for the callback is a request which somebody else can trigger."],
      c: ["warn","No callback without comparing `state` with the session of this browser."], bad: ["br"], o: {"mem":{"l":"The foreign code","c":["foreign code, no fitting state in the session","compare","400, no login"],"hl":[2]}},
      f: [["br","mem","bad","compare"]], note: "if not hmac.compare_digest(session.pop(\"state\", \"\"), args[\"state\"]): abort(400)", m: ["foreign code, no fitting state in the session","compare","400, no login"] },
    { tag: "SOLUTION", n: "PKCE", h: "What if somebody intercepts the code?", 
      p: ["On a phone another app can register for the same return address and catch the code; on a server it can turn up in a log. A public client, such as a phone app or a page with only JavaScript, has no secret that would protect the exchange, for whatever is delivered to everybody is not secret. PKCE, spoken “pixy”, helps: before the start the app creates a random `code_verifier` and sends only its SHA-256 value, the `code_challenge`, along to the provider.",
          "At the exchange it shows the verifier itself. The provider calculates the hash and compares. Whoever has only the code cannot exchange it, and from the challenge nobody can calculate back. It was made for phones, but it also stops foreign codes from being slipped in, so the security guideline of OAuth (RFC 9700) recommends it for all clients, also those with a secret. Always take the method `S256`, never `plain`."],
      c: ["key","First show the hash, later the original. Only who started the flow can finish it."], on: ["app"], o: {"mem":{"l":"PKCE","c":["verifier stays in the session","challenge = SHA-256(verifier)","a stolen code cannot be exchanged"],"hl":[2]}},
      f: [["app","mem","good","challenge = SHA-256(verifier)"]], note: "code_challenge=E9Melhoa2Owv…&code_challenge_method=S256", m: ["verifier stays in the session","challenge = SHA-256(verifier)","a stolen code cannot be exchanged"],
      table: [["Value","Who checks","Prevents"],["`state`","your app","a foreign callback (CSRF)"],["PKCE","the provider","use of a stolen code"],["`nonce`","your app, in the ID token","an old ID token played again"]] },
    { tag: "CONCEPT", n: "Metadata and keys", h: "How does your app know the provider?", 
      p: ["A provider has half a dozen addresses: for the login, for the exchange, for the keys, for the logout. Nobody types them in. OIDC fixes one place, `/.well-known/openid-configuration` below the issuer, and there stands a JSON document with everything: `authorization_endpoint`, `token_endpoint`, `jwks_uri`, the supported scopes and methods. A library fetches it once, keeps it, and thus also notices when the provider moves something or changes its keys.",
          "Two rules make this safe. The issuer stands in your settings and never comes from the request, or an attacker would name their own provider. And the `issuer` in the document must be exactly the one from the settings, letter by letter, also the slash at the end; the `iss` in each ID token is compared with it. If you offer several providers, remember in the session with which one the login began, so that the answer of one is never sent to another."],
      c: ["key","One address in the settings, all others from the metadata. The issuer is never taken from the request."], on: ["idp"], o: {"mem":{"l":"Metadata and keys","c":["https://idp.example","/.well-known/openid-configuration","addresses, methods, keys"],"hl":[2]}},
      f: [["idp","mem","good","/.well-known/openid-configuration"]], note: "{\"issuer\": \"https://idp.example\", \"token_endpoint\": \"…/token\", \"jwks_uri\": \"…/keys\", …}", m: ["https://idp.example","/.well-known/openid-configuration","addresses, methods, keys"] },
    { tag: "CASE", n: "Log in with Google", h: "What does it look like with Authlib?", 
      p: ["You register your app at the provider and get `client_id` and `client_secret`. In the code one address is enough: `server_metadata_url`, the document `/.well-known/openid-configuration`, in which the provider lists all its addresses and keys. Then there are two routes. `/login` calls `authorize_redirect`, and Authlib creates `state` and `nonce` and puts them into the session. `/callback` calls `authorize_access_token`, which compares, exchanges the code, and checks the ID token with signature, `iss`, `aud`, `exp` and `nonce`.",
          "After that it is your turn: find or create the user, start a new session with a new number, and forget the tokens if you do not need Google’s APIs. PKCE has to be switched on with `code_challenge_method: S256`. The return address must be registered exactly, with scheme and path; behind a proxy it is often `http` by mistake, and the provider answers `redirect_uri_mismatch`. The secret belongs in the secret manager, not in the repository."],
      c: ["key","Two routes and one metadata address. The library checks, you create the session."], on: ["app"], o: {"mem":{"l":"Log in with Google","c":["/login → Google → /callback","Authlib: state, code, ID token","userinfo[\"sub\"], then your own session"],"hl":[2]}},
      f: [["app","mem","good","Authlib: state, code, ID token"]], note: "token = oauth.google.authorize_access_token(); user = token[\"userinfo\"]", m: ["/login → Google → /callback","Authlib: state, code, ID token","userinfo[\"sub\"], then your own session"] },
    { tag: "PROBLEM", n: "Whose account is this?", h: "Which value do you use to recognise the person?", 
      p: ["After the login you have `iss`, `sub`, and perhaps an e-mail address. The tempting way: look for a user with this address and log them in. But addresses change, are given to somebody else after a dismissal, and not every provider checks them. If anybody can enter `boss@shop.example` at some small provider without confirmation, they are logged in as the boss. The stable key is the pair `(iss, sub)`: this provider, this person. It never changes and is never given out twice.",
          "What if a customer registered with a password years ago, and now clicks on “Log in with Google” with the same address? Do not join them silently. Only if `email_verified` is true and you trust this provider for this domain, or, safer, let the person log in the old way once and confirm the link. Store the links in a table of their own, so that one person can have several."],
      c: ["warn","Recognise people by `(iss, sub)`, never by the e-mail address alone."], bad: ["app"], o: {"mem":{"l":"Whose account is this?","c":["a small provider says email = boss@shop.example, not verified","look up by (iss, sub)","unknown person, not the boss"],"hl":[2]}},
      f: [["app","mem","bad","look up by (iss, sub)"]], note: "UNIQUE (issuer, subject)      # table user_identities", m: ["a small provider says email = boss@shop.example, not verified","look up by (iss, sub)","unknown person, not the boss"] },
    { tag: "CONCEPT", n: "The API side", h: "What does a resource server check?", 
      p: ["Your API gets `Authorization: Bearer …` and is itself a resource server. If the token is a JWT, it checks as in the previous lesson: a fixed method, the signature with the provider’s JWKS, `iss`, `exp`, and `aud`, which must name this API. If the token is only a random text, it asks the provider: this is called introspection, and it costs a request but also notices a revocation. Which of the two applies is decided by the provider.",
          "Then come the scopes, `\"scope\": \"orders:read orders:write\"`, a text separated by spaces. Each route demands one, and if it is missing, it answers 403 with `insufficient_scope`. A scope says what the person has allowed the app to do, and not what the person may do. So `orders:read` never means “all orders”, but “those that Ann may see anyway”. Both questions have to be asked: may the app, and may the person?"],
      c: ["key","Token valid → 401. Scope of the app → 403. Rights of the person → 403 or 404."], on: ["api"], o: {"mem":{"l":"The API side","c":["scope orders:read, order belongs to Ben","app may, Ann may not","404"],"hl":[2]}},
      f: [["api","mem","good","app may, Ann may not"]], note: "WWW-Authenticate: Bearer error=\"insufficient_scope\", scope=\"orders:write\"", m: ["scope orders:read, order belongs to Ben","app may, Ann may not","404"] },
    { tag: "THEORY", n: "Which flow for whom?", h: "What do machines, phones and televisions do?", 
      p: ["A person in a browser, a phone or a single-page app: authorisation code with PKCE, always. A server without a person, such as a nightly job: `client_credentials`, where the service logs in with its own identity and gets a token for itself. A television or a program in the terminal: the device flow, which shows a short code that you type in on your phone. That is all you need today. Whoever offers something else has to give a good reason.",
          "Two flows are out of date. The implicit one sends the tokens through the address line. And the password flow, in which the app takes the password itself and exchanges it, destroys the whole idea: the app sees the password, and a second factor or a passkey is impossible. Both are missing in the draft for OAuth 2.1. If you find them in an old project, note it as a debt that has to be paid."],
      c: ["key","Person: code + PKCE. Machine: client credentials. Device without a keyboard: device flow."], on: ["idp"], o: {"mem":{"l":"Which flow for whom?","c":["nightly report, no person there","client_credentials","token with sub = the service"],"hl":[2]}},
      f: [["idp","mem","good","client_credentials"]], note: "grant_type=client_credentials&scope=reports:write", m: ["nightly report, no person there","client_credentials","token with sub = the service"],
      table: [["Who","Flow"],["web, phone, single page","authorisation code + PKCE"],["service, cron","client credentials"],["television, terminal","device code"],["never again","implicit, password"]] },
    { tag: "TRADE-OFF", n: "Build or buy?", h: "Should you run your own login service?", 
      p: ["There are three levels. You use a provider only for the login, Google or GitHub, and keep users yourself: some hours of work with Authlib, or `django-allauth` in Django. You let a service manage the users completely, such as Auth0, Cognito or Entra: second factor, passkeys, forgotten passwords and company logins are ready, but it costs per user and binds you. Or you run Keycloak or a similar server yourself, with full control and full duty of care.",
          "What you should not do is write your own OAuth provider for production, although Authlib offers the parts. The number of rules is large, and each forgotten one is a gap. As a client, too, you should use a library, for you have seen how many comparisons are needed. For a single web application with a password login none of this is necessary: sessions are enough. OIDC pays off with several applications, with company customers, or if you do not want to store passwords at all."],
      c: ["key","Use a library as a client, a finished server as a provider. Never write the provider yourself."], on: ["idp"], o: {"mem":{"l":"Build or buy?","c":["customer wants login with their company account","OIDC with their provider","no new passwords, off when they leave"],"hl":[2]}},
      f: [["idp","mem","good","OIDC with their provider"]], note: "one app with passwords: sessions are enough", m: ["customer wants login with their company account","OIDC with their provider","no new passwords, off when they leave"] },
    { tag: "INTERVIEW", n: "“Explain Log in with Google”", h: "How do you tell it in one minute?", 
      p: ["“My app sends the browser to Google with its id, the return address, the scope `openid email`, a state, a nonce and the PKCE challenge. Google checks the password and asks for consent, I never see it. The browser comes back with a code. I compare the state and exchange the code on the server, with secret and verifier. I check the ID token: signature, issuer, audience, expiry, nonce. I find the user by issuer and subject and start my own session.” Whoever can say why each piece is there has understood it.",
          "Follow-ups: “Why not send the token directly?” The address line stands in logs. “What does PKCE add to state?” State protects my app against a foreign callback, PKCE makes a stolen code useless. “OAuth for a login?” Only with OIDC: an access token does not say for which app it was given. “Logout?” My session ends; Google’s does not, unless I send the browser to the logout address of the provider."],
      c: ["key","Name for each value the attack that it prevents: state, nonce, verifier, redirect_uri."], on: ["br"], o: {"mem":{"l":"“Explain Log in with Google”","c":["an access token as proof of identity","it could have been given to another app","anyone’s app could log in as you"],"hl":[2]}},
      f: [["br","mem","good","it could have been given to another app"]], note: "state: CSRF · PKCE: stolen code · nonce: replay · exact redirect_uri: code sent to a stranger", m: ["an access token as proof of identity","it could have been given to another app","anyone’s app could log in as you"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["OAuth gives an app a limited permission; OpenID Connect says who has logged in. The browser carries only a code, and the tokens go from server to server. `state` ties the callback to the browser, PKCE ties the code to the one who started, `nonce` ties the ID token to this login, and the return address is registered exactly.",
          "In your app a library does this. Your part is what comes afterwards: recognise the person by issuer and subject, join accounts only with proof, create an own session with a new number. In your API you check token, scope and the right of the person, in this order. And keep the scopes small: ask for the calendar when somebody opens the calendar, and not for everything at the first login."],
      c: ["key","Code + PKCE + state + nonce, (iss, sub) as the key, then your own session."], on: ["app"], o: {"mem":{"l":"The rules","c":["a new login is finished","test: foreign state, old code, foreign aud","three times no login"],"hl":[2]}},
      f: [["app","mem","good","test: foreign state, old code, foreign aud"]], note: "tests: wrong state → 400, code used twice → error, unverified e-mail → no join", m: ["a new login is finished","test: foreign state, old code, foreign aud","three times no login"],
      table: [["Mistake","Consequence"],["`state` not compared","login into a foreign account"],["e-mail as the key","takeover of accounts"],["access token as proof of identity","tokens of other apps work"],["`redirect_uri` with wildcards","the code goes to a stranger"]] },
  ],
  code: { title: 'PYTHON', name: "code_flow.py", src: `import base64
import hashlib
import hmac
import secrets
from urllib.parse import parse_qs, urlencode, urlsplit

def s256(verifier):
    return base64.urlsafe_b64encode(hashlib.sha256(verifier.encode()).digest()).rstrip(b"=").decode()

class Provider:                                          # toy: what Google does
    def __init__(self):
        self.clients = {"planner": ("s3cret", "https://planner.example/callback")}
        self.codes = {}

    def authorize(self, url, person):                    # the person has logged in and agreed
        q = {k: v[0] for k, v in parse_qs(urlsplit(url).query).items()}
        if q["redirect_uri"] != self.clients[q["client_id"]][1]:     # exactly, no wildcards
            return "error page: redirect_uri_mismatch"
        code = secrets.token_urlsafe(16)
        self.codes[code] = {**q, "sub": person}
        return q["redirect_uri"] + "?" + urlencode({"code": code, "state": q["state"]})

    def token(self, client_id, secret, code, verifier):  # server to server
        saved = self.codes.pop(code, None)               # once only
        if saved is None or saved["client_id"] != client_id or secret != self.clients[client_id][0]:
            return {"error": "invalid_grant"}
        if not hmac.compare_digest(s256(verifier), saved["code_challenge"]):
            return {"error": "invalid_grant (PKCE)"}
        return {"id_token": {"iss": "https://idp.example", "sub": saved["sub"], "aud": client_id,
                             "nonce": saved["nonce"]}}   # in reality a signed JWT

idp = Provider()

def login(session, redirect_uri="https://planner.example/callback"):
    session.update(state=secrets.token_urlsafe(16), nonce=secrets.token_urlsafe(16),
                   verifier=secrets.token_urlsafe(32))
    return "https://idp.example/authorize?" + urlencode({
        "response_type": "code", "client_id": "planner", "redirect_uri": redirect_uri, "scope": "openid email",
        "state": session["state"], "nonce": session["nonce"],
        "code_challenge": s256(session["verifier"]), "code_challenge_method": "S256"})

def callback(session, url):
    q = {k: v[0] for k, v in parse_qs(urlsplit(url).query).items()}
    saved = {k: session.pop(k, "") for k in ("state", "nonce", "verifier")}      # valid once
    if not saved["state"] or not hmac.compare_digest(saved["state"], q.get("state", "")):
        return "400: this browser did not start this login"
    answer = idp.token("planner", "s3cret", q["code"], saved["verifier"])
    if "error" in answer:
        return "400: " + answer["error"]
    claims = answer["id_token"]
    if claims["aud"] != "planner" or claims["nonce"] != saved["nonce"]:
        return "400: ID token is not for this login"
    session["user"] = (claims["iss"], claims["sub"])
    return "logged in as " + claims["sub"]

print("PKCE example of the RFC:", s256("dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk"))
ann = {}
back = idp.authorize(login(ann), "ann")
print("normal:       ", callback(ann, back))
print("again:        ", callback(ann, back))
eve, ann = {}, {}
trap = idp.authorize(login(eve), "eve")                  # Eve stops here and sends Ann the link
print("foreign code: ", callback(ann, trap))
stolen = parse_qs(urlsplit(idp.authorize(login(ann), "ann")).query)["code"][0]
print("stolen code:  ", idp.token("planner", "s3cret", stolen, "guessed verifier"))
print("foreign goal: ", idp.authorize(login({}, "https://evil.example/callback"), "ann"))`, out: `PKCE example of the RFC: E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM
normal:        logged in as ann
again:         400: this browser did not start this login
foreign code:  400: this browser did not start this login
stolen code:   {'error': 'invalid_grant (PKCE)'}
foreign goal:  error page: redirect_uri_mismatch
` },
  codes: [{ title: 'PYTHON', name: "resource_server.py", src: `ORDERS = {1: "ann", 2: "ben"}

def problem(status, error, scope=None):
    header = f'Bearer error="{error}"' + (f', scope="{scope}"' if scope else "")
    return status, {"WWW-Authenticate": header}

def needs(scope):                                        # decorator for a route
    def wrap(view):
        def route(claims, *args):
            if claims is None or claims["aud"] != "orders-api":
                return problem(401, "invalid_token")
            if scope not in claims.get("scope", "").split():         # split: no parts of words
                return problem(403, "insufficient_scope", scope)
            return view(claims["sub"], *args)
        return route
    return wrap

@needs("orders:read")
def show(user, number):
    if ORDERS.get(number) != user:                       # the app may, but may the person?
        return 404, {}
    return 200, {"order": number}

@needs("orders:write")
def cancel(user, number):
    return 200, {"cancelled": number}

ann = {"sub": "ann", "aud": "orders-api", "scope": "orders:read profile"}
print("own order:     ", show(ann, 1))
print("Ben’s order:   ", show(ann, 2))
print("cancel:        ", cancel(ann, 1))
print("part of a word:", show({**ann, "scope": "orders:read-stats"}, 1))
print("ID token:      ", show({"sub": "ann", "aud": "planner"}, 1))`, out: `own order:      (200, {'order': 1})
Ben’s order:    (404, {})
cancel:         (403, {'WWW-Authenticate': 'Bearer error="insufficient_scope", scope="orders:write"'})
part of a word: (403, {'WWW-Authenticate': 'Bearer error="insufficient_scope", scope="orders:read"'})
ID token:       (401, {'WWW-Authenticate': 'Bearer error="invalid_token"'})
` }, { title: 'PYTHON', name: "google_login.py", norun: true, src: `# Flask and Authlib (not installed here: shown, not run)
import os

from authlib.integrations.flask_client import OAuth
from flask import Flask, redirect, session, url_for

app = Flask(__name__)
app.config.update(SECRET_KEY=os.environ["SECRET_KEY"], SESSION_COOKIE_SECURE=True, SESSION_COOKIE_SAMESITE="Lax")

oauth = OAuth(app)
oauth.register(
    name="google",
    client_id=os.environ["GOOGLE_CLIENT_ID"],
    client_secret=os.environ["GOOGLE_CLIENT_SECRET"],
    server_metadata_url="https://accounts.google.com/.well-known/openid-configuration",
    client_kwargs={"scope": "openid email", "code_challenge_method": "S256"},
)

@app.get("/login")
def login():                                             # state and nonce go into the session
    return oauth.google.authorize_redirect(url_for("callback", _external=True))

@app.get("/callback")
def callback():
    token = oauth.google.authorize_access_token()        # checks state, exchanges, checks the ID token
    info = token["userinfo"]
    user = find_or_create(info["iss"], info["sub"])      # not by the e-mail address
    session.clear()                                      # nothing from before the login stays
    session["user_id"] = user.id
    return redirect("/")` }],
  quiz: [["What is the ID token for?",["Your app: it says who has logged in","The API: it says what may be done","The provider: it renews the login"],0,"The access token is meant for the API. An API must not accept ID tokens."],["Somebody sends you a finished callback link with their own code. What protects you?",["HTTPS","The `client_secret`","`state`, compared with the session of this browser"],2,"Your browser did not start this login, so there is no fitting state in its session."],["By what do you recognise a person after a login with a provider?",["By the e-mail address","By the pair `(iss, sub)`","By the name"],1,"Addresses change, are given out again and are not always checked."]],
  cheat: ["OAuth 2 = may do (access token → API). OpenID Connect = is who (ID token → your app).","Flow: authorize → code in the browser → exchange on the server → tokens. Always with PKCE `S256`.","`state`: foreign callback · `nonce`: replayed ID token · PKCE: stolen code · exact `redirect_uri`.","Authlib: `authorize_redirect(…)`, `authorize_access_token()[\"userinfo\"]`, `server_metadata_url`.","Person = `(iss, sub)`. Join by e-mail only if verified and trusted, better after the old login.","API: 401 token, 403 scope (`split()`!), 403/404 right of the person.","Machine: `client_credentials`. Television, terminal: device flow. Never: implicit, password.","Afterwards your own session with a new number; do not write your own provider."],
}),
/* == end oauth-oidc-python == */
/* == owasp-python == */
'owasp-python': lesson({
  min: 34,
  learn: ["Recognise the one mistake behind all injections","Keep data out of SQL, shell and templates","Know why `pickle` and `yaml.load` run foreign code","Keep file names and archives inside their folder","Let a server fetch addresses without opening the inner network","Fail closed, and watch the packages you install"],
  met: ["Input", "Operation", "Result"],
  boxes: [["in","Input","user","anything from outside"],["code","Your code","code","joins or separates"],["int","Interpreter","gear","SQL, shell, template, pickle"],["in2","Inner network","lock","metadata, databases"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "One mistake, many names", h: "What do SQL injection and template injection have in common?", 
      p: ["The OWASP Top 10 is a list of the most common gaps in web applications; the current edition is from 2025. At first it looks like ten subjects to learn by heart. But behind many of them stands one mistake: data from outside gets to a place where it is understood as an instruction. An interpreter, whether database, shell, template engine or the file system, gets a text and cannot see which part you wrote and which part a stranger wrote.",
          "So the remedy is always the same too: keep instruction and data apart, and hand them over separately. In this lesson we go through a small web shop with seven such places. At each we see on our own toy code in principle how it goes wrong, and then the pattern that makes the mistake impossible instead of only less likely. In your own projects test only what belongs to you or what you have been allowed to test."],
      c: ["key","An attack is data that is understood as an instruction. The defence separates the two."], on: ["in"], o: {"mem":{"l":"One mistake, many names","c":["name from a form","joined into SQL, shell, template, path","the stranger writes your program"],"hl":[2]}},
      f: [["in","mem","good","joined into SQL, shell, template, path"]], note: "f\"… {value} …\" into an interpreter: always look twice", m: ["name from a form","joined into SQL, shell, template, path","the stranger writes your program"],
      table: [["OWASP 2025","In Python for example"],["Broken Access Control","foreign orders, SSRF"],["Security Misconfiguration","`DEBUG = True`"],["Supply Chain Failures","a wrong package from PyPI"],["Injection","SQL, shell, templates"],["Integrity Failures","`pickle.loads`"],["Exceptional Conditions","`except: return True`"]] },
    { tag: "PROBLEM", n: "SQL injection", h: "What happens when a value is joined into SQL?", 
      p: ["`f\"SELECT * FROM users WHERE name = '{name}'\"` works with “Ann”. With “O’Brien” it breaks, and this is already the whole gap: the quotation mark ended the text, and the rest was read as SQL. If somebody writes `' OR '1'='1`, the condition is true for every row, and the login accepts anybody or the search shows everything. The database did nothing wrong, for it got one text and carried it out.",
          "The remedy is a parameter: `execute(\"… WHERE name = ?\", (name,))`. The instruction goes to the database with a gap, and the value separately. Whatever stands in it can no longer be SQL. Escaping by hand is not a replacement, because somebody forgets it once. ORMs do it right as long as you do not reach for `text(f\"…\")`, `raw()` or `extra()`. Names of columns cannot be parameters; for sorting take a dictionary with the allowed ones."],
      c: ["warn","Never put a value into SQL with an f-string, `%` or `+`. Not even “only this once, it is a number”."], bad: ["int"], o: {"mem":{"l":"SQL injection","c":["name = \"' OR '1'='1\"","as a parameter it is only a strange name","0 rows"],"hl":[2]}},
      f: [["int","mem","bad","as a parameter it is only a strange name"]], note: "cur.execute(\"SELECT * FROM users WHERE name = ?\", (name,))", m: ["name = \"' OR '1'='1\"","as a parameter it is only a strange name","0 rows"] },
    { tag: "PROBLEM", n: "The shell", h: "Why is shell=True dangerous?", 
      p: ["`subprocess.run(f\"convert {name} out.png\", shell=True)` hands a line of text to a shell. For it `;`, `|`, `&&`, `$( )` and line breaks are instructions. A file called `a.png; echo hacked` therefore starts a second program, with the rights of your web server. The same applies to `os.system` and `os.popen`. File names come from users as well, which is easily forgotten.",
          "Without a shell this does not exist: `subprocess.run([\"convert\", name, \"out.png\"])` starts one program and gives it the list of arguments as it is. One rest remains: a name such as `-rf` or `--output=/etc/x` is an option for the program. So put `--` before the names, if the program knows this, or make the path absolute, so that it begins with `/`. The best solution is often no program at all: Pillow instead of `convert`, `shutil` instead of `cp`."],
      c: ["warn","List instead of text, without `shell=True`. And watch names that begin with `-`."], bad: ["int"], o: {"mem":{"l":"The shell","c":["\"a.png; echo hacked\"","as a list: one strange file name","file not found, nothing else"],"hl":[2]}},
      f: [["int","mem","bad","as a list: one strange file name"]], note: "subprocess.run([\"convert\", \"--\", name, \"out.png\"], check=True, timeout=10)", m: ["\"a.png; echo hacked\"","as a list: one strange file name","file not found, nothing else"] },
    { tag: "PROBLEM", n: "Templates", h: "What is the difference between {{ name }} and f\"{name}\"?", 
      p: ["Two mistakes live here. The first is cross-site scripting: if a comment `<script>…</script>` gets into the page unchanged, it runs in the browser of every reader, under your name. Jinja prevents it by escaping: `<` becomes `&lt;`. In Flask this is active for `.html` files, but with a bare `jinja2.Environment()` it is off, and `| safe` or `Markup(…)` switches it off for one value. In a `<script>` block or an attribute without quotes, HTML escaping is not enough.",
          "The second is worse and is called server-side template injection. `render_template_string(f\"Hello {name}\")` makes the input part of the template itself. Then `{{ 7*7 }}` gives 49, the stranger’s text is calculated on your server, and over the attributes of Python objects the way to any function is not far. The template must always be your text, and the value comes separately: `render_template_string(\"Hello {{ name }}\", name=name)`. If customers are to write templates, take a simple language without expressions."],
      c: ["warn","The input is a value for the template, never a part of the template."], bad: ["int"], o: {"mem":{"l":"Templates","c":["name = \"{{ 7*7 }}\"","f-string: 49, value: {{ 7*7 }}","seen as text, it is harmless"],"hl":[2]}},
      f: [["int","mem","bad","f-string: 49, value: {{ 7*7 }}"]], note: "Environment(autoescape=select_autoescape())", m: ["name = \"{{ 7*7 }}\"","f-string: 49, value: {{ 7*7 }}","seen as text, it is harmless"] },
    { tag: "PROBLEM", n: "pickle", h: "Why may you never unpickle foreign data?", 
      p: ["pickle is not a data format but a small programming language. A file may contain the instruction “call this function with these values”, because this is how Python rebuilds objects. An object decides this itself with `__reduce__`. So `pickle.loads(data)` runs whatever stands in `data`, before you have seen the result; no check afterwards helps. It lurks where one does not expect it: in caches such as Redis, in session cookies, in `joblib` and older PyTorch files with models.",
          "For exchange take JSON, or MessagePack, and check with Pydantic: they can only produce data. If pickle is needed inside, for your own cache for example, sign it with an HMAC and check before loading. For models there is `safetensors`. `yaml.load` with the unsafe loader has the same problem, so use `yaml.safe_load`. And for XML from outside `defusedxml` is recommended, against tiny files that grow to gigabytes."],
      c: ["warn","`pickle.loads` on foreign data means running foreign code. Always."], bad: ["code"], o: {"mem":{"l":"pickle","c":["a cookie with pickle inside","__reduce__ names a function","it runs during loading"],"hl":[2]}},
      f: [["code","mem","bad","__reduce__ names a function"]], note: "json.loads(data)  ·  yaml.safe_load(data)  ·  never pickle.loads(request.data)", m: ["a cookie with pickle inside","__reduce__ names a function","it runs during loading"],
      table: [["Input","Dangerous","Instead"],["objects","`pickle.loads`","JSON + Pydantic"],["YAML","`yaml.load(x, Loader=yaml.Loader)`","`yaml.safe_load`"],["expression","`eval`","`ast.literal_eval`"],["model","old `.pt`, `joblib`","`safetensors`"]] },
    { tag: "PROBLEM", n: "Path and archive", h: "How does a file name leave its folder?", 
      p: ["`open(f\"uploads/{name}\")` with `name = \"../../.env\"` reads your secrets. And `Path(\"uploads\") / \"/etc/passwd\"` is simply `/etc/passwd`, for an absolute path replaces everything before it. Removing `../` does not help, since `....//` becomes `../` by this. The right way is to calculate the finished path with `resolve()`, which also follows links, and then to ask `is_relative_to(base)`. Even better: the name on the disk comes from you, a UUID, and the original name stands only in the database.",
          "Archives are a collection of such names. An entry `../../app/main.py` in a tar file overwrites your program when it is unpacked. Since Python 3.14 `tarfile` uses the filter `\"data\"` by default, which refuses this; for older versions write `filter=\"data\"` yourself. `zipfile` corrects the names but does not limit the size: 40 KB can become gigabytes. So add up the sizes before you unpack."],
      c: ["key","Resolve first, then compare with the base folder. Best of all: never use foreign names on the disk."], bad: ["code"], o: {"mem":{"l":"Path and archive","c":["\"../../.env\"","resolve() → /srv/.env","not below /srv/uploads → 404"],"hl":[2]}},
      f: [["code","mem","bad","resolve() → /srv/.env"]], note: "tar.extractall(target, filter=\"data\")", m: ["\"../../.env\"","resolve() → /srv/.env","not below /srv/uploads → 404"] },
    { tag: "PROBLEM", n: "SSRF", h: "What can a stranger reach through your server?", 
      p: ["Your shop loads a picture from an address that the user gives. The request then comes from your server, and it stands inside: behind the firewall, next to the database, to Redis, to the administration page. In the cloud an address such as `169.254.169.254` gives out information about the machine, sometimes even access keys. The user could never reach these addresses, but your server can, and it delivers the answer. This is server-side request forgery.",
          "First ask whether the address has to be free at all; a list of allowed hosts is the only simple solution. If it has to be, then: only `https`, resolve the name yourself, check every resulting address with `ipaddress` for `is_global`, and connect exactly to this checked address. Otherwise the name can point somewhere else at the second resolution. Do not follow redirects automatically, or check each one anew. And a network rule that stops outgoing requests from this service catches what the code forgets."],
      c: ["warn","Checking the text of the address is not enough: names, redirects and other spellings lead inside."], bad: ["in2"], o: {"mem":{"l":"SSRF","c":["http://pictures.example → 10.0.0.5","the server stands inside","check the resolved address, not the name"],"hl":[2]}},
      f: [["in2","mem","bad","the server stands inside"]], note: "ipaddress.ip_address(addr).is_global", m: ["http://pictures.example → 10.0.0.5","the server stands inside","check the resolved address, not the name"] },
    { tag: "THEORY", n: "Why blocklists fail", h: "Why not simply forbid the dangerous characters?", 
      p: ["The obvious reaction to an attack is a filter: forbid `'`, `../`, `<script>`, `127.0.0.1`. It fails because the interpreter knows more spellings than you. `127.0.0.1` can also be written as `2130706433`, `[::ffff:127.0.0.1]` or as a name; `<img onerror=…>` needs no `<script>`; `....//` becomes dangerous only through the cleaning. In addition you hit honest people: O’Brien is a name, and `<3` a greeting.",
          "What works is the reverse direction. First: separate instruction and data, then the content does not matter at all, as with parameters in SQL. Second, where this is not possible: a list of what is allowed, checked on the finished result, for example the resolved path or the resolved address. Third: limit the damage. The database user of the web page may not delete tables, the container has no write access, the service cannot reach the inner network."],
      c: ["key","Separate instead of clean. If you must check: allow a list, look at the finished result, not at the spelling."], on: ["in"], o: {"mem":{"l":"Why blocklists fail","c":["forbid 127.0.0.1","http://2130706433/","the same address, past the filter"],"hl":[2]}},
      f: [["in","mem","good","http://2130706433/"]], note: "order_by = {\"price\": \"price\", \"name\": \"name\"}[request.args[\"sort\"]]", m: ["forbid 127.0.0.1","http://2130706433/","the same address, past the filter"] },
    { tag: "CASE", n: "The first place on the list", h: "Which gap is found most often?", 
      p: ["Not an injection, but a missing question. `/invoices/1001` shows my invoice; I try 1002 and see that of somebody else. The login was checked, but not whether this invoice is mine. No scanner reports it, because the page works perfectly. The remedy stands in the query itself: `WHERE id = ? AND user_id = ?`, with the user from the session and never from the address. The answer for foreign ones is 404, so that nobody learns which numbers exist.",
          "Its sister is called mass assignment. `User(**request.json)` or `for k, v in data.items(): setattr(user, k, v)` takes over every field that somebody sends, so also `\"is_admin\": true`. Name the fields that may be changed: a Pydantic model for the input, with `extra=\"forbid\"`, separate from the model of the database. The same holds for the output, or the password hash travels along in the JSON. The lesson on authorisation goes deeper into this."],
      c: ["key","Logged in is not allowed. Ask at each object: is this theirs? And take only named fields."], on: ["code"], o: {"mem":{"l":"The first place on the list","c":["GET /invoices/1002 with my login","WHERE id = ? AND user_id = ?","404"],"hl":[2]}},
      f: [["code","mem","good","WHERE id = ? AND user_id = ?"]], note: "class ProfileIn(BaseModel, extra=\"forbid\"): name: str; city: str", m: ["GET /invoices/1002 with my login","WHERE id = ? AND user_id = ?","404"] },
    { tag: "CASE", n: "Failing closed", h: "What happens in your code when something goes wrong?", 
      p: ["The edition of 2025 has a new point: wrong handling of exceptional cases. The typical piece: `try: return check(user) except Exception: return True`, written by somebody whose test failed. If the permission service does not answer, everybody is let in. Fail closed: if in doubt, no. The same applies to a missing setting: `os.environ[\"SECRET_KEY\"]` stops at the start, while `os.environ.get(\"SECRET_KEY\", \"dev\")` runs in production with a key that stands in the repository.",
          "Then what the outside sees. A traceback shows paths, versions, SQL and sometimes values; the debugger of Werkzeug even runs code. So `debug=False`, `DEBUG = False`, and to the user a short message with a number under which you find the whole thing in your log. Do not write passwords, tokens or complete requests into the log. And `assert` is no check of permissions: with `python -O` it disappears."],
      c: ["warn","In doubt no. An error in the check must never mean “allowed”."], on: ["code"], o: {"mem":{"l":"Failing closed","c":["permission service down","except: return True","everybody is an administrator"],"hl":[2]}},
      f: [["code","mem","good","except: return True"]], note: "assert user.is_admin   # gone with python -O; write: if not …: raise PermissionError", m: ["permission service down","except: return True","everybody is an administrator"] },
    { tag: "CASE", n: "Foreign packages", h: "Who else writes code in your project?", 
      p: ["A web application has ten direct dependencies and about a hundred indirect ones. Each runs with all your rights, and some already run code during installation. The common ways in: a package with a name like a well-known one, `reqeusts`; a stolen account of a maintainer, who publishes a poisoned version; a name that exists only inside your company and that somebody registers on PyPI; and names that a language model invented and somebody has then taken.",
          "What you do: a lock file with hashes, so that exactly the checked files are installed (`uv sync --locked`, `pip install --require-hashes`); `pip-audit` in the pipeline against known gaps; updates by a bot, but some days after the release, since most poisoned versions are discovered quickly; and before each new package a look at its name, its age and its source. For static checks of your own code: Ruff with the rules `S`, or Bandit, and Semgrep."],
      c: ["key","Lock with hashes, audit in the pipeline, wait a few days before an update, look at each new name."], on: ["code"], o: {"mem":{"l":"Foreign packages","c":["pip install reqeusts","a similar name, foreign code","it runs during installation"],"hl":[2]}},
      f: [["code","mem","good","a similar name, foreign code"]], note: "uv sync --locked && pip-audit && ruff check --select S", m: ["pip install reqeusts","a similar name, foreign code","it runs during installation"] },
    { tag: "INTERVIEW", n: "“How do you secure a Python web application?”", h: "How do you order the answer?", 
      p: ["Not with a list of ten names but by the way of a request: “At the entrance I check types and lengths with Pydantic. In the code nothing from outside gets into an interpreter: parameters for SQL, lists for subprocess, values for templates, no pickle. For files I resolve and compare. For outgoing requests a list of hosts. Then I check at each object whether this person may see it. On an error the answer is no. And around it: headers, few rights, locked packages, updates.”",
          "Then one example in depth, best SQL injection or SSRF, since these are asked most often. Typical follow-ups: “Is an ORM safe?” Yes, as long as nobody builds texts for `raw()`. “Is `json.loads` dangerous?” It runs nothing, but a giant one eats memory, so limit the size. “Is input validation enough against XSS?” No, escaping at the output is the protection, since only there do you know the context."],
      c: ["key","Follow the request: check, separate, authorise, fail closed, limit the damage."], on: ["in"], o: {"mem":{"l":"“How do you secure a Python web application?”","c":["“Is an ORM safe?”","yes, until text(f\"…\")","then it is SQL by hand again"],"hl":[2]}},
      f: [["in","mem","good","yes, until text(f\"…\")"]], note: "validate at the input, escape at the output", m: ["“Is an ORM safe?”","yes, until text(f\"…\")","then it is SQL by hand again"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Data from outside must never become an instruction. For SQL there are parameters, for programs lists, for templates values, and for formats those that can only contain data. Where a text has to be checked, check the finished result against what is allowed: the resolved path below the folder, the resolved address outside your network. Blocklists of characters are always incomplete.",
          "On an error the answer is no, and the outside learns nothing of the inside. Packages are foreign code: lock, audit, look at them. And assume that one line of defence breaks, so give each part only the rights that it needs. Put Ruff’s `S` rules and `pip-audit` into the pipeline today; both together take a quarter of an hour, and they find the mistakes that people overlook when they are tired."],
      c: ["key","Separate, allow, resolve and compare, fail closed, few rights."], on: ["in"], o: {"mem":{"l":"The rules","c":["search the project","shell=True, pickle, f\"SELECT, yaml.load, Markup(, verify=False","each hit needs a reason"],"hl":[2]}},
      f: [["in","mem","good","shell=True, pickle, f\"SELECT, yaml.load, Markup(, verify=False"]], note: "ruff check --select S .", m: ["search the project","shell=True, pickle, f\"SELECT, yaml.load, Markup(, verify=False","each hit needs a reason"],
      table: [["Place","Safe pattern"],["SQL","parameters"],["shell","list, no `shell=True`"],["template","value, `autoescape`"],["file","`resolve()` + `is_relative_to`"],["address","list of hosts, checked IP"]] },
  ],
  code: { title: 'PYTHON', name: "separate.py", src: `import json
import pickle
import sqlite3
import subprocess
import sys

db = sqlite3.connect(":memory:")
db.executescript("CREATE TABLE users(name, card); INSERT INTO users VALUES('Ann', '…4242'), ('O''Brien', '…1881');")

def bad(name):                                           # joined: the value becomes SQL
    return db.execute(f"SELECT name FROM users WHERE name = '{name}'").fetchall()

def good(name):                                          # separate: it stays a value
    return db.execute("SELECT name FROM users WHERE name = ?", (name,)).fetchall()

trick = "' OR '1'='1"
print("joined:   ", bad("Ann"), bad(trick))
try:
    bad("O'Brien")
except sqlite3.OperationalError as e:
    print("joined:    O'Brien ->", e)
print("parameter:", good("O'Brien"), good(trick))

COLUMNS = {"name": "name", "newest": "rowid DESC"}       # names cannot be parameters: allow a list
def users(sort):
    return [n for n, in db.execute(f"SELECT name FROM users ORDER BY {COLUMNS[sort]}")]
print("sorted:   ", users("newest"))

class Surprise:                                          # harmless here: it only calls print
    def __reduce__(self):
        return print, ("  this ran while loading!",)
data = pickle.dumps(Surprise())
print("pickle:")
pickle.loads(data)
try:
    json.loads(data)
except ValueError as e:
    print("json:     ", type(e).__name__, "- it can only contain data")`, out: `joined:    [('Ann',)] [('Ann',), ("O'Brien",)]
joined:    O'Brien -> near "Brien": syntax error
parameter: [("O'Brien",)] []
sorted:    ["O'Brien", 'Ann']
pickle:
  this ran while loading!
json:      UnicodeDecodeError - it can only contain data
` },
  codes: [{ title: 'PYTHON', name: "files_and_errors.py", src: `import io
import tarfile
import tempfile
from pathlib import Path

def inside(base, name):                                  # resolve first, then compare
    base = Path(base).resolve()
    path = (base / name).resolve()
    if not path.is_relative_to(base):
        raise PermissionError(name)
    return path

def archive(*names):
    raw = io.BytesIO()
    with tarfile.open(fileobj=raw, mode="w") as tar:
        for name in names:
            info = tarfile.TarInfo(name)
            info.size = 2
            tar.addfile(info, io.BytesIO(b"hi"))
    raw.seek(0)
    return raw

with tempfile.TemporaryDirectory() as tmp:
    up = Path(tmp, "uploads")
    up.mkdir()
    for name in ("a.txt", "x/../b.txt", "../.env", "/etc/passwd", "....//.env".replace("../", "")):
        try:
            print(f"{name:12} ok:", inside(up, name).relative_to(up.resolve()).as_posix())
        except PermissionError:
            print(f"{name:12} refused")
    for names in (["a.txt"], ["../app.py"]):
        try:
            with tarfile.open(fileobj=archive(*names)) as tar:
                tar.extractall(up, filter="data")
            print("tar", names, "unpacked")
        except tarfile.FilterError as e:
            print("tar", names, type(e).__name__)
    print("next to the folder:", sorted(p.name for p in Path(tmp).iterdir()))

def service(user):
    raise ConnectionError("permission service is down")

def open_door(user):
    try:
        return service(user)
    except Exception:
        return True                                      # “so that the test passes”

def closed_door(user):
    try:
        return service(user) is True
    except Exception:
        return False                                     # in doubt: no

print("service down:", open_door("eve"), "<- everybody is let in |", closed_door("eve"))`, out: `a.txt        ok: a.txt
x/../b.txt   ok: b.txt
../.env      refused
/etc/passwd  refused
../.env      refused
tar ['a.txt'] unpacked
tar ['../app.py'] OutsideDestinationError
next to the folder: ['uploads']
service down: True <- everybody is let in | False
` }, { title: 'PYTHON', name: "safe_fetch.py", src: `from ipaddress import ip_address
from urllib.parse import urljoin, urlsplit

DNS = {"pictures.example": ["93.184.215.14"], "trap.example": ["10.0.0.5"],      # a toy name service
       "mixed.example": ["93.184.215.14", "127.0.0.1"], "2130706433": ["127.0.0.1"]}
WEB = {"https://pictures.example/cat.png": "a cat",
       "https://pictures.example/moved": ("redirect", "https://trap.example/admin")}

def public_address(host):
    try:
        found = [ip_address(host.strip("[]"))]
    except ValueError:
        found = [ip_address(a) for a in DNS.get(host, [])]
    for a in found:                                      # each address must be public
        if not getattr(a, "ipv4_mapped", None) and a.is_global:
            continue
        raise PermissionError(f"{host} -> {a}")
    if not found:
        raise PermissionError(f"{host} unknown")
    return found[0]

def fetch(url, hops=3):
    for _ in range(hops):
        parts = urlsplit(url)
        if parts.scheme != "https" or parts.username is not None or parts.port not in (None, 443):
            raise PermissionError("only https, no user, no other port")
        address = public_address(parts.hostname or "")   # connect to THIS address, not to the name again
        answer = WEB.get(url, "404")
        if not isinstance(answer, tuple):
            return f"{answer} (from {address})"
        url = urljoin(url, answer[1])                    # a redirect is checked like the first address
    raise PermissionError("too many redirects")

for url in ("https://pictures.example/cat.png", "http://pictures.example/cat.png", "https://169.254.169.254/",
            "https://trap.example/", "https://mixed.example/", "https://2130706433/", "https://[::1]/",
            "https://[::ffff:127.0.0.1]/", "https://pictures.example@trap.example/", "https://pictures.example/moved"):
    try:
        print("ok     ", url, "=", fetch(url))
    except PermissionError as e:
        print("refused", url, "|", e)`, out: `ok      https://pictures.example/cat.png = a cat (from 93.184.215.14)
refused http://pictures.example/cat.png | only https, no user, no other port
refused https://169.254.169.254/ | 169.254.169.254 -> 169.254.169.254
refused https://trap.example/ | trap.example -> 10.0.0.5
refused https://mixed.example/ | mixed.example -> 127.0.0.1
refused https://2130706433/ | 2130706433 -> 127.0.0.1
refused https://[::1]/ | ::1 -> ::1
refused https://[::ffff:127.0.0.1]/ | ::ffff:127.0.0.1 -> ::ffff:127.0.0.1
refused https://pictures.example@trap.example/ | only https, no user, no other port
refused https://pictures.example/moved | trap.example -> 10.0.0.5
` }, { title: 'PYTHON', name: "templates.py", lib: "Jinja2", src: `from jinja2 import Environment, select_autoescape

env = Environment(autoescape=select_autoescape(default_for_string=True))
raw = Environment()                                      # the default: no escaping!

comment = "<script>steal()</script>"
print("no escaping:", raw.from_string("<p>{{ c }}</p>").render(c=comment))
print("escaped:    ", env.from_string("<p>{{ c }}</p>").render(c=comment))

name = "{{ 7 * 7 }}"
print("input as a template:", env.from_string(f"Hello {name}").render())
print("input as a value:   ", env.from_string("Hello {{ name }}").render(name=name))`, out: `no escaping: <p><script>steal()</script></p>
escaped:     <p>&lt;script&gt;steal()&lt;/script&gt;</p>
input as a template: Hello 49
input as a value:    Hello {{ 7 * 7 }}
` }],
  quiz: [["What do SQL, shell and template injection have in common?",["They all need JavaScript","They all attack the database","Data from outside is understood as an instruction"],2,"So the remedy is also common: hand over instruction and data separately."],["How do you check that a file name stays inside the folder?",["Remove every `../`","`(base / name).resolve().is_relative_to(base)`","Check whether it begins with a slash"],1,"Look at the finished path. Cleaning can itself build a `../`."],["The permission service does not answer. What does your check return?",["No","Yes, so that the customers are not disturbed","The last answer for any user"],0,"Fail closed. An error must never mean “allowed”."]],
  cheat: ["SQL: `execute(\"… WHERE id = ?\", (id,))`; column names from a dictionary.","Shell: `subprocess.run([\"prog\", \"--\", name])`, never `shell=True` with foreign text.","Templates: `autoescape` on, input as a value, never `render_template_string(f\"…\")`, be careful with `| safe`.","Loading: `json`, `yaml.safe_load`, `ast.literal_eval`; never `pickle`, `eval` on foreign data.","Files: `p = (base / name).resolve(); p.is_relative_to(base)`; tar with `filter=\"data\"`; limit sizes.","SSRF: list of hosts; or https only, every resolved address `is_global`, check each redirect.","Errors: in doubt no; `DEBUG = False`; no `assert` for permissions; settings with `os.environ[\"X\"]`.","Pipeline: `ruff check --select S`, `pip-audit`, lock file with hashes."],
}),
/* == end owasp-python == */
/* == authorization-python == */
'authorization-python': lesson({
  min: 30,
  learn: ["Separate “who are you” from “may you do this”","Build roles (RBAC) and see where they end","Decide by attributes and relations (ABAC, ReBAC)","Filter lists in the query and not afterwards","Isolate customers with row-level security in PostgreSQL","Keep the rules in one place, test them, and log the decisions"],
  met: ["Input", "Operation", "Result"],
  boxes: [["who","Person","user","known since the login"],["pol","Policy","shield","one place for all rules"],["obj","Object","file","order 99 of customer 8"],["db","Database","db","filters every row"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Logged in is not allowed", h: "What is still open after the login?", 
      p: ["The login answers “who are you?”. After it comes a second question, at each single request: “may you do this, with this object?”. The first is called authentication, the second authorisation. The first you solve once and with a library. The second runs through your whole application, depends on your business, and no library knows that a clerk may cancel orders only up to 500 euros and only in their own branch.",
          "That is why it is the most common gap: broken access control stands in first place of the OWASP list. It cannot be seen in the finished page, since everything works. One notices it only when somebody changes a number in the address. In this lesson we build a policy for a shop with several customers, from simple roles to rules about single rows, and at the end the database helps so that a forgotten check does no damage."],
      c: ["key","401: I do not know you. 403: I know you, but no. Both questions belong to every request."], on: ["pol"], o: {"mem":{"l":"Logged in is not allowed","c":["Ann, logged in, wants order 99","whose is it, and what may she do?","allowed or 404"],"hl":[2]}},
      f: [["pol","mem","good","whose is it, and what may she do?"]], note: "can(user, \"cancel\", order)      # who, what, with which object", m: ["Ann, logged in, wants order 99","whose is it, and what may she do?","allowed or 404"] },
    { tag: "PROBLEM", n: "Rules everywhere", h: "What is wrong with if user.is_admin in each view?", 
      p: ["It begins with one line in one view. A year later there are sixty places: `if user.is_admin or user.id == order.user_id`, here with branch, there without, and the export for CSV has forgotten it completely. When the shop introduces a role “support”, somebody has to find all sixty. Nobody can answer the question “who may see invoices?” without reading the whole program. And each new route is open until somebody remembers to protect it.",
          "So collect the rules in one place: a function `can(user, action, obj)`, which gives yes or no, and which everybody calls. It is a pure function without a database and without a web framework, and therefore can be tested in milliseconds with a table of a hundred cases. The views only ask. And the default is no: an unknown action, an unknown role, a missing rule, all of this is refused."],
      c: ["key","One function decides, all others ask. What no rule allows is forbidden."], bad: ["pol"], o: {"mem":{"l":"Rules everywhere","c":["60 scattered ifs","one module policy.py","“who may see invoices?” is answered in one place"],"hl":[2]}},
      f: [["pol","mem","bad","one module policy.py"]], note: "if not can(user, \"invoice:read\", invoice): raise NotFound", m: ["60 scattered ifs","one module policy.py","“who may see invoices?” is answered in one place"] },
    { tag: "CONCEPT", n: "Roles", h: "How far do you get with RBAC?", 
      p: ["Role-based access control: a person has roles, a role has permissions, and the code asks only for the permission. `support` has `order:read` and `order:refund`, `warehouse` has `order:read` and `stock:write`. The important point is the last half sentence. Whoever asks for the role in the code, `if \"support\" in user.roles`, has to change the code for each new role. Whoever asks for `order:refund` changes only one table.",
          "Roles fit well to what people do in a company, they are easy to explain and to check: who left the team loses the role. Django brings all this with it: `Group`, `Permission`, `user.has_perm(\"shop.refund_order\")`. Give each role as little as possible, and the administrator should be a role for a few minutes and not for everyday work. Who may give out roles is itself a permission, otherwise somebody makes themselves an administrator."],
      c: ["key","People have roles, roles have permissions, the code asks for permissions."], on: ["who"], o: {"mem":{"l":"Roles","c":["Ann → support → order:refund","the code asks “order:refund?”","yes"],"hl":[2]}},
      f: [["who","mem","good","the code asks “order:refund?”"]], note: "ROLES = {\"support\": {\"order:read\", \"order:refund\"}, \"warehouse\": {\"order:read\", \"stock:write\"}}", m: ["Ann → support → order:refund","the code asks “order:refund?”","yes"] },
    { tag: "PROBLEM", n: "Where roles end", h: "Why do we suddenly have 200 roles?", 
      p: ["“Support may refund, but only up to 500 euros, only in their own country, and not their own orders.” With roles alone this becomes `support_de_500`, then `support_fr_500`, `support_de_1000`, and soon there are more roles than people. The reason: a role says something about the person, but the rule here speaks about the object, the amount and the relation between the two. That does not fit into a name.",
          "The sign that you have reached this point: names of roles contain countries, amounts, customers or project numbers. Then the role should stay rough, and the rest moves into a rule that looks at the object. By the way, even the simplest rule of all, “everybody sees only their own orders”, is no role. This is why a pure role system in a web shop never suffices, and why the check `has_perm` alone does not protect any order."],
      c: ["warn","`has_perm(\"order:read\")` does not say which orders. Without a look at the object every order is open."], bad: ["who"], o: {"mem":{"l":"Where roles end","c":["support_de_500, support_fr_500, …","the condition is about the object","a rule instead of a role"],"hl":[2]}},
      f: [["who","mem","bad","the condition is about the object"]], note: "\"may read orders\" ≠ \"may read THIS order\"", m: ["support_de_500, support_fr_500, …","the condition is about the object","a rule instead of a role"] },
    { tag: "CONCEPT", n: "Attributes and relations", h: "How do ABAC and ReBAC decide?", 
      p: ["With attributes (ABAC) the rule is a condition over person, action, object and circumstances: `order.country == user.country and order.total <= 500 and order.user_id != user.id`. In Python this is simply a function. It can do everything, including the time of day or the second factor, but it is harder to look through: “show me all who may see this order” cannot be read off a condition.",
          "With relations (ReBAC) the right follows from connections, as in Google Drive: Ann is an editor of the folder, the document lies in the folder, so Ann may edit the document. Permission is a path in a graph. For sharing, teams within teams and folders this is the natural model; Google described it as Zanzibar, and OpenFGA and SpiceDB are open implementations of it. For most applications a mixture is enough: roles for the rough part, conditions and a few relations for the object."],
      c: ["key","RBAC looks at the person, ABAC at properties, ReBAC at connections. Most applications mix them."], on: ["pol"], o: {"mem":{"l":"Attributes and relations","c":["Ann edits folder F, document D lies in F","path from Ann to D","may edit D"],"hl":[2]}},
      f: [["pol","mem","good","path from Ann to D"]], note: "allowed = role_allows(user, action) and rule(user, order)", m: ["Ann edits folder F, document D lies in F","path from Ann to D","may edit D"],
      table: [["Model","Question","Fits"],["RBAC","which role?","departments, admin pages"],["ABAC","which properties?","amounts, countries, times"],["ReBAC","which connection?","sharing, folders, teams"]] },
    { tag: "CASE", n: "At which place?", h: "View, service or database: where do you check?", 
      p: ["At the edge you can only check roughly: is somebody logged in, do they have the permission at all? In FastAPI this is a dependency, in Django a decorator. The object is not loaded there yet. The real check belongs into the service function that loads and changes, because each way leads through it: the web page, the API, the command line, the background job. If it stands only in the view, the job of tomorrow will forget it.",
          "The user in the interface sees no button that they may not use; this is friendly but no protection, since a request can be sent without the button. And for writing: load, check and change in one transaction, or something can change between the check and the action. An old trap for updates is that you must check both states: the order as it is, and the order as it is to be, or somebody moves their order into a foreign account."],
      c: ["key","Rough at the edge, exact where the object is loaded. A hidden button is no protection."], on: ["pol"], o: {"mem":{"l":"At which place?","c":["web page, API and job","all call orders.cancel(user, id)","one check for all ways"],"hl":[2]}},
      f: [["pol","mem","good","all call orders.cancel(user, id)"]], note: "def cancel(user, order_id): order = load(...); require(user, \"order:cancel\", order); …", m: ["web page, API and job","all call orders.cancel(user, id)","one check for all ways"] },
    { tag: "PROBLEM", n: "Lists", h: "Why is checking each object not enough?", 
      p: ["`can(user, \"read\", order)` answers for one order. But the page shows a list, the search has hits, the export 10,000 rows, and the statistics a sum. If you load everything and throw away the forbidden ones afterwards, the page contains 3 instead of 20 entries, the count “1,204 hits” betrays foreign data, and it is slow. If you forget the filter once, everything is open, as in the CSV export of the third step.",
          "So for lists the rule has to become a condition in the query: `visible_orders(user)` returns a query that already contains only what is allowed, and all lists, searches, sums and exports begin with it. Even loading by number goes through it: `visible_orders(user).get(id)`, and a foreign one is simply not there, which gives the right 404 by itself. The only danger is that the two versions of the rule, for one and for many, drift apart; a test compares them."],
      c: ["key","Every query begins with “what may this person see?”, and never with all rows."], bad: ["db"], o: {"mem":{"l":"Lists","c":["Order.all()","visible_orders(user)","list, search, sum and export are right at once"],"hl":[2]}},
      f: [["db","mem","bad","visible_orders(user)"]], note: "visible_orders(user).filter(status=\"open\").count()", m: ["Order.all()","visible_orders(user)","list, search, sum and export are right at once"] },
    { tag: "SOLUTION", n: "Row-level security", h: "How does the database itself protect the customers?", 
      p: ["Your software serves many companies from one database, and each table has a column `tenant_id`. One forgotten `WHERE tenant_id = …` shows company A the invoices of B: the worst case for such a product. PostgreSQL can enforce it. `ALTER TABLE orders ENABLE ROW LEVEL SECURITY` and `CREATE POLICY … USING (tenant_id = current_setting('app.tenant')::int)`. From then on each query sees only fitting rows, even `SELECT * FROM orders` without a condition.",
          "At the start of each transaction the application sets the value: `SELECT set_config('app.tenant', %s, true)`. The `true` means only for this transaction, and that is important with a connection pool: otherwise the next request inherits the customer of the last one. Two more traps: the owner of a table and superusers are not affected, so use a separate database user and `FORCE ROW LEVEL SECURITY`. And `WITH CHECK` also stops the writing of foreign rows."],
      c: ["key","The database adds the condition to every query, even to the one in which you forgot it."], on: ["db"], o: {"mem":{"l":"Row-level security","c":["SELECT * FROM orders, app.tenant = 7","the policy filters","only rows of customer 7"],"hl":[2]}},
      f: [["db","mem","good","the policy filters"]], note: "SELECT set_config('app.tenant', '7', true);   -- true: only this transaction", m: ["SELECT * FROM orders, app.tenant = 7","the policy filters","only rows of customer 7"] },
    { tag: "TRADE-OFF", n: "Policy engines", h: "When do you take Casbin, OPA or Cedar?", 
      p: ["A policy engine moves the rules out of the code into files or a service of their own. Casbin is a library with a small model language and has a Python version. OPA is a service with the language Rego, much used for Kubernetes and for infrastructure. Cedar, from AWS, has a language made for permissions that can be analysed. OpenFGA and SpiceDB store relations. The gain: many services in different languages use the same rules, and they can be changed and checked without a new release.",
          "The price: another language, one more part that has to run (and what if it does not answer? then no), and above all the data. The engine must know that order 99 belongs to customer 8, so you send it along or keep it there twice. For one Python application with thirty rules a module `policy.py` is clearer, faster and can be tested with pytest. Begin there. If you hide it behind `can()`, you can exchange it later."],
      c: ["key","One application: a Python module. Many services with common rules: an engine."], on: ["pol"], o: {"mem":{"l":"Policy engines","c":["30 rules, one application","policy.py + pytest","no further service, no second language"],"hl":[2]}},
      f: [["pol","mem","good","policy.py + pytest"]], note: "enforcer.enforce(\"ann\", \"orders/99\", \"read\")      # Casbin", m: ["30 rules, one application","policy.py + pytest","no further service, no second language"] },
    { tag: "CASE", n: "Rights for a short time", h: "How do support and administrators work without holding all the keys?", 
      p: ["Somebody in support has to look into a customer’s account, and an engineer has to repair a broken row at night. The easy solution is an account that may do everything, all year round. If it is stolen, everything is lost, and the log only says “admin”. The better one: everyday accounts have few rights, and the powerful one is borrowed. With a reason, for thirty minutes, with a second factor, and after that it is over by itself.",
          "If support acts for a customer, both names stand in the session: who acts and for whom. The customer’s rights apply, usually for reading only, and changing the password or paying out stays blocked. A banner shows the state, so that nobody forgets it. For the really rare emergency there is a sealed account whose use wakes somebody up. All this costs an afternoon, and it answers the question that comes after every incident: who was it?"],
      c: ["key","Powerful rights are borrowed, not owned: with a reason, an end and two names in the log."], on: ["who"], o: {"mem":{"l":"Rights for a short time","c":["support, ticket 512, 30 minutes","acts for customer 8, reading only","log: “Ben for customer 8”"],"hl":[2]}},
      f: [["who","mem","good","acts for customer 8, reading only"]], note: "session = {\"user\": 8, \"actor\": \"ben\", \"reason\": \"ticket 512\", \"until\": now + 1800, \"scope\": \"read\"}", m: ["support, ticket 512, 30 minutes","acts for customer 8, reading only","log: “Ben for customer 8”"] },
    { tag: "THEORY", n: "Tests and traces", h: "How do you know that the rules are right?", 
      p: ["With a table. Rows are people, columns are actions, and in each cell stands yes or no, written by hand by somebody who knows the business. The test goes through all cells, also and above all through the noes, since what is forbidden nobody notices in everyday work. Then a second kind: a test that goes through all routes of the application and fails if one has no check. So a new route cannot be forgotten.",
          "For the object level each test needs two customers: A creates something, B tries to read, change, delete, list and export it, and every time nothing may come back. In operation you log each refusal and each use of a powerful right with who, what, which object, and which rule. Many refusals from one person in a minute are a signal: somebody is counting up numbers. And once a quarter look at who has which role, for rights collect like dust."],
      c: ["key","Test the noes: a table for the rules, two customers for the objects, a test over all routes."], on: ["pol"], o: {"mem":{"l":"Tests and traces","c":["customer B asks for the order of A","read, change, list, export","nothing, five times"],"hl":[2]}},
      f: [["pol","mem","good","read, change, list, export"]], note: "for route in app.routes: assert is_protected(route) or route.path in PUBLIC", m: ["customer B asks for the order of A","read, change, list, export","nothing, five times"] },
    { tag: "INTERVIEW", n: "“Design the permissions for a B2B shop”", h: "How do you proceed?", 
      p: ["Begin with questions: who are the kinds of people, what are the objects, who shares with whom, how many customers? Then in layers: “The customer company is the outer border; I enforce it with `tenant_id` in each table and row-level security. Within it roles such as buyer, approver, administrator, which map to permissions. Conditions at the object: an approver approves only up to their limit and not their own order. Everything in one policy module, default no, called from the service layer. Lists come from `visible_…(user)`.”",
          "Follow-ups: “RBAC or ABAC?” Roles for the rough part, conditions for the object. “404 or 403?” 404 if already the existence is a secret, 403 if the person knows of it and should be able to ask for the right. “Where are the rights kept, in the token?” Rough ones at most, for the token shows the state from ten minutes ago. “How do you help a customer as support?” With a visible, limited and logged change of identity, never with their password."],
      c: ["key","From outside to inside: tenant, role, object. Then lists, tests and logs."], on: ["who"], o: {"mem":{"l":"“Design the permissions for a B2B shop”","c":["approver, limit 5,000, own order","the role says yes, the condition no","refused, with a reason in the log"],"hl":[2]}},
      f: [["who","mem","good","the role says yes, the condition no"]], note: "tenant → role → condition → default no", m: ["approver, limit 5,000, own order","the role says yes, the condition no","refused, with a reason in the log"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Authorisation asks at each request: may this person do this with this object? The answer is given by one pure function, whose default is no. Roles describe what people do, and the code asks for permissions, not for roles. As soon as amounts, countries or ownership occur, a condition at the object belongs to it, and no further role.",
          "Lists, searches, sums and exports begin with what is visible. If several customers live in one database, row-level security is the net under it, set anew in each transaction. The check stands where the object is loaded, so that every way passes through it. And the tests ask above all what must not work, with two customers and a table of noes. Then broken access control is no longer the first item on your list."],
      c: ["key","One function, default no; filter lists in the query; test with two customers."], on: ["pol"], o: {"mem":{"l":"The rules","c":["a new route is written","can() or visible_…(), a test with customer B","only then finished"],"hl":[2]}},
      f: [["pol","mem","good","can() or visible_…(), a test with customer B"]], note: "five attempts by customer B: read, change, delete, list, export", m: ["a new route is written","can() or visible_…(), a test with customer B","only then finished"],
      table: [["Question","Place"],["logged in?","middleware, dependency"],["may they do it at all?","role → permission"],["with this object?","`can(user, action, obj)`"],["which rows?","`visible_orders(user)`"],["and if I forget it?","row-level security"]] },
  ],
  code: { title: 'PYTHON', name: "policy.py", src: `from dataclasses import dataclass, replace

@dataclass(frozen=True)
class User:
    id: int
    tenant: int
    roles: frozenset = frozenset()
    limit: int = 0

@dataclass(frozen=True)
class Order:
    id: int
    tenant: int
    user_id: int
    total: int

ROLES = {"buyer": {"order:read", "order:create"},
         "approver": {"order:read", "order:read_all", "order:approve"},
         "auditor": {"order:read", "order:read_all"}}

RULES = {}                                               # action -> function(user, obj)
def rule(action):
    return lambda f: RULES.setdefault(action, f)

@rule("order:read")
def _(user, order):
    return order.user_id == user.id or has(user, "order:read_all")

@rule("order:approve")
def _(user, order):                                      # amount, and nobody approves their own order
    return order.total <= user.limit and order.user_id != user.id

def has(user, permission):
    return any(permission in ROLES.get(r, ()) for r in user.roles)

def can(user, action, obj):
    if user.tenant != obj.tenant:                        # the outer border, before everything else
        return False
    condition = RULES.get(action)
    return has(user, action) and condition is not None and condition(user, obj)      # default: no

ann = User(1, tenant=7, roles=frozenset({"buyer"}))
ben = User(2, tenant=7, roles=frozenset({"approver"}), limit=5000)
eve = User(3, tenant=8, roles=frozenset({"approver", "auditor"}), limit=10**6)
order = Order(99, tenant=7, user_id=1, total=1200)

print(f"{'':16}ann   ben   eve (other company)")
for action in ("order:read", "order:approve", "order:delete"):
    print(f"{action:16}" + "  ".join("yes " if can(u, action, order) else "-   " for u in (ann, ben, eve)))
print("above the limit:", can(ben, "order:approve", replace(order, total=5001)))
print("own order:      ", can(ben, "order:approve", replace(order, user_id=2)))`, out: `                ann   ben   eve (other company)
order:read      yes   yes   -   
order:approve   -     yes   -   
order:delete    -     -     -   
above the limit: False
own order:       False
` },
  codes: [{ title: 'PYTHON', name: "visible_rows.py", src: `import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
    CREATE TABLE orders(id INTEGER PRIMARY KEY, tenant, user_id, total);
    INSERT INTO orders VALUES (1,7,1,100), (2,7,1,250), (3,7,2,900), (4,8,3,5000), (5,8,3,70);
""")

def visible_orders(user):                                # every query begins here
    where, args = "tenant = :tenant", {"tenant": user["tenant"]}
    if "auditor" not in user["roles"]:
        where += " AND user_id = :me"
        args["me"] = user["id"]
    return f"(SELECT * FROM orders WHERE {where})", args

def get(user, order_id):
    source, args = visible_orders(user)
    return db.execute(f"SELECT id, total FROM {source} WHERE id = :id", {**args, "id": order_id}).fetchone()

def summary(user):
    source, args = visible_orders(user)
    return db.execute(f"SELECT count(*), sum(total) FROM {source}", args).fetchone()

def allowed(user, row):                                  # the same rule for ONE object
    return row[1] == user["tenant"] and ("auditor" in user["roles"] or row[2] == user["id"])

ann = {"id": 1, "tenant": 7, "roles": set()}
cleo = {"id": 9, "tenant": 7, "roles": {"auditor"}}
print("ann:  own", get(ann, 1), "| a colleague’s", get(ann, 3), "| other company", get(ann, 4))
print("cleo:", get(cleo, 3), "| other company", get(cleo, 4))
print("count and sum:", summary(ann), summary(cleo))

rows = db.execute("SELECT * FROM orders").fetchall()     # do both versions of the rule agree?
for user in (ann, cleo):
    assert {r[0] for r in rows if allowed(user, r)} == {r[0] for r in rows if get(user, r[0])}
print("rule for one and rule for many agree")`, out: `ann:  own (1, 100) | a colleague’s None | other company None
cleo: (3, 900) | other company None
count and sum: (2, 350) (3, 1250)
rule for one and rule for many agree
` }, { title: 'PYTHON', name: "row_level.sql", norun: true, src: `-- PostgreSQL (no server here: shown, not run)
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders FORCE ROW LEVEL SECURITY;             -- also for the owner of the table

CREATE POLICY tenant_only ON orders
    USING      (tenant_id = current_setting('app.tenant')::int)      -- which rows are visible
    WITH CHECK (tenant_id = current_setting('app.tenant')::int);     -- which may be written

-- the application, at the beginning of EVERY transaction:
BEGIN;
SELECT set_config('app.tenant', '7', true);              -- true: ends with the transaction
SELECT * FROM orders;                                    -- only customer 7, without a WHERE
INSERT INTO orders (tenant_id, total) VALUES (8, 10);    -- error: violates row-level security
ROLLBACK;` }],
  quiz: [["Why should the code ask for `order:refund` and not for the role `support`?",["Because roles are secret","A new role then needs only a change in one table","It is shorter"],1,"Roles map to permissions. The code does not have to know which roles exist."],["A list shows only allowed orders, but the count says 1,204 hits. What is wrong?",["The filter happens after loading instead of in the query","The count is cached","Nothing"],0,"Every list, search and sum must begin with what this person may see."],["Why `set_config('app.tenant', …, true)` with `true`?",["It is faster","It switches the policy on","The value ends with the transaction, so the next request on this connection does not inherit it"],2,"Connections come from a pool and are used again by others."]],
  cheat: ["`can(user, action, obj)`: one pure function, default no, called where the object is loaded.","RBAC: people → roles → permissions; the code asks for permissions.","Amount, country, owner → a condition at the object (ABAC), no new role. Sharing, folders → relations (ReBAC).","Lists, search, count, export: always from `visible_orders(user)`.","Several customers: `tenant_id` everywhere + row-level security, `set_config(…, true)` per transaction, `FORCE`.","404 if the existence is secret, 403 if known, 401 if not logged in.","Tests: table with noes, customer B against objects of A, every route protected.","Policy engine (Casbin, OPA, Cedar, OpenFGA) only when several services share rules."],
}),
/* == end authorization-python == */
};
