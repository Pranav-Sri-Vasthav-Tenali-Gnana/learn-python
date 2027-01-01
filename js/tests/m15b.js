// Test Yourself bank: Module “Complete Design Patterns” Complete Design Patterns, part B (structural).
export default {
/* == dp-adapter == */
'dp-adapter': [
  ["m", "What is the intent of Adapter?", ["Add behaviour to an object","Convert an interface into another one that the client already expects","Simplify a subsystem of many classes","Control the access to an object"], 1, "It makes a finished part fit, without changing either side."],
  ["m", "Which participant is the existing class with the incompatible interface?", ["Target","Adapter","Adaptee","Client"], 2, "It is unaware of being adapted."],
  ["m", "An object adapter…", ["inherits from the adaptee","copies the adaptee","replaces the client","holds an adaptee instance and delegates to it"], 3, "Composition: the default choice."],
  ["m", "A class adapter…", ["inherits from both target and adaptee","uses composition","needs a registry","is impossible in Python"], 0, "Multiple inheritance."],
  ["m", "Why prefer object adapters?", ["Faster","Python lacks multiple inheritance","They expose more methods","They work with adaptee subclasses and fakes, and couple less"], 3, "Composition over inheritance."],
  ["m", "Besides arguments, what should an adapter translate?", ["Nothing","Return values and exceptions","Only names","Only types"], 1, "Do not leak vendor errors."],
  ["m", "Which stdlib function is an adapter from comparison functions to key functions?", ["functools.cmp_to_key","functools.reduce","operator.itemgetter","itertools.chain"], 0, "Old cmp API → new key API."],
  ["m", "io.TextIOWrapper adapts…", ["text to bytes storage","files to sockets","a binary stream to a text stream interface","JSON to dicts"], 2, "Bytes ↔ str with an encoding."],
  ["m", "Why does len(adapter) fail even if __getattr__ forwards everything?", ["len is slow","Special methods are looked up on the type, bypassing __getattr__","Adapters cannot have len","It works"], 1, "Define dunders explicitly."],
  ["m", "What belongs inside an adapter?", ["Translation of calls, data, units and errors","Business rules","Database transactions","UI logic"], 0, "Adapters translate; they do not decide."],
  ["m", "You protect your own model from a foreign system with a layer of translators. What is this layer called in domain-driven design?", ["A facade","A proxy chain","A flyweight pool","An anti-corruption layer"], 3, "It keeps the terms, units and states of the other system outside."],
  ["m", "In “ports and adapters”, who defines the ports?", ["The database driver","The web framework","The core of your program, by what it needs","Each adapter for itself"], 2, "The adapters implement what the core has asked for."],
  ["m", "Adapter vs Facade?", ["Same","Adapter makes one interface match an existing target; Facade offers a new simpler interface over many objects","Facade changes one interface","Adapter simplifies subsystems"], 1, "Convert vs simplify."],
  ["m", "What distinguishes Adapter from Decorator?", ["Nothing, the code is identical","Decorator changes the interface; Adapter keeps it","Only an adapter holds another object","Adapter changes the interface; Decorator keeps it and adds behaviour"], 3, "Both wrap an object. The interface outside is the difference."],
  ["m", "What distinguishes Adapter from Bridge?", ["Adapter needs inheritance, Bridge does not","Bridge is applied afterwards, Adapter in advance","Adapter makes finished parts fit afterwards; Bridge separates two sides in advance","Bridge works for functions only"], 2, "One is a repair at the border, the other a plan."],
  ["m", "Where should raise ProviderError be translated?", ["In the adapter: raise DomainError(...) from e","In the client","Nowhere","In a global handler only"], 0, "Keep the cause with from e."],
  ["m", "asgiref’s WsgiToAsgi is an example of…", ["Adapter between server interfaces","Observer","Flyweight","Memento"], 0, "Run WSGI apps under ASGI servers."],
  ["m", "A provider suddenly sends a payment state that your adapter does not know. What should the adapter do?", ["Treat it as paid, as most payments are paid","Raise an error, or mark it as unknown so that somebody looks at it","Ignore the whole message silently","Pass the foreign text on"], 1, "Ignore unknown extra fields, but never guess unknown values."],
  ["m", "An adapter that implements only 3 of 5 target methods should…", ["silently return None","raise random errors","make gaps explicit (NotImplementedError) or narrow the target","subclass the client"], 2, "Avoid partial adaptation surprises."],
  ["m", "functools.partial can act as an adapter by…", ["caching results","changing return types","adding locks","fixing some arguments so a function fits a narrower signature"], 3, "Adapting call signatures."],
  ["o", `class Legacy:
    def print_text(self, s, upper): return s.upper() if upper else s
class Adapter:
    def __init__(self, legacy): self.legacy = legacy
    def print(self, msg): return self.legacy.print_text(msg, upper=True)
print(Adapter(Legacy()).print("hi"))`, ["HI","hi","TypeError","None"], 0, "Target method translated to adaptee call."],
  ["o", `import functools
def compare(a, b): return len(b) - len(a)
print(sorted(["a", "ccc", "bb"], key=functools.cmp_to_key(compare)))`, ["['a', 'bb', 'ccc']","['ccc', 'bb', 'a']","['a', 'ccc', 'bb']","TypeError"], 1, "cmp_to_key adapts a comparison to a key. This one puts the longest first."],
  ["o", `import io
w = io.TextIOWrapper(io.BytesIO("café".encode("utf-8")), encoding="utf-8")
print(w.read())`, ["b'caf\\xc3\\xa9'","caf","UnicodeDecodeError","café"], 3, "Binary stream adapted to text."],
  ["o", `class Inner:
    def a(self): return "a"
    def b(self): return "b"
class Ad:
    def __init__(self, i): self._i = i
    def a(self): return "A!"
    def __getattr__(self, n): return getattr(self._i, n)
x = Ad(Inner())
print(x.a(), x.b())`, ["a b","A! AttributeError","A! b","a A!"], 2, "Override some, forward the rest."],
  ["o", `class Ad:
    def __init__(self, items): self._items = items
    def __getattr__(self, n): return getattr(self._items, n)
x = Ad([1, 2])
x.append(3)
try:
    print(len(x))
except TypeError:
    print("no len", x._items)`, ["3","no len [1, 2, 3]","2","AttributeError"], 1, "append forwarded; len() bypasses __getattr__."],
  ["o", `class ProviderError(Exception): pass
class Declined(Exception): pass
def sdk(): raise ProviderError("limit")
def charge():
    try:
        sdk()
    except ProviderError as e:
        raise Declined(str(e)) from e
try:
    charge()
except Declined as e:
    print(e, type(e.__cause__).__name__)`, ["limit None","Declined limit","ProviderError","limit ProviderError"], 3, "Translate and keep the cause."],
  ["o", `from decimal import Decimal
print(int(19.99 * 100), int(Decimal("19.99") * 100))`, ["1998 1999","1999 1999","1999 1998","1998 1998"], 0, "The float is a little too small, and int cuts off."],
  ["o", `class Target:
    def request(self): return "target"
class Adaptee:
    def specific(self): return "adaptee"
class ClassAdapter(Target, Adaptee):
    def request(self): return self.specific().upper()
a = ClassAdapter()
print(a.request(), isinstance(a, Adaptee))`, ["target False","adaptee True","ADAPTEE True","ADAPTEE False"], 2, "A class adapter is-a adaptee too."],
  ["o", `import functools
def send(channel, to, body): return f"{channel}:{to}:{body}"
email = functools.partial(send, "email")
print(email("ada", "hi"))`, ["email:ada:hi","ada:hi:email","TypeError","send:email"], 0, "partial adapts a signature."],
  ["o", `def from_vendor(d):
    return {"id": d["orderId"], "total": d["amountCents"] / 100}
print(from_vendor({"orderId": "o1", "amountCents": 1999, "extra": 1}))`, ["{'id': 'o1', 'total': 19.99, 'extra': 1}","{'id': 'o1', 'total': 1999}","KeyError","{'id': 'o1', 'total': 19.99}"], 3, "The adapter takes what it needs and ignores extra fields."],
  ["o", `import io
raw = io.BytesIO(b"abc")
text = io.TextIOWrapper(raw, encoding="utf-8")
print(text.read(), end=" ")
text.close()
print(raw.closed)`, ["abc False","abc True","b'abc' True","ValueError"], 1, "The wrapper takes the stream below with it. detach() would prevent this."],
  ["o", `class Celsius:
    def __init__(self, c): self.c = c
class FahrenheitAdapter:
    def __init__(self, src): self.src = src
    @property
    def f(self): return self.src.c * 9 / 5 + 32
print(FahrenheitAdapter(Celsius(100)).f)`, ["100","212","212.0","180.0"], 2, "Adapting units through a property."],
  ["t", "Explain the Adapter pattern and its participants.", "Adapter converts the interface of an existing class into another interface that clients expect, letting classes work together that otherwise could not. Participants: Target (the interface the client uses), Client, Adaptee (existing class with an incompatible interface) and Adapter (implements Target by translating calls to the Adaptee, and translating results and errors back). The client and adaptee remain unaware of each other."],
  ["t", "Object adapter versus class adapter: which do you prefer and why?", "An object adapter holds an adaptee instance and delegates (composition); it works with any subclass of the adaptee, can be given fakes in tests, can wrap several objects, and couples only to the adaptee’s public interface. A class adapter inherits from both target and adaptee; it can override adaptee behaviour and needs no extra object, but binds to one concrete class, exposes the whole adaptee interface and depends on MRO details. Prefer object adapters."],
  ["t", "What should an adapter translate, and what should it not do?", "It should translate method names and signatures, argument types and units (Decimal to cents), data shapes (vendor DTOs to your dataclasses), and exceptions (vendor errors to domain errors with raise ... from e), so nothing vendor-specific leaks to clients. It should not contain business rules, workflow decisions or domain validation; those belong in the domain or application layer."],
  ["t", "Describe the anti-corruption layer and its relation to Adapter.", "In domain-driven design, an anti-corruption layer is a translation layer between your domain and an external system with a different model. It is made of adapters (and sometimes facades) that convert the external concepts, data and errors into your domain language, so the external model never leaks into your core. Hexagonal architecture generalises this: the domain defines ports, and adapters implement them for databases, HTTP APIs and vendors."],
  ["t", "Give examples of Adapter in the Python standard library.", "io.TextIOWrapper adapts a binary stream to a text stream; codecs.getreader/getwriter adapt streams to an encoding; socket.makefile adapts a socket to a file object; functools.cmp_to_key adapts a comparison function to a key function; io.StringIO/BytesIO adapt strings/bytes to the file interface; sqlite3.register_adapter adapts Python types to SQL values; asgiref WsgiToAsgi and AsyncToSync adapt between interfaces in the ecosystem."],
  ["t", "How do you write an adapter that changes only a few methods of a large interface?", "Hold the adaptee, implement the methods that need translation, and forward everything else with __getattr__(self, name): return getattr(self._adaptee, name), which is called only for attributes not found normally. Remember that special methods (__len__, __iter__, __enter__, operators) bypass __getattr__ and must be defined explicitly if needed. Be careful that forwarding everything does not hide which parts are actually adapted."],
  ["t", "Compare Adapter, Facade, Decorator, Proxy and Bridge.", "Adapter changes an interface to match an existing target (convert). Facade defines a new, simpler interface over a subsystem of many objects (simplify). Decorator keeps the same interface and adds behaviour, and is stackable (enhance). Proxy keeps the same interface and controls access, often managing the subject’s lifecycle (control). Bridge separates abstraction from implementation by design so both vary independently (separate); Adapter is applied after the fact."],
  ["t", "How would you integrate two payment providers behind one interface?", "Define a PaymentGateway Protocol with charge(amount: Decimal, currency) -> ChargeResult and refund(charge_id). Write one object adapter per provider SDK that converts amounts and currencies, maps responses to ChargeResult, translates provider exceptions into PaymentDeclined/PaymentUnavailable with raise from, and handles idempotency keys. Choose the adapter from configuration at the composition root, test adapters against recorded responses, and test checkout logic with a fake gateway."],
  ["t", "What is a leaky adapter and how do you deal with capabilities the adaptee lacks?", "A leaky adapter cannot honestly satisfy the target interface, for example a provider without refunds or with different consistency guarantees, so the abstraction leaks. Make it explicit: raise NotImplementedError with a clear message, expose capability flags, split the target into smaller Protocols (interface segregation) so clients depend only on what they need, or document the difference. Never silently return fake success."],
  ["t", "How does Adapter support the open/closed principle?", "Client code depends on the Target interface. Supporting a new vendor or legacy component means writing a new adapter class that implements Target; the client and existing adapters are not modified. Selection happens at the composition root, so adding a provider is extension rather than modification."],
  ["c", "Payment adapter that translates units and errors", "Given vendor SDK `VendorSdk.make_payment(cents, iso_currency, key)` returning `{\"data\": {\"id\": ...}}` or raising `ProviderError`, write `VendorAdapter(sdk)` with `charge(amount: Decimal, currency: str) -> str` that converts to integer cents, uppercases the currency, passes keys \"k1\", \"k2\", ... (incrementing per call), returns the id, and raises `PaymentDeclined(str(e))` from the ProviderError.", `from decimal import Decimal

class ProviderError(Exception): pass
class PaymentDeclined(Exception): pass

class VendorSdk:
    def __init__(self): self.calls = []
    def make_payment(self, cents, iso_currency, key):
        self.calls.append((cents, iso_currency, key))
        if cents > 100_000:
            raise ProviderError("limit exceeded")
        return {"data": {"id": "tx_" + key}}

class VendorAdapter:
    def __init__(self, sdk): self.sdk = sdk
    def charge(self, amount, currency):
        return self.sdk.make_payment(amount, currency, "k")`, `sdk = VendorSdk()
gw = VendorAdapter(sdk)
assert gw.charge(Decimal("12.50"), "inr") == "tx_k1"
assert gw.charge(Decimal("3"), "usd") == "tx_k2"
assert sdk.calls[:2] == [(1250, "INR", "k1"), (300, "USD", "k2")]
try:
    gw.charge(Decimal("5000"), "inr")
    raise AssertionError
except PaymentDeclined as e:
    assert str(e) == "limit exceeded" and isinstance(e.__cause__, ProviderError)`, `from decimal import Decimal

class ProviderError(Exception): pass
class PaymentDeclined(Exception): pass

class VendorSdk:
    def __init__(self): self.calls = []
    def make_payment(self, cents, iso_currency, key):
        self.calls.append((cents, iso_currency, key))
        if cents > 100_000:
            raise ProviderError("limit exceeded")
        return {"data": {"id": "tx_" + key}}

class VendorAdapter:
    def __init__(self, sdk):
        self.sdk, self.n = sdk, 0
    def charge(self, amount, currency):
        self.n += 1
        cents = int((amount * 100).to_integral_value())
        try:
            resp = self.sdk.make_payment(cents, currency.upper(), f"k{self.n}")
        except ProviderError as e:
            raise PaymentDeclined(str(e)) from e
        return resp["data"]["id"]`],
  ["c", "Forwarding adapter with explicit dunders", "Write `ReadOnlyList(items)` that adapts a list to a read-only interface: forwards non-mutating attributes (`index`, `count`, `copy`) via `__getattr__`, raises `AttributeError` for `append`, `extend`, `pop`, `remove`, `insert`, `clear`, `sort`, `reverse`, and supports `len()`, iteration, indexing and `in` by defining the dunders explicitly.", `class ReadOnlyList:
    def __init__(self, items):
        self._items = items
    def __getattr__(self, name):
        return getattr(self._items, name)`, `r = ReadOnlyList([3, 1, 3])
assert len(r) == 3 and list(r) == [3, 1, 3] and r[1] == 1 and 3 in r
assert r.count(3) == 2 and r.index(1) == 1
for name in ("append", "pop", "sort", "clear"):
    try:
        getattr(r, name)
        raise AssertionError(name)
    except AttributeError:
        pass
assert r.copy() == [3, 1, 3]`, `class ReadOnlyList:
    BLOCKED = {"append", "extend", "pop", "remove", "insert", "clear", "sort", "reverse"}
    def __init__(self, items):
        self._items = items
    def __getattr__(self, name):
        if name in self.BLOCKED:
            raise AttributeError(f"{name} not allowed on ReadOnlyList")
        return getattr(self._items, name)
    def __len__(self): return len(self._items)
    def __iter__(self): return iter(self._items)
    def __getitem__(self, i): return self._items[i]
    def __contains__(self, x): return x in self._items`],
  ["c", "Data adapter for a vendor DTO", "Write a frozen dataclass `Order(id: str, total: Decimal, status: str)` and function `from_vendor(d: dict) -> Order` adapting `{\"orderId\": \"o1\", \"amountCents\": 1999, \"state\": \"PAID\"}` into `Order(\"o1\", Decimal(\"19.99\"), \"paid\")`. Status must be lowercased and mapped: \"PAID\"→\"paid\", \"PENDING\"→\"pending\", \"VOID\"→\"cancelled\"; unknown states raise ValueError. Also write `to_vendor(order)` doing the reverse.", `from dataclasses import dataclass
from decimal import Decimal

@dataclass
class Order:
    id: str
    total: float
    status: str

def from_vendor(d):
    return Order(d["orderId"], d["amountCents"], d["state"])`, `from decimal import Decimal
o = from_vendor({"orderId": "o1", "amountCents": 1999, "state": "PAID"})
assert o == Order("o1", Decimal("19.99"), "paid")
assert from_vendor({"orderId": "o2", "amountCents": 5, "state": "VOID"}).status == "cancelled"
assert to_vendor(o) == {"orderId": "o1", "amountCents": 1999, "state": "PAID"}
try:
    from_vendor({"orderId": "x", "amountCents": 1, "state": "WEIRD"})
    raise AssertionError
except ValueError:
    pass
try:
    o.status = "x"
    raise AssertionError("frozen")
except Exception as e:
    assert type(e).__name__ == "FrozenInstanceError"`, `from dataclasses import dataclass
from decimal import Decimal

@dataclass(frozen=True)
class Order:
    id: str
    total: Decimal
    status: str

IN = {"PAID": "paid", "PENDING": "pending", "VOID": "cancelled"}
OUT = {v: k for k, v in IN.items()}

def from_vendor(d):
    try:
        status = IN[d["state"]]
    except KeyError:
        raise ValueError(f"unknown state {d['state']}") from None
    return Order(d["orderId"], Decimal(d["amountCents"]) / 100, status)

def to_vendor(order):
    return {"orderId": order.id, "amountCents": int(order.total * 100), "state": OUT[order.status]}`],
],
/* == end dp-adapter == */
/* == dp-bridge == */
'dp-bridge': [
  ["m", "What is the intent of Bridge?", ["Convert interfaces","Share state","Decouple an abstraction from its implementation so both can vary independently","Notify observers"], 2, "Two hierarchies joined by composition."],
  ["m", "Modelling 3 kinds of message × 3 ways of sending with inheritance needs up to…", ["9 classes","3 classes","6 classes","1 class"], 0, "One for each combination: m × n."],
  ["m", "With Bridge, the same design needs about…", ["9 classes","m + n = 6 classes","1 class","18 classes"], 1, "Each axis grows independently."],
  ["m", "In Bridge, the “implementation” means…", ["any subclass","the client","the tests","the low-level, platform-specific half the abstraction delegates to"], 3, "E.g. channels, renderers, drivers."],
  ["m", "Which participant holds the reference that forms the bridge?", ["Abstraction","ConcreteImplementor","Client","Product"], 0, "Abstraction has-an Implementor."],
  ["m", "A good implementor interface is…", ["identical to the abstraction’s","small and primitive, composed by abstractions into richer behaviour","as large as possible","empty"], 1, "Otherwise the explosion just moves."],
  ["m", "How should a feature only Slack supports be handled?", ["Add it to Channel and fake it elsewhere","isinstance(channel, SlackChannel) in abstractions","Drop Slack","Capability flags or an optional sub-interface"], 3, "Avoid lowest-common-denominator traps."],
  ["m", "What is the difference between Bridge and Strategy?", ["Their structure is completely different","Strategy needs inheritance, Bridge does not","Same structure: Bridge splits two growing families, Strategy swaps one algorithm","Bridge works only for user interfaces"], 2, "The picture is the same, the reason is another."],
  ["m", "What is the difference between Bridge and Adapter?", ["Bridge separates two sides in advance; Adapter makes finished parts fit afterwards","There is none","Adapter is planned, Bridge is a repair","Adapter works without composition"], 0, "A plan against a repair."],
  ["m", "Which stdlib design is a Bridge?", ["list.sort","json.dumps","Logger (abstraction) holding Handlers (implementors)","range"], 2, "Both sides grow independently."],
  ["m", "matplotlib Figure drawing through Agg/SVG/PDF canvases is…", ["Observer","Bridge","Memento","Singleton"], 1, "Backends are implementors."],
  ["m", "Can a Bridge implementation be swapped at run time?", ["No","Only with metaclasses","Only before __init__","Yes, it is just an attribute"], 3, "Failover, A/B tests."],
  ["m", "What is a sign the bridge has collapsed?", ["Many implementors","Abstractions checking isinstance(self.channel, SlackChannel)","Using Protocols","Injecting implementors"], 1, "Coupled to concrete implementors again."],
  ["m", "Who should usually own the implementor’s lifecycle (connections)?", ["The composition root","Each abstraction","The implementor itself only","Nobody"], 0, "Abstractions should not close shared implementors."],
  ["m", "Ports and adapters (hexagonal architecture) relates to Bridge because…", ["it uses inheritance","it is the same as Facade","it avoids interfaces","ports are implementor interfaces and adapters are concrete implementors"], 3, "Bridge at system scale."],
  ["m", "Which is NOT a good reason to introduce Bridge?", ["Two independent things that both vary","Switching the lower side at run time","One way of sending, and no second one in sight","Avoiding m × n classes"], 2, "An interface guessed from a single example is usually wrong."],
  ["m", "Three kinds of message differ only in prefix, number of tries and waiting time. What is the simplest form in Python?", ["Three classes with an abstract base class","Three metaclasses","Three values of one frozen dataclass","Three copies of the send function"], 2, "Not every variant needs a class. The separation is what counts."],
  ["m", "io.BufferedReader over a raw stream is an example of…", ["Bridge (buffering abstraction over any raw implementation)","Singleton","Prototype","Interpreter"], 0, "Raw streams are implementors."],
  ["m", "An SMS holds 160 characters, a mail any number. How does the upper side find out?", ["With isinstance(channel, Sms)","It shortens every text to 160","It tries, and catches the error","It asks the channel for its limit"], 3, "Ask for a property and not for the class, so a new channel needs no change above."],
  ["m", "Bridge mainly serves which principles?", ["Only Liskov","Open/closed on both axes and single responsibility","YAGNI","DRY only"], 1, "High-level vs platform details."],
  ["o", `class Email:
    def deliver(self, to, body): return f"email {to}: {body}"
class Sms:
    def deliver(self, to, body): return f"sms {to}: {body}"
class Note:
    def __init__(self, ch): self.ch = ch
    def send(self, to, t): return self.ch.deliver(to, t)
class Urgent(Note):
    def send(self, to, t): return self.ch.deliver(to, "!" + t.upper())
print(Urgent(Sms()).send("ops", "down"))`, ["email ops: !DOWN","sms ops: down","AttributeError","sms ops: !DOWN"], 3, "Refined abstraction + concrete implementor."],
  ["o", `class Mail:
    limit = None
class Sms:
    limit = 7
def fit(channel, text):
    return text if channel.limit is None else text[:channel.limit]
print(fit(Mail(), "disk is full"), fit(Sms(), "disk is full"))`, ["disk is disk is full","disk is full disk is","disk is full disk is full","TypeError"], 1, "The channel describes itself. The function does not ask for its class."],
  ["o", `class A:
    def deliver(self, t): return "A:" + t
class B:
    def deliver(self, t): return "B:" + t
class N:
    def __init__(self, ch): self.ch = ch
    def send(self, t): return self.ch.deliver(t)
n = N(A())
first = n.send("x")
n.ch = B()
print(first, n.send("x"))`, ["A:x A:x","B:x B:x","A:x B:x","AttributeError"], 2, "Runtime swap of the implementor."],
  ["o", `import logging, io
buf = io.StringIO()
log = logging.getLogger("bridge-demo")
log.setLevel(logging.INFO)
log.addHandler(logging.StreamHandler(buf))
log.propagate = False
log.info("hello")
print(buf.getvalue().strip())`, ["hello","INFO:bridge-demo:hello","","None"], 0, "Logger delegates output to its handler."],
  ["o", `from dataclasses import dataclass
@dataclass
class Note:
    deliver: object
    prefix: str = ""
    def send(self, t): return self.deliver(self.prefix + t)
print(Note(str.upper, "re: ").send("hi"))`, ["re: hi","re: HI","RE: HI","TypeError"], 2, "Implementor as a callable."],
  ["o", `class Shape:
    def __init__(self, r): self.r = r
class Circle(Shape):
    def draw(self): return self.r.circle(2)
class Svg:
    def circle(self, n): return f"<circle r={n}>"
class Ascii:
    def circle(self, n): return "o" * n
print(Circle(Svg()).draw(), Circle(Ascii()).draw())`, ["<circle r=2> oo","<circle r=2> o","oo <circle r=2>","AttributeError"], 0, "One shape, two renderers, and no class for the combination."],
  ["o", `from typing import Protocol
class Channel(Protocol):
    def deliver(self, to: str, body: str) -> str: ...
class Threaded(Protocol):
    def reply(self, thread: str, body: str) -> str: ...
class Slack:
    def deliver(self, to, body): return "slack"
    def reply(self, thread, body): return "thread " + thread
s = Slack()
print(hasattr(s, "reply"), s.reply("t1", "x"))`, ["False thread t1","True slack","TypeError","True thread t1"], 3, "Optional capability modelled separately."],
  ["o", `class Digest:
    def __init__(self, ch): self.ch, self.items = ch, []
    def add(self, t): self.items.append(t)
    def send(self): return self.ch(f"{len(self.items)}: " + "; ".join(self.items))
d = Digest(lambda b: "mail<" + b + ">")
d.add("a"); d.add("b")
print(d.send())`, ["mail<a; b>","mail<2: a; b>","2: a; b","TypeError"], 1, "Higher-level behaviour built from a primitive."],
  ["o", `class Remote:
    def __init__(self, device): self.device = device
    def toggle(self):
        self.device.on = not self.device.on
        return self.device.on
class TV:
    on = False
class Radio:
    on = True
print(Remote(TV()).toggle(), Remote(Radio()).toggle())`, ["False True","True True","AttributeError","True False"], 3, "The classic remote × device bridge."],
  ["o", `class Base:
    def __init__(self, impl): self.impl = impl
    def op(self): return "[" + self.impl() + "]"
class Loud(Base):
    def op(self): return super().op().upper()
print(Loud(lambda: "quiet").op())`, ["[quiet]","[QUIET]","QUIET","TypeError"], 1, "Refinements reuse the base abstraction."],
  ["o", `import io
raw = io.BytesIO(b"line1\\nline2\\n")
buf = io.BufferedReader(raw)
print(buf.readline(), type(buf.raw).__name__)`, ["line1 BytesIO","b'line1' BufferedReader","b'line1\\n' BytesIO","TypeError"], 2, "Buffering abstraction over a raw implementation."],
  ["o", `class N:
    def __init__(self, ch): self.ch = ch
    def send(self, t):
        if type(self.ch).__name__ == "Slack":
            return "special"
        return self.ch.deliver(t)
class Slack:
    def deliver(self, t): return t
print(N(Slack()).send("x"))`, ["special","x","Slack","None"], 0, "A type check on the implementor: the bridge has collapsed."],
  ["t", "Explain Bridge with a concrete example.", "Bridge splits a design into two hierarchies joined by composition: an abstraction (what clients use) and an implementor (the low-level, platform-specific work). Example: notifications come in kinds (plain, urgent, digest) and are delivered over channels (email, SMS, Slack). Notification holds a Channel; UrgentNotification and DigestNotification refine the abstraction; EmailChannel, SmsChannel and SlackChannel implement Channel.deliver. Instead of 3 × 3 subclasses you write 3 + 3 classes, add a channel or a kind independently, and can swap the channel at run time."],
  ["t", "How do you design a good implementor interface?", "Make it a small set of primitive operations that every implementation can perform honestly (deliver(recipient, body)), and let abstractions compose them into richer behaviour (retries, formatting, batching). If the implementor mirrors the abstraction one-to-one, the explosion simply moves. Handle features only some implementations support with capability flags or optional sub-interfaces rather than forcing every implementor to fake them."],
  ["t", "Bridge and Strategy have the same structure. How do they differ?", "Strategy encapsulates one interchangeable algorithm inside a context, chosen by the client, to vary how one task is done. Bridge separates two whole hierarchies that both grow over time (abstractions and implementations) and is designed up front; the implementor typically offers several primitive operations, and both sides are extended independently. The structural similarity is real; the intent and scope differ."],
  ["t", "Give real-world examples of Bridge.", "Python logging: Logger (level filtering, hierarchy, propagation) delegates output to Handlers (StreamHandler, FileHandler, SysLogHandler, HTTPHandler), and both sides grow independently; Formatters are another split. matplotlib: Figure/Axes draw through a backend canvas (Agg, SVG, PDF, Qt). SQLAlchemy Engine/Session over dialects and DB-API drivers. io.BufferedReader over any raw stream. Device drivers and GUI toolkits over native widgets."],
  ["t", "What are the consequences of Bridge?", "Benefits: m + n classes instead of m × n; abstractions and implementations extend independently (open/closed on both axes); implementation details are hidden from clients; implementations can be switched at run time; single responsibility between high-level logic and platform details. Costs: more up-front design and indirection, the risk of a badly chosen split that is hard to change later, and overkill when there is only one axis of variation."],
  ["t", "How does Bridge relate to hexagonal (ports and adapters) architecture?", "In hexagonal architecture the domain defines ports (interfaces for persistence, messaging, external services) and infrastructure provides adapters implementing them. The domain/application logic is the abstraction side, ports are the implementor interface, and adapters are concrete implementors, often wrapping vendor SDKs. It is Bridge applied at system scale, with dependency inversion pointing towards the domain."],
  ["t", "What pitfalls should you avoid when using Bridge?", "Introducing it before a second axis of variation exists; implementor interfaces that are too large or that mirror the abstraction; abstractions doing isinstance checks on concrete implementors (the bridge collapses); lowest-common-denominator interfaces with fake implementations; and unclear ownership of implementor lifecycles such as shared connections closed by one abstraction."],
  ["t", "Why is Python’s logging module considered a good Bridge?", "Application code uses one abstraction, Logger, with levels, names, hierarchy and propagation. Where and how records are emitted is delegated to Handler implementations, which can be added, removed or replaced through configuration without touching logging calls. New handlers (cloud logging, Slack) and new logger behaviours evolve independently, which is exactly the Bridge intent."],
  ["t", "How would you implement Bridge idiomatically in Python?", "Define the implementor as a typing.Protocol (or a single callable for one-operation implementors), inject it through the abstraction’s constructor, and select implementations by configuration at the composition root (a dict from names to implementor classes). Keep abstractions small, possibly dataclasses, and model refinements by composition (a prefix, a retry policy) where subclassing is unnecessary."],
  ["t", "When would you combine Bridge with Abstract Factory or Adapter?", "An Abstract Factory can create compatible abstraction–implementor pairs for an environment (for example a per-tenant notification setup). Concrete implementors frequently are Adapters over third-party SDKs (an SmsChannel adapting a Twilio client). The combination lets you describe a design precisely: notifications bridge to channels, each channel adapts a provider, and a factory selects channels per tenant."],
  ["c", "Notifications × channels with a runtime swap", "Write implementors `EmailChannel` and `SmsChannel` with `deliver(to, body)` returning `\"email:to:body\"` and `\"sms:to:body\"` (SMS truncates body to 10 chars). Write `Notification(channel)` with `send(to, text)`, and `UrgentNotification` that sends `\"URGENT \" + text.upper()`. A channel can be replaced by assigning `.channel`.", `class EmailChannel:
    def deliver(self, to, body): return "email:" + to + ":" + body

class Notification:
    def send(self, to, text):
        return EmailChannel().deliver(to, text)`, `assert Notification(EmailChannel()).send("ada", "hi") == "email:ada:hi"
assert Notification(SmsChannel()).send("bob", "0123456789abc") == "sms:bob:0123456789"
u = UrgentNotification(SmsChannel())
assert u.send("ops", "db") == "sms:ops:URGENT DB"
u.channel = EmailChannel()
assert u.send("ops", "disk full") == "email:ops:URGENT DISK FULL"`, `class EmailChannel:
    def deliver(self, to, body): return f"email:{to}:{body}"

class SmsChannel:
    def deliver(self, to, body): return f"sms:{to}:{body[:10]}"

class Notification:
    def __init__(self, channel):
        self.channel = channel
    def send(self, to, text):
        return self.channel.deliver(to, text)

class UrgentNotification(Notification):
    def send(self, to, text):
        return self.channel.deliver(to, "URGENT " + text.upper())`],
  ["c", "Shapes × renderers", "Write renderers `SvgRenderer` (`circle(r)` → `\"<circle r=R/>\"`, `rect(w, h)` → `\"<rect w=W h=H/>\"`) and `TextRenderer` (`circle(r)` → `\"circle(R)\"`, `rect(w, h)` → `\"rect(WxH)\"`). Write shapes `Circle(renderer, r)` and `Rect(renderer, w, h)` with `draw()`, and `Group(renderer, shapes)` whose draw joins children with \" \". Return the class count needed: function `class_count(shapes, renderers)` returns shapes + renderers.", `class SvgRenderer:
    def circle(self, r): return f"<circle r={r}/>"

class Circle:
    def __init__(self, renderer, r):
        self.r = r
    def draw(self):
        return SvgRenderer().circle(self.r)

def class_count(shapes, renderers):
    return shapes * renderers`, `t, s = TextRenderer(), SvgRenderer()
assert Circle(t, 2).draw() == "circle(2)"
assert Rect(s, 3, 4).draw() == "<rect w=3 h=4/>"
assert Group(t, [Circle(t, 1), Rect(t, 2, 5)]).draw() == "circle(1) rect(2x5)"
assert class_count(3, 4) == 7`, `class SvgRenderer:
    def circle(self, r): return f"<circle r={r}/>"
    def rect(self, w, h): return f"<rect w={w} h={h}/>"

class TextRenderer:
    def circle(self, r): return f"circle({r})"
    def rect(self, w, h): return f"rect({w}x{h})"

class Shape:
    def __init__(self, renderer):
        self.renderer = renderer

class Circle(Shape):
    def __init__(self, renderer, r):
        super().__init__(renderer); self.r = r
    def draw(self): return self.renderer.circle(self.r)

class Rect(Shape):
    def __init__(self, renderer, w, h):
        super().__init__(renderer); self.w, self.h = w, h
    def draw(self): return self.renderer.rect(self.w, self.h)

class Group(Shape):
    def __init__(self, renderer, shapes):
        super().__init__(renderer); self.shapes = shapes
    def draw(self): return " ".join(s.draw() for s in self.shapes)

def class_count(shapes, renderers):
    return shapes + renderers`],
  ["c", "Capability-aware bridge", "Define `Channel` and `Threaded` as `@runtime_checkable` Protocols (`deliver(to, body)` and `reply(thread_id, body)`). Write `SlackChannel` (supports both; reply returns `\"slack-thread:ID:body\"`, deliver returns `\"slack:to:body\"`) and `EmailChannel` (deliver only, `\"email:to:body\"`). Write `Conversation(channel).respond(to, body, thread_id=None)` that replies in thread when a thread id is given AND the channel is `Threaded`, otherwise delivers.", `class SlackChannel:
    def deliver(self, to, body): return f"slack:{to}:{body}"

class EmailChannel:
    def deliver(self, to, body): return f"email:{to}:{body}"

class Conversation:
    def __init__(self, channel): self.channel = channel
    def respond(self, to, body, thread_id=None):
        if type(self.channel).__name__ == "SlackChannel":
            return self.channel.reply(thread_id, body)
        return self.channel.deliver(to, body)`, `s, e = SlackChannel(), EmailChannel()
assert isinstance(s, Threaded) and not isinstance(e, Threaded) and isinstance(e, Channel)
assert Conversation(s).respond("dev", "ok", thread_id="T1") == "slack-thread:T1:ok"
assert Conversation(s).respond("dev", "ok") == "slack:dev:ok"
assert Conversation(e).respond("ada", "hi", thread_id="T1") == "email:ada:hi"`, `from typing import Protocol, runtime_checkable

@runtime_checkable
class Channel(Protocol):
    def deliver(self, to: str, body: str) -> str: ...

@runtime_checkable
class Threaded(Protocol):
    def reply(self, thread_id: str, body: str) -> str: ...

class SlackChannel:
    def deliver(self, to, body): return f"slack:{to}:{body}"
    def reply(self, thread_id, body): return f"slack-thread:{thread_id}:{body}"

class EmailChannel:
    def deliver(self, to, body): return f"email:{to}:{body}"

class Conversation:
    def __init__(self, channel): self.channel = channel
    def respond(self, to, body, thread_id=None):
        if thread_id is not None and isinstance(self.channel, Threaded):
            return self.channel.reply(thread_id, body)
        return self.channel.deliver(to, body)`],
],
/* == end dp-bridge == */
/* == dp-composite == */
'dp-composite': [
  ["m", "What is the intent of Composite?", ["Add behaviour by wrapping","Share state","Convert interfaces","Compose objects into trees and treat individual objects and compositions uniformly"], 3, "Part–whole hierarchies."],
  ["m", "How does a Composite implement an operation?", ["Forwards to its children and aggregates the results","Raises NotImplementedError","Copies its children","Ignores children"], 0, "Recursion written once."],
  ["m", "“Has everybody in the group confirmed?” is written as `all(p.ok for p in group.people())`. What does an empty group answer?", ["False","None","True","It raises a ValueError"], 2, "all of nothing is True. Decide for each operation what an empty group should mean."],
  ["m", "“Transparent” composite design puts add()/remove() on…", ["only Composite","Component (every node)","the Client","Leaf only"], 1, "Uniform but runtime errors on leaves."],
  ["m", "“Safe” composite design puts add()/remove() on…", ["Component","Leaf","a global","only Composite"], 3, "Misuse becomes a type error."],
  ["m", "Which design does typed modern Python usually prefer?", ["Transparent","Safe","Neither","Both at once"], 1, "Type checkers catch misuse."],
  ["m", "Why prefer generators for traversal (walk())?", ["They give search, filter and aggregation via the iterator toolbox lazily","They are required","They avoid recursion entirely","They sort nodes"], 0, "yield from child.walk()."],
  ["m", "What limits recursive traversal of very deep trees?", ["Memory only","The GIL","sys.getrecursionlimit() (1000 by default)","Nothing"], 2, "Use an explicit stack."],
  ["m", "What must add() prevent?", ["Cycles and nodes having two parents","Duplicate names only","Leaves","Sorting"], 0, "Cycles make recursion infinite."],
  ["m", "Caching aggregates (size) on composites requires…", ["nothing","weak references","invalidation up the parent chain on every change","threads"], 2, "Stale caches are a classic bug."],
  ["m", "Why might parent links use weakref.ref?", ["Speed","So children do not keep parents alive","Python requires it","For pickling"], 1, "Avoid reference cycles keeping trees alive."],
  ["m", "Which bug does `def __init__(self, name, children=[])` cause?", ["None","SyntaxError","Infinite recursion","All folders share one children list"], 3, "Mutable default argument."],
  ["m", "Which stdlib module is built on Composite?", ["math","random","ast","time"], 2, "Nodes contain nodes."],
  ["m", "xml.etree.ElementTree.Element is a composite because…", ["it parses XML","it is immutable","it uses threads","elements contain child elements and share one interface"], 3, "Iterable tree of elements."],
  ["m", "scikit-learn Pipeline is a composite because…", ["it has the same fit/transform interface as an estimator and forwards to children","it is fast","it caches","it is a singleton"], 0, "Composite estimator."],
  ["m", "What distinguishes Decorator from Composite?", ["Nothing, both hold objects of the same interface","Decorator wraps one object and adds behaviour; Composite has many and combines results","Composite wraps one object, Decorator many","Decorator changes the interface"], 1, "One against many, adding against combining."],
  ["m", "Sorts of node never change, but new operations are added all the time. What suits this best?", ["One method per operation in each class","A deeper class tree","A metaclass","Plain data classes, and one function with match per operation"], 3, "One new function, and no class has to be opened. ast works like this."],
  ["m", "One person is a member of two groups. What is wrong with `count()` as a sum over the members?", ["It raises a RecursionError","It returns 0","The person is counted twice, since it is no tree any more","Nothing, sums are always right"], 2, "Count different people by a key, for instance with a set or a dict."],
  ["m", "Restricting which children a container may hold (“menus contain items, not users”)…", ["is automatic","needs explicit checks; Composite makes it harder","is impossible","requires Visitor"], 1, "A known cost of generality."],
  ["m", "Event bubbling from a child widget to its parents uses…", ["Composite parent links with a chain of responsibility","Singleton","Prototype","Builder"], 0, "Requests travel up the tree."],
  ["o", `class File:
    def __init__(self, n): self.n = n
    def size(self): return self.n
class Folder:
    def __init__(self, *kids): self.kids = list(kids)
    def size(self): return sum(k.size() for k in self.kids)
root = Folder(File(10), Folder(File(5), File(7)), File(3))
print(root.size())`, ["15","10","TypeError","25"], 3, "Recursive aggregation."],
  ["o", `class Node:
    def __init__(self, name, *kids): self.name, self.kids = name, kids
    def walk(self):
        yield self.name
        for k in self.kids:
            yield from k.walk()
t = Node("a", Node("b", Node("c")), Node("d"))
print(list(t.walk()))`, ["['a', 'b', 'd', 'c']","['a', 'b', 'c', 'd']","['c', 'b', 'd', 'a']","['a']"], 1, "Pre-order traversal with yield from."],
  ["o", `class Folder:
    def __init__(self, name, children=[]):
        self.name, self.children = name, children
a, b = Folder("a"), Folder("b")
a.children.append("x")
print(b.children)`, ["[]","None","['x']","AttributeError"], 2, "Mutable default shared by every Folder."],
  ["o", `class Node:
    def __init__(self): self.children, self.parent = [], None
    def add(self, n):
        p = self
        while p is not None:
            if p is n: raise ValueError("cycle")
            p = p.parent
        n.parent = self; self.children.append(n); return self
a, b = Node(), Node()
a.add(b)
try:
    b.add(a)
except ValueError as e:
    print(e)`, ["cycle","None","RecursionError","ValueError"], 0, "Cycle detection by walking up parents."],
  ["o", `import ast
tree = ast.parse("x = 1 + 2")
print(sum(isinstance(n, ast.Constant) for n in ast.walk(tree)))`, ["1","2","3","0"], 1, "ast.walk traverses the composite."],
  ["o", `import xml.etree.ElementTree as ET
root = ET.fromstring("<a><b/><c><d/></c></a>")
print([e.tag for e in root.iter()])`, ["['a', 'b', 'c', 'd']","['b', 'c', 'd']","['a', 'b', 'c']","['d', 'c', 'b', 'a']"], 0, "Element is a composite."],
  ["o", `class P:
    def __init__(self, n): self.n = n
    def people(self): yield self
class G:
    def __init__(self, *m): self.m = m
    def people(self):
        for x in self.m: yield from x.people()
ada, bo = P("Ada"), P("Bo")
g = G(ada, G(bo, ada))
print(sum(1 for p in g.people()), len(set(g.people())))`, ["2 2","3 3","2 3","3 2"], 3, "Ada hangs in two places. The walk meets her twice, the set keeps her once."],
  ["o", `from collections import deque
class N:
    def __init__(self, v, *k): self.v, self.k = v, k
t = N(1, N(2, N(4)), N(3))
q, out = deque([t]), []
while q:
    n = q.popleft(); out.append(n.v); q.extend(n.k)
print(out)`, ["[1, 2, 4, 3]","[4, 2, 3, 1]","[1, 2, 3, 4]","[1, 3, 2, 4]"], 2, "Breadth-first with a deque."],
  ["o", `class N:
    def __init__(self, v, *k): self.v, self.k = v, list(k)
def walk(root):
    stack = [root]
    while stack:
        n = stack.pop()
        yield n.v
        stack.extend(reversed(n.k))
print(list(walk(N(1, N(2, N(3)), N(4)))))`, ["[1, 4, 2, 3]","[3, 2, 4, 1]","[1, 2, 3, 4]","[1, 2, 4, 3]"], 2, "Iterative depth-first avoids recursion limits."],
  ["o", `class Item:
    def __init__(self, p): self.p = p
    def price(self): return self.p
class Bundle:
    def __init__(self, discount, *items): self.d, self.items = discount, items
    def price(self): return round(sum(i.price() for i in self.items) * (1 - self.d), 2)
print(Bundle(0.1, Item(100), Bundle(0.5, Item(40), Item(60))).price())`, ["150.0","180.0","140.0","135.0"], 3, "Composite with logic around aggregation: (100 + 50) × 0.9."],
  ["o", `class N:
    def __init__(self, name): self.name, self.parent = name, None
    def path(self):
        return (self.parent.path() + "/" if self.parent else "") + self.name
a, b, c = N("root"), N("src"), N("app.py")
b.parent, c.parent = a, b
print(c.path())`, ["app.py","root/src/app.py","src/app.py","/root/src/app.py"], 1, "Parent links let you walk upward."],
  ["o", `class File:
    def __init__(self, n, s): self.name, self.s = n, s
    def walk(self): yield self
class Dir:
    def __init__(self, *k): self.k = k
    def walk(self):
        yield self
        for c in self.k: yield from c.walk()
root = Dir(File("a.py", 5), Dir(File("b.txt", 9), File("c.py", 2)))
print(max((f for f in root.walk() if isinstance(f, File)), key=lambda f: f.s).name)`, ["b.txt","a.py","c.py","TypeError"], 0, "Generators make search easy."],
  ["t", "Explain the Composite pattern and its participants.", "Composite composes objects into tree structures to represent part–whole hierarchies and lets clients treat individual objects and compositions uniformly. Participants: Component (common interface for all nodes, e.g. size(), render()), Leaf (primitive node without children that implements operations directly), Composite (node with children that implements operations by forwarding to children and aggregating results), and Client (uses nodes only through Component). Recursion lives once, inside Composite."],
  ["t", "Compare the transparent and safe designs for child management.", "Transparent: add/remove/children are declared on Component, so every node looks identical, but calling add() on a leaf is meaningless and must fail at run time. Safe: child management exists only on Composite, so misuse is caught by the type checker, but clients must know they hold a composite before adding. GoF leaned transparent; typed modern Python generally prefers safe, with isinstance checks only at construction time rather than inside every operation."],
  ["t", "How do you traverse a composite efficiently in Python?", "Give nodes a walk() generator: a leaf yields itself; a composite yields itself and then yield from child.walk() for each child. Clients then use any(), max(), sum(), filtering and itertools lazily. For very deep trees avoid recursion limits with an explicit stack (pop, then extend with reversed children for pre-order) or a deque for breadth-first traversal."],
  ["t", "What invariants must a composite maintain, and how?", "No cycles (a node cannot be added to itself or to one of its descendants), single parenthood (remove from the old parent before re-adding, or reject), consistent parent links (set in add, cleared in remove), and correct cached aggregates (invalidate caches up the parent chain when the subtree changes). Enforce them in add/remove rather than trusting callers, and create child lists per instance, never as mutable defaults."],
  ["t", "Give real-world examples of Composite.", "Python’s ast module (nodes containing nodes, traversed with ast.walk and NodeVisitor), xml.etree.ElementTree elements, GUI widget trees (tkinter frames containing widgets), the browser DOM and React component trees, Pydantic nested models, file systems, organisation charts, menus, product bundles, and scikit-learn Pipeline and FeatureUnion, which present the estimator interface while forwarding to children."],
  ["t", "What are the consequences of Composite?", "Benefits: uniform treatment of leaves and composites, simple clients, natural recursive algorithms, and open/closed for new node types. Costs: the design can become overly general (constraining which children are allowed needs explicit checks), the component interface can bloat with methods meaningful only for some nodes, and large trees need caching or iterative traversal for performance."],
  ["t", "Compare Composite with Decorator.", "Both build recursive structures of objects sharing one interface. A Decorator has exactly one wrapped component and exists to add behaviour around it; stacks of decorators are chains. A Composite has many children and exists to represent part–whole structure, typically aggregating children’s results. A decorator can be seen as a degenerate composite with one child, but the intents differ."],
  ["t", "How do Visitor, Iterator and Interpreter relate to Composite?", "Iterator flattens a composite into a sequence for traversal. Visitor adds operations (export, validation, metrics) over a composite without changing node classes, dispatching per node type. Interpreter represents grammar rules as a composite abstract syntax tree and evaluates it recursively. Builder is often used to construct composites, and Prototype to duplicate subtrees."],
  ["t", "How would you model product bundles with discounts as a composite?", "Define a Priced protocol with price(). Item(price) is a leaf returning its price. Bundle(discount, items) is a composite whose price() sums children’s prices and applies its own discount, so bundles can contain bundles. Add validation in Bundle (non-empty, discount between 0 and 1), cache totals only with invalidation, and keep rounding rules in one place (Decimal with quantize)."],
  ["t", "What pitfalls are common when implementing Composite?", "Cycles causing infinite recursion; recursion limits on deep trees; the same child added to two parents, which breaks parent links and double counts; stale cached aggregates; mutable default children lists; overly broad component interfaces; and type checks creeping back into clients to enforce child constraints that should be validated in add()."],
  ["c", "File system composite with walk and cycle checks", "Implement `File(name, size)` and `Folder(name)` with `add(node)` (returns self; sets `node.parent`; raises ValueError if adding would create a cycle or if the node already has a parent), `size()`, `walk()` generator (pre-order, yields nodes), and `path()` (names joined with \"/\" from the root).", `class File:
    def __init__(self, name, size):
        self.name, self.nbytes = name, size
    def size(self): return self.nbytes

class Folder:
    def __init__(self, name, children=[]):
        self.name, self.children = name, children
    def add(self, node):
        self.children.append(node)
        return self
    def size(self):
        return len(self.children)`, `tests = Folder("tests").add(File("t.py", 300))
root = Folder("proj").add(File("app.py", 1200)).add(tests)
assert root.size() == 1500
assert [n.name for n in root.walk()] == ["proj", "app.py", "tests", "t.py"]
leaf = list(root.walk())[-1]
assert leaf.path() == "proj/tests/t.py"
try:
    tests.add(root)
    raise AssertionError("cycle")
except ValueError:
    pass
try:
    Folder("other").add(leaf)
    raise AssertionError("two parents")
except ValueError:
    pass
assert Folder("x").children == []`, `class Node:
    def __init__(self, name):
        self.name, self.parent = name, None
    def path(self):
        return (self.parent.path() + "/" if self.parent else "") + self.name

class File(Node):
    def __init__(self, name, size):
        super().__init__(name); self.nbytes = size
    def size(self): return self.nbytes
    def walk(self): yield self

class Folder(Node):
    def __init__(self, name):
        super().__init__(name); self.children = []
    def add(self, node):
        p = self
        while p is not None:
            if p is node:
                raise ValueError("cycle")
            p = p.parent
        if node.parent is not None:
            raise ValueError("already has a parent")
        node.parent = self
        self.children.append(node)
        return self
    def size(self): return sum(c.size() for c in self.children)
    def walk(self):
        yield self
        for c in self.children:
            yield from c.walk()`],
  ["c", "Bundles of priced items", "Write `Item(price)` and `Bundle(discount, *parts)` where parts are Items or Bundles. `price()` on a Bundle sums its parts and applies `(1 - discount)`, rounded to 2 decimals. Bundle must raise ValueError if it has no parts or discount is not within 0 ≤ d < 1. Also write `count_items(node)` counting leaf Items in a tree.", `class Item:
    def __init__(self, price): self.p = price
    def price(self): return self.p

class Bundle:
    def __init__(self, discount, *parts):
        self.d, self.parts = discount, parts
    def price(self):
        return sum(p.p for p in self.parts)`, `b = Bundle(0.1, Item(100), Bundle(0.5, Item(40), Item(60)))
assert b.price() == 135.0
assert count_items(b) == 3 and count_items(Item(5)) == 1
for bad in (lambda: Bundle(0.1), lambda: Bundle(1.0, Item(1)), lambda: Bundle(-0.1, Item(1))):
    try:
        bad()
        raise AssertionError
    except ValueError:
        pass`, `class Item:
    def __init__(self, price): self.p = price
    def price(self): return self.p

class Bundle:
    def __init__(self, discount, *parts):
        if not parts:
            raise ValueError("empty bundle")
        if not 0 <= discount < 1:
            raise ValueError("bad discount")
        self.d, self.parts = discount, parts
    def price(self):
        return round(sum(p.price() for p in self.parts) * (1 - self.d), 2)

def count_items(node):
    if isinstance(node, Item):
        return 1
    return sum(count_items(p) for p in node.parts)`],
  ["c", "Iterative traversal for deep trees", "Write `Node(value, children=None)` (children default to a new list) and two generator functions: `dfs(root)` yielding values in pre-order WITHOUT recursion (explicit stack), and `bfs(root)` yielding values breadth-first with a deque. They must handle a chain 5,000 nodes deep.", `class Node:
    def __init__(self, value, children=[]):
        self.value, self.children = value, children

def dfs(root):
    yield root.value
    for c in root.children:
        yield from dfs(c)

def bfs(root):
    return dfs(root)`, `t = Node(1, [Node(2, [Node(4)]), Node(3)])
assert list(dfs(t)) == [1, 2, 4, 3]
assert list(bfs(t)) == [1, 2, 3, 4]
deep = Node(0)
cur = deep
for i in range(1, 5000):
    nxt = Node(i); cur.children.append(nxt); cur = nxt
assert sum(1 for _ in dfs(deep)) == 5000
assert Node(9).children == []`, `from collections import deque

class Node:
    def __init__(self, value, children=None):
        self.value = value
        self.children = children if children is not None else []

def dfs(root):
    stack = [root]
    while stack:
        n = stack.pop()
        yield n.value
        stack.extend(reversed(n.children))

def bfs(root):
    q = deque([root])
    while q:
        n = q.popleft()
        yield n.value
        q.extend(n.children)`],
],
/* == end dp-composite == */
/* == dp-decorator == */
'dp-decorator': [
  ["m", "What is the intent of Decorator?", ["Convert interfaces","Control access","Share state","Attach responsibilities dynamically by wrapping, as an alternative to subclassing"], 3, "Stackable features at run time."],
  ["m", "What does a decorator share with the object it wraps?", ["The same interface","Its class","Its identity","Nothing"], 0, "That makes it stackable."],
  ["m", "Three optional abilities as subclasses: how many combinations can be needed?", ["3","6","8","9"], 2, "Each ability is there or not: 2ⁿ, so 2 · 2 · 2."],
  ["m", "With decorators, n features need about…", ["2ⁿ classes","n decorator classes","one god class","n² classes"], 1, "Combined at run time."],
  ["m", "In Compression(Encryption(file)), which runs first on write?", ["Compression (the outermost)","Encryption","The file","They run in parallel"], 0, "The outer layer sees the data first on write."],
  ["m", "Which order is right for compress and encrypt?", ["Encrypt then compress","Compress then encrypt","Order never matters","Only encrypt"], 1, "Ciphertext does not compress."],
  ["m", "Why place authorisation outside (before) a cache decorator?", ["Speed","Python requires it","It does not matter","Otherwise a cached response for one user may be served to another"], 3, "Order is a security decision."],
  ["m", "@decorator syntax is equivalent to…", ["subclassing","calling decorator on every call","func = decorator(func) at definition time","a metaclass"], 2, "Runs once at definition."],
  ["m", "Why use functools.wraps in function decorators?", ["Speed","To keep __name__, __doc__, __wrapped__ and signature metadata","To enable caching","To make it thread-safe"], 1, "Introspection and tools rely on it."],
  ["m", "Which special methods are forwarded by __getattr__?", ["All","Only __len__","Only __iter__","None: dunders are looked up on the type"], 3, "Define them explicitly."],
  ["m", "isinstance(Compression(file), FileDataSource) is…", ["True","an error","False: the decorated object is a different object","random"], 2, "Check against the interface."],
  ["m", "Which is a cost of the Decorator pattern?", ["Many small look-alike objects and harder debugging of deep stacks","Fewer classes","No run-time flexibility","It violates open/closed"], 0, "Identity and debugging costs."],
  ["m", "open(\"f\") in text mode returns…", ["a FileIO","a str","a TextIOWrapper wrapping a BufferedReader wrapping a FileIO","a socket"], 2, "Stacked io decorators."],
  ["m", "Django/Starlette middleware is best described as…", ["decorators around the application callable (that may short-circuit)","Singletons","visitors","prototypes"], 0, "Each layer wraps the next."],
  ["m", "What distinguishes Decorator from Proxy?", ["Nothing at all, both names mean the same","Decorator adds an ability to an object it is given; Proxy decides about the access and often creates the object itself","Proxy changes the interface, Decorator does not","Decorator creates the inner object, Proxy never does"], 1, "The picture is the same, the purpose is another."],
  ["m", "What distinguishes Decorator from Strategy?", ["Strategy wraps, Decorator is called from inside","Decorator needs inheritance, Strategy does not","There is no difference in Python","Decorator changes the skin, from outside; Strategy changes the guts, and the core calls it"], 3, "If the core has to know about it, it is a strategy."],
  ["m", "What does `@functools.cache` above a method hold on to?", ["The results and every `self` that has ever called it","Only the results","Nothing, it is emptied with each object","Only the last object"], 0, "self is part of the key, and the cache hangs on the class. Use cached_property."],
  ["m", "`Logged(mailer)` notes each `send`. The core has `send_all`, which calls `self.send` three times. How many lines does `Logged(mailer).send_all(...)` write?", ["Three","One","It raises an AttributeError","None"], 3, "Inside the core self is the core, so its own calls go past the shell."],
  ["m", "A decorator that stores per-user state shared by all requests is…", ["fine","required","a data-leak risk","thread-safe"], 2, "State in decorators needs care."],
  ["m", "`@timed` above an `async def` always reports about 0 ms. Why?", ["Coroutines are not measurable","Calling it only creates the coroutine; the wrapper must be async itself and await inside","The event loop stops the clock","functools.wraps is missing"], 1, "The work starts only with await, when the wrapper has already returned."],
  ["o", `def bold(f):
    return lambda: "<b>" + f() + "</b>"
def italic(f):
    return lambda: "<i>" + f() + "</i>"
@bold
@italic
def text(): return "hi"
print(text())`, ["<i><b>hi</b></i>","hi","<b><i>hi</i></b>","<b>hi</b>"], 2, "The decorator nearest the function is applied first, so bold is outermost."],
  ["o", `import functools
def deco(f):
    @functools.wraps(f)
    def w(*a): return f(*a)
    return w
@deco
def greet():
    "Say hi"
print(greet.__name__, greet.__doc__)`, ["greet Say hi","w None","deco None","greet None"], 0, "wraps copies metadata."],
  ["o", `def deco(f):
    def w(*a): return f(*a)
    return w
@deco
def greet(): pass
print(greet.__name__)`, ["greet","w","deco","None"], 1, "Without wraps, metadata is lost."],
  ["o", `class Src:
    def __init__(self): self.v = ""
    def write(self, d): self.v = d
    def read(self): return self.v
class Rev:
    def __init__(self, s): self.s = s
    def write(self, d): self.s.write(d[::-1])
    def read(self): return self.s.read()[::-1]
class Up:
    def __init__(self, s): self.s = s
    def write(self, d): self.s.write(d.upper())
    def read(self): return self.s.read()
core = Src()
x = Up(Rev(core))
x.write("abc")
print(core.v, x.read())`, ["cba abc","ABC ABC","CBA CBA","CBA ABC"], 3, "Outer Up runs first on write, then Rev; read unwinds."],
  ["o", `import zlib
data = b"abc" * 50
print(len(data), len(zlib.compress(data)) < 30)`, ["150 False","50 True","TypeError","150 True"], 3, "Repetitive plaintext compresses well."],
  ["o", `class Inner:
    def a(self): return "a"
    def b(self): return "b"
class Loud:
    def __init__(self, i): self._i = i
    def a(self): return self._i.a().upper()
    def __getattr__(self, n): return getattr(self._i, n)
x = Loud(Inner())
print(x.a(), x.b(), isinstance(x, Inner))`, ["A b False","A B True","a b False","A b True"], 0, "Forwarding works; identity and type differ."],
  ["o", `import functools
calls = []
@functools.lru_cache(maxsize=2)
def sq(n):
    calls.append(n)
    return n * n
sq(1); sq(2); sq(1); sq(3); sq(2)
print(calls)`, ["[1, 2, 3]","[1, 2, 1, 3, 2]","[1, 2, 3, 2]","[1, 2]"], 2, "LRU of size 2 evicted 2 when 3 arrived (1 was used more recently)."],
  ["o", `class Core:
    def a(self): return "a"
    def both(self): return self.a() + self.a()
class Loud:
    def __init__(self, i): self._i = i
    def a(self): return self._i.a().upper()
    def __getattr__(self, n): return getattr(self._i, n)
x = Loud(Core())
print(x.a(), x.both())`, ["A AA","A aa","a aa","AttributeError"], 1, "both() runs in the core, where self.a() is the a() of the core."],
  ["o", `def log(f):
    def w(*a):
        print("call", f.__name__, end=" ")
        return f(*a)
    return w
class A:
    @log
    def m(self, x): return x * 2
print(A().m(4))`, ["8","call m 8","call w 8","TypeError"], 1, "Function decorators work on methods because self is just the first argument."],
  ["o", `import io
f = io.TextIOWrapper(io.BufferedReader(io.BytesIO(b"hi\\n")), encoding="utf-8")
print(repr(f.readline()), type(f.buffer).__name__)`, ["'hi\\n' BufferedReader","b'hi\\n' BytesIO","'hi' TextIOWrapper","TypeError"], 0, "Stacked stream decorators."],
  ["o", `def middleware(app):
    def wrapped(req):
        if not req.get("user"):
            return "401"
        return app(req)
    return wrapped
app = middleware(lambda req: "200 " + req["user"])
print(app({}), app({"user": "ada"}))`, ["200 401","401 401","401 200 ada","KeyError"], 2, "Middleware wraps the app and may short-circuit."],
  ["o", `class Counter:
    def __init__(self, inner): self.inner, self.n = inner, 0
    def __call__(self, *a):
        self.n += 1
        return self.inner(*a)
c = Counter(len)
c("abc"); c([1])
print(c.n, c("xy"))`, ["3 2","2 3","TypeError","2 2"], 3, "A class-based decorator for a callable (the second value is evaluated after n is read)."],
  ["t", "Explain the Decorator pattern and its participants.", "Decorator attaches additional responsibilities to an object dynamically by wrapping it in another object with the same interface, as a flexible alternative to subclassing. Participants: Component (interface), ConcreteComponent (core object), Decorator (holds a Component and forwards by default) and ConcreteDecorator (adds behaviour before/after delegating). Because decorators are components, they stack, so n features need n classes and any combination is built at run time."],
  ["t", "How does Python’s @decorator syntax relate to the Decorator pattern?", "@decorator is syntax for func = decorator(func) at definition time. Function decorators return a new callable with the same calling convention plus extra behaviour (caching, retries, logging, authorisation), and they stack and are order-sensitive: that is the Decorator pattern applied to callables. The pattern is broader: it wraps objects at run time, chosen by configuration (io streams, middleware). Same idea, different binding time."],
  ["t", "Why does the order of decorators matter? Give two examples.", "Decorators compose like functions, which is not commutative. Compression and encryption: you must compress before encrypting because ciphertext looks random and does not compress; with object decorators the outermost layer handles data first on write, so Compression(Encryption(file)) is correct. Caching and authorisation: a cache outside the auth check can serve one user’s cached response to another, so authorisation must run before the cache."],
  ["t", "How do you write object decorators for large interfaces in Python?", "Hold the wrapped object, override only the methods whose behaviour changes, and forward everything else with __getattr__(self, name): return getattr(self._inner, name), which is only called for missing attributes. Define special methods explicitly (__len__, __iter__, __enter__/__exit__, operators) because they bypass __getattr__. A base decorator class that forwards the full interface keeps concrete decorators small."],
  ["t", "What are the costs and pitfalls of Decorator?", "A decorated object is a different object: identity and isinstance checks against the concrete class fail. Deep stacks are harder to debug and to read in tracebacks. Removing a layer from the middle requires rebuilding the stack. Pitfalls: forgetting to forward methods, wrong ordering, stateful decorators leaking data or memory (unbounded caches), breaking equality/hashing, losing metadata without functools.wraps, and leaking the inner object so callers bypass the decorators."],
  ["t", "Give real-world examples of Decorator in Python.", "The io stack: open() returns TextIOWrapper over BufferedReader over FileIO; gzip.GzipFile wraps any file object. Middleware in Django, Starlette/FastAPI, WSGI and ASGI wraps the application callable. Function decorators: functools.cache/lru_cache/wraps, contextlib.contextmanager, property/staticmethod/classmethod, unittest.mock.patch, Flask route decorators, tenacity retry, login_required."],
  ["t", "Compare Decorator, Proxy and Adapter.", "All three wrap one object. Decorator keeps the interface and adds behaviour; the client builds the stack and decorators are designed to be combined. Proxy keeps the interface and controls access (lazy loading, permissions, caching, remoting), usually creating or managing the subject itself. Adapter changes the interface to one the client already expects. Choose the name by intent: enhance, control or convert."],
  ["t", "Compare Decorator and Strategy.", "Decorator changes an object’s skin: behaviour is added around the object by wrapping it, and the object is unaware. Strategy changes its guts: the object delegates part of its own algorithm to a pluggable strategy object it knows about. Use Decorator when behaviour must be layered and combined transparently; use Strategy when the object itself should vary how it performs a task."],
  ["t", "Why is middleware described as both Decorator and Chain of Responsibility?", "Each middleware wraps the next application callable with the same interface and adds behaviour before and after it (Decorator), and the layers are stacked in a configured order. But any layer may short-circuit and return a response without calling the inner app (an auth check returning 401), which is the defining feature of a Chain of Responsibility pipeline."],
  ["t", "How would you add caching to a repository class without changing it?", "Write a CachingRepository decorator implementing the same Repository interface, holding the real repository and a bounded cache (TTL + max size). get(id) checks the cache, otherwise delegates and stores the result; save()/delete() delegate and invalidate affected keys. Forward other methods. Wire it at the composition root: repo = CachingRepository(SqlRepository(session), ttl=60). Tests cover hits, misses and invalidation."],
  ["c", "Stackable data-source decorators", "Write `MemorySource` (`write(data: bytes)`, `read()`), a base `SourceDecorator(inner)` that forwards both, `Compress` (zlib) and `Base64` (base64.b64encode / b64decode) decorators. `Compress(Base64(core))` must store base64 of compressed bytes in `core`; reading through any stack returns the original data. Also forward any other attribute (e.g. `name`) via __getattr__.", `class MemorySource:
    def __init__(self, name): self.name, self.data = name, b""
    def write(self, data): self.data = data
    def read(self): return self.data

class Compress:
    def __init__(self, inner): self.inner = inner
    def write(self, data): self.inner.write(data)
    def read(self): return self.inner.read()`, `import base64, zlib
core = MemorySource("orders")
src = Compress(Base64(core))
payload = b"row,1\\n" * 30
src.write(payload)
assert core.data == base64.b64encode(zlib.compress(payload))
assert src.read() == payload
assert src.name == "orders"
other = Base64(Compress(MemorySource("x")))
other.write(b"hello")
assert other.read() == b"hello"`, `import base64, zlib

class MemorySource:
    def __init__(self, name): self.name, self.data = name, b""
    def write(self, data): self.data = data
    def read(self): return self.data

class SourceDecorator:
    def __init__(self, inner): self._inner = inner
    def write(self, data): self._inner.write(data)
    def read(self): return self._inner.read()
    def __getattr__(self, name): return getattr(self._inner, name)

class Compress(SourceDecorator):
    def write(self, data): super().write(zlib.compress(data))
    def read(self): return zlib.decompress(super().read())

class Base64(SourceDecorator):
    def write(self, data): super().write(base64.b64encode(data))
    def read(self): return base64.b64decode(super().read())`],
  ["c", "Retry decorator factory with wraps", "Write `retry(times, exceptions=(Exception,))` returning a decorator that calls the function up to `times` times total, retrying only on the given exception types, re-raising the last one when all attempts fail. Record attempt numbers in the wrapper attribute `attempts` (a list, reset on each call). Use functools.wraps.", `def retry(times, exceptions=(Exception,)):
    def deco(fn):
        def wrapper(*args, **kwargs):
            return fn(*args, **kwargs)
        return wrapper
    return deco`, `state = {"n": 0}
@retry(3, exceptions=(ConnectionError,))
def fetch(url):
    "Fetch a URL."
    state["n"] += 1
    if state["n"] < 3:
        raise ConnectionError("down")
    return "ok " + url
assert fetch("/a") == "ok /a" and fetch.attempts == [1, 2, 3]
assert fetch.__name__ == "fetch" and fetch.__doc__ == "Fetch a URL."
@retry(2, exceptions=(ConnectionError,))
def bad():
    raise ValueError("not retried")
try:
    bad(); raise AssertionError
except ValueError:
    assert bad.attempts == [1]
@retry(2)
def always():
    raise ConnectionError("x")
try:
    always(); raise AssertionError
except ConnectionError:
    assert always.attempts == [1, 2]`, `import functools

def retry(times, exceptions=(Exception,)):
    def deco(fn):
        @functools.wraps(fn)
        def wrapper(*args, **kwargs):
            wrapper.attempts = []
            last = None
            for n in range(1, times + 1):
                wrapper.attempts.append(n)
                try:
                    return fn(*args, **kwargs)
                except exceptions as e:
                    last = e
            raise last
        wrapper.attempts = []
        return wrapper
    return deco`],
  ["c", "Caching repository decorator with invalidation", "Given `Repo` with `get(id)` and `save(id, value)` (counts calls to `get` in `.gets`), write `CachingRepo(inner)` that caches `get` results, delegates `save` and invalidates that id, and forwards other attributes. Repeated gets of the same id must hit the inner repo once until it is saved again.", `class Repo:
    def __init__(self): self.rows, self.gets = {}, 0
    def get(self, id):
        self.gets += 1
        return self.rows.get(id)
    def save(self, id, value): self.rows[id] = value
    def count(self): return len(self.rows)

class CachingRepo:
    def __init__(self, inner): self.inner = inner
    def get(self, id): return self.inner.get(id)
    def save(self, id, value): self.inner.save(id, value)`, `inner = Repo()
repo = CachingRepo(inner)
repo.save(1, "a")
assert repo.get(1) == "a" and repo.get(1) == "a" and inner.gets == 1
repo.save(1, "b")
assert repo.get(1) == "b" and inner.gets == 2
assert repo.count() == 1
assert repo.get(2) is None and repo.get(2) is None and inner.gets == 3`, `class Repo:
    def __init__(self): self.rows, self.gets = {}, 0
    def get(self, id):
        self.gets += 1
        return self.rows.get(id)
    def save(self, id, value): self.rows[id] = value
    def count(self): return len(self.rows)

_MISS = object()

class CachingRepo:
    def __init__(self, inner):
        self._inner, self._cache = inner, {}
    def get(self, id):
        hit = self._cache.get(id, _MISS)
        if hit is _MISS:
            hit = self._cache[id] = self._inner.get(id)
        return hit
    def save(self, id, value):
        self._inner.save(id, value)
        self._cache.pop(id, None)
    def __getattr__(self, name):
        return getattr(self._inner, name)`],
],
/* == end dp-decorator == */
/* == dp-facade == */
'dp-facade': [
  ["m", "What is the intent of Facade?", ["Convert one interface into another that a client expects","Control the access to one object","Inform other objects about changes","Offer a new, simpler interface to a group of parts"], 3, "A front door for the normal case; the parts stay reachable."],
  ["m", "Does a facade forbid direct access to subsystem classes?", ["No, power users may still use them","Yes","Only in Python","Only with __all__"], 0, "Convenience, not a wall."],
  ["m", "Do the parts behind a facade know about it?", ["Yes, they register with it","Only the first one","No, the dependency goes in one direction only","Yes, through callbacks"], 2, "That is why the inside can be rebuilt without touching the callers, and the other way round."],
  ["m", "What should a facade contain?", ["Business rules","Orchestration, compensation and error translation","UI code","Database schemas"], 1, "Coordinate, do not compute domain rules."],
  ["m", "A facade has grown to 60 unrelated methods and 18 parts in the constructor. What now?", ["Split it by what somebody wants to do, each with only the parts it needs","That is the aim of the pattern","Turn it into a singleton","Make all the methods static"], 0, "Several small doors instead of one object that can do everything."],
  ["m", "Which is a Pythonic facade?", ["A metaclass","A package __init__.py re-exporting a small public API with __all__","A global variable","A generator"], 1, "Hide internal modules."],
  ["m", "subprocess.run is a facade over…", ["threads","sockets","os.path","Popen, pipes, waiting and error checking"], 3, "One call instead of many."],
  ["m", "A loop calls `requests.get` 100 times on the same server and is slow. What does this door hide?", ["It converts every answer to JSON","It waits one second between the calls","Each call opens a new session with a new connection and throws it away","It asks the DNS server only once"], 2, "One floor lower, requests.Session keeps the connection open."],
  ["m", "The application service layer in DDD plays which role?", ["Proxy","Facade over the domain per use case","Visitor","Flyweight"], 1, "Controllers stay thin."],
  ["m", "A facade method that only forwards arguments unchanged…", ["simplifies a lot","is required","is a decorator","adds a layer without simplifying anything"], 3, "Avoid pure pass-throughs."],
  ["m", "If payment fails after stock was reserved, the facade should…", ["ignore it","retry forever","compensate: release the reservation and raise a clean error","crash"], 2, "Orchestration includes compensation."],
  ["m", "Facade vs Adapter?", ["Facade: new simpler interface over many; Adapter: make one interface match a target","Same","Adapter simplifies many","Facade converts one"], 0, "Simplify vs convert."],
  ["m", "Facade vs Mediator?", ["Same","Mediator is one-way","Facade is one-way and subsystems are unaware; colleagues know a mediator and talk through it","Facade is two-way"], 2, "Direction and awareness."],
  ["m", "Why are the parts handed in to a facade class?", ["Tests can pass fakes, and the real parts are chosen in one place","Because that is faster","Python requires it for classes with methods","So that the parts get to know the facade"], 0, "For small scripts a thin function with a default object can stand beside it."],
  ["m", "A leaky facade…", ["hides everything","returns subsystem objects so clients become coupled anyway","is a proxy","is a builder"], 1, "Return your own types."],
  ["m", "Reserve, charge, book, send a mail: why does the mail come last?", ["It is the slowest step","Mail servers work only at night","The order of the steps does not matter","It cannot be undone, and its failure does not make the order invalid"], 3, "First what is easy to undo, last what has no way back."],
  ["m", "pandas.read_csv is a facade over…", ["parsers, type inference and I/O","matplotlib","threads only","sqlite"], 0, "One call, much machinery."],
  ["m", "Where are transaction boundaries often placed?", ["In leaf functions","In models only","In templates","In the facade/application service method"], 3, "One use case, one transaction."],
  ["m", "boto3 resource API vs client API illustrates…", ["Flyweight","Memento","a higher-level facade over a low-level client","Interpreter"], 2, "Two levels of abstraction."],
  ["m", "Half the code uses the facade and half calls subsystems directly. Risk?", ["None","Invariants enforced by the facade (e.g. compensation) apply only sometimes","Faster code","Better tests"], 1, "Inconsistent bypassing."],
  ["o", `class Inv:
    def reserve(self): return "reserved"
class Pay:
    def charge(self): return "charged"
class Ship:
    def book(self): return "booked"
class Shop:
    def __init__(self): self.i, self.p, self.s = Inv(), Pay(), Ship()
    def order(self): return [self.i.reserve(), self.p.charge(), self.s.book()]
print(Shop().order())`, ["['booked', 'charged', 'reserved']","reserved","['reserved', 'charged', 'booked']","AttributeError"], 2, "One call orchestrates the subsystem."],
  ["o", `class Inv:
    def __init__(self): self.stock = 1
    def reserve(self): self.stock -= 1
    def release(self): self.stock += 1
class Declined(Exception): pass
class Pay:
    def charge(self): raise Declined("card")
class Shop:
    def __init__(self): self.inv, self.pay = Inv(), Pay()
    def order(self):
        self.inv.reserve()
        try:
            self.pay.charge()
        except Declined:
            self.inv.release()
            return "failed"
s = Shop()
print(s.order(), s.inv.stock)`, ["failed 1","failed 0","None 1","Declined"], 0, "Compensation restores the stock."],
  ["o", `import textwrap
print(textwrap.fill("one two three four", width=9).split("\\n"))`, ["['one two three', 'four']","['one two', 'three', 'four']","['one', 'two', 'three', 'four']","['one two t', 'hree four']"], 1, "fill is a door to the class TextWrapper. “three four” would need ten characters."],
  ["o", `import json
print(json.dumps({"b": 1, "a": [1, 2]}, sort_keys=True))`, ["{\"b\": 1, \"a\": [1, 2]}","{'a': [1, 2], 'b': 1}","TypeError","{\"a\": [1, 2], \"b\": 1}"], 3, "json.dumps hides JSONEncoder."],
  ["o", `import shutil, tempfile, os
d = tempfile.mkdtemp()
os.makedirs(os.path.join(d, "a", "b"))
open(os.path.join(d, "a", "b", "f.txt"), "w").close()
shutil.rmtree(os.path.join(d, "a"))
print(os.path.exists(os.path.join(d, "a")))`, ["True","OSError","None","False"], 3, "shutil hides recursive os operations."],
  ["o", `class Facade:
    def __init__(self, a, b): self.a, self.b = a, b
    def run(self, x): return self.b(self.a(x))
f = Facade(str.strip, str.title)
print(f.run("  hello world "))`, ["Hello World","hello world","  Hello World ","TypeError"], 0, "Composing subsystem steps behind one method."],
  ["o", `class OrderFailed(Exception): pass
class OutOfStock(Exception): pass
def reserve(): raise OutOfStock("book")
def place():
    try:
        reserve()
    except OutOfStock as e:
        raise OrderFailed(f"{e} is out of stock") from None
try:
    place()
except OrderFailed as e:
    print(e, e.__cause__)`, ["book is out of stock book","OutOfStock","book is out of stock None","None"], 2, "Translated to one clean error type."],
  ["o", `import logging, io
buf = io.StringIO()
logging.basicConfig(stream=buf, level=logging.INFO, format="%(levelname)s %(message)s", force=True)
logging.info("ready")
print(buf.getvalue().strip())`, ["ready","INFO ready","INFO:root:ready",""], 1, "basicConfig is a facade over handlers and formatters."],
  ["o", `from pathlib import Path
p = Path("/data/reports/2026/summary.csv")
print(p.suffix, p.stem, p.parent.name)`, ["csv summary reports",".csv summary 2026",".csv summary.csv 2026","AttributeError"], 1, "pathlib is a friendly facade over path operations."],
  ["o", `from contextlib import ExitStack
log = []
try:
    with ExitStack() as undo:
        for step in ("reserve", "charge"):
            log.append(step); undo.callback(log.append, "undo " + step)
        raise OSError
except OSError:
    print(log[2:])`, ["['undo charge', 'undo reserve']","['undo reserve', 'undo charge']","[]","['undo charge']"], 0, "The counter-steps run in reverse order, as with nested with blocks."],
  ["o", `__all__ = ["public"]
def public(): return "ok"
def _helper(): return "hidden"
print(public(), [n for n in __all__])`, ["ok ['public', '_helper']","hidden ['public']","ok ['public']","NameError"], 2, "__all__ defines the public surface of a module."],
  ["o", `class RagPipeline:
    def __init__(self, retrieve, generate): self.retrieve, self.generate = retrieve, generate
    def answer(self, q):
        docs = self.retrieve(q)
        return self.generate(q, docs)
p = RagPipeline(lambda q: ["doc1", "doc2"], lambda q, d: f"{q} -> {len(d)} docs")
print(p.answer("why?"))`, ["why? -> doc1","2 docs","TypeError","why? -> 2 docs"], 3, "A facade over retrieval and generation."],
  ["t", "Explain the Facade pattern and its participants.", "Facade provides a unified, higher-level interface to a set of interfaces in a subsystem, making it easier to use. Participants: Facade (knows which subsystem classes handle a request and delegates to them, orchestrating the sequence), subsystem classes (implement the functionality, know nothing about the facade and remain usable directly), and Client (talks to the facade). Example: CheckoutFacade.place_order reserves stock, charges, books shipping and sends the receipt."],
  ["t", "What belongs in a facade and what does not?", "A facade should orchestrate the call sequence, pass results between steps, handle compensation when a later step fails (release reserved stock), translate subsystem exceptions into a clean error type, and often define the transaction boundary. It should not contain business rules (prices, discounts, eligibility), which belong in domain objects, should not leak subsystem types to clients, and should not be a pure pass-through layer."],
  ["t", "How do you keep a facade from becoming a god object?", "Create one facade per use case or audience (CheckoutFacade, RefundFacade, ReportingFacade) rather than a single ShopManager; layer facades (a high-level facade built on lower-level ones); keep orchestration thin and push logic into the domain; and let power users access subsystems directly instead of adding every advanced option to the facade."],
  ["t", "Give examples of facades in Python and its ecosystem.", "subprocess.run over Popen; shutil.copytree, rmtree and make_archive over os and archive modules; json.dumps/loads over encoder/decoder classes; logging.basicConfig over handlers and formatters; urllib.request.urlopen over openers; pathlib.Path over os.path/os/glob functions; requests.get over Session, adapters and pools; boto3 resources over clients; Django send_mail; pandas read_csv; a package’s __init__.py with __all__."],
  ["t", "How does Facade relate to an application service layer?", "In layered/DDD architectures, an application service is a facade over the domain for one use case: controllers, CLIs and consumers call OrderService.place_order(...), which loads aggregates through repositories, invokes domain methods, calls gateways and commits a transaction. This keeps entry points thin and reuses one implementation of each use case, while business rules stay in the domain model."],
  ["t", "Compare Facade with Adapter and Mediator.", "Adapter makes one existing interface match a target interface clients already use. Facade defines a new, simpler interface over many subsystem objects. Mediator coordinates peer objects that know the mediator and communicate through it in both directions, adding cooperative behaviour; with a Facade, subsystems are unaware of it and communication is one-way from client to subsystem."],
  ["t", "What are the consequences of Facade?", "Benefits: simpler clients and a shorter learning curve, weak coupling between clients and subsystem internals so subsystems can be refactored behind it, a natural layering point, and one place for orchestration, transactions and error translation. Costs: it may hide useful functionality, it can grow into a god object, and it adds a layer that must be justified by real simplification."],
  ["t", "How would you design a facade for a RAG question-answering pipeline?", "RagPipeline.answer(question, user) hides the subsystem: query rewriting, retrieval from a vector store, optional reranking, permission filtering per user, prompt assembly within a token budget, the LLM call, citation extraction and logging. Inject each component (retriever, reranker, prompt builder, model client) so they can be swapped or faked, translate component failures into clear errors, and expose advanced components directly for evaluation scripts."],
  ["t", "Why should a facade translate exceptions?", "Clients should handle one coherent set of errors from the facade (OrderFailed with a reason) instead of knowing every subsystem’s exception types, which would couple them to the internals again. Translating with raise OrderFailed(...) from e keeps the original cause for debugging while presenting a stable interface."],
  ["t", "When is a facade unnecessary?", "When the subsystem is already simple, when clients genuinely need fine-grained control over each component, or when the facade would only forward calls one-to-one without simplifying, adding orchestration or translating errors. In those cases it is just an extra layer to maintain."],
  ["c", "Checkout facade with compensation", "Given `Inventory` (reserve raises OutOfStock; release), `Payments` (charge raises PaymentError for cards ending \"0000\"), `Shipping.book(address)` and `Mailer.send(to, text)`, write `CheckoutFacade(inventory, payments, shipping, mailer)` with `place_order(sku, qty, card, address, email)` returning `(charge_id, parcel)`. Translate OutOfStock and PaymentError into `OrderFailed`, and release the reservation if payment fails. Only send email on success.", `class OutOfStock(Exception): pass
class PaymentError(Exception): pass
class OrderFailed(Exception): pass

class Inventory:
    def __init__(self, stock): self.stock = dict(stock)
    def reserve(self, sku, qty):
        if self.stock.get(sku, 0) < qty: raise OutOfStock(sku)
        self.stock[sku] -= qty
        return (sku, qty)
    def release(self, res):
        self.stock[res[0]] += res[1]

class Payments:
    def charge(self, amount, card):
        if card.endswith("0000"): raise PaymentError("declined")
        return "ch_" + card[-4:]

class Shipping:
    def book(self, address): return "parcel:" + address

class Mailer:
    def __init__(self): self.sent = []
    def send(self, to, text): self.sent.append(to)

class CheckoutFacade:
    def __init__(self, inventory, payments, shipping, mailer):
        self.inventory, self.payments, self.shipping, self.mailer = inventory, payments, shipping, mailer
    def place_order(self, sku, qty, card, address, email):
        self.inventory.reserve(sku, qty)
        return self.payments.charge(qty, card), self.shipping.book(address)`, `inv, mail = Inventory({"book": 2}), Mailer()
shop = CheckoutFacade(inv, Payments(), Shipping(), mail)
assert shop.place_order("book", 1, "4242", "Pune", "a@x") == ("ch_4242", "parcel:Pune")
try:
    shop.place_order("book", 1, "40000000", "Pune", "b@x")
    raise AssertionError
except OrderFailed:
    assert inv.stock["book"] == 1
try:
    shop.place_order("book", 5, "4242", "Pune", "c@x")
    raise AssertionError
except OrderFailed:
    pass
assert mail.sent == ["a@x"]`, `class OutOfStock(Exception): pass
class PaymentError(Exception): pass
class OrderFailed(Exception): pass

class Inventory:
    def __init__(self, stock): self.stock = dict(stock)
    def reserve(self, sku, qty):
        if self.stock.get(sku, 0) < qty: raise OutOfStock(sku)
        self.stock[sku] -= qty
        return (sku, qty)
    def release(self, res):
        self.stock[res[0]] += res[1]

class Payments:
    def charge(self, amount, card):
        if card.endswith("0000"): raise PaymentError("declined")
        return "ch_" + card[-4:]

class Shipping:
    def book(self, address): return "parcel:" + address

class Mailer:
    def __init__(self): self.sent = []
    def send(self, to, text): self.sent.append(to)

class CheckoutFacade:
    def __init__(self, inventory, payments, shipping, mailer):
        self.inventory, self.payments, self.shipping, self.mailer = inventory, payments, shipping, mailer
    def place_order(self, sku, qty, card, address, email):
        try:
            res = self.inventory.reserve(sku, qty)
        except OutOfStock as e:
            raise OrderFailed(f"out of stock: {e}") from e
        try:
            charge = self.payments.charge(qty, card)
        except PaymentError as e:
            self.inventory.release(res)
            raise OrderFailed(f"payment failed: {e}") from e
        parcel = self.shipping.book(address)
        self.mailer.send(email, f"thanks for {sku}")
        return charge, parcel`],
  ["c", "Facade function over several steps", "Write `normalise_report(text)` that hides three helpers: `_lines(text)` (non-empty stripped lines), `_parse(line)` (\"name: value\" → (name.lower(), int(value))) and `_summarise(pairs)` (dict of name → total, sorted by name). It returns the summary dict. Invalid lines (no colon or non-int value) raise `ReportError` mentioning the line number (1-based among non-empty lines).", `class ReportError(Exception): pass

def normalise_report(text):
    result = {}
    for line in text.split("\\n"):
        name, value = line.split(":")
        result[name] = value
    return result`, `assert normalise_report("A: 1\\n\\nb: 2\\n a : 3 ") == {"a": 4, "b": 2}
assert list(normalise_report("z: 1\\ny: 1")) == ["y", "z"]
try:
    normalise_report("a: 1\\nbad line")
    raise AssertionError
except ReportError as e:
    assert "2" in str(e)
try:
    normalise_report("a: x")
    raise AssertionError
except ReportError as e:
    assert "1" in str(e)`, `class ReportError(Exception): pass

def _lines(text):
    return [l.strip() for l in text.split("\\n") if l.strip()]

def _parse(line):
    name, value = line.split(":", 1)
    return name.strip().lower(), int(value.strip())

def _summarise(pairs):
    out = {}
    for name, value in pairs:
        out[name] = out.get(name, 0) + value
    return dict(sorted(out.items()))

def normalise_report(text):
    pairs = []
    for n, line in enumerate(_lines(text), 1):
        try:
            pairs.append(_parse(line))
        except ValueError:
            raise ReportError(f"invalid line {n}: {line!r}") from None
    return _summarise(pairs)`],
  ["c", "Focused facades instead of a god object", "Split the starter’s `ShopManager` into `CheckoutFacade(cart)` with `total()` (sum of price × qty) and `checkout()` (returns \"paid N\" with the total, then clears the cart) and `ReportingFacade(orders)` with `revenue()` (sum of totals) and `best_seller()` (sku with the highest total qty across orders; None if empty). Carts are lists of (sku, price, qty); orders are lists of carts.", `class ShopManager:
    def __init__(self, cart, orders):
        self.cart, self.orders = cart, orders
    def everything(self):
        return None`, `cart = [("book", 300, 2), ("pen", 20, 5)]
c = CheckoutFacade(cart)
assert c.total() == 700
assert c.checkout() == "paid 700" and cart == []
orders = [[("book", 300, 1)], [("pen", 20, 10), ("book", 300, 2)]]
r = ReportingFacade(orders)
assert r.revenue() == 1100
assert r.best_seller() == "pen"
assert ReportingFacade([]).best_seller() is None`, `from collections import Counter

class CheckoutFacade:
    def __init__(self, cart): self.cart = cart
    def total(self): return sum(price * qty for _, price, qty in self.cart)
    def checkout(self):
        t = self.total()
        self.cart.clear()
        return f"paid {t}"

class ReportingFacade:
    def __init__(self, orders): self.orders = orders
    def revenue(self):
        return sum(price * qty for order in self.orders for _, price, qty in order)
    def best_seller(self):
        counts = Counter()
        for order in self.orders:
            for sku, _, qty in order:
                counts[sku] += qty
        return counts.most_common(1)[0][0] if counts else None`],
],
/* == end dp-facade == */
/* == dp-flyweight == */
'dp-flyweight': [
  ["m", "What is the intent of Flyweight?", ["One instance","Copy objects","Use sharing to support large numbers of fine-grained objects efficiently","Convert interfaces"], 2, "Memory through sharing."],
  ["m", "Intrinsic state is…", ["shared, context-independent and immutable","per use, passed in","mutable","stored in the client only"], 0, "Stored in the flyweight."],
  ["m", "What is the own (extrinsic) part of an object?", ["What all the objects have in common","What differs from use to use, such as position or receiver","What lies in the factory","What may never change"], 1, "It stays small, or is handed in as an argument when calling."],
  ["m", "Why must flyweights be immutable?", ["Speed","Python requires it","For pickling","A change would affect every context sharing it"], 3, "Shared means shared."],
  ["m", "Who should create flyweights?", ["Only the flyweight factory (cache)","Clients directly","Any module","The garbage collector"], 0, "Otherwise sharing silently breaks."],
  ["m", "Simplest Python flyweight factory?", ["A metaclass","@functools.cache on a constructor function","A global list","A thread"], 1, "Same arguments, same object."],
  ["m", "weakref.WeakValueDictionary in a flyweight factory…", ["leaks memory","copies values","locks values","drops flyweights no longer used elsewhere"], 3, "Collectable flyweights."],
  ["m", "sys.intern(s) returns…", ["a copy","bytes","a canonical shared string object","a hash"], 2, "Saves memory, fast identity comparison."],
  ["m", "Which whole numbers does CPython keep only once?", ["Small ones, from −5 to 256, and in Python 3.15 up to 1024","All numbers","Only 0 and 1","None"], 0, "How many is a detail of the implementation that has already changed. So never compare values with is."],
  ["m", "Should you compare numbers or strings with `is`?", ["Yes, it is faster","Only for strings","No, compare values with ==; caching is an implementation detail","Only for ints"], 2, "is works by accident in tests."],
  ["m", "Which complements Flyweight on the extrinsic side?", ["metaclasses","__slots__ (smaller per-object records) or arrays","deepcopy","threads"], 1, "Shrink the many small records."],
  ["m", "A pandas column with `category` stores small numbers and a list of the different values. Which idea is this?", ["Observer","Prototype","Decorator","Flyweight: the repeated values stand once, and each row has a reference"], 3, "Databases call it a foreign key, and Parquet dictionary encoding."],
  ["m", "A program builds a list of a million messages and then sends them. What do you look at first?", ["Whether `__slots__` is set","Whether a generator would do, so that only one message is in memory at a time","Whether a metaclass could share them","Whether the list can be sorted"], 1, "What is not kept needs no memory. Share only what must be there at once."],
  ["m", "How do you measure memory totals in Python?", ["tracemalloc snapshots (or memory profilers)","time.time()","len()","id()"], 0, "sys.getsizeof is per object only."],
  ["m", "A flyweight factory that never releases entries can…", ["save memory","deadlock","raise","become a memory leak of its own"], 3, "Bound it or use weak values."],
  ["m", "Flyweight vs Singleton?", ["Same","Flyweight is mutable","Singleton: one instance; Flyweight: one immutable instance per intrinsic key","Singleton shares per key"], 2, "Uniqueness vs memory."],
  ["m", "Flyweight vs Prototype?", ["Same","Flyweight copies","Prototype copies; Flyweight shares","Both share"], 2, "Opposite directions."],
  ["m", "In a dict pool somebody asks with the keys `1`, `1.0` and `True`. How many entries are there?", ["One","Two","Three","None, it raises a TypeError"], 0, "The three are equal and have the same hash. Bring keys into a fixed form first."],
  ["m", "What does `sys.getsizeof(message)` tell you about a message with a large template?", ["The size including the template","The size of the template only","The size of all messages together","Only the size of the message object itself, without what it refers to"], 3, "Measure the whole with tracemalloc instead."],
  ["m", "Composite leaves (characters in a document) are often flyweights, with position supplied by…", ["the flyweight","the composite structure (extrinsic state)","a singleton","the factory"], 1, "Position is extrinsic."],
  ["o", `import functools
from dataclasses import dataclass
@dataclass(frozen=True)
class T:
    name: str
@functools.cache
def tree(name): return T(name)
print(tree("oak") is tree("oak"), tree("oak") is tree("pine"))`, ["True True","False False","False True","True False"], 3, "One instance per intrinsic key."],
  ["o", `from dataclasses import dataclass
@dataclass(frozen=True)
class T:
    colour: str
t = T("green")
try:
    t.colour = "red"
except Exception as e:
    print(type(e).__name__)`, ["AttributeError","FrozenInstanceError","TypeError","None"], 1, "Frozen dataclasses protect shared state."],
  ["o", `a = int("7")
b = int("7")
c = int("100000")
d = int("100000")
print(a is b, c is d, c == d)`, ["True True True","False False True","True False True","True False False"], 2, "Small numbers exist once, large ones are created anew. Values are compared with ==."],
  ["o", `import sys
x = "".join(["user", "_id"])
y = "".join(["user", "_id"])
print(x == y, x is y, sys.intern(x) is sys.intern(y))`, ["True False True","True True True","False False True","True False False"], 0, "intern returns the canonical copy."],
  ["o", `import weakref
class G:
    def __init__(self, c): self.c = c
pool = weakref.WeakValueDictionary()
def glyph(c):
    g = pool.get(c)
    if g is None:
        g = pool[c] = G(c)
    return g
a = glyph("A")
b = glyph("A")
n1 = len(pool)
del a, b
print(n1, len(pool))`, ["2 0","1 1","1 0","0 0"], 2, "Weak values disappear when unused."],
  ["o", `class F:
    def __init__(self): self.cache = {}
    def get(self, k):
        if k not in self.cache:
            self.cache[k] = object()
        return self.cache[k]
f = F()
objs = [f.get(i % 3) for i in range(1000)]
print(len(objs), len(set(map(id, objs))))`, ["1000 3","1000 1000","3 3","1000 1"], 0, "A thousand references, three objects."],
  ["o", `class P:
    __slots__ = ("x", "y")
    def __init__(self, x, y): self.x, self.y = x, y
p = P(1, 2)
try:
    p.z = 3
except AttributeError:
    print("no __dict__", hasattr(p, "__dict__"))`, ["no __dict__ True","3","None","no __dict__ False"], 3, "__slots__ removes the per-instance dict."],
  ["o", `from dataclasses import dataclass
@dataclass(frozen=True)
class Style:
    font: str
    size: int
print(len({Style("mono", 12), Style("mono", 12), Style("serif", 12)}))`, ["3","2","1","TypeError"], 1, "Immutable flyweights are hashable."],
  ["o", `codes = {}
cats = []
def encode(v):
    if v not in codes:
        codes[v] = len(cats); cats.append(v)
    return codes[v]
rows = [encode(c) for c in ["IN", "US", "IN", "IN", "UK"]]
print(rows, cats)`, ["[0, 1, 2, 3, 4] ['IN', 'US', 'UK']","['IN', 'US', 'IN', 'IN', 'UK'] []","[0, 1, 0, 0, 2] ['IN', 'US', 'IN', 'IN', 'UK']","[0, 1, 0, 0, 2] ['IN', 'US', 'UK']"], 3, "The categorical idea: codes + shared values."],
  ["o", `import enum
class Level(enum.Enum):
    LOW = 1
    HIGH = 2
items = [Level(1) for _ in range(5)]
print(len(set(map(id, items))), items[0] is Level.LOW)`, ["5 True","1 True","1 False","5 False"], 1, "Enum members are shared."],
  ["o", `from dataclasses import dataclass
@dataclass(frozen=True)
class TreeType:
    name: str
    def draw(self, x, y): return f"{self.name}@{x},{y}"
oak = TreeType("oak")
print([oak.draw(x, 0) for x in range(3)])`, ["['oak@0,0']","['oak', 'oak', 'oak']","['oak@0,0', 'oak@1,0', 'oak@2,0']","TypeError"], 2, "Extrinsic state passed at call time."],
  ["o", `import json
rows = json.loads('[{"level": "ERROR"}, {"level": "ERROR"}]')
a, b = rows
print(a["level"] == b["level"], a["level"] is b["level"])`, ["True False","True True","False False","False True"], 0, "The values are equal, but each one is an object of its own. sys.intern would share them."],
  ["t", "Explain the Flyweight pattern, including intrinsic and extrinsic state.", "Flyweight uses sharing to support huge numbers of fine-grained objects efficiently. Each object’s state is split into intrinsic state (shared, context-independent, immutable, stored in the flyweight, e.g. a tree species’ texture) and extrinsic state (varies per use, supplied by the client or stored compactly in a context, e.g. x and y). One flyweight exists per distinct intrinsic state, created through a factory that caches them, so a million trees of three species need three flyweights plus a million small records."],
  ["t", "Why must flyweights be immutable, and how do you enforce it in Python?", "Because one instance is shared by many contexts, mutating it would change all of them (recolouring one oak recolours every oak). Enforce immutability with @dataclass(frozen=True), named tuples or tuples, __slots__ without setters, and by keeping anything that varies per use in extrinsic state. Immutability also makes flyweights hashable (usable as dict keys) and safe to share across threads."],
  ["t", "How do you implement a flyweight factory in Python?", "Use a dict keyed by the intrinsic state that returns the existing instance or creates and stores a new one; @functools.cache on a constructor function does exactly that. Use weakref.WeakValueDictionary if unused flyweights should be collectable, or an LRU bound if the key space is large. Ensure clients obtain flyweights only through the factory; constructing them directly breaks sharing."],
  ["t", "Which flyweights does Python itself use?", "CPython caches small integers from -5 to 256, interns many identifier-like string literals and provides sys.intern for explicit interning, shares None, True, False, Ellipsis and NotImplemented, shares the empty tuple, and enum members are single shared instances. These are implementation details: never rely on is for value comparison; use ==."],
  ["t", "What are the trade-offs of Flyweight?", "Benefits: large memory savings and fewer allocations when many objects share intrinsic state, sometimes better cache locality. Costs: CPU to look up flyweights and to pass or recompute extrinsic state, more complex code because state is split across objects, the need to route all creation through a factory, the danger of mutating shared state, and factories that can leak memory if unbounded. It is worth it at large scale and after measurement."],
  ["t", "How does a pandas categorical relate to Flyweight?", "A categorical column stores each distinct value once in a categories array (the shared intrinsic data) and an integer code per row (the extrinsic reference). A column with a million repeated country names becomes a small array of unique names plus compact codes, often reducing memory by an order of magnitude and speeding up group-bys, exactly the Flyweight idea."],
  ["t", "How would you reduce memory for 5 million log records in Python?", "Measure first with tracemalloc. Intern or deduplicate repeated strings (sys.intern for hostnames, levels, paths, or map them to small integer codes with shared lookup tables), store records with __slots__ classes or named tuples instead of dicts, or move to columnar storage (arrays, pandas with categorical dtypes, Arrow). Process data as a stream with generators so not all records are in memory at once."],
  ["t", "Compare Flyweight with Singleton and Prototype.", "Singleton guarantees one instance of a class for identity/lifetime reasons. Flyweight keeps one shared immutable instance per distinct intrinsic state to save memory; there can be many flyweights. Prototype creates new independent objects by copying an existing one, the opposite direction: copying rather than sharing. A flyweight factory is essentially a keyed cache (multiton) of immutable objects."],
  ["t", "Why can relying on “is” for strings and integers create production bugs?", "Identity of equal strings and ints depends on CPython caching and interning details: small ints and literal strings may be the same object in tests, but values created at run time (parsed input, computed numbers) often are not. Code like if role is \"admin\" or if count is 1000 may pass in tests and fail in production. Use == for values and reserve is for singletons such as None and sentinels."],
  ["t", "When would you use WeakValueDictionary for a flyweight factory?", "When the set of possible intrinsic states is large or unbounded and flyweights are only useful while something references them (glyphs for the currently displayed text, textures for loaded map tiles). Weak values let the garbage collector remove flyweights nobody uses, preventing the factory itself from becoming a memory leak, while still sharing instances as long as they are alive."],
  ["c", "Tree flyweights with a factory", "Write a frozen dataclass `TreeType(name, colour)` with `draw(x, y)` returning `\"name(colour)@x,y\"`, a `TreeFactory` with `get(name, colour)` returning cached instances and `count()`, and `Forest(factory)` with `plant(x, y, name, colour)` storing (x, y, type) and `draw()` returning a list of drawings. 10,000 trees of 2 species must create only 2 TreeType objects.", `class TreeType:
    def __init__(self, name, colour): self.name, self.colour = name, colour
    def draw(self, x, y): return f"{self.name}@{x},{y}"

class TreeFactory:
    def get(self, name, colour): return TreeType(name, colour)
    def count(self): return 0

class Forest:
    def __init__(self, factory): self.factory, self.trees = factory, []
    def plant(self, x, y, name, colour):
        self.trees.append((x, y, TreeType(name, colour)))
    def draw(self): return []`, `f = TreeFactory()
forest = Forest(f)
for i in range(10_000):
    forest.plant(i, 0, "oak" if i % 2 else "pine", "green")
assert f.count() == 2
assert forest.draw()[:2] == ["pine(green)@0,0", "oak(green)@1,0"]
assert f.get("oak", "green") is f.get("oak", "green")
try:
    f.get("oak", "green").colour = "red"
    raise AssertionError("must be immutable")
except Exception as e:
    assert type(e).__name__ == "FrozenInstanceError"`, `from dataclasses import dataclass

@dataclass(frozen=True)
class TreeType:
    name: str
    colour: str
    def draw(self, x, y): return f"{self.name}({self.colour})@{x},{y}"

class TreeFactory:
    def __init__(self): self._types = {}
    def get(self, name, colour):
        key = (name, colour)
        if key not in self._types:
            self._types[key] = TreeType(name, colour)
        return self._types[key]
    def count(self): return len(self._types)

class Forest:
    def __init__(self, factory): self.factory, self.trees = factory, []
    def plant(self, x, y, name, colour):
        self.trees.append((x, y, self.factory.get(name, colour)))
    def draw(self): return [t.draw(x, y) for x, y, t in self.trees]`],
  ["c", "Categorical encoding", "Write class `Categorical(values)` storing `categories` (unique values in first-seen order) and `codes` (list of ints). Implement `__len__`, `__getitem__(i)` returning the original value, `value_counts()` returning a dict value → count in category order, and `memory_units()` returning len(codes) + len(categories) (a simple cost model).", `class Categorical:
    def __init__(self, values):
        self.values = list(values)
    def __len__(self): return len(self.values)
    def __getitem__(self, i): return self.values[i]`, `c = Categorical(["IN", "US", "IN", "IN", "UK"])
assert c.categories == ["IN", "US", "UK"] and c.codes == [0, 1, 0, 0, 2]
assert len(c) == 5 and c[4] == "UK" and c[0] == "IN"
assert c.value_counts() == {"IN": 3, "US": 1, "UK": 1}
big = Categorical(["a", "b"] * 5000)
assert big.memory_units() == 10002`, `class Categorical:
    def __init__(self, values):
        self.categories, self.codes, index = [], [], {}
        for v in values:
            if v not in index:
                index[v] = len(self.categories)
                self.categories.append(v)
            self.codes.append(index[v])
    def __len__(self): return len(self.codes)
    def __getitem__(self, i): return self.categories[self.codes[i]]
    def value_counts(self):
        counts = [0] * len(self.categories)
        for c in self.codes:
            counts[c] += 1
        return dict(zip(self.categories, counts))
    def memory_units(self): return len(self.codes) + len(self.categories)`],
  ["c", "Collectable glyph flyweights", "Write `Glyph(char)` and `GlyphFactory` using `weakref.WeakValueDictionary` with `get(char)` (shared instance per char) and `live()` returning the number of live glyphs. When all references to a glyph are dropped it must disappear from the pool.", `class Glyph:
    def __init__(self, char): self.char = char

class GlyphFactory:
    def __init__(self): self.pool = {}
    def get(self, char):
        if char not in self.pool:
            self.pool[char] = Glyph(char)
        return self.pool[char]
    def live(self): return len(self.pool)`, `import gc
f = GlyphFactory()
a, b, c = f.get("A"), f.get("A"), f.get("B")
assert a is b and a is not c and f.live() == 2
del a, b
gc.collect()
assert f.live() == 1
del c
gc.collect()
assert f.live() == 0`, `import weakref

class Glyph:
    def __init__(self, char): self.char = char

class GlyphFactory:
    def __init__(self): self._pool = weakref.WeakValueDictionary()
    def get(self, char):
        g = self._pool.get(char)
        if g is None:
            g = Glyph(char)
            self._pool[char] = g
        return g
    def live(self): return len(self._pool)`],
],
/* == end dp-flyweight == */
/* == dp-proxy == */
'dp-proxy': [
  ["m", "What is the intent of Proxy?", ["Add stackable behaviour","Convert interfaces","Simplify a subsystem","Provide a surrogate that controls access to another object"], 3, "Same interface, controlled access."],
  ["m", "A virtual proxy…", ["creates the expensive real object only when it is first used","checks permissions","remembers results for other users","calls a server on another machine"], 0, "If nobody asks, the real object is never created at all."],
  ["m", "A protection proxy…", ["loads lazily","compresses data","checks permissions before forwarding","renders HTML"], 2, "Authorisation in one place."],
  ["m", "A remote proxy…", ["keeps a copy of the real object","stands for an object in another process or on another machine, and turns calls into messages","is always a cache","is a decorator for classes"], 1, "It should not hide this: timeouts, errors of its own, calls that fetch many things."],
  ["m", "Which usually distinguishes Proxy from Decorator?", ["The proxy controls access and often creates/manages the subject","Different interface","Proxies cannot forward","Decorators manage lifecycle"], 0, "Control and lifecycle."],
  ["m", "Why does len(proxy) fail with only __getattr__?", ["A Python bug","Special methods are looked up on the type, not via __getattr__","len is not a method","It does not fail"], 1, "Define dunders explicitly."],
  ["m", "The ORM N+1 query problem is caused by…", ["caching proxies","protection proxies","flyweights","lazy (remote) proxies issuing a query per attribute access in a loop"], 3, "Hidden remote calls."],
  ["m", "A caching proxy must key results by…", ["the method name only","time only","everything that affects the result, including the user if results differ per user","nothing"], 2, "Otherwise data leaks across users."],
  ["m", "functools.cached_property is a tiny…", ["protection proxy","virtual proxy for one attribute","remote proxy","adapter"], 1, "Computed once on first access."],
  ["m", "What does `weakref.proxy(obj)` do?", ["It keeps obj alive","It copies obj","It makes obj unchangeable","It behaves like obj without keeping it alive, and raises a ReferenceError when obj is gone"], 3, "A stand-in that lets go of the real object."],
  ["m", "Django’s request.user is a…", ["Flyweight","Singleton","SimpleLazyObject (virtual proxy)","Builder"], 2, "Loaded on first access."],
  ["m", "unittest.mock.MagicMock differs from Mock because it…", ["pre-configures magic (dunder) methods","is slower","cannot record calls","is remote"], 0, "Dunders must be defined on the type."],
  ["m", "Which is a transparency limit of proxies?", ["They change the interface","They cannot forward","proxy is real is False, and isinstance against the concrete class may fail","They are always slower than 1 s"], 2, "Identity and type checks reveal them."],
  ["m", "Lazy initialisation in a proxy shared by threads needs…", ["a lock around check-then-create","nothing","a Flyweight","deepcopy"], 0, "Same race as lazy singletons."],
  ["m", "xmlrpc.client.ServerProxy is a…", ["virtual proxy","remote proxy","protection proxy","flyweight"], 1, "Method calls become HTTP requests."],
  ["m", "Good remote proxies should expose…", ["nothing about the network","only properties","global state","timeouts, typed errors and batch methods"], 3, "Distributed computing is not local."],
  ["m", "A proxy for permissions forwards unknown names with `__getattr__`. What is the danger?", ["A method added to the real class later is open to everybody, without a check","Methods cannot be forwarded like this","The proxy becomes too slow","Python raises a TypeError for it"], 0, "For protection unknown has to mean forbidden: a table of allowed names."],
  ["m", "What distinguishes Proxy from Facade?", ["Nothing, both hide something","Facade stands for one object, Proxy for many","Only Facade may create objects","Proxy stands for one object and has its interface; Facade invents a simpler one for many"], 3, "One object and the same methods, against many objects and new methods."],
  ["m", "A watched object records each call. `w.where(\"a\").where(\"b\")` records only the first. Why?", ["`__getattr__` runs only once per object","The second call is cached","`where` returns `self`, and that is the real object, not the proxy","Strings are not recorded"], 2, "The proxy has to exchange the real object for itself in the result."],
  ["m", "`lazy import x` (Python 3.15), and the module x is not installed. When does the error come?", ["When the file is compiled","At the first use of x","At the line with the import","Never, x is then None"], 1, "Whoever loads late also fails late."],
  ["o", `class Real:
    def __init__(self): print("load", end=" ")
    def show(self): return "shown"
class Lazy:
    def __init__(self): self._r = None
    def show(self):
        if self._r is None:
            self._r = Real()
        return self._r.show()
p = Lazy()
print("created", end=" ")
print(p.show(), p.show())`, ["load created shown shown","created load load shown shown","created load shown shown","created shown shown"], 2, "Loaded once, on first use."],
  ["o", `class Reports:
    def read(self): return "data"
    def export(self): return "all"
class Guard:
    NEEDS = {"read": "viewer"}
    def __init__(self, real, role): self._real, self._role = real, role
    def __getattr__(self, name):
        if self.NEEDS.get(name) != self._role: raise PermissionError(name)
        return getattr(self._real, name)
g = Guard(Reports(), "viewer")
try: print(g.read(), g.export())
except PermissionError as e: print("denied:", e)`, ["denied: export","data all","data denied: export","denied: read"], 0, "export is not in the table, so it is closed. The print never happens, as its arguments fail first."],
  ["o", `calls = []
class Slow:
    def price(self, sku): calls.append(sku); return len(sku) * 10
class Cache:
    def __init__(self, inner): self.inner, self.memo = inner, {}
    def price(self, sku):
        if sku not in self.memo:
            self.memo[sku] = self.inner.price(sku)
        return self.memo[sku]
c = Cache(Slow())
print(c.price("ab"), c.price("ab"), c.price("abc"), calls)`, ["20 20 30 ['ab', 'ab', 'abc']","20 20 30 ['ab', 'abc']","20 20 30 []","TypeError"], 1, "The second question for \"ab\" is answered from memory and never reaches the slow one."],
  ["o", `class P:
    def __init__(self, real): self._real = real
    def __getattr__(self, n): return getattr(self._real, n)
p = P([1, 2, 3])
print(p.count(2), end=" ")
try:
    print(len(p))
except TypeError:
    print("TypeError")`, ["1 3","TypeError","2 3","1 TypeError"], 3, "Ordinary methods forward; dunders do not."],
  ["o", `import weakref
class S:
    def hi(self): return "hi"
s = S()
p = weakref.proxy(s)
print(p.hi(), end=" ")
del s
try:
    p.hi()
except ReferenceError:
    print("gone")`, ["hi hi","gone","ReferenceError","hi gone"], 3, "Weak proxies do not keep the object alive."],
  ["o", `from functools import cached_property
class Report:
    runs = 0
    @cached_property
    def data(self):
        Report.runs += 1
        return [1, 2]
r = Report()
r.data; r.data
print(Report.runs, r.data)`, ["1 [1, 2]","2 [1, 2]","0 [1, 2]","AttributeError"], 0, "Computed once per instance."],
  ["o", `from unittest.mock import Mock
m = Mock()
m.send("a", 1)
m.send("b", 2)
print(m.send.call_count, m.send.call_args)`, ["2 ('b', 2)","1 call('a', 1)","2 call('b', 2)","0 None"], 2, "Mocks record calls like a logging proxy."],
  ["o", `from unittest.mock import MagicMock
m = MagicMock()
m.__len__.return_value = 7
print(len(m))`, ["0","7","TypeError","1"], 1, "MagicMock configures dunders on its type."],
  ["o", `class LogProxy:
    def __init__(self, real): self._real, self.log = real, []
    def __getattr__(self, name):
        attr = getattr(self._real, name)
        if callable(attr):
            def w(*a):
                self.log.append(name)
                return attr(*a)
            return w
        return attr
items = LogProxy([])
items.append(3); items.append(1); items.sort()
print(items._real, items.log)`, ["[3, 1] ['append', 'append', 'sort']","[1, 3] ['append', 'append', 'sort']","[1, 3] []","AttributeError"], 1, "A generic logging proxy."],
  ["o", `class Real:
    def total(self): return 10
class Proxy:
    def __init__(self): self._r = Real()
    def total(self): return self._r.total()
p = Proxy()
print(p.total(), isinstance(p, Real), type(p).__name__)`, ["10 False Proxy","10 True Real","10 True Proxy","AttributeError"], 0, "Same interface, different type."],
  ["o", `queries = []
class Customer:
    def __init__(self, i): self.i = i
class Order:
    def __init__(self, i): self.i = i
    @property
    def customer(self):
        queries.append(f"SELECT customer {self.i}")
        return Customer(self.i)
orders = [Order(i) for i in range(5)]
names = [o.customer.i for o in orders]
print(len(queries))`, ["1","0","5","6"], 2, "One hidden query per order: the N+1 problem."],
  ["o", `import time
class TTLCache:
    def __init__(self, fn, ttl): self.fn, self.ttl, self.store = fn, ttl, {}
    def __call__(self, k):
        v = self.store.get(k)
        if v and v[1] > time.monotonic():
            return v[0], "hit"
        val = self.fn(k)
        self.store[k] = (val, time.monotonic() + self.ttl)
        return val, "miss"
c = TTLCache(str.upper, ttl=60)
print(c("a"), c("a"))`, ["('A', 'hit') ('A', 'hit')","('A', 'miss') ('A', 'miss')","TypeError","('A', 'miss') ('A', 'hit')"], 3, "A TTL caching proxy."],
  ["t", "Explain the Proxy pattern and its kinds.", "Proxy provides a surrogate with the same interface as a real subject to control access to it. Participants: Subject (interface), RealSubject, Proxy (holds or knows how to obtain the real subject and controls access), Client. Kinds: virtual (lazy creation of expensive objects), protection (permission checks), caching (store results), remote (represent an object in another process and turn calls into messages), logging/monitoring, and smart references (extra bookkeeping such as weak references or locking)."],
  ["t", "How does Proxy differ from Decorator?", "Both wrap one object with the same interface. A proxy’s purpose is to control access, and it usually manages the subject’s lifecycle: it creates it lazily, connects to it remotely or decides whether to forward at all; its relationship to the subject is typically fixed. A decorator’s purpose is to add behaviour; the client creates the component and passes it in, and decorators are designed to be stacked. Name by intent: control vs enhance."],
  ["t", "How do you write a generic proxy in Python, and what is the dunder trap?", "Hold the real object and implement __getattr__ to fetch attributes from it, wrapping callables to add logging, timing, checks or lazy loading; this forwards every ordinary method without listing them. The trap: special methods (__len__, __getitem__, __iter__, __enter__, operators) are looked up on the type, not the instance, so they bypass __getattr__. Define the needed dunders explicitly on the proxy class, as Django LazyObject, wrapt.ObjectProxy and MagicMock do."],
  ["t", "What are the risks of remote proxies?", "They make network calls look like local method calls, hiding latency, partial failures, timeouts, retries and idempotency, and serialisation costs (the fallacies of distributed computing). Innocent-looking attribute access can trigger remote calls in loops, as in the ORM N+1 query problem. Good remote proxies expose explicit timeouts, typed errors, batch operations and documentation of costs, and code reviews watch for remote calls inside loops."],
  ["t", "Design a caching proxy for a pricing API.", "PricingProxy implements the same interface as the PricingClient. It keys the cache by every input that affects the result (sku, currency, customer segment), stores (value, expires_at) using time.monotonic for TTLs, bounds the cache size (LRU), supports explicit invalidation when prices change, protects concurrent misses (a lock or single-flight per key to avoid a stampede), and falls back to stale values with a warning if the API is down, if business rules allow."],
  ["t", "Give real-world examples of proxies in Python.", "weakref.proxy (smart reference), unittest.mock Mock/MagicMock (recording stand-ins), Django SimpleLazyObject for request.user and LazySettings for django.conf.settings (virtual proxies), ORM lazy-loaded relationships (virtual/remote proxies issuing SQL on access), xmlrpc.client.ServerProxy and gRPC stubs and multiprocessing.managers proxies (remote), functools.cached_property (virtual for one attribute), and API gateways or LLM gateways adding auth, rate limiting and caching."],
  ["t", "What are the consequences of Proxy?", "Benefits: control without changing the real class or the clients (open/closed), lifecycle management (lazy creation, connection handling), and one place for cross-cutting concerns such as authorisation, caching and metrics. Costs: added latency and complexity; transparency limits (identity, isinstance, special methods, error messages); stale caches; hidden remote costs; and thread-safety requirements for lazy initialisation."],
  ["t", "Why must caches in proxies include the user in the key when results are user-specific?", "If a protection or personalisation decision affects the result (a report filtered by permissions, prices per customer segment), caching only by the request parameters lets one user receive another user’s cached data, a confidentiality bug. The cache key must include every input that influences the result, or the cache must sit behind the authorisation check and only cache user-independent data."],
  ["t", "How do you make a virtual proxy thread-safe?", "Lazy creation is check-then-act: two threads can both see that the real object is missing and both create it. Use a threading.Lock with double-checked locking (check without the lock, then lock, check again, create) or create the subject eagerly. In async code, use an asyncio.Lock, and for caches prevent stampedes by letting only one caller compute a missing value while others wait for it."],
  ["t", "How is unittest.mock related to Proxy?", "Mock objects stand in for real collaborators with a compatible interface and record every interaction (calls, arguments, counts) so tests can assert on them, much like a logging proxy. patch replaces a real object with a mock for the duration of a test. MagicMock adds preconfigured special methods because, as with any proxy, dunders cannot be provided by __getattr__ alone."],
  ["c", "Virtual proxy with lazy loading", "Write `ImageProxy(path, loader)` implementing `display()` and `size()`. `loader(path)` creates the expensive real image (with `display()` and `size()`), and must be called only on the first real use, at most once. `path` must be available without loading.", `class ImageProxy:
    def __init__(self, path, loader):
        self.path = path
        self.real = loader(path)
    def display(self): return self.real.display()
    def size(self): return self.real.size()`, `loads = []
class Real:
    def __init__(self, p): loads.append(p); self.p = p
    def display(self): return "showing " + self.p
    def size(self): return 42
imgs = [ImageProxy(f"p{i}.png", Real) for i in range(3)]
assert loads == [] and imgs[2].path == "p2.png"
assert imgs[1].display() == "showing p1.png"
assert imgs[1].size() == 42 and imgs[1].display() == "showing p1.png"
assert loads == ["p1.png"]`, `class ImageProxy:
    def __init__(self, path, loader):
        self.path, self._loader, self._real = path, loader, None
    def _subject(self):
        if self._real is None:
            self._real = self._loader(self.path)
        return self._real
    def display(self): return self._subject().display()
    def size(self): return self._subject().size()`],
  ["c", "Protection + caching proxy", "Write `ReportProxy(service, user)` where user is a dict with \"name\" and \"role\". `monthly(month)` raises PermissionError unless role is \"admin\" or \"analyst\"; results are cached per (user name, month) so the service is called once per user and month; `invalidate(month)` drops cached entries for that month for all users.", `class ReportProxy:
    def __init__(self, service, user):
        self.service, self.user = service, user
    def monthly(self, month):
        return self.service.monthly(month)`, `class Service:
    def __init__(self): self.calls = []
    def monthly(self, m): self.calls.append(m); return f"report {m} v{len(self.calls)}"
s = Service()
ada = ReportProxy(s, {"name": "ada", "role": "admin"})
bo = ReportProxy(s, {"name": "bo", "role": "analyst"})
assert ada.monthly("11") == "report 11 v1" and ada.monthly("11") == "report 11 v1"
assert bo.monthly("11") == "report 11 v2"
try:
    ReportProxy(s, {"name": "x", "role": "viewer"}).monthly("11")
    raise AssertionError
except PermissionError:
    pass
ada.invalidate("11")
assert ada.monthly("11") == "report 11 v3"
assert len(s.calls) == 3`, `class ReportProxy:
    _cache = {}
    ALLOWED = {"admin", "analyst"}
    def __init__(self, service, user):
        self._service, self._user = service, user
    def monthly(self, month):
        if self._user["role"] not in self.ALLOWED:
            raise PermissionError(f"{self._user['name']} may not read reports")
        key = (id(self._service), self._user["name"], month)
        if key not in self._cache:
            self._cache[key] = self._service.monthly(month)
        return self._cache[key]
    def invalidate(self, month):
        for key in [k for k in self._cache if k[0] == id(self._service) and k[2] == month]:
            del self._cache[key]`],
  ["c", "Generic logging proxy with explicit dunders", "Write `LoggingProxy(real)` that records the names of called methods in `.calls` (ordinary attributes forwarded via __getattr__, non-callables returned as-is), and supports `len()`, iteration and indexing by defining `__len__`, `__iter__` and `__getitem__` (also recorded as \"__len__\", \"__iter__\", \"__getitem__\").", `class LoggingProxy:
    def __init__(self, real):
        self.real = real
        self.calls = []
    def __getattr__(self, name):
        return getattr(self.real, name)`, `p = LoggingProxy([3, 1])
p.append(2); p.sort()
assert p.real == [1, 2, 3]
assert len(p) == 3 and [x for x in p] == [1, 2, 3] and p[0] == 1
assert p.calls == ["append", "sort", "__len__", "__iter__", "__getitem__"]
d = LoggingProxy({"a": 1})
assert d.get("a") == 1 and d.calls == ["get"]`, `class LoggingProxy:
    def __init__(self, real):
        self.real = real
        self.calls = []
    def __getattr__(self, name):
        attr = getattr(self.real, name)
        if callable(attr):
            def logged(*args, **kwargs):
                self.calls.append(name)
                return attr(*args, **kwargs)
            return logged
        return attr
    def __len__(self):
        self.calls.append("__len__"); return len(self.real)
    def __iter__(self):
        self.calls.append("__iter__"); return iter(self.real)
    def __getitem__(self, i):
        self.calls.append("__getitem__"); return self.real[i]`],
],
/* == end dp-proxy == */
};
