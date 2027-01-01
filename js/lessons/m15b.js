import { lesson } from '../mk.js';
// Module “Complete Design Patterns” "Complete Design Patterns", part B: the 7 structural patterns.
export default {
/* == dp-adapter == */
'dp-adapter': lesson({
  min: 34,
  learn: ["Write down the interface your own code wants, before you look at the vendor","Translate all that crosses the border: names, units, results and errors","Choose the smallest form: a function, a wrapper object, or none at all","Know what __getattr__ forwards, and what it does not","Deal honestly with things the other side cannot do","Recognise adapters in io, functools and the web servers"],
  met: ["Input", "Operation", "Result"],
  boxes: [["client","Client","user","checkout code"],["target","Target","flag","your interface"],["adapter","Adapter","plug","translates"],["adaptee","Adaptee","server","vendor SDK, old code"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The wrong plug", h: "Two parts that work and do not fit", 
      p: ["Your checkout calls `gateway.charge(Decimal(\"12.50\"), \"inr\")` and wants the number of the payment back. Now a second provider arrives, since it is cheaper in India. Its library works well, but it was written by other people: `make_payment(1250, \"INR\", key)`. Cents instead of a decimal number, capitals, a third argument, and the answer is a dict in a dict. If something goes wrong, it raises a `ProviderError` that nobody in your program knows.",
          "You may not change the library; with the next update your change would be lost. The quickest way is an `if provider == \"x\":` in the checkout, with the conversion right there. It works, and then refunds need the same `if`, and the report, and the night job. After half a year the word `cents` stands in eleven files. You know the real solution from travelling: nobody rebuilds the hotel for a plug."],
      c: ["warn","If you call a foreign library directly, its units, its names and its errors spread through your own code."], bad: ["client"], o: {"mem":{"l":"The wrong plug","c":["charge(Decimal, \"inr\")","make_payment(cents, \"INR\", key)","same job, different shape"],"hl":[2]}},
      f: [["client","mem","bad","make_payment(cents, \"INR\", key)"]], note: "resp = sdk.make_payment(int(amount * 100), cur.upper(), key); tx = resp[\"data\"][\"id\"]   # in eleven files", m: ["charge(Decimal, \"inr\")","make_payment(cents, \"INR\", key)","same job, different shape"] },
    { tag: "CONCEPT", n: "Your words first", h: "Which side decides what the interface looks like?", 
      p: ["Yours. The interface that the checkout needs is called the **target**, and you write it down without opening the documentation of the provider: one method `charge`, an amount, a currency, a payment number. The foreign class is the **adaptee**. The **adapter** stands in between, offers the target and inside speaks the language of the other. The client knows neither of them; it only knows that it can call `charge`.",
          "The order matters. Whoever starts from the library gets a target that is its copy: `charge(cents, iso_currency, idempotency_key)`. It fits the first provider without any work, and at the second you notice that your “own” interface was a foreign one. In larger programs the idea has a name, *ports and adapters*: your core defines the sockets, and database, mail and payment are plugged in from outside. If a whole foreign model is kept out, people speak of an *anti-corruption layer*."],
      c: ["key","The target comes from the needs of your code, not from the library. Otherwise the adapter adapts nothing."], on: ["target"], o: {"mem":{"l":"Your words first","c":["checkout says what it needs","class Gateway(Protocol)","each provider gets an adapter"],"hl":[2]}},
      f: [["target","mem","good","class Gateway(Protocol)"]], note: "class Gateway(Protocol): def charge(self, amount: Decimal, currency: str) -> str: ...", m: ["checkout says what it needs","class Gateway(Protocol)","each provider gets an adapter"], hub: [["java","dp-adapter"]] },
    { tag: "SOLUTION", n: "The wrapper object", h: "How does the usual form work?", 
      p: ["It is a small class that **holds** the foreign object and passes the calls on. In the constructor `self._sdk = sdk`, and in `charge` three things happen: convert the arguments, call, convert the result. There is nothing more to see, and that is the quality of a good adapter: boring, short, and without an opinion. The book calls it *object adapter*.",
          "Since the foreign object is handed in, you gain something at once. In a test you give it a fake SDK and look at which arguments arrive there. A subclass of the SDK works as well, and so does a second instance with another key. At the place where the program is put together stands `gateway = CheapPay(Sdk(key))`, and from there on nobody knows the provider. What does *not* belong here are decisions: discounts, limits, “try another provider”. The adapter translates; an interpreter does not join in the discussion."],
      c: ["key","Hold the foreign object, convert, call, convert back. No rules of the business in between."], on: ["adapter"], o: {"mem":{"l":"The wrapper object","c":["charge(Decimal(\"12.50\"), \"inr\")","the adapter converts and calls the SDK","\"tx_k1\" comes back"],"hl":[2]}},
      f: [["adapter","mem","good","the adapter converts and calls the SDK"]], note: "class CheapPay: def __init__(self, sdk): self._sdk = sdk", m: ["charge(Decimal(\"12.50\"), \"inr\")","the adapter converts and calls the SDK","\"tx_k1\" comes back"] },
    { tag: "THEORY", n: "Money and units", h: "Why is `int(amount * 100)` a trap?", 
      p: ["Because most faults of adapters sit in the conversion. With a float, `int(19.99 * 100)` gives **1998**, as 19.99 cannot be stored exactly and `int` cuts off. So amounts come in as `Decimal`, and what has more than two places is not silently cut but refused. Then the next trap: the yen has no cents at all. Providers that count in the “smallest unit” want 500 for 500 yen, and whoever multiplies by 100 has charged a hundred times the sum.",
          "Time is just as treacherous: seconds or milliseconds, local or UTC? And then the empty cases: does the other side send `null`, an empty text, or no key at all? An adapter is the one place where all these questions are answered **once**. This is why its tests do not check “was it called?”, but use exactly the awkward values: 19.99, 0.07, yen, an hour in the night of the time change."],
      c: ["warn","Names are easy. Units, rounding, time zones and empty values are where adapters go wrong."], on: ["adapter"], o: {"mem":{"l":"Money and units","c":["19.99 as a float · 100","int() cuts off","1998 cents"],"hl":[2]}},
      f: [["adapter","mem","good","int() cuts off"]], note: "int(19.99 * 100)  # 1998        int(Decimal(\"19.99\") * 100)  # 1999", m: ["19.99 as a float · 100","int() cuts off","1998 cents"] },
    { tag: "PROBLEM", n: "Foreign errors", h: "What happens if the payment is refused?", 
      p: ["The SDK raises `ProviderError`. If the adapter lets it through, the checkout must write `except cheappay.ProviderError`, and with this it imports the library that you wanted to keep away. The interface of a method does not consist of its arguments and result only; the errors belong to it. So the adapter catches the foreign one and raises your own: `raise Declined(str(e)) from e`. With `from e` the original stays attached and appears in the log.",
          "Do not throw everything into one pot. For the checkout there are two cases that differ: *declined* (the customer must choose another card) and *not reachable* (you may try again later). The worst is a third: the time ran out, and nobody knows whether the money has moved. If the adapter makes an ordinary error of that, somebody will pay twice. For this the key exists, the third argument: with the same key the provider carries out the payment only once."],
      c: ["key","Errors are part of the interface. Translate them too, with `from e`, and keep “refused” and “unknown” apart."], bad: ["adaptee"], o: {"mem":{"l":"Foreign errors","c":["ProviderError(\"limit\")","except in the adapter","Declined(\"limit\"), cause attached"],"hl":[2]}},
      f: [["adaptee","mem","bad","except in the adapter"]], note: "except ProviderError as e: raise Declined(str(e)) from e", m: ["ProviderError(\"limit\")","except in the adapter","Declined(\"limit\"), cause attached"] },
    { tag: "SOLUTION", n: "One function", h: "Do you always need a class?", 
      p: ["If the target is a single call, then a function is enough. The sorting of Python wants a *key* function that gets one element; your old code has a *comparison* with two. `functools.cmp_to_key(compare)` turns one into the other, a ready-made adapter in the library. Often it is only the number of arguments: a button calls `on_click()` without any, you have `save(order)`, and `lambda: save(order)` or `functools.partial(save, order)` lies in between.",
          "Here the known trap with loops waits. `[lambda: save(o) for o in orders]` creates functions that all look up `o` only when they are called, and then it is the last one. `partial(save, o)` takes the value at once. For calls with two worlds of time there are adapters as well: `asyncio.to_thread(read, path)` makes something awaitable from a blocking function. You write such small adapters daily without using the word."],
      c: ["key","Target with one call: lambda, partial or a small function. cmp_to_key is an adapter of the library."], on: ["adapter"], o: {"mem":{"l":"One function","c":["compare(a, b)","cmp_to_key","key=… for sorted()"],"hl":[2]}},
      f: [["adapter","mem","good","cmp_to_key"]], note: "sorted(words, key=functools.cmp_to_key(compare))", m: ["compare(a, b)","cmp_to_key","key=… for sorted()"] },
    { tag: "THEORY", n: "Forward the rest", h: "And if only two of thirty methods are different?", 
      p: ["Then you write these two and let `__getattr__` pass on everything else: `def __getattr__(self, name): return getattr(self._inner, name)`. Python calls it only if the ordinary search has found nothing. So your own methods win, and the rest goes through. It is convenient, and it has a limit that is asked about in interviews: `len(x)`, `x[0]`, `for … in x` and `with x` do **not** go this way.",
          "For operators and built-ins Python looks for the special method on the *type*, past the instance and past `__getattr__`. So `len(adapter)` ends in a `TypeError`, although `adapter.append(3)` worked. Write such methods out. There is a second danger: `__getattr__` is called before `__init__` has set `_inner`, for instance when unpickling or copying. Then it looks for `_inner`, does not find it, calls itself, and the result is a `RecursionError`. And remember: what you forward, you have promised."],
      c: ["warn","__getattr__ does not forward special methods: len(), [], for and with look on the type."], on: ["adapter"], o: {"mem":{"l":"Forward the rest","c":["x.append(3) · len(x)","found by __getattr__ · searched on the type","works · TypeError"],"hl":[2]}},
      f: [["adapter","mem","good","found by __getattr__ · searched on the type"]], note: "def __getattr__(self, name): if name == \"_inner\": raise AttributeError(name); return getattr(self._inner, name)", m: ["x.append(3) · len(x)","found by __getattr__ · searched on the type","works · TypeError"] },
    { tag: "TRADE-OFF", n: "By inheritance", h: "Why not inherit from the foreign class?", 
      p: ["You can: `class CheapPay(Sdk)` with a method `charge` that calls `self.make_payment(…)`. The book calls this a *class adapter*. It saves the wrapper object, and you can override single methods of the SDK. Yet now the object **is** an SDK. Every one of its forty methods is visible to your code, `make_payment` included, and sooner or later somebody uses it, since the editor suggests it.",
          "It binds you more closely too. The adapter is tied to one class, not to an object that is handed in; a fake for the test does not get in any more. If the vendor adds an attribute called `charge` or `_key` in the next version, it meets yours without a warning. There is one good case: a framework asks with `isinstance` for its own class, or wants you to override exactly one hook. Otherwise hold, do not inherit. You will meet the same advice at Decorator and Bridge again."],
      c: ["warn","If the adapter inherits from the adaptee, it shows both interfaces. Your code can go past the translation."], bad: ["adapter"], o: {"mem":{"l":"By inheritance","c":["class CheapPay(Sdk)","charge() and make_payment() are visible","the border has a hole"],"hl":[2]}},
      f: [["adapter","mem","bad","charge() and make_payment() are visible"]], note: "hold: self._sdk.make_payment(…)     inherit: self.make_payment(…)", m: ["class CheapPay(Sdk)","charge() and make_payment() are visible","the border has a hole"] },
    { tag: "SOLUTION", n: "Nothing to adapt", h: "When does it fit without any adapter?", 
      p: ["More often in Python than in Java. There a class must declare that it implements an interface, and a foreign class never declared yours; so you need an adapter even if the methods match to the letter. Python asks for the method, not for the declaration. A function that calls `out.write(text)` takes a file, a `StringIO`, a socket file, or your own class with `write`. With a `Protocol` the type checker sees it the same way.",
          "So look first whether the target could be chosen in such a way that the common objects fit already. If your report only needs “something to iterate that gives dicts”, then `csv.DictReader` and a list fit without a line of code. A target of fifteen methods, on the other hand, forces everybody to write a large adapter. The smaller the interface you ask for, the fewer adapters there are. And if two things differ only in a name, one line may do: `class Log: write = logger.info`, but think of `self`."],
      c: ["key","Python needs the method, not the declaration. A small target fits many objects without an adapter."], on: ["target"], o: {"mem":{"l":"Nothing to adapt","c":["def save(out): out.write(…)","file, StringIO, own class","no adapter needed"],"hl":[2]}},
      f: [["target","mem","good","file, StringIO, own class"]], note: "class Out(Protocol): def write(self, text: str) -> object: ...", m: ["def save(out): out.write(…)","file, StringIO, own class","no adapter needed"] },
    { tag: "CASE", n: "The shape of data", h: "What does a foreign dict have to do with it?", 
      p: ["The same problem without methods. The provider calls your webhook and sends `{\"orderId\": \"o1\", \"amountCents\": 1999, \"state\": \"PAID\"}`. If this dict travels through your program, `d[\"amountCents\"] / 100` soon stands everywhere. So at the door there is a function, `from_vendor(d) -> Order`, and behind it there is only your dataclass: `id`, `total` as `Decimal`, `status` as your own enum. One function for each direction, and the foreign names live in one file.",
          "Be strict about values you do not know. Providers add new states without asking you, and one day `\"state\": \"REVERSED\"` comes. With `.get(state, \"paid\")` you have just confirmed a cancelled payment. Raise an error, or have a status `UNKNOWN` that somebody looks at. Unknown *extra fields*, on the other hand, you simply ignore, or else every harmless extension of theirs breaks your program."],
      c: ["key","Data gets an adapter as well: one function at the door. Ignore unknown fields, never guess unknown values."], on: ["adaptee"], o: {"mem":{"l":"The shape of data","c":["{\"orderId\": …, \"state\": \"PAID\"}","from_vendor(d)","Order(id, total, status)"],"hl":[2]}},
      f: [["adaptee","mem","good","from_vendor(d)"]], note: "try: status = STATES[d[\"state\"]]  except KeyError: raise UnknownState(d[\"state\"]) from None", m: ["{\"orderId\": …, \"state\": \"PAID\"}","from_vendor(d)","Order(id, total, status)"] },
    { tag: "PROBLEM", n: "It cannot do that", h: "What if the provider has no refunds?", 
      p: ["Your target has `charge` and `refund`, and the cheap provider can only do the first. No translation helps with this: what is not there cannot be translated. Bad answers are an empty `refund` that does nothing, and a `return None` that looks like success. The first customer who waits for the money will find it. If it has to fail, then loudly and early, and with a name that the caller knows: `RefundNotSupported`.",
          "Better is a target that does not promise it. Split it: `Gateway` with `charge`, and `Refunding` with `refund`. Who needs refunds asks for the second, and a provider without them does not get into that place at all; the type checker sees it before the customer does. The opposite temptation is just as real. You *could* imitate a refund by a second payment in the other direction. Then the adapter is no longer a translator, but a small system with its own rules and its own faults."],
      c: ["warn","An adapter cannot add abilities. Never pretend: split the target, or refuse loudly."], bad: ["adapter"], o: {"mem":{"l":"It cannot do that","c":["refund() is missing in the SDK","pass or return None","looks like success"],"hl":[2]}},
      f: [["adapter","mem","bad","pass or return None"]], note: "class Refunding(Protocol): def refund(self, tx: str) -> None: ...", m: ["refund() is missing in the SDK","pass or return None","looks like success"] },
    { tag: "CASE", n: "In the library", h: "Where does Python itself adapt?", 
      p: ["`io.TextIOWrapper` makes a text stream from a stream of bytes, and it is at work whenever you write `open(path, encoding=\"utf-8\")`. `io.StringIO` lets a string look like a file, so that `csv.reader` takes it. `socket.makefile()` does the same with a network connection, and `contextlib.closing(x)` makes something usable in `with` if it only has a `close()`. In the web world `asgiref` has `WsgiToAsgi`, by which an old Flask app runs on an asynchronous server.",
          "Look at who **owns** the wrapped thing, for this is often overlooked. If the `TextIOWrapper` is closed, it also closes the byte stream below, and this happens as well when the wrapper is simply cleared away at the end of a function. Suddenly the caller's stream is shut. `detach()` separates the two. In your own adapters decide it consciously: whoever created the connection closes it, and that is usually not the adapter."],
      c: ["key","TextIOWrapper, StringIO, makefile, closing, WsgiToAsgi. Always clarify who closes the wrapped object."], on: ["adapter"], o: {"mem":{"l":"In the library","c":["bytes stream","TextIOWrapper(raw, encoding=\"utf-8\")","text stream; close() closes both"],"hl":[2]}},
      f: [["adapter","mem","good","TextIOWrapper(raw, encoding=\"utf-8\")"]], note: "w = io.TextIOWrapper(raw); …; w.detach()   # raw stays open", m: ["bytes stream","TextIOWrapper(raw, encoding=\"utf-8\")","text stream; close() closes both"] },
    { tag: "CASE", n: "Is it still right?", h: "How do you test something that talks to a foreign system?", 
      p: ["In two halves. The code *behind* the target, the checkout, never sees the provider in tests; it gets a fake with `charge`, and hundreds of tests run in a second. The adapter itself is small and gets its own few tests: a fake SDK notes what arrives, and you check cents, capitals, key, and the translation of each error. Here a recorded real answer is worth more than one that you have thought up.",
          "But both halves rest on your idea of the provider, and that idea can be out of date. So there is a third kind, few in number: the same **contract tests** for all adapters, run now and then against the real test system. “Pay 12.50, get a number. Pay with the refusing test card, get `Declined`.” If a new provider is added, you write the adapter and run these tests; when they are green, the checkout does not have to know. It is the payoff of the whole pattern."],
      c: ["key","Fake the target for your code, fake the SDK for the adapter, and run a few common contract tests against the real one."], on: ["client"], o: {"mem":{"l":"Is it still right?","c":["def contract(gateway)","runs for each adapter","green = may be plugged in"],"hl":[2]}},
      f: [["client","mem","good","runs for each adapter"]], note: "@pytest.mark.parametrize(\"gateway\", [CheapPay(…), OldPay(…), FakeGateway()])", m: ["def contract(gateway)","runs for each adapter","green = may be plugged in"] },
    { tag: "INTERVIEW", n: "Five wrappers", h: "Adapter, Facade, Decorator, Proxy, Bridge: what is the difference?", 
      p: ["In the code they all look alike, an object that holds another one. So do not answer with the structure but with two questions. **Does the interface change?** With Adapter yes, into one that *already exists* because your client expects it. With Facade yes as well, but into a *new, simpler* one in front of many parts. With Decorator and Proxy no: the same interface outside and inside. **And what for?** Decorator adds something, Proxy decides about access.",
          "Bridge is the odd one, as it is planned from the beginning: two things are separated so that both can grow. Adapter comes *afterwards*, when two finished parts do not fit. Then they often ask about your own experience: “Where have you used one?” Good answers name what was translated besides the names, that is units, errors, unknown states, and who owns the connection. Whoever only says “I wrapped the class” has told them the easy tenth."],
      c: ["key","Ask: does the interface change, and what for? Adapter = fit an existing expectation, afterwards."], on: ["adapter"], o: {"mem":{"l":"Five wrappers","c":["“They all wrap an object.”","same interface or another? added, controlled, simplified?","five different intentions"],"hl":[2]}},
      f: [["adapter","mem","good","same interface or another? added, controlled, simplified?"]], note: "Adapter fits · Facade simplifies · Decorator adds · Proxy controls · Bridge separates", m: ["“They all wrap an object.”","same interface or another? added, controlled, simplified?","five different intentions"],
      table: [["Pattern","Interface outside","What for"],["Adapter","the one the client already expects","make a finished part fit"],["Facade","a new, simpler one","hide many parts"],["Decorator","the same","add behaviour"],["Proxy","the same","control the access"],["Bridge","two, planned in advance","let both sides grow"]] },
    { tag: "RECAP", n: "In short", h: "What do you take with you?", 
      p: ["The checkout has its `charge`, the provider has its `make_payment`, and thirty lines in between know both. You start from your own words, translate everything that crosses the border, errors included, and do not pretend abilities. The form is as small as possible: nothing at all if it fits, a function for one call, an object for more. The next provider is a new file, and the old ones are not opened.",
          "But look at what happens when the shop grows. There are receipts, reminders and warnings, and each goes by mail, SMS or chat. Somebody writes `MailReceipt`, `SmsReceipt`, `ChatReceipt`, `MailReminder` … Here nothing has the wrong shape, so there is nothing to adapt. Two things that have nothing to do with each other have grown into one class tree. For this you need a cut *before* building, and that is the next pattern."],
      c: ["key","Your words outside, their words inside, and the whole translation in one place."], on: ["client"], o: {"mem":{"l":"In short","c":["checkout, unchanged","one adapter per provider","a new provider is a new file"],"hl":[2]}},
      f: [["client","mem","good","one adapter per provider"]], note: "convert · call · convert back · translate errors", m: ["checkout, unchanged","one adapter per provider","a new provider is a new file"],
      table: [["Question","Answer"],["Who decides the interface?","your code, before looking at the library"],["What is translated?","names, units, results, errors, unknown values"],["Which form?","none, a function, a holding object, rarely inheritance"],["What not?","rules, imitated abilities, foreign types going through"],["Seen in","TextIOWrapper, cmp_to_key, closing, WsgiToAsgi"]] },
  ],
  code: { title: 'PYTHON', name: "main.py", src: `import functools, io
from decimal import Decimal
from typing import Protocol

# ---- your words
class Gateway(Protocol):
    def charge(self, amount: Decimal, currency: str) -> str: ...
class Declined(Exception): pass

# ---- their words: a library that you may not change
class ProviderError(Exception): pass
class Sdk:
    def make_payment(self, minor, iso, key):
        if minor > 100_000: raise ProviderError("limit exceeded")
        return {"data": {"id": f"tx_{key}", "minor": minor, "iso": iso}}

# ---- the adapter knows both
PLACES = {"JPY": 0, "KWD": 3}                             # all the others have 2
def to_minor(amount, iso):
    minor = amount.scaleb(PLACES.get(iso, 2))
    if minor != minor.to_integral_value(): raise ValueError(f"{amount} {iso} is too precise")
    return int(minor)

class CheapPay:
    def __init__(self, sdk): self._sdk, self._n = sdk, 0
    def charge(self, amount, currency):
        self._n += 1; iso = currency.upper()
        try: answer = self._sdk.make_payment(to_minor(amount, iso), iso, f"k{self._n}")
        except ProviderError as e: raise Declined(str(e)) from e
        return answer["data"]["id"]

def checkout(gateway: Gateway, total, currency="inr"):    # knows neither cents nor ProviderError
    try: return "paid " + gateway.charge(total, currency)
    except Declined as e: return f"declined: {e} (cause: {type(e.__cause__).__name__})"

shop = CheapPay(Sdk())
print(checkout(shop, Decimal("12.50")), "·", checkout(shop, Decimal("5000")))
print("float:", int(19.99 * 100), "· Decimal:", to_minor(Decimal("19.99"), "INR"), "· yen:", to_minor(Decimal("500"), "JPY"))
try: to_minor(Decimal("0.005"), "INR")
except ValueError as e: print("ValueError:", e)

# ---- one call: a function is enough
def compare(a, b): return len(a) - len(b)
print(sorted(["pear", "fig", "banana"], key=functools.cmp_to_key(compare)))
late = [lambda: n for n in range(3)]; now = [functools.partial(int, n) for n in range(3)]
print("lambda in a loop:", [f() for f in late], "· partial:", [f() for f in now])

# ---- forward the rest: __getattr__ does not see special methods
class Loud:
    def __init__(self, inner): self._inner = inner
    def append(self, x): self._inner.append(str(x).upper())
    def __getattr__(self, name):
        if name == "_inner": raise AttributeError(name)   # no endless search while copying
        return getattr(self._inner, name)
x = Loud([]); x.append("a"); x.extend(["b"])
print(x.count("A"), x._inner)
try: len(x)
except TypeError as e: print("TypeError:", e)

# ---- who closes? TextIOWrapper takes the stream below with it
raw = io.BytesIO("café".encode()); text = io.TextIOWrapper(raw, encoding="utf-8")
print(text.read()); text.close(); print("raw closed too:", raw.closed)
raw = io.BytesIO(b"abc"); io.TextIOWrapper(raw).detach(); print("after detach:", raw.closed)`, out: `paid tx_k1 · declined: limit exceeded (cause: ProviderError)
float: 1998 · Decimal: 1999 · yen: 500
ValueError: 0.005 INR is too precise
['fig', 'pear', 'banana']
lambda in a loop: [2, 2, 2] · partial: [0, 1, 2]
1 ['A', 'b']
TypeError: object of type 'Loud' has no len()
café
raw closed too: True
after detach: False
` },
  codes: [{ title: 'PYTHON', name: "contract.py", src: `# Data at the door, and one contract for all adapters
import enum
from dataclasses import dataclass
from decimal import Decimal

class Status(enum.Enum): OPEN = "open"; PAID = "paid"; CANCELLED = "cancelled"
STATES = {"PENDING": Status.OPEN, "PAID": Status.PAID, "VOID": Status.CANCELLED}
class UnknownState(Exception): pass

@dataclass(frozen=True)
class Order:
    id: str; total: Decimal; status: Status

def from_vendor(d):
    try: status = STATES[d["state"]]
    except KeyError: raise UnknownState(d["state"]) from None
    return Order(d["orderId"], Decimal(d["amountCents"]) / 100, status)     # extra fields are ignored

print(from_vendor({"orderId": "o1", "amountCents": 1999, "state": "PAID", "newField": 1}))
try: from_vendor({"orderId": "o2", "amountCents": 5, "state": "REVERSED"})
except UnknownState as e: print("UnknownState:", e)

class Declined(Exception): pass
class Fake:
    def charge(self, amount, currency):
        if amount > 1000: raise Declined("limit")
        return "tx_fake"
class Forgetful:                                          # lets the foreign dict and the foreign error through
    def charge(self, amount, currency):
        if amount > 1000: raise RuntimeError("E-4711")
        return {"data": {"id": "tx_1"}}

def contract(gateway):
    faults = []
    if not isinstance(gateway.charge(Decimal("12.50"), "inr"), str): faults.append("the result is not a number of a payment")
    try: gateway.charge(Decimal("5000"), "inr"); faults.append("no refusal")
    except Declined: pass
    except Exception as e: faults.append(f"foreign error {type(e).__name__}")
    return faults or "fits"
for g in (Fake(), Forgetful()): print(type(g).__name__, "→", contract(g))`, out: `Order(id='o1', total=Decimal('19.99'), status=<Status.PAID: 'paid'>)
UnknownState: REVERSED
Fake → fits
Forgetful → ['the result is not a number of a payment', 'foreign error RuntimeError']
` }],
  quiz: [["Who determines the interface that an adapter offers?",["The library that is wrapped","The code that uses it","The one with more methods"],1,"The target comes from the needs of the client."],["An adapter forwards everything with `__getattr__`. What does `len(adapter)` do?",["It asks the wrapped object","It raises a TypeError","It returns 0"],1,"Special methods are searched on the type."],["The provider has no refunds, but your interface has `refund`. What is best?",["Return None","Split the interface, so that nobody expects it there","Send a second payment back"],1,"An adapter cannot add abilities, and must not pretend."]],
  cheat: ["Target = the interface your code wants. Adaptee = the foreign class. The adapter knows both.","Convert, call, convert back, translate errors: `raise Mine(str(e)) from e`.","Units: `Decimal`, never `int(float * 100)`; yen has no cents; unknown states raise.","Forms: none (duck typing), a function (`cmp_to_key`, `partial`), a holding object, rarely inheritance.","`__getattr__` forwards ordinary names only. `len`, `[]`, `for`, `with` must be written out.","No business rules inside, and no imitated abilities. Split the target instead.","`TextIOWrapper.close()` closes the stream below, `detach()` separates them.","Adapter fits · Facade simplifies · Decorator adds · Proxy controls · Bridge separates."],
}),
/* == end dp-adapter == */
/* == dp-bridge == */
'dp-bridge': lesson({
  min: 32,
  learn: ["See two questions hidden in one class tree, by the names of its classes","Cut them apart: one side holds the other","Find the small operations on which the upper side is built","Handle differences such as length limits without asking for the class","Recognise the cut in logging, matplotlib, SQLAlchemy and io","Tell Bridge from Strategy and Adapter, and leave it out if there is one axis"],
  met: ["Input", "Operation", "Result"],
  boxes: [["client","Client","user","sends a message"],["abs","Notification","bell","what is said"],["refined","Kinds","flag","receipt, reminder, warning"],["impl","Channel","route","deliver(to, text)"],["cimpl","Ways","chat","mail, SMS, chat"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Nine boxes", h: "How did it come to `UrgentSmsWarning`?", 
      p: ["It began harmlessly. The shop sent receipts by mail, so there was `MailReceipt`. Then customers wanted them as an SMS: `SmsReceipt`, a copy with two lines changed. Then reminders were added, and for each way of sending one. Then warnings. Now there are three kinds and three ways, and **nine** classes stand in a table with three rows and three columns. Each was a sensible small step, and nobody has ever decided on the table.",
          "Today WhatsApp is to be added. That is not one class but three, one for each kind. Tomorrow comes a monthly statement, and that makes four. Worse than the number is the copying: the rule that a warning is repeated after five minutes stands in each of the three warning classes, and in one of them it says ten, because somebody has corrected only two. The classes are not wrong one by one. The cut is missing between them."],
      c: ["warn","If two independent things live in one class tree, every new one on this side costs a class for each on that side."], bad: ["refined"], o: {"mem":{"l":"Nine boxes","c":["3 kinds × 3 ways","9 classes","with WhatsApp 12"],"hl":[2]}},
      f: [["refined","mem","bad","9 classes"]], note: "class MailReceipt … class SmsReceipt … class ChatReceipt … class MailReminder …", m: ["3 kinds × 3 ways","9 classes","with WhatsApp 12"] },
    { tag: "THEORY", n: "One tree, one question", h: "Why does inheritance not manage that?", 
      p: ["A class tree can answer **one** question at each branch: what kind is it? If you branch by kind first, then the way of sending appears below every kind, each time anew. If you branch by way first, the kinds are repeated. Turn it as you like, one of the two questions is always asked several times. A common base class helps only one direction, since an `SmsReceipt` has something in common with the `SmsWarning` *and* with the `MailReceipt`.",
          "Several base classes seem to be the way out: `class SmsReceipt(Receipt, Sms)`. Then the code is written once, yet the nine classes remain, if only with an empty body. And the decision stands fixed in the class; a finished object cannot change from SMS to mail. You can recognise the situation by the **names**. If a class name consists of two nouns, and each of them appears in several other names, then two questions are mixed."],
      c: ["key","A class tree answers one question. The sign for two: names made of two parts that occur in every combination."], on: ["refined"], o: {"mem":{"l":"One tree, one question","c":["branch by kind, or branch by way","the other question is repeated below","same code several times"],"hl":[2]}},
      f: [["refined","mem","good","the other question is repeated below"]], note: "Sms·Receipt  Sms·Warning  Mail·Receipt  Mail·Warning   # two nouns, all combinations", m: ["branch by kind, or branch by way","the other question is repeated below","same code several times"] },
    { tag: "SOLUTION", n: "The cut", h: "What does it look like when they are separated?", 
      p: ["You make two small families. One knows **what** is said: `Receipt`, `Reminder`, `Warning`. The other knows **how** it gets there: `Mail`, `Sms`, `Chat`, each with one method `deliver(to, text)`. And the first *holds* one of the second, `self.channel`. This one attribute is the bridge. `Warning(Sms())` is created when it is needed, and nobody has to write a class for the combination.",
          "Now count again: three plus three are six, and WhatsApp is **one** new class that immediately works with all kinds, those included that will be written next year. The rule about the five minutes stands in `Warning`, once. The address format of the SMS provider stands in `Sms`, once. In the book the two sides are called *abstraction* and *implementor*. Here they are kinds and ways, and with your own words you will find the place in your own program more easily."],
      c: ["key","Two families, one attribute between them: m + n classes instead of m × n."], on: ["abs"], o: {"mem":{"l":"The cut","c":["Receipt, Reminder, Warning","self.channel","Mail, Sms, Chat"],"hl":[2]}},
      f: [["abs","mem","good","self.channel"]], note: "Warning(Sms()).send(\"+91-98…\", \"disk almost full\")", m: ["Receipt, Reminder, Warning","self.channel","Mail, Sms, Chat"], hub: [["java","dp-bridge"]] },
    { tag: "THEORY", n: "A misleading word", h: "What does “implementation” mean here?", 
      p: ["The book says that Bridge separates an *abstraction* from its *implementation*. Most people think of an abstract class and its subclass at that, and then they do not understand the pattern any more. That is not what is meant. The abstraction is the **upper half** of a job, the part that the caller deals with. The implementation is the **lower half**, which does the work on a certain platform. Both halves may have an abstract base class and subclasses of their own.",
          "Picture a remote control and a television. The remote control has buttons for people: louder, next channel, mute. The television has switches for devices: set volume to 12. There are simple and clever remote controls, and there are televisions, radios and projectors. Any of these works with any of those, as long as the plug between them stays the same. Nobody would call the television a “subclass” of the remote control, and nobody builds a remote control for each model."],
      c: ["key","Abstraction = the upper half, for the caller. Implementation = the lower half, for the platform. Not class and subclass."], on: ["impl"], o: {"mem":{"l":"A misleading word","c":["remote control: louder, mute","set_volume(n)","television, radio, projector"],"hl":[2]}},
      f: [["impl","mem","good","set_volume(n)"]], note: "remote.mute()  →  device.set_volume(0)", m: ["remote control: louder, mute","set_volume(n)","television, radio, projector"] },
    { tag: "SOLUTION", n: "Small steps below", h: "Which methods belong on the lower side?", 
      p: ["As few and as simple ones as possible, things that every platform can really do. Everything clever sits above and is composed of them. Look at `Warning.send`: it writes “WARNING” in front, calls `deliver`, and if nobody confirms, calls it again. `Digest` collects twenty messages and calls `deliver` once in the evening. Neither channel knows anything of repeating or collecting, and both abilities work with each channel at once.",
          "The counter-example is a channel with the methods `send_receipt`, `send_reminder` and `send_warning`. Then the kinds have moved down, every channel has to know them all, and you have your table back, only turned by ninety degrees. A test question helps: if I add a new **kind**, do I have to touch a channel? If I add a new **way**, do I have to touch a kind? Twice no, and the cut is in the right place."],
      c: ["key","Below: few primitive operations. Above: behaviour composed of them. A new kind must not touch a channel."], on: ["impl"], o: {"mem":{"l":"Small steps below","c":["Digest: collect 20, send once","deliver(to, text)","no channel knows about collecting"],"hl":[2]}},
      f: [["impl","mem","good","deliver(to, text)"]], note: "def send(self, to, text): self.channel.deliver(to, \"WARNING \" + text)", m: ["Digest: collect 20, send once","deliver(to, text)","no channel knows about collecting"] },
    { tag: "PROBLEM", n: "160 characters", h: "What if the ways are not equally good?", 
      p: ["An SMS holds 160 characters, and only 70 as soon as an emoji is in it. A mail holds as much as you like, and the chat can reply in a thread. The first temptation is in `Receipt`: `if isinstance(self.channel, Sms): text = short(text)`. With that the bridge is broken, since the upper side now knows the lower classes, and WhatsApp would need the next `if`. The second temptation is the smallest common size: everything gets 70 characters, the mail too.",
          "Let the channel **describe itself** instead. It has an attribute `limit`, 160 or `None`, and the receipt chooses its long or its short version by it. Nobody asks who you are, only what you can do. For rare abilities, such as the thread, there is a second small protocol, `Threaded`, and a kind that needs it demands it in its constructor. Be sparing with this: if each kind asks for five properties, the cut is probably in the wrong place."],
      c: ["warn","Do not ask “are you an SMS?” but “how long may it be?”. Otherwise every new way opens the upper side again."], bad: ["cimpl"], o: {"mem":{"l":"160 characters","c":["isinstance(channel, Sms)","channel.limit","a new channel brings its own number"],"hl":[2]}},
      f: [["cimpl","mem","bad","channel.limit"]], note: "text = self.long if self.channel.limit is None else self.short[:self.channel.limit]", m: ["isinstance(channel, Sms)","channel.limit","a new channel brings its own number"] },
    { tag: "SOLUTION", n: "Classes or values", h: "Does each side need a class tree?", 
      p: ["No. In Python the smaller side is often a function or a few values. If a channel has only the one operation `deliver`, then it *is* a function, and `Warning(send_sms)` is enough. If the kinds differ only in the prefix, the number of attempts and the waiting time, then they are not classes either but three rows: `Kind(prefix=\"WARNING \", tries=3, wait=300)` as a frozen dataclass. A new kind is then a line, and perhaps even one in a settings file.",
          "This does not weaken the idea. The bridge is the *separation*, and not the number of `class` statements. Make a class out of it when behaviour is added, something that is not a number: `Digest` must remember messages, so it needs state and a method. Both may stand side by side. Begin with values and functions, and change one of them when it demands more; the calls do not change through that."],
      c: ["key","A channel with one operation is a function, and kinds that differ in numbers are rows. The separation counts."], on: ["refined"], o: {"mem":{"l":"Classes or values","c":["Kind(\"WARNING \", tries=3)","notify(kind, deliver, to, text)","no class tree at all"],"hl":[2]}},
      f: [["refined","mem","good","notify(kind, deliver, to, text)"]], note: "WARNING = Kind(prefix=\"WARNING \", tries=3, wait=300)", m: ["Kind(\"WARNING \", tries=3)","notify(kind, deliver, to, text)","no class tree at all"] },
    { tag: "SOLUTION", n: "Swap while running", h: "The SMS provider is down. And now?", 
      p: ["Since the way is an attribute and not a base class, it can change while the program runs. An alarm that does not get through by SMS goes by mail. You could put `self.channel = mail` into the warning, but then it would have to know about the plan B. It is nicer to have a channel for this: `Fallback([sms, mail])` has `deliver` like any other, tries the first, and with an error the next.",
          "Look at what has happened there. A channel that consists of channels, and the upper side notices nothing. In the same way there can be one that sends to *all* of them, or one that only writes into a list, for the tests. This is the practical profit of the cut, often more important than the number of classes: each side can be extended, wrapped and replaced without the other. Only mind that one channel object may serve many messages at once; it should remember nothing about a single one."],
      c: ["key","The lower side is exchangeable at run time, and a channel may itself consist of channels."], on: ["cimpl"], o: {"mem":{"l":"Swap while running","c":["Warning(Fallback([sms, mail]))","sms fails → mail","the warning notices nothing"],"hl":[2]}},
      f: [["cimpl","mem","good","sms fails → mail"]], note: "for c in self.channels: try: return c.deliver(to, text) except OSError as e: errors.append(e)", m: ["Warning(Fallback([sms, mail]))","sms fails → mail","the warning notices nothing"] },
    { tag: "CASE", n: "logging, looked at closely", h: "Where have you used this for years?", 
      p: ["In `logging`. Your code talks to a **Logger**: `log.warning(\"…\")`, with names, levels, and a hierarchy. Where the line goes, the logger does not know. It holds a list of **Handlers**: to the screen, into a file that is changed daily, to a server, into a queue. Both sides have grown independently for twenty years. Libraries bring new handlers, for which no logger was ever changed, and your `log.warning` stays as it is when the operations people move the logs somewhere else.",
          "There is even a second cut. What a line looks like is decided by neither of them but by the **Formatter**, which the handler holds: plain text on the screen, JSON for the server. So three questions have got three small families: what is important, where does it go, what does it look like? Imagine it as a tree, `JsonFileDebugLogger` and its relatives. That is a good answer if somebody asks for an example in the library."],
      c: ["key","Logger × Handler × Formatter: three questions, three families, all combinations without one class for it."], on: ["abs"], o: {"mem":{"l":"logging, looked at closely","c":["log.warning(\"disk 91 %\")","StreamHandler + text · FileHandler + JSON","one call, two outputs"],"hl":[2]}},
      f: [["abs","mem","good","StreamHandler + text · FileHandler + JSON"]], note: "handler.setFormatter(JsonFormatter()); log.addHandler(handler)", m: ["log.warning(\"disk 91 %\")","StreamHandler + text · FileHandler + JSON","one call, two outputs"] },
    { tag: "CASE", n: "Drawing and storing", h: "Who else has made this cut?", 
      p: ["**matplotlib**: you build a figure from axes, lines and labels, and below there is a *backend* that can only draw simple things, a path, a text, an image. `savefig(\"a.png\")` and `savefig(\"a.svg\")` draw the same figure with two different ones. That is “small steps below” in its purest form, since a histogram is unknown to the backend. **SQLAlchemy** has the same: you write a query above, and a *dialect* for PostgreSQL or SQLite turns it into text and knows the driver.",
          "In the standard library it is **io**. `BufferedReader` can do `readline`, `peek`, and reading ahead, and it holds a *raw* stream that can hardly do more than “fill these bytes”. Whether that is a file, a socket, or something of your own, buffering works with each of them. So if you write a new kind of raw stream, with five lines and `readinto`, you get lines, iteration and text on top for nothing. Here the bridge saves not only classes, it gives you abilities."],
      c: ["key","matplotlib × backend, SQLAlchemy × dialect, BufferedReader × raw stream: rich above, simple below."], on: ["impl"], o: {"mem":{"l":"Drawing and storing","c":["a raw stream with readinto()","io.BufferedReader(raw)","readline, peek, iteration"],"hl":[2]}},
      f: [["impl","mem","good","io.BufferedReader(raw)"]], note: "class Zeros(io.RawIOBase): def readinto(self, b): …", m: ["a raw stream with readinto()","io.BufferedReader(raw)","readline, peek, iteration"] },
    { tag: "PROBLEM", n: "Cut in the wrong place", h: "How do you notice that it is not right?", 
      p: ["By the fact that changes always go **through both sides**. You want to send pictures: a new method in `Notification`, a new parameter in `deliver`, and a change in all the channels. Once is normal. If it is so with every second change, then the two sides are not independent, and the boundary only makes work. Maybe “text” was the wrong thing to hand over, and a small `Message` with text, title and attachments would have been the right one.",
          "The second sign is the growing interface. At first `deliver`, then `deliver_urgent`, `deliver_with_button`, each for one kind. The third are questions after the class. It helps to draw the two families as a table once more and to look at a cell. Does “reminder by chat” need something that is neither in reminder nor in chat? If many cells need their own text, then it really is a table, and a dict with pairs as keys is more honest than two families."],
      c: ["warn","If nearly every change goes through both sides, or many combinations are special cases, the cut is wrong."], bad: ["impl"], o: {"mem":{"l":"Cut in the wrong place","c":["add pictures","Notification, deliver(), 4 channels","six files for one wish"],"hl":[2]}},
      f: [["impl","mem","bad","Notification, deliver(), 4 channels"]], note: "SPECIAL = {(\"reminder\", \"chat\"): …}   # if cells really differ, say so", m: ["add pictures","Notification, deliver(), 4 channels","six files for one wish"] },
    { tag: "TRADE-OFF", n: "Only one axis", h: "When is the cut not worth it?", 
      p: ["If there is only one way of sending and nobody has asked for another, then `channel` is a parameter with a single possible value. You pay for it at once: two files instead of one, a jump more when reading, an interface that has been guessed. And the guess is usually wrong, since it was made from a single example. The second channel then wants something that the first did not show you, and the finished bridge is rebuilt after all.",
          "So wait for the second one on *both* sides. Two kinds and one way: an ordinary function with a parameter. One kind and three ways: a parameter with a function, and this is called Strategy. Two and two, and each side will grow: now the cut pays, and it takes an hour, because you have real examples on the table. The book calls Bridge a decision made in advance; with today's tests and tools it can be made when it becomes due."],
      c: ["key","Cut when both sides have at least two and are growing. One axis is a parameter, and no pattern."], on: ["abs"], o: {"mem":{"l":"Only one axis","c":["kinds: 1, ways: 3","pass a function","Strategy is enough"],"hl":[2]}},
      f: [["abs","mem","good","pass a function"]], note: "1 × 1 nothing · 1 × n a parameter · m × n, both growing: a bridge", m: ["kinds: 1, ways: 3","pass a function","Strategy is enough"] },
    { tag: "INTERVIEW", n: "Versus Strategy", h: "“Isn't that the same as Strategy?”", 
      p: ["In the picture, yes: an object holds another one behind an interface. Say this quietly, and then the difference. **Strategy** exchanges *one algorithm* in an object that otherwise stays as it is: the discount rule of an order. **Bridge** divides a whole task into *two families*, and both have several members and grow. With Strategy the context is one class; with Bridge there is a family on the upper side too, and the lower one offers basic operations, not a finished answer.",
          "**Adapter** has the same picture once more, but another moment: two finished things do not fit, and you mend it. Bridge is a plan, Adapter a repair. They often stand together, as the channel `Sms` is an adapter for the library of a provider. Then comes “an example, please”, and now you have `logging`. Show the count as well, m times n against m plus n, and say when you would *not* do it. That is what separates a learnt answer from an understood one."],
      c: ["key","Strategy: one algorithm varies. Bridge: two families vary. Adapter: afterwards, so that it fits."], on: ["abs"], o: {"mem":{"l":"Versus Strategy","c":["“Same as Strategy?”","the same picture, a different reason","one algorithm, or two families"],"hl":[2]}},
      f: [["abs","mem","good","the same picture, a different reason"]], note: "Order(discount=…)  ·  Warning(Sms())  ·  Sms wraps VendorSdk", m: ["“Same as Strategy?”","the same picture, a different reason","one algorithm, or two families"],
      table: [["Pattern","What varies","When"],["Strategy","one algorithm in one object","chosen by the caller"],["Bridge","two families, independent of each other","planned, when both grow"],["Adapter","nothing, something has to fit","afterwards"],["Abstract Factory","which parts belong together","at the start of the program"]] },
    { tag: "RECAP", n: "In short", h: "What do you take with you?", 
      p: ["Two questions, two families, one attribute between them. You recognise the situation by names made of two nouns, and the right cut by the fact that a new kind touches no channel and a new channel no kind. Below are simple operations, above is the cleverness. Differences are asked for as properties and not as classes. And as long as one side has just one member, you leave it.",
          "The warning now goes out by any way, by `Fallback` too. Then the head of operations comes: “Please send it to the whole team.” The team consists of Ada, Bo, and the night shift, which is a group itself and contains another group. Suddenly the receiver is sometimes one person and sometimes a whole tree, and `send` should not have to care. That one thing may consist of many of the same kind has just been hinted at by the channel made of channels. The next pattern does it properly."],
      c: ["key","Cut where two things vary independently. Simple operations below, and no question after the class."], on: ["client"], o: {"mem":{"l":"In short","c":["what is said","self.channel","how it gets there"],"hl":[2]}},
      f: [["client","mem","good","self.channel"]], note: "m × n → m + n", m: ["what is said","self.channel","how it gets there"],
      table: [["Question","Answer"],["Sign","class names made of two nouns, in all combinations"],["Structure","the upper side holds the lower one"],["Lower side","few, simple operations that all can do"],["Differences","limit, small extra protocols, never isinstance"],["Examples","Logger × Handler × Formatter, Figure × backend, BufferedReader × raw"],["Not if","only one side varies"]] },
  ],
  code: { title: 'PYTHON', name: "main.py", src: `from dataclasses import dataclass, field

# ---- the lower side: HOW it gets there. One simple operation, and a property
class Mail:
    limit = None
    def deliver(self, to, text): return f"mail → {to}: {text}"
class Sms:
    limit = 30                                            # really 160; short, so that you see it
    def deliver(self, to, text): return f"sms  → {to}: {text}"
class Broken:
    limit = 30
    def deliver(self, to, text): raise OSError("provider is down")

# ---- the upper side: WHAT is said
@dataclass
class Notification:
    channel: object                                       # this attribute is the bridge
    def fit(self, text):
        n = self.channel.limit                            # not: isinstance(self.channel, Sms)
        return text if n is None or len(text) <= n else text[:n - 1] + "…"
    def send(self, to, text): return self.channel.deliver(to, self.fit(text))
class Warning_(Notification):
    def send(self, to, text): return super().send(to, "WARNING " + text)
@dataclass
class Digest(Notification):
    items: list = field(default_factory=list)
    def add(self, text): self.items.append(text)
    def send(self, to, text="today"): return super().send(to, f"{text}: {len(self.items)} news, " + "; ".join(self.items))

for kind in (Notification, Warning_, Digest):
    for channel in (Mail(), Sms()):
        n = kind(channel)
        if kind is Digest: n.add("2 orders"); n.add("1 complaint")
        print(n.send("ops", "today" if kind is Digest else "disk 91 % full on server db-2"))

# ---- a new way is ONE class and works with every kind
class Chat:
    limit = None
    def deliver(self, to, text): return f"chat → #{to}: {text}"
print(Warning_(Chat()).send("ops", "disk full"))

# ---- a channel made of channels: the warning notices nothing
class Fallback:
    def __init__(self, *channels): self.channels = channels; self.limit = min((c.limit for c in channels if c.limit), default=None)
    def deliver(self, to, text):
        errors = []
        for c in self.channels:
            try: return c.deliver(to, text)
            except OSError as e: errors.append(e)
        raise ExceptionGroup("no channel works", errors)
print(Warning_(Fallback(Broken(), Mail())).send("ops", "disk full"))
try: Warning_(Fallback(Broken(), Broken())).send("ops", "disk full")
except* OSError as group: print(len(group.exceptions), "errors:", group.exceptions[0])

# ---- the same without a class tree: rows and a function
@dataclass(frozen=True)
class Kind: prefix: str = ""; tries: int = 1
def notify(kind, deliver, to, text):
    for attempt in range(1, kind.tries + 1):
        if deliver(to, kind.prefix + text): return attempt
answers = iter([False, False, True])
print("confirmed at attempt", notify(Kind("WARNING ", tries=3), lambda to, text: next(answers), "ops", "disk full"))`, out: `mail → ops: disk 91 % full on server db-2
sms  → ops: disk 91 % full on server db-2
mail → ops: WARNING disk 91 % full on server db-2
sms  → ops: WARNING disk 91 % full on ser…
mail → ops: today: 2 news, 2 orders; 1 complaint
sms  → ops: today: 2 news, 2 orders; 1 co…
chat → #ops: WARNING disk full
mail → ops: WARNING disk full
2 errors: provider is down
confirmed at attempt 3
` },
  codes: [{ title: 'PYTHON', name: "in_the_library.py", src: `# The same cut in logging and in io
import io, json, logging

class JsonFormatter(logging.Formatter):
    def format(self, record): return json.dumps({"level": record.levelname, "msg": record.getMessage()})

screen, file = io.StringIO(), io.StringIO()               # stand-ins for a terminal and a file
log = logging.getLogger("shop.bridge"); log.setLevel(logging.INFO); log.propagate = False
plain, as_json = logging.StreamHandler(screen), logging.StreamHandler(file)
plain.setFormatter(logging.Formatter("%(levelname)s %(message)s")); as_json.setFormatter(JsonFormatter()); as_json.setLevel(logging.WARNING)
log.handlers = [plain, as_json]
log.info("started"); log.warning("disk %d %%", 91)        # the code knows neither target nor form
print("screen:", screen.getvalue().splitlines()); print("file:  ", file.getvalue().splitlines())

class Countdown(io.RawIOBase):                            # the lower side: it can only fill bytes
    def __init__(self, n): self.n, self.calls = n, 0
    def readable(self): return True
    def readinto(self, b):
        self.calls += 1
        if not self.n: return 0
        line = f"{self.n}\\n".encode(); self.n -= 1; b[:len(line)] = line
        return len(line)
raw = Countdown(4)
rich = io.BufferedReader(raw)                             # the upper side: lines, peek, iteration
print(rich.readline(), rich.peek(1)[:1], [line.decode().strip() for line in rich], "· raw was asked", raw.calls, "times")
print(io.TextIOWrapper(io.BufferedReader(Countdown(2))).read().split())`, out: `screen: ['INFO started', 'WARNING disk 91 %']
file:   ['{"level": "WARNING", "msg": "disk 91 %"}']
b'4\\n' b'3' ['3', '2', '1'] · raw was asked 5 times
['2', '1']
` }],
  quiz: [["There are 4 kinds of message and 5 ways of sending. How many classes does Bridge need?",["20","About 9","5"],1,"m + n instead of m × n."],["An SMS may only be 160 characters long. What does the upper side do?",["isinstance(channel, Sms)","It asks channel.limit","It shortens everything for everybody"],1,"Ask for the property, not for the class."],["Which part of `logging` is the lower side of the bridge?",["The Logger","The Handler","The level"],1,"The logger holds handlers, and these know where it goes."]],
  cheat: ["Sign: class names made of two nouns, in all combinations (`SmsReceipt`, `MailReceipt`, `SmsWarning` …).","Cut: the upper side (what) holds the lower side (how): m + n instead of m × n.","“Implementation” = the lower half of the work, not a subclass.","Below: few simple operations. Above: behaviour composed of them.","Differences: `channel.limit` or a small extra protocol, never `isinstance`.","The lower side can be swapped while running, and a channel may consist of channels (`Fallback`).","Library: Logger × Handler × Formatter, `BufferedReader` × raw, matplotlib backends, SQLAlchemy dialects.","One axis only: a parameter (Strategy). Made to fit afterwards: Adapter."],
}),
/* == end dp-bridge == */
/* == dp-composite == */
'dp-composite': lesson({
  min: 36,
  learn: ["Give one thing and a group of things the same method","Combine results on the way back, for empty groups too","Walk a tree with yield from, and with your own stack when it is deep","Keep circles, double members and stale totals out","Choose between classes with methods and plain data with functions","Find the pattern in ast, unittest, ExceptionGroup and ElementTree"],
  met: ["Input", "Operation", "Result"],
  boxes: [["client","Client","user","calls send()"],["component","One word","layers","send(), count()"],["leaf","Person","bell","does the work"],["composite","Group","folder","passes it on"],["children","Members","grid","persons and groups"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The whole team", h: "“Please send it to operations.” Who is that?", 
      p: ["Operations is Ada, Bo and the night shift. The night shift is Cem and the standby. The standby is Dee and Eli. So a receiver is sometimes a person and sometimes a group, and in a group there may be further groups, nobody knows how deep. The first version of `notify` asks: is it a person? Then send. Is it a group? Then a loop, and in the loop the same question again.",
          "It works. Then somebody wants to know how many people would be woken, and the same loop with the same question is written a second time. Then a third for the list of names, a fourth to check who has no number. And when a *mailing list* is added as a third sort of receiver, all four places have to be found. What is annoying is not the recursion. It is that **everybody who uses** the structure must know how it is built."],
      c: ["warn","If every function first asks “one or many?”, then the structure of the tree is spread through the whole program."], bad: ["client"], o: {"mem":{"l":"The whole team","c":["notify, count, names, check","isinstance(r, Group)? in each of them","a new sort: four changes"],"hl":[2]}},
      f: [["client","mem","bad","isinstance(r, Group)? in each of them"]], note: "if isinstance(r, Group): for m in r.members: notify(m, text)  else: …", m: ["notify, count, names, check","isinstance(r, Group)? in each of them","a new sort: four changes"] },
    { tag: "SOLUTION", n: "One word for both", h: "What changes if the group can do it as well?", 
      p: ["Give both the same method. `Person.send(text)` sends. `Group.send(text)` calls `send` on each member, and that is all. The group does not ask what its members are, since a member that is a group itself knows what to do. So the question “one or many?” has disappeared, and not merely been moved: nobody asks it any more. The caller writes `receiver.send(text)`, and it is right for Dee as for the whole company.",
          "This is **Composite**: the single thing (*leaf*) and the collection (*composite*) share an interface (*component*). In Python you need no common base class for it. The two have to agree on the names of the methods, and a `Protocol` can write this down. A mailing list is then a third class with `send`, and the other two do not have to be opened. The pattern fits wherever a part may itself consist of parts of the same kind: folders, menus, parcels in parcels, formulas."],
      c: ["key","The single thing and the group have the same method. The group passes it on to its members and asks nothing."], on: ["component"], o: {"mem":{"l":"One word for both","c":["receiver.send(text)","a person sends, a group passes on","the caller does not know which it was"],"hl":[2]}},
      f: [["component","mem","good","a person sends, a group passes on"]], note: "class Group: def send(self, text): for m in self.members: m.send(text)", m: ["receiver.send(text)","a person sends, a group passes on","the caller does not know which it was"], hub: [["java","dp-composite"]] },
    { tag: "THEORY", n: "On the way back", h: "How does an answer come out of a whole tree?", 
      p: ["`count()` of a person is 1. `count()` of a group is the sum over its members. That is the entire definition, and you need not follow in your mind how it runs through four levels. Every level does a small piece of work: ask the members, put the answers **together**, return one. Going down the question is distributed, and on the way back the results are combined. What differs from operation to operation is only the combining: `sum`, `max`, `any`, a list, a joined text.",
          "Now think of the **empty group**, for somebody will create one. `sum` gives 0, fine. `max` raises a `ValueError`, so give it a `default`. And `all(…)` is *true* for an empty group: “all have confirmed”, although there is nobody who could have. It is logically correct and in an alarm system a disaster. So for every operation decide what “nothing” means, and write a test with an empty group before you write one with a large tree."],
      c: ["key","Distribute going down, combine coming back. For each operation decide what the empty group answers."], on: ["composite"], o: {"mem":{"l":"On the way back","c":["Ada 1 · Bo 1 · night shift 3","sum() at each level","operations: 5"],"hl":[2]}},
      f: [["composite","mem","good","sum() at each level"]], note: "def count(self): return sum(m.count() for m in self.members)   # all([]) is True!", m: ["Ada 1 · Bo 1 · night shift 3","sum() at each level","operations: 5"] },
    { tag: "TRADE-OFF", n: "Where does add() live?", h: "Should a person have a method `add`?", 
      p: ["The book leans to yes. If person and group look *completely* alike, then the caller never has to distinguish them, and that is the idea of the pattern. This is called the **transparent** form. But what shall `ada.add(bo)` do? It can only raise an error, and it does so while running, possibly with the customer. The **safe** form leaves `add` to the group only. Then the type checker complains, and the editor does not even offer it.",
          "In Python the second is nearly always chosen, and with good reason. Two sorts of code use the tree. One **works** with it, sends, counts, prints, and it is for this code that everything should be alike. The other **builds** it, and whoever builds knows very well whether there is a group in their hands. So the common interface consists of what makes sense for both, and nothing else. A `Person.members` that always returns an empty list is a tempting way in between, and can be quite practical for walking."],
      c: ["key","Common is only what makes sense for both. Whoever builds the tree knows that it is a group."], on: ["component"], o: {"mem":{"l":"Where does add() live?","c":["ada.add(bo)","transparent: an error while running","safe: the editor does not offer it"],"hl":[2]}},
      f: [["component","mem","good","transparent: an error while running"]], note: "class Receiver(Protocol): def send(self, text): …; def count(self) -> int: …   # no add()", m: ["ada.add(bo)","transparent: an error while running","safe: the editor does not offer it"] },
    { tag: "SOLUTION", n: "Walk through", h: "Does every question need its own method?", 
      p: ["No, or else your classes would soon have forty of them. One method is enough that gives out all the persons one after the other: for a person `yield self`, for a group `for m in self.members: yield from m.people()`. Then the caller has an ordinary stream, and the whole toolbox works on it: `sum(1 for p in root.people())`, `[p for p in … if not p.phone]`, `any(…)`, and `next(…)`, which stops as soon as the first one is found.",
          "The line between the two kinds is simple. If the answer depends on the **form** of the tree, on level, indentation, discount per box, then it is a method with combining. If the tree is only a source of things, walk. Note the order as well: group before its members, as for printing, or members before the group, as for deleting, since a folder must be empty first. That is one line higher or lower, and it has its own names, *pre-order* and *post-order*."],
      c: ["key","One generator with yield from turns the tree into a stream. Own methods only if the form of the tree matters."], on: ["children"], o: {"mem":{"l":"Walk through","c":["root.people()","yield self · yield from m.people()","any, sum, next, comprehensions"],"hl":[2]}},
      f: [["children","mem","good","yield self · yield from m.people()"]], note: "def people(self): for m in self.members: yield from m.people()", m: ["root.people()","yield self · yield from m.people()","any, sum, next, comprehensions"] },
    { tag: "PROBLEM", n: "In two groups", h: "Why does Ada get the message twice?", 
      p: ["She is in operations *and* in the standby. Nobody has made a mistake, that is how it is in real life. But now it is no **tree** any more. In a tree everything has exactly one parent. If something may hang in several places, it is a *graph*, and all the simple sums are wrong: `count()` says 6 for five people, a total weight counts a parcel twice, and the alarm rings twice.",
          "First decide whether it is allowed. For folders and boxes it is not: whoever adds an item that already has a parent gets an error, or the item is *moved*. For teams it is allowed, and then the walk has to remember whom it has met: a `seen` set that is passed along. Compare by identity or by a real key, such as the number of the employee; the name is not enough, there are two people called Ada. And `count()` as a sum of sums is no longer possible, it has to become `len` of a set."],
      c: ["warn","If something may hang in two places, it is no tree. Sums count twice, and a walk needs a set of those seen."], bad: ["children"], o: {"mem":{"l":"In two groups","c":["Ada in operations and in standby","sum: 6 · seen set: 5","one message each"],"hl":[2]}},
      f: [["children","mem","bad","sum: 6 · seen set: 5"]], note: "unique = {p.id: p for p in root.people()}; len(unique)", m: ["Ada in operations and in standby","sum: 6 · seen set: 5","one message each"] },
    { tag: "PROBLEM", n: "A circle", h: "What if the standby contains operations?", 
      p: ["Then `send` runs into operations, from there into the night shift, into the standby, and into operations again. Without an end, until Python stops it with a `RecursionError`. If the walk sends messages on its way, then a few hundred have gone out by then. Circles are hardly ever put in on purpose. They come from a settings page where somebody adds “all” to a group that is in “all”, from an import, or from two people who edit at the same time.",
          "The best place for the check is `add`. Before a group is taken in, look whether *you yourself* occur somewhere inside it; if so, refuse. It costs one walk while building, which is rare, and not one at each use. If the structure comes from outside, you cannot rely on that, so the walk protects itself with the same `seen` set as before. Python's own `repr` does it that way: a list that contains itself is printed as `[[...]]`."],
      c: ["warn","Check in add(): is the receiver already inside the thing to be added? Data from outside also needs a seen set."], bad: ["composite"], o: {"mem":{"l":"A circle","c":["standby.add(operations)","is standby inside operations? yes","ValueError, before anything happens"],"hl":[2]}},
      f: [["composite","mem","bad","is standby inside operations? yes"]], note: "def add(self, m): if self in m.groups(): raise ValueError(\"circle\")", m: ["standby.add(operations)","is standby inside operations? yes","ValueError, before anything happens"] },
    { tag: "THEORY", n: "Very deep", h: "When does the recursion itself fail?", 
      p: ["At about a thousand levels. Each call occupies a frame, and Python sets a limit (`sys.getrecursionlimit()`, 1000 by default) so that an endless one is noticed. Teams and folders never get that deep. But a chain of comments, each an answer to the one before, does, and so does a linked list that somebody has modelled as a tree, or JSON sent by a person who means harm. Raising the limit only moves the wall.",
          "The safe way is a **stack of your own**: a list of the nodes that are still to be done. Take the last one off, work on it, put its members on. `reversed` keeps the order. If you take from the front of a `deque` instead, you get the tree level by level, first all direct members, then their members; that is right for “nearest first”. It has another advantage. With `yield from` through twenty levels every single value is handed up through twenty generators, and with your own stack it comes out directly."],
      c: ["key","Very deep or from outside: a list as a stack instead of recursion. A deque gives it level by level."], on: ["composite"], o: {"mem":{"l":"Very deep","c":["100,000 answers in a chain","RecursionError · own stack","the stack just becomes a longer list"],"hl":[2]}},
      f: [["composite","mem","good","RecursionError · own stack"]], note: "todo = [root]; while todo: n = todo.pop(); yield n; todo += reversed(n.members)", m: ["100,000 answers in a chain","RecursionError · own stack","the stack just becomes a longer list"] },
    { tag: "THEORY", n: "The way up", h: "How does a file know its path?", 
      p: ["Only if it knows its parent. `path()` is `parent.path() + \"/\" + name`, a recursion upwards this time. Permissions that are inherited, or a click that is passed from the button to the window, need this way too. So `add` sets two things, the member in the list and `member.parent = self`, and `remove` takes both back. As soon as somebody writes to `members` directly, the two contradict each other. Keep the list private, and hand out a tuple or an iterator.",
          "The second use of the way up is **remembering**. The size of a folder with a million files should not be added up at each look, so the folder keeps it. Then each change must travel upwards and delete the remembered numbers in all the parents. One forgotten place, and the total is wrong without an error. So first measure whether you need it. Parent and child hold each other, by the way; the garbage collector can deal with this, and `weakref` is needed only if a child must not keep its tree alive."],
      c: ["warn","parent and members must always change together. Remembered totals have to be cleared all the way up."], on: ["leaf"], o: {"mem":{"l":"The way up","c":["a file grows by 5","parent → parent → parent: clear the total","the next question adds up again"],"hl":[2]}},
      f: [["leaf","mem","good","parent → parent → parent: clear the total"]], note: "def changed(self): self._size = None; if self.parent: self.parent.changed()", m: ["a file grows by 5","parent → parent → parent: clear the total","the next question adds up again"] },
    { tag: "SOLUTION", n: "Data instead of methods", h: "Do there have to be classes with methods?", 
      p: ["Not in Python. A tree can be plain data: `File(name, size)` and `Folder(name, items)` as frozen dataclasses without any method. The operations are functions beside them, with `match`: `case File(size=n): return n` and `case Folder(items=xs): return sum(map(size, xs))`. That contains the question “one or many?” again, which we wanted to get rid of. But now it stands in *one* place per operation, and the type checker can tell you whether a case is missing.",
          "Which is better depends on what will grow. New **sorts** of things, such as a link or an archive: then methods, because a new class brings all its own along. New **operations**, such as printing, searching, checking, exporting: then functions, because you write one function and open no class. You cannot have both for free; this is an old, well-known problem of language design. Programs that analyse programs choose functions, and user interfaces choose methods."],
      c: ["key","Many new sorts: methods in the classes. Many new operations: plain data and functions with match."], on: ["component"], o: {"mem":{"l":"Data instead of methods","c":["size(tree)","case File(…) · case Folder(…)","one function per operation, no method"],"hl":[2]}},
      f: [["component","mem","good","case File(…) · case Folder(…)"]], note: "match node: case File(size=n): return n   case Folder(items=xs): return sum(map(size, xs))", m: ["size(tree)","case File(…) · case Folder(…)","one function per operation, no method"] },
    { tag: "CASE", n: "With a rule of its own", h: "What if the group does more than add up?", 
      p: ["The shop sells gift boxes. A box contains articles and other boxes, and it has a discount of its own: 10 % on everything in it. `Box.price()` is the sum of its content times 0.9, and a small box inside with 50 % calculates its own part first. Nobody who sees the basket needs to know about that, it calls `price()` and gets one number. So a composite may be more than a distributor. It may have rules, as long as the **meaning** of the answer stays the same: the price of this thing.",
          "Two details decide whether accounting is satisfied. *Rounding*: at every level, or once at the end? With a deep tree the results differ by cents, and the invoice must show which one you chose. Use `Decimal`, and round where a number is printed on paper. *Explaining*: the customer asks why it costs this much. So it is worth having a second operation that returns lines with indentation, by the same route, and its last line must be equal to `price()`. That is a fine test."],
      c: ["key","A group may have rules of its own if the meaning of the answer stays. Decide where you round."], on: ["composite"], o: {"mem":{"l":"With a rule of its own","c":["Box(10 %, [100, Box(50 %, [40, 60])])","50 → 150 → × 0.9","135.00"],"hl":[2]}},
      f: [["composite","mem","good","50 → 150 → × 0.9"]], note: "def price(self): return sum(i.price() for i in self.items) * (1 - self.discount)", m: ["Box(10 %, [100, Box(50 %, [40, 60])])","50 → 150 → × 0.9","135.00"] },
    { tag: "CASE", n: "In the library", h: "Where are trees like this in Python?", 
      p: ["In **unittest** it is just like in the book: a `TestCase` can `run` and `countTestCases`, a `TestSuite` can do the same and contains cases and suites. The program that starts the tests holds one object and does not know whether it is one test or nine thousand. **ExceptionGroup**, since Python 3.11, is an exception that contains exceptions, and some of these may be groups again. `except*` and `group.split(ValueError)` go through the whole tree and keep its form.",
          "**ast** chooses the other way: nodes are data, and the operations are outside, `ast.walk` or a `NodeVisitor`. That fits, as there are about a hundred sorts of node that hardly change, and thousands of programs with new questions about them. **ElementTree** has one class for everything; an element without children is the leaf. And every user interface is a composite: a window draws itself by telling its parts to draw themselves. Flutter and React have made their whole language out of it."],
      c: ["key","TestSuite, ExceptionGroup, Element, widgets: the group is of the same kind as its parts. ast: data plus functions."], on: ["leaf"], o: {"mem":{"l":"In the library","c":["suite.countTestCases()","cases and suites inside","one number, as with a single test"],"hl":[2]}},
      f: [["leaf","mem","good","cases and suites inside"]], note: "group.split(ValueError)   # → (the matching part of the tree, the rest)", m: ["suite.countTestCases()","cases and suites inside","one number, as with a single test"] },
    { tag: "CASE", n: "In a table", h: "How does a tree get into a database?", 
      p: ["Usually with one column: `parent_id`, which names the row above. It is simple, and moving a whole branch is a single `UPDATE`. But reading it with a loop is expensive. If for each group a query asks for its members, then 500 groups are 500 queries. Two ways are better. You fetch all the rows **at once** and build the tree in memory: one dict from number to node, then one pass in which every node is hung on to its parent. Or you let the database walk, with `WITH RECURSIVE`.",
          "The rules from before do not disappear. The database does not prevent circles by itself, `parent_id` may point to one's own grandchild. And a row whose parent has been deleted is in no tree at all and in no total. So when building, count: are there as many nodes reachable from the root as there are rows? If not, something hangs in the air or runs in a circle. This one comparison finds both, and it costs one line."],
      c: ["key","parent_id, read all rows at once, build with a dict. Then compare: reachable nodes = rows?"], on: ["children"], o: {"mem":{"l":"In a table","c":["500 rows (id, parent_id)","a dict, one pass","tree with 1 query instead of 500"],"hl":[2]}},
      f: [["children","mem","good","a dict, one pass"]], note: "for id, parent in rows: nodes[parent].add(nodes[id])", m: ["500 rows (id, parent_id)","a dict, one pass","tree with 1 query instead of 500"] },
    { tag: "INTERVIEW", n: "Whose child?", h: "What do they ask about Composite?", 
      p: ["Often it is hidden in a task: “Calculate the size of a folder”, “nested comments”, “price of a bundle”. Say the sentence “a folder is a thing with a size, like a file”, and the solution is two classes with three lines each. Then come the questions that matter: an empty group, a circle, something in two places, very deep, and how you would avoid adding everything up each time. Whoever raises these on their own has already passed.",
          "After that, comparisons. **Decorator** has the same interface inside and outside too, but exactly *one* inner object, and it adds something; Composite has *many* and combines. **Iterator** walks through, **Visitor** adds operations without touching the classes, which in Python is the function with `match`. **Chain of Responsibility** uses the way up. And the question back, “transparent or safe?”, you answer with “safe, since whoever builds the tree knows what they hold”."],
      c: ["key","Two small classes, and then on your own: empty, circle, twice, deep, remembered totals."], on: ["client"], o: {"mem":{"l":"Whose child?","c":["“the size of a folder, please”","two classes with size()","then empty, circle, twice, deep"],"hl":[2]}},
      f: [["client","mem","good","two classes with size()"]], note: "Composite: many, combines · Decorator: one, adds", m: ["“the size of a folder, please”","two classes with size()","then empty, circle, twice, deep"],
      table: [["Question","Short answer"],["Empty group?","decide per operation; all([]) is True"],["Circle?","check in add(), seen set for data from outside"],["In two places?","no tree; move, refuse, or count by key"],["Very deep?","a stack of your own"],["Called often?","remember, and clear all the way up"]] },
    { tag: "RECAP", n: "In short", h: "What do you take with you?", 
      p: ["One thing and a group of things answer the same method, and the question “one or many?” is gone from the program. Going down it is distributed, coming back it is combined. The pattern itself is six lines. The work lies in the rules of the tree: no circles, one parent or a set of those seen, a sensible answer for “empty”, and a stack of your own for great depth.",
          "Now “send it to operations” is one call, and everybody is told once. Next somebody wants each message to be noted in a log, some to be sent again after an error, and a few to be encrypted. None of this belongs in `Person`, and none in `Group`. What you need is something that looks like a receiver, contains exactly *one* receiver, and adds a little before or after it. That is half a step from here: a group with a single member, and a wish of its own."],
      c: ["key","The same method for one and for many. Distribute, combine, and keep the tree a tree."], on: ["component"], o: {"mem":{"l":"In short","c":["operations.send(text)","person or group, nobody asks","each person once"],"hl":[2]}},
      f: [["component","mem","good","person or group, nobody asks"]], note: "leaf: do it · group: pass it on and combine", m: ["operations.send(text)","person or group, nobody asks","each person once"],
      table: [["Aspect","Answer"],["Interface","what makes sense for both; add() only on the group"],["Walk","yield from; own stack if deep"],["Rules","no circle, one parent, or a seen set"],["Choice","new sorts: methods · new operations: match"],["Library","TestSuite, ExceptionGroup, Element, ast, widgets"]] },
  ],
  code: { title: 'PYTHON', name: "main.py", src: `import sys
from dataclasses import dataclass, field

class Person:
    def __init__(self, name): self.name, self.inbox = name, []
    def send(self, text): self.inbox.append(text)
    def count(self): return 1
    def people(self): yield self
    def groups(self): return iter(())
    def lines(self, level=0): yield "  " * level + self.name

class Group:
    def __init__(self, name, *members):
        self.name, self._members = name, []
        for m in members: self.add(m)
    def add(self, m):
        if any(g is self for g in m.groups()): raise ValueError(f"circle: {self.name} is already inside {m.name}")
        self._members.append(m)
    def send(self, text):
        for m in self._members: m.send(text)              # no question after the class
    def count(self): return sum(m.count() for m in self._members)
    def people(self):
        for m in self._members: yield from m.people()
    def groups(self):
        yield self
        for m in self._members: yield from m.groups()
    def lines(self, level=0):
        yield "  " * level + f"{self.name} ({self.count()})"
        for m in self._members: yield from m.lines(level + 1)

ada, bo, cem, dee, eli = map(Person, ["Ada", "Bo", "Cem", "Dee", "Eli"])
standby = Group("standby", dee, eli)
ops = Group("operations", ada, bo, Group("night shift", cem, standby))
ops.send("disk full")
print("\\n".join(ops.lines())); print("all told:", all(p.inbox == ["disk full"] for p in ops.people()))
print("first with an E:", next(p.name for p in ops.people() if p.name[0] == "E"))

# ---- empty, twice, circle
empty = Group("empty")
print("empty:", empty.count(), "· all confirmed?", all(p.inbox for p in empty.people()), "· longest name:", max((len(p.name) for p in empty.people()), default=0))
standby.add(ada)                                          # allowed for teams, but it is no tree any more
print("sum:", ops.count(), "· different people:", len({id(p): p for p in ops.people()}))
try: standby.add(ops)
except ValueError as e: print("ValueError:", e)

# ---- very deep: recursion against a stack of our own
@dataclass(eq=False)
class Node:
    value: int; kids: list = field(default_factory=list)
def deep(n): return n.value + sum(deep(k) for k in n.kids)
def walk(root):
    todo = [root]
    while todo:
        n = todo.pop(); yield n; todo += reversed(n.kids)
root = last = Node(1)
for _ in range(sys.getrecursionlimit() * 3): last.kids.append(new := Node(1)); last = new
try: deep(root)
except RecursionError: print("recursion: RecursionError")
print("own stack:", sum(n.value for n in walk(root)) == sys.getrecursionlimit() * 3 + 1)
while root.kids: root = root.kids.pop()                   # take the chain apart piece by piece`, out: `operations (5)
  Ada
  Bo
  night shift (3)
    Cem
    standby (2)
      Dee
      Eli
all told: True
first with an E: Eli
empty: 0 · all confirmed? True · longest name: 0
sum: 6 · different people: 5
ValueError: circle: standby is already inside operations
recursion: RecursionError
own stack: True
` },
  codes: [{ title: 'PYTHON', name: "trees.py", src: `# Data plus functions, a rule per box, a tree from rows, and two trees of the library
import unittest
from dataclasses import dataclass
from decimal import Decimal

@dataclass(frozen=True)
class Item: name: str; cost: Decimal
@dataclass(frozen=True)
class Box: name: str; off: Decimal; inside: tuple

def price(x):
    match x:
        case Item(cost=c): return c
        case Box(off=off, inside=parts): return sum(map(price, parts), Decimal(0)) * (1 - off)
def explain(x, level=0):                                  # a new operation: no class is opened
    yield f"{'  ' * level}{x.name}: {price(x):.2f}"
    for part in getattr(x, "inside", ()): yield from explain(part, level + 1)
small = Box("small box", Decimal("0.5"), (Item("tea", Decimal(40)), Item("cup", Decimal(60))))
print("\\n".join(explain(Box("gift box", Decimal("0.1"), (Item("book", Decimal(100)), small)))))

rows = [(1, None, "all"), (2, 1, "ops"), (3, 2, "night"), (4, 5, "x"), (5, 4, "y"), (6, 99, "lost")]
children = {}
for id, parent, name in rows: children.setdefault(parent, []).append(id)   # one pass, one query
def reachable(id): return 1 + sum(map(reachable, children.get(id, [])))
n = sum(map(reachable, children[None]))
print("rows:", len(rows), "· reachable:", n, "· circle or lost:", len(rows) - n)

class T(unittest.TestCase):
    def test_a(self): pass
    def test_b(self): pass
suite = unittest.TestSuite([T("test_a"), unittest.TestSuite([T("test_a"), T("test_b")])])
print("tests:", T("test_a").countTestCases(), suite.countTestCases())
group = ExceptionGroup("all", [ValueError("a"), ExceptionGroup("inner", [ValueError("b"), OSError("c")])])
match_, rest = group.split(ValueError)
print(match_.exceptions); print(rest.exceptions)
loop = []; loop.append(loop); print("a list inside itself:", loop)`, out: `gift box: 135.00
  book: 100.00
  small box: 50.00
    tea: 40.00
    cup: 60.00
rows: 6 · reachable: 3 · circle or lost: 3
tests: 1 3
(ValueError('a'), ExceptionGroup('inner', [ValueError('b')]))
(ExceptionGroup('inner', [OSError('c')]),)
a list inside itself: [[...]]
` }],
  quiz: [["What does `Group.count()` do?",["It returns len(members)","It adds up the count() of its members","It asks with isinstance for each member"],1,"A member that is a group knows its own number."],["“Have all confirmed?” for an empty group: what does `all(...)` say?",["False","True","ValueError"],1,"all of nothing is True. Decide yourself what that should mean."],["New operations are added all the time, the sorts of node never change. What fits?",["Methods in each class","Plain data and functions with match","A deeper class tree"],1,"One function per operation, and no class is opened."]],
  cheat: ["Leaf and group have the same method. The leaf does it, the group passes it on and combines.","`def count(self): return sum(m.count() for m in self.members)`","Empty group: `sum` 0, `max(…, default=…)`, and `all([])` is `True`.","`add()` belongs only on the group (safe form).","Walk: `yield from m.people()`. Deep: `todo = [root]`, `pop()`, `+= reversed(…)`.","No circles: check in `add()`. In two places it is no tree: `seen` set, count by key.","New sorts of node: methods. New operations: dataclasses and `match`.","Library: `TestSuite`, `ExceptionGroup`, `Element`, `ast`. Decorator has one child, Composite many."],
}),
/* == end dp-composite == */
/* == dp-decorator == */
'dp-decorator': lesson({
  min: 36,
  learn: ["Add optional abilities as shells instead of subclasses","Follow a call through several shells, in and back out","Choose the order on purpose: retry, log, cache, permission","See @ as the same idea, applied when a function is defined","Avoid the traps: lost names, generators and async, self-calls, endless caches","Recognise the pattern in io, middleware and functools"],
  met: ["Input", "Operation", "Result"],
  boxes: [["client","Client","user","calls send()"],["component","Interface","layers","what all of them can do"],["concrete","Core","bell","does the real work"],["decorator","Shell","shield","same interface, holds one"],["cdec","Stack","grid","log, retry, encrypt"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Three wishes", h: "Log it, repeat it, encrypt it. Where does that go?", 
      p: ["`Person.send(text)` sends a message. Now there are three wishes: note each message in a log, try again after an error, encrypt the confidential ones. Not for everybody, though. The night shift wants repeating, the lawyers want encryption, and the auditors want all three. With subclasses you write `LoggedPerson`, `RetryPerson`, `LoggedRetryPerson` … three wishes make **eight** combinations, four make sixteen, and for `Group` the whole thing starts anew.",
          "The other way is switches: `Person(log=True, retry=3, encrypt=False)`. Then there is a single class, and its `send` is a tangle of five `if`s, in which everybody who wants something new has to work. And who tests the sixteen cases? The three wishes have nothing to do with a person at all. They concern what happens **around** sending, before it, after it, and when it fails."],
      c: ["warn","Optional abilities as subclasses give 2ⁿ classes, and as switches one class that everybody has to open."], bad: ["concrete"], o: {"mem":{"l":"Three wishes","c":["log · retry · encrypt","subclasses: 8 · switches: one tangle","and for Group again"],"hl":[2]}},
      f: [["concrete","mem","bad","subclasses: 8 · switches: one tangle"]], note: "class LoggedRetryEncryptedPerson(...)   # one of eight", m: ["log · retry · encrypt","subclasses: 8 · switches: one tangle","and for Group again"] },
    { tag: "SOLUTION", n: "A shell", h: "What has the same shape and adds a little?", 
      p: ["An object that *is* a receiver and *holds* a receiver. `Logged(ada)` has the method `send`, notes the text, and calls `ada.send`. Whoever gets it cannot see a difference and does not have to. And since a shell is a receiver itself, another one fits around it: `Logged(Retry(ada))`. Three wishes are three small classes, and the combinations arise where you need them, by nesting, even from a settings file while the program is running.",
          "Every shell has one job and can be tested alone with a fake inside. `Person` remains as it was on the first day. The shells also work around a `Group` and around a channel, as they only need `send`. The book calls this **Decorator**. Compare it with a present: paper around it, a ribbon around that, and one more bag. Each layer knows only what lies directly inside, and the present knows nothing of it."],
      c: ["key","The same interface outside and inside. One ability per shell, and the combination is made by nesting."], on: ["decorator"], o: {"mem":{"l":"A shell","c":["Logged(Retry(Encrypted(ada)))","every shell has send()","3 classes, 8 combinations"],"hl":[2]}},
      f: [["decorator","mem","good","every shell has send()"]], note: "class Logged: def send(self, text): log.append(text); return self.inner.send(text)", m: ["Logged(Retry(Encrypted(ada)))","every shell has send()","3 classes, 8 combinations"], hub: [["java","dp-decorator"]] },
    { tag: "THEORY", n: "In and back out", h: "What can a shell do with a call?", 
      p: ["Four things. **Before**: look at the arguments or change them, such as encrypting the text. **After**: look at the result or change it, such as measuring the time. **Around**: a `try` about the inner call, to catch an error and call again. And **instead**: not to call inside at all, because the answer is already known or not allowed. The call runs from the outside inwards, arrives at the core, and the results come back the other way round.",
          "From this follows something that is often confused. In `A(B(core))` the *before* part of A is the first to run, and its *after* part is the last. So when writing, encryption comes after compression, and when reading decryption comes before decompression, without your having to do anything for it. A shell must **return** the result of the inner call. The forgotten `return` is the most frequent fault of all: everything runs, and the caller gets `None`."],
      c: ["key","Before, after, around, or instead. Inwards from the outside, back in reverse, and never forget the return."], on: ["cdec"], o: {"mem":{"l":"In and back out","c":["A(B(core)).send(x)","A before → B before → core → B after → A after","the first in is the last out"],"hl":[2]}},
      f: [["cdec","mem","good","A before → B before → core → B after → A after"]], note: "def send(self, text): … ; result = self.inner.send(text); … ; return result", m: ["A(B(core)).send(x)","A before → B before → core → B after → A after","the first in is the last out"] },
    { tag: "THEORY", n: "Order is meaning", h: "Log outside or retry outside?", 
      p: ["Take a receiver that fails twice and then works. `Logged(Retry(ada))` writes **one** line: from outside there was one sending, and it succeeded. `Retry(Logged(ada))` writes **three** lines, one for each attempt. Neither is wrong. In the first you see what the customer experienced, in the second what the provider did. The two words changed places, and the log tells another story. So the order is not a question of taste, it is a statement.",
          "There is a good way to decide: read the stack from outside as a sentence. “Log the repeated sending.” “Repeat the logged sending.” It also helps with time limits. `Timeout(Retry(x))` means five seconds *altogether*, `Retry(Timeout(x))` five seconds *for each attempt*, and with three attempts that is fifteen. Write the meaning as a comment beside the stack, and a test that fails if somebody exchanges the two. Without it a tidy colleague will do so some day."],
      c: ["key","Read the stack as a sentence from outside. Exchange two shells, and it says something else."], on: ["cdec"], o: {"mem":{"l":"Order is meaning","c":["fails twice, then works","Logged(Retry) · Retry(Logged)","1 line · 3 lines"],"hl":[2]}},
      f: [["cdec","mem","good","Logged(Retry) · Retry(Logged)"]], note: "Timeout(Retry(x))  # 5 s in all        Retry(Timeout(x))  # 5 s per attempt", m: ["fails twice, then works","Logged(Retry) · Retry(Logged)","1 line · 3 lines"] },
    { tag: "PROBLEM", n: "The expensive order", h: "How does one customer see the invoice of another?", 
      p: ["By a cache that lies outside the permission check. `Cached(Allowed(invoices))`: Ada asks for invoice 7, she may see it, and the cache remembers the answer. Then Bo asks for invoice 7. The cache knows the answer and gives it back, and the question “may he?” lies **inside**, so nobody asks it. No error, no log, and every test with a single user is green. The other way round, `Allowed(Cached(invoices))`, each request is checked first.",
          "If the answer itself depends on the person, then even that is not enough, and the person must be part of the key of the cache. The same attention is needed for a second pair: first compress, then encrypt. Encrypted data looks like chance, and there is nothing left to compress; the other order costs computing time and saves nothing. Whenever a shell can answer **instead** of the inner one, ask what it has just skipped."],
      c: ["warn","A cache skips everything that lies inside it. So the permission check has to lie outside."], bad: ["cdec"], o: {"mem":{"l":"The expensive order","c":["Cached(Allowed(x))","Ada asks, then Bo","Bo gets Ada's answer, unchecked"],"hl":[2]}},
      f: [["cdec","mem","bad","Ada asks, then Bo"]], note: "Allowed(Cached(x))   # checked first, each time", m: ["Cached(Allowed(x))","Ada asks, then Bo","Bo gets Ada's answer, unchecked"] },
    { tag: "THEORY", n: "The sign @", h: "Is `@retry` the same pattern?", 
      p: ["Yes, with functions instead of objects and at another moment. `@retry` above `def fetch` means no more than `fetch = retry(fetch)`, right after the definition. The interface is “can be called with these arguments”, the shell is a function that holds another one, and several are stacked: the one nearest to `def` lies innermost. So everything about order is true here as well, with `@logged` above `@retry` as the outer one.",
          "The difference is the **time**. The sign works when the file is read, once, and for everybody. You cannot have `fetch` with and without repetition, and a test gets the decorated one. With objects you decide when you put them together, in `main()` or from the settings, for each one separately. So use `@` for what always belongs to a function, such as a route or a fixture. For things that depend on the environment, wrap objects, or call the decorator yourself: `safe_fetch = retry(fetch)`."],
      c: ["key","@d means f = d(f) at definition. For choices at run time wrap objects, or call d(f) yourself."], on: ["decorator"], o: {"mem":{"l":"The sign @","c":["@logged @retry def fetch()","fetch = logged(retry(fetch))","fixed when the file is read"],"hl":[2]}},
      f: [["decorator","mem","good","fetch = logged(retry(fetch))"]], note: "safe_fetch = retry(times=3)(fetch)   # both exist side by side", m: ["@logged @retry def fetch()","fetch = logged(retry(fetch))","fixed when the file is read"] },
    { tag: "SOLUTION", n: "Written properly", h: "What does a good function decorator look like?", 
      p: ["Three layers, if it has arguments of its own: `retry(times)` returns `deco`, `deco(fn)` returns `wrapper`, and `wrapper(*args, **kwargs)` does the work. `functools.wraps(fn)` copies name, docstring and annotations on to the wrapper and keeps the original in `__wrapped__`. Without it every function in the traceback and in the documentation is called `wrapper`, and frameworks that read the signature, such as pytest or FastAPI, find nothing useful.",
          "Two more habits. Catch precisely: a `retry` with `except Exception` also repeats a typing error three times, and hides it. And only repeat what may be repeated, since a payment after a lost answer would otherwise be made twice. For the type checker there is `ParamSpec`: `def retry[**P, R](fn: Callable[P, R]) -> Callable[P, R]` says that the shell takes exactly the same arguments. That is the sentence “same interface”, written in types."],
      c: ["key","wraps, *args and **kwargs, the return, and a narrow except. In types: Callable[P, R] in and out."], on: ["decorator"], o: {"mem":{"l":"Written properly","c":["retry(3) → deco(fn) → wrapper(*args)","functools.wraps(fn)","name, docs and signature remain"],"hl":[2]}},
      f: [["decorator","mem","good","functools.wraps(fn)"]], note: "def retry[**P, R](fn: Callable[P, R]) -> Callable[P, R]: …", m: ["retry(3) → deco(fn) → wrapper(*args)","functools.wraps(fn)","name, docs and signature remain"] },
    { tag: "PROBLEM", n: "It measures nothing", h: "Why does `@timed` say 0.00 ms for a slow function?", 
      p: ["Because the function has not started yet. If `fn` contains a `yield`, then `fn()` only creates a generator and returns at once. If it is `async def`, you get a coroutine, and it also runs only later, with `await`. The shell has measured the *creation*. With `@retry` it is worse: the error comes when the caller is already iterating or waiting, long after the `try` has been left. The decorator is there, and protects nothing. Nobody notices until the first bad day.",
          "So a decorator for coroutines needs a wrapper that is `async def` itself and writes `await fn(…)` inside. For generators it has to contain `yield from fn(…)`. If one should do for both, look when decorating: `inspect.iscoroutinefunction(fn)` and `inspect.isgeneratorfunction(fn)`, and return the matching wrapper. Libraries such as tenacity do exactly this. For your own, it is fair to raise a `TypeError` for the sort you do not support, for that is noticed on the first day."],
      c: ["warn","Calling an async or generator function only creates it. The shell has to await or yield from inside the try."], bad: ["decorator"], o: {"mem":{"l":"It measures nothing","c":["@timed on a generator","fn() returns at once","0 ms, and the work comes later"],"hl":[2]}},
      f: [["decorator","mem","bad","fn() returns at once"]], note: "async def wrapper(*a, **k): try: return await fn(*a, **k) …", m: ["@timed on a generator","fn() returns at once","0 ms, and the work comes later"] },
    { tag: "PROBLEM", n: "The core knows nothing", h: "Why was this call not logged?", 
      p: ["`Logged(mailer)` notes every `send`. But `mailer.send_all(texts)` writes nothing, though it calls `send` for each text. The reason is the word `self`. Inside the core `self` is the core, not the shell, and it cannot know that somebody has wrapped it. Its own calls go directly to its own methods, past all the shells. With a subclass it would be different, since there `self` is the whole object; this is a real difference between wrapping and inheriting.",
          "The same lies behind two other surprises. `isinstance(Logged(ada), Person)` is `False`, and `Logged(ada) == ada` as well, so a receiver wrapped and unwrapped is in a set twice. And whoever still holds the naked `ada` goes past the shell with every call. So wrap in *one* place, in `main()`, and give out only the wrapped one. For the self-calls, move `send_all` out of the core, so that it calls through the shell."],
      c: ["warn","Calls within the core go past the shells, as self is the core. Identity and isinstance do not go through either."], bad: ["concrete"], o: {"mem":{"l":"The core knows nothing","c":["Logged(mailer).send_all(3 texts)","self.send inside the core","0 lines in the log"],"hl":[2]}},
      f: [["concrete","mem","bad","self.send inside the core"]], note: "def send_all(self, texts): for t in texts: self.send(t)   # self = core", m: ["Logged(mailer).send_all(3 texts)","self.send inside the core","0 lines in the log"] },
    { tag: "TRADE-OFF", n: "Thirty methods, seven shells", h: "When does it get too much?", 
      p: ["If the interface is large, each shell has to pass on thirty methods in order to change one. `__getattr__` takes this work off you, with the limits that you know from Adapter: special methods do not go through. Here one more is added. **Setting** an attribute does not go through at all: `shell.name = \"x\"` writes on the shell, and the core keeps its old name. A small interface is the better answer. With one or two methods the pattern is a joy, with thirty it is a burden.",
          "And with seven shells a traceback has seven more levels, in which nothing of interest happens. Ask whether it has to be a shell. A fixed order that everybody needs in the same way is simply a function with seven lines: check, look in the cache, call, log. Something the core must decide itself, a price rule for instance, belongs inside as a parameter. Shells pay if the parts are really combined *differently*, or if you may not touch the core."],
      c: ["key","A small interface, few shells, really different combinations. Otherwise a plain function is easier to read."], on: ["decorator"], o: {"mem":{"l":"Thirty methods, seven shells","c":["always the same seven shells","one function with seven lines","easier to read and to debug"],"hl":[2]}},
      f: [["decorator","mem","good","one function with seven lines"]], note: "shell.name = \"x\"   # lands on the shell, not on the core", m: ["always the same seven shells","one function with seven lines","easier to read and to debug"] },
    { tag: "PROBLEM", n: "A memory in the shell", h: "What does `@cache` above a method hold on to?", 
      p: ["Everything. `functools.cache` has no limit, and with a key from outside, such as a customer number, it grows until the server runs out of memory. So use `lru_cache(maxsize=…)`. Above a **method** there is a second effect: `self` is part of the key. So the cache, which hangs on the class, holds every object that ever called the method, and none of them is ever cleared away. For a value that belongs to one object, `functools.cached_property` is the right tool, since it stores it in the object itself.",
          "And arguments must be hashable, or a `TypeError` comes. The result, on the other hand, is **shared**. If the function returns a list and a caller appends something to it, then from now on everybody gets the longer list. The same goes for a shell around an object: whatever it remembers is common to all who use it. Counters and time windows are often meant that way, but user data never is."],
      c: ["warn","cache without a limit grows for ever, above a method it keeps every self alive, and results are shared."], bad: ["cdec"], o: {"mem":{"l":"A memory in the shell","c":["@cache def total(self)","the key contains self","no order is ever cleared away"],"hl":[2]}},
      f: [["cdec","mem","bad","the key contains self"]], note: "@functools.cached_property def total(self): …   # stored in the object", m: ["@cache def total(self)","the key contains self","no order is ever cleared away"] },
    { tag: "CASE", n: "Three layers in open()", h: "What do you get from `open(\"a.txt\")`?", 
      p: ["Three objects inside each other. Innermost is a `FileIO`, which asks the operating system for bytes. Around it a `BufferedReader` that fetches 8 KB or more at a time, so that not every small `read` becomes a system call. Around this a `TextIOWrapper` that makes text from bytes. `f.buffer` and `f.buffer.raw` lead you inwards. Since buffer and raw stream share methods such as `read`, this is the pattern from the book; the outermost one changes bytes to text, and so it is an Adapter too. In real programs the patterns touch.",
          "The gain is the combination. `gzip.open(path, \"rt\")` puts a `GzipFile` in between, and `csv.reader` on top notices nothing. A progress bar for an upload is a shell with one method: `read(n)` calls the inner one, adds the length, and returns the data. You hand it to a library that has never heard of progress bars, and it works, since it asks for `read` and nothing else."],
      c: ["key","open() returns shells: FileIO, BufferedReader, TextIOWrapper. Your own fits in if it can read()."], on: ["concrete"], o: {"mem":{"l":"Three layers in open()","c":["TextIOWrapper(BufferedReader(FileIO))","f.buffer.raw","text ← blocks ← bytes"],"hl":[2]}},
      f: [["concrete","mem","good","f.buffer.raw"]], note: "class Progress: def read(self, n=-1): data = self.inner.read(n); self.done += len(data); return data", m: ["TextIOWrapper(BufferedReader(FileIO))","f.buffer.raw","text ← blocks ← bytes"] },
    { tag: "CASE", n: "Around the whole app", h: "What is middleware?", 
      p: ["The pattern around a whole web application. The application is something you can call: a request goes in, a response comes out. Middleware takes an application and returns one: session, permission, compression, time measurement, error page. In Django you write the list `MIDDLEWARE`, and the first is the outermost. With Starlette and FastAPI, `add_middleware` puts each new one *outside* the earlier ones, so the one added last sees the request first. That is an old source of mistakes when moving from one to the other.",
          "Here “instead” becomes the normal case. If nobody is logged in, the layer answers with 401, and the application is not called at all. For this reason some call it *Chain of Responsibility*. Both are right: built like a decorator, with the right to end the chain. And note who must be outermost: whatever must also see the errors of the others, that is the error page, the trace number and the measurement. What lies outside it is not caught."],
      c: ["key","Middleware = a shell around the app. It may answer itself. What must see all errors lies outermost."], on: ["cdec"], o: {"mem":{"l":"Around the whole app","c":["request → time → errors → permission → app","401 without calling the app","back out the same way"],"hl":[2]}},
      f: [["cdec","mem","good","401 without calling the app"]], note: "def middleware(app): def wrapped(req): … return app(req) …; return wrapped", m: ["request → time → errors → permission → app","401 without calling the app","back out the same way"] },
    { tag: "INTERVIEW", n: "Skin or guts", h: "How do you explain it, and compared with what?", 
      p: ["Start with the sentence “the same interface outside and inside, and one ability added”, and draw three boxes inside each other. Then clear up the double meaning, since they wait for it: the pattern wraps objects at run time, the sign `@` wraps functions at definition, and it is the same idea. Then the order, with the example of cache and permission. That is what shows experience, as everybody knows the definition.",
          "The comparisons. **Proxy** has the same picture, but it decides *whether and when* the real object is used, and it often creates it itself; a decorator gets it and adds something. **Strategy** exchanges the guts, Decorator the skin: if the core has to know about it, it is a strategy. **Composite** has many children, Decorator one. **Inheritance** fixes the combination when writing. And if you are asked for disadvantages: identity, self-calls, long tracebacks, and that one layer cannot easily be taken out of the middle."],
      c: ["key","Same interface, one ability. Then the order with cache and permission, and the honest disadvantages."], on: ["client"], o: {"mem":{"l":"Skin or guts","c":["“Decorator or Proxy?”","adds something · decides about access","same picture, other purpose"],"hl":[2]}},
      f: [["client","mem","good","adds something · decides about access"]], note: "skin: Decorator · guts: Strategy · door: Proxy · many: Composite", m: ["“Decorator or Proxy?”","adds something · decides about access","same picture, other purpose"],
      table: [["Pattern","Holds","Purpose"],["Decorator","one, handed in","add an ability, stackable"],["Proxy","one, often created by itself","decide about access"],["Strategy","a rule that the core calls","exchange the inside"],["Composite","many","pass on and combine"],["Subclass","nothing","fixed when writing"]] },
    { tag: "RECAP", n: "In short", h: "What do you take with you?", 
      p: ["A shell has the interface of what it holds, adds one ability, and passes on the rest. Three wishes are three classes, or three functions with `@`. Read the stack as a sentence, as its order decides what is logged, how often is tried, and who sees whose data. And remember that the core knows nothing of its shells: its own calls go past them.",
          "The notification system can do everything now: kinds, channels, groups, shells. For a new colleague it looks like this: choose a kind, build a channel, wrap it in three shells in the right order, resolve the group, collect the errors. Five classes and eleven lines to say “disk full”. All parts are good, and together they are too much for somebody who only wants to send a warning. What is missing is a door, one function that knows the way for the normal case."],
      c: ["key","One ability per shell, the order on purpose, and nobody inside knows about it."], on: ["component"], o: {"mem":{"l":"In short","c":["Logged(Retry(Encrypted(ada)))","the same send() everywhere","wishes combined freely"],"hl":[2]}},
      f: [["component","mem","good","the same send() everywhere"]], note: "before · after · around · instead", m: ["Logged(Retry(Encrypted(ada)))","the same send() everywhere","wishes combined freely"],
      table: [["Aspect","Answer"],["Structure","same interface, holds exactly one"],["Order","read from outside as a sentence; permission outside the cache"],["@","f = d(f), at definition, with functools.wraps"],["Traps","no return, async and generators, self-calls, endless cache"],["Seen in","open(), middleware, functools, tenacity"]] },
  ],
  code: { title: 'PYTHON', name: "main.py", src: `import functools, inspect

class Person:
    def __init__(self, name, fails=0): self.name, self.fails, self.inbox = name, fails, []
    def send(self, text):
        if self.fails: self.fails -= 1; raise ConnectionError("no answer")
        self.inbox.append(text); return "ok"
    def send_all(self, texts): return [self.send(t) for t in texts]     # self is the core

class Shell:                                              # passes everything on
    def __init__(self, inner): self.inner = inner
    def send(self, text): return self.inner.send(text)
    def __getattr__(self, name):
        if name == "inner": raise AttributeError(name)
        return getattr(self.inner, name)
class Logged(Shell):
    def __init__(self, inner, lines): super().__init__(inner); self.lines = lines
    def send(self, text):
        try: result = super().send(text)
        except ConnectionError as e: self.lines.append(f"failed: {e}"); raise
        self.lines.append(f"sent: {text}"); return result
class Retry(Shell):
    def __init__(self, inner, times=3): super().__init__(inner); self.times = times
    def send(self, text):
        for attempt in range(1, self.times + 1):
            try: return super().send(text)
            except ConnectionError:
                if attempt == self.times: raise
class Secret(Shell):                                      # a toy, not real encryption
    def send(self, text): return super().send(text[::-1])

# ---- the order tells a different story
a, b = [], []
print(Logged(Retry(Person("Ada", fails=2)), a).send("disk full"), a)
print(Retry(Logged(Person("Ada", fails=2), b)).send("disk full"), b)
c = []; ada = Person("Ada"); Logged(Secret(ada), c).send("abc"); print("log:", c, "· arrived:", ada.inbox)

# ---- the core knows nothing of its shell
lines = []; shell = Logged(ada, lines); shell.send_all(["1", "2"])
print("lines after send_all:", lines, "·", isinstance(shell, Person), shell == ada)
shell.name = "Zoe"; print("shell:", shell.name, "· core:", ada.name)

# ---- a cache outside the permission check
class Invoices:
    def get(self, user, n): return f"invoice {n}"
class Allowed:
    def __init__(self, inner): self.inner = inner
    def get(self, user, n): return self.inner.get(user, n) if user == "ada" else "403"
class Cached:
    def __init__(self, inner): self.inner, self.known = inner, {}
    def get(self, user, n):
        if n not in self.known: self.known[n] = self.inner.get(user, n)
        return self.known[n]
for stack in (Cached(Allowed(Invoices())), Allowed(Cached(Invoices()))):
    print(type(stack).__name__, "outside:", stack.get("ada", 7), "·", stack.get("bo", 7))

# ---- the same with @, and the trap with generators
def traced(log):
    def deco(fn):
        if inspect.isgeneratorfunction(fn):
            @functools.wraps(fn)
            def wrapper(*args, **kw):
                log.append("start")
                try: return (yield from fn(*args, **kw))
                finally: log.append("end")
        else:
            @functools.wraps(fn)
            def wrapper(*args, **kw):
                log.append("start")
                try: return fn(*args, **kw)
                finally: log.append("end")
        return wrapper
    return deco
def naive(fn):
    def wrapper(*args, **kw):
        log.append("start"); result = fn(*args, **kw); log.append("end"); return result
    return wrapper
def rows():
    """All rows."""
    log.append("work"); yield 1
log = []; list(naive(rows)()); print("naive: ", log, naive(rows).__name__)
log = []; good = traced(log)(rows); list(good()); print("proper:", log, good.__name__, good.__wrapped__ is rows)`, out: `ok ['sent: disk full']
ok ['failed: no answer', 'failed: no answer', 'sent: disk full']
log: ['sent: abc'] · arrived: ['cba']
lines after send_all: [] · False False
shell: Zoe · core: Ada
Cached outside: invoice 7 · invoice 7
Allowed outside: invoice 7 · 403
naive:  ['start', 'end', 'work'] wrapper
proper: ['start', 'work', 'end'] rows True
` },
  codes: [{ title: 'PYTHON', name: "layers.py", src: `# Shells in io, middleware, and what a cache holds on to
import functools, gc, gzip, io, tempfile, os, weakref

with tempfile.TemporaryDirectory() as d:
    path = os.path.join(d, "a.txt")
    with open(path, "w", encoding="utf-8") as f: f.write("hi\\n")
    with open(path, encoding="utf-8") as f: print(" → ".join(type(x).__name__ for x in (f, f.buffer, f.buffer.raw)))

class Progress:
    def __init__(self, inner): self.inner, self.done = inner, 0
    def read(self, n=-1): data = self.inner.read(n); self.done += len(data); return data
packed = io.BytesIO(gzip.compress(b"order,total\\n" * 1000)); p = Progress(packed)
text = gzip.GzipFile(fileobj=p).read()                    # gzip has never heard of progress bars
print("read through the shell:", p.done == len(packed.getvalue()), "· unpacked:", len(text))

def errors(app):
    def wrapped(req):
        try: return app(req)
        except Exception as e: return f"500 {type(e).__name__}"
    return wrapped
def login(app): return lambda req: app(req) if "user" in req else "401"
calls = []
def app(req): calls.append(req["user"]); return f"200 {10 // req.get('n', 1)}"
stack = errors(login(app))
print(stack({}), "·", stack({"user": "ada", "n": 2}), "·", stack({"user": "bo", "n": 0}), "· the app was called for", calls)

class Order:
    @functools.cache
    def total(self): return 1
    @functools.cached_property
    def tax(self): return 2
def survives(use):
    o = Order(); use(o); ref = weakref.ref(o); del o; gc.collect(); return ref() is not None
print("kept alive by @cache:", survives(lambda o: o.total()), "· by cached_property:", survives(lambda o: o.tax))
@functools.cache
def names(): return ["Ada"]
names().append("oops"); print("a shared result:", names())`, out: `TextIOWrapper → BufferedReader → FileIO
read through the shell: True · unpacked: 12000
401 · 200 5 · 500 ZeroDivisionError · the app was called for ['ada', 'bo']
kept alive by @cache: True · by cached_property: False
a shared result: ['Ada', 'oops']
` }],
  quiz: [["A receiver fails twice and then works. How many lines does `Retry(Logged(x))` write?",["One","Three","None"],1,"The log lies inside and sees every attempt."],["Where must the permission check be, seen from the cache?",["Inside","Outside","It does not matter"],1,"A cache skips everything that lies inside it."],["`@timed` above a generator function shows 0 ms. Why?",["The clock is not precise enough","Calling it only creates the generator; the work comes later","Generators are always fast"],1,"The wrapper has to contain yield from."]],
  cheat: ["Shell = same interface + holds exactly one + one ability more.","Before, after, around, instead. Always `return` the inner result.","Order as a sentence: `Logged(Retry(x))` 1 line, `Retry(Logged(x))` one per attempt.","Permission outside the cache. Compress first, then encrypt.","`@d` is `f = d(f)` at definition. Use `functools.wraps`, `*args, **kwargs`, a narrow `except`.","async: `await` inside the wrapper. Generators: `yield from`. Otherwise it protects nothing.","Self-calls of the core go past the shell; `isinstance` and `==` do not see through.","`@cache` above a method keeps every `self` alive: `cached_property`. Results are shared."],
}),
/* == end dp-decorator == */
/* == dp-facade == */
'dp-facade': lesson({
  min: 33,
  learn: ["Give the normal case one simple call, and leave the parts reachable","Build the door as a function, a class or a package with __all__","Clean up when a step in the middle fails, and order the steps for it","Keep foreign types and errors from coming out at the door","Notice when a door turns into an object that can do everything","Judge the doors of the library: what they hide, and what that costs"],
  met: ["Input", "Operation", "Result"],
  boxes: [["client","Client","user","wants one thing"],["facade","Facade","key","warn(to, text)"],["inv","Kinds and groups","bell","what, and for whom"],["pay","Channels","route","mail, SMS, chat"],["ship","Shells","shield","retry, log"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Eleven lines", h: "What must everybody know to say “disk full”?", 
      p: ["The notification system is finished, and it is good: kinds, channels, groups, shells. Now somebody in the storage team wants to send a warning. They need an SMS channel and a mail channel, a `Fallback` from both, `Retry` around it and `Logged` around that, in this order; they have to look up the group, go through its people without duplicates, and collect errors. Eleven lines, and they copy them from another file. By now they stand in seven places.",
          "In one of them, `Retry` is missing. In another the order is wrong, and the log is silent about failures. Nobody has made a stupid mistake. Each of the seven had to know five classes and how they belong together, although they wanted only one thing. And if the SMS provider changes its constructor, seven files change. Good parts alone do not make a good tool; it is like being handed an engine when you wanted to drive."],
      c: ["warn","If everybody has to put the parts together themselves, the recipe is copied, and with it the mistakes."], bad: ["client"], o: {"mem":{"l":"Eleven lines","c":["7 callers × 5 classes","11 copied lines each","in one of them Retry is missing"],"hl":[2]}},
      f: [["client","mem","bad","11 copied lines each"]], note: "ch = Logged(Retry(Fallback(Sms(key), Mail(host))), log); for p in unique(groups[\"ops\"]): …", m: ["7 callers × 5 classes","11 copied lines each","in one of them Retry is missing"] },
    { tag: "SOLUTION", n: "A door", h: "What does the normal case look like?", 
      p: ["`warn(\"ops\", \"disk full\")`. One function, in the language of the one who calls it. Behind it stand the eleven lines, once, in the right order, written by somebody who knows the parts. This is **Facade**, and it is probably the simplest of all the patterns: a simple entrance to a complicated inside. It has no structure that one would have to draw. The book shows a class; in Python a function is usually enough.",
          "What makes it valuable is the **direction**. The callers know the door, and the door knows the parts. But the parts know nothing of the door; `Retry` does not notice whether it is used by `warn` or by a test. So you can rebuild everything behind the door, another provider, a new order, a queue, and the seven places stay as they are. And there is a place now for the question “how is this done correctly here?”. The answer is the code of the function."],
      c: ["key","One call in the caller's words, and the recipe stands behind it, once. The parts know nothing of the door."], on: ["facade"], o: {"mem":{"l":"A door","c":["warn(\"ops\", \"disk full\")","the eleven lines, once","kinds, channels, shells, groups"],"hl":[2]}},
      f: [["facade","mem","good","the eleven lines, once"]], note: "def warn(to, text): for p in people(to): _alarm.send(p, \"WARNING \" + text)", m: ["warn(\"ops\", \"disk full\")","the eleven lines, once","kinds, channels, shells, groups"], hub: [["java","dp-facade"]] },
    { tag: "CONCEPT", n: "A door, not a wall", h: "And if somebody needs something special?", 
      p: ["Then they go past it. The auditors need encrypted mail without SMS, a case which occurs once in the company. They take the parts and build it themselves, and that is all right, since a facade does not lock anything up. It makes the frequent easy and leaves the rare **possible**. The typical mistake is to pull each special case into the door, until it is as complicated as what lies behind it.",
          "Good libraries have several floors. `subprocess.run([\"git\", \"status\"])` is the top one and is enough nearly always. Underneath is `Popen`, if you want to read while the program is running. Both are documented, and you can go down one floor without leaving the building. Plan it like this from the beginning: the door for ninety per cent, the parts well named and reachable for the rest. Then nobody has to persuade you to add a parameter, and nobody copies your code either."],
      c: ["key","The frequent case easy, the rare case possible. Do not pull every special case into the door."], on: ["facade"], o: {"mem":{"l":"A door, not a wall","c":["90 %: warn(…) · 10 %: the parts","both documented","nobody needs a 15th parameter"],"hl":[2]}},
      f: [["facade","mem","good","both documented"]], note: "subprocess.run(…)  →  subprocess.Popen(…)  →  os.posix_spawn(…)", m: ["90 %: warn(…) · 10 %: the parts","both documented","nobody needs a 15th parameter"] },
    { tag: "THEORY", n: "What may be asked", h: "Which parameters does a good door have?", 
      p: ["The ones that the **caller** can decide. Who shall get it, and what is the text: only they know that. How many attempts, which provider, how long to wait: that they do not know, and if you ask them they will guess. So such things get a good default inside or come from the settings. For each parameter ask: “Could the person who calls this give a sensible answer?” If not, it does not belong in the signature.",
          "Then the wishes come. `warn(…, retries=5)`, `warn(…, channel=\"mail\")`, `warn(…, silent=True, log=False, dry_run=True)`. Each is small, and after two years there are fourteen. A parameter that changes *what* the function does, mostly a `bool`, is usually a second function in disguise; `remind(…)` beside `warn(…)` is clearer than `warn(…, urgent=False)`. And make them keyword-only with `*`, so that you may add and reorder later without breaking anybody."],
      c: ["key","Ask only what the caller can know. A flag that changes the meaning is a second function."], on: ["facade"], o: {"mem":{"l":"What may be asked","c":["warn(to, text)","retries? provider? timeout?","a default inside, or the settings"],"hl":[2]}},
      f: [["facade","mem","good","retries? provider? timeout?"]], note: "def warn(to, text, *, link=None): …      def remind(to, text): …", m: ["warn(to, text)","retries? provider? timeout?","a default inside, or the settings"] },
    { tag: "SOLUTION", n: "A package as a door", h: "How does Python build facades without a class?", 
      p: ["With a package. Inside there are `_channels.py`, `_shells.py`, `_groups.py`, and in the `__init__.py` stand two lines: `from ._api import warn, remind` and `__all__ = [\"warn\", \"remind\"]`. Whoever writes `from notify import warn` does not see how many files there are. You may split them, rename them, merge them, and as long as the names in `__init__` remain, nobody notices. The underscore in the file names says: at your own risk.",
          "This works for the reader as well, who opens `__init__.py` and sees in ten lines what the package can do. Two things to mind. Everything imported there is loaded by **everybody**, so a heavy library for the rare case makes each start slow; import it in the function, or from Python 3.15 on with `lazy import`. And your own inner modules should import each other directly, `from ._channels import Sms`, and not through the front door, or else you get a circular import."],
      c: ["key","__init__.py with a few names and __all__ is the door. Inner files have an underscore and may change."], on: ["facade"], o: {"mem":{"l":"A package as a door","c":["from notify import warn","notify/__init__.py","_channels, _shells, _groups"],"hl":[2]}},
      f: [["facade","mem","good","notify/__init__.py"]], note: "from ._api import warn, remind; __all__ = [\"warn\", \"remind\"]", m: ["from notify import warn","notify/__init__.py","_channels, _shells, _groups"] },
    { tag: "THEORY", n: "Who brings the parts?", h: "Where does `warn` get its channel from?", 
      p: ["There are two good answers, and they can be combined. A class `Notifier(channel, groups)` gets the parts **handed in**; `main()` builds it once, and a test passes a fake channel. This is the clean way, and the class has one method per wish. But for a little script it is tiresome to build an object first. So many libraries put a ready object beside it and offer its methods as functions of the module.",
          "That is how `random` does it. `random.random()` and `random.choice()` belong to a hidden object of the class `random.Random`, and whoever needs an independent sequence creates their own. `logging.info` uses the root logger in the same way. It is comfortable, and it is a singleton with all you know about that: everybody shares its state, and `random.seed(1)` somewhere changes the numbers everywhere. So offer the function for convenience and the class for everything serious, and let the function be one line that calls the class."],
      c: ["key","A class with parts handed in, and at most a thin function beside it with a ready default object."], on: ["pay"], o: {"mem":{"l":"Who brings the parts?","c":["Notifier(channel, groups).warn(…)","warn = _default.warn","tests use the class"],"hl":[2]}},
      f: [["pay","mem","good","warn = _default.warn"]], note: "random.choice  is a method of a hidden random.Random()", m: ["Notifier(channel, groups).warn(…)","warn = _default.warn","tests use the class"] },
    { tag: "PROBLEM", n: "In the middle", h: "What if step three of five fails?", 
      p: ["Look at another door, `place_order`. It reserves the goods, charges the card, books the parcel, and sends a mail. Now the card is refused. The goods are still reserved, and for a customer who has paid nothing, they lie blocked in the store. When each caller did the steps alone, nobody had thought of this. The door is the right place for it, because it is the only one that knows what has already happened: it must **undo** the steps before.",
          "Inside one database a transaction does this for you, and all or nothing takes place. But a card provider and a parcel service do not take part in your transaction. There you need a counter-step for every step, in reverse order: release, refund, cancel. In Python `contextlib.ExitStack` fits well. After each successful step you push its counter-step; if an error comes, they run from the last to the first, and at the end `pop_all()` says “all is well, forget them”."],
      c: ["warn","The door knows what has already happened. So undoing, in reverse order, is its job."], bad: ["facade"], o: {"mem":{"l":"In the middle","c":["reserve ✓ · charge ✗","release the reservation","OrderFailed, and the store is right"],"hl":[2]}},
      f: [["facade","mem","bad","release the reservation"]], note: "with ExitStack() as undo: …; undo.callback(stock.release, rid); …; undo.pop_all()", m: ["reserve ✓ · charge ✗","release the reservation","OrderFailed, and the store is right"] },
    { tag: "THEORY", n: "Cannot be undone", h: "And what if there is no way back?", 
      p: ["A mail that has been sent stays sent. So the order of the steps is no accident. First come the checks that change nothing, then what is easy to undo, then what is hard to undo, and last what cannot be undone. Reserve, charge, book, mail. If the mail fails at the end, the order is valid nevertheless, and you do not cancel it for that; the error is noted, and the mail is tried again later. Not every failure is a reason to go back.",
          "One case remains that no `except` catches: the computer goes down between charging and booking. Then nobody runs the counter-steps. For this you write down **before** each step what you are about to do, in the same database as the order, and a second process looks for orders that have got stuck. It is called an *outbox* or a *saga* and has lessons of its own. Here it is enough that you can name the limit: a door in one process can clean up after errors, but not after its own death."],
      c: ["key","First check, then the reversible, last the irreversible. After a crash only what was written down helps."], on: ["ship"], o: {"mem":{"l":"Cannot be undone","c":["check → reserve → charge → book → mail","easy to undo … impossible","a failing mail does not cancel the order"],"hl":[2]}},
      f: [["ship","mem","good","easy to undo … impossible"]], note: "except MailError: later.append(mail)   # the order is valid all the same", m: ["check → reserve → charge → book → mail","easy to undo … impossible","a failing mail does not cancel the order"] },
    { tag: "PROBLEM", n: "What comes out", h: "Why do the callers still depend on the SMS library?", 
      p: ["Because `warn` returns its answer object. The door looks simple, but somebody writes `warn(…).provider_response.status_code`, and the library you wanted to hide is in the middle of the storage team's code. The same happens with errors: if `twilio.TwilioError` comes out, then the callers must import it in order to catch it. So a facade has to translate at its border, like an adapter. Results are your own small types, such as `Report(sent=5, failed=[\"Bo\"])`, and errors are your own too.",
          "Decide as well what an error *is*. If four of five people have been reached, should `warn` raise? With an exception the caller knows nothing of the four, without one they perhaps overlook the one. A result with both, and an exception only if **nobody** was reached, is a good answer. And it must be in the docstring, for this is precisely the sort of thing that no caller can guess from outside."],
      c: ["warn","Foreign result objects and foreign errors that come out at the door bring the coupling back."], bad: ["client"], o: {"mem":{"l":"What comes out","c":["returns the response of the SMS library","Report(sent, failed)","callers know your words only"],"hl":[2]}},
      f: [["client","mem","bad","Report(sent, failed)"]], note: "@dataclass class Report: sent: int; failed: list[str]", m: ["returns the response of the SMS library","Report(sent, failed)","callers know your words only"] },
    { tag: "TRADE-OFF", n: "The door that can do everything", h: "How does `ShopManager` come about?", 
      p: ["One method at a time. The door was a success, so refunds were added, then the monthly report, the newsletter, the import. After three years there are sixty methods and a constructor with eighteen parts, and every test must build all eighteen. Everybody changes the same file, and it is the place where all merge conflicts happen. Such a thing is called a *god object*, and it began as a facade.",
          "The remedy is to build doors by **wish**, not by system: `Checkout`, `Refunds`, `Reports`, each with one to three methods and only the parts that it needs. You see the right cut at the constructor, for if two methods use completely different parts, they do not belong together. Watch for the second decay too: rules. “From 50 euros on delivery is free” does not belong in the door but in the order, or else it holds only for those who come through this one. The door **conducts**, it does not play."],
      c: ["warn","Cut doors by what somebody wants to do. Eighteen parts in the constructor are several doors in one."], bad: ["facade"], o: {"mem":{"l":"The door that can do everything","c":["ShopManager: 60 methods, 18 parts","Checkout · Refunds · Reports","2–4 parts each"],"hl":[2]}},
      f: [["facade","mem","bad","Checkout · Refunds · Reports"]], note: "class Checkout: def __init__(self, stock, payments, parcels): …", m: ["ShopManager: 60 methods, 18 parts","Checkout · Refunds · Reports","2–4 parts each"] },
    { tag: "PROBLEM", n: "Two ways in", h: "What if half of the program goes past it?", 
      p: ["Earlier it said that the door is not a wall. That is true as long as it only makes things **easier**. But `place_order` also guarantees something: no charge without a reservation, a counter-step for everything. If the import job calls `payments.charge()` directly, since that is shorter, this does not hold any more, and nobody sees it. Then you have a rule that is valid sometimes, and that is worse than none, since everybody relies on it.",
          "So distinguish. A door for *convenience* may be passed by. A door that *protects* something must be the only one. Python cannot forbid it, but you can make it visible: a leading underscore on the inner modules, no export, and a check in the pipeline that refuses an import of `shop._payments` from outside; tools such as import-linter do this, and a test with `ast` of ten lines does too. And ask the one who goes past it why. Often the door lacks something that many need."],
      c: ["warn","If the door guarantees something, there may be no second entrance. Check the imports automatically."], bad: ["inv"], o: {"mem":{"l":"Two ways in","c":["place_order() · payments.charge() directly","the guarantee holds only sometimes","close the side door"],"hl":[2]}},
      f: [["inv","mem","bad","the guarantee holds only sometimes"]], note: "# test: nobody outside shop/ imports shop._payments", m: ["place_order() · payments.charge() directly","the guarantee holds only sometimes","close the side door"] },
    { tag: "CASE", n: "Doors of the library", h: "What do `requests.get` and friends hide?", 
      p: ["`subprocess.run` starts, waits, collects the output, and cleans up, even when the time is over. `shutil.copytree` walks, creates, copies. `json.dumps` keeps a ready encoder and uses it if you have no special wishes. `textwrap.fill` builds a `TextWrapper`, and `asyncio.run` creates a loop, runs, cancels what is left, and closes it. With each of them you can see the two floors: the function for one line, and the class for everything more.",
          "Every door also hides something that may **cost** you. `requests.get` opens a session at each call and throws it away again, with the connection in it. A hundred calls to the same server are a hundred handshakes; with `requests.Session()` it is one. `pandas.read_csv` guesses the types of the columns, and it guesses post codes as numbers, without their leading zero. So use the doors gladly, and when something is slow or odd, know which floor lies underneath."],
      c: ["key","run, copytree, dumps, fill, asyncio.run: a function above, a class below. Know what the door hides."], on: ["pay"], o: {"mem":{"l":"Doors of the library","c":["requests.get() × 100","100 sessions, 100 handshakes","Session(): one connection"],"hl":[2]}},
      f: [["pay","mem","good","100 sessions, 100 handshakes"]], note: "with requests.Session() as s: for u in urls: s.get(u)", m: ["requests.get() × 100","100 sessions, 100 handshakes","Session(): one connection"] },
    { tag: "CASE", n: "Web, command, night job", h: "Who else calls `place_order`?", 
      p: ["The web page, an administrator at the command line, and a job that works off orders at night. If the steps stand in the web route, the other two cannot use them, or they copy them. So there is a layer with one function per thing that the program can do, often called *service layer* or *use cases*. The route reads the request, calls `place_order(…)`, and makes a response of the result, and these are five lines. The other two do the same with their input and their output.",
          "This layer is a row of facades, and it is the natural place for what holds *per wish*: where the transaction begins and ends, who is allowed to do it, and what is noted in the log. Keep it free of everything that comes from outside, no `request` and no `HTTPException` in it. You recognise whether it has succeeded by a simple test: can you place an order in the Python prompt, without a server? If so, every test is easy as well."],
      c: ["key","One function per thing the program can do. Web, command line and jobs are thin and call the same one."], on: ["client"], o: {"mem":{"l":"Web, command, night job","c":["route · command · job","place_order(…)","one transaction, one set of rules"],"hl":[2]}},
      f: [["client","mem","good","place_order(…)"]], note: "def route(req): r = place_order(**parse(req)); return to_json(r)", m: ["route · command · job","place_order(…)","one transaction, one set of rules"] },
    { tag: "INTERVIEW", n: "Simple, not stupid", h: "What do they want to hear about Facade?", 
      p: ["Since the pattern is so simple, they ask about the edges. “What is the difference from **Adapter**?” Adapter fits something into an interface that *is there already*, while Facade invents a new and simpler one. “From **Mediator**?” There the parts know the one in the middle and talk to each other through it; a facade is unknown to its parts, and the calls go in one direction only. “From **Proxy**?” That has the same interface as the one object behind it.",
          "Then give an example with substance: “`place_order` was in three places, in one of them the refund was missing. We made one function of it, with counter-steps and our own errors.” And name the dangers by yourself: that it grows to an object that can do everything, that rules move in, that foreign types come out, and that a method which only passes its arguments on makes nothing simpler. If a door does not save the caller any knowledge, leave it out."],
      c: ["key","Facade: new and simpler, one direction, parts unaware. And the danger is growth."], on: ["facade"], o: {"mem":{"l":"Simple, not stupid","c":["Adapter? Mediator? Proxy?","existing interface · both directions · same interface","Facade: new, one-way, many parts"],"hl":[2]}},
      f: [["facade","mem","good","existing interface · both directions · same interface"]], note: "a method that only passes on its arguments is no door", m: ["Adapter? Mediator? Proxy?","existing interface · both directions · same interface","Facade: new, one-way, many parts"],
      table: [["Pattern","Interface","Who knows whom"],["Facade","new, simpler, for many parts","the door knows the parts, not the reverse"],["Adapter","an existing one is fulfilled","the adapter knows one part"],["Mediator","messages between parts","the parts know the one in the middle"],["Proxy","the same as the one object","the proxy knows the object"]] },
    { tag: "RECAP", n: "In short", h: "What do you take with you?", 
      p: ["A facade takes knowledge off the caller. It asks only what they can know, does the steps in the right order, cleans up when one fails, and gives back your own types. Behind it everything stays reachable and may be rebuilt. In Python it is a function or a package with a short `__init__`. Cut doors by wishes, keep the rules in the objects behind, and do not let it grow to eighteen parts.",
          "`warn` is now used everywhere, and on the first of the month also the command “a receipt for all”. That makes a million messages, held in memory until they are sent. Each one contains its receiver, and also its template, its sender, its logo and its footer, a few kilobytes that are the same a million times. The program is correct, and it needs four gigabytes. How much of an object really belongs to it alone? This is what the next pattern asks."],
      c: ["key","One wish, one call, in the caller's words. Everything else is the door's job."], on: ["client"], o: {"mem":{"l":"In short","c":["seven places","one call each","the recipe stands once"],"hl":[2]}},
      f: [["client","mem","good","one call each"]], note: "order of steps · undo · own types · own errors", m: ["seven places","one call each","the recipe stands once"],
      table: [["Question","Answer"],["Parameters?","only what the caller can know"],["A step fails?","counter-steps in reverse, the irreversible last"],["What comes out?","your own types and errors"],["May it be passed by?","yes for convenience, no if it guarantees something"],["How large?","per wish, with 2–4 parts"]] },
  ],
  code: { title: 'PYTHON', name: "main.py", src: `from dataclasses import dataclass, field

# ---- the parts: good, and too many for somebody who only wants to warn
class Sms:
    down = {"Bo", "Zed"}
    def deliver(self, to, text):
        if to in self.down: raise OSError("no network")
        return f"sms {to}"
class Mail:
    def deliver(self, to, text):
        if to == "Zed": raise OSError("no address")
        return f"mail {to}"
class Fallback:
    def __init__(self, *channels): self.channels = channels
    def deliver(self, to, text):
        for c in self.channels:
            try: return c.deliver(to, text)
            except OSError as e: last = e
        raise last
GROUPS = {"ops": ["Ada", "Bo", "night", "Zed"], "night": ["Cem", "Ada"], "ghosts": ["Zed"]}

# ---- the door: own words, own result, own error
class NobodyReached(Exception): pass
@dataclass
class Report: sent: int = 0; failed: list = field(default_factory=list)

class Notifier:
    def __init__(self, channel, groups): self._channel, self._groups = channel, groups
    def _people(self, to, seen):
        if to not in self._groups: seen.setdefault(to)
        else:
            for m in self._groups[to]: self._people(m, seen)
        return seen
    def warn(self, to, text):
        """Warn a person or a group. Raises NobodyReached only if not a single one was reached."""
        report = Report()
        for person in self._people(to, {}):
            try: self._channel.deliver(person, "WARNING " + text); report.sent += 1
            except OSError: report.failed.append(person)
        if not report.sent: raise NobodyReached(to)
        return report
warn = Notifier(Fallback(Sms(), Mail()), GROUPS).warn     # the comfortable form, one line

print(warn("ops", "disk full"))
try: warn("ghosts", "disk full")
except NobodyReached as e: print("NobodyReached:", e)
class Fake:
    def __init__(self): self.sent = []
    def deliver(self, to, text): self.sent.append((to, text))
fake = Fake(); Notifier(fake, {"all": ["Ada", "Bo"]}).warn("all", "test"); print(fake.sent)`, out: `Report(sent=3, failed=['Zed'])
NobodyReached: ghosts
[('Ada', 'WARNING test'), ('Bo', 'WARNING test')]
` },
  codes: [{ title: 'PYTHON', name: "order.py", src: `# Steps, counter-steps in reverse order, and the irreversible one last
from contextlib import ExitStack
import json, random, textwrap

class Refused(Exception): pass
class OrderFailed(Exception): pass
class Part:
    def __init__(self, log, fails=()): self.log, self.fails = log, fails
    def do(self, step):
        if step in self.fails: raise Refused(step)
        self.log.append(step)
    def undo(self, step): self.log.append("undo " + step)

def place_order(parts, later):
    try:
        with ExitStack() as undo:
            for step in ("reserve", "charge", "book"):
                parts.do(step); undo.callback(parts.undo, step)
            undo.pop_all()                                # all is well: forget the counter-steps
    except Refused as e: raise OrderFailed(f"{e} was refused") from e
    try: parts.do("mail")
    except Refused: later.append("mail")                  # the order is valid all the same
    return "ordered"

for fails in ((), ("charge",), ("book",), ("mail",)):
    log, later = [], []
    try: result = place_order(Part(log, fails), later)
    except OrderFailed as e: result = f"OrderFailed: {e}"
    print(result, log, "later:", later)

# ---- doors of the library, and the floor below
print("random.random belongs to a", type(random.random.__self__).__name__)
mine = random.Random(1); random.seed(1); print("own sequence, same seed:", mine.random() == random.random())
print(textwrap.fill("a b c d", 3).splitlines() == textwrap.TextWrapper(width=3).wrap("a b c d"))
print(json.dumps([1]) == json.JSONEncoder().encode([1]))`, out: `ordered ['reserve', 'charge', 'book', 'mail'] later: []
OrderFailed: charge was refused ['reserve', 'undo reserve'] later: []
OrderFailed: book was refused ['reserve', 'charge', 'undo charge', 'undo reserve'] later: []
ordered ['reserve', 'charge', 'book'] later: ['mail']
random.random belongs to a Random
own sequence, same seed: True
True
True
` }, { title: 'PYTHON', name: "side_door.py", src: `# A test that finds imports past the door
import ast
FILES = {"shop/_api.py": "from shop._payments import charge",
         "jobs/night.py": "import csv\\nfrom shop._payments import charge",
         "web/route.py": "from shop import place_order"}
def past_the_door(path, source):
    if path.startswith("shop/"): return                   # inside the house everybody may
    for node in ast.walk(ast.parse(source)):
        names = [node.module or ""] if isinstance(node, ast.ImportFrom) else [a.name for a in node.names] if isinstance(node, ast.Import) else []
        for name in names:
            if name.startswith("shop._"): yield f"{path}:{node.lineno} {name}"
print([hit for path, source in FILES.items() for hit in past_the_door(path, source)])`, out: `['jobs/night.py:2 shop._payments']
` }],
  quiz: [["Which parameter does NOT belong in `warn(to, text, …)`?",["Who shall get it","What the text is","How many seconds to wait between two attempts"],2,"The caller cannot sensibly decide that. It needs a good default."],["Reserve, charge, book, mail: why does the mail come last?",["It is the slowest","It cannot be undone","It is the least important"],1,"First what is easy to undo, last what cannot be undone."],["`requests.get` in a loop of 100 calls to one server is slow. Why?",["The function is written in Python","Each call opens a new session and a new connection","It waits between the calls"],1,"Use requests.Session() for that."]],
  cheat: ["Facade: a new, simple entrance to several parts. The parts know nothing of it.","Parameters: only what the caller can know. A `bool` that changes the meaning is a second function.","Python: a function, or a package with a short `__init__.py`, `__all__` and `_inner` files.","Parts are handed in to the class, and at most a thin function with a default object beside it (`random`).","A step fails: counter-steps in reverse (`ExitStack`, `pop_all()`). The irreversible one last.","Out come your own types and errors, never those of the library.","Cut by wish (`Checkout`, `Refunds`). 60 methods and 18 parts = god object. No business rules inside.","Passing by is fine for convenience, but not if the door guarantees something."],
}),
/* == end dp-facade == */
/* == dp-flyweight == */
'dp-flyweight': lesson({
  min: 32,
  learn: ["Separate what an object shares with others from what is its own","Hand out shared objects through a dict or a cached function","Make shared objects unchangeable, and say what happens otherwise","Choose keys with care, and let unused entries go","Shrink the own part: slots, arrays, codes","Measure first, and ask whether all of it must be in memory at once"],
  met: ["Input", "Operation", "Result"],
  boxes: [["client","Client","user","needs a million"],["factory","Factory","gear","get(key)"],["pool","Pool","grid","one per key"],["fly","Shared part","layers","unchangeable"],["context","Own part","chip","receiver, number"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Four gigabytes", h: "A million messages, and what is in them?", 
      p: ["On the first of the month every customer gets a receipt. The program creates a million `Message` objects and sends them one after the other. Each has a receiver and a sum. And each has its template, the logo and the footer, loaded afresh from the file whenever a message is created. Two small things that are different each time, and four kilobytes that are the same each time. That makes four gigabytes, and the server has two.",
          "Nobody did anything silly here. An object should be complete, that is what one learns, and with a hundred messages nobody would ever have noticed. It is the **number** that turns a harmless habit into a fault. Look at the objects side by side and ask what would change if the template lay there only once. For the messages nothing at all: they only read it. So a million of them can read the same one."],
      c: ["warn","If very many objects each carry their own copy of the same thing, the number makes a problem of it."], bad: ["context"], o: {"mem":{"l":"Four gigabytes","c":["to, sum: 100 bytes","template, logo, footer: 4 KB","× 1,000,000 = 4 GB"],"hl":[2]}},
      f: [["context","mem","bad","template, logo, footer: 4 KB"]], note: "Message(to=\"Ada\", total=12, template=load(\"receipt.html\"), logo=load(\"logo.png\"))", m: ["to, sum: 100 bytes","template, logo, footer: 4 KB","× 1,000,000 = 4 GB"] },
    { tag: "CONCEPT", n: "Whose is it?", h: "How do you divide an object?", 
      p: ["With one question for each field: **does it belong to this object alone, or is it the same for many?** Receiver and sum belong to the message. Template, logo and footer belong to the *kind* of message, and of these there are perhaps five. So you build two things from one: a small `Message` with its receiver, its sum and a reference, and a `Design` with the heavy parts. Five designs, a million small messages, and each points to one of the five.",
          "This is **Flyweight**. The book calls the shared part *intrinsic* and the own part *extrinsic*, words that one confuses for ever; “shared” and “own” do just as well. In boxing, flyweight is the lightest class, and the name means the small objects that you can suddenly afford in great number. A reference takes eight bytes. Instead of four kilobytes each message now carries eight bytes for its design."],
      c: ["key","Shared: the same for many, stored once. Own: different each time, small. In between there is a reference."], on: ["fly"], o: {"mem":{"l":"Whose is it?","c":["1,000,000 messages","a reference, 8 bytes","5 designs of 4 KB"],"hl":[2]}},
      f: [["fly","mem","good","a reference, 8 bytes"]], note: "Message(to, total, design)        Design(template, logo, footer)", m: ["1,000,000 messages","a reference, 8 bytes","5 designs of 4 KB"], hub: [["java","dp-flyweight"]] },
    { tag: "SOLUTION", n: "Handed out", h: "How do you make sure there are only five?", 
      p: ["By nobody calling `Design(…)` directly. There is one function, `design(kind)`. It looks into a dict: if the kind is there, it returns the object that exists, otherwise it creates one and notes it. Whoever asks twice gets the same object twice. In Python this needs no class of its own, since `@functools.cache` above a function is exactly that: a dict with a door. At the second call the function does not even run, so the file is read five times and not a million.",
          "The weak point is the side door. If somebody writes `Design(load(…))` by hand, it works, and only the memory grows again. No test fails. So give the class an underscore, or explain in the docstring which way is meant. And do not confuse this with Singleton. There it is “one for the whole program”, here it is “one **per key**”. The reason is a different one as well: not uniqueness, but weight."],
      c: ["key","A dict from key to object, or @cache above the function that creates. All get their objects from there."], on: ["factory"], o: {"mem":{"l":"Handed out","c":["design(\"receipt\") a million times","found in the dict 999,999 times","loaded once"],"hl":[2]}},
      f: [["factory","mem","good","found in the dict 999,999 times"]], note: "@functools.cache def design(kind: str) -> Design: return Design(load(kind + \".html\"), …)", m: ["design(\"receipt\") a million times","found in the dict 999,999 times","loaded once"] },
    { tag: "THEORY", n: "What an object weighs", h: "Where does the memory go in Python?", 
      p: ["More into the packaging than into the content. An integer takes 28 bytes, a short text about 45, an empty list 56. An ordinary object has a head, and to that comes what it stores its attributes in. With `sys.getsizeof` you see just one object, **without** the things it refers to. A `Message` appears to be tiny, although a whole template hangs on it; and for two messages with the same template nobody tells you that it counts only once.",
          "So measure the whole instead of adding up. `tracemalloc` notes every allocation: start it, build ten thousand objects, look at how much was added, divide. This takes five minutes and gives you a number per object. Multiply it by the number you expect, and you know whether there is a problem at all. Under a hundred thousand objects the answer is nearly always no, and then the right step is to go home."],
      c: ["key","getsizeof shows one object without its references. Measure with tracemalloc: build 10,000, divide, extrapolate."], on: ["context"], o: {"mem":{"l":"What an object weighs","c":["10,000 messages","tracemalloc before and after","bytes per message × expected number"],"hl":[2]}},
      f: [["context","mem","good","tracemalloc before and after"]], note: "tracemalloc.start(); xs = [make(i) for i in range(10_000)]; now, peak = tracemalloc.get_traced_memory()", m: ["10,000 messages","tracemalloc before and after","bytes per message × expected number"] },
    { tag: "PROBLEM", n: "Painted for all", h: "Ada wants her receipt in red. What happens?", 
      p: ["Somebody writes `msg.design.colour = \"red\"`, and a million receipts are red. What is shared is shared, and the line does not show that it reaches further than the one message. Worse, it depends on the time: those already sent are blue, those after it red. Such a fault is hard to find, because at the place where it shows, in Bo's receipt, nobody has changed anything.",
          "So the shared part must be **unchangeable**, and not by agreement but by construction. `@dataclass(frozen=True)` raises a `FrozenInstanceError` in the very line that wants to paint. But frozen concerns only the attributes: a list inside can still be extended, so use tuples, and `frozendict` instead of `dict`, which is built in since Python 3.15. And if Ada really should have red, then she gets another design, `design(\"receipt\", \"red\")` or `replace(d, colour=\"red\")`. Her reference changes, and the shared object does not."],
      c: ["warn","Whoever changes a shared object changes it for all. Make it frozen, with tuples inside."], bad: ["fly"], o: {"mem":{"l":"Painted for all","c":["msg.design.colour = \"red\"","a million receipts turn red","frozen: an error in this line"],"hl":[2]}},
      f: [["fly","mem","bad","a million receipts turn red"]], note: "@dataclass(frozen=True, slots=True) class Design: template: str; colour: str; tags: tuple[str, ...]", m: ["msg.design.colour = \"red\"","a million receipts turn red","frozen: an error in this line"] },
    { tag: "THEORY", n: "The key decides", h: "When are two of them “the same”?", 
      p: ["When the key is equal. So everything that makes a difference has to be in the key, and **nothing else**. If the colour is missing in it, Ada gets blue although she asked for red, because somebody else asked first. If something superfluous is in it, for instance the order number, then every request creates a new object, and the sharing has silently stopped. Count the entries from time to time: a hundred designs where you expect five mean a key that is too exact.",
          "Python has two traps of its own. `1`, `1.0` and `True` are equal and have the same hash, so in a dict they are **one** key, and a price of `1` may come back as `True`. And `\"Receipt\"` and `\"receipt\"` are two. So bring the key into a fixed form first: lower case, a tuple instead of a list, sorted options, an enum instead of a text. Do this *in front of* the cached function, as the cache sees what you hand to it, and not what you mean."],
      c: ["key","In the key belongs all that makes a difference, and nothing more. Normalise it first. 1 == 1.0 == True."], on: ["pool"], o: {"mem":{"l":"The key decides","c":["(\"Receipt\", \"red\") · (\"receipt\", \"red\")","two keys, two objects","lower() before the cache"],"hl":[2]}},
      f: [["pool","mem","good","two keys, two objects"]], note: "def design(kind, colour=\"blue\"): return _design(kind.lower(), colour)", m: ["(\"Receipt\", \"red\") · (\"receipt\", \"red\")","two keys, two objects","lower() before the cache"] },
    { tag: "PROBLEM", n: "The pool that never empties", h: "Who removes what nobody needs any more?", 
      p: ["Nobody, if it is an ordinary dict or `cache`. With five designs that does not matter. But if the key comes from outside, such as “one design per customer”, then the pool keeps an object for each customer who was ever there, and the thing that was to save memory fills it. `lru_cache(maxsize=1000)` limits the number. But it also throws out objects that are still in use, and the next request builds a **second** one beside it. For the memory that is bearable, though then you can no longer rely on “the same”.",
          "More precise is a `weakref.WeakValueDictionary`. It keeps an entry only as long as somebody else holds the object. When the last message with this design is gone, the entry goes as well. Two things to know: `str`, `int` and `tuple` cannot be referred to weakly, only instances of your own classes, and with `slots=True` you have to add `weakref_slot=True`. And keep the object in a variable, or else it is gone before you have used it."],
      c: ["key","Keys from outside need an end: lru_cache(maxsize) or a WeakValueDictionary that forgets what nobody holds."], bad: ["pool"], o: {"mem":{"l":"The pool that never empties","c":["last message with this design is gone","WeakValueDictionary","the entry disappears by itself"],"hl":[2]}},
      f: [["pool","mem","bad","WeakValueDictionary"]], note: "pool = weakref.WeakValueDictionary(); d = pool.get(k) or pool.setdefault(k, make(k))", m: ["last message with this design is gone","WeakValueDictionary","the entry disappears by itself"] },
    { tag: "CASE", n: "What Python shares", h: "Why is `a is b` sometimes true for numbers?", 
      p: ["Because CPython does the same itself. Small integers exist once, from −5 to 256, and every calculation with the result 7 gives the same 7. Python 3.15 has raised the limit to 1024. Here you can see what such a limit is: a detail of the implementation, on which nobody may build. Names in the source code and short texts that look like names are shared as well, and so are the empty tuple, `None`, and the members of an enum.",
          "From this comes a classic fault. `if status is 200` works in the test, as 200 is small, and `if order_id is 1000` worked on no earlier version and suddenly does on the new one. Two *equal* values need not be the same object, and whether they are depends on where they come from. So compare values with `==` and use `is` only for things that exist once by definition. For a literal Python warns you with a `SyntaxWarning`, and the warning is right."],
      c: ["warn","Python shares small numbers and many texts, but how many is its own business. Compare values with ==."], on: ["fly"], o: {"mem":{"l":"What Python shares","c":["int(\"256\") is int(\"256\")","the limit: 256, and 1024 in 3.15","never rely on it"],"hl":[2]}},
      f: [["fly","mem","good","the limit: 256, and 1024 in 3.15"]], note: "x == 200        # not: x is 200", m: ["int(\"256\") is int(\"256\")","the limit: 256, and 1024 in 3.15","never rely on it"] },
    { tag: "SOLUTION", n: "Texts from files", h: "Why do five million log lines need so many “ERROR”s?", 
      p: ["Since each line that is read makes new texts. The word `ERROR` in line 1 and the one in line 2 are equal, but they are two objects with about 45 bytes each. With `level`, `host` and `path` that is soon a gigabyte of repetition. `sys.intern(text)` is a ready-made flyweight factory for strings: it returns the one object for this content. One call for each field when reading, and five million references point to four words.",
          "With JSON there is a nice detail. The keys of the objects are shared by `json.loads` within one document by itself, the **values** are not. So intern those values that repeat often, such as country, status, type, and leave out those that are all different, such as names and numbers, as it costs time there and saves nothing. A dict of your own does it as well, `seen.setdefault(s, s)`, and it also works for tuples, dates and your own frozen objects, which `intern` does not accept."],
      c: ["key","sys.intern(s) gives the one copy of this text. For everything else: seen.setdefault(x, x)."], on: ["factory"], o: {"mem":{"l":"Texts from files","c":["5,000,000 lines, 4 levels","sys.intern(level)","4 texts and 5,000,000 references"],"hl":[2]}},
      f: [["factory","mem","good","sys.intern(level)"]], note: "seen = {}; share = lambda x: seen.setdefault(x, x)", m: ["5,000,000 lines, 4 levels","sys.intern(level)","4 texts and 5,000,000 references"] },
    { tag: "SOLUTION", n: "The other half", h: "And the own part, a million times?", 
      p: ["It is now the larger one, so make it small. First step: `slots=True` in the dataclass. Then an object has fixed places instead of a dict, and there is no room for attributes that somebody adds later. Second step: no objects any more but **columns**. A million sums as an `array(\"l\")` or a NumPy array are one block with eight bytes per number, without heads and without references. Message number 7 is then no object, but a position in several arrays.",
          "With this you give something up. There is no `msg.total` any more, and every line of code gets less pleasant. So create the object at the moment when you need it, `Message(to[i], total[i], designs[kind[i]])`, and let it go afterwards. That is the original idea of the book, by the way: the own part is not stored in the object at all, but handed in when calling, `design.render(to, total)`. The shared object does the work, and what is your own comes as an argument."],
      c: ["key","Own part: slots, then columns. Or do not store it at all, but pass it as an argument: design.render(to, total)."], on: ["context"], o: {"mem":{"l":"The other half","c":["a million objects · three arrays","heads and references · only numbers","the object is made when needed"],"hl":[2]}},
      f: [["context","mem","good","heads and references · only numbers"]], note: "design.render(to=\"Ada\", total=12)   # the own part comes as an argument", m: ["a million objects · three arrays","heads and references · only numbers","the object is made when needed"] },
    { tag: "CASE", n: "Codes instead of texts", h: "What does a database have to do with it?", 
      p: ["A table of orders with the column “country”, and it says “India” four million times. A good database designer makes a second table `countries` and writes only a number in the orders. This is the same idea, fifty years older, and is called *normalising*: what is the same for many stands once, and each row has a reference. The advantage is not only space. If a name changes, it changes in one place. Here sharing is even wanted when something changes.",
          "In pandas it is `astype(\"category\")`. The column then holds small numbers, and beside it lies a list of the different values. Columns with few different values often shrink to a tenth, and grouping gets faster, because numbers are compared instead of texts. File formats such as Parquet do it by themselves and call it *dictionary encoding*. And Docker shares layers between images: same content, same key, stored once, unchangeable. You see the three words again and again."],
      c: ["key","Foreign key, category, dictionary encoding, image layers: same content, one key, stored once."], on: ["pool"], o: {"mem":{"l":"Codes instead of texts","c":["4,000,000 × \"India\"","codes 0, 0, 1, 0 … + [\"India\", \"Nepal\"]","one byte per row"],"hl":[2]}},
      f: [["pool","mem","good","codes 0, 0, 1, 0 … + [\"India\", \"Nepal\"]"]], note: "df[\"country\"] = df[\"country\"].astype(\"category\")", m: ["4,000,000 × \"India\"","codes 0, 0, 1, 0 … + [\"India\", \"Nepal\"]","one byte per row"] },
    { tag: "TRADE-OFF", n: "Must it all be there?", h: "Is sharing the best solution at all?", 
      p: ["Look at the program once more. It creates a million messages and *then* sends them. Why actually in a list? If it makes one, sends it, and makes the next, then there is one message in memory. A **generator** instead of a list, and the problem is gone, with the copied templates and all. Sharing makes the objects smaller. Not keeping them at all is smaller still. So ask this first, before you divide classes.",
          "Flyweight pays if the objects really must be there **at the same time**: the trees on a map, the cells of a table in which one scrolls, a graph that is searched. And it has a price. The code is in two parts, each access goes through a reference, and everybody has to know that the shared part is taboo. With a thousand objects you buy a good deal of complexity and save four megabytes. Measure, and leave it if the number is not impressive."],
      c: ["key","First: must all be in memory at the same time? A generator often solves it without any pattern."], on: ["client"], o: {"mem":{"l":"Must it all be there?","c":["list of a million → generator","one message at a time","4 KB instead of 4 GB"],"hl":[2]}},
      f: [["client","mem","good","one message at a time"]], note: "for row in rows: send(Message(row.to, row.total, design(row.kind)))", m: ["list of a million → generator","one message at a time","4 KB instead of 4 GB"] },
    { tag: "INTERVIEW", n: "Five million records", h: "How does one ask about Flyweight?", 
      p: ["Rarely by name. Rather: “The process needs 12 GB, what do you do?” Then an order is worth gold. *First* measure, `tracemalloc` or a profiler, which type it is. *Second*, must it all be there at once? *Third*, what is repeated? Share it: `intern`, a cached function, codes. *Fourth*, shrink the own part: slots, arrays, a suitable library. Whoever begins with “I would use `__slots__`” has answered step four before step one.",
          "If they do ask for the pattern, then the two halves, the factory, and the word *unchangeable* with the reason. And the comparison: **Singleton** is one per class, for uniqueness; Flyweight is one per key, for memory, and changeable singletons are common, changeable flyweights are a fault. **Prototype** is the opposite, as it copies so that everybody has their own. **Object pool** is something else again: there objects are *lent* and given back, like connections, one user at a time."],
      c: ["key","Measure, stream, share, shrink, in this order. Flyweight: many use it at the same time, so unchangeable."], on: ["client"], o: {"mem":{"l":"Five million records","c":["“12 GB, what now?”","measure → all at once? → repeated? → smaller?","a plan, not a trick"],"hl":[2]}},
      f: [["client","mem","good","measure → all at once? → repeated? → smaller?"]], note: "Flyweight: shared by all at once · Object pool: lent to one at a time", m: ["“12 GB, what now?”","measure → all at once? → repeated? → smaller?","a plan, not a trick"],
      table: [["Pattern","How many","Why"],["Flyweight","one per key, unchangeable","memory"],["Singleton","one per class","uniqueness"],["Prototype","a copy for everybody","to be able to change it"],["Object pool","a few, lent and returned","expensive to create"]] },
    { tag: "RECAP", n: "In short", h: "What do you take with you?", 
      p: ["Divide the object: what is the same for many lies once, unchangeable, behind a function that hands it out by key. What is its own stays small, or comes as an argument. Mind the key, and mind that the pool does not grow for ever. Before all this stand two questions: have you measured, and must everything be in memory at once?",
          "The million receipts now run through with five designs. One thing is left. Each design loads its logo when it is created, from a server at the other end of the world, two seconds each time. And three of the five are not even used today. It would be good to have something that looks like the logo, can be passed around like the logo, and only fetches it when somebody really looks. Same interface, but somebody stands at the door. This is the last of the structural patterns."],
      c: ["key","Shared once and unchangeable, own part small. And first measure, and ask whether a generator will do."], on: ["fly"], o: {"mem":{"l":"In short","c":["1,000,000 messages","5 shared designs","4 GB become a few megabytes"],"hl":[2]}},
      f: [["fly","mem","good","5 shared designs"]], note: "one per key · frozen · handed out", m: ["1,000,000 messages","5 shared designs","4 GB become a few megabytes"],
      table: [["Question","Answer"],["What is shared?","all that is the same for many, unchangeable"],["Who creates it?","only the cached function"],["Key?","complete, normalised, nothing superfluous"],["Keys from outside?","maxsize or WeakValueDictionary"],["Before that?","measure; a generator instead of a list"]] },
  ],
  code: { title: 'PYTHON', name: "main.py", src: `import functools, sys, tracemalloc, weakref
from dataclasses import FrozenInstanceError, dataclass, replace

loads = []
def load(kind): loads.append(kind); return (kind + " ").encode() * 400   # a few KB

@dataclass(frozen=True, slots=True)
class Design: kind: str; colour: str; template: bytes
@functools.cache
def _design(kind, colour): return Design(kind, colour, load(kind))
def design(kind, colour="blue"): return _design(kind.lower(), colour)    # the key gets a fixed form
@dataclass(slots=True)
class Message: to: int; total: int; design: Design

KINDS = ["receipt", "Receipt", "reminder"]
msgs = [Message(i, i % 90, design(KINDS[i % 3])) for i in range(30_000)]
print("messages:", len(msgs), "· designs:", len({id(m.design) for m in msgs}), "· loaded:", loads)

# ---- measured, not guessed
def weight(make, n=2_000):
    tracemalloc.start(); keep = [make(i) for i in range(n)]
    used = tracemalloc.get_traced_memory()[0]; tracemalloc.stop(); return used / len(keep)
own = weight(lambda i: Message(i, 1, Design("receipt", "blue", load("receipt"))))
shared = weight(lambda i: Message(i, 1, design("receipt")))
print("sharing makes a message more than 20 times lighter:", own > 20 * shared)

# ---- unchangeable, and how Ada gets her red one
try: msgs[0].design.colour = "red"
except FrozenInstanceError as e: print("FrozenInstanceError:", e)
msgs[0].design = replace(msgs[0].design, colour="red")
print(msgs[0].design.colour, msgs[3].design.colour, "· same template:", msgs[0].design.template is msgs[3].design.template)

# ---- the key: 1, 1.0 and True are one
pool = {}
for key in (True, 1, 1.0): pool.setdefault(key, f"made for {key!r}")
print(pool)

# ---- a pool that forgets what nobody holds
@dataclass(frozen=True, slots=True, weakref_slot=True)
class Theme: customer: str
themes = weakref.WeakValueDictionary()
def theme(c):
    t = themes.get(c)
    if t is None: t = themes[c] = Theme(c)
    return t
a = theme("ada"); b = theme("ada"); theme("bo")           # nobody keeps bo's
print("same:", a is b, "· in the pool:", list(themes)); del a, b; print("afterwards:", len(themes))
try: themes["x"] = "a text"
except TypeError as e: print("TypeError:", e)`, out: `messages: 30000 · designs: 2 · loaded: ['receipt', 'reminder']
sharing makes a message more than 20 times lighter: True
FrozenInstanceError: cannot assign to field 'colour'
red blue · same template: True
{True: 'made for True'}
same: True · in the pool: ['ada']
afterwards: 0
TypeError: cannot create weak reference to 'str' object
` },
  codes: [{ title: 'PYTHON', name: "columns.py", src: `# Repeated texts, codes, columns, and the generator that makes it all unnecessary
import functools, json, sys
from array import array

doc = json.dumps([{"level": "ERROR", "n": i} for i in range(4)])
rows = json.loads(doc)
ids = lambda values: len({id(v) for v in values})
print("keys:", ids(k for r in rows for k in r if k == "level"), "object · values:", ids(r["level"] for r in rows), "objects")
for r in rows: r["level"] = sys.intern(r["level"])
print("after intern:", ids(r["level"] for r in rows))
seen = {}; share = lambda x: seen.setdefault(x, x)
points = [share((i % 2, 0)) for i in range(1000)]; print("tuples:", ids(points))

def encode(values):                                       # category, dictionary encoding, foreign key
    codes, known = array("B"), {}
    for v in values: codes.append(known.setdefault(v, len(known)))
    return codes, list(known)
codes, names = encode(["India", "India", "Nepal", "India"] * 1000)
print(codes[:4].tolist(), names, "· bytes per row:", codes.itemsize, "· back:", names[codes[2]])

numbers = list(range(10_000, 20_000)); column = array("l", numbers)
in_list = sys.getsizeof(numbers) + sum(map(sys.getsizeof, numbers))
print("the column is less than half the size of the list:", sys.getsizeof(column) * 2 < in_list)

alive = most = 0
class Message:
    def __init__(self, to):
        global alive, most
        self.to = to; alive += 1; most = max(most, alive)
    def __del__(self):
        global alive
        alive -= 1
def run(messages):
    global most
    most = alive
    for m in messages: pass
    del m
    return most
print("list:", run([Message(i) for i in range(500)]), "· generator:", run(Message(i) for i in range(500)) <= 2)`, out: `keys: 1 object · values: 4 objects
after intern: 1
tuples: 2
[0, 0, 1, 0] ['India', 'Nepal'] · bytes per row: 1 · back: Nepal
the column is less than half the size of the list: True
list: 500 · generator: True
` }],
  quiz: [["Which field belongs in the shared part of a message?",["The receiver","The template","The sum"],1,"It is the same for very many messages."],["Why must the shared part be unchangeable?",["So that it can be stored more quickly","Because a change would hit everybody who uses it","Because Python demands it for dict values"],1,"The one line does not show how far it reaches."],["A list with a million messages is created and then sent. What do you look at first?",["`__slots__`","Whether a generator would do, one message at a time","A metaclass"],1,"What is not kept needs no memory."]],
  cheat: ["Shared part (same for many, unchangeable) + own part (small) + a reference.","Factory: `@functools.cache def design(kind)`, or a dict. Nobody creates directly.","`@dataclass(frozen=True, slots=True)`, tuples inside. Another variant: `replace(...)`.","Key: complete, normalised. `1 == 1.0 == True` is one key.","Keys from outside: `lru_cache(maxsize)` or `WeakValueDictionary` (`weakref_slot=True`; not for str, int).","Texts: `sys.intern(s)`. Other things: `seen.setdefault(x, x)`.","Small ints are shared up to 256 (3.15: 1024): never `is` for values.","Order: measure (`tracemalloc`), stream, share, shrink (slots, `array`, category)."],
}),
/* == end dp-flyweight == */
/* == dp-proxy == */
'dp-proxy': lesson({
  min: 35,
  learn: ["Put a stand-in before an object that decides whether and when it is used","Load late: a stand-in, cached_property, and lazy import in 3.15","Check permissions so that a new method is closed and not open","Write one proxy for all methods, and know where the real object gets out","See the network behind an innocent call, and the N+1 queries","Recognise proxies in weakref, mock, ORMs and in front of servers"],
  met: ["Input", "Operation", "Result"],
  boxes: [["client","Client","user","looks at the logo"],["subject","Interface","layers","the same for both"],["proxy","Stand-in","shield","decides"],["real","Real object","server","heavy, far away or secret"],["cache","Remembered","lock","results, rules"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Nobody looks", h: "Why do two seconds pass for a logo that is not needed?", 
      p: ["`Design(\"reminder\")` loads its logo when it is created, from a server at the other end of the world. Five designs, ten seconds, at each start. Today only receipts are sent, and four of the five logos are never looked at. The simple answer is “then load later”. But where? Everywhere that `design.logo` is used you would have to ask `if design.logo is None: …`, and that is in nineteen places. One will be forgotten, and then a receipt goes out without a logo.",
          "The users of the logo do not want to know anything of this. They call `logo.width()` and `logo.bytes()`, and that is how it should stay. What you need is something that has the same methods as the logo, costs nothing, and only becomes active when it is asked. Like the receptionist of a doctor: you speak to them as you would to the practice, and most questions never reach the doctor at all."],
      c: ["warn","Expensive things that are created “just in case” cost time at every start, even if nobody uses them."], bad: ["real"], o: {"mem":{"l":"Nobody looks","c":["5 logos × 2 seconds","1 is looked at","10 seconds for nothing"],"hl":[2]}},
      f: [["real","mem","bad","1 is looked at"]], note: "if design.logo is None: design.logo = load(…)   # in nineteen places", m: ["5 logos × 2 seconds","1 is looked at","10 seconds for nothing"] },
    { tag: "SOLUTION", n: "A stand-in", h: "Who pretends to be the logo?", 
      p: ["A small class with the same methods. `LateLogo(url)` stores only the address. At the first call of `width()` it loads the real logo, keeps it, and passes the call on; from the second call on it only passes on. Whoever holds the object notices nothing but the time. It can be put into lists, handed over, and stored in a design, and as long as nobody looks, nothing happens. This is **Proxy**: a stand-in with the same interface that decides about the access to the real thing.",
          "Note who creates the real object. With Decorator you hand it in, finished. Here the proxy **creates it itself**, at a moment of its own choosing, and possibly never. This is exactly the difference, although both look the same as a drawing. The form with the late creation is called *virtual proxy* in the book. The name does not matter much, but the sentence does: same interface, and somebody at the door who decides *whether* and *when*."],
      c: ["key","Same methods, small, and the real thing is created only at the first real question, by the stand-in itself."], on: ["proxy"], o: {"mem":{"l":"A stand-in","c":["LateLogo(url)","first width() → load · then pass on","nobody asks: nothing is loaded"],"hl":[2]}},
      f: [["proxy","mem","good","first width() → load · then pass on"]], note: "def _real(self): if self._logo is None: self._logo = Logo(self._url); return self._logo", m: ["LateLogo(url)","first width() → load · then pass on","nobody asks: nothing is loaded"], hub: [["java","dp-proxy"]] },
    { tag: "CONCEPT", n: "Four doorkeepers", h: "What else can somebody at the door decide?", 
      p: ["**When?** That is the late loading which you have just seen. **Whether you may?** It looks at who is asking, and refuses. **Whether it is needed at all?** It remembers earlier answers and gives them itself. **Where?** The real object is not here at all but in another process or on another computer, and the stand-in turns the call into a message. Four reasons, one structure: same interface outside, one object behind it, and a decision in between.",
          "There are smaller ones too: counting who still uses an object, keeping a lock while somebody writes, noting who has read a secret file. In one and the same program you often find several, one behind the other, for example permission first, then memory, then the network. You know from Decorator what matters there: the order. Whoever puts the memory in front of the permission serves the answers of others."],
      c: ["key","When, whether you may, whether it is necessary, where. The same structure with four different decisions."], on: ["subject"], o: {"mem":{"l":"Four doorkeepers","c":["late · permission · memory · far away","the same interface each time","the client sees no difference"],"hl":[2]}},
      f: [["subject","mem","good","the same interface each time"]], note: "virtual · protection · caching · remote   # the names in the books", m: ["late · permission · memory · far away","the same interface each time","the client sees no difference"] },
    { tag: "SOLUTION", n: "Only one value", h: "Is there something smaller than a class?", 
      p: ["Often it is not a whole object that is expensive, but **one attribute**. For that Python has `functools.cached_property`. The function below it runs at the first access, and the result is stored in the object under the same name. At the second access Python finds the ordinary attribute, and the function is not asked any more. `design.logo` stays `design.logo`, for all nineteen places, and the change is one line above a method.",
          "Three details. `del design.logo` throws the value away, and the next access computes it anew, which is practical for tests and after changes. It needs a `__dict__`, so it does not get on with `slots=True`. And since Python 3.12 it has no lock any more: if two threads ask for the first time at the same moment, the function may run twice. Mostly that is harmless, and if it is not, take a lock yourself. Before you write a proxy class, ask whether this one line is enough."],
      c: ["key","cached_property is the small proxy for one value: computed at the first access, stored in the object."], on: ["proxy"], o: {"mem":{"l":"Only one value","c":["design.logo, first time","runs, stores it in __dict__","afterwards an ordinary attribute"],"hl":[2]}},
      f: [["proxy","mem","good","runs, stores it in __dict__"]], note: "@functools.cached_property def logo(self): return load_logo(self.kind)", m: ["design.logo, first time","runs, stores it in __dict__","afterwards an ordinary attribute"] },
    { tag: "VERSION", n: "lazy import", h: "Can a whole module have a stand-in?", v: "3.15", 
      p: ["Yes, since Python 3.15 even with its own word. `lazy import pandas` puts a tiny stand-in object under the name `pandas`, and the module is found, executed and stored only when somebody uses the name. A command-line tool that imports twenty libraries for forty commands, and needs two of them for `--help`, starts noticeably faster. Before that people wrote the `import` inside the function, which is allowed and works, but hides at the top of the file what it needs.",
          "Here you can study the price of every late stand-in, in the language itself. If the module is missing, the `ImportError` no longer comes in the line with `import` but at the **first use**, perhaps an hour later. And what a module does when it is executed, registering plugins for example, does not happen for the time being. So it stands only at the top level of a file and not in functions, and it is a decision for each import, no general switch that you turn on without thinking."],
      c: ["key","lazy import x: a stand-in until the first use. The start is faster, and errors and side effects come later."], on: ["real"], o: {"mem":{"l":"lazy import","c":["lazy import pandas","first pandas.read_csv(…)","only then is it loaded"],"hl":[2]}},
      f: [["real","mem","good","first pandas.read_csv(…)"]], note: "lazy import pandas   # Python 3.15; top level only", m: ["lazy import pandas","first pandas.read_csv(…)","only then is it loaded"] },
    { tag: "SOLUTION", n: "May you?", h: "What happens if somebody adds a method next year?", 
      p: ["Take a stand-in that protects reports. `Guarded(reports, user)` has `read` and `delete`, and each checks first whether the user may. So that it does not have to repeat thirty methods, somebody adds `__getattr__` and passes the rest on. It is comfortable, and next year `Reports` gets a method `export_all`. Nobody touches the proxy, as it “passes on everything”. And now everybody can export everything, **without a check**, and no test turns red.",
          "With protection the rule is turned round: what is not expressly allowed is closed. So use a table, `NEEDS = {\"read\": \"viewer\", \"delete\": \"admin\"}`, and a name that is not in it raises an error. A new method is thus unusable until somebody has thought about who may use it. And remember the limit. In Python `proxy._reports` is always reachable. This helps against mistakes, not against an attacker in the same process; real protection stands at the border of the process."],
      c: ["warn","Passing on everything unknown means: every new method is open. For permissions, unknown must mean forbidden."], bad: ["proxy"], o: {"mem":{"l":"May you?","c":["Reports gets export_all()","__getattr__ passes it on","open to everybody, unnoticed"],"hl":[2]}},
      f: [["proxy","mem","bad","__getattr__ passes it on"]], note: "def __getattr__(self, name): if NEEDS[name] not in self._roles: raise PermissionError(name)", m: ["Reports gets export_all()","__getattr__ passes it on","open to everybody, unnoticed"] },
    { tag: "SOLUTION", n: "An answer from memory", h: "When is a remembered answer wrong?", 
      p: ["As soon as the real one has changed. A caching proxy answers from its memory and asks behind only if it has nothing. It is the cheapest way to make a slow service fast, and the questions begin afterwards. **How old may it be?** An exchange rate one minute, a country list one day, a balance not at all. So every entry has an expiry time, and how long that is is a question for the expert department, not for you alone.",
          "**Who else writes?** If all changes go through the same proxy, then it can delete the affected entry when writing, and you are always up to date. But if a second program changes the database directly, then your proxy knows nothing of it, and only the expiry time saves you. **What belongs in the key?** Everything the answer depends on, and that is often the user as well. And keep failures in mind: whoever stores “not found” or an error for a day has made a small failure into a long one."],
      c: ["key","Expiry time, delete when writing, a complete key, and no long memory for errors."], on: ["cache"], o: {"mem":{"l":"An answer from memory","c":["price(\"tea\") twice","memory: 1 real call","a write through the proxy deletes the entry"],"hl":[2]}},
      f: [["cache","mem","good","memory: 1 real call"]], note: "hit = self._known.get(key); if hit and hit.until > now(): return hit.value", m: ["price(\"tea\") twice","memory: 1 real call","a write through the proxy deletes the entry"] },
    { tag: "THEORY", n: "One for all", h: "How does a proxy for any object work, and where does it leak?", 
      p: ["With `__getattr__` you can write one that fits everything: fetch the attribute from the real object, and if it is callable, return a function that notes the call and passes it on. Twelve lines, and you can watch what a library does with your object. The special methods are missing again, `len`, `[]`, `with`, and they have to be written on the class. Up to here you know it from Adapter.",
          "New is the **leak**. Many methods return `self` so that you can chain: `query.filter(a).order(b)`. This `self` is the real object, not your stand-in. So the first call is noted, the second goes straight past you. It is the same if a method hands `self` to somebody else, such as a callback. The remedy for the first case: compare the result, and if it *is* the real object, return yourself. For a stand-in that protects something this is no detail but a hole, and one that is easily forgotten."],
      c: ["warn","If a method returns self, the real object gets out past the stand-in. Exchange it for the proxy."], on: ["proxy"], o: {"mem":{"l":"One for all","c":["watched.filter(a).order(b)","filter returns the real self","order() is not seen"],"hl":[2]}},
      f: [["proxy","mem","good","filter returns the real self"]], note: "result = attr(*args); return self if result is self._real else result", m: ["watched.filter(a).order(b)","filter returns the real self","order() is not seen"] },
    { tag: "PROBLEM", n: "It looks near", h: "What is behind `stock.count(\"tea\")`?", 
      p: ["Perhaps a network. A stand-in for something far away looks like an ordinary object, and that is the charm and the danger. In reality a local call takes less than a millionth of a second, and one over the network many thousand times as much. A local one comes back or raises an error; over the network there is a third case, **no answer**, and then you do not know whether it has worked. Whoever reads `stock.reserve(\"tea\")` cannot see any of this.",
          "So a good remote stand-in does *not* pretend. It has a timeout at every call, errors of its own such as `Unavailable`, and methods that ask for **many** at once, `counts([\"tea\", \"cup\", …])`, as a loop with a hundred calls is a hundred journeys. Its interface is thus coarser than that of a local object. The libraries of cloud providers, `gRPC` stubs and the old `xmlrpc.client.ServerProxy` are all of this kind. And in asynchronous code the `await` at least shows that time passes here."],
      c: ["warn","Far away is not near with a little delay. Timeout, errors of its own, and calls that fetch many things."], bad: ["real"], o: {"mem":{"l":"It looks near","c":["for x in 100 things: stock.count(x)","100 journeys","stock.counts(things): 1"],"hl":[2]}},
      f: [["real","mem","bad","100 journeys"]], note: "def counts(self, names: list[str], *, timeout: float = 2) -> dict[str, int]: …", m: ["for x in 100 things: stock.count(x)","100 journeys","stock.counts(things): 1"] },
    { tag: "PROBLEM", n: "One query too many", h: "Why does a page with 50 orders need 51 queries?", 
      p: ["Because of a late stand-in where nobody expects it. An ORM loads the orders with one query. `order.customer` is not loaded with it, but a stand-in is there, which fetches the customer at the first access. For one order that is ideal. In a loop over fifty it makes fifty queries, one each, and the template in which `{{ order.customer.name }}` stands looks perfectly harmless. This is called the **N+1 problem**, and it is the most frequent reason for slow pages.",
          "Here the virtual proxy and the remote one meet: late *and* far away. You solve it by saying beforehand what you will need, in Django with `select_related(\"customer\")`, in SQLAlchemy with `selectinload(Order.customer)`. And you find it by counting: a test that says “this page may make at most three queries” and turns red when somebody adds a harmless field. SQLAlchemy can also forbid the late loading, with `raiseload`, and then the error comes in development and not in the evening with the customers."],
      c: ["key","Loading late in a loop = one query per element. Say beforehand what you need, and count queries in tests."], bad: ["cache"], o: {"mem":{"l":"One query too many","c":["1 query for 50 orders","order.customer in the loop: 50 more","fetched along: 2 in all"],"hl":[2]}},
      f: [["cache","mem","bad","order.customer in the loop: 50 more"]], note: "Order.objects.select_related(\"customer\")      # Django", m: ["1 query for 50 orders","order.customer in the loop: 50 more","fetched along: 2 in all"] },
    { tag: "PROBLEM", n: "The error comes late", h: "What have you postponed along with the work?", 
      p: ["The failures. If the logo file is missing, `Logo(url)` would have raised an error at the start, where everybody is looking. With the stand-in it comes in the night, in the middle of sending, in a place that has nothing to do with the logo. Likewise “the database session is already closed”: the stand-in was created while it was open, and is asked only when the page is being built. Time has passed between creating and using, and in that time the world has changed.",
          "So decide for each case. What is **always** needed, load at once, for then an error at the start is a gift. For the rest, check cheaply at the start, for instance whether the file exists, without loading it. The second thing is the race that you know from Singleton: two threads ask for the first time, both see `None`, both load. With a logo it is a wasted second, with a connection it is one without an owner. Look, lock, look again helps here too."],
      c: ["warn","Whoever loads late also fails late. What is always needed belongs at the start, and the first access needs a lock."], bad: ["real"], o: {"mem":{"l":"The error comes late","c":["file missing","at once: an error at the start · late: in the night","check cheaply at the start"],"hl":[2]}},
      f: [["real","mem","bad","at once: an error at the start · late: in the night"]], note: "with self._lock: if self._logo is None: self._logo = Logo(self._url)", m: ["file missing","at once: an error at the start · late: in the night","check cheaply at the start"] },
    { tag: "CASE", n: "In the library", h: "Where do you already use stand-ins?", 
      p: ["`weakref.proxy(x)` behaves like `x` but does not keep it alive; if it is gone, a `ReferenceError` comes. `unittest.mock.Mock` is a stand-in with *no* real object behind it: it answers everything and notes what it was asked, and with `wraps=x` it passes the calls on to a real one. A `Manager` of `multiprocessing` gives you a dict that in truth lives in another process. Each access is a message, and so a changed list *inside* this dict is not noticed by the others.",
          "`request.user` in Django is a stand-in that asks the database only when you look at it, and `flask.request` is one that finds the right request for each thread and each task. There you meet the small differences. `proxy is real` is false, `type(proxy)` names the stand-in, and only `isinstance` can be deceived, since a proxy may set `__class__`. Libraries do this; for your own code, a check for the ability instead of the class is the better way."],
      c: ["key","weakref.proxy, Mock(wraps=…), Manager, request.user, flask.request. `is` and type() see through them all."], on: ["subject"], o: {"mem":{"l":"In the library","c":["Mock(wraps=real)","passes on and notes","real answers, and a list of the calls"],"hl":[2]}},
      f: [["subject","mem","good","passes on and notes"]], note: "spy = Mock(wraps=mailer); …; spy.send.assert_called_once_with(\"Ada\", \"hi\")", m: ["Mock(wraps=real)","passes on and notes","real answers, and a list of the calls"] },
    { tag: "CASE", n: "In front of the whole server", h: "And what does nginx have to do with it?", 
      p: ["The same thing, a few sizes larger. A *reverse proxy* such as nginx speaks the same language as the server behind it, HTTP. The browser notices nothing of it. And it decides: it remembers images and answers them itself, refuses too many requests, takes over encryption, and chooses which of the four servers gets the request. An API gateway additionally checks who you are. All four doorkeepers from the beginning are there, only as programs.",
          "In systems with language models it has become a building block of its own. All requests go through a *gateway* with the same interface as the provider: it keeps the key so that it does not lie in each service, counts the tokens per team, answers repeated questions from memory, and goes to a second provider if the first does not respond. Draw one in an interview and say the word “proxy”, and you have connected a pattern from 1994 with the architecture of today. What you gain is always the same: the rule stands in *one* place, and nobody behind or in front of it has to be changed."],
      c: ["key","Reverse proxy, API gateway, model gateway: the same interface, and memory, limits, permission in one place."], on: ["client"], o: {"mem":{"l":"In front of the whole server","c":["browser → nginx → 4 servers","remember, limit, encrypt, distribute","both sides unchanged"],"hl":[2]}},
      f: [["client","mem","good","remember, limit, encrypt, distribute"]], note: "client = OpenAI(base_url=\"https://gateway.internal/v1\")   # same interface, other door", m: ["browser → nginx → 4 servers","remember, limit, encrypt, distribute","both sides unchanged"] },
    { tag: "INTERVIEW", n: "Same drawing", h: "How do you tell it apart from Decorator?", 
      p: ["Say honestly that the code may be identical, and then give the two questions. **Who brings the real object?** With Decorator the caller hands it in; a proxy often creates it itself, or it is somewhere else, or does not exist at all. **What is it for?** Adding something, or deciding whether, when and where. A cache lies exactly on the border: as a function `@cache` it is called decorator, in front of a service proxy. Nobody will fail you for this if you name the reason.",
          "Then come the practical questions, and there you can shine. “Your page is slow”: N+1. “The cache shows old data”: who writes past it? “How do you protect a method?”: closed by default. “What are the disadvantages?”: errors come later, a call hides its price, `is` and `type` see through it. And since this is the last of the seven structural patterns, have the overview ready. Each holds other objects, and the question is always *what for*."],
      c: ["key","Who brings the object, and what for? Then N+1, old data, closed by default, late errors."], on: ["proxy"], o: {"mem":{"l":"Same drawing","c":["Decorator or Proxy?","handed in, adds · created itself, decides","a cache lies on the border"],"hl":[2]}},
      f: [["proxy","mem","good","handed in, adds · created itself, decides"]], note: "seven times “holds another object”, seven reasons", m: ["Decorator or Proxy?","handed in, adds · created itself, decides","a cache lies on the border"],
      table: [["Pattern","One word","What for"],["Adapter","fits","a finished part into an existing interface"],["Bridge","separates","two families that both grow"],["Composite","contains","many like one"],["Decorator","adds","an ability around it"],["Facade","simplifies","one door for many parts"],["Flyweight","shares","the same part for very many"],["Proxy","decides","whether, when and where"]] },
    { tag: "RECAP", n: "In short", h: "What do you take with you?", 
      p: ["A proxy has the same interface as the real object and stands in front of it. It decides when this is created, who may use it, whether it has to be asked at all, and where it is. Often a smaller form is enough: `cached_property`, `lazy import`, a function. And each stand-in hides something, a time, a network, an error. So let the important things show, by a timeout, by a typed error, by a name.",
          "With this the seven structural patterns are complete. They were about **how objects are put together**: what fits, what is separated, what contains what, and who stands in front of whom. Your notification system now stands. But what happens when it runs? Who decides which rule applies, who tells whom that something has changed, and who takes over a request if the first one cannot? This is the work of the third and largest group, the behavioural patterns."],
      c: ["key","Same interface, one decision at the door. And show what the stand-in hides."], on: ["client"], o: {"mem":{"l":"In short","c":["how objects are put together","seven structural patterns","now: how they work together"],"hl":[2]}},
      f: [["client","mem","good","seven structural patterns"]], note: "when · may you · from memory · where", m: ["how objects are put together","seven structural patterns","now: how they work together"],
      table: [["Question","Answer"],["Only one value late?","functools.cached_property"],["A module late?","lazy import (3.15)"],["Permissions?","a table, and unknown means forbidden"],["Far away?","timeout, own errors, fetch many at once"],["In a loop?","look out for N+1"]] },
  ],
  code: { title: 'PYTHON', name: "main.py", src: `import functools, weakref
from unittest.mock import Mock

class Logo:
    def __init__(self, url):
        if "missing" in url: raise FileNotFoundError(url)
        print("  loading", url); self.url = url
    def width(self): return 120
class LateLogo:                                           # the same methods, and it costs nothing
    def __init__(self, url): self._url, self._logo = url, None
    def _real(self):
        if self._logo is None: self._logo = Logo(self._url)
        return self._logo
    def width(self): return self._real().width()
logos = [LateLogo(f"logo{i}.png") for i in range(5)]
print("five logos created, nothing loaded"); print(logos[2].width(), logos[2].width())
late = LateLogo("missing.png"); print("no error yet")
try: late.width()
except FileNotFoundError as e: print("FileNotFoundError only now:", e)

class Design:                                             # the small form, for one value
    @functools.cached_property
    def logo(self): return Logo("receipt.png")
d = Design(); d.logo; print("the second time the same:", d.logo is d.logo, "· stored in:", list(vars(d)))

# ---- permissions: unknown means forbidden
class Reports:
    def read(self, n): return f"report {n}"
    def delete(self, n): return f"{n} deleted"
    def export_all(self): return "everything"             # added later
class Open:
    def __init__(self, real, roles): self._real, self._roles = real, roles
    def delete(self, n):
        if "admin" not in self._roles: raise PermissionError("delete")
        return self._real.delete(n)
    def __getattr__(self, name): return getattr(self._real, name)
class Closed:
    NEEDS = {"read": "viewer", "delete": "admin"}
    def __init__(self, real, roles): self._real, self._roles = real, roles
    def __getattr__(self, name):
        if self.NEEDS.get(name) not in self._roles: raise PermissionError(name)
        return getattr(self._real, name)
print("passes on everything:", Open(Reports(), {"viewer"}).export_all())
guard = Closed(Reports(), {"viewer"}); print(guard.read(7))
for name in ("delete", "export_all"):
    try: getattr(guard, name)
    except PermissionError as e: print("PermissionError:", e)

# ---- one for all objects, and the leak when a method returns self
class Query:
    def __init__(self): self.parts = []
    def where(self, x): self.parts.append(x); return self
class Watched:
    def __init__(self, real, seen, tight): self._real, self._seen, self._tight = real, seen, tight
    def __getattr__(self, name):
        attr = getattr(self._real, name)
        if not callable(attr): return attr
        def call(*args):
            self._seen.append((name, *args)); result = attr(*args)
            return self if self._tight and result is self._real else result
        return call
for tight in (False, True):
    seen = []; q = Watched(Query(), seen, tight).where("a").where("b"); print("seen:", seen, "· done:", q.parts)

# ---- stand-ins of the library
class Mailer:
    def send(self, to): return f"sent to {to}"
spy = Mock(wraps=Mailer()); print(spy.send("Ada"), spy.send.call_args_list)
m = Mailer(); p = weakref.proxy(m); print(p.send("Bo"), p is m, isinstance(p, Mailer)); del m
try: p.send("Bo")
except ReferenceError as e: print("ReferenceError:", e)`, out: `five logos created, nothing loaded
  loading logo2.png
120 120
no error yet
FileNotFoundError only now: missing.png
  loading receipt.png
the second time the same: True · stored in: ['logo']
passes on everything: everything
report 7
PermissionError: delete
PermissionError: export_all
seen: [('where', 'a')] · done: ['a', 'b']
seen: [('where', 'a'), ('where', 'b')] · done: ['a', 'b']
sent to Ada [call('Ada')]
sent to Bo False True
ReferenceError: weakly-referenced object no longer exists
` },
  codes: [{ title: 'PYTHON', name: "far_away.py", src: `# A cache that forgets when writing, and the N+1 queries counted
class Prices:
    def __init__(self): self.data, self.calls = {"tea": 4}, 0
    def get(self, name): self.calls += 1; return self.data.get(name)
    def set(self, name, value): self.data[name] = value
class Remembering:
    def __init__(self, real, seconds, clock): self._real, self._seconds, self._clock, self._known = real, seconds, clock, {}
    def get(self, name):
        value, until = self._known.get(name, (None, -1))
        if self._clock() < until: return value
        value = self._real.get(name)
        if value is not None: self._known[name] = (value, self._clock() + self._seconds)   # “not found” is not kept
        return value
    def set(self, name, value): self._real.set(name, value); self._known.pop(name, None)
now = 0
real = Prices(); shop = Remembering(real, 60, lambda: now)
print([shop.get("tea") for _ in range(3)], "real calls:", real.calls)
shop.set("tea", 5); print("written through the proxy:", shop.get("tea"))
real.set("tea", 6); print("written past it:", shop.get("tea")); now = 61; print("after a minute:", shop.get("tea"))

class Db:
    def __init__(self): self.queries = 0
    def orders(self): self.queries += 1; return [Order(self, i, i % 10) for i in range(50)]
    def customer(self, n): self.queries += 1; return f"customer {n}"
    def customers(self, ns): self.queries += 1; return {n: f"customer {n}" for n in ns}
class Order:
    def __init__(self, db, n, who): self._db, self.n, self.who, self._customer = db, n, who, None
    @property
    def customer(self):
        if self._customer is None: self._customer = self._db.customer(self.who)   # late, and far away
        return self._customer
db = Db(); late = [o.customer for o in db.orders()]; print("late in a loop:", db.queries, "queries")
db = Db(); orders = db.orders(); found = db.customers({o.who for o in orders})
for o in orders: o._customer = found[o.who]
print("fetched along:", [o.customer for o in orders] == late, db.queries, "queries")`, out: `[4, 4, 4] real calls: 1
written through the proxy: 5
written past it: 5
after a minute: 6
late in a loop: 51 queries
fetched along: True 2 queries
` }, { title: 'PYTHON', name: "lazy.py", py: "3.15", src: `# Python 3.15: a stand-in for a module
import sys
lazy import colorsys
lazy import not_installed_anywhere

print("loaded:", "colorsys" in sys.modules, "· the stand-in:", type(globals()["colorsys"]).__name__)
print(colorsys.rgb_to_hsv(1, 0, 0), "· loaded:", "colorsys" in sys.modules, "·", type(globals()["colorsys"]).__name__)
try: not_installed_anywhere.start
except ModuleNotFoundError as e: print("only at the first use:", e)`, out: `loaded: False · the stand-in: lazy_import
(0.0, 1.0, 1) · loaded: True · module
only at the first use: No module named 'not_installed_anywhere'
` }],
  quiz: [["A proxy for permissions passes on all unknown methods with `__getattr__`. What is wrong?",["It is too slow","Every method added later is open to everybody","`__getattr__` does not work with methods"],1,"Unknown must mean forbidden here."],["A page shows 50 orders with their customers and makes 51 queries. What is the reason?",["The index is missing","A late stand-in fetches each customer in the loop","The cache has expired"],1,"The N+1 problem. Say beforehand what you need."],["`lazy import x`, and x is not installed. When does the error come?",["At the import line","At the first use of x","Never"],1,"Whoever loads late also fails late."]],
  cheat: ["Proxy: the same interface, and it decides when, whether you may, from memory, and where.","Late: a stand-in, `cached_property` for one value, `lazy import` (3.15). Errors come late too.","Permissions: a table, unknown name = `PermissionError`. Never pass on everything.","Memory: expiry time, delete when writing, complete key (user!), do not keep errors for long.","General proxy: `__getattr__`. Special methods are missing, and `return self` lets the real object out.","Far away: timeout, own errors, methods for many things at once.","N+1: late loading in a loop. `select_related`, `selectinload`, count queries in tests.","Decorator gets the object and adds; Proxy often creates it and decides."],
}),
/* == end dp-proxy == */
};
