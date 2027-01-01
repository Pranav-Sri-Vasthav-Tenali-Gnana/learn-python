import { lesson } from '../mk.js';
export default {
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
/* == copying-equality == */
'copying-equality': lesson({
  min: 34,
  learn: ["Choose between assignment, shallow copy and deep copy","Customise copying with `__copy__`, `__deepcopy__` and `copy.replace`","Implement `__eq__` correctly (and return NotImplemented)","Keep `__eq__` and `__hash__` consistent","Explain why the hash of a dict key must never change","Let dataclasses generate these methods"],
  met: ["Input", "Operation", "Result"],
  boxes: [["assign","Assignment","key","same object"],["shallow","Shallow copy","layers","new outer, shared inner"],["deep","Deep copy","grid","new all the way down"],["eq","__eq__","scale","value equality"],["hash","__hash__","filter","dict and set"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Three levels", h: "How many kinds of “copy” are there?", 
      p: ["There are three ways to “copy” a nested structure, and they behave very differently. **Assignment** (`b = a`) copies nothing. A **shallow copy** (`copy.copy(a)`, `a.copy()`, `list(a)`, `a[:]`, `dict(a)`) creates a new outer container whose elements are the **same objects** as the original’s. A **deep copy** (`copy.deepcopy(a)`) recursively copies the contained objects too. The names sound alike, but the results are not.",
          "For flat structures of immutable values, such as a list of ints, a shallow copy is as good as a deep one. The difference appears with nesting: a shallow copy of a list of lists shares the inner lists. So there are two questions in this lesson. First: how deep must a copy go? And second: when do two *different* objects count as equal, and what does a dict or a set need from them? Both belong together, because a good copy is equal to its original without being the same object."],
      c: ["key","Shallow copy: new container, same elements. Deep copy: new container and new elements, recursively."], on: ["assign"], o: {"mem":{"l":"Three levels","c":["grid = [[0, 0], [0, 0]]","b = a · copy.copy(a) · copy.deepcopy(a)","nothing, one level, or everything new"],"hl":[2]}},
      f: [["assign","mem","good","b = a · copy.copy(a) · copy.deepcopy(a)"]], note: "b = a  ·  b = a.copy()  ·  b = copy.deepcopy(a)", m: ["grid = [[0, 0], [0, 0]]","b = a · copy.copy(a) · copy.deepcopy(a)","nothing, one level, or everything new"] },
    { tag: "CONCEPT", n: "Shallow", h: "What does a shallow copy still share?", 
      p: ["Take `grid = [[0, 0], [0, 0]]` and `s = copy.copy(grid)`. `s is grid` is False, but `s[0] is grid[0]` is True: the new outer list is filled with the **same arrows**. So `s.append([1, 1])` does not affect `grid`, because the outer lists are different, while `s[0][0] = 9` **does**, because both reach the same inner row. Nothing is wrong with the copy; it simply ends after the first level.",
          "Shallow copies are usually what you want: for flat data, and for “I want to add or remove items without affecting the caller”. They cost O(n) in the number of top-level items, no matter how deep the structure goes. All the short forms are shallow: `a[:]`, `list(a)`, `dict(a)`, `{**a}`, `[*a]`, `set(a)`, `a.copy()`. If you need exactly one level more, write it: `[row[:] for row in grid]` is clearer and much faster than a deep copy."],
      c: ["warn","Mutating an inner object through a shallow copy changes the original too."], on: ["shallow"], o: {"mem":{"l":"Shallow","c":["s = copy.copy(grid)","s[0][0] = 9","grid[0][0] is 9 as well"],"hl":[2]}},
      f: [["shallow","mem","good","s[0][0] = 9"]], note: "s = copy.copy(grid);  s[0] is grid[0] → True;  s[0][0] = 9 → grid changes", m: ["s = copy.copy(grid)","s[0][0] = 9","grid[0][0] is 9 as well"] },
    { tag: "THEORY", n: "Deep copy", h: "How does deepcopy cope with cycles?", 
      p: ["`copy.deepcopy(x)` walks the object graph recursively. It keeps a **memo** dictionary from `id(original)` to its copy, for two reasons: objects referenced twice in the original are copied **once** (so shared structure stays shared in the copy), and **cycles** (a list containing itself, parent ↔ child objects) do not cause infinite recursion. So the copy has the same shape as the original.",
          "Atoms such as ints and strings, and tuples that contain only such things, are returned as they are, since nobody could ever notice the difference. Functions, classes and modules are not copied either. But deep copies can be slow and hungry for memory, and they copy things you did not think of: the parent object, a cache, the whole graph behind one attribute. If you find yourself copying deeply again and again, ask whether the data should be immutable instead."],
      c: ["key","deepcopy keeps a memo: shared objects stay shared, cycles are safe, immutable atoms are reused."], on: ["deep"], o: {"mem":{"l":"Deep copy","c":["a = [1]; pair = [a, a]","c = copy.deepcopy(pair)","c[0] is c[1], but not a"],"hl":[2]}},
      f: [["deep","mem","good","c = copy.deepcopy(pair)"]], note: "a = [1]; pair = [a, a]; c = copy.deepcopy(pair);  c[0] is c[1] → True (memo)", m: ["a = [1]; pair = [a, a]","c = copy.deepcopy(pair)","c[0] is c[1], but not a"] },
    { tag: "SOLUTION", n: "Custom copy", h: "How do you copy data, but not the connection?", 
      p: ["Classes can control copying. `__copy__(self)` returns a shallow copy; `__deepcopy__(self, memo)` returns a deep one and hands the `memo` on to every nested `copy.deepcopy(value, memo)`. The typical reason: an object holds a resource that must **not** be copied, such as a database connection, a lock or a large read-only model, beside data that must be. Without the method, `deepcopy` of an object with a lock fails: `TypeError: cannot pickle '_thread.lock' object`.",
          "The order inside is important: create the empty object with `cls.__new__(cls)`, enter it into the memo **first**, `memo[id(self)] = new`, and only then copy the children. So a child that points back to `self` finds the new object instead of starting again. Why does the message speak of pickling? Without your method, `copy` uses the same protocol as pickle, `__reduce_ex__`, to take an object apart and build it again. `__init__` is not called in the process."],
      c: ["key","Write `__deepcopy__` to share resources (connections, locks, models) while the data is copied."], on: ["deep"], o: {"mem":{"l":"Custom copy","c":["job with settings and a connection","copy.deepcopy(job)","new settings, the same connection"],"hl":[2]}},
      f: [["deep","mem","good","copy.deepcopy(job)"]], note: "new = cls.__new__(cls); memo[id(self)] = new; new.settings = copy.deepcopy(self.settings, memo)", m: ["job with settings and a connection","copy.deepcopy(job)","new settings, the same connection"] },
    { tag: "VERSION", n: "copy.replace", h: "How do you copy with one change?", v: "Python 3.13", 
      p: ["Often you do not want the same again, but the same **with one difference**: this address with another street, this request with another user. Immutable objects can only be “changed” like that. For a long time every type had a method of its own: `date.replace`, `nt._replace` of named tuples, `dataclasses.replace`. Since Python 3.13 one function does it for all of them: `copy.replace(obj, field=value)`. It calls the method `__replace__` of the type.",
          "Dataclasses, named tuples, `datetime`, `inspect.Signature` and `SimpleNamespace` have `__replace__` already; write it for your own classes if they are immutable. Two things to remember. The result is **shallow**: fields you do not name are the same objects as before, so a list in them is shared. And a dataclass is built through `__init__`, so `__post_init__` checks the new values again. That makes it safer than `copy.copy` followed by changing an attribute."],
      c: ["key","`copy.replace(obj, x=1)`: a new object with one field changed, the others shared."], on: ["shallow"], o: {"mem":{"l":"copy.replace","c":["Point(1, 2)","copy.replace(p, y=5)","Point(1, 5), and p is as before"],"hl":[2]}},
      f: [["shallow","mem","good","copy.replace(p, y=5)"]], note: "copy.replace(date(2026, 1, 31), year=2027)   ·   your class: def __replace__(self, /, **changes)", m: ["Point(1, 2)","copy.replace(p, y=5)","Point(1, 5), and p is as before"] },
    { tag: "THEORY", n: "Equality", h: "How does Python find out whether a == b?", 
      p: ["`a == b` calls `type(a).__eq__(a, b)`. If that returns the special value **`NotImplemented`**, Python tries the reflected `type(b).__eq__(b, a)`; if both decline, it falls back to identity (`a is b`). There is one twist: if `type(b)` is a **subclass** of `type(a)`, the subclass’s method is tried first, so subclasses can override comparisons with their parent.",
          "The rule for your own `__eq__`: compare only with types you understand, and **return `NotImplemented`** (not False) for the others. `NotImplemented` means “I do not know, ask the other side”; False means “I know: different”. Returning False takes the word from the other operand, and then `a == b` and `b == a` can disagree. `!=` inverts `__eq__` by default, so you rarely write `__ne__`. An `__eq__` must never raise for a strange type: it is called inside `in`, `remove` and asserts."],
      c: ["key","In `__eq__`, return NotImplemented for unknown types, so that Python can ask the other operand."], on: ["eq"], o: {"mem":{"l":"Equality","c":["Money(10) == Gift(10)","Money says NotImplemented, Python asks Gift","Gift decides, or identity does"],"hl":[2]}},
      f: [["eq","mem","good","Money says NotImplemented, Python asks Gift"]], note: "if not isinstance(other, Money): return NotImplemented", m: ["Money(10) == Gift(10)","Money says NotImplemented, Python asks Gift","Gift decides, or identity does"], hub: [["java","equals-hashcode-contract"]] },
    { tag: "CONCEPT", n: "Containers", h: "Does “x in items” use ==?", 
      p: ["Almost. `in`, `list.index`, `count` and `remove` go through the items and ask for each one: **is it the same object, or is it equal?** Identity comes first, since it is cheap and nearly always means equal. You notice it only with objects that are not equal to themselves. `float(\"nan\")` is the famous one: `nan == nan` is False by the IEEE rules, yet `nan in [nan]` is True for the same object, and `[nan] == [nan]` is True too.",
          "It also matters for objects with an odd `__eq__`. A NumPy array answers `==` with an array, so `array in list_of_arrays` raises ValueError as soon as the identity does not help. An SQLAlchemy column answers with an SQL expression, which is why one never searches columns by `in`. A mock with `ANY` is equal to everything. Dicts and sets ask three questions: is the stored hash the same, then identity, then `==`. A `__eq__` is never called for a different hash."],
      c: ["key","Containers ask “same object or equal?”, identity first. Dicts and sets compare the hash before that."], on: ["eq"], o: {"mem":{"l":"Containers","c":["nan = float(\"nan\")","nan == nan, then nan in [nan]","False, then True"],"hl":[2]}},
      f: [["eq","mem","good","nan == nan, then nan in [nan]"]], note: "any(e is x or e == x for e in items)   # what `x in items` does", m: ["nan = float(\"nan\")","nan == nan, then nan in [nan]","False, then True"] },
    { tag: "THEORY", n: "Hashing", h: "Why must a key keep its hash?", 
      p: ["Dicts and sets are **hash tables**. To find a key, Python computes `hash(key)`, goes to the slot that belongs to this number, and compares what lies there. That only works under two conditions: **equal objects have equal hashes**, or else Python looks in the wrong place for an equal key; and the hash **never changes** while the object is in the table. The other direction is allowed: unequal objects may share a hash, it only costs one more comparison.",
          "So the mutable built-ins (list, dict, set) are **unhashable**, `hash([])` raises TypeError, and a tuple is hashable only if all its elements are. Objects of your own classes hash and compare by identity at first, which is consistent. But the moment you define `__eq__` in a class, Python sets its `__hash__` to None, unless you write one too. That is a protection: an inherited identity hash would break the first condition. How the table works inside is shown in the lesson “dict Inside”."],
      c: ["key","Equal objects need equal hashes, and the hash of a key must never change. Defining `__eq__` removes `__hash__`."], on: ["hash"], o: {"mem":{"l":"Hashing","c":["d[key]","hash(key) → slot → same object or equal?","the value, in O(1)"],"hl":[2]}},
      f: [["hash","mem","good","hash(key) → slot → same object or equal?"]], note: "hash((1, 2)) ✓  ·  hash([1, 2]) ✗ TypeError  ·  define __eq__ → __hash__ becomes None", m: ["d[key]","hash(key) → slot → same object or equal?","the value, in O(1)"] },
    { tag: "PROBLEM", n: "The lost key", h: "What if somebody changes an object in a set?", 
      p: ["Somebody writes `__eq__` and `__hash__` over the field `name`, puts a user into a set, and later changes the name. Now `user in users` is **False**, although the loop `for u in users` shows exactly this user. The set stored the entry under the hash of “Asha”. The question now computes the hash of “Aisha”, looks in another slot and finds nothing. `users.remove(user)` raises KeyError, and `users.add(user)` adds the same object a second time.",
          "Python cannot prevent this: it believes your `__hash__`. And nothing crashes, which makes it hard to find. There are three honest ways out. Make the object immutable, so a change creates a new one. Or take the hash only over something that never changes, such as the database id, and compare by the same id. Or leave the object unhashable and use `user.id` as the key of a dict. The third one is the simplest and often the best."],
      c: ["warn","A hash over mutable fields: the object is in the set, and nobody can find it any more."], bad: ["hash"], o: {"mem":{"l":"The lost key","c":["users = {user}; hash over the name","user.name = \"Aisha\"","user in users is False"],"hl":[2]}},
      f: [["hash","mem","bad","user.name = \"Aisha\""]], note: "user in users → False   ·   user in list(users) → True", m: ["users = {user}; hash over the name","user.name = \"Aisha\"","user in users is False"] },
    { tag: "SOLUTION", n: "Consistent pair", h: "How do you write both methods together?", 
      p: ["For a value object, hash **the same fields** that you compare, packed into a tuple: `return hash((self.amount, self.currency))`. Never add a field to the hash that `__eq__` ignores: then equal objects get different hashes. Leaving one out is allowed, for example a field that is expensive to hash. Protect the fields, by read-only properties or `@dataclass(frozen=True)`. And if an object has to stay mutable, do **not** make it hashable: leave `__hash__` as None.",
          "One more point: `hash()` of strings is **randomised per process** as a defence against attackers who send keys with equal hashes. So never store hashes in a file or a database, never choose a server by `hash(name) % n`, and do not rely on the order of a set across runs. For a stable value take `hashlib.sha256` or `zlib.crc32`. Small ints hash to themselves, which makes such code work in the first test and fail with the first string."],
      c: ["key","Hash exactly the fields you compare, and keep them immutable. Never store `hash()` across runs."], on: ["hash"], o: {"mem":{"l":"Consistent pair","c":["Money(10, \"INR\") twice","__eq__ and __hash__ over (amount, currency)","one entry in the set"],"hl":[2]}},
      f: [["hash","mem","good","__eq__ and __hash__ over (amount, currency)"]], note: "def __hash__(self): return hash((self.amount, self.currency))", m: ["Money(10, \"INR\") twice","__eq__ and __hash__ over (amount, currency)","one entry in the set"] },
    { tag: "SOLUTION", n: "dataclasses", h: "Who writes all this for you?", 
      p: ["`@dataclass` generates `__init__`, `__repr__` and `__eq__` (comparing fields as a tuple). `@dataclass(frozen=True)` also makes instances immutable (assigning raises `FrozenInstanceError`) and generates `__hash__` from the fields, giving you a correct value object in three lines. `@dataclass(eq=True, frozen=False)` (the default) leaves instances unhashable, following the rule above. The comparison is strict about the class: a subclass with the same values is not equal.",
          "Three switches are worth knowing. `order=True` adds `<`, `<=`, `>`, `>=`, comparing field by field. `field(compare=False)` takes a field, for example a cache or a comment, out of equality and hash together, so the pair stays consistent. And `slots=True` saves memory and prevents misspelled attributes. Beware of `frozen=True` with a list inside: the object cannot be changed, but the list can, and `hash()` raises TypeError. Use a tuple. Module “Advanced OOP” treats dataclasses fully."],
      c: ["key","`@dataclass(frozen=True)` gives correct `__init__`, `__repr__`, `__eq__` and `__hash__` for value objects."], on: ["eq"], o: {"mem":{"l":"dataclasses","c":["@dataclass(frozen=True) class Money","two lines with fields","comparable, hashable, unchangeable"],"hl":[2]}},
      f: [["eq","mem","good","two lines with fields"]], note: "@dataclass(frozen=True) · class Money: amount: int; currency: str", m: ["@dataclass(frozen=True) class Money","two lines with fields","comparable, hashable, unchangeable"] },
    { tag: "PROBLEM", n: "Equal numbers", h: "Why has {1: “a”, True: “b”} only one key?", 
      p: ["Equality crosses the borders of types for numbers. `1 == 1.0 == True`, because `bool` is a subclass of `int` and ints and floats compare by value; their hashes are equal too, as the contract demands. So `{1: \"a\", True: \"b\"}` has **one** key. The first key object stays, the last value wins: `{1: \"b\"}`. The same happens in a set, and in a cache by arguments: `lru_cache` may hand out the result of `f(1, 2)` for `f(1.0, 2)`.",
          "Floats have a trap of their own: `0.1 + 0.2 == 0.3` is False, because none of these numbers can be stored exactly. Compare with `math.isclose(a, b)`, and never use a calculated float as a key. For money take `Decimal` or whole cents. Containers of different types are never equal: `[1, 2] == (1, 2)` is False, although `{1, 2} == frozenset({1, 2})` is True. And an order between strange types does not exist: `[1, \"a\"].sort()` raises TypeError."],
      c: ["warn","`{1: \"a\", True: \"b\"}` has ONE key: 1 == True and hash(1) == hash(True)."], bad: ["hash"], o: {"mem":{"l":"Equal numbers","c":["{1: \"a\", True: \"b\"}","equal and same hash: the same key","{1: \"b\"}"],"hl":[2]}},
      f: [["hash","mem","bad","equal and same hash: the same key"]], note: "0.1 + 0.2 == 0.3 → False  ·  {1: \"a\", True: \"b\"} → {1: \"b\"}  ·  math.isclose(a, b)", m: ["{1: \"a\", True: \"b\"}","equal and same hash: the same key","{1: \"b\"}"] },
    { tag: "TRADE-OFF", n: "When to copy", h: "Where does a copy belong, and where not?", 
      p: ["Copy at the **borders** of your object. When you store a list that a caller gave you: `self.items = list(items)`, otherwise the caller can change your inside later without knowing it. When you give out your inside: return `tuple(self._items)`, a copy, or a read-only view such as `types.MappingProxyType(d)`. And before you change something you only received. Inside your own code, where you know who owns what, copying is a waste.",
          "Better than many copies is data that cannot change. Tuples, frozen dataclasses and, since 3.15, the built-in `frozendict` can be handed to anybody, stored in caches and shared between threads, and nobody has to ask whether a copy is needed. A change then means: build a new one with `copy.replace`. That costs a little memory and saves the whole class of bugs “who has changed my list?”. Keep `deepcopy` for the rest: tests, undo functions, and configuration trees."],
      c: ["key","Copy at the borders: when storing what came in, when giving out your inside. Or use immutable data and never copy."], on: ["shallow"], o: {"mem":{"l":"When to copy","c":["Cart(items) keeps the list of the caller","caller clears the list","with list(items) the cart stays full"],"hl":[2]}},
      f: [["shallow","mem","good","caller clears the list"]], note: "self._items = list(items)   ·   return tuple(self._items)", m: ["Cart(items) keeps the list of the caller","caller clears the list","with list(items) the cart stays full"] },
    { tag: "RECAP", n: "Recap", h: "What do you take along?", 
      p: ["Assignment copies nothing, a shallow copy makes one new container, a deep copy makes everything new and remembers in its memo what it has already copied. Take the smallest depth that separates the two sides, and prefer immutable data, which needs no copies at all. For a changed copy there is `copy.replace`. If an object holds a connection or a lock, write `__deepcopy__`, and enter the new object into the memo before you copy its children.",
          "Equality is a question to both operands, and `NotImplemented` passes it on. Who defines `__eq__` must think about `__hash__`: the same fields, and fields that never change, or no hash at all. In nearly every case `@dataclass(frozen=True)` writes the pair for you. Interviewers like to ask for the lost key in the set, so be able to tell that story. Until now every attribute was simply there, `user.name`. How Python really finds it is the next lesson."],
      c: ["key","Copy the depth you need; hash what you compare; change nothing that is hashed."], on: ["assign"], o: {"mem":{"l":"Recap","c":["an object in a dict, a set or a second variable","same object? equal? same hash?","you know what will happen"],"hl":[2]}},
      f: [["assign","mem","good","same object? equal? same hash?"]], note: "Copy the depth you need; hash what you compare.", m: ["an object in a dict, a set or a second variable","same object? equal? same hash?","you know what will happen"],
      table: [["Need","Use"],["Another name","assignment"],["Independent outer container","copy.copy / .copy() / list()"],["Fully independent nested data","copy.deepcopy"],["Value equality","__eq__ returning NotImplemented for unknown types"],["Usable as key","immutable fields + matching __hash__"],["All of the above","@dataclass(frozen=True)"],["The same with one change","`copy.replace(obj, field=…)`"]] },
  ],
  code: { title: 'PYTHON', name: "copies.py", src: `import copy
from dataclasses import dataclass

grid = [[0, 0], [0, 0]]
shallow = copy.copy(grid)
deep = copy.deepcopy(grid)
shallow[0][0] = 9
print("grid:", grid, "deep:", deep)
print("same row?", shallow[0] is grid[0], deep[0] is grid[0])

a = [1]
c = copy.deepcopy([a, a])
loop = [1]
loop.append(loop)                          # a list that contains itself
d = copy.deepcopy(loop)
print("memo:", c[0] is c[1], c[0] is a, d[1] is d)

class Job:
    """Copies its settings, shares its connection."""
    def __init__(self, settings, connection):
        self.settings, self.connection = settings, connection
    def __deepcopy__(self, memo):
        new = type(self).__new__(type(self))
        memo[id(self)] = new               # first the memo, then the children
        new.settings = copy.deepcopy(self.settings, memo)
        new.connection = self.connection
        return new

job = Job({"retries": [1, 5]}, connection=object())
twin = copy.deepcopy(job)
twin.settings["retries"].append(30)
print("job:", job.settings, "same connection:", twin.connection is job.connection)

@dataclass(frozen=True)
class Address:
    city: str
    tags: list
home = Address("Pune", ["old"])
new = copy.replace(home, city="Delhi")     # since 3.13
print(home.city, "→", new.city, "| tags shared:", new.tags is home.tags)`, out: `grid: [[9, 0], [0, 0]] deep: [[0, 0], [0, 0]]
same row? True False
memo: True False True
job: {'retries': [1, 5]} same connection: True
Pune → Delhi | tags shared: True
` },
  codes: [{ title: 'PYTHON', name: "equality.py", src: `from dataclasses import dataclass

class Money:
    def __init__(self, amount, currency):
        self._amount, self._currency = amount, currency
    def __eq__(self, other):
        if not isinstance(other, Money):
            return NotImplemented          # "ask the other side"
        return (self._amount, self._currency) == (other._amount, other._currency)
    def __hash__(self):
        return hash((self._amount, self._currency))

class Anything:
    def __eq__(self, other): return True

print(Money(10, "INR") == Money(10, "INR"), len({Money(10, "INR"), Money(10, "INR")}))
print(Money(10, "INR") == 10, Money(10, "INR") == Anything())
print("hash after defining only __eq__:", Anything.__hash__)

class User:                                # the mistake: a hash over a field that changes
    def __init__(self, name): self.name = name
    def __eq__(self, other): return isinstance(other, User) and self.name == other.name
    def __hash__(self): return hash(self.name)

asha = User("Asha")
users = {asha}
asha.name = "Aisha"
print("in the set:", asha in users, "| in a list of it:", asha in list(users))
users.add(asha)
print("the same object twice:", len(users))

@dataclass(frozen=True)
class Point:
    x: int
    y: int
print(Point(1, 2), {Point(1, 2): "here"}[Point(1, 2)])

nan = float("nan")
print("nan:", nan == nan, nan in [nan], float("nan") in [nan])
print({1: "a", True: "b"}, 0.1 + 0.2 == 0.3)`, out: `True 1
False True
hash after defining only __eq__: None
in the set: False | in a list of it: True
the same object twice: 2
Point(x=1, y=2) here
nan: False True False
{1: 'b'} False
` }],
  quiz: [["s = copy.copy(grid); s[0][0] = 9. Does grid change?",["No","Yes: inner rows are shared","Error"],1,"A shallow copy has a new outer list with the same rows."],["What should __eq__ return for an unknown type?",["False","NotImplemented","None"],1,"So Python can ask the other operand."],["You define only __eq__ on a class. Instances are…",["Hashable by identity","Hashable by value","Unhashable (__hash__ is None)"],2,"Python removes __hash__ to keep the contract."]],
  cheat: ["Nothing new: `b = a`. One level: `copy.copy(a)`, `a.copy()`, `a[:]`, `dict(a)`. Everything: `copy.deepcopy(a)`.","`deepcopy` has a memo: shared objects stay shared, cycles are safe. Own rules: `__deepcopy__(self, memo)`.","`copy.replace(obj, x=1)` (3.13): a shallow copy with one field changed, through `__replace__`.","`__eq__`: `if not isinstance(other, Money): return NotImplemented`.","`a == b` ⇒ `hash(a) == hash(b)`, and the hash never changes while the object is a key.","Only `__eq__` defined: `__hash__` is None. Both over the same immutable fields, or `@dataclass(frozen=True)`.","`x in items` means: same object or equal. `1 == 1.0 == True` is one dict key.","Copy at borders: `self._items = list(items)`, `return tuple(self._items)`."],
}),
/* == end copying-equality == */
/* == attribute-lookup == */
'attribute-lookup': lesson({
  min: 36,
  learn: ["Trace `obj.attr` through class, instance dict and MRO","Explain why functions become bound methods","Say why `len(obj)` ignores an instance attribute","Tell `__getattr__` from `__getattribute__`, and write a proxy","Use `__setattr__`, `getattr`, `hasattr` and `vars` safely","Explain how `cached_property` and lazy module attributes work"],
  met: ["Input", "Operation", "Result"],
  boxes: [["inst","The instance","user","obj.__dict__"],["cls","The class","layers","type(obj).__dict__"],["mro","The MRO","route","base classes in order"],["ga","__getattr__","search","only if not found"],["gab","__getattribute__","filter","every access"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "One dot", h: "What happens when you write obj.x?", 
      p: ["`obj.x` looks simple, but it runs a precise algorithm implemented in `object.__getattribute__`. Knowing it explains properties, methods, class attributes, `__slots__`, descriptors and most “why is this attribute shared?” bugs. It is also a favourite deep interview question. Whoever knows it can also predict what a strange library does when it seems to invent attributes: an ORM, a mock, an API client.",
          "The short version: Python looks in the **instance’s `__dict__`**, then in the **class** and its **bases** in **MRO** order, with special priority rules for **descriptors** (objects that define `__get__`, like `property` and functions). If nothing is found, it calls `__getattr__` if the class defines one, and otherwise raises `AttributeError`. This lesson goes through each part, with one class, `Dog`, and its two dogs Rex and Fido."],
      c: ["key","`obj.x` searches the instance, the class and its bases. Descriptors on the class can take priority."], on: ["inst"], o: {"mem":{"l":"One dot","c":["rex.name","type(rex).__getattribute__(rex, \"name\")","found in the instance: “Rex”"],"hl":[2]}},
      f: [["inst","mem","good","type(rex).__getattribute__(rex, \"name\")"]], note: "obj.x  →  type(obj).__getattribute__(obj, \"x\")", m: ["rex.name","type(rex).__getattribute__(rex, \"name\")","found in the instance: “Rex”"] },
    { tag: "THEORY", n: "The algorithm", h: "In which order does Python look?", 
      p: ["`object.__getattribute__(obj, name)` does this: (1) look up `name` on the **type** and its MRO; if found and it is a **data descriptor** (defines `__set__` or `__delete__`, like `property`), call its `__get__` and return. (2) Otherwise, if `name` is in **`obj.__dict__`**, return that. (3) Otherwise, if the type lookup found a **non-data descriptor** (defines only `__get__`, like a plain function), call its `__get__`; if it found a plain class attribute, return it. (4) Otherwise raise AttributeError, which makes Python call **`__getattr__`** if the class defines it.",
          "This order explains two facts that seem to contradict each other. A `property` cannot be hidden by an entry in the instance dict, because data descriptors are asked first. But a **method** can be replaced for one object by `obj.method = something`, because functions are non-data descriptors, and the instance dict comes before them. Notice that the search on the class always comes first, even for an ordinary `rex.name`: Python has to know whether a data descriptor is waiting there. Caches make this cheap."],
      c: ["key","Data descriptor (property) > instance `__dict__` > method or class attribute > `__getattr__`."], on: ["inst"], o: {"mem":{"l":"The algorithm","c":["a name after the dot","data descriptor? instance dict? class? __getattr__?","the first answer wins"],"hl":[2]}},
      f: [["inst","mem","good","data descriptor? instance dict? class? __getattr__?"]], note: "property beats obj.__dict__;  obj.__dict__ beats methods and class attributes", m: ["a name after the dot","data descriptor? instance dict? class? __getattr__?","the first answer wins"] },
    { tag: "CONCEPT", n: "Class attributes", h: "Why do all dogs know the trick?", 
      p: ["A class attribute lives once in the class and is visible from every instance. **Reading** `fido.species` finds it on the class. **Assigning** `fido.species = \"wolf\"` does not change the class: it creates an entry in `fido.__dict__` that **shadows** the other for this one dog, and `del fido.species` brings the old value back. So reading and writing are not symmetrical: reading searches everywhere, writing always goes to the instance. That is also why `self.count += 1` with a class attribute counts nothing: it reads from the class and writes to the instance.",
          "The dangerous version is a **mutable** class attribute. `class Dog: tricks = []`, and then `rex.tricks.append(\"sit\")`: this only *reads* `tricks`, finds the list of the class, and mutates it. So every dog knows “sit”. State that belongs to one object is created in `__init__`, `self.tricks = []`. Class attributes are good for constants and for defaults that cannot change. To change a shared counter, name the class: `type(self).count += 1`."],
      c: ["warn","A mutable class attribute is shared by every instance. Create lists and dicts per object in `__init__`."], bad: ["cls"], o: {"mem":{"l":"Class attributes","c":["rex.tricks.append(\"sit\")","the read finds the list of the class","Fido knows it too"],"hl":[2]}},
      f: [["cls","mem","bad","the read finds the list of the class"]], note: "class Dog: tricks = []   →  rex.tricks.append(\"sit\") gives EVERY dog the trick", m: ["rex.tricks.append(\"sit\")","the read finds the list of the class","Fido knows it too"] },
    { tag: "THEORY", n: "Bound methods", h: "Where does self come from?", 
      p: ["Functions are **non-data descriptors**: they define `__get__`. When you access `rex.learn`, lookup finds the function `Dog.__dict__[\"learn\"]` and calls `function.__get__(rex, Dog)`, which returns a **bound method**: an object holding the function (`__func__`) and the instance (`__self__`). Calling it calls `learn(rex, ...)`. That is the whole mechanism behind `self`; there is no magic keyword. The name self is only a custom.",
          "Accessed on the class, `Dog.learn` returns the plain function (in Python 3), so `Dog.learn(rex, \"sit\")` works too. Each access creates a **new** bound method object: `rex.learn is rex.learn` is False, but `rex.learn == rex.learn` is True. `classmethod` and `staticmethod` are descriptors that bind differently (to the class, or not at all). Module “Advanced OOP” builds these yourself."],
      c: ["key","`obj.method` is `function.__get__(obj, type)`: a bound method that holds `__func__` and `__self__`."], on: ["cls"], o: {"mem":{"l":"Bound methods","c":["rex.learn","function.__get__(rex, Dog)","a bound method with rex inside"],"hl":[2]}},
      f: [["cls","mem","good","function.__get__(rex, Dog)"]], note: "rex.learn.__func__ is Dog.learn  ·  rex.learn.__self__ is rex  ·  rex.learn(\"sit\") == Dog.learn(rex, \"sit\")", m: ["rex.learn","function.__get__(rex, Dog)","a bound method with rex inside"] },
    { tag: "CONCEPT", n: "The MRO", h: "In which order are base classes asked?", 
      p: ["A class has a list of all its ancestors in a fixed order, the **method resolution order**: `Puppy.__mro__`. The lookup goes through this list and takes the first class whose `__dict__` has the name. Three rules make the list (the algorithm is called C3): a class comes before its bases; bases keep the order in which you wrote them; and each class appears once. So with a diamond, `class D(B, C)` where both inherit from `A`, the order is D, B, C, A: first both children, then the common ancestor.",
          "If the rules contradict each other, the class cannot be created at all: `TypeError: Cannot create a consistent method resolution order`. `super()` uses the same list: `super().speak()` in B means “the next class after B in the MRO *of this object*”, which can be C, although B has never heard of C. This is the basis of mixins, and the lesson “Inheritance, MRO & super()” builds on it. When in doubt, print it: `[c.__name__ for c in D.__mro__]`."],
      c: ["key","The MRO is one flat list: children before parents, each class once. The first class that has the name wins."], on: ["mro"], o: {"mem":{"l":"The MRO","c":["class D(B, C), both from A","D → B → C → A → object","C.who is found before A.who"],"hl":[2]}},
      f: [["mro","mem","good","D → B → C → A → object"]], note: "[c.__name__ for c in D.__mro__]   # ['D', 'B', 'C', 'A', 'object']", m: ["class D(B, C), both from A","D → B → C → A → object","C.who is found before A.who"], hub: [["java","inheritance"]] },
    { tag: "PROBLEM", n: "Special methods", h: "Why does len(obj) ignore my attribute?", 
      p: ["You set `box.__len__ = lambda: 99`, and `box.__len__()` returns 99. But `len(box)` still returns 3, or raises TypeError if the class has no `__len__`. The reason: when Python itself calls a special method, for `len()`, `+`, `for`, `with`, `==` or `[]`, it looks **only on the type**, never in the instance dict, and it asks neither `__getattr__` nor `__getattribute__`. That is faster, since types have a direct slot for each of these methods.",
          "It is also more correct. Classes are objects too: `hash(int)` must ask the type of `int` for a hash, not take the method that `int` offers for its numbers. Two consequences. To patch a special method, in tests for example, patch the class; `MagicMock` creates a class of its own for each mock for this very reason. And a proxy with `__getattr__` does not forward `len(proxy)` or `for x in proxy`: you have to write `__len__` and `__iter__` yourself."],
      c: ["warn","Operators and built-ins look for special methods on the type only. An instance attribute does not count."], bad: ["cls"], o: {"mem":{"l":"Special methods","c":["box.__len__ = lambda: 99","len(box) asks type(box)","3, not 99"],"hl":[2]}},
      f: [["cls","mem","bad","len(box) asks type(box)"]], note: "len(box)  →  type(box).__len__(box)", m: ["box.__len__ = lambda: 99","len(box) asks type(box)","3, not 99"] },
    { tag: "CONCEPT", n: "__getattr__", h: "How do you answer for missing names?", 
      p: ["`__getattr__(self, name)` is called **only when the normal lookup has failed**. So it costs nothing for attributes that exist, and it is safe and cheap for proxies, lazy loading and delegation: `def __getattr__(self, name): return getattr(self._wrapped, name)` hands every unknown name to a wrapped object. Dynamic API clients work like this too: `client.users.list` builds a path out of names that stand nowhere in the code.",
          "Two rules. Raise `AttributeError` for names you do not know: `hasattr`, `getattr(obj, name, default)`, `copy` and `pickle` rely on it, and a `__getattr__` that answers everything makes the object look as if it had every method. And beware of endless recursion: if `_wrapped` itself does not exist yet, `self._wrapped` calls `__getattr__` again. That happens when `copy` or `pickle` builds the object without `__init__`. So refuse names that start with an underscore at the beginning of the method."],
      c: ["key","`__getattr__` runs only on misses: good for proxies and lazy attributes. Raise AttributeError for unknown names."], on: ["ga"], o: {"mem":{"l":"__getattr__","c":["proxy.sort","not in the instance, not in the class","__getattr__(\"sort\") asks the list inside"],"hl":[2]}},
      f: [["ga","mem","good","not in the instance, not in the class"]], note: "def __getattr__(self, name): return getattr(self._wrapped, name)   # delegate misses", m: ["proxy.sort","not in the instance, not in the class","__getattr__(\"sort\") asks the list inside"] },
    { tag: "PROBLEM", n: "__getattribute__", h: "When do you need the other hook?", 
      p: ["`__getattribute__(self, name)` is called for **every** access, hits and misses, and also for `self.anything` inside your own methods. It *is* the algorithm of step 2. Overriding it is rarely needed (tracing, strict access control) and easy to get wrong: any `self.x` inside it calls it again, until RecursionError stops it. Always hand on with `super().__getattribute__(name)`, and use the same call to read your own attributes inside.",
          "It has a price as well: each access of the object now runs a Python function, which is many times slower, and the shortcuts of the interpreter for attributes no longer apply. The special methods of step 6 still go past it. The answer for an interview: “`__getattr__` for missing attributes; a `property` or descriptor for one known attribute; `__getattribute__` only when I must see every access, and then with `super()`.”"],
      c: ["warn","Inside `__getattribute__` never write `self.x`. Call `super().__getattribute__(name)`, or you recurse for ever."], bad: ["gab"], o: {"mem":{"l":"__getattribute__","c":["obj.name, which exists","__getattribute__ runs all the same","and hands on by super()"],"hl":[2]}},
      f: [["gab","mem","bad","__getattribute__ runs all the same"]], note: "def __getattribute__(self, name): log(name); return super().__getattribute__(name)", m: ["obj.name, which exists","__getattribute__ runs all the same","and hands on by super()"] },
    { tag: "CONCEPT", n: "Setting", h: "What does obj.x = 5 call?", 
      p: ["Assignment `obj.x = v` calls `type(obj).__setattr__(obj, \"x\", v)`. The default stores into `obj.__dict__`, unless a **data descriptor** named `x` exists on the class, in which case its `__set__` runs (that is how `property` setters and validation descriptors work). Overriding `__setattr__` lets you validate or freeze objects: `def __setattr__(self, name, value): if self._frozen: raise AttributeError(...); super().__setattr__(name, value)`.",
          "As with reading, avoid `self.name = value` inside `__setattr__`: it calls itself. Use `super().__setattr__`. Frozen dataclasses are made exactly like this, and that is why their own `__init__` has to write with `object.__setattr__(self, \"x\", x)`. There is no counterpart of `__getattr__` for writing: an assignment to an unknown name simply creates it, so a typing error, `user.nmae = \"Asha\"`, goes unnoticed. `__slots__` or `@dataclass(slots=True)` turn it into an AttributeError."],
      c: ["key","Check or freeze in `__setattr__`, and store through `super().__setattr__`."], on: ["inst"], o: {"mem":{"l":"Setting","c":["obj.x = 5","data descriptor x on the class?","then its __set__, otherwise obj.__dict__[\"x\"]"],"hl":[2]}},
      f: [["inst","mem","good","data descriptor x on the class?"]], note: "def __setattr__(self, name, value): validate(name, value); super().__setattr__(name, value)", m: ["obj.x = 5","data descriptor x on the class?","then its __set__, otherwise obj.__dict__[\"x\"]"] },
    { tag: "SOLUTION", n: "Introspection", h: "How do you ask for a name that is in a variable?", 
      p: ["`getattr(obj, \"name\", default)` is an attribute access with a computed name and an optional default; it catches AttributeError only. `hasattr(obj, name)` means literally “did `getattr` raise AttributeError?”. So it **runs** properties, with all they do, and a property whose own code contains an AttributeError makes `hasattr` say False: the real error is hidden. `setattr` and `delattr` are the computed versions of assignment and `del`.",
          "`vars(obj)` returns the real `obj.__dict__` (without class attributes, and a TypeError for objects with slots); `dir(obj)` lists the names of instance, class and bases for people to read. `inspect.getattr_static(obj, name)` looks without running any descriptor or `__getattr__`; debuggers use it. All this is for plugin systems, serialisers and tools. In ordinary code `getattr(user, field)` with a name from a request is a hole: `__class__` is a name too. Use a dict or a list of allowed names."],
      c: ["key","`hasattr` only checks whether `getattr` raised AttributeError, so it runs your property."], on: ["inst"], o: {"mem":{"l":"Introspection","c":["getattr(cfg, \"timeout\", 30)","AttributeError inside?","then 30"],"hl":[2]}},
      f: [["inst","mem","good","AttributeError inside?"]], note: "getattr(cfg, \"timeout\", 30)  ·  vars(obj) is obj.__dict__  ·  dir(obj) includes class attributes", m: ["getattr(cfg, \"timeout\", 30)","AttributeError inside?","then 30"] },
    { tag: "CASE", n: "Lazy attribute", h: "How does cached_property pay only once?", v: "Python 3.12", 
      p: ["Combine the rules: a **non-data descriptor** that computes a value on first access and stores it in the instance dict. Next time, step 2 (instance dict) finds the stored value before the descriptor is even consulted, so the cost is paid once. That is exactly how `functools.cached_property` works. No flag and no `if` is needed: the order of the lookup does all the work.",
          "`@cached_property def embeddings(self): return model.encode(self.text)` computes the vectors when they are needed for the first time; `del obj.embeddings` throws them away, and the next access computes again. It needs a `__dict__`, so it does not work in a class that has only `__slots__`. And note a change: up to Python 3.11 it held a lock, one for all instances of the class, which blocked threads for no reason. Since 3.12 there is no lock, so two threads may compute the value twice."],
      c: ["key","`cached_property` is a non-data descriptor that writes into the instance dict, which then wins."], on: ["inst"], o: {"mem":{"l":"Lazy attribute","c":["doc.words, twice","first: computed and stored in doc.__dict__","second: found there, nothing runs"],"hl":[2]}},
      f: [["inst","mem","good","first: computed and stored in doc.__dict__"]], note: "@cached_property · def embeddings(self): return model.encode(self.text)   # once per instance", m: ["doc.words, twice","first: computed and stored in doc.__dict__","second: found there, nothing runs"] },
    { tag: "BRIDGE", n: "Classes, modules", h: "Do classes and modules follow the same rules?", 
      p: ["Nearly. A class is an object whose type is `type`, or another metaclass. So `Dog.species` searches the MRO **of the class itself**, and then the metaclass, where `Dog.mro` and `Dog.__name__` come from. What stands on a metaclass is visible on the class, but not on its instances: `rex.mro` is an AttributeError. An `Enum` uses this to make `for c in Color` work, since `__iter__` stands on its metaclass.",
          "A module has no class of yours, so there is a special rule (PEP 562, Python 3.7): a function `__getattr__(name)` at the top of the module is called for names the module does not have. Libraries load heavy parts only when somebody asks for them, or warn about an old name and return the new one. It works for `mod.x` and `from mod import x`, but not for bare names inside the module. Since 3.15 the statement `lazy import` does the common case for you, see “Import Hooks & Lazy Imports”."],
      c: ["key","Classes ask their own MRO, then the metaclass. Modules may have a `__getattr__(name)` function."], on: ["cls"], o: {"mem":{"l":"Classes, modules","c":["mylib.charts","not in the module → module __getattr__","imported now, at the first use"],"hl":[2]}},
      f: [["cls","mem","good","not in the module → module __getattr__"]], note: "def __getattr__(name): ...   # at the top level of mylib/__init__.py", m: ["mylib.charts","not in the module → module __getattr__","imported now, at the first use"] },
    { tag: "RECAP", n: "Recap", h: "What do you take along?", 
      p: ["One dot starts one algorithm: a data descriptor on the class, then the instance dict, then methods and plain attributes of the class and its bases in MRO order, and at the very end `__getattr__`. Writing is simpler: a data descriptor if there is one, otherwise the instance. From this follow shared lists in classes, `self` in methods, properties that cannot be hidden, and values that are computed once. And Python itself looks for special methods only on the type.",
          "If an attribute surprises you, ask where it lives: `\"x\" in vars(obj)`, then `[c.__name__ for c in type(obj).__mro__ if \"x\" in vars(c)]`. These two lines answer nearly every question. Prefer the smallest tool: a property for one name, `__getattr__` for missing names, `__getattribute__` almost never. You have now seen names, objects and attributes, the whole data model. The next module takes the objects that do the work: functions, their parameters and their closures."],
      c: ["key","Data descriptor, instance, class, `__getattr__`. Ask where the name lives."], on: ["inst"], o: {"mem":{"l":"Recap","c":["an attribute with a strange value","vars(obj), then vars of each class in the MRO","you know who supplied it"],"hl":[2]}},
      f: [["inst","mem","good","vars(obj), then vars of each class in the MRO"]], note: "[c.__name__ for c in type(obj).__mro__ if \"x\" in vars(c)]", m: ["an attribute with a strange value","vars(obj), then vars of each class in the MRO","you know who supplied it"],
      table: [["Mechanism","Rule"],["Reading","data descriptor > instance dict > method or class attribute > `__getattr__`"],["Writing","data descriptor, otherwise the instance dict"],["Class attributes","shared; an assignment on the instance shadows them"],["Methods","functions are descriptors → bound methods"],["Special methods","operators and built-ins look on the type only"],["__getattribute__","every access; hand on with super()"],["cached_property","compute once, store in the instance dict"]] },
  ],
  code: { title: 'PYTHON', name: "lookup.py", src: `class Dog:
    species = "canis"
    tricks = []                      # shared! (the trap)
    def __init__(self, name):
        self.name = name
    def learn(self, trick):
        self.tricks.append(trick)    # only reads self.tricks, then mutates the list of the class
    @property
    def label(self):
        return f"dog {self.name}"

rex, fido = Dog("Rex"), Dog("Fido")
rex.learn("sit")
print("Fido knows:", fido.tricks)
fido.species = "wolf"                # a new entry in the instance
print(rex.species, fido.species, vars(fido))
del fido.species
print("after del:", fido.species)

m = rex.learn
print("bound:", m.__func__ is Dog.learn, m.__self__ is rex, rex.learn is rex.learn, rex.learn == rex.learn)

vars(rex)["label"] = "from the dict"     # the property is a data descriptor: it wins
vars(rex)["learn"] = "from the dict"     # a function is not: the dict wins
print(rex.label, "|", rex.learn)

class Box:
    def __len__(self): return 3
box = Box()
box.__len__ = lambda: 99
print("special methods:", box.__len__(), len(box))

class A:
    def who(self): return "A"
class B(A): pass
class C(A):
    def who(self): return "C"
class D(B, C): pass
print([c.__name__ for c in D.__mro__], D().who())
print("who lives in:", [c.__name__ for c in D.__mro__ if "who" in vars(c)])`, out: `Fido knows: ['sit']
canis wolf {'name': 'Fido', 'species': 'wolf'}
after del: canis
bound: True True False True
dog Rex | from the dict
special methods: 99 3
['D', 'B', 'C', 'A', 'object'] C
who lives in: ['C', 'A']
` },
  codes: [{ title: 'PYTHON', name: "hooks.py", src: `from functools import cached_property

class Proxy:
    def __init__(self, wrapped):
        self._wrapped = wrapped
    def __getattr__(self, name):             # only for names that were not found
        if name.startswith("_"):             # no recursion while _wrapped is missing
            raise AttributeError(name)
        print("   delegating", name)
        return getattr(self._wrapped, name)
    def __len__(self):                       # len(proxy) never asks __getattr__
        return len(self._wrapped)

p = Proxy([3, 1, 2])
p.sort()
print(p._wrapped, len(p), hasattr(p, "fly"))

class Frozen:
    def __init__(self, x):
        object.__setattr__(self, "x", x)     # past our own __setattr__
    def __setattr__(self, name, value):
        raise AttributeError(f"cannot change {name}")
try:
    Frozen(1).x = 2
except AttributeError as e:
    print("refused:", e)

class Doc:
    def __init__(self, text): self.text = text
    @cached_property
    def words(self):
        print("   computing")
        return self.text.split()
d = Doc("a b c")
print(d.words, d.words, "stored:", "words" in vars(d))

class Report:
    @property
    def total(self):
        return self.itmes                    # a typing error inside the property
print("hasattr says:", hasattr(Report(), "total"))

class Meta(type):
    tag = "on the metaclass"
class Thing(metaclass=Meta): pass
print(Thing.tag, "| instance:", hasattr(Thing(), "tag"))`, out: `   delegating sort
   delegating fly
[1, 2, 3] 3 False
refused: cannot change x
   computing
['a', 'b', 'c'] ['a', 'b', 'c'] stored: True
hasattr says: False
on the metaclass | instance: False
` }],
  quiz: [["Which wins: a property named x, or obj.__dict__[\"x\"]?",["obj.__dict__","The property (a data descriptor)","Whichever was set last"],1,"Data descriptors are asked before the instance dict."],["When is __getattr__ called?",["Only when the normal lookup fails","On every access","Only on assignment"],0,"__getattribute__ is the hook for every access."],["class A: items = []. a1.items.append(1). What is a2.items?",["[]","[1]","AttributeError"],1,"append reads the list of the class and mutates it: shared by all."]],
  cheat: ["Reading `obj.x`: data descriptor on the class → `obj.__dict__` → method or class attribute (MRO) → `__getattr__`.","Writing `obj.x = v`: data descriptor’s `__set__`, otherwise `obj.__dict__`. Never the class.","Mutable class attribute = shared. Per object: create it in `__init__`.","`rex.learn` = `Dog.learn.__get__(rex, Dog)`: bound method with `__func__` and `__self__`.","`len(x)`, `x + y`, `for`, `with`: looked up on `type(x)` only.","`__getattr__`: misses only, raise AttributeError. `__getattribute__`: everything, hand on with `super()`.","`hasattr` = did `getattr` raise AttributeError? It runs properties.","Where does a name live? `vars(obj)`, then `vars(c)` for each `c` in `type(obj).__mro__`."],
}),
/* == end attribute-lookup == */
};
