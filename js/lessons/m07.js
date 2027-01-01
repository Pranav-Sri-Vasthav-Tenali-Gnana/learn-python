import { lesson } from '../mk.js';
export default {
/* == descriptors == */
'descriptors': lesson({
  learn: ['Define the descriptor protocol (__get__, __set__, __delete__, __set_name__)', 'Tell data from non-data descriptors and predict precedence', 'Rebuild property, classmethod and staticmethod yourself', 'Write reusable validating descriptors', 'Store per-instance values correctly', 'Recognise descriptors in ORMs and frameworks'],
  met: ['Protocol', 'Precedence', 'Reuse'],
  boxes: [['get', '__get__', 'eye', 'read'], ['set', '__set__', 'tool', 'write'], ['name', '__set_name__', 'key', 'learns its name'], ['data', 'Data descriptor', 'shield', 'get + set'], ['nondata', 'Non-data', 'code', 'get only']],
  extra: { where: { k: 'chips', x: 500, y: 330, w: 860, l: 'DESCRIPTORS YOU ALREADY USE', c: ['functions (methods)', 'property', 'classmethod / staticmethod', 'cached_property', 'Django/SQLAlchemy fields'] } },
  steps: [
    { tag: 'SETUP', n: 'The hidden engine', h: 'The protocol behind properties and methods',
      p: ['A **descriptor** is an object stored as a **class attribute** that defines `__get__`, and optionally `__set__` and `__delete__`. When you access that attribute through an instance, Python calls the descriptor’s methods instead of returning the object itself. Methods, `property`, `classmethod`, `staticmethod`, `cached_property`, `__slots__` members and ORM model fields are all descriptors.',
        'Understanding descriptors is the difference between “I use `@property`” and “I can build `@property`”, and it is the most common topic in senior Python interviews after decorators.'],
      c: ['key', 'A descriptor is a class attribute with __get__ (and maybe __set__/__delete__) that intercepts instance access.'], on: ['get', 'set'], o: { where: { hl: [0, 1, 2, 3, 4] } }, note: 'class Positive:\n    def __get__(self, obj, objtype=None): ...\n    def __set__(self, obj, value): ...', m: ['3 hooks', '—', '—'] },
    { tag: 'THEORY', n: 'Protocol', h: 'Theory: the exact signatures',
      p: ['`__get__(self, obj, objtype=None)`: `self` is the descriptor, `obj` is the instance (or **None** when accessed on the class), `objtype` the owner class. Convention: return the descriptor itself when `obj is None`, so `Model.field` gives the descriptor for introspection. `__set__(self, obj, value)` handles `obj.attr = value`; `__delete__(self, obj)` handles `del obj.attr`.',
        '`__set_name__(self, owner, name)` (Python 3.6+) is called once when the owning class is created, telling the descriptor the attribute name it was assigned to, so `qty = Positive()` knows it is called “qty” without repeating the name.'],
      c: ['key', '__get__(self, obj, objtype): obj is None on class access → return self. __set_name__ tells the attribute name.'], on: ['get', 'set', 'name'], note: 'def __set_name__(self, owner, name): self.name = name\ndef __get__(self, obj, objtype=None): return self if obj is None else obj.__dict__[self.name]', m: ['3 hooks', 'signatures', '—'] },
    { tag: 'THEORY', n: 'Precedence', h: 'Theory: data vs non-data descriptors',
      p: ['A **data descriptor** defines `__set__` or `__delete__`; a **non-data descriptor** defines only `__get__`. The difference is lookup priority (module “Objects & the Data Model”): data descriptors beat the instance `__dict__`; the instance `__dict__` beats non-data descriptors. So a property cannot be bypassed by an instance attribute of the same name, while a method (function, non-data) can be shadowed per instance.',
        'This rule is also what makes `cached_property` work: as a non-data descriptor it computes once and stores the value in the instance dict, which then wins on every later access, so the descriptor is never called again.'],
      c: ['key', 'Data descriptor > instance __dict__ > non-data descriptor. That single rule explains property vs method vs cached_property.'], on: ['data', 'nondata'], note: 'property (data) can’t be shadowed · method (non-data) can be · cached_property stores into __dict__', m: ['3 hooks', 'precedence', '—'] },
    { tag: 'SOLUTION', n: 'Storage', h: 'Where to store per-instance values',
      p: ['The descriptor object is **shared by all instances** (it lives on the class), so storing the value on the descriptor (`self.value = v`) would make every instance share it: the classic descriptor bug. Store per instance: in `obj.__dict__[self.name]` (fast, works with `vars()`), under a private name (`setattr(obj, "_" + self.name, v)`), or in a `weakref.WeakKeyDictionary` keyed by instance (for classes without `__dict__`).',
        'When storing in `obj.__dict__` under the **same** name, a **data** descriptor still wins on lookup (its `__get__` runs), so the descriptor stays in control. The playground exercise “reusable validating descriptor” tests that values are per instance.'],
      c: ['warn', 'Never store instance values on the descriptor itself: it is shared by every instance.'], on: ['data', 'name'], bad: [], note: 'obj.__dict__[self.name] = value   ✓      self.value = value   ✗ (shared!)', m: ['3 hooks', 'precedence', 'per instance'] },
    { tag: 'SOLUTION', n: 'Validators', h: 'Reusable validating descriptors',
      p: ['Descriptors turn validation rules into reusable building blocks: `class Validated:\n    def __set_name__(self, owner, name): self.name = name\n    def __get__(self, obj, t=None): return self if obj is None else obj.__dict__[self.name]\n    def __set__(self, obj, value): self.validate(value); obj.__dict__[self.name] = value`, with subclasses `Positive`, `NonEmpty`, `OneOf("paid", "shipped")`, `Typed(float)`.',
        'Then a model reads declaratively: `class Product:\n    name = NonEmpty()\n    price = Positive()\n    status = OneOf("draft", "live")`. Every assignment, including in `__init__`, is validated. This is the idea behind Django model fields, SQLAlchemy columns and attrs validators.'],
      c: ['tip', 'Validation descriptors make rules declarative and reusable: name = NonEmpty(); price = Positive().'], on: ['set', 'name'], note: 'class Product:\n    name = NonEmpty(); price = Positive(); status = OneOf("draft", "live")', m: ['3 hooks', 'precedence', 'reusable'] },
    { tag: 'CONCEPT', n: 'Rebuild property', h: 'Rebuilding property in 15 lines',
      p: ['`class MyProperty:\n    def __init__(self, fget=None, fset=None): self.fget, self.fset = fget, fset\n    def __get__(self, obj, t=None): return self if obj is None else self.fget(obj)\n    def __set__(self, obj, v):\n        if self.fset is None: raise AttributeError("read-only")\n        self.fset(obj, v)\n    def setter(self, fset): return type(self)(self.fget, fset)`.',
        'Used as `@MyProperty` then `@x.setter`, it behaves like the built-in. Note `setter` returns a **new** descriptor (which is why the setter function must have the same name: it rebinds the class attribute). This is an excellent interview exercise.'],
      c: ['key', 'property = a data descriptor calling fget/fset; .setter returns a new property with fset added.'], on: ['get', 'set', 'data'], note: '@MyProperty\ndef area(self): ...\n@area.setter\ndef area(self, v): ...', m: ['3 hooks', 'rebuilt', 'reusable'] },
    { tag: 'CONCEPT', n: 'Rebuild methods', h: 'How functions, classmethod and staticmethod bind',
      p: ['A plain function is a non-data descriptor: `func.__get__(obj, type)` returns `types.MethodType(func, obj)`, a bound method. `classmethod` is a descriptor whose `__get__` returns `MethodType(func, type)` (bound to the **class**). `staticmethod`’s `__get__` returns the function unchanged (no binding).',
        'You can write each in a few lines: `class MyClassMethod:\n    def __init__(self, f): self.f = f\n    def __get__(self, obj, t=None): return types.MethodType(self.f, t if t is not None else type(obj))`. Knowing this explains why decorators must sit **under** `@classmethod` (module “Decorators Inside Out”): classmethod expects a function to bind.'],
      c: ['tip', 'function.__get__ → bound to instance; classmethod.__get__ → bound to class; staticmethod.__get__ → plain function.'], on: ['nondata', 'get'], note: 'types.MethodType(f, obj)   ·   types.MethodType(f, cls)   ·   f', m: ['3 hooks', 'rebuilt', 'reusable'] },
    { tag: 'CASE', n: 'ORMs', h: 'Case: how ORM fields work',
      p: ['In SQLAlchemy, `class User(Base): id = mapped_column(Integer, primary_key=True)` declares a descriptor-like **instrumented attribute**. On the class, `User.id` is an expression object you can compare (`User.id == 5` builds SQL rather than returning a bool). On an instance, `user.id` returns the loaded value, and assigning marks the object **dirty** for the unit of work.',
        'The class-vs-instance behaviour is exactly the `obj is None` branch in `__get__`. Django’s `DeferredAttribute` (lazy loading of deferred fields) and `ForwardManyToOneDescriptor` (`order.customer` loading the related row) are descriptors too.'],
      c: ['key', 'ORM fields: class access builds SQL expressions; instance access returns data and tracks changes.'], on: ['get', 'set'], o: { where: { hl: [4] } }, note: 'User.id == 5  → SQL expression      user.id  → 5      user.name = "x" → marks dirty', m: ['3 hooks', 'rebuilt', 'ORMs'] },
    { tag: 'PROBLEM', n: 'Pitfalls', h: 'Descriptor pitfalls',
      p: ['**Instance attribute, not class attribute**: assigning a descriptor to `self.x` in `__init__` does nothing special; descriptors only work as **class** attributes. **Shared state** on the descriptor (step 4). **Forgetting `obj is None`**: class access then crashes or returns nonsense, breaking `help()` and introspection. **`__slots__` without `__dict__`**: `obj.__dict__` storage fails; use slot-backed storage or a WeakKeyDictionary.',
        'And do not reach for descriptors when a `property` or a dataclass validator would do; they are for **reusable** attribute behaviour across many fields or classes.'],
      c: ['warn', 'Descriptors only work as class attributes, must handle obj is None, and must not keep per-instance state on self.'], bad: ['data'], note: 'self.price = Positive()   ✗ (instance attribute: no descriptor behaviour)', m: ['3 hooks', 'rebuilt', 'careful'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: descriptors',
      table: [['Concept', 'Rule'], ['Protocol', '__get__(obj, type) / __set__ / __delete__ / __set_name__'], ['Class access', 'obj is None → return self'], ['Precedence', 'data > instance dict > non-data'], ['Storage', 'obj.__dict__[name], not on the descriptor'], ['Built-ins', 'functions, property, classmethod, staticmethod, cached_property'], ['Uses', 'validators, ORM fields, lazy attributes']],
      c: ['tip', 'Next: __slots__, dataclasses and value objects.'], on: ['get', 'set', 'name', 'data', 'nondata'], note: 'Attribute access is programmable.', m: ['3 hooks', 'rebuilt', 'ORMs'] },
  ],
  code: { title: 'PYTHON', src: `import types

class Validated:
    def __set_name__(self, owner, name):
        self.name = name
    def __get__(self, obj, objtype=None):
        if obj is None:
            return self
        return obj.__dict__[self.name]
    def __set__(self, obj, value):
        self.validate(value)
        obj.__dict__[self.name] = value
    def validate(self, value):
        pass

class Positive(Validated):
    def validate(self, value):
        if value <= 0:
            raise ValueError(f"{self.name} must be > 0, got {value}")

class OneOf(Validated):
    def __init__(self, *options): self.options = options
    def validate(self, value):
        if value not in self.options:
            raise ValueError(f"{self.name} must be one of {self.options}")

class Product:
    price = Positive()
    status = OneOf("draft", "live")
    def __init__(self, price, status="draft"):
        self.price, self.status = price, status

a, b = Product(499), Product(39.9, "live")
print(a.price, b.price, b.status, Product.price.name)   # per instance; class access → descriptor
for bad in (lambda: Product(-1), lambda: Product(10, "gone")):
    try: bad()
    except ValueError as e: print("ValueError:", e)

class MyProperty:
    def __init__(self, fget=None, fset=None): self.fget, self.fset = fget, fset
    def __get__(self, obj, objtype=None): return self if obj is None else self.fget(obj)
    def __set__(self, obj, value):
        if self.fset is None: raise AttributeError("read-only")
        self.fset(obj, value)
    def setter(self, fset): return type(self)(self.fget, fset)

class Circle:
    def __init__(self, r): self.r = r
    @MyProperty
    def area(self): return round(3.14159 * self.r ** 2, 2)
c = Circle(2)
print(c.area)
try: c.area = 5
except AttributeError as e: print("AttributeError:", e)

def hello(self): return f"hello from {self!r}"
print(hello.__get__(c, Circle), type(hello.__get__(c, Circle)) is types.MethodType)` },
  quiz: [
    ['Which beats the instance __dict__ in lookup?', ['Non-data descriptors', 'Data descriptors (with __set__)', 'Class attributes'], 1, 'That is why property cannot be shadowed.'],
    ['Where should a descriptor store per-instance values?', ['On self (the descriptor)', 'In obj.__dict__ or similar per-instance storage', 'In a global'], 1, 'The descriptor is shared.'],
    ['What should __get__ return when obj is None?', ['None', 'The descriptor itself (usually)', 'Raise'], 1, 'Supports class access and introspection.'],
  ] }),
/* == end descriptors == */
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
};
