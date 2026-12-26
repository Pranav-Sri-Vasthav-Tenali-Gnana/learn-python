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
};
