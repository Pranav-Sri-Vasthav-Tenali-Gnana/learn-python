import { lesson } from '../mk.js';
export default {
/* == classes-instances == */
'classes-instances': lesson({
  learn: ['Explain what class and instance objects are', 'Trace object creation: __new__ then __init__', 'Use class vs instance attributes correctly', 'Choose between instance, class and static methods', 'Write alternative constructors with classmethod', 'Write useful __repr__ and __str__'],
  met: ['Objects', 'Methods', 'Creation'],
  boxes: [['cls', 'Class object', 'layers', 'Dog'], ['inst', 'Instance', 'user', 'rex'], ['new', '__new__', 'sparkle', 'allocate'], ['init', '__init__', 'gear', 'initialise'], ['meth', 'Methods', 'code', 'self / cls / none']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'rex = Dog("Rex")', c: ['Dog.__dict__: species, __init__, learn', 'rex.__dict__: name, tricks', 'type(rex) is Dog', 'Dog.__new__ → __init__'] } },
  steps: [
    { tag: 'SETUP', n: 'Two objects', h: 'A class is an object that makes objects',
      p: ['`class Dog: ...` executes the class body and creates a **class object** bound to the name `Dog`. Calling it, `Dog("Rex")`, creates an **instance**. Both are ordinary objects with their own `__dict__`: the class dict holds methods and class attributes (shared), each instance dict holds that instance’s data. `type(rex) is Dog`, and `type(Dog) is type` (classes are instances of `type`, module “Metaprogramming”).',
        'Open “Instances & class attrs” in the Visualizer: you will see one `class Dog` box holding `species` and the methods, and separate instance boxes holding `name` and `tricks`.'],
      c: ['key', 'Class object: shared methods and attributes. Instance: its own __dict__ of data. type(instance) is the class.'], on: ['cls', 'inst'], o: { mem: { hl: [0, 1, 2] } }, note: 'class Dog: ...   →  Dog is an object   ·   rex = Dog("Rex")  →  instance with its own __dict__', m: ['2', '—', '—'] },
    { tag: 'THEORY', n: 'Creation', h: 'Theory: Dog("Rex") runs __new__ then __init__',
      p: ['Calling a class calls `type.__call__(Dog, "Rex")`, which does two steps: **`instance = Dog.__new__(Dog, "Rex")`** allocates and returns a new, empty instance (inherited from `object.__new__` almost always), then, if the result is an instance of Dog, **`instance.__init__("Rex")`** initialises it. `__init__` must return None; it fills in the object, it does not create it.',
        'You override `__new__` only for special cases: subclassing immutable types (`class Upper(str)` must transform the value in `__new__`, because by `__init__` the str is already fixed), singletons and caching instances, or metaclass work. For everything else, `__init__` is the right place.'],
      c: ['key', 'Class call = __new__ (create) then __init__ (initialise). Override __new__ only for immutables, caching, or metaclasses.'], on: ['new', 'init'], o: { mem: { hl: [3] } }, f: [['new', 'init', 'good', 'then']], note: 'class Upper(str):\n    def __new__(cls, value): return super().__new__(cls, value.upper())', m: ['2', '—', 'new → init'] },
    { tag: 'CONCEPT', n: 'self', h: 'self is just the first argument',
      p: ['`rex.learn("sit")` becomes `Dog.learn(rex, "sit")` through method binding (module “Objects & the Data Model”): `self` is simply the conventional name of the first parameter, which receives the instance. There is no hidden `this`: inside methods you must write `self.name`, because a bare `name` would be looked up as a local or global variable (LEGB), not an attribute.',
        'Forgetting `self` in a method definition gives “takes 1 positional argument but 2 were given”, because the instance is passed automatically. Forgetting `self.` when reading an attribute gives NameError or, worse, silently uses a global of the same name.'],
      c: ['tip', 'Inside methods, attributes always need self.; a bare name is a local/global lookup.'], on: ['meth', 'inst'], note: 'rex.learn("sit")  ≡  Dog.learn(rex, "sit")', m: ['2', 'self', 'new → init'] },
    { tag: 'CONCEPT', n: 'Class vs instance attrs', h: 'Class attributes vs instance attributes',
      p: ['**Class attributes** (assigned in the class body) are shared: constants, defaults, counters of instances, configuration. **Instance attributes** (assigned via `self.x = …`, usually in `__init__`) are per object. Reading `rex.species` finds the class attribute if the instance has none; assigning `rex.species = …` creates an instance attribute that **shadows** it (module “Objects & the Data Model”).',
        'Rules: define all instance attributes in `__init__` (so every instance has the same shape, readers know what exists, and IDEs and type checkers understand it); never use a **mutable** class attribute as per-instance storage; to modify a genuinely shared class value, assign through the class: `Dog.count += 1`, not `self.count += 1` (which would create a shadowing instance attribute).'],
      c: ['warn', 'self.count += 1 creates an instance attribute; update shared counters via the class: type(self).count += 1.'], on: ['cls', 'inst'], bad: [], note: 'class Dog:\n    count = 0\n    def __init__(self, name): self.name = name; type(self).count += 1', m: ['2', 'attrs', 'new → init'] },
    { tag: 'CONCEPT', n: 'Method kinds', h: 'Instance, class and static methods',
      p: ['**Instance methods** (default) receive the instance as `self` and work on its data. **`@classmethod`** methods receive the **class** as `cls`: use them for alternative constructors and anything that should respect subclasses (`cls(...)` creates the subclass when called on a subclass). **`@staticmethod`** receives neither: a plain function namespaced in the class because it belongs there conceptually (a validation helper).',
        'Prefer a module-level function over a staticmethod when it does not really belong to the class; prefer classmethod over staticmethod whenever the code creates instances or reads class attributes, so subclasses work.'],
      c: ['key', 'self → instance data. cls → class/constructors (subclass-friendly). static → namespaced helper.'], on: ['meth'], note: '@classmethod\ndef from_dict(cls, d): return cls(**d)        # works for subclasses too', m: ['3 kinds', 'attrs', 'new → init'] },
    { tag: 'SOLUTION', n: 'Alt constructors', h: 'Alternative constructors with classmethod',
      p: ['Python has no constructor overloading; instead use named classmethods: `Date.fromisoformat("2025-06-01")`, `dict.fromkeys(keys)`, `datetime.now()`. Pattern: `@classmethod\ndef from_json(cls, s): data = json.loads(s); return cls(**data)`. Names document intent better than overloads (`from_csv_row`, `from_env`, `empty`).',
        'Keep `__init__` simple and complete (it takes the canonical fields), and put parsing and defaults in classmethods. Then every way of creating the object goes through the same `__init__` validation.'],
      c: ['tip', 'One simple canonical __init__; named classmethods for every other way to build the object.'], on: ['meth', 'init'], note: 'Order.from_json(text) · Order.from_row(row) · Order.empty(customer)', m: ['3 kinds', 'attrs', 'alt ctors'] },
    { tag: 'CONCEPT', n: 'repr & str', h: '__repr__ and __str__',
      p: ['`repr(obj)` (used by the REPL, debuggers, logs of containers, f-strings with `!r`) should be **unambiguous** for developers, ideally a string that looks like the constructor call: `Order(id=101, status=\'paid\')`. `str(obj)` (used by `print` and f-strings) should be **readable** for users. If you define only `__repr__`, `str()` uses it too, so define `__repr__` first, always.',
        'Good reprs dramatically speed up debugging: a list of orders prints as `[Order(id=101, …), Order(id=102, …)]` instead of `[<__main__.Order object at 0x7f…>, …]`. Dataclasses generate one for you.'],
      c: ['tip', 'Always define __repr__ (constructor-like, unambiguous); add __str__ only for user-facing text.'], on: ['inst'], note: 'def __repr__(self): return f"{type(self).__name__}(id={self.id!r}, status={self.status!r})"', m: ['3 kinds', 'repr', 'alt ctors'] },
    { tag: 'THEORY', n: 'Everything is an object', h: 'Theory: classes are runtime objects',
      p: ['Because class bodies execute at run time, a class can be created inside a function, conditionally, or dynamically (`type("Dog", (), {"species": "canis"})`, module “Metaprogramming”). Methods can be added after creation (`Dog.bark = lambda self: "woof"`), and instances can gain attributes at any time unless the class uses `__slots__` (module “Advanced OOP”).',
        'This flexibility powers frameworks (ORMs building model classes, mocks replacing methods in tests) but should be used sparingly in application code: predictable shapes are easier to read, type-check and optimise (CPython 3.11+ specialises attribute access for objects with consistent layouts).'],
      c: ['key', 'Classes are created at run time and can be modified; keep instance shapes predictable anyway.'], on: ['cls'], note: 'Dog = type("Dog", (), {"species": "canis"})   # same as a class statement', m: ['3 kinds', 'repr', 'dynamic'] },
    { tag: 'CASE', n: 'Design', h: 'Case: designing a small class well',
      p: ['An `Order` class: `__init__(self, order_id, customer_id, lines)` stores canonical fields and validates (non-empty lines); `@classmethod from_dict(cls, d)` parses API input; instance methods `total()`, `add_line(...)`; `__repr__` for debugging; class attribute `CURRENCY = "INR"` as a constant; no mutable class attributes; no I/O inside (saving belongs in a repository, module “Design Patterns in Python”).',
        'That last point is the bridge to design: a class should model **one** concept with its data and rules. Persistence, HTTP and formatting belong elsewhere. The next lessons build on this: encapsulation, inheritance, composition and SOLID.'],
      c: ['tip', 'One concept per class: data + rules. No I/O inside domain classes.'], on: ['cls', 'inst', 'meth'], note: 'class Order:  __init__(validate) · from_dict · total() · add_line() · __repr__', m: ['3 kinds', 'repr', 'designed'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: classes and instances',
      table: [['Concept', 'Rule'], ['Creation', '__new__ (create) → __init__ (initialise)'], ['self', 'first parameter, receives the instance'], ['Attributes', 'instance attrs in __init__; class attrs shared'], ['Methods', 'instance / classmethod (cls) / staticmethod'], ['Constructors', 'named classmethods'], ['repr', 'unambiguous, constructor-like']],
      c: ['tip', 'Next: encapsulation and properties.'], on: ['cls', 'inst', 'new', 'init', 'meth'], note: 'A class is an object that makes objects.', m: ['3 kinds', 'repr', 'designed'] },
  ],
  code: { title: 'PYTHON', src: `import json

class Order:
    CURRENCY = "INR"
    count = 0

    def __new__(cls, *args, **kwargs):
        print(f"  __new__ for {cls.__name__}")
        return super().__new__(cls)

    def __init__(self, order_id, customer_id, lines):
        print("  __init__")
        if not lines:
            raise ValueError("an order needs at least one line")
        self.order_id = order_id
        self.customer_id = customer_id
        self.lines = list(lines)           # copy: do not share the caller's list
        type(self).count += 1

    @classmethod
    def from_json(cls, text):
        d = json.loads(text)
        return cls(d["id"], d["customer"], [tuple(l) for l in d["lines"]])

    @staticmethod
    def line_total(qty, price):
        return qty * price

    def total(self):
        return sum(self.line_total(q, p) for q, p in self.lines)

    def __repr__(self):
        return f"{type(self).__name__}(order_id={self.order_id!r}, total={self.total()} {self.CURRENCY})"

o = Order(101, 1, [(2, 39.9), (1, 499)])
p = Order.from_json('{"id": 102, "customer": 2, "lines": [[1, 329]]}')
print(o, p, Order.count, sep="\\n")
print(type(o) is Order, type(Order) is type, sorted(vars(o)))

class Upper(str):
    def __new__(cls, value):
        return super().__new__(cls, value.upper())
print(Upper("hello"), isinstance(Upper("x"), str))` },
  quiz: [
    ['What runs first when you call Dog("Rex")?', ['__init__', '__new__', '__call__ of the instance'], 1, '__new__ creates, __init__ initialises.'],
    ['Best way to offer “create from JSON”?', ['Overload __init__', 'A classmethod from_json', 'A global variable'], 1, 'Named alternative constructors.'],
    ['self.count += 1 where count is a class attribute does…', ['Increments the shared counter', 'Creates an instance attribute that shadows it', 'Raises'], 1, 'Use type(self).count += 1.'],
  ] }),
/* == end classes-instances == */
/* == encapsulation-properties == */
'encapsulation-properties': lesson({
  learn: ['Apply Python’s encapsulation conventions (_ and __)', 'Explain name mangling and when it helps', 'Use @property for computed and validated attributes', 'Write setters and deleters', 'Know when NOT to use properties', 'Protect invariants of an object'],
  met: ['Privacy', 'Properties', 'Invariants'],
  boxes: [['pub', 'Public', 'globe', 'name'], ['prot', 'Internal', 'shield', '_name'], ['mangle', 'Mangled', 'lock', '__name → _Cls__name'], ['prop', '@property', 'key', 'getter/setter'], ['inv', 'Invariants', 'check', 'always true']],
  steps: [
    { tag: 'SETUP', n: 'Consenting adults', h: 'Encapsulation, the Python way',
      p: ['Python has no `private` keyword. Encapsulation is by **convention** and design: a single leading underscore (`_balance`) marks an attribute or method as **internal**: not part of the public API, may change without notice, do not touch from outside. Tools respect it (`from module import *` skips `_names`, IDEs hide them, linters warn on external use).',
        'The philosophy is “we are all consenting adults”: Python trusts developers rather than locking them out, which keeps debugging and testing easy. Your job is to make the **public** surface small and clear, and to protect the object’s **invariants** through it.'],
      c: ['key', '_name = internal by convention. Keep the public API small and protect invariants through it.'], on: ['pub', 'prot'], note: 'self._balance  # internal   ·   def deposit(self, x): ...  # public API', m: ['convention', '—', '—'] },
    { tag: 'THEORY', n: 'Name mangling', h: 'Theory: double underscores and name mangling',
      p: ['Inside a class body, any name with **two leading underscores** and at most one trailing underscore (`__secret`) is rewritten by the compiler to `_ClassName__secret`. So `self.__cache` in class `Base` becomes `self._Base__cache`. The purpose is **not privacy** (you can still access `obj._Base__cache`) but avoiding **accidental clashes in subclasses**: a subclass defining its own `__cache` gets `_Sub__cache`, a different attribute.',
        'Use `__name` only in classes designed for inheritance by others (frameworks, mixins) where a subclass might innocently reuse a helper name. Elsewhere, single underscore is the norm. Dunder names (`__init__`, with trailing double underscores) are **not** mangled.'],
      c: ['tip', '__name is mangled to _Class__name to avoid subclass clashes, not for privacy. Default to _name.'], on: ['mangle'], note: 'class Base:\n    def __init__(self): self.__cache = {}\nvars(Base()) → {"_Base__cache": {}}', m: ['convention', 'mangling', '—'] },
    { tag: 'CONCEPT', n: '@property', h: '@property: attributes with logic behind them',
      p: ['`@property` turns a method into a **read-only attribute**: `@property\ndef total(self): return sum(l.amount for l in self.lines)` lets callers write `order.total` (no parentheses), computed on each access. Add a setter with `@total.setter` and a deleter with `@total.deleter` when assignment or deletion should be allowed, typically with validation.',
        'The big win is **API stability**: you can start with a plain attribute (`self.price = price`) and later replace it with a property that validates or computes, **without changing any caller**. That is why Python does not need Java-style `getPrice()`/`setPrice()` boilerplate.'],
      c: ['key', 'Start with plain attributes; switch to @property later without breaking callers. No getX/setX methods.'], on: ['prop'], note: '@property\ndef total(self): return sum(l.amount for l in self.lines)\norder.total   # no parentheses', m: ['convention', 'mangling', 'property'] },
    { tag: 'SOLUTION', n: 'Validation', h: 'Validating with a setter',
      p: ['`@property\ndef price(self): return self._price\n@price.setter\ndef price(self, value):\n    if value <= 0: raise ValueError("price must be positive")\n    self._price = value`. In `__init__`, assign through the property (`self.price = price`) so construction is validated by the same code. The stored value lives in `_price`; the property is the gatekeeper.',
        'Remember from module “Objects & the Data Model”: `property` is a **data descriptor**, so it takes priority over the instance dict; that is what makes the gate reliable (assigning `obj.price` always goes through the setter).'],
      c: ['tip', 'Assign through the property in __init__ so construction uses the same validation.'], on: ['prop', 'inv'], note: 'def __init__(self, price): self.price = price      # goes through the setter', m: ['convention', 'mangling', 'validated'] },
    { tag: 'THEORY', n: 'Invariants', h: 'Theory: invariants and encapsulation',
      p: ['An **invariant** is a condition that must always hold for an object to be valid: an account balance is never negative, an order’s total equals the sum of its lines, a date range has `start <= end`. Encapsulation exists to protect invariants: if every change goes through methods that check them, no outside code can create an invalid object.',
        'Design accordingly: expose **operations** (`withdraw(amount)`, `add_line(...)`), not raw mutable state; return copies or tuples of internal collections; validate in `__init__`, setters and every mutating method. The playground exercise “Encapsulation with @property” tests an account that can never go negative.'],
      c: ['key', 'Expose operations that preserve invariants, not raw mutable internals.'], on: ['inv'], note: 'account.withdraw(50)  ✓      account._balance -= 50  ✗ (bypasses the rule)', m: ['convention', 'invariants', 'validated'] },
    { tag: 'PROBLEM', n: 'Leaking internals', h: 'Leaking internal state through references',
      p: ['`@property def lines(self): return self._lines` looks read-only, but returns the internal **list**: callers can `order.lines.append(...)` and bypass every rule (module “Objects & the Data Model” aliasing). Return `tuple(self._lines)` or a read-only view (`types.MappingProxyType(self._dict)` for dicts). Similarly, copy mutable arguments in `__init__` (`self._lines = list(lines)`), or the caller can mutate your state later through their own reference.',
        'This “defensive copying” is cheap for small collections and prevents the hardest kind of bug: state changing from somewhere you never look.'],
      c: ['warn', 'A property returning an internal list is not read-only. Return tuples or read-only views; copy inputs.'], bad: ['prop'], note: 'return tuple(self._lines)   ·   MappingProxyType(self._config)   ·   self._lines = list(lines)', m: ['convention', 'leak!', 'validated'] },
    { tag: 'TRADE-OFF', n: 'When not', h: 'When not to use a property',
      p: ['Properties should feel like attribute access: **cheap, side-effect-free and deterministic**. If the computation is slow (a database query, an HTTP call, a large aggregation), make it a **method** (`order.fetch_invoice()`) so the cost is visible at the call site, or cache it with `functools.cached_property` if it is pure and per-instance.',
        'Also avoid properties that raise for normal states (they make `hasattr` lie, module “Objects & the Data Model”) and setters with surprising side effects (sending emails on assignment). If assignment triggers work, use an explicit method.'],
      c: ['tip', 'Properties must be cheap and side-effect-free. Expensive or effectful → method; pure and expensive → cached_property.'], on: ['prop'], note: 'order.total (cheap) ✓   ·   order.invoice (HTTP call) ✗ → order.fetch_invoice()', m: ['convention', 'invariants', 'judged'] },
    { tag: 'CONCEPT', n: 'Read-only objects', h: 'Making whole objects read-only',
      p: ['Options, from lightest: properties without setters for selected fields; `@dataclass(frozen=True)` for value objects (all fields read-only, hashable); `__slots__` to prevent adding new attributes; overriding `__setattr__` to forbid changes after `__init__` (what frozen dataclasses do); `typing.NamedTuple` for small immutable records.',
        'Immutable objects are easier to reason about (they cannot change under you), safe to share between threads and usable as dict keys. Prefer them for values (money, coordinates, IDs, configuration) and keep mutability for entities with a lifecycle (orders, accounts).'],
      c: ['key', 'Values → immutable (frozen dataclass, NamedTuple). Entities with a lifecycle → mutable with guarded operations.'], on: ['inv', 'prop'], note: '@dataclass(frozen=True)\nclass Money: amount: Decimal; currency: str', m: ['convention', 'invariants', 'immutable'] },
    { tag: 'CASE', n: 'Account', h: 'Case: a bank account that cannot break its rules',
      p: ['`Account` stores `_balance` and `_history` (internal), exposes `balance` as a read-only property, `history` as a tuple, and operations `deposit(amount)` / `withdraw(amount)` that validate amounts and the no-overdraft invariant and append to history. No setter exists for balance, so `acct.balance = 10**6` raises AttributeError.',
        'Every rule lives in one place, so tests are simple and complete, and a code reviewer can verify the invariant by reading four short methods. That is encapsulation doing its job.'],
      c: ['tip', 'Internal state + read-only properties + validating operations = invariants enforced in one place.'], on: ['prot', 'prop', 'inv'], note: 'acct.deposit(100); acct.withdraw(30); acct.balance → 70; acct.balance = 9  → AttributeError', m: ['convention', 'invariants', 'enforced'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: encapsulation and properties',
      table: [['Tool', 'Meaning'], ['_name', 'internal by convention'], ['__name', 'mangled to _Cls__name; avoids subclass clashes'], ['@property', 'computed/validated attribute; stable API'], ['setter', 'validate; use it in __init__ too'], ['Defensive copies', 'copy inputs, return tuples/views'], ['Immutability', 'frozen dataclass / NamedTuple for values']],
      c: ['tip', 'Next: inheritance, MRO and super().'], on: ['pub', 'prot', 'mangle', 'prop', 'inv'], note: 'Protect invariants with a small, honest public API.', m: ['convention', 'invariants', 'enforced'] },
  ],
  code: { title: 'PYTHON', src: `from types import MappingProxyType

class Account:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self._balance = 0
        self._history = []
        if balance:
            self.deposit(balance)

    @property
    def balance(self):
        return self._balance

    @property
    def history(self):
        return tuple(self._history)       # read-only copy

    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("deposit must be positive")
        self._balance += amount
        self._history.append(("deposit", amount))

    def withdraw(self, amount):
        if amount <= 0 or amount > self._balance:
            raise ValueError("invalid withdrawal")
        self._balance -= amount
        self._history.append(("withdraw", amount))

a = Account("Ada", 100)
a.withdraw(30)
print(a.balance, a.history)
try:
    a.balance = 10**6
except AttributeError as e:
    print("AttributeError:", e)

class Base:
    def __init__(self):
        self.__cache = {"base": True}
class Sub(Base):
    def __init__(self):
        super().__init__()
        self.__cache = {"sub": True}       # does NOT clash: different mangled name
print(sorted(vars(Sub())))

cfg = MappingProxyType({"timeout": 5})
try:
    cfg["timeout"] = 9
except TypeError as e:
    print("read-only view:", e)` },
  quiz: [
    ['What is __secret inside class Base renamed to?', ['secret', '_Base__secret', '__Base_secret'], 1, 'Name mangling.'],
    ['Main reason for @property over getX()/setX()?', ['Speed', 'You can add logic later without changing callers', 'It is required'], 1, 'API stability.'],
    ['A property returns self._items (a list). Is it read-only?', ['Yes', 'No: callers can mutate the list', 'Only in 3.12'], 1, 'Return a tuple or view.'],
  ] }),
/* == end encapsulation-properties == */
/* == inheritance-mro == */
'inheritance-mro': lesson({
  learn: ['Use inheritance and method overriding correctly', 'Explain the MRO and C3 linearisation', 'Use super() cooperatively (and know what it really calls)', 'Design and use mixins', 'Avoid the diamond problem pitfalls', 'Know when inheritance is the wrong tool'],
  met: ['Hierarchy', 'MRO', 'super()'],
  boxes: [['base', 'Base', 'layers', 'save()'], ['audit', 'AuditMixin', 'eye', 'super().save()'], ['ts', 'TimestampMixin', 'clock', 'super().save()'], ['doc', 'Document', 'doc', '(Timestamp, Audit)']],
  extra: { mro: { k: 'chips', x: 500, y: 330, w: 860, l: 'Document.__mro__', c: ['Document', 'TimestampMixin', 'AuditMixin', 'Base', 'object'] } },
  steps: [
    { tag: 'SETUP', n: 'Is-a', h: 'Inheritance: reuse and specialise',
      p: ['`class Manager(Employee)` makes Manager **inherit** every attribute and method of Employee; Manager can **override** methods (define its own `pay()`) and **extend** them (call the parent’s version via `super()` and add to it). Attribute lookup (module “Objects & the Data Model”) walks the class, then its bases, so overriding is just “found earlier in the search”.',
        'Inheritance models **is-a** relationships and enables polymorphism: code written for `Employee` works with any subclass. It is also the most over-used tool in OOP, which the next lesson addresses.'],
      c: ['key', 'Subclasses inherit, override and extend; lookup searches the class before its bases.'], on: ['base', 'doc'], note: 'class Manager(Employee):\n    def pay(self): return super().pay() + self.bonus', m: ['tree', '—', '—'] },
    { tag: 'THEORY', n: 'MRO', h: 'Theory: the Method Resolution Order',
      p: ['Every class has an **MRO**: the ordered list of classes searched for attributes, `Cls.__mro__` (or `Cls.mro()`). For single inheritance it is just the chain to `object`. With **multiple inheritance**, Python computes it with the **C3 linearisation** algorithm (from Dylan, adopted in Python 2.3), which guarantees: a class comes before its bases, the order of bases in each class statement is preserved, and each class appears exactly once.',
        'For `class Document(TimestampMixin, AuditMixin)` where both mixins inherit `Base`: MRO = Document, TimestampMixin, AuditMixin, Base, object. Base appears **once**, after both mixins. If no ordering satisfies the rules (contradictory base orders), Python refuses to create the class: “Cannot create a consistent method resolution order”.'],
      c: ['key', 'MRO via C3: children before parents, base order preserved, each class once. Inspect with Cls.__mro__.'], on: ['base', 'audit', 'ts', 'doc'], o: { mro: { hl: [0, 1, 2, 3, 4] } }, note: 'Document.__mro__ → (Document, TimestampMixin, AuditMixin, Base, object)', m: ['tree', 'C3', '—'] },
    { tag: 'THEORY', n: 'super()', h: 'Theory: super() means “next in the MRO”, not “my parent”',
      p: ['`super().save()` inside class C does **not** call C’s parent; it calls the **next class after C in the MRO of the actual object’s type**. In `Document`’s MRO, `super()` inside `TimestampMixin.save` calls `AuditMixin.save`, a class that TimestampMixin does not even know about. That is what makes **cooperative** multiple inheritance work: each class does its part and passes along.',
        'Zero-argument `super()` works because the compiler stores the defining class in a hidden `__class__` cell; it is equivalent to `super(TimestampMixin, self)`. Run the “MRO” example in the Playground: `D().hi()` prints `D>B>C>A`, visiting every class once.'],
      c: ['key', 'super() calls the NEXT class in type(self).__mro__, which may be a sibling, not your parent.'], on: ['ts', 'audit'], f: [['doc', 'ts', 'good', 'super'], ['ts', 'audit', 'good', 'super'], ['audit', 'base', 'good', 'super']], note: 'in TimestampMixin.save: super().save()  →  AuditMixin.save (next in Document’s MRO)', m: ['tree', 'C3', 'next'] },
    { tag: 'PROBLEM', n: 'Diamond', h: 'The diamond: calling parents by name breaks it',
      p: ['If mixins call `Base.save(self)` explicitly instead of `super().save()`, then `Document.save` calling both parents runs `Base.save` **twice** (once through each path), and a later added class in between is silently skipped. Explicit parent calls hard-code one path through a graph that may grow.',
        'The playground exercise “Cooperative multiple inheritance” starts from exactly this bug and asks you to make every `save()` run once in MRO order with `super()`.'],
      c: ['warn', 'Calling Parent.method(self) in a diamond runs shared bases twice and skips others. Use super() everywhere.'], bad: ['base'], note: 'Audit.save: Base.save(self) ✗   →   super().save() ✓', m: ['tree', 'C3', 'broken'] },
    { tag: 'SOLUTION', n: 'Cooperative rules', h: 'Rules for cooperative classes',
      p: ['(1) **Every** class in the hierarchy calls `super().method(...)` (except the root, which ends the chain; the root must exist so the last `super()` call does not hit `object`, which lacks your method). (2) Use **keyword arguments** and pass `**kwargs` along, because you do not know which class is next: `def __init__(self, *, created_by=None, **kwargs): super().__init__(**kwargs); self.created_by = created_by`. (3) Each class consumes only the arguments it understands.',
        'These rules let mixins compose in any order the MRO produces, which is how Django’s class-based views and many frameworks build behaviour from small pieces.'],
      c: ['key', 'Cooperative: everyone calls super(), keyword args only, pass **kwargs along, a root class ends the chain.'], on: ['audit', 'ts', 'base'], note: 'def __init__(self, *, audit_log=None, **kwargs):\n    super().__init__(**kwargs)\n    self.audit_log = audit_log', m: ['tree', 'C3', 'cooperative'] },
    { tag: 'CONCEPT', n: 'Mixins', h: 'Mixins: small, focused, stateless behaviour',
      p: ['A **mixin** is a class that adds one capability and is meant to be combined, not instantiated alone: `JsonMixin` (adds `to_json()` using `vars(self)`), `ReprMixin`, `TimestampMixin`, `LoginRequiredMixin`. Good mixins have no `__init__` (or a cooperative one), little or no state, a name ending in `Mixin`, and depend only on a small documented interface of the class they are mixed into.',
        'Order matters: list mixins **before** the main base class (`class ArticleView(LoginRequiredMixin, CacheMixin, View)`), so their methods come first in the MRO and can wrap the base behaviour via `super()`.'],
      c: ['tip', 'Mixins: one capability, little state, cooperative super(), listed before the main base class.'], on: ['audit', 'ts'], note: 'class Report(JsonMixin, ReprMixin, Base): ...    # mixins first, base last', m: ['tree', 'C3', 'mixins'] },
    { tag: 'CONCEPT', n: 'Abstract methods', h: 'Template methods and hooks in a hierarchy',
      p: ['A base class can define the **skeleton** of an algorithm and leave steps to subclasses: `def export(self): rows = self.fetch(); return self.render(self.transform(rows))`, where `fetch`/`render` are abstract (module “Advanced OOP”’s ABCs) and `transform` is a **hook** with a default. Subclasses fill in steps without copying the flow. That is the Template Method pattern (module “Design Patterns in Python”).',
        'Also know `isinstance(obj, Base)` (respects inheritance) vs `type(obj) is Base` (exact type): prefer `isinstance` so subclasses are accepted, which is the Liskov principle in practice (next lesson).'],
      c: ['tip', 'Base classes can own the algorithm and delegate steps; check types with isinstance, not type() ==.'], on: ['base', 'doc'], note: 'class Exporter:\n    def export(self): return self.render(self.transform(self.fetch()))', m: ['tree', 'C3', 'template'] },
    { tag: 'PROBLEM', n: 'Pitfalls', h: 'Inheritance pitfalls',
      p: ['**Deep hierarchies**: five levels of inheritance mean reading five files to understand one method. **Fragile base class**: changing a base method breaks subclasses that depended on its internals. **Inheriting for code reuse only**: `class Stack(list)` exposes `insert`, `sort` and `__setitem__`, letting callers break stack semantics. **Overriding without calling super()** in `__init__`, leaving base attributes uninitialised.',
        'Subclassing built-ins (`dict`, `list`) is also tricky: their C implementations do not call your overridden methods consistently (overriding `__setitem__` does not affect `update()`). Subclass `collections.UserDict`/`UserList` or the ABCs in `collections.abc` instead.'],
      c: ['warn', 'Prefer shallow hierarchies; subclass UserDict/collections.abc rather than dict/list.'], bad: ['doc'], note: 'class Stack(list): ...   # exposes insert(), sort(), [i] = … : breaks the abstraction', m: ['tree', 'C3', 'careful'] },
    { tag: 'CASE', n: 'Real hierarchy', h: 'Case: reading a real MRO',
      p: ['In Django, `class ArticleDetail(LoginRequiredMixin, DetailView)` has an MRO of over ten classes (`LoginRequiredMixin`, `AccessMixin`, `DetailView`, `SingleObjectTemplateResponseMixin`, `TemplateResponseMixin`, `BaseDetailView`, `SingleObjectMixin`, `ContextMixin`, `View`, `object`). `dispatch()` is defined in several of them, and `super().dispatch()` threads through each.',
        'When debugging such code, print `Cls.__mro__` and search each class for the method name; the first one is what runs, and each `super()` call moves one step right. That single habit makes complex frameworks readable.'],
      c: ['tip', 'Debug inheritance by printing __mro__ and following super() one step at a time.'], on: ['doc'], note: 'for c in ArticleDetail.__mro__: print(c.__name__, "dispatch" in vars(c))', m: ['tree', 'C3', 'debugged'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: inheritance and MRO',
      table: [['Concept', 'Rule'], ['MRO', 'C3: children first, base order kept, each once'], ['super()', 'next class in type(self).__mro__'], ['Cooperative', 'everyone calls super(), kwargs only, pass **kwargs'], ['Mixins', 'small, focused, before the main base'], ['Built-ins', 'subclass UserDict / collections.abc'], ['Debug', 'print __mro__, follow super()']],
      c: ['tip', 'Next: composition and SOLID.'], on: ['base', 'audit', 'ts', 'doc'], note: 'super() follows the MRO, not the family tree you drew.', m: ['tree', 'C3', 'debugged'] },
  ],
  code: { title: 'PYTHON', src: `class Base:
    def save(self):
        return ["Base"]

class AuditMixin(Base):
    def save(self):
        return ["Audit"] + super().save()

class TimestampMixin(Base):
    def save(self):
        return ["Timestamp"] + super().save()

class Document(TimestampMixin, AuditMixin):
    def save(self):
        return ["Document"] + super().save()

print([c.__name__ for c in Document.__mro__])
print(Document().save())               # each class exactly once, MRO order

class Account:
    def __init__(self, *, owner, **kwargs):
        super().__init__(**kwargs)
        self.owner = owner

class Auditable:
    def __init__(self, *, audit_log=None, **kwargs):
        super().__init__(**kwargs)
        self.audit_log = audit_log if audit_log is not None else []

class SavingsAccount(Auditable, Account):
    def __init__(self, *, rate, **kwargs):
        super().__init__(**kwargs)
        self.rate = rate

s = SavingsAccount(owner="Ada", rate=0.04)
print(vars(s), [c.__name__ for c in SavingsAccount.__mro__])

try:
    class X(Base): pass
    class Y(Base, X): pass             # contradicts X's own order
except TypeError as e:
    print("TypeError:", e)` },
  quiz: [
    ['super() inside a mixin calls…', ['Its direct parent', 'The next class in type(self).__mro__', 'object'], 1, 'Which may be a sibling.'],
    ['Why pass **kwargs through cooperative __init__ methods?', ['Speed', 'You do not know which class is next in the MRO', 'Required syntax'], 1, 'Each consumes what it knows.'],
    ['Better than subclassing dict for custom behaviour?', ['collections.UserDict / collections.abc.MutableMapping', 'list', 'object'], 0, 'Built-ins do not call overrides consistently.'],
  ] }),
/* == end inheritance-mro == */
/* == composition-solid == */
'composition-solid': lesson({
  learn: ['Prefer composition over inheritance and explain why', 'Apply each SOLID principle in Python', 'Use dependency injection without frameworks', 'Recognise violations in code reviews', 'Refactor an inheritance hierarchy into composition', 'Know when SOLID is overkill'],
  met: ['Coupling', 'Principles', 'Testability'],
  boxes: [['s', 'S: Single responsibility', 'flag', 'one reason to change'], ['o', 'O: Open/closed', 'layers', 'extend, don’t edit'], ['l', 'L: Liskov', 'scale', 'subtypes substitute'], ['i', 'I: Interface segregation', 'filter', 'small interfaces'], ['d', 'D: Dependency inversion', 'route', 'depend on abstractions'], ['comp', 'Composition', 'graph', 'has-a']],
  steps: [
    { tag: 'SETUP', n: 'Has-a', h: 'Composition: build objects from objects',
      p: ['**Composition** means an object **has** collaborators and delegates to them: an `OrderService` has a `repository`, a `payment_gateway` and a `notifier`, instead of inheriting from them. Each collaborator can be replaced (a fake in tests, a different provider in production) without touching the others.',
        '“Favour object composition over class inheritance” is one of the central principles of the Gang of Four’s *Design Patterns* (1994). Inheritance couples a subclass to its parent’s **implementation**; composition couples an object only to its collaborators’ **interfaces**.'],
      c: ['key', 'Composition: has-a + delegation. Couples to interfaces, not implementations. Prefer it to inheritance.'], on: ['comp'], note: 'class OrderService:\n    def __init__(self, repo, payments, notifier): ...', m: ['low', '—', 'high'] },
    { tag: 'CONCEPT', n: 'Refactor', h: 'From inheritance to composition',
      p: ['Smell: `class EmailNotifier(Logger)`, `class CachedRepo(PostgresRepo)`, `class Stack(list)`. Each inherits to **reuse code**, not because the is-a relationship holds. Refactor: `class EmailNotifier: def __init__(self, logger): self.logger = logger`. Combinations then multiply freely: a caching wrapper around **any** repository (`CachingRepo(inner=PostgresRepo())`), instead of a subclass per combination (`CachedPostgresRepo`, `CachedMySQLRepo`…).',
        'The test: would every caller be happy to receive the subclass wherever the parent is expected, using all the parent’s methods? If not, it is not really is-a, and composition fits better.'],
      c: ['tip', 'Inheriting only to reuse code is a smell; wrap or hold the collaborator instead.'], on: ['comp'], note: 'class CachingRepo:\n    def __init__(self, inner): self.inner = inner\n    def get(self, id): return self.cache.get(id) or self.inner.get(id)', m: ['low', '—', 'high'] },
    { tag: 'THEORY', n: 'S', h: 'S: Single Responsibility Principle',
      p: ['Robert C. Martin’s SOLID principles (early 2000s) start with **SRP**: a module or class should have **one reason to change**, meaning it serves one actor or concern. A `Report` class that queries the database, computes totals, formats HTML and sends email changes whenever the schema, the business rule, the design or the mail provider changes.',
        'Split by reason to change: `ReportQuery` (data access), `ReportCalculator` (rules), `HtmlRenderer` (presentation), `Mailer` (delivery), composed by a small `ReportService`. In Python, responsibilities are often just separate **functions** in separate modules; SRP does not require classes.'],
      c: ['key', 'SRP: one reason to change. Split data access, rules, presentation and delivery.'], on: ['s'], note: 'ReportService(query=ReportQuery(db), calc=Calculator(), render=HtmlRenderer(), send=Mailer())', m: ['lower', 'S', 'high'] },
    { tag: 'THEORY', n: 'O', h: 'O: Open/Closed Principle',
      p: ['Software should be **open for extension, closed for modification**: adding a new case should mean adding code, not editing working code. An `if fmt == "csv": … elif fmt == "json": …` chain must be edited for every new format; a **registry** of exporters (module “Design Patterns in Python”, the `__init_subclass__` factory exercise) or `functools.singledispatch` (module “Functions & Closures”) lets new formats register themselves.',
        'Pythonic tools for OCP: registries, `singledispatch`, strategies passed as functions, plugin entry points. Apply it to axes that actually change (formats, payment providers, notification channels), not everywhere.'],
      c: ['key', 'OCP: new behaviour by adding code (registry, dispatch, strategy), not editing if/elif chains.'], on: ['o'], note: 'EXPORTERS[fmt](rows)   # adding XML = registering a new class, no edits', m: ['lower', 'O', 'high'] },
    { tag: 'THEORY', n: 'L', h: 'L: Liskov Substitution Principle',
      p: ['Barbara Liskov (1987): objects of a subtype must be usable **anywhere** the base type is expected **without breaking correctness**. Concretely, a subclass must not strengthen preconditions (accept less), weaken postconditions (promise less), raise new unexpected exceptions, or remove behaviour. The textbook violation: `Square(Rectangle)` where setting width also changes height breaks code that sets width and height independently.',
        'Python examples: a `ReadOnlyRepo(Repo)` whose `save()` raises NotImplementedError violates LSP; split the interface instead (next principle). A subclass method with an incompatible signature (extra required parameter) breaks callers too; type checkers flag such overrides.'],
      c: ['key', 'LSP: subclasses must honour the parent’s contract; raising NotImplementedError in an override is a red flag.'], on: ['l'], note: 'class ReadOnlyRepo(Repo):\n    def save(self, x): raise NotImplementedError   # violates LSP', m: ['lower', 'L', 'high'] },
    { tag: 'THEORY', n: 'I', h: 'I: Interface Segregation Principle',
      p: ['Clients should not depend on methods they do not use. A fat `Storage` interface with `read`, `write`, `delete`, `list`, `watch` forces a read-only cache adapter to implement or fake five methods. Split into small role interfaces: `Reader`, `Writer`, `Watcher`; a component depends only on what it needs.',
        'In Python, `typing.Protocol` (module “Advanced OOP”) makes small interfaces cheap: `class Reader(Protocol): def read(self, key: str) -> bytes: ...`. Any object with a matching `read` method satisfies it, with no inheritance, which is ISP and duck typing working together.'],
      c: ['key', 'ISP: small role interfaces (Protocols); depend only on the methods you use.'], on: ['i'], note: 'class Reader(Protocol):\n    def read(self, key: str) -> bytes: ...\ndef build_index(src: Reader): ...', m: ['lower', 'I', 'high'] },
    { tag: 'THEORY', n: 'D', h: 'D: Dependency Inversion Principle',
      p: ['High-level policy should not depend on low-level details; **both should depend on abstractions**. `OrderService` should depend on a `PaymentGateway` protocol, not import `StripeClient` directly; the concrete client is passed in (**dependency injection**). Then the business logic can be tested with a fake gateway and switched to another provider without edits.',
        'In Python, dependency injection needs no framework: pass collaborators to `__init__` (constructor injection) with sensible defaults wired in one place (a `create_app()` or `main()` “composition root”). FastAPI’s `Depends()` is DI at the request level.'],
      c: ['key', 'DIP: depend on protocols; inject concrete implementations from one composition root.'], on: ['d', 'comp'], note: 'def create_service(): return OrderService(repo=SqlRepo(engine), payments=StripeGateway(key))', m: ['lower', 'D', 'high'] },
    { tag: 'SOLUTION', n: 'Testability', h: 'Why it matters: tests become trivial',
      p: ['With injected dependencies, a unit test builds the service with **fakes**: `svc = OrderService(repo=InMemoryRepo(), payments=FakeGateway(succeed=True), notifier=RecordingNotifier())`, calls `svc.place_order(...)`, then asserts on the fakes (`notifier.sent == [...]`). No database, no network, no `mock.patch` on import paths, and the tests run in milliseconds.',
        'If a class is hard to test, it usually violates SRP (does too much) or DIP (creates its own dependencies). Testability is the practical measure of good design.'],
      c: ['tip', 'Hard to test = too many responsibilities or hard-wired dependencies. Inject fakes.'], on: ['d', 'comp'], note: 'svc = OrderService(repo=InMemoryRepo(), payments=FakeGateway(), notifier=RecordingNotifier())', m: ['lower', 'SOLID', 'very high'] },
    { tag: 'TRADE-OFF', n: 'Overkill', h: 'Trade-off: when SOLID becomes over-engineering',
      p: ['Principles are means, not goals. A 50-line script does not need protocols, injection and five classes. Python’s functions, modules and duck typing already give much of SOLID for free: a function parameter **is** dependency injection; a dict of functions **is** an open/closed registry.',
        'Apply SOLID at the boundaries that change or need testing (payments, storage, external APIs, notification channels), keep the rest simple, and refactor towards these principles when change actually arrives (“rule of three”). Interviewers like hearing both the principle and this judgement.'],
      c: ['tip', 'Use SOLID where change and testing pressure exist; keep simple code simple.'], on: ['s', 'o', 'l', 'i', 'd'], note: 'function parameter = DI · dict of functions = OCP registry · Protocol = ISP', m: ['lower', 'SOLID', 'judged'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: composition and SOLID',
      table: [['Principle', 'Python tool'], ['Composition', 'hold collaborators, delegate'], ['S', 'split by reason to change (modules, functions, classes)'], ['O', 'registries, singledispatch, strategies'], ['L', 'honour contracts; no NotImplementedError overrides'], ['I', 'small Protocols'], ['D', 'constructor injection + composition root']],
      c: ['tip', 'Next module: advanced OOP (descriptors, slots, dataclasses, ABCs, operators).'], on: ['s', 'o', 'l', 'i', 'd', 'comp'], note: 'Small pieces, clear contracts, injected dependencies.', m: ['lower', 'SOLID', 'judged'] },
  ],
  code: { title: 'PYTHON', src: `from typing import Protocol
from dataclasses import dataclass, field

class PaymentGateway(Protocol):
    def charge(self, customer_id: int, amount: float) -> str: ...

class Notifier(Protocol):
    def send(self, to: int, message: str) -> None: ...

class Repo(Protocol):
    def add(self, order: dict) -> int: ...

class OrderService:                                    # depends on abstractions only
    def __init__(self, repo: Repo, payments: PaymentGateway, notifier: Notifier):
        self.repo, self.payments, self.notifier = repo, payments, notifier
    def place_order(self, customer_id: int, amount: float) -> int:
        receipt = self.payments.charge(customer_id, amount)
        order_id = self.repo.add({"customer": customer_id, "amount": amount, "receipt": receipt})
        self.notifier.send(customer_id, f"Order {order_id} confirmed")
        return order_id

@dataclass
class InMemoryRepo:
    rows: list = field(default_factory=list)
    def add(self, order):
        self.rows.append(order); return len(self.rows)

class FakeGateway:
    def charge(self, customer_id, amount): return f"fake-receipt-{customer_id}-{amount}"

@dataclass
class RecordingNotifier:
    sent: list = field(default_factory=list)
    def send(self, to, message): self.sent.append((to, message))

notifier = RecordingNotifier()
svc = OrderService(InMemoryRepo(), FakeGateway(), notifier)
print(svc.place_order(7, 499.0), notifier.sent)

class CachingRepo:                                     # composition, not CachedXRepo subclasses
    def __init__(self, inner): self.inner, self.cache = inner, {}
    def add(self, order):
        oid = self.inner.add(order); self.cache[oid] = order; return oid
print(OrderService(CachingRepo(InMemoryRepo()), FakeGateway(), notifier).place_order(8, 99.0))` },
  quiz: [
    ['ReadOnlyRepo(Repo) with save() raising NotImplementedError violates…', ['SRP', 'LSP', 'OCP'], 1, 'Subtype breaks the contract.'],
    ['Simplest dependency injection in Python?', ['A DI framework', 'Pass collaborators into __init__', 'Global variables'], 1, 'Constructor injection.'],
    ['Adding a format requires editing an if/elif chain. Which principle is strained?', ['Open/closed', 'Liskov', 'Interface segregation'], 0, 'Use a registry or dispatch.'],
  ] }),
/* == end composition-solid == */
};
