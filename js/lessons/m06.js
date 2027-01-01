import { lesson } from '../mk.js';
export default {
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
/* == classes-instances == */
'classes-instances': lesson({
  min: 34,
  learn: ["Explain what the class object and the instance are, and what each of them stores","Trace what happens between Boat(...) and the finished object","Tell reading an attribute from writing one, and avoid the shared list","Choose between instance, class and static method","Offer further ways of construction with classmethod","Write a __repr__ that helps, and decide when no class is needed"],
  met: ["Input", "Operation", "Result"],
  boxes: [["cls","Class object","layers","Boat"],["inst","Instance","cube","ida"],["new","__new__","sparkle","creates"],["init","__init__","gear","fills in"],["meth","Methods","code","self, cls or nothing"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Two objects", h: "What is there after class Boat?", 
      p: ["A boat rental writes `class Boat:` with a few methods, and then `ida = Boat(\"Ida\", 4)`. In many languages a class is a plan that exists only in the source code. In Python it is an **object**: after the `class` statement there is something in memory, bound to the name `Boat`, that you can print, pass to a function or put into a dictionary. Calling it gives a second object, the instance. Its type is the class, and the type of the class is `type`.",
          "Each of them has a place of its own for its data. The **class** keeps what all the boats have in common: the methods and things like `HARBOUR = \"Ulm\"`. The **instance** keeps only what makes this boat different: name and seats. Ten thousand boats have ten thousand small dictionaries, but each method exists once. Whoever has this picture in mind, one shelf for all and one drawer per boat, can answer almost every question of this lesson by drawing arrows."],
      c: ["key","The class is an object with the common things. The instance has only its own data and points to its class."], on: ["cls"], o: {"mem":{"l":"Two objects","c":["ida = Boat(\"Ida\", 4)","type(ida), type(Boat)","Boat, type: both are objects"],"hl":[2]}},
      f: [["cls","mem","good","type(ida), type(Boat)"]], note: "vars(Boat) → methods, HARBOUR      vars(ida) → {'name': 'Ida', 'seats': 4}", m: ["ida = Boat(\"Ida\", 4)","type(ida), type(Boat)","Boat, type: both are objects"] },
    { tag: "THEORY", n: "The class body", h: "When does the code in the class run?", 
      p: ["At once, from top to bottom, when the `class` statement is reached. The body is ordinary code: it can contain a `print`, an `if` or a loop. Python runs it with an empty dictionary as its namespace, and every name that is assigned there, also by `def`, lands in it. At the end `type(name, bases, namespace)` makes the class object out of it. So `def` in a class creates a normal function, and nothing else, which is stored under its name in the class.",
          "Two consequences surprise people. A default or a list in the body is created **once**, when the module is imported, and not for each instance. And the names of the body are not visible inside the methods: a method sees its local names, the module and the built-in names, but not its class. `HARBOUR` alone gives a `NameError` there; you write `self.HARBOUR` or `Boat.HARBOUR`. The same holds for the inner part of a comprehension in the class body."],
      c: ["key","The body runs once, like a function without a call. Its names become the attributes of the class."], on: ["cls"], o: {"mem":{"l":"The class body","c":["class Boat: HARBOUR = \"Ulm\"; def where(self): return HARBOUR","the method looks in local, module, built-in","NameError: write self.HARBOUR"],"hl":[2]}},
      f: [["cls","mem","good","the method looks in local, module, built-in"]], note: "class Boat: …   ≡   Boat = type(\"Boat\", (), {\"HARBOUR\": \"Ulm\", \"where\": where})", m: ["class Boat: HARBOUR = \"Ulm\"; def where(self): return HARBOUR","the method looks in local, module, built-in","NameError: write self.HARBOUR"] },
    { tag: "THEORY", n: "Creation", h: "What happens in Boat(\"Ida\", 4)?", 
      p: ["Calling a class is calling an object, so `type.__call__` runs. It does two things. First `obj = Boat.__new__(Boat, \"Ida\", 4)`: an empty instance is created, nearly always by `object.__new__`. Then, **if** `obj` is an instance of `Boat`, `obj.__init__(\"Ida\", 4)` fills it in. Finally `obj` is returned. So `__init__` is not really the constructor: when it begins, the object is already there, as `self`.",
          "From this three rules follow. `__init__` must return `None`, or you get a `TypeError`, for its result would be thrown away. If `__new__` returns something else, such as a number, `__init__` is skipped. And if `__init__` raises, there is no object for the caller: the half-finished one is dropped. That makes `__init__` the right place to refuse nonsense, such as a boat with minus two seats: then no invalid boat can ever exist."],
      c: ["key","`__new__` creates, `__init__` fills in. Raise in `__init__`, and no invalid object ever reaches the caller."], on: ["new"], o: {"mem":{"l":"Creation","c":["Boat(\"Ida\", -2)","__new__ creates, __init__ raises ValueError","the caller gets no boat at all"],"hl":[2]}},
      f: [["new","mem","good","__new__ creates, __init__ raises ValueError"]], note: "obj = Boat.__new__(Boat, \"Ida\", 4) → obj.__init__(\"Ida\", 4) → return obj", m: ["Boat(\"Ida\", -2)","__new__ creates, __init__ raises ValueError","the caller gets no boat at all"] },
    { tag: "CONCEPT", n: "self", h: "Where does self come from?", 
      p: ["From the dot. `ida.rent(2)` looks for `rent`, does not find it in the boat, but finds a function in the class, and because it was reached **through an instance**, Python ties the two together into a *bound method*. The call then hands over the instance as the first argument: `Boat.rent(ida, 2)`. Both lines do the same. So `self` is no keyword but an ordinary parameter, and the name is only a convention that everybody keeps.",
          "Now two error messages explain themselves. “takes 1 positional argument but 2 were given” means that `self` is missing in the `def`: the second one is the boat. And a bare `name` inside a method is a local or global variable, never an attribute, so you always write `self.name`. A bound method is an object too: `callback = ida.rent` remembers its boat, and the boat stays alive as long as somebody keeps the callback. How the dot does that is shown by the lesson “Descriptors”."],
      c: ["key","`ida.rent(2)` is `Boat.rent(ida, 2)`. The dot supplies `self`."], on: ["meth"], o: {"mem":{"l":"self","c":["def rent(hours): … and ida.rent(2)","the boat is handed over as well","TypeError: takes 1 argument but 2 were given"],"hl":[2]}},
      f: [["meth","mem","good","the boat is handed over as well"]], note: "m = ida.rent; m.__self__ is ida; m.__func__ is Boat.rent", m: ["def rent(hours): … and ida.rent(2)","the boat is handed over as well","TypeError: takes 1 argument but 2 were given"] },
    { tag: "CONCEPT", n: "Read and write", h: "Why is reading not the mirror of writing?", 
      p: ["**Reading** `ida.HARBOUR` asks the instance first and then the class with its parents; the first hit counts. **Writing** `ida.HARBOUR = \"Bonn\"` does not search at all: it puts the value into the drawer of this one boat. From now on this boat shows Bonn, all the others still Ulm, and `del ida.HARBOUR` uncovers the common value again. The class attribute is *shadowed*, not changed. So class attributes are good default values.",
          "The combination of both is treacherous: `self.count += 1` means `self.count = self.count + 1`. It **reads** from the class and **writes** into the instance. The common counter stays 0 for ever, and each boat has a 1 of its own. To change something common, name the class: `Boat.count += 1` counts all boats, `type(self).count += 1` counts per concrete class. Set all the instance attributes in `__init__`, even if the value is only `None`: then a reader sees them all in one place."],
      c: ["warn","`self.count += 1` reads from the class and writes into the instance. Change common values through the class."], on: ["inst"], o: {"mem":{"l":"Read and write","c":["Boat.count is 0, then self.count += 1 in two boats","read 0 above, write 1 below","Boat.count is still 0"],"hl":[2]}},
      f: [["inst","mem","good","read 0 above, write 1 below"]], note: "Boat.count += 1        # common      type(self).count += 1   # per class", m: ["Boat.count is 0, then self.count += 1 in two boats","read 0 above, write 1 below","Boat.count is still 0"] },
    { tag: "PROBLEM", n: "The shared list", h: "Why does Ida have the trips of Max?", 
      p: ["`class Boat: trips = []` looks like “every boat has a list of trips”. It means: **the class** has one list. `self.trips.append(\"lake\")` only reads `self.trips`, finds the list in the class, and changes this one object. Nothing is assigned, so nothing gets into the drawer of the boat. All boats show the same trips. With a number the error would have been visible at once, with a list everything seems to work, as long as there is only one boat, for example in the test.",
          "The remedy is one line in `__init__`: `self.trips = []`. It runs for each boat and creates a new list each time. The same trap sits in default arguments, `def __init__(self, trips=[])`: this list, too, is created once. Use `None` as the default. Related is the opposite error: `self.trips = trips` stores the list of the **caller**, who may go on changing it. If the boat should have its own, copy it: `self.trips = list(trips)`. A dataclass refuses a mutable default with an error."],
      c: ["warn","Mutable things belong into `__init__`. In the class body there is only one for all."], bad: ["cls"], o: {"mem":{"l":"The shared list","c":["two boats, a.trips.append(\"lake\")","found in the class, changed in place","b.trips == [\"lake\"]"],"hl":[2]}},
      f: [["cls","mem","bad","found in the class, changed in place"]], note: "def __init__(self, name, trips=()): self.trips = list(trips)", m: ["two boats, a.trips.append(\"lake\")","found in the class, changed in place","b.trips == [\"lake\"]"] },
    { tag: "CONCEPT", n: "Three kinds", h: "self, cls or nothing?", 
      p: ["Most methods work with one object and take `self`. A `@classmethod` takes the **class** on which it was called, by custom `cls`; it does not need an object yet, or it changes something common. A `@staticmethod` gets nothing and is a normal function that lives in the class because it belongs there by its subject. All three can be called on the class and on an instance. Since 3.10 static methods can also be called directly inside the class body.",
          "To choose, ask what the body uses. Does it use `self`? Instance method. Does it create objects or read class attributes? `classmethod`, for then a subclass gets its own kind: `SailingBoat.from_text(…)` gives a `SailingBoat`. None of it? Then a plain function in the module is mostly the better place; a class is not a drawer for functions. A `staticmethod` is worthwhile if subclasses should be able to replace it, or if it is part of the vocabulary of the class."],
      c: ["key","Uses `self`: instance method. Creates objects: `classmethod`. Uses nothing: mostly a function in the module."], on: ["meth"], o: {"mem":{"l":"Three kinds","c":["SailingBoat.from_text(\"Ida;4\")","cls is SailingBoat","a SailingBoat, without any code in the subclass"],"hl":[2]}},
      f: [["meth","mem","good","cls is SailingBoat"]], note: "@classmethod · def from_text(cls, text): name, seats = text.split(\";\"); return cls(name, int(seats))", m: ["SailingBoat.from_text(\"Ida;4\")","cls is SailingBoat","a SailingBoat, without any code in the subclass"] },
    { tag: "SOLUTION", n: "More ways in", h: "How do you offer several constructors?", 
      p: ["Python has one `__init__` per class, no overloading. The tempting way out is an `__init__(self, name=None, text=None, row=None, file=None)` with many `if`s, in which nobody knows any more which combinations are allowed. Better: `__init__` takes the finished fields, as simple as possible, and every other way gets a **name of its own** as a classmethod: `Boat.from_text(\"Ida;4\")`, `Boat.from_row(row)`. Such names say more than overloading does. You know them already: `dict.fromkeys`, `date.fromisoformat`, `datetime.now`.",
          "Every one of these ways ends in `cls(…)` and therefore passes the same checks. So there is exactly one place that decides what a valid boat is. Reading files or asking the network does not belong into `__init__` either: an object that needs the internet in order to exist can hardly be tested. And an asynchronous construction is not possible in `__init__` at all, as it cannot `await`; there an `async` classmethod, `await Boat.load(7)`, is the usual form."],
      c: ["key","One plain `__init__` with the finished fields, and named classmethods for all other ways."], on: ["init"], o: {"mem":{"l":"More ways in","c":["\"Ida;4\" from a file","Boat.from_text → cls(\"Ida\", 4)","the same checks as for Boat(\"Ida\", 4)"],"hl":[2]}},
      f: [["init","mem","good","Boat.from_text → cls(\"Ida\", 4)"]], note: "Boat(\"Ida\", 4) · Boat.from_text(\"Ida;4\") · Boat.from_row(row) · await Boat.load(7)", m: ["\"Ida;4\" from a file","Boat.from_text → cls(\"Ida\", 4)","the same checks as for Boat(\"Ida\", 4)"] },
    { tag: "CONCEPT", n: "When __new__?", h: "Who has to write __new__?", 
      p: ["Hardly anybody. There are two honest reasons. First, **immutable** parents: a `str` or `int` gets its value at birth, and in `__init__` it is too late. `class Code(str)` that wants to store capital letters must do so in `__new__`: `return super().__new__(cls, text.upper())`. Second, if the call should *not always* give a new object: a cache that hands out the same `Colour(\"red\")` each time, or a subclass chosen by the arguments, as `pathlib.Path` chose it for a long time.",
          "In the second case a trap is waiting. `type.__call__` runs `__init__` after **every** call, also if `__new__` returned an old object from the cache. Then the counter of the existing boat is set back to 0 without a word. So either write no `__init__` and fill in the new object in `__new__`, or leave the whole thing and take a function: `def get_colour(name)` with a cache in front of an ordinary class surprises nobody. The lesson “Singleton” compares the variants."],
      c: ["warn","`__init__` runs again even if `__new__` returns an old object."], bad: ["new"], o: {"mem":{"l":"When __new__?","c":["Colour(\"red\") twice, cached in __new__","__init__ runs twice","the same object, set back the second time"],"hl":[2]}},
      f: [["new","mem","bad","__init__ runs twice"]], note: "class Code(str): · def __new__(cls, text): return super().__new__(cls, text.upper())", m: ["Colour(\"red\") twice, cached in __new__","__init__ runs twice","the same object, set back the second time"] },
    { tag: "CONCEPT", n: "repr & str", h: "What does a boat look like in the log?", 
      p: ["Without your help like this: `<__main__.Boat object at 0x7f3a…>`. In a list of 50 boats that is useless. `__repr__` is the text for **developers**: unambiguous, if possible like the call that would create the object, `Boat('Ida', seats=4)`. It appears in the REPL, in the debugger, in assertion errors of pytest, in log lines and for each element when a list is printed. `__str__` is the text for **users**; `print` and f-strings use it, and if it is missing, they take `__repr__`.",
          "So write `__repr__` first, and `__str__` only if somebody other than you will read it. Use `{self.name!r}` for the parts, so that the text `4` can be told from the number 4, and `type(self).__name__` instead of the written name, so that subclasses show their own. A repr must be cheap and must never raise: the debugger calls it also for half-finished objects. And it must not contain secrets, for it lands in the log. A dataclass writes it for you."],
      c: ["key","Always `__repr__`, looking like the call. `__str__` only for people who do not program."], on: ["inst"], o: {"mem":{"l":"repr & str","c":["print([ida])","the list calls repr(ida)","[Boat('Ida', seats=4)] instead of an address"],"hl":[2]}},
      f: [["inst","mem","good","the list calls repr(ida)"]], note: "def __repr__(self): return f\"{type(self).__name__}({self.name!r}, seats={self.seats})\"", m: ["print([ida])","the list calls repr(ida)","[Boat('Ida', seats=4)] instead of an address"] },
    { tag: "THEORY", n: "The drawer", h: "What does an instance cost?", v: "Python 3.13", 
      p: ["Formally every instance has a dictionary, `ida.__dict__`. But Python saves. All boats have the same **names** of attributes, so these are stored only once, in the class, and each boat keeps only its values. Since 3.13 they usually stand directly in the object, without any dictionary; it is made only when somebody asks for it with `vars(ida)`. For three attributes a boat then needs about 50 to 100 bytes, not counting the values themselves.",
          "This works only as long as the boats are built **alike**: the same attributes in the same order, all of them set in `__init__`. Whoever adds `self.note` to some boats later, in different orders, loses a part of the saving, and the interpreter can no longer shorten the access `self.seats` so well. Setting an unknown name is allowed, and so `ida.seat = 5` with a missing s goes unnoticed. If this matters, or if there are millions of objects, take `__slots__`; the module “Advanced OOP” measures it."],
      c: ["key","Same attributes, same order, all in `__init__`: smaller, faster, and readable in one place."], on: ["inst"], o: {"mem":{"l":"The drawer","c":["10,000 boats with 3 attributes","names once in the class, values in each boat","ida.seat = 5 is still accepted, a typing error"],"hl":[2]}},
      f: [["inst","mem","good","names once in the class, values in each boat"]], note: "vars(ida) is ida.__dict__        # creates the dictionary if it was not there", m: ["10,000 boats with 3 attributes","names once in the class, values in each boat","ida.seat = 5 is still accepted, a typing error"] },
    { tag: "CONCEPT", n: "Asking the kind", h: "isinstance or type(x) ==?", 
      p: ["`isinstance(x, Boat)` also says yes for a `SailingBoat`, and so it should: whoever works with boats can also work with sailing boats. `type(x) is Boat` demands exactly this class and breaks as soon as somebody derives from it, or a test passes a stand-in. The exact form is right in few places, such as serialisation, where the class name is written down. `isinstance` also takes a tuple, `isinstance(x, (int, float))`, or since 3.10 `int | float`. Keep in mind that `True` is an `int` as well.",
          "Before you ask at all: do you need the answer? A chain of `if isinstance(x, Boat) … elif isinstance(x, Canoe)` in many places means that the difference belongs **into** the classes, as a method that each of them has. Then a third kind of boat needs no change in the chain. Asking is fine at the edges: when data comes in from outside, and in `__eq__`, where a foreign type gets `NotImplemented`. And `match` offers a readable form for it."],
      c: ["key","`isinstance`, not `type() ==`. And if you ask often, a method is missing."], on: ["cls"], o: {"mem":{"l":"Asking the kind","c":["type(x) is Boat with a SailingBoat","exact comparison","False, although it is a boat"],"hl":[2]}},
      f: [["cls","mem","good","exact comparison"]], note: "isinstance(x, (Boat, Canoe))   ·   x.price(hours)   # better: each kind knows its own", m: ["type(x) is Boat with a SailingBoat","exact comparison","False, although it is a boat"] },
    { tag: "TRADE-OFF", n: "Class or not?", h: "Does everything need a class?", 
      p: ["No. A class is worthwhile if data and **rules** belong together: a boat cannot be rented twice at the same time, and only its own methods change the state. It is worthwhile if there are many things with a state of their own, several kinds with the same interface, or something with a beginning and an end, such as a connection. A class with `__init__` and one single method, used only once, is a function in disguise: `PriceCalculator(hours).calculate()` is `price(hours)`.",
          "If only fields belong together without rules, take a `@dataclass` or a `NamedTuple`; that is a class too, but without the typing work. For loose data from JSON a `dict` is enough, as long as it is passed through only a few functions. The sign for the opposite direction: ten functions that all take the same dictionary as their first argument. That is a class that nobody has written down yet, and the first argument is its `self`."],
      c: ["key","State plus rules: class. Only fields: dataclass. Only calculation: function."], on: ["cls"], o: {"mem":{"l":"Class or not?","c":["class with __init__ and one method","no state between calls","a function says it in one line"],"hl":[2]}},
      f: [["cls","mem","good","no state between calls"]], note: "@dataclass · class Booking: boat: str; hours: int = 1", m: ["class with __init__ and one method","no state between calls","a function says it in one line"] },
    { tag: "RECAP", n: "Recap", h: "What do you take along?", 
      p: ["The class is an object with the common things, the instance a drawer with its own. The body runs once. `Boat(\"Ida\", 4)` creates with `__new__` and fills in with `__init__`, and whoever raises there prevents an invalid boat. The dot hands over `self`. Reading searches upwards, writing stays below, and a mutable thing in the class body belongs to all. Further ways of construction are classmethods, and `__repr__` makes the log readable.",
          "The rental now has a `Boat` that refuses negative seats, its own list of trips per boat, `Boat.from_text` for the old file, and a line in the log that says which boat is meant. What is still missing: anybody can write `ida.seats = -2` afterwards, and the check in `__init__` does not notice. In other languages one would now write getters and setters. Python has something better for it, and that is the next lesson."],
      c: ["key","Common things in the class, own things in `__init__`, and a repr for every class."], on: ["cls"], o: {"mem":{"l":"Recap","c":["Boat.from_text(\"Ida;4\")","cls → __new__ → __init__ → check","Boat('Ida', seats=4)"],"hl":[2]}},
      f: [["cls","mem","good","cls → __new__ → __init__ → check"]], note: "read: instance → class → parents      write: always the instance", m: ["Boat.from_text(\"Ida;4\")","cls → __new__ → __init__ → check","Boat('Ida', seats=4)"],
      table: [["Topic","Rule"],["Creation","__new__ creates, __init__ fills in and refuses"],["self","supplied by the dot: Boat.rent(ida, 2)"],["Common value","change it with Boat.x = …, not with self.x"],["List in the body","one for all; create it in __init__"],["Methods","self for one, cls for constructors, static rarely"],["Constructors","one plain __init__, named classmethods"],["repr","like the call, with !r and type(self).__name__"]] },
  ],
  code: { title: 'PYTHON', name: "boats.py", src: `class Boat:
    HARBOUR = "Ulm"                                     # common
    count = 0

    def __init__(self, name, seats, trips=()):
        if seats < 1: raise ValueError(f"{name}: {seats} seats")
        self.name, self.seats = name, seats
        self.trips = list(trips)                        # a list of its own, not that of the caller
        Boat.count += 1                                 # through the class

    @classmethod
    def from_text(cls, text):
        name, seats = text.split(";")
        return cls(name, int(seats))                    # cls: the class on which it was called

    @staticmethod
    def price(hours): return 12 * hours

    def rent(self, hours, where):
        self.trips.append(where)
        return self.price(hours)

    def __repr__(self): return f"{type(self).__name__}({self.name!r}, seats={self.seats})"

class SailingBoat(Boat): pass

ida, max_ = Boat("Ida", 4), SailingBoat.from_text("Max;2")
print([ida, max_], Boat.count)
print(ida.rent(2, "lake"), Boat.rent(ida, 1, "river"), ida.trips, max_.trips)

ida.HARBOUR = "Bonn"                                    # covers the common value for this boat only
print(ida.HARBOUR, max_.HARBOUR, vars(ida))
del ida.HARBOUR
print(ida.HARBOUR)
try: Boat("Tub", -2)
except ValueError as e: print("refused:", e, "| count is still", Boat.count)
m = ida.rent
print(m.__self__ is ida, m.__func__ is Boat.rent, type(ida) is Boat, type(Boat) is type)`, out: `[Boat('Ida', seats=4), SailingBoat('Max', seats=2)] 2
24 12 ['lake', 'river'] []
Bonn Ulm {'name': 'Ida', 'seats': 4, 'trips': ['lake', 'river'], 'HARBOUR': 'Bonn'}
Ulm
refused: Tub: -2 seats | count is still 2
True True True True
` },
  codes: [{ title: 'PYTHON', name: "creation.py", src: `class Traced:
    print("the body runs, once")
    def __new__(cls, *args):
        print("  __new__ ", cls.__name__, args)
        return super().__new__(cls)
    def __init__(self, x):
        print("  __init__", x)
        self.x = x
print("x =", Traced(5).x)

def by_hand(cls, *args):
    """What type.__call__ does."""
    obj = cls.__new__(cls, *args)
    if isinstance(obj, cls): obj.__init__(*args)
    return obj
print("x =", by_hand(Traced, 6).x)

class Code(str):                                        # immutable: the value has to be right at birth
    def __new__(cls, text): return super().__new__(cls, text.upper())
print(Code("ulm-7"), isinstance(Code("x"), str))

class Cached:
    seen = {}
    def __new__(cls, name):
        if name not in cls.seen: cls.seen[name] = super().__new__(cls)
        return cls.seen[name]
    def __init__(self, name): self.name, self.used = name, 0      # runs each time!
a = Cached("red"); a.used = 3
b = Cached("red")
print("same object:", a is b, "| used:", a.used, "(set back)")`, out: `the body runs, once
  __new__  Traced (5,)
  __init__ 5
x = 5
  __new__  Traced (6,)
  __init__ 6
x = 6
ULM-7 True
same object: True | used: 0 (set back)
` }, { title: 'PYTHON', name: "traps.py", src: `class Shared:
    trips = []                                          # one list, in the class
    count = 0
    def go(self, where):
        self.trips.append(where)                        # reads only: changes the common list
        self.count += 1                                 # reads above, writes below
a, b = Shared(), Shared()
a.go("lake"); b.go("river")
print("trips of b:", b.trips, "| own entries:", vars(b), "| Shared.count:", Shared.count)

class Boat:
    HARBOUR = "Ulm"
    def where(self): return HARBOUR                     # the class body is not a scope for methods
    def right(self): return self.HARBOUR
try: Boat().where()
except NameError as e: print(type(e).__name__, "|", Boat().right())

class Wrong:
    def rent(hours): return hours                       # self is missing
try: Wrong().rent(2)
except TypeError as e: print(e)

class Returns:
    def __init__(self): return 5
try: Returns()
except TypeError as e: print(e)

boat = Boat()
boat.harbor = "Bonn"                                    # a typing error is a new attribute
print(vars(boat), boat.HARBOUR)
print(isinstance(True, int), type(True) is int, isinstance(5, int | str))`, out: `trips of b: ['lake', 'river'] | own entries: {'count': 1} | Shared.count: 0
NameError | Ulm
Wrong.rent() takes 1 positional argument but 2 were given
__init__() should return None, not 'int'
{'harbor': 'Bonn'} Ulm
True False True
` }],
  quiz: [["What runs first in Boat(\"Ida\", 4)?",["__init__","__new__","the class body"],1,"__new__ creates the object, __init__ fills it in. The body ran long ago, once."],["count = 0 stands in the class, self.count += 1 in a method. What happens?",["The common counter grows","An error","The instance gets its own count, the class keeps 0"],2,"Read above, written below. Use Boat.count += 1."],["How do you offer “a boat from a line of text”?",["A second __init__","A classmethod from_text that returns cls(…)","A global function with type checks"],1,"It has a name, and subclasses get their own kind."]],
  cheat: ["Class: methods and common values, once. Instance: own values. `type(ida) is Boat`, `type(Boat) is type`.","`Boat(…)`: `__new__` creates → `__init__` fills in (returns None). Raise there: no invalid object.","`ida.rent(2)` is `Boat.rent(ida, 2)`. Inside always `self.name`.","Read: instance → class → parents. Write: always the instance. Common: `Boat.count += 1`.","Lists and dicts into `__init__`, default `None` or `()`, copy those of the caller.","`self` one object · `cls` constructors · static: mostly better a function.","`__repr__`: `f\"{type(self).__name__}({self.name!r})\"`. Never expensive, never secrets.","`isinstance`, not `type() ==`. Only fields: `@dataclass`. Only calculation: function."],
}),
/* == end classes-instances == */
};
