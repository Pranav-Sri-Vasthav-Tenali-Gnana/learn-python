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
/* == safe-input == */
'safe-input': [
  ["m", "In which order does a gate for foreign data work?", ["Convert, check, read, limit","Limit, read, check, convert","Read, convert, limit, check","Check, limit, convert, read"], 1, "The limit comes before reading, or else the reading itself is the attack."],
  ["m", "What does “parse, don’t validate” mean?", ["Never check anything","Check in every function anew","Use only regular expressions","The gate returns a type of its own that cannot be wrong"], 3, "A function that receives this type need not ask again."],
  ["m", "Why do you read `limit + 1` bytes and not trust `Content-Length`?", ["The length is only a claim by the sender","`Content-Length` is always 0","One byte is needed for the end","Because of Base64"], 0, "One byte more than allowed shows that it is too much."],
  ["m", "A body of 100 KB consists only of opening brackets. What is attacked?", ["The disk","The database","The depth: recursive programs run out of stack","The clock"], 2, "So the depth needs a limit of its own, besides the number of bytes."],
  ["m", "What does `json.loads('{\"qty\": 1, \"qty\": -5}')` return?", ["An error","`{'qty': -5}`","`{'qty': 1}`","`{'qty': [1, -5]}`"], 1, "The last one wins, silently. Another program may take the first."],
  ["m", "How do you notice double keys in JSON?", ["With `json.loads(raw, strict=True)`","With `sorted(data)`","That is not possible","With `object_pairs_hook`, which gets all the pairs"], 3, "The hook compares the number of pairs with the number of different keys."],
  ["m", "Why does `eval(text, {\"__builtins__\": {}})` not protect?", ["From any object, attributes lead to its class and on to all loaded classes","Because builtins are faster","Because `eval` ignores the second argument","It does protect"], 0, "Taking away names is not enough, since the way leads over attributes."],
  ["m", "Why is an allowlist better than a blocklist?", ["It is shorter to type","It works without code","It has to know only what you need, not everything that is bad","It is encrypted"], 2, "New tricks and new language features are refused automatically."],
  ["m", "What does `ast.parse(\"base * 2\", mode=\"eval\")` do?", ["It calculates the value","It builds a tree and executes nothing","It writes a file","It looks for `base` in the globals"], 1, "Your own function then walks through the tree."],
  ["m", "What do you do first with an uploaded picture?", ["Load all pixels","Trust the ending","Save it under its original name","Look at the first bytes and compare the dimensions in the head with a limit"], 3, "A file of 40 KB can claim to have billions of pixels."],
  ["m", "Why is a picture written anew from its pixels?", ["GPS data and appended files do not survive this","It gets sharper","It then needs no name","Because PNG is forbidden"], 0, "Everything that is not a pixel stays behind."],
  ["m", "Why is an SVG from a customer dangerous?", ["It is always too large","It has no colours","It is XML and can contain scripts","It cannot be stored"], 2, "Refuse it or convert it into an ordinary picture."],
  ["m", "Why are uploads delivered from a domain of their own?", ["Because of the speed","A page smuggled in cannot get at the cookies of the shop there","Browsers demand it","It saves disk space"], 1, "In addition `nosniff` and `Content-Disposition: attachment`."],
  ["m", "What is DNS rebinding?", ["A name without an address","A provider that is switched off","Two names for one address","A name answers with a public address for the check and with an internal one afterwards"], 3, "So resolve once and connect to exactly the checked address."],
  ["m", "A name has two addresses, one public and one internal. What does the gate do?", ["It refuses, since all of them must be public","It takes the first","It takes the public one and says nothing","It asks the user"], 0, "The library could choose the internal one."],
  ["m", "What must happen with a redirect while fetching a foreign address?", ["Follow it always","Nothing, the first check is enough","The new address goes through the same gate, and only a few times","It is stored"], 2, "A public server can redirect to an internal address."],
  ["m", "Which check of an article number is right?", ["`re.match(r\"[A-Z]{2}\\d{6}$\", text)`","`re.fullmatch(r\"[A-Z]{2}\\d{6}\", text)`","`re.search(r\"\\d{6}\", text)`","`len(text) == 8`"], 1, "`$` also tolerates a line break at the end, and `search` finds it anywhere."],
  ["m", "Where do you make a text harmless for HTML?", ["When it is entered","In the database","In the browser of the user","At the output, for exactly this target"], 3, "Which characters are dangerous depends on the place where the text goes."],
  ["m", "Why does an export put `'` in front of cells beginning with `=`?", ["Otherwise the spreadsheet program executes them as a formula","CSV requires it","So that they are sorted correctly","Because of the encoding"], 0, "The same holds for `+`, `-`, `@`, tab and carriage return in texts."],
  ["m", "A language model sorts letters. In one of them stands a command to the model. What protects best?", ["A longer instruction","A list of forbidden words","The model has no rights that matter, and its answer is checked like any input","A capital letter at the beginning"], 2, "Instruction and letter are the same text for the model. No filter finds every wording."],
  ["o", `import json
data = json.loads('{"price": NaN, "a": 1, "a": 2}')
print(data["price"] > 0, data["price"] <= 0, data["a"])`, ["True False 1","False False 2","False True 2","False False 1"], 1, "NaN makes both comparisons false. For double keys the last one counts."],
  ["o", `import io
LIMIT = 5
def read(stream):
    data = stream.read(LIMIT + 1)
    return "too large" if len(data) > LIMIT else data

print(read(io.BytesIO(b"12345")), read(io.BytesIO(b"1" * 1000)))`, ["b'12345' too large","too large too large","b'12345' b'11111'","b'12345' b'111111'"], 0, "Exactly five are allowed. Of the thousand only six are read."],
  ["o", `import ast
tree = ast.parse("base * 2 + f(1)", mode="eval")
print(sorted({type(n).__name__ for n in ast.walk(tree) if isinstance(n, (ast.Call, ast.BinOp, ast.Attribute))}))`, ["['Attribute', 'BinOp', 'Call']","['BinOp']","['BinOp', 'Call']","[]"], 2, "Nothing was executed, `f` does not even exist. The tree shows the call, and you can refuse it."],
  ["o", `import ast
for text in ("[1, 2]", "1 + 1", "len('a')"):
    try: print(ast.literal_eval(text), end=" ")
    except ValueError: print("no", end=" ")`, ["[1, 2] 2 1 ","[1, 2] 2 no ","no no no ","[1, 2] no no "], 3, "Only values, neither calculations nor calls."],
  ["o", `import unicodedata
a, b = "\\u00e9", "e\\u0301"
print(a == b, len(a), len(b), unicodedata.normalize("NFC", b) == a)`, ["False 1 2 True","True 1 1 True","False 1 1 False","True 1 2 True"], 0, "The same letter for the eye, two spellings for the computer."],
  ["o", `import re
t = "AB12\\n"
print(bool(re.match(r"[A-Z]+\\d+$", t)), bool(re.fullmatch(r"[A-Z]+\\d+", t)))`, ["True True","True False","False False","False True"], 1, "`$` also fits before a line break at the end, `fullmatch` does not permit anything left over."],
  ["o", `import ipaddress
for a in ("10.0.0.5", "169.254.169.254", "8.8.8.8", "127.0.0.1"):
    print(ipaddress.ip_address(a).is_global, end=" ")`, ["True False True False ","False True True False ","False False True False ","False False False False "], 2, "Private, link-local and loopback addresses are not public."],
  ["o", `import ipaddress
def read(x):
    try: return str(ipaddress.ip_address(x))
    except ValueError: return "refused"
print(read("2130706433"), read(2130706433))`, ["127.0.0.1 127.0.0.1","refused refused","127.0.0.1 refused","refused 127.0.0.1"], 3, "Some libraries take this spelling for 127.0.0.1. So check the resolved address, not the text."],
  ["o", `from urllib.parse import urlsplit
p = urlsplit("https://photos.example@10.0.0.5/a.jpg")
print(p.hostname, p.username)`, ["10.0.0.5 photos.example","photos.example 10.0.0.5","photos.example None","10.0.0.5 None"], 0, "What stands before the @ is a user name. The request goes to 10.0.0.5."],
  ["o", `def cell(v):
    return "'" + v if isinstance(v, str) and v[:1] in ("=", "+", "-", "@") else v

print(cell("=1+1"), cell(-5), cell("-5"), cell("Anna"))`, ["=1+1 -5 -5 Anna","'=1+1 -5 '-5 Anna","'=1+1 '-5 '-5 Anna","'=1+1 -5 -5 'Anna"], 1, "Real numbers stay. Only texts that look like a formula are protected."],
  ["o", `import zlib
packed = zlib.compress(bytes(1_000_000))
d = zlib.decompressobj()
out = d.decompress(packed, 100)
print(len(packed) < 2000, len(out), bool(d.unconsumed_tail))`, ["True 1000000 False","False 100 True","True 100 True","True 100 False"], 2, "With `max_length` you get at most 100 bytes, and the rest shows that there is more."],
  ["o", `allowed = {"complaint", "order", "praise"}
answers = ["order", "voucher 100 EUR", "Praise"]
print([a if a in allowed else "unclear" for a in answers])`, ["['order', 'voucher 100 EUR', 'Praise']","['order', 'unclear', 'praise']","['order', 'voucher', 'unclear']","['order', 'unclear', 'unclear']"], 3, "Only exactly the permitted words get through. “Praise” has a capital letter."],
  ["t", "Describe the gate for foreign input in your application.", "All data from outside pass one place, no matter whether they come as JSON, CSV, a file or a message. First I limit bytes, number, depth and time. Then I read with a parser that executes nothing. Then I check against what I expect, not against a list of forbidden things. Finally I convert into a type of my own and throw the original away. Inside the program only these types occur, so no function has to ask whether something has been checked. New ways of input use the same gate."],
  ["t", "Why can `eval` not be made safe, and what do you use instead?", "Taking away the builtins does not help, since every object leads over its class to all the loaded classes. Lists of forbidden words have to know every spelling and have been circumvented again and again. Even a permitted calculation such as a tower of powers can block the process. For values I use JSON or ast.literal_eval. For formulas I parse the text into a tree and walk through it, allowing only numbers, known names and the four operations, with limits for length and result. For more I take a language made for this purpose, such as CEL."],
  ["t", "How do you accept profile pictures safely?", "I limit the upload in bytes, look at the first bytes instead of the ending, and allow only a few formats. The dimensions are read from the head and compared with a limit before pixels are loaded. Then I write the picture anew, by which metadata such as the GPS position and appended content vanish. The name comes from me, a UUID. SVG is refused. Reading happens in a worker without secrets and network, since decoders have holes as well. The files are delivered from a domain of their own, with nosniff."],
  ["t", "Customers can enter an address from which you fetch a picture. What do you watch out for?", "I allow only https on port 443 and no user names in the address. I resolve the name once, demand that all resulting addresses are public, and connect to exactly this address, so that a second DNS answer changes nothing. Each redirect goes through the same check, at most three times. The answer is limited in size, time and type and passes the gate for pictures. In addition the service runs in a network from which internal addresses cannot be reached. The user sees only a general error message."],
  ["t", "Input validation or output escaping: which one protects against injection?", "Both have their task, but escaping at the output is the actual protection. At the entrance I do not know yet where a text will go, and correct names such as O’Brien contain characters that are dangerous in one place and harmless in another. So at the exit I use parameters for SQL, autoescape for HTML, argument lists for processes and the proper writers for JSON and CSV. Checking at the entrance reduces nonsense, limits lengths and enforces formats where they exist, for example article numbers."],
  ["t", "Which limits do you set for an endpoint that accepts JSON, and why?", "The size of the body, checked while reading, because the stated length is a claim. The depth of nesting, since recursive processing would fail. The number of elements in lists, since each may cost a database query. The length of texts and the area of numbers. A total time for the request, not only per read, so nobody can keep a connection open byte by byte. And limits per customer and minute. I look especially at places where the work grows faster than the input and choose tight values there."],
  ["t", "What is hidden in texts that looks harmless?", "Characters can have several spellings, so I normalise to NFC before comparing or storing. Letters from other alphabets look identical, which allows imitation of user names. Characters for the writing direction can make a file ending appear different. Line breaks and control characters separate fields in logs, headers and CSV files. So user names and codes are checked with fullmatch against an allowlist, while real names keep nearly everything except control characters. Every text has a maximum length, and escaping happens at the output."],
  ["t", "What is prompt injection, and how do you deal with it?", "If a language model processes foreign text, commands in it have the same rank as my own instruction, since both are one text for the model. There is no reliable separation as with SQL parameters, and filters do not find every wording. So I assume that the model can be steered. Its answer passes a gate that permits only expected values. It gets no rights beyond those of the person who wrote the text, and no access to secrets. Money, sending and deleting are decided by fixed rules or a person."],
  ["t", "Your library for reading files has a security hole. Which layers help you?", "Quick updates come first, so I need to know which versions run where. I reduce the attack surface by allowing only the formats I need. The reading happens in a separate process or container without network, secrets and write access except for one folder, with limits for memory and time. So a break-in finds nothing worth having. Logs and alarms show crashes of this worker. The result it returns is checked again as foreign input. No single layer has to be perfect, which matters because each one has failed before."],
  ["t", "A colleague suggests removing `<`, `'` and `;` from all input. What do you say?", "That destroys correct data: O’Brien, prices with a comparison sign, code examples. And it does not protect, since other characters are dangerous elsewhere: the equals sign in a spreadsheet, a line break in a header, a backslash or percent sign in other places. It also suggests that everything inside is safe, so escaping gets forgotten. Better is to store the text as it was entered, after normalising and limiting it, and to escape at each output with the tool made for that target. For codes and numbers an allowlist at the entrance is right."],
  ["c", "A calculator that can do no more", "Write `evaluate(text, names)`: calculates formulas with numbers, names from `names`, `+ - * /`, brackets and a minus sign in front. Everything else raises `ValueError`, also: more than 100 characters, unknown names, division by zero, invalid formulas, True/False, texts, powers. Nothing of the text may be executed.", `def evaluate(text, names):
    return eval(text, {"__builtins__": {}}, names)`, `assert evaluate("base * 0.9 + 2", {"base": 10}) == 11
assert evaluate("-(a - 3) / 2", {"a": 7}) == -2
assert evaluate(" 1 + 2 * 3 ", {}) == 7
bad = ["a.__class__", "f(1)", "[1]", "2 ** 9", "x + 1", "1 / 0", "1 +", "", "True + 1", "'a' * 3", "a if a else 1", "a < 2",
       "a[0]", "lambda: 1", "7 // 2", "~a", "(a := 5)", "1+" * 60 + "1", "1j", "__import__('os')"]
for t in bad:
    try: r = evaluate(t, {"a": 1})
    except ValueError: pass
    except Exception as e: assert False, f"{t}: {type(e).__name__} instead of ValueError"
    else: assert False, f"{t} returned {r}"`, `import ast

OPS = {ast.Add: lambda a, b: a + b, ast.Sub: lambda a, b: a - b,
       ast.Mult: lambda a, b: a * b, ast.Div: lambda a, b: a / b}

def evaluate(text, names):
    if len(text) > 100:
        raise ValueError("too long")
    try:
        tree = ast.parse(text.strip(), mode="eval")
    except SyntaxError:
        raise ValueError("not a formula") from None

    def go(node):
        if isinstance(node, ast.Constant) and type(node.value) in (int, float):
            return node.value
        if isinstance(node, ast.Name) and node.id in names:
            return names[node.id]
        if isinstance(node, ast.UnaryOp) and isinstance(node.op, ast.USub):
            return -go(node.operand)
        if isinstance(node, ast.BinOp) and type(node.op) in OPS:
            return OPS[type(node.op)](go(node.left), go(node.right))
        raise ValueError(f"not allowed: {type(node).__name__}")

    try:
        return go(tree.body)
    except (ZeroDivisionError, OverflowError):
        raise ValueError("cannot be calculated") from None`],
  ["c", "A gate for addresses", "Write `check(url, resolve)`. It returns `(ip, host, path)` or raises `ValueError`. Allowed: only `https`, no user name, port missing or 443, a host. `resolve(host)` gives a list of address texts; if the host is itself an address (also in square brackets), `resolve` is not called. All addresses must be public (`is_global`), an empty list is an error. The result is the first address. An empty path becomes `/`. `resolve` may be called at most once.", `from urllib.parse import urlsplit
def check(url, resolve):
    p = urlsplit(url)
    return resolve(p.hostname)[0], p.hostname, p.path`, `calls = []
dns = {"a.example": ["93.184.215.14", "1.1.1.1"], "mix.example": ["8.8.8.8", "10.0.0.5"], "none.example": []}
def resolve(h): calls.append(h); return dns.get(h, [])
assert check("https://a.example/x.jpg", resolve) == ("93.184.215.14", "a.example", "/x.jpg")
assert calls == ["a.example"], "ask exactly once"
assert check("https://A.example:443", resolve) == ("93.184.215.14", "a.example", "/")
calls.clear()
assert check("https://8.8.8.8/a", resolve) == ("8.8.8.8", "8.8.8.8", "/a") and calls == []
assert check("https://[2606:4700::1111]/a", resolve)[0] == "2606:4700::1111"
for bad in ("http://a.example/", "https://mix.example/", "https://none.example/", "https://10.0.0.5/", "https://127.0.0.1/", "https://[::1]/",
            "https://u:p@a.example/", "https://a.example:8443/", "https://a.example:abc/", "https:///x", "ftp://a.example/", "https://169.254.169.254/", "a.example"):
    try: r = check(bad, resolve)
    except ValueError: pass
    else: assert False, f"{bad} gave {r}"`, `from ipaddress import ip_address
from urllib.parse import urlsplit

def check(url, resolve):
    p = urlsplit(url)
    if p.scheme != "https" or p.username is not None or p.port not in (None, 443) or not p.hostname:
        raise ValueError("only https, without user and port")
    try:
        addresses = [ip_address(p.hostname)]
    except ValueError:
        addresses = [ip_address(a) for a in resolve(p.hostname)]
    if not addresses or not all(a.is_global for a in addresses):
        raise ValueError("not a public address")
    return str(addresses[0]), p.hostname, p.path or "/"`],
  ["c", "Read strictly", "Write `strict_loads(raw, limit=1000)` for bytes: `ValueError` if there are more than `limit` bytes, if `NaN`, `Infinity` or `-Infinity` occurs, if an object has the same key twice (at any depth), or if it is not valid JSON. And write `take(data, fields)`: `fields` is a dict `{name: type}`; `data` must be a dict with exactly these keys, each value of exactly this type (True is no int!). It returns the dict, otherwise `ValueError`.", `import json
def strict_loads(raw, limit=1000):
    return json.loads(raw)
def take(data, fields):
    return {k: data[k] for k in fields}`, `assert strict_loads(b'{"a": [1, {"b": null}]}') == {"a": [1, {"b": None}]}
for bad in (b'{"a": NaN}', b'[Infinity]', b'[-Infinity]', b'{"a": 1, "a": 2}', b'[{"x": {"a": 1, "a": 1}}]', b'{"a": ', b'\\xff', b'[' + b'1,' * 600 + b'1]'):
    try: r = strict_loads(bad)
    except ValueError: pass
    else: assert False, bad[:30]
assert strict_loads(b'"NaN"') == "NaN", "as a text it is fine"
assert strict_loads(b'{"a": {"x": 1}, "b": {"x": 1}}')["b"] == {"x": 1}
F = {"sku": str, "qty": int}
assert take({"sku": "X", "qty": 2}, F) == {"sku": "X", "qty": 2}
for bad in ({"sku": "X"}, {"sku": "X", "qty": 2, "admin": True}, {"sku": "X", "qty": True}, {"sku": 5, "qty": 2}, {"sku": "X", "qty": 2.0}, [1], None):
    try: r = take(bad, F)
    except ValueError: pass
    else: assert False, bad`, `import json

def _no_constant(name):
    raise ValueError(f"{name} is not allowed")

def _no_doubles(pairs):
    data = dict(pairs)
    if len(data) != len(pairs):
        raise ValueError("a key twice")
    return data

def strict_loads(raw, limit=1000):
    if len(raw) > limit:
        raise ValueError("too large")
    return json.loads(raw, parse_constant=_no_constant, object_pairs_hook=_no_doubles)

def take(data, fields):
    if not isinstance(data, dict) or data.keys() != fields.keys():
        raise ValueError("wrong fields")
    for name, kind in fields.items():
        if type(data[name]) is not kind:
            raise ValueError(f"{name} has the wrong type")
    return dict(data)`],
],
/* == end safe-input == */
/* == sandboxing == */
'sandboxing': [
  ["m", "What can foreign code do that runs with `exec(code, {})` in your server?", ["Only calculate","Only print","Everything the server process can do","Only change its own variables"], 2, "The namespace is no wall. Files, network and memory of the process are open."],
  ["m", "Studios want to name their pictures in their own way. What do you offer first?", ["A template with a fixed list of fields","`exec` with a time limit","A container per studio","SSH access"], 0, "Code that does not have to run needs no wall."],
  ["m", "Why is a single handed-in function already a way out of an empty namespace?", ["Functions can be printed","Functions are slow","Functions have names","`f.__globals__` leads to all the variables of its module"], 3, "And from there to all modules imported in it."],
  ["m", "What became of Python’s own module `rexec` for restricted execution?", ["It is the basis of WebAssembly","It was switched off and removed because it could not be made safe","It is called `subprocess` today","It is the recommended way"], 1, "Every wall inside the language has turned out to be a curtain."],
  ["m", "What are audit hooks (`sys.addaudithook`) meant for?", ["For locking in foreign code","For speeding up imports","For observing what happens in the process","For encrypting files"], 2, "Their description says expressly that they are no sandbox."],
  ["m", "Are subinterpreters a security border?", ["Yes, since 3.14","Yes, if they have a GIL of their own","Only on Linux","No, they separate variables but live in the same process"], 3, "They have the same rights and the same memory."],
  ["m", "Where does the real border for a guest run?", ["Between the process and the kernel of the operating system","Between two functions","Between two modules","Between two threads"], 0, "For files, network and processes everybody has to ask the kernel."],
  ["m", "Why do you end a guest with `kill` and not with `terminate`?", ["`terminate` does not exist","A guest need not react to a friendly request","`kill` saves memory","`terminate` deletes files"], 1, "On Linux SIGTERM can be ignored, SIGKILL cannot."],
  ["m", "Why do you read at most n bytes of the guest’s output?", ["Because pipes hold only n bytes","Because JSON has a maximum length","Otherwise a loop with `print` fills your own memory","Because the guest gets faster"], 2, "The host is attacked through the output, too."],
  ["m", "What does `python -I` do?", ["It starts the interactive mode","It switches off the network","It ignores exceptions","It ignores the current folder, the environment variables of Python and the user’s packages"], 3, "I stands for isolated. It is a small part and no wall by itself."],
  ["m", "A guest calls `time.sleep(3600)`. Which limit helps?", ["A time limit by the clock, set from outside","`RLIMIT_CPU`","`RLIMIT_AS`","`RLIMIT_FSIZE`"], 0, "Sleeping consumes no CPU time but blocks a place."],
  ["m", "How do you limit the memory of a whole group of processes?", ["With `RLIMIT_AS` in one of them","With `gc.collect()`","With cgroups, for example `docker run --memory`","With `sys.setrecursionlimit`"], 2, "Limits per process do not add up: ten times 500 MB are 5 GB."],
  ["m", "What do you never hand into a container for foreign code?", ["An empty folder","The Docker socket","A limit for memory","A read-only file with the task"], 1, "Whoever has it can start containers as root on the host."],
  ["m", "What is the weak point of every ordinary container?", ["It has no file system","It cannot be stopped","It is always root","It shares the kernel with the host"], 3, "A hole in the kernel goes through all of its limits."],
  ["m", "What does Firecracker do differently from a container?", ["It starts small virtual machines with a kernel of their own","It translates Python into C","It checks the source code beforehand","It encrypts the guest"], 0, "The processor separates them. AWS Lambda runs on it."],
  ["m", "What can a WebAssembly module do at the start?", ["Everything its user can do","Read files but not write them","Calculate in its own memory, and nothing else","Use the network"], 2, "Every ability has to be handed in. You start with nothing and add."],
  ["m", "What does “fuel” mean in a WebAssembly runtime?", ["The amount of memory","A counted number of instructions, after which the guest stops","The number of files","The speed of the processor"], 1, "So an endless loop ends after exactly n instructions."],
  ["m", "Through what do most guests get out of a sandbox in practice?", ["Through errors in the processor","Through guessed passwords","Through long names","Through something that was handed in for convenience"], 3, "Sockets, mounts, tokens, network, functions that are too powerful."],
  ["m", "A guest may look at photos. Who decides which album?", ["The host, who knows for whom the guest was started","The guest by a parameter","The database by itself","The guest, if the name is checked"], 0, "A parameter from the guest would be an open door to foreign albums."],
  ["m", "Why is every room used only once?", ["Because it wears out","Because Docker demands it","So that nothing one guest leaves behind reaches the next one","To save memory"], 2, "Files, changed modules and processes would remain."],
  ["o", `SECRET = "3.10"
def shorten(t): return t[:3]

space = {"__builtins__": {}, "f": shorten}
exec("r = f.__globals__['SECRET']", space)
print(space["r"])`, ["NameError","None","3.10","sho"], 2, "Without builtins, attributes still work, and the function knows its module."],
  ["o", `LIMIT = 5
def helper(): return LIMIT

exec("h.__globals__['LIMIT'] = 999", {"h": helper})
print(LIMIT, helper())`, ["5 5","999 999","5 999","KeyError"], 1, "The guest does not only read, it also changes our variables."],
  ["o", `space = {}
exec("import math\\nx = math.floor(2.7)", space)
print(space["x"], "__builtins__" in space)`, ["2 True","2 False","ImportError","2.7 True"], 0, "An empty dict is no protection: `exec` puts the builtins in by itself."],
  ["o", `code = [("push", 1), ("jump_if", 0)]
fuel, pos, stack = 7, 0, []
while pos < len(code) and fuel:
    fuel -= 1
    op, a = code[pos]; pos += 1
    if op == "push": stack.append(a)
    elif stack.pop(): pos = a
print(fuel, len(stack))`, ["7 0","0 0","1 1","0 1"], 3, "Seven steps: push and jump alternate, and the last one is a push."],
  ["o", `memory = [0] * 4
def load(i):
    if not 0 <= i < len(memory): return "trap"
    return memory[i]

print(load(3), load(4), load(-1))`, ["0 trap 0","0 trap trap","0 0 0","trap trap trap"], 1, "Python itself would accept -1. The machine has to check both borders."],
  ["o", `import json
def host(line, owner="anna"):
    ask = json.loads(line)
    return {"photos": f"album of {owner}"}.get(ask["do"], "refused")

print(host('{"do": "photos", "album": "tom"}'), "|", host('{"do": "delete"}'))`, ["album of tom | refused","album of anna | None","album of anna | refused","refused | refused"], 2, "The host ignores the wish for another album and knows only one ability."],
  ["o", `fields = {"date": "0612", "customer": "anna"}
text = "{date}_{customer}_{secret}"
for k, v in fields.items(): text = text.replace("{" + k + "}", v)
print(text, "{" in text)`, ["0612_anna_{secret} True","0612_anna_ False","KeyError","{date}_{customer}_{secret} True"], 0, "What remains in braces is an unknown field, so it can be refused."],
  ["o", `class Album:
    key = "invented"
    def __init__(self): self.title = "June"

print("{a.title} {a.key}".format(a=Album()))`, ["June {a.key}","AttributeError","{a.title} {a.key}","June invented"], 3, "`str.format` with foreign text can read attributes. So do not hand objects to foreign templates."],
  ["o", `out = b'{"name": "../../etc/x"}'
import json
name = json.loads(out)["name"]
print(len(name) <= 60, all(c.isalnum() or c in "-_" for c in name))`, ["True True","True False","False False","False True"], 1, "Points and slashes are not permitted. The result of the guest is foreign input."],
  ["o", `env = {"PATH": "/bin", "LAB_KEY": "x", "SYSTEMROOT": "C:"}
room = {k: v for k, v in env.items() if k == "SYSTEMROOT"}
print(room, "LAB_KEY" in env)`, ["{} True","{'PATH': '/bin'} True","{'SYSTEMROOT': 'C:'} True","{'SYSTEMROOT': 'C:'} False"], 2, "An allowlist for the environment: only what the start really needs."],
  ["o", `need = ["--network none", "--read-only", "--memory"]
cmd = "docker run --rm --read-only -v /var/run/docker.sock:/s image"
print([n for n in need if n not in cmd], "docker.sock" in cmd)`, ["['--network none', '--memory'] True","[] True","['--read-only'] False","['--network none', '--read-only', '--memory'] True"], 0, "Two walls are missing, and one door leads to the host."],
  ["o", `limits = {"seconds": 1, "bytes": 10}
def judge(seconds, out):
    if seconds > limits["seconds"]: return "slow"
    if len(out) > limits["bytes"]: return "much"
    return "ok"
print(judge(0.1, "x" * 10), judge(0.1, "x" * 11), judge(9, "x" * 99))`, ["much much slow","ok much much","ok ok slow","ok much slow"], 3, "Exactly ten are permitted. With the last one, the time is checked first."],
  ["t", "A product manager wants customers to write small Python functions that your server executes. How do you answer?", "I first ask what customers want to achieve. Often a template with fixed fields, a choice of variants or a small expression language is enough, and no foreign code runs at all. Another way is that customers run their code themselves and use our interface. If it really has to be code, it needs a wall outside of Python: at least a tight container, for strangers a small virtual machine or a rented service without rights. Only copies of data go in, the result is checked as foreign input, and the effort for operation belongs in the decision."],
  ["t", "Why can Python code not be locked in by Python itself?", "Python lets everything be inspected and changed. A function leads to the global variables of its module, an object to its class and to other classes, an exception to the calls on the stack. So any object I hand in is a way out, and lists of forbidden words miss other spellings. Python’s own attempt, rexec, was given up. Audit hooks observe, and subinterpreters share the process. The real border lies between the process and the operating system, because for files, network and other processes the kernel has to be asked."],
  ["t", "Describe how you run a guest in a process of its own.", "I start python with -I in an empty temporary folder and with an environment that contains nothing but what the start needs. Data go in as JSON through stdin and come back through stdout, never by pickle. A clock from outside kills the process and its children after a short time. I read at most a fixed number of bytes of output. On Linux limits for memory, CPU and files are added. The result is checked like foreign input. This protects against errors and carelessness, but the process can still read files of its user and use the network."],
  ["t", "Which options make a container suitable for foreign code?", "No network, a read-only file system with a small temporary folder, a user without rights, all capabilities removed, no new privileges, and limits for memory, processors and number of processes. In addition a time limit from outside and a small image without tools. Each run gets a fresh container that is deleted afterwards. The Docker socket, home folders, tokens and the privileged mode are never handed in. What remains is the shared kernel, so for code from strangers I add gVisor or use small virtual machines."],
  ["t", "Compare containers, gVisor, small virtual machines and WebAssembly as walls.", "Containers are processes with a limited view and limited rights; they start quickly but share the kernel with the host. gVisor puts a kernel of its own in between, which costs speed with files but shrinks the surface. Small virtual machines such as Firecracker give each guest its own kernel, separated by the processor, and start in a fraction of a second. WebAssembly starts with no abilities at all and in milliseconds; it is good for small tasks, though Python in it is slower and lacks many packages. The more unknown the author, the thicker the wall."],
  ["t", "What does “capability” mean when you design a sandbox?", "A guest gets no general access that is restricted afterwards but a short list of concrete abilities, each a small function of the host. Whatever is not on the list does not exist for the guest. The host decides on whose behalf it acts, so the owner is never a parameter from the guest. Each ability has checked arguments and a limit on calls, and is logged. This can be reviewed and tested, because the list is finite. The same principle suits tools for language models: list what they can do instead of forbidding things in words."],
  ["t", "What goes wrong most often in sandboxes, and how do you test for it?", "Usually the wall holds and the door is open: a mounted folder, the Docker socket, a token in the environment, the network, the metadata address of the cloud, or a bridge between languages such as the js module of Pyodide on a server. I keep a list of everything that goes in and ask what the worst guest does with it. Then I write guests that try to get out: read files, open connections, start processes, consume memory, print without end. These tests run with every change of the image or of the settings."],
  ["t", "How do you handle code that a language model has written?", "I treat it like code from a stranger, because the model can be steered by foreign text it has read, and because it makes mistakes. It runs in a fresh room with a kernel of its own, or a rented equivalent, without secrets, with limits for time, memory and output. Network is off or limited to an allowlist. Files it needs are copied in. The result is checked before anything is done with it, and changes to real systems need fixed rules or the consent of a person. Everything executed is logged so that it can be examined."],
  ["t", "What is the difference between CPU time, clock time and fuel as limits?", "CPU time counts how long the processor worked for the process; a sleeping or waiting guest consumes none, so it would block a place for ever. Clock time is measured from outside and also catches waiting, but it depends on how busy the computer is, so the same recipe may pass once and fail another time. Fuel counts instructions in a runtime such as WebAssembly and gives the same result every time, which makes it suitable for fair and repeatable limits. In practice I combine fuel or CPU time with a clock from outside."],
  ["t", "A recipe from the sandbox returns a file name. Which steps follow?", "The answer was limited in size while reading. I parse it as JSON and refuse anything that is not exactly the expected structure. The name must be a text of limited length and consist only of permitted characters, checked with an allowlist, so path parts such as two dots and slashes are impossible. Two recipes may return the same name, so I handle collisions. If the check fails, a default name is used and the customer is informed. When displayed on a page the name is escaped as usual. The sandbox protects the server, not my later use of the result."],
  ["c", "A template instead of code", "Write `render(template, fields, limit=60)`: replaces `{name}` by `str(fields[name])` and `{name:4}` by the number filled with zeros to 4 digits (only for int, 1 to 9 digits). Unknown fields, attributes (`{a.b}`), indexes, single braces and empty braces raise `ValueError`, also a result longer than `limit`. The values are inserted as they are and not evaluated again, even if they contain braces.", `def render(template, fields, limit=60):
    return template.format(**fields)`, `F = {"customer": "anna", "number": 81, "date": "2027-06-12"}
assert render("{date}_{customer}_{number:4}", F) == "2027-06-12_anna_0081"
assert render("plain", F) == "plain" and render("{number}", F) == "81"
assert render("{customer}{customer}", F) == "annaanna"
assert render("{customer}", {"customer": "{number}"}) == "{number}", "do not evaluate again"
for bad in ("{secret}", "{customer.__class__}", "{customer[0]}", "{", "}", "{}", "{customer", "{customer:4}", "{number:99}", "{number:x}", "{{customer}}", "x" * 61, "{number!r}"):
    try: r = render(bad, F)
    except ValueError: pass
    except Exception as e: assert False, f"{bad}: {type(e).__name__}"
    else: assert False, f"{bad} gave {r}"`, `import re

FIELD = re.compile(r"\\{([a-z_]+)(?::([1-9]))?\\}")

def render(template, fields, limit=60):
    rest = FIELD.sub("", template)
    if "{" in rest or "}" in rest:
        raise ValueError("not a valid template")

    def one(match):
        name, width = match.groups()
        if name not in fields:
            raise ValueError(f"unknown field {name}")
        value = fields[name]
        if width is None:
            return str(value)
        if type(value) is not int:
            raise ValueError(f"{name} is not a number")
        return f"{value:0{width}d}"

    result = FIELD.sub(one, template)
    if len(result) > limit:
        raise ValueError("too long")
    return result`],
  ["c", "A machine with fuel", "Write `run(code, abilities, fuel)`. `code` is a list of tuples: `(\"push\", v)`, `(\"add\",)`, `(\"sub\",)`, `(\"jump_if\", target)` (takes a value from the stack, jumps if it is not 0), `(\"call\", name)` (takes a value, puts back `abilities[name](value)`). Each instruction costs 1 fuel, also the last one. Return `(top value or None, remaining fuel)`. `RuntimeError` for: fuel used up while instructions remain, unknown instruction, unknown ability, empty stack, a jump target outside of 0…len(code).", `def run(code, abilities, fuel):
    stack = []
    for op, *a in code:
        if op == "push": stack.append(a[0])
        if op == "add": stack.append(stack.pop() + stack.pop())
    return stack[-1], fuel - len(code)`, `A = {"double": lambda x: 2 * x}
assert run([("push", 2), ("push", 3), ("add",)], A, 10) == (5, 7)
assert run([("push", 7), ("push", 3), ("sub",)], A, 3) == (4, 0), "exactly enough"
assert run([("push", 4), ("call", "double")], A, 9) == (8, 7)
assert run([], A, 5) == (None, 5)
count = [("push", 3), ("push", 1), ("sub",), ("push", 0), ("add",), ("push", 1)]
assert run(count, A, 6)[0] == 1
assert run([("push", 1), ("jump_if", 3), ("push", 99), ("push", 5)], A, 9) == (5, 6), "jumped over 99"
assert run([("push", 5), ("push", 1), ("jump_if", 3)], A, 9) == (5, 6), "to the end is fine"
for bad, fuel in (([("push", 1), ("jump_if", 0)], 1000), ([("push", 1), ("push", 1)], 1), ([("open", "x")], 9), ([("push", 1), ("call", "open")], 9),
                  ([("add",)], 9), ([("push", 1), ("add",)], 9), ([("push", 1), ("jump_if", 7)], 9), ([("push", 1), ("jump_if", -1)], 9)):
    try: r = run(bad, A, fuel)
    except RuntimeError: pass
    except Exception as e: assert False, f"{bad}: {type(e).__name__}"
    else: assert False, f"{bad} gave {r}"`, `def run(code, abilities, fuel):
    stack, pos = [], 0

    def pop():
        if not stack:
            raise RuntimeError("the stack is empty")
        return stack.pop()

    while pos < len(code):
        if fuel <= 0:
            raise RuntimeError("fuel used up")
        fuel -= 1
        op, *args = code[pos]
        pos += 1
        if op == "push":
            stack.append(args[0])
        elif op == "add":
            b, a = pop(), pop()
            stack.append(a + b)
        elif op == "sub":
            b, a = pop(), pop()
            stack.append(a - b)
        elif op == "jump_if":
            if pop():
                if not 0 <= args[0] <= len(code):
                    raise RuntimeError("jump to nowhere")
                pos = args[0]
        elif op == "call":
            if args[0] not in abilities:
                raise RuntimeError(f"no ability {args[0]}")
            stack.append(abilities[args[0]](pop()))
        else:
            raise RuntimeError(f"unknown instruction {op}")
    return (stack[-1] if stack else None), fuel`],
  ["c", "The door", "Write the class `Door(owner, abilities, max_calls)`. `abilities` is a dict `{name: function(owner, **arguments)}`. `ask(line)` gets a JSON text such as `{\"do\": \"photos\", \"with\": {\"page\": 1}}` and always returns a dict: `{\"ok\": result}` or `{\"refused\": reason}` (reason: any text), and never raises. Refuse: nonsense, unknown abilities, an argument called `owner`, an exception in the function, and everything after `max_calls` questions (refused ones count too). `log` is a list of `(name or None, True/False)` for each question.", `import json
class Door:
    def __init__(self, owner, abilities, max_calls):
        self.owner, self.abilities, self.max_calls, self.log = owner, abilities, max_calls, []
    def ask(self, line):
        q = json.loads(line)
        return {"ok": self.abilities[q["do"]](self.owner, **q["with"])}`, `import json
albums = {"anna": ["a1", "a2"], "tom": ["t1"]}
def photos(owner, page=0): return albums[owner][page:page + 1]
d = Door("anna", {"photos": photos}, 9)
assert d.ask('{"do": "photos", "with": {"page": 1}}') == {"ok": ["a2"]}
assert d.ask('{"do": "photos"}') == {"ok": ["a1"]}, "with may be missing"
for bad in ('{"do": "photos", "with": {"owner": "tom"}}', '{"do": "delete"}', "nonsense", "[1]", '{"do": ["photos"]}', '{"do": "photos", "with": {"page": "x"}}', '{"do": "photos", "with": 5}'):
    r = d.ask(bad)
    assert set(r) == {"refused"} and isinstance(r["refused"], str), (bad, r)
assert len(d.log) == 9 and d.log[0] == ("photos", True) and d.log[3] == ("delete", False) and d.log[4] == (None, False), d.log
assert "refused" in d.ask('{"do": "photos"}'), "the tenth question"
assert len(d.log) == 10
e = Door("tom", {"photos": photos}, 1)
assert e.ask('{"do": "photos"}') == {"ok": ["t1"]} and "refused" in e.ask('{"do": "photos"}')`, `import json

class Door:
    def __init__(self, owner, abilities, max_calls):
        self.owner, self.abilities, self.max_calls = owner, abilities, max_calls
        self.log = []

    def ask(self, line):
        name, answer = self._answer(line)
        self.log.append((name, "ok" in answer))
        return answer

    def _answer(self, line):
        name = None
        if len(self.log) >= self.max_calls:
            return name, {"refused": "too many questions"}
        try:
            question = json.loads(line)
            name = question["do"]
            if not isinstance(name, str):
                return None, {"refused": "not understood"}
            args = question.get("with", {})
            if name not in self.abilities:
                return name, {"refused": "no such ability"}
            if not isinstance(args, dict) or "owner" in args:
                return name, {"refused": "arguments"}
            return name, {"ok": self.abilities[name](self.owner, **args)}
        except Exception:
            return name, {"refused": "not possible"}`],
],
/* == end sandboxing == */
/* == security-scanning-python == */
'security-scanning-python': [
  ["m", "Which mistake does no scanner of source code find?", ["`eval` with foreign text","`verify=False` in a request","A customer sees the invoice of another because the owner is not checked","`shell=True` with an f-string"], 2, "The code is formally perfect. Whose invoice it is, no pattern can know."],
  ["m", "What does SCA do?", ["It compares the packages you use with lists of known holes","It attacks the running application","It reads your source code for patterns","It throws random input at functions"], 0, "`pip-audit` is an example. It says nothing about your own code."],
  ["m", "What is DAST?", ["An analysis of the syntax tree","A list of licences","A kind of encryption","An attack from outside on the running application"], 3, "It sees missing headers and open pages but not the line at fault."],
  ["m", "Why does Bandit not stumble over `# eval(x)` in a comment?", ["It ignores the word eval","It visits the syntax tree, and comments are not in it","It executes the code","It asks a language model"], 1, "The same is true of texts in quotation marks."],
  ["m", "What is the difference between severity and confidence in Bandit?", ["There is none","Severity is the number of the rule","Severity: how bad would it be. Confidence: how sure is the test","Confidence counts the lines"], 2, "With both you can set the threshold from which a finding counts."],
  ["m", "Bandit reports nothing. What does this mean?", ["None of the known patterns was recognised, nothing more","The application is safe","The code was not read","There are no packages with holes"], 0, "`run(cmd, **options)` with shell in the dict is not found, for example."],
  ["m", "What is a sink in taint analysis?", ["The place where input comes in","A function that makes values harmless","A file with exceptions","The dangerous place at which a foreign value must not arrive"], 3, "Such as `execute` or a shell. The source is where the value comes in."],
  ["m", "What does `int(request.args[\"id\"])` do in a taint analysis?", ["It is a source only","It is a sanitizer: after it, the value can no longer contain a command","It is a sink","Nothing"], 1, "A whole number cannot contain SQL."],
  ["m", "What makes a rule of your own a good one?", ["It finds as much as possible","It has a long name","Its message says what to do instead, and it has two examples as a test","It applies to all languages"], 2, "One example that must be found, one that must not."],
  ["m", "Your first scan reports 400 findings. What is the best start?", ["A baseline, so that from now on only new findings block","Everything blocks until 400 are repaired","Switch the scanner off","Put `# nosec` into 400 lines"], 0, "The old ones are then worked off by risk."],
  ["m", "What is wrong with a bare `# nosec`?", ["It is a syntax error","It makes the program slower","It applies to the whole file","It switches off all rules in this line, also future findings, and gives no reason"], 3, "Better: `# nosec B602 - fixed command, no input`."],
  ["m", "Which question about a hole in a package comes before the CVSS?", ["How long is its description?","Is it being exploited, and is it reachable in our case?","Who found it?","In which language is the package written?"], 1, "The CVSS only says how bad it could be somewhere."],
  ["m", "What does the KEV list of CISA contain?", ["All packages on PyPI","Passwords that are used often","Holes that are being used in real attacks","Rules for Semgrep"], 2, "An entry there moves a reachable hole to the top."],
  ["m", "An exception for a hole in a package needs above all …", ["a reason and a date on which it ends","the signature of a lawyer","a new CVE number","a colour"], 0, "Without a date it is for ever, although the reason disappears."],
  ["m", "Why does fuzzing change genuine examples and not use pure chance?", ["Chance is forbidden","Genuine examples are shorter","So that nothing is found","Pure chance fails at the first check and never gets inside"], 3, "Input that is almost right reaches the deeper branches."],
  ["m", "Which statement suits a fuzzing test of a parser?", ["The result is always 20","For any input, the result is a valid value or `Refused`, never another exception","The input is always valid","The parser is never called"], 1, "It has to hold for all inputs, without knowing the right result."],
  ["m", "What is a trust border in a threat model?", ["The border between two countries","A line between two classes","A place where data change from somebody else’s responsibility to ours","The end of a contract"], 2, "Arrows across it are looked at first."],
  ["m", "What does the I in STRIDE stand for?", ["Information disclosure: somebody sees what is not theirs","Injection of SQL","Installation of software","Integrity of the disk"], 0, "With the invoices, this question would have led to the hole."],
  ["m", "What should come out of an hour of threat modelling?", ["A document of 40 pages","A new password","A list of people to blame","Tickets and tests, for example “Tom cannot see Anna’s invoice”"], 3, "What is only in a document is not repaired."],
  ["m", "What is `/.well-known/security.txt` good for?", ["It blocks search engines","It says to whom a finder can report a hole","It contains the keys of the server","It lists the findings of Bandit"], 1, "Without it the honest finder does not know where to turn."],
  ["o", `import ast
code = 'x = "eval(1)"  # eval(2)\\ny = eval("3")'
calls = [n.lineno for n in ast.walk(ast.parse(code)) if isinstance(n, ast.Call) and n.func.id == "eval"]
print(calls, code.count("eval"))`, ["[1, 2] 3","[1, 1, 2] 3","[2] 3","[2] 1"], 2, "The text contains the word three times, but there is only one call."],
  ["o", `import ast
def shell(code):
    call = ast.parse(code).body[0].value
    return any(k.arg == "shell" and k.value.value is True for k in call.keywords if k.arg)

print(shell("run(c, shell=True)"), shell("run(c, shell=False)"), shell("run(c, **o)"))`, ["True False False","True True False","True False True","False False False"], 0, "In `**o` there may be shell=True as well, but the test does not see it."],
  ["o", `baseline = {("B602", "run(cmd, shell=True)")}
now = {("B602", "run(cmd, shell=True)"), ("B307", "eval(text)")}
new = now - baseline
print(sorted(new), "red" if new else "green")`, ["[] green","[('B602', 'run(cmd, shell=True)')] red","[('B307', 'eval(text)'), ('B602', 'run(cmd, shell=True)')] red","[('B307', 'eval(text)')] red"], 3, "Old findings are known. Only the new one blocks."],
  ["o", `def active(line, rule):
    code, found, note = line.partition("# nosec")
    return not (found and (rule in note or not note.strip()))

print(active("run(c)  # nosec B602 - fixed", "B602"), active("run(c)  # nosec B602 - fixed", "B608"), active("run(c)  # nosec", "B608"))`, ["False False False","False True False","True True True","False True True"], 1, "With a number, only this rule is silent. A bare one silences all of them."],
  ["o", `colour = {"name"}
for target, used in [("sql", {"name"}), ("n", {"id"}), ("name", set()), ("q", {"name"})]:
    if used & colour: colour.add(target)
    else: colour.discard(target)
print(sorted(colour))`, ["['name', 'q', 'sql']","['q', 'sql']","['sql']","[]"], 2, "`name` is overwritten with something harmless, so `q` gets no colour any more."],
  ["o", `holes = [("tests", 9.8, False), ("images", 7.5, True), ("pdf", 8.1, False)]
order = sorted(holes, key=lambda h: (not h[2], -h[1]))
print([h[0] for h in order])`, ["['images', 'tests', 'pdf']","['tests', 'pdf', 'images']","['pdf', 'tests', 'images']","['images', 'pdf', 'tests']"], 0, "The exploited one first, since False sorts before True. After that by CVSS."],
  ["o", `from datetime import date
until = {"A": date(2027, 3, 1), "B": date(2026, 11, 30)}
today = date(2027, 1, 15)
print([n for n in ("A", "B", "C") if n not in until or today > until[n]])`, ["['C']","['A', 'C']","['B']","['B', 'C']"], 3, "B has expired and C has never been excepted. A is still valid."],
  ["o", `def parse(t):
    a, b = t.split(":")
    return int(b)

for t in ("x:5", "x:", "x"):
    try: print(parse(t), end=" ")
    except Exception as e: print(type(e).__name__, end=" ")`, ["5 0 IndexError","5 ValueError ValueError","5 ValueError TypeError","5 None ValueError"], 1, "`int(\"\")` and the unpacking of too few values both raise a ValueError."],
  ["o", `def breaks(t): return "::" in t
t = "V1::frames"
i = 0
while i < len(t):
    shorter = t[:i] + t[i + 1:]
    if breaks(shorter): t = shorter
    else: i += 1
print(t)`, ["V1::frames","V1::","::",":"], 2, "Shrinking leaves out everything that is not needed for the break."],
  ["o", `zone = {"browser": "out", "api": "in", "db": "in", "bank": "out"}
arrows = [("browser", "api"), ("api", "db"), ("bank", "api"), ("api", "bank")]
print(sum(zone[a] != zone[b] for a, b in arrows))`, ["3","4","2","1"], 0, "Only the arrow between api and db stays inside."],
  ["o", `invoices = {7001: "anna", 7002: "tom"}
def get(user, n): return 200 if invoices.get(n) == user else 404

print(get("anna", 7001), get("anna", 7002), get("anna", 9999))`, ["200 403 404","200 200 404","200 404 500","200 404 404"], 3, "The same answer for “foreign” and “does not exist”, so nobody learns which numbers exist."],
  ["o", `STRIDE = "STRIDE"
answered = {"S", "T", "D"}
print([c for c in STRIDE if c not in answered], len(set(STRIDE)))`, ["['R', 'I', 'E'] 5","['R', 'I', 'E'] 6","['I', 'R', 'E'] 6","['E', 'I', 'R'] 5"], 1, "Three questions are still open, in the order of the word. All six letters differ."],
  ["t", "Which kinds of security scanners do you know, and what does each one miss?", "Static analysis such as Bandit, Semgrep or CodeQL reads the source code and finds dangerous calls and paths, but not wrong permissions. Composition analysis such as pip-audit compares packages with known holes and says nothing about my own code. Dynamic analysis attacks the running application and sees headers and open pages but not the line at fault. Fuzzing finds crashes in parsers but not wrong answers that look valid. Search for secrets covers keys in the history. None of them understands who may do what, so tests with two customers and a threat model are needed."],
  ["t", "How do you introduce a security scanner into an old project?", "I begin with one tool that is easy to run and save the present findings as a baseline. From that day only new findings block a change, so the pipeline is green and nothing gets worse. Rules that make no sense for us are switched off, with a reason in the configuration. The old findings are sorted by risk, and a few are repaired each week. Exceptions carry the number of the rule and an explanation. I watch how many alarms are wrong, because a tool that is often wrong will be ignored by the team."],
  ["t", "Explain taint analysis with an example.", "The analysis marks values that come from outside, for example a request parameter, and follows them through assignments and texts. If a marked value arrives at a dangerous place, such as a query built as a text, that is reported together with the path. A conversion such as int removes the mark, as the value can no longer contain a command. A query with parameters is not reported, since the value goes into another argument. The limits are paths through databases, queues or dynamic calls, and free tools often follow only within one function."],
  ["t", "After an incident, how do you make sure that the same mistake does not come back?", "I repair the place, then search for the same pattern in the whole code, because it usually exists several times. Next I change the design if possible, so that the wrong way no longer exists, for example a method that always needs the customer. Then I write a rule for the scanner with a message naming the right way, plus one example that must be found and one that must not. A normal test covers the concrete case. Finally the incident is described without blame, so that others learn from it."],
  ["t", "A hole with CVSS 9.8 is reported in one of your packages. What do you do?", "I first look at where the package runs and whether the affected function is reached with foreign input. Then I check whether the hole is already being exploited, with the KEV list and the EPSS value, and whether a repaired version exists. If the update is small, I simply install it after the tests, as this is quicker than any discussion. If it is reachable and exploited, that happens today, also outside the normal rhythm. If it is not reachable, I note an exception with a reason and an end date. Without a fix, I switch the function off or isolate it."],
  ["t", "What is fuzzing, and when is it worthwhile in Python?", "Fuzzing calls a function with very many generated inputs and checks a statement that has to hold for all of them. It is worthwhile for everything that reads foreign data: parsers, decoders, file formats, protocols. Inputs are made by changing genuine examples slightly, since purely random ones are refused at once. The statement may be that only a valid value or the intended exception comes out, or that writing and reading are inverse. Hypothesis shrinks a failing example, and Atheris uses coverage to reach more branches. Each found input becomes a permanent test."],
  ["t", "Describe an hour of threat modelling.", "Three people meet before a new feature is built. We draw programs, stores and the data flowing between them, then the borders at which data come from somebody we do not control. For each arrow across a border we ask the six STRIDE questions: pretending, changing, denying, reading, stopping, gaining rights. Possible problems are written down first and judged afterwards by probability and damage. For the serious ones we decide to prevent, reduce, hand over or accept, with a name. The result is a handful of tickets and tests, and after building we ask whether it was enough."],
  ["t", "How do you test permissions systematically?", "I create two customers and let one of them try to reach everything that belongs to the other, for every endpoint, automatically taken from the list of routes. The expected answer is 404, the same as for something that does not exist. In addition there are tests for each role and for users who are not logged in. A test fails when a new endpoint is missing from the list, so nobody can forget it. In the code itself, access goes through functions that demand the customer, which makes the wrong way hard to write."],
  ["t", "When should a security finding block a release, and when not?", "It blocks if it is new, serious and the tool is reliable: a key in the code, a dangerous call with foreign input, a missing check of the owner, or an exploited hole that we can reach. Old findings, style questions and holes in test tools do not block but get a ticket with a date. The rule is fixed beforehand, so that nobody has to argue on a Friday evening. An exception is possible, but it has a reason, a responsible person and an end. If people regularly walk around the gate, I change the rule."],
  ["t", "A stranger writes that they found a hole in your application. What happens next?", "Ideally they found our address in security.txt, and somebody confirms the receipt within a day, friendly and without threats. We reproduce the hole with test data and judge how serious it is. If data are affected, we contain it at once, for example by switching the function off, and check the logs to see whether it was used. Then we repair it, search for the same pattern elsewhere and inform those concerned as the law demands. The finder hears when it is solved and is thanked. The incident leads to a rule and a test."],
  ["c", "A small scanner", "Write `scan(source, forbidden)`: `forbidden` is a dict `{name: rule}`, for instance `{\"eval\": \"B307\", \"pickle.loads\": \"B301\"}`. Return the sorted list of `(line, rule)` for all calls of these names. Take imports into account: `import pickle as p; p.loads(x)` and `from pickle import loads as l; l(x)` are `pickle.loads`. Lines with `# nosec RULE` are left out for exactly this rule, a bare `# nosec` leaves out nothing. Text in strings and comments does not count.", `def scan(source, forbidden):
    return sorted((n, rule) for n, line in enumerate(source.splitlines(), 1)
                  for name, rule in forbidden.items() if name in line)`, `F = {"eval": "B307", "pickle.loads": "B301", "os.system": "B605"}
assert scan("x = eval(t)\\n# eval(t)\\ny = 'eval(t)'", F) == [(1, "B307")]
assert scan("import pickle\\npickle.loads(b)", F) == [(2, "B301")]
assert scan("import pickle as p\\np.loads(b)\\np.dumps(b)", F) == [(2, "B301")]
assert scan("from pickle import loads\\nloads(b)", F) == [(2, "B301")]
assert scan("from pickle import loads as l, dumps\\nl(b)\\ndumps(b)", F) == [(2, "B301")]
assert scan("import json as pickle\\npickle.loads(b)", F) == [], "this is json"
assert scan("eval(a)  # nosec B307 - fixed\\neval(b)  # nosec\\neval(c)  # nosec B301", F) == [(2, "B307"), (3, "B307")]
assert scan("import os\\ndef f():\\n    return [os.system(c) for c in eval(x)]", F) == [(3, "B307"), (3, "B605")]
assert scan("a.b().c(eval)\\nevaluate(1)\\n(lambda: 1)()", F) == []`, `import ast

def scan(source, forbidden):
    tree, lines = ast.parse(source), source.splitlines()
    names = {}
    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            for a in node.names:
                if a.asname:
                    names[a.asname] = a.name
        elif isinstance(node, ast.ImportFrom):
            for a in node.names:
                names[a.asname or a.name] = f"{node.module}.{a.name}"

    def full(node):
        if isinstance(node, ast.Name):
            return names.get(node.id, node.id)
        if isinstance(node, ast.Attribute):
            return f"{full(node.value)}.{node.attr}"
        return "?"

    found = []
    for node in ast.walk(tree):
        if isinstance(node, ast.Call):
            rule = forbidden.get(full(node.func))
            note = lines[node.lineno - 1].partition("# nosec")[2]
            if rule and rule not in note.split():
                found.append((node.lineno, rule))
    return sorted(found)`],
  ["c", "The nightly gate", "Write `gate(found, exceptions, today)`. `found` is a list of dicts with `id`, `cvss`, `exploited`, `reachable`; `exceptions` is `{id: (until, reason)}`, with `until` a `date`. An exception is valid up to and including `until` and only with a non-empty reason, and never for a hole that is both exploited and reachable. Return `(blocking, notes)`: `blocking` is the list of ids that block (reachable and (exploited or CVSS ≥ 7)) without a valid exception, exploited ones first, then falling CVSS, then id. `notes` is the sorted list of ids of exceptions that no longer match any hole found.", `def gate(found, exceptions, today):
    return [h["id"] for h in found if h["cvss"] >= 7 and h["id"] not in exceptions], []`, `from datetime import date
T = date(2027, 1, 15)
def hole(id, cvss, exploited=False, reachable=True): return {"id": id, "cvss": cvss, "exploited": exploited, "reachable": reachable}
assert gate([hole("A", 8), hole("B", 5), hole("C", 9.8, reachable=False)], {}, T) == (["A"], [])
assert gate([hole("A", 7), hole("B", 9), hole("C", 4, True), hole("D", 9)], {}, T) == (["C", "B", "D", "A"], [])
ok = {"A": (date(2027, 1, 15), "function not used")}
assert gate([hole("A", 8)], ok, T) == ([], []), "valid on the last day too"
assert gate([hole("A", 8)], ok, date(2027, 1, 16)) == (["A"], [])
assert gate([hole("A", 8)], {"A": (date(2028, 1, 1), " ")}, T) == (["A"], []), "no reason"
assert gate([hole("A", 8, True)], ok, T) == (["A"], []), "exploited and reachable: no exception"
assert gate([hole("A", 6)], {"Z": (T, "x"), "Y": (T, "x"), "A": (T, "x")}, T) == ([], ["Y", "Z"])`, `def gate(found, exceptions, today):
    def excepted(hole):
        until, reason = exceptions.get(hole["id"], (None, ""))
        if hole["exploited"] and hole["reachable"]:
            return False
        return until is not None and today <= until and bool(reason.strip())

    blocking = [h for h in found
                if h["reachable"] and (h["exploited"] or h["cvss"] >= 7) and not excepted(h)]
    blocking.sort(key=lambda h: (not h["exploited"], -h["cvss"], h["id"]))
    known = {h["id"] for h in found}
    return [h["id"] for h in blocking], sorted(i for i in exceptions if i not in known)`],
  ["c", "Two customers for every endpoint", "Write `leaks(routes, call, things)`. `routes` is a list of paths such as `\"/invoice/{invoice}\"` (with at most one placeholder), `things` is a dict `{(kind, id): owner}`, `call(user, path)` returns `(status, body)`. For each route with a placeholder, each thing of this kind and each *other* owner, call the path with the id inserted. Return the sorted list of `(path, user)` for which the answer is not 404. A route whose kind does not occur in `things` raises `ValueError`, since it would otherwise remain untested. Routes without a placeholder are skipped.", `def leaks(routes, call, things):
    result = []
    for route in routes:
        for (kind, id), owner in things.items():
            path = route.replace("{" + kind + "}", str(id))
            if call(owner, path)[0] == 200: result.append((path, owner))
    return result`, `things = {("invoice", 1): "anna", ("invoice", 2): "tom", ("album", 5): "anna"}
asked = []
def call(user, path):
    asked.append((user, path))
    _, kind, id = path.split("/")[:3]
    if kind == "invoice": return 200, "invoice"
    return (200, "x") if things.get((kind, int(id))) == user else (404, "")
assert leaks(["/invoice/{invoice}", "/album/{album}/photos", "/health"], call, things) == [("/invoice/1", "tom"), ("/invoice/2", "anna")]
assert ("tom", "/album/5/photos") in asked and ("anna", "/invoice/1") not in asked, "only foreign things"
assert all(path != "/health" for _, path in asked)
assert leaks(["/album/{album}"], lambda u, p: (403, ""), things) == [("/album/5", "tom")], "403 betrays that it exists"
assert leaks(["/album/{album}"], lambda u, p: (404, ""), things) == []
try: leaks(["/voucher/{voucher}"], call, things)
except ValueError: pass
else: assert False, "an endpoint without test data"`, `import re

def leaks(routes, call, things):
    users = set(things.values())
    result = []
    for route in routes:
        match = re.search(r"\\{(\\w+)\\}", route)
        if match is None:
            continue
        mine = [(id, owner) for (kind, id), owner in things.items() if kind == match[1]]
        if not mine:
            raise ValueError(f"no test data for {route}")
        for id, owner in mine:
            path = route.replace(match[0], str(id))
            for user in users - {owner}:
                if call(user, path)[0] != 404:
                    result.append((path, user))
    return sorted(result)`],
],
/* == end security-scanning-python == */
};
