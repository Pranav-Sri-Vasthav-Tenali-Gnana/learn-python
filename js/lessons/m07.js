import { lesson } from '../mk.js';
export default {
/* == slots-dataclasses == */
'slots-dataclasses': lesson({
  learn: ['Explain what __slots__ changes and its trade-offs', 'Use dataclasses: fields, defaults, default_factory, post-init', 'Make frozen, ordered and slotted dataclasses', 'Choose between dataclass, NamedTuple, attrs and Pydantic', 'Model value objects and entities', 'Avoid dataclass pitfalls'],
  met: ['Memory', 'Boilerplate', 'Safety'],
  boxes: [['slots', '__slots__', 'grid', 'fixed attributes'], ['dc', '@dataclass', 'code', 'generated methods'], ['frozen', 'frozen=True', 'lock', 'immutable + hashable'], ['nt', 'NamedTuple', 'layers', 'tuple + names'], ['pyd', 'Pydantic', 'shield', 'validation at runtime']],
  steps: [
    { tag: 'SETUP', n: 'Records', h: 'Classes that are mostly data',
      p: ['Many classes are records: an `Order`, a `Point`, a config object, an API payload. Writing `__init__`, `__repr__`, `__eq__` (and `__hash__`) by hand is repetitive and error-prone (module “Objects & the Data Model”). Python offers several tools for data-holding classes, each with different trade-offs: `@dataclass`, `typing.NamedTuple`, `__slots__`, the third-party `attrs`, and Pydantic models.',
        'This lesson explains what each generates, what it costs, and how to choose, starting with the memory layout question that `__slots__` answers.'],
      c: ['key', 'Data-holding classes: dataclass, NamedTuple, __slots__, attrs, Pydantic, each with different trade-offs.'], on: ['dc', 'nt', 'pyd'], note: '@dataclass class Order: id: int; total: Decimal; status: str = "pending"', m: ['—', 'high', '—'] },
    { tag: 'THEORY', n: '__slots__', h: 'Theory: what __slots__ changes',
      p: ['Normally each instance has a `__dict__` (a hash table) for its attributes. Declaring `__slots__ = ("x", "y")` makes Python reserve fixed **slots** in the object instead and create a member **descriptor** per slot on the class (module “Advanced OOP”, lesson 1). Effects: **less memory** (no per-instance dict: often 40–60% smaller for small objects), slightly **faster attribute access**, and **no arbitrary attributes** (`p.z = 1` raises AttributeError, which also catches typos).',
        'Costs: no `__dict__` (unless you add `"__dict__"` to slots), no weak references unless `"__weakref__"` is listed, every class in the hierarchy needs `__slots__` to get the benefit, multiple inheritance from two slotted bases with non-empty slots fails, and `cached_property` needs a `__dict__`.'],
      c: ['key', '__slots__: fixed attribute slots instead of __dict__: less memory, typo protection, some restrictions.'], on: ['slots'], note: 'class P: __slots__ = ("x", "y")\nsys.getsizeof(P()) small · P().z = 1 → AttributeError', m: ['smaller', 'high', '—'] },
    { tag: 'CONCEPT', n: 'dataclass', h: '@dataclass: what it generates',
      p: ['`@dataclass` reads the class’s **annotations** (`x: int = 0`) in order and generates `__init__` (parameters in field order), `__repr__` and `__eq__` (comparing fields as tuples). Options: `order=True` (comparison operators), `frozen=True` (immutability + `__hash__`), `slots=True` (3.10, generates `__slots__`), `kw_only=True` (3.10, all parameters keyword-only), `eq=False`.',
        'It does **not** validate types: `Point(x="hello")` is accepted. Annotations are documentation and fuel for type checkers; runtime validation is Pydantic’s job (module “Typing”).'],
      c: ['key', '@dataclass generates __init__, __repr__, __eq__ from annotations; it does not validate types.'], on: ['dc'], note: '@dataclass(frozen=True, slots=True, kw_only=True)\nclass Money: amount: Decimal; currency: str', m: ['smaller', 'none', '—'] },
    { tag: 'PROBLEM', n: 'Mutable defaults', h: 'Defaults, default_factory and the mutable trap',
      p: ['Field defaults are class-level values used by the generated `__init__`. A **mutable** default (`tags: list = []`) would be shared by every instance (module “Functions & Closures”), so dataclasses **refuse** it with ValueError. Use **`field(default_factory=list)`**, which calls the factory for each new instance. Fields without defaults must come before fields with defaults (unless `kw_only=True`).',
        '`field()` has other options: `repr=False` (hide secrets from logs), `compare=False` (exclude caches from equality), `init=False` (computed in `__post_init__`), `metadata={...}` (for libraries).'],
      c: ['warn', 'Mutable dataclass defaults are rejected; use field(default_factory=list). Hide secrets with repr=False.'], on: ['dc'], bad: [], note: 'tags: list[str] = field(default_factory=list)\napi_key: str = field(repr=False)', m: ['smaller', 'none', 'safe defaults'] },
    { tag: 'CONCEPT', n: '__post_init__', h: '__post_init__: validation and derived fields',
      p: ['The generated `__init__` calls `self.__post_init__()` at the end if you define it: the place for validation (`if self.qty <= 0: raise ValueError`), normalisation (`self.email = self.email.lower()`), and derived fields declared with `field(init=False)` (`self.total = self.qty * self.price`).',
        'In a **frozen** dataclass, `self.x = …` raises in `__post_init__` too; use `object.__setattr__(self, "x", value)` for derived fields, the documented escape hatch.'],
      c: ['tip', '__post_init__ validates and derives fields; in frozen classes use object.__setattr__ there.'], on: ['dc', 'frozen'], note: 'def __post_init__(self):\n    if self.qty <= 0: raise ValueError("qty")\n    object.__setattr__(self, "total", self.qty * self.price)   # frozen', m: ['smaller', 'post-init', 'safe defaults'] },
    { tag: 'CONCEPT', n: 'Frozen & ordered', h: 'Value objects: frozen, hashable, comparable',
      p: ['`@dataclass(frozen=True)` makes assignments raise `FrozenInstanceError` and generates `__hash__` from the fields: the right shape for **value objects** (Money, Coordinates, DateRange, IDs) that can be dict keys and shared safely. `order=True` adds `<` etc. comparing fields in declaration order (so order fields from most to least significant). Use `dataclasses.replace(obj, field=new)` to “modify” a frozen object by creating a copy.',
        '`frozen` is shallow: a frozen dataclass holding a list still allows `obj.items.append(...)`; use tuples or frozensets inside value objects.'],
      c: ['key', 'frozen=True → immutable + hashable value object; change via dataclasses.replace; keep inner fields immutable.'], on: ['frozen'], note: 'p2 = replace(p1, y=5)   ·   {Money(10, "INR"): ...}   ·   sorted([Version(1, 2), Version(1, 10)])', m: ['smaller', 'post-init', 'immutable'] },
    { tag: 'CONCEPT', n: 'NamedTuple', h: 'typing.NamedTuple: tuples with names',
      p: ['`class Point(NamedTuple): x: int; y: int = 0` creates a **tuple subclass** with named fields: immutable, hashable, very memory-efficient, unpackable (`x, y = p`), indexable (`p[0]`), and usable wherever a tuple is expected (great for returning several values from a function, or rows from `csv`/database cursors).',
        'Downsides come from being a tuple: `Point(1, 2) == (1, 2)` is True (equality with plain tuples, even unrelated NamedTuples with the same values), and iteration/indexing are part of its public API whether you want them or not. Prefer dataclasses for domain objects; NamedTuple for lightweight records.'],
      c: ['tip', 'NamedTuple for lightweight immutable records; beware it equals any tuple with the same values.'], on: ['nt'], note: 'class Point(NamedTuple): x: int; y: int = 0\nPoint(1, 2) == (1, 2) → True', m: ['smallest', 'post-init', 'immutable'] },
    { tag: 'TRADE-OFF', n: 'Choosing', h: 'Trade-off: which data class tool?',
      p: ['**dataclass**: default for internal domain objects and DTOs; zero dependencies; add `frozen`/`slots`/`kw_only` as needed. **NamedTuple**: small immutable records, multiple return values. **attrs**: like dataclasses with more features (validators, converters) and earlier origins; common in libraries. **Pydantic**: data crossing a **trust boundary** (API requests, config files, LLM JSON output): it parses and validates at runtime, coerces types and produces clear errors (FastAPI is built on it).',
        'A common architecture: Pydantic models at the edges (HTTP, files, LLM outputs), dataclasses in the core domain, conversion between them in one place.'],
      c: ['key', 'Pydantic at trust boundaries; dataclasses in the domain core; NamedTuple for tiny records.'], on: ['dc', 'nt', 'pyd'], note: 'HTTP JSON → Pydantic OrderIn (validated) → domain Order (dataclass) → repository', m: ['chosen', 'none/runtime', 'chosen'] },
    { tag: 'CASE', n: 'Measure', h: 'Case: measuring the memory difference',
      p: ['Create a million small objects and compare: a plain class with `__dict__`, a `@dataclass(slots=True)`, and a NamedTuple. With `tracemalloc` the plain class typically uses roughly 1.5–2× the memory of the slotted version, because each instance carries its own dict. For a cache of millions of records (embedding metadata, events in memory) that difference decides whether the process fits in RAM.',
        'Run the lesson code to see `sys.getsizeof` for each kind (note `getsizeof` does not include the separate `__dict__`, which is why the lesson adds it).'],
      c: ['tip', 'Millions of small objects → slots=True or NamedTuple can halve memory.'], on: ['slots', 'nt'], note: 'getsizeof(plain) + getsizeof(plain.__dict__)  vs  getsizeof(slotted)  vs  getsizeof(namedtuple)', m: ['measured', 'none/runtime', 'chosen'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: slots, dataclasses and value objects',
      table: [['Tool', 'Key facts'], ['__slots__', 'no __dict__: less memory, no new attrs, restrictions'], ['@dataclass', '__init__/__repr__/__eq__ from annotations; no validation'], ['field()', 'default_factory, repr=False, compare=False, init=False'], ['frozen=True', 'immutable + hashable; replace() to copy'], ['NamedTuple', 'tuple subclass; equals plain tuples'], ['Pydantic', 'runtime validation at boundaries']],
      c: ['tip', 'Next: ABCs, Protocols and interfaces.'], on: ['slots', 'dc', 'frozen', 'nt', 'pyd'], note: 'Let the tools write the boilerplate; pick by trust boundary and mutability.', m: ['measured', 'chosen', 'chosen'] },
  ],
  code: { title: 'PYTHON', src: `import sys
from dataclasses import dataclass, field, replace, FrozenInstanceError
from typing import NamedTuple

@dataclass
class Order:
    id: int
    qty: int
    price: float
    tags: list[str] = field(default_factory=list)
    total: float = field(init=False)
    api_key: str = field(default="secret", repr=False)
    def __post_init__(self):
        if self.qty <= 0:
            raise ValueError("qty must be positive")
        self.total = self.qty * self.price

o = Order(1, 2, 39.9)
print(o, o == Order(1, 2, 39.9))

@dataclass(frozen=True, order=True)
class Version:
    major: int
    minor: int
v = Version(1, 10)
print(sorted([Version(1, 10), Version(1, 2), Version(0, 9)]), {v: "ok"}[Version(1, 10)])
try:
    v.minor = 3
except FrozenInstanceError as e:
    print("FrozenInstanceError:", e)
print(replace(v, minor=11))

class Point(NamedTuple):
    x: int
    y: int = 0
p = Point(1, 2)
x, y = p
print(p, p == (1, 2), p._asdict())

class Plain:
    def __init__(self, x, y): self.x, self.y = x, y
@dataclass(slots=True)
class Slotted:
    x: int
    y: int
pl, sl = Plain(1, 2), Slotted(1, 2)
print("plain:", sys.getsizeof(pl) + sys.getsizeof(pl.__dict__), "slotted:", sys.getsizeof(sl), "namedtuple:", sys.getsizeof(p))
try:
    sl.z = 3
except AttributeError as e:
    print("AttributeError:", e)` },
  quiz: [
    ['Why does @dataclass reject tags: list = []?', ['Lists are not allowed', 'It would be shared by every instance', 'Performance'], 1, 'Use default_factory=list.'],
    ['What does __slots__ remove?', ['Methods', 'The per-instance __dict__', 'Inheritance'], 1, 'Fixed slots instead.'],
    ['Where is Pydantic the best fit?', ['Everywhere', 'Data crossing trust boundaries (APIs, config, LLM JSON)', 'Hot inner loops'], 1, 'Runtime validation at edges.'],
  ] }),
/* == end slots-dataclasses == */
/* == abc-protocols == */
'abc-protocols': lesson({
  learn: ['Define abstract base classes with abc', 'Explain nominal vs structural typing', 'Write typing.Protocol interfaces (and runtime-checkable ones)', 'Use collections.abc to build proper containers', 'Explain __subclasshook__ and virtual subclasses', 'Choose ABC, Protocol or duck typing'],
  met: ['Contracts', 'Typing', 'Choice'],
  boxes: [['duck', 'Duck typing', 'chat', 'just call it'], ['abc', 'ABC', 'layers', 'nominal: inherit'], ['proto', 'Protocol', 'route', 'structural: match'], ['cabc', 'collections.abc', 'grid', 'Mapping, Sequence…']],
  steps: [
    { tag: 'SETUP', n: 'Interfaces', h: 'Three ways to say “this object can do X”',
      p: ['Python code relies on objects having certain methods. There are three ways to express that. **Duck typing**: just call the method and let it fail if missing (“if it quacks like a duck…”). **Abstract base classes** (`abc.ABC`): an explicit base class that subclasses must inherit and fully implement (**nominal** typing: the name of the class matters). **Protocols** (`typing.Protocol`, Python 3.8): a description of required methods that any class matches **structurally**, without inheriting (static duck typing).',
        'All three are Pythonic; senior engineers choose deliberately among them.'],
      c: ['key', 'Duck typing (runtime), ABCs (nominal, must inherit), Protocols (structural, checked statically).'], on: ['duck', 'abc', 'proto'], note: 'def render(x): return x.to_html()   # duck · class Renderer(ABC) · class Renderer(Protocol)', m: ['3 ways', '—', '—'] },
    { tag: 'CONCEPT', n: 'ABC', h: 'Abstract base classes',
      p: ['`class Notifier(ABC):\n    @abstractmethod\n    def send(self, to, msg): ...`. A class with unimplemented abstract methods **cannot be instantiated**: `Notifier()` and a subclass missing `send` raise TypeError at construction, not at the first call. ABCs can also provide **concrete methods** built on the abstract ones (template methods), which is their big advantage over protocols.',
        'Stacking with properties and classmethods: `@property` then `@abstractmethod` (abstractmethod innermost). The playground exercise “An abstract interface” checks both failure cases.'],
      c: ['key', 'ABCs refuse instantiation until all abstract methods exist, and can share concrete helper methods.'], on: ['abc'], note: 'class Notifier(ABC):\n    @abstractmethod\n    def send(self, to, msg): ...\n    def send_many(self, tos, msg): return [self.send(t, msg) for t in tos]', m: ['3 ways', 'nominal', '—'] },
    { tag: 'THEORY', n: 'Nominal vs structural', h: 'Theory: nominal vs structural typing',
      p: ['**Nominal** typing (Java, C#, Python ABCs): a type satisfies an interface only if it **declares** it (inherits). **Structural** typing (Go interfaces, TypeScript, Python Protocols): a type satisfies an interface if it **has the right shape** (methods and attributes with compatible signatures), whether or not it knows the interface exists.',
        'Structural typing fits Python’s duck-typing culture and solves a practical problem: you can type-check code against third-party classes you cannot modify (they will never inherit your ABC), and define interfaces at the **consumer** side, which is Interface Segregation (module “OOP Foundations”) in its purest form.'],
      c: ['key', 'Nominal = declared by inheritance. Structural = matched by shape. Protocols bring structural typing to Python.'], on: ['abc', 'proto'], note: 'class SupportsClose(Protocol):\n    def close(self) -> None: ...      # any object with close() matches', m: ['3 ways', 'structural', '—'] },
    { tag: 'CONCEPT', n: 'Protocol', h: 'typing.Protocol in practice',
      p: ['`class Repo(Protocol):\n    def get(self, id: int) -> Order: ...\n    def add(self, order: Order) -> None: ...`. Any class with matching methods is accepted by functions annotated `repo: Repo`; mypy/pyright check the shapes. Protocols can declare attributes (`name: str`), properties, generics (`Protocol[T]`), and be combined by inheriting several protocols.',
        'At **runtime** a Protocol does nothing unless decorated with `@runtime_checkable`, which allows `isinstance(obj, Repo)`, but that check only verifies that the methods **exist**, not their signatures. Use runtime checks sparingly; protocols are mainly for static checking.'],
      c: ['tip', 'Protocols are for static checking; @runtime_checkable isinstance only checks method presence.'], on: ['proto'], note: '@runtime_checkable\nclass SupportsRead(Protocol):\n    def read(self, n: int = -1) -> bytes: ...\nisinstance(io.BytesIO(), SupportsRead) → True', m: ['3 ways', 'structural', 'protocol'] },
    { tag: 'CONCEPT', n: 'collections.abc', h: 'collections.abc: build real containers',
      p: ['`collections.abc` defines the standard container interfaces as ABCs with **mixin methods**: implement `__getitem__`, `__setitem__`, `__delitem__`, `__iter__`, `__len__` on a `MutableMapping` subclass, and you get `get`, `pop`, `update`, `setdefault`, `keys`, `items`, `values`, `__contains__`, `__eq__` for free, all consistent with your five methods. Likewise `Sequence`, `MutableSequence`, `Set`, `Iterable`, `Iterator`, `Callable`.',
        'This is the right way to build a custom dict-like or list-like class (module “OOP Foundations” warned against subclassing `dict` directly). Use the ABCs in type hints too: accept `Mapping[str, int]` or `Iterable[Order]` instead of `dict`/`list`, so callers can pass any compatible type.'],
      c: ['key', 'Subclass collections.abc.MutableMapping: implement 5 methods, get the rest consistently. Hint with Mapping/Iterable.'], on: ['cabc'], note: 'class LowerDict(MutableMapping): __getitem__, __setitem__, __delitem__, __iter__, __len__ → get/update/… free', m: ['3 ways', 'structural', 'containers'] },
    { tag: 'THEORY', n: 'Virtual subclasses', h: 'Theory: __subclasshook__ and virtual subclasses',
      p: ['ABCs support `isinstance` checks without inheritance in two ways. `ABC.register(SomeClass)` declares a **virtual subclass**: `isinstance(x, MyABC)` becomes True, but no methods are inherited or checked. `__subclasshook__` lets an ABC recognise classes **by shape**: `collections.abc.Iterable` returns True for any class defining `__iter__`, which is why `isinstance([], Iterable)` and `isinstance(my_obj, Iterable)` work without registration.',
        'So ABCs in the standard library are already partly structural. Protocols generalise the idea for static type checking.'],
      c: ['tip', 'isinstance(x, Iterable) works by shape via __subclasshook__; ABC.register adds virtual subclasses.'], on: ['cabc', 'abc'], note: 'isinstance(MyStream(), collections.abc.Iterable)  → True if it defines __iter__', m: ['3 ways', 'hooks', 'containers'] },
    { tag: 'TRADE-OFF', n: 'Choosing', h: 'Trade-off: ABC, Protocol or duck typing?',
      p: ['**Protocol**: default for typing dependencies (repositories, clients, notifiers), especially when implementations live in other packages or are test fakes. **ABC**: when you own the hierarchy, want instantiation-time enforcement, or want to share concrete helper methods (template methods). **Plain duck typing**: small scripts and internal helpers where type checking adds little.',
        'You can combine: an ABC that implements a Protocol, with shared helpers, while consumers type against the small Protocol. That keeps consumers decoupled and implementers helped.'],
      c: ['key', 'Protocol to type consumers; ABC to help and enforce implementers; duck typing for small code.'], on: ['duck', 'abc', 'proto'], note: 'consumer: def index(src: Reader)   ·   implementer: class S3Reader(BaseReader)   # BaseReader is an ABC', m: ['3 ways', 'hooks', 'chosen'] },
    { tag: 'CASE', n: 'Plugin contract', h: 'Case: a pluggable embedding provider',
      p: ['A RAG service needs embeddings from OpenAI, a local model, or a fake in tests. Define `class Embedder(Protocol): dim: int; def embed(self, texts: list[str]) -> list[list[float]]: ...`. Implementations (`OpenAIEmbedder`, `LocalEmbedder`, `FakeEmbedder`) never import the protocol; the service accepts `embedder: Embedder`, and the type checker verifies every implementation’s shape.',
        'Add a small ABC `BatchingEmbedder` with a concrete `embed` that splits input into batches and calls an abstract `_embed_batch`: implementers get batching for free. Protocol for consumers, ABC for implementers.'],
      c: ['tip', 'Embedder Protocol for the service; optional BatchingEmbedder ABC for shared batching logic.'], on: ['proto', 'abc'], note: 'class Embedder(Protocol):\n    dim: int\n    def embed(self, texts: list[str]) -> list[list[float]]: ...', m: ['3 ways', 'hooks', 'applied'] },
    { tag: 'PROBLEM', n: 'Pitfalls', h: 'Pitfalls',
      p: ['**`isinstance` with protocols** without `@runtime_checkable` raises TypeError; with it, only method names are checked. **ABC enforcement is only at instantiation**: an abstract method implemented with the wrong signature still instantiates; only type checkers catch it. **Over-abstracting**: an ABC with one implementation and no tests needing fakes is ceremony.',
        '**Metaclass conflicts**: ABCs use `ABCMeta`; combining with another metaclass (some ORMs) can fail with “metaclass conflict” (module “Metaprogramming”).'],
      c: ['warn', 'ABCs check presence at instantiation, not signatures; runtime_checkable checks only names.'], bad: ['abc', 'proto'], note: 'isinstance(x, Repo)  # TypeError unless Repo is @runtime_checkable', m: ['3 ways', 'hooks', 'careful'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: ABCs, Protocols and interfaces',
      table: [['Tool', 'Use'], ['Duck typing', 'call it; EAFP'], ['ABC + abstractmethod', 'enforce at instantiation; share helpers'], ['Protocol', 'structural interfaces for type checking'], ['runtime_checkable', 'isinstance by method names'], ['collections.abc', 'build containers; flexible type hints'], ['register / __subclasshook__', 'virtual subclasses']],
      c: ['tip', 'Next: operator overloading and rich protocols.'], on: ['duck', 'abc', 'proto', 'cabc'], note: 'Contracts for consumers, help for implementers.', m: ['3 ways', 'hooks', 'applied'] },
  ],
  code: { title: 'PYTHON', src: `from abc import ABC, abstractmethod
from typing import Protocol, runtime_checkable
from collections.abc import MutableMapping, Iterable
import io

class Notifier(ABC):
    @abstractmethod
    def send(self, to, msg): ...
    def send_many(self, tos, msg):             # concrete helper built on the abstract method
        return [self.send(t, msg) for t in tos]

class Email(Notifier):
    def send(self, to, msg): return f"email {to}: {msg}"

print(Email().send_many(["a", "b"], "hi"))
try:
    Notifier()
except TypeError as e:
    print("TypeError:", e)

@runtime_checkable
class SupportsRead(Protocol):
    def read(self, n: int = -1) -> bytes: ...

print(isinstance(io.BytesIO(b"x"), SupportsRead), isinstance(42, SupportsRead))

class LowerDict(MutableMapping):
    def __init__(self, *a, **k): self._d = {}; self.update(*a, **k)
    def __getitem__(self, k): return self._d[k.lower()]
    def __setitem__(self, k, v): self._d[k.lower()] = v
    def __delitem__(self, k): del self._d[k.lower()]
    def __iter__(self): return iter(self._d)
    def __len__(self): return len(self._d)

d = LowerDict({"Content-Type": "json"}, Accept="*/*")
print(d["CONTENT-TYPE"], d.get("accept"), "accept" in d, dict(d.items()))

class Stream:
    def __iter__(self): yield from (1, 2)
print(isinstance(Stream(), Iterable))        # True by shape (__subclasshook__)` },
  quiz: [
    ['When does an ABC complain about a missing abstract method?', ['At import', 'At instantiation', 'At call time'], 1, 'TypeError on construction.'],
    ['A third-party class has the right methods but does not inherit your interface. Which tool fits?', ['ABC', 'typing.Protocol', 'Neither'], 1, 'Structural typing.'],
    ['Subclassing MutableMapping and implementing 5 methods gives you…', ['Nothing more', 'get, update, pop, items… for free', 'A dict subclass'], 1, 'Mixin methods.'],
  ] }),
/* == end abc-protocols == */
/* == operator-overloading == */
'operator-overloading': lesson({
  learn: ['Implement arithmetic dunders with NotImplemented and reflected operands', 'Implement in-place operators correctly', 'Implement rich comparisons consistently', 'Make objects behave like containers and callables', 'Use __bool__, __len__, __contains__, __format__', 'Design operators users will find intuitive'],
  met: ['Arithmetic', 'Comparison', 'Containers'],
  boxes: [['add', '__add__ / __radd__', 'sparkle', 'a + b'], ['iadd', '__iadd__', 'tool', 'a += b'], ['cmp', '__eq__ / __lt__', 'scale', 'comparisons'], ['cont', '__len__ / __getitem__', 'grid', 'container'], ['call', '__call__', 'play', 'callable objects']],
  extra: { dispatch: { k: 'chips', x: 500, y: 330, w: 860, l: 'a + b  IS RESOLVED AS', c: ['1 a.__add__(b)', '2 if NotImplemented → b.__radd__(a)', '3 if NotImplemented → TypeError', '(subclass of a’s type on the right goes first)'] } },
  steps: [
    { tag: 'SETUP', n: 'Data model', h: 'Operators are method calls',
      p: ['Every operator and many built-ins call a special method: `a + b` → `a.__add__(b)`, `a[k]` → `a.__getitem__(k)`, `len(a)` → `a.__len__()`, `a < b` → `a.__lt__(b)`, `f(x)` → `f.__call__(x)`, `bool(a)` → `a.__bool__()`, `format(a, spec)` → `a.__format__(spec)`. This is the **Python data model**, and implementing it is how your classes feel built-in (Money that adds, Vectors that multiply, Carts that `len()`).',
        'The lookup happens on the **type**, not the instance: assigning `obj.__add__ = …` on an instance does not change `obj + x`. That is both a performance optimisation and a frequent surprise.'],
      c: ['key', 'Operators call dunder methods looked up on the type: a + b → type(a).__add__(a, b).'], on: ['add', 'cmp', 'cont', 'call'], note: 'Money(10) + Money(5)  →  Money.__add__(Money(10), Money(5))', m: ['data model', '—', '—'] },
    { tag: 'THEORY', n: 'Binary dispatch', h: 'Theory: NotImplemented and reflected operands',
      p: ['For `a + b`, Python calls `a.__add__(b)`. If that returns the singleton **`NotImplemented`** (meaning “I don’t know how to add that type”), Python tries the **reflected** method `b.__radd__(a)`; if that also returns NotImplemented, it raises TypeError. Special rule: if `type(b)` is a **subclass** of `type(a)` and overrides the reflected method, `b.__radd__` is tried **first**, so subclasses can take control.',
        'This is why returning `NotImplemented` (not raising, not returning False) matters: it lets the other operand cooperate. Implement `__radd__` to support `0 + money` (and therefore `sum([...])`, which starts at 0) and `int * vector`.'],
      c: ['key', 'Return NotImplemented for unknown types; implement __radd__ so sum() and reversed operands work.'], on: ['add'], o: { dispatch: { hl: [0, 1, 2, 3] } }, note: 'def __radd__(self, other):\n    return self if other == 0 else self.__add__(other)     # makes sum(moneys) work', m: ['reflected', '—', '—'] },
    { tag: 'CONCEPT', n: 'In-place', h: 'In-place operators: mutate or return new',
      p: ['`a += b` calls `a.__iadd__(b)` if defined and **rebinds** `a` to its return value; if not defined, falls back to `a = a + b`. For **mutable** types, `__iadd__` should mutate `self` and return `self` (like list). For **immutable** types, do not define `__iadd__` at all: the fallback creates a new object, which is the correct semantics.',
        'Forgetting `return self` in `__iadd__` rebinds the name to **None**, a nasty bug. And remember module “Objects & the Data Model”’s tuple puzzle: `t[0] += [x]` calls the list’s `__iadd__` (mutates) and then fails to store into the tuple.'],
      c: ['warn', '__iadd__ must return self (mutable types); immutable types should not define it at all.'], on: ['iadd'], note: 'def __iadd__(self, other): self.items.extend(other.items); return self', m: ['reflected', 'in-place', '—'] },
    { tag: 'CONCEPT', n: 'Comparisons', h: 'Rich comparisons',
      p: ['Six methods: `__eq__`, `__ne__`, `__lt__`, `__le__`, `__gt__`, `__ge__`. Reflection pairs `<` with `>` (if `a.__lt__(b)` returns NotImplemented, Python tries `b.__gt__(a)`). `__ne__` defaults to the inverse of `__eq__`. Define `__eq__` plus `__lt__` and use `functools.total_ordering` (module “Functions & Closures”), or `@dataclass(order=True)`.',
        'Comparisons may return non-bool values: NumPy arrays and SQLAlchemy columns return arrays and SQL expressions (`User.age > 18`), which is why `if array == other:` raises “truth value is ambiguous”. Remember the hashing rule: defining `__eq__` without `__hash__` makes instances unhashable.'],
      c: ['tip', 'Define __eq__ + __lt__ with total_ordering (or dataclass order=True); comparisons can return non-bools.'], on: ['cmp'], note: 'User.age > 18 → SQL expression   ·   np.array([1, 2]) == 1 → array([True, False])', m: ['reflected', 'in-place', 'ordered'] },
    { tag: 'CONCEPT', n: 'Containers', h: 'Container protocols',
      p: ['`__len__` (len, and truthiness fallback), `__getitem__` (indexing, slicing: you receive a `slice` object for `obj[1:3]`; also the old iteration fallback), `__setitem__`/`__delitem__`, `__contains__` (`in`; falls back to iteration if missing), `__iter__`, `__reversed__`. Implementing `__getitem__` with integer **and** slice support makes your class feel like a real sequence.',
        'For full, consistent containers, subclass `collections.abc.Sequence` or `MutableMapping` (previous lesson) and get the rest for free. The playground exercise “container with rich protocols” builds a `Cart` with all of these plus `+`.'],
      c: ['tip', '__getitem__ receives a slice object for obj[a:b]; collections.abc fills in the remaining methods.'], on: ['cont'], note: 'def __getitem__(self, i):\n    if isinstance(i, slice): return Cart(self.items[i])\n    return self.items[i]', m: ['reflected', 'in-place', 'containers'] },
    { tag: 'CONCEPT', n: 'Truthiness & format', h: '__bool__, __format__ and friends',
      p: ['`bool(obj)` calls `__bool__`; if missing, `__len__` (non-zero is True); if both missing, objects are always True. Define `__bool__` when “empty” has a meaning (an empty Cart, a failed Result). `format(obj, spec)` and f-strings call `__format__(spec)`: `f"{money:.2f}"` can format your Money the way `float` does by delegating `format(self.amount, spec)`.',
        'Others worth knowing: `__hash__` (module “Objects & the Data Model”), `__index__` (lets your object be used as a list index or in `bin()`), `__enter__/__exit__` (module “Context Managers & Exceptions”), `__fspath__` (accepted by `open()` and `pathlib`), `__class_getitem__` (generic syntax `MyType[int]`).'],
      c: ['tip', '__bool__ for meaningful emptiness; __format__ to support format specs in f-strings.'], on: ['cont'], note: 'def __format__(self, spec): return f"{format(self.amount, spec)} {self.currency}"\nf"{price:.2f}" → "39.90 INR"', m: ['reflected', 'in-place', 'protocols'] },
    { tag: 'CONCEPT', n: '__call__', h: 'Callable objects with __call__',
      p: ['Instances of a class with `__call__` can be called like functions. Use them when a “function” needs configuration and state: a `Tokenizer(vocab)` called as `tok(text)`, a `RateLimiter(10, 1.0)` called before each request, a model wrapper `model(inputs)` (PyTorch `nn.Module.__call__` runs hooks and then your `forward`). They are also the basis of class-based decorators (module “Decorators Inside Out”).',
        '`callable(obj)` reports whether something can be called. A callable object is the OOP twin of a closure: choose a class when you need inspection, several methods or pickling.'],
      c: ['key', '__call__ makes instances callable: configured, stateful “functions” (tokenizers, models, limiters).'], on: ['call'], note: 'class Tokenizer:\n    def __init__(self, vocab): ...\n    def __call__(self, text): return [self.vocab[w] for w in text.split()]', m: ['reflected', 'in-place', 'callables'] },
    { tag: 'TRADE-OFF', n: 'Intuition', h: 'Trade-off: when overloading helps and when it confuses',
      p: ['Overload operators when the meaning is **obvious from mathematics or the domain**: `+` for Money of the same currency, `*` for scaling vectors, `/` for paths (`pathlib.Path("a") / "b"`), `|` for merging dicts or sets, `@` for matrix multiplication (PEP 465). Do not overload for clever shortcuts (`order << item`, `user - permission`) that readers must look up.',
        'Keep semantics consistent with built-ins: `+` should not mutate, `==` should be symmetric and not raise, `__hash__` must match `__eq__`, comparisons should be transitive. Surprising operators are worse than method names.'],
      c: ['tip', 'Overload only when meaning is obvious (math, paths, sets); keep built-in semantics (no mutation in +).'], on: ['add', 'cmp'], note: 'Path("data") / "file.csv" ✓   ·   order << item ✗ (use order.add(item))', m: ['reflected', 'judged', 'callables'] },
    { tag: 'CASE', n: 'Money', h: 'Case: a Money type that behaves',
      p: ['`Money(amount: Decimal, currency: str)` as a frozen dataclass: `__add__`/`__sub__` only for the same currency (different currency → ValueError, other types → NotImplemented), `__radd__` so `sum()` works, `__mul__`/`__rmul__` by numbers only (Money × Money is meaningless → NotImplemented), `__neg__`, `__bool__` (non-zero), `__format__` delegating to Decimal, ordering within the same currency.',
        'Using `Decimal`, not float, avoids `0.1 + 0.2` rounding errors in money. This class appears in many interviews, and building it exercises every rule in this lesson.'],
      c: ['key', 'Money: Decimal amounts, same-currency arithmetic, NotImplemented for nonsense, __radd__ for sum.'], on: ['add', 'cmp', 'cont'], note: 'sum([Money("10.50", "INR"), Money("4.50", "INR")]) → Money("15.00", "INR")', m: ['reflected', 'judged', 'applied'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: operator overloading',
      table: [['Protocol', 'Methods'], ['Arithmetic', '__add__/__radd__/__iadd__, … return NotImplemented for unknown types'], ['Comparison', '__eq__ + __lt__ (+ total_ordering), hash consistency'], ['Container', '__len__, __getitem__ (slices), __contains__, __iter__'], ['Truth/format', '__bool__, __format__'], ['Callable', '__call__'], ['Rule', 'looked up on the type; keep built-in semantics']],
      c: ['tip', 'Next module: design patterns in Python.'], on: ['add', 'iadd', 'cmp', 'cont', 'call'], note: 'Make objects feel built-in, but only where the meaning is obvious.', m: ['reflected', 'judged', 'applied'] },
  ],
  code: { title: 'PYTHON', src: `from dataclasses import dataclass
from decimal import Decimal
from functools import total_ordering

@total_ordering
@dataclass(frozen=True)
class Money:
    amount: Decimal
    currency: str = "INR"

    def __post_init__(self):
        object.__setattr__(self, "amount", Decimal(str(self.amount)))

    def _same(self, other):
        if not isinstance(other, Money):
            return False
        if other.currency != self.currency:
            raise ValueError(f"currency mismatch: {self.currency} vs {other.currency}")
        return True

    def __add__(self, other):
        if not self._same(other):
            return NotImplemented
        return Money(self.amount + other.amount, self.currency)

    def __radd__(self, other):                       # supports sum() starting at 0
        return self if other == 0 else self.__add__(other)

    def __mul__(self, k):
        if isinstance(k, (int, Decimal)):
            return Money(self.amount * k, self.currency)
        return NotImplemented
    __rmul__ = __mul__

    def __lt__(self, other):
        if not self._same(other):
            return NotImplemented
        return self.amount < other.amount

    def __bool__(self):
        return self.amount != 0

    def __format__(self, spec):
        return f"{format(self.amount, spec or '')} {self.currency}"

prices = [Money("10.50"), Money("4.50"), Money("0.10")]
print(sum(prices), 3 * Money("2.25"), max(prices), bool(Money(0)))
print(f"{sum(prices):.2f}")
try:
    Money("1") + 5
except TypeError as e:
    print("TypeError:", e)
try:
    Money("1") + Money("1", "USD")
except ValueError as e:
    print("ValueError:", e)

class Tokenizer:
    def __init__(self, vocab): self.vocab = vocab
    def __call__(self, text): return [self.vocab.get(w, 0) for w in text.split()]
tok = Tokenizer({"hello": 1, "world": 2})
print(tok("hello big world"), callable(tok))` },
  quiz: [
    ['What should __add__ return for an unsupported type?', ['False', 'NotImplemented', 'raise TypeError'], 1, 'Lets Python try __radd__.'],
    ['Why implement __radd__ on Money?', ['Style', 'So sum() (which starts at 0) and reversed operands work', 'Required by dataclass'], 1, '0 + Money calls Money.__radd__.'],
    ['What must a mutable type’s __iadd__ return?', ['None', 'self', 'A copy'], 1, 'Otherwise the name becomes None.'],
  ] }),
/* == end operator-overloading == */
/* == descriptors == */
'descriptors': lesson({
  min: 36,
  learn: ["Say when Python calls __get__, __set__ and __set_name__","Keep the value in the instance, never in the descriptor","Predict who wins: descriptor, instance or class","Write a family of checking fields","Rebuild property, classmethod and cached_property","Know the ways past a descriptor, and when a property is enough"],
  met: ["Input", "Operation", "Result"],
  boxes: [["desc","Between","shield","one object per field"],["inst","Station","gauge","holds the values"],["cls","class body","layers","where descriptors live"],["fn","function","code","a descriptor too"],["rule","Order","list","who is asked first"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "One rule, five times", h: "How do I avoid five equal properties?", 
      p: ["A weather station stores temperature, humidity, wind, pressure and rain. Each value has a smallest and a largest sensible number: a humidity of 130 per cent is a broken sensor. With `property` you can check that, but you write ten methods, and they are the same except for the name and the limits. What you would like to write is `humidity = Between(0, 100)`, one line per field, and the rule exactly once.",
          "This is possible, because `property` is no special case in the language. Behind it stands a small agreement: if a **class** attribute is an object with the method `__get__`, Python does not hand out the object itself, it calls this method. Such an object is called a *descriptor*. Methods, `classmethod`, `cached_property`, slots and the columns of an ORM are all built on it. Whoever knows the four methods of this agreement can build his own kind of attribute."],
      c: ["key","A descriptor is an object in the class that answers when somebody reads or writes the attribute."], on: ["inst"], o: {"mem":{"l":"One rule, five times","c":["station.humidity = 130","humidity is a Between in the class","its __set__ runs: ValueError"],"hl":[2]}},
      f: [["inst","mem","good","humidity is a Between in the class"]], note: "class Station: · temp = Between(-60, 60) · humidity = Between(0, 100)", m: ["station.humidity = 130","humidity is a Between in the class","its __set__ runs: ValueError"] },
    { tag: "CONCEPT", n: "Three methods", h: "What exactly does Python call?", 
      p: ["`station.temp` becomes `descr.__get__(station, Station)`, `station.temp = 21` becomes `descr.__set__(station, 21)`, and `del station.temp` becomes `descr.__delete__(station)`. Here `descr` is the object that lies in the class under the name `temp`. In these methods `self` is the **descriptor**, and the station comes as the second argument, mostly called `obj`. Confusing the two is the beginner’s mistake of the whole subject.",
          "Two conditions apply. The object has to lie in the **class**, or in one of its parents; an object in `self.temp` of the instance is handed out as it is, and `__get__` is never called. And the methods are looked for on the **type** of the descriptor, as with all special methods. Not all three are necessary. What is missing has a meaning: with `__get__` alone it is a *non-data descriptor*, and as soon as `__set__` or `__delete__` exists, a *data descriptor*. We need that difference soon."],
      c: ["key","The object must lie in the class. `self` is the descriptor, `obj` is the station."], on: ["desc"], o: {"mem":{"l":"Three methods","c":["station.temp","found in the class, has __get__","descr.__get__(station, Station)"],"hl":[2]}},
      f: [["desc","mem","good","found in the class, has __get__"]], note: "__get__(self, obj, objtype=None)   __set__(self, obj, value)   __delete__(self, obj)", m: ["station.temp","found in the class, has __get__","descr.__get__(station, Station)"] },
    { tag: "CONCEPT", n: "Without an object", h: "What does Station.temp give?", 
      p: ["Reading through the class calls `__get__` as well, but there is no station: `obj` is **None**. If you do not think of it, `Station.temp` fails with a strange `AttributeError: 'NoneType' object has no attribute '__dict__'`, and with it `help(Station)`, many editors and every tool that looks through classes. By custom the descriptor returns itself in this case: `if obj is None: return self`. Then one gets at its limits by `Station.temp.hi`.",
          "But it may also return something useful of its own, and libraries live on that. In SQLAlchemy `user.age` is a number, and `User.age` an object that can be compared: `User.age > 30` gives no `True`, it gives a piece of SQL. One name, two meanings, separated by this single `if`. Writing is different: `Station.temp = 5` does **not** call `__set__`. It replaces the descriptor in the class, and from then on nothing is checked any more."],
      c: ["key","`if obj is None: return self`. Writing to the class replaces the descriptor."], on: ["cls"], o: {"mem":{"l":"Without an object","c":["Station.temp","__get__(None, Station)","the descriptor itself, with lo and hi"],"hl":[2]}},
      f: [["cls","mem","good","__get__(None, Station)"]], note: "def __get__(self, obj, objtype=None): · if obj is None: return self", m: ["Station.temp","__get__(None, Station)","the descriptor itself, with lo and hi"] },
    { tag: "CONCEPT", n: "Its own name", h: "How does Between know that it is “temp”?", 
      p: ["For a good message, and for the place where the value is stored, the descriptor needs the name of the attribute. In old code you read `temp = Between(\"temp\", -60, 60)`, and after copying a line one name is wrong. Since 3.6 Python tells it: when the class statement is finished, `type` goes through the body and calls `__set_name__(owner, name)` on every object that has it, once and in the order of the lines.",
          "It runs only then. If you attach a descriptor later, `Station.rain = Between(0, 500)`, nobody calls it, and you have to do it yourself: `Station.rain.__set_name__(Station, \"rain\")`. If the method raises, the class is not created at all. So it is a good place to refuse nonsense early, such as limits in the wrong order. Since 3.12 the error arrives as it is, with a note that says which class it was; before, it was wrapped in a `RuntimeError`."],
      c: ["key","`__set_name__(owner, name)` is called once, when the class is created. Not when you attach something later."], on: ["desc"], o: {"mem":{"l":"Its own name","c":["class Station: temp = Between(-60, 60)","the class is being created","__set_name__(Station, \"temp\")"],"hl":[2]}},
      f: [["desc","mem","good","the class is being created"]], note: "def __set_name__(self, owner, name): self.name = name", m: ["class Station: temp = Between(-60, 60)","the class is being created","__set_name__(Station, \"temp\")"] },
    { tag: "PROBLEM", n: "One for all", h: "Why do all stations show the same value?", 
      p: ["The first attempt is nearly always `self.value = value` in `__set__`. With one station it works, and so does the test. With two it goes wrong: the harbour reports 21 degrees, and the mountain shows 21 as well. There is only **one** `Between` object for `temp`, it lies in the class, and a thousand stations share it. Whatever you store in `self` is valid for everyone.",
          "So the value belongs to the station: `obj.__dict__[self.name] = value`. You may use the same name for it, since a data descriptor is asked before the dict of the object, as you will see now. If the class has `__slots__` and no dict, take a second slot and `setattr(obj, \"_temp\", value)`. In old code you find a `WeakKeyDictionary` in the descriptor, from the object to its value. It works too, but demands that the objects can be hashed, and two **equal** stations would share one entry."],
      c: ["warn","`self.value` in a descriptor is valid for all instances. The value belongs into `obj.__dict__`."], bad: ["desc"], o: {"mem":{"l":"One for all","c":["harbour.temp = 21, then mountain.temp","one Between for both, self.value","the mountain shows 21"],"hl":[2]}},
      f: [["desc","mem","bad","one Between for both, self.value"]], note: "obj.__dict__[self.name] = value        # not: self.value = value", m: ["harbour.temp = 21, then mountain.temp","one Between for both, self.value","the mountain shows 21"] },
    { tag: "THEORY", n: "Who comes first?", h: "Descriptor, instance or class?", 
      p: ["For `station.temp` Python asks in this order. First: is there a **data** descriptor in the class or a parent? Then it answers, whatever the object has in its dict. Second: the dict of the **instance**. Third: what else lies in the class, a **non-data** descriptor by its `__get__`, or a simple value. If nothing is found, `__getattr__` is asked, and then the `AttributeError` comes.",
          "Everything else follows from these three lines. A property cannot be hidden by an entry in the dict, for it is a data descriptor, even without a setter: its `__set__` exists and raises. A method can be replaced in a single object, `station.report = lambda: \"test\"`, since functions have only `__get__`. And our `Between` may store under its own name. It is the order that decides, and **not** the descriptor: it has no means to say “I go first” except by having a `__set__`."],
      c: ["key","Data descriptor, then instance dict, then non-data descriptor or class value."], on: ["rule"], o: {"mem":{"l":"Who comes first?","c":["both the class and station.__dict__ have “temp”","Between has __set__","Between is asked, the dict is only its store"],"hl":[2]}},
      f: [["rule","mem","good","Between has __set__"]], note: "data descriptor  >  obj.__dict__  >  non-data descriptor, class value  >  __getattr__", m: ["both the class and station.__dict__ have “temp”","Between has __set__","Between is asked, the dict is only its store"] },
    { tag: "SOLUTION", n: "A family", h: "How do I get more kinds of fields?", 
      p: ["Write the storing part once, in a base class `Field`, and leave one gap: `check(self, value)`. `Between` fills it with two limits, `OneOf` with a list, `Text` with a length. `__set__` calls `self.check(value)` and then stores. If `check` **returns** the value, a field may also convert, turning `\"21.5\"` into `21.5`. The station then reads like a form, and every assignment is checked, including the ones in `__init__`.",
          "Mind the order within: check first, store afterwards. Otherwise the wrong value is in there, and the exception comes too late. Say in the message which field it was, which value came and what was allowed: “humidity: 130 is not between 0 and 100”. And a type checker sees only a `Between` object in the class. So that it knows `station.temp` is a `float`, annotate the return value of `__get__`, for both cases with `@overload`."],
      c: ["key","Storing once in the base class, one gap per kind. Check first, then store."], on: ["desc"], o: {"mem":{"l":"A family","c":["station.humidity = 130","check raises before the store","old value is still there"],"hl":[2]}},
      f: [["desc","mem","good","check raises before the store"]], note: "class Between(Field): def check(self, v): if not self.lo <= v <= self.hi: raise ValueError(…)", m: ["station.humidity = 130","check raises before the store","old value is still there"] },
    { tag: "THEORY", n: "Methods too", h: "Why does self arrive in a method?", 
      p: ["A function has a `__get__`. If it lies in a class and you read it through an object, `station.report`, Python calls `report.__get__(station, Station)`, and that returns a *bound method*: a small object that remembers the function and the station. When called, it puts the station in front. That is the whole secret of `self`. Read through the class, `Station.report`, there is nobody to be bound, and you get the plain function.",
          "Now the other two are clear as well. `classmethod` is a descriptor that binds the **class** instead of the object. `staticmethod` is one that binds nothing and simply returns the function. And so you understand an odd error: a callable object of your own, such as a decorator written as a class, has no `__get__`. Put on a method, it does not receive `self`, and the call complains of a missing argument. The cure is one line: `def __get__(self, obj, t=None): return self if obj is None else MethodType(self, obj)`."],
      c: ["key","`function.__get__(obj)` gives the bound method. `classmethod` binds the class, `staticmethod` nothing."], on: ["fn"], o: {"mem":{"l":"Methods too","c":["station.report()","function.__get__(station, Station)","bound method: self is station"],"hl":[2]}},
      f: [["fn","mem","good","function.__get__(station, Station)"]], note: "Station.report.__get__(station)() == station.report()", m: ["station.report()","function.__get__(station, Station)","bound method: self is station"] },
    { tag: "SOLUTION", n: "Build property", h: "What does @property do inside?", 
      p: ["It is a data descriptor that holds up to three functions: `fget`, `fset` and `fdel`. Its `__get__` calls `fget(obj)`, its `__set__` calls `fset(obj, value)`, and if there is none, it raises “has no setter”. `@property` is an ordinary decorator, so `feels = property(feels)`. And `@feels.setter` calls a method that returns a **new** property with the same `fget` and the additional `fset`.",
          "From this comes the rule that the setter has to have the same name. The decorated result is stored under the name of the function. If that is `set_feels`, then `feels` stays without a setter, and `set_feels` is the one that has both. In interviews you are often asked to write this class; it takes fifteen lines and shows that you know the agreement. Do not forget `obj is None`, and that `__set__` has to exist even without a setter, or else an entry in the dict could hide the property."],
      c: ["key","`property` is a data descriptor with three functions. `.setter` returns a new one."], on: ["fn"], o: {"mem":{"l":"Build property","c":["@feels.setter def feels(…)","new property with fget and fset","stored under the same name"],"hl":[2]}},
      f: [["fn","mem","good","new property with fget and fset"]], note: "def setter(self, fset): return type(self)(self.fget, fset)", m: ["@feels.setter def feels(…)","new property with fget and fset","stored under the same name"] },
    { tag: "SOLUTION", n: "Compute once", h: "How does cached_property save the second call?", 
      p: ["By the order from before. `cached_property` has **no** `__set__`, so it is a non-data descriptor and comes after the dict. On the first access there is nothing in the dict, its `__get__` runs, computes, and writes the result into `obj.__dict__` under the **same name**. On the second access the dict answers, and the descriptor is not even asked. No check, no flag, as fast as an ordinary attribute.",
          "The same explains its limits. It needs a dict, so it does not work with `__slots__` alone. `del station.summary` removes the entry, and then it is computed afresh. Who assigns to it simply overwrites the value. It does not notice when the measured values change: it is for objects that stay as they are. And since 3.12 it has no lock any more: if two threads read at the same time for the first time, both may compute. Mostly that does no harm, as long as the function has no effects."],
      c: ["key","No `__set__`, so the entry in the dict wins from the second access on."], on: ["rule"], o: {"mem":{"l":"Compute once","c":["station.summary, second access","the dict of the instance has “summary”","the descriptor is not called"],"hl":[2]}},
      f: [["rule","mem","good","the dict of the instance has “summary”"]], note: "obj.__dict__[self.name] = value = self.fn(obj)", m: ["station.summary, second access","the dict of the instance has “summary”","the descriptor is not called"] },
    { tag: "CASE", n: "Columns", h: "How does User.age > 30 become SQL?", 
      p: ["With what you know you can build the core of an ORM. A `Column` is a descriptor. Read through an object it returns the value from the dict. Read through the class it returns itself, and it has the comparison operators: `__gt__` does not return `True` or `False`, it returns a text `age > ?` with the value 30 beside it. `select(User).where(User.age > 30)` only has to put these pieces together.",
          "Writing has a second task: `__set__` notes the name in a set of changed fields. When saving, only these columns are written. That is the “dirty” of the unit of work in SQLAlchemy. And a field that has not been loaded yet can fetch its value in `__get__` at the first access. This is convenient and the source of the N+1 problem: an innocent looking `order.customer` in a loop is a query each time. Which one it is you cannot see from the line; that is the price of such attributes."],
      c: ["key","Through the class a query, through the object a value. Writing notes what has changed."], on: ["cls"], o: {"mem":{"l":"Columns","c":["User.age > 30","__get__ with obj None, then __gt__","“age > ?” and 30, not a bool"],"hl":[2]}},
      f: [["cls","mem","good","__get__ with obj None, then __gt__"]], note: "select(User).where(User.age > 30)        user.age → 41", m: ["User.age > 30","__get__ with obj None, then __gt__","“age > ?” and 30, not a bool"] },
    { tag: "PROBLEM", n: "Ways past it", h: "When is nothing checked?", 
      p: ["A descriptor guards the door, not the room. `station.__dict__[\"temp\"] = 999` writes past it, and so do `vars(station).update(row)`, and `pickle` and `copy`, which fill the dict directly. `Station.temp = 5` removes the guard itself. And a value that can be changed on the inside slips through: a field with a list is checked when it is assigned, not at `station.notes.append(…)`. For data from outside check at the border, and let the object be built only after that.",
          "Then the usual mistakes. The descriptor is assigned in `__init__`, `self.temp = Between(…)`: now it is an ordinary object in the dict, and `station.temp` gives `<Between object>`. Reading before the first writing raises a `KeyError` from the inside of your class; turn it into an `AttributeError`, because `hasattr` and `getattr(…, default)` understand only that one. And one and the same descriptor object under two names shares one name, the last."],
      c: ["warn","The dict, `pickle` and the class itself go past it. And it works only as a class attribute."], bad: ["inst"], o: {"mem":{"l":"Ways past it","c":["hasattr(station, \"temp\") before the first value","KeyError from __get__","the program breaks off, hasattr catches only AttributeError"],"hl":[2]}},
      f: [["inst","mem","bad","KeyError from __get__"]], note: "except KeyError: raise AttributeError(f\"{self.name} has not been set\") from None", m: ["hasattr(station, \"temp\") before the first value","KeyError from __get__","the program breaks off, hasattr catches only AttributeError"] },
    { tag: "TRADE-OFF", n: "Worth it?", h: "Property, descriptor or dataclass?", 
      p: ["For **one** field with a rule take a `property`; everybody can read it. If the same rule is needed for several fields or in several classes, a descriptor saves repetition. If you only want to check when the object is created, `__post_init__` of a dataclass is enough, and it can also compare two fields with each other, which a descriptor cannot do well. For data that comes from outside, as JSON, take a library such as Pydantic.",
          "A descriptor costs something too. Each access is a Python call and some ten times slower than a plain attribute, which you notice in hot loops and nowhere else. And whoever reads `station.temp = x` does not expect a file to be written. So keep `__get__` and `__set__` quick and without surprises. In daily work you write descriptors rarely, and use them every hour. Knowing them pays when you debug a framework, and in interviews, where “how does property work?” is a favourite."],
      c: ["key","One field: property. The same rule many times: descriptor. Check at creation: `__post_init__`."], on: ["inst"], o: {"mem":{"l":"Worth it?","c":["five fields with limits","the same rule five times","one Between, five lines"],"hl":[2]}},
      f: [["inst","mem","good","the same rule five times"]], note: "one field → property · many → descriptor · JSON → Pydantic", m: ["five fields with limits","the same rule five times","one Between, five lines"] },
    { tag: "RECAP", n: "Recap", h: "What do you take along?", 
      p: ["An object in the class with `__get__`, `__set__` or `__delete__` answers when the attribute is used. `__set_name__` tells it its name. The value belongs to the instance and not to the descriptor, for there is only one of these. With `__set__` it is asked before the dict of the object, without it only after that. This single rule explains `property`, methods that can be replaced, and `cached_property`.",
          "The weather station now has five fields in five lines, and a broken sensor is noticed at the assignment, with the name of the field. If you are to explain it in an interview, begin with the order of the three places, and then derive from it why `property` needs a `__set__` and `cached_property` must not have one. That shows more than a definition. The next lesson deals with the room that an object takes up, and with classes that Python writes for you."],
      c: ["key","In the class, the value in the instance, and `__set__` decides who goes first."], on: ["desc"], o: {"mem":{"l":"Recap","c":["station.temp = 21","Between.__set__(station, 21)","checked, stored in station.__dict__[\"temp\"]"],"hl":[2]}},
      f: [["desc","mem","good","Between.__set__(station, 21)"]], note: "property · methods · classmethod · cached_property · slots · columns: all of them descriptors", m: ["station.temp = 21","Between.__set__(station, 21)","checked, stored in station.__dict__[\"temp\"]"],
      table: [["Question","Answer"],["Where must it lie?","in the class, never in the instance"],["Station.temp","obj is None: return self"],["Name","__set_name__, when the class is created"],["Value","obj.__dict__[self.name]"],["Order","data > instance dict > non-data"],["property","data descriptor, .setter returns a new one"],["cached_property","no __set__, result goes into the dict"]] },
  ],
  code: { title: 'PYTHON', name: "station.py", src: `class Field:
    def __set_name__(self, owner, name): self.name = name
    def __get__(self, obj, objtype=None):
        if obj is None: return self
        try: return obj.__dict__[self.name]
        except KeyError: raise AttributeError(f"{self.name} has not been set") from None
    def __set__(self, obj, value): obj.__dict__[self.name] = self.check(value)   # check first
    def check(self, value): return value

class Between(Field):
    def __init__(self, lo, hi): self.lo, self.hi = lo, hi
    def check(self, value):
        value = float(value)                            # "21.5" from a sensor is fine
        if not self.lo <= value <= self.hi:
            raise ValueError(f"{self.name}: {value:g} is not between {self.lo} and {self.hi}")
        return value
class OneOf(Field):
    def __init__(self, *options): self.options = options
    def check(self, value):
        if value not in self.options: raise ValueError(f"{self.name}: {value!r} is not one of {self.options}")
        return value

class Station:
    temp = Between(-60, 60)
    humidity = Between(0, 100)
    state = OneOf("ok", "service")
    def __init__(self, temp, humidity, state="ok"):
        self.temp, self.humidity, self.state = temp, humidity, state

harbour, mountain = Station("21.5", 60), Station(-4, 85)
print(harbour.temp, mountain.temp, vars(mountain))
for field, value in ("humidity", 130), ("state", "broken"), ("temp", "warm"):
    try: setattr(harbour, field, value)
    except ValueError as e: print(e)
print("still:", harbour.humidity, "| limits:", Station.temp.lo, Station.temp.hi)
print("before the first value:", hasattr(object.__new__(Station), "temp"))`, out: `21.5 -4.0 {'temp': -4.0, 'humidity': 85.0, 'state': 'ok'}
humidity: 130 is not between 0 and 100
state: 'broken' is not one of ('ok', 'service')
could not convert string to float: 'warm'
still: 60.0 | limits: -60 60
before the first value: False
` },
  codes: [{ title: 'PYTHON', name: "rebuild.py", src: `from types import MethodType

class prop:
    def __init__(self, fget, fset=None): self.fget, self.fset = fget, fset
    def __set_name__(self, owner, name): self.name = name
    def __get__(self, obj, t=None): return self if obj is None else self.fget(obj)
    def __set__(self, obj, value):
        if self.fset is None: raise AttributeError(f"{self.name} has no setter")
        self.fset(obj, value)
    def setter(self, fset): return type(self)(self.fget, fset)
class class_method:
    def __init__(self, fn): self.fn = fn
    def __get__(self, obj, t=None): return MethodType(self.fn, t or type(obj))
class lazy:                                             # no __set__: the dict wins
    def __init__(self, fn): self.fn = fn
    def __set_name__(self, owner, name): self.name = name
    def __get__(self, obj, t=None):
        if obj is None: return self
        value = obj.__dict__[self.name] = self.fn(obj)
        return value

class Station:
    def __init__(self, values): self.values = values
    @prop
    def last(self): return self.values[-1]
    @last.setter
    def last(self, v): self.values[-1] = v
    @prop
    def first(self): return self.values[0]
    @class_method
    def empty(cls): return cls([])
    @lazy
    def mean(self): print("  (computing)"); return sum(self.values) / len(self.values)
    def report(self): return f"{len(self.values)} values"

s = Station([18, 20, 25])
s.last = 22
print(s.last, type(Station.empty()).__name__)
try: s.first = 1
except AttributeError as e: print("AttributeError:", e)
s.__dict__["first"] = "hidden?"; print("data descriptor first:", s.first)
print(s.mean); print(s.mean)
s.values.append(100); print("does not notice:", s.mean)
del s.mean; print(s.mean)
bound = Station.report.__get__(s, Station)
print(bound(), bound.__self__ is s, type(Station.report).__name__, type(s.report).__name__)
s.report = lambda: "replaced in this object"; print(s.report())`, out: `22 Station
AttributeError: first has no setter
data descriptor first: 18
  (computing)
20.0
20.0
does not notice: 20.0
  (computing)
40.0
4 values True function method
replaced in this object
` }, { title: 'PYTHON', name: "columns.py", src: `class Column:
    def __set_name__(self, owner, name): self.name = name
    def __get__(self, obj, t=None): return self if obj is None else obj.__dict__[self.name]
    def __set__(self, obj, value):
        obj.__dict__.setdefault("_dirty", set()).add(self.name)
        obj.__dict__[self.name] = value
    def __gt__(self, other): return f"{self.name} > ?", other
class User:
    name, age = Column(), Column()
def where(cls, condition):
    text, value = condition
    return f"SELECT * FROM {cls.__name__.lower()} WHERE {text}", [value]

print(where(User, User.age > 30))
u = User(); u.__dict__.update(name="Ada", age=41)       # loaded: past __set__, not dirty
u.age = 42
print(u.age, u.age > 30, "| to be saved:", u._dirty)

class Shared:
    def __get__(self, obj, t=None): return self.value
    def __set__(self, obj, value): self.value = value   # the bug
class S: temp = Shared()
a, b = S(), S()
a.temp = 21; print("the other one:", b.temp)
S.temp = 5; a.temp = "anything"; print("guard removed:", a.temp, b.temp)

class Picky:
    def __set_name__(self, owner, name): raise ValueError("limits in the wrong order")
try:
    class Bad: rain = Picky()
except (ValueError, RuntimeError) as e: print(type(e).__name__, "|", getattr(e, "__notes__", [""])[0])`, out: `('SELECT * FROM user WHERE age > ?', [30])
42 True | to be saved: {'age'}
the other one: 21
guard removed: anything 5
ValueError | Error calling __set_name__ on 'Picky' instance 'rain' in 'Bad'
` }],
  quiz: [["Where does Between store the temperature of a station?",["In self, the descriptor","In obj.__dict__, the station","In the class"],1,"There is one descriptor for all stations, so self would be shared."],["Why does cached_property have no __set__?",["So that the entry in the dict is found first from then on","Because it is read-only","To save memory"],0,"A non-data descriptor comes after the dict of the instance."],["What does Station.temp = 5 do?",["Calls __set__ with obj None","Raises an AttributeError","Replaces the descriptor in the class"],2,"Writing to the class does not ask the descriptor; the check is gone."]],
  cheat: ["A descriptor is a **class** attribute with `__get__` / `__set__` / `__delete__`. `self` is the descriptor, `obj` the instance.","`Station.temp`: `obj is None`, return `self`. `Station.temp = x` replaces it.","`__set_name__(owner, name)`: once, when the class is created.","Value: `obj.__dict__[self.name]`. In `self` it would be shared by all.","Order: data descriptor (`__set__`) > instance dict > non-data descriptor, class value > `__getattr__`.","`function.__get__` binds `self`. `classmethod` binds the class, `staticmethod` nothing.","`property` = data descriptor with fget/fset; `cached_property` = non-data, result into the dict.","Past it: `__dict__`, `pickle`, `copy`. Not set yet: raise `AttributeError`, not `KeyError`."],
}),
/* == end descriptors == */
};
