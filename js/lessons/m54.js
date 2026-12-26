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
/* == secrets-python == */
'secrets-python': lesson({
  min: 36,
  learn: ["Say of each secret where it lives, who reads it and how it is exchanged","Read secrets from the environment and from files, and know the leaks of both","Keep secrets out of logs, error messages and URLs","React correctly when a key has got into Git","Exchange secrets without a pause in operation","Replace fixed secrets by identities and short-lived ones"],
  met: ["Input", "Operation", "Result"],
  boxes: [["secret","The secret","key","password, token, key"],["app","The program","code","needs it at run time"],["leak","The leak","bolt","Git, log, image, error report"],["vault","The vault","shield","gives it out and writes it down"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Seven minutes", h: "What does a key in a public repository cost?", 
      p: ["Friday afternoon. To try something quickly, a developer of the photo lab writes the access key of the cloud directly into a script, and commits it. The repository has been public since last week because of a talk. **Seven minutes** later the first foreign server starts. By Saturday noon there are 340 of them, all calculating cryptocurrency, and the bill stands at 41,000 euros. Deleting the line and committing again did not help, for the key is still in the history, and it had long been copied.",
          "Programs read all public commits around the clock and try out what looks like a key. So this is not bad luck but the normal case. The same happens more slowly in other places: a password in the log that 60 people can read, a token in the image of a container, a key in the error report at a foreign provider. This lesson shows where **secrets** should live, on which ways they leak, and what to do when one is out."],
      c: ["key","Public commits are searched within minutes. A secret that was public once is burnt, and deleting does not help."], on: ["leak"], o: {"mem":{"l":"Seven minutes","c":["key committed 16:12","found 16:19","340 servers, 41,000 euros"],"hl":[2]}},
      f: [["leak","mem","good","found 16:19"]], note: "git log -p | grep AKIA      # the line is “deleted” and still there", m: ["key committed 16:12","found 16:19","340 servers, 41,000 euros"] },
    { tag: "THEORY", n: "Three questions", h: "What makes something a secret?", 
      p: ["A **secret** is whatever gives somebody access who knows it: passwords, tokens, private keys, signing keys, also the address of a webhook. The name of the database or the time limit is *configuration* and no secret. Separate the two, or you will soon be hiding everything, and nobody can work. For each secret there are three questions: **where** does it live, **who** can read it, and **how** is it exchanged? If you have no answer to the third one, you have a problem that has not yet come to light.",
          "From this follows a ladder. At the bottom: in the source code. One step up: in a `.env` file or in environment variables. Better: in files that only this process may read. Better still: in a vault that gives it out on request and writes down who has asked. At the top: **no secret at all**, but an identity that the platform vouches for, with access that expires after an hour. You do not have to be at the top everywhere. But you should know on which step each one stands."],
      c: ["key","For each secret: where, who, how exchanged. The best secret is one that does not exist."], on: ["secret"], o: {"mem":{"l":"Three questions","c":["14 secrets of the lab, listed","“how exchanged?”","for 9 of them nobody knew"],"hl":[2]}},
      f: [["secret","mem","good","“how exchanged?”"]], note: "code < .env < environment < file < vault < identity without a secret", m: ["14 secrets of the lab, listed","“how exchanged?”","for 9 of them nobody knew"] },
    { tag: "CONCEPT", n: "Environment variables", h: "What are they good for, and where do they leak?", 
      p: ["`os.environ[\"DB_PASSWORD\"]` is simple, every platform can do it, and nothing is in the code. Use the square brackets: if the variable is missing, the program ends **at the start** with a `KeyError`. Never write `os.getenv(\"SECRET_KEY\", \"dev\")`: some day the variable is missing in production, nobody notices it, and all sessions are signed with a key that is on the internet. Read all of them once at the start in *one* place, and check that they are there.",
          "Their weakness: they belong to the whole process and are **inherited**. Every program that you start with `subprocess` gets them all, the converter for pictures just as well as the command line of Git. On Linux they stand in `/proc/PID/environ`, readable for the same user. Error reports like to send the complete environment along, and so do debug pages. So hand over to child processes only what they need, `env={\"PATH\": …}`, and remove secrets from `os.environ` after reading if you start other programs."],
      c: ["key","`os.environ[\"X\"]`, never a default for secrets. And child processes inherit everything, so give them their own `env`."], on: ["app"], o: {"mem":{"l":"Environment variables","c":["subprocess.run([\"convert\", …])","inherits all variables","the converter knows the database password"],"hl":[2]}},
      f: [["app","mem","good","inherits all variables"]], note: "subprocess.run(cmd, env={\"PATH\": os.environ[\"PATH\"]})", m: ["subprocess.run([\"convert\", …])","inherits all variables","the converter knows the database password"] },
    { tag: "CONCEPT", n: "Files", h: "Why do many platforms mount files?", 
      p: ["Docker and Kubernetes can put secrets into the container as **files in memory**, for example `/run/secrets/db_password`. This has advantages: child processes do not inherit them, they do not appear in a listing of the environment, the rights can be limited to one user (`0400`), and the content **can change while the program is running**. In Kubernetes this takes about a minute. An environment variable, on the other hand, is fixed until the next start. Many images therefore accept both, `DB_PASSWORD` or `DB_PASSWORD_FILE`.",
          "Two details. Cut off the line break at the end, `.read_text().rstrip(\"\\n\")`, for the most frequent cause of “the password is right and it does not work” is an invisible `\\n`. And in Kubernetes a `Secret` is stored with **Base64**, which is not encryption. Whoever may read it in the cluster has it in plain text. So limit the rights, switch on encryption in etcd, and never put the YAML with it into Git. A `.env` file is good for your own computer, in `.gitignore`, with a `.env.example` without values."],
      c: ["key","Files with narrow rights are better than variables: not inherited, exchangeable. Cut off the line break."], on: ["app"], o: {"mem":{"l":"Files","c":["password file with “\\n” at the end","“authentication failed”","an hour of searching for an invisible character"],"hl":[2]}},
      f: [["app","mem","good","“authentication failed”"]], note: "password = Path(\"/run/secrets/db_password\").read_text().rstrip(\"\\n\")", m: ["password file with “\\n” at the end","“authentication failed”","an hour of searching for an invisible character"] },
    { tag: "SOLUTION", n: "A type of its own", h: "How do you prevent it from being printed by accident?", 
      p: ["Most leaks are accidents: `print(settings)`, `log.info(\"config %s\", config)`, an f-string in an error message, the display of local variables in an error report. A normal `str` cannot defend itself. Therefore pack secrets into a **type of their own** whose `repr` and `str` show only asterisks, and that hands out the value only on express request. Pydantic brings it along as `SecretStr`: `settings.db_password` shows `**********`, and `.get_secret_value()` gives the value.",
          "The effect is greater than it seems. The value appears in exactly one place, where the connection is opened, and you can search the code for `get_secret_value` to see **all places of use**. Comparing goes through `compare_digest`, and `pickle` or JSON must not write it out by accident. It is not protection against an attacker inside the process: anyone who can execute code there reads the memory. It is protection against your colleagues, against yourself, and against the tool that means well and logs everything."],
      c: ["key","`SecretStr` or a small class: `repr` shows asterisks, the value only on express request, in one place."], on: ["secret"], o: {"mem":{"l":"A type of its own","c":["log.info(\"config %s\", settings)","repr of SecretStr","password=SecretStr('**********')"],"hl":[2]}},
      f: [["secret","mem","good","repr of SecretStr"]], note: "engine = create_engine(url, connect_args={\"password\": s.db_password.get_secret_value()})", m: ["log.info(\"config %s\", settings)","repr of SecretStr","password=SecretStr('**********')"] },
    { tag: "PROBLEM", n: "The talkative log", h: "Where do secrets leak without anybody printing them?", 
      p: ["**In addresses.** `postgresql://app:hunter2@db/lab` stands in the error message of the driver, and `?token=…` in the log of every proxy on the way, in the browser history and in the referrer. Tokens belong in the header. **In headers and bodies**, if somebody logs complete requests in order to search for a mistake: `Authorization`, `Cookie`, the login form. **In error reports**: tools such as Sentry collect local variables, and in the frame of the function `login` the password is among them. **In the command line**: `ps` shows the arguments of all processes to everybody.",
          "The first defence is not writing them down in the first place: log chosen fields and not whole objects. The second is a **filter** in logging that replaces known patterns and names such as `password`, `token`, `authorization`. It belongs at the *handler*, so that it also catches messages from foreign libraries. The third is a test: log in with an unmistakable invented password, go through everything, and then search all output for it. If it turns up, the test fails. That is the only one of the three that proves anything."],
      c: ["warn","Addresses, headers, local variables, command lines. A filter helps, and a test with an invented password proves it."], bad: ["leak"], o: {"mem":{"l":"The talkative log","c":["connection failed: postgresql://app:hunter2@db/lab","log, monitoring, e-mail, ticket","read by 60 people"],"hl":[2]}},
      f: [["leak","mem","bad","log, monitoring, e-mail, ticket"]], note: "assert \"canary-4711\" not in caplog.text", m: ["connection failed: postgresql://app:hunter2@db/lab","log, monitoring, e-mail, ticket","read by 60 people"] },
    { tag: "CASE", n: "It is out", h: "What do you do in the first ten minutes?", 
      p: ["The order decides. **First: make it invalid.** Lock the key at the provider, or create a new one and delete the old one. Not first tidying up in Git, not first asking who it was. As long as it is valid, time is working for the attacker. **Second: look at what was done with it**, in the log of the provider, such as CloudTrail, from the time of the commit on. Were new users created, new keys? These would survive the exchange. **Third**: inform those responsible, for possibly there are periods for reporting.",
          "Only then comes tidying up. The history can be rewritten with `git filter-repo`, but copies, forks and caches remain, so the secret stays burnt in any case. And then the question how it could happen: a tool such as **gitleaks** as a pre-commit hook, and in GitHub the *push protection* that refuses a push with a known pattern. Many providers give their keys a recognisable beginning for this reason. The program `find_secrets.py` shows how such a search works, including the history."],
      c: ["key","Invalidate first, then look at the log, then report, and tidy up only at the end. Deleting in Git makes nothing safe."], bad: ["leak"], o: {"mem":{"l":"It is out","c":["delete the commit → the key remains valid","revoke the key → the copies are worthless","the order counts"],"hl":[2]}},
      f: [["leak","mem","bad","revoke the key → the copies are worthless"]], note: "gitleaks git --redact      # searches the whole history", m: ["delete the commit → the key remains valid","revoke the key → the copies are worthless","the order counts"] },
    { tag: "CONCEPT", n: "The vault", h: "What can Vault or a Secrets Manager do that a file cannot?", 
      p: ["A service such as **HashiCorp Vault**, OpenBao, AWS Secrets Manager or Google Secret Manager stores secrets encrypted and gives them out over HTTPS. You gain four things. **Rights** per secret: the thumbnail function cannot read the key for payments. A **log** of who read what and when. **Versions**, so that you can go back. And *one* place for exchanging, not twelve configuration files. In Python it is one call at the start, `client.get_secret_value(SecretId=\"lab/db\")`, best kept in a small function with a cache.",
          "A question remains: how does the program prove to the vault who it is? With yet another secret, “secret zero”? This is what the **identity of the platform** is for. In AWS a Lambda function or a container has a role, in Kubernetes a service account with a signed token that expires. The vault checks this proof. So there is no first secret in any file. If you do not have this, a vault is still useful for rights, log and exchange, but the first key has to be guarded all the more carefully."],
      c: ["key","A vault gives rights, a log, versions and one place for exchange. The way in is the identity of the platform, not a password."], on: ["vault"], o: {"mem":{"l":"The vault","c":["function “thumbs” asks for lab/payment","role has no permission","refused, and it stands in the log"],"hl":[2]}},
      f: [["vault","mem","good","role has no permission"]], note: "secret = boto3.client(\"secretsmanager\").get_secret_value(SecretId=\"lab/db\")[\"SecretString\"]", m: ["function “thumbs” asks for lab/payment","role has no permission","refused, and it stands in the log"] },
    { tag: "SOLUTION", n: "No secret at all", h: "How do you get rid of secrets?", 
      p: ["What does not exist cannot leak. **In the cloud**: roles instead of keys, since boto3 fetches short-lived ones by itself, as the lesson “boto3 in Depth” shows. **In the pipeline**: GitHub Actions can prove with OIDC which repository and which branch is running, and gets access for an hour, with no stored key. The same way packages get to PyPI: *Trusted Publishing*. **For the database**: IAM login in RDS, or Vault creates a user of its own for each start that is deleted after an hour.",
          "Short life changes the calculation. A stolen key that is valid for ever is a catastrophe. One that expires in 40 minutes is an incident. It also makes something visible that otherwise stays hidden: whether exchanging works at all, for now it happens 24 times a day and not once in three years. A good goal for the coming quarter is therefore not “more secure storage” but “five secrets fewer”. Go through the list and ask of each one: could an identity do this as well?"],
      c: ["key","Roles, OIDC, Trusted Publishing, short-lived database users. Each secret you abolish needs no protection."], on: ["vault"], o: {"mem":{"l":"No secret at all","c":["key for deployment, valid since 2022","OIDC: valid for 1 hour, only for the branch main","nothing left to steal in the repository"],"hl":[2]}},
      f: [["vault","mem","good","OIDC: valid for 1 hour, only for the branch main"]], note: "permissions: { id-token: write }      # GitHub Actions: identity instead of a stored key", m: ["key for deployment, valid since 2022","OIDC: valid for 1 hour, only for the branch main","nothing left to steal in the repository"] },
    { tag: "CONCEPT", n: "Exchanging without a pause", h: "How do you change a password while 12 processes are using it?", 
      p: ["If you change the password in the database, all old connections fail at the next login until the last process knows the new one. So there must be a time in which **both are valid**. For signing keys it is easy: sign with the new one, accept both, and remove the old one when nothing signed with it is valid any more. For databases take *two users*, `app_a` and `app_b`, with the same rights. While `app_a` is in use, `app_b` gets a new password, then everybody switches over, and next time it is the other way round.",
          "The steps are always the same: **create, distribute, switch, wait, delete**. Between switching and deleting there must be a check: is anybody still using the old one? A counter by key number in the log says so, and without it deleting is a gamble. Practise it on a quiet day, for the first exchange always finds a forgotten script. If it takes two days and three people, then nobody will dare to do it in an emergency, and that is exactly when it has to be quick."],
      c: ["key","For a while both are valid: create, distribute, switch, wait until nobody uses the old one, delete."], on: ["vault"], o: {"mem":{"l":"Exchanging without a pause","c":["password changed at once","11 of 12 processes still have the old one","outage; with app_a / app_b: none"],"hl":[2]}},
      f: [["vault","mem","good","11 of 12 processes still have the old one"]], note: "VERIFY_KEYS = [new, old]; SIGN_KEY = new", m: ["password changed at once","11 of 12 processes still have the old one","outage; with app_a / app_b: none"] },
    { tag: "PROBLEM", n: "The value in memory", h: "Does the running service notice the exchange?", 
      p: ["Whoever reads a secret once at the start keeps it until the next restart, perhaps for five weeks. Whoever asks the vault for each request makes it a bottleneck, pays for each call, and stands still when it does. In between lies a **cache with an expiry**: keep it for five minutes, then ask again. And in addition a sharp reaction: if the database reports “wrong password”, throw the value away *immediately*, fetch a new one and try **once** more. So the exchange is noticed at the moment at which it matters.",
          "Mind three traps. If the vault does not answer, go on working with the old value and warn; that is better than an outage. If 200 requests notice the exchange at the same moment, only *one* should ask and the others wait, or else you attack your own vault. And do not try again without a limit: many databases lock a user after ten wrong logins, and then your own service has caused the outage. The program `rotation.py` shows the first and the third."],
      c: ["warn","Cache with an expiry, renew at “wrong password” and try exactly once more. If the vault is silent, keep the old value."], bad: ["app"], o: {"mem":{"l":"The value in memory","c":["exchange at 14:00:00","first refusal 14:00:03 → fetch, try again","one request 50 ms slower, no error"],"hl":[2]}},
      f: [["app","mem","bad","first refusal 14:00:03 → fetch, try again"]], note: "except AuthError: secret.refresh(); return connect(secret.value)", m: ["exchange at 14:00:00","first refusal 14:00:03 → fetch, try again","one request 50 ms slower, no error"] },
    { tag: "CONCEPT", n: "Where people forget it", h: "Laptop, image, pipeline: what lies around?", 
      p: ["**In the container image**: `COPY . .` takes the `.env` along, and `ARG TOKEN` stands in the history of the layers, even if a later line deletes it. Use `.dockerignore` and `RUN --mount=type=secret`. **In the pipeline**: values from the settings are masked in the log, but not their Base64 form, and a pull request from a stranger must never run with them. **In notebooks**: the output of a cell is saved with the file. **In the shell**: `export TOKEN=…` stands in the history, a leading space often helps.",
          "**On the laptop** a program for the command line should not keep its token in a text file. The package `keyring` stores it in the store of the operating system, on macOS, Windows and Linux, `keyring.set_password(\"lab\", \"anna\", token)`. And one more place that is new: **chats and assistants**. Whoever copies a stack trace or a configuration into a foreign tool sends the secrets in it along. The same rule holds as for a log: first look through it, then paste it. If it was too late, exchange the key."],
      c: ["key","Image layers, output of notebooks, shell history, pasted texts. For tools on the laptop: `keyring`."], on: ["leak"], o: {"mem":{"l":"Where people forget it","c":["ARG TOKEN, then RUN rm .env","docker history","both are still in the layers"],"hl":[2]}},
      f: [["leak","mem","good","docker history"]], note: "RUN --mount=type=secret,id=pip pip install -r requirements.txt", m: ["ARG TOKEN, then RUN rm .env","docker history","both are still in the layers"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["List all secrets and answer three questions for each: where, who, how exchanged. Never in the code, never with a default. Files are better than variables, a vault better than files, and an identity better than any secret. Pack values into `SecretStr`, filter the log, and prove it by a test with an invented password. When one is out: invalidate first. Exchange with an overlap, notice it in the running service, and practise it before you need it.",
          "In spring the lab has got rid of nine of its fourteen secrets. The rest is in the vault and is exchanged every month, by itself. When a colleague commits a key by mistake in May, the push is refused, and nobody has to work on a weekend. The front door is locked. But the lab has another one that has to stay open: customers *send* it things. File names, archives, addresses, formulas. What can be hidden in them, and how you accept them all the same, is shown in the next lesson."],
      c: ["key","Fewer secrets, short-lived, in one place, with a type of their own. And practise the exchange."], on: ["vault"], o: {"mem":{"l":"The rules","c":["14 secrets → 5, exchanged every month","a key committed by mistake","push refused, nothing happens"],"hl":[2]}},
      f: [["vault","mem","good","a key committed by mistake"]], note: "where? · who? · how exchanged?", m: ["14 secrets → 5, exchanged every month","a key committed by mistake","push refused, nothing happens"],
      table: [["Place","Leak","Better"],["Code","Git, for ever","never"],["Variable","child processes, error reports","file"],["File","image, wrong rights","vault"],["Vault","first key","identity of the platform"],["Identity","expires by itself","this is the goal"]] },
  ],
  code: { title: 'PYTHON', name: "leaks.py", src: `"""A type that keeps quiet, a filter for everything else, and a test with an invented password. (All values are made up.)"""
import hmac, io, logging, re

class Secret:
    __slots__ = ("_value",)
    def __init__(self, value): self._value = value
    def reveal(self): return self._value                       # the only way, easy to search for
    def __repr__(self): return "Secret('***')"
    __str__ = __repr__
    def __format__(self, spec): return repr(self)
    def __eq__(self, other): return isinstance(other, Secret) and hmac.compare_digest(self._value.encode(), other._value.encode())
    __hash__ = None
    def __reduce__(self): raise TypeError("secrets are not pickled")

class Redact(logging.Formatter):
    """At the handler: catches foreign libraries and tracebacks too."""
    RULES = [(re.compile(r"(://[^:/\\s]+:)[^@\\s]+(@)"), r"\\1***\\2"),
             (re.compile(r"(?i)((?:authorization|password|token|api[_-]?key)['\\"]?\\s*[:=]\\s*['\\"]?(?:bearer\\s+)?)(?!Secret\\()[^\\s'\\",&]+"), r"\\1***")]
    def format(self, record):
        text = super().format(record)
        for pattern, by in self.RULES: text = pattern.sub(by, text)
        return text

out = io.StringIO()
handler = logging.StreamHandler(out); handler.setFormatter(Redact("%(message)s"))
log = logging.getLogger("lab"); log.addHandler(handler); log.setLevel("INFO"); log.propagate = False

CANARY = "canary-4711"                                         # invented, but unmistakable
password = Secret(CANARY)
log.info("settings: %s", {"user": "app", "password": password})
log.info(f"connect with {password}")
log.info("GET /album?token=%s&page=2", CANARY)
log.info("headers: %s", {"Authorization": f"Bearer {CANARY}", "Accept": "*/*"})
try: raise ConnectionError(f"cannot reach postgresql://app:{CANARY}@db/lab")
except ConnectionError: log.exception("database")
print("\\n".join(line.replace("ConnectionError: ", "") for line in out.getvalue().splitlines() if "File" not in line and "^" not in line and "raise" not in line))
print("the invented password got out:", CANARY in out.getvalue())`, out: `settings: {'user': 'app', 'password': Secret('***')}
connect with Secret('***')
GET /album?token=***&page=2
headers: {'Authorization': 'Bearer ***', 'Accept': '*/*'}
database
Traceback (most recent call last):
cannot reach postgresql://app:***@db/lab
the invented password got out: False
` },
  codes: [{ title: 'PYTHON', name: "find_secrets.py", src: `"""How gitleaks works: known patterns, chance in the letters, and the whole history. (Only invented keys.)"""
import math, re
from collections import Counter

HISTORY = [("a1", {"deploy.py": 'KEY = "AKIAIOSFODNN7EXAMPLE"\\nregion = "eu-central-1"'}),
           ("b2", {"deploy.py": 'KEY = os.environ["KEY"]\\nregion = "eu-central-1"'}),
           ("c3", {"app.py": 'signing = "q7Zr1mXe9LpV4sKd8TbW2nYc"\\ntitle = "wedding-album-anna-and-tom"',
                   "test_app.py": 'password = "example-only"  # gitleaks:allow'})]

RULES = {"AWS key": re.compile(r"\\bAKIA[0-9A-Z]{16}\\b"),
         "password in the code": re.compile(r"(?i)\\b(?:password|passwd|secret)\\s*=\\s*[\\"'][^\\"']{6,}[\\"']"),
         "private key": re.compile(r"-----BEGIN [A-Z ]*PRIVATE KEY-----")}

def entropy(text):
    """Bits per character: words have little, random keys a lot."""
    n = len(text)
    return -sum(c / n * math.log2(c / n) for c in Counter(text).values())

def search(text):
    for number, line in enumerate(text.splitlines(), 1):
        if "gitleaks:allow" in line: continue
        for name, rule in RULES.items():
            if rule.search(line): yield number, name
        for word in re.findall(r"[\\"']([A-Za-z0-9+/_-]{20,})[\\"']", line):
            if entropy(word) > 4 and not any(rule.search(line) for rule in RULES.values()): yield number, "looks random"

print("only the present state:")
now = {}
for _, files in HISTORY: now |= files
for name, text in now.items():
    for line, what in search(text): print(f"  {name}:{line} {what}")
print("the whole history:")
for commit, files in HISTORY:
    for name, text in files.items():
        for line, what in search(text): print(f"  {commit} {name}:{line} {what}")
for word in ("wedding-album-anna-and-tom", "q7Zr1mXe9LpV4sKd8TbW2nYc"): print(f"{entropy(word):.1f} bits per character: {word}")`, out: `only the present state:
  app.py:1 looks random
the whole history:
  a1 deploy.py:1 AWS key
  c3 app.py:1 looks random
3.5 bits per character: wedding-album-anna-and-tom
4.6 bits per character: q7Zr1mXe9LpV4sKd8TbW2nYc
` }, { title: 'PYTHON', name: "rotation.py", src: `"""An exchange without an outage: two users, a cache with an expiry, one repetition. With a clock of its own."""
class AuthError(Exception): pass

class Vault:
    def __init__(self): self.value, self.reads, self.up = ("app_a", "old"), 0, True
    def read(self):
        self.reads += 1
        if not self.up: raise ConnectionError("vault does not answer")
        return self.value

class Database:
    def __init__(self): self.users, self.refused = {"app_a": "old", "app_b": "very old"}, 0
    def query(self, login):
        if self.users.get(login[0]) != login[1]: self.refused += 1; raise AuthError(login[0])
        return "ok"

class CachedSecret:
    def __init__(self, vault, ttl, clock): self.vault, self.ttl, self.clock, self.value, self.until = vault, ttl, clock, None, -1
    def get(self, fresh=False):
        if fresh or self.clock() >= self.until:
            try: self.value = self.vault.read()
            except ConnectionError:
                if self.value is None: raise                   # nothing there yet: stop at the start
            self.until = self.clock() + self.ttl               # vault silent: go on with the old value
        return self.value

def ask(db, secret):
    try: return db.query(secret.get())
    except AuthError: return db.query(secret.get(fresh=True))  # exactly once more

def run(two_users, vault_down=False):
    now, vault, db, results = [0], Vault(), Database(), []
    secret = CachedSecret(vault, 300, lambda: now[0])
    for now[0] in range(0, 1200):
        if now[0] == 400:
            if two_users: db.users["app_b"] = "new"; vault.value = ("app_b", "new")           # app_a stays valid
            else: db.users["app_a"] = "new"                                                   # vault follows 20 s later
        if now[0] == 420 and not two_users: vault.value = ("app_a", "new")
        if now[0] == 700: vault.up = not vault_down
        if now[0] == 900 and two_users: db.users["app_a"] = "locked"                          # nobody uses it any more
        try: results.append(ask(db, secret))
        except AuthError: results.append("ERROR")
    print(f"two users: {two_users!s:5}  vault fails: {vault_down!s:5}  errors: {results.count('ERROR'):3}  "
          f"refused logins: {db.refused:2}  questions to the vault: {vault.reads}")

run(two_users=False)
run(two_users=True)
run(two_users=True, vault_down=True)`, out: `two users: False  vault fails: False  errors:  20  refused logins: 41  questions to the vault: 25
two users: True   vault fails: False  errors:   0  refused logins:  0  questions to the vault: 4
two users: True   vault fails: True   errors:   0  refused logins:  0  questions to the vault: 4
` }, { title: 'PYTHON', name: "inherited.py", local: "it starts a second process", src: `"""What does a child process know? Everything, unless you say otherwise. (Invented value.)"""
import os, subprocess, sys

CHILD = "import os; print('child sees:', os.environ.get('LAB_DB_PASSWORD', 'nothing'))"

if __name__ == "__main__":
    os.environ["LAB_DB_PASSWORD"] = "invented-4711"
    def start(**options): return subprocess.run([sys.executable, "-c", CHILD], capture_output=True, text=True, **options).stdout.strip()
    print("normal      →", start())
    keep = {k: v for k, v in os.environ.items() if not k.startswith("LAB_")}
    print("own env     →", start(env=keep))
    password = os.environ.pop("LAB_DB_PASSWORD")               # read once and remove
    print("after pop() →", start(), "· we still have it:", bool(password))
    try: os.environ["LAB_SIGNING_KEY"]
    except KeyError as missing: print("missing: stop at the start with KeyError", missing)`, out: `normal      → child sees: invented-4711
own env     → child sees: nothing
after pop() → child sees: nothing · we still have it: True
missing: stop at the start with KeyError 'LAB_SIGNING_KEY'
` }, { title: 'PYTHON', name: "settings.py", lib: "pydantic 2.10", src: `"""Files as in /run/secrets, one place for reading, and SecretStr. (Invented values in a temporary folder.)"""
import tempfile
from pathlib import Path
from pydantic import BaseModel, SecretStr, ValidationError

class Settings(BaseModel):
    db_host: str = "localhost"                                 # configuration: a default is fine
    db_password: SecretStr                                     # secret: no default, ever
    signing_key: SecretStr

def load(folder, env):
    """A file wins over the environment, as with DB_PASSWORD_FILE."""
    values = {name: env[name.upper()] for name in Settings.model_fields if name.upper() in env}
    for name in Settings.model_fields:
        if (file := folder / name).is_file(): values[name] = file.read_text().rstrip("\\n")
    return Settings(**values)

with tempfile.TemporaryDirectory() as tmp:
    folder = Path(tmp)
    (folder / "db_password").write_text("invented-4711\\n")
    try: load(folder, {"DB_HOST": "db"})
    except ValidationError as error: print("start refused, missing:", [e["loc"][0] for e in error.errors()])
    settings = load(folder, {"DB_HOST": "db", "SIGNING_KEY": "invented-key"})

print(settings)
print(settings.model_dump_json())
print("on express request, without line break:", repr(settings.db_password.get_secret_value()))`, out: `start refused, missing: ['signing_key']
db_host='db' db_password=SecretStr('**********') signing_key=SecretStr('**********')
{"db_host":"db","db_password":"**********","signing_key":"**********"}
on express request, without line break: 'invented-4711'
` }, { title: 'PYTHON', name: "vault_clients.py", norun: true, src: `# The real clients. None of it contains a secret: each one proves who it is by the platform.
import json, time
import boto3, hvac, keyring

def from_aws(name):                                            # role of the container or the function
    answer = boto3.client("secretsmanager").get_secret_value(SecretId=name)
    return json.loads(answer["SecretString"])

def from_vault(role="shop"):                                   # Kubernetes: signed token of the service account
    client = hvac.Client(url="https://vault.lab.example")
    jwt = open("/var/run/secrets/kubernetes.io/serviceaccount/token").read()
    client.auth.kubernetes.login(role=role, jwt=jwt)
    lease = client.secrets.database.generate_credentials(name="shop-db")      # a user only for us, for one hour
    return lease["data"]["username"], lease["data"]["password"], time.time() + lease["lease_duration"]

def token_of_the_command_line_tool():                          # laptop: store of the operating system
    token = keyring.get_password("photolab", "cli")
    if token is None: raise SystemExit("please run: photolab login")
    return token` }],
  quiz: [["A key was committed to a public repository by mistake. What do you do first?",["Delete the commit and push again","Make the key invalid at the provider","Make the repository private"],1,"It has been copied long ago. Only invalidating makes the copies worthless."],["What is wrong with `os.getenv(\"SECRET_KEY\", \"dev\")`?",["If the variable is missing in production, a known key is used and nobody notices","`getenv` is slow","It should be lower case"],0,"For secrets there is no default. `os.environ[…]` stops at the start."],["How do you exchange the password of a database without a pause?",["Change it at night","Restart all processes at the same time","With two users that are valid side by side for a while"],2,"Create, distribute, switch, wait until nobody uses the old one, delete."]],
  cheat: ["For each secret: where, who, how exchanged? Configuration is no secret.","`os.environ[\"X\"]` without a default. Child processes: `env={…}`.","File: `Path(\"/run/secrets/x\").read_text().rstrip(\"\\n\")`, rights `0400`. Base64 is not encryption.","`SecretStr`, `.get_secret_value()` in one place. Filter at the log handler. Test: `assert \"canary\" not in caplog.text`.","Leaked: invalidate → look at the log → report → tidy up. `gitleaks git`, push protection.","Better none: roles, OIDC, Trusted Publishing, database users for one hour.","Exchange: both valid for a while (`app_a`/`app_b`, `[new, old]`), then check the use, then delete.","Running service: cache with expiry, renew at “wrong password”, once more, keep the old value if the vault fails."],
}),
/* == end secrets-python == */
};
