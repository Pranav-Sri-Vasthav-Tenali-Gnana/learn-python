import { lesson } from '../mk.js';
// Module “Complete Design Patterns” "Complete Design Patterns", part B: the 7 structural patterns.
export default {
/* == dp-adapter == */
'dp-adapter': lesson({
  learn: ['Recognise the problem: a useful class with the wrong interface', 'Name the participants: Target, Adapter, Adaptee, Client', 'Implement object adapters (composition) and class adapters (inheritance)', 'Write Pythonic adapters: functions, __getattr__ delegation, data adapters', 'Translate errors and data at the boundary (anti-corruption layer)', 'Spot adapters in io, sqlite3, ASGI/WSGI and SDK wrappers'],
  met: ['Fit', 'Coupling', 'Logic inside'],
  boxes: [['client', 'Client', 'user', 'expects Target'], ['target', 'Target', 'flag', 'your interface'], ['adapter', 'Adapter', 'route', 'translates calls'], ['adaptee', 'Adaptee', 'server', 'vendor / legacy API']],
  steps: [
    { tag: 'PROBLEM', n: 'Wrong shape', h: 'Problem: a useful class with an incompatible interface',
      p: ['Your checkout code works with a `PaymentGateway` interface: `charge(amount: Decimal, currency: str) -> str` returning a transaction id. You must add a provider whose SDK exposes `make_payment(cents: int, iso_currency: str, idempotency_key: str) -> dict` and raises its own `ProviderError`. You cannot change the SDK, and you do not want SDK details (cents, dict responses, its exceptions) spreading through checkout code.',
        'Without a pattern, checkout gains `if provider == "x": ...convert to cents... call make_payment ... read resp["id"]` branches, and every new provider adds more.'],
      c: ['warn', 'Calling a foreign API directly spreads its units, response shapes and exceptions through your code.'], bad: ['client', 'adaptee'], f: [['client', 'adaptee', 'bad', 'make_payment(cents…)']], note: 'resp = sdk.make_payment(int(amount * 100), currency.upper(), key)\ntx_id = resp["data"]["id"]      # vendor details in business code', m: ['none', 'tight', '—'] },
    { tag: 'CONCEPT', n: 'Intent', h: 'Intent: convert one interface into the one clients expect',
      p: ['Adapter converts the interface of a class into another interface clients expect, letting classes work together that otherwise could not. The **adapter** implements your **Target** interface and, inside, calls the **Adaptee** with translated arguments, then translates the result (and the errors) back.',
        'The client never knows an adapter is involved: it calls `gateway.charge(Decimal("12.50"), "inr")` exactly as for any other gateway.'],
      c: ['key', 'Adapter implements YOUR interface by translating calls to THEIR interface.'], on: ['adapter', 'target'], f: [['client', 'target', 'good', 'charge()'], ['adapter', 'adaptee', 'acc', 'make_payment()']], note: 'class ProviderXAdapter(PaymentGateway):\n    def charge(self, amount, currency):\n        resp = self.sdk.make_payment(to_cents(amount), currency.upper(), new_key())\n        return resp["data"]["id"]', m: ['fits', 'loose', 'translation only'] },
    { tag: 'CONCEPT', n: 'Participants', h: 'Participants and collaborations',
      p: ['**Target**: the interface the client uses. **Client**: collaborates with objects conforming to Target. **Adaptee**: an existing class with a useful but incompatible interface. **Adapter**: adapts the Adaptee to Target.',
        'Collaboration: the client calls a Target method on the Adapter; the Adapter converts arguments (units, names, types), calls one or more Adaptee methods, and converts the result. The Adaptee is unaware of being adapted.'],
      c: ['tip', 'Only the adapter knows both interfaces; client and adaptee stay unaware of each other.'], on: ['client', 'target', 'adapter', 'adaptee'], f: [['client', 'adapter', 'acc', 'Target call'], ['adapter', 'adaptee', 'good', 'translated call']], note: 'Client → Target ◁┄ Adapter ──> Adaptee', m: ['fits', 'loose', 'translation only'] },
    { tag: 'SOLUTION', n: 'Object adapter', h: 'Object adapter (composition): the default choice',
      p: ['An **object adapter** holds an Adaptee instance and delegates to it: `self._sdk = sdk`. It can adapt the Adaptee **and all its subclasses**, can be given a fake Adaptee in tests, and can combine several adaptee objects. This is composition, so it is the default.',
        'In the Build-it tab, `LegacyPrinterAdapter` adapts an old `LegacyPrinter.print_text(text, upper)` to the new `Printer.print(message)` interface, and a payment adapter converts `Decimal` to cents and the SDK’s dict to a transaction id.'],
      c: ['key', 'Object adapter: hold the adaptee and delegate. Works with subclasses and test doubles.'], on: ['adapter', 'adaptee'], f: [['adapter', 'adaptee', 'good', 'self._sdk.x()']], note: 'class Adapter(Target):\n    def __init__(self, adaptee): self._adaptee = adaptee\n    def request(self): return self._adaptee.specific_request()', m: ['fits', 'loose', 'translation only'] },
    { tag: 'SOLUTION', n: 'Class adapter', h: 'Class adapter (multiple inheritance)',
      p: ['A **class adapter** inherits from both Target and Adaptee: `class Adapter(Target, LegacyPrinter)` and implements Target methods by calling inherited Adaptee methods. It can override Adaptee behaviour and needs no extra object, but it binds to one concrete Adaptee class, exposes the whole Adaptee interface to clients, and depends on MRO details (module “Advanced OOP”).',
        'Python supports it, but object adapters are preferred for the same reasons composition is preferred over inheritance.'],
      c: ['tip', 'Class adapters inherit from the adaptee: fewer objects, but tighter coupling and a leaky interface.'], on: ['adapter'], note: 'class PrinterClassAdapter(Printer, LegacyPrinter):\n    def print(self, message): return self.print_text(message, upper=False)', m: ['fits', 'tighter', 'translation only'] },
    { tag: 'SOLUTION', n: 'Pythonic', h: 'Pythonic adapters: functions, partials and __getattr__',
      p: ['When the Target is a **single function**, the adapter is a function or a `functools.partial`: adapting `sort(key=...)` to a cmp function is `functools.cmp_to_key(cmp)` (a stdlib adapter). When you need to adapt a few methods and **forward the rest**, implement `__getattr__(self, name): return getattr(self._adaptee, name)`, which is only called for attributes not found normally.',
        'Data adapters are equally common: converting a vendor DTO to your dataclass (`Order.from_vendor(dict)`), units (cents ↔ Decimal), time zones, or naming conventions (camelCase JSON ↔ snake_case fields).'],
      c: ['tip', 'One-method targets: adapt with a function/partial. Many methods: override a few, forward the rest via __getattr__.'], on: ['adapter'], note: 'sorted(words, key=functools.cmp_to_key(legacy_cmp))   # stdlib adapter\ndef __getattr__(self, name): return getattr(self._adaptee, name)', m: ['fits', 'loose', 'small'] },
    { tag: 'CONCEPT', n: 'Boundary', h: 'Adapters as an anti-corruption layer',
      p: ['A good adapter translates **everything** that crosses the boundary: arguments, return values **and exceptions**. Catch `ProviderError` and raise your own `PaymentDeclined` / `PaymentUnavailable` (with `raise ... from e` to keep the cause). Otherwise vendor exception types leak into checkout code and you are coupled again.',
        'Domain-driven design calls a set of adapters around an external system an **anti-corruption layer**: your domain model stays in your language. Hexagonal architecture (“ports and adapters”) generalises this: the domain defines ports (interfaces), and adapters implement them for databases, HTTP, queues and vendors.'],
      c: ['key', 'Translate errors too (raise YourError from e). Ports and adapters keep vendor concepts out of the domain.'], on: ['adapter', 'target'], bad: ['adaptee'], note: 'try:\n    resp = self.sdk.make_payment(...)\nexcept ProviderError as e:\n    raise PaymentDeclined(str(e)) from e', m: ['fits', 'loose', 'translation only'] },
    { tag: 'THEORY', n: 'Consequences', h: 'Consequences',
      p: ['Gains: **reuse** of existing code you cannot change, **single responsibility** (conversion lives in one class), **open/closed** (new providers are new adapters), and testability (fake the Target, or test the adapter against a recorded Adaptee).',
        'Costs: one more class per adaptee, sometimes a performance cost for heavy conversion, and **leaky abstractions** when the Adaptee cannot fully satisfy the Target (no refunds, different consistency): document it, raise `NotImplementedError` clearly, or narrow the Target interface.'],
      c: ['tip', 'Adapters buy reuse and isolation; watch for capabilities the adaptee cannot honestly provide.'], on: ['adapter'], note: 'gain: reuse, SRP, OCP, testability   ·   cost: extra class, conversion cost, leaky capabilities', m: ['fits', 'loose', 'translation only'] },
    { tag: 'TRADE-OFF', n: 'Pitfalls', h: 'Pitfalls',
      p: ['**Business logic creeping into adapters**: discounts, retries with business meaning, or validation rules belong in the domain; an adapter only translates. **Partial adaptation**: implementing 3 of 5 Target methods and letting the others fail at run time; make gaps explicit. **Leaking adaptee types** through return values (`return resp` instead of a domain object).',
        '**`__getattr__` forwarding everything** hides which parts are adapted, and it does not forward dunder methods (`len(adapter)`, iteration), because special methods are looked up on the type. Define those explicitly.'],
      c: ['warn', 'Adapters translate, they do not decide. Do not leak adaptee types; dunders are not forwarded by __getattr__.'], bad: ['adapter'], note: 'len(adapter)  → TypeError even if __getattr__ forwards __len__ (special methods are looked up on the type)', m: ['fits', 'loose', 'keep it thin'] },
    { tag: 'CASE', n: 'Real uses', h: 'Adapter in real code',
      p: ['**io.TextIOWrapper** adapts a binary stream to a text stream (bytes ↔ str with an encoding); `codecs.getreader`, `socket.makefile()` adapt sockets to file objects. **functools.cmp_to_key** adapts comparison functions to key functions. **sqlite3.register_adapter** adapts Python types to SQL values. **asgiref** `WsgiToAsgi` / `AsyncToSync` adapt between server interfaces and between sync and async code.',
        'In applications: storage adapters (S3, GCS, local disk behind one `BlobStore`), LLM provider adapters behind one `ChatModel` interface, payment and SMS provider adapters. Django’s database backends adapt each DB-API driver to the ORM.'],
      c: ['tip', 'TextIOWrapper, cmp_to_key, sqlite3 adapters, WsgiToAsgi, provider SDK wrappers.'], on: ['adapter', 'adaptee'], note: 'io.TextIOWrapper(io.BytesIO(b"caf\\xc3\\xa9"), encoding="utf-8").read()  → "café"', m: ['fits', 'loose', 'common'] },
    { tag: 'CASE', n: 'Compare', h: 'Adapter versus Facade, Decorator, Proxy and Bridge',
      p: ['All are “an object around another object”, but the intent differs. **Adapter** changes the interface to one that already exists (your Target). **Facade** defines a **new, simpler** interface over **many** objects. **Decorator** keeps the **same** interface and **adds** behaviour. **Proxy** keeps the **same** interface and **controls access**. **Bridge** is designed **up front** to let abstraction and implementation vary; Adapter is applied **after the fact** to make existing things fit.',
        'Interview shortcut: Adapter = convert, Facade = simplify, Decorator = enhance, Proxy = control, Bridge = separate.'],
      c: ['key', 'Adapter = convert · Facade = simplify · Decorator = enhance · Proxy = control · Bridge = separate.'], on: ['adapter'], table: [['Pattern', 'Interface', 'Purpose'], ['Adapter', 'changes to an existing target', 'make it fit'], ['Facade', 'new, simpler', 'hide a subsystem'], ['Decorator', 'same', 'add behaviour'], ['Proxy', 'same', 'control access'], ['Bridge', 'designed split', 'vary independently']], note: 'wrong shape → Adapter', m: ['fits', 'loose', 'compare'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: Adapter',
      table: [['Aspect', 'Summary'], ['Intent', 'convert an interface into the one clients expect'], ['Participants', 'Target, Adapter, Adaptee, Client'], ['Forms', 'object adapter (default), class adapter, function/partial, __getattr__ forwarding'], ['Translate', 'arguments, results AND exceptions'], ['Avoid', 'business logic inside, leaking adaptee types'], ['Seen in', 'TextIOWrapper, cmp_to_key, WsgiToAsgi, provider wrappers']],
      c: ['tip', 'Next: Bridge.'], on: ['client', 'target', 'adapter', 'adaptee'], note: 'your interface outside, their interface inside', m: ['fits', 'loose', 'thin'] },
  ],
  code: { title: 'PYTHON', src: `import functools
from abc import ABC, abstractmethod
from decimal import Decimal

# ---- Target interface used by our code
class PaymentGateway(ABC):
    @abstractmethod
    def charge(self, amount: Decimal, currency: str) -> str: ...

class PaymentDeclined(Exception): pass

# ---- Adaptee: a vendor SDK we cannot change
class ProviderError(Exception): pass
class VendorSdk:
    def make_payment(self, cents, iso_currency, idempotency_key):
        if cents > 100_000:
            raise ProviderError("limit exceeded")
        return {"data": {"id": f"tx_{idempotency_key}", "amount": cents, "cur": iso_currency}}

# ---- Object adapter: translates args, results and errors
class VendorAdapter(PaymentGateway):
    def __init__(self, sdk):
        self._sdk, self._n = sdk, 0
    def charge(self, amount, currency):
        self._n += 1
        cents = int((amount * 100).to_integral_value())
        try:
            resp = self._sdk.make_payment(cents, currency.upper(), f"k{self._n}")
        except ProviderError as e:
            raise PaymentDeclined(str(e)) from e
        return resp["data"]["id"]

def checkout(gateway: PaymentGateway, total):
    try:
        return "paid " + gateway.charge(total, "inr")
    except PaymentDeclined as e:
        return f"declined ({e}; cause={type(e.__cause__).__name__})"

gw = VendorAdapter(VendorSdk())
print(checkout(gw, Decimal("12.50")))
print(checkout(gw, Decimal("5000.00")))

# ---- adapting an old class + forwarding the rest with __getattr__
class LegacyPrinter:
    def print_text(self, text, upper):
        return text.upper() if upper else text
    def status(self): return "ready"

class Printer(ABC):
    @abstractmethod
    def print(self, message): ...

class LegacyPrinterAdapter(Printer):
    def __init__(self, legacy): self._legacy = legacy
    def print(self, message): return self._legacy.print_text(message, upper=False)
    def __getattr__(self, name):          # only called for missing attributes
        return getattr(self._legacy, name)

p = LegacyPrinterAdapter(LegacyPrinter())
print(p.print("hello"), "|", p.status())

# ---- stdlib adapter: comparison function -> key function
def legacy_cmp(a, b):
    return len(a) - len(b)
print(sorted(["pear", "fig", "banana"], key=functools.cmp_to_key(legacy_cmp)))` },
  quiz: [
    ['What does an Adapter change?', ['Behaviour only', 'The interface, to one clients already expect', 'Nothing'], 1, 'Convert, do not enhance.'],
    ['Why prefer object adapters?', ['They are faster', 'Composition: work with subclasses and fakes, less coupling', 'Python lacks multiple inheritance'], 1, 'Composition over inheritance.'],
    ['What else should an adapter translate besides arguments?', ['Nothing', 'Return values and exceptions', 'Only names'], 1, 'Do not leak vendor errors.'],
  ] }),
/* == end dp-adapter == */
/* == dp-bridge == */
'dp-bridge': lesson({
  learn: ['Recognise the class explosion caused by two dimensions of variation', 'Name the participants: Abstraction, RefinedAbstraction, Implementor, ConcreteImplementor', 'Implement Bridge with composition and switch implementations at run time', 'Explain how Bridge differs from Strategy and Adapter', 'Design the implementor interface (and avoid lowest-common-denominator traps)', 'Recognise Bridge in logging, matplotlib backends and DB drivers'],
  met: ['Classes', 'Independence', 'Runtime swap'],
  boxes: [['client', 'Client', 'user', 'uses abstraction'], ['abs', 'Abstraction', 'layers', 'Notification'], ['refined', 'RefinedAbstraction', 'flag', 'Urgent / Digest'], ['impl', 'Implementor', 'route', 'Channel interface'], ['cimpl', 'ConcreteImplementor', 'chat', 'Email / SMS / Slack']],
  steps: [
    { tag: 'PROBLEM', n: 'Explosion', h: 'Problem: two dimensions multiply into a class explosion',
      p: ['Notifications come in kinds (plain, urgent, digest) and are sent through channels (email, SMS, Slack). Modelling both with inheritance gives `UrgentEmailNotification`, `UrgentSmsNotification`, `DigestSlackNotification`... **3 × 3 = 9** classes, and adding WhatsApp adds three more. The same happens with shapes × renderers, documents × exporters, or remote controls × devices.',
        'The root cause: inheritance can express only **one** axis of variation cleanly. Forcing two axes into one hierarchy multiplies classes and duplicates code.'],
      c: ['warn', 'Two independent axes in one inheritance tree → m × n classes and duplicated code.'], bad: ['refined', 'cimpl'], note: 'UrgentEmail, UrgentSms, UrgentSlack, DigestEmail, DigestSms, DigestSlack, ...   (m × n)', m: ['m × n', 'none', 'no'] },
    { tag: 'CONCEPT', n: 'Intent', h: 'Intent: decouple an abstraction from its implementation',
      p: ['Bridge splits the design into **two hierarchies** joined by composition: the **abstraction** (what the client works with: kinds of notification) holds a reference to an **implementor** (how the low-level work is done: channels). Each side is extended independently, so you need **m + n** classes instead of m × n.',
        '“Implementation” here does not mean “subclass that implements an interface”; it means the **platform-specific, low-level** half the abstraction delegates to. The reference between them is the bridge.'],
      c: ['key', 'Abstraction holds an implementor; each side grows independently: m + n classes instead of m × n.'], on: ['abs', 'impl'], f: [['abs', 'impl', 'good', 'bridge (has-a)']], note: 'Notification(channel=Slack())   ·   UrgentNotification(channel=Sms())', m: ['m + n', 'high', 'yes'] },
    { tag: 'CONCEPT', n: 'Participants', h: 'Participants and collaborations',
      p: ['**Abstraction**: defines the high-level interface and holds an Implementor (`Notification.send(text)`). **RefinedAbstraction**: extends it with variants (`UrgentNotification` adds a prefix and retries, `Digest` batches). **Implementor**: the low-level interface (`Channel.deliver(recipient, body)`), usually primitive operations. **ConcreteImplementor**: `EmailChannel`, `SmsChannel`, `SlackChannel`.',
        'Collaboration: the client calls the abstraction; the abstraction builds its higher-level behaviour out of the implementor’s **primitive** operations. Abstraction methods are typically composed from several implementor calls.'],
      c: ['tip', 'Implementor = primitive low-level operations; Abstraction = higher-level behaviour built from them.'], on: ['client', 'abs', 'refined', 'impl', 'cimpl'], f: [['client', 'refined', 'acc', 'send()'], ['refined', 'impl', 'good', 'deliver()'], ['cimpl', 'impl', 'dim', 'implements']], note: 'class UrgentNotification(Notification):\n    def send(self, to, text): self.channel.deliver(to, "[URGENT] " + text)', m: ['m + n', 'high', 'yes'] },
    { tag: 'SOLUTION', n: 'Classic', h: 'Classic implementation',
      p: ['`Channel` is an ABC (or Protocol) with `deliver(recipient, body) -> str`. `Notification.__init__(self, channel)` stores it; `send()` formats and calls `self.channel.deliver()`. `UrgentNotification` and `DigestNotification` override `send()`/add methods, still delegating delivery. The Build-it tab combines 3 kinds with 3 channels using **6 classes**, prints all 9 combinations, then adds a channel with **one** new class.',
        'Because the channel is just an attribute, it can be **swapped at run time** (fallback from SMS to email when the SMS provider is down) without touching notification classes.'],
      c: ['tip', 'Channel is injected and swappable at run time: failover, A/B tests, per-tenant configuration.'], on: ['abs', 'cimpl'], f: [['refined', 'cimpl', 'good', 'delegates']], note: 'note = UrgentNotification(SmsChannel())\nnote.channel = EmailChannel()   # swap the implementation at run time', m: ['m + n', 'high', 'yes'] },
    { tag: 'THEORY', n: 'Designing the split', h: 'Theory: designing the implementor interface',
      p: ['The hard part of Bridge is choosing the implementor interface. It should be **primitive** (a few low-level operations every platform can do) so new implementors are easy, while abstractions compose them into richer behaviour. If the implementor interface mirrors the abstraction one-to-one, you just moved the explosion.',
        'Beware the **lowest common denominator**: if only Slack supports threads, a `reply_in_thread()` primitive forces every channel to fake it. Options: capability flags (`supports_threads`), optional sub-interfaces checked with `isinstance(channel, Threaded)`, or keeping that feature in a Slack-specific abstraction.'],
      c: ['warn', 'Keep the implementor interface primitive; handle platform-specific features with capabilities, not fake implementations.'], on: ['impl'], bad: [], note: 'class Channel(Protocol):\n    def deliver(self, to: str, body: str) -> str: ...\nclass Threaded(Protocol):\n    def reply(self, thread_id: str, body: str) -> str: ...', m: ['m + n', 'high', 'yes'] },
    { tag: 'SOLUTION', n: 'Pythonic', h: 'Pythonic Bridge',
      p: ['In Python the implementor is often a **Protocol** (structural, so third-party clients fit without inheriting) or even a single **callable** (`deliver=send_email`). The abstraction receives it through the constructor (dependency injection), and a small factory or configuration maps names to implementors at the composition root.',
        'Dataclasses keep the abstraction short: `@dataclass class Notification: channel: Channel; prefix: str = ""`. Refined abstractions can also be built by composition instead of subclassing (an urgent notification is a notification with a prefix and a retry policy).'],
      c: ['key', 'Implementor as a Protocol or callable, injected via the constructor; refined abstractions can be configurations.'], on: ['abs', 'impl'], note: '@dataclass\nclass Notification:\n    channel: Channel\n    prefix: str = ""\n    def send(self, to, text): return self.channel.deliver(to, self.prefix + text)', m: ['m + n', 'high', 'yes'] },
    { tag: 'CASE', n: 'Bridge vs Strategy', h: 'Bridge versus Strategy (same shape, different intent)',
      p: ['Structurally Bridge and Strategy look identical: an object holding another object behind an interface. The difference is **intent and scope**. **Strategy** swaps **one algorithm** inside a context (how to compute a price). **Bridge** separates **two whole hierarchies** that each grow (kinds of notification and channels), designed up front so both evolve independently, and the implementor usually provides several primitive operations rather than one algorithm.',
        'Bridge versus **Adapter**: Bridge is designed **before** the parts exist; Adapter is applied **after**, to fit an existing class. A concrete implementor can, of course, be an adapter around a vendor SDK.'],
      c: ['key', 'Strategy swaps one algorithm; Bridge splits two growing hierarchies. Adapter is after-the-fact, Bridge up-front.'], on: ['abs', 'impl'], table: [['Pattern', 'Holds', 'Purpose'], ['Strategy', 'one algorithm', 'choose how a task is done'], ['Bridge', 'a platform implementor', 'two hierarchies vary independently'], ['Adapter', 'an incompatible object', 'make it fit (after the fact)']], note: 'structure is the same; the reason for the split differs', m: ['m + n', 'high', 'compare'] },
    { tag: 'THEORY', n: 'Consequences', h: 'Consequences',
      p: ['Gains: **m + n instead of m × n** classes; abstraction and implementation extend **independently** (open/closed on both axes); implementation details are **hidden** from clients; implementations can be **switched at run time**; and single responsibility (high-level logic versus platform details).',
        'Costs: more up-front design and indirection; a poorly chosen split is hard to change later; overkill when there is really only one dimension of variation.'],
      c: ['tip', 'Use Bridge when two axes genuinely vary; with one axis, plain composition or Strategy is enough.'], on: ['abs', 'impl'], note: 'gain: m + n, independent growth, runtime swap   ·   cost: up-front design, indirection', m: ['m + n', 'high', 'yes'] },
    { tag: 'TRADE-OFF', n: 'Pitfalls', h: 'Pitfalls',
      p: ['**Premature bridges**: splitting into two hierarchies when only one exists yet. **Leaky implementor interface**: abstractions calling `isinstance(self.channel, SlackChannel)` defeats the bridge. **Chatty interfaces**: an implementor with 20 methods each abstraction must coordinate is harder than the explosion it replaced.',
        '**Lifecycle confusion**: who creates and closes the implementor (connections, clients)? Usually the composition root; abstractions should not close shared implementors.'],
      c: ['warn', 'No premature splits, no isinstance on implementors, keep the implementor interface small, clarify ownership.'], bad: ['refined'], note: 'if isinstance(self.channel, SlackChannel): ...   # the bridge just collapsed', m: ['m + n', 'careful', 'yes'] },
    { tag: 'CASE', n: 'Real uses', h: 'Bridge in real code',
      p: ['**logging** is a clean Bridge: `Logger` (the abstraction clients use: `info`, `warning`, hierarchy, levels) holds **Handlers** (implementors: `StreamHandler`, `FileHandler`, `SysLogHandler`, `HTTPHandler`), and both sides grow independently; Formatters are a further split. **matplotlib**: `Figure`/`Axes` (abstraction) draw through a backend canvas (Agg, SVG, PDF, Qt) chosen at run time.',
        '**SQLAlchemy** `Engine`/`Session` (abstraction) over dialect + DB-API driver (implementor). **io**: `BufferedReader` over any raw stream (`FileIO`, socket). Device drivers, GUI toolkits over native widgets, and storage layers over filesystems are classic bridges.'],
      c: ['tip', 'Logger × Handler, Figure × backend, Engine × driver: Bridge in the libraries you already use.'], on: ['abs', 'cimpl'], note: 'log = logging.getLogger("app"); log.addHandler(logging.StreamHandler()); log.addHandler(logging.FileHandler("app.log"))', m: ['m + n', 'high', 'yes'] },
    { tag: 'CASE', n: 'Combine', h: 'Combining Bridge with other patterns',
      p: ['An **Abstract Factory** can create matching abstraction–implementor pairs for an environment. A **Builder** can assemble an abstraction with its implementor. Concrete implementors around third-party SDKs are **Adapters**. In hexagonal architecture, ports are the implementor interfaces and adapters are the concrete implementors, which is Bridge at architecture scale.',
        'Recognising this lets you describe a design precisely: “notifications bridge to channels; each channel is an adapter over a provider SDK; the factory picks channels per tenant”.'],
      c: ['tip', 'Factories create the pairs, adapters implement the implementors, ports-and-adapters is Bridge at system scale.'], on: ['impl', 'cimpl'], note: 'abstraction ──bridge──> implementor (= adapter over vendor SDK)', m: ['m + n', 'high', 'yes'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: Bridge',
      table: [['Aspect', 'Summary'], ['Intent', 'decouple abstraction from implementation so both vary independently'], ['Participants', 'Abstraction, RefinedAbstraction, Implementor, ConcreteImplementor'], ['Key win', 'm + n classes instead of m × n; runtime swap'], ['Design', 'primitive implementor interface; capabilities for extras'], ['Vs Strategy', 'two growing hierarchies vs one algorithm'], ['Seen in', 'Logger × Handler, matplotlib backends, Engine × driver']],
      c: ['tip', 'Next: Composite.'], on: ['client', 'abs', 'refined', 'impl', 'cimpl'], note: 'what (abstraction) ──has-a──> how (implementor)', m: ['m + n', 'high', 'yes'] },
  ],
  code: { title: 'PYTHON', src: `from abc import ABC, abstractmethod

# ---- Implementor hierarchy (the "how")
class Channel(ABC):
    @abstractmethod
    def deliver(self, to: str, body: str) -> str: ...

class EmailChannel(Channel):
    def deliver(self, to, body): return f"email to {to}: {body}"
class SmsChannel(Channel):
    def deliver(self, to, body): return f"sms to {to}: {body[:20]}"
class SlackChannel(Channel):
    def deliver(self, to, body): return f"slack #{to}: {body}"

# ---- Abstraction hierarchy (the "what")
class Notification:
    def __init__(self, channel: Channel):
        self.channel = channel                  # the bridge
    def send(self, to, text):
        return self.channel.deliver(to, text)

class UrgentNotification(Notification):
    def send(self, to, text):
        return self.channel.deliver(to, "[URGENT] " + text.upper())

class DigestNotification(Notification):
    def __init__(self, channel):
        super().__init__(channel)
        self.items = []
    def add(self, text): self.items.append(text)
    def send(self, to, text=""):
        body = "; ".join(self.items) or "nothing new"
        return self.channel.deliver(to, f"digest ({len(self.items)}): {body}")

# 3 kinds x 3 channels with only 6 classes
for kind in (Notification, UrgentNotification, DigestNotification):
    for channel in (EmailChannel(), SmsChannel(), SlackChannel()):
        n = kind(channel)
        if isinstance(n, DigestNotification):
            n.add("2 new orders")
        print(n.send("ops", "disk almost full"))

# a new channel = ONE new class, works with every kind
class WhatsAppChannel(Channel):
    def deliver(self, to, body): return f"whatsapp {to}: {body}"
print(UrgentNotification(WhatsAppChannel()).send("+91-9", "server down"))

# swap the implementation at run time (failover)
alert = UrgentNotification(SmsChannel())
alert.channel = EmailChannel()
print(alert.send("oncall@example.com", "sms provider down, using email"))` },
  quiz: [
    ['Bridge replaces m × n subclasses with…', ['one class', 'm + n classes joined by composition', 'm × n functions'], 1, 'Two hierarchies, one bridge.'],
    ['Bridge vs Adapter?', ['Same thing', 'Bridge is designed up front; Adapter fits existing classes after the fact', 'Adapter uses inheritance only'], 1, 'Up-front vs retrofit.'],
    ['Which stdlib design is a Bridge?', ['Logger holding Handlers', 'list.sort', 'range'], 0, 'Logger (abstraction) × Handler (implementor).'],
  ] }),
/* == end dp-bridge == */
/* == dp-composite == */
'dp-composite': lesson({
  learn: ['Recognise part–whole hierarchies and isinstance-heavy tree code', 'Name the participants: Component, Leaf, Composite, Client', 'Implement Composite with recursive operations and generators', 'Choose between transparent and safe child-management interfaces', 'Handle parent links, cycles, recursion limits and cached aggregates', 'Recognise Composite in ast, ElementTree, UI trees and sklearn pipelines'],
  met: ['Uniformity', 'Depth', 'Type checks'],
  boxes: [['client', 'Client', 'user', 'treats all alike'], ['component', 'Component', 'layers', 'size(), render()'], ['leaf', 'Leaf', 'doc', 'File'], ['composite', 'Composite', 'folder', 'Folder'], ['children', 'children', 'grid', 'list of components']],
  steps: [
    { tag: 'PROBLEM', n: 'Type checks', h: 'Problem: trees force clients to check types everywhere',
      p: ['A file system has files and folders; folders contain files and other folders. Computing a folder’s size, searching, rendering a tree, or applying permissions all need code like `if isinstance(node, File): ... else: for child in node.children: ...recurse...`. Every operation duplicates the recursion and the type checks, and adding a new node type (a symlink, a zip archive) edits all of them.',
        'The same shape appears in UI widgets inside containers, org charts, product bundles inside bundles, menus with submenus, and expression trees.'],
      c: ['warn', 'Client code that distinguishes leaves from containers duplicates recursion and isinstance checks in every operation.'], bad: ['client'], note: 'def size(node):\n    if isinstance(node, File): return node.bytes\n    return sum(size(c) for c in node.children)    # ...repeated per operation', m: ['low', 'any', 'everywhere'] },
    { tag: 'CONCEPT', n: 'Intent', h: 'Intent: treat individual objects and compositions uniformly',
      p: ['Composite composes objects into **tree structures** representing part–whole hierarchies and lets clients treat **individual objects and compositions uniformly**. Leaves and containers share one **Component** interface (`size()`, `render()`); a container implements each operation by delegating to its children and combining the results.',
        'The client calls `root.size()` and never asks what kind of node it has. Recursion lives inside the Composite, written once.'],
      c: ['key', 'Leaf and Composite share one interface; Composite implements operations by recursing over children.'], on: ['component', 'leaf', 'composite'], f: [['client', 'component', 'good', 'size()']], note: 'class Folder(Node):\n    def size(self): return sum(child.size() for child in self.children)', m: ['high', 'any', 'none'] },
    { tag: 'CONCEPT', n: 'Participants', h: 'Participants and collaborations',
      p: ['**Component**: the common interface for all objects in the tree (and optionally child management). **Leaf**: a primitive with no children (`File`), implementing operations directly. **Composite**: a node with children (`Folder`), storing them and implementing operations by forwarding to children. **Client**: manipulates objects through Component.',
        'Collaboration: a request to a leaf is handled directly; a request to a composite is forwarded to each child (possibly doing work before or after), and results are aggregated (sum, max, concatenation, any/all).'],
      c: ['tip', 'Leaves do the work; composites forward to children and aggregate (sum, max, join, any).'], on: ['client', 'component', 'leaf', 'composite', 'children'], f: [['composite', 'children', 'good', 'for child in…'], ['children', 'leaf', 'acc', 'size()']], note: 'Folder.size() = Σ child.size()   ·   Folder.render() = name + indented child renders', m: ['high', 'any', 'none'] },
    { tag: 'SOLUTION', n: 'Classic', h: 'Classic implementation',
      p: ['`Node` (ABC) declares `size()` and `render(indent=0)`. `File(name, bytes)` returns its own size and one line. `Folder(name)` keeps `children: list[Node]`, `add(node)` appends and returns `self`, `size()` sums children, and `render()` prints itself then each child with more indentation. The Build-it tab builds a project tree and prints its rendering and total size.',
        'Adding a new node type (a `Symlink` that reports 0 bytes) is one class; no client or folder code changes.'],
      c: ['tip', 'New node types are new classes; recursion and aggregation are written once in Composite.'], on: ['leaf', 'composite'], f: [['composite', 'leaf', 'good', 'render(indent+2)']], note: 'root = Folder("src").add(File("app.py", 1200)).add(Folder("tests").add(File("t.py", 300)))\nroot.size() → 1500', m: ['high', 'any', 'none'] },
    { tag: 'THEORY', n: 'Transparency vs safety', h: 'Theory: where do add() and remove() live?',
      p: ['**Transparent** design: `add`/`remove`/`children` are declared on Component, so clients treat every node identically, but calling `file.add(x)` is meaningless and must raise at run time. **Safe** design: child management exists only on Composite, so misuse is a type error (caught by mypy), but clients must know whether they hold a composite before adding.',
        'GoF leaned towards transparency; modern typed Python usually prefers **safety**: operations (size, render) on Component, child management only on Composite, with `isinstance(node, Folder)` only at construction time, not inside every operation.'],
      c: ['key', 'Transparent = uniform but runtime errors; safe = type-checked but clients must know. Typed Python favours safe.'], on: ['component', 'composite'], note: 'class Component(Protocol):\n    def size(self) -> int: ...\nclass Folder:          # only composites have add()\n    def add(self, node: Component) -> "Folder": ...', m: ['high', 'any', 'build-time only'] },
    { tag: 'SOLUTION', n: 'Traversal', h: 'Traversal with generators',
      p: ['Implement `__iter__` or a `walk()` generator on each node: a leaf yields itself; a folder yields itself and then `yield from child.walk()` for each child. Clients then use the whole toolbox: `sum(f.bytes for f in root.walk() if isinstance(f, File))`, `next(n for n in root.walk() if n.name == "t.py")`, `max(..., key=...)`.',
        'For very deep trees, recursion can hit `sys.getrecursionlimit()` (1000 by default); an explicit stack (`stack = [root]; while stack: node = stack.pop(); stack.extend(reversed(node.children))`) avoids that. Breadth-first uses a `collections.deque`.'],
      c: ['tip', 'walk() generators with yield from give search, filter and aggregate for free; use an explicit stack for very deep trees.'], on: ['composite', 'children'], note: 'def walk(self):\n    yield self\n    for child in self.children:\n        yield from child.walk()', m: ['high', 'deep: use stack', 'none'] },
    { tag: 'CONCEPT', n: 'Parents & invariants', h: 'Parent links, cycles and cached aggregates',
      p: ['Many operations need to go **up** the tree (full path, permissions inherited from parents, bubbling events). Keep a `parent` reference set by `add()` and cleared by `remove()`; use `weakref.ref` for parent links if you want children not to keep parents alive. `add()` must also prevent **cycles** (adding a folder into its own descendant) and double parenting.',
        'Aggregates such as total size can be **cached** on composites for speed, but then every change must **invalidate** the cache up the parent chain. Caching plus parent links is where most composite bugs live.'],
      c: ['warn', 'add() must reject cycles and re-parenting; cached aggregates must be invalidated up the parent chain.'], on: ['composite'], bad: ['children'], note: 'def add(self, node):\n    if node is self or self in node.ancestors(): raise ValueError("cycle")\n    node.parent = self; self.children.append(node)', m: ['high', 'any', 'none'] },
    { tag: 'THEORY', n: 'Consequences', h: 'Consequences',
      p: ['Gains: **uniformity** (clients do not care about node kinds), **open/closed** for new node types, simple clients, and natural recursive algorithms. Composite is also the data structure behind Interpreter (expression trees), Visitor (operations over trees) and many Builders (which assemble trees).',
        'Costs: the design can become **overly general** (hard to restrict which components a container accepts: “a Menu may contain MenuItems but not Users”) and type checks creep back for such constraints. Performance can suffer for large trees without caching or iterative traversal.'],
      c: ['tip', 'Uniform, recursive, extensible; constraints on allowed children need explicit checks.'], on: ['component', 'leaf', 'composite'], note: 'gain: uniform clients, OCP, natural recursion   ·   cost: hard child constraints, deep-tree performance', m: ['high', 'any', 'few'] },
    { tag: 'TRADE-OFF', n: 'Pitfalls', h: 'Pitfalls',
      p: ['**Cycles** that make recursion never end; **recursion limits** on deep trees; **shared children** (the same node added to two folders) that break parent links and double-count totals; **stale caches**; **mutable default** `children=[]` in `__init__` shared by every folder.',
        'Also beware putting too much on the Component interface: if most methods only make sense for composites, the transparent design has turned into a leaky one.'],
      c: ['warn', 'Watch cycles, deep recursion, shared children, stale caches, and def __init__(self, children=[]).'], bad: ['children'], note: 'def __init__(self, name, children=[]):   # every Folder shares ONE list!', m: ['high', 'careful', 'few'] },
    { tag: 'CASE', n: 'Real uses', h: 'Composite in real code',
      p: ['**ast**: every node (`BinOp`, `Name`, `Call`) is a component, and `ast.walk` / `NodeVisitor` traverse the composite. **xml.etree.ElementTree**: `Element` holds child elements and is iterable; `iter()` walks the tree. GUI toolkits (tkinter frames containing widgets), the browser DOM, React component trees, and Pydantic nested models are composites.',
        '**scikit-learn** `Pipeline` and `FeatureUnion` are composite estimators: they have the same `fit`/`transform` interface as a single estimator and forward to their children. LangChain runnable sequences and parallel branches work the same way.'],
      c: ['tip', 'ast nodes, ElementTree, widget trees, sklearn Pipeline: composites with uniform interfaces.'], on: ['composite', 'children'], note: 'Pipeline([("scale", StandardScaler()), ("clf", LogisticRegression())]).fit(X, y)   # composite estimator', m: ['high', 'any', 'none'] },
    { tag: 'CASE', n: 'Compare', h: 'Composite versus Decorator, Chain, Interpreter and Visitor',
      p: ['**Decorator** also wraps components with the same interface, but has exactly **one** child and adds behaviour; **Composite** has **many** children and aggregates. **Chain of Responsibility** often uses composite parent links to pass requests upward (event bubbling). **Interpreter** represents grammar rules as a composite tree. **Visitor** adds operations to a composite without changing node classes. **Iterator** traverses it. **Flyweight** can share leaf objects.',
        'Builder is commonly used to construct composites, and Prototype to duplicate subtrees.'],
      c: ['key', 'Decorator: one child, adds behaviour. Composite: many children, aggregates.'], on: ['composite'], table: [['Pattern', 'Relation to Composite'], ['Decorator', 'one child, same interface, adds behaviour'], ['Interpreter', 'grammar as a composite tree'], ['Visitor', 'new operations over the tree'], ['Iterator', 'traversal'], ['Chain', 'requests bubble up parent links']], note: 'one wrapped child → Decorator · many children → Composite', m: ['high', 'any', 'compare'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: Composite',
      table: [['Aspect', 'Summary'], ['Intent', 'tree structures; treat leaves and composites uniformly'], ['Participants', 'Component, Leaf, Composite, Client'], ['Design choice', 'transparent vs safe child management (typed: safe)'], ['Traversal', 'walk() with yield from; explicit stack for deep trees'], ['Watch', 'cycles, shared children, stale caches, mutable defaults'], ['Seen in', 'ast, ElementTree, DOM/widgets, sklearn Pipeline']],
      c: ['tip', 'Next: Decorator.'], on: ['client', 'component', 'leaf', 'composite', 'children'], note: 'one interface for a part and for the whole', m: ['high', 'any', 'none'] },
  ],
  code: { title: 'PYTHON', src: `from abc import ABC, abstractmethod

class Node(ABC):
    def __init__(self, name):
        self.name, self.parent = name, None
    @abstractmethod
    def size(self) -> int: ...
    @abstractmethod
    def walk(self): ...
    def path(self):
        return (self.parent.path() + "/" if self.parent else "") + self.name
    def render(self, indent=0):
        return " " * indent + f"{self.name} ({self.size()} B)"

class File(Node):
    def __init__(self, name, nbytes):
        super().__init__(name)
        self.nbytes = nbytes
    def size(self): return self.nbytes
    def walk(self): yield self

class Folder(Node):
    def __init__(self, name):
        super().__init__(name)
        self.children = []                 # created per instance
    def add(self, node):
        if node is self or self.has_ancestor(node):
            raise ValueError("cycle: cannot add a folder inside itself")
        if node.parent is not None:
            raise ValueError(f"{node.name} already has a parent")
        node.parent = self
        self.children.append(node)
        return self                        # fluent building
    def has_ancestor(self, node):
        p = self.parent
        while p is not None:
            if p is node: return True
            p = p.parent
        return False
    def size(self): return sum(c.size() for c in self.children)
    def walk(self):
        yield self
        for c in self.children:
            yield from c.walk()
    def render(self, indent=0):
        lines = [super().render(indent)]
        lines += [c.render(indent + 2) for c in self.children]
        return "\\n".join(lines)

tests = Folder("tests").add(File("test_app.py", 300)).add(File("conftest.py", 80))
root = Folder("project").add(File("app.py", 1200)).add(tests).add(File("README.md", 450))

print(root.render())
print("total:", root.size())
biggest = max((n for n in root.walk() if isinstance(n, File)), key=lambda f: f.size())
print("biggest file:", biggest.path())
print("python files:", [n.name for n in root.walk() if n.name.endswith(".py")])
try:
    tests.add(root)
except ValueError as e:
    print("rejected:", e)` },
  quiz: [
    ['How does a Composite implement an operation?', ['Raises NotImplementedError', 'Forwards to its children and aggregates the results', 'Copies its children'], 1, 'Recursion written once.'],
    ['“Safe” composite design puts add()/remove()…', ['on every Component', 'only on Composite', 'on the Client'], 1, 'Misuse becomes a type error.'],
    ['Which stdlib module is built on Composite?', ['ast', 'math', 'random'], 0, 'AST nodes contain nodes.'],
  ] }),
/* == end dp-composite == */
/* == dp-decorator == */
'dp-decorator': lesson({
  learn: ['Recognise subclass explosion for optional, combinable features', 'Name the participants: Component, ConcreteComponent, Decorator, ConcreteDecorator', 'Implement stackable object decorators and reason about order', 'Distinguish the Decorator pattern from Python’s @decorator syntax', 'Forward unknown attributes and keep identity/metadata issues in mind', 'Recognise decorators in io, middleware stacks and functools'],
  met: ['Classes', 'Combinations', 'Identity'],
  boxes: [['client', 'Client', 'user', 'uses Component'], ['component', 'Component', 'layers', 'interface'], ['concrete', 'ConcreteComponent', 'doc', 'core object'], ['decorator', 'Decorator', 'shield', 'wraps a Component'], ['cdec', 'ConcreteDecorators', 'sparkle', 'compress / encrypt / log']],
  steps: [
    { tag: 'PROBLEM', n: 'Explosion', h: 'Problem: optional features multiply subclasses',
      p: ['A `FileDataSource` writes and reads data. Some callers want compression, some encryption, some both, some also logging or checksums. With subclasses you need `CompressedFile`, `EncryptedFile`, `CompressedEncryptedFile`, `LoggedCompressedEncryptedFile`... **2ⁿ** combinations for n features, and the same features can not be reused for a `DatabaseDataSource`.',
        'Inheritance also fixes the combination at definition time; you cannot decide at run time (from configuration) whether a particular source should be encrypted.'],
      c: ['warn', 'n optional features via inheritance → up to 2ⁿ subclasses, fixed at definition time.'], bad: ['concrete'], note: 'class LoggedCompressedEncryptedS3DataSource(...)   # one class per combination', m: ['2ⁿ', 'static', '—'] },
    { tag: 'CONCEPT', n: 'Intent', h: 'Intent: attach responsibilities dynamically by wrapping',
      p: ['Decorator attaches additional responsibilities to an object **dynamically**, as a flexible alternative to subclassing. A decorator **implements the same interface** as the object it wraps and **holds** that object; each method does extra work before and/or after **delegating**. Because decorators are components too, they can wrap each other: `Logging(Encryption(Compression(FileDataSource("f"))))`.',
        'n features now need **n** decorator classes, and any combination is built at run time.'],
      c: ['key', 'Same interface + holds a component + extra work around delegation = stackable features at run time.'], on: ['decorator', 'component'], f: [['decorator', 'concrete', 'good', 'delegates']], note: 'source = Compression(Encryption(FileDataSource("data.bin")))\nsource.write(b"...")   # outer layer runs first on write', m: ['n', 'runtime', 'wrapped'] },
    { tag: 'CONCEPT', n: 'Participants', h: 'Participants and collaborations',
      p: ['**Component**: the interface (`write`, `read`). **ConcreteComponent**: the core object (`FileDataSource`). **Decorator**: holds a Component (`self._wrapped`) and forwards by default. **ConcreteDecorator**: overrides methods to add behaviour (`CompressionDecorator` compresses in `write` and decompresses in `read`).',
        'Collaboration: the client talks to the outermost decorator; each layer does its part and calls the next; the call reaches the concrete component and results travel back out through the layers in reverse order (like an onion).'],
      c: ['tip', 'Calls go in through every layer to the core, results come back out in reverse: an onion.'], on: ['client', 'component', 'concrete', 'decorator', 'cdec'], f: [['client', 'cdec', 'acc', 'write()'], ['cdec', 'decorator', 'good', 'super/inner'], ['decorator', 'concrete', 'good', 'write()']], note: 'write: Encrypt(Compress(data)) → file   ·   read: file → Decompress(Decrypt(bytes))', m: ['n', 'runtime', 'wrapped'] },
    { tag: 'SOLUTION', n: 'Classic', h: 'Classic implementation',
      p: ['`DataSource` (ABC) declares `write(data)` and `read()`. `FileDataSource` stores bytes (in memory for the demo). `DataSourceDecorator.__init__(self, wrapped)` stores the component and forwards both methods. `CompressionDecorator.write` does `self._wrapped.write(zlib.compress(data))`; its `read` decompresses. `EncryptionDecorator` XORs bytes with a key (a stand-in for real encryption).',
        'The Build-it tab writes through `Compression(Encryption(file))`: on `write` the **outermost** layer runs first, so the data is compressed, then encrypted, then stored; `read` unwinds in reverse and returns the original.'],
      c: ['tip', 'A base Decorator that forwards everything keeps concrete decorators small: override only what you change.'], on: ['decorator', 'cdec'], f: [['cdec', 'concrete', 'good', 'transformed data']], note: 'class CompressionDecorator(DataSourceDecorator):\n    def write(self, data): self._wrapped.write(zlib.compress(data))\n    def read(self): return zlib.decompress(self._wrapped.read())', m: ['n', 'runtime', 'wrapped'] },
    { tag: 'THEORY', n: 'Order', h: 'Theory: order matters',
      p: ['Decorators compose like functions, and composition is not commutative. Compressing then encrypting is good (plaintext compresses well); encrypting then compressing tries to compress ciphertext, which looks random and does not shrink. With object decorators the **outermost** layer sees the data **first** on `write`, so compress-then-encrypt is `Compression(Encryption(file))`, and `Encryption(Compression(file))` is the wrong order. With middleware, `Auth(RateLimit(handler))` rate-limits only authenticated calls, while `RateLimit(Auth(handler))` also protects the auth check from brute force.',
        'Write down the intended order and test it: a common production bug is a caching decorator placed **outside** an authorisation decorator, serving one user’s cached response to another.'],
      c: ['warn', 'Wrapping order changes behaviour: compress before encrypt; never cache outside authorisation.'], on: ['cdec'], bad: [], note: 'cache(auth(view))   → may serve user A’s response to user B\nauth(cache(view))   → checks permission first', m: ['n', 'order!', 'wrapped'] },
    { tag: 'CONCEPT', n: 'Pattern vs @', h: 'The Decorator pattern versus Python’s @decorator syntax',
      p: ['Python’s `@decorator` syntax is just `func = decorator(func)` at definition time (module “Decorators Inside Out”). It usually wraps **functions** (or classes) and returns a new callable with extra behaviour: `@functools.cache`, `@retry`, `@login_required`. That is the Decorator pattern applied to callables: same “interface” (callable with the same signature), extra behaviour, stackable, order-sensitive.',
        'The **pattern** is broader: it wraps **objects at run time**, chosen by configuration, as in `io` streams. The syntax is narrower: it decorates **definitions**, once, at import time. Same idea, different binding time.'],
      c: ['key', '@syntax = Decorator pattern on functions at definition time; the pattern also wraps objects at run time.'], on: ['decorator'], note: '@retry(times=3)\n@log_calls\ndef fetch(url): ...      # fetch = retry(times=3)(log_calls(fetch))', m: ['n', 'def-time', 'wrapped'] },
    { tag: 'SOLUTION', n: 'Pythonic', h: 'Pythonic object decorators: forward the rest',
      p: ['Real interfaces have many methods, and a decorator that changes one should not hand-write forwarders for twenty. Implement `__getattr__(self, name): return getattr(self._wrapped, name)` to forward everything not defined on the decorator. Remember that **special methods** (`__len__`, `__iter__`, `__enter__`) bypass `__getattr__` and must be defined explicitly.',
        'For function decorators, always use `functools.wraps` so the wrapper keeps `__name__`, `__doc__`, `__wrapped__` and the signature for introspection and tools.'],
      c: ['tip', '__getattr__ forwards ordinary attributes; define dunders explicitly; use functools.wraps for function decorators.'], on: ['decorator'], note: 'class Timing:\n    def __init__(self, inner): self._inner = inner\n    def read(self): t = time.perf_counter(); r = self._inner.read(); ...; return r\n    def __getattr__(self, name): return getattr(self._inner, name)', m: ['n', 'runtime', 'forwarded'] },
    { tag: 'THEORY', n: 'Consequences', h: 'Consequences',
      p: ['Gains: **open/closed** (new behaviour without changing the component), **single responsibility** (each decorator does one thing), **run-time composition** (build the stack from configuration), and avoidance of feature-laden base classes.',
        'Costs: many small objects that look alike, harder debugging (deep stacks of wrappers), **identity**: the decorated object is not the original (`decorated is original` is False, `isinstance(decorated, FileDataSource)` is False), and removing a specific layer from the middle of a stack is awkward.'],
      c: ['warn', 'A decorated object is a different object: identity and isinstance checks against the concrete class fail.'], on: ['cdec'], note: 'isinstance(Encryption(Compression(f)), FileDataSource)  → False   (check against the interface)', m: ['n', 'runtime', 'new identity'] },
    { tag: 'TRADE-OFF', n: 'Pitfalls', h: 'Pitfalls',
      p: ['**Forgetting to forward** a method (silently using a base implementation), **wrong order**, **state in decorators** (a caching decorator holding unbounded memory, or per-instance state shared across users), **breaking equality and hashing** (two decorators around the same object compare unequal), and **leaking the wrapped object** so callers bypass the decorators.',
        'For function decorators: losing metadata without `functools.wraps`, decorating methods with decorators that do not handle `self`, and stacking decorators that each consume arguments differently.'],
      c: ['warn', 'Forward everything, mind order, bound caches, keep the inner object private, and always use functools.wraps.'], bad: ['decorator'], note: '@functools.lru_cache(maxsize=None)   # unbounded: a memory leak on a long-running server', m: ['n', 'careful', 'new identity'] },
    { tag: 'CASE', n: 'Real uses', h: 'Decorator in real code',
      p: ['**io**: `open("f", "rb")` returns a `BufferedReader` wrapping a `FileIO`; text mode adds a `TextIOWrapper` on top; `gzip.GzipFile(fileobj=...)` wraps any file object. These are object decorators sharing a file-like interface. **Middleware** in Django, Starlette, WSGI and ASGI wraps the application callable: each layer adds sessions, auth, CORS, compression, timing.',
        '**functools** `cache`, `lru_cache`, `wraps`; `contextlib.contextmanager`; `@property`, `@staticmethod`; `unittest.mock.patch`; Flask route decorators; retry libraries such as tenacity: all apply the pattern to callables.'],
      c: ['tip', 'open() returns stacked io decorators; middleware stacks are decorators around the app callable.'], on: ['cdec', 'concrete'], note: 'f = open("data.txt")\ntype(f), type(f.buffer), type(f.buffer.raw)   # TextIOWrapper → BufferedReader → FileIO', m: ['n', 'runtime', 'wrapped'] },
    { tag: 'CASE', n: 'Compare', h: 'Decorator versus Proxy, Adapter, Composite and Strategy',
      p: ['**Proxy**: same interface but **controls access** to a subject it usually creates or manages (lazy loading, permissions); a decorator is given its component by the client and adds features, often stacked. **Adapter**: changes the interface. **Composite**: many children and aggregation; a decorator is a degenerate composite with one child. **Strategy** changes an object’s **guts** (the algorithm inside); Decorator changes its **skin** (behaviour around it). **Chain of Responsibility** looks like stacked decorators but any link may stop the request.',
        'Middleware is technically a chain of decorators that may short-circuit (return a 401 without calling the inner app), which is why it is described with both names.'],
      c: ['key', 'Decorator = skin (around), Strategy = guts (inside), Proxy = access control, Adapter = new interface.'], on: ['decorator'], table: [['Pattern', 'Wraps', 'Purpose'], ['Decorator', 'one component, same interface', 'add behaviour, stackable'], ['Proxy', 'one subject, same interface', 'control access/lifecycle'], ['Adapter', 'one adaptee', 'change interface'], ['Composite', 'many children', 'aggregate'], ['Strategy', 'nothing (is held)', 'swap algorithm inside']], note: 'skin → Decorator · guts → Strategy', m: ['n', 'runtime', 'compare'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: Decorator',
      table: [['Aspect', 'Summary'], ['Intent', 'attach responsibilities dynamically; alternative to subclassing'], ['Participants', 'Component, ConcreteComponent, Decorator, ConcreteDecorator'], ['Key facts', 'same interface, holds one component, order matters'], ['Python', '@syntax for callables; __getattr__ forwarding + explicit dunders for objects; functools.wraps'], ['Costs', 'identity/isinstance, debugging deep stacks'], ['Seen in', 'io streams, middleware, functools.cache, tenacity']],
      c: ['tip', 'Next: Facade.'], on: ['client', 'component', 'concrete', 'decorator', 'cdec'], note: 'wrap, delegate, add', m: ['n', 'runtime', 'wrapped'] },
  ],
  code: { title: 'PYTHON', src: `import functools, random, time, zlib
from abc import ABC, abstractmethod

class DataSource(ABC):
    @abstractmethod
    def write(self, data: bytes): ...
    @abstractmethod
    def read(self) -> bytes: ...

class MemoryDataSource(DataSource):          # ConcreteComponent
    def __init__(self, name):
        self.name, self._stored = name, b""
    def write(self, data): self._stored = data
    def read(self): return self._stored
    def describe(self): return f"memory:{self.name}"

class DataSourceDecorator(DataSource):       # base Decorator: forwards
    def __init__(self, wrapped: DataSource):
        self._wrapped = wrapped
    def write(self, data): self._wrapped.write(data)
    def read(self): return self._wrapped.read()
    def __getattr__(self, name):            # forward everything else
        return getattr(self._wrapped, name)

class Compression(DataSourceDecorator):
    def write(self, data): super().write(zlib.compress(data))
    def read(self): return zlib.decompress(super().read())

class Encryption(DataSourceDecorator):        # keystream XOR: a stand-in for real crypto
    SEED = 42
    def _xor(self, data):
        rnd = random.Random(self.SEED)            # same keystream for write and read
        return bytes(b ^ rnd.randrange(256) for b in data)
    def write(self, data): super().write(self._xor(data))
    def read(self): return self._xor(super().read())

core = MemoryDataSource("orders")
source = Compression(Encryption(core))        # outer runs first on write: compress, then encrypt
payload = b"order,total\\n" * 4
source.write(payload)
print("plain bytes:", len(payload), "| stored bytes:", len(core.read()))
print("round trip ok:", source.read() == payload)
print("forwarded method:", source.describe())
print("isinstance(source, MemoryDataSource):", isinstance(source, MemoryDataSource))

# order matters: compressing ciphertext barely helps
wrong = Encryption(Compression(MemoryDataSource("x")))
wrong.write(payload)
print("encrypt-then-compress stored:", len(wrong._wrapped._wrapped.read()))

# the same pattern applied to functions with @ syntax
def timed(fn):
    @functools.wraps(fn)
    def wrapper(*args, **kwargs):
        t0 = time.perf_counter()
        try:
            return fn(*args, **kwargs)
        finally:
            print(f"  {fn.__name__} took {(time.perf_counter() - t0) * 1000:.2f} ms")
    return wrapper

def retry(times):
    def deco(fn):
        @functools.wraps(fn)
        def wrapper(*args, **kwargs):
            for attempt in range(1, times + 1):
                try:
                    return fn(*args, **kwargs)
                except ConnectionError as e:
                    print(f"  attempt {attempt} failed: {e}")
            raise ConnectionError("gave up")
        return wrapper
    return deco

calls = {"n": 0}
@timed
@retry(times=3)
def fetch(url):
    calls["n"] += 1
    if calls["n"] < 3:
        raise ConnectionError("timeout")
    return f"200 OK {url}"

print(fetch("/orders"), "| name kept:", fetch.__name__)` },
  quiz: [
    ['What does a decorator share with the object it wraps?', ['Nothing', 'The same interface', 'Its class'], 1, 'That is what makes it stackable.'],
    ['Compress and encrypt: which order?', ['Encrypt then compress', 'Compress then encrypt', 'Order never matters'], 1, 'Ciphertext does not compress.'],
    ['@decorator syntax is equivalent to…', ['func = decorator(func) at definition time', 'subclassing func', 'calling decorator on every call'], 0, 'It runs once, at definition.'],
  ] }),
/* == end dp-decorator == */
/* == dp-facade == */
'dp-facade': lesson({
  learn: ['Recognise clients that orchestrate a complex subsystem themselves', 'Name the participants: Facade, subsystem classes, Client', 'Implement a facade that orchestrates without owning business rules', 'Use several focused facades instead of one god object', 'Relate Facade to service layers, modules and __all__', 'Spot facades in requests, subprocess.run, shutil and SDKs'],
  met: ['Client effort', 'Coupling', 'Hidden power'],
  boxes: [['client', 'Client', 'user', 'one call'], ['facade', 'Facade', 'grid', 'place_order()'], ['inv', 'Inventory', 'db', 'reserve()'], ['pay', 'Payments', 'dollar', 'charge()'], ['ship', 'Shipping', 'route', 'book()']],
  steps: [
    { tag: 'PROBLEM', n: 'Orchestration', h: 'Problem: every client orchestrates the whole subsystem',
      p: ['Placing an order touches inventory (reserve stock), pricing (compute totals and tax), payments (charge, maybe 3-D Secure), shipping (book a courier) and notifications (email the receipt), in the right order, with compensation when a later step fails. If the web view, the mobile API, the admin panel and a CLI each do this themselves, the sequence is duplicated four times and diverges.',
        'Each client also depends on five subsystem APIs, so a change in the shipping API breaks four callers.'],
      c: ['warn', 'Clients that orchestrate a subsystem directly duplicate the sequence and depend on every part.'], bad: ['client'], f: [['client', 'inv', 'bad', 'reserve'], ['client', 'pay', 'bad', 'charge'], ['client', 'ship', 'bad', 'book']], note: 'view: inventory.reserve(); pricing.total(); payments.charge(); shipping.book(); mailer.send()\napi:  ...the same five calls again', m: ['high', 'tight', 'all exposed'] },
    { tag: 'CONCEPT', n: 'Intent', h: 'Intent: one simple interface over a subsystem',
      p: ['Facade provides a **unified, higher-level interface** to a set of interfaces in a subsystem, making the subsystem easier to use. `OrderFacade.place_order(cart, payment_method, address)` does the five steps in the right order and returns a result; clients call one method.',
        'A facade does **not** forbid direct access: advanced clients can still use the subsystem classes when they need features the facade does not expose. It is a convenience and a decoupling layer, not a wall.'],
      c: ['key', 'Facade = a simple front door to a complex subsystem; the subsystem remains available for power users.'], on: ['facade'], f: [['client', 'facade', 'good', 'place_order()']], note: 'result = orders.place_order(cart, card, address)', m: ['low', 'loose', 'optional'] },
    { tag: 'CONCEPT', n: 'Participants', h: 'Participants and collaborations',
      p: ['**Facade**: knows which subsystem classes are responsible for a request and delegates to them. **Subsystem classes** (`Inventory`, `Payments`, `Shipping`): implement the real functionality, know nothing about the facade, and can be used directly. **Client**: talks to the facade.',
        'Collaboration: the facade translates one high-level request into a sequence of subsystem calls, possibly passing results from one to the next and handling failures (releasing reserved stock if the payment fails).'],
      c: ['tip', 'Subsystems do not know the facade exists; the facade only coordinates them.'], on: ['client', 'facade', 'inv', 'pay', 'ship'], f: [['facade', 'inv', 'good', '1 reserve'], ['facade', 'pay', 'good', '2 charge'], ['facade', 'ship', 'good', '3 book']], note: 'reserve → charge → book → notify   (release stock if charge fails)', m: ['low', 'loose', 'optional'] },
    { tag: 'SOLUTION', n: 'Classic', h: 'Classic implementation',
      p: ['`OrderFacade.__init__(self, inventory, payments, shipping, mailer)` receives the subsystem objects (injected, so tests can pass fakes). `place_order()` reserves stock, charges, books shipping, sends the email, and returns an `OrderResult`. If charging fails it calls `inventory.release(reservation)` and returns or raises a clean domain error.',
        'The Build-it tab runs a successful order and a declined one, showing the facade compensating by releasing the reservation.'],
      c: ['tip', 'Inject subsystems into the facade; put compensation (undo earlier steps) in the facade.'], on: ['facade', 'inv', 'pay'], f: [['facade', 'pay', 'bad', 'declined'], ['facade', 'inv', 'good', 'release()']], note: 'try:\n    charge = self.payments.charge(total, card)\nexcept PaymentError:\n    self.inventory.release(res); raise OrderFailed("payment declined")', m: ['low', 'loose', 'optional'] },
    { tag: 'CONCEPT', n: 'Focused facades', h: 'Several focused facades, not one god object',
      p: ['A facade that keeps growing (`place_order`, `refund`, `export_reports`, `sync_crm`, `rotate_keys`...) becomes a **god object** that changes for every reason. Split by use case or audience: `CheckoutFacade`, `RefundFacade`, `ReportingFacade`. Facades can also be **layered**: a high-level facade built on lower-level ones.',
        'Facades are a good place to define **transaction boundaries** and to translate subsystem exceptions into one clean error type for clients.'],
      c: ['warn', 'One facade per use case or audience; a facade that knows everything becomes a god object.'], on: ['facade'], bad: [], note: 'CheckoutFacade · RefundFacade · ReportingFacade   (not ShopManager with 60 methods)', m: ['low', 'loose', 'optional'] },
    { tag: 'SOLUTION', n: 'Pythonic', h: 'Pythonic facades: modules, functions and __all__',
      p: ['In Python a facade is often a **module** or a **function**, not a class. A package’s `__init__.py` re-exports a small public API (`from .client import Client`; `__all__ = [...]`) and hides dozens of internal modules: users import `mylib.fetch`, not `mylib._transport.pool.HTTPConnectionPool`.',
        'Top-level convenience functions are facades: `requests.get(url)` creates a `Session`, builds and prepares a request, sends it through adapters and connection pools, and closes the session. `json.dumps(obj)` hides `JSONEncoder`; `subprocess.run([...])` hides `Popen`, pipes, waiting and error checking.'],
      c: ['key', 'A package’s __init__ + __all__, and functions like requests.get or subprocess.run, are Pythonic facades.'], on: ['facade'], note: 'subprocess.run(["git", "status"], capture_output=True, text=True, check=True)   # facade over Popen', m: ['low', 'loose', 'optional'] },
    { tag: 'THEORY', n: 'Service layer', h: 'Facade and the application service layer',
      p: ['In layered and domain-driven architectures, the **application service** (service layer) plays the facade role: controllers, CLIs and message consumers call `OrderService.place_order(...)`, which coordinates repositories, domain objects and external gateways inside a transaction. This keeps HTTP handlers thin and reuses one use-case implementation across every entry point.',
        'Rule: facades and services **orchestrate**; **business rules** live in domain objects (a `Cart` knows how to compute its total). If the facade starts computing discounts and validating stock levels itself, logic is drifting out of the domain.'],
      c: ['tip', 'Service layer = facade over the domain for each use case; it orchestrates, the domain decides.'], on: ['facade', 'inv', 'pay', 'ship'], note: 'view → OrderService.place_order() → repository, Cart (rules), PaymentGateway', m: ['low', 'loose', 'optional'] },
    { tag: 'THEORY', n: 'Consequences', h: 'Consequences',
      p: ['Gains: **simpler clients** and a shorter learning curve, **weak coupling** between clients and subsystem internals (subsystems can be refactored behind the facade), a natural **layering** point, and one place for orchestration, transactions and error translation.',
        'Costs: the facade can **hide useful power** (callers needing an advanced option must bypass it), can become a **god object**, and adds a layer. Keep facades thin and let power users reach the subsystem.'],
      c: ['tip', 'Simpler and decoupled clients; keep the facade thin and the subsystem reachable.'], on: ['facade'], note: 'gain: simplicity, decoupling, layering   ·   cost: hidden power, god object risk', m: ['low', 'loose', 'optional'] },
    { tag: 'TRADE-OFF', n: 'Pitfalls', h: 'Pitfalls',
      p: ['**God facade** with every feature; **business logic in the facade**; **leaky facade** that returns subsystem objects so clients become coupled anyway; **inconsistent bypassing** where half the code uses the facade and half calls subsystems, so invariants (always release stock) are enforced only sometimes.',
        'Also avoid facades that are mere pass-throughs (`def charge(self, *a): return self.payments.charge(*a)`): they add a layer without simplifying anything.'],
      c: ['warn', 'No god facades, no business rules inside, no leaking subsystem types, no pure pass-through methods.'], bad: ['facade'], note: 'def charge(self, *args): return self._payments.charge(*args)   # adds a layer, simplifies nothing', m: ['low', 'careful', 'optional'] },
    { tag: 'CASE', n: 'Real uses', h: 'Facade in real code',
      p: ['Standard library: `subprocess.run` over `Popen`; `shutil.copytree`/`rmtree`/`make_archive` over `os` and `zipfile`/`tarfile`; `json.dumps`/`loads` over encoder/decoder classes; `logging.basicConfig` over handlers and formatters; `urllib.request.urlopen` over openers and handlers; `pathlib.Path` over `os.path`, `os` and `glob` functions.',
        'Libraries: `requests.get`, boto3’s `resource` API over the low-level `client`, Django’s `send_mail` over the email backend machinery, pandas `read_csv` over parsers. In AI apps, a `RagPipeline.answer(question)` facade hides retriever, reranker, prompt assembly and model calls.'],
      c: ['tip', 'requests.get, subprocess.run, shutil, basicConfig, send_mail, read_csv: facades you use daily.'], on: ['facade'], note: 'pd.read_csv("orders.csv")   # facade over tokenizers, type inference, parsers, I/O', m: ['low', 'loose', 'common'] },
    { tag: 'CASE', n: 'Compare', h: 'Facade versus Adapter, Mediator and Abstract Factory',
      p: ['**Adapter** makes **one** existing interface match an existing target; **Facade** defines a **new, simpler** interface over **many** objects. **Mediator** also centralises coordination, but colleagues **know** the mediator and talk **through** it in both directions; with a Facade, subsystems do not know it exists and communication is one-way (client → facade → subsystem).',
        '**Abstract Factory** can be used with a facade to create subsystem objects in a platform-independent way. Facades are often single instances created at the composition root.'],
      c: ['key', 'Facade: one-way, subsystems unaware. Mediator: colleagues talk through it both ways. Adapter: one interface made to fit.'], on: ['facade'], table: [['Pattern', 'Scope', 'Direction'], ['Facade', 'many subsystem objects', 'one-way, subsystems unaware'], ['Mediator', 'peer colleagues', 'two-way, colleagues know it'], ['Adapter', 'one adaptee', 'convert interface']], note: 'simplify many → Facade · coordinate peers → Mediator · fit one → Adapter', m: ['low', 'loose', 'compare'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: Facade',
      table: [['Aspect', 'Summary'], ['Intent', 'a simplified, unified interface to a subsystem'], ['Participants', 'Facade, subsystem classes, Client'], ['Does', 'orchestration, compensation, error translation, transaction boundary'], ['Does not', 'own business rules or forbid direct access'], ['Pythonic', 'package __init__ + __all__, convenience functions'], ['Seen in', 'requests.get, subprocess.run, shutil, send_mail, read_csv']],
      c: ['tip', 'Next: Flyweight.'], on: ['client', 'facade', 'inv', 'pay', 'ship'], note: 'one front door; the rooms are still there', m: ['low', 'loose', 'optional'] },
  ],
  code: { title: 'PYTHON', src: `from dataclasses import dataclass

# ---- subsystem classes (know nothing about the facade)
class OutOfStock(Exception): pass
class PaymentError(Exception): pass

class Inventory:
    def __init__(self, stock): self.stock, self.reserved = dict(stock), {}
    def reserve(self, sku, qty):
        if self.stock.get(sku, 0) < qty:
            raise OutOfStock(sku)
        self.stock[sku] -= qty
        rid = f"res-{len(self.reserved) + 1}"
        self.reserved[rid] = (sku, qty)
        return rid
    def release(self, rid):
        sku, qty = self.reserved.pop(rid)
        self.stock[sku] += qty

class Payments:
    def charge(self, amount, card):
        if card.endswith("0000"):
            raise PaymentError("card declined")
        return f"ch_{card[-4:]}_{amount}"

class Shipping:
    def book(self, address): return f"parcel to {address}"

class Mailer:
    def __init__(self): self.outbox = []
    def send(self, to, text): self.outbox.append((to, text))

# ---- the facade: one call, right order, compensation, clean errors
class OrderFailed(Exception): pass

@dataclass
class OrderResult:
    charge_id: str
    parcel: str

class CheckoutFacade:
    PRICES = {"book": 300, "pen": 20}
    def __init__(self, inventory, payments, shipping, mailer):
        self.inventory, self.payments = inventory, payments
        self.shipping, self.mailer = shipping, mailer
    def place_order(self, sku, qty, card, address, email):
        try:
            rid = self.inventory.reserve(sku, qty)
        except OutOfStock:
            raise OrderFailed(f"{sku} is out of stock") from None
        try:
            charge = self.payments.charge(self.PRICES[sku] * qty, card)
        except PaymentError as e:
            self.inventory.release(rid)          # compensate step 1
            raise OrderFailed(f"payment failed: {e}") from e
        parcel = self.shipping.book(address)
        self.mailer.send(email, f"Thanks! {qty} x {sku}")
        return OrderResult(charge, parcel)

inv, mail = Inventory({"book": 5, "pen": 1}), Mailer()
shop = CheckoutFacade(inv, Payments(), Shipping(), mail)

print(shop.place_order("book", 2, "4242424242424242", "Pune", "ada@example.com"))
try:
    shop.place_order("book", 1, "4000000000000000", "Pune", "bob@example.com")
except OrderFailed as e:
    print("failed:", e, "| stock after release:", inv.stock["book"])
try:
    shop.place_order("pen", 3, "4242424242424242", "Pune", "x@example.com")
except OrderFailed as e:
    print("failed:", e)
print("emails sent:", mail.outbox)` },
  quiz: [
    ['What does a Facade add?', ['A new, simpler interface over a subsystem', 'A matching interface for one class', 'Access control'], 0, 'Simplify many.'],
    ['Where should business rules live?', ['In the facade', 'In domain objects; the facade orchestrates', 'In the client'], 1, 'Keep facades thin.'],
    ['Facade vs Mediator?', ['Same', 'Subsystems do not know a facade; colleagues talk through a mediator', 'Mediator is one-way'], 1, 'Direction and awareness differ.'],
  ] }),
/* == end dp-facade == */
/* == dp-flyweight == */
'dp-flyweight': lesson({
  learn: ['Recognise memory blow-ups from millions of similar objects', 'Split state into intrinsic (shared) and extrinsic (per use)', 'Implement a flyweight factory with a cache and immutable flyweights', 'Use Python’s own flyweights: small ints, interning, enums, __slots__', 'Measure the saving and know the CPU/complexity cost', 'Recognise Flyweight in pandas categoricals, tokenizers and renderers'],
  met: ['Memory', 'Objects', 'Mutability'],
  boxes: [['client', 'Client', 'user', 'passes extrinsic state'], ['factory', 'FlyweightFactory', 'gear', 'get(key)'], ['pool', 'Pool', 'grid', 'cache of shared'], ['fly', 'Flyweight', 'layers', 'intrinsic, immutable'], ['context', 'Context', 'chip', 'extrinsic: x, y']],
  steps: [
    { tag: 'PROBLEM', n: 'Memory', h: 'Problem: millions of objects that are mostly the same',
      p: ['A map renders a forest of 1,000,000 trees. Each `Tree` object stores its species name, colour, texture bytes and mesh, plus its own x and y. Only x and y differ; the rest is repeated for every tree of the same species, so memory explodes. The same shape appears in text editors (a glyph per character), particle systems, map tiles, and log processing where millions of records repeat the same strings.',
        'Python objects are not cheap: an empty instance with a `__dict__` costs well over 100 bytes before any data.'],
      c: ['warn', 'Repeating identical heavy state in millions of objects wastes memory; Python objects have high per-object overhead.'], bad: ['context'], note: '1,000,000 × Tree(species, colour, texture, mesh, x, y)   # species data copied a million times', m: ['huge', '1,000,000', '—'] },
    { tag: 'CONCEPT', n: 'Intent', h: 'Intent: share fine-grained objects efficiently',
      p: ['Flyweight uses **sharing** to support large numbers of fine-grained objects efficiently. Split each object’s state into **intrinsic** state (shared, context-independent, immutable: species name, colour, texture) and **extrinsic** state (varies per use, supplied by the client: x, y). Store one flyweight per distinct intrinsic state and keep only the extrinsic state per object.',
        '1,000,000 trees of 3 species become **3** `TreeType` flyweights plus a million small `(x, y, type)` records.'],
      c: ['key', 'Intrinsic = shared + immutable (in the flyweight); extrinsic = per use (passed in or stored compactly).'], on: ['fly', 'context'], f: [['context', 'fly', 'good', 'refers to shared']], note: 'TreeType("oak", "green", texture)  ×3   +   (x, y, type_ref) ×1,000,000', m: ['small', '3 + records', 'immutable'] },
    { tag: 'CONCEPT', n: 'Participants', h: 'Participants and collaborations',
      p: ['**Flyweight**: holds intrinsic state and accepts extrinsic state as method arguments (`draw(canvas, x, y)`). **FlyweightFactory**: creates and **caches** flyweights, returning an existing one for a known key. **Context**: stores extrinsic state and a reference to its flyweight (the per-tree record). **Client**: obtains flyweights only through the factory.',
        'Collaboration: the client asks the factory for `("oak", "green")`; the factory returns the cached instance or creates and stores it; operations combine the flyweight’s intrinsic data with the context’s extrinsic data at call time.'],
      c: ['tip', 'Clients must get flyweights from the factory, never construct them, or sharing silently breaks.'], on: ['client', 'factory', 'pool', 'fly', 'context'], f: [['client', 'factory', 'acc', 'get("oak")'], ['factory', 'pool', 'good', 'cached?'], ['pool', 'fly', 'good', 'shared']], note: 'TreeFactory.get("oak", "green") is TreeFactory.get("oak", "green")  → True', m: ['small', 'few', 'immutable'] },
    { tag: 'SOLUTION', n: 'Classic', h: 'Classic implementation',
      p: ['`TreeType` is a frozen dataclass (`name`, `colour`, `texture`) with `draw(x, y)`. `TreeFactory` keeps `_types: dict[tuple, TreeType]` and `get(name, colour, texture)` returns the cached instance or creates it. `Forest.plant(x, y, name, colour, texture)` stores `Tree(x, y, type)` records whose `type` is the shared flyweight.',
        'The Build-it tab plants 30,000 trees of 3 species, proves there are only 3 `TreeType` objects, and compares the approximate memory of shared versus duplicated state.'],
      c: ['tip', 'A dict keyed by intrinsic state is the flyweight factory; frozen dataclasses make sharing safe.'], on: ['factory', 'fly'], note: 'def get(self, *key):\n    if key not in self._types: self._types[key] = TreeType(*key)\n    return self._types[key]', m: ['small', '3 + records', 'immutable'] },
    { tag: 'THEORY', n: 'Immutability', h: 'Theory: flyweights must be immutable',
      p: ['Because one flyweight is shared by thousands of contexts, **mutating** it changes all of them: recolouring one oak recolours every oak. Make flyweights immutable (`@dataclass(frozen=True)`, tuples, `__slots__` without setters) and put anything that varies per use into the extrinsic state.',
        'Immutability also makes flyweights **hashable** (usable as dict keys and set members) and **thread-safe** to share without locks.'],
      c: ['warn', 'Mutating a shared flyweight changes every context that uses it: make flyweights immutable.'], on: ['fly'], bad: ['context'], note: 'oak.colour = "red"   # would recolour EVERY oak → use frozen=True', m: ['small', 'few', 'must be'] },
    { tag: 'SOLUTION', n: 'Pythonic', h: 'Pythonic factories: cache, WeakValueDictionary, intern',
      p: ['The simplest flyweight factory is `@functools.cache` on a constructor function: `tree_type("oak", "green")` returns the same object for the same arguments. If flyweights should disappear when nobody uses them, store them in a `weakref.WeakValueDictionary`, which drops entries when the last strong reference dies.',
        'For strings, `sys.intern(s)` returns a canonical shared copy, so millions of repeated keys (column names, tags, tokens) share memory and compare by identity quickly. CPython already interns identifiers and many literal strings.'],
      c: ['key', '@functools.cache constructor, WeakValueDictionary for collectable flyweights, sys.intern for strings.'], on: ['factory', 'pool'], note: '@functools.cache\ndef tree_type(name, colour): return TreeType(name, colour)\ntag = sys.intern(raw_tag)', m: ['small', 'few', 'immutable'] },
    { tag: 'CONCEPT', n: 'Python’s own', h: 'Flyweights Python already uses',
      p: ['CPython caches **small integers** from -5 to 256: every `5` is the same object. It **interns** short identifier-like strings. `None`, `True`, `False` and **enum members** are shared instances. Empty tuples and frozensets are shared. This is why `a is b` sometimes works for small ints and fails for large ones: an implementation detail you must never rely on; compare values with `==`.',
        '**`__slots__`** complements Flyweight on the extrinsic side: the million per-tree records become much smaller without per-instance `__dict__` (module “Design Patterns in Python”). Sometimes the best extrinsic storage is not objects at all but parallel arrays (`array`, NumPy).'],
      c: ['tip', 'Small ints, interned strings, enums are flyweights; __slots__ or arrays shrink the extrinsic records.'], on: ['fly', 'context'], note: 'a = 256; b = 256; a is b → True   ·   a = 1000; b = int("1000"); a is b → False   (use ==)', m: ['small', 'few', 'immutable'] },
    { tag: 'THEORY', n: 'Consequences', h: 'Consequences and measuring',
      p: ['Gains: large **memory savings** when many objects share intrinsic state, fewer allocations, better cache locality. Costs: **CPU** to look up flyweights and to pass or recompute extrinsic state, more **complex** code (state split across objects), and a factory that must be used consistently.',
        'Measure before and after: `sys.getsizeof` for single objects, `tracemalloc` snapshots for real totals, or memory profilers. Flyweight is worth it at hundreds of thousands of objects, not hundreds.'],
      c: ['tip', 'Worth it at scale (100k+ similar objects). Measure with tracemalloc; pay in CPU and complexity.'], on: ['pool', 'context'], note: 'tracemalloc.start(); build(); current, peak = tracemalloc.get_traced_memory()', m: ['small', 'many', 'immutable'] },
    { tag: 'TRADE-OFF', n: 'Pitfalls', h: 'Pitfalls',
      p: ['**Mutable flyweights**; **clients constructing flyweights directly** (bypassing the factory, so sharing is lost); **unbounded factories** that never release entries (a memory leak of their own; use weak values or an LRU); **identity assumptions** (`is` on ints or strings that happen to be cached in tests but not in production).',
        '**Premature flyweights**: splitting state for a few thousand objects adds complexity for a saving nobody notices.'],
      c: ['warn', 'Immutable, factory-only creation, bounded caches, never rely on `is` for values, and only at real scale.'], bad: ['pool'], note: 'if user_input is "admin":   # works with interned literals, fails for runtime strings', m: ['small', 'careful', 'immutable'] },
    { tag: 'CASE', n: 'Real uses', h: 'Flyweight in real code',
      p: ['**pandas categoricals**: a column with a million repeated strings stores small integer **codes** plus one array of unique **categories**: intrinsic values shared, extrinsic codes per row (often a 10× memory reduction). **Tokenizers** map text to vocabulary ids; each token string exists once. **Font rendering** caches glyphs; game engines use instanced rendering for repeated meshes.',
        '**Django and SQLAlchemy** identity maps share one object per database row in a session (sharing by identity, a related idea). `sys.intern` is used by parsers and JSON libraries for repeated keys.'],
      c: ['tip', 'pandas category dtype, tokenizer vocabularies, glyph caches, sys.intern: flyweights at work.'], on: ['fly', 'pool'], note: 'df["country"] = df["country"].astype("category")   # codes per row + shared categories', m: ['small', 'many', 'immutable'] },
    { tag: 'CASE', n: 'Compare', h: 'Flyweight versus Singleton, Prototype and Composite',
      p: ['**Singleton**: exactly one instance of a class. **Flyweight**: one instance **per distinct intrinsic state**, possibly many, always immutable. **Prototype** **copies** objects to get independent instances; Flyweight **shares** to avoid copies. **Composite** leaves are often flyweights (characters in a document tree); the composite structure supplies the extrinsic state (position).',
        'Flyweight factories are frequently implemented as caches (Multiton keyed by intrinsic state) and combine with **State** and **Strategy** objects, which are naturally stateless and shareable.'],
      c: ['key', 'Singleton: one per class. Flyweight: one per intrinsic state, immutable. Prototype copies; Flyweight shares.'], on: ['fly'], table: [['Pattern', 'Instances', 'Goal'], ['Singleton', 'one', 'uniqueness'], ['Flyweight', 'one per intrinsic key', 'memory via sharing'], ['Prototype', 'many copies', 'cheap creation'], ['Multiton', 'one per key', 'keyed uniqueness']], note: 'share immutable state; pass the rest in', m: ['small', 'few', 'compare'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: Flyweight',
      table: [['Aspect', 'Summary'], ['Intent', 'share fine-grained objects to support huge numbers efficiently'], ['Split', 'intrinsic (shared, immutable) vs extrinsic (per use)'], ['Participants', 'Flyweight, FlyweightFactory, Context, Client'], ['Python', 'functools.cache, WeakValueDictionary, sys.intern, __slots__'], ['Rules', 'immutable, factory-only, measure first'], ['Seen in', 'small ints, interning, pandas categoricals, tokenizers']],
      c: ['tip', 'Next: Proxy.'], on: ['client', 'factory', 'pool', 'fly', 'context'], note: 'store the common part once', m: ['small', 'few', 'immutable'] },
  ],
  code: { title: 'PYTHON', noviz: true, src: `import sys, functools, weakref
from dataclasses import dataclass

@dataclass(frozen=True)              # intrinsic state: shared and immutable
class TreeType:
    name: str
    colour: str
    texture: bytes
    def draw(self, x, y):
        return f"{self.name}@({x},{y})"

class TreeFactory:                    # flyweight factory with a cache
    def __init__(self): self._types = {}
    def get(self, name, colour, texture):
        key = (name, colour, texture)
        if key not in self._types:
            self._types[key] = TreeType(name, colour, texture)
        return self._types[key]
    def count(self): return len(self._types)

class Tree:                           # context: extrinsic state only
    __slots__ = ("x", "y", "type")
    def __init__(self, x, y, type_):
        self.x, self.y, self.type = x, y, type_

factory = TreeFactory()
SPECIES = [("oak", "green", b"O" * 2000), ("pine", "dark", b"P" * 2000), ("birch", "white", b"B" * 2000)]
forest = [Tree(i % 300, i // 300, factory.get(*SPECIES[i % 3])) for i in range(30_000)]

print("trees:", len(forest), "| shared TreeType objects:", factory.count())
print(forest[0].type is forest[3].type, forest[0].type.draw(forest[0].x, forest[0].y))

shared = sum(sys.getsizeof(t.texture) for t in factory._types.values())
duplicated = len(forest) * sys.getsizeof(b"O" * 2000)
print(f"texture memory shared: {shared:,} B vs duplicated: {duplicated:,} B")

try:
    forest[0].type.colour = "red"
except Exception as e:
    print("flyweights are immutable:", type(e).__name__)

# Pythonic factory: functools.cache
@functools.cache
def tile(kind):
    return TreeType(kind, "n/a", b"")
print("cached factory shares:", tile("grass") is tile("grass"))

# collectable flyweights: WeakValueDictionary drops unused entries
class Glyph:
    def __init__(self, ch): self.ch = ch
pool = weakref.WeakValueDictionary()
def glyph(ch):
    g = pool.get(ch)
    if g is None:
        g = pool[ch] = Glyph(ch)
    return g
a = glyph("A")
print("pool size while used:", len(pool))
del a
print("pool size after release:", len(pool))

# string interning
s1 = "".join(["user", "_id"])
s2 = "".join(["user", "_id"])
print("equal:", s1 == s2, "| same object:", s1 is s2, "| interned same:", sys.intern(s1) is sys.intern(s2))` },
  quiz: [
    ['Which state goes into a flyweight?', ['Extrinsic, per-use state', 'Intrinsic, shared, immutable state', 'Everything'], 1, 'Extrinsic state is passed in.'],
    ['Why must flyweights be immutable?', ['Speed', 'A change would affect every context sharing it', 'Python requires it'], 1, 'Shared means shared.'],
    ['pandas category dtype is an example because…', ['it compresses files', 'rows store small codes pointing to shared unique values', 'it uses threads'], 1, 'Codes + categories.'],
  ] }),
/* == end dp-flyweight == */
/* == dp-proxy == */
'dp-proxy': lesson({
  learn: ['Recognise when access to an object must be controlled, deferred or remote', 'Name the participants: Subject, RealSubject, Proxy, Client', 'Implement virtual, protection, caching, logging and remote proxies', 'Write a generic proxy with __getattr__ and know the dunder trap', 'Explain transparency limits: identity, isinstance, latency', 'Recognise proxies in weakref, mock, Django lazy objects and ORMs'],
  met: ['Control', 'Transparency', 'Cost'],
  boxes: [['client', 'Client', 'user', 'uses Subject'], ['subject', 'Subject', 'layers', 'interface'], ['proxy', 'Proxy', 'shield', 'controls access'], ['real', 'RealSubject', 'server', 'expensive / remote'], ['cache', 'Cache / policy', 'lock', 'state of control']],
  steps: [
    { tag: 'PROBLEM', n: 'Access', h: 'Problem: you need control between clients and an object',
      p: ['A high-resolution image takes 2 seconds to load, but most pages never display it. A report service must be callable only by admins. A pricing API is slow and returns the same answer for an hour. An object lives on another machine. In each case clients should use the object normally, yet something must happen **around** access: delay creation, check permission, cache, log, or forward over the network.',
        'Putting that logic into the real class mixes concerns; putting it into every client duplicates it.'],
      c: ['warn', 'Lazy loading, permissions, caching and remoting do not belong in the real class or in every client.'], bad: ['client', 'real'], f: [['client', 'real', 'bad', 'load 2 s eagerly']], note: 'img = HighResImage("big.png")   # loads now, even if never displayed', m: ['none', '—', 'paid eagerly'] },
    { tag: 'CONCEPT', n: 'Intent', h: 'Intent: a surrogate that controls access to another object',
      p: ['Proxy provides a **surrogate or placeholder** for another object to control access to it. The proxy implements the **same interface** as the real subject, so clients cannot tell the difference; internally it decides when and whether to create the real subject and forward each call.',
        'The proxy usually **manages the subject’s lifecycle** (creates it lazily, connects to it remotely), which is a key difference from Decorator, where the client builds and passes in the wrapped object.'],
      c: ['key', 'Same interface as the real subject; the proxy decides when/whether/how to forward and often creates the subject.'], on: ['proxy', 'subject'], f: [['client', 'proxy', 'good', 'display()'], ['proxy', 'real', 'acc', 'forward when needed']], note: 'img = ImageProxy("big.png")   # instant\nimg.display()                 # loads on first use only', m: ['full', 'transparent', 'deferred'] },
    { tag: 'CONCEPT', n: 'Kinds', h: 'Kinds of proxy',
      p: ['**Virtual proxy**: creates an expensive object on demand (lazy loading). **Protection proxy**: checks permissions before forwarding. **Caching proxy**: stores results of expensive calls. **Remote proxy**: represents an object in another process or machine and turns calls into network messages (RPC stubs). **Logging / monitoring proxy**: records calls and timings. **Smart reference**: adds bookkeeping on access (reference counting, locking, weak references).',
        'Several kinds are often combined: a remote proxy with caching and retries is what most API client classes are.'],
      c: ['tip', 'Virtual, protection, caching, remote, logging, smart reference: same structure, different control.'], on: ['proxy', 'cache'], note: 'virtual (lazy) · protection (authz) · caching · remote (RPC) · logging · smart reference', m: ['full', 'transparent', 'varies'] },
    { tag: 'CONCEPT', n: 'Participants', h: 'Participants and collaborations',
      p: ['**Subject**: the common interface. **RealSubject**: the real object. **Proxy**: implements Subject, keeps a reference (or a way to obtain one) to the RealSubject, and controls access. **Client**: works with Subject and is unaware of the proxy.',
        'Collaboration: the client calls the proxy; the proxy performs its control step (check, look up cache, create subject, serialise a request) and then forwards to the real subject, possibly post-processing the result (storing it in the cache, logging the timing).'],
      c: ['tip', 'Control step first, then forward, then optional post-processing.'], on: ['client', 'subject', 'proxy', 'real', 'cache'], f: [['client', 'proxy', 'acc', 'request'], ['proxy', 'cache', 'good', 'check'], ['proxy', 'real', 'good', 'forward']], note: 'Client → Proxy (check/cache/create) → RealSubject', m: ['full', 'transparent', 'controlled'] },
    { tag: 'SOLUTION', n: 'Virtual', h: 'Virtual proxy: lazy loading',
      p: ['`ImageProxy(path)` stores only the path. Its `display()` creates the `HighResImage(path)` on first call (`if self._real is None: self._real = HighResImage(self._path)`) and forwards. Cheap metadata (`path`, file name) can be answered without loading at all.',
        'In Python, `functools.cached_property` is a tiny virtual proxy for one attribute. For thread safety, guard the creation with a lock (check-then-act again), as in Singleton.'],
      c: ['tip', 'Virtual proxy: hold the recipe, create the real object on first real use; lock if threads share it.'], on: ['proxy', 'real'], f: [['proxy', 'real', 'good', 'create on first use']], note: 'def display(self):\n    if self._real is None: self._real = HighResImage(self._path)\n    return self._real.display()', m: ['full', 'transparent', 'deferred'] },
    { tag: 'SOLUTION', n: 'Protection & cache', h: 'Protection and caching proxies',
      p: ['A **protection proxy** receives the current user and the real service: `ReportsProxy(service, user)`; each method checks `user.role` (or a permission policy) and raises `PermissionError` before forwarding. Authorisation lives in one place and the real service stays policy-free.',
        'A **caching proxy** keeps `{args: (value, expires_at)}` and returns cached values until they expire. It needs an **invalidation** story (TTL, explicit `invalidate()`, or event-driven) and a **bound** on size. Caches must be **keyed by everything that affects the result**, including the user when results are user-specific.'],
      c: ['warn', 'Caching proxies need TTL/invalidation, a size bound, and keys that include the user when results differ per user.'], on: ['proxy', 'cache'], note: 'key = (user.id, "monthly", month)   # forget user.id and you leak one user’s report to another', m: ['full', 'transparent', 'controlled'] },
    { tag: 'SOLUTION', n: 'Generic proxy', h: 'A generic proxy with __getattr__ (and the dunder trap)',
      p: ['To proxy **any** object, implement `__getattr__(self, name)`: fetch the attribute from the real subject and, if it is callable, wrap it (log, time, check). This forwards every method without listing them, which is how logging proxies and lazy objects are written.',
        'The trap: Python looks up **special methods on the type**, not the instance, so `len(proxy)`, `proxy[0]`, `iter(proxy)`, `with proxy:` and operators do **not** go through `__getattr__`. Libraries such as `wrapt` and Django’s `LazyObject` define the dunders explicitly for this reason.'],
      c: ['warn', '__getattr__ forwards normal attributes only; special methods (len, [], iter, with, +) must be defined on the proxy class.'], on: ['proxy'], bad: [], note: 'class LoggingProxy:\n    def __getattr__(self, name):\n        attr = getattr(self._real, name)\n        return self._wrap(name, attr) if callable(attr) else attr', m: ['full', 'mostly', 'controlled'] },
    { tag: 'THEORY', n: 'Remote', h: 'Theory: remote proxies and the fallacies of distributed computing',
      p: ['A **remote proxy** makes a network call look like a method call: `xmlrpc.client.ServerProxy(url).add(2, 3)`, gRPC stubs, `multiprocessing.Manager` proxies, ORM lazy relationships that issue SQL on attribute access. That convenience hides what makes remote calls different: **latency**, **partial failure**, **timeouts**, **retries and idempotency**, **serialisation costs**.',
        'Good remote proxies make those visible: explicit timeouts, typed errors (`RemoteUnavailable`), batch methods to avoid N chatty calls, and no remote calls hidden behind innocent-looking properties in loops (the ORM **N+1 query** problem is a remote-proxy problem).'],
      c: ['warn', 'Remote proxies hide latency and failure; expose timeouts and errors, avoid chatty calls (N+1).'], on: ['proxy', 'real'], bad: ['real'], note: 'for order in orders:\n    print(order.customer.name)   # lazy relationship: 1 SQL query per order (N+1)', m: ['full', 'leaky', 'network'] },
    { tag: 'THEORY', n: 'Consequences', h: 'Consequences and transparency limits',
      p: ['Gains: control without touching the real class or clients (open/closed), lifecycle management (lazy creation, connection handling), and a single place for cross-cutting concerns (authorisation, caching, metrics).',
        'Costs and limits: added **latency** and complexity; **identity** (`proxy is real` is False); `type()`/`isinstance` checks against the concrete class fail unless the proxy fakes `__class__`; error messages and tracebacks get an extra layer; and stale caches or hidden remote calls create surprising behaviour.'],
      c: ['tip', 'Proxies are almost transparent: identity, type checks and performance reveal them.'], on: ['proxy'], note: 'gain: control, lifecycle, cross-cutting in one place   ·   cost: latency, identity, isinstance, staleness', m: ['full', 'almost', 'added'] },
    { tag: 'CASE', n: 'Real uses', h: 'Proxy in real code',
      p: ['**weakref.proxy(obj)**: a smart reference that does not keep `obj` alive and raises `ReferenceError` after it dies. **unittest.mock.Mock/MagicMock**: stand-ins recording calls (MagicMock defines the dunders). **Django** `request.user` is a `SimpleLazyObject` (virtual proxy, loaded on first access); `django.conf.settings` is a `LazySettings` proxy. **SQLAlchemy/Django ORM** lazy-loaded relationships are virtual/remote proxies.',
        '**xmlrpc.client.ServerProxy**, gRPC stubs and `multiprocessing.managers` proxies are remote proxies. API client SDKs with retries and caching, and LLM gateways that add auth, rate limiting and caching in front of a model API, are proxies too.'],
      c: ['tip', 'weakref.proxy, Mock, SimpleLazyObject, lazy ORM relations, ServerProxy: proxies everywhere.'], on: ['proxy', 'real'], note: 'import weakref\nr = weakref.proxy(obj); r.method()   # ReferenceError once obj is gone', m: ['full', 'almost', 'controlled'] },
    { tag: 'CASE', n: 'Compare', h: 'Proxy versus Decorator, Adapter and Facade',
      p: ['**Decorator** and **Proxy** have the same structure. Proxy **controls access** and usually **manages the subject’s lifecycle** (it creates or connects to it); its relationship to the subject is typically fixed. Decorator **adds behaviour**, is given its component by the client, and is designed to be **stacked**. **Adapter** offers a **different** interface; Proxy offers the **same** one. **Facade** offers a **new, simpler** interface over **many** objects.',
        'In practice the names blur (a caching wrapper is called both); use the name that communicates intent: “controls access to” → proxy, “adds” → decorator.'],
      c: ['key', 'Proxy controls access and lifecycle; Decorator adds stackable behaviour; Adapter changes the interface.'], on: ['proxy'], table: [['Pattern', 'Interface', 'Who creates the inner object', 'Purpose'], ['Proxy', 'same', 'usually the proxy', 'control access'], ['Decorator', 'same', 'the client', 'add behaviour'], ['Adapter', 'different', 'the client', 'make it fit'], ['Facade', 'new, simpler', 'the facade', 'simplify many']], note: 'control → Proxy · enhance → Decorator · convert → Adapter · simplify → Facade', m: ['full', 'almost', 'compare'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: Proxy',
      table: [['Aspect', 'Summary'], ['Intent', 'a surrogate controlling access to another object'], ['Participants', 'Subject, RealSubject, Proxy, Client'], ['Kinds', 'virtual, protection, caching, remote, logging, smart reference'], ['Python', '__getattr__ forwarding + explicit dunders; cached_property; weakref.proxy'], ['Watch', 'dunders, identity/isinstance, stale caches, hidden remote calls'], ['Seen in', 'SimpleLazyObject, Mock, lazy ORM relations, ServerProxy']],
      c: ['tip', 'Structural patterns done. Next: Chain of Responsibility.'], on: ['client', 'subject', 'proxy', 'real', 'cache'], note: 'same interface, controlled access', m: ['full', 'almost', 'controlled'] },
  ],
  code: { title: 'PYTHON', src: `import time, weakref
from abc import ABC, abstractmethod

class Image(ABC):
    @abstractmethod
    def display(self) -> str: ...

class HighResImage(Image):                    # RealSubject: expensive to create
    def __init__(self, path):
        print(f"  loading {path} from disk (slow)")
        self.path = path
    def display(self): return f"showing {self.path}"

class ImageProxy(Image):                      # virtual proxy
    def __init__(self, path):
        self.path, self._real = path, None
    def display(self):
        if self._real is None:
            self._real = HighResImage(self.path)
        return self._real.display()

gallery = [ImageProxy(f"photo{i}.png") for i in range(3)]
print("gallery built, nothing loaded yet")
print(gallery[1].display())
print(gallery[1].display(), "(second call: no reload)")

# protection + caching proxy around a report service
class ReportService:
    def __init__(self): self.calls = 0
    def monthly(self, month):
        self.calls += 1
        return f"report for {month}"

class ReportProxy:
    def __init__(self, service, user, ttl=60):
        self._service, self._user, self._ttl, self._cache = service, user, ttl, {}
    def monthly(self, month):
        if self._user["role"] != "admin":
            raise PermissionError(f"{self._user['name']} may not read reports")
        key = (self._user["name"], month)
        hit = self._cache.get(key)
        if hit and hit[1] > time.monotonic():
            return hit[0] + " (cached)"
        value = self._service.monthly(month)
        self._cache[key] = (value, time.monotonic() + self._ttl)
        return value

svc = ReportService()
admin = ReportProxy(svc, {"name": "ada", "role": "admin"})
print(admin.monthly("2026-11"), "|", admin.monthly("2026-11"), "| real calls:", svc.calls)
try:
    ReportProxy(svc, {"name": "bob", "role": "viewer"}).monthly("2026-11")
except PermissionError as e:
    print("denied:", e)

# generic logging proxy and the dunder trap
class LoggingProxy:
    def __init__(self, real): self._real = real
    def __getattr__(self, name):
        attr = getattr(self._real, name)
        if callable(attr):
            def logged(*args, **kwargs):
                print(f"  call {name}{args}")
                return attr(*args, **kwargs)
            return logged
        return attr

items = LoggingProxy([3, 1, 2])
items.append(5)
items.sort()
print(items._real)
try:
    len(items)
except TypeError as e:
    print("len() bypasses __getattr__:", e)

# smart reference: weakref.proxy
class Session:
    def user(self): return "ada"
s = Session()
p = weakref.proxy(s)
print("via weak proxy:", p.user())
del s
try:
    p.user()
except ReferenceError as e:
    print("after the object died:", e)` },
  quiz: [
    ['What usually distinguishes a Proxy from a Decorator?', ['Different interface', 'The proxy controls access and often creates/manages the subject', 'Proxies cannot forward calls'], 1, 'Control and lifecycle.'],
    ['Why does len(proxy) fail with only __getattr__?', ['A bug in Python', 'Special methods are looked up on the type, not via __getattr__', 'len is not a method'], 1, 'Define dunders explicitly.'],
    ['The ORM N+1 query problem is caused by…', ['Caching proxies', 'Lazy (remote) proxies hiding a query per access', 'Protection proxies'], 1, 'Hidden remote calls in loops.'],
  ] }),
/* == end dp-proxy == */
};
