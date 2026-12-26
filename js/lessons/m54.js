import { lesson } from '../mk.js';

export default {
/* == cryptography-python == */
'cryptography-python': lesson({
  min: 38,
  learn: ["Choose the right tool: hash, MAC, encryption, signature","Encrypt with Fernet and with AES-GCM, and know what a nonce is","Notice tampering before you use the data","Make keys from passwords and from other keys","Sign with Ed25519 and check signatures","Say what quantum computers change and what to do about it today"],
  met: ["Input", "Operation", "Result"],
  boxes: [["data","The data","folder","private photos and letters"],["key","The key","key","32 random bytes"],["safe","Encrypted","shield","unreadable and protected against changes"],["sign","Signed","pen","anybody can check it"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "A lost disk", h: "Who can read the backup now?", 
      p: ["The photo lab keeps private pictures: weddings, births, passports. On Thursday a disk with a backup was lost on the train. “No problem”, says a colleague, “it is encrypted.” You look at the code: `bytes(b ^ KEY[i % 8] for i, b in enumerate(data))`, a scheme of their own, with the key `lab-2024` in the Git repository. Whoever finds the disk needs an afternoon for it, probably less. Now the lab has to inform 9,000 customers and the data protection authority.",
          "Encryption is one of the few areas in which “it works” means nothing. Bad encryption looks exactly like good encryption: a heap of meaningless bytes, and decrypting gives back the original. The difference shows only when somebody attacks. Therefore this lesson does not teach you to *build* methods but to **choose and use** the proven ones. In Python this means almost always the package `cryptography`. The lesson shows what each tool promises, and with which mistakes you lose that promise."],
      c: ["key","Never invent a method of your own. Choose the right tool from `cryptography`, and know its conditions."], on: ["data"], o: {"mem":{"l":"A lost disk","c":["XOR with “lab-2024”","looks like random bytes","broken in an afternoon"],"hl":[2]}},
      f: [["data","mem","good","looks like random bytes"]], note: "pip install cryptography", m: ["XOR with “lab-2024”","looks like random bytes","broken in an afternoon"] },
    { tag: "THEORY", n: "Four promises", h: "Which tool can do what?", 
      p: ["Ask first what you want to achieve. *Nobody can read it*: **encryption**. *Nobody can change it unnoticed*: a **MAC**, a check value with a secret key, such as HMAC. *Everybody can check who it comes from*: a **signature**, with a private key for signing and a public one for checking. *Recognise the same data again*: a **hash**, such as SHA-256. A hash needs no key and protects nothing by itself, since an attacker who changes the file simply calculates the hash again.",
          "The commonest mistake is the belief that encryption also protects against changes. It does not: with many methods an attacker can flip a bit in the encrypted text and by that a bit in the original, without knowing the key. So today one uses only **AEAD**: *authenticated encryption with associated data*. It does both in one step, and decrypting ends with an error if a single bit is wrong. And passwords are none of the four cases. They are not encrypted but stored with Argon2, as the lesson “Storing Passwords” shows."],
      c: ["key","Read → encryption. Change → MAC. Origin → signature. Compare → hash. And for encryption always AEAD."], on: ["safe"], o: {"mem":{"l":"Four promises","c":["“amount=100” encrypted without protection","the attacker flips one bit","“amount=900”, and nobody notices"],"hl":[2]}},
      f: [["safe","mem","good","the attacker flips one bit"]], note: "AEAD = encryption + MAC in one step, with one key", m: ["“amount=100” encrypted without protection","the attacker flips one bit","“amount=900”, and nobody notices"] },
    { tag: "PROBLEM", n: "Homemade", h: "Why is XOR with a short key worthless?", 
      p: ["XOR is not bad in itself. Real methods use it as well: they create a stream of bytes from the key that looks random, and combine it with the text. But the stream must **never repeat**. With a key of eight bytes it repeats after eight. Now each JPEG file begins with the same known bytes, `FF D8 FF E0`, each PNG with eight fixed ones, each JSON with `{\"`. Whoever combines the known beginning with the encrypted one with XOR gets the *key*, just like that. The program `homemade.py` does it in one line.",
          "Even without known beginnings it would not help: identical blocks give identical results, and by the frequency of letters you find the rest. People have been falling into this trap for 150 years, and always with the argument “but nobody knows my method”. The rule against it is from 1883 and by Auguste Kerckhoffs: a method has to be safe even if the enemy knows **everything but the key**. That is why good methods are public, and thousands of experts have tried their teeth on them."],
      c: ["warn","Known beginnings betray the key. A method may only rely on the key being secret, never on itself."], bad: ["data"], o: {"mem":{"l":"Homemade","c":["encrypted ⊕ known beginning of a PNG","XOR undoes itself","the key: lab-2024"],"hl":[2]}},
      f: [["data","mem","bad","XOR undoes itself"]], note: "key = bytes(a ^ b for a, b in zip(cipher, b\"\\x89PNG\\r\\n\\x1a\\n\"))", m: ["encrypted ⊕ known beginning of a PNG","XOR undoes itself","the key: lab-2024"] },
    { tag: "SOLUTION", n: "Fernet", h: "What is the simplest correct way?", 
      p: ["**Fernet** is a finished recipe in the package `cryptography`: `key = Fernet.generate_key()`, `Fernet(key).encrypt(data)`, `Fernet(key).decrypt(token)`. Inside are AES, HMAC, a random start value and the time, and you can set nothing wrongly because there is nothing to set. If someone has changed a byte, or if the key is wrong, you get `InvalidToken` and no half-decrypted data. With `decrypt(token, ttl=3600)` it is refused after an hour. That suits links for resetting something.",
          "You can exchange keys with `MultiFernet([new, old])`: it encrypts with the first and tries all of them for decrypting, and `rotate(token)` brings old tokens to the new key. Two limits you should know. Fernet holds everything in memory, so it is not for films, and the result is a third larger because of Base64. And the *time of creation* stands in the token readable for everybody. For letters, settings and tokens it is still the best choice, since the simplest thing is most often used correctly."],
      c: ["key","`Fernet` for small data: one key, no settings, tampering is noticed. Exchange keys with `MultiFernet`."], on: ["safe"], o: {"mem":{"l":"Fernet","c":["one byte changed","decrypt checks the HMAC first","InvalidToken, no data"],"hl":[2]}},
      f: [["safe","mem","good","decrypt checks the HMAC first"]], note: "token = Fernet(key).encrypt(b\"letter\"); Fernet(key).decrypt(token, ttl=3600)", m: ["one byte changed","decrypt checks the HMAC first","InvalidToken, no data"] },
    { tag: "CONCEPT", n: "AES-GCM", h: "What do nonce and associated data mean?", 
      p: ["If you need more control, take `AESGCM` or `ChaCha20Poly1305`. Both are AEAD and equally safe. AES is faster with hardware support, ChaCha without it. The call is `AESGCM(key).encrypt(nonce, data, aad)`. The **nonce**, “number used once”, are 12 bytes that must be different for each message. It is not secret, and you simply store it in front of the result. At the end stands a **tag** of 16 bytes, with which decrypting checks everything. If it does not fit, `InvalidTag` is raised.",
          "The third argument is the most underestimated: the **associated data**. It is not encrypted but *protected too*, so it has to be the same when decrypting. Put the context into it: `b\"photo:81:customer:7\"`. Why? Without it an attacker with access to the database can copy the encrypted content of customer 7 into the row of customer 8. Every byte is genuine, the key fits, and customer 8 sees the pictures of another. With the context in it decrypting fails, since the text belongs to another place."],
      c: ["key","12 bytes of nonce, new each time, stored in front. And the context as associated data, so nothing can be moved."], on: ["safe"], o: {"mem":{"l":"AES-GCM","c":["encrypted value of row 7 copied to row 8","aad “customer:8” ≠ “customer:7”","InvalidTag"],"hl":[2]}},
      f: [["safe","mem","good","aad “customer:8” ≠ “customer:7”"]], note: "blob = nonce + AESGCM(key).encrypt(nonce, data, b\"photo:81:customer:7\")", m: ["encrypted value of row 7 copied to row 8","aad “customer:8” ≠ “customer:7”","InvalidTag"] },
    { tag: "PROBLEM", n: "The nonce twice", h: "What happens with the same number for two messages?", 
      p: ["Then the method is broken, and thoroughly. Key and nonce together determine the stream of bytes. The same nonce gives the *same* stream, and if you combine both encrypted texts with XOR, the stream disappears: what remains is text 1 ⊕ text 2. If an attacker knows one of the two, they have the other. With GCM it is even worse: from two such messages the key for the tags can be calculated, and then **messages can be forged**. No error message warns you. Everything works.",
          "How does this happen? By a fixed nonce “for testing”, a counter that starts at 0 after a restart, or a snapshot of a virtual machine that is started twice. The simple rule: `os.urandom(12)` for each message, and at most about four billion messages (2³²) with one key, since from then on a chance repetition becomes too likely. If you cannot promise that, take `AESGCMSIV`, which forgives a repetition: it only reveals whether two texts are the same."],
      c: ["warn","Never use a nonce twice with the same key. `os.urandom(12)` each time, no counter that forgets."], bad: ["key"], o: {"mem":{"l":"The nonce twice","c":["two messages, one nonce","combine with XOR","the key stream vanishes: text 1 ⊕ text 2"],"hl":[2]}},
      f: [["key","mem","bad","combine with XOR"]], note: "nonce = os.urandom(12)      # new for every single encrypt", m: ["two messages, one nonce","combine with XOR","the key stream vanishes: text 1 ⊕ text 2"] },
    { tag: "CONCEPT", n: "Large files", h: "How do you encrypt 40 GB?", 
      p: ["With GCM the tag comes at the end. If you decrypt 40 GB as a whole, you have to hold everything in memory, or give out data **before** you know that they are genuine. So one cuts the file into pieces of, say, 1 MB and encrypts each one separately. But then new attacks are possible: swap two pieces, leave one out, cut off the end, and each remaining piece is genuine in itself. The backup would be incomplete, and you would not notice.",
          "So the number of the piece and the mark “this is the last one” have to be protected too, for example as part of the nonce or as associated data. The scheme is known as **STREAM**. It is in the program `big_file.py`, but in practice you should take something finished: `age` for files on the command line, `restic` or `borg` for backups, and the server-side encryption of S3. The general lesson: protection of single parts is not protection of the *whole*. Order, completeness and end must be covered as well."],
      c: ["key","Encrypt in pieces, with a number and an end mark in the protected part. Or better, use a finished tool such as `age`."], on: ["safe"], o: {"mem":{"l":"Large files","c":["last piece cut off","the new last one is not marked as the end","error instead of an incomplete backup"],"hl":[2]}},
      f: [["safe","mem","good","the new last one is not marked as the end"]], note: "aad = f\"{file_id}:{number}:{int(last)}\".encode()", m: ["last piece cut off","the new last one is not marked as the end","error instead of an incomplete backup"] },
    { tag: "CONCEPT", n: "Keys from passwords", h: "How does a password become a key?", 
      p: ["A key must be 32 **random** bytes: `secrets.token_bytes(32)` or `AESGCM.generate_key(256)`. A password is none. People choose from a few million possibilities, and a graphics card tries billions per second. If a key has to come from a password, then only through a function that is **deliberately slow and needs much memory**: Argon2id or scrypt, each time with a random *salt* that is stored with it. One try costs a quarter of a second then, and guessing becomes expensive.",
          "A different case is making several keys from one *good* key, one for photos, one for letters, one for links. For that there is **HKDF**, which is fast, for there is nothing to guess: `HKDF(…, info=b\"photos\").derive(master)`. The `info` separates the purposes. If the key for links leaks, the photos remain safe. So never use the same key for two purposes, and never mix up the two functions: HKDF on a password is far too fast, and Argon2 on a good key is only a waste of time."],
      c: ["key","Password → Argon2id or scrypt with salt. Good key → HKDF with a purpose. One key per purpose."], on: ["key"], o: {"mem":{"l":"Keys from passwords","c":["“summer2026”","SHA-256: billions of guesses per second","scrypt: a few per second and core"],"hl":[2]}},
      f: [["key","mem","good","SHA-256: billions of guesses per second"]], note: "Scrypt(salt=os.urandom(16), length=32, n=2**17, r=8, p=1).derive(password)", m: ["“summer2026”","SHA-256: billions of guesses per second","scrypt: a few per second and core"] },
    { tag: "CONCEPT", n: "A key for the key", h: "How do you change a key for 9,000 albums?", 
      p: ["If everything is encrypted with *one* key and it has to be changed, you must decrypt and encrypt 12 terabytes again. So you put a level in between: each album gets a random **data key** of its own, with which its photos are encrypted. This data key is encrypted in turn with the **main key** and stored next to the album. That is called *envelope encryption*. If the main key is changed, you only re-encrypt 9,000 small keys of 32 bytes, which takes a second.",
          "There are two more advantages. The main key encrypts very little, so the limit for nonces is far away. And it can stay where nobody can copy it: in a service such as AWS KMS or Vault, which only offers “encrypt” and “decrypt” and writes down each access. Deleting becomes easy as well: if the data key of an album is thrown away, all its copies in all backups are unreadable at once. This is known as *crypto-shredding*. Where the main key comes from and how it stays secret is the topic of the next lesson."],
      c: ["key","One data key per object, encrypted by the main key. Changing and deleting then concern only 32 bytes."], on: ["key"], o: {"mem":{"l":"A key for the key","c":["change the main key","9,000 × 32 bytes instead of 12 TB","one second"],"hl":[2]}},
      f: [["key","mem","good","9,000 × 32 bytes instead of 12 TB"]], note: "row = {\"photos\": blob, \"data_key\": wrap(main_key, data_key), \"main_key_id\": \"2027-01\"}", m: ["change the main key","9,000 × 32 bytes instead of 12 TB","one second"] },
    { tag: "CONCEPT", n: "Signatures", h: "How can a stranger check that it comes from you?", 
      p: ["A MAC has one weakness: whoever can check can also create, for both sides have the same key. For your own cookies this is no problem. But for an update, a voucher that partners check, or a webhook, you want **anybody to be able to check and only one to sign**. That is what a pair of keys is for. `Ed25519PrivateKey.generate()` creates the private one, `.public_key()` gives the public one, which you may publish. `private.sign(data)` returns 64 bytes, `public.verify(signature, data)` raises `InvalidSignature` or nothing at all.",
          "Mind three things. `verify` returns `None`, so `if public.verify(…)` is always false. Use `try`. Second, sign exactly the *bytes* you send, and check the received bytes *before* parsing them. Whoever parses JSON and writes it again gets different spaces and a wrong signature. Third, sign the **purpose, recipient and time** too, or a genuine message can be sent again tomorrow, or to somebody else. And encryption does not replace a signature, nor the other way round."],
      c: ["key","Ed25519: private signs, public checks. Check the raw bytes first, and sign purpose and time as well."], on: ["sign"], o: {"mem":{"l":"Signatures","c":["voucher signed by the lab","the partner has only the public key","they can check it but not create one"],"hl":[2]}},
      f: [["sign","mem","good","the partner has only the public key"]], note: "try: public.verify(signature, raw_body)\\nexcept InvalidSignature: abort(400)", m: ["voucher signed by the lab","the partner has only the public key","they can check it but not create one"] },
    { tag: "THEORY", n: "Quantum computers", h: "What will break, and what do you do now?", 
      p: ["A large enough quantum computer would solve the problems on which **RSA and elliptic curves** rest. Signatures with Ed25519 and key exchange with X25519 would then be broken. AES with 256 bits and SHA-256, by contrast, remain usable. There is no such machine yet. But messages can be recorded *today* and decrypted in fifteen years, so secrets that must last long are already concerned. In 2024 NIST published standards that withstand this: **ML-KEM** for exchanging keys and **ML-DSA** for signatures.",
          "What does it mean for you? For TLS mostly just: stay up to date. Browsers and OpenSSL from version 3.5 on already combine X25519 *and* ML-KEM, so that both would have to be broken. The package `cryptography` has contained both methods since 2026. These methods are young, and research on them goes on, with new results as recently as autumn 2026. Hence the most important advice is **agility**: write the name of the method and the number of the key into every stored value, so that you can exchange them. Data encrypted with AES-256 need nothing new."],
      c: ["key","AES-256 stays. RSA and curves will be replaced. Keep TLS up to date, and store method and key id with every value."], on: ["key"], o: {"mem":{"l":"Quantum computers","c":["recorded in 2026, RSA key exchange","quantum computer in 2041","readable: long-lived secrets are concerned today"],"hl":[2]}},
      f: [["key","mem","good","quantum computer in 2041"]], note: "{\"alg\": \"A256GCM\", \"kid\": \"2027-01\", \"nonce\": …, \"data\": …}", m: ["recorded in 2026, RSA key exchange","quantum computer in 2041","readable: long-lived secrets are concerned today"] },
    { tag: "PROBLEM", n: "The list of mistakes", h: "What do reviewers find again and again?", 
      p: ["**The mode ECB**: equal blocks give equal results, so the outline of a picture remains visible. **`random` instead of `secrets`**: its numbers can be calculated after 624 observed values. **`==` for check values**: it stops at the first wrong byte, and the time betrays how many were right. `hmac.compare_digest` always takes the same time. **Different errors** for “tag wrong” and “format wrong”: the difference has been enough to decrypt whole messages. One single answer for everything: invalid.",
          "**The key next to the data**: in the same table, in the same backup, in the Git repository. Then the encryption only protects against somebody who does not look closely. Ask for each encryption: *against whom?* A disk that is encrypted by the operating system helps against theft of the computer, but not against a hole in the web application, since that sees everything decrypted. And the module names say it honestly: whatever in `cryptography` lies under `hazmat` stands for *hazardous materials*. Read the documentation there before every call."],
      c: ["warn","No ECB, no `random`, no `==`, one single error message, and the key never next to the data."], bad: ["key"], o: {"mem":{"l":"The list of mistakes","c":["outline of a logo, encrypted with ECB","equal blocks stay equal","the logo can still be recognised"],"hl":[2]}},
      f: [["key","mem","bad","equal blocks stay equal"]], note: "hmac.compare_digest(expected, received)", m: ["outline of a logo, encrypted with ECB","equal blocks stay equal","the logo can still be recognised"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Ask what you want to promise, then choose: Fernet for small data, AES-GCM or ChaCha20 with a fresh nonce and the context as associated data, finished tools for large files. Keys are 32 random bytes. From passwords they come through Argon2id or scrypt, from other keys through HKDF, one per purpose. An envelope of data key and main key makes changing easy. Ed25519 if others have to check. Store method and key number with everything, and invent nothing yourself.",
          "Half a year later a disk goes missing again, this time at a parcel service. The lab checks the list: every album with its own data key, the main key in the KMS of the cloud and not on the disk. The authority gets a short report, and customers need not worry. But the main key itself, the password of the database, the access to the payment service: the program must know them somehow. Where do such secrets live, and how do they not end up in Git or in the log? That comes next."],
      c: ["key","Choose the promise, take the finished tool, a nonce only once, the key somewhere else."], on: ["safe"], o: {"mem":{"l":"The rules","c":["second lost disk","data keys encrypted, main key in the KMS","a report, but no damage"],"hl":[2]}},
      f: [["safe","mem","good","data keys encrypted, main key in the KMS"]], note: "what → tool → key → nonce → context → key id", m: ["second lost disk","data keys encrypted, main key in the KMS","a report, but no damage"],
      table: [["Task","Tool","Mind"],["Small data","`Fernet`","everything in memory"],["Fields, rows","`AESGCM`","nonce new, aad = context"],["Large files","`age`, `restic`","order and end"],["Password → key","Argon2id, scrypt","salt, slow"],["Origin","Ed25519","check raw bytes first"]] },
  ],
  code: { title: 'PYTHON', name: "homemade.py", src: `"""The colleague's scheme and its end: whoever knows how a file begins gets the key. (Our own example data.)"""
from itertools import cycle

def xor(data, key): return bytes(a ^ b for a, b in zip(data, cycle(key)))

PNG = b"\\x89PNG\\r\\n\\x1a\\n"                                      # every PNG file in the world begins like this
photo = PNG + b"...private picture of the birth, please do not show to anybody..."
stolen = xor(photo, b"lab-2024")
print("on the disk :", stolen[:16].hex(" "))

found = xor(stolen[:8], PNG)                                   # no guessing, one line
print("the key     :", found.decode())
print("the picture :", xor(stolen, found)[8:])

print("equal text, equal result:", xor(b"AAAAAAAA" * 2, b"lab-2024")[:8] == xor(b"AAAAAAAA" * 2, b"lab-2024")[8:])
twice = xor(b"amount=100;", b"any long key")
forged = bytes([*twice[:7], twice[7] ^ ord("1") ^ ord("9"), *twice[8:]])      # changed without the key
print("changed unnoticed:", xor(forged, b"any long key").decode())`, out: `on the disk : e5 31 2c 6a 3f 3a 28 3e 42 4f 4c 5d 40 59 44 55
the key     : lab-2024
the picture : b'...private picture of the birth, please do not show to anybody...'
equal text, equal result: True
changed unnoticed: amount=900;
` },
  codes: [{ title: 'PYTHON', name: "vault.py", lib: "cryptography 44", src: `"""Fernet for small things, AES-GCM with context, and what a nonce used twice betrays."""
import os
from cryptography.exceptions import InvalidTag
from cryptography.fernet import Fernet, InvalidToken, MultiFernet
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

old, new = Fernet(Fernet.generate_key()), Fernet(Fernet.generate_key())
token = old.encrypt(b"Dear Anna, ...")
changed = token[:-5] + (b"A" if token[-5:-4] != b"A" else b"B") + token[-4:]
for name, t, f in (("genuine", token, old), ("one character changed", changed, old), ("wrong key", token, new)):
    try: print(f"{name:22}", f.decrypt(t))
    except InvalidToken: print(f"{name:22} InvalidToken")
ring = MultiFernet([new, old])                                 # encrypts with the first, reads with all
fresh = ring.rotate(token)
print("after rotate the new key is enough:", new.decrypt(fresh))

key = AESGCM.generate_key(bit_length=256)
def seal(data, context):
    nonce = os.urandom(12)
    return nonce + AESGCM(key).encrypt(nonce, data, context.encode())
def unseal(blob, context):
    try: return AESGCM(key).decrypt(blob[:12], blob[12:], context.encode())
    except InvalidTag: return "InvalidTag"

row7 = seal(b"passport photo", "photo:81:customer:7")
print("right place :", unseal(row7, "photo:81:customer:7"))
print("copied      :", unseal(row7, "photo:81:customer:8"))
print("same text twice, same result:", seal(b"x", "a") == seal(b"x", "a"), "· longer by", len(row7) - 14, "bytes")

nonce = b"always equal"                                        # THE mistake, 12 fixed bytes
a, b = b"known: price 12.90 EUR", b"secret: PIN is 4711   "
ca, cb = (AESGCM(key).encrypt(nonce, m, None) for m in (a, b))
print("from two texts with one nonce:", bytes(x ^ y ^ z for x, y, z in zip(ca, cb, a)))`, out: `genuine                b'Dear Anna, ...'
one character changed  InvalidToken
wrong key              InvalidToken
after rotate the new key is enough: b'Dear Anna, ...'
right place : b'passport photo'
copied      : InvalidTag
same text twice, same result: False · longer by 28 bytes
from two texts with one nonce: b'secret: PIN is 4711   '
` }, { title: 'PYTHON', name: "keys.py", lib: "cryptography 44", src: `"""Password to key, one key per purpose, and an envelope that makes changing the main key cheap."""
import os
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.hkdf import HKDF
from cryptography.hazmat.primitives.kdf.scrypt import Scrypt

def from_password(password, salt):                             # n = 2**17 in production, smaller here
    return Scrypt(salt=salt, length=32, n=2**14, r=8, p=1).derive(password.encode())
salt = os.urandom(16)                                          # stored next to it, not secret
print("same password, same salt :", from_password("summer2026", salt) == from_password("summer2026", salt))
print("same password, other salt:", from_password("summer2026", salt) == from_password("summer2026", os.urandom(16)))

master = os.urandom(32)
def purpose(name): return HKDF(algorithm=hashes.SHA256(), length=32, salt=None, info=name).derive(master)
print("one key per purpose:", len({purpose(p) for p in (b"photos", b"letters", b"links")}), "different ones,",
      "repeatable:", purpose(b"photos") == purpose(b"photos"))

def seal(key, data, aad):
    nonce = os.urandom(12)
    return nonce + AESGCM(key).encrypt(nonce, data, aad)
def unseal(key, blob, aad): return AESGCM(key).decrypt(blob[:12], blob[12:], aad)

mains = {"2026-01": os.urandom(32)}                            # in reality: inside a KMS
def store(name, photo):
    data_key, kid = os.urandom(32), max(mains)
    return {"photo": seal(data_key, photo, name), "data_key": seal(mains[kid], data_key, name), "kid": kid}
def load(name, row): return unseal(unseal(mains[row["kid"]], row["data_key"], name), row["photo"], name)
def rewrap(name, row):                                         # changes 32 bytes, not the photo
    data_key, kid = unseal(mains[row["kid"]], row["data_key"], name), max(mains)
    return row | {"data_key": seal(mains[kid], data_key, name), "kid": kid}

albums = {n: store(n, os.urandom(50_000)) for n in (b"anna", b"tom", b"lea")}
before = {n: load(n, row) for n, row in albums.items()}
mains["2027-01"] = os.urandom(32)
moved = {n: rewrap(n, row) for n, row in albums.items()}
del mains["2026-01"]
print("old key gone, all readable:", all(load(n, moved[n]) == before[n] for n in moved))
print("photos untouched:", all(moved[n]["photo"] is albums[n]["photo"] for n in moved),
      "· rewritten per album:", len(moved[b"anna"]["data_key"]), "bytes")`, out: `same password, same salt : True
same password, other salt: False
one key per purpose: 3 different ones, repeatable: True
old key gone, all readable: True
photos untouched: True · rewritten per album: 60 bytes
` }, { title: 'PYTHON', name: "vouchers.py", lib: "cryptography 44", src: `"""Signatures: only the lab can issue vouchers, but every partner can check them."""
import base64, json
from cryptography.exceptions import InvalidSignature
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey

private = Ed25519PrivateKey.generate()                         # stays in the lab
public = private.public_key()                                  # may be printed in the newspaper

def issue(value, until, shop):
    body = json.dumps({"purpose": "voucher", "value": value, "until": until, "shop": shop}).encode()
    return ".".join(base64.urlsafe_b64encode(p).decode() for p in (body, private.sign(body)))

def redeem(voucher, today, shop):
    try:
        body, signature = (base64.urlsafe_b64decode(p) for p in voucher.split("."))
        public.verify(signature, body)                         # first check the raw bytes ...
    except (InvalidSignature, ValueError): return "refused: not genuine"
    data = json.loads(body)                                    # ... only then read them
    if data["purpose"] != "voucher" or data["shop"] != shop: return "refused: not for this shop"
    if today > data["until"]: return "refused: expired"
    return f"accepted: {data['value']} EUR"

v = issue(20, "2027-03-31", "frames24")
body, signature = v.split(".")
richer = base64.urlsafe_b64encode(base64.urlsafe_b64decode(body).replace(b"20,", b"99,")).decode() + "." + signature
for name, voucher, today, shop in (("genuine", v, "2027-01-10", "frames24"), ("99 instead of 20", richer, "2027-01-10", "frames24"),
                                   ("next year", v, "2028-01-10", "frames24"), ("other shop", v, "2027-01-10", "cheapo"),
                                   ("nonsense", "abc", "2027-01-10", "frames24")):
    print(f"{name:17} {redeem(voucher, today, shop)}")
print("verify returns:", public.verify(private.sign(b"x"), b"x"), "- so never write: if public.verify(...)")`, out: `genuine           accepted: 20 EUR
99 instead of 20  refused: not genuine
next year         refused: expired
other shop        refused: not for this shop
nonsense          refused: not genuine
verify returns: None - so never write: if public.verify(...)
` }, { title: 'PYTHON', name: "big_file.py", lib: "cryptography 44", src: `"""A large file in pieces: each genuine in itself, and all the same order and end must be protected."""
import os
from cryptography.exceptions import InvalidTag
from cryptography.hazmat.primitives.ciphers.aead import ChaCha20Poly1305

def pieces(data, size):
    n = max(1, -(-len(data) // size))
    for i in range(n): yield i, i == n - 1, data[i * size:(i + 1) * size]

def encrypt(key, file_id, data, size=1000):
    out = []
    for number, last, part in pieces(data, size):
        nonce = os.urandom(12)
        out.append(nonce + ChaCha20Poly1305(key).encrypt(nonce, part, f"{file_id}:{number}:{int(last)}".encode()))
    return out

def decrypt(key, file_id, parts):
    result = []
    for number, part in enumerate(parts):
        last = number == len(parts) - 1
        result.append(ChaCha20Poly1305(key).decrypt(part[:12], part[12:], f"{file_id}:{number}:{int(last)}".encode()))
    return b"".join(result)

key, backup = ChaCha20Poly1305.generate_key(), os.urandom(4500)
parts = encrypt(key, "disk-1", backup)
other = encrypt(key, "disk-2", os.urandom(4500))
for name, p in (("untouched", parts), ("two swapped", [parts[1], parts[0], *parts[2:]]), ("one left out", parts[:2] + parts[3:]),
                ("end cut off", parts[:-1]), ("piece of another file", parts[:4] + other[4:])):
    try: print(f"{name:22}", "ok" if decrypt(key, "disk-1", p) == backup else "WRONG DATA")
    except InvalidTag: print(f"{name:22} InvalidTag")`, out: `untouched              ok
two swapped            InvalidTag
one left out           InvalidTag
end cut off            InvalidTag
piece of another file  InvalidTag
` }],
  quiz: [["An attacker copies the encrypted passport of customer 7 into the row of customer 8. What prevents customer 8 from seeing it?",["A longer key","The context in the associated data","A hash of the file"],1,"Every byte is genuine and the key fits. Only the associated data say to which place the text belongs."],["What happens if two messages are encrypted with the same key and the same nonce in AES-GCM?",["The second call raises an error","Nothing, the key is secret","Both texts can be uncovered, and messages can be forged"],2,"The same stream of bytes is used twice. There is no warning."],["Partners are to check vouchers but not to create any. What do you take?",["A signature with Ed25519","An HMAC with a shared key","SHA-256 of the voucher"],0,"With an HMAC everybody who checks can also create. A hash can be calculated by anybody."]],
  cheat: ["Read → AEAD. Change → HMAC. Origin → signature. Compare → hash. Passwords → Argon2.","`Fernet(key).encrypt(data)`, `.decrypt(token, ttl=…)`, `InvalidToken`; change keys: `MultiFernet([new, old])`.","`AESGCM(key).encrypt(nonce, data, aad)`: `nonce = os.urandom(12)` each time, aad = context, `InvalidTag`.","Key: `secrets.token_bytes(32)`. From a password: Argon2id, scrypt (salt). From a key: HKDF (`info` = purpose).","Envelope: data key per object, encrypted with the main key (KMS).","Ed25519: `private.sign(b)`, `public.verify(sig, b)` raises or returns `None`. Raw bytes first, then parse.","Never: ECB, `random`, `==` for check values, a method of your own, the key next to the data.","Post-quantum: AES-256 stays, ML-KEM and ML-DSA replace curves and RSA. Store `alg` and `kid`."],
}),
/* == end cryptography-python == */
};
