export default {
/* == encapsulation-properties == */
'encapsulation-properties': [
  ["m", "`ida._seats = -2` from another module. What happens?", ["AttributeError: protected","The interpreter warns","It creates a second attribute","It works; the underscore is a convention that only linters and readers enforce"], 3, "`_x` means internal: no promise, no lock."],
  ["m", "What does `__x` (two leading underscores) do inside a class?", ["Makes it truly private","Makes it a dunder","Nothing","Triggers name mangling to _ClassName__x to avoid subclass clashes"], 3, "Not a security feature."],
  ["m", "`getattr(boat, \"__log\")` raises AttributeError although the class sets `self.__log`. Why?", ["getattr cannot read attributes that begin with an underscore","`__log` is deleted after `__init__`","The compiler renamed the attribute to `_Boat__log`, but it does not rewrite strings","It has to be called on the class"], 2, "Mangling happens with names in the source text of the class body only."],
  ["m", "What does `@property` give you?", ["A static field","A cache","A classmethod","Attribute-style access backed by a method (getter), with optional setter/deleter"], 3, "Keeps the public API simple."],
  ["m", "The getter is called `seats`, the function below `@seats.setter` is called `set_seats`. What follows?", ["Nothing special","SyntaxError","`boat.seats = 5` fails: the property with the setter is now called `set_seats`","Both names have a setter"], 2, "`@seats.setter` returns a new property, and it is bound to the name of the function."],
  ["m", "Assigning to a property without a setter raises…", ["Nothing","TypeError","AttributeError","ValueError"], 2, "The message says it: property 'x' of 'C' object has no setter."],
  ["m", "Why should properties stay cheap?", ["Python rule","They cannot call functions","They are cached","Callers assume attribute access is fast and side-effect free"], 3, "Use methods for expensive work."],
  ["m", "Where is the value behind a property usually stored?", ["In the property","In the class","In a “private” instance attribute like self._x","Globally"], 2, "Storing to self.x inside the setter would recurse."],
  ["m", "Inside the setter, writing `self.x = value` (same name as the property) causes…", ["Normal storage","AttributeError","Nothing","Infinite recursion"], 3, "It calls the setter again."],
  ["m", "A subclass overrides only the getter with a new `@property def seats`. What about the setter of the base class?", ["It is inherited","It is called first","It is gone: the new property has only a getter","Python refuses the class"], 2, "Use `@Base.seats.getter`, or let the property call a method that the subclass overrides."],
  ["m", "Validation in a property setter ensures…", ["Faster code","Thread safety","Immutability","Invariants hold on every assignment, including after construction"], 3, "Call the setter in __init__ too."],
  ["m", "A booking has the rule `start < end`. Moving 10–12 to 14–16 fails at `b.start = 14`. What is the clean solution?", ["Remove the check","Always set `end` first","One operation `move(14, 16)` or a frozen `Period` that is exchanged as a whole","Two underscores"], 2, "A rule over several fields cannot be guarded by single setters."],
  ["m", "How do you make an attribute read-only after creation?", ["Name it _x","Expose it via a property without a setter (or a frozen dataclass)","Use __x","Use a constant"], 1, "Underscores alone do not prevent writes."],
  ["m", "Which is true about `@functools.cached_property` vs `@property`?", ["Same","cached_property computes once per instance and stores the result; property runs every access","property caches","cached_property has setters"], 1, "cached_property can be invalidated with del."],
  ["m", "What does `__all__` in a module control?", ["Private names","What `from module import *` exports (documents the public API)","Imports","Name mangling"], 1, "Underscore names are excluded by default."],
  ["m", "Where does name mangling NOT apply?", ["Inside class bodies","Names with two leading AND two trailing underscores (dunders)","Methods","Attributes"], 1, "__init__ is not mangled."],
  ["m", "Inside the property `free` stands a typing error, `self.takn`. What does `hasattr(boat, \"free\")` answer?", ["True","False, because reading raises an AttributeError","It raises a NameError","None"], 1, "The question executes the property. `e.name` shows the name that is really missing."],
  ["m", "Can properties be defined on the class level for class attributes?", ["Yes, @property works on classes directly","Not with @property; it works on instances (use a metaclass property for classes)","Only static","Only with slots"], 1, "Class-level properties need a metaclass (classmethod chaining was removed)."],
  ["m", "What is the risk of exposing a mutable internal list via a property getter?", ["None","Callers can mutate the internal state, bypassing invariants","Slower access","Recursion"], 1, "Return a copy or tuple."],
  ["m", "What is a good reason to use name mangling (__x)?", ["Security","Avoiding accidental attribute clashes in classes designed for subclassing (mixins)","Speed","Always"], 1, "Rarely needed otherwise."],
  ["o", `class C:
    def __init__(self):
        self.__secret = 1
        self._internal = 2
c = C()
print(c._internal, c._C__secret, hasattr(c, "__secret"))`, ["2 1 True","AttributeError","2 1 False","2 AttributeError False"], 2, "Name mangling renames __secret."],
  ["o", `class Temp:
    def __init__(self, c): self.celsius = c
    @property
    def celsius(self): return self._c
    @celsius.setter
    def celsius(self, v):
        if v < -273.15: raise ValueError("too cold")
        self._c = v
t = Temp(20)
t.celsius = 25
try:
    Temp(-300)
except ValueError as e:
    print(t.celsius, e)`, ["20 too cold","25","ValueError","25 too cold"], 3, "__init__ uses the setter, so validation applies."],
  ["o", `class Rect:
    def __init__(self, w, h): self.w, self.h = w, h
    @property
    def area(self): return self.w * self.h
r = Rect(2, 3)
r.w = 10
print(r.area, end=" ")
try:
    r.area = 5
except AttributeError:
    print("read-only", end=" ")`, ["6 read-only","30","30 read-only","5"], 2, "Computed and read-only."],
  ["o", `class A:
    def __init__(self): self.__x = "A"
    def a_x(self): return self.__x
class B(A):
    def __init__(self):
        super().__init__()
        self.__x = "B"
    def b_x(self): return self.__x
b = B()
print(b.a_x(), b.b_x(), sorted(k for k in vars(b)))`, ["B B ['__x']","A A ['_A__x']","B B ['_B__x']","A B ['_A__x', '_B__x']"], 3, "Mangling keeps both attributes separate."],
  ["o", `from functools import cached_property
class Report:
    runs = 0
    @cached_property
    def data(self):
        Report.runs += 1
        return [1, 2]
r = Report()
r.data; r.data
del r.data
r.data
print(Report.runs)`, ["2","1","3","AttributeError"], 0, "del invalidates the cache."],
  ["o", `class Team:
    def __init__(self): self._members = ["a"]
    @property
    def members(self): return tuple(self._members)
t = Team()
m = t.members
try:
    m.append("x")
except AttributeError:
    print("immutable view", t.members)`, ["immutable view ('a',)","['a', 'x']","immutable view ['a']","AttributeError"], 0, "Returning a tuple protects internal state."],
  ["o", `class Loop:
    @property
    def x(self): return self._x
    @x.setter
    def x(self, v):
        self.calls += 1
        if self.calls == 3:
            raise RuntimeError("setter loop")
        self.x = v
    calls = 0
try:
    Loop().x = 1
except RuntimeError as exc:
    print(exc)`, ["setter loop","1","AttributeError","None"], 0, "The setter calls itself."],
  ["o", `class A:
    def __init__(self): self.x = 1
    @property
    def x(self): return self._x
    @x.setter
    def x(self, v): self._x = v
class B(A):
    @property
    def x(self): return 99
try:
    print(B().x)
except AttributeError:
    print("no setter")`, ["no setter","99","1","RecursionError"], 0, "The new property in B has no setter, so the assignment in the inherited `__init__` fails."],
  ["o", `class Account:
    def __init__(self): self._balance = 0
    @property
    def balance(self): return self._balance
    def deposit(self, amt):
        if amt <= 0: raise ValueError
        self._balance += amt
a = Account()
a.deposit(50)
a._balance = -999
print(a.balance)`, ["-999","50","ValueError","0"], 0, "Conventions do not prevent determined access."],
  ["o", `class C:
    @property
    def v(self):
        print("computing", end=" ")
        return 1
c = C()
print(hasattr(c, "v"), end=" ")`, ["computing True","True","False","computing False"], 0, "hasattr executes the property."],
  ["o", `class C:
    def __init__(self): self._x = 1
    @property
    def x(self): return self._x
    @x.deleter
    def x(self):
        print("deleting", end=" ")
        del self._x
c = C()
del c.x
print(hasattr(c, "_x"), end=" ")`, ["deleting False","False","deleting True","AttributeError"], 0, "`del c.x` calls the function under `@x.deleter`."],
  ["o", `class Celsius:
    def __init__(self, c): self.c = c
    @property
    def f(self): return self.c * 9 / 5 + 32
    @f.setter
    def f(self, value): self.c = (value - 32) * 5 / 9
t = Celsius(100)
t.f = 32
print(t.c, t.f)`, ["0.0 32.0","100 212.0","32 32","TypeError"], 0, "The setter for Fahrenheit changes the one stored field, Celsius."],
  ["t", "Explain Python’s approach to encapsulation compared with Java’s private/protected.", "Python has no enforced access control. Conventions communicate intent: a single underscore marks internal API (users may touch it at their own risk), double underscores trigger name mangling to avoid accidental clashes in subclasses, and `__all__` documents a module’s public names. The philosophy is “we are all consenting adults”. Invariants are protected by design rather than by keywords: properties with validation, read-only properties, immutable value objects, returning copies of internal collections, and clear public methods for state changes. Linters and code review enforce the conventions."],
  ["t", "When should a plain attribute become a property?", "Start with a plain public attribute. Convert it to a property when you need validation on assignment (non-negative balance), derived values that must stay consistent (area from width and height), lazy computation, backward compatibility after renaming or changing storage, or read-only exposure. Because the access syntax is unchanged, callers do not need to change. Keep properties fast and side-effect free; if the operation is expensive, performs I/O or can fail in surprising ways, use an explicit method."],
  ["t", "What is name mangling, how does it work, and when is it useful?", "Inside a class body, any identifier of the form `__name` (at least two leading underscores, at most one trailing) is rewritten by the compiler to `_ClassName__name`. This happens for attribute access via self and for names defined in the class. Its purpose is avoiding accidental name collisions between a base class and its subclasses (especially mixins designed to be combined with unknown classes), not security: the mangled attribute is still accessible. It also complicates debugging, pickling expectations and testing, so use it sparingly."],
  ["t", "How do you protect invariants of a class that exposes collections?", "Never hand out the internal mutable collection directly. Expose read-only views (`tuple(self._items)`, `types.MappingProxyType(self._data)`, frozensets), or iteration methods, and provide explicit mutating methods that validate changes (`add_member` checks capacity and duplicates). Copy collections passed into the constructor so callers cannot mutate them afterwards. Alternatively design the object to be immutable (frozen dataclass with tuple fields) and create new instances for changes."],
  ["t", "Compare property, cached_property and a regular method for derived data.", "`property` recomputes on every access: always fresh, best for cheap derivations from mutable state. `cached_property` computes once per instance and stores the value in the instance dict: best for expensive derivations of effectively immutable objects; invalidate with `del obj.attr`; not compatible with `__slots__` without a dict, and it no longer locks in 3.12 (concurrent first access may compute twice). A regular method signals cost or parameters (`report.render(format=\"pdf\")`) and is clearer when computation is expensive or may fail."],
  ["t", "Why should validation run in __init__ through the property setter?", "If `__init__` assigns to the private attribute directly (`self._age = age`), invalid values can enter at construction time and the invariant enforced by the setter only holds for later assignments. Assigning via the property (`self.age = age`) reuses the same validation for both paths, keeping one source of truth. Alternatively use a dataclass with `__post_init__` validation or a validated descriptor shared by many classes."],
  ["t", "How do frozen dataclasses provide encapsulation?", "`@dataclass(frozen=True)` generates `__setattr__` and `__delattr__` that raise FrozenInstanceError, so fields cannot be reassigned after construction, and it provides value-based equality and hashing. Validation in `__post_init__` (using `object.__setattr__` for normalisation) guarantees invariants hold for the object’s entire life. Combined with tuple/frozenset fields, the object is deeply immutable, safe to share between threads and use as dict keys, and modifications produce new objects via `dataclasses.replace`."],
  ["t", "What is the “uniform access principle” and how does Python support it?", "The principle says clients should not be able to tell whether a value is stored or computed: both are accessed with the same syntax. Python supports it with properties (and descriptors in general): `obj.total` can be a stored attribute today and a computed property tomorrow, with no change for callers. This is why Python discourages getter/setter methods: attribute syntax plus properties gives flexibility without boilerplate."],
  ["t", "What pitfalls exist with hasattr, getattr and properties?", "hasattr and getattr execute properties, so checking existence can trigger expensive computation, I/O or side effects. Since Python 3.2 hasattr only swallows AttributeError; other exceptions inside the property propagate. And if a property raises AttributeError internally (a bug accessing a missing inner attribute), hasattr returns False and `__getattr__` fallbacks may run, hiding the real error. Avoid raising AttributeError accidentally inside properties and do not use hasattr for control flow around expensive properties."],
  ["t", "Design a class for a bank account with proper encapsulation.", "Keep the balance in a “private” attribute (`_balance`, using Decimal), expose it via a read-only `balance` property, and change it only through methods that enforce business rules: `deposit(amount)` requires amount > 0; `withdraw(amount)` requires amount > 0 and sufficient funds (raising a domain exception like InsufficientFunds); `transfer_to(other, amount)` composes them atomically. Record transactions in an internal list exposed as a tuple. Add a clear `__repr__` without sensitive data, and consider thread safety (a lock around balance changes) if shared."],
  ["c", "Validated temperature", "Write class `Thermostat(target)` with a `target` property validated to be a number between 5 and 30 (inclusive), raising `ValueError` otherwise (also in `__init__`), a read-only computed property `target_f` (Fahrenheit), and a `history` property returning a tuple of all accepted targets.", `class Thermostat:
    def __init__(self, target):
        self.target = target`, `t = Thermostat(20)
t.target = 22.5
assert t.target == 22.5 and t.history == (20, 22.5)
assert t.target_f == 72.5
for bad in (4, 31, "20"):
    try:
        t.target = bad; raise AssertionError("must reject " + repr(bad))
    except ValueError:
        pass
try:
    Thermostat(100); raise AssertionError
except ValueError:
    pass
try:
    t.target_f = 1; raise AssertionError
except AttributeError:
    pass
assert t.history == (20, 22.5)`, `class Thermostat:
    def __init__(self, target):
        self._history = []
        self.target = target
    @property
    def target(self):
        return self._target
    @target.setter
    def target(self, value):
        if not isinstance(value, (int, float)) or isinstance(value, bool) or not 5 <= value <= 30:
            raise ValueError("target must be a number between 5 and 30")
        self._target = value
        self._history.append(value)
    @property
    def target_f(self):
        return self._target * 9 / 5 + 32
    @property
    def history(self):
        return tuple(self._history)`],
  ["c", "Protect a collection", "Write `Team(name, capacity)` with `add(member)` (raise ValueError on duplicates or when full), `remove(member)`, a `members` property returning a tuple, and `len(team)`. Callers must not be able to bypass `add` through `members`.", `class Team:
    def __init__(self, name, capacity):
        self.name, self.capacity = name, capacity
        self.members = []
    def add(self, m):
        self.members.append(m)`, `t = Team("x", 2)
t.add("a"); t.add("b")
assert t.members == ("a", "b") and len(t) == 2
for call in (lambda: t.add("c"), lambda: Team("y", 3).add("a") or Team("y", 3)):
    pass
try:
    t.add("c"); raise AssertionError("full")
except ValueError:
    pass
t.remove("a")
try:
    t.add("b"); raise AssertionError("duplicate")
except ValueError:
    pass
try:
    t.members.append("z"); raise AssertionError("members must be immutable")
except AttributeError:
    pass`, `class Team:
    def __init__(self, name, capacity):
        self.name, self.capacity = name, capacity
        self._members = []
    @property
    def members(self):
        return tuple(self._members)
    def add(self, m):
        if m in self._members:
            raise ValueError("duplicate member " + repr(m))
        if len(self._members) >= self.capacity:
            raise ValueError("team is full")
        self._members.append(m)
    def remove(self, m):
        self._members.remove(m)
    def __len__(self):
        return len(self._members)`],
  ["c", "Lazy, invalidatable statistics", "Write `Series(values)` with methods `append(x)` and a `stats` property returning `{\"mean\", \"max\"}` computed lazily and cached until the next `append`. Track how many times stats were computed in `Series.computations`.", `class Series:
    computations = 0
    def __init__(self, values):
        self.values = list(values)
    def append(self, x):
        self.values.append(x)
    @property
    def stats(self):
        Series.computations += 1
        return {"mean": sum(self.values) / len(self.values), "max": max(self.values)}`, `Series.computations = 0
s = Series([1, 2, 3])
assert s.stats == {"mean": 2.0, "max": 3}
s.stats; s.stats
assert Series.computations == 1, Series.computations
s.append(10)
assert s.stats == {"mean": 4.0, "max": 10} and Series.computations == 2`, `class Series:
    computations = 0
    def __init__(self, values):
        self._values = list(values)
        self._stats = None
    def append(self, x):
        self._values.append(x)
        self._stats = None
    @property
    def stats(self):
        if self._stats is None:
            Series.computations += 1
            v = self._values
            self._stats = {"mean": sum(v) / len(v), "max": max(v)}
        return dict(self._stats)`],
],
/* == end encapsulation-properties == */
/* == classes-instances == */
'classes-instances': [
  ["m", "`ida.rent(2)` fails with “takes 1 positional argument but 2 were given”. The method is defined as `def rent(hours):`. What is the second argument?", ["The class","The return value","None","The boat itself: the dot hands it over as the first argument"], 3, "`ida.rent(2)` is `Boat.rent(ida, 2)`, so the `def` needs `self` first."],
  ["m", "When does the code in a class body run?", ["Each time an instance is created","When the first method is called","Once, from top to bottom, when the class statement is reached","Never, it is only a description"], 2, "So a list written there exists once, for all instances."],
  ["m", "`__init__` raises a ValueError. What does the caller have?", ["An object with empty attributes","None","No object, only the exception","The class"], 2, "The half-finished object is dropped. That is why checks belong there."],
  ["m", "What does a @classmethod receive as its first argument?", ["The instance","Nothing","The module","The class (cls), even when called on an instance or subclass"], 3, "Ideal for alternative constructors."],
  ["m", "A method reads the class attribute `HARBOUR` simply as `HARBOUR`. What happens?", ["It works","It gets None","SyntaxError","NameError: the class body is not a scope for its methods"], 3, "Write `self.HARBOUR` or `Boat.HARBOUR`. Methods see local, module and built-in names."],
  ["m", "Best use of @classmethod?", ["Accessing instance data","Private helpers","Properties","Alternative constructors like from_json that respect subclasses"], 3, "cls(...) builds the right subclass."],
  ["m", "Mutable class attribute `items = []` shared by instances leads to…", ["each instance having its own list","an error","all instances sharing one list","copy-on-write"], 2, "Initialise per-instance state in __init__."],
  ["m", "What does `__repr__` aim to return?", ["A user-friendly message","The class name only","JSON","An unambiguous developer representation, ideally valid code to recreate the object"], 3, "__str__ is for users; repr falls back for str."],
  ["m", "If only `__repr__` is defined, what does `str(obj)` use?", ["object.__str__ address","An error","__repr__","The class name"], 2, "object.__str__ calls __repr__."],
  ["m", "What does `__new__` return?", ["None","The new instance (or any object)","The class","A bool"], 1, "If it is an instance of cls, `__init__` is called on it, otherwise not."],
  ["m", "When is overriding `__new__` typically needed?", ["Always","Immutable subclasses (int, str, tuple), instance caching, singletons, factories","For properties","For methods"], 1, "Immutable values must be set at creation."],
  ["m", "What does `type(self).__name__` give inside a method of a subclass instance?", ["The base class name","The actual subclass name","object","type"], 1, "Use it for reprs that work for subclasses."],
  ["m", "What is `obj.__class__`?", ["A copy of the class","The object’s class (same as type(obj))","The metaclass","A string"], 1, "Usually identical to type(obj)."],
  ["m", "Which is the Pythonic way to define a simple data-holding class?", ["A class with getters/setters","@dataclass","A dict always","A metaclass"], 1, "Generated __init__/__repr__/__eq__."],
  ["m", "Which of these is a function in disguise?", ["A class that guards an account balance","A class for a database connection","An abstract base class with three implementations","A class with `__init__` and one method, used as `Price(hours).calculate()`"], 3, "No state between calls and no rules to guard: `price(hours)` says the same."],
  ["m", "`ida.seat = 5` is a typing error for `seats`. What does Python do?", ["AttributeError","It changes `seats`","It creates a new attribute `seat`, silently","It warns at run time"], 2, "Ordinary instances take every name. A type checker finds it, or `__slots__` forbids it."],
  ["m", "A class caches its objects in `__new__` and also has an `__init__`. What happens at the second `Colour(\"red\")`?", ["`__init__` is skipped, since the object exists","A second object is created","The old object comes back, and `__init__` runs on it again","RecursionError"], 2, "`type.__call__` runs `__init__` whenever an instance of the class is returned. State is set back."],
  ["m", "What does `isinstance(x, (int, float))` check?", ["x is both","x is an instance of int or float (including subclasses)","x is a tuple","Exact type"], 1, "Tuples of types are allowed."],
  ["m", "Why prefer isinstance over `type(x) == C`?", ["Faster","It respects inheritance and ABCs","It is required","No reason"], 1, "Liskov substitution."],
  ["m", "What is an instance method’s `__self__` attribute (on the bound method)?", ["The class","The instance it is bound to","None","The function"], 1, "__func__ is the function."],
  ["o", `class Dog:
    species = "canis"
    def __init__(self, name):
        self.name = name
a, b = Dog("a"), Dog("b")
Dog.species = "lupus"
b.species = "own"
print(a.species, b.species, Dog.species)`, ["canis own lupus","lupus lupus lupus","lupus own lupus","canis canis canis"], 2, "a reads the class attribute; b has its own."],
  ["o", `class Bag:
    items = []
    def add(self, x):
        self.items.append(x)
a, b = Bag(), Bag()
a.add(1); b.add(2)
print(a.items, Bag.items is b.items)`, ["[1] False","[1] True","[2] True","[1, 2] True"], 3, "Shared mutable class attribute."],
  ["o", `class P:
    def __init__(self, x): self.x = x
    @classmethod
    def origin(cls): return cls(0)
class Q(P): pass
print(type(Q.origin()).__name__, P.origin().x)`, ["P 0","Q None","Q 0","TypeError"], 2, "cls is the class it was called on."],
  ["o", `class C:
    count = 0
    def hit(self):
        self.count += 1
a = C()
a.hit(); a.hit()
print(a.count, C.count, vars(C()))`, ["2 2 {}","1 0 {'count': 0}","2 0 {'count': 2}","2 0 {}"], 3, "Read from the class, written into the instance: the common value stays 0."],
  ["o", `class A:
    def __repr__(self): return "A()"
print(str(A()), repr(A()), [A()])`, ["A() A() [A()]","<A object> A() [A()]","A() A() [<A>]","None"], 0, "str falls back to repr; containers use repr."],
  ["o", `class A:
    def __str__(self): return "friendly"
    def __repr__(self): return "A()"
a = A()
print(a, [a], f"{a!r}")`, ["friendly [A()] A()","A() [A()] A()","friendly [friendly] friendly","friendly [A()] friendly"], 0, "print uses str; lists use repr."],
  ["o", `class Up(str):
    def __new__(cls, value):
        return super().__new__(cls, value.upper())
u = Up("hi")
print(u, isinstance(u, str), type(u).__name__)`, ["HI True Up","hi True Up","HI True str","TypeError"], 0, "Immutable subclass customised in __new__."],
  ["o", `class C:
    def __new__(cls):
        print("new", end=" ")
        return super().__new__(cls)
    def __init__(self):
        print("init", end=" ")
C()`, ["new init","init new","init","new"], 0, "__new__ then __init__."],
  ["o", `class C:
    def __new__(cls):
        return 42
    def __init__(self):
        print("init")
print(C())`, ["42","init 42","init","TypeError"], 0, "__init__ skipped when __new__ returns a non-instance."],
  ["o", `class Counter:
    count = 0
    def __init__(self):
        Counter.count += 1
for _ in range(3): Counter()
print(Counter.count)`, ["3","0","1","AttributeError"], 0, "The count is written through the class, so all instances share it."],
  ["o", `class Boat:
    def __init__(self, name):
        if not name:
            raise ValueError("no name")
        self.name = name
    def __repr__(self):
        return f"{type(self).__name__}({self.name!r})"
class Canoe(Boat): pass
print([Boat("a"), Canoe("b")])`, ["[Boat('a'), Canoe('b')]","[Boat('a'), Boat('b')]","[Boat(a), Canoe(b)]","[a, b]"], 0, "`type(self).__name__` shows the real class, `!r` the quotes."],
  ["o", `class Temp:
    def __init__(self, c): self.c = c
    @classmethod
    def from_f(cls, f): return cls((f - 32) * 5 / 9)
print(round(Temp.from_f(212).c), round(Temp.from_f(32).c))`, ["100 0","212 32","0 100","TypeError"], 0, "The classmethod converts first and then goes through `__init__`."],
  ["t", "Explain the difference between class attributes and instance attributes, including the mutable class attribute trap.", "Class attributes live in the class `__dict__` and are shared by all instances; instance attributes live in each instance’s `__dict__`. Reading `obj.x` checks the instance first (for non-descriptors), then the class. Assigning `obj.x = v` always writes to the instance, shadowing the class attribute for that instance only. The trap: a mutable class attribute such as `items = []` is shared; `self.items.append(x)` mutates the single shared list, so every instance sees every item. Per-instance state must be created in `__init__` (`self.items = []`). Class attributes are right for constants, defaults and shared counters (updated through the class)."],
  ["t", "Compare instance methods, classmethods and staticmethods with use cases.", "Instance methods take `self` and operate on instance state; they are the default. Classmethods take `cls` and are used for alternative constructors (`from_json`, `from_row`) that must build the correct subclass, and for operations on class-level state (registries, counters). Staticmethods take neither: a function grouped in the class namespace because it belongs conceptually (validation helpers, pure utilities). If a staticmethod does not need the class at all, consider a module-level function; if it needs the class, make it a classmethod."],
  ["t", "What is the difference between __new__ and __init__?", "`__new__(cls, ...)` is a static method that creates and returns the instance (calling `super().__new__(cls)`); `__init__(self, ...)` initialises the already-created instance and must return None. `Cls(...)` calls `type(Cls).__call__`, which runs `__new__` then, if the result is an instance of Cls, `__init__` with the same arguments. Override `__new__` for immutable types (subclasses of int, str, tuple must set their value at creation), instance caching or interning, singletons, and factories returning subclasses. For everything else use `__init__`."],
  ["t", "What makes a good __repr__ and how is it different from __str__?", "`__repr__` is for developers: unambiguous, ideally `ClassName(field=value, ...)` that could recreate the object, used in the REPL, logs, debuggers and inside containers. `__str__` is for end users (print, f-strings) and defaults to `__repr__`. Use `type(self).__name__` so subclasses show their own name, repr nested values with `!r`, keep it cheap and side-effect free, and avoid leaking secrets (passwords, tokens) since reprs end up in logs. Dataclasses generate a good repr automatically."],
  ["t", "How does Python create an instance when you call a class?", "Calling `Cls(args)` invokes the metaclass `__call__` (type.__call__ by default), which calls `Cls.__new__(Cls, args)` to allocate the object, then, if the returned object is an instance of Cls, calls `obj.__init__(args)`, and finally returns the object. This is why `__init__` cannot return a value, why returning a different type from `__new__` skips `__init__`, and why metaclasses can intercept instantiation (singletons, validation after init) by overriding `__call__`."],
  ["t", "When should you use a class versus functions and data structures?", "Use a class when data and the behaviour that maintains its invariants belong together (an Account whose balance cannot go negative), when you need multiple instances with independent state, polymorphism through a common interface, or lifecycle management (connections). Use plain functions for stateless transformations and dicts/dataclasses/NamedTuples for simple records. A class with only `__init__` and one method is often a function in disguise; a module of functions operating on the same dict is often a class in disguise."],
  ["t", "Explain alternative constructors and why they should be classmethods.", "Alternative constructors build instances from other representations: `Date.fromisoformat(s)`, `dict.fromkeys(keys)`, `User.from_row(row)`. As classmethods they receive `cls`, so `cls(...)` constructs whichever class they were called on, letting subclasses inherit them correctly (`AdminUser.from_row(row)` returns an AdminUser). A staticmethod hard-coding the class name would always return the base class. Keep `__init__` simple and canonical, and put parsing/conversion logic in named classmethods."],
  ["t", "What is the role of `self` and why is it explicit in Python?", "`self` is the instance passed as the first argument to methods; method binding (function.__get__) inserts it automatically when you call `obj.method()`. Python makes it explicit (“explicit is better than implicit”): attribute access on the instance is always visibly `self.x`, distinguishing instance attributes from locals and globals, and methods are ordinary functions that can be called as `Cls.method(obj)`, passed around, or decorated. The name self is a convention, not a keyword."],
  ["t", "How do you count instances of a class correctly (including subclasses)?", "Increment a counter on the class explicitly, not via self: `type(self).created += 1` counts per concrete class (initialise `created = 0` per subclass, e.g. in `__init_subclass__`), while `Base.created += 1` counts all instances in one counter. `self.created += 1` would create an instance attribute and never update the class. For thread safety guard with a lock; to count only live instances, use a WeakSet of instances instead of an integer."],
  ["t", "What problems do getters and setters cause in Python, and what is the alternative?", "Java-style `get_x()/set_x()` methods add boilerplate and make call sites noisy, with no benefit in Python because attribute access can be intercepted later: start with a plain public attribute, and if you later need validation or computation, convert it to a `@property` without changing any caller code (`obj.x` stays `obj.x`). This keeps APIs simple and preserves the option to add logic. Use explicit methods when an operation is expensive or has side effects, so it does not masquerade as cheap attribute access."],
  ["c", "A well-behaved Money class", "Write `Money(amount, currency)` storing `amount` as `Decimal`, with `__repr__` `Money(\"10.50\", \"INR\")` style output (use the subclass name via type(self)), `__eq__` by value (other types → NotImplemented), `__hash__` consistent with eq, and a classmethod `parse(\"10.50 INR\")`.", `from decimal import Decimal

class Money:
    def __init__(self, amount, currency):
        self.amount = amount
        self.currency = currency`, `from decimal import Decimal
m = Money("10.50", "INR")
assert m.amount == Decimal("10.50") and repr(m) == "Money('10.50', 'INR')", repr(m)
assert Money.parse("10.50 INR") == m and len({m, Money("10.5", "INR")}) == 1
assert m != Money("10.50", "USD") and (m == "x") is False
class Price(Money): pass
assert repr(Price.parse("1 USD")) == "Price('1', 'USD')" and type(Price.parse("1 USD")) is Price`, `from decimal import Decimal

class Money:
    def __init__(self, amount, currency):
        self.amount = Decimal(str(amount))
        self.currency = currency
    @classmethod
    def parse(cls, text):
        amount, currency = text.split()
        return cls(amount, currency)
    def __repr__(self):
        return f"{type(self).__name__}({str(self.amount)!r}, {self.currency!r})"
    def __eq__(self, other):
        if not isinstance(other, Money):
            return NotImplemented
        return (self.amount, self.currency) == (other.amount, other.currency)
    def __hash__(self):
        return hash((self.amount, self.currency))`],
  ["c", "Per-instance state", "Fix `Playlist` so each playlist has its own songs, `add` returns self (for chaining), `len(p)` works, and `Playlist.created` counts how many playlists were made.", `class Playlist:
    songs = []
    created = 0
    def __init__(self, name):
        self.name = name
        self.created += 1
    def add(self, song):
        self.songs.append(song)`, `Playlist.created = 0
a, b = Playlist("a"), Playlist("b")
a.add("x").add("y"); b.add("z")
assert a.songs == ["x", "y"] and b.songs == ["z"]
assert len(a) == 2 and Playlist.created == 2`, `class Playlist:
    created = 0
    def __init__(self, name):
        self.name = name
        self.songs = []
        type(self).created += 1
    def add(self, song):
        self.songs.append(song)
        return self
    def __len__(self):
        return len(self.songs)`],
  ["c", "Interned instances with __new__", "Write class `Color` whose instances are interned by lower-cased name: `Color(\"Red\") is Color(\"red\")`. Store `name` lower-cased. `__init__` must not reset anything on repeated construction.", `class Color:
    def __init__(self, name):
        self.name = name.lower()`, `a, b = Color("Red"), Color("red")
assert a is b and a.name == "red"
assert Color("blue") is not a
a.extra = 1
assert Color("RED").extra == 1`, `class Color:
    _cache = {}
    def __new__(cls, name):
        key = name.lower()
        obj = cls._cache.get(key)
        if obj is None:
            obj = super().__new__(cls)
            obj.name = key
            cls._cache[key] = obj
        return obj`],
],
/* == end classes-instances == */
/* == inheritance-mro == */
'inheritance-mro': [
  ["m", "`Boat.rent` contains `self.check()`. A `Sailing` object with its own `check` is rented. Which one runs?", ["`Boat.check`, because the call stands in Boat","Both, one after the other","None: the call is ambiguous","`Sailing.check`, because the class of the object decides"], 3, "The search always begins at `type(self)`, also for calls in the base class."],
  ["m", "What does `super()` return?", ["The parent class","The instance","The metaclass","A proxy that resolves attributes starting after the current class in the instance’s MRO"], 3, "Not simply the parent."],
  ["m", "Which algorithm computes the MRO?", ["DFS","BFS","C3 linearisation","Alphabetical"], 2, "Preserves local precedence and monotonicity."],
  ["m", "For `class D(B, C)` with B and C both inheriting A, the MRO is…", ["D, B, A, C, object","D, C, B, A, object","D, A, B, C, object","D, B, C, A, object"], 3, "A comes after both B and C."],
  ["m", "What is cooperative multiple inheritance?", ["Each class calls the parent by name","Using composition","Each method calls super() so every class in the MRO runs once","Avoiding __init__"], 2, "Requires consistent signatures (**kwargs)."],
  ["m", "Why call `super().__init__(**kwargs)` in mixins?", ["Style","Speed","Required by Python","So remaining keyword arguments reach the next class in the MRO"], 3, "Each class consumes its own kwargs."],
  ["m", "What happens if a class in a cooperative chain does not call super()?", ["Nothing","Error","Classes after it in the MRO are skipped","Infinite loop"], 2, "The chain breaks there: everything behind it in the MRO is skipped, without a message."],
  ["m", "What is a mixin?", ["A base class representing an entity","A metaclass","A decorator","A small class providing one reusable capability, combined via multiple inheritance"], 3, "E.g. JSONMixin, ReprMixin."],
  ["m", "Where do mixins usually appear in the base list?", ["Last","Anywhere","Before the main base class (left), so their methods take precedence","Only once"], 2, "class View(LoginRequiredMixin, TemplateView)."],
  ["m", "`Sailing` defines its own `__init__` without `super()`. What is true?", ["`Boat.__init__` runs automatically before it","`Boat.__init__` runs automatically after it","`Boat.__init__` does not run, and `name` is missing later","Python refuses the class"], 2, "`__init__` is an ordinary method. Call `super().__init__(…)` yourself."],
  ["m", "What error appears when C3 cannot linearise the bases?", ["RecursionError","TypeError: Cannot create a consistent method resolution order","ValueError","AttributeError"], 1, "Conflicting base orders."],
  ["m", "Zero-argument `super()` works because…", ["Magic globals","The compiler provides __class__ (a cell) and the first argument","It inspects the stack","It reads self.__class__"], 1, "Using self.__class__ would break with subclasses."],
  ["m", "Why is `super(self.__class__, self)` a bug?", ["Slower","In a subclass it points back to the same class, causing infinite recursion","Deprecated syntax","Not a bug"], 1, "Use super() or super(ThisClass, self)."],
  ["m", "What does `@typing.override` (3.12) do?", ["It makes the method faster","It raises at run time if nothing is overridden","Nothing at run time; the type checker reports a method that overrides nothing","It calls `super()` automatically"], 2, "It finds the case in which somebody renamed the method in the base class."],
  ["m", "Liskov substitution principle says…", ["Subclasses must add methods","Code using a base type must work with any subtype without surprises","Subclasses must be smaller","No inheritance"], 1, "Do not strengthen preconditions or weaken postconditions."],
  ["m", "A classic LSP violation:", ["A Dog subclass of Animal","A mixin","An ABC","Square subclass of Rectangle whose set_width also changes height"], 3, "Breaks expectations of Rectangle users."],
  ["m", "`class LoggedBoat(Boat, LogMixin)`. `LogMixin.rent` wraps with `super().rent()`, `Boat.rent` does not call `super()`. What happens at `rent()`?", ["It is logged and rented","Only `Boat.rent` runs, the mixin is never asked","TypeError","RecursionError"], 1, "The mixin has to stand on the left, so that it comes first in the MRO."],
  ["m", "`Cls.__subclasses__()` returns…", ["All descendants","Direct subclasses currently alive","Bases","Mixins"], 1, "Weak references; only direct ones."],
  ["m", "A base class method `add_all` calls `self.add`. A subclass counts in both. What is this called, and what is the result?", ["Polymorphism; correct","The fragile base class problem; everything is counted twice","Liskov violation; TypeError","Name mangling; the counter is hidden"], 1, "The subclass depends on which method calls which, an inner detail of its parent."],
  ["m", "Can you inherit from built-ins like dict?", ["No","Yes, but overridden methods are not used by other built-in methods (use collections.UserDict for consistent overriding)","Only list","Only with __slots__"], 1, "dict.update does not call your __setitem__."],
  ["o", `class A:
    def hi(self): return "A"
class B(A):
    def hi(self): return "B>" + super().hi()
class C(A):
    def hi(self): return "C>" + super().hi()
class D(B, C):
    def hi(self): return "D>" + super().hi()
print(D().hi())`, ["D>B>A","D>C>B>A","D>B>C>A","D>B>A>C>A"], 2, "super follows the MRO."],
  ["o", `class A: pass
class B(A): pass
class C(A): pass
class D(B, C): pass
print([k.__name__ for k in D.__mro__])`, ["['D', 'B', 'A', 'C', 'object']","['D', 'C', 'B', 'A', 'object']","['D', 'A', 'B', 'C', 'object']","['D', 'B', 'C', 'A', 'object']"], 3, "C3 puts the common base A after both B and C."],
  ["o", `class Base:
    def __init__(self, **kw):
        print("Base", kw, end=" ")
class Named(Base):
    def __init__(self, name, **kw):
        print("Named", name, end=" ")
        super().__init__(**kw)
class Aged(Base):
    def __init__(self, age, **kw):
        print("Aged", age, end=" ")
        super().__init__(**kw)
class Person(Named, Aged): pass
Person(name="ada", age=36)`, ["Named ada Base {}","Aged 36 Named ada Base {}","Named ada Aged 36 Base {}","TypeError"], 2, "Each class takes its own keyword and passes the rest on along the MRO."],
  ["o", `class A:
    def __init__(self): print("A")
class B(A):
    def __init__(self): print("B")
B()`, ["A B","B A","A","B"], 3, "No super call: A.__init__ does not run."],
  ["o", `class X: pass
class Y: pass
class A(X, Y): pass
class B(Y, X): pass
try:
    class C(A, B): pass
except TypeError:
    print("inconsistent MRO")`, ["inconsistent MRO","","C","AttributeError"], 0, "Conflicting local orders."],
  ["o", `class Animal:
    def speak(self): return "..."
    def intro(self): return "I say " + self.speak()
class Dog(Animal):
    def speak(self): return "woof"
print(Dog().intro(), Animal().intro())`, ["I say woof I say ...","I say ... I say ...","I say woof I say woof","TypeError"], 0, "`self.speak()` in the base class finds the method of the real class."],
  ["o", `class Mine(dict):
    def __setitem__(self, k, v):
        super().__setitem__(k, v * 10)
d = Mine()
d["a"] = 1
d.update(b=2)
print(d)`, ["{'a': 10, 'b': 2}","{'a': 10, 'b': 20}","{'a': 1, 'b': 2}","TypeError"], 0, "dict.update bypasses the override."],
  ["o", `from collections import UserDict
class Mine(UserDict):
    def __setitem__(self, k, v):
        super().__setitem__(k, v * 10)
d = Mine()
d["a"] = 1
d.update(b=2)
print(d.data)`, ["{'a': 10, 'b': 20}","{'a': 10, 'b': 2}","{'a': 1, 'b': 2}","TypeError"], 0, "UserDict routes every way of writing through `__setitem__`."],
  ["o", `class Boat:
    def check(self): return ["hull"]
class Sailing(Boat):
    def check(self): return super().check() + ["mast"]
class Motor(Boat):
    def check(self): return super().check() + ["motor"]
class MotorSailer(Sailing, Motor): pass
print(MotorSailer().check())`, ["['hull', 'motor', 'mast']","['hull', 'mast', 'motor']","['hull', 'mast']","['hull', 'motor', 'hull', 'mast']"], 0, "Sailing calls the next one, Motor, and adds after it. So the mast comes last."],
  ["o", `class A:
    def who(self): return "A"
class B(A):
    def who(self): return "B"
b = B()
print(b.who(), A.who(b), super(B, b).who())`, ["B A A","B B B","A A A","B A B"], 0, "Explicitly calling the base implementation."],
  ["o", `class A:
    def go(self): return ["A"]
class B(A):
    def go(self): return ["B"]
class C(A):
    def go(self): return ["C"] + super().go()
class D(B, C):
    def go(self): return ["D"] + super().go()
print(D().go())`, ["['D', 'B']","['D', 'B', 'C', 'A']","['D', 'B', 'A']","['D', 'C', 'A']"], 0, "B does not call super(), so the chain breaks there. C and A are skipped."],
  ["o", `class Shape:
    def area(self): raise NotImplementedError
class Sq(Shape):
    def __init__(self, s): self.s = s
    def area(self): return self.s ** 2
shapes = [Sq(2), Sq(3)]
print(sum(s.area() for s in shapes), end=" ")
try:
    Shape().area()
except NotImplementedError:
    print("abstract", end=" ")`, ["13 abstract","13","abstract","5 abstract"], 0, "Each shape brings its own `area`; the base class only raises."],
  ["t", "Explain how super() works in multiple inheritance and why it is not “call my parent”.", "`super()` returns a proxy that looks up attributes in `type(self).__mro__`, starting after the class in which the method was defined. Which class comes next depends on the concrete class of the instance, not on the class where super() is written. In a diamond `D(B, C)`, `B.method` calling `super().method()` reaches `C.method` (not A) when self is a D. This enables cooperative multiple inheritance: if every class calls super(), each implementation in the MRO runs exactly once, in MRO order. Zero-argument super uses the compiler-provided `__class__` cell and the first argument."],
  ["t", "What is C3 linearisation and what guarantees does it provide?", "C3 computes a class’s MRO by merging the MROs of its bases and the list of bases, choosing at each step the first head that does not appear in the tail of any other list. The result guarantees: a class precedes its bases; the order of bases in each class statement is preserved (local precedence); and the order is monotonic (a class’s MRO is consistent with its bases’ MROs). If these constraints conflict (two classes listing the same bases in opposite orders), no linearisation exists and class creation fails with TypeError."],
  ["t", "How do you write cooperative __init__ methods for mixins?", "Each class’s `__init__` accepts its own parameters as keyword arguments plus `**kwargs`, uses its parameters, and calls `super().__init__(**kwargs)` to pass the rest along; the final class before object receives an empty kwargs. Callers construct with keywords only. This lets classes be combined in any order the MRO allows. Pitfalls: positional arguments break the scheme, forgetting to call super stops the chain, and object.__init__ rejects leftover keywords (which helps catch typos)."],
  ["t", "What is the Liskov substitution principle, and give a Python example of violating it.", "LSP: objects of a subtype must be usable wherever the base type is expected without breaking correctness: subtypes may not require more (strengthen preconditions), promise less (weaken postconditions), or violate base invariants. Violation: `class ReadOnlyList(list)` that raises on append breaks code expecting a list; `Square(Rectangle)` where setting width changes height breaks code that sets width then height; a subclass method that raises NotImplementedError for an inherited operation. Fix by redesigning the hierarchy (separate abstractions) or using composition."],
  ["t", "Why is subclassing built-ins like dict or list tricky?", "Built-in types are implemented in C and their methods often call each other internally without going through the Python-level overrides: overriding `__setitem__` on a dict subclass does not affect `update`, `setdefault` or the constructor; overriding `__getitem__` does not affect `get`. The result is inconsistent behaviour. `collections.UserDict`, `UserList` and `UserString` are pure-Python wrappers whose methods route through the overridable dunders, and `collections.abc.MutableMapping` lets you implement a small set of methods and get the rest consistently."],
  ["t", "When are mixins a good idea and what are their risks?", "Mixins package one orthogonal capability (serialisation, comparison, logging, permission checks) for reuse across unrelated classes, without a common “is-a” base: Django’s LoginRequiredMixin, socketserver’s ThreadingMixIn. Risks: hidden dependencies on attributes of the host class, name collisions between mixins, MRO surprises when combining many, and readers having to reconstruct behaviour from several files. Keep mixins small, stateless or cooperative (super calls), document requirements, and prefer composition when the capability needs its own state."],
  ["t", "What is the fragile base class problem?", "Subclasses depend on implementation details of their base class (which methods call which, internal state), so seemingly safe changes to the base break subclasses: a base method that starts calling an overridable method, a renamed internal attribute, a changed call order. Deep hierarchies amplify this coupling. Mitigations: favour composition, keep inheritance shallow, document which methods are designed for overriding (template method hooks), mark internals with underscores, and test subclasses against base changes."],
  ["t", "How do you call a specific ancestor’s implementation, and when is that appropriate?", "Call it explicitly: `Base.method(self, args)`. This bypasses the MRO and runs exactly that class’s version. It is appropriate in single inheritance when you deliberately want a particular implementation, or in non-cooperative hierarchies you do not control. In cooperative multiple inheritance it is usually wrong: explicitly calling a parent skips other classes in the MRO or calls a class twice (diamond problem). Prefer super() and design all classes to cooperate."],
  ["t", "Explain polymorphism in Python and how duck typing relates to inheritance.", "Polymorphism means code calls the same operation on different types and each type supplies its own behaviour (`shape.area()` for circles and squares). In Python it does not require a common base class: duck typing means any object with the right methods works (“if it walks like a duck…”), and Protocols formalise that for type checkers. Inheritance adds shared implementation and explicit is-a relationships (useful for ABCs enforcing interfaces), but polymorphism alone only needs a consistent interface."],
  ["t", "How would you refactor a deep inheritance hierarchy?", "Identify behaviour that varies independently (storage, formatting, notification) and extract it into separate collaborator objects injected into a slimmer class (composition, strategy pattern). Replace inheritance used only for code reuse with helper functions or mixins with clear contracts. Keep inheritance where there is a true is-a relationship with substitutability, typically one or two levels deep with abstract bases defining interfaces. Do it incrementally behind tests, and use Protocols to keep type checking during the transition."],
  ["c", "Cooperative mixins", "Make `Timestamped` and `Tagged` cooperative mixins for `Model(**kw)`: `Timestamped` takes `created` (default 0), `Tagged` takes `tags` (default empty tuple), `Model` takes `id`. `class Doc(Timestamped, Tagged, Model)` must accept all keywords; each class must call super. Unknown keywords must raise TypeError.", `class Model:
    def __init__(self, id):
        self.id = id
class Timestamped:
    def __init__(self, created=0):
        self.created = created
class Tagged:
    def __init__(self, tags=()):
        self.tags = tags
class Doc(Timestamped, Tagged, Model):
    pass`, `d = Doc(id=1, created=5, tags=("a",))
assert (d.id, d.created, d.tags) == (1, 5, ("a",))
e = Doc(id=2)
assert (e.created, e.tags) == (0, ())
try:
    Doc(id=3, colour="red"); raise AssertionError("unknown keyword must raise")
except TypeError:
    pass`, `class Model:
    def __init__(self, *, id, **kw):
        super().__init__(**kw)
        self.id = id
class Timestamped:
    def __init__(self, *, created=0, **kw):
        super().__init__(**kw)
        self.created = created
class Tagged:
    def __init__(self, *, tags=(), **kw):
        super().__init__(**kw)
        self.tags = tuple(tags)
class Doc(Timestamped, Tagged, Model):
    pass`],
  ["c", "A dict subclass that really lowercases keys", "Write `LowerDict` that stores all string keys lower-cased for every way of setting and getting (`d[k]`, `get`, `in`, `update`, constructor kwargs and mappings). Hint: subclass `collections.UserDict` or `MutableMapping`.", `class LowerDict(dict):
    def __setitem__(self, k, v):
        super().__setitem__(k.lower(), v)`, `d = LowerDict({"A": 1}, B=2)
d["C"] = 3
d.update({"D": 4})
assert dict(d) == {"a": 1, "b": 2, "c": 3, "d": 4}, dict(d)
assert d["A"] == 1 and d.get("B") == 2 and "C" in d and "x" not in d`, `from collections import UserDict

class LowerDict(UserDict):
    def __setitem__(self, k, v):
        super().__setitem__(k.lower() if isinstance(k, str) else k, v)
    def __getitem__(self, k):
        return super().__getitem__(k.lower() if isinstance(k, str) else k)
    def __contains__(self, k):
        return super().__contains__(k.lower() if isinstance(k, str) else k)
    def __delitem__(self, k):
        super().__delitem__(k.lower() if isinstance(k, str) else k)`],
  ["c", "Template method with hooks", "Write base `Exporter.export(rows)` that returns `header() + \"\\n\".join(format_row(r) for r in rows) + footer()` where `header`/`footer` default to empty strings and `format_row` must be implemented by subclasses (raise NotImplementedError in the base). Implement `CsvExporter` (header \"id,name\\n\", rows \"1,ada\") and `HtmlExporter` (header \"<ul>\\n\", rows \"<li>ada</li>\", footer \"\\n</ul>\").", `class Exporter:
    def export(self, rows):
        return ""
class CsvExporter(Exporter): pass
class HtmlExporter(Exporter): pass`, `rows = [{"id": 1, "name": "ada"}, {"id": 2, "name": "bo"}]
assert CsvExporter().export(rows) == "id,name\\n1,ada\\n2,bo"
assert HtmlExporter().export(rows) == "<ul>\\n<li>ada</li>\\n<li>bo</li>\\n</ul>"
try:
    Exporter().export(rows); raise AssertionError
except NotImplementedError:
    pass`, `class Exporter:
    def header(self): return ""
    def footer(self): return ""
    def format_row(self, row): raise NotImplementedError
    def export(self, rows):
        return self.header() + "\\n".join(self.format_row(r) for r in rows) + self.footer()

class CsvExporter(Exporter):
    def header(self): return "id,name\\n"
    def format_row(self, row): return f"{row['id']},{row['name']}"

class HtmlExporter(Exporter):
    def header(self): return "<ul>\\n"
    def footer(self): return "\\n</ul>"
    def format_row(self, row): return f"<li>{row['name']}</li>"`],
],
/* == end inheritance-mro == */
/* == composition-solid == */
'composition-solid': [
  ["m", "What does “favour composition over inheritance” mean?", ["Never inherit","Use mixins","Use globals","Build behaviour by holding and delegating to collaborator objects rather than subclassing for reuse"], 3, "Hold a part and let it work instead of becoming a kind of it."],
  ["m", "Which cut follows the single responsibility principle?", ["One class per method","Classes of at most 100 lines","One part per group of people that wants changes: price, storage, receipt, messages","One class per database table"], 2, "It is about reasons to change, not about length or the number of methods."],
  ["m", "Open/Closed Principle means…", ["Classes cannot change","Public attributes","Final classes","Open for extension, closed for modification (add behaviour without editing existing code)"], 3, "A new case is written next to the old code, as a new part."],
  ["m", "Liskov Substitution Principle concerns…", ["Imports","Speed","Subtypes being usable wherever their base type is expected","Naming"], 2, "Behavioural compatibility."],
  ["m", "Interface Segregation Principle in Python suggests…", ["One huge interface","No interfaces","Abstract classes only","Small focused protocols so clients depend only on methods they use"], 3, "Protocol per capability."],
  ["m", "Dependency Inversion Principle means…", ["Import everything","Low-level calls high-level","High-level code depends on abstractions; concrete details are injected","Use globals"], 2, "Enables testing with fakes."],
  ["m", "Three independent questions (billing, price list, message) have two answers each. A third kind of message is added. How do the numbers of classes change?", ["Subclasses 6 → 7, parts 8 → 12","Both 8 → 9","Both 6 → 7","Subclasses 8 → 12, parts 6 → 7"], 3, "2·2·2 becomes 2·2·3 for subclasses; parts are only added up."],
  ["m", "`class Cover` has `__getattr__` returning `getattr(self._inner, name)`. What does `len(Cover([1, 2]))` do?", ["Returns 2","RecursionError","Raises TypeError: special methods are looked up on the class","Returns 0"], 2, "Implicit calls of special methods go past `__getattr__`. Write `__len__` yourself."],
  ["m", "Why is dependency injection good for tests?", ["It is faster","It removes code","It hides bugs","Tests can pass fakes instead of real databases or services"], 3, "No monkeypatching needed."],
  ["m", "A “God class” violates mostly…", ["LSP","ISP","SRP","DIP"], 2, "Too many responsibilities."],
  ["m", "Adding a new payment method requires editing an if/elif chain in PaymentService. Which principle is violated?", ["SRP","OCP","LSP","ISP"], 1, "Use a strategy/registry."],
  ["m", "In Python, abstractions for DIP are commonly expressed with…", ["Global functions","Protocols or ABCs (or plain callables)","Metaclasses","Enums"], 1, "Structural typing fits well."],
  ["m", "Which composition benefit is hardest to get with inheritance?", ["Code reuse","Swapping behaviour at runtime (replace the collaborator)","Polymorphism","Readability"], 1, "Behaviour is chosen per instance."],
  ["m", "What is a downside of composition?", ["None","More explicit forwarding code and objects to wire","Slower always","No polymorphism"], 1, "The lines that pass calls on and the wiring have to be written."],
  ["m", "SOLID principles in Python should be applied…", ["Rigidly everywhere","Pragmatically; functions and duck typing often satisfy them with less code","Never","Only in Java"], 1, "Functions and duck typing give much of it without any ceremony."],
  ["m", "Which is an example of ISP violation?", ["A small Reader protocol","A dataclass","A pure function","A Repository Protocol with 25 methods that every fake must implement"], 3, "Split into focused protocols."],
  ["m", "Why is `self.logbook = logbook or Logbook()` risky when `Logbook` has `__len__`?", ["`or` always creates both","An empty logbook that was handed in is false and gets replaced","It raises a TypeError","It is slower than `is None`"], 1, "Test with `is None`; an empty container is false."],
  ["m", "A function parameter typed as `Callable[[Order], float]` is an example of…", ["Inheritance","Strategy via dependency injection","Singleton","Visitor"], 1, "Functions are lightweight strategies."],
  ["m", "Where should objects be wired together in a DI-style app?", ["Everywhere","In a composition root (main/app factory) that builds and connects dependencies","In each class constructor with imports","In globals"], 1, "Keeps classes unaware of construction."],
  ["m", "`def __init__(self, logbook=Logbook())`. What goes wrong?", ["SyntaxError","A new logbook is created at each access","All objects without an argument of their own share one logbook","Nothing"], 2, "Default values are computed once, when `def` is executed."],
  ["o", `class Engine:
    def start(self): return "vroom"
class Car:
    def __init__(self, engine): self.engine = engine
    def start(self): return "car: " + self.engine.start()
class Electric:
    def start(self): return "hum"
print(Car(Engine()).start(), Car(Electric()).start())`, ["car: vroom car: vroom","vroom hum","car: vroom car: hum","TypeError"], 2, "The car asks the motor it has. Another motor, another sound, the same class."],
  ["o", `class Logger:
    def __init__(self): self.lines = []
    def log(self, m): self.lines.append(m)
class Service:
    def __init__(self, logger): self.logger = logger
    def run(self): self.logger.log("ran"); return "ok"
lg = Logger()
print(Service(lg).run(), lg.lines)`, ["ok []","ran ['ok']","TypeError","ok ['ran']"], 3, "Injected dependency is observable."],
  ["o", `def total(items, discount=lambda t: t):
    return discount(sum(items))
festive = lambda t: t * 0.9
print(total([100, 100]), total([100, 100], festive))`, ["200 200","180.0 180.0","200 180.0","TypeError"], 2, "Strategy as a function."],
  ["o", `class Wrapper:
    def __init__(self, inner): self._inner = inner
    def __getattr__(self, name): return getattr(self._inner, name)
    def append(self, x): self._inner.append(x * 2)
w = Wrapper([])
w.append(1); w.append(2)
print(w._inner, w.count(4), len(w._inner))`, ["[1, 2] 0 2","[2, 4] 0 2","TypeError","[2, 4] 1 2"], 3, "Override one method, delegate the rest."],
  ["o", `PAY = {}
def method(name):
    def deco(fn): PAY[name] = fn; return fn
    return deco
@method("card")
def card(a): return f"card {a}"
@method("upi")
def upi(a): return f"upi {a}"
def pay(kind, amount): return PAY[kind](amount)
print(pay("upi", 5), sorted(PAY))`, ["upi 5 ['card', 'upi']","card 5 ['card', 'upi']","upi 5 ['upi']","KeyError"], 0, "Open/closed via a registry."],
  ["o", `from typing import Protocol
class Sender(Protocol):
    def send(self, to: str, body: str) -> None: ...
class FakeSender:
    def __init__(self): self.sent = []
    def send(self, to, body): self.sent.append((to, body))
def notify(sender: Sender, user): sender.send(user, "hello")
f = FakeSender()
notify(f, "ada")
print(f.sent, isinstance(f, object))`, ["[('ada', 'hello')] True","[] True","TypeError","[('hello', 'ada')] True"], 0, "Structural typing; no inheritance needed."],
  ["o", `class Stack:
    def __init__(self): self._items = []
    def push(self, x): self._items.append(x); return self
    def pop(self): return self._items.pop()
    def __len__(self): return len(self._items)
s = Stack().push(1).push(2)
print(s.pop(), len(s), hasattr(s, "insert"))`, ["2 1 False","2 1 True","1 1 False","TypeError"], 0, "Composition exposes only the intended API (unlike subclassing list)."],
  ["o", `class Stack(list):
    def push(self, x): self.append(x)
s = Stack()
s.push(1); s.insert(0, 99)
print(s)`, ["[99, 1]","[1]","[1, 99]","AttributeError"], 0, "Inheritance leaks the whole list API."],
  ["o", `class Report:
    def __init__(self, data, formatter, writer):
        self.data, self.formatter, self.writer = data, formatter, writer
    def run(self): return self.writer(self.formatter(self.data))
out = []
Report([1, 2], lambda d: ",".join(map(str, d)), out.append).run()
print(out)`, ["['1,2']","[[1, 2]]","['1', '2']","None"], 0, "Separate responsibilities injected as callables."],
  ["o", `class Cache:
    def __init__(self, backend): self.backend = backend
    def get(self, k, compute):
        if k not in self.backend:
            self.backend[k] = compute()
        return self.backend[k]
calls = []
c = Cache({})
print(c.get("a", lambda: calls.append(1) or "A"), c.get("a", lambda: "B"), len(calls))`, ["A A 1","A B 1","A A 2","None A 1"], 0, "Backend injected (a dict here)."],
  ["o", `class Bird:
    def fly(self): return "flying"
class Penguin(Bird):
    def fly(self): raise NotImplementedError("can't fly")
def migrate(birds):
    try:
        return [b.fly() for b in birds]
    except NotImplementedError:
        return "LSP broken"
print(migrate([Bird(), Penguin()]))`, ["LSP broken","['flying', 'flying']","['flying']","TypeError"], 0, "A subtype that cannot do what the base promises."],
  ["o", `class Order:
    def __init__(self): self.items = []
    def add(self, name, price, qty=1): self.items.append((name, price, qty))
    def total(self): return sum(p * q for _, p, q in self.items)
o = Order()
o.add("pen", 10, 3); o.add("book", 100)
print(o.total(), len(o.items))`, ["130 2","110 2","130 4","TypeError"], 0, "Order composed of line items."],
  ["t", "Explain “composition over inheritance” with a concrete Python example.", "Inheritance reuses code by making a subclass a kind of its base; composition reuses code by giving an object collaborators it delegates to. Example: instead of `class CachedUserRepo(UserRepo)` overriding methods to add caching, write `class CachedRepo: def __init__(self, inner, cache)` that implements the same interface and delegates to `inner` on cache misses. It works for any repo implementation, can be stacked with other wrappers (logging, metrics) and configured at runtime. Composition avoids fragile base classes, keeps classes small and lets behaviour vary independently. Inheritance remains right for genuine is-a relationships and frameworks designed for subclassing."],
  ["t", "State the five SOLID principles with a one-line Pythonic example each.", "SRP: split a `ReportManager` that queries, formats and emails into a query function, a formatter and a sender. OCP: add new export formats by registering a function in a dict instead of editing an if/elif chain. LSP: a `ReadOnlyStore` should not subclass `Store` and raise on `save`; give both a common read protocol instead. ISP: depend on a small `Readable` Protocol (just `read()`), not a 20-method FileSystem class. DIP: `OrderService(repo: OrderRepo, mailer: Mailer)` receives abstractions via its constructor; main wires concrete implementations. In Python, functions, Protocols and duck typing often satisfy these with far less ceremony than in Java."],
  ["t", "How does dependency injection work in Python without a framework?", "Pass dependencies in explicitly: constructor parameters (`Service(repo, clock, mailer)`), function parameters with production defaults (`def send(msg, *, transport=default_transport)`), or factory functions. A composition root (the `main()` or app factory) creates concrete objects and wires them; tests construct the same classes with fakes. Frameworks (FastAPI Depends, dependency-injector) add automatic resolution, scoping and overrides, but plain constructor injection covers most needs and keeps code explicit and type-checkable."],
  ["t", "What is the difference between aggregation and composition, and does it matter in Python?", "Both are has-a relationships. In composition the whole owns the parts and controls their lifetime (an Order creates and owns its LineItems; deleting the order deletes them). In aggregation the parts exist independently and may be shared (a Team references Players who also belong to other teams). In Python, garbage collection blurs lifetime management, but the distinction still matters for design: who creates and destroys the parts, whether copying the whole should copy the parts (deep vs shallow copy), whether parts may be shared, and transaction boundaries when persisting."],
  ["t", "When is inheritance still the right choice?", "When there is a genuine is-a relationship with substitutability (an `HTTPError` is an `IOError`), when a framework is designed for extension by subclassing (Django class-based views, unittest.TestCase, Exception hierarchies), for abstract base classes defining interfaces with some shared implementation, and for small hierarchies of value types. Keep hierarchies shallow, document overridable hooks, and avoid inheriting just to reuse a couple of helper methods."],
  ["t", "How do Protocols support the Interface Segregation and Dependency Inversion principles?", "A `typing.Protocol` declares the methods a consumer needs, structurally: any object with matching methods satisfies it without inheriting. Consumers can declare tiny, focused protocols (`class Clock(Protocol): def now(self) -> datetime`) instead of depending on large concrete classes (ISP), and high-level code depends on these abstractions while concrete implementations are injected (DIP). Fakes in tests satisfy the protocol automatically, and type checkers verify compatibility statically."],
  ["t", "How would you refactor a 2000-line “manager” class?", "Map its responsibilities (parsing, validation, persistence, notification, reporting) and their data. Write characterisation tests around current behaviour. Extract cohesive groups into separate classes or modules with clear interfaces, one at a time, delegating from the old class so callers keep working (strangler approach). Inject the new collaborators via the constructor. Finally move callers to the new components and delete the shell. Each step is small, reviewed and tested; metrics like file size and dependencies show progress."],
  ["t", "What are the costs of over-applying SOLID in Python?", "Excessive abstraction: interfaces with a single implementation, factories for trivial objects, deep indirection that makes code hard to navigate, and boilerplate that Python’s dynamic features make unnecessary. It can slow development and obscure simple logic. Apply principles where change is likely or testing needs seams. Prefer functions and modules over classes when there is no state, add abstractions when the second implementation appears (rule of three), and keep the code readable for the next developer."],
  ["t", "Explain delegation via __getattr__ and its trade-offs compared with explicit forwarding methods.", "`__getattr__` forwarding (`return getattr(self._inner, name)`) delegates every unknown attribute automatically: little code, the wrapper adapts to the inner API. Downsides: special methods are not forwarded (len, iteration, operators), IDEs and type checkers cannot see the forwarded API, errors mention the wrapper, and accidental exposure of the whole inner interface defeats encapsulation. Explicit forwarding methods are verbose but precise and type-checkable. Use __getattr__ for transparent proxies and adapters of large APIs; use explicit methods for a deliberately narrow interface."],
  ["t", "How do SOLID principles improve testability?", "SRP produces small units with one behaviour to test; OCP lets you add behaviour without changing tested code; LSP guarantees that tests written against a base contract apply to all implementations (contract tests); ISP keeps fakes small (implement only the protocol a consumer uses); DIP makes dependencies injectable so tests replace databases, clocks and networks with fakes instead of patching imports. Together they turn testing from integration-heavy and slow into fast, focused unit tests plus a few integration tests at the edges."],
  ["c", "Composition instead of subclassing list", "Write `BoundedStack(limit)` using composition (hold a list internally, do NOT subclass list) with `push` (raise `OverflowError` when full), `pop` (raise `IndexError(\"empty\")` when empty), `peek`, `__len__`, `__iter__` (top to bottom). It must not expose list methods like insert.", `class BoundedStack(list):
    def __init__(self, limit):
        super().__init__()
        self.limit = limit
    def push(self, x):
        self.append(x)`, `s = BoundedStack(2)
s.push(1); s.push(2)
assert len(s) == 2 and s.peek() == 2 and list(s) == [2, 1]
try:
    s.push(3); raise AssertionError
except OverflowError:
    pass
assert s.pop() == 2 and s.pop() == 1
try:
    s.pop(); raise AssertionError
except IndexError as e:
    assert "empty" in str(e)
assert not hasattr(s, "insert") and not isinstance(s, list)`, `class BoundedStack:
    def __init__(self, limit):
        self.limit = limit
        self._items = []
    def push(self, x):
        if len(self._items) >= self.limit:
            raise OverflowError("stack is full")
        self._items.append(x)
    def pop(self):
        if not self._items:
            raise IndexError("pop from empty stack")
        return self._items.pop()
    def peek(self):
        if not self._items:
            raise IndexError("peek at empty stack")
        return self._items[-1]
    def __len__(self):
        return len(self._items)
    def __iter__(self):
        return reversed(self._items)`],
  ["c", "Open/closed pricing", "Replace the if/elif in `price(order)` with a registry so new customer tiers can be added without editing `price`. Implement `register_tier(name)` (decorator) and tiers \"regular\" (no discount), \"gold\" (10% off), \"staff\" (30% off). Unknown tiers raise `KeyError`.", `def price(order):
    t = order["tier"]
    if t == "regular":
        return order["total"]
    elif t == "gold":
        return order["total"] * 0.9
    return order["total"]`, `assert price({"tier": "gold", "total": 100}) == 90
assert price({"tier": "staff", "total": 100}) == 70
@register_tier("vip")
def vip(total): return total - 50
assert price({"tier": "vip", "total": 100}) == 50
try:
    price({"tier": "nope", "total": 1}); raise AssertionError
except KeyError:
    pass`, `TIERS = {}

def register_tier(name):
    def deco(fn):
        TIERS[name] = fn
        return fn
    return deco

@register_tier("regular")
def regular(total): return total

@register_tier("gold")
def gold(total): return total * 0.9

@register_tier("staff")
def staff(total): return total * 0.7

def price(order):
    return TIERS[order["tier"]](order["total"])`],
  ["c", "Inject dependencies", "Refactor `signup(email)` (which hard-codes a global DB dict, the real time and print-based email) into `class SignupService(repo, mailer, clock)` with `signup(email)` that rejects duplicates (ValueError), stores `{\"email\", \"at\"}` via `repo.add`, sends a welcome via `mailer.send(email, \"welcome\")`, and returns the record.", `import time
DB = {}
def signup(email):
    DB[email] = {"email": email, "at": time.time()}
    print("send welcome to", email)
    return DB[email]

class SignupService:
    pass`, `class Repo:
    def __init__(self): self.rows = {}
    def add(self, row): self.rows[row["email"]] = row
    def exists(self, email): return email in self.rows
class Mailer:
    def __init__(self): self.sent = []
    def send(self, to, body): self.sent.append((to, body))
repo, mailer = Repo(), Mailer()
svc = SignupService(repo, mailer, clock=lambda: 123.0)
rec = svc.signup("a@x.io")
assert rec == {"email": "a@x.io", "at": 123.0} and repo.rows["a@x.io"] == rec
assert mailer.sent == [("a@x.io", "welcome")]
try:
    svc.signup("a@x.io"); raise AssertionError
except ValueError:
    pass
assert len(mailer.sent) == 1`, `class SignupService:
    def __init__(self, repo, mailer, clock):
        self.repo, self.mailer, self.clock = repo, mailer, clock
    def signup(self, email):
        if self.repo.exists(email):
            raise ValueError("already registered: " + email)
        record = {"email": email, "at": self.clock()}
        self.repo.add(record)
        self.mailer.send(email, "welcome")
        return record`],
],
/* == end composition-solid == */
};
