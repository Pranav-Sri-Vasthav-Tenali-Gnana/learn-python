import { lesson } from '../mk.js';
export default {
/* == copying-equality == */
'copying-equality': lesson({
  learn: ['Choose between assignment, shallow copy and deep copy', 'Customise copying with __copy__ and __deepcopy__', 'Implement __eq__ correctly (and return NotImplemented)', 'Keep __eq__ and __hash__ consistent', 'Explain why dict keys must be immutable', 'Use dataclasses to generate these methods'],
  met: ['Copies', 'Equality', 'Hashable'],
  boxes: [['assign', 'Assignment', 'key', 'same object'], ['shallow', 'Shallow copy', 'layers', 'new outer, shared inner'], ['deep', 'Deep copy', 'grid', 'new all the way down'], ['eq', '__eq__', 'scale', 'value equality'], ['hash', '__hash__', 'filter', 'dict/set buckets']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'grid = [[0, 0], [0, 0]]', c: ['assign → same outer list', 'shallow → new outer, SAME rows', 'deep → new outer, new rows'] } },
  steps: [
    { tag: 'SETUP', n: 'Three levels', h: 'Assignment, shallow copy and deep copy',
      p: ['There are three ways to “copy” a nested structure, and they behave very differently. **Assignment** (`b = a`) copies nothing. A **shallow copy** (`copy.copy(a)`, `a.copy()`, `list(a)`, `a[:]`, `dict(a)`) creates a new outer container whose elements are the **same objects** as the original’s. A **deep copy** (`copy.deepcopy(a)`) recursively copies the contained objects too.',
        'For flat structures of immutables (a list of ints), shallow and deep copies behave the same. The difference appears with nesting: a shallow copy of a list of lists shares the inner lists. Try the “Shallow vs deep copy” example in the Visualizer and follow the arrows.'],
      c: ['key', 'Shallow copy: new container, same elements. Deep copy: new container and new (copied) elements, recursively.'], on: ['assign', 'shallow', 'deep'], note: 'b = a  ·  b = a.copy()  ·  b = copy.deepcopy(a)', m: ['3 kinds', '—', '—'] },
    { tag: 'CONCEPT', n: 'Shallow', h: 'Shallow copies share their elements',
      p: ['With `grid = [[0, 0], [0, 0]]` and `s = copy.copy(grid)`, `s is grid` is False but `s[0] is grid[0]` is True. So `s.append([1, 1])` does not affect `grid` (different outer lists), while `s[0][0] = 9` **does** (same inner row).',
        'Shallow copies are usually what you want for flat data and for “I want to add or remove items without affecting the caller”. They are cheap: O(n) in the number of top-level items, regardless of how deep the structure goes.'],
      c: ['warn', 'Mutating an inner object through a shallow copy changes the original too.'], on: ['shallow'], o: { mem: { hl: [1] } }, note: 's = copy.copy(grid);  s[0] is grid[0] → True;  s[0][0] = 9 → grid changes', m: ['3 kinds', '—', '—'] },
    { tag: 'THEORY', n: 'Deep copy', h: 'Theory: how deepcopy works (and the memo)',
      p: ['`copy.deepcopy(x)` walks the object graph recursively. It keeps a **memo** dictionary from `id(original)` to its copy, for two reasons: objects referenced twice in the original are copied **once** (so shared structure stays shared in the copy), and **cycles** (a list containing itself, parent ↔ child objects) do not cause infinite recursion.',
        'Immutable atoms (ints, strings, tuples of immutables) are returned as-is rather than copied. Deep copies can be slow and memory-hungry for big graphs, and they copy things you may not want copied (cached connections, large arrays). If you find yourself deep-copying often, consider immutable data structures instead.'],
      c: ['key', 'deepcopy uses a memo: shared objects stay shared, cycles are safe, immutables are reused.'], on: ['deep'], o: { mem: { hl: [2] } }, note: 'a = [1]; pair = [a, a]; c = copy.deepcopy(pair);  c[0] is c[1] → True (memo)', m: ['3 kinds', '—', '—'] },
    { tag: 'SOLUTION', n: 'Custom copy', h: 'Customising copying: __copy__ and __deepcopy__',
      p: ['Classes can control copying. `__copy__(self)` returns a shallow copy; `__deepcopy__(self, memo)` returns a deep copy and must use the `memo` (pass it to nested `copy.deepcopy(value, memo)` calls). Typical reason: an object holds a resource that must **not** be copied (a database connection, a lock, a large read-only model) but other state that must be.',
        'Example: `def __deepcopy__(self, memo): new = type(self).__new__(type(self)); memo[id(self)] = new; new.config = copy.deepcopy(self.config, memo); new.conn = self.conn; return new`. Register `memo[id(self)]` before copying children so cycles back to `self` resolve to the new object.'],
      c: ['tip', 'Override __deepcopy__ to share resources (connections, locks, models) while copying data.'], on: ['deep'], note: 'def __deepcopy__(self, memo): new = …; memo[id(self)] = new; new.data = copy.deepcopy(self.data, memo)', m: ['3 kinds', '—', '—'] },
    { tag: 'THEORY', n: 'Equality', h: 'Theory: how == is resolved',
      p: ['`a == b` calls `type(a).__eq__(a, b)`. If that returns the special value **`NotImplemented`**, Python tries the reflected `type(b).__eq__(b, a)`; if both decline, it falls back to identity (`a is b`). There is one twist: if `type(b)` is a **subclass** of `type(a)`, the subclass’s method is tried first, so subclasses can override comparisons with their parent.',
        'Rule for your own `__eq__`: compare only with types you understand, and **return `NotImplemented`** (not False) otherwise. Returning False blocks the other operand from answering. `!=` uses `__ne__`, which by default inverts `__eq__`, so you rarely need to write it.'],
      c: ['key', 'In __eq__, return NotImplemented for unknown types so Python can try the other operand.'], on: ['eq'], note: 'def __eq__(self, other): if not isinstance(other, Money): return NotImplemented; return (self.amount, self.cur) == (other.amount, other.cur)', m: ['3 kinds', '__eq__', '—'] },
    { tag: 'THEORY', n: 'Hashing', h: 'Theory: hashing and why keys must not change',
      p: ['Dicts and sets are **hash tables**: to find a key, Python computes `hash(key)` to pick a bucket, then compares candidates with `==`. That only works if **equal objects have equal hashes** and the hash **never changes** while the object is in the table. If you mutate a key after inserting it, its hash would change and the dict could never find it again.',
        'That is why mutable built-ins (list, dict, set) are **unhashable** (`hash([])` raises TypeError) and why tuples are hashable only if all their elements are. Default objects of your classes hash by identity and compare by identity, which is consistent. The moment you define `__eq__`, Python sets `__hash__ = None` (unhashable) unless you also define `__hash__`, to stop you breaking the rule.'],
      c: ['key', 'Equal objects must have equal hashes, and a key’s hash must never change. Defining __eq__ removes __hash__.'], on: ['hash', 'eq'], note: 'hash((1, 2)) ✓  ·  hash([1, 2]) ✗ TypeError  ·  define __eq__ → __hash__ becomes None', m: ['3 kinds', '__eq__', '__hash__'] },
    { tag: 'SOLUTION', n: 'Consistent pair', h: 'Writing __eq__ and __hash__ together',
      p: ['For a value object, hash the **same fields** you compare, as a tuple: `def __hash__(self): return hash((self.amount, self.currency))`. Make those fields effectively immutable (read-only properties, or `@dataclass(frozen=True)`), so the hash cannot change. If objects must stay mutable, do **not** make them hashable: leave `__hash__ = None` and use an ID as the dict key instead.',
        'A subtle point: `hash()` of strings is **randomised per process** (PYTHONHASHSEED) as a defence against hash-flooding attacks, so never persist hashes or rely on set iteration order across runs.'],
      c: ['tip', 'Hash exactly the fields you compare, keep them immutable. Never store hash() values across runs.'], on: ['hash', 'eq'], note: 'def __hash__(self): return hash((self.amount, self.currency))', m: ['3 kinds', '__eq__', '__hash__'] },
    { tag: 'SOLUTION', n: 'dataclasses', h: 'Let dataclasses generate it',
      p: ['`@dataclass` generates `__init__`, `__repr__` and `__eq__` (comparing fields as a tuple). `@dataclass(frozen=True)` also makes instances immutable (assigning raises `FrozenInstanceError`) and generates `__hash__` from the fields, giving you a correct value object in three lines. `@dataclass(eq=True, frozen=False)` (the default) leaves instances unhashable, following the rule above.',
        '`order=True` adds `<`, `<=`, `>`, `>=` comparing fields in order; `field(compare=False)` excludes a field (for example a cache) from equality and hashing. Module “Advanced OOP” covers dataclasses fully.'],
      c: ['key', '@dataclass(frozen=True) = correct __init__, __repr__, __eq__ and __hash__ for value objects.'], on: ['eq', 'hash'], note: '@dataclass(frozen=True)\nclass Money: amount: int; currency: str', m: ['3 kinds', 'generated', 'generated'] },
    { tag: 'PROBLEM', n: 'Pitfalls', h: 'Pitfalls with equality and hashing',
      p: ['**Float equality**: `0.1 + 0.2 == 0.3` is False; compare with `math.isclose`. `float(\'nan\') == float(\'nan\')` is False, yet `nan in [nan]` is True for the same object, because containers check identity first. **Mixed numeric types**: `1 == 1.0 == True`, and they hash equally, so `{1: \'a\', True: \'b\'}` has one key. **Mutating keys**: storing an object in a set and then changing the fields its hash uses makes it unfindable.',
        '**Sorting heterogeneous lists** raises TypeError in Python 3 (`[1, \'a\'].sort()`), unlike Python 2. These appear in “predict the output” interviews (module “Interview Capstones”).'],
      c: ['warn', '{1: "a", True: "b"} has ONE key: 1 == True and hash(1) == hash(True).'], bad: ['hash'], note: '0.1 + 0.2 == 0.3 → False  ·  {1: "a", True: "b"} → {1: "b"}  ·  math.isclose(a, b)', m: ['3 kinds', 'careful', 'careful'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: copying, equality and hashing',
      table: [['Need', 'Use'], ['Another name', 'assignment'], ['Independent outer container', 'copy.copy / .copy() / list()'], ['Fully independent nested data', 'copy.deepcopy'], ['Value equality', '__eq__ returning NotImplemented for unknown types'], ['Usable as key', 'immutable fields + matching __hash__'], ['All of the above', '@dataclass(frozen=True)']],
      c: ['tip', 'Next: how attribute lookup works.'], on: ['assign', 'shallow', 'deep', 'eq', 'hash'], note: 'Copy the depth you need; hash what you compare.', m: ['3 kinds', '__eq__', '__hash__'] },
  ],
  code: { title: 'PYTHON', src: `import copy
from dataclasses import dataclass

grid = [[0, 0], [0, 0]]
shallow = copy.copy(grid)
deep = copy.deepcopy(grid)
shallow[0][0] = 9
print(grid, deep, shallow[0] is grid[0], deep[0] is grid[0])

a = [1]
pair = [a, a]
c = copy.deepcopy(pair)
print(c[0] is c[1])                  # True: the memo keeps shared objects shared

class Money:
    def __init__(self, amount, currency):
        self._amount, self._currency = amount, currency
    def __eq__(self, other):
        if not isinstance(other, Money):
            return NotImplemented
        return (self._amount, self._currency) == (other._amount, other._currency)
    def __hash__(self):
        return hash((self._amount, self._currency))

print(Money(10, "INR") == Money(10, "INR"), len({Money(10, "INR"), Money(10, "INR")}))

@dataclass(frozen=True)
class Point:
    x: int
    y: int
print(Point(1, 2), {Point(1, 2): "here"}[Point(1, 2)])

class Plain:
    def __eq__(self, other): return True
print(Plain.__hash__)                # None: defining __eq__ removed hashing
print({1: "a", True: "b"}, 0.1 + 0.2 == 0.3)` },
  quiz: [
    ['s = copy.copy(grid); s[0][0] = 9. Does grid change?', ['No', 'Yes: inner rows are shared', 'Error'], 1, 'Shallow copies share elements.'],
    ['What should __eq__ return for an unknown type?', ['False', 'NotImplemented', 'None'], 1, 'Lets the other operand answer.'],
    ['You define only __eq__ on a class. Instances are…', ['Hashable by identity', 'Unhashable (__hash__ is None)', 'Hashable by value'], 1, 'Python removes __hash__ to keep the contract.'],
  ] }),
/* == end copying-equality == */
/* == attribute-lookup == */
'attribute-lookup': lesson({
  learn: ['Trace obj.attr through instance dict, class and MRO', 'Explain why methods become bound methods', 'Tell __getattr__ from __getattribute__', 'Use __setattr__ and __delattr__ safely', 'Understand where data descriptors take priority', 'Use getattr/hasattr/vars correctly'],
  met: ['Lookup', 'Hooks', 'Safety'],
  boxes: [['inst', 'Instance __dict__', 'user', 'obj.__dict__'], ['cls', 'Class __dict__', 'layers', 'type(obj).__dict__'], ['mro', 'MRO', 'route', 'base classes in order'], ['ga', '__getattr__', 'search', 'only if not found'], ['gab', '__getattribute__', 'filter', 'every access']],
  extra: { order: { k: 'chips', x: 500, y: 330, w: 860, l: 'LOOKUP ORDER FOR obj.x', c: ['1 data descriptor on class/MRO', '2 obj.__dict__', '3 non-data descriptor / class attr', '4 __getattr__', '5 AttributeError'] } },
  steps: [
    { tag: 'SETUP', n: 'One dot', h: 'What happens when you write obj.x',
      p: ['`obj.x` looks simple, but it runs a precise algorithm implemented in `object.__getattribute__`. Knowing it explains properties, methods, class attributes, `__slots__`, descriptors and most “why is this attribute shared?” bugs. It is also a favourite deep interview question.',
        'The short version: Python looks in the **instance’s `__dict__`**, then the **class** and its **bases** in **MRO** order, with special priority rules for **descriptors** (objects that define `__get__`, like `property` and functions). If nothing is found, it calls `__getattr__` if defined, else raises `AttributeError`.'],
      c: ['key', 'obj.x searches instance dict, then class and bases (MRO), with descriptors taking priority as described next.'], on: ['inst', 'cls', 'mro'], note: 'obj.x  →  type(obj).__getattribute__(obj, "x")', m: ['?', '—', '—'] },
    { tag: 'THEORY', n: 'The algorithm', h: 'Theory: the full lookup order',
      p: ['`object.__getattribute__(obj, name)` does this: (1) look up `name` on the **type** and its MRO; if found and it is a **data descriptor** (defines `__set__` or `__delete__`, like `property`), call its `__get__` and return. (2) Otherwise, if `name` is in **`obj.__dict__`**, return that. (3) Otherwise, if the type lookup found a **non-data descriptor** (defines only `__get__`, like a plain function), call its `__get__`; if it found a plain class attribute, return it. (4) Otherwise raise AttributeError, which makes Python call **`__getattr__`** if the class defines it.',
        'This ordering is why a `property` cannot be overridden by an instance attribute (data descriptors win over the instance dict), while a **method** can be shadowed by assigning `obj.method = something` (functions are non-data descriptors, so the instance dict wins).'],
      c: ['key', 'Data descriptor (property) > instance __dict__ > non-data descriptor (method) / class attribute > __getattr__.'], on: ['inst', 'cls', 'mro'], o: { order: { hl: [0, 1, 2, 3] } }, note: 'property beats obj.__dict__;  obj.__dict__ beats methods and class attributes', m: ['4 steps', '—', '—'] },
    { tag: 'CONCEPT', n: 'Class attributes', h: 'Class attributes and the shadowing trap',
      p: ['A class attribute lives once in the class `__dict__` and is visible from every instance (step 3). **Reading** `obj.count` finds it on the class. **Assigning** `obj.count = 5` does not change the class attribute: it creates a new entry in `obj.__dict__` that **shadows** it for that instance only. That is the `fido.species = "wolf"` example in the Visualizer.',
        'The dangerous version is a **mutable** class attribute: `class Dog: tricks = []` then `rex.tricks.append("sit")` reads the class list (no assignment!) and mutates it, so every dog learns “sit”. Mutable per-instance state belongs in `__init__` (`self.tricks = []`).'],
      c: ['warn', 'A mutable class attribute is shared by every instance. Create per-instance lists and dicts in __init__.'], on: ['cls'], bad: ['inst'], note: 'class Dog: tricks = []   →  rex.tricks.append("sit") gives EVERY dog the trick', m: ['4 steps', '—', 'shared!'] },
    { tag: 'THEORY', n: 'Bound methods', h: 'Theory: why obj.method has self built in',
      p: ['Functions are **non-data descriptors**: they define `__get__`. When you access `rex.learn`, lookup finds the function `Dog.__dict__["learn"]` and calls `function.__get__(rex, Dog)`, which returns a **bound method**: an object holding the function (`__func__`) and the instance (`__self__`). Calling it calls `learn(rex, ...)`. That is the whole mechanism behind `self`; there is no magic keyword.',
        'Accessed on the class, `Dog.learn` returns the plain function (in Python 3), so `Dog.learn(rex, "sit")` works too. Each access creates a **new** bound method object: `rex.learn is rex.learn` is False, but `rex.learn == rex.learn` is True. `classmethod` and `staticmethod` are descriptors that bind differently (to the class, or not at all). Module “Advanced OOP” builds these yourself.'],
      c: ['key', 'obj.method = function.__get__(obj, type) → bound method holding __func__ and __self__.'], on: ['cls', 'mro'], note: 'rex.learn.__func__ is Dog.learn  ·  rex.learn.__self__ is rex  ·  rex.learn("sit") == Dog.learn(rex, "sit")', m: ['4 steps', 'bound', '—'] },
    { tag: 'CONCEPT', n: '__getattr__', h: '__getattr__: the fallback for missing attributes',
      p: ['`__getattr__(self, name)` is called **only when normal lookup fails**. That makes it safe and cheap for proxies, lazy loading and delegation: `def __getattr__(self, name): return getattr(self._wrapped, name)` forwards every unknown attribute to a wrapped object (the Proxy pattern in module “Design Patterns in Python”).',
        'Rules: raise `AttributeError` for names you do not handle (otherwise `hasattr` and `getattr(obj, name, default)` break, because they rely on AttributeError), and beware of infinite recursion when `__getattr__` accesses an attribute that does not exist yet (common in `__init__`-less unpickling or copying): use `self.__dict__` or `object.__getattribute__` inside it.'],
      c: ['tip', '__getattr__ runs only on misses: ideal for proxies and lazy attributes. Raise AttributeError for unknown names.'], on: ['ga'], o: { order: { hl: [3] } }, note: 'def __getattr__(self, name): return getattr(self._wrapped, name)   # delegate misses', m: ['4 steps', 'bound', 'fallback'] },
    { tag: 'PROBLEM', n: '__getattribute__', h: '__getattribute__: powerful, dangerous',
      p: ['`__getattribute__(self, name)` is called for **every** attribute access, hits and misses, including `self.anything` inside your own methods. Overriding it is rarely needed (tracing, strict access control) and easy to get wrong: any `self.x` inside it calls it again, recursing forever. Always delegate with `super().__getattribute__(name)` or `object.__getattribute__(self, name)`.',
        'It also slows every attribute access. Interview answer: “Use `__getattr__` for missing attributes; override `__getattribute__` only when you must intercept all access, and always call `super().__getattribute__` inside.”'],
      c: ['warn', 'Inside __getattribute__, never write self.x; call super().__getattribute__(name) or you recurse forever.'], bad: ['gab'], note: 'def __getattribute__(self, name): log(name); return super().__getattribute__(name)', m: ['4 steps', 'bound', 'careful'] },
    { tag: 'CONCEPT', n: 'Setting', h: '__setattr__ and __delattr__',
      p: ['Assignment `obj.x = v` calls `type(obj).__setattr__(obj, "x", v)`. The default stores into `obj.__dict__`, unless a **data descriptor** named `x` exists on the class, in which case its `__set__` runs (that is how `property` setters and validation descriptors work). Overriding `__setattr__` lets you validate or freeze objects: `def __setattr__(self, name, value): if self._frozen: raise AttributeError(...); super().__setattr__(name, value)`.',
        'As with `__getattribute__`, avoid `self.name = value` inside `__setattr__` (infinite recursion); call `super().__setattr__` or write to `self.__dict__`. Frozen dataclasses implement immutability exactly this way.'],
      c: ['tip', 'Validate or freeze in __setattr__ by calling super().__setattr__ for the actual store.'], on: ['inst'], note: 'def __setattr__(self, name, value): validate(name, value); super().__setattr__(name, value)', m: ['4 steps', 'bound', 'controlled'] },
    { tag: 'SOLUTION', n: 'Introspection', h: 'getattr, hasattr, setattr, vars and dir',
      p: ['`getattr(obj, "name", default)` is attribute access with a computed name and an optional default (it catches AttributeError only). `hasattr(obj, name)` is literally “did getattr raise AttributeError?”, which is why a property that raises AttributeError internally makes `hasattr` lie. `setattr`/`delattr` are the computed-name versions of assignment and `del`.',
        '`vars(obj)` returns `obj.__dict__` (no class attributes); `dir(obj)` lists names from the instance, class and bases (filtered, for humans). Use these for plugin systems, serialisers and debugging; avoid them where a plain attribute access or a dict would be clearer.'],
      c: ['tip', 'hasattr(obj, x) just checks whether getattr raised AttributeError.'], on: ['inst', 'cls'], note: 'getattr(cfg, "timeout", 30)  ·  vars(obj) == obj.__dict__  ·  dir(obj) includes class attributes', m: ['4 steps', 'bound', 'controlled'] },
    { tag: 'CASE', n: 'Lazy attribute', h: 'Case: a lazily computed attribute',
      p: ['Combine the rules: a **non-data descriptor** that computes a value on first access and stores it in the instance dict. Next time, step 2 (instance dict) finds the stored value before the descriptor is even consulted, so the cost is paid once. That is exactly how `functools.cached_property` works.',
        '`@cached_property def embeddings(self): return model.encode(self.text)` computes embeddings the first time they are needed and reuses them afterwards; `del obj.embeddings` clears the cache. It requires instances to have a `__dict__` (not `__slots__`-only classes).'],
      c: ['key', 'cached_property = non-data descriptor that writes into the instance dict, which then wins on later lookups.'], on: ['inst', 'cls'], o: { order: { hl: [1, 2] } }, note: '@cached_property\ndef embeddings(self): return model.encode(self.text)   # computed once per instance', m: ['4 steps', 'bound', 'cached'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: attribute lookup',
      table: [['Mechanism', 'Rule'], ['Order', 'data descriptor > instance dict > non-data descriptor/class attr > __getattr__'], ['Class attrs', 'shared; assignment on instance shadows'], ['Methods', 'functions are descriptors → bound methods'], ['__getattr__', 'misses only; raise AttributeError for unknowns'], ['__getattribute__', 'every access; delegate to super()'], ['cached_property', 'compute once, store in instance dict']],
      c: ['tip', 'Next module: functions and closures in depth.'], on: ['inst', 'cls', 'mro', 'ga', 'gab'], note: 'One dot, one algorithm.', m: ['4 steps', 'bound', 'cached'] },
  ],
  code: { title: 'PYTHON', src: `from functools import cached_property

class Dog:
    species = "canis"
    tricks = []                      # shared! (demonstration of the trap)
    def __init__(self, name):
        self.name = name
    def learn(self, trick):
        self.tricks.append(trick)

rex, fido = Dog("Rex"), Dog("Fido")
rex.learn("sit")
print(fido.tricks)                   # ['sit']: the class list is shared
fido.species = "wolf"                # instance attribute shadows the class one
print(rex.species, fido.species, vars(fido))

m = rex.learn
print(m.__func__ is Dog.learn, m.__self__ is rex, rex.learn is rex.learn, rex.learn == rex.learn)

class Proxy:
    def __init__(self, wrapped):
        self._wrapped = wrapped
    def __getattr__(self, name):     # only called when normal lookup fails
        print("delegating", name)
        return getattr(self._wrapped, name)

p = Proxy([3, 1, 2])
p.sort(); print(p._wrapped)

class Doc:
    def __init__(self, text): self.text = text
    @cached_property
    def words(self):
        print("computing...")
        return self.text.split()

d = Doc("a b c")
print(d.words, d.words, "words" in vars(d))` },
  quiz: [
    ['Which wins: a property named x, or obj.__dict__["x"]?', ['obj.__dict__', 'The property (data descriptor)', 'Whichever was set last'], 1, 'Data descriptors take priority.'],
    ['When is __getattr__ called?', ['On every access', 'Only when normal lookup fails', 'Only on assignment'], 1, '__getattribute__ is the every-access hook.'],
    ['class A: items = []. a1.items.append(1). What is a2.items?', ['[]', '[1]', 'AttributeError'], 1, 'Mutable class attributes are shared.'],
  ] }),
/* == end attribute-lookup == */
/* == names-objects == */
'names-objects': lesson({
  min: 32,
  learn: ["Explain “names point to objects” precisely","Tell identity (`is`, `id`) from equality (`==`)","Predict what a mutation does through aliases","Say which built-in types are mutable, and how deep immutability goes","Explain why `+=` behaves differently on lists and ints","Explain how arguments are passed, and use a sentinel for “not given”"],
  met: ["Input", "Operation", "Result"],
  boxes: [["name","Name","key","a label in a namespace"],["obj","Object","grid","identity, type, value"],["ns","Namespace","layers","name → object"],["mut","Mutation","tool","changes the object"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The question", h: "What does “a = [1, 2, 3]” actually do?", 
      p: ["Most bugs in mid-level Python come from one wrong mental model: thinking a variable is a **box that holds a value**. In Python a variable is a **name** that points to an **object**. `a = [1, 2, 3]` does two things: it creates a list object somewhere in memory, then binds the name `a` to it in the current namespace.",
          "Everything in this course builds on that model: function arguments, default values, closures, copying, class attributes and even `self`. So this lesson goes slowly and draws every arrow. Predict each small program before you run it, and when a prediction is wrong, open the **Visualizer** with the “Names & objects” example: every arrow you see there is a reference. After an hour with arrows, the famous “strange” outputs of Python stop being strange."],
      c: ["key","A variable is a name bound to an object, not a box holding a value."], on: ["name"], o: {"mem":{"l":"The question","c":["a = [1, 2, 3]","create the list, then bind the name","a → list object"],"hl":[2]}},
      f: [["name","mem","good","create the list, then bind the name"]], note: "a = [1, 2, 3]   # create a list object, then bind the name a to it", m: ["a = [1, 2, 3]","create the list, then bind the name","a → list object"] },
    { tag: "THEORY", n: "Every object", h: "What does every object have?", 
      p: ["CPython represents every value (ints, strings, functions, classes, modules) as an object with three properties. **Identity**: a number that is unique while the object lives, `id(obj)` (in CPython, its memory address). **Type**: `type(obj)`, which decides what operations it supports; in normal code it never changes. **Value**: the data it holds, which may or may not be changeable. Notice what is missing: an object does not know its names.",
          "Two operators test different things: `a is b` compares **identity** (same object?), `a == b` compares **value** by calling `a.__eq__(b)`. So `[1, 2] == [1, 2]` is True but `[1, 2] is [1, 2]` is False: two separate list objects with equal contents. Use `is` for singletons (`None`, `True`, `False`, sentinel objects) and `==` for everything else."],
      c: ["key","`is` = same object (identity). `==` = equal value (`__eq__`). Use `is` only for None and other singletons."], on: ["obj"], o: {"mem":{"l":"Every object","c":["[1, 2] and another [1, 2]","compare with ==, then with is","True, then False"],"hl":[2]}},
      f: [["obj","mem","good","compare with ==, then with is"]], note: "[1, 2] == [1, 2] → True   ·   [1, 2] is [1, 2] → False   ·   x is None", m: ["[1, 2] and another [1, 2]","compare with ==, then with is","True, then False"] },
    { tag: "CONCEPT", n: "Namespaces", h: "Where do names live?", 
      p: ["A **namespace** maps names to objects. Module globals are a real dict you can see with `globals()`; each function call gets a fresh local namespace (stored in fast numbered slots, not in a dict); and most instances have their own `__dict__`. An assignment `x = …` **rebinds** a name in the current namespace. It never modifies the object the name pointed to before; that object does not even notice.",
          "That distinction (rebinding a name or mutating an object) is the single most useful idea for predicting Python behaviour. `x = x + [4]` builds a new list and rebinds `x` to it; `x.append(4)` mutates the existing list, so every other name pointing to it sees the change. Names have no type either: after `x = 5`, the line `x = \"five\"` is fine, because only the arrow moves. Type hints are notes for tools, they do not change this."],
      c: ["key","Ask of every line: does it rebind a name, or does it mutate an object?"], on: ["ns"], o: {"mem":{"l":"Namespaces","c":["x = [1]; y = x","x = x + [4] rebinds x","y is still [1]"],"hl":[2]}},
      f: [["ns","mem","good","x = x + [4] rebinds x"]], note: "globals()[\"a\"] is a  → True   ·   x = x + [4]  rebinds   ·   x.append(4)  mutates", m: ["x = [1]; y = x","x = x + [4] rebinds x","y is still [1]"] },
    { tag: "CONCEPT", n: "Aliasing", h: "What happens when two names share one object?", 
      p: ["`b = a` does not copy anything; it binds `b` to the **same** object. Now `a` and `b` are **aliases**. If the object is mutable, a mutation through one name is visible through the other: `b.append(4)` changes what `a` shows. `c = list(a)` (or `a.copy()`, `a[:]`) creates a **new** list with the same items, so `c` is unaffected.",
          "Aliasing is not a bug; it is how Python passes data around without copying it, and a list of a million items is handed to a function as quickly as an empty one. Bugs appear when you mutate something you did not realise was shared. So before a mutating call, ask who else holds this object: another name, a container, an attribute, a cache? If you are not sure, copy first or build a new object instead."],
      c: ["warn","`b = a` never copies. Mutating through b changes what a sees."], on: ["name"], o: {"mem":{"l":"Aliasing","c":["b = a; c = list(a)","b.append(4)","a shows [1, 2, 3, 4], c does not"],"hl":[2]}},
      f: [["name","mem","good","b.append(4)"]], note: "b = a;  c = list(a);  b.append(4)  →  a == [1, 2, 3, 4],  c == [1, 2, 3]", m: ["b = a; c = list(a)","b.append(4)","a shows [1, 2, 3, 4], c does not"] },
    { tag: "CONCEPT", n: "Every binding", h: "Which lines bind a name without an “=”?", 
      p: ["Assignment is only one of many statements that bind names. `import json` binds `json` to a module object. `def f():` creates a function object and binds `f`; `class C:` does the same with a class. `for x in items` rebinds `x` on every round, and `x` stays bound after the loop. `with open(p) as fh`, `except E as e`, `case Point(x=a)` and `(n := len(s))` bind too. All follow the same rule: no copy, only a new arrow.",
          "This explains two small surprises. In `for x in numbers: x = x * 2` the list does not change, because only the loop name is rebound; write `numbers[i] = …` or build a new list. And `except E as e` **deletes** `e` at the end of the block, so that the traceback, which holds all the frames, does not stay alive. Chained targets are filled from left to right with the same object: `a = b = []` is one list with two names."],
      c: ["key","`=`, `import`, `def`, `class`, `for`, `with … as`, `except … as`, `case` and `:=` all do the same thing: bind a name."], on: ["ns"], o: {"mem":{"l":"Every binding","c":["numbers = [1, 2]","for x in numbers: x = x * 2","numbers is still [1, 2]"],"hl":[2]}},
      f: [["ns","mem","good","for x in numbers: x = x * 2"]], note: "for x in numbers: x = x * 2   # rebinds x, the list stays as it was", m: ["numbers = [1, 2]","for x in numbers: x = x * 2","numbers is still [1, 2]"] },
    { tag: "THEORY", n: "Mutability", h: "What can change in place, and what cannot?", 
      p: ["**Immutable** objects cannot change after creation: `int`, `float`, `bool`, `str`, `bytes`, `tuple`, `frozenset`, `None`, and since 3.15 the built-in `frozendict`. Any “change” creates a new object: `s = s.upper()` binds `s` to a new string. **Mutable** objects can change in place: `list`, `dict`, `set`, `bytearray`, and instances of most classes you write. The type decides it, never the name.",
          "Immutability is **shallow**: a tuple cannot change which objects it holds, but if it holds a list, that list can still be mutated. `t = ([1], 2); t[0].append(9)` works, while `t[0] = [9]` raises TypeError. Because immutable objects can never change, Python can share them safely between names, threads and caches, and they can serve as dict keys if everything inside them is hashable too. The lesson “Immutable Data & frozendict” goes further."],
      c: ["key","Immutable: int, float, str, bytes, tuple, frozenset. Mutable: list, dict, set, most objects. Immutability is shallow."], on: ["obj"], o: {"mem":{"l":"Mutability","c":["t = ([1], 2)","t[0].append(9), then t[0] = [9]","first works, second: TypeError"],"hl":[2]}},
      f: [["obj","mem","good","t[0].append(9), then t[0] = [9]"]], note: "t = ([1], 2);  t[0].append(9)  ✓   ·   t[0] = [9]  ✗ TypeError", m: ["t = ([1], 2)","t[0].append(9), then t[0] = [9]","first works, second: TypeError"] },
    { tag: "VERSION", n: "Shared constants", h: "Why is “is” sometimes True for equal numbers?", v: "Python 3.15", 
      p: ["Immutable objects may be shared, and CPython uses this to save memory. Small ints exist only once: from -5 to 256 up to Python 3.14, and up to **1024** since 3.15. Equal constants in one piece of compiled code are usually one object, and strings that look like identifiers are interned. So `a is b` can be True for two equal numbers today, and False tomorrow, when the number is larger or comes from a file.",
          "That is why code with `if status is 200:` passes all tests and fails in production for 1,500. Python warns about it at compile time: `SyntaxWarning: \"is\" with 'int' literal`. The rule is simple: compare values with `==`, always. Which objects are shared is an implementation detail that changes between versions, as it just did; the lesson “Memory: Refcounts, GC & Interning” shows the details. `None`, `True` and `False` are different: the language guarantees that they exist once."],
      c: ["warn","Never compare numbers or strings with `is`. It works by accident, and the accident depends on the version."], bad: ["obj"], o: {"mem":{"l":"Shared constants","c":["int(\"1000\") twice","compared with is","False on 3.14, True on 3.15"],"hl":[2]}},
      f: [["obj","mem","bad","compared with is"]], note: "int(\"1000\") is int(\"1000\")   # 3.14: False · 3.15: True · == is always True", m: ["int(\"1000\") twice","compared with is","False on 3.14, True on 3.15"] },
    { tag: "PROBLEM", n: "+= surprise", h: "Why does += change one alias and not the other?", 
      p: ["`x += y` calls `x.__iadd__(y)` if the type has it, otherwise it does `x = x + y`. Lists implement `__iadd__` by **mutating in place** (like `extend`) and returning themselves; ints do not have it, so `n += 1` creates a new int and rebinds `n`. So with `a = b = [1]`, `a += [2]` changes the list both names see; with `a = b = 1`, `a += 1` leaves `b` as 1. In both cases the result is **stored back** into the target.",
          "That last sentence explains a famous puzzle: `t = ([1],); t[0] += [2]` raises TypeError **and** changes the list. The list’s `__iadd__` mutates it successfully, then Python tries to store the result back into `t[0]`, which a tuple forbids. So the line fails after it has worked. `t[0].extend([2])` does the same without the store and raises nothing. Strings and tuples have no `__iadd__`, so there `+=` always builds a new object."],
      c: ["warn","list `+=` mutates in place (aliases see it); int, str and tuple `+=` rebind (aliases do not)."], bad: ["mut"], o: {"mem":{"l":"+= surprise","c":["a = b = [1] and m = n = 1","a += [2]; m += 1","b is [1, 2], n is still 1"],"hl":[2]}},
      f: [["mut","mem","bad","a += [2]; m += 1"]], note: "a = b = [1]; a += [2] → b == [1, 2]   ·   a = b = 1; a += 1 → b == 1", m: ["a = b = [1] and m = n = 1","a += [2]; m += 1","b is [1, 2], n is still 1"] },
    { tag: "THEORY", n: "Call by sharing", h: "How are arguments passed to a function?", 
      p: ["Python passes arguments by **sharing** (also called “by assignment” or “by object reference”): the parameter becomes a new name in the function’s namespace, bound to the **same object** the caller passed. It is neither “pass by value”, since no copy is made, nor “pass by reference” in the C++ sense, since the function cannot rebind the caller’s variable. A call is simply an assignment `parameter = argument`, and `return` hands a reference back.",
          "Consequences: a function **can mutate** a mutable argument (`def f(lst): lst.append(1)` changes the caller’s list) but **cannot rebind** the caller’s name (`def g(lst): lst = []` only rebinds the local name). Functions that mutate their arguments should say so clearly, or work on a copy, which is why `sorted(xs)` (returns new) and `xs.sort()` (mutates, returns None) both exist."],
      c: ["key","Call by sharing: a function can mutate what it gets, but it cannot rebind the caller’s names."], on: ["obj"], o: {"mem":{"l":"Call by sharing","c":["nums = []","add_one(nums), then reset(nums)","[1]: mutation seen, rebinding not"],"hl":[2]}},
      f: [["obj","mem","good","add_one(nums), then reset(nums)"]], note: "def f(lst): lst.append(1)  → caller sees it   ·   def g(lst): lst = []  → caller unaffected", m: ["nums = []","add_one(nums), then reset(nums)","[1]: mutation seen, rebinding not"], hub: [["java","methods-params"]] },
    { tag: "SOLUTION", n: "Sentinels", h: "How do you say “nothing was given”?", v: "Python 3.15", 
      p: ["`None` is the usual sign for “no value”. But sometimes `None` is a real value: `update(user, phone=None)` may mean “delete the phone number”, while `update(user)` means “leave it alone”. Then you need a second sign that nobody can pass by accident. The classic answer uses identity: `_MISSING = object()` creates an object that is equal to nothing but itself, and the function asks `if phone is _MISSING`.",
          "This is one of the few honest uses of `is`. The old idiom has flaws: its repr in `help()` is `<object object at 0x…>`, a deep copy is a different object, and type checkers cannot name it. Python 3.15 therefore has a built-in `sentinel` type (PEP 661): `MISSING = sentinel(\"MISSING\")` has a readable repr, stays the same object when it is copied, and may stand in a type hint. On older versions an `Enum` with one member does nearly the same."],
      c: ["key","A sentinel is a unique object that is compared with `is`. Use it where None is a real value."], on: ["name"], o: {"mem":{"l":"Sentinels","c":["update(user, phone=None)","phone is _MISSING? No","the number is deleted, as asked"],"hl":[2]}},
      f: [["name","mem","good","phone is _MISSING? No"]], note: "MISSING = sentinel(\"MISSING\")   # 3.15; before: _MISSING = object()", m: ["update(user, phone=None)","phone is _MISSING? No","the number is deleted, as asked"] },
    { tag: "CONCEPT", n: "Lifetime", h: "When does an object disappear?", 
      p: ["An object lives as long as something references it. `del a` deletes the **name**, not the object; if no other references remain, CPython frees the object immediately through **reference counting** (`sys.getrefcount(obj)` shows the count, plus one for the call itself). Reference cycles (objects pointing at each other) are cleaned up later by the cyclic garbage collector. The collector finds groups that nobody outside can reach any more.",
          "This explains why you close files and connections with `with`, even though objects are collected. In CPython a file object is freed when its last reference goes, but PyPy collects at a time of its own choosing, and a forgotten reference (a list of open files, a cache, a stored traceback) keeps an object alive for ever. An `id` is only unique while the object lives: a new object may get the address of a dead one, so never store ids as keys without also keeping the object."],
      c: ["key","`del` removes a name. The object is freed when its last reference is gone."], on: ["obj"], o: {"mem":{"l":"Lifetime","c":["a = b = [1, 2]","del a","the list lives on: b holds it"],"hl":[2]}},
      f: [["obj","mem","good","del a"]], note: "del a  # removes the name; the list survives while b still refers to it", m: ["a = b = [1, 2]","del a","the list lives on: b holds it"] },
    { tag: "CASE", n: "Real bugs", h: "Where does aliasing hurt in real code?", 
      p: ["**Grid initialisation**: `grid = [[0] * 3] * 3` creates **one** row list referenced three times; setting `grid[0][0] = 1` changes every row. Write `[[0] * 3 for _ in range(3)]`, which evaluates the inner expression anew each time. **Shared default**: a mutable default argument is created once and shared by every call (module “Functions & Closures”). **Returning internal state**: a method that returns `self._items` lets callers change your object from outside; return a tuple or a copy.",
          "**The same dict again**: a report loop fills one `row = {}` created *before* the loop and appends it each time. The result has a hundred entries, and all show the last customer, since it was one dict all along. Create the dict inside the loop. All four bugs have the same signature: a change appears in a place that nobody touched. Then compare identities: `len({id(r) for r in rows})` tells you at once how many objects there really are."],
      c: ["warn","`[[0] * 3] * 3` is three references to ONE row. Use a comprehension."], bad: ["mut"], o: {"mem":{"l":"Real bugs","c":["grid = [[0] * 3] * 3","grid[0][0] = 1","every row starts with 1"],"hl":[2]}},
      f: [["mut","mem","bad","grid[0][0] = 1"]], note: "grid = [[0] * 3] * 3; grid[0][0] = 1  → [[1,0,0],[1,0,0],[1,0,0]]", m: ["grid = [[0] * 3] * 3","grid[0][0] = 1","every row starts with 1"] },
    { tag: "INTERVIEW", n: "Reading code", h: "How do you explain such a program aloud?", 
      p: ["Interviewers like ten lines with lists, `+=` and a function, and ask for the output. Do not calculate in your head; draw. Write names on the left and objects on the right, and go line by line. For each line say one of three sentences: “this creates a new object”, “this moves an arrow”, or “this changes the object at the end of the arrow”. A line such as `b = b + [2]` needs two of them, `b += [2]` only the last.",
          "Then add the reason, which is what they really want to hear: “`sort()` returns None, because it mutates in place”, “the function rebinds its own name, so the caller sees nothing”, “the tuple is immutable, but the list in it is not”. If somebody asks whether Python passes by value or by reference, say: neither; a reference to the object is assigned to the parameter. Then show the two-line example with `append` and with `=`."],
      c: ["key","Draw names and objects. Every line creates an object, moves an arrow, or changes an object."], on: ["name"], o: {"mem":{"l":"Reading code","c":["ten lines of code","create, move or change?","an output you can justify"],"hl":[2]}},
      f: [["name","mem","good","create, move or change?"]], note: "b = b + [2] → create + move   ·   b += [2] → change   ·   b.sort() → change, returns None", m: ["ten lines of code","create, move or change?","an output you can justify"] },
    { tag: "RECAP", n: "Recap", h: "What do you take along?", 
      p: ["Names live in namespaces and point to objects; objects have an identity, a type and a value, and know nothing about their names. Assignment, `import`, `def`, `for` and passing an argument do the same thing: they bind a name and copy nothing. A mutation changes the object, and everybody who points to it sees it. Compare values by `==`; keep `is` for None and for sentinels, because shared small ints are only a detail of one version.",
          "If a program surprises you, ask two questions of each line: does it rebind or mutate, and who else points to this object? With these two you can explain `+=` on lists, grids whose rows change together, and functions that change their caller’s data. What is still open: how do you get an independent copy, when are two objects of your own class equal, and what does a dict need from its keys? That is the next lesson, “Copying, Equality & Hashing”."],
      c: ["key","Rebind or mutate? Shared or new? Answer those two and you can predict the code."], on: ["name"], o: {"mem":{"l":"Recap","c":["any line of Python","rebind or mutate? who else points there?","the output, with a reason"],"hl":[2]}},
      f: [["name","mem","good","rebind or mutate? who else points there?"]], note: "names → arrows → objects", m: ["any line of Python","rebind or mutate? who else points there?","the output, with a reason"],
      table: [["Idea","Rule"],["Variable","name bound to an object in a namespace"],["is vs ==","identity vs value (__eq__)"],["Assignment","rebinds a name; never copies"],["Mutable","list, dict, set, most objects; immutable: int, str, tuple…"],["+=","mutates if __iadd__ exists, else rebinds"],["Arguments","call by sharing: can mutate, cannot rebind caller’s name"],["Sentinel","a unique object, compared with `is`, for “not given”"]] },
  ],
  code: { title: 'PYTHON', name: "names.py", src: `a = [1, 2, 3]
b = a                 # alias: same object
c = list(a)           # new object, equal value
b.append(4)
print("alias:", a, "copy:", c, a is b, a is c)

x = y = 1
x += 1                # int: a new object, rebinds x only
p = q = [1]
p += [2]              # list: mutates in place, q sees it
print("+=:", (x, y), (p, q))

numbers = [1, 2, 3]
for n in numbers:
    n = n * 2         # rebinds the loop name, nothing else
print("loop:", numbers, "n is still", n)

t = ([1],)
try:
    t[0] += [2]       # mutates the list, then fails to store into the tuple
except TypeError as e:
    print("refused:", e)
print("and yet:", t)

def add_one(lst):
    lst.append(1)     # mutates the caller's object
def reset(lst):
    lst = []          # rebinds the local name only
nums = []
add_one(nums)
reset(nums)
print("after both calls:", nums)`, out: `alias: [1, 2, 3, 4] copy: [1, 2, 3] True False
+=: (2, 1) ([1, 2], [1, 2])
loop: [1, 2, 3] n is still 6
refused: 'tuple' object does not support item assignment
and yet: ([1, 2],)
after both calls: [1]
` },
  codes: [{ title: 'PYTHON', name: "real_bugs.py", src: `# 1. One row, three references
grid = [[0] * 3] * 3
grid[0][0] = 1
print("grid:", grid, "different rows:", len({id(row) for row in grid}))
good = [[0] * 3 for _ in range(3)]
good[0][0] = 1
print("good:", good, "different rows:", len({id(row) for row in good}))

# 2. The dict that was created before the loop
row, report = {}, []
for customer in ("Asha", "Ben", "Chloe"):
    row["name"] = customer
    report.append(row)
print("report:", [r["name"] for r in report])

# 3. A getter that gives away the inside
class Cart:
    def __init__(self): self._items = ["book"]
    def items_shared(self): return self._items
    def items_safe(self): return tuple(self._items)
cart = Cart()
cart.items_shared().clear()               # a caller "cleans up"
print("cart after the caller:", cart.items_safe())

# 4. None is a value here, so "not given" needs a sign of its own
_MISSING = object()
def update(user, phone=_MISSING):
    if phone is not _MISSING:
        user["phone"] = phone
    return user
print(update({"phone": "123"}), update({"phone": "123"}, phone=None))`, out: `grid: [[1, 0, 0], [1, 0, 0], [1, 0, 0]] different rows: 1
good: [[1, 0, 0], [0, 0, 0], [0, 0, 0]] different rows: 3
report: ['Chloe', 'Chloe', 'Chloe']
cart after the caller: ()
{'phone': '123'} {'phone': None}
` }, { title: 'PYTHON', name: "sentinel_315.py", py: "3.15", src: `import copy

MISSING = sentinel("MISSING")              # built in since 3.15 (PEP 661)
old = object()
print("repr:", MISSING)
print("same after deepcopy:", copy.deepcopy(MISSING) is MISSING)

def find(data, key, default=MISSING):
    if key in data: return data[key]
    if default is MISSING: raise KeyError(key)
    return default

print(find({"a": None}, "a", 1), find({}, "b", None))

# Small ints are shared up to 1024 now. It is still no reason to use \`is\`.
print("1000:", int("1000") is int("1000"), " 1500:", int("1500") is int("1500"))`, out: `repr: MISSING
same after deepcopy: True
None None
1000: True  1500: False
` }],
  quiz: [["a = [1]; b = a; b.append(2). What is a?",["[1]","[1, 2]","Error"],1,"b is an alias of the same list."],["a = b = 1; a += 1. What is b?",["1","2","Error"],0,"ints are immutable; += makes a new int and rebinds a."],["When is `is` the right comparison?",["Comparing strings","Checking for None, another singleton or a sentinel","Comparing small numbers"],1,"Use == for values: which numbers and strings are shared depends on the version."]],
  cheat: ["`b = a` copies nothing: two names, one object. `list(a)`, `a[:]`, `a.copy()` make a new one.","`is` compares identity, `==` the value. `is` only for None, True, False and sentinels.","Rebind: `x = …`, `for x`, `import`, `def`, `with … as x`. Mutate: `x.append`, `x[0] = …`, `x.attr = …`.","Immutable: int, float, str, bytes, tuple, frozenset, None. Mutable: list, dict, set, most objects.","`x += y`: `__iadd__` in place (list), otherwise a new object and a rebinding (int, str, tuple).","Arguments: the parameter is a new name for the same object. Mutation is seen outside, rebinding is not.","`[[0] * n for _ in range(m)]`, never `[[0] * n] * m`.","“Not given”: `_MISSING = object()`, since 3.15 `sentinel(\"MISSING\")`; ask with `is`."],
}),
/* == end names-objects == */
};
