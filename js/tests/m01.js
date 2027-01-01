export default {
/* == names-objects == */
'names-objects': [
  ["m", "What does the assignment `b = a` do when `a` names a list?", ["Copies the list into b","Creates a shallow copy","Creates a weak reference","Binds the name b to the same list object"], 3, "Assignment never copies; it binds a name to an existing object."],
  ["m", "Which three things does every Python object have?", ["Name, value, scope","Address, size, refcount","Class, module, docstring","Identity, type, value"], 3, "Identity (id), type (type()), and a value that may or may not be mutable."],
  ["m", "What does `a is b` compare?", ["Identity (same object)","Values via __eq__","Hash values","Types"], 0, "`is` is identity; `==` calls `__eq__`."],
  ["m", "Which built-in types are mutable?", ["tuple, str, frozenset","int, float, complex","bytes, range","list, dict, set, bytearray"], 3, "list, dict, set and bytearray can change in place."],
  ["m", "Why should you write `x is None` rather than `x == None`?", ["It is faster and cannot be fooled by a custom __eq__","None is not hashable","== raises for None","Style only"], 0, "None is a singleton; identity is exact and immune to overridden `__eq__`."],
  ["m", "A tuple contains a list: `t = (1, [2])`. Which statement is true?", ["t[1].append(3) works; the tuple’s references are fixed but the list can change","t is fully immutable","t[1] = [3] works","Tuples cannot contain lists"], 0, "Immutability is shallow: the tuple’s slots cannot be rebound, but referenced objects may be mutable."],
  ["m", "What does `id(x)` return in CPython?", ["The hash of x","The refcount","A UUID","A unique integer for the object’s lifetime (its memory address)"], 3, "In CPython it is the address; ids can be reused after an object dies."],
  ["m", "In which range does CPython keep ints only once, so that `is` happens to work?", ["All ints that fit into 64 bits","-5 to 256 in every version","-5 to 256 up to 3.14, and up to 1024 since 3.15","0 to 1024 in every version"], 2, "An implementation detail that changed in 3.15: one more reason to compare numbers with `==`."],
  ["m", "After `a = [1]; b = a; b += [2]`, what is a?", ["[1, 2]","[1]","[2]","Error"], 0, "`+=` on a list calls `__iadd__`, which mutates in place; a and b share the list."],
  ["m", "What does `for x in numbers: x = x * 2` do to the list `numbers`?", ["Doubles every item","Doubles only the last item","Nothing: only the loop name x is rebound","Raises RuntimeError because the list changes during the loop"], 2, "The loop binds x to each item; assigning to x moves that arrow. To change the list, assign to `numbers[i]`."],
  ["m", "How are arguments passed to Python functions?", ["By value (copied)","By reference to variables (callee can rebind caller’s names)","By object reference (“pass by assignment”)","By pointer arithmetic"], 2, "The parameter is bound to the same object; mutation is visible, rebinding is not."],
  ["m", "Inside `def f(lst): lst = [9]`, calling `f(a)`…", ["changes a to [9]","raises an error","leaves a unchanged; only the local name is rebound","copies a"], 2, "Rebinding a parameter never affects the caller’s name."],
  ["m", "Why does a function use `_MISSING = object()` as a default instead of None?", ["Because None may be a real value the caller wants to pass","Because None is slower to compare","Because None cannot be a default","Because object() is copied for each call"], 0, "A unique object cannot be passed by accident, and `phone is _MISSING` asks exactly “was nothing given?”."],
  ["m", "Which statement about `del x` is correct?", ["It frees the object immediately","It zeroes the memory","It works only on lists","It removes the name x; the object dies only if no references remain"], 3, "`del` unbinds a name (or item); refcounting decides when the object dies."],
  ["m", "Which is the best description of a Python variable?", ["A name in a namespace pointing to an object","A typed memory box","A pointer you can do arithmetic on","A copy of a value"], 0, "Names live in namespaces (dicts) and refer to objects; objects have types, names do not."],
  ["m", "Is `type(x)` fixed for the lifetime of a typical object?", ["Yes always","No, it changes on every assignment","Generally yes; assigning __class__ is possible only in restricted cases","Only for ints"], 2, "Types are fixed except for the rare, restricted `obj.__class__ = Other` on compatible heap types."],
  ["m", "What is the identity of an immutable value like `\"abc\"` used twice in one function?", ["Always two objects","Always the same object across the program","Undefined behaviour","Often the same constant object, but you must not rely on it"], 3, "Constants in one code object are shared; interning is an implementation detail."],
  ["m", "Which of these statements does NOT bind a name?", ["import json","with open(p) as fh","def area(r)","nums.append(4)"], 3, "import, with … as and def bind names; `append` mutates the object at the end of the arrow."],
  ["m", "What does `sorted(a)` vs `a.sort()` return?", ["sorted returns a new list; a.sort() sorts in place and returns None","Both return a new list","Both return None","a.sort() returns a copy"], 0, "Mutating methods return None by convention."],
  ["m", "Why can a function “accidentally” change a caller’s data?", ["Python copies arguments lazily","Globals are shared","Arguments refer to the same mutable object","The GIL"], 2, "Shared references plus mutation = visible side effects. Copy defensively or avoid mutating inputs."],
  ["o", `a = [1, 2]
b = a
b.append(3)
print(a, a is b)`, ["[1, 2] False","[1, 2, 3] True","[1, 2, 3] False","[1, 2] True"], 1, "b is another name for the same list."],
  ["o", `x = 10
y = x
y += 5
print(x, y)`, ["15 15","10 15","10 10","15 10"], 1, "ints are immutable; y is rebound."],
  ["o", `rows, row = [], {}
for name in ("Asha", "Ben"):
    row["name"] = name
    rows.append(row)
print([r["name"] for r in rows], len({id(r) for r in rows}))`, ["['Asha', 'Ben'] 2","['Asha', 'Ben'] 1","['Ben', 'Ben'] 1","['Asha', 'Asha'] 1"], 2, "The dict was created once, before the loop, so the list holds the same object twice and shows its last state."],
  ["o", `def f(lst):
    lst += [4]
a = [1]
f(a)
print(a)`, ["[1]","[1, 4]","[4]","None"], 1, "`+=` on a list mutates in place via __iadd__."],
  ["o", `t = ([1],)
try:
    t[0] += [2]
except TypeError:
    print("error", t)`, ["error ([1],)","error ([1, 2],)","([1, 2],)","error ([1], [2])"], 1, "`__iadd__` mutates the list first; only then storing it back into the tuple fails."],
  ["o", `a = "py"
b = a
a += "thon"
print(a, b)`, ["python python","python py","py py","py python"], 1, "Strings are immutable; `a +=` rebinds a."],
  ["o", `x = [1, 2, 3]
y = x[:]
y[0] = 99
print(x[0], y[0], x == y)`, ["99 99 True","1 99 False","1 99 True","99 1 False"], 1, "Slicing creates a new list."],
  ["o", `print([] is [], [] == [])`, ["True True","False True","False False","True False"], 1, "Two list displays create two distinct objects with equal value."],
  ["o", `numbers = [1, 2, 3]
for n in numbers:
    n *= 10
print(numbers, n)`, ["[10, 20, 30] 30","[1, 2, 3] 3","[1, 2, 3] 30","[10, 20, 30] 3"], 2, "Only the name n is rebound; it stays bound to the last result after the loop."],
  ["o", `nums = [3, 1, 2]
r = nums.sort()
print(r, nums)`, ["[1, 2, 3] [1, 2, 3]","None [1, 2, 3]","None [3, 1, 2]","[1, 2, 3] [3, 1, 2]"], 1, "In-place methods return None."],
  ["o", `d = {"k": [1]}
v = d["k"]
v.append(2)
d["k"] = d["k"] + [3]
print(v, d["k"])`, ["[1, 2] [1, 2, 3]","[1, 2, 3] [1, 2, 3]","[1] [1, 3]","[1, 2] [1, 3]"], 0, "v keeps the old list; the dict key was rebound to a new list."],
  ["o", `x = [0]
def g():
    x.append(1)
g()
print(x)`, ["[0]","[0, 1]","UnboundLocalError","[1]"], 1, "Mutating a global object needs no `global` statement; rebinding would."],
  ["t", "Explain the difference between a name, an object and a value in Python, and why “variables are boxes” is the wrong mental model.", "Objects live on the heap and have an identity, a type and a value. Names are entries in a namespace (module globals, function locals, instance __dict__) that refer to objects; a name has no type of its own and the same object can have many names. The box model suggests assignment copies a value into a container, which predicts the wrong result for aliasing: after `b = a` with a list, mutating through b is visible through a because there is one object and two references. Thinking in “names point to objects” explains aliasing, pass-by-assignment, mutable defaults and copying in one model."],
  ["t", "What does “pass by assignment” (pass by object reference) mean? Give one example where the caller sees a change and one where it does not.", "Calling `f(a)` binds the parameter name inside f to the same object a refers to, exactly like an assignment `param = a`. Nothing is copied. Caller sees the change: `def f(xs): xs.append(1)` mutates the shared list. Caller does not: `def f(xs): xs = [1]` rebinds the local name only; the caller’s name still points to the original object. Immutable arguments (ints, strings, tuples) can therefore never be changed by the callee."],
  ["t", "When should you use `is` instead of `==`? What goes wrong when people use `is` for numbers or strings?", "Use `is` for identity checks against singletons and sentinels: `None`, `NotImplemented`, `Ellipsis`, or a private `_MISSING = object()`. Use `==` for values. With numbers and strings `is` may appear to work, because CPython keeps small ints only once (-5 to 256, since 3.15 up to 1024), interns some strings and shares constants within a code object. Larger or computed values are distinct objects, so a test with 200 passes and production with 1,500 fails. Code relying on it breaks across versions and inputs; the compiler warns for `is` with a literal (SyntaxWarning since 3.8)."],
  ["t", "Explain mutability and why immutability matters for dict keys, sharing data between threads and defensive programming.", "A mutable object can change its value in place (list, dict, set); an immutable one cannot (int, str, tuple, frozenset), so “changing” it creates a new object. Dict keys and set members must have a hash that never changes; mutable objects could change after insertion and get lost in the wrong bucket, so built-in mutables are unhashable. Immutable data is safe to share between threads and functions without copies or locks, and makes reasoning easier: no other code can change it behind your back. Defensive APIs accept immutable inputs or copy mutable ones."],
  ["t", "What is aliasing? Describe two real bugs caused by it and how to avoid them.", "Aliasing means two or more names (or container slots) refer to the same mutable object. Mutation through one is visible through all. Bugs: (1) `grid = [[0] * n] * n` makes every row the same list, so setting one cell changes a whole column; (2) storing a caller’s list in an object (`self.items = items`) and later mutating it changes the caller’s data, or vice versa. Avoid with comprehensions for nested structures, copying at boundaries (`list(items)`, `tuple(items)`), preferring immutable types, and not mutating arguments unless that is the documented purpose."],
  ["t", "Why do in-place methods like list.sort() return None? How does that relate to the design of the language?", "Returning None signals “this mutated the object you called it on” and prevents chained expressions that look like they produce a new value (`b = a.sort()` would otherwise hide that a changed). It is the command-query separation principle. The non-mutating alternatives return new objects: `sorted(a)`, `reversed()` (an iterator), `a + b`. Knowing which family a method belongs to avoids bugs like `x = x.append(1)` which sets x to None."],
  ["t", "How does Python decide when an object can be freed, and what does `del` actually do?", "CPython uses reference counting: each object counts references from names, containers, attributes and frames. When the count reaches zero the object is freed immediately; a cycle collector additionally finds groups of objects that only reference each other. `del name` removes one reference (the name binding); `del lst[i]` removes a container reference. The object survives as long as other references exist. So `del` is about names, not memory; to release memory, drop all references (and break cycles or let the GC run)."],
  ["t", "What is a sentinel, when do you need one, and how do you write it before and since Python 3.15?", "A sentinel is a unique object that means “no value was given”. You need it where None is a legal value: `update(user, phone=None)` deletes the number, `update(user)` leaves it. Before 3.15 one writes `_MISSING = object()` and asks `if phone is _MISSING`. Identity is right here, since the object is equal to nothing else. Weak points: an ugly repr in help(), another object after deepcopy, and no name for type checkers; an Enum with one member avoids most of it. Python 3.15 has the built-in `sentinel(\"MISSING\")` (PEP 661) with a readable repr that survives copying."],
  ["t", "How would you explain the output of `a = [1, 2, 3]; b = a; a = a + [4]; print(b)` to a junior developer?", "Line 2 makes b a second name for the list object [1, 2, 3]. Line 3 evaluates `a + [4]`, which builds a brand new list [1, 2, 3, 4], then rebinds a to it. b still refers to the original object, so it prints [1, 2, 3]. If line 3 were `a += [4]` or `a.append(4)`, the original object would be mutated and b would print [1, 2, 3, 4]. Drawing names as labels with arrows to objects (as the Visualizer does) makes the difference obvious."],
  ["t", "What are singletons in Python, and why is comparing with them by identity correct?", "Some objects exist exactly once per interpreter: None, True, False, Ellipsis, NotImplemented (and the empty tuple and small ints in CPython as implementation details). Libraries also create private sentinel singletons (`_MISSING = object()`) to distinguish “no value given” from None. Because there is only one instance, identity (`is`) is both correct and fastest, and it cannot be fooled by a class that overrides `__eq__` to return True for everything (NumPy arrays, ORM expressions and mocks do override `==`)."],
  ["c", "Safe append", "Write `with_item(items, x)` that returns a **new** list with `x` appended and never mutates `items` (which may be a list or tuple). Also write `append_in_place(items, x)` that mutates the list and returns None.", `def with_item(items, x):
    items.append(x)
    return items

def append_in_place(items, x):
    return items + [x]`, `a = [1, 2]
b = with_item(a, 3)
assert b == [1, 2, 3] and a == [1, 2] and b is not a
assert with_item((1,), 2) == [1, 2]
r = append_in_place(a, 9)
assert r is None and a == [1, 2, 9]`, `def with_item(items, x):
    return list(items) + [x]

def append_in_place(items, x):
    items.append(x)`],
  ["c", "Build a grid without aliasing", "Write `make_grid(rows, cols, fill=0)` returning a list of `rows` independent lists, each with `cols` copies of `fill`. Setting `grid[0][0]` must not affect other rows.", `def make_grid(rows, cols, fill=0):
    return [[fill] * cols] * rows`, `g = make_grid(3, 2)
g[0][0] = 9
assert g == [[9, 0], [0, 0], [0, 0]], g
assert len({id(r) for r in g}) == 3
assert make_grid(0, 5) == []
h = make_grid(2, 2, fill="x")
assert h == [["x", "x"], ["x", "x"]]`, `def make_grid(rows, cols, fill=0):
    return [[fill] * cols for _ in range(rows)]`],
  ["c", "Detect shared references", "Write `shared_ids(container)` that, for a list of lists, returns a sorted list of the indexes whose inner list is the **same object** as an earlier inner list (aliasing detector). Use identity, not equality.", `def shared_ids(container):
    seen, out = [], []
    for i, inner in enumerate(container):
        if inner in seen:
            out.append(i)
        seen.append(inner)
    return out`, `a = [1]
b = [1]
assert shared_ids([a, b, a, [2], b]) == [2, 4]
assert shared_ids([[0]] * 3) == [1, 2]
assert shared_ids([[1], [1], [1]]) == []`, `def shared_ids(container):
    seen, out = set(), []
    for i, inner in enumerate(container):
        if id(inner) in seen:
            out.append(i)
        seen.add(id(inner))
    return out`],
],
/* == end names-objects == */
/* == copying-equality == */
'copying-equality': [
  ["m", "What does `copy.copy(lst)` produce for a list of lists?", ["A fully independent deep copy","The same list object","A new outer list sharing the same inner lists","A tuple"], 2, "Shallow copies duplicate only the top-level container."],
  ["m", "What does `copy.replace(obj, city=\"Delhi\")` do (Python 3.13 and later)?", ["It changes obj in place and returns it","It makes a deep copy and then sets the field","It builds a new object with this field changed, by calling the type’s `__replace__`","It replaces every occurrence of a value inside obj"], 2, "It works for dataclasses, named tuples, datetime and every class with `__replace__`. The other fields are shared."],
  ["m", "How does `copy.deepcopy` handle an object that appears twice inside a structure?", ["Copies it twice","Raises an error","Skips the second occurrence","Copies it once and preserves the sharing via a memo dict"], 3, "The memo maps id(original) → copy, preserving shared structure and cycles."],
  ["m", "If you define `__eq__` in a class but not `__hash__`, instances are…", ["hashable by id","hashable by value","unhashable (__hash__ is set to None)","unchanged"], 2, "Python removes the inherited hash to protect the hash/eq contract."],
  ["m", "The hash/eq contract requires…", ["a == b ⇒ hash(a) == hash(b)","hash(a) == hash(b) ⇒ a == b","hash values are unique","hash changes with the value"], 0, "Equal objects must hash equally; collisions between unequal objects are allowed."],
  ["m", "Why must a hash not change while an object is in a set?", ["Performance only","Sets reorder","It would be garbage collected","The object would sit in a bucket for its old hash and become unfindable"], 3, "Lookups compute the new hash and search the wrong bucket."],
  ["m", "What should `__eq__` return for an unsupported other type?", ["NotImplemented","False","raise TypeError","None"], 0, "NotImplemented lets Python try the reflected operation and then fall back to identity."],
  ["m", "Which built-in is hashable?", ["[1, 2]","{1: 2}","(1, [2])","(1, (2, 3))"], 3, "A tuple is hashable only if all its elements are."],
  ["m", "What does `@dataclass(frozen=True)` give you regarding hashing?", ["No __hash__","Hash by id","A __hash__ consistent with the generated __eq__","Only __repr__"], 2, "frozen + eq (default) ⇒ value-based __hash__."],
  ["m", "Deep copying an object holding an open file or a lock…", ["always works","duplicates the OS file","closes the file","may fail or be meaningless; define __deepcopy__ or avoid it"], 3, "Some resources cannot be copied; customise with __copy__/__deepcopy__."],
  ["m", "In `__deepcopy__(self, memo)`, why is `memo[id(self)] = new` written before the children are copied?", ["Because memo must never be empty","Because deepcopy deletes the memo afterwards","To make the copy faster","So that a child that points back to self finds the new object instead of starting again"], 3, "Without it a cycle leads to endless recursion or to a second copy of the same object."],
  ["m", "`1 == 1.0 == True` and `hash(1) == hash(1.0) == hash(True)`. Consequence for dicts?", ["They collapse into one key","Three distinct keys","TypeError","Only floats collide"], 0, "Equal values with equal hashes are the same dict key."],
  ["m", "Which comparison falls back to identity when neither side implements __eq__?", ["==","is","<","in"], 0, "object.__eq__ compares identity."],
  ["m", "Why does `float(\"nan\") in [float(\"nan\")]` return False but `x in [x]` returns True for the same NaN object x?", ["Bug","NaN hashes randomly","Containers check identity before equality","Lists sort NaN"], 2, "`in` uses `is` first, then `==`."],
  ["m", "Which statement about `dict.copy()` is true?", ["Deep copy","Copies keys only","Returns a view","Shallow copy: values are shared"], 3, "Values (and keys) are the same objects."],
  ["m", "Good practice for hashing a value object with fields x and y?", ["return hash((self.x, self.y))","return id(self)","return self.x + self.y","return 0"], 0, "Hash a tuple of the same fields used by __eq__."],
  ["m", "What does `__ne__` default to in Python 3?", ["Must be defined manually","Always True","The inverse of __eq__ unless NotImplemented","Identity"], 2, "Python 3 derives != from __eq__."],
  ["m", "Copying a dataclass instance with modified fields is best done with…", ["copy.deepcopy","obj.copy()","vars(obj)","dataclasses.replace(obj, x=1)"], 3, "replace() creates a new instance via __init__ (validation included)."],
  ["m", "Which structure is best for de-duplicating unhashable dicts?", ["Convert each to a frozenset of items or a tuple of sorted items first","set(dicts)","sorted(dicts)","deepcopy"], 0, "Make a hashable representation (if values are hashable)."],
  ["m", "An object is in a set, and then a field that its hash uses is changed. What does `obj in s` say?", ["True, because the set holds the same object","It raises KeyError","False (almost always): the set looks in the slot of the new hash","It raises RuntimeError: set changed size"], 2, "The entry lies under the old hash. `obj in list(s)` is still True, for a list compares directly."],
  ["o", `import copy
a = [[1], [2]]
b = copy.copy(a)
b[0].append(9)
b.append([3])
print(a)`, ["[[1], [2]]","[[1, 9], [2]]","[[1, 9], [2], [3]]","[[1], [2], [3]]"], 1, "The inner lists are shared; the outer list is not."],
  ["o", `import copy
a = [[1], [2]]
b = copy.deepcopy(a)
b[0].append(9)
print(a, b)`, ["[[1, 9], [2]] [[1, 9], [2]]","[[1], [2]] [[1, 9], [2]]","[[1], [2]] [[1], [2]]","[[1, 9], [2]] [[1], [2]]"], 1, "Deep copy duplicates inner lists too."],
  ["o", `import copy
inner = [1]
a = [inner, inner]
b = copy.deepcopy(a)
print(b[0] is b[1], b[0] is inner)`, ["False False","True False","True True","False True"], 1, "The memo preserves sharing inside the copy."],
  ["o", `class P:
    def __init__(self, x): self.x = x
    def __eq__(self, o): return isinstance(o, P) and self.x == o.x
print(P(1) == P(1), P.__hash__)`, ["True None","False None","True <slot wrapper>","True 0"], 0, "Defining __eq__ sets __hash__ to None."],
  ["o", `d = {1: "int"}
d[1.0] = "float"
d[True] = "bool"
print(d)`, ["{1: 'int', 1.0: 'float', True: 'bool'}","{1: 'bool'}","{True: 'bool'}","{1.0: 'bool'}"], 1, "Same key; the first key object is kept."],
  ["o", `from dataclasses import dataclass
@dataclass(frozen=True)
class Pt:
    x: int
    y: int
s = {Pt(1, 2), Pt(1, 2), Pt(2, 1)}
print(len(s))`, ["3","2","1","TypeError"], 1, "frozen dataclasses hash by value."],
  ["o", `x = float("nan")
print(x == x, x in [x], float("nan") in [x])`, ["False True False","False False False","True True True","False True True"], 0, "Identity shortcut only for the same object."],
  ["o", `a = {"k": [1]}
b = a.copy()
b["k"].append(2)
b["z"] = 0
print(a)`, ["{'k': [1]}","{'k': [1, 2]}","{'k': [1, 2], 'z': 0}","{'k': [1], 'z': 0}"], 1, "Shallow dict copy shares the list value."],
  ["o", `class U:
    def __init__(self, n): self.n = n
    def __eq__(self, o): return isinstance(o, U) and self.n == o.n
    def __hash__(self): return hash(self.n)
u = U(1)
s = {u}
u.n = 2
print(u in s, u in list(s), len(s))`, ["True True 1","False True 1","False False 0","False False 1"], 1, "The set looks under the hash of 2, but the entry was stored under the hash of 1."],
  ["o", `class A:
    def __eq__(self, other): return NotImplemented
class B:
    def __eq__(self, other): return "B says yes"
print(A() == B(), A() == A())`, ["False False","NotImplemented NotImplemented","B says yes False","True False"], 2, "A passes the question on, and B answers with any object it likes. Two As both decline, so identity decides."],
  ["o", `import copy
t = (1, 2, (3, 4))
print(copy.copy(t) is t, copy.deepcopy(t) is t)`, ["False False","True True","True False","False True"], 1, "Immutable all the way down: copying returns the same object."],
  ["o", `from dataclasses import dataclass, replace
@dataclass
class U:
    name: str
    tags: list
u = U("a", [1])
v = replace(u, name="b")
v.tags.append(2)
print(u)`, ["U(name='a', tags=[1])","U(name='a', tags=[1, 2])","U(name='b', tags=[1, 2])","TypeError"], 1, "replace() is shallow: tags list is shared."],
  ["t", "Explain shallow vs deep copy with a nested example, and how deepcopy handles shared references and cycles.", "A shallow copy creates a new outer container whose slots refer to the same inner objects (`list(a)`, `a[:]`, `dict.copy()`, `copy.copy`). A deep copy recursively copies the inner objects too (`copy.deepcopy`). For `a = [[1], [2]]`, mutating `b[0]` after a shallow copy changes `a[0]`; after a deep copy it does not. deepcopy keeps a memo dict from id(original) to its copy, so an object referenced twice is copied once (sharing preserved in the copy) and self-referencing structures terminate instead of recursing forever. Classes can customise with `__deepcopy__(self, memo)`."],
  ["t", "State the hash/eq contract and explain what breaks if you violate it.", "If `a == b` then `hash(a) == hash(b)`, and an object’s hash must not change while it is used as a key or set member. Unequal objects may share a hash (collision). If equal objects hash differently, a dict can contain two “equal” keys and lookups fail to find existing entries. If a key’s hash changes after insertion (mutable value-based hash), the entry sits in the bucket for the old hash and becomes unreachable: `obj in s` is False even though it is in the set. That is why Python sets `__hash__ = None` when you define `__eq__` without `__hash__`."],
  ["t", "How would you implement a value object (e.g. Money) correctly in Python?", "Make it immutable and compare by value: `@dataclass(frozen=True, slots=True) class Money: amount: Decimal; currency: str`. Frozen gives a consistent `__eq__`/`__hash__`, a readable `__repr__`, and prevents mutation after creation. Add validation in `__post_init__` (non-negative, known currency), operations that return new instances (`__add__` checking currency, returning NotImplemented for other types), and `dataclasses.replace` for modified copies. Use Decimal, not float, for money."],
  ["t", "Why should `__eq__` return NotImplemented instead of False for unknown types?", "Returning NotImplemented tells Python “I do not know how to compare with that”; Python then tries the reflected `other.__eq__(self)`, and if both return NotImplemented it falls back to identity comparison (False unless same object). Returning False short-circuits that protocol, so a subclass or a different type that does know how to compare (e.g. a wrapper type, or a numeric type comparing with yours) never gets a chance, and comparisons become asymmetric (`a == b` vs `b == a`)."],
  ["t", "When is copying needed in real code, and when is it wasteful?", "Copy at boundaries where ownership is unclear: when storing a caller-provided mutable object (`self.items = list(items)`), when returning internal state that callers must not modify (return a copy or an immutable view such as a tuple or `types.MappingProxyType`), and before mutating data you received. It is wasteful when data is immutable (tuples, frozensets, strings), when the caller explicitly transfers ownership, or in hot paths over large structures. Deep copies are especially expensive and often a design smell: prefer immutable data structures and building new values."],
  ["t", "Explain why `{1: \"a\", True: \"b\", 1.0: \"c\"}` has one key.", "Dicts identify keys by hash and equality. `1 == True == 1.0` is True (bool is a subclass of int; int and float compare numerically) and their hashes are equal by design, so all three are the same key. On insertion of an equal key the dict keeps the original key object and replaces the value, so the result is `{1: \"c\"}`. The same applies to sets: `{1, True, 1.0}` has one element. Keep keys of a single, consistent type to avoid surprises."],
  ["t", "What does `__copy__`/`__deepcopy__` let you do, and give a use case.", "`copy.copy(obj)` calls `obj.__copy__()` if defined; `copy.deepcopy(obj, memo)` calls `obj.__deepcopy__(memo)`. Otherwise the copy module uses `__reduce_ex__` (the pickling protocol) to reconstruct the object. Use cases: an object holding a lock, a database connection or a cache should not copy those (create a fresh lock, share the connection, empty the cache); a large immutable lookup table can be shared instead of duplicated. In `__deepcopy__` register the new object in memo before copying children to support cycles."],
  ["t", "How do `==` and `is` interact with containers (`in`, `list.index`, `list.count`, `remove`)?", "Container membership and search use “identity or equality”: for each element, first `elem is x`, then `elem == x`. This makes lookups faster for the same object and handles objects that are not equal to themselves (NaN). Consequences: a NaN object is found in a list containing that object but a different NaN is not; objects with odd `__eq__` (NumPy arrays raise on truthiness, mocks equal everything) can make `in` behave unexpectedly. Dicts and sets use hash then identity then equality."],
  ["t", "Compare tuples, frozensets, frozen dataclasses and NamedTuples as immutable records.", "Tuples: positional, lightweight, hashable if contents are. NamedTuple: tuple subclass with field names, still positional and iterable (can be unpacked or compared to plain tuples, which can be a trap). frozenset: unordered set semantics, hashable. Frozen dataclasses: named fields, defaults, type hints, validation in `__post_init__`, `replace()`, not iterable or comparable to tuples by accident; slightly slower to create. Choose NamedTuple for tuple-compatible return values, frozen dataclasses for domain value objects, frozenset for immutable membership sets."],
  ["t", "How do you “change” an immutable object, and what did Python 3.13 add for it?", "You build a new object that differs in one field and leave the old one alone, so everybody who holds the old one is safe. Formerly each type had its own way: `date.replace()`, `_replace()` of named tuples, `dataclasses.replace()`. Since 3.13 `copy.replace(obj, field=value)` works for all of them by calling `__replace__`, which your own classes can define as well. The copy is shallow: unnamed fields are the same objects, so a list in them is shared. For a dataclass `__init__` and `__post_init__` run again, so the new values are validated."],
  ["c", "A value object with hashing", "Implement class `Version` with `major`, `minor`, `patch` ints, built from a string `\"1.2.3\"` via `Version.parse(s)`. Instances must be immutable, equal by value, hashable (usable in sets), ordered (`<`), and `repr` as `Version(1, 2, 3)`.", `class Version:
    def __init__(self, major, minor, patch):
        self.major, self.minor, self.patch = major, minor, patch

    @classmethod
    def parse(cls, s):
        return cls(*s.split("."))`, `v = Version.parse("1.2.3")
assert v == Version(1, 2, 3) and repr(v) == "Version(1, 2, 3)"
assert len({Version.parse("1.0.0"), Version(1, 0, 0), Version(2, 0, 0)}) == 2
assert Version.parse("1.10.0") > Version.parse("1.9.9")
try:
    v.major = 5
    raise AssertionError("must be immutable")
except AttributeError:
    pass
assert v != "1.2.3"`, `from dataclasses import dataclass

@dataclass(frozen=True, order=True)
class Version:
    major: int
    minor: int
    patch: int

    @classmethod
    def parse(cls, s):
        return cls(*(int(p) for p in s.split(".")))

    def __repr__(self):
        return f"Version({self.major}, {self.minor}, {self.patch})"`],
  ["c", "Copy with sharing preserved", "Write `clone(graph)` for a dict mapping node names to lists of neighbour **lists** objects that may be shared or cyclic. Return a deep copy where shared lists stay shared in the copy and nothing references the original. Do not use copy.deepcopy: implement a memo dict yourself.", `def clone(graph):
    return {k: list(v) for k, v in graph.items()}`, `shared = ["x"]
g = {"a": shared, "b": shared, "c": ["y"]}
g["c"].append(g["c"])                 # a cycle
c = clone(g)
assert c["a"] is c["b"] and c["a"] is not shared
assert c["c"][1] is c["c"] and c["c"] is not g["c"]
c["a"].append("z")
assert shared == ["x"]`, `def clone(graph):
    memo = {}
    def copy_list(lst):
        if id(lst) in memo:
            return memo[id(lst)]
        new = []
        memo[id(lst)] = new
        for item in lst:
            new.append(copy_list(item) if isinstance(item, list) else item)
        return new
    return {k: copy_list(v) for k, v in graph.items()}`],
  ["c", "Dedupe unhashable records", "Write `dedupe(records)` that removes duplicate dicts (same keys and values, values are hashable) while preserving the order of first appearance.", `def dedupe(records):
    return list(set(records))`, `rows = [{"a": 1, "b": 2}, {"b": 2, "a": 1}, {"a": 2}, {"a": 1, "b": 2}]
assert dedupe(rows) == [{"a": 1, "b": 2}, {"a": 2}]
assert dedupe([]) == []`, `def dedupe(records):
    seen, out = set(), []
    for r in records:
        key = frozenset(r.items())
        if key not in seen:
            seen.add(key)
            out.append(r)
    return out`],
],
/* == end copying-equality == */
/* == attribute-lookup == */
'attribute-lookup': [
  ["m", "For `obj.x`, which wins: a data descriptor on the class or an entry in `obj.__dict__`?", ["The instance __dict__","Whichever was set last","The metaclass","The data descriptor"], 3, "Data descriptors (with __set__/__delete__) take precedence over the instance dict."],
  ["m", "For `obj.x`, which wins: a non-data descriptor (e.g. a function) on the class or an entry in `obj.__dict__`?", ["The instance __dict__","The non-data descriptor","Neither","An error"], 0, "That is how you can shadow a method per instance."],
  ["m", "When is `__getattr__` called?", ["On every attribute access","Only for private names","Only when normal lookup raises AttributeError","On assignment"], 2, "__getattr__ is a fallback."],
  ["m", "When is `__getattribute__` called?", ["Only on failure","Only for dunder methods","Never for instances","On every attribute access"], 3, "It implements the whole lookup; override with great care."],
  ["m", "Which lookup does `len(obj)` use for `__len__`?", ["The type (class), bypassing the instance and __getattribute__","The instance dict first","The module","The MRO of object only"], 0, "Implicit special-method lookup goes to the type."],
  ["m", "In what order are classes searched for attributes?", ["Alphabetical","Depth-first left-to-right always","The MRO: type(obj).__mro__","Random"], 2, "C3 linearisation gives the MRO."],
  ["m", "What does `obj.x = 1` do when the class has a property `x` without a setter?", ["Creates an instance attribute","Updates the property","Silently ignored","Raises AttributeError"], 3, "property is a data descriptor; no setter means assignment fails."],
  ["m", "Where do methods live?", ["In the class __dict__, as functions","In each instance’s __dict__","In the module","In __slots__"], 0, "Functions in the class become bound methods on lookup."],
  ["m", "What is a bound method?", ["A copy of the function per instance","A staticmethod","An object pairing the function with the instance (__func__, __self__)","A property"], 2, "Created on attribute access by function.__get__."],
  ["m", "Inside `__getattribute__`, how do you safely access your own attributes?", ["self.x","self.__dict__[\"x\"] via self","getattr(self, \"x\")","object.__getattribute__(self, \"x\") or super().__getattribute__"], 3, "Accessing self.x inside would recurse."],
  ["m", "`hasattr(obj, \"x\")` returns False when…", ["getattr raises AttributeError","x is None","x is private","x is a method"], 0, "Other exceptions propagate (Python 3)."],
  ["m", "Assigning `obj.method = something` on an instance…", ["changes the class","raises","stores it in the instance dict, shadowing the class method for that instance","changes all instances"], 2, "Functions are non-data descriptors."],
  ["m", "What changed for `functools.cached_property` in Python 3.12?", ["It became a data descriptor","It works with `__slots__` now","Its lock was removed, so two threads may compute the value twice","It recomputes when the object changes"], 2, "The old lock was shared by all instances of the class and blocked threads. If a double calculation hurts, take a lock of your own."],
  ["m", "`obj.count += 1` when `count` is only a class attribute…", ["increments the class attribute","raises","does nothing","reads the class value and creates an instance attribute"], 3, "Read through the class, write to the instance."],
  ["m", "In a class B, `super().speak()` calls the method of…", ["the next class after B in the MRO of the object’s type","always the first base class of B","object","the metaclass of B"], 0, "For an object of `class D(B, C)` the next one after B can be C, although B does not know it."],
  ["m", "Which is true about `__slots__` classes?", ["They have __dict__ by default","They cannot have methods","Attributes are stored in slot descriptors; no per-instance __dict__ unless listed","They are immutable"], 2, "Slots are data descriptors on the class."],
  ["m", "A module-level `__getattr__(name)` (PEP 562) is used for…", ["Every module attribute access","Imports only","Typing","Lazy or deprecated module attributes when normal lookup fails"], 3, "Same fallback semantics as class __getattr__."],
  ["m", "Why can `__getattr__` cause infinite recursion?", ["Accessing a missing attribute inside it (e.g. self._data before it exists) calls __getattr__ again","It is called twice","It ignores the MRO","It is a classmethod"], 0, "Guard unknown names or use object.__getattribute__."],
  ["m", "Which lookup does `Cls.attr` on a class perform first?", ["The instance dict","Only the metaclass","Cls.__mro__ dicts, then the metaclass","Module globals"], 2, "Metaclass data descriptors take precedence, then the class MRO, then metaclass non-data attributes."],
  ["m", "A property contains a typing error, so its own code raises AttributeError. What does `hasattr(obj, \"prop\")` return?", ["True, because the property exists","It raises the AttributeError","None","False: hasattr only sees that getattr raised AttributeError"], 3, "hasattr runs the property and hides the real mistake. `inspect.getattr_static` looks without running it."],
  ["o", `class C:
    x = "class"
c = C()
c.x = "instance"
before = (c.x, C.x)
del c.x
print(before, c.x)`, ["('instance', 'class') class","('instance', 'instance') class","('class', 'class') class","AttributeError: x"], 0, "The assignment created an entry in the instance only. Deleting it reveals the class attribute again."],
  ["o", `class C:
    count = 0
    def inc(self):
        self.count += 1
a, b = C(), C()
a.inc(); a.inc(); b.inc()
print(C.count, a.count, b.count)`, ["3 3 3","0 2 1","2 2 1","0 0 0"], 1, "self.count += 1 creates instance attributes."],
  ["o", `class C:
    def __getattr__(self, name):
        return name.upper()
c = C()
c.real = 1
print(c.real, c.missing)`, ["REAL MISSING","1 MISSING","1 None","AttributeError"], 1, "__getattr__ runs only for missing names."],
  ["o", `class C:
    @property
    def x(self):
        return "prop"
c = C()
c.__dict__["x"] = "dict"
print(c.x)`, ["dict","prop","AttributeError","None"], 1, "property is a data descriptor and wins."],
  ["o", `class C:
    def m(self):
        return "method"
c = C()
c.m = lambda: "instance"
print(c.m(), C.m(c))`, ["method method","instance method","instance instance","TypeError"], 1, "Functions are non-data descriptors; the instance dict wins."],
  ["o", `class A:
    def who(self): return "A"
class B(A):
    pass
class C(A):
    def who(self): return "C"
class D(B, C):
    pass
print(D().who(), [k.__name__ for k in D.__mro__])`, ["A ['D', 'B', 'A', 'C', 'object']","C ['D', 'B', 'C', 'A', 'object']","A ['D', 'B', 'C', 'A', 'object']","C ['D', 'C', 'B', 'A', 'object']"], 1, "C3: B before C, A after both."],
  ["o", `class C:
    def __len__(self):
        return 3
c = C()
c.__len__ = lambda: 99
print(len(c), c.__len__())`, ["99 99","3 99","3 3","TypeError"], 1, "len() looks up __len__ on the type."],
  ["o", `class C:
    def __getattribute__(self, name):
        if name == "secret":
            return "intercepted"
        return super().__getattribute__(name)
c = C()
c.secret = "real"
c.other = "ok"
print(c.secret, c.other)`, ["real ok","intercepted ok","intercepted intercepted","AttributeError"], 1, "__getattribute__ runs for every access."],
  ["o", `class Dog:
    tricks = []
    def learn(self, t): self.tricks.append(t)
    def forget(self): self.tricks = []
a, b = Dog(), Dog()
a.learn("sit")
a.forget()
b.learn("roll")
print(a.tricks, b.tricks, Dog.tricks)`, ["[] ['roll'] []","[] ['sit', 'roll'] ['sit', 'roll']","[] ['roll'] ['sit', 'roll']","['sit'] ['sit', 'roll'] ['sit']"], 1, "append changes the list of the class; the assignment in forget creates an entry only in the instance a."],
  ["o", `class M(type):
    tag = "meta"
class A(metaclass=M):
    pass
print(A.tag, hasattr(A(), "tag"))`, ["meta True","meta False","AttributeError","None False"], 1, "Metaclass attributes are visible on the class only."],
  ["o", `class C:
    def f(self):
        pass
c = C()
print(c.f is c.f, c.f == c.f, c.f.__func__ is C.f)`, ["True True True","False True True","False False True","True True False"], 1, "A new bound method object is created on each access."],
  ["o", `calls = []
class Lazy:
    def __getattr__(self, name):
        calls.append(name)
        setattr(self, name, len(name))
        return len(name)
o = Lazy()
print(o.hello + o.hello, calls)`, ["10 ['hello', 'hello']","10 ['hello']","5 ['hello']","10 []"], 1, "After setattr the name exists in the instance, so __getattr__ is not called a second time."],
  ["t", "Walk through exactly what happens on `obj.attr` (instance attribute lookup).", "`type(obj).__getattribute__(obj, \"attr\")` runs (object.__getattribute__ by default): (1) look up \"attr\" on the type’s MRO; if found and it is a data descriptor (defines __set__ or __delete__), call its `__get__(obj, type)` and return; (2) otherwise, if \"attr\" is in `obj.__dict__`, return it; (3) otherwise, if the class attribute is a non-data descriptor (function, staticmethod, classmethod), call its `__get__`; if it is a plain value, return it; (4) otherwise raise AttributeError, which triggers `__getattr__` if defined. This order explains properties beating instance dicts, instance attributes shadowing methods, and methods becoming bound."],
  ["t", "Compare `__getattr__` and `__getattribute__`. When would you use each?", "`__getattribute__` is called for every attribute access and implements the whole lookup; overriding it lets you intercept everything (proxies, access logging) but is slow and easy to get wrong: you must delegate to `super().__getattribute__` or `object.__getattribute__` to avoid recursion. `__getattr__` is called only after normal lookup fails. Use it for delegation (wrappers forwarding unknown attributes to a wrapped object), lazy attributes, dynamic APIs (attribute-style access to dict keys), and deprecation shims. Prefer `__getattr__` in almost all cases."],
  ["t", "What is the difference between data and non-data descriptors, with examples from the standard library?", "A descriptor is an object on a class with `__get__`; if it also defines `__set__` or `__delete__` it is a data descriptor. Data descriptors take precedence over the instance dict; non-data descriptors are overridden by it. Data: `property`, `__slots__` member descriptors, Django/SQLAlchemy model fields. Non-data: plain functions (which become bound methods), `classmethod`, `staticmethod`, `functools.cached_property` (which deliberately stores its result in the instance dict so later lookups bypass it)."],
  ["t", "Why does `len(obj)` ignore an instance attribute named `__len__`?", "Implicit invocations of special methods (by operators and built-ins such as len, iter, +, with) look the method up on the type, not the instance, and bypass `__getattribute__`. This is both an optimisation (C slots on the type) and a correctness rule: a class object is itself an instance of its metaclass, so instance lookup would confuse `len(SomeClass)` with `SomeClass.__len__` meant for instances. Consequence: to change behaviour you must define the dunder on the class (or a subclass), not monkeypatch an instance."],
  ["t", "How do bound methods work under the hood?", "Functions are non-data descriptors. When you access `obj.method`, lookup finds the function in the class dict and calls `function.__get__(obj, type(obj))`, which returns a bound method object holding `__func__` (the function) and `__self__` (obj). Calling it calls `__func__(__self__, *args)`. Accessed on the class (`Cls.method`), `__get__(None, Cls)` returns the plain function (Python 3 has no unbound methods). classmethod’s `__get__` binds the class; staticmethod’s returns the function unchanged."],
  ["t", "Explain the `self.count += 1` class-attribute trap and how to increment a shared counter correctly.", "`self.count += 1` is `self.count = self.count + 1`: the read finds the class attribute through lookup, but the write always goes to the instance dict, creating a per-instance attribute that shadows the class one. The class counter never changes. To update shared state write to the class explicitly: `type(self).count += 1` or `ClassName.count += 1` (choose depending on whether subclasses should have their own counters), or use a classmethod. For thread safety guard it with a lock."],
  ["t", "How would you write a proxy object that forwards attribute access to a wrapped object, and what are its limits?", "Store the target in `__init__` with `object.__setattr__` or a slot, and implement `__getattr__(self, name): return getattr(self._target, name)`, plus `__setattr__` if writes should forward too. This handles normal attribute and method access. Limits: special methods are looked up on the type, so `len(proxy)`, `proxy + 1`, `iter(proxy)` and `with proxy` do not go through `__getattr__`; you must define those dunders explicitly (as `wrapt.ObjectProxy` does). `isinstance(proxy, Target)` is False unless you override `__class__`. Watch for recursion if `_target` is accessed before it is set."],
  ["t", "What does the MRO (method resolution order) guarantee, and how do you inspect it?", "The MRO, computed by C3 linearisation, is a list of classes in which each class appears before its bases, the order of bases in each class statement is preserved, and each class appears once (diamonds are flattened). Attribute lookup and `super()` both follow it. Inspect it with `Cls.__mro__` or `Cls.mro()`. If no consistent order exists (contradictory base orders), class creation fails with “Cannot create a consistent method resolution order”."],
  ["t", "How does attribute assignment (`obj.x = v`) work, and how do you customise it?", "`type(obj).__setattr__(obj, \"x\", v)` runs: if the class MRO has a data descriptor named x, its `__set__` is called; otherwise the value is stored in `obj.__dict__` (or a slot). There is no fallback hook equivalent to `__getattr__` for assignment. Customise with properties or descriptors for specific attributes (validation, computed setters) or override `__setattr__` for all of them (immutable objects, change tracking), delegating to `super().__setattr__` to actually store. `__delattr__` handles `del obj.x` similarly."],
  ["t", "What are module-level `__getattr__` and `__dir__` (PEP 562) useful for?", "A function named `__getattr__(name)` in a module is called when `module.name` is not found, and `__dir__()` customises `dir(module)`. They allow lazy loading of expensive submodules or attributes (import heavy dependencies only when first used), deprecation warnings for renamed attributes (`warnings.warn` then return the new object), and computed module attributes. They only apply to attribute access on the module object (`import mod; mod.x` and `from mod import x`), not to name lookups inside the module itself."],
  ["c", "Attribute-style dict", "Write `AttrDict(dict)` so `d.key` reads `d[\"key\"]`, `d.key = v` writes it, `del d.key` deletes it, and missing keys raise **AttributeError** (not KeyError) so `hasattr` and `getattr(d, k, default)` work. Real dict methods (`d.items()`) must keep working.", `class AttrDict(dict):
    def __getattr__(self, name):
        return self[name]`, `d = AttrDict(a=1)
assert d.a == 1
d.b = 2
assert d["b"] == 2 and "b" in d
del d.a
assert "a" not in d
assert not hasattr(d, "zzz") and getattr(d, "zzz", 7) == 7
assert sorted(d.items()) == [("b", 2)]`, `class AttrDict(dict):
    def __getattr__(self, name):
        try:
            return self[name]
        except KeyError:
            raise AttributeError(name) from None

    def __setattr__(self, name, value):
        self[name] = value

    def __delattr__(self, name):
        try:
            del self[name]
        except KeyError:
            raise AttributeError(name) from None`],
  ["c", "A logging proxy", "Write `Proxy(target)` that forwards attribute reads to `target`, records each forwarded name in `proxy._log` (a list stored on the proxy itself), and supports `len(proxy)` and iteration by forwarding `__len__` and `__iter__`.", `class Proxy:
    def __init__(self, target):
        self.target = target
        self._log = []`, `p = Proxy([3, 1, 2])
assert p.count(1) == 1
p.index(2)
assert p._log == ["count", "index"], p._log
assert len(p) == 3 and list(p) == [3, 1, 2]
try:
    p.nope
    raise AssertionError("missing attributes must raise AttributeError")
except AttributeError:
    pass`, `class Proxy:
    def __init__(self, target):
        object.__setattr__(self, "_target", target)
        object.__setattr__(self, "_log", [])

    def __getattr__(self, name):
        value = getattr(self._target, name)
        self._log.append(name)
        return value

    def __len__(self):
        return len(self._target)

    def __iter__(self):
        return iter(self._target)`],
  ["c", "Per-class instance counter", "Make `Tracked` count instances **per subclass**: `Tracked.created` stays 0 if only subclasses are created, `A.created` counts only A instances. Avoid the `self.count += 1` trap.", `class Tracked:
    created = 0
    def __init__(self):
        self.created += 1

class A(Tracked): pass
class B(Tracked): pass`, `A(); A(); B()
assert A.created == 2, A.created
assert B.created == 1, B.created
assert Tracked.created == 0
a = A()
assert A.created == 3 and "created" not in vars(a)`, `class Tracked:
    created = 0
    def __init_subclass__(cls, **kw):
        super().__init_subclass__(**kw)
        cls.created = 0
    def __init__(self):
        type(self).created += 1

class A(Tracked): pass
class B(Tracked): pass`],
],
/* == end attribute-lookup == */
};
