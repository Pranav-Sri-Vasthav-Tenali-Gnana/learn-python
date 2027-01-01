// Test Yourself bank: Module “Complete Design Patterns” Complete Design Patterns, part A (intro + creational).
export default {
/* == dp-intro == */
'dp-intro': [
  ["m", "Who wrote the 1994 book that catalogued the 23 classic design patterns?", ["Martin Fowler and Kent Beck","Guido van Rossum","Robert C. Martin","Gamma, Helm, Johnson and Vlissides (the Gang of Four)"], 3, "The “Gang of Four” (GoF) book, Design Patterns: Elements of Reusable Object-Oriented Software."],
  ["m", "How many patterns are in each GoF family?", ["5 creational, 7 structural, 11 behavioural","7 creational, 5 structural, 11 behavioural","8 of each","3 creational, 10 structural, 10 behavioural"], 0, "5 + 7 + 11 = 23. The behavioural family is by far the largest."],
  ["m", "What is the main value of a design pattern?", ["It is a library you install","It makes code faster","A named, proven solution that gives a team shared design vocabulary","It removes the need for tests"], 2, "Patterns are ideas and vocabulary, not code to paste."],
  ["m", "Which three things should you extract to understand any pattern?", ["Name, author, year","Intent, participants, consequences","Classes, methods, fields","Speed, memory, size"], 1, "What it solves, which roles exist, what it costs."],
  ["m", "Creational patterns are about…", ["how objects communicate","how objects are stored on disk","how objects are composed into structures","how objects are created"], 3, "Decoupling clients from concrete classes at creation time."],
  ["m", "Adapter, Decorator and Proxy all hold one other object. What tells them apart?", ["The number of methods they forward","Their intent: convert an interface, add behaviour, or control access","Only Decorator may be a class","Proxy must use inheritance"], 1, "The code is nearly the same, so answer by the purpose."],
  ["m", "A function has had one `if` for two formats for a year. What does the rule of three say?", ["Leave it, and look again when a third format comes","Introduce a Strategy now","Write it three times first","Every function needs three tests"], 0, "At the third case you can see what really varies."],
  ["m", "“Program to an interface, not an implementation” means…", ["Always write ABCs","Never use classes","Depend on what an object does, not on its concrete class","Use only Protocols"], 2, "So implementations can be swapped."],
  ["m", "Why do GoF favour composition over inheritance?", ["Composition is black-box and can change at run time; inheritance is fixed and exposes internals","Inheritance is slower","Python forbids deep inheritance","Composition uses less memory"], 0, "Most structural and behavioural patterns are composition + interface."],
  ["m", "Which GoF patterns are “class” (inheritance-based) patterns?", ["Strategy, Observer","Proxy, Facade","Factory Method, class Adapter, Interpreter, Template Method","All of them"], 2, "The rest are object patterns."],
  ["m", "Which SOLID principle do Strategy and Observer mainly support?", ["Liskov substitution","Open/closed","Interface segregation only","None"], 1, "New behaviour is added without editing existing code."],
  ["m", "Dependency inversion says…", ["Low-level modules import high-level ones","Use global variables","Invert every if","High-level code depends on abstractions that low-level code implements"], 3, "Abstract Factory, Bridge and Repository serve it."],
  ["m", "In UML, a hollow triangle on a solid line points to…", ["the child class","a dependency","the parent class (inheritance)","a composition"], 2, "Dashed line + hollow triangle = realisation of an interface."],
  ["m", "A filled diamond in UML means…", ["aggregation","inheritance","dependency","composition (the part’s lifetime belongs to the whole)"], 3, "Hollow diamond = aggregation."],
  ["m", "Which interface style is checked statically without inheritance?", ["typing.Protocol","abc.ABC","duck typing","metaclass"], 0, "Structural typing; add @runtime_checkable for isinstance checks of method names."],
  ["m", "When is an ABC a better choice than a Protocol?", ["Never","When the base class also carries shared behaviour (e.g. Template Method)","When you need speed","When you use third-party classes"], 1, "ABCs can hold shared code and enforce abstract methods."],
  ["m", "What did Peter Norvig find in 1996 about the 23 patterns in dynamic languages?", ["None of them can be written","Only the creational ones are useful","All 23 are built into the language","16 of them become simpler or invisible"], 3, "Functions, classes and modules can be passed around, so much of the ceremony goes."],
  ["m", "What is “speculative generality”?", ["Writing tests first","Using generics","Adding abstractions for variations that do not exist yet","Profiling early"], 2, "Follow YAGNI and the rule of three."],
  ["m", "Which question best guides pattern choice?", ["Which pattern is most famous?","What exactly varies, and which pattern isolates that variation?","How many classes can I add?","Which pattern is newest?"], 1, "Name the variation first."],
  ["m", "What does `isinstance(x, P)` check for a `@runtime_checkable` Protocol `P` with one method?", ["Only that an attribute with that name exists","That the signature and the types fit","That the class inherits from `P`","That mypy has accepted the class"], 0, "A class with `export = 5` passes as well. Signatures are the job of the type checker."],
  ["o", `from typing import Protocol, runtime_checkable
@runtime_checkable
class Exporter(Protocol):
    def export(self, rows): ...
class Csv:
    def export(self, rows): return "csv"
class Nope:
    pass
print(isinstance(Csv(), Exporter), isinstance(Nope(), Exporter))`, ["False False","True True","TypeError","True False"], 3, "runtime_checkable Protocols check that the method names exist."],
  ["o", `from abc import ABC, abstractmethod
class Base(ABC):
    @abstractmethod
    def run(self): ...
try:
    Base()
except TypeError:
    print("blocked")`, ["None","blocked","Base()","nothing printed"], 1, "Abstract classes with abstract methods cannot be instantiated."],
  ["o", `from abc import ABC, abstractmethod
class Base(ABC):
    @abstractmethod
    def run(self): ...
    def twice(self): return self.run() * 2
class Impl(Base):
    def run(self): return 21
print(Impl().twice())`, ["21","TypeError","42","None"], 2, "ABCs can share concrete helpers built on abstract methods."],
  ["o", `class Report:
    def __init__(self, exporter): self.exporter = exporter
    def render(self): return self.exporter("data")
print(Report(str.upper).render(), Report(len).render())`, ["DATA 4","data 4","DATA data","TypeError"], 0, "Any callable fits a one-method interface: composition at work."],
  ["o", `class Base:
    def save(self): return "saved"
class Logged(Base):
    def save(self): return "log " + super().save()
class Cached(Base):
    def save(self): return "cache " + super().save()
class Both(Logged, Cached): pass
print(Both().save())`, ["log saved","log cache saved","cache log saved","TypeError"], 1, "It works by the MRO, but every combination needs a class of its own. Held objects do not."],
  ["o", `class A:
    def hello(self): return "A"
class B(A):
    pass
class C:
    def __init__(self): self.a = A()
    def hello(self): return "C+" + self.a.hello()
print(B().hello(), C().hello())`, ["A C+A","B C+A","A C","AttributeError"], 0, "Inheritance reuses by subclassing; composition reuses by delegating."],
  ["o", `from typing import Protocol
class Greeter(Protocol):
    def greet(self) -> str: ...
class En:
    def greet(self): return "hi"
def use(g: Greeter): return g.greet()
print(use(En()))`, ["TypeError","Greeter","None","hi"], 3, "Protocols need no inheritance; type hints are not enforced at run time."],
  ["o", `from typing import Protocol, runtime_checkable
@runtime_checkable
class Exporter(Protocol):
    def export(self, rows): ...
class Liar:
    export = 5
print(isinstance(Liar(), Exporter))`, ["False","TypeError","True","AttributeError"], 2, "Only the presence of the name is checked, not that it is callable."],
  ["o", `from abc import ABC, abstractmethod
class Shape(ABC):
    @abstractmethod
    def area(self): ...
class Sq(Shape):
    def __init__(self, s): self.s = s
    def area(self): return self.s ** 2
print(sum(s.area() for s in [Sq(2), Sq(3)]))`, ["5","25","13","TypeError"], 2, "Polymorphism via a shared interface."],
  ["o", `import io
f = io.TextIOWrapper(io.BufferedReader(io.BytesIO(b"abc")), encoding="ascii")
print(type(f.buffer).__name__, f.read())`, ["TextIOWrapper abc","BytesIO b'abc'","BufferedReader b'abc'","BufferedReader abc"], 3, "Three layers around each other: the Decorator pattern in the standard library."],
  ["o", `import pathlib
p = pathlib.Path("a.txt")
print(type(p) is pathlib.Path, isinstance(p, pathlib.Path))`, ["True True","False True","False False","True False"], 1, "The constructor picks PosixPath or WindowsPath: a factory."],
  ["o", `FORMATS = {}
def register(name):
    def deco(fn):
        FORMATS[name] = fn
        return fn
    return deco
@register("up")
def upper(s): return s.upper()
print(FORMATS["up"]("a"), upper("b"), len(FORMATS))`, ["A B 1","A None 1","a b 1","KeyError"], 0, "The decorator stores the function and returns it unchanged, so it stays usable."],
  ["t", "What is a design pattern, and what is it not?", "A design pattern is a named, reusable solution to a recurring design problem in a given context, described by its intent, the participants and their collaborations, and its consequences (benefits and costs). It is not a library, a framework or a code snippet to paste: the same pattern looks different in every codebase and language. Its main value is a shared vocabulary that compresses whole designs into a word (“put an adapter around the SDK”)."],
  ["t", "Explain “favour composition over inheritance” with an example.", "Inheritance reuses code by subclassing: the relationship is fixed when the class is defined, subclasses depend on parent internals (white-box reuse), and combining features leads to class explosion (LoggedCachedRetryingClient). Composition reuses by holding another object and delegating to it through an interface (black-box reuse), so behaviour can be combined and swapped at run time. Example: a Client holding a retry_policy and a cache object instead of subclassing for every combination. Most GoF object patterns (Strategy, Decorator, Bridge, Observer) are composition plus an interface."],
  ["t", "Compare duck typing, ABCs and Protocols for defining the interface a pattern needs.", "Duck typing requires no declaration: any object with the right methods works; simple, but errors appear late and tools cannot help. abc.ABC with @abstractmethod is nominal: implementers must inherit, incomplete subclasses fail at instantiation, and the base can share concrete helper methods (good for Template Method). typing.Protocol is structural: any class with matching methods satisfies it without inheriting, checked by mypy/pyright (and with @runtime_checkable, isinstance checks method presence). Use Protocols for what clients depend on, ABCs when the base shares behaviour, plain callables for one-method interfaces."],
  ["t", "How do the SOLID principles relate to design patterns?", "SOLID states goals; patterns are concrete mechanisms to reach them. Single responsibility: Facade, Command, Strategy and Visitor separate concerns. Open/closed: registries, Decorator, Strategy and Observer add behaviour without editing existing code. Liskov substitution underpins every pattern that swaps implementations behind an interface. Interface segregation: small Protocols, Adapters that narrow fat APIs. Dependency inversion: Abstract Factory, Bridge and repositories make high-level code depend on abstractions that infrastructure implements."],
  ["t", "Why are many GoF patterns smaller in Python?", "Because functions, classes and modules are first-class objects. Strategy and Command can be plain functions or partials; Factory Method can be a dict of classes or an injected class; Singleton is a module-level instance; Iterator is a generator; Prototype is copy/dataclasses.replace; keyword arguments remove most Builders; @decorator syntax covers many Decorator uses. The problem and the roles remain, only the ceremony shrinks, so you should know both the classic structure and the idiomatic Python form."],
  ["t", "When should you NOT introduce a design pattern?", "When the variation it is meant to absorb does not exist yet (speculative generality), when a simple function or if-statement is clearer, or when the pattern adds more indirection than it removes. Apply YAGNI and the rule of three: refactor towards a pattern when the third variation appears. If you cannot name what varies and how the pattern isolates it, you probably do not need it."],
  ["t", "“Which design patterns have you used?” How do you build a convincing answer?", "Not as a list of names. Take one case and tell four things: the problem in the project (three mail providers with three SDKs), the pattern and who played which role (a Protocol with send, one adapter per SDK), the Python form (a dict of classes, chosen from the settings), and the price (features of a single provider are out of reach). Then add a case in which you decided against a pattern, for example two export formats where an if was enough. That shows judgement, which a definition does not."],
  ["t", "How would you choose between the three pattern families for a new problem?", "Look at what varies. If the variation is in which objects are created or how they are built, look at creational patterns (Factory Method, Abstract Factory, Builder, Prototype, Singleton). If it is in how objects are wrapped, combined or presented (interfaces that do not fit, layers of behaviour, controlled access, trees, memory sharing), look at structural patterns. If it is in algorithms, communication, state-dependent behaviour, requests or traversal, look at behavioural patterns. Then pick the one whose intent isolates exactly that variation."],
  ["t", "What is the difference between class patterns and object patterns?", "Class patterns use inheritance, so relationships are fixed when the subclass is defined (Factory Method, class Adapter, Interpreter, Template Method). Object patterns use composition, so relationships can change at run time by swapping the referenced object (all others, such as Strategy, Decorator, Observer). Object patterns are generally preferred because they are more flexible and less coupled."],
  ["t", "A colleague introduces an interface, a factory and a provider for the only payment method you have. What do you say in the review?", "I ask what varies and for two real examples in our system. If there are none, this is speculative generality: three more files, more jumps in the debugger, and an interface guessed before the second case is known, so it will probably be wrong. In Python waiting is cheap, because a class and a function are called in the same way and callers do not notice the change later. I suggest one plain class or function now, and a refactoring when the second or third payment method shows what really differs."],
  ["c", "A Protocol-based exporter registry", "Define a `typing.Protocol` named `Exporter` with `export(self, rows: list) -> str` decorated with `@runtime_checkable`. Implement `CsvExporter` (rows are lists; join values with \",\" and rows with \"\\n\") and `UpperExporter` (joins all values with a space and uppercases). Write `render(exporter, rows)` that raises `TypeError` if `exporter` does not satisfy `Exporter`, else returns `exporter.export(rows)`.", `from typing import Protocol

class Exporter(Protocol):
    def export(self, rows: list) -> str: ...

class CsvExporter:
    def export(self, rows):
        return str(rows)

def render(exporter, rows):
    return exporter.export(rows)`, `assert render(CsvExporter(), [[1, 2], [3, 4]]) == "1,2\\n3,4"
assert render(UpperExporter(), [["a", "b"], ["c"]]) == "A B C"
try:
    render(object(), [[1]])
    raise AssertionError("expected TypeError")
except TypeError:
    pass
assert isinstance(CsvExporter(), Exporter)`, `from typing import Protocol, runtime_checkable

@runtime_checkable
class Exporter(Protocol):
    def export(self, rows: list) -> str: ...

class CsvExporter:
    def export(self, rows):
        return "\\n".join(",".join(str(v) for v in r) for r in rows)

class UpperExporter:
    def export(self, rows):
        return " ".join(str(v) for r in rows for v in r).upper()

def render(exporter, rows):
    if not isinstance(exporter, Exporter):
        raise TypeError("not an Exporter")
    return exporter.export(rows)`],
  ["c", "Replace inheritance with composition", "The starter uses subclasses `LoggedClient` and `RetryingClient`. Rewrite with composition: `Client(transport, retries=1, log=None)` where `transport` is a callable taking a url and returning a string or raising `ConnectionError`. `get(url)` calls `transport` up to `retries` times total, appending a message to the `log` list (if given) before each attempt as `\"try N\"` (N starts at 1), and re-raises the last `ConnectionError` if all fail.", `class Client:
    def __init__(self, transport):
        self.transport = transport
    def get(self, url):
        return self.transport(url)

class LoggedClient(Client):
    pass

class RetryingClient(Client):
    pass`, `calls = []
def flaky(url):
    calls.append(url)
    if len(calls) < 3:
        raise ConnectionError("down")
    return "ok " + url
log = []
c = Client(flaky, retries=3, log=log)
assert c.get("/a") == "ok /a"
assert log == ["try 1", "try 2", "try 3"]
def dead(url): raise ConnectionError("no")
try:
    Client(dead, retries=2).get("/b")
    raise AssertionError("must raise")
except ConnectionError:
    pass
assert Client(lambda u: "x", retries=1).get("/c") == "x"`, `class Client:
    def __init__(self, transport, retries=1, log=None):
        self.transport, self.retries, self.log = transport, retries, log
    def get(self, url):
        last = None
        for n in range(1, self.retries + 1):
            if self.log is not None:
                self.log.append(f"try {n}")
            try:
                return self.transport(url)
            except ConnectionError as e:
                last = e
        raise last`],
  ["c", "A registry of formats", "Write `format_(name)`, a decorator factory that stores the decorated function in the dict `FORMATS` under `name` and returns the function unchanged. Registering a name twice raises `ValueError`. Write `render(rows, kind)` which calls the registered function with `rows`; for an unknown kind it raises `ValueError` whose text contains the known names in sorted order, joined by \", \".", `FORMATS = {}

def format_(name):
    def register(fn):
        return fn
    return register

def render(rows, kind):
    return FORMATS[kind](rows)`, `@format_("text")
def to_text(rows): return " ".join(rows)
@format_("count")
def to_count(rows): return str(len(rows))
assert render(["a", "b"], "text") == "a b"
assert render(["a", "b"], "count") == "2"
assert to_text(["x"]) == "x", "the decorator must return the function"
try:
    render([], "pdf")
    raise AssertionError("expected ValueError")
except ValueError as e:
    assert "count, text" in str(e)
try:
    format_("text")(len)
    raise RuntimeError("a name must not be registered twice")
except ValueError:
    pass
assert render(["q"], "text") == "q"`, `FORMATS = {}

def format_(name):
    def register(fn):
        if name in FORMATS:
            raise ValueError(f"{name} is already registered")
        FORMATS[name] = fn
        return fn
    return register

def render(rows, kind):
    if kind not in FORMATS:
        raise ValueError(f"unknown format {kind!r}, known: {', '.join(sorted(FORMATS))}")
    return FORMATS[kind](rows)`],
],
/* == end dp-intro == */
/* == dp-factory-method == */
'dp-factory-method': [
  ["m", "What is the intent of Factory Method?", ["Create whole families of objects that fit together","Make sure that only one instance exists","Let a subclass decide which class is instantiated, by overriding a method","Copy an object that is already configured"], 2, "The base class asks by `self.create_x()`, and the override answers. Families are the job of Abstract Factory."],
  ["m", "In Factory Method, the Creator’s main responsibility is usually…", ["business logic that needs a product; the factory method is a hook","creating objects","storing products","thread safety"], 0, "The factory method only decides which product."],
  ["m", "Which participant names the concrete product class?", ["Client","ConcreteCreator","Creator","Product"], 1, "Only the ConcreteCreator knows ConcreteProduct."],
  ["m", "What is the main cost of the classic Factory Method?", ["Slower method calls","No polymorphism","It needs metaclasses","Parallel hierarchies: one creator subclass per product"], 3, "Prefer injection or a registry when only the product differs."],
  ["m", "Which is the most Pythonic simple factory?", ["A dict mapping keys to classes","An abstract factory class hierarchy","A singleton creator","A metaclass per product"], 0, "Classes are callables."],
  ["m", "What is the difference between passing `Ship` and passing `Ship()` to an object?", ["None, Python calls the class in both cases","With the class the receiver can create new ships whenever it needs them; the instance is one shared ship","`Ship()` is faster because it is cached","Only `Ship()` can be replaced in a test"], 1, "The class is a factory: it says how to make one, not which one."],
  ["m", "Why should @classmethod constructors return cls(...) rather than ClassName(...)?", ["Speed","It is required by Python","To avoid recursion","So subclasses get instances of themselves"], 3, "Subclass-friendly factories."],
  ["m", "Passing `transport_factory=Ship` to a constructor is…", ["Abstract Factory","Prototype","dependency injection of a factory (Pythonic Factory Method)","Singleton"], 2, "Any zero-argument callable works."],
  ["m", "What does __init_subclass__ enable for factories?", ["Subclasses registering themselves in a registry when defined","Faster instantiation","Private constructors","Thread safety"], 0, "Open/closed: add a class, nothing else changes."],
  ["m", "A self-registering registry looks empty at run time. Likely cause?", ["GIL","Dict ordering","The modules defining the subclasses were never imported","Garbage collection"], 2, "Registration happens at class-definition time."],
  ["m", "Best error for an unknown factory key?", ["A bare KeyError","A ValueError listing the known keys","Return None","Print a warning"], 1, "Helpful messages save debugging time."],
  ["m", "The base class calls an overridable factory method in `__init__`. What is a robust remedy?", ["Call it twice","Make the method private with two underscores","Catch the AttributeError","Create the product at first use, for example with `cached_property`"], 3, "At first use all `__init__` methods have run, so the attributes of the subclass exist."],
  ["m", "Which is a factory method in Django class-based views?", ["urlpatterns","get_queryset()","settings.DEBUG","manage.py"], 1, "Overridden per view to decide what to fetch."],
  ["m", "Two plugins register the same key. What should the registry do?", ["Raise an error while registering","Keep the later one silently","Keep both in a list","Delete the key"], 0, "A silent overwrite changes behaviour depending on the order of imports."],
  ["m", "dataclasses.field(default_factory=dict) exists because…", ["dicts are slow","dataclasses require it","it is faster than {}","a mutable default would be shared; the factory creates a fresh one per instance"], 3, "Factory per instance."],
  ["m", "Factory Method vs Abstract Factory?", ["Same thing","Abstract Factory uses inheritance only","Factory Method: one product via subclass/registry; Abstract Factory: a family via an object","Factory Method creates families"], 2, "One product vs a family."],
  ["m", "Which principle does a registry factory serve most directly?", ["Liskov","Interface segregation","Open/closed","Law of Demeter"], 2, "New products without edits."],
  ["m", "importlib.metadata.entry_points is used for…", ["plugin discovery: factories from installed packages","timing code","parsing JSON","threading"], 0, "How pytest finds plugins."],
  ["m", "When is a creator subclass worth it, instead of passing a class?", ["Always, because it is the classic form","When the product has no arguments","When there is only one product","When several steps of a fixed flow differ together, not only the product"], 3, "Example: a Django view that overrides get_queryset and get_success_url."],
  ["m", "Which type hint fits a parameter that may be a class, a `partial` or a function returning a `Transport`?", ["`type[Transport]`","`Callable[[], Transport]`","`Transport`","`Factory[Transport]`"], 1, "`type[Transport]` would allow only classes."],
  ["o", `class Transport:
    def deliver(self): return "?"
class Truck(Transport):
    def deliver(self): return "road"
class Ship(Transport):
    def deliver(self): return "sea"
class Logistics:
    def plan(self): return "plan:" + self.create().deliver()
    def create(self): return Truck()
class SeaLogistics(Logistics):
    def create(self): return Ship()
print(Logistics().plan(), SeaLogistics().plan())`, ["plan:road plan:road","plan:? plan:?","AttributeError","plan:road plan:sea"], 3, "The override decides the product; plan() is shared."],
  ["o", `class Base:
    registry = {}
    def __init_subclass__(cls, kind=None, **kw):
        super().__init_subclass__(**kw)
        if kind: Base.registry[kind] = cls.__name__
class Motor(Base): pass
class Drone(Motor, kind="air"): pass
print(Base.registry)`, ["{}","{'air': 'Drone'}","{None: 'Motor', 'air': 'Drone'}","TypeError"], 1, "The hook also runs for subclasses of subclasses; without a kind nothing is entered."],
  ["o", `class Money:
    def __init__(self, cents): self.cents = cents
    @classmethod
    def from_str(cls, s): return cls(int(float(s) * 100))
class Price(Money): pass
p = Price.from_str("2.50")
print(type(p).__name__, p.cents)`, ["Money 250","Price 2.5","Price 250","TypeError"], 2, "cls(...) makes the factory subclass-friendly."],
  ["o", `from collections import defaultdict
d = defaultdict(list)
d["x"].append(1)
d["y"]
print(dict(d))`, ["{'x': [1], 'y': []}","{'x': [1]}","KeyError","{'x': 1, 'y': None}"], 0, "The factory runs for every missing key, even on plain access."],
  ["o", `from dataclasses import dataclass, field
@dataclass
class Bag:
    items: list = field(default_factory=list)
a, b = Bag(), Bag()
a.items.append(1)
print(a.items, b.items)`, ["[1] [1]","[] []","[1] []","ValueError"], 2, "default_factory creates a fresh list per instance."],
  ["o", `class Shipping:
    def __init__(self, factory): self.factory = factory
    def send(self): return type(self.factory()).__name__
print(Shipping(list).send(), Shipping(dict).send())`, ["list dict","type type","Shipping Shipping","TypeError"], 0, "Any callable is an injectable factory."],
  ["o", `REG = {"csv": str.upper}
def make(kind):
    try:
        return REG[kind]
    except KeyError:
        raise ValueError(f"unknown {kind!r}; known: {sorted(REG)}") from None
try:
    make("xml")
except ValueError as e:
    print(e)`, ["KeyError: 'xml'","unknown xml","None","unknown 'xml'; known: ['csv']"], 3, "Helpful errors, with the KeyError context suppressed."],
  ["o", `from datetime import datetime
class Stamp(datetime): pass
print(type(Stamp.fromisoformat("2027-01-01")).__name__)`, ["datetime","Stamp","date","str"], 1, "Alternative constructors call `cls`, so the subclass gets its own type."],
  ["o", `print(dict.fromkeys(["a", "b"], 0), int.from_bytes(b"\\x01\\x00", "big"))`, ["{'a': 0, 'b': 0} 1","{'a': None, 'b': None} 256","TypeError","{'a': 0, 'b': 0} 256"], 3, "Factory methods in builtins."],
  ["o", `class Creator:
    def __init__(self):
        self.product = self.make()
    def make(self): return "base"
class Sub(Creator):
    def __init__(self):
        self.prefix = "sub-"
        super().__init__()
    def make(self): return self.prefix + "product"
print(Sub().product)`, ["base","sub-product","AttributeError","product"], 1, "Works because prefix is set before super().__init__ calls make()."],
  ["o", `class Creator:
    def __init__(self):
        self.product = self.make()
    def make(self): return "base"
class Sub(Creator):
    def __init__(self):
        super().__init__()
        self.prefix = "sub-"
    def make(self): return self.prefix + "product"
try:
    Sub()
except AttributeError as e:
    print("AttributeError")`, ["sub-product","base","AttributeError","None"], 2, "The override ran before the subclass set its attribute."],
  ["o", `from functools import cached_property
class Lazy:
    @cached_property
    def product(self):
        print("make", end=" ")
        return self.make()
class Sub(Lazy):
    def __init__(self): self.name = "ferry"
    def make(self): return self.name
s = Sub()
print("ready", s.product, s.product)`, ["make ready ferry ferry","ready make ferry ferry","make make ready ferry ferry","AttributeError"], 0, "The arguments of print are evaluated first, so “make” appears before, and only once."],
  ["t", "Explain the Factory Method pattern: intent, participants and an example.", "Intent: define an interface for creating an object but let subclasses (or, in Python, a registry or injected callable) decide which class to instantiate. Participants: Product (interface), ConcreteProduct, Creator (declares the factory method and contains business logic that uses the product), ConcreteCreator (overrides the factory method). Example: Logistics.plan_delivery() calls self.create_transport(); RoadLogistics returns Truck, SeaLogistics returns Ship. The planning logic never names a concrete class, so new transports do not change it."],
  ["t", "How do you implement Factory Method idiomatically in Python?", "Because classes are callables, the cheapest form is injecting the class or any zero-argument callable (functools.partial, lambda) into the object that needs products. For extensible families use a registry dict mapping keys to classes, optionally filled by __init_subclass__ so subclasses register themselves when defined. Alternative constructors are @classmethods returning cls(...), which stay subclass-friendly. Raise a ValueError listing known keys for unknown inputs."],
  ["t", "What are the consequences of Factory Method?", "Benefits: open/closed (new products without touching the creator’s logic), single responsibility (creation in one place), dependency inversion (logic depends on the Product interface), testability (override or inject a fake), and framework hooks. Costs: in the classic subclassing form, parallel hierarchies (a creator subclass per product), extra indirection, and the risk of calling overridable methods during __init__ before subclass state exists."],
  ["t", "Compare a simple factory, Factory Method and Abstract Factory.", "A simple factory is a function or dict that returns an instance of the right class from an input (not a GoF pattern, but the most common Python form). Factory Method defers the choice of one product to an overridable method or registry, usually inside a class with other logic. Abstract Factory is an object with several creation methods returning a matching family of products, chosen once and injected. Choose the simplest that captures the variation."],
  ["t", "Give examples of Factory Method in the standard library and frameworks.", "Standard library: alternative constructors such as dict.fromkeys, int.from_bytes, datetime.fromisoformat, Path.home; logging.getLogger returning per-name loggers; defaultdict default_factory and dataclasses default_factory; socketserver’s RequestHandlerClass. Frameworks: Django get_queryset(), get_form_class(), get_user_model(); DRF get_serializer_class(); SQLAlchemy create_engine choosing a dialect from the URL; plugin systems built on entry points."],
  ["t", "What problems appear with self-registering subclass registries and how do you avoid them?", "Registration happens only when the module defining the subclass is imported, so a registry can be silently incomplete; import plugin modules explicitly or discover them via entry points. Duplicate keys can overwrite each other; detect and raise at definition time. Tests can pollute a global registry; provide a way to snapshot/restore it. Abstract intermediate classes may register accidentally; require an explicit key or skip abstract classes."],
  ["t", "Why is calling an overridable factory method from __init__ dangerous?", "In Python, when the base __init__ calls self.make(), dynamic dispatch runs the subclass override. If the subclass sets attributes after calling super().__init__(), the override executes before those attributes exist and fails (AttributeError) or uses wrong defaults. Avoid it by creating products lazily on first use, by passing products/factories into __init__, or by documenting that subclasses must set state before calling super().__init__()."],
  ["t", "When would you choose the classic subclass-based Factory Method over injecting a class?", "When the creator subclass varies more than the product: for example a framework base class whose subclasses also override other hooks (template method steps) and the product choice is naturally part of that specialisation, such as Django views overriding get_queryset alongside other methods. When only the product varies, injecting the class or using a registry avoids parallel hierarchies."],
  ["t", "How does Factory Method help testing?", "Because business logic obtains its collaborators through a factory method or an injected factory, a test can supply a fake product without patching globals: subclass and override the factory method, or pass factory=FakeTransport. The logic under test is unchanged and fully exercised, and assertions inspect the fake."],
  ["t", "What is an alternative constructor and why are they useful?", "An alternative constructor is a @classmethod that builds an instance from a different input (from_string, from_dict, from_env) and returns cls(...). It gives creation paths descriptive names, keeps __init__ simple, centralises parsing/validation, and because it uses cls it automatically returns subclass instances when called on a subclass. Examples: datetime.fromtimestamp, int.from_bytes, dict.fromkeys."],
  ["c", "Self-registering exporters", "Create base class `Exporter` with `registry = {}` and `__init_subclass__(cls, fmt, **kw)` that registers subclasses by `fmt` (raise `TypeError` on duplicate fmt). Add classmethod `create(fmt)` returning an instance, raising `ValueError` whose message contains every known fmt for unknown ones. Provide `Csv(fmt=\"csv\")` with `export(rows)` joining rows (lists) with \"\\n\" and values with \",\", and `Tsv(fmt=\"tsv\")` using tabs.", `class Exporter:
    @classmethod
    def create(cls, fmt):
        if fmt == "csv":
            return Csv()
        return Tsv()

class Csv(Exporter):
    def export(self, rows): return ""

class Tsv(Exporter):
    def export(self, rows): return ""`, `assert Exporter.create("csv").export([[1, 2], [3, 4]]) == "1,2\\n3,4"
assert Exporter.create("tsv").export([["a", "b"]]) == "a\\tb"
assert set(Exporter.registry) == {"csv", "tsv"}
try:
    Exporter.create("xml")
    raise AssertionError
except ValueError as e:
    assert "csv" in str(e) and "tsv" in str(e)
try:
    class Csv2(Exporter, fmt="csv"):
        pass
    raise AssertionError("duplicate must raise")
except TypeError:
    pass`, `class Exporter:
    registry = {}
    def __init_subclass__(cls, fmt, **kw):
        super().__init_subclass__(**kw)
        if fmt in Exporter.registry:
            raise TypeError(f"duplicate format {fmt}")
        Exporter.registry[fmt] = cls
    @classmethod
    def create(cls, fmt):
        try:
            return Exporter.registry[fmt]()
        except KeyError:
            raise ValueError(f"unknown {fmt!r}; known: {sorted(Exporter.registry)}") from None

class Csv(Exporter, fmt="csv"):
    def export(self, rows):
        return "\\n".join(",".join(str(v) for v in r) for r in rows)

class Tsv(Exporter, fmt="tsv"):
    def export(self, rows):
        return "\\n".join("\\t".join(str(v) for v in r) for r in rows)`],
  ["c", "Classic creator with an overridable factory method", "Write `Dialog` with `render()` returning `\"[\" + self.create_button().draw() + \"]\"` and an abstract-like `create_button()` raising `NotImplementedError`. Write `WebDialog` (button draws `\"<button>\"`) and `TerminalDialog` (button draws `\"(button)\"`) by overriding `create_button` to return `HtmlButton()` / `TextButton()`. `Dialog().render()` must raise `NotImplementedError`.", `class HtmlButton:
    def draw(self): return "<button>"

class TextButton:
    def draw(self): return "(button)"

class Dialog:
    def render(self):
        return "[" + HtmlButton().draw() + "]"`, `assert WebDialog().render() == "[<button>]"
assert TerminalDialog().render() == "[(button)]"
try:
    Dialog().render()
    raise AssertionError("base must not pick a product")
except NotImplementedError:
    pass
assert isinstance(WebDialog(), Dialog)`, `class HtmlButton:
    def draw(self): return "<button>"

class TextButton:
    def draw(self): return "(button)"

class Dialog:
    def render(self):
        return "[" + self.create_button().draw() + "]"
    def create_button(self):
        raise NotImplementedError

class WebDialog(Dialog):
    def create_button(self): return HtmlButton()

class TerminalDialog(Dialog):
    def create_button(self): return TextButton()`],
  ["c", "Alternative constructors", "Implement `Temperature(celsius: float)` with classmethods `from_fahrenheit(f)` and `from_string(s)` where s looks like \"21.5C\" or \"70F\" (case-insensitive unit; raise ValueError for other units). Both must return `cls(...)` so a subclass `Reading(Temperature)` gets Reading instances. Round celsius to 2 decimals in __init__.", `class Temperature:
    def __init__(self, celsius):
        self.celsius = celsius

    @staticmethod
    def from_fahrenheit(f):
        return Temperature((f - 32) * 5 / 9)`, `t = Temperature.from_fahrenheit(212)
assert t.celsius == 100.0
assert Temperature.from_string("21.5c").celsius == 21.5
assert Temperature.from_string("70F").celsius == 21.11
class Reading(Temperature):
    pass
assert type(Reading.from_fahrenheit(32)) is Reading
assert type(Reading.from_string("5C")) is Reading
try:
    Temperature.from_string("10K")
    raise AssertionError
except ValueError:
    pass`, `class Temperature:
    def __init__(self, celsius):
        self.celsius = round(celsius, 2)

    @classmethod
    def from_fahrenheit(cls, f):
        return cls((f - 32) * 5 / 9)

    @classmethod
    def from_string(cls, s):
        value, unit = float(s[:-1]), s[-1].upper()
        if unit == "C":
            return cls(value)
        if unit == "F":
            return cls.from_fahrenheit(value)
        raise ValueError(f"unknown unit {unit}")`],
],
/* == end dp-factory-method == */
/* == dp-abstract-factory == */
'dp-abstract-factory': [
  ["m", "What is the intent of Abstract Factory?", ["Create one product chosen by a subclass","Copy objects","Build objects step by step","Create families of related objects without naming concrete classes"], 3, "Families that must match."],
  ["m", "What does Abstract Factory guarantee?", ["Products created together belong to the same family","Fewer classes","Thread safety","Lazy creation"], 0, "One concrete factory creates all products."],
  ["m", "Which change is cheap with Abstract Factory?", ["Adding a new product kind","Changing every client","Adding a new family","Removing the interface"], 2, "One new factory class plus its products."],
  ["m", "Which change is expensive with Abstract Factory?", ["Adding a family","Adding a new product kind to the interface","Swapping families","Testing with fakes"], 1, "Every concrete factory must implement it."],
  ["m", "Where should the family (AWS vs GCP) be chosen?", ["In every function","Inside each product","In the database","Once at the composition root, then injected"], 3, "Re-deciding everywhere recreates the problem."],
  ["m", "Each create method on an abstract factory is essentially…", ["a visitor","a factory method","a proxy","a memento"], 1, "Abstract Factory = a set of factory methods."],
  ["m", "Why should factory methods be annotated with abstract return types (Storage) not concrete ones (S3Storage)?", ["So clients cannot depend on provider-specific methods","Speed","Python requires it","For pickling"], 0, "Avoid leaking concrete types."],
  ["m", "The biggest practical win of Abstract Factory in backend code is often…", ["faster queries","fewer files","swapping in an in-memory family for unit tests","GIL avoidance"], 2, "Environments are families."],
  ["m", "The interface has one method `create(kind)` instead of `storage()`, `queue()` … What changes?", ["New kinds of product get cheap, but the type checker no longer knows what comes back, and gaps are found late","Nothing, it is only shorter","New families become impossible","All products become singletons"], 0, "It makes the columns of the grid cheap and gives up the static guarantee that every family is complete."],
  ["m", "Which Django component is a textbook Abstract Factory?", ["URL resolver","template filters","database backend (ops, features, introspection, schema editor)","admin site"], 2, "One backend provides a matching family."],
  ["m", "Abstract Factory relies mainly on…", ["inheritance of the client","object composition: the client receives a factory object","global variables","metaclasses"], 1, "Unlike classic Factory Method."],
  ["m", "Why does the program usually have only one concrete factory object?", ["The class prevents a second one","Because Python caches classes","Because factories are not thread-safe","Because it is created once at the start and handed on"], 3, "One object is a result of creating it in one place. It does not need the Singleton pattern."],
  ["m", "Which Pythonic form can replace an abstract factory class?", ["A metaclass","A global if-statement","A dataclass/namespace of constructors per family","A generator"], 2, "Family(storage=S3Storage, queue=SqsQueue)."],
  ["m", "Abstract Factory vs Builder?", ["Same","Builder creates families","Abstract Factory is step-by-step","Abstract Factory returns each product immediately; Builder assembles one complex product over steps"], 3, "Immediate family vs step-by-step single product."],
  ["m", "A client needs a storage and a queue, each exactly once. What is the simplest design?", ["It gets the two finished parts as arguments; the start of the program uses the factory","It gets the factory and a flag","It reads the settings itself","It inherits from the concrete factory"], 0, "Hand in the factory only to clients that create parts later or repeatedly."],
  ["m", "`def storage(self) -> S3Storage` in the AWS factory: what is the problem?", ["Return types are not allowed in factories","Clients see S3-only methods and use them, and then the other families fail","It makes the call slower","mypy rejects every concrete return type"], 1, "Declare the interface, `-> Storage`, so that nobody can depend on the brand."],
  ["m", "SQLAlchemy dialects are an Abstract Factory because…", ["they cache queries","they are singletons","they parse SQL","each provides a matching compiler, type compiler and execution context for one database"], 3, "A family per database."],
  ["m", "A fat factory with 15 unrelated create methods should be…", ["kept","made a singleton","split by cohesion","converted to Visitor"], 2, "Cohesive families only."],
  ["m", "Which principle does Abstract Factory serve by keeping provider SDK imports out of business code?", ["Liskov","Dependency inversion","Law of Demeter","YAGNI"], 1, "Business depends on abstractions."],
  ["m", "Which part of the standard library returns an object whose `Process`, `Queue` and `Lock` are made for each other?", ["`multiprocessing.get_context(\"spawn\")`","`threading.local()`","`contextlib.nullcontext()`","`os.fork()`"], 0, "A context is a family for one start method. Mixing locks of two contexts raises a RuntimeError."],
  ["o", `class Aws:
    def storage(self): return "s3"
    def queue(self): return "sqs"
class Gcp:
    def storage(self): return "gcs"
    def queue(self): return "pubsub"
def setup(f): return f.storage() + "+" + f.queue()
print(setup(Aws()), setup(Gcp()))`, ["s3+pubsub gcs+sqs","s3+sqs s3+sqs","AttributeError","s3+sqs gcs+pubsub"], 3, "One factory, one consistent family."],
  ["o", `from dataclasses import dataclass
@dataclass(frozen=True)
class Family:
    storage: type
    queue: type
class Mem: pass
class ListQ: pass
TEST = Family(Mem, ListQ)
print(type(TEST.storage()).__name__, type(TEST.queue()).__name__)`, ["type type","Mem ListQ","Family Family","TypeError"], 1, "A family as a dataclass of constructors."],
  ["o", `from abc import ABC, abstractmethod
class UI(ABC):
    @abstractmethod
    def button(self): ...
    @abstractmethod
    def dialog(self): ...
class Dark(UI):
    def button(self): return "dark-btn"
try:
    Dark()
except TypeError:
    print("incomplete family")`, ["dark-btn","None","incomplete family","AttributeError"], 2, "Missing a product method fails at instantiation."],
  ["o", `class MemFactory:
    def __init__(self): self.sent = []
    def queue(self): return self.sent.append
f = MemFactory()
send = f.queue()
send("a"); send("b")
print(f.sent)`, ["['a', 'b']","[]","None","['b']"], 0, "Fakes let tests inspect what the client did."],
  ["o", `from dataclasses import dataclass, replace
@dataclass(frozen=True)
class Cloud:
    storage: type
    queue: type
MEMORY = Cloud(dict, list)
MIXED = replace(MEMORY, queue=set)
print(MEMORY.queue(), MIXED.queue(), MIXED.storage())`, ["[] [] {}","[] set() {}","set() set() {}","FrozenInstanceError"], 1, "`replace` creates a new family and leaves the frozen one unchanged."],
  ["o", `class Light:
    name = "light"
    def button(self): return f"{self.name} button"
    def dialog(self): return f"{self.name} dialog"
class Dark(Light):
    name = "dark"
f = Dark()
print(f.button(), "|", f.dialog())`, ["dark button | dark dialog","light button | light dialog","dark button | light dialog","AttributeError"], 0, "Families can share implementation through inheritance."],
  ["o", `class Uploader:
    def __init__(self, factory):
        self.store = factory.storage()
    def kind(self): return type(self.store).__name__
class S3: pass
class Gcs: pass
class AwsF:
    def storage(self): return S3()
class GcpF:
    def storage(self): return Gcs()
print([Uploader(f).kind() for f in (AwsF(), GcpF())])`, ["['S3', 'S3']","['AwsF', 'GcpF']","TypeError","['S3', 'Gcs']"], 3, "The client never names a concrete product."],
  ["o", `import ntpath, posixpath
print(posixpath.join("a", "b"), ntpath.join("a", "b"), posixpath.isabs("C:/x"))`, ["a/b a/b False","a\\b a\\b True","a/b a\\b False","a/b a\\b True"], 2, "Two modules, one family each. `os.path` is one of them, chosen at import."],
  ["o", `class F:
    def make(self, kind):
        return {"a": "A", "b": "B"}[kind]
print(F().make("a"), F().make("b"))`, ["a b","KeyError","A B","None None"], 2, "Parameterised creation: flexible but untyped."],
  ["o", `from abc import ABC, abstractmethod
class Cloud(ABC):
    @abstractmethod
    def storage(self): ...
    @abstractmethod
    def queue(self): ...
    @abstractmethod
    def cache(self): ...
class Aws(Cloud):
    def storage(self): return "s3"
    def queue(self): return "sqs"
print(sorted(Aws.__abstractmethods__))`, ["[]","['queue', 'storage']","TypeError","['cache']"], 3, "The new product leaves a hole in every existing family. The class can be defined, but not created."],
  ["o", `class Fam:
    def __init__(self, n): self.n = n
    def a(self): return f"A{self.n}"
    def b(self): return f"B{self.n}"
fs = [Fam(1), Fam(2)]
print([f.a() + f.b() for f in fs])`, ["['A1B2', 'A2B1']","['A1B1', 'A2B2']","['A1A2', 'B1B2']","TypeError"], 1, "Products from one factory always match."],
  ["o", `from typing import Protocol
class CloudFactory(Protocol):
    def storage(self) -> str: ...
class Local:
    def storage(self): return "disk"
def boot(f: CloudFactory): return f.storage()
print(boot(Local()))`, ["disk","TypeError","None","Local"], 0, "Protocol factories need no inheritance."],
  ["t", "Explain Abstract Factory with its participants.", "Abstract Factory provides an interface for creating families of related objects without specifying concrete classes. Participants: AbstractFactory (one creation method per product), ConcreteFactory (implements them for one family, e.g. AwsFactory), AbstractProduct (interface per product kind, e.g. Storage, Queue), ConcreteProduct (S3Storage, SqsQueue), and Client (uses only abstract interfaces). The client receives one factory, so all products it creates are guaranteed to belong to the same family."],
  ["t", "Describe the asymmetry of change in Abstract Factory.", "Adding a new family (Azure) is easy: write one new concrete factory and its products; no existing code changes. Adding a new kind of product (cache()) is hard: the abstract factory interface changes and every concrete factory must implement it. You should therefore design the interface around product kinds you are confident about, and accept a parameterised create(kind) method only if you prefer easy new products over static typing and per-family guarantees."],
  ["t", "How does Abstract Factory help testing?", "Because business code depends only on the factory interface, unit tests can inject an in-memory family (dict storage, list queue, fake mailer) instead of real cloud clients. Tests run fast, need no credentials or network, and can assert on the fakes directly. Integration tests use the real family. Environments (production, staging, local, test) become different families selected at the composition root."],
  ["t", "Compare Abstract Factory, Factory Method and Builder.", "Factory Method creates one product, with the concrete class chosen by a subclass override or registry. Abstract Factory is an object with several creation methods that produce a consistent family of products, chosen once and injected (composition). Builder constructs a single complex object step by step and returns it at the end, often with validation. Abstract Factory can be implemented with factory methods or prototypes, and its concrete factories are often single instances."],
  ["t", "What is a Pythonic implementation of Abstract Factory?", "Define the factory interface as a typing.Protocol (or ABC) with methods like storage() and queue(). Implement families as small classes, or as a frozen dataclass/namespace holding constructor callables, or as one module per family selected with importlib. Choose the family once at the composition root (main, settings, FastAPI dependency) and inject it. Return abstract types so clients cannot depend on provider-specific methods."],
  ["t", "Give real-world examples of Abstract Factory.", "Django database backends: a DatabaseWrapper provides ops, features, introspection, creation and a schema editor for one database. SQLAlchemy dialects provide matching compilers and execution contexts per database. fsspec/cloud filesystem libraries expose one filesystem object per provider with the same operations. GUI toolkits create platform-specific widget families. In LLM apps, a provider object bundling a chat client, embeddings client and tokenizer from the same vendor."],
  ["t", "What pitfalls should you avoid with Abstract Factory?", "Leaking concrete types through return annotations or attributes so clients couple to a provider; deciding the family repeatedly (reading env vars deep in code) instead of injecting one factory; fat factories that mix unrelated products; lowest-common-denominator interfaces where providers must fake unsupported features (model them as optional capabilities instead); and using it when there is only one product, where a simple factory suffices."],
  ["t", "How would you design cloud-provider independence for storage and queues in a Python service?", "Define Protocols Storage (put/get/delete) and Queue (send/receive) in the domain or application layer, plus a CloudFactory protocol with storage() and queue(). Implement AwsFactory and GcpFactory in an infrastructure package with adapters over the SDKs, translating errors into domain exceptions. Select the factory once from configuration at startup and inject it into services. Provide an InMemoryFactory for tests. Business code never imports boto3 or google-cloud libraries."],
  ["t", "Why are concrete factories often single instances, and is that a Singleton problem?", "A run usually needs exactly one family (one cloud, one database backend), so one factory instance is created at startup and shared. That is a lifetime decision made at the composition root and passed around by injection, which avoids the Singleton problems of hidden global access and test pollution. Problems appear only if the factory is fetched through a global accessor from everywhere."],
  ["t", "How do you handle a feature that only one family supports?", "Do not add it to the shared interface if most families cannot implement it honestly. Options: a capability flag (factory.supports_versioning), an optional sub-interface checked with isinstance against a Protocol (Versioned), a provider-specific extension used only by code that knows it targets that provider, or a no-op implementation only when the semantics truly allow it. Avoid isinstance checks against concrete classes in business code."],
  ["c", "Cloud factories with an in-memory family", "Implement `MemoryStorage` (dict-backed `put(key, data)` returning `\"mem:\" + key`, `get(key)`), `ListQueue` (`send(msg)` appends to `.sent`), and `MemoryFactory` whose `storage()` and `queue()` return the SAME instances on every call (so tests can inspect them). Then `Uploader(factory)` with `upload(key, data)` that stores data and sends `\"stored \" + key`, returning the storage result.", `class MemoryStorage:
    pass

class ListQueue:
    pass

class MemoryFactory:
    def storage(self): return MemoryStorage()
    def queue(self): return ListQueue()

class Uploader:
    def __init__(self, factory):
        self.factory = factory
    def upload(self, key, data):
        return None`, `f = MemoryFactory()
u = Uploader(f)
assert u.upload("a.txt", b"hi") == "mem:a.txt"
assert f.storage().get("a.txt") == b"hi"
assert f.queue().sent == ["stored a.txt"]
assert f.storage() is f.storage() and f.queue() is f.queue()
u.upload("b.txt", b"yo")
assert f.queue().sent == ["stored a.txt", "stored b.txt"]`, `class MemoryStorage:
    def __init__(self): self.items = {}
    def put(self, key, data):
        self.items[key] = data
        return "mem:" + key
    def get(self, key): return self.items[key]

class ListQueue:
    def __init__(self): self.sent = []
    def send(self, msg): self.sent.append(msg)

class MemoryFactory:
    def __init__(self):
        self._s, self._q = MemoryStorage(), ListQueue()
    def storage(self): return self._s
    def queue(self): return self._q

class Uploader:
    def __init__(self, factory):
        self.store, self.events = factory.storage(), factory.queue()
    def upload(self, key, data):
        result = self.store.put(key, data)
        self.events.send("stored " + key)
        return result`],
  ["c", "Theme families that cannot mix", "Write `LightTheme` and `DarkTheme` factories with `button(label)` and `dialog(text)` returning strings like `\"light-button:OK\"` and `\"dark-dialog:Hi\"`. Write `theme_for(name)` returning a factory for \"light\"/\"dark\" (case-insensitive) and raising `ValueError` otherwise, and `render(factory)` returning `factory.dialog(\"Save?\") + \" \" + factory.button(\"OK\")`.", `class LightTheme:
    def button(self, label): return "light-button:" + label
    def dialog(self, text): return "dark-dialog:" + text

def theme_for(name):
    return LightTheme()

def render(factory):
    return factory.button("OK")`, `assert render(theme_for("light")) == "light-dialog:Save? light-button:OK"
assert render(theme_for("DARK")) == "dark-dialog:Save? dark-button:OK"
try:
    theme_for("neon")
    raise AssertionError
except ValueError:
    pass
assert type(theme_for("dark")).__name__ == "DarkTheme"`, `class LightTheme:
    def button(self, label): return "light-button:" + label
    def dialog(self, text): return "light-dialog:" + text

class DarkTheme:
    def button(self, label): return "dark-button:" + label
    def dialog(self, text): return "dark-dialog:" + text

THEMES = {"light": LightTheme, "dark": DarkTheme}

def theme_for(name):
    try:
        return THEMES[name.lower()]()
    except KeyError:
        raise ValueError(f"unknown theme {name}") from None

def render(factory):
    return factory.dialog("Save?") + " " + factory.button("OK")`],
  ["c", "Family as a frozen dataclass", "Define `@dataclass(frozen=True) class Family` with fields `storage` and `queue` (callables). Create `AWS = Family(S3, Sqs)` and `GCP = Family(Gcs, PubSub)` where each class has `name` attribute \"s3\", \"sqs\", \"gcs\", \"pubsub\". Write `build(family)` returning a tuple of NEW instances `(family.storage(), family.queue())` and `describe(family)` returning e.g. `\"s3+sqs\"`. Assigning to `AWS.storage` must raise (frozen).", `from dataclasses import dataclass

class S3: name = "s3"
class Sqs: name = "sqs"
class Gcs: name = "gcs"
class PubSub: name = "pubsub"

class Family:
    def __init__(self, storage, queue):
        self.storage, self.queue = storage, queue

AWS = Family(S3, Sqs)
GCP = Family(Gcs, Sqs)

def build(family):
    return family.storage, family.queue

def describe(family):
    return ""`, `s, q = build(AWS)
assert isinstance(s, S3) and isinstance(q, Sqs)
assert build(AWS)[0] is not s
assert describe(AWS) == "s3+sqs" and describe(GCP) == "gcs+pubsub"
try:
    AWS.storage = Gcs
    raise AssertionError("must be frozen")
except Exception as e:
    assert type(e).__name__ == "FrozenInstanceError"`, `from dataclasses import dataclass

class S3: name = "s3"
class Sqs: name = "sqs"
class Gcs: name = "gcs"
class PubSub: name = "pubsub"

@dataclass(frozen=True)
class Family:
    storage: type
    queue: type

AWS = Family(S3, Sqs)
GCP = Family(Gcs, PubSub)

def build(family):
    return family.storage(), family.queue()

def describe(family):
    s, q = build(family)
    return s.name + "+" + q.name`],
],
/* == end dp-abstract-factory == */
/* == dp-builder == */
'dp-builder': [
  ["m", "What is the intent of Builder?", ["One instance only","Convert interfaces","Share state","Separate construction of a complex object from its representation"], 3, "Same process, different representations."],
  ["m", "What problem does the “telescoping constructor” describe?", ["Long positional constructors with many optional parameters","Recursion","Deep inheritance","Circular imports"], 0, "Hard to read and error-prone."],
  ["m", "What does the director know in the classic form?", ["How a title looks in HTML","The type of the finished product","The order of the steps for one kind of product","Which builder is faster"], 2, "The recipe. The form of each part is known by the concrete builder."],
  ["m", "Who returns the finished product in the classic structure?", ["The Director","The ConcreteBuilder (get_result/build)","The Client","The Product"], 1, "Only the client knows the concrete builder type."],
  ["m", "Where should cross-field validation live?", ["In build()","In every step","In the client","Nowhere"], 0, "Only build() sees all parts."],
  ["m", "A fluent interface means…", ["steps are async","steps return self so calls chain","steps are properties","no methods"], 1, "builder.a().b().build()."],
  ["m", "In a dataclass-based product, where do the rules about several fields best live?", ["In each step of the builder","In the director","In the calling code","In `__post_init__` of the product, which `build()` calls through the constructor"], 3, "The product can also be created without the builder, and then the rules still hold."],
  ["m", "Which library uses generative builders?", ["math","os.path","SQLAlchemy select().where()","random"], 2, "Each call returns a new statement."],
  ["m", "What usually replaces a simple builder in Python?", ["Metaclasses","Keyword arguments with defaults plus a frozen dataclass","Singletons","Generators"], 1, "With __post_init__ for validation."],
  ["m", "When is a real builder still worth it in Python?", ["Never","For three-field objects","Always","Incremental/conditional construction, multiple representations, fluent DSLs"], 3, "Queries, prompts, test data."],
  ["m", "Why make the product immutable?", ["Speed","Python requires it","So nobody can observe or create invalid half-built states afterwards","For pickling"], 2, "build() validates once."],
  ["m", "A mutable builder reused after build()…", ["may leak parts into the next product","is always safe","raises","becomes generative"], 0, "Reset or make it generative."],
  ["m", "`q.where(\"city = ?\")` stands alone in a line, and the filter is missing later. What happened?", ["Filters need `build()`","`where` may be used only once","The builder is generative: the step returned a new object, and nobody stored it","The query was cached"], 2, "Write `q = q.where(…)`. This is the typical mistake with querysets and `select()`."],
  ["m", "requests.Request(...).prepare() shows…", ["Builder: Request builds, PreparedRequest is the product","Proxy","Observer","Visitor"], 0, "Construction vs product."],
  ["m", "argparse is builder-like because…", ["it is a singleton","add_argument steps configure a parser, then parse_args builds a Namespace","it caches","it uses threads"], 1, "Stepwise construction."],
  ["m", "Test-data builders (factory_boy) help by…", ["speeding tests","mocking HTTP","parallelising","providing valid defaults so each test overrides only what matters"], 3, "Readable, robust tests."],
  ["m", "Builder or Abstract Factory: what is the difference in the result?", ["Builder returns one object at the end of several steps; Abstract Factory returns several matching parts, each at once","Builder returns families, Abstract Factory one object","Only Abstract Factory can be used in tests","There is none"], 0, "In which steps, versus which family."],
  ["m", "Builders often build which structural pattern?", ["Flyweight","Proxy","Bridge","Composite"], 3, "Document trees, query ASTs."],
  ["m", "Which annotation keeps the subclass in a fluent step (Python 3.11)?", ["`-> object`","`-> \"RequestBuilder\"`","`-> Self`","`-> None`"], 2, "With `typing.Self` a chain on a subclass keeps the type of the subclass."],
  ["m", "Which is NOT a good reason for a builder?", ["The parts come from a loop with conditions","The class has four fields, all known when it is created","The same steps give HTML and Markdown","Begun queries are reused"], 1, "Here keyword arguments and a frozen dataclass say everything in one call."],
  ["o", `class B:
    def __init__(self): self.parts = []
    def a(self): self.parts.append("a"); return self
    def b(self): self.parts.append("b"); return self
    def build(self): return "-".join(self.parts)
print(B().a().b().a().build())`, ["a-b","aba","a-b-a","None"], 2, "Fluent steps return self."],
  ["o", `class B:
    def __init__(self): self.method, self.body = "GET", None
    def json(self, d): self.body = d; return self
    def build(self):
        if self.method == "GET" and self.body is not None:
            raise ValueError("GET with body")
        return (self.method, self.body)
try:
    B().json({"a": 1}).build()
except ValueError as e:
    print(e)`, ["GET with body","('GET', {'a': 1})","None","TypeError"], 0, "Cross-field validation in build()."],
  ["o", `import copy
class Q:
    def __init__(self): self.f = ()
    def where(self, c):
        q = copy.copy(self); q.f = self.f + (c,); return q
base = Q().where("a")
x = base.where("b")
print(base.f, x.f)`, ["('a', 'b') ('a', 'b')","('a',) ('a', 'b')","('a',) ('a',)","() ('b',)"], 1, "Generative steps never mutate the original."],
  ["o", `from graphlib import TopologicalSorter
t = TopologicalSorter()
t.add("test", "build")
t.prepare()
try:
    t.add("deploy", "test")
except ValueError:
    print("closed", end=" ")
print(*t.get_ready())`, ["test","closed test","build","closed build"], 3, "`prepare()` ends the collecting. Ready first is what depends on nothing: build."],
  ["o", `from dataclasses import dataclass
@dataclass(frozen=True)
class Req:
    url: str
    method: str = "GET"
    timeout: float = 10
print(Req("u", timeout=3))`, ["Req(u, GET, 3)","Req(url='u', timeout=3)","TypeError","Req(url='u', method='GET', timeout=3)"], 3, "Keyword arguments replace a simple builder."],
  ["o", `from dataclasses import dataclass, replace
@dataclass(frozen=True)
class Req:
    url: str
    timeout: int = 10
r = Req("a")
print(replace(r, timeout=5), r.timeout)`, ["Req(url='a', timeout=5) 10","Req(url='a', timeout=5) 5","Req(url='a', timeout=10) 10","FrozenInstanceError"], 0, "replace() creates a modified copy."],
  ["o", `from dataclasses import dataclass
@dataclass(frozen=True)
class Range:
    lo: int
    hi: int
    def __post_init__(self):
        if self.lo > self.hi:
            raise ValueError("lo > hi")
try:
    Range(5, 1)
except ValueError as e:
    print(e)`, ["Range(lo=5, hi=1)","None","lo > hi","TypeError"], 2, "__post_init__ is the validation hook."],
  ["o", `class Html:
    def __init__(self): self.out = []
    def title(self, t): self.out.append(f"<h1>{t}</h1>")
    def result(self): return "".join(self.out)
class Md:
    def __init__(self): self.out = []
    def title(self, t): self.out.append("# " + t)
    def result(self): return "".join(self.out)
def director(b): b.title("Hi"); return b.result()
print(director(Html()), director(Md()))`, ["# Hi <h1>Hi</h1>","<h1>Hi</h1> # Hi","<h1>Hi</h1> <h1>Hi</h1>","AttributeError"], 1, "One recipe, two representations."],
  ["o", `from dataclasses import dataclass, replace
@dataclass(frozen=True)
class Range:
    lo: int
    hi: int
    def __post_init__(self):
        if self.lo > self.hi: raise ValueError("lo > hi")
r = Range(1, 5)
try:
    replace(r, hi=0)
except ValueError as e:
    print(e, r)`, ["lo > hi Range(lo=1, hi=0)","lo > hi Range(lo=1, hi=5)","Range(lo=1, hi=0)","FrozenInstanceError"], 1, "`replace` goes through `__init__`, so the check runs again, and the original stays."],
  ["o", `import argparse
p = argparse.ArgumentParser()
p.add_argument("--n", type=int, default=1)
p.add_argument("-v", action="store_true")
ns = p.parse_args(["--n", "3", "-v"])
print(ns.n, ns.v)`, ["3 True","1 False","'3' True","3 False"], 0, "Steps configure; parse_args builds the result."],
  ["o", `class B:
    def __init__(self): self.items = []
    def add(self, x): self.items.append(x); return self
    def build(self): return list(self.items)
b = B().add(1)
p1 = b.build()
p2 = b.add(2).build()
print(p1, p2)`, ["[1, 2] [1, 2]","[1] [2]","[1] [1, 2]","[] [1, 2]"], 2, "build() copies, so earlier products are unaffected; but the builder keeps accumulating."],
  ["o", `class B:
    def __init__(self): self.items = []
    def add(self, x): self.items.append(x); return self
    def build(self): return self.items
b = B().add(1)
p1 = b.build()
b.add(2)
print(p1)`, ["[1]","[]","None","[1, 2]"], 3, "Returning internal state leaks later changes into the product."],
  ["t", "Explain the Builder pattern and its participants.", "Builder separates the construction of a complex object from its representation, so the same construction process can create different representations, and the object is never observable half-built. Participants: Builder (interface with one method per construction step), ConcreteBuilder (implements the steps for one representation and keeps the product under construction), Director (knows the order of steps for a kind of product and works with any builder), Product (the result). The client creates a builder, passes it to the director, then asks the builder for the result."],
  ["t", "When should you use a builder in Python, and when are keyword arguments enough?", "Keyword arguments with defaults plus a frozen dataclass (__post_init__ for validation, dataclasses.replace for variations) cover most objects with optional parts, because Python already has named arguments. Use a builder when construction is incremental or conditional (adding filters in a loop, assembling prompts), when the same process must produce several representations, when you want a fluent domain language (query builders), or for test-data builders with defaults."],
  ["t", "Compare mutable fluent builders and generative builders.", "A mutable fluent builder returns self from each step and accumulates state internally; it is simple but unsafe to share or reuse after build(), since later steps leak into earlier partial uses. A generative builder returns a new builder (a copy with updated, copied state) from each step, so a partially configured builder can be reused to derive several products without interference, as in SQLAlchemy select().where(). Generative builders are safer and cacheable, at the cost of copying."],
  ["t", "Why validate in build() rather than in each step?", "Many rules depend on combinations of parts that can be set in any order: a GET request cannot have a body, json and form bodies are exclusive, a query with offset needs a limit. Individual steps do not see the whole configuration, so build() is the single place that can check every cross-field invariant before creating an immutable product. This also guarantees that no invalid product ever exists."],
  ["t", "Give real-world examples of the Builder pattern in Python.", "SQLAlchemy select().where().order_by().limit() (generative); requests Request(...).prepare() producing a PreparedRequest; argparse add_argument steps then parse_args; email.message.EmailMessage built with headers and attachments; io.StringIO and str.join building strings; Django/SQLAlchemy chained querysets; factory_boy/polyfactory test-data builders; LLM prompt builders assembling messages within a token budget."],
  ["t", "What are common pitfalls when writing builders?", "Shared mutable containers declared at class level; returning internal lists/dicts from build() so the product changes when the builder changes; reusing a mutable builder after build(); exposing the product before it is complete; validating nothing or validating in steps only; and adding a builder to trivial objects where a dataclass is clearer."],
  ["t", "How do Builder and Director relate to Template Method?", "The Director fixes the order of construction steps (the skeleton) and delegates each step to a builder object. Template Method fixes the order of steps in a base class and delegates each step to subclasses. So Director + Builder is the composition-based counterpart of Template Method: the variation is in a separate object that can be swapped at run time."],
  ["t", "Explain test-data builders and why they help.", "A test-data builder creates domain objects with sensible valid defaults and offers methods to override only what a test cares about, e.g. OrderBuilder().cancelled().with_items(3).build(). Tests become shorter and state their intent, and when the domain gains a required field only the builder changes, not hundreds of tests. Libraries like factory_boy and polyfactory generate such builders from models, including related objects and sequences."],
  ["t", "How would you build an LLM prompt builder with a token budget?", "A PromptBuilder(budget) with fluent steps system(text), context(docs), history(messages), user(question) accumulates parts. build() assembles messages in the right order, counts tokens with the model tokenizer, trims the lowest-priority parts (oldest history, least relevant documents) until within budget, raises if the mandatory parts alone exceed it, and returns an immutable list/tuple of messages. Unit tests verify ordering, trimming and errors."],
  ["t", "Builder versus Abstract Factory: when would you combine them?", "Abstract Factory chooses a family of compatible products; Builder assembles one complex product step by step. You can combine them when a builder needs family-specific parts: a ReportBuilder may obtain styles, fonts and chart renderers from a ThemeFactory so every part matches, while the builder controls assembly order and validation."],
  ["c", "Validated fluent request builder", "Write `RequestBuilder(url)` with chainable `method(m)` (uppercase), `header(k, v)`, `json(data)` (body = json.dumps(data) and header \"Content-Type\" = \"application/json\") and `build()` returning a dict with keys url, method, headers, body. Defaults: GET, {}, None. `build()` raises ValueError for a GET with a body. Builders must not share header dicts, and the returned headers must be a copy.", `class RequestBuilder:
    headers = {}
    def __init__(self, url):
        self.url = url
        self.m = "GET"
        self.body = None
    def method(self, m):
        self.m = m
    def header(self, k, v):
        self.headers[k] = v
    def json(self, data):
        self.body = data
    def build(self):
        return {"url": self.url, "method": self.m, "headers": self.headers, "body": self.body}`, `import json
r = RequestBuilder("/a").method("post").json({"x": 1}).build()
assert r == {"url": "/a", "method": "POST", "headers": {"Content-Type": "application/json"}, "body": json.dumps({"x": 1})}
assert RequestBuilder("/b").build() == {"url": "/b", "method": "GET", "headers": {}, "body": None}
b = RequestBuilder("/c").header("A", "1")
out = b.build()
out["headers"]["B"] = "2"
assert b.build()["headers"] == {"A": "1"}
try:
    RequestBuilder("/d").json({}).build()
    raise AssertionError
except ValueError:
    pass`, `import json

class RequestBuilder:
    def __init__(self, url):
        self.url, self._method, self._headers, self._body = url, "GET", {}, None
    def method(self, m):
        self._method = m.upper()
        return self
    def header(self, k, v):
        self._headers[k] = v
        return self
    def json(self, data):
        self._body = json.dumps(data)
        return self.header("Content-Type", "application/json")
    def build(self):
        if self._method == "GET" and self._body is not None:
            raise ValueError("GET cannot have a body")
        return {"url": self.url, "method": self._method, "headers": dict(self._headers), "body": self._body}`],
  ["c", "Generative query builder", "Write `Query(table)` whose `where(cond)`, `order_by(col)` and `limit(n)` each return a NEW Query (the original is unchanged). `sql()` returns `\"SELECT * FROM t\"` plus `\" WHERE c1 AND c2\"`, `\" ORDER BY col\"`, `\" LIMIT n\"` when set. `limit` must reject n < 1 with ValueError.", `class Query:
    def __init__(self, table):
        self.table, self.conds, self.order, self.n = table, [], None, None
    def where(self, cond):
        self.conds.append(cond)
        return self
    def order_by(self, col):
        self.order = col
        return self
    def limit(self, n):
        self.n = n
        return self
    def sql(self):
        return "SELECT * FROM " + self.table`, `base = Query("users").where("active = 1")
a = base.order_by("name")
b = base.where("age > 30").limit(5)
assert base.sql() == "SELECT * FROM users WHERE active = 1"
assert a.sql() == "SELECT * FROM users WHERE active = 1 ORDER BY name"
assert b.sql() == "SELECT * FROM users WHERE active = 1 AND age > 30 LIMIT 5"
assert Query("t").sql() == "SELECT * FROM t"
try:
    Query("t").limit(0)
    raise AssertionError
except ValueError:
    pass`, `import copy

class Query:
    def __init__(self, table):
        self.table, self.conds, self.order, self.n = table, (), None, None
    def _copy(self):
        return copy.copy(self)
    def where(self, cond):
        q = self._copy(); q.conds = self.conds + (cond,); return q
    def order_by(self, col):
        q = self._copy(); q.order = col; return q
    def limit(self, n):
        if n < 1:
            raise ValueError("limit must be >= 1")
        q = self._copy(); q.n = n; return q
    def sql(self):
        s = "SELECT * FROM " + self.table
        if self.conds:
            s += " WHERE " + " AND ".join(self.conds)
        if self.order:
            s += " ORDER BY " + self.order
        if self.n:
            s += f" LIMIT {self.n}"
        return s`],
  ["c", "Director with two builders", "Write `ReportDirector.monthly(builder, rows)` calling `builder.title(\"Sales\")`, then `builder.line(f\"{name}: {amount}\")` for each (name, amount) row, then `builder.total(sum of amounts)`, and returning `builder.result()`. Implement `TextBuilder` (lines joined with \"\\n\": title uppercased, each line as-is, total as \"TOTAL n\") and `HtmlBuilder` (`<h1>Sales</h1><li>a: 1</li>...<b>n</b>` concatenated).", `class TextBuilder:
    def __init__(self): self.out = []
    def title(self, t): self.out.append(t)
    def line(self, s): self.out.append(s)
    def total(self, n): pass
    def result(self): return "\\n".join(self.out)

class ReportDirector:
    def monthly(self, builder, rows):
        return builder.result()`, `rows = [("north", 10), ("south", 5)]
assert ReportDirector().monthly(TextBuilder(), rows) == "SALES\\nnorth: 10\\nsouth: 5\\nTOTAL 15"
assert ReportDirector().monthly(HtmlBuilder(), rows) == "<h1>Sales</h1><li>north: 10</li><li>south: 5</li><b>15</b>"
assert ReportDirector().monthly(TextBuilder(), []) == "SALES\\nTOTAL 0"`, `class TextBuilder:
    def __init__(self): self.out = []
    def title(self, t): self.out.append(t.upper())
    def line(self, s): self.out.append(s)
    def total(self, n): self.out.append(f"TOTAL {n}")
    def result(self): return "\\n".join(self.out)

class HtmlBuilder:
    def __init__(self): self.out = []
    def title(self, t): self.out.append(f"<h1>{t}</h1>")
    def line(self, s): self.out.append(f"<li>{s}</li>")
    def total(self, n): self.out.append(f"<b>{n}</b>")
    def result(self): return "".join(self.out)

class ReportDirector:
    def monthly(self, builder, rows):
        builder.title("Sales")
        for name, amount in rows:
            builder.line(f"{name}: {amount}")
        builder.total(sum(a for _, a in rows))
        return builder.result()`],
],
/* == end dp-builder == */
/* == dp-prototype == */
'dp-prototype': [
  ["m", "What is the intent of Prototype?", ["Share one instance","Build step by step","Convert interfaces","Create objects by copying a configured instance"], 3, "Clone instead of construct."],
  ["m", "Why can a prototype copy itself better than outside code?", ["It knows its concrete class and private state","It is faster","Python forbids outside copies","It uses threads"], 0, "Encapsulation preserved."],
  ["m", "copy.copy(obj) produces…", ["a deep copy","the same object","a shallow copy sharing inner objects","a frozen copy"], 2, "Only the outer object is new."],
  ["m", "What does deepcopy’s memo dict do?", ["Caches results across calls forever","Maps id → copy so shared references stay shared and cycles terminate","Stores timing","Locks objects"], 1, "Pass memo along in __deepcopy__."],
  ["m", "Which hook customises deep copies?", ["__copy__","__clone__","__new__","__deepcopy__(self, memo)"], 3, "__copy__ is for shallow copies."],
  ["m", "Why exclude locks and sockets from a cloned object’s copied state?", ["They are large","They represent live resources and often cannot be copied (pickle fails)","They are immutable","They are global"], 1, "Create fresh ones in the clone."],
  ["m", "Easiest safe clone of a frozen dataclass with one change?", ["dataclasses.replace(obj, field=value)","deepcopy then setattr","pickle round-trip","copy.copy then assign"], 0, "Frozen fields can be shared."],
  ["m", "Does `copy.copy(obj)` call the `__init__` of the class?", ["Yes, with the same arguments","Yes, without arguments","No, it creates an empty instance and takes over the state","Only for dataclasses"], 2, "So counters and checks in `__init__` do not run. `dataclasses.replace` does call it."],
  ["m", "After cloning a database entity, which field should usually be reset?", ["Its identity (id/primary key) and creation timestamp","Its name","Its class","Nothing"], 0, "A clone is a new entity."],
  ["m", "sklearn.base.clone(estimator) returns…", ["the same fitted estimator","a deep copy including fitted weights","a new unfitted estimator with the same hyperparameters","a pipeline"], 2, "Used for every CV fold."],
  ["m", "Mutating the template stored in a prototype registry…", ["is harmless","changes every future clone","raises","creates a new template"], 1, "Keep prototypes immutable."],
  ["m", "Prototype or Flyweight: what is the difference?", ["Flyweight copies deeper","Prototype works only with classes","They are the same pattern","Prototype copies an object so that many independent ones exist; Flyweight shares one object among many users"], 3, "One makes more objects, the other avoids making them."],
  ["m", "Prototype vs Factory Method?", ["Same","Prototype needs subclasses","Factory Method instantiates a class; Prototype copies an instance (kinds can be configured at run time)","Factory Method copies"], 2, "No subclass per kind needed."],
  ["m", "Which Python 3.13 function generalises dataclasses.replace?", ["copy.clone","object.replace","types.replace","copy.replace"], 3, "With a __replace__ hook."],
  ["m", "Deep-copying a large object graph per request is risky because…", ["it costs CPU and memory proportional to the graph","it is always wrong","it breaks the GIL","it changes ids"], 0, "Prefer immutable data."],
  ["m", "Django’s idiom for copying a model row is…", ["instance.copy()","set pk = None (and id) then save()","deepcopy(instance).save()","Model.clone()"], 1, "A new row is inserted."],
  ["m", "Which of these leaves the inner lists shared with the original?", ["`copy.deepcopy(x)`","`json.loads(json.dumps(x))`","`pickle.loads(pickle.dumps(x))`","`x[:]`"], 3, "Slicing, `list(x)`, `x.copy()` and `copy.copy(x)` copy only the outer layer."],
  ["m", "A shelf of templates: when should an object be copied?", ["Only when it is taken out","Only when it is put in","Both when it is taken out and when it is put in","Never, the dict copies it"], 2, "Otherwise the one who registered it can go on changing the template from outside."],
  ["m", "`__deepcopy__` enters the new object into the memo only after copying its fields. What can go wrong?", ["Nothing, the order does not matter","A reference back to the object starts another copy, and a cycle does not end","The class is lost","The copy is shallow"], 1, "So write `memo[id(self)] = new` first, then the fields."],
  ["m", "Memento or Prototype: what is the purpose of the copy?", ["Memento keeps a state in order to go back to it; Prototype makes a new object to work with","Both create new objects for use","Memento copies only classes","Prototype restores the original"], 0, "The mechanism is the same, the intent is not."],
  ["o", `import copy
a = {"tags": ["x"]}
b = copy.copy(a)
b["tags"].append("y")
print(a["tags"])`, ["['x']","[]","KeyError","['x', 'y']"], 3, "Shallow copies share inner lists."],
  ["o", `import copy
a = {"tags": ["x"]}
b = copy.deepcopy(a)
b["tags"].append("y")
print(a["tags"], b["tags"])`, ["['x', 'y'] ['x', 'y']","['x'] ['x', 'y']","['x'] ['x']","TypeError"], 1, "Deep copies are independent."],
  ["o", `import copy
shared = [1]
a = [shared, shared]
b = copy.deepcopy(a)
print(b[0] is b[1], b[0] is shared)`, ["False False","True True","True False","False True"], 2, "memo keeps shared references shared inside the copy."],
  ["o", `import copy
class N:
    def __init__(self): self.peer = None
x, y = N(), N()
x.peer, y.peer = y, x
x2 = copy.deepcopy(x)
print(x2.peer.peer is x2)`, ["True","False","RecursionError","None"], 0, "Cycles survive deepcopy."],
  ["o", `from dataclasses import dataclass, replace
@dataclass(frozen=True)
class Style:
    font: str = "mono"
    size: int = 12
base = Style()
big = replace(base, size=20)
print(base.size, big.size, big.font)`, ["20 20 mono","12 20 mono","12 12 mono","FrozenInstanceError"], 1, "replace clones with changes."],
  ["o", `import copy
class P:
    def __init__(self): self.items, self.cache = [1], {"k": 1}
    def __deepcopy__(self, memo):
        n = P.__new__(P); memo[id(self)] = n
        n.items = copy.deepcopy(self.items, memo); n.cache = {}
        return n
c = copy.deepcopy(P())
print(c.items, c.cache)`, ["[1] {}","[1] {'k': 1}","[] {}","TypeError"], 0, "Custom hook resets the cache."],
  ["o", `import copy, threading
class R:
    def __init__(self): self.lock = threading.Lock()
try:
    copy.deepcopy(R())
    print("copied")
except TypeError:
    print("TypeError")`, ["copied","RuntimeError","None","TypeError"], 3, "Locks cannot be deep-copied (pickled)."],
  ["o", `import copy
class C:
    def __init__(self, v): self.v = v
    def clone(self, **kw):
        n = copy.deepcopy(self)
        for k, val in kw.items(): setattr(n, k, val)
        return n
class D(C): pass
d = D(1).clone(v=2)
print(type(d).__name__, d.v)`, ["C 2","D 1","D 2","TypeError"], 2, "clone keeps the concrete type."],
  ["o", `import copy, threading
class R:
    def __init__(self, lock): self.lock, self.rows = lock, [1]
r = R(threading.Lock())
c = copy.deepcopy(r, {id(r.lock): r.lock})
print(c.lock is r.lock, c.rows is r.rows)`, ["TypeError","False False","True False","True True"], 2, "The memo claims that the lock has already been copied, so it is taken as it is."],
  ["o", `TEMPLATES = {"inv": {"terms": 30}}
a = TEMPLATES["inv"]
a["terms"] = 60
print(TEMPLATES["inv"]["terms"])`, ["30","None","KeyError","60"], 3, "Without copying, you mutated the prototype itself."],
  ["o", `from collections import namedtuple
P = namedtuple("P", "x y")
p = P(1, 2)
print(p._replace(y=5), p)`, ["P(x=1, y=5) P(x=1, y=5)","P(x=1, y=5) P(x=1, y=2)","P(1, 5) P(1, 2)","AttributeError"], 1, "_replace is the namedtuple clone."],
  ["o", `import hashlib
h = hashlib.sha256(b"ab")
c = h.copy()
c.update(b"c")
print(c.hexdigest() == hashlib.sha256(b"abc").hexdigest(), h.hexdigest() == c.hexdigest())`, ["True False","False True","True True","AttributeError"], 0, "`copy()` duplicates the state; the original stays at “ab”."],
  ["t", "Explain the Prototype pattern and its participants.", "Prototype creates new objects by copying a configured prototypical instance instead of instantiating a class from scratch. Participants: Prototype (declares a clone operation), ConcretePrototype (implements cloning, deciding what to share and what to duplicate), Client (asks a prototype to clone itself, then customises the copy), and often a prototype registry that stores named prototypes. Because the object copies itself, clients need neither its concrete class nor its internals."],
  ["t", "Explain shallow copy versus deep copy in Python.", "copy.copy creates a new outer object whose attributes reference the same inner objects as the original, so mutating a nested list through the copy affects the original. copy.deepcopy recursively copies every reachable object, producing an independent graph; it uses a memo dictionary (id → copy) so objects referenced twice are copied once and stay shared within the copy, and cycles terminate. Slicing and dict.copy() are shallow."],
  ["t", "How do you customise cloning for objects that hold resources?", "Implement __deepcopy__(self, memo): create the instance with cls.__new__(cls), register memo[id(self)] = new before copying attributes (for cycles), deep-copy data attributes with copy.deepcopy(value, memo), and create fresh values for resources and identity (a new lock, empty cache, new id) or share services by reference. Implement __copy__ similarly for shallow copies. Without these hooks deepcopy falls back to the pickle protocol and fails on locks and sockets."],
  ["t", "What is the Pythonic way to implement Prototype for immutable objects?", "Use frozen dataclasses or named tuples as prototypes and create variants with dataclasses.replace(proto, field=value) or nt._replace(field=value) (Python 3.13 adds copy.replace with a __replace__ hook). Unchanged fields are shared safely because they cannot be mutated. A prototype registry is just a dict of such templates plus a make(kind, **changes) function."],
  ["t", "What pitfalls arise when cloning domain entities?", "Copying identity fields (primary key, external id, created_at) makes two records claim the same identity; reset them in clone. Shallow copies share mutable children. Clones may carry stale derived state (caches, computed totals). Deep-copying objects that hold services duplicates those services. Mutating the stored prototype corrupts all future clones. Deep copies of large graphs are expensive."],
  ["t", "Give real-world examples of Prototype.", "sklearn.base.clone creates fresh unfitted estimators with the same hyperparameters for every cross-validation fold; pandas df.copy(deep=True) and NumPy array.copy(); Django model copying by setting pk=None and saving, and querysets cloning themselves on every filter; configuration templates (logging, HTTP client settings, LLM request templates with model, temperature and system prompt); game entity spawners."],
  ["t", "Compare Prototype with Factory Method and Abstract Factory.", "Factory Method chooses a class and instantiates it, usually needing a subclass or registry entry per kind. Prototype creates from a configured instance, so new kinds can be added at run time as data (register another configured object) without new classes. Abstract Factory can be implemented with prototypes: the factory stores one prototype per product and clones them, which makes families configurable."],
  ["t", "How does deepcopy handle cycles and shared references?", "deepcopy keeps a memo dictionary mapping the id of each original object to its copy. Before copying an object it checks the memo; if present, it returns the existing copy. Custom __deepcopy__ implementations must store the new object in memo before copying attributes and pass memo to nested deepcopy calls. This makes shared references stay shared and cycles terminate instead of recursing forever."],
  ["t", "When would you prefer immutable data over deep copies?", "When objects are copied often or are large: immutable structures (tuples, frozensets, frozen dataclasses, persistent data structures) can be shared freely, so “copies with changes” only allocate the changed parts, avoiding the time and memory cost of deep copies and the bugs of accidental sharing. It also makes objects hashable and thread-safe."],
  ["t", "Why must you never mutate a prototype in a registry, and how do you enforce it?", "Every later clone starts from the prototype, so mutating it silently changes all future objects, including in unrelated requests or tests. Enforce immutability with frozen dataclasses or tuples, return clones (never the stored object) from the registry API, and make the registry’s internal dict private."],
  ["c", "Prototype registry with independent clones", "Write `Registry` with `register(name, proto)` and `clone(name, **changes)` that returns a deep copy with the given attribute overrides applied (raise KeyError for unknown names). Prototypes are plain objects with attributes. Clones must be independent of the stored prototype (mutating a clone’s list must not affect it).", `class Registry:
    def __init__(self):
        self.protos = {}
    def register(self, name, proto):
        self.protos[name] = proto
    def clone(self, name, **changes):
        obj = self.protos[name]
        for k, v in changes.items():
            setattr(obj, k, v)
        return obj`, `class Enemy:
    def __init__(self, hp, items): self.hp, self.items = hp, items
reg = Registry()
reg.register("orc", Enemy(100, ["axe"]))
a = reg.clone("orc")
b = reg.clone("orc", hp=150)
a.items.append("shield")
assert reg.clone("orc").items == ["axe"]
assert (a.hp, b.hp) == (100, 150)
assert a is not b and type(a) is Enemy
try:
    reg.clone("dragon")
    raise AssertionError
except KeyError:
    pass`, `import copy

class Registry:
    def __init__(self):
        self._protos = {}
    def register(self, name, proto):
        self._protos[name] = proto
    def clone(self, name, **changes):
        obj = copy.deepcopy(self._protos[name])
        for k, v in changes.items():
            setattr(obj, k, v)
        return obj`],
  ["c", "Custom __deepcopy__ that resets identity and cache", "Implement `Document(title, sections)` that gets a unique increasing `id` from a module-level counter, and has `cache = {}`. Implement `__deepcopy__(self, memo)` so a deep copy gets a NEW id, an EMPTY cache, an independent deep copy of `sections`, and the same title.", `import itertools
_ids = itertools.count(1)

class Document:
    def __init__(self, title, sections):
        self.id = next(_ids)
        self.title, self.sections = title, sections
        self.cache = {}`, `import copy
d = Document("spec", [["intro"], ["body"]])
d.cache["html"] = "<p>"
c = copy.deepcopy(d)
assert c.title == "spec" and c.id != d.id and c.id > d.id
assert c.cache == {} and d.cache == {"html": "<p>"}
c.sections[0].append("more")
assert d.sections == [["intro"], ["body"]]
pair = copy.deepcopy([d, d])
assert pair[0] is pair[1]`, `import copy, itertools
_ids = itertools.count(1)

class Document:
    def __init__(self, title, sections):
        self.id = next(_ids)
        self.title, self.sections = title, sections
        self.cache = {}

    def __deepcopy__(self, memo):
        cls = type(self)
        new = cls.__new__(cls)
        memo[id(self)] = new
        new.id = next(_ids)
        new.title = self.title
        new.sections = copy.deepcopy(self.sections, memo)
        new.cache = {}
        return new`],
  ["c", "Immutable templates with replace", "Create a frozen dataclass `Invoice` with fields template (str), terms_days (int, default 30), currency (str, default \"INR\"), customer (str, default \"\"). Create `TEMPLATES` dict with \"standard\" (Invoice(\"standard\")) and \"export\" (Invoice(\"export\", 60, \"USD\")). Write `make(kind, **changes)` returning a modified copy via dataclasses.replace, raising ValueError listing known kinds for unknown ones.", `from dataclasses import dataclass

@dataclass
class Invoice:
    template: str
    terms_days: int = 30
    currency: str = "INR"
    customer: str = ""

TEMPLATES = {"standard": Invoice("standard")}

def make(kind, **changes):
    inv = TEMPLATES[kind]
    for k, v in changes.items():
        setattr(inv, k, v)
    return inv`, `a = make("export", customer="Ada")
assert (a.template, a.terms_days, a.currency, a.customer) == ("export", 60, "USD", "Ada")
assert TEMPLATES["export"].customer == ""
assert make("standard").terms_days == 30
try:
    TEMPLATES["standard"].customer = "x"
    raise AssertionError("must be frozen")
except Exception as e:
    assert type(e).__name__ == "FrozenInstanceError"
try:
    make("proforma")
    raise AssertionError
except ValueError as e:
    assert "export" in str(e) and "standard" in str(e)`, `from dataclasses import dataclass, replace

@dataclass(frozen=True)
class Invoice:
    template: str
    terms_days: int = 30
    currency: str = "INR"
    customer: str = ""

TEMPLATES = {"standard": Invoice("standard"), "export": Invoice("export", 60, "USD")}

def make(kind, **changes):
    try:
        proto = TEMPLATES[kind]
    except KeyError:
        raise ValueError(f"unknown {kind!r}; known: {sorted(TEMPLATES)}") from None
    return replace(proto, **changes)`],
],
/* == end dp-prototype == */
/* == dp-singleton == */
'dp-singleton': [
  ["m", "What two things does Singleton promise?", ["Speed and safety","Lazy loading and caching","Immutability and hashing","Exactly one instance and a global access point"], 3, "Two concerns bundled together."],
  ["m", "With a __new__-based singleton, what happens on every Config() call?", ["__init__ runs again on the cached object","Nothing","A new object is created","A TypeError"], 0, "Guard __init__ or use a metaclass."],
  ["m", "Why does a metaclass singleton run __init__ only once?", ["Metaclasses skip __init__","Python caches __init__","Its __call__ controls the whole construction and returns the cached instance before calling type.__call__ again","It uses __slots__"], 2, "type.__call__ is what runs __new__ and __init__."],
  ["m", "What is the most Pythonic simple singleton?", ["A metaclass","A module-level instance (or a cached factory function)","A class of static methods","A Borg"], 1, "Modules are imported once."],
  ["m", "Why are module-level instances effectively singletons?", ["Python forbids re-imports","They are frozen","They live in C","Modules execute once and are cached in sys.modules"], 3, "Every import returns the same module object."],
  ["m", "functools.cache on a factory function gives you…", ["a new object per call","a lazy single instance that tests can reset with cache_clear()","thread-local instances","a proxy"], 1, "The FastAPI get_settings idiom."],
  ["m", "What is the Borg (Monostate) pattern?", ["Many instances sharing one __dict__ (shared state)","One instance","One instance per thread","A registry"], 0, "Different identities, same state."],
  ["m", "Why is lazy singleton creation a race condition?", ["The GIL prevents it","Python is single-threaded","Check-then-act: two threads can both see None and both create","It is not"], 2, "Use a lock with double checking."],
  ["m", "Double-checked locking means…", ["check without the lock, then lock and check again before creating","locking twice","two locks","checking twice after creating"], 0, "Fast path plus safe path."],
  ["m", "What is the main objection to a global, changeable singleton?", ["It is slow","It needs too much memory","Dependencies are invisible, and tests influence each other through the common state","It cannot have methods"], 2, "Two tests pass alone and fail together, depending on their order."],
  ["m", "How do you get exactly one pool without a global access point?", ["With a metaclass","`main()` creates one and hands it to all who need it","With a lock in the constructor","With a class attribute in capitals"], 1, "The number is decided by the one who creates it, not by the class."],
  ["m", "A web application runs with four worker processes. How many instances of “the” singleton are there?", ["One, the operating system shares it","Four, but they are synchronised","None, singletons need threads","Four, one in each process"], 3, "Each process has its own memory. What must be common belongs in the database or in Redis."],
  ["m", "Better alternative to a singleton accessed globally?", ["More globals","A Borg","Create one instance at the composition root and inject it","A static class"], 2, "“One” is a lifetime choice."],
  ["m", "Which of these is a harmless singleton?", ["A mutable global cache","A global DB session","A global request object","None (and enum members)"], 3, "Immutable singletons do not leak state."],
  ["m", "logging.getLogger(\"app\") is best described as…", ["a Multiton: one instance per name","a Singleton","a Prototype","a Builder"], 0, "Same name, same logger."],
  ["m", "A sentinel like `_MISSING = object()` is compared with…", ["==","is","isinstance","hash"], 1, "Identity is the point."],
  ["m", "Which combination may cause a metaclass conflict?", ["SingletonMeta with a plain class","Two dataclasses","Protocol with dataclass","SingletonMeta with an ABC (ABCMeta)"], 3, "Combine via class Meta(SingletonMeta, ABCMeta)."],
  ["m", "How do tests usually reset a cached factory singleton?", ["Restart Python","del sys.modules","get_settings.cache_clear() in a fixture","gc.collect()"], 2, "Before and after each test."],
  ["m", "Singleton vs Flyweight?", ["Same","Singleton: one instance; Flyweight: one shared immutable instance per intrinsic state","Flyweight is mutable","Singleton shares state per key"], 1, "Uniqueness vs memory sharing."],
  ["m", "`python app.py` is running, and another module writes `import app`. What happens?", ["The file is executed a second time under the name `app`, with new objects","The import finds the running module","An ImportError","Python refuses because of a circular import"], 0, "The running file is called `__main__` in `sys.modules`. So its “only” pool exists twice."],
  ["o", `class S:
    _i = None
    def __new__(cls):
        if cls._i is None:
            cls._i = super().__new__(cls)
        return cls._i
print(S() is S())`, ["False","TypeError","None","True"], 3, "__new__ returns the cached instance."],
  ["o", `class S:
    _it = None
    def __new__(cls, *a):
        if cls._it is None: cls._it = super().__new__(cls)
        return cls._it
    def __init__(self, path): self.path = path
a = S("a.toml")
b = S("b.toml")
print(a is b, a.path)`, ["True a.toml","True b.toml","False a.toml","TypeError"], 1, "The object is the same, and `__init__` runs on it again with the new argument."],
  ["o", `class Meta(type):
    _inst = {}
    def __call__(cls, *a, **k):
        if cls not in cls._inst:
            cls._inst[cls] = super().__call__(*a, **k)
        return cls._inst[cls]
class A(metaclass=Meta):
    def __init__(self): print("init", end=" ")
class B(metaclass=Meta): pass
A(); A()
print(A() is A(), A() is B())`, ["init init True False","True False","init True False","init True True"], 2, "One instance per class; __init__ once."],
  ["o", `import functools
@functools.cache
def get():
    print("create", end=" ")
    return object()
a = get(); b = get()
print(a is b)`, ["create True","create create False","True","create False"], 0, "Created once, cached afterwards."],
  ["o", `import functools
@functools.cache
def get(): return object()
a = get()
get.cache_clear()
print(a is get())`, ["True","False","None","AttributeError"], 1, "cache_clear forces a new instance."],
  ["o", `class Borg:
    _s = {}
    def __init__(self): self.__dict__ = Borg._s
a, b = Borg(), Borg()
a.x = 1
print(a is b, b.x)`, ["False 1","True 1","False AttributeError","True None"], 0, "Different objects, shared state."],
  ["o", `_MISSING = object()
def get(d, k, default=_MISSING):
    if k in d: return d[k]
    if default is _MISSING: return "required"
    return default
print(get({}, "a"), get({}, "a", None))`, ["None None","required required","KeyError","required None"], 3, "A sentinel distinguishes “not passed” from None."],
  ["o", `import enum
class Color(enum.Enum):
    RED = 1
print(Color(1) is Color.RED, Color["RED"] is Color.RED)`, ["False True","True False","True True","False False"], 2, "Enum members are singletons."],
  ["o", `import logging
print(logging.getLogger("a.b") is logging.getLogger("a.b"), logging.getLogger("a") is logging.getLogger("b"))`, ["True True","False False","True False","False True"], 2, "One logger per name."],
  ["o", `import copy, enum
class Color(enum.Enum):
    RED = 1
class Pool: pass
p = Pool()
print(copy.deepcopy(Color.RED) is Color.RED, copy.deepcopy(p) is p)`, ["True True","False False","TypeError","True False"], 3, "Enum members remain themselves. An ordinary “only” object is simply copied."],
  ["o", `class S:
    _i = None
    @classmethod
    def instance(cls):
        if cls._i is None:
            cls._i = cls()
        return cls._i
class T(S): pass
print(S.instance() is T.instance(), type(T.instance()).__name__)`, ["False T","True S","True T","False S"], 1, "S created first; T inherits S._i, so it returns the S instance."],
  ["o", `import functools
@functools.cache
def get_pool(name): return object()
print(get_pool("a") is get_pool("a"), get_pool("a") is get_pool("b"), get_pool.cache_info().currsize)`, ["True False 2","True True 1","False False 3","True False 3"], 0, "One object per argument: a multiton in two lines."],
  ["t", "Describe four ways to implement a singleton in Python and their trade-offs.", "1) Override __new__ to return a cached instance: simple, but __init__ runs on every call and must be guarded, and subclass instance storage needs care. 2) A metaclass whose __call__ caches one instance per class: __init__ runs once and every class using it gets its own singleton, but it is metaprogramming and can conflict with other metaclasses such as ABCMeta. 3) A module-level instance: idiomatic, eager, thread-safe via the import lock. 4) A functools.cache factory function: lazy and resettable in tests with cache_clear(). Borg/Monostate shares state between many instances instead."],
  ["t", "Why is Singleton often called an anti-pattern?", "It is global mutable state with a class around it. Dependencies become hidden (functions reach for Config.get() instead of declaring them), tests become order-dependent because state leaks between them, it violates single responsibility (the class also manages its lifetime), it resists subclassing and mocking, and it is not truly single across processes, pickling or module reloads. The useful part, “only one instance”, is better handled by creating one object at the composition root and injecting it."],
  ["t", "How do you make lazy singleton creation thread-safe?", "Lazy creation is check-then-act, so two threads can both observe None and both create instances (the GIL does not make the sequence atomic, and free-threaded Python has no GIL). Use double-checked locking: check without the lock for the fast path, acquire a threading.Lock, check again, and create only if still missing. Alternatively create the instance eagerly at import time; module execution is protected by the import lock."],
  ["t", "How would you test code that depends on a singleton?", "Prefer refactoring towards injection: add an optional parameter defaulting to the singleton so tests pass a fake. For cached factories call cache_clear() in a pytest fixture before and after each test. For __new__/metaclass singletons reset the cached instance in a fixture. Or patch the access point with unittest.mock.patch so the code under test receives a fake. Frameworks provide overrides, such as FastAPI dependency_overrides and Django override_settings."],
  ["t", "Which singletons are perfectly acceptable, and why?", "Immutable ones, because they have no state to leak: None, True/False, Ellipsis, NotImplemented, enum members, and sentinel objects like _MISSING = object() compared with is. Keyed registries (multitons) such as logging.getLogger(name) are also fine because configuration should apply everywhere for that name. Module-level constants and configuration loaded once and treated as read-only are acceptable too."],
  ["t", "Explain the __init__ gotcha with __new__-based singletons.", "Calling Config() runs type.__call__, which calls Config.__new__ and then, if the returned object is an instance of Config, calls __init__ on it. When __new__ returns the cached instance, __init__ still runs and reinitialises its state on every call. Fixes: guard __init__ with an “already initialised” flag, perform setup in __new__ only, or use a metaclass whose __call__ returns the cached instance without calling __init__ again."],
  ["t", "How does FastAPI recommend handling settings, and why is it better than a classic singleton?", "Define a Settings class (pydantic-settings) and a get_settings() function decorated with functools.lru_cache, and inject it with Depends(get_settings). The object is created once per process (lazily), dependencies are explicit in function signatures, and tests can replace it via app.dependency_overrides or cache_clear(), so there is no hidden global access and no test pollution."],
  ["t", "What is the Borg pattern and when would you use it?", "Borg (Monostate) gives every instance the same __dict__ (self.__dict__ = Shared._state), so any number of objects share one state while having different identities. It lets code create instances freely (e.g. subclasses) while enforcing shared state. It is rarely needed; it has the same global-state drawbacks as a singleton plus surprising identity semantics (a is b is False even though they behave identically)."],
  ["t", "Is a singleton unique in a multi-process web deployment?", "No. Each process (Gunicorn/uvicorn worker, Celery worker, multiprocessing child) imports modules and creates its own instance. Anything that must be unique across processes, such as rate-limit counters, caches or locks, belongs in shared infrastructure (Redis, the database). Forked processes may also inherit a copy of an already-created instance, including open connections that must not be shared, which is why connection pools are often created after fork."],
  ["t", "Compare Singleton, Multiton and Flyweight.", "Singleton: exactly one instance of a class. Multiton: one instance per key, held in a registry (logging.getLogger(name)). Flyweight: one shared immutable instance per distinct intrinsic state, used to save memory when huge numbers of objects are similar. Singleton and Multiton are about identity and lifetime; Flyweight is about sharing immutable state to reduce memory, and its instances are never mutated."],
  ["c", "Metaclass singleton with double-checked locking", "Write metaclass `SingletonMeta` with a class-level `_instances` dict and a `threading.Lock`. Its `__call__` must create the instance once per class (double-checked locking), so `__init__` runs only once. Classes `Registry` (with `self.items = []` set in __init__ and an `init_calls` class counter incremented in __init__) and `Metrics` must each have their own single instance.", `class SingletonMeta(type):
    pass

class Registry(metaclass=SingletonMeta):
    init_calls = 0
    def __init__(self):
        Registry.init_calls += 1
        self.items = []

class Metrics(metaclass=SingletonMeta):
    pass`, `Registry().items.append("a")
assert Registry().items == ["a"]
assert Registry() is Registry()
assert Registry.init_calls == 1
assert Metrics() is Metrics() and Metrics() is not Registry()
assert isinstance(SingletonMeta._lock, type(__import__("threading").Lock()))`, `import threading

class SingletonMeta(type):
    _instances = {}
    _lock = threading.Lock()
    def __call__(cls, *args, **kwargs):
        if cls not in cls._instances:
            with cls._lock:
                if cls not in cls._instances:
                    cls._instances[cls] = super().__call__(*args, **kwargs)
        return cls._instances[cls]

class Registry(metaclass=SingletonMeta):
    init_calls = 0
    def __init__(self):
        Registry.init_calls += 1
        self.items = []

class Metrics(metaclass=SingletonMeta):
    pass`],
  ["c", "Guarded __new__ singleton", "Fix `Config` so that `Config()` always returns the same object AND its `values` dict is initialised only once (so values set earlier survive later `Config()` calls). Keep `__new__`-based creation. Add classmethod `reset()` that discards the instance (for tests).", `class Config:
    _instance = None
    def __new__(cls):
        return super().__new__(cls)
    def __init__(self):
        self.values = {"debug": False}`, `a = Config()
a.values["debug"] = True
b = Config()
assert a is b and b.values["debug"] is True
Config.reset()
c = Config()
assert c is not a and c.values == {"debug": False}`, `class Config:
    _instance = None
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance
    def __init__(self):
        if getattr(self, "_ready", False):
            return
        self.values = {"debug": False}
        self._ready = True
    @classmethod
    def reset(cls):
        cls._instance = None`],
  ["c", "Refactor a hidden singleton into injection", "The starter’s `charge(amount)` reads the tax rate from a global `CONFIG` singleton. Rewrite so `charge(amount, settings=None)` uses `settings.tax_rate` when given, otherwise `get_settings().tax_rate`, where `get_settings` is a `functools.cache`d factory returning `Settings()` (tax_rate 0.18). Return round(amount * (1 + rate), 2). Tests must be able to pass their own settings and to reset the cache.", `class Settings:
    tax_rate = 0.18

CONFIG = Settings()

def charge(amount):
    return round(amount * (1 + CONFIG.tax_rate), 2)`, `class Fake:
    tax_rate = 0.0
assert charge(100) == 118.0
assert charge(100, settings=Fake()) == 100.0
assert get_settings() is get_settings()
first = get_settings()
get_settings.cache_clear()
assert get_settings() is not first
assert charge(50) == 59.0`, `import functools

class Settings:
    def __init__(self, tax_rate=0.18):
        self.tax_rate = tax_rate

@functools.cache
def get_settings():
    return Settings()

def charge(amount, settings=None):
    s = settings if settings is not None else get_settings()
    return round(amount * (1 + s.tax_rate), 2)`],
],
/* == end dp-singleton == */
};
