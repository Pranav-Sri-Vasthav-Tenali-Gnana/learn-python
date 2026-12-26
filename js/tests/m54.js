export default {
/* == cryptography-python == */
'cryptography-python': [
  ["m", "A colleague has written an encryption of their own. The result looks random. What does this prove?", ["That it is safe","That the key is long enough","Nothing: bad encryption looks exactly the same","That it is compressed"], 2, "The difference shows only when somebody attacks."],
  ["m", "Which tool ensures that nobody changes data unnoticed, if both sides share a secret key?", ["A MAC such as HMAC","A hash such as SHA-256","Base64","Compression"], 0, "A hash without a key can simply be calculated again by the attacker."],
  ["m", "What does AEAD offer beyond plain encryption?", ["It is always shorter","It also notices every change to the data","It needs no key","It hides the length"], 1, "Authenticated encryption with associated data: both in one step."],
  ["m", "Why is XOR with a repeated short key worthless?", ["XOR cannot be undone","Because keys must be numbers","XOR is too slow","A known beginning of the file betrays the key at once"], 3, "PNG, JPEG and JSON all begin with well-known bytes."],
  ["m", "What does Kerckhoffs’s principle say?", ["A method has to be safe even if everything except the key is known","Methods must be kept secret","Keys must be changed daily","Only governments may encrypt"], 0, "That is why good methods are public and examined by many."],
  ["m", "What does `Fernet(key).decrypt(token)` do if one byte of the token was changed?", ["It returns the data with one wrong character","It raises `InvalidToken`","It returns `None`","It corrects the mistake"], 1, "The HMAC is checked before anything is decrypted."],
  ["m", "How do you exchange a Fernet key without losing old tokens?", ["By encrypting twice","With `ttl=0`","With `MultiFernet([new, old])` and `rotate`","That is not possible"], 2, "It encrypts with the first key and tries all of them when decrypting."],
  ["m", "What has to be true of the nonce in AES-GCM?", ["It must be secret","It must be the same for all messages","It must be derived from the password","It must be different for each message with the same key"], 3, "It is not secret and is stored in front of the encrypted text."],
  ["m", "What do you put into the associated data?", ["The context, for example table, row and customer","The key","The nonce","The password"], 0, "So an encrypted value cannot be moved to another row."],
  ["m", "Two messages were encrypted with the same key and nonce. What is the consequence?", ["Decrypting fails","The XOR of both texts can be calculated, and tags can be forged","Both are identical","None, if the key is long"], 1, "And no error message warns you."],
  ["m", "Why does a file encrypted in pieces need number and end mark in the protected part?", ["For the progress bar","To save memory","Otherwise pieces can be swapped, left out or cut off unnoticed","Because GCM demands it"], 2, "Each piece is genuine in itself. The whole has to be protected as well."],
  ["m", "How do you obtain a key from a password?", ["`password.encode().ljust(32)`","With SHA-256","With HKDF","With Argon2id or scrypt and a random salt"], 3, "They are slow on purpose, so guessing becomes expensive."],
  ["m", "For what is HKDF suitable?", ["Deriving several keys for different purposes from one good key","Storing passwords","Signing messages","Compressing keys"], 0, "`info` separates the purposes. For passwords it is far too fast."],
  ["m", "What is envelope encryption?", ["Encrypting a file twice with the same key","Each object has a data key of its own, which is encrypted by a main key","Sending keys by letter","Encrypting only the file name"], 1, "Changing the main key then concerns only the small data keys."],
  ["m", "What is the advantage of a signature over an HMAC?", ["It is shorter","It is faster","Everybody can check it, but only the owner of the private key can create it","It also encrypts"], 2, "With an HMAC, whoever can check can also create."],
  ["m", "What is wrong with `if public_key.verify(signature, data): accept()`?", ["`verify` needs three arguments","It must be `==`","Nothing","`verify` returns `None` and raises an exception if it is wrong"], 3, "So use `try` and `except InvalidSignature`."],
  ["m", "Why do you check a signature before parsing the JSON?", ["Because the exact bytes were signed, and nothing unchecked should be processed","Because JSON is slow","Because the signature is in the JSON","Because parsing deletes the bytes"], 0, "Parsing and writing again changes spaces and order."],
  ["m", "Which of these methods would a large quantum computer break?", ["AES-256","Ed25519 and RSA","SHA-256","HMAC"], 1, "Elliptic curves and RSA rest on problems that it could solve."],
  ["m", "Why is “recorded today, decrypted later” a problem already now?", ["Because hard disks get cheaper","Because TLS stores all data","Because secrets that must last long can be decrypted in some years","Because AES gets weaker every year"], 2, "So key exchange is the first thing to be converted, combined with ML-KEM."],
  ["m", "Why `hmac.compare_digest(a, b)` instead of `a == b`?", ["It is shorter","`==` does not work with bytes","It ignores upper and lower case","It takes the same time wherever the first difference is"], 3, "With `==` the duration betrays how many bytes were right."],
  ["o", `from itertools import cycle
def xor(data, key): return bytes(a ^ b for a, b in zip(data, cycle(key)))

c = xor(b"HELLO", b"key")
print(xor(c, b"key"), xor(c, b"HELLO")[:3])`, ["b'HELLO' b'key'","b'HELLO' b'HEL'","b'key' b'HELLO'","b'olleh' b'key'"], 0, "XOR undoes itself, with the key and with the text as well."],
  ["o", `import hmac
key = b"secret"
def tag(data): return hmac.new(key, data, "sha256").hexdigest()

t = tag(b"amount=100")
print(hmac.compare_digest(t, tag(b"amount=100")), hmac.compare_digest(t, tag(b"amount=900")), len(t))`, ["True True 64","True False 32","True False 64","False False 64"], 2, "32 bytes, written as 64 hexadecimal characters."],
  ["o", `import hashlib
a = hashlib.sha256(b"photo").digest()
b = hashlib.sha256(b"photo").digest()
c = hashlib.sha256(b"photo ").digest()
print(a == b, a == c, len(c))`, ["False False 32","True False 32","True True 32","True False 64"], 1, "The same input always gives the same result. A hash is no encryption and has no key."],
  ["o", `import base64
token = base64.urlsafe_b64encode(b"PIN=4711")
print(base64.urlsafe_b64decode(token), len(token) > 8)`, ["b'PIN=4711' False","None True","InvalidToken True","b'PIN=4711' True"], 3, "Base64 is a way of writing, not encryption. Anybody can undo it, and it gets longer."],
  ["o", `stream = bytes([7, 99, 23, 150])             # the same nonce twice: the same stream
a, b = b"ABCD", b"wxyz"
ca = bytes(x ^ s for x, s in zip(a, stream))
cb = bytes(x ^ s for x, s in zip(b, stream))
print(bytes(x ^ y ^ z for x, y, z in zip(ca, cb, a)))`, ["b'wxyz'","b'ABCD'","b'\\x07c\\x17\\x96'","b''"], 0, "The stream vanishes. Whoever knows one text has the other."],
  ["o", `import random
random.seed(42); a = [random.randrange(100) for _ in range(3)]
random.seed(42); b = [random.randrange(100) for _ in range(3)]
import secrets
print(a == b, secrets.token_bytes(16) == secrets.token_bytes(16), len(secrets.token_hex(16)))`, ["True True 16","False False 32","True False 32","True False 16"], 2, "`random` can be repeated and is not for keys. `token_hex(16)` has 32 characters."],
  ["o", `def verify(signature, data):
    if signature != b"sig:" + data: raise ValueError("invalid")

def accept(signature, data):
    if verify(signature, data): return "accepted"
    return "refused"

print(accept(b"sig:x", b"x"))`, ["accepted","refused","ValueError","None"], 1, "A genuine one is refused, because `None` is false. Work with `try`."],
  ["o", `import json
raw = b'{"value":20,"shop":"frames24"}'
again = json.dumps(json.loads(raw)).encode()
print(raw == again, json.loads(raw) == json.loads(again))`, ["True True","False False","True False","False True"], 3, "The same content, other bytes: spaces were added. So check the raw bytes."],
  ["o", `rows = {"anna": "k1", "tom": "k1", "lea": "k2"}      # data key encrypted with which main key?
old = "k1"
todo = [name for name, kid in rows.items() if kid == old]
print(todo, len(todo) * 32)`, ["['anna', 'tom'] 64","['lea'] 32","['anna', 'tom', 'lea'] 96","['anna', 'tom'] 32"], 0, "The key number in each row shows what still has to be converted: 64 bytes, not terabytes."],
  ["o", `block = lambda b: hash(b) % 1000             # ECB: each block by itself
picture = [b"white", b"white", b"black", b"white"]
c = [block(b) for b in picture]
print(c[0] == c[1] == c[3], len(set(c)) <= 2)`, ["False True","True False","True True","False False"], 2, "Equal blocks remain equal, so the outline of a picture can be seen."],
  ["o", `parts = [("0", 0, b"aa"), ("1", 0, b"bb"), ("2", 1, b"c")]      # number, last?, data
def check(p): return all(n == str(i) and last == (i == len(p) - 1) for i, (n, last, _) in enumerate(p))

print(check(parts), check(parts[:2]), check([parts[1], parts[0], parts[2]]))`, ["True True False","True False False","True False True","False False False"], 1, "After cutting off the end, the new last piece has no end mark."],
  ["o", `guesses = 10_000_000                         # possible passwords
fast, slow = 1_000_000_000, 4                # tries per second
print(guesses / fast, round(guesses / slow / 86400))`, ["0.01 2500000","100.0 29","0.01 694","0.01 29"], 3, "SHA-256: a hundredth of a second. scrypt on one core: a month."],
  ["t", "Which tool do you choose for which task: hash, MAC, encryption, signature?", "A hash recognises equal data and detects accidental changes, but it has no key, so an attacker can calculate it again. A MAC such as HMAC protects against deliberate changes when both sides share a secret. Encryption keeps data unreadable, and I use only AEAD methods that detect changes too. A signature is needed when others must be able to check the origin without being able to create it themselves. Passwords are a case of their own and are stored with Argon2."],
  ["t", "Explain nonce, tag and associated data in AES-GCM.", "The nonce is a number of 12 bytes that must never be repeated with the same key; it is not secret and is stored with the message. The tag of 16 bytes is a check value over everything, and decrypting fails if a bit differs. Associated data are not encrypted but included in the tag, so the same value has to be given when decrypting. I put the context into it, for example table and row, so that an encrypted value cannot be copied to another place."],
  ["t", "What happens when a nonce is reused, and how do you prevent it?", "With the same key and nonce the method produces the same key stream. The XOR of the two encrypted texts equals the XOR of the two plain texts, so knowing one reveals the other. In GCM the key for authentication can be calculated as well, and messages can then be forged. I prevent it by using os.urandom for 12 fresh bytes per message, never a counter that can restart, and by changing keys long before four billion messages. If repetition cannot be ruled out, I use AES-GCM-SIV."],
  ["t", "How do you store encrypted fields in a database so that keys can be changed later?", "Every value carries the name of the method, the number of the key, the nonce and the encrypted text. The associated data contain table, column and primary key. For larger objects I use an envelope: a random data key per object, encrypted with a main key from a KMS. To change the main key I re-encrypt only the data keys, in the background, and the key number shows which rows remain. New data use the new key immediately, and the old one is deleted when no row refers to it any more."],
  ["t", "When is Fernet enough, and when not?", "Fernet is enough for small data such as tokens, settings or letters when the same application encrypts and decrypts. There is nothing to configure, changes are detected, an age limit is built in, and MultiFernet allows changing keys. It is not suitable for large files, since everything is held in memory and the result grows by a third. It has no associated data, so I must put the context into the content and check it. The creation time is readable, and other systems may not support the format; then I take AES-GCM."],
  ["t", "How do you derive keys correctly?", "If the source is a password, I use a function that is slow and needs memory, Argon2id or scrypt, with a random salt that is stored, and parameters that take a noticeable time on my hardware. If the source is already a random key of 32 bytes, I use HKDF with a different info value for each purpose. This way a leaked key for one purpose does not endanger the others. Plain SHA-256 of a password is wrong, as billions of guesses per second are possible. Wherever I can, I create keys at random and avoid passwords."],
  ["t", "A webhook arrives with a signature. How do you check it?", "I take the raw bytes of the body before any parsing, because every reformatting would change them. Then I calculate the HMAC with the shared secret, or verify the signature with the public key of the sender, and compare in constant time. The signed content must include a timestamp, and I refuse messages older than a few minutes; I also remember the ids already processed, so that a genuine message cannot be replayed. Only then do I parse the content. Every failure gets the same answer, and the reason goes only to the log."],
  ["t", "What do quantum computers mean for your application?", "Symmetric methods such as AES-256 and hashes remain usable. RSA and elliptic curves would be broken, so key exchange and signatures have to be replaced by ML-KEM and ML-DSA. Key exchange is more urgent, since recorded traffic can be decrypted later. For most applications this means keeping TLS libraries up to date, as they offer hybrid methods. In my own formats I store the method and the key number, so that I can exchange them. I also make a list of where signatures and key exchange are used and how long the secrets must last."],
  ["t", "“The database is encrypted.” Which questions do you ask?", "Against whom does it protect? Encryption of the disk helps if somebody steals the hardware, but not against a hole in the application or a stolen database password, since both see decrypted data. Where is the key, and who can read it? If it lies in the same backup, it is useless. Who may decrypt, and is that logged? How is a key changed, and has this been practised? Are backups and exports encrypted as well? Very sensitive fields may need encryption in the application in addition, with keys in a KMS."],
  ["t", "Which mistakes in cryptography do you look for in a code review?", "Methods invented by the team, ECB mode, encryption without authentication, a fixed or repeated nonce, keys from random or directly from a password, comparisons of check values with two equals signs, different error messages while decrypting, the same key for several purposes, keys in the source code or beside the data, and signatures that are checked after parsing or whose return value is misunderstood. I also ask whether the encryption fits the threat, and whether a finished tool such as TLS, age or a KMS would make the code unnecessary."],
  ["c", "One key per purpose", "Write `hkdf(master, info, length=32, salt=b\"\")` after RFC 5869 with SHA-256, only with the module `hmac`. Step 1: `prk = HMAC(salt or 32 zero bytes, master)`. Step 2: `T(1) = HMAC(prk, info + b\"\\x01\")`, `T(n) = HMAC(prk, T(n-1) + info + bytes([n]))`; join the T and cut to `length`. More than 255 × 32 bytes is a `ValueError`. (In real programs take `HKDF` from `cryptography`. Here you see that there is no magic in it.)", `import hashlib
def hkdf(master, info, length=32, salt=b""):
    return hashlib.sha256(master + info).digest()[:length]`, `master = bytes.fromhex("0b" * 22)
salt, info = bytes(range(13)), bytes(range(0xf0, 0xfa))
want = "3cb25f25faacd57a90434f64d0362f2a2d2d0a90cf1a5a4c5db02d56ecc4c5bf34007208d5b887185865"
assert hkdf(master, info, 42, salt).hex() == want, "test vector 1 of the RFC"
want3 = "8da4e775a563c18f715f802a063c5a31b8a11f5c5ee1879ec3454e5f3c738d2d9d201395faa4b61a96c8"
assert hkdf(master, b"", 42).hex() == want3, "test vector 3: without salt and info"
assert len(hkdf(master, b"photos")) == 32 and hkdf(master, b"photos") != hkdf(master, b"letters")
assert hkdf(master, b"x", 100)[:32] == hkdf(master, b"x")
assert len(hkdf(master, b"x", 255 * 32)) == 8160
try: hkdf(master, b"x", 255 * 32 + 1)
except ValueError: pass
else: assert False, "too long"`, `import hmac

def hkdf(master, info, length=32, salt=b""):
    if length > 255 * 32:
        raise ValueError("too long")
    prk = hmac.new(salt or bytes(32), master, "sha256").digest()
    result, block, n = b"", b"", 0
    while len(result) < length:
        n += 1
        block = hmac.new(prk, block + info + bytes([n]), "sha256").digest()
        result += block
    return result[:length]`],
  ["c", "Check values with changing keys", "Write the class `Signer(keys)`. `keys` is a dict `{key id: secret bytes}`; the last entry is the current one. `sign(purpose, data)` returns the text `\"<key id>.<hex>\"`, where hex is the HMAC-SHA256 over `purpose`, a zero byte and `data` (purpose as UTF-8, data as bytes). `check(purpose, data, value)` returns True or False: with the key named in the value, compared by `hmac.compare_digest`. Unknown key ids and nonsense return False and never raise.", `import hmac
class Signer:
    def __init__(self, keys):
        self.keys = keys
    def sign(self, purpose, data):
        kid = list(self.keys)[0]
        return kid + "." + hmac.new(self.keys[kid], data, "sha256").hexdigest()
    def check(self, purpose, data, value):
        kid, mac = value.split(".")
        return hmac.new(self.keys[kid], data, "sha256").hexdigest() == mac`, `import hashlib, hmac
old = Signer({"2026": b"a" * 32})
v = old.sign("reset", b"anna")
assert v == "2026." + hmac.new(b"a" * 32, b"reset\\0anna", hashlib.sha256).hexdigest(), v
both = Signer({"2026": b"a" * 32, "2027": b"b" * 32})
assert both.check("reset", b"anna", v) is True, "old values remain valid"
assert both.sign("reset", b"anna").startswith("2027."), "sign with the newest"
assert both.check("reset", b"tom", v) is False
assert both.check("login", b"anna", v) is False, "the purpose counts"
assert both.check("rese", b"tanna", v) is False
assert Signer({"2027": b"b" * 32}).check("reset", b"anna", v) is False, "the old key is gone"
assert both.check("reset", b"anna", "2027." + v.split(".")[1]) is False
for bad in ("", ".", "2026", "2026.", "x.y.z", v + "0", v.replace(".", "..")): assert both.check("reset", b"anna", bad) is False, bad
assert both.check("reset", b"anna", "2026.é") is False, "compare_digest wants ASCII"`, `import hmac

class Signer:
    def __init__(self, keys):
        self.keys = dict(keys)

    def _mac(self, kid, purpose, data):
        return hmac.new(self.keys[kid], purpose.encode() + b"\\0" + data, "sha256").hexdigest()

    def sign(self, purpose, data):
        kid = list(self.keys)[-1]
        return f"{kid}.{self._mac(kid, purpose, data)}"

    def check(self, purpose, data, value):
        kid, _, mac = value.partition(".")
        if kid not in self.keys:
            return False
        return hmac.compare_digest(self._mac(kid, purpose, data).encode(), mac.encode())`],
  ["c", "Uncover the mistake", "Two notes were combined with the *same* stream of bytes (nonce used twice). Write `other(c1, c2, known)`: `known` is the beginning of the first note as bytes. Return the matching beginning of the second one (as long as the shortest of the three). And write `reused(messages)`: `messages` is a list of `(key id, nonce)`; return the sorted list of all pairs that occur more than once. So you can check your own database for this mistake.", `def other(c1, c2, known):
    return bytes(a ^ b for a, b in zip(c1, c2))
def reused(messages):
    return []`, `stream = bytes((i * 73 + 41) % 256 for i in range(64))
def enc(m): return bytes(a ^ b for a, b in zip(m, stream))
a, b = b"Dear Anna, thank you for ...", b"PIN of the safe: 4711"
assert other(enc(a), enc(b), a) == b, other(enc(a), enc(b), a)
assert other(enc(a), enc(b), b"Dear Anna") == b"PIN of th"
assert other(enc(b), enc(a), b) == a[:len(b)]
assert other(b"", b"x", b"y") == b""
m = [("k1", b"1"), ("k1", b"2"), ("k2", b"1"), ("k1", b"1"), ("k2", b"9"), ("k2", b"9"), ("k2", b"9")]
assert reused(m) == [("k1", b"1"), ("k2", b"9")], reused(m)
assert reused([("k1", b"1"), ("k2", b"1")]) == [], "another key is fine"
assert reused([]) == []`, `from collections import Counter

def other(c1, c2, known):
    return bytes(a ^ b ^ k for a, b, k in zip(c1, c2, known))

def reused(messages):
    return sorted(pair for pair, n in Counter(messages).items() if n > 1)`],
],
/* == end cryptography-python == */
/* == secrets-python == */
'secrets-python': [
  ["m", "A key was in a public commit for ten minutes and was then deleted. What applies?", ["It is safe again, since the line is gone","It must be made invalid, for it is in the history and was probably copied","It is enough to make the repository private","It is enough to rename the variable"], 1, "Programs search public commits around the clock. The history keeps the old state."],
  ["m", "Which of these is a secret?", ["The name of the database","The time limit for requests","The address of a webhook that accepts everything sent to it","The number of workers"], 2, "A secret is whatever gives somebody access who knows it."],
  ["m", "Which three questions do you ask of every secret?", ["Where does it live, who can read it, how is it exchanged?","How long is it, how old is it, who invented it?","Is it in Python, YAML or JSON?","Is it encrypted, compressed, signed?"], 0, "If nobody can answer the third question, an emergency will be long."],
  ["m", "Why is `os.environ[\"SECRET_KEY\"]` better than `os.getenv(\"SECRET_KEY\", \"dev\")`?", ["It is faster","It decrypts the value","`getenv` works only on Linux","If the variable is missing, the program stops at the start instead of using a known key"], 3, "A default for a secret is noticed by nobody, except by an attacker."],
  ["m", "What does a program started with `subprocess.run(cmd)` get?", ["No environment variables","All environment variables of the parent process","Only `PATH`","Only variables without PASSWORD in the name"], 1, "Hand over an `env` of its own if it does not need the secrets."],
  ["m", "What is an advantage of files in `/run/secrets` over environment variables?", ["They are always encrypted","They cannot be read by anybody","Child processes do not inherit them, and the content can change while the program runs","They need no rights"], 2, "The rights can be limited to one user as well."],
  ["m", "The password in the file is right, but the login fails. What do you check first?", ["The version of Python","The line break at the end of the file","The time zone","The size of the disk"], 1, "`read_text()` includes it. `.rstrip(\"\\n\")` removes it."],
  ["m", "Does a Kubernetes `Secret` with Base64 in a YAML file belong in Git?", ["Yes, it is encrypted","Yes, if the repository is large","Only the first half","No, Base64 is a way of writing that anybody can undo"], 3, "Whoever reads the file has the value in plain text."],
  ["m", "What is `SecretStr` good for?", ["It shows only asterisks when printed and gives the value only on express request","It encrypts the value in memory","It fetches the value from Vault","It makes the password longer"], 0, "It protects against accidents, not against an attacker inside the process."],
  ["m", "Why does a token not belong in the address of a request?", ["Addresses must be short","Tokens contain forbidden characters","Addresses are written to logs, the browser history and the referrer","The server cannot read it there"], 2, "Put it into the header `Authorization`."],
  ["m", "Where should the filter that removes secrets from log messages sit?", ["In each function that logs","At the handler or its formatter, so that foreign libraries are covered too","In the database","In the program that shows the log"], 1, "There all messages pass through, including tracebacks."],
  ["m", "How do you prove that no password gets into the log?", ["By reading the code once","By switching the log off","By asking the team","By a test with an unmistakable invented password that is searched for in all output"], 3, "The filter helps, but only the test proves something."],
  ["m", "A key has leaked. Which order is right?", ["Make it invalid, look at what was done with it, report, tidy up","Tidy up Git, report, look at the log, make it invalid","Find the culprit, tidy up, wait","Report, wait for an answer, make it invalid"], 0, "As long as it is valid, time is working for the attacker."],
  ["m", "Why do you look at the log of the provider after exchanging a leaked key?", ["To delete it","The attacker may have created new users or keys that survive the exchange","To find out the price of the key","Because the key is still valid there"], 1, "Otherwise the door is closed and the back door remains open."],
  ["m", "What does a vault offer that a file does not?", ["It makes passwords unnecessary","It works without a network","Rights per secret, a log of every access, versions and one place for exchange","It is always free of charge"], 2, "The program should prove who it is by the identity of the platform."],
  ["m", "What is “secret zero”?", ["An empty password","The first key of a list","A secret that nobody uses","The first secret with which the program identifies itself to the vault"], 3, "An identity from the platform, such as a role, makes it unnecessary."],
  ["m", "How does GitHub Actions get into the cloud without a stored key?", ["With OIDC: it proves which repository and branch is running and gets short-lived access","With a password in the README","With the key of the developer’s laptop","By a public bucket"], 0, "There is nothing left in the repository that could be stolen."],
  ["m", "How do you exchange the password of a database with twelve processes and no outage?", ["Change it and restart everything","With two users, one of which gets the new password while the other is still valid","By switching the database off","By removing the password"], 1, "Create, distribute, switch, wait, delete."],
  ["m", "The vault does not answer while a cached secret expires. What does the service do?", ["It stops","It uses an empty password","It goes on with the old value and warns","It asks again in an endless loop"], 2, "The old value is most probably still right. An outage would be worse."],
  ["m", "Why should a service not repeat a login with a wrong password without limit?", ["Because passwords get shorter","Because the log would be empty","Because Python forbids it","Because many databases lock the user after some failures"], 3, "Fetch the new value and try exactly once more."],
  ["o", `import os
os.environ.pop("LAB_KEY", None)
try:
    key = os.environ["LAB_KEY"]
except KeyError as e:
    key = "stop: " + str(e)
print(key, "|", os.getenv("LAB_KEY", "dev"))`, ["stop: 'LAB_KEY' | dev","None | dev","stop: LAB_KEY | None","dev | dev"], 0, "The square brackets report the missing variable. The default hides it."],
  ["o", `class Secret:
    def __init__(self, v): self._v = v
    def __repr__(self): return "***"

s = Secret("geheim")
print(s, f"{s}", {"pw": s}, s._v)`, ["geheim geheim {'pw': ***} geheim","*** *** {'pw': ***} geheim","*** geheim {'pw': ***} geheim","*** *** {'pw': '***'} ***"], 1, "Without a `__str__`, `str` uses `repr`. But the value is still there, so it is no real protection."],
  ["o", `text = "invented-4711\\n"
print(len(text), len(text.rstrip("\\n")), text == "invented-4711")`, ["13 13 True","14 13 True","14 13 False","15 13 False"], 2, "One invisible character, and the login fails."],
  ["o", `import base64
data = {"password": base64.b64encode(b"hunter2").decode()}
print(data["password"] == "hunter2", base64.b64decode(data["password"]).decode())`, ["True hunter2","False aHVudGVyMg==","False ***","False hunter2"], 3, "No key was needed. Base64 is not encryption."],
  ["o", `import re
line = "cannot reach postgresql://app:hunter2@db/lab"
print(re.sub(r"(://[^:/\\s]+:)[^@\\s]+(@)", r"\\1***\\2", line))`, ["cannot reach postgresql://app:***@db/lab","cannot reach postgresql://***@db/lab","cannot reach ***","cannot reach postgresql://app:hunter2@db/lab"], 0, "User and host remain useful for the search. Only the password disappears."],
  ["o", `history = [{"key": "AKIA-invented"}, {"key": "from env"}]
now = history[-1]
print("AKIA" in str(now), any("AKIA" in str(c) for c in history))`, ["True True","False True","False False","True False"], 1, "The present state is clean, but the history still contains it."],
  ["o", `valid = {"old", "new"}
used = ["old", "new", "new", "new"]
can_delete = "old" not in used[-3:]
print(can_delete, "old" in used)`, ["False True","True False","True True","False False"], 2, "Nobody has used it lately. That is what you check before you delete it."],
  ["o", `env = {"PATH": "/bin", "LAB_DB_PASSWORD": "x", "LAB_KEY": "y"}
child = {k: v for k, v in env.items() if not k.startswith("LAB_")}
print(child, len(env))`, ["{'PATH': '/bin'} 1","{'LAB_DB_PASSWORD': 'x', 'LAB_KEY': 'y'} 3","{} 3","{'PATH': '/bin'} 3"], 3, "The child gets a copy without the secrets. Our own environment stays unchanged."],
  ["o", `reads = 0
def vault():
    global reads
    reads += 1
    return "v1" if reads == 1 else "v2"

cache, until = None, 0
seen = []
for now in range(0, 10):
    if now >= until: cache, until = vault(), now + 5
    seen.append(cache)
print(reads, seen.count("v1"))`, ["2 5","10 1","1 10","2 4"], 0, "At 0 and at 5 the vault is asked. In between the cache answers."],
  ["o", `db = {"app_a": "old", "app_b": "older"}
def login(user, pw): return db.get(user) == pw

db["app_b"] = "new"                       # step 1: only the unused user
print(login("app_a", "old"), login("app_b", "new"), login("app_b", "older"))`, ["False True False","True True False","True False True","True True True"], 1, "Processes with `app_a` go on working, while the new login is already possible."],
  ["o", `def get(name, files, env):
    if name in files: return files[name].rstrip("\\n")
    return env[name.upper()]

files, env = {"db_password": "from-file\\n"}, {"DB_PASSWORD": "from-env", "TOKEN": "t"}
print(get("db_password", files, env), get("token", files, env))`, ["from-env t","from-file None","from-file t","from-env from-file"], 2, "The file wins, and what is not in a file comes from the environment."],
  ["o", `import math
from collections import Counter
def bits(t): return -sum(c/len(t) * math.log2(c/len(t)) for c in Counter(t).values())

print(round(bits("aabb"), 1), round(bits("abcd"), 1), bits("abcd") > bits("aabb"))`, ["2.0 4.0 True","1.0 1.0 False","0.5 2.0 True","1.0 2.0 True"], 3, "Two letters equally often: 1 bit per character. Four different ones: 2 bits. Random keys have many."],
  ["t", "What is the difference between configuration and a secret, and why does it matter?", "Configuration describes how the program behaves, such as hosts, time limits and switches, and anybody in the team may see it. A secret gives access to whoever knows it, for example passwords, tokens, signing keys and webhook addresses. If I mix the two, either secrets end up in Git with the configuration, or harmless values are hidden and work becomes difficult. I keep them apart: configuration is versioned and reviewed, secrets come from a vault or files at run time, without any default."],
  ["t", "Environment variables or files: what do you choose for secrets?", "Variables are simple and available everywhere, but they belong to the whole process, are inherited by every child process and easily end up in error reports and debug pages. They also cannot change while the program runs. Files mounted in memory can have narrow rights, are not inherited as values and can be renewed without a restart. So I prefer files in containers and accept variables where the platform offers nothing else. In both cases I read them in one place at the start and stop if one is missing."],
  ["t", "A colleague reports that an access key was pushed to a public repository. What do you do?", "I make the key invalid immediately at the provider and create a new one only where it is needed. Then I look in the provider’s log at everything done with this key since the commit, especially new users, keys and running machines, because these survive the exchange. I inform the people responsible, since reporting periods may apply. Only then do we clean the history, knowing that copies remain. Finally we ask how it could happen and add a pre-commit search, push protection and, best of all, short-lived access instead of the key."],
  ["t", "How do you prevent secrets from getting into logs?", "First, I log selected fields instead of whole objects, requests or configurations. Second, secrets have a type of their own whose representation shows only asterisks, so accidental printing does no harm. Third, a filter at the log handler replaces known patterns such as passwords in addresses, authorization headers and tokens, which also covers foreign libraries and tracebacks. Fourth, a test uses an unmistakable invented password, runs through login and error cases, and checks that it does not appear in any output. Error reporting tools need the same treatment."],
  ["t", "Describe the exchange of a database password without an outage.", "I use two database users with the same rights. While the application uses the first, the second gets a new password. The new login is written to the vault, and the processes switch when their cache expires or after a restart. For a while both are valid. Then I check in the database log or by a counter that nobody uses the first any more, and only after that I lock it. The next exchange goes in the other direction. It is automated and runs regularly, because an exchange that is never practised fails in an emergency."],
  ["t", "What does a vault such as HashiCorp Vault or AWS Secrets Manager give you, and what does it not solve?", "It stores secrets encrypted, grants access per secret and per identity, writes down each access, keeps versions and gives one place for exchanging them. Vault can also create users that exist only for an hour. It does not solve the question of how the program identifies itself; for that I use the role or service account of the platform and not another password. It also does not prevent the program from logging the value afterwards. And it is one more service that can fail, so the application keeps values in a cache."],
  ["t", "How should a running service deal with a secret that can change?", "It keeps the value in a cache for some minutes instead of reading it only at the start or for each request. If the other side reports a wrong password, it throws the value away, fetches a new one and tries exactly once more, since unlimited attempts may lock the user. If many requests notice the change together, only one asks the vault and the others wait. If the vault does not answer, the service goes on with the old value and raises a warning. Only at the very first start is a missing value a reason to stop."],
  ["t", "“The best secret is one that does not exist.” Explain it with examples.", "Every stored secret can leak and has to be guarded and exchanged. Often an identity can replace it. In the cloud a role gives the program short-lived access without any key. A pipeline proves by OIDC which repository and branch is running and receives access for an hour. Packages are published to PyPI with Trusted Publishing, without a token. A database can accept IAM logins or users created for one hour. If something is stolen then, it is soon worthless, and exchanging happens all the time, so we know that it works."],
  ["t", "Where do secrets hide outside the source code?", "In the layers of container images, because of build arguments or a copied .env file, even if a later layer deletes it. In the logs and settings of pipelines, for example in Base64 form that masking does not recognise. In the output of saved notebooks, in the shell history, in the command line visible to other processes, in error reports with local variables, in backups, tickets and chats, and in text that somebody pastes into foreign tools. So a search has to cover images and history, not only the present files."],
  ["t", "How do tools such as gitleaks find secrets, and what are their limits?", "They search every commit with patterns for known formats, for example keys with a fixed prefix, private key headers and assignments to names such as password. In addition they measure how random a string is, since keys have more bits per character than words. The limits are false alarms, such as hashes or example values, which one marks explicitly, and missed ones, such as short passwords without a typical name. So the tool runs before the commit and in the pipeline, but it replaces neither push protection nor avoiding stored secrets."],
  ["c", "A type that keeps quiet", "Write the class `Secret(value)`: `reveal()` returns the text. `repr`, `str` and formatting always show `Secret(***)`, whatever the format specification. Comparing with another `Secret` works (`==`), with an ordinary text it is always False. It must not be pickled or copied into JSON: `pickle.dumps` raises `TypeError`. An empty text is refused with `ValueError`, because a missing secret should be noticed at the start.", `class Secret:
    def __init__(self, value):
        self.value = value
    def reveal(self):
        return self.value`, `import json, pickle
s = Secret("invented-4711")
assert s.reveal() == "invented-4711"
assert repr(s) == str(s) == "Secret(***)", repr(s)
assert f"{s}" == f"{s:>40}" == "%s" % s == "Secret(***)", f"{s:>40}"
assert "4711" not in str({"a": [s]})
assert s == Secret("invented-4711") and s != Secret("other")
assert (s == "invented-4711") is False
assert Secret("müller") == Secret("müller")
for f in (pickle.dumps, json.dumps):
    try: f(s)
    except TypeError: pass
    else: assert False, "must not be written out"
try: Secret("")
except ValueError: pass
else: assert False, "empty"`, `import hmac

class Secret:
    __slots__ = ("_value",)

    def __init__(self, value):
        if not value:
            raise ValueError("the secret is missing")
        self._value = value

    def reveal(self):
        return self._value

    def __repr__(self):
        return "Secret(***)"

    __str__ = __repr__

    def __format__(self, spec):
        return repr(self)

    def __eq__(self, other):
        if not isinstance(other, Secret):
            return False
        return hmac.compare_digest(self._value.encode(), other._value.encode())

    __hash__ = None

    def __reduce_ex__(self, protocol):
        raise TypeError("secrets are not written out")`],
  ["c", "Clean a message", "Write `redact(text, secrets=())`. It replaces by `***`: (1) the password in addresses such as `scheme://user:password@host`; (2) the values of the parameters `token`, `password`, `key` in addresses (`?token=…&`), up to the next `&`, blank or end; (3) whatever follows `Bearer ` up to a blank, quote or the end; (4) each text in `secrets` that is at least 4 characters long, wherever it stands. Everything else stays.", `def redact(text, secrets=()):
    for s in secrets:
        text = text.replace(s, "***")
    return text`, `assert redact("postgresql://app:hunter2@db/lab") == "postgresql://app:***@db/lab"
assert redact("GET /a?token=abc&page=2") == "GET /a?token=***&page=2", redact("GET /a?token=abc&page=2")
assert redact("GET /a?page=2&password=x y") == "GET /a?page=2&password=*** y"
assert redact("GET /a?monkey=1") == "GET /a?monkey=1", "only whole names"
assert redact("{'Authorization': 'Bearer abc.def'}") == "{'Authorization': 'Bearer ***'}"
assert redact("value canary-4711 here", ["canary-4711"]) == "value *** here"
assert redact("a normal line", ["a"]) == "a normal line", "too short to replace"
assert redact("http://host/path and nothing else") == "http://host/path and nothing else"
assert redact("a+b (c)", ["b (c)"]) == "a+***", "no pattern but plain text"`, `import re

RULES = [
    (re.compile(r"(://[^:/@\\s]+:)[^@\\s]+(?=@)"), r"\\1***"),
    (re.compile(r"([?&](?:token|password|key)=)[^&\\s]+"), r"\\1***"),
    (re.compile(r"(Bearer )[^\\s'\\"]+"), r"\\1***"),
]

def redact(text, secrets=()):
    for secret in sorted(secrets, key=len, reverse=True):
        if len(secret) >= 4:
            text = text.replace(secret, "***")
    for pattern, by in RULES:
        text = pattern.sub(by, text)
    return text`],
  ["c", "Fetch, keep, renew", "Write the class `Cached(fetch, ttl, clock)`. `get()` returns the value and calls `fetch()` only if there is none yet or `ttl` seconds have passed since the last attempt. If `fetch` raises an exception and there is an old value, it is kept for another `ttl`; without an old value the exception goes on. `use(action)` calls `action(value)`; if that raises `PermissionError`, the value is fetched anew and the action is tried exactly once more.", `class Cached:
    def __init__(self, fetch, ttl, clock):
        self.fetch, self.ttl, self.clock = fetch, ttl, clock
    def get(self):
        return self.fetch()
    def use(self, action):
        return action(self.get())`, `now, calls, answers = [0], [], ["v1", "v2", OSError("down"), "v3", "v4"]
def fetch():
    calls.append(now[0]); a = answers.pop(0)
    if isinstance(a, Exception): raise a
    return a
c = Cached(fetch, 60, lambda: now[0])
assert [c.get(), c.get()] == ["v1", "v1"] and calls == [0]
now[0] = 59; assert c.get() == "v1"
now[0] = 60; assert c.get() == "v2" and calls == [0, 60], calls
now[0] = 120; assert c.get() == "v2", "the vault is silent: keep the old one"
now[0] = 130; assert c.get() == "v2" and calls == [0, 60, 120], "do not ask at once again"
tried = []
def action(v):
    tried.append(v)
    if v == "v2": raise PermissionError
    return "ok " + v
assert c.use(action) == "ok v3" and tried == ["v2", "v3"], tried
assert c.get() == "v3"
def never(v): tried.append(v); raise PermissionError
tried.clear()
try: c.use(never)
except PermissionError: pass
else: assert False
assert tried == ["v3", "v4"], "exactly once more"
def broken(): raise OSError("down")
try: Cached(broken, 60, lambda: 0).get()
except OSError: pass
else: assert False, "no value at the start"`, `class Cached:
    def __init__(self, fetch, ttl, clock):
        self.fetch, self.ttl, self.clock = fetch, ttl, clock
        self.has, self.value, self.until = False, None, 0

    def _renew(self):
        try:
            self.value = self.fetch()
            self.has = True
        except Exception:
            if not self.has:
                raise
        self.until = self.clock() + self.ttl

    def get(self):
        if not self.has or self.clock() >= self.until:
            self._renew()
        return self.value

    def use(self, action):
        try:
            return action(self.get())
        except PermissionError:
            self._renew()
            return action(self.value)`],
],
/* == end secrets-python == */
};
