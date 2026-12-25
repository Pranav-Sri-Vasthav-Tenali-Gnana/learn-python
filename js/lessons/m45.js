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
};
