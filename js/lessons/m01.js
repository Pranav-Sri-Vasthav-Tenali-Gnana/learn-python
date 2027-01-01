import { lesson } from '../mk.js';
export default {
/* == names-objects == */
'names-objects': lesson({
  learn: ['Explain “names point to objects” precisely', 'Tell identity (is, id) from equality (==)', 'Predict what mutation does through aliases', 'Know which built-in types are mutable', 'Explain why += behaves differently on lists and ints', 'Explain argument passing (“call by sharing”)'],
  met: ['Names', 'Objects', 'Aliases'],
  boxes: [['name', 'Name', 'key', 'a label in a namespace'], ['obj', 'Object', 'grid', 'id + type + value'], ['ns', 'Namespace', 'layers', 'dict of name → object'], ['mut', 'Mutation', 'tool', 'changes the object']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 820, l: 'NAMES → OBJECTS', c: ['a → list#1 [1, 2, 3]', 'b → list#1 (same object)', 'c → list#2 [1, 2, 3]'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'What does “a = [1, 2, 3]” actually do?',
      p: ['Most bugs in mid-level Python come from one wrong mental model: thinking a variable is a **box that holds a value**. In Python a variable is a **name** that points to an **object**. `a = [1, 2, 3]` does two things: it creates a list object somewhere in memory, then binds the name `a` to it in the current namespace.',
        'Everything in this course builds on that model: function arguments, default values, closures, copying, class attributes and even `self`. Open the **Visualizer** with the “Names & objects” example while reading: every arrow you see there is a reference.'],
      c: ['key', 'A variable is a name bound to an object, not a box holding a value.'], on: ['name', 'obj'], note: 'a = [1, 2, 3]   # create a list object, then bind the name a to it', f: [['name', 'obj', 'good', 'refers to']], m: ['1', '1', '0'] },
    { tag: 'THEORY', n: 'Every object', h: 'Theory: every object has identity, type and value',
      p: ['CPython represents every value (ints, strings, functions, classes, modules) as an object with three properties. **Identity**: a unique number for its lifetime, `id(obj)` (in CPython, its memory address). **Type**: `type(obj)`, which decides what operations it supports; the type never changes. **Value**: the data it holds, which may or may not be changeable.',
        'Two operators test different things: `a is b` compares **identity** (same object?), `a == b` compares **value** by calling `a.__eq__(b)`. So `[1, 2] == [1, 2]` is True but `[1, 2] is [1, 2]` is False: two separate list objects with equal contents. Use `is` for singletons (`None`, `True`, `False`, sentinel objects) and `==` for everything else.'],
      c: ['key', 'is = same object (identity). == = equal value (__eq__). Use is only for None and other singletons.'], on: ['obj'], note: '[1, 2] == [1, 2] → True   ·   [1, 2] is [1, 2] → False   ·   x is None', m: ['1', '1', '0'] },
    { tag: 'CONCEPT', n: 'Namespaces', h: 'Names live in namespaces, which are dictionaries',
      p: ['A **namespace** maps names to objects. Module globals are a dict you can see with `globals()`; each function call gets a fresh local namespace; every object with attributes has its own `__dict__`. Assignment `x = …` **rebinds** a name in the current namespace; it never modifies the object the name pointed to before.',
        'That distinction (rebinding a name vs mutating an object) is the single most useful idea for predicting Python behaviour. `x = x + [4]` rebinds `x` to a new list; `x.append(4)` mutates the existing list, so every other name pointing to it sees the change.'],
      c: ['tip', 'Ask of every line: does it rebind a name, or mutate an object?'], on: ['ns'], note: 'globals()["a"] is a  → True   ·   x = x + [4]  rebinds   ·   x.append(4)  mutates', m: ['1', '1', '0'] },
    { tag: 'CONCEPT', n: 'Aliasing', h: 'Aliasing: two names, one object',
      p: ['`b = a` does not copy anything; it binds `b` to the **same** object. Now `a` and `b` are **aliases**. If the object is mutable, a mutation through one name is visible through the other: `b.append(4)` changes what `a` shows. `c = list(a)` (or `a.copy()`, `a[:]`) creates a **new** list with the same items, so `c` is unaffected.',
        'The diagram shows the state after `b = a; c = list(a)`: `a` and `b` point to list#1, `c` to list#2. Aliasing is not a bug; it is how Python passes data around efficiently. Bugs appear when you mutate something you did not realise was shared.'],
      c: ['warn', 'b = a never copies. Mutating through b changes what a sees.'], on: ['name', 'obj', 'mut'], o: { mem: { hl: [0, 1], c: ['a → list#1 [1, 2, 3, 4]', 'b → list#1 (same object)', 'c → list#2 [1, 2, 3]'] } }, note: 'b = a;  c = list(a);  b.append(4)  →  a == [1, 2, 3, 4],  c == [1, 2, 3]', m: ['3', '2', '1'] },
    { tag: 'THEORY', n: 'Mutability', h: 'Theory: mutable and immutable types',
      p: ['**Immutable** objects cannot change after creation: `int`, `float`, `bool`, `str`, `bytes`, `tuple`, `frozenset`, `None`. Any “change” creates a new object: `s = s.upper()` binds `s` to a new string. **Mutable** objects can change in place: `list`, `dict`, `set`, `bytearray`, and instances of most user classes.',
        'Immutability is shallow: a tuple cannot change which objects it holds, but if it holds a list, that list can still be mutated: `t = ([1], 2); t[0].append(9)` works, while `t[0] = [9]` raises TypeError. Because immutable objects can never change, Python can safely share them (and CPython caches small ints and some strings, lesson 11).'],
      c: ['key', 'Immutable: int, float, str, tuple, frozenset, bytes. Mutable: list, dict, set, most objects. Immutability is shallow.'], on: ['obj', 'mut'], note: 't = ([1], 2);  t[0].append(9)  ✓   ·   t[0] = [9]  ✗ TypeError', m: ['3', '2', '1'] },
    { tag: 'PROBLEM', n: '+= surprise', h: 'Why += behaves differently on lists and ints',
      p: ['`x += y` calls `x.__iadd__(y)` if it exists, otherwise `x = x + y`. Lists implement `__iadd__` by **mutating in place** (like `extend`) and returning themselves; ints do not have `__iadd__`, so `n += 1` creates a new int and rebinds `n`. So with `a = b = [1]`, `a += [2]` changes the list both names see; with `a = b = 1`, `a += 1` leaves `b` as 1.',
        'The famous puzzle: `t = ([1],); t[0] += [2]` raises TypeError **and** changes the list. The list’s `__iadd__` mutates it successfully, then Python tries to store the result back into `t[0]`, which a tuple forbids. Run it in the playground and then print `t`.'],
      c: ['warn', 'list += mutates in place (aliases see it); int += rebinds (aliases do not).'], bad: ['mut'], note: 'a = b = [1]; a += [2] → b == [1, 2]   ·   a = b = 1; a += 1 → b == 1', m: ['2', '1', '1'] },
    { tag: 'THEORY', n: 'Call by sharing', h: 'Theory: how arguments are passed',
      p: ['Python passes arguments by **sharing** (also called “call by object reference”): the parameter becomes a new name in the function’s namespace bound to the **same object** the caller passed. It is neither “pass by value” (no copy is made) nor “pass by reference” in the C++ sense (the function cannot rebind the caller’s variable).',
        'Consequences: a function **can mutate** a mutable argument (`def f(lst): lst.append(1)` changes the caller’s list) but **cannot rebind** the caller’s name (`def g(lst): lst = []` only rebinds the local name). Functions that mutate their arguments should say so clearly, or work on a copy, which is why `sorted(xs)` (returns new) and `xs.sort()` (mutates, returns None) both exist.'],
      c: ['key', 'Call by sharing: functions can mutate arguments but cannot rebind the caller’s names.'], on: ['ns', 'obj'], note: 'def f(lst): lst.append(1)  → caller sees it   ·   def g(lst): lst = []  → caller unaffected', m: ['2', '1', '1'] },
    { tag: 'CONCEPT', n: 'Lifetime', h: 'When objects disappear',
      p: ['An object lives as long as something references it. `del a` deletes the **name**, not the object; if no other references remain, CPython frees the object immediately through **reference counting** (`sys.getrefcount(obj)` shows the count, plus one for the call itself). Reference cycles (objects pointing at each other) are cleaned up later by the cyclic garbage collector.',
        'This explains why closing files and connections with `with` matters even though objects are “garbage collected”: in CPython the file object is freed when its last reference goes, but in other implementations (PyPy) collection timing is not deterministic, and long-lived references (a list of open files, a cache) keep objects alive forever. Module “CPython Internals & Performance” covers memory in depth.'],
      c: ['tip', 'del removes a name. The object is freed when its reference count reaches zero.'], on: ['obj'], dim: ['name'], note: 'del a  # removes the name; the list survives while b still refers to it', m: ['1', '1', '0'] },
    { tag: 'CASE', n: 'Real bugs', h: 'Case: aliasing bugs in real code',
      p: ['**Grid initialisation**: `grid = [[0] * 3] * 3` creates **one** row list referenced three times; setting `grid[0][0] = 1` changes every row. Fix: `[[0] * 3 for _ in range(3)]`. **Shared default state**: a mutable default argument is created once and shared by every call (lesson 4 of module “Functions & Closures”). **Returning internal state**: a method that returns `self._items` lets callers mutate your object’s internals; return a copy or a tuple.',
        'In your own code, the RAG or report code that builds a list of rows and appends “the same dict” in a loop is the classic version: every row ends up identical, because it was one dict all along. Create a new dict per iteration.'],
      c: ['warn', '[[0] * 3] * 3 is three references to ONE row. Use a comprehension.'], bad: ['mut'], note: 'grid = [[0] * 3] * 3; grid[0][0] = 1  → [[1,0,0],[1,0,0],[1,0,0]]', m: ['3', '1', '2'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: names and objects',
      table: [['Idea', 'Rule'], ['Variable', 'name bound to an object in a namespace'], ['is vs ==', 'identity vs value (__eq__)'], ['Assignment', 'rebinds a name; never copies'], ['Mutable', 'list, dict, set, most objects; immutable: int, str, tuple…'], ['+=', 'mutates if __iadd__ exists, else rebinds'], ['Arguments', 'call by sharing: can mutate, cannot rebind caller’s name']],
      c: ['tip', 'Next: copying, equality and hashing.'], on: ['name', 'obj', 'ns', 'mut'], note: 'Rebind or mutate? Shared or new? Answer those two and you can predict the code.', m: ['3', '2', '1'] },
  ],
  code: { title: 'PYTHON', src: `a = [1, 2, 3]
b = a                 # alias: same object
c = list(a)           # new object, equal value
b.append(4)
print(a, c, a is b, a is c, a == [1, 2, 3, 4])

x = y = 1
x += 1                # int: rebinds x only
print(x, y)

p = q = [1]
p += [2]              # list: mutates in place, q sees it
print(p, q)

t = ([1],)
try:
    t[0] += [2]       # mutates the list, then fails to store into the tuple
except TypeError as e:
    print("TypeError:", e)
print(t)              # ([1, 2],)  the list WAS changed

grid = [[0] * 3] * 3
grid[0][0] = 1
print(grid)           # every row changed: one row object, three references

def add_one(lst):
    lst.append(1)     # mutates the caller's object
def reset(lst):
    lst = []          # rebinds the local name only
nums = []
add_one(nums); reset(nums)
print(nums)` },
  quiz: [
    ['a = [1]; b = a; b.append(2). What is a?', ['[1]', '[1, 2]', 'Error'], 1, 'b is an alias of the same list.'],
    ['a = b = 1; a += 1. What is b?', ['1', '2', 'Error'], 0, 'ints are immutable; += rebinds a.'],
    ['When is `is` the right comparison?', ['Comparing strings', 'Checking for None or other singletons', 'Comparing numbers'], 1, 'Use == for values.'],
  ] }),
/* == end names-objects == */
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
};
