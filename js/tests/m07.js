export default {
/* == descriptors == */
'descriptors': [
  ["m", "What makes an object a descriptor?", ["Having __call__","Inheriting Descriptor","Having __slots__","Defining __get__, __set__ or __delete__ and being stored as a class attribute"], 3, "Must live on the class, not the instance."],
  ["m", "A data descriptor defines…", ["only __get__","__call__","__init__","__set__ and/or __delete__ (usually with __get__)"], 3, "Data descriptors beat the instance dict."],
  ["m", "`self.temp = Between(-60, 60)` stands in `__init__`. What does `station.temp` return?", ["The checked value","None","The `Between` object itself","AttributeError"], 2, "Python calls `__get__` only for objects found in the class."],
  ["m", "What are the arguments of `__get__(self, obj, objtype)` when accessed on the class?", ["obj is the instance","Both None","obj is None, objtype is the class","obj is the class"], 2, "Return self in that case, typically."],
  ["m", "What does `__set_name__(self, owner, name)` provide?", ["The value","The instance","Nothing","The owner class and the attribute name the descriptor was assigned to"], 3, "Called during class creation (3.6+)."],
  ["m", "Where should a descriptor store per-instance values?", ["On the descriptor itself (self.value)","In the class","In the instance’s __dict__ (or a WeakKeyDictionary)","In a global"], 2, "Storing on the descriptor shares state across instances."],
  ["m", "Why is storing a value on the descriptor instance a bug?", ["Slower","Not allowed","Pickling","The descriptor is shared by all instances of the class"], 3, "Every instance would see the same value."],
  ["m", "Non-data descriptors (only __get__) can be overridden by…", ["Nothing","The metaclass","An entry in the instance __dict__","Slots"], 2, "cached_property uses this."],
  ["m", "A property has no setter. Why can an entry in `obj.__dict__` still not hide it?", ["The dict is locked","The entry is deleted","It can hide it","`property` always has a `__set__`, so it is a data descriptor and asked first"], 3, "Its `__set__` raises, but it exists, and that decides the order."],
  ["m", "How do methods become bound?", ["By the metaclass","At class creation","function.__get__(obj, cls) returns a bound method","By __call__"], 2, "Descriptor protocol."],
  ["m", "What does `classmethod.__get__` return?", ["The function","A method bound to the class","None","The instance"], 1, "Works on instances and classes."],
  ["m", "`hasattr(station, \"temp\")` breaks off with a `KeyError` before the first value has been set. What is the right repair?", ["Call `hasattr` in a try block everywhere","In `__get__` turn the KeyError into an AttributeError","Return 0 by default","Remove `__get__`"], 1, "`hasattr` and `getattr` with a default only understand AttributeError."],
  ["m", "When accessing `Model.field` (on the class), an ORM descriptor typically returns…", ["None","The descriptor/column object itself (for building queries)","An error","The first row"], 1, "Through the class `obj` is None, so the column itself comes back and can build a query."],
  ["m", "Data descriptor precedence means…", ["instance dict always wins","a data descriptor on the class wins over the instance dict","metaclass always wins","last assignment wins"], 1, "That is why property cannot be shadowed by obj.__dict__."],
  ["m", "Which hook do you call manually if you attach a descriptor after class creation?", ["__init__","__set_name__(owner, name)","__get__","__init_subclass__"], 1, "Only automatic during class creation."],
  ["m", "Why might a descriptor use a WeakKeyDictionary keyed by instance?", ["Speed","To store per-instance data without a __dict__ (slots) and without keeping instances alive","Pickling","Required"], 1, "Instances must be hashable and weakref-able."],
  ["m", "`Station.temp` is a data descriptor. What does `Station.temp = 5` do?", ["Calls `__set__(None, 5)`","Replaces the descriptor in the class; nothing is checked any more","Raises an AttributeError","Sets 5 in every instance"], 1, "Only writing through an **instance** asks the descriptor."],
  ["m", "Does `functools.cached_property` define __set__?", ["Yes","No: it is a non-data descriptor so the cached value in the instance dict wins afterwards","Only in 3.12","Only with slots"], 1, "That is how caching works."],
  ["m", "A decorator written as a class with only `__call__` is put on a method. The call complains of a missing argument. Why?", ["Decorators are forbidden on methods","`__call__` must be a classmethod","The object has no `__get__`, so nobody binds `self`","The method has to be static"], 2, "Functions bind through `function.__get__`. Your object needs its own."],
  ["m", "Descriptors are invoked by…", ["The compiler","The GC","Imports","object.__getattribute__ / type.__getattribute__ during attribute lookup"], 3, "Overriding __getattribute__ without super bypasses them."],
  ["o", `class Loud:
    def __get__(self, obj, objtype=None):
        return "class access" if obj is None else "instance access"
class C:
    x = Loud()
print(C.x, C().x)`, ["instance access instance access","<Loud> instance access","class access instance access","TypeError"], 2, "obj is None on the class."],
  ["o", `class Positive:
    def __set_name__(self, owner, name):
        self.name = "_" + name
    def __get__(self, obj, objtype=None):
        return getattr(obj, self.name)
    def __set__(self, obj, value):
        if value <= 0: raise ValueError(self.name[1:] + " must be > 0")
        setattr(obj, self.name, value)
class Order:
    qty = Positive()
    def __init__(self, q): self.qty = q
o = Order(2)
try:
    o.qty = 0
except ValueError as e:
    print(o.qty, e)`, ["0 qty must be > 0","2","ValueError","2 qty must be > 0"], 3, "Validated reusable field."],
  ["o", `class Shared:
    def __get__(self, obj, objtype=None): return self.value
    def __set__(self, obj, v): self.value = v
class C:
    x = Shared()
a, b = C(), C()
a.x = 1; b.x = 2
print(a.x, b.x)`, ["1 2","1 1","2 2","AttributeError"], 2, "State stored on the shared descriptor."],
  ["o", `class NonData:
    def __get__(self, obj, objtype=None): return "descriptor"
class C:
    x = NonData()
c = C()
c.__dict__["x"] = "instance"
print(c.x)`, ["descriptor","AttributeError","None","instance"], 3, "Instance dict beats non-data descriptors."],
  ["o", `class Data:
    def __get__(self, obj, objtype=None): return "descriptor"
    def __set__(self, obj, v): pass
class C:
    x = Data()
c = C()
c.__dict__["x"] = "instance"
print(c.x)`, ["descriptor","instance","AttributeError","None"], 0, "Data descriptor wins."],
  ["o", `class C:
    def m(self): return "m"
f = C.__dict__["m"]
bound = f.__get__(C(), C)
print(type(f).__name__, type(bound).__name__, bound())`, ["function method m","method method m","function function m","TypeError"], 0, "A function has a `__get__`; it returns the bound method that remembers `self`."],
  ["o", `class Named:
    def __set_name__(self, owner, name):
        print("named", owner.__name__, name, end=" ")
class A:
    first = Named()
    second = Named()`, ["named A first named A second","named A second named A first","","TypeError"], 0, "Called in definition order during class creation."],
  ["o", `class Typed:
    def __init__(self, kind): self.kind = kind
    def __set_name__(self, o, n): self.n = n
    def __get__(self, obj, t=None):
        return self if obj is None else obj.__dict__.get(self.n)
    def __set__(self, obj, v):
        obj.__dict__[self.n] = self.kind(v)
class Row:
    id = Typed(int)
    price = Typed(float)
r = Row()
r.id, r.price = "7", "2.5"
print(r.id + 1, r.price * 2, type(Row.id).__name__)`, ["8 5.0 Typed","71 2.52.5 Typed","8 5.0 int","TypeError"], 0, "Converting descriptor."],
  ["o", `class Guard:
    def __set_name__(self, o, n): self.n = n
    def __get__(self, obj, t=None): return obj.__dict__[self.n]
    def __set__(self, obj, v):
        if v < 0: raise ValueError
        obj.__dict__[self.n] = v
class Box:
    size = Guard()
b = Box()
b.size = 3
b.__dict__["size"] = -1
print(b.size)`, ["-1","3","ValueError","KeyError"], 0, "Writing into the dict goes past `__set__`. A guard at the door, not in the room."],
  ["o", `class Lazy:
    def __init__(self, fn): self.fn = fn
    def __set_name__(self, o, n): self.n = n
    def __get__(self, obj, t=None):
        if obj is None: return self
        v = self.fn(obj)
        obj.__dict__[self.n] = v
        return v
class Report:
    @Lazy
    def data(self):
        print("load", end=" ")
        return [1, 2]
r = Report()
print(r.data, r.data, end=" ")`, ["load [1, 2] [1, 2]","load load [1, 2] [1, 2]","[1, 2] [1, 2]","TypeError"], 0, "A hand-made cached_property."],
  ["o", `class Col:
    def __set_name__(self, o, n): self.n = n
    def __get__(self, obj, t=None):
        return self if obj is None else obj.__dict__[self.n]
    def __set__(self, obj, v): obj.__dict__[self.n] = v
    def __gt__(self, other): return f"{self.n} > {other}"
class User:
    age = Col()
u = User()
u.age = 41
print(User.age > 30, "|", u.age > 30)`, ["age > 30 | True","True | True","age > 30 | age > 30","TypeError"], 0, "Through the class you get the column with its own `>`, through the object the number."],
  ["o", `class C:
    __slots__ = ("x",)
print(type(C.__dict__["x"]).__name__)`, ["member_descriptor","property","str","slot"], 0, "Slots are implemented with member descriptors."],
  ["t", "Explain the descriptor protocol and the lookup precedence for data vs non-data descriptors.", "A descriptor is a class attribute whose type defines `__get__(self, obj, objtype)`, and optionally `__set__(self, obj, value)` and `__delete__(self, obj)`. During `obj.attr`, `object.__getattribute__` finds `attr` on the class MRO; if it is a data descriptor (has __set__ or __delete__) its `__get__` is called immediately; otherwise the instance `__dict__` is checked first, and only if absent is a non-data descriptor’s `__get__` called (or a plain class value returned). Assignment calls a data descriptor’s `__set__` if present, otherwise stores in the instance dict. This precedence explains why properties cannot be shadowed, why methods can be, and how cached_property caches."],
  ["t", "How do functions become methods? Explain binding through descriptors.", "Functions implement `__get__`. Accessing a function through an instance (`obj.f`) triggers `function.__get__(obj, type(obj))`, which returns a bound method object storing `__func__` and `__self__`; calling it invokes `__func__(__self__, *args)`. Accessing through the class (`Cls.f`) calls `__get__(None, Cls)`, which returns the plain function. classmethod’s `__get__` binds the class instead of the instance, staticmethod’s returns the raw function, and property’s `__get__` calls the getter. All method-like behaviour in Python is built on this one protocol."],
  ["t", "Write (in words) a reusable validated field descriptor and explain each part.", "Class `Bounded(min, max)`: `__set_name__(owner, name)` records the public name and a private storage key (`\"_\" + name`); `__get__(obj, objtype)` returns self when obj is None (class access, useful for introspection) and otherwise reads the private key from the instance dict; `__set__(obj, value)` validates type and range, raising ValueError with the attribute name, then stores into the instance dict. Because it is a data descriptor, assignments always go through validation, including inside `__init__`. One descriptor class serves every model field, removing repeated property boilerplate."],
  ["t", "Where should descriptors store per-instance data and why?", "In the instance: typically `obj.__dict__[self.name]` (using the name learned in `__set_name__`) or a private attribute. Storing on the descriptor (`self.value`) is wrong because one descriptor instance is shared by all instances of the owner class. For classes with `__slots__` and no `__dict__`, use a slot for storage or a `weakref.WeakKeyDictionary` keyed by instance (requires hashable, weak-referenceable instances). A plain dict keyed by instance would leak memory by keeping instances alive."],
  ["t", "How do ORMs like Django or SQLAlchemy use descriptors?", "Model fields are descriptors on the class. Accessed on the class (`User.email`), they return column/field objects used to build queries (`User.email == \"x\"` produces SQL expressions via operator overloading). Accessed on an instance, they return the loaded value, possibly loading lazily from the database (related objects, deferred columns), and assignment marks the attribute dirty for the unit of work. `__set_name__` (or the metaclass in older code) tells each field its column name. This is why ORM models feel like plain classes while doing a lot behind the scenes."],
  ["t", "Explain how cached_property is implemented and its limitations.", "cached_property is a non-data descriptor storing the function and its attribute name (via __set_name__). On first instance access its `__get__` calls the function and writes the result into `obj.__dict__[name]`; because the descriptor has no `__set__`, later lookups find the instance dict entry first and never call the descriptor again. Deleting the attribute removes the cached value so it recomputes. Limitations: needs a writable `__dict__` (fails with pure __slots__), the same instance cannot be assigned to two names, it is not thread-safe since 3.12 (two threads may compute concurrently), and it caches forever unless invalidated manually."],
  ["t", "What is the difference between __getattr__-based dynamic attributes and descriptors?", "Descriptors are declared per attribute name on the class: explicit, discoverable by introspection, participate in normal lookup precedence and work for both read and write. `__getattr__` is a per-class fallback for any missing name: flexible for dynamic or unknown names (proxies, attribute-style dicts) but invisible to IDEs and type checkers, read-only unless paired with `__setattr__`, and only called on failure. Use descriptors for a known set of managed attributes, `__getattr__` for open-ended delegation."],
  ["t", "Why does overriding __getattribute__ affect descriptors?", "The descriptor protocol is implemented inside `object.__getattribute__` (and `type.__getattribute__` for classes). If a class overrides `__getattribute__` and does not delegate to `super().__getattribute__`, descriptors (methods, properties, slots) stop working for that class because nothing calls their `__get__`. Special method lookups by the interpreter (len, operators) bypass `__getattribute__` entirely, going straight to the type. So overriding it is powerful and risky; delegate to super for everything you do not intercept."],
  ["t", "How would you implement a typed attribute system for many classes without repeating code?", "Write a family of descriptors (`Typed(kind)`, `Bounded(lo, hi)`, `Choice(*options)`, `Regex(pattern)`), composable through subclassing or by chaining validators, using `__set_name__` for names. Optionally a base class with `__init_subclass__` collects them into a `_fields` mapping to auto-generate `__init__`, `__repr__` and serialisation. This is essentially what dataclass-like libraries and Pydantic do; for production code, consider attrs or Pydantic rather than reinventing, but understanding the mechanism helps debugging."],
  ["t", "What is the role of `__set_name__` and when is it not called?", "During class creation, `type.__new__` iterates over the class namespace and calls `value.__set_name__(owner, name)` for each value whose type defines it, before `__init_subclass__`. It lets descriptors (and other objects) learn the attribute name and owner without repeating the name as an argument. It is not called when an object is attached to a class after creation (`setattr(Cls, \"x\", Desc())`) or when the same descriptor is reused under another name later; call it manually in those cases."],
  ["c", "Validated field descriptors", "Write descriptor `Bounded(lo, hi)` (numbers only, inclusive range, ValueError otherwise, message includes the attribute name) that stores values in the instance `__dict__`, returns itself on class access, and uses `__set_name__`. Use it in class `Order` with `qty = Bounded(1, 100)` and `discount = Bounded(0, 0.5)`.", `class Bounded:
    def __init__(self, lo, hi):
        self.lo, self.hi = lo, hi

class Order:
    qty = Bounded(1, 100)
    discount = Bounded(0, 0.5)
    def __init__(self, qty, discount=0):
        self.qty, self.discount = qty, discount`, `o = Order(3, 0.1)
assert (o.qty, o.discount) == (3, 0.1)
for bad in [lambda: Order(0), lambda: Order(5, 0.9), lambda: setattr(o, "qty", "3")]:
    try:
        bad(); raise AssertionError("must reject")
    except ValueError as e:
        assert "qty" in str(e) or "discount" in str(e), e
assert isinstance(Order.qty, Bounded) and Order(2).qty == 2 and o.qty == 3`, `class Bounded:
    def __init__(self, lo, hi):
        self.lo, self.hi = lo, hi
    def __set_name__(self, owner, name):
        self.name = name
    def __get__(self, obj, objtype=None):
        if obj is None:
            return self
        return obj.__dict__[self.name]
    def __set__(self, obj, value):
        if not isinstance(value, (int, float)) or isinstance(value, bool) or not self.lo <= value <= self.hi:
            raise ValueError(f"{self.name} must be a number in [{self.lo}, {self.hi}], got {value!r}")
        obj.__dict__[self.name] = value

class Order:
    qty = Bounded(1, 100)
    discount = Bounded(0, 0.5)
    def __init__(self, qty, discount=0):
        self.qty, self.discount = qty, discount`],
  ["c", "A cached_property clone", "Write descriptor `lazy` (used as a decorator) that computes the method once per instance, stores the result in the instance dict, returns itself on class access, and recomputes after `del obj.attr`.", `class lazy:
    def __init__(self, fn):
        self.fn = fn
    def __get__(self, obj, objtype=None):
        return self.fn(obj)`, `calls = []
class R:
    @lazy
    def total(self):
        calls.append(1)
        return 42
r = R()
assert r.total == 42 and r.total == 42 and len(calls) == 1
del r.total
assert r.total == 42 and len(calls) == 2
assert isinstance(R.total, lazy) and R().total == 42 and len(calls) == 3`, `class lazy:
    def __init__(self, fn):
        self.fn = fn
    def __set_name__(self, owner, name):
        self.name = name
    def __get__(self, obj, objtype=None):
        if obj is None:
            return self
        value = self.fn(obj)
        obj.__dict__[self.name] = value
        return value`],
  ["c", "Read-only after set", "Write data descriptor `WriteOnce` that allows an attribute to be assigned exactly once per instance; a second assignment raises `AttributeError(\"<name> already set\")`; reading before setting raises `AttributeError`. Store values per instance.", `class WriteOnce:
    def __set_name__(self, owner, name):
        self.name = name
    def __get__(self, obj, objtype=None):
        return self.value
    def __set__(self, obj, value):
        self.value = value`, `class User:
    id = WriteOnce()
a, b = User(), User()
a.id = 1; b.id = 2
assert (a.id, b.id) == (1, 2)
try:
    a.id = 5; raise AssertionError
except AttributeError as e:
    assert "id" in str(e)
try:
    User().id; raise AssertionError
except AttributeError:
    pass`, `class WriteOnce:
    def __set_name__(self, owner, name):
        self.name = name
        self.key = "_wo_" + name
    def __get__(self, obj, objtype=None):
        if obj is None:
            return self
        try:
            return obj.__dict__[self.key]
        except KeyError:
            raise AttributeError(self.name + " not set") from None
    def __set__(self, obj, value):
        if self.key in obj.__dict__:
            raise AttributeError(self.name + " already set")
        obj.__dict__[self.key] = value`],
],
/* == end descriptors == */
/* == slots-dataclasses == */
'slots-dataclasses': [
  ["m", "What does `__slots__ = (\"x\", \"y\")` do?", ["Makes the class immutable","Creates properties","Speeds up methods only","Stores attributes in fixed slots instead of a per-instance __dict__"], 3, "Saves memory, prevents new attributes."],
  ["m", "`Coin` has `__slots__`. `class Rare(Coin): pass`. What is true of `Rare` objects?", ["They refuse new attributes as well","The class statement raises","They share the slots of one object","They have a `__dict__` again, without any message"], 3, "Slots hold only for the class that declares them; each class in the chain has to join in."],
  ["m", "What happens when assigning an attribute not listed in __slots__?", ["It works","A warning","AttributeError","It goes to the class"], 2, "There is no `__dict__` in which it could be stored."],
  ["m", "How do slots interact with inheritance?", ["Inherited automatically fully","Slots cannot be inherited","Error","A subclass without __slots__ gets a __dict__ again; each class must declare only its new slots"], 3, "Declare __slots__ in every class of the hierarchy."],
  ["m", "Which must you add to __slots__ to allow weak references?", ["\"__dict__\"","\"__ref__\"","\"__weakref__\"","nothing"], 2, "Otherwise weakref.ref(obj) fails."],
  ["m", "What does @dataclass generate by default?", ["__hash__ always","__lt__","Properties","__init__, __repr__, __eq__"], 3, "Ordering and hashing are opt-in/derived."],
  ["m", "A frozen dataclass has a field `tags: list`. What is true?", ["`obj.tags.append(\"x\")` raises FrozenInstanceError","The list is turned into a tuple","`append` works, and `hash(obj)` raises TypeError","The class cannot be created"], 2, "Freezing is shallow, and the hash needs every field to be hashable."],
  ["m", "Why use `field(default_factory=list)`?", ["Speed","Required for all fields","A plain `= []` default is rejected (mutable default); the factory makes a new list per instance","Typing"], 2, "dataclass refuses list/dict/set defaults."],
  ["m", "What is `__post_init__` for?", ["Teardown","Pickling","Ordering","Validation and derived fields after the generated __init__"], 3, "Runs at the end of __init__."],
  ["m", "`@dataclass(slots=True)` stands above `@register`, which stores the class in a list. What is stored?", ["The final class","A copy of each object","The class before the slots were added, of which there are no objects","Nothing: an error"], 2, "`slots=True` creates a second class. Put registering decorators on top."],
  ["m", "What does `slots=True` (3.10) do in a dataclass?", ["Nothing","Freezes","Generates __slots__ for the fields (creating a new class)","Adds ordering"], 2, "Memory savings with dataclass convenience."],
  ["m", "What does `kw_only=True` do?", ["Fields become private","Removes __init__","Sorts fields","Fields become keyword-only in __init__"], 3, "Also per field with field(kw_only=True) or KW_ONLY."],
  ["m", "Can a field without a default follow a field with a default?", ["Yes always","No (TypeError) unless the later field is keyword-only","Only in frozen","Only with slots"], 1, "Same rule as function parameters."],
  ["m", "How do you mutate fields in __post_init__ of a frozen dataclass?", ["self.x = v","object.__setattr__(self, \"x\", v)","Impossible","dataclasses.set"], 1, "Bypass the generated __setattr__."],
  ["m", "What does `dataclasses.replace(obj, x=1)` do?", ["Mutates obj","Returns a new instance with x replaced (runs __init__/__post_init__)","Deep copy","Error for frozen"], 1, "Works with frozen dataclasses."],
  ["m", "What does `dataclasses.asdict(obj)` do with nested dataclasses?", ["Leaves them","Recursively converts them to dicts (deep copy)","Errors","Shallow only"], 1, "Can be slow for big structures."],
  ["m", "`metal = \"silver\"` stands in a dataclass without an annotation. What is it?", ["A field with a default","An ordinary class attribute, missing in `__init__`, `__repr__` and `==`","A SyntaxError","A field that is not compared"], 1, "Only annotated names become fields."],
  ["m", "When would you choose Pydantic over dataclasses?", ["Always","Parsing and validating untrusted input (JSON/API) with coercion and errors","Internal value objects","For speed of attribute access"], 1, "It checks and converts data from outside and reports an error for each field."],
  ["m", "`class Metres(NamedTuple): n: int` and `class Seconds(NamedTuple): n: int`. What is `Metres(5) == Seconds(5)`?", ["False, different classes","True, both are the tuple `(5,)`","TypeError","None"], 1, "Tuples compare only their contents. A dataclass demands the same class."],
  ["m", "Default `eq=True` without frozen sets __hash__ to…", ["id-based","None (unhashable)","value-based","unchanged"], 1, "Mutable + value equality cannot be safely hashed."],
  ["o", `from dataclasses import dataclass, field
@dataclass
class Cart:
    owner: str
    items: list = field(default_factory=list)
a, b = Cart("a"), Cart("b")
a.items.append(1)
print(a, b.items)`, ["Cart(owner='a', items=[1]) [1]","Cart(a, [1]) []","Cart(owner='a', items=[1]) []","TypeError"], 2, "Separate lists per instance."],
  ["o", `try:
    from dataclasses import dataclass
    @dataclass
    class Bad:
        items: list = []
except ValueError as e:
    print("ValueError")`, ["TypeError","","Bad(items=[])","ValueError"], 3, "Mutable defaults rejected."],
  ["o", `from dataclasses import dataclass, FrozenInstanceError
@dataclass(frozen=True)
class P:
    x: int
p = P(1)
try:
    p.x = 2
except FrozenInstanceError:
    print("frozen", hash(p) == hash(P(1)))`, ["frozen False","2","frozen True","TypeError"], 2, "Frozen and hashable by value."],
  ["o", `from dataclasses import dataclass
@dataclass(order=True)
class V:
    major: int
    minor: int
print(sorted([V(1, 10), V(1, 2), V(0, 99)]))`, ["[V(major=1, minor=2), V(major=1, minor=10), V(major=0, minor=99)]","TypeError","[V(major=0, minor=99), V(major=1, minor=10), V(major=1, minor=2)]","[V(major=0, minor=99), V(major=1, minor=2), V(major=1, minor=10)]"], 3, "Tuple comparison of fields."],
  ["o", `from dataclasses import dataclass
@dataclass
class R:
    w: float
    h: float
    area: float = 0
    def __post_init__(self):
        if self.w <= 0: raise ValueError("w")
        self.area = self.w * self.h
print(R(2, 3), end=" ")
try:
    R(0, 1)
except ValueError as e:
    print("invalid", e, end=" ")`, ["R(w=2, h=3, area=6) invalid w","R(w=2, h=3, area=0) invalid w","R(w=2, h=3) invalid w","TypeError"], 0, "__post_init__ validates and derives."],
  ["o", `class P:
    __slots__ = ("x",)
    def __init__(self): self.x = 1
p = P()
try:
    p.y = 2
except AttributeError:
    print("no y", hasattr(p, "__dict__"))`, ["no y False","no y True","2","TypeError"], 0, "With slots only there is no dict, so an unknown name has no place."],
  ["o", `class A:
    __slots__ = ("x",)
class B(A):
    pass
b = B()
b.y = 5
print(b.y, hasattr(b, "__dict__"))`, ["5 True","AttributeError","5 False","None True"], 0, "Subclass without __slots__ gets a __dict__."],
  ["o", `from dataclasses import dataclass
@dataclass
class A:
    x: int
@dataclass
class B(A):
    pass
@dataclass(eq=False)
class C:
    x: int
print(A(1) == A(1), A(1) == B(1), C(1) == C(1))`, ["True False False","True True True","True True False","True False True"], 0, "The generated `==` demands exactly the same class; with `eq=False` only identity counts."],
  ["o", `from dataclasses import dataclass, replace, asdict
@dataclass(frozen=True)
class Pt:
    x: int
    y: int
p = Pt(1, 2)
q = replace(p, y=5)
print(p, q, asdict(q))`, ["Pt(x=1, y=2) Pt(x=1, y=5) {'x': 1, 'y': 5}","Pt(x=1, y=5) Pt(x=1, y=5) {'x': 1, 'y': 5}","TypeError","Pt(x=1, y=2) Pt(x=1, y=5) (1, 5)"], 0, "replace creates a new object."],
  ["o", `from dataclasses import dataclass, KW_ONLY
@dataclass
class Req:
    url: str
    _: KW_ONLY
    timeout: float = 5
    retries: int = 3
print(Req("x", retries=1), end=" ")
try:
    Req("x", 1)
except TypeError:
    print("keyword only", end=" ")`, ["Req(url='x', timeout=5, retries=1) keyword only","Req(url='x', timeout=1, retries=3)","TypeError","Req(url='x', timeout=5, retries=1)"], 0, "Everything after `_: KW_ONLY` can be given by name only."],
  ["o", `from dataclasses import dataclass
@dataclass
class P:
    x: int
print(P(1) == P(1), P.__hash__)`, ["True None","True <function>","False None","True 0"], 0, "Mutable dataclass: unhashable."],
  ["o", `from dataclasses import dataclass, fields
@dataclass
class C:
    a: int
    b: str = "x"
print([(f.name, f.type.__name__) for f in fields(C)])`, ["[('a', 'int'), ('b', 'str')]","['a', 'b']","[('a', int), ('b', str)]","TypeError"], 0, "fields() introspection."],
  ["t", "What are __slots__, what do they save, and what do they cost?", "`__slots__` declares a fixed set of attribute names. CPython reserves a place for each in the object, reached through member descriptors on the class, and omits the per-instance `__dict__` (and `__weakref__` unless listed). With three fields on 3.14 that is about 57 bytes instead of 97; the gap was larger in older versions, where every object had a separate dict. It also turns typing errors into AttributeErrors. Costs: no dynamic attributes, every class in the chain must declare slots or the dict returns, two parents with non-empty slots cannot be combined, no weak references without \"__weakref__\", no class-level defaults of the same name, and no cached_property. Use them for very many small instances, after measuring."],
  ["t", "Explain what @dataclass generates and the important options.", "From class annotations, dataclass builds an ordered list of fields and generates `__init__` (with defaults), `__repr__`, `__eq__` (comparing field tuples, same class only) and `__match_args__`; optionally ordering methods (`order=True`), immutability (`frozen=True`), `__hash__` (derived from eq/frozen or `unsafe_hash=True`), `__slots__` (`slots=True`), keyword-only init (`kw_only=True`, `KW_ONLY`). `field()` customises per-field defaults (`default_factory`), inclusion in repr/eq/compare/hash and init. `__post_init__` runs after init for validation and derived values; `InitVar` passes init-only values to it. `ClassVar` annotations are excluded from fields."],
  ["t", "How should value objects be modelled in Python?", "Use immutable classes compared by value: `@dataclass(frozen=True, slots=True)` with validation in `__post_init__`, or NamedTuple for simple tuple-compatible records. Equality and hashing are value-based, so they work as dict keys and in sets, and they are safe to share. Operations return new instances (`replace`, arithmetic methods returning new objects). Examples: Money (amount Decimal + currency), DateRange (start <= end), EmailAddress (normalised, validated), Coordinates. Value objects remove whole classes of bugs (aliasing, invalid states) and document domain concepts."],
  ["t", "Compare dataclasses, attrs, NamedTuple and Pydantic models.", "NamedTuple: immutable tuple subclass with names; lightweight; also behaves like a tuple (indexing, unpacking, equality with plain tuples), which can be a trap. dataclasses: standard library, flexible, no runtime validation, mutable by default. attrs: the more powerful predecessor with validators, converters, slots by default, and evolution features. Pydantic: parsing and validation with coercion and detailed errors, JSON schema and serialisation, designed for data crossing boundaries. Typical choice: dataclasses (or attrs) for internal domain objects, Pydantic for API/config boundaries, NamedTuple for small tuple-like return values."],
  ["t", "What is the mutable default problem in dataclasses and how is it solved?", "A class-level default like `items: list = []` would be shared by all instances (the same object is used as the default for each __init__ call), exactly the mutable default argument bug. dataclass detects unhashable defaults of list, dict and set and raises ValueError at class creation. The solution is `field(default_factory=list)`, which calls the factory for each new instance. For other mutable types (custom classes), dataclass cannot detect the issue (3.11 checks for unhashable defaults generally), so always use default_factory for mutable defaults."],
  ["t", "Why does a non-frozen dataclass with eq=True become unhashable?", "Value-based equality plus mutability is incompatible with hashing: if a mutable object were hashed by its fields and then mutated while inside a set or dict, its hash would change and it would become unfindable. So dataclass sets `__hash__ = None` when eq=True and frozen=False (the default), matching Python’s general rule for classes defining __eq__. Options: `frozen=True` (value hash, immutable), `eq=False` (identity semantics and identity hash), or `unsafe_hash=True` if you guarantee you never mutate hashed instances."],
  ["t", "How do you validate and normalise data in a frozen dataclass?", "Implement `__post_init__`: check invariants and raise ValueError/TypeError with clear messages; for normalisation (lower-casing an email, converting a string to Decimal) use `object.__setattr__(self, \"field\", new_value)` because the generated `__setattr__` raises for frozen instances. Use `InitVar` for constructor-only inputs and `field(init=False)` for derived fields computed in post_init. Keep validation deterministic and side-effect free (no I/O), so constructing objects is cheap and testable."],
  ["t", "When would you use slots=True with dataclasses and what changes?", "Use it for dataclasses with many instances (records loaded in bulk, events, graph nodes) to save memory and to turn typing errors into AttributeErrors. The decorator has to create a **new** class, since slots cannot be added to an existing one. So whoever kept the original class, such as a registering decorator underneath, holds the wrong one, and zero-argument `super()` in methods raised a TypeError in older versions (still on 3.13; it works on 3.14). There is no instance `__dict__`, hence no cached_property and no ad hoc attributes; `weakref_slot=True` (3.11) adds support for weak references. Subclasses must use slots too, or the dict comes back."],
  ["t", "What are the performance characteristics of dataclasses vs plain classes vs tuples?", "Generated dataclass methods are ordinary Python functions, so instantiation and attribute access cost about the same as a hand-written class; slots make attribute access and memory slightly better. Tuples and NamedTuples are cheaper to create and smaller, but attribute access on NamedTuple goes through descriptors, and positional semantics can confuse. `asdict`/`astuple` are slow for large nested structures because they deep-copy recursively; write explicit conversion for hot paths. For millions of numeric records, consider NumPy structured arrays, pandas or Polars instead of objects."],
  ["t", "How would you evolve a dataclass used in a public API without breaking users?", "Add new fields with defaults at the end (or as keyword-only fields), never insert new required positional fields; keep field names stable (renames break keyword construction and attribute access) or add a property alias with a deprecation warning; avoid changing frozen/eq/order semantics. Consider `kw_only=True` from the start so field order is not part of the API. For serialised data, version the schema and keep backward-compatible loaders (accept old keys), with tests for old payloads."],
  ["c", "A validated, immutable DateRange", "Write frozen dataclass `DateRange(start, end)` that accepts `date` objects or ISO strings (normalised to `date` in `__post_init__`), raises ValueError if end < start, has property `days` (inclusive count), method `overlaps(other)`, and is hashable.", `from dataclasses import dataclass
from datetime import date

@dataclass
class DateRange:
    start: date
    end: date`, `from datetime import date
r = DateRange("2026-01-01", "2026-01-10")
assert r.start == date(2026, 1, 1) and r.days == 10
assert r.overlaps(DateRange(date(2026, 1, 10), date(2026, 2, 1)))
assert not r.overlaps(DateRange("2026-01-11", "2026-01-12"))
assert len({r, DateRange(date(2026, 1, 1), "2026-01-10")}) == 1
try:
    DateRange("2026-02-01", "2026-01-01"); raise AssertionError
except ValueError:
    pass
try:
    r.start = date.today(); raise AssertionError
except Exception as e:
    assert type(e).__name__ == "FrozenInstanceError"`, `from dataclasses import dataclass
from datetime import date

@dataclass(frozen=True)
class DateRange:
    start: date
    end: date
    def __post_init__(self):
        for name in ("start", "end"):
            value = getattr(self, name)
            if isinstance(value, str):
                object.__setattr__(self, name, date.fromisoformat(value))
        if self.end < self.start:
            raise ValueError("end before start")
    @property
    def days(self):
        return (self.end - self.start).days + 1
    def overlaps(self, other):
        return self.start <= other.end and other.start <= self.end`],
  ["c", "Slots for memory", "Write class `Point3` with `__slots__` for x, y, z (and weak-reference support), `__repr__` `Point3(1, 2, 3)`, equality by value, and a subclass `ColoredPoint3` adding a `color` slot without regaining a `__dict__`.", `class Point3:
    def __init__(self, x, y, z):
        self.x, self.y, self.z = x, y, z
class ColoredPoint3(Point3):
    def __init__(self, x, y, z, color):
        super().__init__(x, y, z)
        self.color = color`, `import weakref
p = Point3(1, 2, 3)
assert repr(p) == "Point3(1, 2, 3)" and p == Point3(1, 2, 3) and not hasattr(p, "__dict__")
weakref.ref(p)
c = ColoredPoint3(1, 2, 3, "red")
assert c.color == "red" and not hasattr(c, "__dict__")
try:
    c.extra = 1; raise AssertionError
except AttributeError:
    pass`, `class Point3:
    __slots__ = ("x", "y", "z", "__weakref__")
    def __init__(self, x, y, z):
        self.x, self.y, self.z = x, y, z
    def __repr__(self):
        return f"{type(self).__name__}({self.x}, {self.y}, {self.z})"
    def __eq__(self, other):
        if not isinstance(other, Point3):
            return NotImplemented
        return (self.x, self.y, self.z) == (other.x, other.y, other.z)
    __hash__ = None

class ColoredPoint3(Point3):
    __slots__ = ("color",)
    def __init__(self, x, y, z, color):
        super().__init__(x, y, z)
        self.color = color`],
  ["c", "Config dataclass with defaults and validation", "Write dataclass `RetryConfig` with keyword-only fields `attempts: int = 3`, `backoff: float = 0.5`, `retry_on: tuple = (ConnectionError,)` and `tags: list` (default empty list, independent per instance). Validate attempts >= 1 and backoff >= 0 in `__post_init__`. Provide `with_attempts(n)` returning a modified copy.", `from dataclasses import dataclass

@dataclass
class RetryConfig:
    attempts: int = 3
    backoff: float = 0.5
    retry_on: tuple = (ConnectionError,)
    tags: list = None`, `a, b = RetryConfig(), RetryConfig()
a.tags.append("x")
assert b.tags == [] and a.attempts == 3
c = a.with_attempts(5)
assert c.attempts == 5 and a.attempts == 3 and c is not a
for bad in (dict(attempts=0), dict(backoff=-1)):
    try:
        RetryConfig(**bad); raise AssertionError
    except ValueError:
        pass
try:
    RetryConfig(5); raise AssertionError("keyword-only")
except TypeError:
    pass`, `from dataclasses import dataclass, field, replace

@dataclass(kw_only=True)
class RetryConfig:
    attempts: int = 3
    backoff: float = 0.5
    retry_on: tuple = (ConnectionError,)
    tags: list = field(default_factory=list)
    def __post_init__(self):
        if self.attempts < 1:
            raise ValueError("attempts must be >= 1")
        if self.backoff < 0:
            raise ValueError("backoff must be >= 0")
    def with_attempts(self, n):
        return replace(self, attempts=n, tags=list(self.tags))`],
],
/* == end slots-dataclasses == */
/* == abc-protocols == */
'abc-protocols': [
  ["m", "What does `abc.ABC` with `@abstractmethod` enforce?", ["Type hints","Method signatures","Nothing","Classes with unimplemented abstract methods cannot be instantiated"], 3, "TypeError at instantiation."],
  ["m", "When is a missing abstract method detected?", ["At import","At first call","At instantiation of the subclass","Never"], 2, "Not at class definition."],
  ["m", "What is a `typing.Protocol`?", ["A runtime base class","A network protocol","An ABC alias","A structural type: any class with matching methods satisfies it, no inheritance needed"], 3, "Static duck typing (PEP 544)."],
  ["m", "What does `@runtime_checkable` allow?", ["Static checks","Signature checks at runtime","isinstance() checks against the Protocol (method presence only)","Nothing"], 2, "Does not check signatures or types."],
  ["m", "A source without `close()` is handed to a player. When is the mistake noticed with duck typing, ABC and Protocol?", ["All three at the call","When the object is created / at the import / at the call","At the import / at the call / never","At the call / when the object is created / by the type checker"], 3, "The time at which a mistake is noticed is the most important difference."],
  ["m", "What does `ABC.register(SomeClass)` do?", ["Copies methods","Instantiates","Makes SomeClass a virtual subclass for isinstance/issubclass without inheritance or checks","Validates methods"], 2, "No enforcement of abstract methods."],
  ["m", "Which ABC lets you implement `__getitem__` and `__len__` and get many methods free?", ["abc.ABC","typing.Protocol","object","collections.abc.Sequence"], 3, "Mixin methods: __contains__, __iter__, index, count…"],
  ["m", "What does `__subclasshook__` enable?", ["Metaclasses","Pickling","Custom isinstance/issubclass logic, e.g. structural checks in ABCs like Iterable","Ordering"], 2, "`Iterable` looks for `__iter__` in this way, without inheritance."],
  ["m", "Can abstract methods have an implementation?", ["No","Only static","Only in Protocols","Yes; subclasses can call it via super()"], 3, "Useful as a default building block."],
  ["m", "Abstract property syntax?", ["@abstractproperty only","@property above @abstractmethod","@abstractmethod above @property","Not possible"], 1, "@property must be outermost."],
  ["m", "When is a Protocol preferable to an ABC?", ["When you want runtime enforcement","When implementers should not need to import or inherit your base (structural typing)","Never","For performance"], 1, "Great for third-party types and fakes."],
  ["m", "When is an ABC preferable?", ["For structural typing","When you want enforced implementation at instantiation, shared default methods, and explicit registration","Never","For dataclasses"], 1, "Nominal typing with behaviour."],
  ["m", "What does `isinstance([], collections.abc.Iterable)` return and why?", ["False","True: Iterable’s __subclasshook__ checks for __iter__","Error","True only because list inherits Iterable"], 1, "list is registered/structurally checked."],
  ["m", "An object has only `__getitem__`. What is true?", ["`for` fails, `isinstance(x, Iterable)` is True","`for` works, `isinstance(x, Iterable)` is False","Both work","Both fail"], 1, "`for` still knows the old way by index. Only `iter(x)` gives a reliable answer."],
  ["m", "Which is a downside of runtime_checkable protocols?", ["Slow at import","isinstance checks only attribute presence, not signatures; can be slow and give false positives","They cannot be used statically","None"], 1, "`read = 1` passes the check as well. Use it for friendly messages only."],
  ["m", "`class Problem(Exception, ABC)` has an abstract method that nobody fills in. What does `Problem()` do?", ["TypeError, as with every ABC","The class statement fails","It creates the object: `Exception` has its own `__new__`, which does not check","It returns None"], 2, "The check sits in `object.__new__`. The same holds for children of `dict` and `list`."],
  ["m", "What does `typing.Protocol` with attributes (e.g. `name: str`) require from implementers?", ["Nothing","An attribute named name of compatible type","A method name()","Inheritance"], 1, "Protocols can declare attributes."],
  ["m", "What error appears for `Base()` when Base(ABC) has an abstract method?", ["NotImplementedError","TypeError: Can’t instantiate abstract class","AttributeError","ValueError"], 1, "Abstract methods listed in the message."],
  ["m", "`def add_tags(tags: Iterable[str])` is called as `add_tags(\"rock\")`. What happens?", ["The type checker reports an error","TypeError at run time","One tag \"rock\" is added","Four tags: r, o, c, k"], 3, "A `str` is itself an iterable of texts. Check for `str` where that is a danger."],
  ["m", "An ABC demands the abstract property `title`. The subclass only sets `self.title = \"FM4\"` in `__init__`. What happens?", ["It works","Warning only","TypeError at the creation: the class itself has no `title`","The title is None"], 2, "The check takes place before `__init__`. A class attribute or an own property fills the gap."],
  ["o", `from abc import ABC, abstractmethod
class Shape(ABC):
    @abstractmethod
    def area(self): ...
class Sq(Shape):
    def __init__(self, s): self.s = s
    def area(self): return self.s ** 2
try:
    Shape()
except TypeError:
    print("abstract", end=" ")
print(Sq(3).area(), end=" ")`, ["9","abstract","abstract 9","None 9"], 2, "Cannot instantiate the ABC."],
  ["o", `from abc import ABC, abstractmethod
class Base(ABC):
    @abstractmethod
    def run(self): ...
class Half(Base):
    pass
print("defined", end=" ")
try:
    Half()
except TypeError:
    print("instantiation fails", end=" ")`, ["TypeError","instantiation fails","defined","defined instantiation fails"], 3, "Definition succeeds; instantiation fails."],
  ["o", `from typing import Protocol, runtime_checkable
@runtime_checkable
class Closeable(Protocol):
    def close(self) -> None: ...
class File:
    def close(self): pass
class Nope: pass
print(isinstance(File(), Closeable), isinstance(Nope(), Closeable))`, ["False False","True True","True False","TypeError"], 2, "It looks for the name `close`, without any inheritance."],
  ["o", `from collections.abc import Iterable, Sized
class Box:
    def __iter__(self): return iter([1])
    def __len__(self): return 1
print(isinstance(Box(), Iterable), isinstance(Box(), Sized), issubclass(Box, Iterable))`, ["False False False","True False True","TypeError","True True True"], 3, "Structural subclass hooks."],
  ["o", `from abc import ABC
class Plugin(ABC): pass
class Thirdparty: pass
Plugin.register(Thirdparty)
print(isinstance(Thirdparty(), Plugin), Plugin in Thirdparty.__mro__)`, ["True False","True True","False False","TypeError"], 0, "Virtual subclass: not in the MRO."],
  ["o", `from collections.abc import Sequence
class Line(Sequence):
    def __init__(self, *pts): self.pts = pts
    def __getitem__(self, i): return self.pts[i]
    def __len__(self): return len(self.pts)
l = Line(3, 1, 3)
print(list(l), 1 in l, l.index(1), l.count(3), list(reversed(l)))`, ["[3, 1, 3] True 1 2 [3, 1, 3]","TypeError","[3, 1, 3] False 1 2 [3, 1, 3]","[3, 1, 3] True 0 2 [3, 1, 3]"], 0, "Mixin methods for free."],
  ["o", `from abc import ABC, abstractmethod
class Job(ABC):
    @abstractmethod
    def run(self, n): ...
class A(Job):
    def run(self): return "no n"
class B:
    @abstractmethod
    def run(self, n): ...
print(A().run(), type(B()).__name__)`, ["no n B","TypeError","None B","no n None"], 0, "Only the name is checked, and without ABC as the parent nothing at all."],
  ["o", `from abc import ABC, abstractmethod
class Repo(ABC):
    @abstractmethod
    def get(self, id):
        return "default for " + str(id)
class Cached(Repo):
    def get(self, id):
        return "cached " + super().get(id)
print(Cached().get(7))`, ["cached default for 7","TypeError","cached None","default for 7"], 0, "Abstract methods may have reusable bodies."],
  ["o", `from abc import ABC, abstractmethod
class Named(ABC):
    @property
    @abstractmethod
    def name(self): ...
class User(Named):
    @property
    def name(self): return "ada"
print(User().name, Named.__abstractmethods__)`, ["ada frozenset({'name'})","ada set()","TypeError","ada {'name'}"], 0, "The property of the subclass fills the abstract one; the base keeps its list of names."],
  ["o", `from collections.abc import Iterable
def spread(values: Iterable[int]):
    return max(values), len(list(values))
print(spread([3, 1, 2]), spread(x for x in (3, 1, 2)))`, ["(3, 3) (3, 0)","(3, 3) (3, 3)","(3, 2) (3, 2)","TypeError"], 0, "A generator is used up by `max`. Make a list first if you need two passes."],
  ["o", `from typing import Protocol
class P(Protocol):
    def f(self) -> int: ...
try:
    isinstance(1, P)
except TypeError:
    print("needs @runtime_checkable")`, ["needs @runtime_checkable","False","True","AttributeError"], 0, "Plain protocols reject isinstance."],
  ["o", `from collections.abc import MutableMapping
class LowerKeys(MutableMapping):
    def __init__(self): self._d = {}
    def __getitem__(self, k): return self._d[k.lower()]
    def __setitem__(self, k, v): self._d[k.lower()] = v
    def __delitem__(self, k): del self._d[k.lower()]
    def __iter__(self): return iter(self._d)
    def __len__(self): return len(self._d)
m = LowerKeys()
m.update({"A": 1}); m.setdefault("B", 2)
print(dict(m), m.get("a"), "b" in m, m.pop("A"))`, ["{'a': 1, 'b': 2} 1 True 1","{'A': 1, 'B': 2} None False 1","TypeError","{'a': 1, 'b': 2} None True 1"], 0, "update/setdefault/get/pop via mixins."],
  ["t", "Compare ABCs and Protocols: nominal vs structural typing.", "ABCs are nominal: a class is a subtype if it inherits from the ABC (or is registered). They can enforce implementation at instantiation (`@abstractmethod`), provide shared default methods (mixins), and support runtime isinstance checks. Protocols are structural: any class with matching methods and attributes is compatible, checked by static type checkers; implementers need not know the protocol exists. With `@runtime_checkable` they support isinstance, but only checking attribute presence. Use ABCs for frameworks where implementers subclass you and you want enforcement and shared behaviour; use Protocols to describe what your code needs from collaborators (especially third-party types and test fakes)."],
  ["t", "What does @abstractmethod actually check, and when?", "ABCMeta computes `__abstractmethods__` at class creation: the names decorated with @abstractmethod in the class and inherited ones not overridden by concrete implementations. `object.__new__` refuses to instantiate a class whose `__abstractmethods__` is non-empty, raising TypeError listing them. It only checks that a name is overridden by something non-abstract, not its signature or behaviour. Errors appear at instantiation, not at class definition, so tests should instantiate each implementation."],
  ["t", "How do collections.abc classes help you build custom containers?", "They define the container protocols (Iterable, Sized, Container, Sequence, MutableSequence, Mapping, MutableMapping, Set…) and provide mixin methods: implement the few abstract methods (e.g. for MutableMapping: getitem, setitem, delitem, iter, len) and you get the rest (get, pop, update, setdefault, keys/items/values views, equality) consistently implemented on top. They also make isinstance checks work (`isinstance(x, Mapping)`) and document the contract. This is safer than subclassing dict, whose C methods bypass your overrides."],
  ["t", "What is duck typing and what are its risks?", "Duck typing means using an object according to the operations it supports rather than its declared type: any object with `read()` can be used as a file-like source. It makes Python code flexible and easy to test with fakes. Risks: errors appear late (AttributeError deep in execution), similar method names with different semantics can be confused, and readers cannot see the expected interface. Protocols plus a type checker restore documentation and early error detection while keeping structural flexibility."],
  ["t", "What does ABC.register do, and why is it risky?", "`MyABC.register(Cls)` declares Cls a “virtual subclass”: isinstance and issubclass return True, but Cls does not inherit any methods, does not appear in the MRO, and abstract methods are not checked. It is used to make built-in or third-party types participate in an ABC (tuple is registered as a Sequence). Risk: it is a promise without verification; if Cls lacks required methods, code trusting isinstance fails later. Prefer structural `__subclasshook__` checks or Protocols where possible."],
  ["t", "How would you design a storage interface for an application with multiple backends?", "Define the operations the application needs (get, put, delete, list) as a Protocol (for structural typing of fakes and third-party adapters) or an ABC (if you want shared helpers and enforced implementation). Keep it small and focused (ISP), use domain types in signatures, specify error behaviour (raise NotFound, not backend-specific errors) and async-ness consistently. Implement backends (S3Storage, LocalStorage, InMemoryStorage) and a shared contract test suite run against each implementation to guarantee substitutability (LSP)."],
  ["t", "Why can runtime_checkable isinstance checks be misleading?", "They only verify that the required attribute names exist on the object; they do not check method signatures, return types or semantics. An object with an unrelated `close` attribute (even a non-callable in some versions) passes `isinstance(x, Closeable)`. The checks can also be slow because they inspect attributes each time. Use them for coarse dispatch at boundaries, not as a validation of correctness; rely on static type checking for real guarantees."],
  ["t", "How do you write abstract properties and abstract classmethods?", "Stack decorators with @abstractmethod innermost: `@property` then `@abstractmethod` for abstract properties; `@classmethod` then `@abstractmethod` for abstract classmethods; `@staticmethod` then `@abstractmethod` similarly. Subclasses provide concrete versions with the same decorator type. The old `abstractproperty` and `abstractclassmethod` helpers are deprecated aliases. Abstract properties are useful for requiring subclasses to declare metadata (`name`, `content_type`)."],
  ["t", "How do Protocols make testing easier?", "Production code declares dependencies by protocol (`def __init__(self, clock: Clock, repo: OrderRepo)`), so tests can pass lightweight fakes (classes with the same methods) without inheriting from production base classes or using mocks. The type checker verifies that the fake matches the protocol, catching drift when the protocol changes. This encourages small interfaces (only what the consumer uses) and avoids patching imports."],
  ["t", "When should you not introduce an interface (ABC or Protocol)?", "When there is only one implementation and no realistic second one (including test fakes), when the code is a small script, or when a plain function parameter (a callable) expresses the dependency more simply. Premature interfaces add indirection and maintenance cost. Introduce one when you need substitutability: multiple backends, test fakes for slow dependencies, plugin points for third parties, or decoupling layers that change independently."],
  ["c", "An abstract notifier hierarchy", "Write ABC `Notifier` with abstract method `send(to, msg)` and a concrete template method `notify_all(users, msg)` that calls `send` for each user and returns the number sent. Implement `EmailNotifier` (records `(to, msg)` in `self.outbox`). `Notifier()` must not be instantiable; a subclass missing `send` must fail at instantiation.", `class Notifier:
    def notify_all(self, users, msg):
        for u in users:
            self.send(u, msg)

class EmailNotifier(Notifier):
    def __init__(self):
        self.outbox = []`, `e = EmailNotifier()
assert e.notify_all(["a", "b"], "hi") == 2 and e.outbox == [("a", "hi"), ("b", "hi")]
for cls in (Notifier, type("Half", (Notifier,), {})):
    try:
        cls(); raise AssertionError("must be abstract")
    except TypeError:
        pass`, `from abc import ABC, abstractmethod

class Notifier(ABC):
    @abstractmethod
    def send(self, to, msg): ...
    def notify_all(self, users, msg):
        count = 0
        for u in users:
            self.send(u, msg)
            count += 1
        return count

class EmailNotifier(Notifier):
    def __init__(self):
        self.outbox = []
    def send(self, to, msg):
        self.outbox.append((to, msg))`],
  ["c", "A MutableMapping with TTL-free counts", "Implement `CountingDict(MutableMapping)` that stores items in an internal dict and counts how many times each key was **read** (`reads` dict). All Mapping/MutableMapping methods (get, update, pop, items, in) must work via the ABC mixins.", `class CountingDict(dict):
    def __init__(self):
        super().__init__()
        self.reads = {}`, `from collections.abc import MutableMapping
d = CountingDict()
d.update(a=1, b=2)
assert d["a"] == 1 and d.get("a") == 1 and d.get("zz") is None
assert d.reads["a"] == 2 and "b" in d and sorted(d.items()) == [("a", 1), ("b", 2)]
assert d.pop("b") == 2 and len(d) == 1
assert isinstance(d, MutableMapping) and not isinstance(d, dict)`, `from collections.abc import MutableMapping

class CountingDict(MutableMapping):
    def __init__(self):
        self._d = {}
        self.reads = {}
    def __getitem__(self, k):
        value = self._d[k]
        self.reads[k] = self.reads.get(k, 0) + 1
        return value
    def __setitem__(self, k, v):
        self._d[k] = v
    def __delitem__(self, k):
        del self._d[k]
    def __iter__(self):
        return iter(self._d)
    def __len__(self):
        return len(self._d)`],
  ["c", "Protocol-based dependency", "Define a `@runtime_checkable` Protocol `Clock` with method `now() -> float`, and write `make_token(user, clock, ttl=60)` returning `{\"user\", \"expires\"}` (expires = now + ttl). It must raise `TypeError` if `clock` does not satisfy the protocol. Provide `FixedClock(t)` for tests.", `def make_token(user, clock, ttl=60):
    import time
    return {"user": user, "expires": time.time() + ttl}`, `assert make_token("ada", FixedClock(100.0)) == {"user": "ada", "expires": 160.0}
assert make_token("bo", FixedClock(0), ttl=5)["expires"] == 5
assert isinstance(FixedClock(1), Clock)
try:
    make_token("x", object()); raise AssertionError
except TypeError:
    pass`, `from typing import Protocol, runtime_checkable

@runtime_checkable
class Clock(Protocol):
    def now(self) -> float: ...

class FixedClock:
    def __init__(self, t):
        self.t = t
    def now(self):
        return self.t

def make_token(user, clock, ttl=60):
    if not isinstance(clock, Clock):
        raise TypeError("clock must provide now()")
    return {"user": user, "expires": clock.now() + ttl}`],
],
/* == end abc-protocols == */
/* == operator-overloading == */
'operator-overloading': [
  ["m", "How is `a + b` resolved?", ["b.__add__(a)","operator.add only","a.__iadd__(b)","a.__add__(b); if NotImplemented, b.__radd__(a); else TypeError"], 3, "Reflected operands as fallback."],
  ["m", "When does Python try `b.__radd__(a)` FIRST?", ["Never","Always","For ints only","When type(b) is a subclass of type(a) and overrides __radd__"], 3, "Subclasses get priority."],
  ["m", "What should an operator method return for unsupported types?", ["False","None","raise TypeError immediately","NotImplemented"], 3, "Lets the other operand try."],
  ["m", "What does `x += y` try first?", ["__add__","__radd__","__iadd__ (in-place), falling back to __add__ + rebinding","nothing"], 2, "Mutable types implement __iadd__."],
  ["m", "Which method defines truthiness?", ["__true__","__nonzero__ only","__eq__","__bool__ (falls back to __len__)"], 3, "Objects are truthy by default."],
  ["m", "A class has no `__format__` of its own. What does `f\"{obj:>8}\"` do?", ["Aligns `str(obj)` to the right","Ignores the 8","Raises a TypeError: unsupported format string","Aligns `repr(obj)`"], 2, "`object.__format__` accepts only an empty specification. `f\"{obj!s:>8}\"` works."],
  ["m", "What does `__index__` do?", ["Indexing support","Ordering","Allows an object to be used as an integer index (lists, slices, bin(), range)","Hashing"], 2, "NumPy ints implement it."],
  ["m", "`User.age > 18` returns a condition object without `__bool__`. What does `18 < User.age < 30` give?", ["A condition with both limits","TypeError","True","Only the condition `User.age < 30`"], 3, "The chain is `(18 < age) and (age < 30)`. An object without `__bool__` is true, so `and` returns the right one."],
  ["m", "`__iadd__` changes the list inside and has no `return`. What is `d` after `d += other`?", ["The changed object","The old object","`None`","A new object"], 2, "`+=` always assigns what `__iadd__` returns. So `return self`."],
  ["m", "`__matmul__` implements which operator?", ["*","**","@","//"], 2, "Matrix multiplication (PEP 465)."],
  ["m", "What does `sum([Span(45), Span(70)])` need if `Span.__add__` accepts only `Span`?", ["Nothing further","`__iadd__`","`__radd__` that accepts 0, or a starting value: `sum(spans, Span(0))`","`__sum__`"], 2, "`sum` begins with the number 0, so the first step is `0 + Span(45)`."],
  ["m", "If `a < b` returns NotImplemented on both sides, Python…", ["returns False","compares ids","returns None","raises TypeError"], 3, "Ordering has no identity fallback (equality does)."],
  ["m", "What do reflected comparison methods look like?", ["__rlt__","a < b falls back to b.__gt__(a)","__rcmp__","none"], 1, "Comparisons are mirrored."],
  ["m", "Implementing `__eq__` without `__hash__` makes instances…", ["hashable by id","unhashable","hashable by value","immutable"], 1, "Python sets `__hash__ = None` in this class. Write a fitting `__hash__` too."],
  ["m", "Which method controls `len(obj)`?", ["__size__","__len__ (must return a non-negative int)","__count__","__length__"], 1, "Very large values may raise OverflowError."],
  ["m", "What is `__format__` for?", ["repr","Custom format specs in f-strings/format()","Pickling","Logging"], 1, "f\"{money:.2f}\" calls __format__."],
  ["m", "Which is a good principle for operator overloading?", ["Overload everything","Only where the meaning is obvious and conventional (vectors, money, paths)","Never","Use for side effects"], 1, "Surprising operators hurt readability."],
  ["m", "pathlib’s `/` operator is implemented with…", ["__div__","__truediv__ (and __rtruediv__)","__floordiv__","__path__"], 1, "`Path(\"a\") / \"b\"` and also `\"a\" / Path(\"b\")`, by the reflected method."],
  ["m", "`@total_ordering` is used on a class with `__lt__` but without `__eq__`. What is `Span(45) <= Span(45)`?", ["True","False: “less, or equal”, and equality is by identity","TypeError","NotImplemented"], 1, "`__eq__` has to be written as well, or the result is silently wrong."],
  ["m", "Why return a new object from __add__ rather than mutating self?", ["Speed","a + b must not change a; mutation belongs in __iadd__","Required by Python","Memory"], 1, "Nobody expects that `a + b` changes `a`; other names may refer to the same object."],
  ["o", `class V:
    def __init__(self, x, y): self.x, self.y = x, y
    def __add__(self, o):
        if not isinstance(o, V): return NotImplemented
        return V(self.x + o.x, self.y + o.y)
    def __mul__(self, k): return V(self.x * k, self.y * k)
    __rmul__ = __mul__
    def __repr__(self): return f"V({self.x}, {self.y})"
print(V(1, 2) + V(3, 4), V(1, 2) * 3, 2 * V(1, 1))`, ["V(4, 6) V(3, 6) TypeError","V(4, 6) V(1, 2, 1, 2, 1, 2) V(2, 2)","V(4, 6) V(3, 6) V(2, 2)","TypeError"], 2, "__rmul__ handles 2 * v."],
  ["o", `class Cond:
    def __init__(self, t): self.t = t
    def __and__(self, o): return Cond(self.t + " AND " + o.t)
class Col:
    def __gt__(self, v): return Cond(f"age > {v}")
    def __lt__(self, v): return Cond(f"age < {v}")
age = Col()
print(((age > 18) & (age < 30)).t, "|", ((age > 18) and (age < 30)).t)`, ["age > 18 AND age < 30 | age > 18 AND age < 30","age > 18 AND age < 30 | age > 18","TypeError","age > 18 AND age < 30 | age < 30"], 3, "`and` cannot be overloaded; the left condition counts as true and is dropped."],
  ["o", `class Money:
    def __init__(self, c): self.c = c
    def __add__(self, o): return Money(self.c + (o.c if isinstance(o, Money) else o))
    def __radd__(self, o): return self + o
    def __repr__(self): return f"Money({self.c})"
print(sum([Money(1), Money(2)]), 5 + Money(1))`, ["TypeError","3 6","Money(3) Money(6)","Money(3) TypeError"], 2, "sum starts with 0, needing __radd__."],
  ["o", `class Box:
    def __init__(self, items): self.items = items
    def __len__(self): return len(self.items)
print(bool(Box([])), bool(Box([1])), "yes" if Box([]) else "no")`, ["True True yes","False False no","TypeError","False True no"], 3, "__len__ drives truthiness."],
  ["o", `class Grid:
    def __getitem__(self, key):
        r, c = key
        return f"r{r}c{c}"
g = Grid()
print(g[1, 2], g[0, 0])`, ["r1c2 r0c0","TypeError","r(1, 2) r0c0","None None"], 0, "`g[1, 2]` hands over one tuple, and the method takes it apart."],
  ["o", `class S:
    def __getitem__(self, i):
        return i
s = S()
print(s[2], s[1:5:2], type(s[::]).__name__)`, ["2 slice(1, 5, 2) slice","2 [1, 3] list","2 (1, 5, 2) tuple","TypeError"], 0, "Slices arrive as slice objects."],
  ["o", `class L(list):
    def __iadd__(self, other):
        print("iadd", end=" ")
        return super().__iadd__(other)
a = L([1]); b = a
a += [2]
print(a, a is b, end=" ")`, ["iadd [1, 2] True","[1, 2] False","iadd [1, 2] False","[1] True"], 0, "In-place keeps identity."],
  ["o", `class Adder:
    def __init__(self, n): self.n = n
    def __call__(self, x): return x + self.n
add5 = Adder(5)
print(add5(10), callable(add5), list(map(add5, [1, 2])))`, ["15 True [6, 7]","15 False [6, 7]","TypeError","10 True [1, 2]"], 0, "The object is called like a function and keeps its setting in `n`."],
  ["o", `from functools import total_ordering
@total_ordering
class Ver:
    def __init__(self, s): self.t = tuple(map(int, s.split(".")))
    def __eq__(self, o): return self.t == o.t
    def __lt__(self, o): return self.t < o.t
    def __repr__(self): return ".".join(map(str, self.t))
print(max(Ver("1.10"), Ver("1.9")), Ver("2.0") >= Ver("2.0"), sorted([Ver("1.2"), Ver("1.10"), Ver("1.1")]))`, ["1.10 True [1.1, 1.2, 1.10]","1.9 True [1.1, 1.10, 1.2]","TypeError","1.10 False [1.1, 1.2, 1.10]"], 0, "Semantic version ordering."],
  ["o", `class Temp:
    def __init__(self, c): self.c = c
    def __format__(self, spec):
        if spec.endswith("F"):
            return format(self.c * 9 / 5 + 32, spec[:-1]) + "°F"
        return format(self.c, spec) + "°C"
t = Temp(21.456)
print(f"{t:.1f}", f"{t:.0fF}")`, ["21.5°C 71°F","21.456°C 70.6208°F","TypeError","21.5 71"], 0, "Custom format specs."],
  ["o", `class A:
    def __eq__(self, o): return "A says equal"
class B(A):
    def __eq__(self, o): return "B says equal"
print(A() == B(), B() == A())`, ["B says equal B says equal","A says equal B says equal","A says equal A says equal","False False"], 0, "Reflected subclass method gets priority."],
  ["o", `class Span:
    def __init__(self, m): self.m = m
    def __add__(self, o): return "span"
class Interval(Span):
    def __radd__(self, o): return "interval"
class Other:
    def __radd__(self, o): return "other"
print(Span(1) + Interval(2), Span(1) + Other())`, ["interval span","span span","span other","interval other"], 0, "Only a subclass on the right is asked first. `Other` is not one, so `Span.__add__` answers."],
  ["t", "Explain how Python dispatches binary operators, including NotImplemented and reflected methods.", "For `a + b`, Python calls `type(a).__add__(a, b)`. If it is missing or returns NotImplemented, Python calls `type(b).__radd__(b, a)`. If that also returns NotImplemented (or is missing), TypeError is raised. Exception: if type(b) is a subclass of type(a) and provides a different `__radd__`, the reflected method is tried first, so subclasses can override behaviour with base instances. Returning NotImplemented (not raising TypeError, not returning False) is what lets the other operand participate; `sum()` relies on `__radd__` because it starts from 0."],
  ["t", "What is the difference between __add__, __radd__ and __iadd__?", "`__add__` handles `a + b` and must return a new object without modifying a. `__radd__` handles `b + a` when b does not know how to add a (reflected). `__iadd__` handles `a += b`, may mutate a in place and must return the result (usually self); if absent, Python falls back to `a = a + b`. Mutable containers implement `__iadd__` for efficiency (list extends in place, keeping identity, which affects aliases), immutable types leave it out so += creates a new object."],
  ["t", "Which dunder methods make a class behave like a container?", "`__len__` (len, truthiness), `__getitem__` (indexing and slicing, legacy iteration), `__setitem__` and `__delitem__` (mutation), `__iter__` (iteration), `__contains__` (efficient `in`), `__reversed__` (reversed()), plus `__missing__` for dict subclasses. Inheriting from collections.abc.Sequence or MutableMapping fills in the rest consistently. Handle slices (`isinstance(key, slice)`) and negative indexes, raise IndexError/KeyError with the conventional semantics, and keep `__len__` consistent with iteration."],
  ["t", "When is operator overloading appropriate, and when is it harmful?", "Appropriate when the operator’s meaning is obvious and mathematically or conventionally established: vector arithmetic, Money addition with currency checks, matrix @, Path / for joining, set operations | & -, comparisons of versions or dates, ORM query expressions (where the domain expects it). Harmful when the meaning is surprising (using + to send a message, << to add to a database), when operators have side effects or are expensive, or when equality and hashing semantics are inconsistent. Unclear operators make code look simple while hiding behaviour; prefer named methods then."],
  ["t", "How should equality and ordering interact for a custom class?", "Equality (`__eq__`) should be an equivalence relation consistent with `__hash__` (equal objects hash equally; mutable objects should not be hashable by value). Ordering methods should form a consistent total (or partial) order compatible with equality: if a == b then neither a < b nor b < a. Use `functools.total_ordering` or `@dataclass(order=True)` to derive consistent methods, return NotImplemented for foreign types, and be careful mixing types (comparing Money in different currencies should raise or return NotImplemented, not silently compare amounts)."],
  ["t", "What are __bool__ and __len__ for truthiness, and what pitfalls exist?", "Truth testing calls `__bool__` if defined (must return a bool), otherwise `__len__` (zero means False), otherwise the object is truthy. Containers are falsy when empty, numbers when zero. Pitfalls: `if obj:` used to mean “is not None” fails for empty containers or zero values; objects like NumPy arrays and pandas Series raise on truthiness because it is ambiguous; ORM querysets may execute queries to evaluate length. Write `if obj is not None:` when that is what you mean."],
  ["t", "How do you implement a class supporting slicing that returns the same type?", "In `__getitem__`, check `isinstance(index, slice)`: compute the sliced underlying data (`self._items[index]`) and return `type(self)(sliced)` so subclasses get their own type; for integers, return the element (supporting negative indexes via the underlying list or `operator.index`). Raise TypeError for unsupported key types. Optionally use `index.indices(len(self))` to normalise start/stop/step for custom storage."],
  ["t", "What is __call__ useful for, compared with closures?", "Instances with `__call__` act as stateful functions: they hold configuration and state as attributes, can have extra methods (reset, stats), clear reprs, and can be inspected and pickled more easily than closures. Examples: class-based decorators, callable strategies, memoizers, model objects in ML libraries (`model(x)`). Closures are lighter for small cases; callable classes win when the state is rich or must be introspected."],
  ["t", "Explain __format__, __str__ and __repr__ and how f-strings choose among them.", "`f\"{x}\"` calls `format(x, \"\")`, which calls `type(x).__format__(x, \"\")`; object.__format__ with an empty spec returns `str(x)`, which calls `__str__` (falling back to `__repr__`). `f\"{x!r}\"` uses repr, `f\"{x!s}\"` uses str. A non-empty spec (`f\"{x:.2f}\"`) is passed to `__format__`, which a class can implement to support custom mini-languages (dates use strftime-like specs). Implement `__repr__` always, `__str__` for user-facing text, and `__format__` when formatting options make sense."],
  ["t", "How do ORMs and libraries like NumPy use operator overloading to build expressions?", "Instead of computing a value, overloaded operators return expression objects: `User.age > 18` returns a SQL condition object, `(a + b) * 2` on NumPy arrays computes elementwise, and in libraries like SymPy or Polars builds lazy expression trees evaluated later. `__eq__` returning a non-bool object is what makes `Column == value` produce a filter. This is powerful but has pitfalls: such objects cannot be used in plain if statements (ambiguous truth value), `in` on lists behaves oddly, and `==` cannot be used for identity checks of these objects."],
  ["c", "A Vector type with full operator support", "Write immutable `Vector(*components)` supporting `+`/`-` with another Vector of the same length (ValueError otherwise; NotImplemented for non-Vectors), scalar `*` on both sides, `abs()` (Euclidean length), `==`, hashing, `len`, indexing, iteration, truthiness (False only for all-zero), `@` (dot product), and repr `Vector(1, 2)`.", `class Vector:
    def __init__(self, *components):
        self.c = list(components)`, `v, w = Vector(3, 4), Vector(1, 2)
assert v + w == Vector(4, 6) and v - w == Vector(2, 2)
assert v * 2 == Vector(6, 8) and 2 * v == Vector(6, 8)
assert abs(v) == 5.0 and v @ w == 11 and len(v) == 2 and v[1] == 4 and list(v) == [3, 4]
assert not Vector(0, 0) and bool(v) and repr(v) == "Vector(3, 4)" and len({v, Vector(3, 4)}) == 1
try:
    v + Vector(1, 2, 3); raise AssertionError
except ValueError:
    pass
try:
    v + 1; raise AssertionError
except TypeError:
    pass`, `import math

class Vector:
    def __init__(self, *components):
        self._c = tuple(components)
    def __repr__(self):
        return f"Vector({', '.join(map(repr, self._c))})"
    def __len__(self):
        return len(self._c)
    def __getitem__(self, i):
        return self._c[i]
    def __iter__(self):
        return iter(self._c)
    def __eq__(self, other):
        return isinstance(other, Vector) and self._c == other._c
    def __hash__(self):
        return hash(self._c)
    def __bool__(self):
        return any(self._c)
    def __abs__(self):
        return math.hypot(*self._c)
    def _check(self, other):
        if not isinstance(other, Vector):
            return False
        if len(other) != len(self):
            raise ValueError("dimension mismatch")
        return True
    def __add__(self, other):
        if not self._check(other):
            return NotImplemented
        return Vector(*(a + b for a, b in zip(self, other)))
    def __sub__(self, other):
        if not self._check(other):
            return NotImplemented
        return Vector(*(a - b for a, b in zip(self, other)))
    def __mul__(self, k):
        if not isinstance(k, (int, float)):
            return NotImplemented
        return Vector(*(a * k for a in self))
    __rmul__ = __mul__
    def __matmul__(self, other):
        if not self._check(other):
            return NotImplemented
        return sum(a * b for a, b in zip(self, other))`],
  ["c", "Money with safe arithmetic", "Write `Money(amount, currency)` (Decimal amounts) supporting `+` and `-` between same-currency Money (different currencies raise ValueError), `sum()` of a list of Money (hint: `__radd__` with 0), comparison `<` within a currency (TypeError across currencies), and `f\"{m}\"` → `\"INR 10.50\"` (two decimals).", `from decimal import Decimal

class Money:
    def __init__(self, amount, currency):
        self.amount, self.currency = amount, currency
    def __add__(self, other):
        return Money(self.amount + other.amount, self.currency)`, `from decimal import Decimal
a, b = Money("10.5", "INR"), Money("2", "INR")
assert (a + b).amount == Decimal("12.5") and (a - b).amount == Decimal("8.5")
assert sum([a, b, b]).amount == Decimal("14.5")
assert b < a and f"{a}" == "INR 10.50"
for bad in (lambda: a + Money(1, "USD"), ):
    try:
        bad(); raise AssertionError
    except ValueError:
        pass
try:
    a < Money(1, "USD"); raise AssertionError
except TypeError:
    pass`, `from decimal import Decimal

class Money:
    def __init__(self, amount, currency):
        self.amount, self.currency = Decimal(str(amount)), currency
    def _same(self, other):
        if not isinstance(other, Money):
            return False
        if other.currency != self.currency:
            raise ValueError("currency mismatch")
        return True
    def __add__(self, other):
        if not self._same(other):
            return NotImplemented
        return Money(self.amount + other.amount, self.currency)
    def __radd__(self, other):
        if other == 0:
            return self
        return self.__add__(other)
    def __sub__(self, other):
        if not self._same(other):
            return NotImplemented
        return Money(self.amount - other.amount, self.currency)
    def __lt__(self, other):
        if not isinstance(other, Money) or other.currency != self.currency:
            raise TypeError("cannot compare different currencies")
        return self.amount < other.amount
    def __eq__(self, other):
        return isinstance(other, Money) and (self.amount, self.currency) == (other.amount, other.currency)
    def __hash__(self):
        return hash((self.amount, self.currency))
    def __str__(self):
        return f"{self.currency} {self.amount:.2f}"`],
  ["c", "A matrix with @ and indexing", "Write `Matrix(rows)` (list of lists) supporting `m[i, j]` read and write, `@` with another Matrix (ValueError on shape mismatch), `==`, `.shape` property, and `.T` (transpose) property. `__repr__` should be `Matrix([[1, 2], [3, 4]])`.", `class Matrix:
    def __init__(self, rows):
        self.rows = rows`, `m = Matrix([[1, 2], [3, 4]])
n = Matrix([[5], [6]])
assert (m @ n) == Matrix([[17], [39]]) and m.shape == (2, 2) and n.shape == (2, 1)
assert m.T == Matrix([[1, 3], [2, 4]]) and m[1, 0] == 3
m[0, 0] = 9
assert m[0, 0] == 9 and repr(m) == "Matrix([[9, 2], [3, 4]])"
try:
    n @ n; raise AssertionError
except ValueError:
    pass`, `class Matrix:
    def __init__(self, rows):
        self.rows = [list(r) for r in rows]
    @property
    def shape(self):
        return (len(self.rows), len(self.rows[0]) if self.rows else 0)
    @property
    def T(self):
        return Matrix([list(col) for col in zip(*self.rows)])
    def __getitem__(self, key):
        i, j = key
        return self.rows[i][j]
    def __setitem__(self, key, value):
        i, j = key
        self.rows[i][j] = value
    def __matmul__(self, other):
        if not isinstance(other, Matrix):
            return NotImplemented
        if self.shape[1] != other.shape[0]:
            raise ValueError("shape mismatch")
        cols = list(zip(*other.rows))
        return Matrix([[sum(a * b for a, b in zip(row, col)) for col in cols] for row in self.rows])
    def __eq__(self, other):
        return isinstance(other, Matrix) and self.rows == other.rows
    def __repr__(self):
        return f"Matrix({self.rows})"`],
],
/* == end operator-overloading == */
};
