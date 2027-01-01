import { lesson } from '../mk.js';
export default {
/* == creational-patterns == */
'creational-patterns': lesson({
  min: 36,
  learn: ["Say which question each creational pattern answers","Replace if/elif chains by a dict of classes, and let classes register themselves","Tell factory function, factory method and abstract factory apart","Decide between keyword arguments and a builder","Know what goes wrong with singletons, and what to do in their place","Use lazy creation, templates and pools with care"],
  met: ["Input", "Operation", "Result"],
  boxes: [["fm","Factory","gear","which class?"],["af","Family","layers","what fits together?"],["builder","Builder","tool","in many steps"],["single","One for all","lock","how many?"],["proto","Template","box","copy and change"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Who decides?", h: "What is wrong with DayTicket()?", 
      p: ["A museum has ticket machines. They sell day tickets, group tickets and season tickets. In the code `DayTicket(price=12)` stands in nine places: at the button, in the web shop, in the tests, in the import. When the evening ticket arrives, somebody has to find all nine and decide in each of them which class is meant. Creating an object looks harmless, but it ties the place to one certain class.",
          "The **creational patterns** take this decision out of these places. Five of them are in the book *Design Patterns* of 1994 by the so-called Gang of Four, and each answers one question: **which** class (factory method), **which ones together** (abstract factory), in **how many steps** (builder), **how many** objects (singleton), **like which** other one (prototype). In Python some shrink to a dict or a function. This lesson compares them; the module “Complete Design Patterns” has a lesson of its own for each."],
      c: ["key","Creating ties a place to a class. The patterns put this decision in one place."], on: ["fm"], o: {"mem":{"l":"Who decides?","c":["DayTicket(…) in nine places","a new kind of ticket","nine changes, or one"],"hl":[2]}},
      f: [["fm","mem","good","a new kind of ticket"]], note: "which? · which together? · in how many steps? · how many? · like which?", m: ["DayTicket(…) in nine places","a new kind of ticket","nine changes, or one"], hub: [["sys","creational-patterns"]] },
    { tag: "CONCEPT", n: "A dict", h: "How do I choose a class by its name?", 
      p: ["The machine knows a word, “day” or “group”, and needs an object. In many languages a chain of `if` follows. In Python a class is an object like any other, so you can put it in a dict: `KINDS = {\"day\": DayTicket, \"group\": GroupTicket}`, and then `KINDS[kind](**data)`. That is a complete factory. It is also a **list**: `sorted(KINDS)` gives the buttons of the machine, and the test goes through all kinds.",
          "Around it you put a small function, `make_ticket(kind, **data)`, for two reasons. An unknown name should give a helpful message, with the kinds that exist, in place of a bare `KeyError`. And the callers should not know the dict, so that you can do something else inside one day. The value may also be a function or a `partial`: `\"child\": partial(DayTicket, price=5)` is a kind of ticket without a class. Never take the name from outside with `globals()[name]`; that would let a stranger create anything."],
      c: ["key","Classes are values: a dict from name to class is a factory, and at the same time a list of all kinds."], on: ["fm"], o: {"mem":{"l":"A dict","c":["make_ticket(\"day\")","KINDS[\"day\"] is the class DayTicket","DayTicket(…)"],"hl":[2]}},
      f: [["fm","mem","good","KINDS[\"day\"] is the class DayTicket"]], note: "KINDS = {\"day\": DayTicket, \"group\": GroupTicket, \"child\": partial(DayTicket, price=5)}", m: ["make_ticket(\"day\")","KINDS[\"day\"] is the class DayTicket","DayTicket(…)"] },
    { tag: "CONCEPT", n: "Signing up", h: "How does a new kind get into the dict?", 
      p: ["So far you have to touch two places: the class and the dict. If the class **registers itself**, one is enough. `@kind(\"season\")` above the class is a decorator that enters it in the dict and returns it. Or the base class does it in `__init_subclass__(cls, kind)`, and you write `class SeasonTicket(Ticket, kind=\"season\")`. Plugins, commands of a program and event handlers mostly work in this way.",
          "The price is a trap that costs hours. Registering happens when the **module is imported**. If nobody imports `season.py`, there is no season ticket, and no error either: “unknown kind: season”. On your machine it works, since a test imports it. So import the folder deliberately at the start, for instance with `pkgutil.iter_modules`, or use entry points for plugins. And let the decorator complain if a name is entered twice; otherwise the later one quietly replaces the earlier."],
      c: ["key","Registering saves the second place, but only an imported module registers."], on: ["fm"], o: {"mem":{"l":"Signing up","c":["season.py is imported nowhere","its decorator never runs","unknown kind: season"],"hl":[2]}},
      f: [["fm","mem","good","its decorator never runs"]], note: "@kind(\"season\") · class SeasonTicket(Ticket): …", m: ["season.py is imported nowhere","its decorator never runs","unknown kind: season"] },
    { tag: "THEORY", n: "Factory method", h: "What does the classic pattern look like?", 
      p: ["In the book the decision is made by **inheritance**. A base class contains a finished process with a gap in it: `Machine.sell()` takes the money, calls `self.create_ticket()`, prints and counts. `create_ticket` is the *factory method*: the subclass `EveningMachine` overrides it and supplies another class. So the process is written once, and the kind of object is decided below. You can find it in many frameworks, as `get_serializer_class` in Django REST Framework or `makeLogRecord` in `logging`.",
          "What is the difference to the dict? The dict chooses by a **value** while the program runs. The factory method chooses by the **class of the machine**. If the class exists only for this one gap, it is too much: hand the gap over as an argument, `Machine(create_ticket=EveningTicket)`, since a class can be called like a function. Use the method if the subclass differs in other respects as well. In interviews they like to hear this distinction, because many call every function that creates something a “factory method”."],
      c: ["key","A finished process with a gap in which the object is created. The subclass fills it."], on: ["fm"], o: {"mem":{"l":"Factory method","c":["EveningMachine().sell()","sell is inherited, create_ticket is overridden","the same process, an EveningTicket"],"hl":[2]}},
      f: [["fm","mem","good","sell is inherited, create_ticket is overridden"]], note: "def sell(self): ticket = self.create_ticket(); self.print(ticket)", m: ["EveningMachine().sell()","sell is inherited, create_ticket is overridden","the same process, an EveningTicket"] },
    { tag: "CONCEPT", n: "More ways in", h: "What is from_qr() for?", 
      p: ["There is one `__init__`, but often several sources: a ticket is created at the machine, read from a QR code, or loaded from the database. A `@classmethod` gives each of them a name: `Ticket.from_qr(text)`, `Ticket.from_row(row)`. The standard library is full of them: `dict.fromkeys`, `datetime.fromisoformat`, `Path.home`. The name says what comes in, and the `__init__` remains simple and contains the checks which hold for all of them.",
          "It is important to call `cls(…)` and not `Ticket(…)`. Then `SeasonTicket.from_qr(…)` gives a season ticket, without a further line. This is a factory too, though a small one: it does not decide *which* class, it only knows *how* one is created from this source. Converting and checking belongs here, and network access preferably not. If the reading takes long, a function outside is more honest, and it can be `async`, which an `__init__` cannot be."],
      c: ["key","One name per source, all of them end in `cls(…)`."], on: ["fm"], o: {"mem":{"l":"More ways in","c":["SeasonTicket.from_qr(\"S;2027\")","cls is SeasonTicket","a season ticket, without code of its own"],"hl":[2]}},
      f: [["fm","mem","good","cls is SeasonTicket"]], note: "@classmethod · def from_qr(cls, text): kind, year = text.split(\";\"); return cls(int(year))", m: ["SeasonTicket.from_qr(\"S;2027\")","cls is SeasonTicket","a season ticket, without code of its own"] },
    { tag: "CONCEPT", n: "Families", h: "What has to fit together?", 
      p: ["A machine consists of several devices: screen, printer, card reader. In the museum these are real ones, on your desk they are simulated ones. They must not be **mixed**: a real card reader with a simulated printer takes money and delivers nothing. An *abstract factory* is one object for a whole family, with one method per device: `devices.printer()`, `devices.reader()`. You choose the family once at the start, and mixing is no longer possible.",
          "In Python it can be a class with these methods, a module with functions of the same name, or a dataclass with three fields that are already filled. Describe the interface with a `Protocol`. Typical families are cloud providers (storage and queue), database dialects, light and dark themes, and “all fakes” for the tests. If there is only **one** product per family, you do not need it: that is an ordinary factory. And a new *product* is expensive, for every family has to be extended."],
      c: ["key","One object creates all the parts that have to match. Chosen once, at the start."], on: ["af"], o: {"mem":{"l":"Families","c":["devices = Simulated()","printer() and reader() both come from it","no mix of real and simulated"],"hl":[2]}},
      f: [["af","mem","good","printer() and reader() both come from it"]], note: "class Devices(Protocol): · def printer(self) -> Printer: ... · def reader(self) -> Reader: ...", m: ["devices = Simulated()","printer() and reader() both come from it","no mix of real and simulated"] },
    { tag: "CONCEPT", n: "In steps", h: "Keyword arguments or a builder?", 
      p: ["For a guided tour there are many details: language, number of people, time, audio guides, notes. In Java this is the classic case for a *builder*, because there are no named arguments. In Python you write `Tour(language=\"fr\", people=12, audio=True)`, and the defaults stand in the signature. That replaces most builders, and a dataclass with `kw_only=True` adds the checks. A builder with `set_language()` is only a longer way to write the same.",
          "It is worth it when the object really comes into being **bit by bit**: the steps lie in different places of the program, some depend on conditions, and the order matters or may be repeated, as with an SQL query or a prompt for a language model. Each method returns `self`, so that one can chain them, and `build()` checks the whole and returns a finished, fixed object. It is exactly this border that is valuable: before `build()` it may be incomplete, after it never."],
      c: ["key","All known at once: named arguments. Collected bit by bit: a builder with a check in `build()`."], on: ["builder"], o: {"mem":{"l":"In steps","c":["TourPlan().stop(\"Egypt\").stop(\"Rome\").build()","the steps collect, build checks","a finished tour or a ValueError"],"hl":[2]}},
      f: [["builder","mem","good","the steps collect, build checks"]], note: "def stop(self, room): self._stops.append(room); return self", m: ["TourPlan().stop(\"Egypt\").stop(\"Rome\").build()","the steps collect, build checks","a finished tour or a ValueError"] },
    { tag: "CONCEPT", n: "Only one", h: "How do I make sure that there is only one?", 
      p: ["Tickets need consecutive numbers, so there should be just one counter. The *singleton* pattern ensures that a class has one object only, and that everybody gets at it. In Python a **module** does that by itself. `numbers = Counter()` in `numbers.py` is executed on the first import, and after that every import gets the same module from `sys.modules`. No trick with `__new__`, no metaclass, and everybody understands it.",
          "If it should be created only when needed, take a function with a cache: `@functools.cache def get_settings(): return Settings()`. The first call creates, all the others get the same object. Tests can clear it with `get_settings.cache_clear()`, and in FastAPI such a function can be handed to `Depends` and replaced. But first ask whether the **class** has to guarantee it. Mostly it is enough to create one object in `main()` and to hand it in; then it is one because you create one."],
      c: ["key","A module variable, or a function with `@cache`. Better still: create one and hand it in."], on: ["single"], o: {"mem":{"l":"Only one","c":["from numbers import counter, in five files","the module is executed once","always the same object"],"hl":[2]}},
      f: [["single","mem","good","the module is executed once"]], note: "@cache · def get_settings(): return Settings()", m: ["from numbers import counter, in five files","the module is executed once","always the same object"] },
    { tag: "PROBLEM", n: "Traps of the one", h: "Why do two tickets have the same number?", 
      p: ["The popular version overrides `__new__` and returns the stored object. Yet Python calls `__init__` **every time** after it: `Counter(start=1)` a second time sets the counter back to 1, and the numbers repeat. Besides, all tests share the object, so that a test may pass or fail depending on what ran before it. And the signature of a function no longer shows that it uses a counter; that is a global variable with a nicer name.",
          "The second trap is bigger: “only one” means **one per process**. A web server with four worker processes has four counters, each of which begins at 1, and two visitors get ticket number 17. The same goes for a cache, a rate limit or a lock kept in an object. What has to be unique for the whole system belongs where everybody can see it: a sequence in the database, a counter in Redis, a UUID. No pattern in your code can do this for you."],
      c: ["warn","One per process, not one per system. And `__init__` runs again at every call."], bad: ["single"], o: {"mem":{"l":"Traps of the one","c":["four worker processes, one “singleton” each","each counts 1, 2, 3 …","two tickets with number 17"],"hl":[2]}},
      f: [["single","mem","bad","each counts 1, 2, 3 …"]], note: "unique for all → sequence in the database, or uuid", m: ["four worker processes, one “singleton” each","each counts 1, 2, 3 …","two tickets with number 17"] },
    { tag: "CONCEPT", n: "Only when needed", h: "What does creating late bring?", 
      p: ["The card reader takes three seconds to connect. If it is created when the module is imported, every test and every `--help` waits for it, and without a device the import fails. *Lazy* creation waits for the first use: `cached_property` in an object, `@cache` on a function, or `if self._reader is None:`. Since 3.15 the language itself can postpone imports with `lazy import`, which shortens the start of large programs in the same way.",
          "The price: the error and the waiting time move to the first user. A wrong password shows up when the first visitor pays, and not at the start. So servers often do the opposite on purpose and create everything at the start, to fail **early**. And mind threads: neither `@cache` nor `cached_property` guarantees that the function runs just once, if two threads come at the same time at the beginning. For something that may exist only once take a lock, or create it before the threads start."],
      c: ["key","Late saves starting time, early shows errors. In servers mostly early, in tools mostly late."], on: ["single"], o: {"mem":{"l":"Only when needed","c":["reader created at import","no device on the developer’s desk","even --help fails"],"hl":[2]}},
      f: [["single","mem","good","no device on the developer’s desk"]], note: "@cached_property · def reader(self): return CardReader.connect()", m: ["reader created at import","no device on the developer’s desk","even --help fails"] },
    { tag: "CONCEPT", n: "Like that one", h: "When do I copy instead of creating?", 
      p: ["For each exhibition there is a ticket with logo, colours, conditions and opening times; only the date and the name differ. So you keep a finished template and make a changed copy of it: the *prototype* pattern. With a frozen dataclass it is one line, `replace(TEMPLATE, date=today)`, and since 3.13 `copy.replace` works for other types too. A template that nobody can change may be shared without any worry.",
          "If the template can be changed, the old question of copying comes up: `copy.copy` takes over the **same** inner lists, and an additional remark on one ticket appears on all. `deepcopy` copies everything, including things you would rather share, such as a connection, where it fails with a `TypeError`. That is why a frozen template is so pleasant. You also meet the pattern elsewhere, without its name: a base configuration with changes per environment, or test data made from one good example with one wrong field."],
      c: ["key","A frozen template and `replace` with the differences. With changeable templates mind the lists."], on: ["proto"], o: {"mem":{"l":"Like that one","c":["copy.copy(template).notes.append(\"x\")","the inner list is the same one","the remark is on every ticket"],"hl":[2]}},
      f: [["proto","mem","good","the inner list is the same one"]], note: "ticket = replace(TEMPLATE, date=today, name=\"Eva\")", m: ["copy.copy(template).notes.append(\"x\")","the inner list is the same one","the remark is on every ticket"] },
    { tag: "CONCEPT", n: "Borrowed", h: "Why not create a new one each time?", 
      p: ["A connection to the database costs several round trips through the network before the first question can be asked. A *pool* keeps a few of them ready: you borrow one, use it, and give it back. SQLAlchemy, `httpx.Client` and the executors for threads do so. The pool limits at the same time, for with ten connections the eleventh request has to wait. That protects the database, and it is often the more important effect.",
          "Three things are needed to make it work. Giving back must be safe even with an error, so `with pool.borrow() as c:`. What is given back must be **clean**: no open transaction, no changed setting, or the next borrower inherits it. And dead ones have to be sorted out, since the other side closes connections that are idle. Do not build it yourself for connections, take the one of your library. For ordinary small objects a pool does not pay; Python creates them in well under a microsecond."],
      c: ["key","For things expensive to create. Return with `with`, return clean, and set a limit."], on: ["single"], o: {"mem":{"l":"Borrowed","c":["10 connections, 11 requests","the eleventh waits, or gets a timeout","the database is not overrun"],"hl":[2]}},
      f: [["single","mem","good","the eleventh waits, or gets a timeout"]], note: "with pool.borrow() as conn: …        # given back even if an error occurs", m: ["10 connections, 11 requests","the eleventh waits, or gets a timeout","the database is not overrun"] },
    { tag: "TRADE-OFF", n: "Which one?", h: "And when none at all?", 
      p: ["Begin with a plain call: `DayTicket(12)` is the clearest thing there is. The patterns come when a question arises that it does not answer. The kind comes as a text: a dict. Others want to add kinds: registration. Several parts have to match: a family. It arises in steps: a builder. It differs only slightly from a template: `replace`. Expensive and needed often: a pool, or one object that you hand in.",
          "The mark of too much is a factory with one single product, or a class `TicketFactoryBuilder`. In 1996 Peter Norvig showed that most of the 23 patterns become simpler or disappear in languages in which classes and functions are values. So in an interview say both: what the pattern is for and how it looks in the book, and then what you would write in Python. Whoever only knows the class diagram builds Java in Python, and who only knows the dict cannot read the frameworks."],
      c: ["key","First a plain call. Then the smallest pattern that answers the question which has come up."], on: ["fm"], o: {"mem":{"l":"Which one?","c":["TicketFactory with one create() for one class","no decision is made there","delete it, call the class"],"hl":[2]}},
      f: [["fm","mem","good","no decision is made there"]], note: "a factory with one product is a detour", m: ["TicketFactory with one create() for one class","no decision is made there","delete it, call the class"] },
    { tag: "RECAP", n: "Recap", h: "What do you take along?", 
      p: ["Creating ties a place to a class, and the creational patterns move this decision to one spot. In Python the factory is a dict of classes, which can also fill itself as long as the modules are imported. The factory method is a gap in a process, the abstract factory keeps a family together. The builder is for things that come into being bit by bit; for all the rest there are named arguments.",
          "The museum now gets a new kind of ticket by one class with one line above it, and on the desk the machine runs with simulated devices. The numbers come from the database, because “only one” in the program would hold for one process only. Remember the five questions: which, which together, in how many steps, how many, like which. They help you more than the names do. Next come the patterns that put finished objects together."],
      c: ["key","Which, which together, in how many steps, how many, like which: five questions, five patterns."], on: ["fm"], o: {"mem":{"l":"Recap","c":["make_ticket(\"evening\")","the new class registered itself","no other place was touched"],"hl":[2]}},
      f: [["fm","mem","good","the new class registered itself"]], note: "dict · gap · family · build() · replace()", m: ["make_ticket(\"evening\")","the new class registered itself","no other place was touched"],
      table: [["Pattern","In Python","Mind"],["Factory","dict from name to class","message for unknown names"],["Factory method","gap in the base class","often an argument is enough"],["Abstract factory","one object per family","a new product is expensive"],["Builder","named arguments, else build()","check in build()"],["Singleton","module, @cache, hand in","one per process"],["Prototype","replace(template, …)","shared lists"],["Pool","of the library","return clean"]] },
  ],
  code: { title: 'PYTHON', name: "tickets.py", src: `from functools import partial

KINDS = {}
def kind(name):
    def enter(cls):
        if name in KINDS: raise ValueError(f"{name!r} is taken by {KINDS[name].__name__}")
        KINDS[name] = cls
        return cls
    return enter
def make_ticket(name, **data):
    try: make = KINDS[name]
    except KeyError: raise ValueError(f"unknown kind {name!r}, there are: {', '.join(sorted(KINDS))}") from None
    return make(**data)

class Ticket:
    price = 12
    def __init__(self, people=1): self.people = people
    def __repr__(self): return f"{type(self).__name__}({self.people}) {self.total()} euros"
    def total(self): return self.price * self.people
    @classmethod
    def from_qr(cls, text): return cls(int(text.split(";")[1]))
@kind("day")
class DayTicket(Ticket): pass
@kind("group")
class GroupTicket(Ticket):
    def total(self): return round(super().total() * (0.8 if self.people >= 10 else 1))
KINDS["pair"] = partial(DayTicket, people=2)            # a kind without a class

for name in sorted(KINDS): print(f"{name:6}", make_ticket(name))
print(make_ticket("group", people=10), "|", GroupTicket.from_qr("G;20"))
for bad in (lambda: make_ticket("season")), (lambda: kind("day")(Ticket)):
    try: bad()
    except ValueError as e: print("ValueError:", e)

class Machine:                                          # the classic factory method
    sold = 0
    def create_ticket(self): return DayTicket()
    def sell(self): self.sold += 1; return f"no. {self.sold}: {self.create_ticket()}"
class EveningTicket(Ticket): price = 6
class EveningMachine(Machine):
    def create_ticket(self): return EveningTicket()
print(Machine().sell(), "|", EveningMachine().sell())`, out: `day    DayTicket(1) 12 euros
group  GroupTicket(1) 12 euros
pair   DayTicket(2) 24 euros
GroupTicket(10) 96 euros | GroupTicket(20) 192 euros
ValueError: unknown kind 'season', there are: day, group, pair
ValueError: 'day' is taken by DayTicket
no. 1: DayTicket(1) 12 euros | no. 1: EveningTicket(1) 6 euros
` },
  codes: [{ title: 'PYTHON', name: "once.py", src: `from functools import cache

class Counter:                                          # the popular version
    _one = None
    def __new__(cls, *args):
        if cls._one is None: cls._one = super().__new__(cls)
        return cls._one
    def __init__(self, start=1): self.next = start
    def draw(self): self.next += 1; return self.next - 1
a = Counter(); print("numbers:", a.draw(), a.draw(), a.draw())
b = Counter(); print("the same object:", a is b, "| and yet again:", a.draw())

class Settings:
    created = 0
    def __init__(self): Settings.created += 1; self.language = "en"
@cache
def get_settings(): return Settings()
print("cache:", get_settings() is get_settings(), Settings.created)
get_settings().language = "fr"                          # one test changes it …
print("the next test sees:", get_settings().language)
get_settings.cache_clear(); print("after cache_clear:", get_settings().language, Settings.created)

workers = [iter(range(1, 100)) for _ in range(4)]       # four processes, each with its own counter
requests = [next(workers[i % 4]) for i in range(8)]
print("ticket numbers of 8 visitors:", requests, "| different ones:", len(set(requests)))`, out: `numbers: 1 2 3
the same object: True | and yet again: 1
cache: True 1
the next test sees: fr
after cache_clear: en 2
ticket numbers of 8 visitors: [1, 1, 1, 1, 2, 2, 2, 2] | different ones: 2
` }, { title: 'PYTHON', name: "build.py", src: `import copy
from contextlib import contextmanager
from dataclasses import dataclass, replace

@dataclass(frozen=True)
class Tour: stops: tuple; language: str; people: int
class TourPlan:
    def __init__(self, language="en"): self.language, self._stops, self._people = language, [], 1
    def stop(self, room): self._stops.append(room); return self
    def people(self, n): self._people = n; return self
    def build(self):
        if not self._stops: raise ValueError("a tour needs at least one stop")
        return Tour(tuple(self._stops), self.language, self._people)
plan = TourPlan("fr").stop("Egypt")
if True: plan.stop("Rome").people(12)                   # somewhere else, on a condition
print(plan.build())
try: TourPlan().build()
except ValueError as e: print("ValueError:", e)

class Real:
    def printer(self): return "real printer"
    def reader(self): return "real reader"
class Simulated:
    def printer(self): return "simulated printer"
    def reader(self): return "simulated reader"
devices = {"museum": Real, "desk": Simulated}["desk"]()
print(devices.printer(), "+", devices.reader())

TEMPLATE = Tour(("Egypt", "Rome"), "en", 1)
print(replace(TEMPLATE, language="de"), "| template unchanged:", TEMPLATE.language)
class Note:
    def __init__(self, lines): self.lines = lines
note = Note(["bring your ticket"])
flat, deep = copy.copy(note), copy.deepcopy(note)
flat.lines.append("no flash"); print("template:", note.lines, "| deep copy:", deep.lines)

class Pool:
    def __init__(self, make, size): self.free = [make(i) for i in range(size)]
    @contextmanager
    def borrow(self):
        if not self.free: raise TimeoutError("all in use")
        thing = self.free.pop()
        try: yield thing
        finally: self.free.append(thing)                # also after an error
pool = Pool(lambda i: f"conn{i}", 1)
try:
    with pool.borrow() as c: raise RuntimeError("query failed")
except RuntimeError as e: print(e, "| back in the pool:", pool.free)
with pool.borrow():
    try:
        with pool.borrow(): pass
    except TimeoutError as e: print("second one:", e)`, out: `Tour(stops=('Egypt', 'Rome'), language='fr', people=12)
ValueError: a tour needs at least one stop
simulated printer + simulated reader
Tour(stops=('Egypt', 'Rome'), language='de', people=1) | template unchanged: en
template: ['bring your ticket', 'no flash'] | deep copy: ['bring your ticket']
query failed | back in the pool: ['conn0']
second one: all in use
` }],
  quiz: [["A singleton with __new__ is called a second time: Counter(). What happens?",["Nothing, the same object","__init__ runs again and resets it","A second object"],1,"__new__ returns the stored object, and Python then calls __init__ on it each time."],["season.py registers a ticket with @kind, but no one imports it. What does make_ticket('season') do?",["Finds it","Reports an unknown kind","Imports it"],1,"Registering happens only when the module is executed."],["When does a builder pay in Python?",["With more than three arguments","When the object is collected bit by bit in several places","Always instead of __init__"],1,"If everything is known at once, named arguments are enough."]],
  cheat: ["Which class? A dict from name to class. Message for unknown names; refuse double entries.","Registering itself: decorator or `__init_subclass__`. Only an **imported** module registers.","Factory method: a gap in a finished process, filled by the subclass. Often an argument will do.","Abstract factory: one object creates a matching family, chosen at the start.","Builder: only if collected bit by bit; `build()` checks. Otherwise named arguments.","One for all: module variable, `@cache`, or better hand it in. One **per process**.","Prototype: `replace(TEMPLATE, …)`, frozen. Mind shared lists with `copy.copy`.","Pool: expensive things only, `with`, return them clean, limit the number."],
}),
/* == end creational-patterns == */
/* == structural-patterns == */
'structural-patterns': lesson({
  min: 36,
  learn: ["See that four patterns look alike in code and differ in purpose","Write an adapter that translates errors and units too","Stack wrappers, and say why their order matters","Build a proxy and know where it can be recognised","Treat an album and a photo in the same way","Choose between adapter, decorator, proxy, facade and bridge"],
  met: ["Input", "Operation", "Result"],
  boxes: [["adapter","Adapter","plug","another interface"],["decor","Decorator","layers","the same, and more"],["facade","Facade","grid","a simple front"],["proxy","Proxy","shield","controls access"],["comp","Composite","graph","parts and wholes"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Something around it", h: "Why do four patterns look the same?", 
      p: ["A photo archive has an object `Store` with one important method, `get(name)`, which returns the picture. In the course of time there are wishes. The old archive from the cellar is to be connected, but its method has another name. Each access is to be logged. Large pictures should be loaded only when somebody looks at them. And the web site wants one simple call in place of seven. In all four cases you put an object **around** another one.",
          "The **structural patterns** say how objects are put together, and four of them have the same code: a class that holds another object and passes calls on. The difference lies in the **purpose**. The *adapter* changes the interface. The *decorator* keeps it and adds something. The *proxy* keeps it and decides whether and when the real one is called. The *facade* makes one easy interface out of many. If you know the purpose, you can give the class a name that explains itself."],
      c: ["key","The same code, four purposes: change, add, control, simplify."], on: ["adapter"], o: {"mem":{"l":"Something around it","c":["Wrapper(inner).get(name)","what is different from inner.get(name)?","the answer is the name of the pattern"],"hl":[2]}},
      f: [["adapter","mem","good","what is different from inner.get(name)?"]], note: "interface changed → Adapter · the same + more → Decorator · whether and when → Proxy · many into one → Facade", m: ["Wrapper(inner).get(name)","what is different from inner.get(name)?","the answer is the name of the pattern"], hub: [["sys","structural-patterns"]] },
    { tag: "CONCEPT", n: "Another plug", h: "How do I connect the old archive?", 
      p: ["The old archive has `fetch_image(number, kind)` and returns a tuple. Your program calls `store.get(name)` everywhere. You could write an `if` at every place, or rebuild the old archive, but it does not belong to you. An *adapter* is a small class with **your** interface that holds the old object and translates: name to number, tuple to picture. The rest of the program does not learn that there are two archives.",
          "So the adapter belongs to you, like the protocol from the module “Advanced OOP”: you say what you need, and it makes the foreign thing fit. If only one method is concerned, a function is enough, `get = lambda name: old.fetch_image(NUMBERS[name], \"jpg\")[1]`. Put **every** foreign service behind an adapter of its own, above all those you pay for. If the provider changes its interface, one file changes. In the books on domain-driven design this border is called the *anti-corruption layer*."],
      c: ["key","Your interface outside, the foreign object inside, and a translation between them."], on: ["adapter"], o: {"mem":{"l":"Another plug","c":["store.get(\"harbour\")","adapter: name → number 17, kind “jpg”","old.fetch_image(17, \"jpg\")[1]"],"hl":[2]}},
      f: [["adapter","mem","good","adapter: name → number 17, kind “jpg”"]], note: "class OldArchive: def get(self, name): return self.old.fetch_image(self.numbers[name], \"jpg\")[1]", m: ["store.get(\"harbour\")","adapter: name → number 17, kind “jpg”","old.fetch_image(17, \"jpg\")[1]"] },
    { tag: "PROBLEM", n: "Half translated", h: "What is forgotten in adapters?", 
      p: ["Everything that is not in the signature. The **errors**: if the old archive reports a missing picture with a `LookupError`, or even by returning `None`, and your program expects `NotFound`, then the foreign thing has leaked through. In the end an `except OldArchiveError` stands in your web layer, and the border is gone. Translate them as well: `raise NotFound(name) from e`, so that the cause is kept for the log.",
          "Then the **units and meanings**. One counts from 0, the other from 1. One returns seconds, the other milliseconds. One returns local time without a time zone. Such mistakes raise no exception, they only give wrong results. And the **costs**: if `exists(name)` has to load the whole picture because the old archive has nothing better, the caller should be told in the docstring. A good test runs the same contract test with the adapter and with your own store, as in the lesson about SOLID."],
      c: ["warn","Translate exceptions, units and empty results too, or the foreign system leaks through."], bad: ["adapter"], o: {"mem":{"l":"Half translated","c":["old archive returns None for “missing”","adapter passes it on","an AttributeError far away, in the image code"],"hl":[2]}},
      f: [["adapter","mem","bad","adapter passes it on"]], note: "if image is None: raise NotFound(name)", m: ["old archive returns None for “missing”","adapter passes it on","an AttributeError far away, in the image code"] },
    { tag: "CONCEPT", n: "One layer more", h: "How do I add logging without touching the store?", 
      p: ["With a *decorator* in the sense of the pattern: an object that has the **same** interface and holds another with that interface. `Logged(store).get(name)` writes a line and calls `store.get(name)`. For the caller nothing changes, since he sees a store. And as it is one again, you can wrap it again: `Cached(Logged(Disk()))`. So abilities add up, and you decide for each object which ones it has.",
          "Compare it with subclasses. `LoggedDisk(Disk)` works for `Disk` only, and for `Cloud` you need another one. The wrapper works for **every** store, also for one that you have never seen. The standard library is built in this way: `io.TextIOWrapper` around a `BufferedReader` around a `FileIO`, that is what you get from `open()`. If the interface has many methods, each has to be passed on, and that is a good reason for small interfaces."],
      c: ["key","The same interface outside and inside. So layers can be stacked as you like."], on: ["decor"], o: {"mem":{"l":"One layer more","c":["Cached(Logged(Disk())).get(\"harbour\")","not in the cache → logged → disk","three layers, each with one task"],"hl":[2]}},
      f: [["decor","mem","good","not in the cache → logged → disk"]], note: "store = Cached(Logged(Retry(Disk())))", m: ["Cached(Logged(Disk())).get(\"harbour\")","not in the cache → logged → disk","three layers, each with one task"] },
    { tag: "PROBLEM", n: "In which order?", h: "Is Cached(Logged(x)) the same as Logged(Cached(x))?", 
      p: ["No. The outer one sees **every** call, the inner one only those that are let through. If the log is outside, you see all the requests. If it is inside the cache, you see only the real accesses to the disk. Both are useful, but they answer different questions. So first ask which question you have, and then stack. Three requests for the same picture give three lines or one.",
          "With some combinations the wrong order does damage. A cache **outside** the check for permission gives the picture of one user to the next, because nobody asks again. A time limit inside the retry is valid for each attempt, outside for all of them together. And a retry around something that is not allowed to run twice, such as a payment, orders twice. Write the stack in one place, in `main()`, one layer per line, and with a comment. Otherwise nobody sees it as a whole."],
      c: ["warn","The outer one sees all calls. A cache outside the permission check is a data leak."], bad: ["decor"], o: {"mem":{"l":"In which order?","c":["Cached(Guarded(store))","Eva may see it, it is cached, now Max asks","Max gets it, without being checked"],"hl":[2]}},
      f: [["decor","mem","bad","Eva may see it, it is cached, now Max asks"]], note: "Guarded(Cached(Retry(Disk())))        # check first, then cache", m: ["Cached(Guarded(store))","Eva may see it, it is cached, now Max asks","Max gets it, without being checked"] },
    { tag: "CONCEPT", n: "The @ sign", h: "Is @decorator the same thing?", 
      p: ["Related, but not the same. The pattern wraps an **object** with an interface, at run time, and differently for each object if you wish. `@logged` wraps a **function** or class when it is defined, once and for all users. The idea is equal: the same shape outside, something in addition inside. That is why Python took the name. But in an interview you should keep the two apart, since the question comes up often.",
          "In practice: if it is about a single function, take `@`. `@cache` or `@retry` above a function is shorter than a class. If it concerns a whole object with several methods, or if it has to be decided only at the start whether there is caching at all, take the wrapper. With `@cache` above a **method** there is a further trap: `self` is part of the key, so the cache holds every object fast and is shared by all of them. A wrapper object has a cache of its own that disappears with it."],
      c: ["key","`@` wraps a function at the definition, the pattern wraps an object while the program runs."], on: ["decor"], o: {"mem":{"l":"The @ sign","c":["in the test no cache is wanted","@cache is fixed at the definition","as a wrapper simply leave the layer out"],"hl":[2]}},
      f: [["decor","mem","good","@cache is fixed at the definition"]], note: "store = Cached(Disk()) if settings.cache else Disk()", m: ["in the test no cache is wanted","@cache is fixed at the definition","as a wrapper simply leave the layer out"] },
    { tag: "CONCEPT", n: "One front", h: "What does a facade hide?", 
      p: ["To publish a picture, seven things are necessary: load, scale, add a watermark, save in three sizes, enter it in the database, empty the cache, notify the subscribers. The web site, the import and the mobile app should not each know this. A *facade* is an object or simply a **function** with one call for it: `archive.publish(\"harbour\")`. Inside it uses the parts, which remain accessible to anybody who needs something special.",
          "Good libraries have both: an easy entrance and the machinery behind it. `subprocess.run` is a facade for `Popen`, `requests.get` for sessions and connections, `shutil.copy` for opening and reading. The danger lies in growth. If everything that is missing is put into the facade, it ends as a class with sixty methods which knows all. So it should contain hardly any rules of its own. It calls things in the right order, and the rules stay in the parts."],
      c: ["key","One call for a frequent sequence. The parts stay accessible, and the rules stay in the parts."], on: ["facade"], o: {"mem":{"l":"One front","c":["archive.publish(\"harbour\")","load → scale → mark → save → notify","the caller knows one method"],"hl":[2]}},
      f: [["facade","mem","good","load → scale → mark → save → notify"]], note: "def publish(name): …        # a function is a good facade too", m: ["archive.publish(\"harbour\")","load → scale → mark → save → notify","the caller knows one method"] },
    { tag: "CONCEPT", n: "A deputy", h: "When does a proxy call the real one?", 
      p: ["A *proxy* has the same interface as the real object and decides **whether, when and how** it is asked. The *lazy* one loads the 80-megabyte picture only when somebody calls `pixels()`, while the list with 500 names is displayed at once. The *protecting* one checks the rights before. The *remote* one sends the call through the network and looks as if the object were here. And one that caches could be called a proxy or a decorator; do not argue about that.",
          "In the language you meet them often: `weakref.proxy`, the lazy `settings` of Django, `current_app` in Flask, and a related field of an ORM that is loaded at the first access. Be careful with the remote kind. A call that looks like an attribute may take 50 milliseconds and fail. Somebody will put it into a loop. So let it be seen in the code, through a method with a good name, a time limit, and exceptions of its own."],
      c: ["key","The same interface, but the proxy decides whether and when the real object is asked."], on: ["proxy"], o: {"mem":{"l":"A deputy","c":["500 pictures in the list","500 proxies, none loaded","pixels() on one: one picture is loaded"],"hl":[2]}},
      f: [["proxy","mem","good","500 proxies, none loaded"]], note: "def pixels(self): · if self._real is None: self._real = load(self.name) · return self._real.pixels()", m: ["500 pictures in the list","500 proxies, none loaded","pixels() on one: one picture is loaded"] },
    { tag: "PROBLEM", n: "See-through?", h: "How can one recognise a wrapper?", 
      p: ["It is another object, and that shows in some places. `isinstance(wrapped, Disk)` is False, as `type` is the wrapper. `wrapped is store` is False, and with `==` too, if you do not pass it on. Special methods such as `len` and `in` are looked for on the class and not passed on by `__getattr__`, as you know from the lesson about composition. And what the inner object does **itself** does not go through the wrapper: if `get_all` calls `self.get`, the log stays empty.",
          "You can hide more, for instance with a property `__class__` that returns the inner class; then `isinstance` says yes. `unittest.mock` with `spec` does that. But the more a wrapper pretends, the more surprising are the remaining differences. Better: do not ask for the class at all. Who checks for a protocol, or simply calls, does not notice the wrapper, and that is the whole reason for programming against an interface."],
      c: ["warn","`isinstance`, `is`, `len` and inner calls reveal the wrapper or go past it."], bad: ["proxy"], o: {"mem":{"l":"See-through?","c":["logged.get_all([\"a\", \"b\"])","passed on, Disk.get_all calls self.get","self is the disk: nothing in the log"],"hl":[2]}},
      f: [["proxy","mem","bad","passed on, Disk.get_all calls self.get"]], note: "__class__ = property(lambda self: type(self._inner))        # isinstance → True", m: ["logged.get_all([\"a\", \"b\"])","passed on, Disk.get_all calls self.get","self is the disk: nothing in the log"] },
    { tag: "CONCEPT", n: "Parts and wholes", h: "What is an album in an album?", 
      p: ["A photo has a size, and an album has the size of everything in it. Albums can contain further albums. Without a plan there is an `if isinstance(x, Album)` at every place. The *composite* pattern gives both the **same** method: `photo.size()` returns a number, `album.size()` returns `sum(part.size() for part in self.parts)`. The caller does not ask what he has in front of him. The recursion is hidden in this one line.",
          "You find such trees everywhere: folders and files, menus, the HTML tree, expressions in a formula, price lists with sets, departments. Two decisions have to be made. Where does `add` belong? Only into the album; a photo with an `add` that raises violates the Liskov principle. And do the parts know their parent? That helps for paths such as “Summer / Harbour”, but then each thing may lie in one album only, and moving has to change two places."],
      c: ["key","Parts and wholes have the same method. The whole asks its parts."], on: ["comp"], o: {"mem":{"l":"Parts and wholes","c":["album.size()","sum over the parts, one of them is an album again","the caller never asks which kind it is"],"hl":[2]}},
      f: [["comp","mem","good","sum over the parts, one of them is an album again"]], note: "def size(self): return sum(part.size() for part in self.parts)", m: ["album.size()","sum over the parts, one of them is an album again","the caller never asks which kind it is"] },
    { tag: "PROBLEM", n: "The circle", h: "What if an album contains itself?", 
      p: ["If someone puts “Summer” into “Best of” and later “Best of” into “Summer”, `size()` runs in a circle until the `RecursionError` comes. A tree must have no circles, and nobody checks this by itself. So let `add` check: is the new part this album itself, or does it contain it somewhere? If yes, raise. It costs a walk through the tree on adding, and saves the search for an endless loop in the night.",
          "The second question: may **one** photo lie in two albums? Then it is no tree any more but a graph, and `size()` counts it twice. For the disk space that is wrong, for the number of pages of a printed book it is right. If it has to be counted once, collect in a `set` by identity. And with very deep trees, thousands of levels, as they arise from foreign data, recursion is the wrong tool: go through it with a list as a stack. The module “Trees” shows how."],
      c: ["warn","`add` must refuse circles. A part in two places is counted twice."], bad: ["comp"], o: {"mem":{"l":"The circle","c":["summer.add(best), best.add(summer)","size() calls size() calls size()","RecursionError"],"hl":[2]}},
      f: [["comp","mem","bad","size() calls size() calls size()"]], note: "if part is self or self in part: raise ValueError(\"circle\")", m: ["summer.add(best), best.add(summer)","size() calls size() calls size()","RecursionError"] },
    { tag: "CONCEPT", n: "Two more", h: "What are bridge and flyweight for?", 
      p: ["The *bridge* separates two questions that would otherwise multiply: **what** is shown (photo, album, map) and **where** it is shown (screen, PDF, print). Instead of nine classes there are 3 + 3, and what is shown holds an object for the where: `Album(renderer=Pdf())`. You know that from the lesson about composition. The difference from the adapter is the time: the adapter repairs afterwards what does not fit, the bridge is planned from the start.",
          "The *flyweight* saves memory. Two million photos were taken with 40 cameras. If each photo has its own text with maker, lens and sensor, the same data exists two million times. Share it: `camera = CAMERAS.setdefault(key, camera)`. The condition is that the shared object is **fixed**, or a change on one affects all. Python does this itself with small whole numbers and with names in the code, and `sys.intern` does it on request for texts."],
      c: ["key","Bridge: separate what and where from the start. Flyweight: share what is equal and fixed."], on: ["decor"], o: {"mem":{"l":"Two more","c":["2 million photos, 40 cameras","each holds a reference to a shared, frozen Camera","40 objects instead of 2 million"],"hl":[2]}},
      f: [["decor","mem","good","each holds a reference to a shared, frozen Camera"]], note: "CAMERAS.setdefault(cam, cam)        # the first one stays, equal ones are dropped", m: ["2 million photos, 40 cameras","each holds a reference to a shared, frozen Camera","40 objects instead of 2 million"] },
    { tag: "TRADE-OFF", n: "Which one?", h: "How do I tell them apart?", 
      p: ["Ask what the **caller** notices. Another interface than the inner one: adapter. One simple call for many parts: facade. The same interface, and the inner one is always called, with something in addition: decorator. The same, but perhaps it is not called at all or only later: proxy. The same for one and for many: composite. Names such as `Wrapper`, `Helper` or `Manager` answer none of these, so prefer `OldArchiveAdapter`, `CachedStore`.",
          "Every layer has its price. In the error report there are five more lines, the debugger steps through five `get`s, and a newcomer has to find out where the work is done. Three layers that each do something are good, a wrapper that only passes on is rubbish. And often one line replaces the class: a function around it, a `with` block, a `@`. In interviews they like to ask for the difference between proxy and decorator. Say: the code is the same, the purpose is another, and give one example of each."],
      c: ["key","Ask what the caller notices. And remove layers that only pass on."], on: ["proxy"], o: {"mem":{"l":"Which one?","c":["a class that only passes on all calls","no other interface, nothing in addition, no control","delete it"],"hl":[2]}},
      f: [["proxy","mem","good","no other interface, nothing in addition, no control"]], note: "CachedStore, OldArchiveAdapter, LazyPhoto … not: StoreWrapper, StoreHelper", m: ["a class that only passes on all calls","no other interface, nothing in addition, no control","delete it"] },
    { tag: "RECAP", n: "Recap", h: "What do you take along?", 
      p: ["Four patterns put an object around another. The adapter gives a foreign thing your interface, and translates errors and units with it. The decorator keeps the interface and adds something, and the outer layer sees every call. The proxy decides whether and when. The facade makes one call out of many. The composite gives parts and wholes the same method and must refuse circles. Bridge and flyweight separate and share.",
          "The photo archive now has a cellar archive that looks like a normal store, a stack made of permission, cache and retry, pictures that load when they are looked at, and albums in albums. None of it has changed the class `Disk`. That is the sentence for an interview: *structural patterns extend what exists without touching it*. The next lesson deals with the cooperation of finished objects: who decides, who is told, who does what."],
      c: ["key","Change, add, control, simplify, nest: five purposes, and the code underneath stays untouched."], on: ["adapter"], o: {"mem":{"l":"Recap","c":["Guarded(Cached(Retry(OldArchive(old))))","four layers, each with one purpose","Disk was not changed"],"hl":[2]}},
      f: [["adapter","mem","good","four layers, each with one purpose"]], note: "from outside to inside: may I? · do I have it? · try again · translate", m: ["Guarded(Cached(Retry(OldArchive(old))))","four layers, each with one purpose","Disk was not changed"],
      table: [["Pattern","Interface","Purpose"],["Adapter","another","make it fit"],["Decorator","the same","something in addition"],["Proxy","the same","whether and when"],["Facade","a simpler one","hide a sequence"],["Composite","the same for one and many","trees"],["Bridge","two hierarchies","what × where"],["Flyweight","shared objects","save memory"]] },
  ],
  code: { title: 'PYTHON', name: "archive.py", src: `class NotFound(Exception): pass
class Old:                                              # foreign, cannot be changed
    def fetch_image(self, number, kind): return ("ok", "harbour-pixels") if number == 17 else None
class OldArchive:                                       # adapter
    def __init__(self, old, numbers): self.old, self.numbers = old, numbers
    def get(self, name):
        answer = self.old.fetch_image(self.numbers.get(name, -1), "jpg")
        if answer is None: raise NotFound(name)         # not None, and no foreign error
        return answer[1]

class Logged:                                           # decorator
    def __init__(self, inner, lines): self.inner, self.lines = inner, lines
    def get(self, name): self.lines.append(name); return self.inner.get(name)
class Cached:
    def __init__(self, inner): self.inner, self.known = inner, {}
    def get(self, name):
        if name not in self.known: self.known[name] = self.inner.get(name)
        return self.known[name]
class Guarded:                                          # proxy: asks first
    user = None
    def __init__(self, inner, allowed): self.inner, self.allowed = inner, allowed
    def get(self, name):
        if Guarded.user not in self.allowed: raise PermissionError(Guarded.user)
        return self.inner.get(name)

old = OldArchive(Old(), {"harbour": 17})
print(old.get("harbour"))
try: old.get("mountain")
except NotFound as e: print("NotFound:", e)
for title, build in ("log outside", lambda l: Logged(Cached(old), l)), ("log inside ", lambda l: Cached(Logged(old, l))):
    lines = []; store = build(lines)
    for _ in range(3): store.get("harbour")
    print(title, "sees", len(lines))
for title, store in ("cache outside:", Cached(Guarded(old, {"Eva"}))), ("guard outside:", Guarded(Cached(old), {"Eva"})):
    Guarded.user = "Eva"; store.get("harbour")
    Guarded.user = "Max"
    try: print(title, "Max gets", store.get("harbour"))
    except PermissionError as e: print(title, "PermissionError", e)`, out: `harbour-pixels
NotFound: mountain
log outside sees 3
log inside  sees 1
cache outside: Max gets harbour-pixels
guard outside: PermissionError Max
` },
  codes: [{ title: 'PYTHON', name: "proxy.py", src: `class Photo:
    loaded = 0
    def __init__(self, name): self.name = name; Photo.loaded += 1
    def pixels(self): return f"<{self.name}>"
class LazyPhoto:
    def __init__(self, name): self.name, self._real = name, None
    def pixels(self):
        if self._real is None: self._real = Photo(self.name)
        return self._real.pixels()
photos = [LazyPhoto(f"p{i}") for i in range(500)]
print(len([p.name for p in photos]), "names shown, loaded:", Photo.loaded)
print(photos[7].pixels(), photos[7].pixels(), "loaded:", Photo.loaded)

class Disk:
    def get(self, name): return name.upper()
    def get_all(self, names): return [self.get(n) for n in names]
class Logged:
    def __init__(self, inner): self._inner, self.lines = inner, []
    def get(self, name): self.lines.append(name); return self._inner.get(name)
    def __getattr__(self, name): return getattr(self._inner, name)
disk = Disk(); log = Logged(disk)
log.get("a"); print(log.get_all(["b", "c"]), "in the log:", log.lines)
print("isinstance:", isinstance(log, Disk), "| the same:", log is disk)
class Hidden(Logged):
    __class__ = property(lambda self: type(self._inner))
h = Hidden(disk); print("pretends:", isinstance(h, Disk), "| but type says", type(h).__name__)`, out: `500 names shown, loaded: 0
<p7> <p7> loaded: 1
['B', 'C'] in the log: ['a']
isinstance: False | the same: False
pretends: True | but type says Hidden
` }, { title: 'PYTHON', name: "albums.py", src: `import sys
from dataclasses import dataclass

class Photo:
    def __init__(self, name, mb): self.name, self.mb = name, mb
    def size(self): return self.mb
    def photos(self): yield self
class Album:
    def __init__(self, name, *parts):
        self.name, self.parts = name, []
        for p in parts: self.add(p)
    def add(self, part):
        if part is self or self in getattr(part, "albums", tuple)(): raise ValueError(f"circle: {part.name} in {self.name}")
        self.parts.append(part)
    def albums(self):
        for p in self.parts:
            if isinstance(p, Album): yield p; yield from p.albums()
    def size(self): return sum(p.size() for p in self.parts)
    def photos(self):
        for p in self.parts: yield from p.photos()
harbour, boat, sea = Photo("harbour", 8), Photo("boat", 5), Photo("sea", 3)
best = Album("best", harbour)
summer = Album("summer", harbour, Album("lake", boat, sea), best)
print(summer.size(), "MB, each photo once:", sum(p.size() for p in set(summer.photos())))
for bad in (lambda: best.add(summer)), (lambda: best.add(best)):
    try: bad()
    except ValueError as e: print("ValueError:", e)
best.parts.append(summer)                               # past the check
try: summer.size()
except RecursionError: print("RecursionError")

@dataclass(frozen=True)
class Camera: maker: str; lens: str
CAMERAS = {}
def camera(maker, lens): c = Camera(maker, lens); return CAMERAS.setdefault(c, c)
shots = [camera("Ulma", f"{i % 4 * 10 + 20} mm") for i in range(10_000)]
print(len(shots), "photos,", len({id(c) for c in shots}), "camera objects")
a, b = "".join(["20", " mm"]), "".join(["20", " mm"])
print(a == b, a is b, sys.intern(a) is sys.intern(b))`, out: `24 MB, each photo once: 16
ValueError: circle: summer in best
ValueError: circle: best in best
RecursionError
10000 photos, 4 camera objects
True False True
` }],
  quiz: [["Cached(Guarded(store)): Eva may see the picture, Max may not. Eva asks first. What does Max get?",["A PermissionError","The picture, from the cache","None"],1,"The outer layer answers without asking the guard. The check belongs outside."],["The same interface, but the real object may be asked later or not at all. Which pattern?",["Adapter","Facade","Proxy"],2,"A proxy controls whether and when. A decorator always passes on and adds something."],["Logged(disk).get_all(names), where Disk.get_all calls self.get. What is in the log?",["All names","Nothing of it","Only the first"],1,"self is the disk, so the inner calls do not go through the wrapper."]],
  cheat: ["Adapter: another interface. Translate errors, units and empty results too.","Decorator: the same interface + something. Can be stacked: `Guarded(Cached(Retry(store)))`.","Order: the outer one sees every call. Never a cache outside the permission check.","`@` wraps a function at the definition, the pattern wraps an object at run time.","Proxy: the same interface, decides whether and when (lazy, protecting, remote).","Facade: one call for a sequence; hardly any rules of its own.","Composite: part and whole with the same method. `add` refuses circles.","Bridge: what × where as two parts. Flyweight: share equal, **fixed** objects."],
}),
/* == end structural-patterns == */
/* == behavioural-patterns == */
'behavioural-patterns': lesson({
  min: 36,
  learn: ["Hand over a rule as a function, and say when it has to be an object","Build an event bus that survives a broken subscriber","Find the leaks that forgotten subscribers leave behind","Turn actions into objects: queue, log, undo, redo","Walk through a structure without showing how it is stored","Tell strategy, command and observer apart"],
  met: ["Input", "Operation", "Result"],
  boxes: [["strategy","Strategy","route","how it is done"],["observer","Observer","bell","who is told"],["command","Command","play","an action as a thing"],["iterator","Iterator","loop","one after another"],["memento","Snapshot","clock","back to before"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Who does what?", h: "What do finished objects have to agree on?", 
      p: ["A greenhouse has sensors, valves, a pump and a small program in the middle. The objects exist, and they are put together. Now the question is how they **work together**. How much water does a bed get, and who may change this rule? Who has to know that it is too hot? What if somebody opens the wrong valve and wants to go back? If everything stands in one function, each new wish goes into this function too.",
          "The **behavioural patterns** divide such work. This lesson treats the first group. *Strategy*: the rule is exchangeable. *Observer*: whoever is interested signs up. *Command*: an action becomes an object that can be stored and undone. *Iterator*: one after another, without showing the store. In addition there are *mediator* and *memento* in short. In Python functions, generators and dataclasses take over much of it, so look for the idea and not for the class diagram."],
      c: ["key","Behavioural patterns divide work among objects: the rule, the message, the action, the order."], on: ["strategy"], o: {"mem":{"l":"Who does what?","c":["everything in one function run()","a new rule, a new listener, undo","it grows with every wish"],"hl":[2]}},
      f: [["strategy","mem","good","a new rule, a new listener, undo"]], note: "which rule? · who is told? · what is to be done? · what comes next?", m: ["everything in one function run()","a new rule, a new listener, undo","it grows with every wish"], hub: [["sys","behavioral-patterns"]] },
    { tag: "CONCEPT", n: "An exchangeable rule", h: "How does a bed get another way of watering?", 
      p: ["Tomatoes get water by the dryness of the soil, herbs by the clock, seedlings a little each time. The *strategy* pattern takes the rule out and hands it over: `water(bed, rule)`. `water` knows **when** the amount is needed, the rule knows **how** it is found. In the book it is an interface with a class per rule. In Python a function is enough, since functions are values: `water(bed, by_dryness)`.",
          "You have used this for a long time: `sorted(beds, key=…)`, `max(…, key=…)`, `json.dumps(…, default=…)`. Each time a finished process has a gap, and you put a function in. The benefit shows in the tests. Each rule is a small function with a number in and a number out, and `water` can be tested with a rule such as `lambda bed: 3`. A further rule does not touch the old ones. That is the open/closed principle with a single argument."],
      c: ["key","The process stays, the rule is handed in. In Python mostly a function."], on: ["strategy"], o: {"mem":{"l":"An exchangeable rule","c":["water(bed, by_dryness)","asks the rule: how much?","opens the valve for 4 litres"],"hl":[2]}},
      f: [["strategy","mem","good","asks the rule: how much?"]], note: "def water(bed, rule): litres = rule(bed); valve.open(bed.name, litres)", m: ["water(bed, by_dryness)","asks the rule: how much?","opens the valve for 4 litres"] },
    { tag: "CONCEPT", n: "Rules with settings", h: "When is a function no longer enough?", 
      p: ["When the rule needs **settings**. “By dryness” has a target and a factor. Three ways are open: `partial(by_dryness, target=60)`, a function that returns a function, or a small frozen dataclass with `__call__`. The dataclass has two advantages. You can see what is set when you print it, and you can compare two rules. If the rule has to remember something between the calls, or if it has more than one method (`amount` and `explain`), then take a real object with a `Protocol`.",
          "Somewhere the decision has to be made: which rule for which bed? That is the place where the `if` chain likes to return. Put a dict there, `RULES[\"tomato\"]`, in **one** place at the edge of the program, where the settings are read. Inside, nobody asks for the kind any more. If you find `if rule == \"by_dryness\"` in `water`, the pattern is there by name only. And two rules that never change do not need it; a plain `if` is easier to read."],
      c: ["key","Settings belong in the rule object. The choice belongs in one dict at the edge."], on: ["strategy"], o: {"mem":{"l":"Rules with settings","c":["RULES[\"tomato\"]","ByDryness(target=60, factor=0.2)","water() calls it and does not know which one it is"],"hl":[2]}},
      f: [["strategy","mem","good","ByDryness(target=60, factor=0.2)"]], note: "@dataclass(frozen=True) · class ByDryness: target: int; factor: float · def __call__(self, bed): …", m: ["RULES[\"tomato\"]","ByDryness(target=60, factor=0.2)","water() calls it and does not know which one it is"] },
    { tag: "CONCEPT", n: "Sign up", h: "Who has to know that it is too hot?", 
      p: ["The sensor measures 38 degrees. The fan should start, the gardener should get a message, and the value belongs in the diary. If the sensor calls all three, it knows things that are none of its business, and for the fourth it has to be changed. With the *observer* pattern the direction is turned round: the sensor has a **list of subscribers**, and whoever is interested signs up. `sensor.subscribe(fan.on_heat)`. The sensor only says “38 degrees” and does not know who listens.",
          "If there are many kinds of message, one places a small *bus* between them: a dict from the kind of event to a list of functions. An event is best a frozen dataclass, `TooHot(house=\"A\", degrees=38)`, named in the past or as a fact. Do not send the sensor itself, but what is necessary. You meet the pattern in the handlers of `logging`, in the signals of Django, and in every user interface with `on_click`."],
      c: ["key","The sender has a list of functions. Who is interested signs up; the sender knows nobody."], on: ["observer"], o: {"mem":{"l":"Sign up","c":["bus.publish(TooHot(\"A\", 38))","for each function in the list: fn(event)","fan, message, diary"],"hl":[2]}},
      f: [["observer","mem","good","for each function in the list: fn(event)"]], note: "bus.subscribe(TooHot, fan.on_heat) · bus.publish(TooHot(\"A\", 38))", m: ["bus.publish(TooHot(\"A\", 38))","for each function in the list: fn(event)","fan, message, diary"] },
    { tag: "PROBLEM", n: "One fails", h: "What if the message cannot be sent?", 
      p: ["In the simple version `for fn in self.subs: fn(event)`, the first one that raises stops the loop. The mail server is down, so the diary gets nothing, and even the sensor sees an exception that does not concern it. Who was listed earlier got the event, who was later did not. So catch per subscriber, write it to the log with its traceback, and go on. If the caller has to know, collect the errors and raise an `ExceptionGroup` at the end.",
          "The second trap: a subscriber signs off **while** the list is being gone through. Then everything moves up by one place, and the next one is skipped, without any error. Go through a copy, `for fn in list(self.subs)`. The third one is the **order**. Do not rely on it. If the fan has to run before the message goes out, this is a sequence and no announcement: write both lines one below the other in a function."],
      c: ["warn","Catch errors per subscriber, go through a copy of the list, and do not build on the order."], bad: ["observer"], o: {"mem":{"l":"One fails","c":["fan, mail (raises), diary","the loop ends at the second","the diary never hears about it"],"hl":[2]}},
      f: [["observer","mem","bad","the loop ends at the second"]], note: "for fn in list(self.subs): · try: fn(event) · except Exception: log.exception(\"subscriber %r\", fn)", m: ["fan, mail (raises), diary","the loop ends at the second","the diary never hears about it"] },
    { tag: "PROBLEM", n: "Forgotten listeners", h: "Why does the closed window still react?", 
      p: ["Somebody opens the display of house A, which subscribes to the sensor. Later the window is closed, but the list of the sensor still holds `window.on_heat`. A bound method holds its object. So the window is never released, it reacts to each measurement, and after a hundred openings a hundred dead windows are working. This is the most frequent **memory leak** in programs with events. Every subscription needs an end: let `subscribe` return a function that signs off, or make it a `with` block.",
          "Weak references help as well, but with a trap. `weakref.ref(window.on_heat)` is dead **at once**, because Python creates the bound method anew at each access and nobody holds it. That is what `weakref.WeakMethod` is for; it holds the object and the function separately. And a lambda in a weak list disappears immediately as well. So the explicit way is clearer: who signs up also signs off. Test it: after closing, the number of subscribers must be as before."],
      c: ["warn","A subscription holds the object alive. Each `subscribe` needs its `unsubscribe`."], bad: ["observer"], o: {"mem":{"l":"Forgotten listeners","c":["window closed, but still in the list","sensor → method → window","100 dead windows react"],"hl":[2]}},
      f: [["observer","mem","bad","sensor → method → window"]], note: "off = bus.subscribe(TooHot, window.on_heat) … off()", m: ["window closed, but still in the list","sensor → method → window","100 dead windows react"] },
    { tag: "PROBLEM", n: "Where does it go?", h: "When does the event come too early?", 
      p: ["An event has to be **true**. If you publish “bed harvested” and the saving fails after that, the customers have a message about something that never happened. So first save, then publish; collect the events during the work and hand them out after the commit. And in an ordinary bus all of it happens **in the same call**: if the mail takes two seconds, the sensor waits for two seconds. What is slow or must not be lost belongs in a queue with a worker of its own.",
          "Then there is the loss of overview. A triggers B, B triggers C, and C changes something that triggers A. From the code of the sensor you can no longer see what happens, and a search for `publish` ends at a list. So use events where the sender really does not care, and direct calls where something **has to** happen. And keep the chain short: a subscriber should preferably not publish any further events."],
      c: ["warn","First save, then announce. Slow and important things into a queue. Keep chains short."], bad: ["observer"], o: {"mem":{"l":"Where does it go?","c":["publish, then commit fails","the message is out","it reports something that never happened"],"hl":[2]}},
      f: [["observer","mem","bad","the message is out"]], note: "what must happen → call it. What others may find interesting → publish it.", m: ["publish, then commit fails","the message is out","it reports something that never happened"] },
    { tag: "CONCEPT", n: "An action as a thing", h: "What do I gain if opening a valve is an object?", 
      p: ["`valve.open(\"B2\", 4)` happens and is gone. As an object, `OpenValve(bed=\"B2\", litres=4)`, the action exists **before** and **after** it is carried out. You can put it in a queue, carry it out tonight, write it to the log, show it to somebody for approval, repeat it after an error, or take it back. This is the *command* pattern: an object with all the details and a method `execute`. Who carries it out does not have to know what it does.",
          "In the simplest form it is a function without arguments, for instance `partial(valve.open, \"B2\", 4)`, which is enough for “later”. But a `partial` can hardly be stored or read by a human being. A frozen dataclass can be printed, compared, and turned into JSON. So take the function if it is only about time, and the dataclass if the action has to leave the program or has to be taken back."],
      c: ["key","An action with all its details as an object: store it, send it, show it, carry it out later."], on: ["command"], o: {"mem":{"l":"An action as a thing","c":["OpenValve(\"B2\", 4)","waits in the queue until 10 p.m.","execute(house) opens the valve"],"hl":[2]}},
      f: [["command","mem","good","waits in the queue until 10 p.m."]], note: "@dataclass(frozen=True) · class OpenValve: bed: str; litres: int · def execute(self, house): …", m: ["OpenValve(\"B2\", 4)","waits in the queue until 10 p.m.","execute(house) opens the valve"] },
    { tag: "SOLUTION", n: "Undo", h: "How does undo work?", 
      p: ["Each command gets a second method, `undo`, and carried out commands are put on a stack. “Undo” takes the top one, calls `undo`, and puts it on a second stack for “redo”. If after an undo a **new** action comes, the second stack has to be emptied, since the future that was there has become invalid. That is forgotten in most first versions, and it is the question that interviewers wait for.",
          "`undo` needs what was there before. For “set target to 60” the opposite is not “set to 0” but “set to the **old** value”, and it is known only when the command is carried out. So `execute` notes it. And not every action can be taken back: the water is in the soil. There you can at best do something that balances it, close the valve and skip the next time. For such *compensations* in large systems see the lesson about sagas."],
      c: ["key","Two stacks. `execute` notes the old value. A new action empties the redo stack."], on: ["command"], o: {"mem":{"l":"Undo","c":["set 60, set 70, undo, set 50","redo would bring back 70","so it is emptied at “set 50”"],"hl":[2]}},
      f: [["command","mem","good","redo would bring back 70"]], note: "def do(self, cmd): cmd.execute(self.house); self.done.append(cmd); self.undone.clear()", m: ["set 60, set 70, undo, set 50","redo would bring back 70","so it is emptied at “set 50”"], hub: [["sys","distributed-transactions"]] },
    { tag: "CASE", n: "From outside", h: "A language model wants to open a valve. What now?", 
      p: ["The greenhouse gets an assistant. The model answers with a *tool call*: a name and JSON with arguments. It cannot carry out anything, it sends a **command as data**. Your program decides. It looks up the name in a dict of permitted commands, checks the arguments (does bed B9 exist, are 400 litres sensible?), asks a person for risky ones, carries it out and writes it down. Precisely the same path is used by job queues such as Celery, and by messages between services.",
          "Two rules follow from this. First, **never** turn a foreign name into code by means of `eval` or `getattr`; only the dict counts. Second, a command from a queue may arrive twice, because the sender repeats it if he gets no answer. “Water with 4 litres” twice makes 8. Give each command an id and remember which ones are done, or formulate it as a target state: “moisture 60” can be carried out as often as you like."],
      c: ["key","Name + data, looked up in a dict of allowed commands, checked, carried out once."], on: ["command"], o: {"mem":{"l":"From outside","c":["{\"name\": \"open_valve\", \"args\": {\"bed\": \"B9\"}}","allowed? yes. Bed known? no","refused, and the model is told why"],"hl":[2]}},
      f: [["command","mem","good","allowed? yes. Bed known? no"]], note: "cmd = ALLOWED[call[\"name\"]](**call[\"args\"])        # KeyError → refused", m: ["{\"name\": \"open_valve\", \"args\": {\"bed\": \"B9\"}}","allowed? yes. Bed known? no","refused, and the model is told why"] },
    { tag: "CONCEPT", n: "One after another", h: "How do I go through the beds without showing the store?", 
      p: ["The greenhouse keeps its beds in a dict of rows; tomorrow perhaps in a database. Who wants to go through them should write `for bed in house` and know nothing about it. The *iterator* pattern is part of the language here: `__iter__` as a generator, and `for`, `list`, `sum`, `sorted` and unpacking all work. Further orders get a name: `house.by_dryness()`, `house.in_need()`. Each of them is a generator, and the caller does not notice whether the beds are calculated or read from a file.",
          "Two details decide. `__iter__` has to return a **new** iterator each time; who returns `self` and keeps the position in the object breaks nested loops. And do not change the store while somebody is going through it: with a dict there is a `RuntimeError`, with a list elements are silently skipped. Return a copy if in doubt. And never hand out the inner list just because it is easier, because then somebody will append to it."],
      c: ["key","`__iter__` as a generator, a method with a name for every further order. Never the inner list."], on: ["iterator"], o: {"mem":{"l":"One after another","c":["for bed in house","__iter__ starts a new generator","row by row, without the caller seeing the rows"],"hl":[2]}},
      f: [["iterator","mem","good","__iter__ starts a new generator"]], note: "def __iter__(self): · for row in self._rows.values(): yield from row", m: ["for bed in house","__iter__ starts a new generator","row by row, without the caller seeing the rows"] },
    { tag: "CONCEPT", n: "Two more", h: "What are mediator and memento for?", 
      p: ["If five devices all know each other, there are up to twenty connections. The fan must not run if the window is open, the pump not if the fan needs the current. A *mediator* takes these rules to one place: each device reports to the **control**, and only this one decides and gives orders. The devices become simple and can be tested one by one. The danger is clear as well: the control knows all and grows. Divide it by topics as soon as it gets too big.",
          "A *memento* is a **snapshot** of a state that you can return to. Before a risky change you store `snapshot = replace(settings)`, or for a whole object a deep copy, and on failure you put it back. With fixed objects this is free of charge: simply keep the old one. Compared with undo by command: the snapshot needs no opposite action, but more memory. Databases do both, and agents that work for a long time store such checkpoints in order to be able to go on."],
      c: ["key","Mediator: the rules between devices in one place. Memento: keep the old state, put it back."], on: ["memento"], o: {"mem":{"l":"Two more","c":["before = house.settings · change fails","house.settings = before","as if nothing had happened"],"hl":[2]}},
      f: [["memento","mem","good","house.settings = before"]], note: "fan → control ← window        not: fan ↔ window ↔ pump ↔ fan", m: ["before = house.settings · change fails","house.settings = before","as if nothing had happened"] },
    { tag: "TRADE-OFF", n: "Which one?", h: "How do I tell them apart?", 
      p: ["In all of them a function is handed over in the end, so the code looks similar. Ask for the **purpose**. Is it about *how* something that happens anyway is calculated? Strategy. The caller needs the result at once. Is it about *what* is to be done, perhaps later, perhaps somewhere else? Command. Is it about *who* wants to hear about it? Observer. The sender does not need an answer and does not know how many there are.",
          "And think of the price. Every one of these patterns makes it harder to follow the code by reading, since the call no longer says what happens. In return you can change a part without touching the rest. So begin with a direct call and an `if`. The second rule is still no reason; the third one is, or a rule that is set from outside. In an interview start with the problem, give the smallest Python form, and say when you would take the class."],
      c: ["key","How: strategy. What and when: command. Who is told: observer."], on: ["command"], o: {"mem":{"l":"Which one?","c":["one rule, one listener, no undo","a direct call says the same","no pattern"],"hl":[2]}},
      f: [["command","mem","good","a direct call says the same"]], note: "sorted(key=…) · queue.put(cmd) · bus.publish(event)", m: ["one rule, one listener, no undo","a direct call says the same","no pattern"] },
    { tag: "RECAP", n: "Recap", h: "What do you take along?", 
      p: ["A rule that changes is handed over, as a function or as a small object with settings. Who is interested signs up, and the sender goes through a copy of the list, catches errors per subscriber, and announces only what is true. An action as an object can wait, be written down, be checked and be taken back. Going through is the job of a generator. The mediator gathers rules between devices, and the memento keeps the old state.",
          "The greenhouse now has a rule per kind of plant in a dict, three listeners that know nothing of each other, and a list of commands with undo. Even the assistant comes in through the same door. All these patterns have a class diagram in the book, and in Python most of them are a function, a list, a dataclass and a generator. The next lesson continues with states, skeletons, chains and visitors."],
      c: ["key","Hand over the rule, sign up for the event, store the action, yield one after another."], on: ["strategy"], o: {"mem":{"l":"Recap","c":["TooHot → fan, message, diary","rule per bed, command with undo","each part can be exchanged on its own"],"hl":[2]}},
      f: [["strategy","mem","good","rule per bed, command with undo"]], note: "function · list of functions · dataclass with execute/undo · generator", m: ["TooHot → fan, message, diary","rule per bed, command with undo","each part can be exchanged on its own"],
      table: [["Pattern","Question","In Python"],["Strategy","how?","function, callable dataclass"],["Observer","who is told?","list of functions, bus"],["Command","what, and when?","partial, dataclass"],["Iterator","what comes next?","generator"],["Mediator","who decides?","one control object"],["Memento","what was before?","keep the frozen object"]] },
  ],
  code: { title: 'PYTHON', name: "rules.py", src: `from dataclasses import dataclass
from functools import partial

@dataclass
class Bed: name: str; kind: str; moisture: int
def water(bed, rule): return f"{bed.name}: {rule(bed)} l"          # the process

def always(bed, litres): return litres
@dataclass(frozen=True)
class ByDryness:                                                   # a rule with settings
    target: int
    factor: float
    def __call__(self, bed): return round(max(0, self.target - bed.moisture) * self.factor)
RULES = {"tomato": ByDryness(60, 0.2), "herb": partial(always, litres=1)}   # the choice, in one place

beds = [Bed("B1", "tomato", 30), Bed("B2", "herb", 50), Bed("B3", "tomato", 75)]
print(" | ".join(water(b, RULES[b.kind]) for b in beds))
print(water(beds[0], lambda bed: 3), "| same rule:", ByDryness(60, 0.2) == RULES["tomato"], RULES["tomato"])

class House:
    def __init__(self, beds):
        self._rows = {}
        for b in beds: self._rows.setdefault(b.kind, []).append(b)
    def __iter__(self):
        for row in self._rows.values(): yield from row
    def in_need(self, below): return (b.name for b in sorted(self, key=lambda b: b.moisture) if b.moisture < below)
house = House(beds)
print([b.name for b in house], "| in need:", list(house.in_need(60)), "| pairs:", sum(1 for a in house for b in house))
class Broken(House):                                               # keeps the position in itself
    def __iter__(self): self.i = iter([b for r in self._rows.values() for b in r]); return self
    def __next__(self): return next(self.i)
b = Broken(beds); print("position in the object, pairs:", sum(1 for x in b for y in b))`, out: `B1: 6 l | B2: 1 l | B3: 0 l
B1: 3 l | same rule: True ByDryness(target=60, factor=0.2)
['B1', 'B3', 'B2'] | in need: ['B1', 'B2'] | pairs: 9
position in the object, pairs: 3
` },
  codes: [{ title: 'PYTHON', name: "bus.py", src: `import gc, weakref
from collections import defaultdict
from dataclasses import dataclass

@dataclass(frozen=True)
class TooHot: house: str; degrees: int
class Bus:
    def __init__(self): self.subs, self.errors = defaultdict(list), []
    def subscribe(self, kind, fn):
        self.subs[kind].append(fn)
        return lambda: self.subs[kind].remove(fn)
    def publish(self, event):
        for fn in list(self.subs[type(event)]):                    # a copy
            try: fn(event)
            except Exception as e: self.errors.append(f"{fn.__name__}: {e}")
heard = []
def fan(e): heard.append("fan")
def mail(e): raise ConnectionError("mail server is down")
def diary(e): heard.append(f"diary {e.degrees}")
bus = Bus()
for fn in (fan, mail, diary): bus.subscribe(TooHot, fn)
bus.publish(TooHot("A", 38)); print(heard, bus.errors)

names, subs = [], []                                               # signing off inside the loop
def once(e): names.append("once"); subs.remove(once)
def second(e): names.append("second")
subs += [once, second]
for fn in subs: fn(None)
print("without a copy only:", names)

class Window:
    def on_heat(self, e): pass
bus = Bus(); w = Window(); alive = weakref.ref(w)
off = bus.subscribe(TooHot, w.on_heat)
del w; gc.collect(); print("closed, still alive:", alive() is not None)
off(); del off; gc.collect(); print("signed off, still alive:", alive() is not None)
w = Window()
print("ref to the method:", weakref.ref(w.on_heat)(), "| WeakMethod works:", weakref.WeakMethod(w.on_heat)() is not None)`, out: `['fan', 'diary 38'] ['mail: mail server is down']
without a copy only: ['once']
closed, still alive: True
signed off, still alive: False
ref to the method: None | WeakMethod works: True
` }, { title: 'PYTHON', name: "commands.py", src: `from dataclasses import dataclass, field

class House:
    def __init__(self): self.targets, self.litres = {"B1": 40, "B2": 40}, 0
@dataclass
class SetTarget:
    bed: str; value: int
    old: int | None = field(default=None, init=False, repr=False)
    def execute(self, house): self.old = house.targets[self.bed]; house.targets[self.bed] = self.value
    def undo(self, house): house.targets[self.bed] = self.old
class History:
    def __init__(self, house): self.house, self.done, self.undone = house, [], []
    def do(self, cmd): cmd.execute(self.house); self.done.append(cmd); self.undone.clear()
    def undo(self): cmd = self.done.pop(); cmd.undo(self.house); self.undone.append(cmd)
    def redo(self):
        if not self.undone: return "nothing to redo"
        cmd = self.undone.pop(); cmd.execute(self.house); self.done.append(cmd); return "redone"
house = House(); h = History(house); show = lambda: house.targets["B1"]
h.do(SetTarget("B1", 60)); h.do(SetTarget("B1", 70)); print("set:", show())
h.undo(); print("undo:", show(), "|", h.redo(), show())
h.undo(); h.do(SetTarget("B1", 50)); print("new action:", show(), "|", h.redo())
print("log:", h.done)

ALLOWED, seen = {"set_target": SetTarget}, set()                   # commands from outside
def receive(msg):
    if msg["id"] in seen: return "already done"
    if msg["name"] not in ALLOWED: return f"refused: {msg['name']}"
    cmd = ALLOWED[msg["name"]](**msg["args"])
    if cmd.bed not in house.targets: return f"refused: no bed {cmd.bed}"
    h.do(cmd); seen.add(msg["id"]); return f"done: {cmd}"
good = {"id": 1, "name": "set_target", "args": {"bed": "B2", "value": 55}}
for msg in (good, good, {"id": 2, "name": "delete_all", "args": {}}, {"id": 3, "name": "set_target", "args": {"bed": "B9", "value": 1}}):
    print(receive(msg))`, out: `set: 70
undo: 60 | redone 70
new action: 50 | nothing to redo
log: [SetTarget(bed='B1', value=60), SetTarget(bed='B1', value=50)]
done: SetTarget(bed='B2', value=55)
already done
refused: delete_all
refused: no bed B9
` }],
  quiz: [["After undo the user does something new. What has to happen to the redo stack?",["Nothing","It is emptied","It is carried out"],1,"The undone actions belonged to another course of events."],["for fn in subs: fn(event). One of them removes itself from subs. What happens?",["A RuntimeError","The next one is skipped","Nothing special"],1,"The list moves up by one, and the loop goes on at the next index. So go through a copy."],["The saving fails after the event has been published. What is the result?",["Nothing, both are undone","Listeners act on something that never happened","The event comes again"],1,"First save, then announce."]],
  cheat: ["Strategy: **how**. Hand in a function; with settings a frozen dataclass with `__call__`.","The choice of the rule: one dict at the edge, no `if` inside.","Observer: **who is told**. Go through a copy, catch per subscriber, do not rely on the order.","A subscription keeps the object alive: `off = subscribe(…)` … `off()`. Methods: `WeakMethod`.","First save, then publish. Slow or important: a queue. What *must* happen: a direct call.","Command: **what and when**. Dataclass with `execute`; undo needs the old value.","Undo/redo: two stacks, a new action empties redo. From outside: dict of allowed names + id.","Iterator: `__iter__` as a generator, new each time. Memento: keep the old, fixed state."],
}),
/* == end behavioural-patterns == */
/* == behavioural-patterns-2 == */
'behavioural-patterns-2': lesson({
  min: 36,
  learn: ["Replace scattered status checks by a transition table","Decide between a table and state classes","Change a status safely when two requests come at once","Write a template method with required steps and hooks","Build a chain of handlers and mind its end and its order","Add new operations to a structure with a visitor, singledispatch or match"],
  met: ["Input", "Operation", "Result"],
  boxes: [["state","State","route","what is allowed now?"],["template","Template","file","fixed order"],["chain","Chain","link","who is responsible?"],["visitor","Visitor","search","a new operation"],["table","Table","grid","from, event, to"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The second group", h: "What does a repair need besides the right parts?", 
      p: ["A bicycle workshop takes in a bike. It is looked at, the customer agrees to the price, the repair begins, it is finished, and somebody collects it. At each point other things are allowed: nobody may collect a bike that stands there in pieces. For every kind of bike the estimate is made in the same order. Who agrees to the costs depends on the amount. And out of the list of parts somebody wants the price, somebody else the weight, and next week a printed sheet.",
          "Four patterns answer these four questions. *State*: what is allowed depends on where the thing stands. *Template method*: the order is fixed, single steps differ. *Chain of responsibility*: one after another looks whether it is responsible. *Visitor*: new operations for a structure that remains. Python has tools of its own for each, a dict, a function, a list, `singledispatch` and `match`, and in this lesson you see both versions side by side."],
      c: ["key","What is allowed now? In which order? Who is responsible? What else can be done with it?"], on: ["state"], o: {"mem":{"l":"The second group","c":["a bike in the workshop","received → estimated → in repair → ready → collected","other things are allowed at each point"],"hl":[2]}},
      f: [["state","mem","good","received → estimated → in repair → ready → collected"]], note: "State · Template method · Chain of responsibility · Visitor", m: ["a bike in the workshop","received → estimated → in repair → ready → collected","other things are allowed at each point"] },
    { tag: "PROBLEM", n: "if, if, if", h: "Why does a bike get collected in pieces?", 
      p: ["The first version has a field `status` with a text, and each method asks: `if self.status == \"ready\"`. With five states and six actions there are thirty cases, scattered over six methods. Nobody can see whether all have been thought of. In `collect` the check for “in repair” is missing, so the bike goes out without its brakes. In another place it says `\"Ready\"` with a capital letter, and the comparison is simply false.",
          "The worst about it is that there is no place at which you can **read** what is allowed. If the owner asks whether an estimate can be cancelled, you have to read six methods. When a new state is added, “waiting for a part”, you have to go through all of them again, and no test tells you which one you have forgotten. Such `if` chains over the same field in several methods are the sign for the patterns in the next three steps."],
      c: ["warn","The rules are scattered over all methods. What nobody thought of is allowed."], bad: ["state"], o: {"mem":{"l":"if, if, if","c":["bike.collect() while it is in repair","the method asks only for “received”","out it goes, without brakes"],"hl":[2]}},
      f: [["state","mem","bad","the method asks only for “received”"]], note: "if self.status == \"Ready\": …        # the others write \"ready\"", m: ["bike.collect() while it is in repair","the method asks only for “received”","out it goes, without brakes"] },
    { tag: "SOLUTION", n: "Write it down", h: "How do I see all the rules at once?", 
      p: ["Put them in a **table**: a dict from `(state, event)` to the next state. `(READY, \"collect\"): COLLECTED`. Everything that is in there is allowed, everything else is an error, and this is the big change: what was forgotten is now **forbidden** instead of allowed. The states are an `Enum`, so a typing mistake raises at once. The code to move on is one single function with three lines, and it never has to be touched again.",
          "A table can do still more, because it is data. You can draw a picture from it, offer only the permitted buttons in the web site, and let a test check whether each state can be reached and whether there is a way out of each one. If something has to happen at a transition, for example a message, add a function as a second value. Agents that work with a language model are often built in the same way: states such as “plan”, “act”, “check”, and a table for what comes next."],
      c: ["key","A dict of (state, event) → next state. What is not in there is forbidden."], on: ["table"], o: {"mem":{"l":"Write it down","c":["(IN_REPAIR, \"collect\")","not in the table","an error: not possible in state IN_REPAIR"],"hl":[2]}},
      f: [["table","mem","good","not in the table"]], note: "TABLE = {(S.READY, \"collect\"): S.COLLECTED, …}", m: ["(IN_REPAIR, \"collect\")","not in the table","an error: not possible in state IN_REPAIR"] },
    { tag: "SOLUTION", n: "A class per state", h: "When does a state become a class of its own?", 
      p: ["If the states do not only differ in what comes next but in what they **do**. In the state “in repair” the price is calculated by the hour, in “estimated” it is the sum offered, in “ready” there is a fee for each day of storage. Then each state becomes a small class with the same methods, `price(job)`, `collect(job)`, and the repair holds the current one: `self.state = InRepair()`. Calls are passed on: `def collect(self): self.state.collect(self)`. That is the *state* pattern of the book.",
          "The base class raises for everything, and each state only writes what it can do. So again the forgotten is forbidden. The next state is set by the state itself, `job.state = Collected()`. It looks like strategy, for an object holds an exchangeable other one. The difference: a strategy is chosen from **outside** and mostly stays, whereas states replace **one another** and know their successors. The price is many small classes, and the whole picture is scattered again, unlike in a table."],
      c: ["key","States which behave differently: a class each. States which only follow each other: a table."], on: ["state"], o: {"mem":{"l":"A class per state","c":["job.collect() → job.state.collect(job)","Ready: hand over, job.state = Collected()","the next call lands at Collected"],"hl":[2]}},
      f: [["state","mem","good","Ready: hand over, job.state = Collected()"]], note: "class State: · def collect(self, job): raise NotAllowed(type(self).__name__)", m: ["job.collect() → job.state.collect(job)","Ready: hand over, job.state = Collected()","the next call lands at Collected"] },
    { tag: "PROBLEM", n: "Two at once", h: "What if two people press the button?", 
      p: ["The table stands in the program, the state in the **database**. Two requests arrive at the same time: “start repair” and “cancel”. Both read `estimated`, both are allowed, and both write. The last one wins, and the mechanic repairs a cancelled bike. The remedy is to write with a condition: `UPDATE job SET status='in_repair' WHERE id=7 AND status='estimated'`. If no row was changed, somebody was faster, and you report that. The module “Databases, SQL & ORMs” has more on it.",
          "Further points for practice. Write **every** change into a list with the time and the person; the question “since when?” comes for certain. Actions with an effect outside, such as a payment or a message, belong after the saving. An event that comes twice should do no harm: “finish” for a bike that is ready already can be answered with “yes, it is”. And old rows must be readable when a state is renamed, so store a fixed short name and not the place in the `Enum`."],
      c: ["warn","Checking and writing have to be one step, or two are allowed at the same time."], bad: ["table"], o: {"mem":{"l":"Two at once","c":["start and cancel both read “estimated”","both write","a cancelled bike is repaired"],"hl":[2]}},
      f: [["table","mem","bad","both write"]], note: "UPDATE … SET status = 'in_repair' WHERE id = 7 AND status = 'estimated'", m: ["start and cancel both read “estimated”","both write","a cancelled bike is repaired"] },
    { tag: "CONCEPT", n: "The fixed order", h: "What is the same in each estimate?", 
      p: ["For a city bike, a racing bike and an electric one, the order is always: look at it, list the parts, add the working time, add the tax, print. The *template method* writes the order down **once** in the base class: `def estimate(self, bike)` calls `self.inspect`, `self.hours`, `self.parts`. Subclasses fill in the steps. Who calls `estimate` always gets the whole process, and no subclass can forget the tax. In the book there is a catchword for this: “don’t call us, we’ll call you”.",
          "There are two kinds of steps. **Required** ones are an `@abstractmethod`, and without them no object can be created. **Hooks** have a default, mostly nothing: `def extras(self, bike): return []`, and only the electric bike overrides it for the battery. You know this from `unittest.TestCase`, where `run` is the template and `setUp`, the test and `tearDown` are the steps. The factory method of the lesson about creating is such a step which creates an object."],
      c: ["key","The order stands in the base class once. Required steps are abstract, hooks have a default."], on: ["template"], o: {"mem":{"l":"The fixed order","c":["ElectricEstimate().estimate(bike)","the base class: inspect, parts, extras, tax","only extras was overridden"],"hl":[2]}},
      f: [["template","mem","good","the base class: inspect, parts, extras, tax"]], note: "def estimate(self, bike): return self.tax(self.parts(bike) + self.extras(bike))", m: ["ElectricEstimate().estimate(bike)","the base class: inspect, parts, extras, tax","only extras was overridden"] },
    { tag: "PROBLEM", n: "Hidden order", h: "What makes template methods hard to read?", 
      p: ["You read a subclass with two small methods and do not know when they are called. The sequence lies in another file. Worse is a step that secretly relies on another: `parts` uses `self.size`, which `inspect` has stored before. If somebody changes the order, the error appears far away. So hand over values as arguments and results instead of leaving them in `self`. And write down in the base class what each step gets, returns, and may not do.",
          "The second trap is the `super()` call. If the base class has an important action in a hook and the subclass overrides it without `super()`, it is missing without any message. So a hook should be **empty** by default, and what is important belongs into the template itself. Third: two kinds of variation lead to many classes again. Then hand the steps over as functions: `estimate(bike, parts=…, extras=…)`. That is a strategy per step, it is easier to test, and needs no inheritance."],
      c: ["warn","No secret order between steps, no important action in a hook that can be overridden."], bad: ["template"], o: {"mem":{"l":"Hidden order","c":["the subclass overrides inspect() without super()","self.size was set there","AttributeError in parts(), somewhere else"],"hl":[2]}},
      f: [["template","mem","bad","self.size was set there"]], note: "def estimate(bike, parts, extras=lambda b: []): …        # steps as functions", m: ["the subclass overrides inspect() without super()","self.size was set there","AttributeError in parts(), somewhere else"] },
    { tag: "CONCEPT", n: "Who is responsible?", h: "Who agrees to 240 euros?", 
      p: ["Up to 50 euros the mechanic decides, up to 300 the master, above that the owner. As an `if` chain everybody knows all the limits. With the *chain of responsibility* each of them looks at the case, answers it, or passes it on to the next. The sender talks only to the first one and does not know who answers in the end. In Python this is a **list of functions**: each returns an answer or `None`, and a loop takes the first answer.",
          "This has practical advantages. The list can be changed while the program runs: on Saturday the master is missing, so he is left out. Every function can be tested alone. And the order is visible in one line. You find the pattern when a language model fails and the next one is asked, in searching for a setting (argument, environment, file, default), in the MRO, where Python looks class by class, and in `except` blocks, of which the first suitable one gets the error."],
      c: ["key","A list of handlers. The first one who feels responsible answers; the rest are not asked."], on: ["chain"], o: {"mem":{"l":"Who is responsible?","c":["240 euros","mechanic: None · master: yes","the owner is not asked"],"hl":[2]}},
      f: [["chain","mem","good","mechanic: None · master: yes"]], note: "return next((a for h in HANDLERS if (a := h(case)) is not None), None)", m: ["240 euros","mechanic: None · master: yes","the owner is not asked"] },
    { tag: "CONCEPT", n: "The onion", h: "What is the difference in web middleware?", 
      p: ["In a web framework each part of the chain can do something **before and after** it. It gets the request and a function for the rest: `def timing(request, nxt)`. It may call `nxt(request)` and then look at the answer, change it, or not call it at all and answer itself: “401, please log in”. So the layers lie around the core like the skins of an onion. The way in goes from outside to inside, the way back from inside to outside.",
          "Technically it is a chain of functions that are wrapped around one another. `reduce`, or a loop from the back, makes **one** function of the list, with the view in the middle. That is how the middleware of Django, Starlette and many libraries for language models works: there one layer checks for forbidden contents, one counts the tokens, one repeats after an error. The relationship to the decorator pattern is close: the same shape outside, something in addition, and the freedom not to ask inside."],
      c: ["key","Each layer gets the request and “the rest”. It may act before, after, or instead of it."], on: ["chain"], o: {"mem":{"l":"The onion","c":["log( auth( view ) )","auth does not call nxt","401, and log still sees the answer"],"hl":[2]}},
      f: [["chain","mem","good","auth does not call nxt"]], note: "def auth(req, nxt): return nxt(req) if req.get(\"user\") else \"401\"", m: ["log( auth( view ) )","auth does not call nxt","401, and log still sees the answer"] },
    { tag: "PROBLEM", n: "The end of the chain", h: "And if nobody feels responsible?", 
      p: ["Then a naive chain returns `None`, and it is taken for a “no”, or it fails much later. Every chain needs an **end** that always answers: a default, or an error with a clear text. Also distinguish “I am not responsible” from “I have looked and the answer is nothing”. If both are `None`, the next one is asked although the answer is already there. A special object `PASS = object()` separates the two.",
          "The order is a rule as well. If the owner stands at the front, everything lands with them. In `except`, `Exception` before `ValueError` catches all. Check the order with a test, or calculate it: sort by the limit. With an onion, a layer that forgets to `return` what `nxt` gives swallows the answer. And with ten layers nobody sees any more where the time goes. So measure per layer, and keep the list in one place."],
      c: ["warn","An end that always answers, a sign of its own for “not mine”, and an order that is tested."], bad: ["chain"], o: {"mem":{"l":"The end of the chain","c":["9,000 euros, without an owner in the list","all return None","“no answer” is read as “refused”"],"hl":[2]}},
      f: [["chain","mem","bad","all return None"]], note: "HANDLERS = [mechanic, master, owner, nobody]        # nobody raises", m: ["9,000 euros, without an owner in the list","all return None","“no answer” is read as “refused”"] },
    { tag: "CONCEPT", n: "New operations", h: "How do I add the weight without changing the classes?", 
      p: ["A bike consists of parts and assemblies, a wheel for example of a rim, a tyre and spokes. The first wish is the price, then the weight, then a printed list. If each of them becomes a method, the classes grow with every wish, though they actually describe data. The *visitor* turns it round: **one class per operation**, with one method per kind of part: `visit_Part`, `visit_Assembly`. The structure remains untouched.",
          "In the book each part has a method `accept(visitor)` that calls the right method. In Python the name of the class is enough: `getattr(self, \"visit_\" + type(node).__name__)`. That is how `ast.NodeVisitor` works, and with it linters and formatters go through Python code. The trade is clear: a new operation is easy, as it is a new class. A new **kind** of part is expensive, because every visitor has to be extended. With methods in the classes it is exactly the other way round."],
      c: ["key","One class per operation. Easy: a new operation. Expensive: a new kind of node."], on: ["visitor"], o: {"mem":{"l":"New operations","c":["Weight().visit(bike)","type is Assembly → visit_Assembly","sum of the visits of its parts"],"hl":[2]}},
      f: [["visitor","mem","good","type is Assembly → visit_Assembly"]], note: "def visit(self, node): return getattr(self, \"visit_\" + type(node).__name__)(node)", m: ["Weight().visit(bike)","type is Assembly → visit_Assembly","sum of the visits of its parts"] },
    { tag: "CONCEPT", n: "Shorter in Python", h: "singledispatch or match?", 
      p: ["Mostly a **function** per operation is enough. With `@singledispatch` you write a basic version and register one for each type; Python chooses by the class of the **first** argument, along the MRO, so that subclasses are covered. Others can register their types later, which makes it suitable for libraries. With `match` all the cases stand below one another in a single function, and you take the fields apart at once: `case Assembly(name, parts)`. It suits a small, closed set of types.",
          "Mind two traps of `match`. A plain name **catches everything** and does not compare: `case READY:` puts the value into a new variable called `READY`. If you want to compare, use a dotted name, `case State.READY:`. And without `case _:` nothing happens when nothing fits; the function returns `None`. So end with `case _: raise TypeError(node)`, or with `assert_never(node)` from `typing`, so that the type checker tells you which kind you have forgotten."],
      c: ["key","`singledispatch`: open for new types. `match`: a closed set, all in one place, with an end."], on: ["visitor"], o: {"mem":{"l":"Shorter in Python","c":["case READY:","a plain name catches everything","every state counts as ready"],"hl":[2]}},
      f: [["visitor","mem","good","a plain name catches everything"]], note: "match node: · case Part(grams=g): return g · case Assembly(parts=ps): … · case _: raise TypeError(node)", m: ["case READY:","a plain name catches everything","every state counts as ready"] },
    { tag: "TRADE-OFF", n: "Which one?", h: "When is an if enough?", 
      p: ["Two states, `open` and `closed`, need no table, and three types that never grow need no visitor. Look for the signs. The same `if status` in several methods: a table, or classes if the behaviour differs. The same sequence copied with small differences: a template, or a function with steps as arguments. A list of “if that one does not know, ask the next”: a chain. Ever new operations over the same tree: visitor, `singledispatch` or `match`.",
          "In interviews they like to ask about pairs. State and strategy: states follow each other by themselves, a strategy is chosen from outside. Template method and strategy: one by inheritance and fixed at the class, the other by handing over and changeable at any time. Chain and decorator: in the chain one of them answers, with the decorator all take part. Say in one sentence what is the same, in one what differs, and then give an example from your own work."],
      c: ["key","Wait for the sign: the same question in several places. Then take the smallest form."], on: ["template"], o: {"mem":{"l":"Which one?","c":["two states, one place","an if with two branches","no table, no classes"],"hl":[2]}},
      f: [["template","mem","good","an if with two branches"]], note: "State ↔ Strategy · Template ↔ Strategy · Chain ↔ Decorator", m: ["two states, one place","an if with two branches","no table, no classes"] },
    { tag: "RECAP", n: "Recap", h: "What do you take along?", 
      p: ["What is allowed at the moment belongs in a table; whatever is missing there is forbidden. If states behave differently, they become classes. In the database the change is written with a condition. The fixed order stands once in the base class or in a function with steps as arguments. A chain asks one after another, has an end that always answers, and an order that is tested. The visitor adds operations without touching the structure.",
          "In the workshop, no bike can now leave in pieces: `(IN_REPAIR, \"collect\")` is not in the table. The estimate always contains the tax, 240 euros go to the master, and the weight was a function with two cases. You have now seen the patterns of the book in their Python form. The last lesson of this module goes up one level: how whole programs are divided so that rules, database and web stay apart."],
      c: ["key","Table, template, chain, visitor: where are we, in which order, who, and what else?"], on: ["state"], o: {"mem":{"l":"Recap","c":["collect · estimate · 240 euros · weight","four questions","a dict, a method, a list, a function"],"hl":[2]}},
      f: [["state","mem","good","four questions"]], note: "what is missing is forbidden · steps by argument · an end that answers · case _ raises", m: ["collect · estimate · 240 euros · weight","four questions","a dict, a method, a list, a function"],
      table: [["Pattern","Smallest form in Python","Trap"],["State","dict (state, event) → state","two at the same time"],["State classes","one class per state","overview is scattered"],["Template method","base class or step functions","secret order, missing super()"],["Chain","list of functions","nobody answers"],["Onion","functions with nxt","forgotten return"],["Visitor","singledispatch, match","a new kind of node"]] },
  ],
  code: { title: 'PYTHON', name: "repair.py", src: `from enum import Enum

class S(Enum): RECEIVED = "received"; ESTIMATED = "estimated"; IN_REPAIR = "in_repair"; READY = "ready"; COLLECTED = "collected"; CANCELLED = "cancelled"
TABLE = {
    (S.RECEIVED, "estimate"): S.ESTIMATED,
    (S.ESTIMATED, "agree"): S.IN_REPAIR, (S.ESTIMATED, "cancel"): S.CANCELLED,
    (S.IN_REPAIR, "finish"): S.READY,
    (S.READY, "collect"): S.COLLECTED, (S.CANCELLED, "collect"): S.COLLECTED,
}
def move(state, event):
    try: return TABLE[state, event]
    except KeyError: raise ValueError(f"{event!r} is not possible in state {state.name}") from None
state = S.RECEIVED
for event in ("estimate", "agree"): state = move(state, event)
print(state.name, "| buttons:", [e for s, e in TABLE if s is state])
try: move(state, "collect")
except ValueError as e: print("ValueError:", e)
print("no way out:", [s.name for s in S if not any(a is s for a, _ in TABLE)])

class State:                                              # a class per state
    def price(self, job): raise NotImplementedError
    def collect(self, job): raise ValueError(f"cannot be collected: {type(self).__name__}")
class InRepair(State):
    def price(self, job): return job.hours * 40
class Ready(State):
    def price(self, job): return job.hours * 40 + job.days * 2
    def collect(self, job): job.state = Collected(); return "handed over"
class Collected(State):
    def price(self, job): return 0
class Job:
    def __init__(self): self.state, self.hours, self.days = InRepair(), 3, 5
    def price(self): return self.state.price(self)
    def collect(self): return self.state.collect(self)
job = Job(); print(job.price(), end=" | ")
try: job.collect()
except ValueError as e: print(e)
job.state = Ready(); print(job.price(), "|", job.collect(), "|", type(job.state).__name__, job.price())

row = {"status": "estimated"}                             # like UPDATE … WHERE status = ?
def update(expected, new):
    if row["status"] != expected: return 0
    row["status"] = new; return 1
seen = [row["status"], row["status"]]                     # both have read the same
print("rows changed:", update(seen[0], "in_repair"), update(seen[1], "cancelled"), row)`, out: `IN_REPAIR | buttons: ['finish']
ValueError: 'collect' is not possible in state IN_REPAIR
no way out: ['COLLECTED']
120 | cannot be collected: InRepair
130 | handed over | Collected 0
rows changed: 1 0 {'status': 'in_repair'}
` },
  codes: [{ title: 'PYTHON', name: "estimate.py", src: `from abc import ABC, abstractmethod
from functools import reduce

class Estimate(ABC):
    def estimate(self, bike):                             # the template
        total = sum(p for _, p in self.parts(bike) + self.extras(bike))
        return round(total * 1.2)                         # nobody can forget the tax
    @abstractmethod
    def parts(self, bike): ...
    def extras(self, bike): return []                     # a hook
class City(Estimate):
    def parts(self, bike): return [("tyre", 20), ("chain", 30)]
class Electric(City):
    def extras(self, bike): return [("battery", 150)]
class Forgot(Estimate): pass
print(City().estimate("x"), Electric().estimate("x"))
try: Forgot()
except TypeError as e: print("TypeError:", e)

def up_to(limit, name): return lambda amount: name if amount <= limit else None
def nobody(amount): raise LookupError(f"nobody may agree to {amount}")
def ask(chain, amount): return next(a for h in chain if (a := h(amount)) is not None)
mechanic, master, owner = up_to(50, "mechanic"), up_to(300, "master"), up_to(5000, "owner")
chain = [mechanic, master, owner, nobody]
print([ask(chain, n) for n in (30, 240, 900)], "| wrong order:", ask([owner, master, mechanic], 30))
try: ask(chain, 9000)
except LookupError as e: print("LookupError:", e)

trace = []
def log(req, nxt): trace.append("log in"); a = nxt(req); trace.append(f"log out {a}"); return a
def auth(req, nxt): trace.append("auth"); return nxt(req) if req.get("user") else 401
def view(req): trace.append("view"); return 200
def build(layers, core): return reduce(lambda nxt, layer: lambda req: layer(req, nxt), reversed(layers), core)
app = build([log, auth], view)
for req in ({"user": "Eva"}, {}): trace.clear(); app(req); print(trace)`, out: `60 240
TypeError: Can't instantiate abstract class Forgot without an implementation for abstract method 'parts'
['mechanic', 'master', 'owner'] | wrong order: owner
LookupError: nobody may agree to 9000
['log in', 'auth', 'view', 'log out 200']
['log in', 'auth', 'log out 401']
` }, { title: 'PYTHON', name: "parts.py", src: `from dataclasses import dataclass
from functools import singledispatch

@dataclass
class Part: name: str; euros: int; grams: int
@dataclass
class Assembly: name: str; parts: list
wheel = Assembly("wheel", [Part("rim", 40, 500), Part("tyre", 20, 600)])
bike = Assembly("bike", [Part("frame", 300, 2000), wheel, wheel])

class Visitor:
    def visit(self, node): return getattr(self, "visit_" + type(node).__name__)(node)
class Price(Visitor):
    def visit_Part(self, n): return n.euros
    def visit_Assembly(self, n): return sum(map(self.visit, n.parts))
print("price:", Price().visit(bike))

@singledispatch
def weight(node): raise TypeError(f"unknown: {type(node).__name__}")
@weight.register
def _(node: Part): return node.grams
@weight.register
def _(node: Assembly): return sum(map(weight, node.parts))
class Carbon(Part): pass                                  # subclasses are covered
print("weight:", weight(bike), "| subclass:", weight(Carbon("seat", 90, 120)))
try: weight("bell")
except TypeError as e: print("TypeError:", e)

def sheet(node, depth=0):
    match node:
        case Part(name, euros): return [f"{'.' * depth}{name} {euros}"]
        case Assembly(name, parts): return [f"{'.' * depth}{name}"] + [x for p in parts for x in sheet(p, depth + 1)]
        case _: raise TypeError(node)
print(sheet(wheel))

READY = "ready"
def wrong(state):
    match state:
        case READY: return "ready!"                       # a new variable, no comparison
print(wrong("in pieces"))
try: compile("match s:\\n case READY: pass\\n case DONE: pass", "x", "exec")
except SyntaxError as e: print("SyntaxError:", e.msg)`, out: `price: 420
weight: 4200 | subclass: 120
TypeError: unknown: str
['wheel', '.rim 40', '.tyre 20']
ready!
SyntaxError: name capture 'READY' makes remaining patterns unreachable
` }],
  quiz: [["match state: case READY: … What does READY do here?",["It compares with the constant","It catches every value under that name","It raises a NameError"],1,"A plain name is a capture pattern. Compare with a dotted name such as State.READY."],["Two requests read status 'estimated' at the same time. What prevents that both of them succeed?",["The transition table","UPDATE … WHERE status = 'estimated'","An Enum"],1,"Checking and writing have to be one step in the database."],["What gets expensive with the visitor pattern?",["A new operation","A new kind of node","Going through the tree"],1,"Every visitor needs a further method. A new operation is just a new class."]],
  cheat: ["Same `if status` in several methods → table `(state, event): next`. What is missing is forbidden.","States which **behave** differently → a class each; the base class raises.","In the database: `UPDATE … WHERE id = ? AND status = ?`, and check the number of rows.","Template method: order in the base, required steps abstract, hooks empty by default.","Steps as arguments (`parts=…`) instead of inheritance: easier to test.","Chain: list of functions, the first answer counts, the end always answers, test the order.","Onion: `def layer(req, nxt)`; do not forget `return nxt(req)`.","Visitor: new operations easy, new kinds expensive. `singledispatch` open, `match` closed + `case _`."],
}),
/* == end behavioural-patterns-2 == */
/* == architecture-patterns == */
'architecture-patterns': lesson({
  min: 38,
  learn: ["Separate decisions from reading and writing","Write one service function per use case, for web, command line and jobs","Hide the database behind a repository without leaks","Save everything or nothing with a unit of work, and announce afterwards","Wire the parts in one place instead of fetching them everywhere","Judge how much architecture a program needs"],
  met: ["Input", "Operation", "Result"],
  boxes: [["api","Entrances","globe","web, CLI, jobs"],["svc","Services","gear","use cases"],["domain","Rules","layers","decide, no I/O"],["repo","Repository","db","fetch and keep"],["uow","Unit of work","shield","all or nothing"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "One level up", h: "Where does the rule “at most three things” belong?", 
      p: ["In a library of things you borrow drills and tents. The rules: at most three things at a time, and nothing new as long as something is overdue. The first version is one web function: it reads the JSON, asks the database, checks the rules, writes, sends a mail and builds the answer. It is ninety lines long and works. Then the desk needs a program for the command line, and every night a job is to lend things that were reserved. Where are the rules now?",
          "So far patterns have arranged single objects. Here it is about the **whole program**: which part knows what. The answer has hardly changed for years. The rules in the middle, without database and web. Around them the use cases. On the outside everything that talks to the world. This lesson gives an overview with a small example. The modules “FastAPI Architecture” and “Resilience & Architecture Patterns” go further into it."],
      c: ["key","Rules in the middle, use cases around them, and the world outside."], on: ["api"], o: {"mem":{"l":"One level up","c":["one web function of ninety lines","desk and night job need the same rules","copy them, or take them out"],"hl":[2]}},
      f: [["api","mem","good","desk and night job need the same rules"]], note: "entrance → service → rules · service → repository → database", m: ["one web function of ninety lines","desk and night job need the same rules","copy them, or take them out"] },
    { tag: "PROBLEM", n: "Everything in one", h: "Why is there no test for the rule?", 
      p: ["Because you would need a web server, a database with data, and a mail server in order to ask whether a fourth drill is refused. The rule itself is one comparison. But it sits **between** the reading and the writing, and nobody can call it alone. Such a test takes seconds and breaks when the address of the page changes. So nobody writes it, and the rule is tested by the customers.",
          "The second consequence is copying. The program for the desk gets the same lines once again. Later the limit rises to five, and it is changed in one of the two places. The third: each change touches everything. Who wants to alter the mail text has the transaction on the screen. All three have the same cause: **deciding** and **doing** are mixed. It is not about the length of the function, for ninety lines that only decide would be easy to test."],
      c: ["warn","If a rule can only be tested with web and database, it will not be tested."], bad: ["api"], o: {"mem":{"l":"Everything in one","c":["test “the fourth thing is refused”","needs server, database, mail","nobody writes it"],"hl":[2]}},
      f: [["api","mem","bad","needs server, database, mail"]], note: "def post_loan(request): json → SQL → if count >= 3 → SQL → mail → json", m: ["test “the fourth thing is refused”","needs server, database, mail","nobody writes it"] },
    { tag: "CONCEPT", n: "Only decide", h: "What does a rule without a database look like?", 
      p: ["As a plain function or a method: `decide(loans, today)` gets everything it needs as **arguments** and returns an answer: yes, or a reason why not. It reads nothing, writes nothing, and does not ask for the time. So it can be tested with a list and a date, thousands of times per second. This is called *functional core, imperative shell*: inside pure decisions, outside a thin shell that fetches data, asks the core, and does what the answer says.",
          "The rules may also stand in the objects: `member.borrow(item, today)` raises if the limit is reached. That suits when the rules belong to data that change together. But the objects should be ordinary Python classes and not inherit from the ORM, otherwise the database is back in the middle. If the classes contain only fields and all the rules are somewhere else, this is called an *anemic* model. With few rules it is fine, with many they end up scattered."],
      c: ["key","Everything in as arguments, a decision out. Time and random numbers are also arguments."], on: ["domain"], o: {"mem":{"l":"Only decide","c":["decide(three loans, 1 June)","compares, reads nothing","“limit reached”"],"hl":[2]}},
      f: [["domain","mem","good","compares, reads nothing"]], note: "def decide(loans, today): · if any(l.due < today for l in loans): return \"overdue\" · …", m: ["decide(three loans, 1 June)","compares, reads nothing","“limit reached”"] },
    { tag: "CONCEPT", n: "One use case, one function", h: "What do web, desk and night job have in common?", 
      p: ["The **use case**: lend a thing. That becomes one function, `lend(member_id, item_id, uow, today)`. It fetches the loans, asks the rule, stores the new loan, completes the transaction. This is the *service layer*. It contains the **order** of the steps, but neither HTTP nor SQL. The web function shrinks to three lines: take the numbers out of the JSON, call `lend`, make an answer out of the result. The desk program and the night job call the same function.",
          "Errors are errors of the use case: `LimitReached`, not “status 409”. Each entrance translates them into its own language: the web into a status code, the command line into a sentence and an exit code. Keep the services flat: a service which calls three others is hard to read, and it is unclear who completes the transaction. And if a use case does nothing but read one row, the function may be left out."],
      c: ["key","One function per use case with the order of the steps. No HTTP, no SQL. Entrances translate."], on: ["svc"], o: {"mem":{"l":"One use case, one function","c":["web, desk, night job","all call lend(…)","the same rules, one place"],"hl":[2]}},
      f: [["svc","mem","good","all call lend(…)"]], note: "@app.post(\"/loans\") · def post(body): return {\"id\": lend(body.member, body.item, uow, today())}", m: ["web, desk, night job","all call lend(…)","the same rules, one place"] },
    { tag: "CONCEPT", n: "Like a collection", h: "How does the service get at the loans?", 
      p: ["Through a *repository*: an object that behaves like a collection in memory, `loans.add(loan)`, `loans.of(member_id)`. Inside there is SQL or an ORM; outside one sees only methods in the language of the topic. The interface belongs to the service, as a `Protocol` with exactly the methods the use cases need, and not with everything a database can do. For the tests there is a version with a dict or a list. It has ten lines and makes the tests of all services fast.",
          "Do not expect it to make a change of database easy; that happens rarely. The benefit is another: SQL stands in one place and has names, and the service can be read like a description. The question “is that not what my ORM does?” is justified. For simple programs the session of SQLAlchemy is enough. It becomes worthwhile when the same queries appear in several places, or when the tests get slow because of the database."],
      c: ["key","Methods in the language of the topic, SQL hidden behind them, a list for the tests."], on: ["repo"], o: {"mem":{"l":"Like a collection","c":["loans.of(7)","in production: SELECT … WHERE member_id = 7","in the test: a list filtered"],"hl":[2]}},
      f: [["repo","mem","good","in production: SELECT … WHERE member_id = 7"]], note: "class Loans(Protocol): def add(self, loan) -> None: ... · def of(self, member_id) -> list[Loan]: ...", m: ["loans.of(7)","in production: SELECT … WHERE member_id = 7","in the test: a list filtered"] },
    { tag: "PROBLEM", n: "It leaks", h: "How do you recognise a repository that hides nothing?", 
      p: ["By the callers. If they pass SQL or a filter of the ORM, `loans.find(Loan.due < today)`, they know the table after all, and the version for the tests would have to understand SQL. If it returns a *query* to which one may add something, the database is asked only outside, perhaps when the session is closed already. If it returns ORM objects, then `loan.member.name` in the template triggers a further query per row, unnoticed: the N+1 problem. So return finished lists of ordinary objects.",
          "The opposite is no better: forty methods such as `find_by_name_and_date_sorted`. For lists, search pages and reports a repository is the wrong tool anyway. Write a **read function** for them that fetches exactly the columns of this page with SQL. Separating reading from changing in this way is the small form of *CQRS*, and it needs neither a second database nor events. The repository remains for what is changed according to rules."],
      c: ["warn","No SQL in, no open query out. Lists and reports get read functions of their own."], bad: ["repo"], o: {"mem":{"l":"It leaks","c":["repo returns an ORM query","the template goes through it","a query per row, after closing the session"],"hl":[2]}},
      f: [["repo","mem","bad","the template goes through it"]], note: "def overdue_list(conn, today) -> list[Row]: …        # a read function, no repository", m: ["repo returns an ORM query","the template goes through it","a query per row, after closing the session"] },
    { tag: "CONCEPT", n: "All or nothing", h: "What if the second save fails?", 
      p: ["Lending changes two things: a new loan, and the item is no longer free. If the second fails, the first must not remain. The *unit of work* puts a bracket around it: `with uow:` opens the transaction, `uow.loans` and `uow.items` both work within it, and `uow.commit()` at the end makes everything valid. If you leave the block without a commit, because of an exception or because somebody forgot it, everything is **rolled back**. That is the safe default.",
          "In the code it is a context manager, as in the lesson about `with`. The repositories therefore never commit themselves, otherwise half of it would already be fixed. The service decides, since it alone knows when the use case is complete. One use case, one transaction. And keep it short: no call to a foreign service in between, or the rows remain locked while the network is waiting. SQLAlchemy’s `Session` is such a unit of work already; your own class only makes it exchangeable for the tests."],
      c: ["key","One use case, one transaction. Without `commit()` everything is rolled back."], on: ["uow"], o: {"mem":{"l":"All or nothing","c":["add the loan, item raises","the block is left without commit","neither of them has been saved"],"hl":[2]}},
      f: [["uow","mem","good","the block is left without commit"]], note: "with uow: · uow.loans.add(loan); uow.items.take(item) · uow.commit()", m: ["add the loan, item raises","the block is left without commit","neither of them has been saved"] },
    { tag: "CONCEPT", n: "Afterwards", h: "When is the mail sent?", 
      p: ["After the commit. If it goes out before and the commit fails, somebody gets a receipt for a loan that does not exist. So the rules or the service collect **events**, `ItemLent(member=7, item=\"drill\")`, and after the commit they are handed to those who have signed up: mail, statistics, search index. That is the observer from the lesson before last, now with the right moment. The service does not know who listens, and a new listener does not change it.",
          "One gap remains. If the program crashes **between** the commit and the mail, the mail is lost. If this must not happen, write the event into a table in the **same** transaction, the *outbox*, and a small worker sends it from there and ticks it off. It may then be sent twice, so the receiver must be able to bear that. For a thank-you mail this is too much, for an invoice it is right. The module “Resilience & Architecture Patterns” builds it."],
      c: ["key","Collect the events, commit, then hand them out. What must not be lost goes into an outbox."], on: ["uow"], o: {"mem":{"l":"Afterwards","c":["commit ok, crash, mail never sent","with the outbox the row is still there","the worker sends it later"],"hl":[2]}},
      f: [["uow","mem","good","with the outbox the row is still there"]], note: "uow.commit(); for event in uow.events: bus.publish(event)", m: ["commit ok, crash, mail never sent","with the outbox the row is still there","the worker sends it later"] },
    { tag: "THEORY", n: "Who knows whom?", h: "What is the dependency rule?", 
      p: ["Draw an arrow for every `import`. The rule says: the arrows point **inwards**. The web knows the service, the service knows the rules, the rules know nobody. But how does the service get at the database if it is not allowed to import it? It says which interface it needs, `Loans`, and the SQL class outside **fulfils** it. So the import points inwards although the call goes outwards. That is dependency inversion, which you know from the lesson about SOLID.",
          "The names for it vary. *Ports and adapters* or hexagonal architecture: the interfaces are the ports, and the classes for web, SQL and mail the adapters. *Clean architecture* and the *onion* say the same with more rings. The names are less important than the test for it: can you import the rules and the services if neither the web framework nor the database library is installed? A tool such as `import-linter` checks the arrows at each commit."],
      c: ["key","Imports point inwards. The inside names an interface, the outside fulfils it."], on: ["domain"], o: {"mem":{"l":"Who knows whom?","c":["service needs Loans (Protocol)","SqlLoans outside fulfils it","the service never imports SQL"],"hl":[2]}},
      f: [["domain","mem","good","SqlLoans outside fulfils it"]], note: "web → services → rules        sql → services (Loans)        never: rules → sql", m: ["service needs Loans (Protocol)","SqlLoans outside fulfils it","the service never imports SQL"] },
    { tag: "CONCEPT", n: "In one place", h: "Who creates the SQL objects?", 
      p: ["One single place at the start: the *composition root*, mostly `main()` or `bootstrap()`. There, settings are read, `SqlUow(url)` and `SmtpMail(host)` are created, and everything is handed in. This handing in is *dependency injection*, and in Python it needs no library: arguments are enough. In FastAPI `Depends` takes over the task for each request, and the tests replace single parts by `dependency_overrides`.",
          "The opposite is the *service locator*: each function fetches what it needs from a global register, `get(\"mail\")`. That looks convenient. But the signature does not say any more what a function needs, and it is discovered only when something is missing at run time. A test has to fill the register first and clear it afterwards. A frequent quiet form is `from app import db` at the top of each file. The same goes for a DI container that is passed around and asked everywhere."],
      c: ["key","Create everything in one place and hand it in. Whoever fetches for himself hides what he needs."], on: ["svc"], o: {"mem":{"l":"In one place","c":["lend(7, \"drill\", uow, today)","the signature says it all","in the test: FakeUow() and a fixed date"],"hl":[2]}},
      f: [["svc","mem","good","the signature says it all"]], note: "def bootstrap(env): return App(uow=SqlUow(env[\"DB\"]), mail=Smtp(env[\"MAIL\"]))", m: ["lend(7, \"drill\", uow, today)","the signature says it all","in the test: FakeUow() and a fixed date"], hub: [["fast","class-dependencies"]] },
    { tag: "CONCEPT", n: "Open for others", h: "How does a new kind of reminder get in?", 
      p: ["Mail exists, now text messages are wanted, and another library of things wants letters. A *registry*, a dict from name to class filled by a decorator, makes the program open, as in the lesson about creating. If the extension is to come from a **package of its own**, you use *entry points*: the foreign package names its class in its `pyproject.toml` in a group, `things.reminders`, and your program finds it with `importlib.metadata.entry_points(group=…)`, without knowing it. That is how the plugins of pytest get in.",
          "A plugin is foreign code in your program. So describe the interface precisely as a `Protocol`, and load each one in a `try`, so that a broken one does not prevent the start but is reported. Load only what is switched on in the settings. And keep the interface small, for you can hardly change it later, as others depend on it. If there will never be foreign extensions, a plain dict is better than the whole machinery."],
      c: ["key","Inside: a dict with a decorator. From foreign packages: entry points. Load each one safely."], on: ["api"], o: {"mem":{"l":"Open for others","c":["package things-sms is installed","its entry point is found","“sms” is available without changing the program"],"hl":[2]}},
      f: [["api","mem","good","its entry point is found"]], note: "for ep in entry_points(group=\"things.reminders\"): REMINDERS[ep.name] = ep.load()", m: ["package things-sms is installed","its entry point is found","“sms” is available without changing the program"] },
    { tag: "PROBLEM", n: "Well-known mistakes", h: "How does a program look where nobody decides?", 
      p: ["The **drawer** `utils.py` with 3,000 lines: it knows everything, everybody imports it, and it is the cause of circular imports. The **god object** `Manager` with sixty methods. The **dict** that is passed through ten functions, until no one knows which keys it has; a dataclass says so. The **global client** that connects on import, so that even `--help` needs the database. And `except Exception: pass`, where the errors disappear.",
          "The opposite mistakes are as frequent. Layers that only **pass on**: a service which calls a repository which calls the ORM, all three with the same name and one line each. An interface for every class although there is one version. A microservice per table. Such programs have a beautiful diagram, and for a new field you change seven files. Both kinds have the same cause: the division does not follow what changes **together**. This question is a better guide than every drawing."],
      c: ["warn","Too little: everything knows everything. Too much: layers that only pass on. Ask what changes together."], bad: ["api"], o: {"mem":{"l":"Well-known mistakes","c":["a new field “remark”","seven files have to be changed","the layers divide what belongs together"],"hl":[2]}},
      f: [["api","mem","bad","seven files have to be changed"]], note: "utils.py · Manager · dict everywhere · connect on import · except: pass", m: ["a new field “remark”","seven files have to be changed","the layers divide what belongs together"] },
    { tag: "TRADE-OFF", n: "How much?", h: "Which layer first, and when none?", 
      p: ["Start where it hurts. A program of three hundred lines needs functions and no layers. If web and command line want the same: **services**. If the rules grow and are hard to test: take out the **decisions** first, which brings the most and costs the least. If the tests are slow because of the database: repository and unit of work. If one process sets off more and more others: events. And separate services over the network come last, since each call can then fail.",
          "An old program is not rebuilt at once. Choose **one** use case that is being changed anyway. Write a test from outside that records what it does now, take out the decision, then make the service function, and have the old web function call it. The program runs all the time, and after the third use case the form is clear to everybody. In an interview that answer is worth more than a drawing with all the rings: say what hurts, and which step helps against it."],
      c: ["key","First the decisions, then services, then repository. Use case by use case, where it hurts."], on: ["svc"], o: {"mem":{"l":"How much?","c":["pain: rules can only be tested with a database","take out decide(…)","half an hour, no new layer"],"hl":[2]}},
      f: [["svc","mem","good","take out decide(…)"]], note: "300 lines: functions · two entrances: services · slow tests: repository + uow", m: ["pain: rules can only be tested with a database","take out decide(…)","half an hour, no new layer"] },
    { tag: "RECAP", n: "Recap", h: "What do you take along?", 
      p: ["Rules decide with arguments alone, and a service per use case puts the steps in order. A repository speaks the language of the topic and hides the SQL; lists and reports get read functions. The unit of work keeps together what belongs together, and only after the commit are others told. The imports point inwards, and one single place creates everything and hands it in. Each of these parts answers one pain, and without the pain you leave it out.",
          "In the library of things the web, the desk and the night job now call the same function. The test for the fourth drill takes less than a millisecond, and `bootstrap()` shows on one page what the program consists of. This ends the module about patterns. What you have seen in small form is treated by the module “Complete Design Patterns” pattern by pattern, and by the later modules in real web projects."],
      c: ["key","Decide inside, do outside, wire in one place. And only as much as the pain requires."], on: ["api"], o: {"mem":{"l":"Recap","c":["web · desk · night job → lend() → decide()","uow.commit(), then the mail","tested with a list and a date"],"hl":[2]}},
      f: [["api","mem","good","uow.commit(), then the mail"]], note: "decide(loans, today) · lend(member, item, uow, today) · bootstrap(env)", m: ["web · desk · night job → lend() → decide()","uow.commit(), then the mail","tested with a list and a date"],
      table: [["Part","Task","Not its task"],["Entrance","translate in and out","rules"],["Service","order of a use case","HTTP, SQL"],["Rules","decide","read, write, ask the time"],["Repository","fetch and keep","commit, reports"],["Unit of work","all or nothing","rules"],["Composition root","create and hand in","everything else"]] },
  ],
  code: { title: 'PYTHON', name: "lending.py", src: `from dataclasses import dataclass
from datetime import date, timedelta

@dataclass(frozen=True)
class Loan: member: int; item: str; due: date
class Refused(Exception): pass
def decide(loans, today, limit=3):                         # the rules: no I/O
    if any(l.due < today for l in loans): return "something is overdue"
    if len(loans) >= limit: return "limit reached"
    return None

class FakeUow:                                             # for the tests, and for this page
    def __init__(self, free, loans=()): self.saved, self.free, self.events = list(loans), set(free), []
    def __enter__(self): self.new, self.taken, self.events = [], set(), []; return self
    def __exit__(self, *exc): self.new, self.taken = [], set()          # without commit: gone
    def of(self, member): return [l for l in self.saved + self.new if l.member == member]
    def add(self, loan): self.new.append(loan)
    def take(self, item):
        if item not in self.free - self.taken: raise Refused(f"{item} is not there")
        self.taken.add(item)
    def commit(self): self.saved += self.new; self.free -= self.taken

def lend(member, item, uow, today, publish=lambda e: None):             # the use case
    with uow:
        reason = decide(uow.of(member), today)
        if reason: raise Refused(reason)
        uow.add(Loan(member, item, today + timedelta(days=14))); uow.take(item)
        uow.events.append(("ItemLent", member, item)); uow.commit()
    for e in uow.events: publish(e)
today, mails = date(2027, 6, 1), []
uow = FakeUow({"drill", "tent", "saw", "ladder"})
for item in ("drill", "tent", "drill", "saw", "ladder"):
    try: lend(7, item, uow, today, mails.append); print(item, "lent")
    except Refused as e: print(item, "refused:", e)
print("saved:", len(uow.saved), "| mails:", len(mails), "| still free:", uow.free)

def web(body):                                             # two entrances, each with its language
    try: lend(body["member"], body["item"], uow, today); return 201
    except Refused as e: return 409, str(e)
def desk(line):
    member, item = line.split()
    try: lend(int(member), item, uow, today); return "please take it"
    except Refused as e: return f"sorry: {e}"
print(web({"member": 7, "item": "ladder"}), "|", desk("8 ladder"), "|", desk("9 ladder"))
print("in July:", decide(uow.of(8), date(2027, 7, 1)))`, out: `drill lent
tent lent
drill refused: drill is not there
saw lent
ladder refused: limit reached
saved: 3 | mails: 3 | still free: {'ladder'}
(409, 'limit reached') | please take it | sorry: ladder is not there
in July: something is overdue
` },
  codes: [{ title: 'PYTHON', name: "sql_uow.py", src: `import sqlite3

conn = sqlite3.connect(":memory:", isolation_level=None)
conn.executescript("CREATE TABLE loan(member INT, item TEXT); CREATE TABLE outbox(event TEXT, sent INT DEFAULT 0); CREATE TABLE item(name TEXT PRIMARY KEY, free INT CHECK(free >= 0)); INSERT INTO item VALUES('drill', 1);")
class SqlLoans:
    def __init__(self, conn): self.conn = conn
    def add(self, member, item): self.conn.execute("INSERT INTO loan VALUES(?, ?)", (member, item))
    def of(self, member): return [i for (i,) in self.conn.execute("SELECT item FROM loan WHERE member = ?", (member,))]
class SqlUow:
    def __init__(self, conn): self.conn = conn
    def __enter__(self): self.conn.execute("BEGIN"); self.loans = SqlLoans(self.conn); return self
    def commit(self): self.conn.execute("COMMIT")
    def __exit__(self, *exc):
        if self.conn.in_transaction: self.conn.execute("ROLLBACK")
def count(table): return conn.execute(f"SELECT count(*) FROM {table}").fetchone()[0]
def lend(member, item, forget=False):
    with SqlUow(conn) as uow:
        uow.loans.add(member, item)
        uow.conn.execute("INSERT INTO outbox(event) VALUES(?)", (f"lent {item} to {member}",))
        uow.conn.execute("UPDATE item SET free = free - 1 WHERE name = ?", (item,))
        if not forget: uow.commit()
lend(7, "drill", forget=True); print("commit forgotten:", count("loan"), count("outbox"))
lend(7, "drill"); print("lent:", SqlLoans(conn).of(7), "| outbox:", count("outbox"))
try: lend(8, "drill")
except sqlite3.IntegrityError as e: print("IntegrityError | loans:", count("loan"), "| outbox:", count("outbox"))

def relay(send):                                           # the worker for the outbox
    for rowid, event in conn.execute("SELECT rowid, event FROM outbox WHERE sent = 0").fetchall():
        send(event); conn.execute("UPDATE outbox SET sent = 1 WHERE rowid = ?", (rowid,))
def broken(event): raise ConnectionError("mail server is down")
try: relay(broken)
except ConnectionError as e: print(e)
sent = []; relay(sent.append); relay(sent.append); print("sent later, once:", sent)`, out: `commit forgotten: 0 0
lent: ['drill'] | outbox: 1
IntegrityError | loans: 1 | outbox: 1
mail server is down
sent later, once: ['lent drill to 7']
` }, { title: 'PYTHON', name: "wiring.py", src: `import importlib
from typing import Protocol

class Reminder(Protocol):
    def send(self, to: str) -> str: ...
REMINDERS, broken = {}, []
def reminder(name):
    def enter(cls): REMINDERS[name] = cls; return cls
    return enter
@reminder("mail")
class Mail:
    def send(self, to): return f"mail to {to}"
def load(plugins):                                         # as with entry points: name → "module:attribute"
    for name, target in plugins.items():
        module, attr = target.split(":")
        try: REMINDERS[name] = getattr(importlib.import_module(module), attr)
        except (ImportError, AttributeError) as e: broken.append(f"{name}: {type(e).__name__}")
load({"pretty": "pprint:pformat", "letter": "no_such_package:Letter", "fax": "json:Fax"})
print(sorted(REMINDERS), "| broken:", broken)

REGISTER = {}
def remind_hidden(to): return REGISTER["reminder"].send(to)          # fetches for itself
def remind(to, by: Reminder): return by.send(to)                     # is handed what it needs
try: remind_hidden("Eva")
except KeyError as e: print("only noticed when running: KeyError", e)
class Fake:
    def __init__(self): self.to = []
    def send(self, to): self.to.append(to); return "noted"
fake = Fake(); print(remind("Eva", fake), fake.to)
def bootstrap(env): return {"reminder": REMINDERS[env.get("REMINDER", "mail")]()}     # composition root
app = bootstrap({}); print(remind("Max", app["reminder"]))`, out: `['mail', 'pretty'] | broken: ['letter: ModuleNotFoundError', 'fax: AttributeError']
only noticed when running: KeyError 'reminder'
noted ['Eva']
mail to Max
` }],
  quiz: [["Who calls commit()?",["Each repository after add","The service, at the end of the use case","The web function, before the service"],1,"Only the service knows when the use case is complete."],["How do you test “a fourth thing is refused” in the cheapest way?",["With a test database","By calling the rule with a list and a date","With a browser"],1,"A decision without input and output needs nothing but arguments."],["What is wrong with get('mail') inside a function?",["It is slow","The signature hides what the function needs","Strings are not allowed"],1,"This is a service locator. Hand the object in instead."]],
  cheat: ["Rules: `decide(data, today)`, everything as arguments, a decision out, no I/O.","Service: one function per use case, the order of the steps, no HTTP and no SQL.","Entrances translate: JSON or line in, status or sentence out.","Repository: methods in the language of the topic; no SQL in, no open query out.","Lists and reports: a read function with SQL of its own.","Unit of work: `with uow: …; uow.commit()`. Without commit: rolled back.","After the commit tell the others; what must not be lost: outbox in the same transaction.","Imports point inwards. `bootstrap()` creates, the rest is handed what it needs."],
}),
/* == end architecture-patterns == */
};
