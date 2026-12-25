export default {
/* == pyobject-layout == */
'pyobject-layout': [
  ["m", "What stands at the beginning of every object in the normal build?", ["Its name and its value","The reference count and a pointer to the type","The type and the hash","The length and the owner thread"], 1, "`ob_refcnt` and `ob_type`. The data of the object come after them."],
  ["m", "What does a Python list store for each entry?", ["The value itself","A copy of the object","The address of an object","The type and the value"], 2, "Eight bytes per entry on a 64-bit system. The objects lie somewhere else."],
  ["m", "Why can C code handle an object without knowing its type?", ["All objects start with the same header","All objects have the same size","Python translates it at run time","Each object has a unique id"], 0, "A pointer to any object can be used as `PyObject *`, and the header leads to the type."],
  ["m", "What is a type slot?", ["A place for an attribute on the instance","A free block in memory","An entry in `__slots__`","A field in the type object that points to a C function"], 3, "For example `tp_repr`, `nb_add` or `tp_iter`. `__slots__` is something different."],
  ["m", "Which way does `len(x)` take?", ["It looks for `__len__` in the instance, then in the class","From the object to its type and to the function in the length slot","It counts the entries in a loop","It reads the reference count"], 1, "The instance dict is not asked, and for built-in types no name is looked up."],
  ["m", "Why are special methods taken from the type and not from the instance?", ["Instances have no dict","The garbage collector requires it","`hash(int)` must not use the method that `int` has for its instances; also, it is quicker","Because methods cannot be stored in instances"], 2, "Types are objects as well. Asking the object first would find the wrong function."],
  ["m", "What happens when you assign `Station.__len__ = f` later?", ["The slot in the type object is updated at once, also for existing instances","Only new instances have a length","Nothing until the module is imported again","A TypeError"], 0, "The assignment to a class goes through `type.__setattr__`, which keeps the slots correct."],
  ["m", "Why does a list need two blocks of memory?", ["One for keys and one for values","The second is a copy for safety","Because it can contain different types","The object itself must not move, but the array of addresses has to grow"], 3, "If the array is replaced, only a pointer in the list object changes."],
  ["m", "Which type keeps its data directly behind the header, in the same block?", ["`list`","`tuple`","`dict`","`set`"], 1, "Its length is fixed, so `__itemsize__` is 8 and one block is enough."],
  ["m", "What does `sys.getsizeof([a, b])` leave out?", ["The header","The two addresses","The objects a and b","Nothing"], 2, "It is a shallow size. For whole structures walk through the contents or use `tracemalloc`."],
  ["m", "Why does an int in CPython have no upper limit?", ["It stores as many digits of 30 bits as it needs","It changes to float","It uses 128 bits","It is stored as text"], 0, "Each further digit costs four bytes: 28, 32, 36 …"],
  ["m", "When is the memory of an object given back if it is not part of a cycle?", ["At the next run of the garbage collector","At the end of the program","When the function that created it returns","At once, when its reference count reaches zero"], 3, "`Py_DECREF` calls `tp_dealloc` directly."],
  ["m", "What is an immortal object?", ["One that is referenced from a global variable","One whose reference count is only a mark and never changes","One that the garbage collector tracks","One with a `__del__` method"], 1, "Since 3.12 (PEP 683): None, True, small ints, built-in types and others."],
  ["m", "Which of these is a reason for immortal objects?", ["They need less memory","They can be changed safely","After a fork, memory pages with None do not have to be copied","They are found more quickly in a dict"], 2, "No write to the count, no copy of the page. It also allows sharing between interpreters."],
  ["m", "In Python 3.14, `sys.getrefcount(x)` returns 1 for a new local list. Why not 2?", ["The interpreter borrows the reference for the argument and does not count it","Lists have become immortal","The garbage collector has removed one","The function subtracts one"], 0, "Older versions counted the argument as well. So never rely on the exact number."],
  ["m", "What does `id(x)` return in CPython?", ["A running number","The hash of the object","The position in the table of objects","The address of the object’s header"], 3, "That is why an id can appear again after the object has died."],
  ["m", "What does `__slots__` save per object?", ["The reference count","The dict and the pointer for weak references","The type pointer","The attribute values"], 1, "The attributes get fixed places, like the fields of a C structure."],
  ["m", "A million sensor values of type int. What needs the least memory?", ["A list","A tuple","An `array(\"i\")`","A set"], 2, "Four bytes per value and one header for all. A tuple still needs an object per number."],
  ["m", "What does the header of a class such as `Station` point to as its type?", ["`type`","`object`","`Station`","Nothing, a class has no header"], 0, "A class is an object, and its type is `type`. `object` is its base class."],
  ["m", "What does it mean that types in C such as `list` are “immutable types”?", ["Lists cannot be changed","They cannot be used as a base class","They have no slots","You cannot set attributes on the type, such as `list.first = …`"], 3, "They are shared by all code and all interpreters. Subclasses may be changed."],
  ["o", `class A: pass
a = A()
a.__len__ = lambda: 3
try:
    print(len(a))
except TypeError:
    print("no", a.__len__())`, ["3","no 3","no 0","0"], 1, "`len` asks only the type. A call by hand finds the attribute of the instance."],
  ["o", `class A: pass
a = A()
A.__len__ = lambda self: 7
print(len(a))`, ["TypeError: object of type 'A' has no len()","0","7","1"], 2, "The assignment to the class fills the slot, and all instances profit."],
  ["o", `import sys
print(sys.getsizeof(1), sys.getsizeof(2**30), sys.getsizeof(object()))`, ["28 32 16","4 8 0","28 28 16","24 24 8"], 0, "One digit has 30 bits. 2**30 needs the second one, four bytes more.", {"py":"3.14","local":"sizes of a 64-bit build"}],
  ["o", `import sys
print(sys.getsizeof([0] * 10) == sys.getsizeof(["a" * 1000] * 10))`, ["False","TypeError","None","True"], 3, "The size of a list depends on the number of its entries, not on what they are.", {"py":"3.14","local":"sizes of a 64-bit build"}],
  ["o", `print(tuple.__itemsize__ > 0, list.__itemsize__, dict.__itemsize__)`, ["True 8 8","True 0 0","False 0 0","True 8 16"], 1, "A tuple holds its entries in its own block. Lists and dicts have a second one."],
  ["o", `a = []
b = [a, a]
c = b[0]
c.append(1)
print(b, a is b[1])`, ["[[1], []] True","[[1], [1]] False","[[1], [1]] True","[[], []] True"], 2, "Names and entries are addresses. There is only one inner list."],
  ["o", `print(type(3) is int, type(int) is type, type(type) is type)`, ["True True True","True False False","True True False","True False True"], 0, "The chain of type pointers ends at `type`, which points to itself."],
  ["o", `try:
    list.size = 3
except TypeError as e:
    print("TypeError")
else:
    print(list.size)`, ["3","None","AttributeError","TypeError"], 3, "cannot set 'size' attribute of immutable type 'list'."],
  ["o", `print(type(int.__add__).__name__, type(list.append).__name__)`, ["function function","wrapper_descriptor method_descriptor","method method","builtin builtin"], 1, "`__add__` is a wrapper for the slot `nb_add`. `append` is an ordinary method in C without a slot."],
  ["o", `import sys
before = sys.getrefcount(None)
many = [None] * 500
print(sys.getrefcount(None) - before)`, ["500","501","0","1"], 2, "None is immortal since 3.12. Its count is a mark and does not move."],
  ["o", `import sys
x = object()
before = sys.getrefcount(x)
box = [x, x, x]
print(sys.getrefcount(x) - before)`, ["3","1","4","0"], 0, "An ordinary object is counted. The list holds its address three times. Only the difference is reliable."],
  ["o", `class S:
    __slots__ = ("a",)
s = S()
s.a = 1
try:
    s.b = 2
except AttributeError:
    print("closed", hasattr(s, "__dict__"))`, ["closed True","2","closed None","closed False"], 3, "There is one fixed place, and no dict that could take another name."],
  ["t", "Describe the memory layout of a Python object.", "On the heap lies a block that begins with the header: the reference count and the pointer to the type, 16 bytes on 64 bit. Then come the data of the type. A float has a C double, an int a length and digits, a tuple its addresses. Types that grow, such as list and dict, hold a pointer to a second block, because the object itself must not move. Containers have 16 more bytes in front of the header for the garbage collector. In the free-threaded build the header is longer."],
  ["t", "What happens in C when Python executes `a + b`?", "The interpreter takes the two addresses from its stack and looks at the type of `a`. In the type object it finds the group for numbers and in it the slot `nb_add`. It calls this function with both objects. If the function returns `NotImplemented`, the slot of `b` is tried; if b’s type is a subclass, it goes first. If nobody can do it, a TypeError is raised. The result is a new object, and the counts of the operands are lowered. For known types such as int a specialised instruction leaves out the search."],
  ["t", "Why does a list of a million ints need so much more memory than an array in C?", "In C there are a million times four bytes. In Python the list has eight bytes per entry for the address, and each int is an object of 28 bytes, which occupies a block of 32. That makes about 40 bytes per number, ten times as much. Small ints exist only once, so a list of small values needs only the addresses. The way out is `array` or NumPy: one header and the raw numbers behind it, objects are created only when a value is taken out."],
  ["t", "Explain why `len(obj)` ignores a `__len__` that was set on the instance.", "Built-in functions and operators do not look up a name on the object. They follow the type pointer and use the slot in the type object. An attribute of the instance does not change the type, so the slot stays empty. The rule is necessary, because types are objects too: `hash(int)` must hash the class, not call the method meant for its instances. It is also quicker. To change the behaviour, set the method on the class or give the object another class."],
  ["t", "What are immortal objects, and which problems do they solve?", "Since Python 3.12 (PEP 683) some objects have a special mark instead of a real reference count: None, True, False, small ints, built-in types and more. Increment and decrement leave them alone, and they are never freed. So their memory is never written to. This makes it possible to share them between interpreters with their own GIL, it avoids copies of memory pages after a fork, and it avoids traffic between the caches of several cores. The price is one more check in each increment."],
  ["t", "How do you find out how much memory a data structure really uses?", "`sys.getsizeof` alone is not enough, since it counts only the outer object. I can write a function that follows the contents, remembers the ids it has seen, and adds up the sizes. Better is to measure: `tracemalloc.start()`, build the structure, and compare `get_traced_memory()` before and after, because this includes the blocks behind lists and dicts. For a whole process I look at its resident memory. Then I compare alternatives such as slots, arrays or tuples with the same test."],
  ["t", "What does `__slots__` change in the layout, and what are the disadvantages?", "An ordinary instance can take any attribute; it has pointers for a dict and for weak references, and its values lie in a block for attributes. With `__slots__` the class has a descriptor for each name, and each instance has a fixed place for the value, like a C structure. This saves memory and is a bit quicker. Disadvantages: no new attributes, no weak references unless `__weakref__` is listed, trouble with multiple inheritance, and a subclass without slots gets a dict again."],
  ["t", "Why is an object in CPython never moved in memory?", "Its address is stored directly in many places: in names, lists, attributes, on the stack of C functions. If an object moved, all these places would have to be changed, and C extensions do not even tell Python where they keep pointers. So CPython does not compact its memory, unlike the JVM. The consequences: `id` can be the address, growing containers need a second block, and freed gaps between living objects remain, so that memory cannot always be returned to the system."],
  ["t", "What does `sys.getrefcount` tell you, and how do you use it in practice?", "It returns the number of places that hold the object, as the interpreter counts them. The call itself could add one, and since 3.14 the interpreter leaves out counts for borrowed references, so the exact number depends on the version. For immortal objects it is only a mark. I use it to compare: if the count of an object grows with each request, something keeps it. Then `gc.get_referrers` shows who, or `tracemalloc` where. For “is it still alive?” I use a weak reference."],
  ["t", "An interviewer asks: “A class is an object as well. What is in it?” What do you answer?", "A class is an instance of `type`, a structure with the same header as all objects: count and pointer to its own type, usually `type`. Then come its name, the sizes of its instances, flags, the base classes and the MRO, a dict with methods and attributes, and the slots, pointers to C functions for calling, repr, hash, attribute access, numbers and sequences. With a class written in Python the slots hold general functions that look for `__repr__` and so on. That is why I can pass classes around, create them at run time and change them."],
  ["c", "Which special methods work?", "Write `works(obj, name)`. It returns True if the special method `name`, for example `\"__len__\"`, is found in the way an operator does it: on the type of the object or one of its base classes, never on the instance. A value of `None`, as in `__hash__ = None`, means that the ability is switched off: return False.", `def works(obj, name):
    return hasattr(obj, name)`, `class A: pass
a = A()
a.__len__ = lambda: 3
assert works(a, "__len__") is False, "the instance does not count"
A.__len__ = lambda self: 3
assert works(a, "__len__") is True
class B(A): pass
assert works(B(), "__len__") is True, "inherited"
assert works([], "__hash__") is False, "None means: switched off"
assert works((), "__hash__") is True
assert works(int, "__add__") is False, "int itself cannot be added, only its instances"
assert works(3, "__add__") is True`, `def works(obj, name):
    for cls in type(obj).__mro__:
        if name in cls.__dict__:
            return cls.__dict__[name] is not None
    return False`],
  ["c", "The whole size", "Write `total_size(obj)`. It adds up `sys.getsizeof` for the object and everything it contains: entries of list, tuple, set and frozenset, keys and values of dicts, and the values in `__dict__` of other objects together with the dict itself. Each object counts only once, also in a cycle.", `import sys

def total_size(obj):
    return sys.getsizeof(obj)`, `import sys
g = sys.getsizeof
big = "x" * 1000
assert total_size(big) == g(big)
assert total_size([big]) == g([big]) + g(big)
assert total_size([big, big]) == g([big, big]) + g(big), "the same object counts once"
d = {"k": (big,)}
assert total_size(d) == g(d) + g("k") + g((big,)) + g(big)
ring = [big]
ring.append(ring)
assert total_size(ring) == g(ring) + g(big), "a cycle must not run for ever"
class P: pass
p = P()
p.text = big
p.__dict__
assert total_size(p) == g(p) + g(p.__dict__) + g("text") + g(big)`, `import sys

def total_size(obj):
    seen, todo, total = set(), [obj], 0
    while todo:
        x = todo.pop()
        if id(x) in seen:
            continue
        seen.add(id(x))
        total += sys.getsizeof(x)
        if isinstance(x, dict):
            todo.extend(x.keys())
            todo.extend(x.values())
        elif isinstance(x, (list, tuple, set, frozenset)):
            todo.extend(x)
        elif not isinstance(x, type) and hasattr(x, "__dict__"):
            todo.append(x.__dict__)
    return total`],
  ["c", "Who holds a reference?", "Write `held_by(f, make)`. It creates an object with `make()`, calls `f(obj)` and returns how many references `f` has left behind, for example 1 if `f` puts the object into a global list. The result of `f` must be thrown away before you count. Use differences, not exact numbers.", `import sys

def held_by(f, make):
    obj = make()
    f(obj)
    return sys.getrefcount(obj)`, `kept = []
class Thing: pass
assert held_by(lambda o: None, Thing) == 0
assert held_by(kept.append, Thing) == 1
assert held_by(lambda o: kept.extend([o, o]), Thing) == 2
assert held_by(lambda o: [o] * 5, Thing) == 0, "throw the result away first"
assert held_by(lambda o: kept.append({"a": o}), Thing) == 1`, `import sys

def held_by(f, make):
    obj = make()
    before = sys.getrefcount(obj)
    f(obj)
    return sys.getrefcount(obj) - before`],
],
/* == end pyobject-layout == */
/* == adaptive-interpreter-jit == */
'adaptive-interpreter-jit': [
  ["m", "What is the idea of the specialising interpreter?", ["It reads the type hints and compiles special code","At one place in the code the types hardly ever change, so it replaces the instruction with one for these types","It translates the program to C in advance","It runs several instructions at the same time"], 1, "PEP 659, since Python 3.11. It works at run time, place by place."],
  ["m", "What does a guard do?", ["It protects an object with a lock","It keeps the GIL during an addition","It checks quickly whether the bet still holds, for example whether both types are int","It checks the type hints"], 2, "If it fails, the general form does the work. The result is always correct."],
  ["m", "What stands in an inline cache?", ["Notes about the last lookup, such as a version number and the place of the value","The results of earlier calls","The source text","Copies of the objects"], 0, "It lies directly behind its instruction. `lru_cache` is something quite different."],
  ["m", "How can you see the learned form of a function?", ["`f.__code__.co_code`","`dis.dis(f, learned=True)`","`sys.getsizeof(f)`","`dis.dis(f, adaptive=True)`"], 3, "Without `adaptive` you see the form that the compiler has written."],
  ["m", "Do type hints make CPython quicker?", ["Yes, since 3.11","No, the interpreter looks at the objects and not at the hints","Yes, but only with `from __future__ import annotations`","Only for int and float"], 1, "Tools such as mypyc use hints, CPython does not."],
  ["m", "A place has learned ints. From now on only floats come. What happens?", ["It stays slow for ever","A TypeError is raised","After some dozens of misses it learns again and becomes a float form","The function is compiled again from the source"], 2, "Each failed guard counts. When the counter has run out, the interpreter looks again."],
  ["m", "What is the worst case for a specialised place?", ["Two types that take turns for ever","Only floats","Very large lists","A function without arguments"], 0, "The guard fails again and again, and the general way comes on top."],
  ["m", "Why does `Reading.count += 1` in a hot loop slow down other code?", ["It needs a lock","Class attributes are stored on disk","Ints are immutable","The class changes each time and gets a new version, so notes about it become worthless"], 3, "Keep counters in an object of their own."],
  ["m", "What is best for quick attribute access?", ["Adding attributes when they are needed","Setting all attributes in `__init__`, in the same order","Using `getattr` with a string","Deleting unused attributes with `del`"], 1, "The instances then share the key table, and the noted place holds for all."],
  ["m", "What does “copy and patch” mean?", ["Source code is copied into C files","The garbage collector copies objects","Finished pieces of machine code are copied one behind the other, and addresses are filled in","The bytecode is copied for each thread"], 2, "The pieces were created by LLVM when Python itself was built."],
  ["m", "Which statement about the JIT in Python 3.15 is right?", ["It is experimental and off by default","It is always on","It exists only for Linux","It replaces the interpreter completely"], 0, "`PYTHON_JIT=1` turns it on in builds that contain it."],
  ["m", "What is a trace in the JIT?", ["The text of a stack trace","A list of all variables","A log file","The recorded, straight line of small steps that a hot loop really takes"], 3, "Where another way is possible there is an exit back to the interpreter."],
  ["m", "Why can the optimiser remove checks in a trace?", ["Because the hints are known","A type that was checked before, or that was just created, need not be checked again","Because the GIL is held","Because errors are ignored"], 1, "On a straight line it is known what has happened before."],
  ["m", "What gain can you expect from the JIT of 3.15 on average?", ["A factor of 5","50 percent","About 7 to 12 percent, with great differences between programs","It is always slower"], 2, "Some programs lose up to 15 percent. So measure your own."],
  ["m", "Is the learned form stored in the `.pyc` file?", ["No, it exists only in memory, and each start begins again","Yes, since 3.12","Only with `-O`","Only for the standard library"], 0, "Learning takes only a few executions, so this does not matter."],
  ["m", "What does `LOAD_GLOBAL_BUILTIN` bet on?", ["That the name is a function","That the module has no globals","That nobody uses threads","That the keys of the module dict and of the builtins have not changed"], 3, "So `len` is found without two dict lookups."],
  ["m", "Which old trick is hardly worth it today?", ["Using a set for searching","Storing `out.append` in a local variable before the loop","`\"\".join(parts)`","One query instead of a hundred"], 1, "Method calls have special forms with a cache. The other three are still right."],
  ["m", "What did 3.11 improve besides specialisation?", ["It removed the GIL","It added the JIT","Calls from Python to Python and frames became cheaper, `try` is free without an error","It made ints smaller"], 2, "Together about 25 percent on average."],
  ["m", "Where does the special form for `a + b` stand?", ["In the bytecode in memory, in place of the general instruction","In a dict of the types","In the header of the object","In the source file"], 0, "The code object is changed at run time. `co_code` still shows the general form."],
  ["m", "Your web application waits for the database 90 percent of the time. What does the JIT bring?", ["Up to 90 percent","12 percent","It makes the queries quicker","Almost nothing, at most a few percent of the remaining 10"], 3, "Here fewer or better queries help. Measure first where the time goes."],
  ["o", `import dis
def f(a, b):
    return a + b
def form():
    return [i.opname for i in dis.get_instructions(f, adaptive=True) if "BINARY" in i.opname]
before = form()
for _ in range(20):
    f(1, 2)
print(before, form())`, ["['BINARY_OP_ADD_INT'] ['BINARY_OP_ADD_INT']","['BINARY_OP'] ['BINARY_OP_ADD_INT']","['BINARY_OP'] ['BINARY_OP']","['BINARY_OP'] ['BINARY_OP_ADD_FLOAT']"], 1, "The compiler writes the general form. The interpreter has learned the other one."],
  ["o", `import dis
def f(a: int, b: int):
    return a + b
for _ in range(20):
    f("x", "y")
print([i.opname for i in dis.get_instructions(f, adaptive=True) if "BINARY" in i.opname])`, ["['BINARY_OP_ADD_INT']","TypeError","['BINARY_OP_ADD_UNICODE']","['BINARY_OP']"], 2, "The hints are not read. The strings decide."],
  ["o", `def f(a, b):
    return a + b
for _ in range(100):
    f(1, 2)
print(f("1", "2"), f([1], [2]))`, ["12 [1, 2]","3 [1, 2]","12 3","TypeError"], 0, "The place has learned ints, but the guard fails, and the general form does the work."],
  ["o", `import dis
class P:
    def __init__(self): self.x = 1
def f(p):
    return p.x
for _ in range(20):
    f(P())
print([i.opname for i in dis.get_instructions(f, adaptive=True) if "ATTR" in i.opname])`, ["['LOAD_ATTR']","['LOAD_ATTR_SLOT']","['LOAD_ATTR_MODULE']","['LOAD_ATTR_INSTANCE_VALUE']"], 3, "The class is always the same, so the place of the value is known."],
  ["o", `import dis
def f(box):
    return box[0]
for _ in range(20):
    f([5])
names = [i.opname for i in dis.get_instructions(f, adaptive=True)]
print(any("LIST" in n for n in names), any("DICT" in n for n in names))`, ["True False","False False","False True","True True"], 0, "The index access has learned “list with an int index”."],
  ["o", `import dis
def f(s):
    return len(s)
for _ in range(20):
    f("abc")
names = [i.opname for i in dis.get_instructions(f, adaptive=True)]
print("CALL_LEN" in names, "LOAD_GLOBAL_BUILTIN" in names)`, ["False True","True True","True False","False False"], 1, "`len` even has a special form of its own, and the name is found through the cache."],
  ["o", `import dis
def f(a, b):
    return a + b
g = lambda a, b: a + b
for _ in range(20):
    f(1, 2)
print(["ADD_INT" in " ".join(i.opname for i in dis.get_instructions(x, adaptive=True)) for x in (f, g)])`, ["[True, True]","[False, False]","[True, False]","[False, True]"], 2, "Each place learns alone. g has never run."],
  ["o", `def f(a, b):
    return a + b
before = f.__code__.co_code
for _ in range(100):
    f(1, 2)
print(f.__code__.co_code == before)`, ["False","True","None","AttributeError"], 1, "`co_code` always shows the general form, so tools do not get confused."],
  ["o", `import dis
def f(a, b):
    return a + b
def form():
    return [i.opname[-5:] for i in dis.get_instructions(f, adaptive=True) if "BINARY" in i.opname][0]
for _ in range(20):
    f(1, 2)
one = form()
for _ in range(300):
    f(0.5, 0.5)
print(one, form())`, ["D_INT D_INT","Y_OP Y_OP","D_INT Y_OP","D_INT FLOAT"], 3, "After some dozens of misses the place has learned again."],
  ["o", `import dis
def f(items):
    n = 0
    for x in items:
        n += 1
    return n
for _ in range(20):
    f([1, 2])
print([i.opname for i in dis.get_instructions(f, adaptive=True) if "FOR_ITER" in i.opname], f("abc"))`, ["['FOR_ITER'] 3","['FOR_ITER_LIST'] TypeError","['FOR_ITER_LIST'] 3","['FOR_ITER_STR'] 3"], 2, "It takes the values directly from the list. A string still works, over the general form."],
  ["o", `class A:
    def hello(self): return "old"
def call(a):
    return a.hello()
a = A()
for _ in range(50):
    call(a)
A.hello = lambda self: "new"
print(call(a))`, ["new","old","TypeError","None"], 0, "The change gives the class a new version. The note no longer fits and the method is searched again."],
  ["o", `def f():
    return len("abc")
for _ in range(50):
    f()
len = lambda x: "mine"
print(f(), end=" ")
del len
print(f())`, ["3 3","mine 3","mine mine","3 mine"], 1, "The new key in the module makes the note invalid at once. A cache may never give a wrong answer."],
  ["t", "Explain the specialising adaptive interpreter to a colleague.", "Python code is dynamic, but at one place the types are nearly always the same. The interpreter starts with a general instruction and a counter. After a few executions it looks at the operands and overwrites the instruction in memory with a special one, for example for adding two ints or for reading an attribute of a certain class. This has a guard that checks the bet in one or two comparisons, and a small cache with the result of the lookup. If the guard fails, the general form is used, and after many misses the place learns again."],
  ["t", "What is an inline cache, and how does it stay correct?", "It is a few bytes behind an instruction in which the interpreter notes the result of the last lookup, for example at which place in the instance an attribute lies. In addition it notes a version number of the class or of the keys of a dict. Every change of the class gives it a new number. Before the note is used, the guard compares the numbers. If they are equal, the whole search through class and bases is superfluous. If not, the general search runs. So the cache can be out of date, but never wrong."],
  ["t", "Which way of writing keeps the interpreter from being quick?", "Different types in turns at the same hot place, for example ints and strings. Attributes that are added later or in varying order, or removed with `del`, so that instances do not share their keys. Changes of classes or globals while the program runs, such as a counter on the class. Access through `getattr` with changing names, and much work in `__getattr__`. But most of this is also bad style. I first look with a profiler for the hot place and only then think about such details."],
  ["t", "How does CPython’s JIT work, and how does it differ from the one in the JVM?", "The interpreter counts jumps back. If a loop is hot, it records the real way as a trace of micro-operations. An optimiser removes superfluous checks and stores. Then finished pieces of machine code, created with LLVM when Python was built, are copied one behind the other and the addresses filled in: copy and patch. HotSpot, however, compiles whole methods in several stages with a real optimising compiler, inlines a lot and removes object creation. This gives far more speed, but needs warm-up and memory."],
  ["t", "Your boss reads “Python 3.15 has a JIT” and expects double speed. What do you say?", "The JIT is experimental and switched off by default. The developers measure 7 to 12 percent on average, some programs gain a lot, a few lose. Our service spends most of its time waiting for the database, which the JIT does not touch. I suggest: first update to the new version, which brings something without risk; then test `PYTHON_JIT=1` under real load; and at the same time look with a profiler at the slowest requests, because fewer queries will bring much more than any interpreter."],
  ["t", "Why do type hints not make Python faster, and which tools do use them?", "CPython treats hints as notes: they are stored but not checked, so an argument with the hint int can be anything. Code that trusted it could be wrong or crash. Instead the interpreter looks at the real objects and protects its bet with a guard. Tools that do use hints are mypyc, which compiles modules with checked hints into C extensions, and Cython with its own types; Numba looks at the types of the arguments at the first call. They all check the types at the border."],
  ["t", "What happens to a specialised place when a class is changed at run time?", "Each class has a version number that is used in the inline caches. A change of an attribute or method on the class or one of its bases makes the number invalid for it and its subclasses. At the next execution the guard does not find the expected number, and the general search runs, so the new method is used at once. After some misses the place is specialised again with the new number. If a class is changed very often, it gets no new numbers any more, and all accesses stay general."],
  ["t", "How do you measure whether a new Python version or the JIT helps your service?", "I need a repeatable load that looks like the real one: recorded requests or a benchmark with real data. Then I run the same code with both settings several times, on the same quiet machine, with a warm-up, and compare the median and the slow cases, for example the 95th percentile, not only the average. I also look at memory and start time. For small functions `pyperf` is good. If the difference is smaller than the scatter, I say that no difference could be shown."],
  ["t", "Name the most effective ways to speed up a slow Python program, in order.", "First measure with a profiler, so that I work at the right place. Then the algorithm and data structure: dict or set instead of a search in a list, no repeated work, a cache. Then waiting: fewer queries, batches, things at the same time. Then move loops into C: built-in functions, NumPy, Polars, a regular expression. Then a newer Python version. Then several processes, or Cython, Rust or Numba for the core. Tricks at the level of single instructions come last and need a measurement as proof."],
  ["t", "What does deoptimisation mean, and why is it important for correctness?", "A special instruction is valid only under a condition, such as “both operands are ints”. If the guard finds that it does not hold, the interpreter leaves the special way before anything has been changed, and executes the general instruction. In JIT code there are exits for this that restore locals and stack so that the interpreter can go on at exactly this point. So the program behaves as if there were no optimisation. Without this way back one could optimise only what can be proven, and in a dynamic language that is very little."],
  ["c", "What has it learned?", "Write `learned(f, *calls)`. `calls` are tuples of arguments. Call `f` with each of them 20 times, in this order, and return the sorted list of all instruction names that have changed compared with the compiled form, for example `[\"BINARY_OP_ADD_INT\"]`. Leave out names that begin with `RESUME`, `LOAD_FAST`, `LOAD_CONST` or `JUMP`.", `import dis

def learned(f, *calls):
    return sorted(i.opname for i in dis.get_instructions(f))`, `def add(a, b): return a + b
def size(x): return len(x)
def fresh(a, b): return a + b
assert learned(fresh) == []
assert learned(add, (1, 2)) == ["BINARY_OP_ADD_INT"]
assert learned(size, ("abc",)) == ["CALL_LEN", "LOAD_GLOBAL_BUILTIN"]
def join(a, b): return a + b
assert learned(join, ("a", "b")) == ["BINARY_OP_ADD_UNICODE"]`, `import dis

def learned(f, *calls):
    for args in calls:
        for _ in range(20):
            f(*args)
    skip = ("RESUME", "LOAD_FAST", "LOAD_CONST", "JUMP")
    pairs = zip(dis.get_instructions(f), dis.get_instructions(f, adaptive=True))
    return sorted(b.opname for a, b in pairs if a.opname != b.opname and not b.opname.startswith(skip))`],
  ["c", "An adaptive adder", "Build the idea in Python. Write `class Place` for one plus sign. `p.add(a, b)` returns `a + b`. `p.form` begins as `\"general\"`. After 2 calls in a row with the same type for both operands (exactly int, or exactly float), the form becomes `\"int\"` or `\"float\"`. If a guard fails, the result must still be correct, and `p.misses` grows by one. At 5 misses the form goes back to `\"general\"`, `misses` to 0, and learning starts again.", `class Place:
    def __init__(self):
        self.form, self.misses = "general", 0

    def add(self, a, b):
        return a + b`, `p = Place()
assert p.add(1, 2) == 3 and p.form == "general"
assert p.add(1, 2) == 3 and p.form == "int"
assert p.add("a", "b") == "ab" and (p.form, p.misses) == ("int", 1)
for i in range(4):
    assert p.add(0.5, i) == 0.5 + i
assert (p.form, p.misses) == ("general", 0)
p.add(0.5, 0.5); p.add(0.5, 0.5)
assert p.form == "float"
q = Place()
q.add(1, 1); q.add(1.0, 1.0); q.add(1, 1)
assert q.form == "general", "two in a row are needed"
q = Place()
q.add(True, True); q.add(True, True)
assert q.form == "general", "bool is not exactly int"`, `class Place:
    def __init__(self):
        self.form, self.misses = "general", 0
        self._last, self._count = None, 0

    def add(self, a, b):
        kind = type(a).__name__ if type(a) is type(b) and type(a) in (int, float) else None
        if self.form == "general":
            self._count = self._count + 1 if kind is not None and kind == self._last else int(kind is not None)
            self._last = kind
            if self._count == 2:
                self.form = kind
        elif kind != self.form:
            self.misses += 1
            if self.misses == 5:
                self.form, self.misses, self._last, self._count = "general", 0, None, 0
        return a + b`],
  ["c", "One type at the entrance", "Readings arrive as ints, floats and strings such as `\"3.5\"` or `\"3,5\"`. Write `clean(raw)`, which returns a list that contains only floats. Values that are not numbers (`None`, `\"n/a\"`, empty strings) are left out, and so are `True`, `False` and `nan`. The order stays.", `def clean(raw):
    return [x for x in raw if x]`, `out = clean([1, 2.5, "3.5", "4,5", None, "n/a", "", 0, " 7 ", True, float("nan"), "nan"])
assert out == [1.0, 2.5, 3.5, 4.5, 0.0, 7.0]
assert all(type(x) is float for x in out), "one type only"
assert clean([]) == []`, `def clean(raw):
    out = []
    for x in raw:
        if isinstance(x, bool):
            continue
        try:
            value = float(x.replace(",", ".") if isinstance(x, str) else x)
        except (TypeError, ValueError):
            continue
        if value == value:
            out.append(value)
    return out`],
],
/* == end adaptive-interpreter-jit == */
/* == memory-allocator == */
'memory-allocator': [
  ["m", "What is pymalloc?", ["The garbage collector","CPython’s own allocator for small objects up to 512 bytes","A function of the operating system","A module for measuring memory"], 1, "It cuts large pieces from the system into small blocks for objects."],
  ["m", "What is the right order from small to large?", ["Pool, block, arena","Arena, pool, block","Block, pool, arena","Block, arena, pool"], 2, "A block holds an object, a pool of 16 KB many equal blocks, an arena of 1 MB has 64 pools."],
  ["m", "When does pymalloc return memory to the operating system?", ["When all blocks of an arena are free","At each `del`","When a pool is empty","Every ten seconds"], 0, "A single living object keeps the whole megabyte."],
  ["m", "How large is the block that an int of 28 bytes gets?", ["28 bytes","64 bytes","512 bytes","32 bytes"], 3, "Requests are rounded up to the next multiple of 16."],
  ["m", "Why can CPython not push living objects together to close the gaps?", ["It would need too much time","Their addresses are stored in many places, also in C code, so they must not move","The GIL forbids it","The operating system does not allow it"], 1, "The JVM can move objects, because it knows and updates all references."],
  ["m", "The process stays large after a job, but `sys.getallocatedblocks()` is back at the old value. What does this mean?", ["A leak in Python code","The garbage collector is switched off","The objects are dead, their places are free for new ones, but the arenas are not empty","The counter is broken"], 2, "The next job will use these places. The process does not grow further."],
  ["m", "What does a real leak look like over several equal rounds?", ["The memory grows with each round","It grows once and stays at that level","It falls at the end","It jumps up and down"], 0, "Fragmentation gives a level, a leak a staircase."],
  ["m", "What helps reliably to get rid of a large peak?", ["`gc.collect()` after the job","`del` for all names","A larger arena","Doing the job in a child process that ends"], 3, "At the end of a process the system takes back everything."],
  ["m", "Why does `gc.collect()` rarely lower the memory of the process?", ["It works only at the end of the program","It finds cycles, but does not push survivors together","It needs root rights","It only counts objects"], 1, "If there were many dead cycles, it does free blocks. But arenas with survivors stay."],
  ["m", "What does a free list do?", ["It lists all free arenas","It shows which names are unused","It keeps the memory of dead objects of one type for the next ones of this type","It is a list without elements"], 2, "Floats, tuples, lists, dicts and others have one. This saves even the way to pymalloc."],
  ["m", "Where do the addresses of a list with a million entries lie?", ["In a block of 8 MB from the system’s allocator","In pymalloc’s pools","On the stack","In the list object itself"], 0, "Only the small list object comes from pymalloc. The large block usually goes back at once."],
  ["m", "Why is `id(x)` a bad key for a cache if x is not kept?", ["`id` is slow","`id` changes while x lives","Ids are not hashable","After x has died, another object can get the same address"], 3, "Then the cache returns a result for the wrong object. Keep x as well, or use weak references."],
  ["m", "Which allocator does the free-threaded build use?", ["pymalloc with a lock","mimalloc, with pages for each thread","The system’s `malloc`","None"], 1, "Pymalloc relies on the GIL. mimalloc keeps the threads apart."],
  ["m", "What does `PYTHONMALLOC=debug` do?", ["It logs each request into a file","It switches the allocator off","It puts protection bytes around each block and checks them when it is freed","It shows leaks at the end"], 2, "It finds C code that writes too far or uses freed memory. `-X dev` switches it on as well."],
  ["m", "You see the address `0xDDDDDDDDDDDDDDDD` in a crash in debug mode. What does it mean?", ["Freed memory was used","New memory was not filled","A block was too small","The disk is full"], 0, "Freed blocks are filled with 0xDD, new ones with 0xCD, the borders are 0xFD."],
  ["m", "A service grows in each round, but `tracemalloc` and the number of blocks stay equal. Where do you look?", ["In global lists","In `functools.lru_cache`","In the garbage collector","In C libraries and the system’s allocator"], 3, "Python’s tools see only what goes through Python’s allocators."],
  ["m", "Which data structure can return its memory best?", ["A list of a million floats","A NumPy array of a million floats","A dict with a million entries","A set of a million strings"], 1, "It is one large block. The others consist of a million small objects in arenas."],
  ["m", "How many different block sizes does pymalloc have?", ["8","512","32","As many as needed"], 2, "16 to 512 bytes in steps of 16."],
  ["m", "Why does pymalloc need no lock in the normal build?", ["The GIL makes sure that only one thread uses it at a time","It uses atomic instructions","Each thread has its own arenas","It is written in Python"], 0, "That is also why C code must hold the GIL when it creates objects."],
  ["m", "What is the first step when somebody reports “our service has a memory leak”?", ["Restart it every hour","Call `gc.collect()` in each request","Change the allocator","Repeat the same load several times and look at the curve"], 3, "First know whether it is a leak. Then `tracemalloc` shows where it comes from."],
  ["o", `def block(size):
    return (size + 15) // 16 * 16
print([block(n) for n in (1, 16, 17, 100)])`, ["[16, 16, 16, 112]","[16, 16, 32, 112]","[1, 16, 17, 100]","[16, 32, 32, 96]"], 1, "Rounded up to the next multiple of 16."],
  ["o", `ids = set()
for _ in range(1000):
    ids.add(id(object()))
print(len(ids) < 1000)`, ["True","False","None","MemoryError"], 0, "Each object dies at once, and the next one takes the free place."],
  ["o", `keep = [object() for _ in range(1000)]
print(len({id(x) for x in keep}))`, ["1","fewer than 1000","999","1000"], 3, "As long as all are alive, all addresses are different."],
  ["o", `import sys
a = [None] * 100_000
before = sys.getsizeof(a)
a.clear()
print(before > 800_000 or before > 400_000, len(a), sys.getsizeof(a) < 100)`, ["True 0 False","True 0 True","False 0 True","True 100000 False"], 1, "The large block goes back at once. Only the small list object is left."],
  ["o", `import sys
a = list(range(1000))
size = sys.getsizeof(a)
for _ in range(10):
    a.pop()
print(sys.getsizeof(a) == size, len(a))`, ["False 990","True 1000","True 990","False 1000"], 2, "A list keeps its block and shrinks it only when less than half is used."],
  ["o", `import weakref
class Row: pass
rows = [Row() for _ in range(3)]
r = weakref.ref(rows[0])
first = rows[0]
del rows
print(r() is None, r() is first)`, ["False True","True False","True True","False False"], 0, "`first` still holds one row. Freed memory begins with the last reference."],
  ["o", `import tracemalloc
tracemalloc.start()
data = [bytes(1000) for _ in range(1000)]
now, peak = tracemalloc.get_traced_memory()
del data
after, peak2 = tracemalloc.get_traced_memory()
tracemalloc.stop()
print(now > 1_000_000, after < now / 10, peak2 >= now)`, ["True False True","False True True","True True False","True True True"], 3, "Python has the blocks back at once, and the peak is remembered."],
  ["o", `cache = {}
def size_of(text):
    key = id(text)
    if key not in cache:
        cache[key] = len(text)
    return cache[key]
a = "x" * 3
cache[id(a)] = 99
print(size_of(a))`, ["3","99","KeyError","0"], 1, "The cache believes the address. If another object lay there before, its value would come back."],
  ["o", `print(all(id(object()) % 16 == 0 for _ in range(100)))`, ["False","None","True","It depends on chance"], 2, "Every block begins at a multiple of 16.", {"py":"3.14","local":"sizes of a 64-bit build"}],
  ["o", `import subprocess, sys
code = "import sys; sys._debugmallocstats()"
text = subprocess.run([sys.executable, "-c", code], capture_output=True, text=True).stderr
print(text.splitlines()[0])`, ["Small block threshold = 512, in 32 size classes.","Small block threshold = 256, in 16 size classes.","arenas = 0","AttributeError"], 0, "The statistics also show pools and arenas for each size.", {"py":"3.14","local":"starts a process"}],
  ["o", `import sys
before = sys.getallocatedblocks()
x = [object() for _ in range(10_000)]
used = sys.getallocatedblocks() - before
del x
left = sys.getallocatedblocks() - before
print(round(used, -3), round(left, -3))`, ["10000 10000","0 0","20000 0","10000 0"], 3, "The counter falls at once, no matter what the process shows.", {"py":"3.14","local":"sizes of a 64-bit build"}],
  ["o", `from itertools import batched
def total(rows):
    peak = result = 0
    for part in batched(rows, 100):
        peak = max(peak, len(part))
        result += sum(part)
    return result, peak
print(total(range(1000)))`, ["(499500, 1000)","(499500, 100)","(4950, 100)","(499500, 10)"], 1, "Only a hundred rows are in memory at a time. The best mountain is the one that is never built."],
  ["t", "Explain how pymalloc is organised.", "It serves requests up to 512 bytes and rounds them up to 32 size classes in steps of 16. The blocks lie in pools of 16 KB, and each pool has only one block size. The free blocks of a pool form a chain, so taking and returning cost a few instructions. 64 pools form an arena of 1 MB, which comes from the operating system in one piece. An arena is returned only when all its pools are empty. No lock is needed, since the GIL protects it. Larger requests go to the system’s allocator."],
  ["t", "You delete a list with ten million objects, and the process stays large. Give the possible reasons in order.", "First: another reference still holds the list or its objects, for example a cache, a traceback, or a second name. Second: the objects are in cycles and wait for the garbage collector. Third: the objects are dead, but their blocks lie in arenas in which a few other objects still live, so the arenas cannot be returned. Fourth: large blocks went back to the system’s allocator, which keeps them for later. I check with `sys.getallocatedblocks()` and `tracemalloc`: if both have fallen, it is case three or four and not a leak."],
  ["t", "What is fragmentation, and why can CPython do little against it?", "Fragmentation means that there is enough free memory, but in small pieces between occupied ones. In CPython it arises when many objects are created together and a few of them live on, scattered over all arenas. An arena goes back only if it is completely empty. A compacting collector would move the survivors together, but CPython has fixed addresses, since C code stores raw pointers. It only tries to fill the fullest arenas first. So the programmer has to avoid high peaks or use separate processes."],
  ["t", "How do you find a memory leak in a Python service?", "First I make sure that it is one: same load in several rounds, look at the process and at `sys.getallocatedblocks()`. If both grow, I start `tracemalloc`, take a snapshot after warming up and another one after some rounds, and compare by line. The top lines show where the growing blocks were created. Then I look for who holds them: global dicts, caches without limit, callbacks that are never removed, stored exceptions; `gc.get_referrers` helps. If only the process grows, I examine C libraries and the system’s allocator."],
  ["t", "Why does it help to restart workers after a number of jobs, and is this clean?", "A long-running worker reaches the highest peak of all its jobs and often stays there, because of fragmentation or small leaks in C libraries. If it ends after, say, 1,000 jobs, the system gets everything back, and a new worker starts clean. Gunicorn, Celery and the process pools of Python have settings for this. It is clean as a protection, with jitter so that not all restart at once. But it must not hide a real leak: if the workers have to live shorter and shorter, the reason has to be found."],
  ["t", "What are the differences between pymalloc and mimalloc?", "Pymalloc is CPython’s own small allocator for objects up to 512 bytes; it relies on the GIL and has no locks. Mimalloc is a general allocator from Microsoft for all sizes. Each thread has its own pages with blocks of one size, and blocks freed by other threads come into a separate list. So it scales over many threads, and that is why the free-threaded build uses it; its garbage collector also finds the objects through it. In the normal build it can be chosen with `PYTHONMALLOC=mimalloc`."],
  ["t", "When does large data return its memory quickly, and how do you use this?", "Blocks above 512 bytes do not come from arenas but from the system’s allocator, and really large ones get pages of their own that are returned at once when they are freed. So one array with ten million numbers disappears completely, but ten million float objects do not. I use this by keeping large data in NumPy, Arrow or `bytes` instead of lists of objects. That saves the headers as well and is quicker. For data that has to be objects I work in portions."],
  ["t", "What does Python’s debug mode for memory find, and how do you use it?", "With `PYTHONMALLOC=debug` or `-X dev` each block gets protection bytes 0xFD in front and behind, new memory is filled with 0xCD and freed memory with 0xDD. When a block is freed, the borders are checked, so writing past the end is found, and the use of freed memory shows a clear pattern. It also reports calls without the GIL and the wrong family of functions. Pure Python code cannot make these mistakes. I use the mode for tests of C, Cython or Rust extensions, for example every night in CI."],
  ["t", "Is it useful to call `gc.collect()` after each request to save memory?", "Usually not. Most objects die through their reference count, without the collector. A full run looks at all containers, which can take many milliseconds in a large service, and it does not compact memory, so the process hardly shrinks. It is useful in special cases: after a large job that is known to leave many cycles, before a `fork` together with `gc.freeze`, or in tests that check for leaks. If memory falls clearly after the call, the program makes large cycles, and it is better to remove those."],
  ["t", "Your container is killed because of too much memory once a day. How do you proceed?", "I first look at the curve: a sudden peak or a slow growth? With a peak I look for the job at that time: a report, an export, a large upload; I process it in portions, limit how many run at once, or move it to a worker of its own with its own limit. With slow growth I look for a leak with `tracemalloc` snapshots and check caches for limits. In both cases I note the memory per job, let workers restart after a number of jobs as a safeguard, and set the limit with some room above the normal peak."],
  ["c", "Your own pool", "Write `class Pool` with `Pool(blocks)`. `take()` returns the number of a free block, at first 0, 1, 2 and so on. Blocks that were given back with `give(n)` are used again first, the last one returned comes first. `take()` with no free block raises `MemoryError`. `give()` of a block that is not in use raises `ValueError`. `used` is the number of blocks in use. Do not search in a loop: all operations have to take constant time.", `class Pool:
    def __init__(self, blocks):
        self.blocks, self.used = blocks, 0

    def take(self):
        self.used += 1
        return self.used - 1

    def give(self, n):
        self.used -= 1`, `p = Pool(3)
assert [p.take(), p.take(), p.take()] == [0, 1, 2] and p.used == 3
try:
    p.take()
except MemoryError:
    pass
else:
    raise AssertionError("the pool is full")
p.give(0); p.give(2)
assert p.used == 1
assert [p.take(), p.take()] == [2, 0], "last returned, first used"
p.give(1)
for bad in (1, 7, -1):
    try:
        p.give(bad)
    except ValueError:
        pass
    else:
        raise AssertionError(f"block {bad} is not in use")
assert p.used == 2
import time
big = Pool(200_000)
t = time.perf_counter()
for _ in range(200_000): big.take()
for i in range(200_000): big.give(i)
assert time.perf_counter() - t < 5`, `class Pool:
    def __init__(self, blocks):
        self.blocks, self._next, self._free, self._busy = blocks, 0, [], set()

    @property
    def used(self):
        return len(self._busy)

    def take(self):
        if self._free:
            n = self._free.pop()
        elif self._next < self.blocks:
            n = self._next
            self._next += 1
        else:
            raise MemoryError("pool is full")
        self._busy.add(n)
        return n

    def give(self, n):
        if n not in self._busy:
            raise ValueError(f"block {n} is not in use")
        self._busy.remove(n)
        self._free.append(n)`],
  ["c", "Arenas with survivors", "Objects are numbered in the order in which they are created and fill arenas of `per_arena` places one after the other. Write `arenas_left(count, per_arena, survivors)`: how many arenas still hold at least one survivor? `survivors` is an iterable of numbers and may contain duplicates; numbers outside `0 … count − 1` raise `ValueError`.", `def arenas_left(count, per_arena, survivors):
    return count // per_arena`, `assert arenas_left(400_000, 8000, range(0, 400_000, 200)) == 50, "every 200th keeps all"
assert arenas_left(400_000, 8000, range(2000)) == 1, "the same number side by side"
assert arenas_left(400_000, 8000, []) == 0
assert arenas_left(10, 4, [9, 9, 0]) == 2
for bad in (-1, 10):
    try:
        arenas_left(10, 4, [bad])
    except ValueError:
        pass
    else:
        raise AssertionError("ValueError expected")`, `def arenas_left(count, per_arena, survivors):
    left = set()
    for n in survivors:
        if not 0 <= n < count:
            raise ValueError(n)
        left.add(n // per_arena)
    return len(left)`],
  ["c", "Leak or level?", "Write `verdict(measure, job, rounds=6, tolerance=0.05)`. `measure()` returns the memory in use. Call `job()` `rounds` times and measure after each. The first round is only for warming up and does not count. Return `\"leak\"` if the last value is more than `tolerance` (as a share) above the value after round 2, and each value from round 2 on is at least as large as the one before it. Otherwise return `\"level\"`.", `def verdict(measure, job, rounds=6, tolerance=0.05):
    before = measure()
    job()
    return "leak" if measure() > before else "level"`, `class Fake:
    def __init__(self, values): self.values, self.jobs = values, 0
    def job(self): self.jobs += 1
    def measure(self): return self.values[min(self.jobs, len(self.values) - 1)]
def check(values, **k):
    f = Fake(values)
    result = verdict(f.measure, f.job, **k)
    assert f.jobs == k.get("rounds", 6), "number of rounds"
    return result
assert check([150, 1300, 1300, 1300, 1300, 1300, 1300]) == "level"
assert check([150, 400, 650, 900, 1150, 1400, 1650]) == "leak"
assert check([150, 1300, 1301, 1302, 1303, 1304, 1305]) == "level", "within the tolerance"
assert check([100, 200, 300, 250, 400, 350, 500]) == "level", "jumps up and down"
assert check([100, 200, 300, 400], rounds=3) == "leak"`, `def verdict(measure, job, rounds=6, tolerance=0.05):
    values = []
    for _ in range(rounds):
        job()
        values.append(measure())
    values = values[1:]
    rising = all(b >= a for a, b in zip(values, values[1:]))
    return "leak" if rising and values[-1] > values[0] * (1 + tolerance) else "level"`],
],
/* == end memory-allocator == */
/* == gc-internals == */
'gc-internals': [
  ["m", "Why does CPython need a garbage collector in addition to reference counting?", ["To free ints and strings","To find groups of objects that refer to each other and are otherwise unreachable","To return arenas to the system","To count references"], 1, "In a cycle no count reaches zero. All other objects are freed by the count at once."],
  ["m", "Which objects does the collector look at?", ["All objects","Only objects with `__del__`","Containers, that is, objects that can refer to others","Only instances of own classes"], 2, "Ints, floats and strings can never be part of a cycle."],
  ["m", "How does the collector find references from outside a group?", ["It copies the counts and subtracts all references inside the group","It searches all global names and stacks","It asks the operating system","It compares addresses"], 0, "What remains must come from outside. This also covers references that only C code knows."],
  ["m", "An object has the rest 0 after the subtraction. Is it garbage?", ["Yes, always","No, never","Only if it has no `__del__`","Only if no living object of the group reaches it"], 3, "In the second pass the living objects pass on their life to all they refer to."],
  ["m", "What do the default thresholds `(2000, 10, 10)` mean for generation 0?", ["It runs every 2,000 milliseconds","It runs when 2,000 more containers were created than freed","It contains at most 2,000 objects","It uses at most 2,000 KB"], 1, "The number of allocations decides, not the time and not the memory."],
  ["m", "Why does the collector work with generations?", ["To use several cores","So that `__del__` runs in the right order","Most objects die young, so it is worth looking at the young ones often and at the old ones rarely","To sort objects by size"], 2, "Survivors move into the next generation."],
  ["m", "What was different in Python 3.14.0 to 3.14.4?", ["The old generation was examined in small slices (incremental)","There was no collector","Reference counting was removed","`gc.freeze` was missing"], 0, "It was taken back in 3.14.5, because the memory use of some programs rose."],
  ["m", "In which order do things happen when a dead cycle has been found?", ["`__del__`, memory freed, weak references","Memory freed, weak references, `__del__`","Everything at the same time","Weak references cleared, `__del__`, check for rescue, links cut"], 3, "During `__del__` all objects of the group are still complete."],
  ["m", "What does it mean that an object is “resurrected”?", ["It is created again from a pickle","Its `__del__` has stored a new reference to it, so it goes on living","It moves to a younger generation","A weak reference has returned it"], 1, "The collector checks for this after the finalisers. `__del__` is not called a second time."],
  ["m", "Why is `__del__` a bad place for closing a connection?", ["It cannot call methods","It is called twice","The time is unknown: in a cycle it only runs with the collector","It must be static"], 2, "Use `with` or `close()`, and `weakref.finalize` as a safety net."],
  ["m", "What is the cost of a full run mainly proportional to?", ["The number of living containers","The amount of garbage","The size of the strings","The number of threads"], 0, "So a large cache makes each full run expensive, though nothing dies there."],
  ["m", "What does `gc.freeze()` do?", ["It stops all threads","It makes all objects read-only","It switches the collector off","It moves all tracked objects into a permanent generation that is not examined"], 3, "`gc.unfreeze()` puts them back into the oldest generation."],
  ["m", "Why is `gc.freeze()` called before a `fork`?", ["Otherwise the child has no collector","Otherwise the collector writes to the memory of the objects, and the pages have to be copied","It is required by the operating system","So that both processes have the same ids"], 1, "Parent and children share pages only as long as nobody writes to them."],
  ["m", "How can a member refer to its room without building a cycle?", ["With a copy of the room","With `id(room)`","With `weakref.ref(room)`","With a global variable"], 2, "The owner holds strongly, the way back is weak. Then the count is enough."],
  ["m", "Which of these is not tracked by the collector?", ["`(1, \"a\")`","`[1, \"a\"]`","`[]`","`lambda: 0`"], 0, "A tuple with only simple values can never be part of a cycle. Since 3.14 this is decided at its creation."],
  ["m", "A program loads five million dicts and is slow. What is a sensible measure?", ["Raise the recursion limit","Call `gc.collect()` after each dict","Delete `__del__`","`gc.disable()` during loading, then `gc.enable()` in a `finally`"], 3, "While building, the young generation is examined again and again without finding anything."],
  ["m", "`gc.collect()` returns 0, but memory still grows. What is the most probable reason?", ["The collector is broken","The objects are reachable, for example through a global dict or a cache","There are too many generations","The thresholds are too high"], 1, "The collector only frees what nobody can reach. `gc.get_referrers` and `tracemalloc` help here."],
  ["m", "What does `gc.callbacks` offer?", ["Functions that are called when an object dies","A list of all objects with `__del__`","Functions that are called before and after each run, for example to measure it","Handlers for MemoryError"], 2, "They receive the phase and a dict with generation and number of collected objects."],
  ["m", "What happens to an exception that is raised in `__del__`?", ["It is printed and otherwise ignored","It goes to the code that executed `del`","It ends the program","It is raised at the next `gc.collect()`"], 0, "There is no caller that could catch it. `sys.unraisablehook` gets it."],
  ["m", "How does the collector of the free-threaded build differ?", ["It does not exist","It uses five generations","It works while all threads go on","It has no generations and stops all threads for a run"], 3, "It finds the objects through mimalloc instead of linked lists."],
  ["o", `import gc, weakref
class Node: pass
gc.disable()
a = Node()
a.me = a
r = weakref.ref(a)
del a
print(r() is None, end=" ")
gc.collect()
print(r() is None)
gc.enable()`, ["True True","False True","False False","True False"], 1, "The object holds itself, so the count stays at 1. Only the collector frees it."],
  ["o", `import weakref
class Node: pass
a = Node()
b = Node()
a.next = b
r = weakref.ref(b)
del b
print(r() is None, end=" ")
del a
print(r() is None)`, ["False True","True True","False False","True False"], 0, "No cycle: a holds b. When a dies, its reference goes as well, and b follows at once."],
  ["o", `import gc
print([gc.is_tracked(x) for x in (1, "a", [], [1], lambda: 0)])`, ["[True, True, True, True, True]","[False, False, False, True, True]","[False, False, True, True, True]","[False, True, True, True, False]"], 2, "Even an empty list may get entries later. A function holds its globals and defaults."],
  ["o", `import gc
class A:
    def __del__(self):
        print("del", end=" ")
gc.disable()
x = A()
x.me = x
del x
print("after", end=" ")
gc.collect()
print("end")
gc.enable()`, ["del after end","after end del","after end","after del end"], 3, "In a cycle `__del__` waits for the collector."],
  ["o", `import gc
saved = []
class P:
    def __del__(self):
        saved.append(self)
p = P()
del p
print(len(saved), end=" ")
saved.clear()
print(len(saved))`, ["1 0","1 1","0 0","0 1"], 0, "The object rescues itself once. At its second death `__del__` is not called any more."],
  ["o", `import weakref
class Room: pass
class Member:
    def __init__(self, room):
        self._room = weakref.ref(room)
        room.member = self
room = Room()
m = Member(room)
print(m._room() is room, end=" ")
del room
print(m._room())`, ["True <Room object>","False None","True None","True True"], 2, "The member holds its room only weakly, so the room dies with the last name."],
  ["o", `import weakref
cache = weakref.WeakValueDictionary()
class Image: pass
a = Image()
cache["a"] = a
cache["b"] = Image()
print(sorted(cache))`, ["['a', 'b']","['a']","['b']","[]"], 1, "Nobody holds the second image, so its entry disappears at once."],
  ["o", `import gc
def f():
    x = []
    x.append(x)
gc.collect()
gc.disable()
for _ in range(5):
    f()
print(gc.collect(), gc.collect())
gc.enable()`, ["0 0","5 5","1 0","5 0"], 3, "Five lists that contain themselves. The second run finds nothing more."],
  ["o", `import weakref
class A: pass
a = A()
f = weakref.finalize(a, print, "closed", end=" ")
print(f.alive, end=" ")
del a
print(f.alive)`, ["True closed False","True True closed","closed True False","True False"], 0, "`finalize` calls the function when the object dies, and only once."],
  ["o", `import gc
holder = {}
class Node: pass
a, b = Node(), Node()
a.other, b.other = b, a
holder["one"] = a
del a, b
before = gc.collect()
print(holder["one"].other.other is holder["one"])`, ["False","AttributeError","True","None"], 2, "One reference from outside holds the entire group. b lives, too, although nobody else knows it."],
  ["o", `import gc
seen = []
gc.callbacks.append(lambda phase, info: seen.append((phase, info["generation"])))
gc.collect(0)
gc.callbacks.clear()
print(seen)`, ["[('stop', 0)]","[('start', 0), ('stop', 0)]","[('start', 2), ('stop', 2)]","[]"], 1, "The function is called before and after a run. In this way you measure its duration.", {"py":"3.14","local":"three generations need 3.14.5 or newer"}],
  ["o", `import gc
print(gc.get_threshold(), len(gc.get_stats()))`, ["(700, 10, 10) 3","(2000, 10) 2","(2000, 10, 10) 3","(1000, 5, 5) 1"], 2, "2,000 new containers for the youngest, and one set of statistics per generation.", {"py":"3.14","local":"three generations need 3.14.5 or newer"}],
  ["t", "Explain in your own words how CPython finds dead cycles.", "All containers of the examined generations are linked in a list. For each one the reference count is copied. Then the collector visits every reference that these containers hold and lowers the copy of the target. What is still above zero has a reference from outside the group and is alive. Beginning with these, everything they can reach is marked as alive as well. The rest is held only by itself. For this rest weak references are cleared, finalisers run, a rescue is checked for, and then the links are cut, so that the counts fall to zero."],
  ["t", "Why does CPython not simply start from the roots, as many other collectors do?", "Because it does not know all roots. References are held not only by global names and Python frames, but also by C extensions, in local variables of C functions or in their own structures, and nobody has to register them. If the collector missed one, it would free a living object, and the program would crash. With the subtraction it needs only the counts and the references between containers. A reference it does not know shows itself as a rest in the count, so the object stays alive. In case of doubt it is safe."],
  ["t", "What are generations, and when is which one examined?", "Generations are groups by age. New containers are in generation 0. If 2,000 more were created than freed, this is examined, and the survivors move to generation 1. After more than ten such runs generation 1 is examined too, and its survivors move to generation 2. For the oldest there is another condition: the newcomers must be more than a quarter of the long-lived ones, so that the total effort stays in proportion. The reason for all this is the observation that most objects die young."],
  ["t", "How do you find and fix a memory leak that has to do with cycles?", "First check whether it is the cycles: does `gc.collect()` return a large number and does memory fall? If so, the objects were unreachable and only waited; then I look which classes are involved, for example with `gc.set_debug(gc.DEBUG_SAVEALL)` in a test, and make the way back weak. If it returns little, the objects are reachable. Then I count the instances by type with `gc.get_objects()`, take one of them and follow `gc.get_referrers` to the table or cache that holds it. That one gets a limit or a cleaning step."],
  ["t", "What is wrong with `__del__` for releasing resources, and what do you use instead?", "The time is not defined. Without a cycle it runs at once in CPython, in a cycle only with the collector, on PyPy always later, and at the end of the program perhaps never. Exceptions in it are only printed, and it can run in any thread, even while a lock is held. So I give the class `close()` and make it a context manager, so that `with` closes it in every case. As a safety net I use `weakref.finalize`, or a `__del__` that only warns that `close` was forgotten, as files do with ResourceWarning."],
  ["t", "When would you switch the garbage collector off or change its thresholds?", "For a phase in which many containers are created and none die in cycles, for example when loading a large file: `gc.disable()`, load, `gc.enable()` in a finally block. This can save half of the time. For a service with strict response times I would first call `gc.freeze()` after the start and then perhaps raise the first threshold, and measure the pauses with `gc.callbacks`. I switch it off permanently only if tests show that no cycles arise, or if the workers are restarted regularly."],
  ["t", "What does `gc.freeze()` do for a web server with prefork?", "The parent loads the application and then forks its workers. All share the pages of memory until someone writes. The collector stores its working copy of the counts in the head of each container, so its first full run in a worker writes to nearly all pages, and they are copied. With `gc.freeze()` before the fork, all present objects go into a permanent generation that is not examined. Together with immortal objects, whose counts do not change, much more memory stays shared. Best order: disable, load, freeze, fork, enable in the child."],
  ["t", "Can Python programs have memory leaks although there is a garbage collector?", "Yes. The collector frees only what cannot be reached. The typical leak is a reference that somebody forgot: a global dict that only grows, an `lru_cache` without a limit, callbacks or signal handlers that are never removed, stored exceptions with their frames, a closure that holds a large object. In addition there are leaks in C extensions, which Python cannot see. The way to the reason is `tracemalloc` for the place of creation and `gc.get_referrers` for the holder. Limits for all caches are the best prevention."],
  ["t", "What changed in the garbage collector between Python 3.13 and 3.15?", "3.13 has three generations. 3.14.0 replaced them by an incremental collector with a young and an old generation, which examined the old one in slices to shorten the pauses. In practice the memory use of some programs rose too much, so 3.14.5 went back to the collector of 3.13, and 3.15 uses it as well. 3.15 adds `duration` and `candidates` to the statistics and callbacks. So for measurements the exact patch version of 3.14 matters."],
  ["t", "When is a weak reference the right tool, and when is it not?", "It is right when an object should be known but not kept alive: the way back from child to parent, caches with `WeakValueDictionary`, additional data with `WeakKeyDictionary`, listeners in a `WeakSet`. Then no cycle arises, and the objects die by their count. It is wrong if the holder really needs the object: then it can disappear at any time, and each access has to handle None. Also not all types can be weakly referenced, for example int, str, tuple, list and dict, and bound methods need `WeakMethod`."],
  ["c", "The collector in small", "Write `garbage(refs, group)`. `refs` maps each name to the list of names it refers to; it may contain names that do not belong to the group (roots). `group` is a list of the containers that are examined. Return the sorted list of the names in the group that are garbage. Use the way of CPython: counts, minus references from inside, then pass on life. A name may refer to the same target several times.", `def garbage(refs, group):
    held = {t for targets in refs.values() for t in targets}
    return sorted(n for n in group if n not in held)`, `r = {"root": ["a"], "a": ["b"], "b": ["a"], "c": ["d"], "d": ["c", "c"], "e": []}
assert garbage(r, ["a", "b", "c", "d", "e"]) == ["c", "d", "e"]
assert garbage({"a": ["b"], "b": ["a"]}, ["a", "b"]) == ["a", "b"]
assert garbage({"x": ["c"], "a": ["b"], "b": ["a"], "c": ["a"]}, ["a", "b", "c"]) == [], "life is passed on"
assert garbage({"a": ["b", "out"], "b": [], "out": ["b"]}, ["a", "b"]) == ["a"]
assert garbage({}, []) == []`, `def garbage(refs, group):
    members = set(group)
    rest = dict.fromkeys(group, 0)
    for source, targets in refs.items():
        for t in targets:
            if t in members:
                rest[t] += 1
    for source in group:
        for t in refs.get(source, ()):
            if t in members:
                rest[t] -= 1
    alive, todo = set(), [n for n in group if rest[n] > 0]
    while todo:
        n = todo.pop()
        if n not in alive:
            alive.add(n)
            todo.extend(t for t in refs.get(n, ()) if t in members)
    return sorted(members - alive)`],
  ["c", "A tree without cycles", "Write `class Node` with `Node(name, parent=None)`, `children` (a list) and the property `parent`. A new node is appended to the children of its parent. The way to the parent must not keep it alive: if the last reference to the root is deleted, the root has to disappear at once, without the garbage collector, and `child.parent` is then `None`. `node.path()` returns the names from the root to the node, joined with `/`.", `class Node:
    def __init__(self, name, parent=None):
        self.name, self.parent, self.children = name, parent, []
        if parent:
            parent.children.append(self)

    def path(self):
        return self.name if self.parent is None else self.parent.path() + "/" + self.name`, `import gc, weakref
gc.disable()
try:
    root = Node("root")
    a = Node("a", root)
    b = Node("b", a)
    assert root.children == [a] and a.children == [b]
    assert b.parent is a and a.parent is root and root.parent is None
    assert b.path() == "root/a/b"
    w = weakref.ref(root)
    del root
    assert w() is None, "the root is still alive: there is a cycle"
    assert a.parent is None and b.path() == "a/b"
finally:
    gc.enable()`, `import weakref

class Node:
    def __init__(self, name, parent=None):
        self.name, self.children = name, []
        self._parent = None if parent is None else weakref.ref(parent)
        if parent is not None:
            parent.children.append(self)

    @property
    def parent(self):
        return None if self._parent is None else self._parent()

    def path(self):
        names, node = [], self
        while node is not None:
            names.append(node.name)
            node = node.parent
        return "/".join(reversed(names))`],
  ["c", "A pause for the collector", "Write the context manager `no_gc()`. Inside the block the garbage collector is off. After it the state is as before: if it was already off, it stays off, also after an exception. It must be possible to nest the blocks. With `no_gc(freeze=True)` all objects are frozen with `gc.freeze()` at the end of a block without an error, but not after an exception.", `import gc
from contextlib import contextmanager

@contextmanager
def no_gc(freeze=False):
    gc.disable()
    yield
    gc.enable()`, `import gc
gc.enable()
try:
    with no_gc():
        assert not gc.isenabled()
        with no_gc():
            pass
        assert not gc.isenabled(), "nested: still off"
    assert gc.isenabled()
    try:
        with no_gc(freeze=True):
            raise KeyError
    except KeyError:
        pass
    assert gc.isenabled(), "also after an exception"
    assert gc.get_freeze_count() == 0
    gc.disable()
    with no_gc():
        pass
    assert not gc.isenabled(), "it was off before"
    gc.enable()
    with no_gc(freeze=True):
        data = [[i] for i in range(1000)]
    assert gc.get_freeze_count() >= 1000 and gc.isenabled()
finally:
    gc.unfreeze()
    gc.enable()`, `import gc
from contextlib import contextmanager

@contextmanager
def no_gc(freeze=False):
    was_on = gc.isenabled()
    gc.disable()
    try:
        yield
        if freeze:
            gc.freeze()
    finally:
        if was_on:
            gc.enable()`],
],
/* == end gc-internals == */
/* == import-hooks == */
'import-hooks': [
  ["m", "What is the first step of `import prices`?", ["Reading `sys.path`","Compiling the file","Looking into `sys.modules`","Asking the finders"], 2, "If the module is there, only the name is bound."],
  ["m", "What does `find_spec` of a finder return if it does not know the name?", ["`None`","An ImportError","An empty module","`False`"], 0, "Then the next finder in `sys.meta_path` is asked. The error comes only if none knows it."],
  ["m", "Which task does the loader have?", ["To search the folders","To create the module and to execute its code in it","To keep `sys.modules` small","To bind the name in the importing file"], 1, "`create_module` may return None, `exec_module` fills the module."],
  ["m", "When is a new module entered into `sys.modules`?", ["After its code has run without errors","At the end of the program","When it is used for the first time","Before its code is executed"], 3, "So a circular import finds the half-finished module instead of loading for ever."],
  ["m", "What happens to the entry if the code of the module raises an exception?", ["It stays, and the next import returns the half-finished module","It is removed, and the next import tries again","It is set to `None`","The program ends"], 1, "The exception goes to the importing code."],
  ["m", "What is in `sys.path_hooks`?", ["The folders for modules","Functions that are called after each import","Functions that make a finder for an entry of `sys.path`","Paths of zip files"], 2, "For a folder you get a FileFinder, for a zip file a zipimporter."],
  ["m", "Your program writes `plugin.py` and imports it at once, and it is not found. What helps?", ["`importlib.invalidate_caches()`","`gc.collect()`","`importlib.reload(sys)`","`sys.path.clear()`"], 0, "The FileFinder remembers the contents of a folder and may not have noticed the new file."],
  ["m", "How do you check whether a package is installed without loading it?", ["`import x` in a `try`","`\"x\" in sys.modules`","`x in dir()`","`importlib.util.find_spec(\"x\") is not None`"], 3, "`sys.modules` shows only what has been loaded already."],
  ["m", "What does `importlib.reload(m)` not change?", ["The functions in `m`","Names that others fetched before with `from m import f`","The variables in `m`","The module’s dict"], 1, "They still point to the old objects. Existing instances keep their old class, too."],
  ["m", "What does Python 3.15 store at `lazy import pandas`?", ["The finished module","Nothing at all","A placeholder in the globals, which is replaced at the first use","An entry `None` in `sys.modules`"], 2, "Its type is `types.LazyImportType`."],
  ["m", "Where is `lazy import x` allowed?", ["Only at module level","Only in functions","Everywhere","Only in `__init__.py`"], 0, "In functions, classes and try blocks it is a SyntaxError."],
  ["m", "Which import must not be lazy?", ["One that is needed only for type hints","A heavy package for a rare command","`lazy import json`","A module that registers a plugin when it is imported"], 3, "If nobody uses its name, its code would never run."],
  ["m", "A lazily imported package is not installed. When do you notice it?", ["At the line with `lazy import`","When the name is used for the first time","At the end of the program","When compiling"], 1, "Not even a search takes place before. The original line is attached as the cause."],
  ["m", "What is `__lazy_modules__` good for?", ["It lists all loaded modules","It switches lazy imports off","3.15 treats the listed imports of this module as lazy, older versions ignore it","It is needed for `lazy from`"], 2, "So the same file also runs on 3.14, where `lazy import` would be a SyntaxError."],
  ["m", "A web server uses many heavy packages. What is sensible?", ["Load them normally at the start, so that no request has to pay for it","Make all imports lazy","Import in each function","Use `reload` for each request"], 0, "Lazy imports are ideal for short-lived tools that need only a part."],
  ["m", "How do you find out which imports make the start slow?", ["`python -m dis`","`sys.getsizeof(sys.modules)`","`python -m trace`","`python -X importtime`"], 3, "It shows for each module its own time and the total including everything below it."],
  ["m", "How can a test pretend that `pandas` is not installed?", ["`del pandas`","`sys.modules[\"pandas\"] = None`","`sys.path = []`","`importlib.reload(pandas)`"], 1, "The import then raises a ModuleNotFoundError. `monkeypatch.setitem` restores the state later."],
  ["m", "What is the main disadvantage of your own import hooks?", ["They are slow in every case","They work only on Linux","Editors, type checkers and colleagues do not see where the module comes from","They cannot load packages"], 2, "A normal function such as `load_settings(path)` is usually clearer."],
  ["m", "Why does pytest put its finder at the front of `sys.meta_path`?", ["It must get the test modules before the normal PathFinder, to rewrite their assertions","So that imports become quicker","Because the end of the list is reserved","To block foreign modules"], 0, "For files it does not want to rewrite it returns None."],
  ["m", "What does `import a.b.c` load?", ["Only `a.b.c`","`a.b.c` and `a`, but not `a.b`","All modules in the package `a`","`a`, then `a.b`, then `a.b.c`"], 3, "And in your file only the name `a` is bound."],
  ["o", `import sys
import json
first = json
import json
print(json is first, sys.modules["json"] is json)`, ["False True","True True","True False","False False"], 1, "The second import only finds the entry."],
  ["o", `import sys, types
m = types.ModuleType("shop_demo")
m.price = 5
sys.modules["shop_demo"] = m
import shop_demo
print(shop_demo.price)
del sys.modules["shop_demo"]`, ["ModuleNotFoundError","None","5","0"], 2, "What is in `sys.modules` is not searched for. No file is needed."],
  ["o", `import sys
sys.modules["json_x"] = None
try:
    import json_x
except ModuleNotFoundError as e:
    print("blocked", e.name)
del sys.modules["json_x"]`, ["blocked json_x","None","blocked None","KeyError"], 0, "`None` as an entry means: this import is forbidden."],
  ["o", `from importlib.util import find_spec
print(find_spec("no_such_module_x"), find_spec("json").name)`, ["ModuleNotFoundError","False json","None None","None json"], 3, "For a module at the top `find_spec` returns None if nobody knows it."],
  ["o", `import sys
class Spy:
    def find_spec(self, name, path, target=None):
        if name.startswith("shop_"):
            print("asked:", name, end=" ")
        return None
spy = Spy()
sys.meta_path.insert(0, spy)
try:
    import shop_x
except ModuleNotFoundError:
    print("not found")
sys.meta_path.remove(spy)`, ["not found","asked: shop_x not found","asked: shop_x","TypeError"], 1, "It returned None, so the others were asked as well, and none knew the name."],
  ["o", `import sys
import importlib.util
class L:
    def create_module(self, spec): return None
    def exec_module(self, module): module.x = module.__name__.upper()
class F:
    def find_spec(self, name, path, target=None):
        return importlib.util.spec_from_loader(name, L()) if name == "abc_demo" else None
f = F()
sys.meta_path.append(f)
import abc_demo
print(abc_demo.x)
sys.meta_path.remove(f); del sys.modules["abc_demo"]`, ["abc_demo","ModuleNotFoundError","ABC_DEMO","None"], 2, "The loader fills the module. There is no source text at all."],
  ["o", `import importlib, pathlib, sys, tempfile
d = pathlib.Path(tempfile.mkdtemp()); sys.path.insert(0, str(d))
(d / "mod_r.py").write_text("N = 1\\nOLD = 1")
import mod_r
from mod_r import N
(d / "mod_r.py").write_text("N = 200")
importlib.reload(mod_r)
print(mod_r.N, N, hasattr(mod_r, "OLD"))
sys.path.pop(0)`, ["200 1 True","200 200 True","200 1 False","1 1 True"], 0, "Same module, new execution. The fetched name stays old, and names that have gone stay as well."],
  ["o", `import pathlib, sys, tempfile
d = pathlib.Path(tempfile.mkdtemp()); sys.path.insert(0, str(d))
(d / "mod_bad.py").write_text("x = 1\\ny = 1 / 0")
try:
    import mod_bad
except ZeroDivisionError:
    print("error", "mod_bad" in sys.modules)
sys.path.pop(0)`, ["error True","ModuleNotFoundError","error None","error False"], 3, "A module that fails is taken out of the table again."],
  ["o", `import sys, types
lazy import colorsys
print("colorsys" in sys.modules, isinstance(globals()["colorsys"], types.LazyImportType), end=" ")
colorsys.rgb_to_hsv
print("colorsys" in sys.modules)`, ["True False True","False True True","False False True","False True False"], 1, "Up to the first use there is only a placeholder.", {"py":"3.15"}],
  ["o", `lazy import no_such_module_y
print("start", end=" ")
try:
    no_such_module_y.run()
except ModuleNotFoundError:
    print("later")`, ["ModuleNotFoundError","start","start later","start None"], 2, "The search begins only when the name is used.", {"py":"3.15"}],
  ["o", `try:
    compile("def f():\\n    lazy import json", "x", "exec")
    print("ok")
except SyntaxError as e:
    print(e.msg)`, ["lazy import not allowed inside functions","ok","invalid syntax","lazy import not allowed inside classes"], 0, "In functions a normal import is already late enough.", {"py":"3.15"}],
  ["o", `import importlib.machinery, importlib.util
spec = importlib.util.find_spec("json")
print(type(spec).__name__, spec.submodule_search_locations is not None, spec.parent)`, ["module True json","ModuleSpec True json","ModuleSpec False None","SourceFileLoader True json"], 1, "`json` is a package, so its spec has places to search for submodules."],
  ["t", "Describe what happens at `import shop.prices`, from the statement to the bound name.", "First the parent: is `shop` in `sys.modules`? If not, the finders in `sys.meta_path` are asked, and the first spec wins. A module is created from the spec, entered into `sys.modules`, and the loader executes `__init__.py`. Then the same follows for `shop.prices`, but the search uses `shop.__path__` instead of `sys.path`. After it has been loaded, the submodule is set as the attribute `prices` of `shop`. At the end the name `shop` is bound in the importing file, not `prices`. If an error occurs, the failed module is removed from the table."],
  ["t", "What are a finder, a loader and a spec?", "A finder answers where a module is. Its `find_spec(name, path, target)` returns a ModuleSpec or None. The spec is a description: name, loader, origin, whether it is a package and where its submodules are. The loader does the work: `create_module` may supply its own module object, `exec_module` fills it. The separation is useful because one can ask for a spec without loading anything, and because the same loader can be used by several finders. The default finders are for built-in, frozen and path modules."],
  ["t", "Why do circular imports sometimes fail and sometimes work?", "A module is entered into `sys.modules` before its code runs. If b is loaded from a and imports a again, it gets the half-finished module. `import a` works, as long as attributes of a are read only later, for example in functions. `from a import total` reads the name at once and fails if the line that defines it has not been reached. So order and form of the imports decide. The clean solution is to put what both need into a third module; an import in the function or a lazy import only hides the circle."],
  ["t", "How would you make modules from a database importable, and which risks do you see?", "I write a class with `find_spec`, which reacts only to names under a prefix such as `rules.` and returns None for others, and `exec_module`, which fetches the text, compiles it with a speaking file name and executes it in the module’s dict. It is appended to `sys.meta_path`. Risks: whoever can write to the table can execute code in the service, so rights, review and a log are needed; errors in a rule must not stop the program; changes need a way to take old modules out; and editors and type checkers do not know these modules."],
  ["t", "What does a lazy import do in Python 3.15, and what are the consequences?", "`lazy import x` stores a placeholder in the module’s globals and loads nothing. When the name is read for the first time, the interpreter performs the import and replaces the placeholder, so later accesses cost nothing extra. Consequences: the start gets quicker, unused modules are never loaded, imports only for hints are free. But errors appear only at the first use, side effects such as registering move or disappear, and the first use is slow. It is allowed only at module level and not in try blocks."],
  ["t", "Your command-line tool takes two seconds to start. How do you proceed?", "I measure with `python -X importtime` and sort by the total time. Usually a few packages make up most of it. Then I ask of each: is it needed at all? Is it brought in by an `__init__.py` that imports everything? If it is needed only in one command, I put the import into this function, or on 3.15 write `lazy import` at the top; for mixed versions there is `__lazy_modules__`. Then I add a test which checks that `--help` does not load pandas, for example by looking into `sys.modules` in a child process."],
  ["t", "Why is `importlib.reload` unsuitable for updating a running server?", "It executes the module’s code again in the same module object, but does not reach what others have already taken: functions from `from m import f`, classes of existing objects, registered handlers, running tasks and threads. So old and new code run side by side, and `isinstance` fails, because the class exists twice. Submodules are not reloaded, and removed names stay. A server should be replaced as a process: start a new one with the new code, move the traffic, and let the old one finish its requests."],
  ["t", "What is the difference between `sys.meta_path` and `sys.path_hooks`?", "`sys.meta_path` contains finders that are asked for every import that is not in the cache. They can invent modules without any path. One of them, the PathFinder, goes through `sys.path`, and for each entry it needs a finder for this kind of place. The functions in `sys.path_hooks` supply it: for a folder a FileFinder, for a zip file a zipimporter. So a hook in `meta_path` reacts to names, one in `path_hooks` to a new kind of path entry, such as an address or an archive."],
  ["t", "How do you handle an optional dependency properly?", "In the module I need a clear decision at one place. The classic way is `try: import pandas except ImportError: pandas = None`, and in the function an error that names the extra package: “install shop[excel]”. If loading is expensive, I ask `importlib.util.find_spec(\"pandas\")` and import only in the function, or lazily from 3.15 on. In `pyproject.toml` it is listed as an extra. The tests run once with and once without it; for the second case `sys.modules[\"pandas\"] = None` is enough. ImportErrors inside pandas itself must not be hidden."],
  ["t", "Is an import inside a function bad style? Give reasons for and against.", "The normal place is the top of the file: dependencies can be seen, errors come at the start, and linters check it. Inside a function it is right for a few reasons: a heavy package that only one command needs, an optional dependency, or a circle that cannot be removed today. The cost is small, since after the first time it is only a lookup in `sys.modules`. The disadvantages are late errors and hidden dependencies. Since 3.15 `lazy import` at the top combines the two: visible, but loaded late."],
  ["c", "Modules from a dict", "Write `class DictFinder` with `DictFinder(sources)`, where `sources` maps full names to source texts, for example `{\"shop9\": \"\", \"shop9.vat\": \"RATE = 19\"}`. A name is a package if other names begin with it and a dot. After `sys.meta_path.append(finder)` all of them can be imported, relative imports included. For foreign names the finder must return `None`. In tracebacks the file name is `<dict:shop9.vat>`, and it is also the `origin` of the spec.", `class DictFinder:
    def __init__(self, sources):
        self.sources = sources

    def find_spec(self, name, path, target=None):
        return None`, `import sys, traceback
f = DictFinder({"shop9": "TOP = 1", "shop9.vat": "RATE = 19", "shop9.calc": "from .vat import RATE\\nfrom . import TOP\\ndef gross(n): return n * (100 + RATE) / 100",
                "shop9.bad": "\\n1 / 0"})
assert f.find_spec("json", None) is None
sys.meta_path.append(f)
try:
    from shop9.calc import gross
    assert gross(100) == 119
    import shop9
    assert shop9.TOP == 1 and shop9.vat.RATE == 19
    assert shop9.vat.__spec__.origin == "<dict:shop9.vat>"
    assert shop9.__spec__.submodule_search_locations is not None and shop9.vat.__spec__.submodule_search_locations is None
    try:
        import shop9.bad
    except ZeroDivisionError as e:
        last = traceback.extract_tb(e.__traceback__)[-1]
        assert (last.filename, last.lineno) == ("<dict:shop9.bad>", 2)
    try:
        import shop9.nothing
    except ModuleNotFoundError:
        pass
    else:
        raise AssertionError("ModuleNotFoundError expected")
finally:
    sys.meta_path.remove(f)
    for n in [n for n in sys.modules if n.split(".")[0] == "shop9"]:
        del sys.modules[n]`, `import importlib.util

class DictFinder:
    def __init__(self, sources):
        self.sources = sources

    def find_spec(self, name, path, target=None):
        if name not in self.sources:
            return None
        package = any(other.startswith(name + ".") for other in self.sources)
        return importlib.util.spec_from_loader(name, self, origin=f"<dict:{name}>", is_package=package)

    def create_module(self, spec):
        return None

    def exec_module(self, module):
        name = module.__spec__.name
        exec(compile(self.sources[name], f"<dict:{name}>", "exec"), module.__dict__)`],
  ["c", "Missing on purpose", "Write the context manager `without(*names)`. Inside the block each of these modules cannot be imported: `import name` raises `ModuleNotFoundError`, also if it was loaded before, and the same is true for its submodules. After the block `sys.modules` is exactly as before for these names, with the same module objects, also after an exception.", `import sys
from contextlib import contextmanager

@contextmanager
def without(*names):
    for n in names:
        sys.modules[n] = None
    yield
    for n in names:
        del sys.modules[n]`, `import sys
import json, json.decoder
import colorsys
del sys.modules["colorsys"]
old, old_sub = sys.modules["json"], sys.modules["json.decoder"]
def fails(code):
    try:
        exec(code, {})
    except ModuleNotFoundError:
        return True
    return False
with without("json", "colorsys"):
    assert fails("import json") and fails("from json import dumps")
    assert fails("import json.decoder"), "submodules, too"
    assert fails("import colorsys")
    assert not fails("import math")
assert sys.modules["json"] is old and sys.modules["json.decoder"] is old_sub
assert "colorsys" not in sys.modules
try:
    with without("json"):
        raise KeyError
except KeyError:
    pass
assert sys.modules["json"] is old
import json
assert json is old`, `import sys
from contextlib import contextmanager

@contextmanager
def without(*names):
    def belongs(module):
        return any(module == n or module.startswith(n + ".") for n in names)
    saved = {m: sys.modules.pop(m) for m in list(sys.modules) if belongs(m)}
    for n in names:
        sys.modules[n] = None
    try:
        yield
    finally:
        for m in [m for m in sys.modules if belongs(m)]:
            del sys.modules[m]
        sys.modules.update(saved)`],
  ["c", "Your own lazy module", "Write `class Lazy` for versions before 3.15. `np = Lazy(\"some.module\")` loads nothing. The first access to an attribute, such as `np.sqrt`, imports the module and returns its attribute; later accesses use the same module. `repr(np)` is `<lazy some.module>` before and `<loaded some.module>` after loading and never triggers the import. An attribute that does not exist raises `AttributeError`, a missing module `ModuleNotFoundError` at the first access.", `import importlib

class Lazy:
    def __init__(self, name):
        self._module = importlib.import_module(name)

    def __getattr__(self, attr):
        return getattr(self._module, attr)`, `import sys
sys.modules.pop("colorsys", None)
c = Lazy("colorsys")
assert "colorsys" not in sys.modules, "nothing may be loaded yet"
assert repr(c) == "<lazy colorsys>" and "colorsys" not in sys.modules
assert c.rgb_to_hsv(0, 0, 0) == (0.0, 0.0, 0)
assert "colorsys" in sys.modules and repr(c) == "<loaded colorsys>"
assert c.rgb_to_hsv is sys.modules["colorsys"].rgb_to_hsv
try:
    c.nothing
except AttributeError:
    pass
else:
    raise AssertionError("AttributeError expected")
import os.path
assert Lazy("os.path").join is os.path.join, "the submodule, not the package"
bad = Lazy("no_such_module_z")
try:
    bad.x
except ModuleNotFoundError:
    pass
else:
    raise AssertionError("ModuleNotFoundError expected")`, `import importlib

class Lazy:
    def __init__(self, name):
        self._name, self._module = name, None

    def __getattr__(self, attr):
        if attr.startswith("__"):
            raise AttributeError(attr)
        if self._module is None:
            self._module = importlib.import_module(self._name)
        return getattr(self._module, attr)

    def __repr__(self):
        return f"<{'lazy' if self._module is None else 'loaded'} {self._name}>"`],
],
/* == end import-hooks == */
/* == ast-tools == */
'ast-tools': [
  ["m", "What does `ast.parse(source)` return?", ["A code object","A list of tokens","A tree of nodes with the structure of the program","The formatted source text"], 2, "The root is a `Module`, and its `body` holds the statements."],
  ["m", "What is not contained in the tree?", ["Comments","Names of functions","Line numbers","Default values of parameters"], 0, "Brackets, quotation marks and blank lines are missing as well. Only the meaning is kept."],
  ["m", "Which node belongs to `clock.utcnow()`?", ["A `Name` with the id \"clock.utcnow\"","A `Call` whose `func` is an `Attribute` with attr \"utcnow\"","An `Attribute` with a `Call` in `attr`","An `Assign`"], 1, "The left side of the dot is in `func.value`, here `Name(id=\"clock\")`."],
  ["m", "You write `visit_ClassDef` and suddenly methods are no longer found. Why?", ["Methods are not in the tree","Classes have to be visited last","`ast.walk` is missing","Your method does not call `self.generic_visit(node)`, so the children are left out"], 3, "Your own method replaces the default, which goes on to the children."],
  ["m", "Your rule for functions does not see `async def`. Why?", ["Coroutines have no body","They have their own class, `AsyncFunctionDef`","`ast` cannot parse them","They are of the type `Call`"], 1, "Often one line is enough: `visit_AsyncFunctionDef = visit_FunctionDef`."],
  ["m", "What happens if a method of a `NodeTransformer` returns `None`?", ["The node stays as it was","An error is raised","The node is removed from the tree","The node becomes the constant None"], 2, "So do not forget `return node` at the end of your method."],
  ["m", "Why do you need `ast.fix_missing_locations`?", ["New nodes have no line numbers, and the compiler needs them","It repairs syntax errors","It restores comments","It sorts the statements"], 0, "It gives the position of the parent to nodes without one."],
  ["m", "A codemod writes `ast.unparse(tree)` back into 1,200 files. What is the problem?", ["The code does something else","It is not valid Python","It works only for one file","Comments and formatting are lost, so the diff is huge"], 3, "Use positions to change only the text that has to change, or LibCST."],
  ["m", "Why are text replacements made from back to front?", ["Because the tree is built in this way","So that the positions of the places further in front stay correct","To keep the comments","It is quicker"], 1, "A replacement of a different length moves everything behind it."],
  ["m", "What does `col_offset` count?", ["Characters from 1","Tokens","Bytes in UTF-8, from 0","Spaces at the beginning"], 2, "With umlauts in the line the number differs from the index in the string."],
  ["m", "What is `ast.literal_eval` made for?", ["Reading Python literals such as numbers, strings, lists and dicts without executing code","Executing any expression safely","Compiling a tree","Reading JSON"], 0, "Names and calls raise a ValueError. Very large or deep input is still a danger."],
  ["m", "How do you build a safe calculator for rules written by customers?", ["`eval` with an empty `__builtins__`","`eval` after searching for the word `import`","`exec` in a thread","Go through the tree and calculate only listed kinds of nodes and operators"], 3, "With a list of forbidden things you always forget one."],
  ["m", "How does pytest produce its detailed assert messages?", ["It reads the source text after the error","It changes the syntax tree of the test modules before they are compiled","It uses a different `assert` function","It runs each test twice"], 1, "An import hook rewrites each `assert` so that the values are stored."],
  ["m", "With which Python version should a linter based on `ast` run?", ["With the oldest one that the code supports","It does not matter","With one that is at least as new as the syntax in the code","With PyPy"], 2, "An older parser raises a SyntaxError for new syntax."],
  ["m", "What does the tree not tell you about `x.utcnow()`?", ["The type of `x`","That it is a call","The line","The name of the attribute"], 0, "That needs a type checker or conclusions from imports and assignments."],
  ["m", "When is a decorator better than changing the tree?", ["Never","When the source is missing","When there are comments","Nearly always, if you only want to do something before or after a function"], 3, "It is ordinary code that everybody can read and debug."],
  ["m", "Which node type has `\"text\"` in Python 3.14?", ["`ast.Str`","`ast.Constant`","`ast.Text`","`ast.Name`"], 1, "`Str`, `Num` and `NameConstant` were removed in 3.14. Check `node.value` with isinstance."],
  ["m", "What is the order from source to execution?", ["Tree, tokens, bytecode","Tokens, bytecode, tree","Tokens, tree, symbol table, bytecode","Bytecode, tree, tokens"], 2, "With `ast` you step in after the parser and before the compiler."],
  ["m", "What does `ast.Name(\"x\", ast.Store())` mean compared with `ast.Load()`?", ["The name is assigned to, not read","The name is global","The name is stored on disk","The name is deleted"], 0, "The field `ctx` shows how a name is used. In `x = y`, x is Store and y is Load."],
  ["m", "You need a well-known rule, for example “no bare except”. What do you do first?", ["Write a NodeVisitor","Write a regular expression","Write a plugin for the editor","Look whether Ruff or Pylint already has it"], 3, "Your own rules are worth it for things that only your company knows."],
  ["o", `import ast
tree = ast.parse("x = 1\\nprint(x)")
print([type(n).__name__ for n in tree.body])`, ["['Assign', 'Call']","['Assign', 'Expr']","['Name', 'Call']","['Module', 'Assign', 'Expr']"], 1, "An expression that stands alone as a statement is wrapped in `Expr`."],
  ["o", `import ast
a = ast.dump(ast.parse("(a + b)"))
b = ast.dump(ast.parse("a+b  # sum"))
print(a == b)`, ["False","SyntaxError","True","None"], 2, "Brackets, spaces and comments do not belong to the abstract tree."],
  ["o", `import ast
node = ast.parse("1 + 2 * 3", mode="eval").body
print(type(node.op).__name__, type(node.right.op).__name__)`, ["Add Mult","Mult Add","Add Add","Mult Mult"], 0, "What is calculated last is on top. The multiplication lies below, on the right."],
  ["o", `import ast
class V(ast.NodeVisitor):
    def __init__(self): self.calls = 0
    def visit_Call(self, node):
        self.calls += 1
v = V()
v.visit(ast.parse("f(g(1), h(2))"))
print(v.calls)`, ["3","2","0","1"], 3, "Without `generic_visit` the walk ends at the outer call, and g and h are not seen."],
  ["o", `import ast
class T(ast.NodeTransformer):
    def visit_Constant(self, node):
        return ast.Constant(node.value + 1)
print(ast.unparse(T().visit(ast.parse("f(1, [2, 3])"))))`, ["f(1, [2, 3])","f(2, [2, 3])","f(2, [3, 4])","[2, 3, 4]"], 2, "The transformer visits all children, also those in the list."],
  ["o", `import ast
class T(ast.NodeTransformer):
    def visit_Expr(self, node):
        self.generic_visit(node)
tree = T().visit(ast.parse("x = 1\\nprint(x)\\ny = 2"))
print(ast.unparse(tree).replace("\\n", "; "))`, ["x = 1; y = 2","x = 1; print(x); y = 2","x = 1","None"], 0, "The method returns nothing, so None: the statement with print is deleted."],
  ["o", `import ast
try:
    print(ast.literal_eval("len([1, 2])"))
except ValueError:
    print("ValueError")`, ["2","ValueError","len([1, 2])","[1, 2]"], 1, "Only literals are allowed. A call is not executed."],
  ["o", `import ast
source = "ü = f(1)"
call = ast.parse(source).body[0].value
print(source.index("f"), call.col_offset)`, ["4 4","5 4","4 3","4 5"], 3, "The ü has two bytes in UTF-8, and the column counts bytes."],
  ["o", `import ast
source = "total = max(1,\\n   2)  # best"
node = ast.parse(source).body[0].value
print(node.lineno, node.end_lineno, ast.get_source_segment(source, node.args[1]))`, ["1 1 2","1 2 2","0 1 2","1 2 1"], 1, "Lines count from 1. The call begins in line 1 and ends in line 2."],
  ["o", `import ast
tree = ast.parse("def a():\\n    def b(): pass\\nasync def c(): pass")
print(sorted(n.name for n in ast.walk(tree) if isinstance(n, ast.FunctionDef)))`, ["['a', 'b', 'c']","['a']","['a', 'b']","['a', 'c']"], 2, "`walk` also finds nested functions, but `async def` is an AsyncFunctionDef."],
  ["o", `import ast
tree = ast.parse("a = b", mode="exec")
s = tree.body[0]
print(type(s.targets[0].ctx).__name__, type(s.value.ctx).__name__)`, ["Store Load","Load Store","Store Store","Load Load"], 0, "The left name is written, the right one is read."],
  ["o", `import ast
tree = ast.parse("x + 1", mode="eval")
tree.body.right = ast.Constant(10)
ast.fix_missing_locations(tree)
print(eval(compile(tree, "demo", "eval"), {"x": 5}))`, ["6","TypeError","5","15"], 3, "A changed tree can be compiled and executed."],
  ["t", "What is an abstract syntax tree, and what does Python use it for?", "It is the structure of a program as a tree of nodes: a call has a function and arguments, an assignment has targets and a value. The parser builds it from the tokens, and the compiler makes bytecode from it. It is abstract because it leaves out what has no meaning: comments, spaces, superfluous brackets. With the module `ast` my own programs can use it as well: linters look at it, pytest changes assertions in it, tools generate code from it. Each node knows its position in the source."],
  ["t", "Why is a regular expression a poor tool for analysing Python code?", "Because a regular expression sees only characters. It cannot tell a call from the same text in a comment or a string, it has problems with nesting, with calls over several lines and with other names after `import … as`. Each correction makes the pattern longer, and it still stays unsafe. The tree has solved these questions already, since it comes from the real parser. For a quick look at a few files, where I read every hit myself, a search with a pattern is still fine."],
  ["t", "Explain `NodeVisitor` and its most frequent mistake.", "`visit(node)` looks at the class of the node and calls a method such as `visit_Call`, if I have written one, otherwise `generic_visit`, which visits all children. So I write methods only for the nodes that interest me, and can keep a state, for example a stack with the names of the surrounding functions. The most frequent mistake is to forget `self.generic_visit(node)` in my own method: then nothing below this node is visited, and nested calls are missing. A test with nested code finds this at once."],
  ["t", "How would you rename a function in 1,000 files without damaging anything?", "I parse each file and collect the positions of the real uses: imports of the name, also with `as`, and the calls and references that go back to it. Then I replace the text at these byte positions from back to front, so comments and format stay. Strings and dynamic uses such as `getattr` I only list. The old function stays for a while as a deprecated alias. Before and after I run the tests, let the formatter run, and put the script into the pull request. LibCST or a tool of the IDE can do the same."],
  ["t", "What is the difference between `ast` and LibCST?", "`ast` is an abstract tree: it holds the meaning, not comments, blank lines or kinds of quotation marks. It is in the standard library, quick, and ideal for looking and for compiling. LibCST has a concrete tree: each space and each comment belongs to a node, so that the unchanged tree gives exactly the same text again. For this it is slower, a separate package and more laborious to use. So: rules and analysis with `ast`, changes to many files with LibCST, or with `ast` plus replacements at positions."],
  ["t", "A customer may enter formulas such as `price * 0.9 + 2`. How do you evaluate them safely?", "Not with `eval`, not even with empty builtins, because there are ways out through attributes. I parse the text with `mode=\"eval\"` after a check of its length, and walk through the tree with a function that knows only a few nodes: numbers as Constant, names from a fixed dict, BinOp and UnaryOp with listed operators, perhaps calls of listed functions. Everything else raises an error with a clear message. Power and very large numbers get a limit, and so does the depth. The parsed tree can be stored."],
  ["t", "How does pytest manage to show the values in a simple `assert`?", "Pytest installs an import hook. When a test module is loaded, it reads the source, builds the tree and replaces each `assert` by several statements: the parts of the expression are stored in temporary variables, the condition is checked, and if it fails, a message with all values is built. Then the tree is compiled and the result cached as a `.pyc`. Modules that are not rewritten, for example helpers, show only the plain error, unless you call `pytest.register_assert_rewrite` for them."],
  ["t", "Which rule for your own project would you write with `ast`, and how would you run it?", "A good example is a border in the architecture: only the package `billing` may import the module with the payment tables, or each endpoint function must have a decorator for permissions. Generic linters do not know such rules. I write a visitor of 30 lines and call it in a pytest test for all files of the project. The message contains file, line and the reason, and there is a way to allow an exception with a comment. So it runs locally and in CI without another tool."],
  ["t", "What do you have to look out for if a tool based on `ast` should work with several Python versions?", "The tree depends on the version that runs the tool: new syntax can be read only by a parser that is new enough, so I run it with the newest version. Classes change: `Num` and `Str` have gone, `Constant` has taken their place; new nodes such as `Match`, `TypeAlias` or `TemplateStr` come. A visitor should pass unknown nodes on to `generic_visit`. Since 3.15 constructors raise an error if fields are missing, so I create nodes completely or from text with `ast.parse`. Tests run in all versions."],
  ["t", "When would you use code generation or changes to the tree, and when not?", "When the same mechanical code would otherwise be written in hundreds of places and a decorator, a metaclass or an ordinary function cannot do it, for example test tools, compilers for a subset of Python, or a one-time change of a large code base. Not for normal program logic: changed code no longer agrees with what is in the file, debugging becomes harder, and new colleagues do not expect it. If it must be, I keep the positions, write the generated code to a file that can be read, and test it like any other code."],
  ["c", "Find the prints", "Write `find_prints(source)`. It returns a list of pairs `(line, function)` for each call of the name `print`, in the order of the lines. `function` is the name of the innermost surrounding function, also for `async def`, or `None` at module level. Lambdas and classes do not count as functions. `obj.print()` is not a hit.", `import ast

def find_prints(source):
    return [(n.lineno, None) for n in ast.walk(ast.parse(source)) if isinstance(n, ast.Call)]`, `code = '''print(1)
def a():
    x = "print(2)"
    def b():
        return print(3)
    obj.print(4)
    print(print(5))
class C:
    async def m(self):
        print(6)
'''
assert find_prints(code) == [(1, None), (5, "b"), (7, "a"), (7, "a"), (10, "m")]
assert find_prints("x = 1") == []
assert find_prints("f = lambda: print(1)") == [(1, None)]`, `import ast

class _Prints(ast.NodeVisitor):
    def __init__(self):
        self.stack, self.found = [None], []

    def visit_FunctionDef(self, node):
        self.stack.append(node.name)
        self.generic_visit(node)
        self.stack.pop()

    visit_AsyncFunctionDef = visit_FunctionDef

    def visit_Call(self, node):
        if isinstance(node.func, ast.Name) and node.func.id == "print":
            self.found.append((node.lineno, self.stack[-1]))
        self.generic_visit(node)

def find_prints(source):
    v = _Prints()
    v.visit(ast.parse(source))
    return sorted(v.found, key=lambda x: x[0])`],
  ["c", "A safe calculator", "Write `calc(text, names)`. Allowed are numbers (int, float), names from the dict `names`, brackets, `+ - * /` and the signs `+x` and `-x`. Everything else, including a syntax error, an unknown name, `True`, strings, `**` and calls, raises `ValueError`. A division by zero may raise `ZeroDivisionError`. Do not use `eval` or `exec`.", `def calc(text, names):
    return eval(text, {"__builtins__": {}}, names)`, `assert calc("price * 0.5 + 2", {"price": 10}) == 7.0
assert calc("-(a - 3) * +2", {"a": 1}) == 4
assert calc("7 / 2", {}) == 3.5
for bad in ("__import__('os')", "().__class__", "2 ** 9", "b + 1", "'a' * 3", "True + 1", "1 +", "[1][0]", "a if a else 1", "", "1 < 2", "a := 3"):
    try:
        calc(bad, {"a": 1})
    except ValueError:
        pass
    else:
        raise AssertionError(f"{bad!r} must raise ValueError")`, `import ast
import operator

_BINARY = {ast.Add: operator.add, ast.Sub: operator.sub, ast.Mult: operator.mul, ast.Div: operator.truediv}
_UNARY = {ast.UAdd: operator.pos, ast.USub: operator.neg}

def calc(text, names):
    def value(node):
        match node:
            case ast.Constant(value=v) if type(v) in (int, float):
                return v
            case ast.Name(id=name) if name in names:
                return names[name]
            case ast.BinOp(left=a, op=op, right=b) if type(op) in _BINARY:
                return _BINARY[type(op)](value(a), value(b))
            case ast.UnaryOp(op=op, operand=a) if type(op) in _UNARY:
                return _UNARY[type(op)](value(a))
        raise ValueError(f"not allowed: {type(node).__name__}")
    try:
        tree = ast.parse(text, mode="eval")
    except SyntaxError as e:
        raise ValueError(f"no valid formula: {e.msg}") from None
    return value(tree.body)`],
  ["c", "A codemod that keeps comments", "Write `rename_call(source, old, new)`. All calls `old(…)`, in which `old` is a plain name, get the name `new`. Everything else in the text must stay exactly as it is: comments, spaces, strings, attributes such as `x.old()`, and other uses of the name. Umlauts may stand in front of a call in the same line.", `def rename_call(source, old, new):
    return source.replace(old + "(", new + "(")`, `src = '''# get(1) stays
a = get( 1,  2 )   # comment
t = "get(3)"; ü = get(get(4)); x.get(5)
f = get
budget(6)
'''
want = '''# get(1) stays
a = fetch_all( 1,  2 )   # comment
t = "get(3)"; ü = fetch_all(fetch_all(4)); x.get(5)
f = get
budget(6)
'''
assert rename_call(src, "get", "fetch_all") == want
assert rename_call("x = 1", "get", "g") == "x = 1"
assert rename_call("get\\\\\\n(1)", "get", "g") == "g\\\\\\n(1)"`, `import ast

def rename_call(source, old, new):
    data = source.encode()
    starts = [0]
    for line in data.splitlines(keepends=True):
        starts.append(starts[-1] + len(line))
    places = [starts[n.func.lineno - 1] + n.func.col_offset
              for n in ast.walk(ast.parse(source))
              if isinstance(n, ast.Call) and isinstance(n.func, ast.Name) and n.func.id == old]
    for at in sorted(places, reverse=True):
        data = data[:at] + new.encode() + data[at + len(old.encode()):]
    return data.decode()`],
],
/* == end ast-tools == */
/* == eval-loop-frames == */
'eval-loop-frames': [
  ["m", "What does a code object contain?", ["The values of the local variables","Instructions, constants, names and tables for lines and exceptions","The globals of the module","The machine code of the function"], 1, "It is the fixed plan. Values belong to the frame, globals to the function object."],
  ["m", "Ten calls of the same function run at the same time (recursion). What exists?", ["Ten code objects and ten frames","One code object and one frame","One code object and ten frames","Ten function objects"], 2, "Each execution has its own locals and its own position."],
  ["m", "What does `BINARY_OP` do on the value stack?", ["It takes two addresses away and puts the address of the result there","It adds two registers","It copies both objects","It takes one away and puts two there"], 0, "Only addresses are moved. The result is usually a new object."],
  ["m", "Where are the local variables of a normal function?", ["In a dict on the heap","In the code object","On the C stack","In numbered places of the frame"], 3, "`LOAD_FAST 1` takes place number 1. `locals()` builds a dict only on request."],
  ["m", "What did Python 3.11 change about calls from Python to Python?", ["Each call starts a new thread","The loop goes on with a new frame instead of calling itself as a C function","Arguments are copied","Recursion has no limit any more"], 1, "So the C stack does not grow, and calls became quicker."],
  ["m", "Why does a limit for recursion still exist?", ["The data stack holds only 1,000 frames","It is needed by the garbage collector","As a brake, so that endless recursion ends with a clear error instead of filling the memory","Because of the GIL"], 2, "It is a counter that you may raise with `sys.setrecursionlimit`."],
  ["m", "Which recursion still uses the C stack at each level?", ["One that goes through `max(…, key=…)` in each step","A pure Python function that calls itself","Two Python functions that call each other","A Python function with a decorator written in Python"], 0, "The built-in function is C code. It has to call the evaluation loop again."],
  ["m", "What does Python 3.14 do when the C stack is nearly full?", ["The process ends without a message","It moves the frames to the heap","It raises a MemoryError","It raises a RecursionError “Stack overflow (used … kB)”"], 3, "It measures the real use. The value of `setrecursionlimit` does not matter for this."],
  ["m", "When does the interpreter look at the “eval breaker” flag?", ["After every instruction","At the start of a function and at the jump back in a loop","Only when a function returns","Every 5 milliseconds, by an interrupt"], 1, "There it gives up the GIL, handles signals or starts the garbage collector."],
  ["m", "You press Ctrl+C during a long call into a C function. Why does nothing happen?", ["Signals are switched off","The C function has locked the keyboard","The signal only sets a flag, and the loop looks at it when the C function has returned","The GIL is free at that moment"], 2, "The handler in Python runs between instructions, in the main thread."],
  ["m", "When is a frame object that you can see in Python created?", ["Only on request, for example by `sys._getframe()` or a traceback","At every call","At import","Never, frames are invisible"], 0, "The inner frames are slim C structures. This made calls cheaper."],
  ["m", "Why can a stored exception hold a lot of memory?", ["Exceptions are never freed","The message contains the data","It copies all objects","Its traceback refers to frames, and these keep all local variables"], 3, "Store `TracebackException` or the text, or cut it with `with_traceback(None)`."],
  ["m", "Where does the frame of a generator live?", ["On the C stack","In the generator object, on the heap","In a thread of its own","In the code object"], 1, "It has to outlive the call. `next` hangs it into the chain of frames."],
  ["m", "What happens at a `yield`?", ["The frame is copied","A new thread goes on","Value and control go to the caller, position and locals stay in the frame","The locals are deleted"], 2, "The next `next()` goes on right behind it."],
  ["m", "What does “zero-cost exceptions” mean?", ["A `try` costs practically nothing as long as nothing is raised","Raising an exception is free","Exceptions need no memory","`finally` is left out"], 0, "The handlers stand in a table, which is read only when an exception occurs."],
  ["m", "What does `co_stacksize` say?", ["How deep the recursion may go","How many bytes the code has","How many local variables there are","How many values can lie on the value stack at most"], 3, "The compiler calculates it, so the size of a frame is known in advance."],
  ["m", "Why is a local name read more quickly than a global one?", ["Local objects are smaller","It is an access by number instead of a lookup in one or two dicts","Global names are locked","Local variables are in registers"], 1, "Since 3.11 an inline cache makes global names much quicker, so the old tricks are hardly worth it."],
  ["m", "What is stored in a `.pyc` file?", ["Frames","Machine code","The code object of the module, with the others inside it as constants","The module’s global variables"], 2, "The functions are only created when the module code runs."],
  ["m", "What does `def` do at run time?", ["It creates a function object from the finished code object, the defaults and the closure","It compiles the body","It runs the body once","It reserves a frame"], 0, "The body was compiled together with the module."],
  ["m", "A hot loop calls a tiny Python function a million times. What helps most?", ["Raising the recursion limit","Renaming the variables","Storing `len` in a default argument","Moving the loop into the function, or using a function in C such as `sum`"], 3, "One frame instead of a million. First measure whether it matters at all."],
  ["o", `def f(a, b):
    c = a + b
    return c
k = f.__code__
print(k.co_varnames, k.co_argcount)`, ["('a', 'b') 2","('a', 'b', 'c') 2","('c',) 2","('a', 'b', 'c') 3"], 1, "Arguments come first, then the other locals. Each has its number."],
  ["o", `fs = [lambda: i for i in range(3)]
print(fs[0] is fs[1], fs[0].__code__ is fs[1].__code__, fs[0]())`, ["False False 0","True True 2","False True 2","False True 0"], 2, "Three function objects, one plan. The closure reads i when it is called."],
  ["o", `def f():
    print(x)
    x = 1
try:
    f()
except UnboundLocalError:
    print("local", f.__code__.co_varnames)`, ["local ('x',)","local ()","None","NameError: name 'x' is not defined"], 0, "The assignment gives x a numbered place, which is still empty at the print."],
  ["o", `import sys
def a():
    return b()
def b():
    f = sys._getframe()
    return f.f_code.co_name, f.f_back.f_code.co_name
print(a())`, ["('a', 'b')","('b', '<module>')","('b', 'b')","('b', 'a')"], 3, "`f_back` leads to the frame of the caller."],
  ["o", `def g():
    n = 1
    yield n
    n = 2
    yield n
it = g()
next(it)
print(it.gi_frame.f_locals, end=" ")
next(it); next(it, None)
print(it.gi_frame)`, ["{'n': 2} None","{} None","{'n': 1} None","{'n': 1} {}"], 2, "The frame waits inside the generator with its locals. After the end it is gone."],
  ["o", `def f():
    try:
        return "a"
    finally:
        print("b", end=" ")
print(f())`, ["a b","b a","b","a"], 1, "The return value waits on the stack while the finally block runs."],
  ["o", `def depth(n):
    return 0 if n == 0 else 1 + depth(n - 1)
try:
    depth(100_000)
except RecursionError:
    print("RecursionError")`, ["RecursionError","100000","the process crashes","MemoryError"], 0, "The counter stands at about 1,000. Raised, a pure Python function could go this deep."],
  ["o", `c = compile("a = 1 + 2 * 3", "demo", "exec")
print(3 in c.co_consts, c.co_names, end=" ")
ns = {}
exec(c, ns)
print(ns["a"])`, ["True ('a',) 7","True () 7","False () 9","False ('a',) 7"], 3, "The compiler has calculated 7 already. The name a is global, so it stands in co_names."],
  ["o", `def f():
    x = [1, 2]
    1 / 0
try:
    f()
except ZeroDivisionError as e:
    tb = e.__traceback__
print(tb.tb_next.tb_frame.f_locals)`, ["{}","{'x': [1, 2]}","None","NameError: name 'e' is not defined"], 1, "The traceback keeps the frame, and the frame keeps x, although f ended long ago."],
  ["o", `def outer():
    n = 10
    def inner():
        return n
    return inner
f = outer()
print(f.__code__.co_freevars, f.__closure__[0].cell_contents)`, ["() 10","('n',) None","('n',) 10","('inner',) 10"], 2, "The value lives in a cell that outlives the frame of `outer`."],
  ["o", `import dis
def f(a, b):
    return a * b
ops = [i.opname for i in dis.get_instructions(f)]
print(ops[-1], any("BINARY_OP" in o for o in ops))`, ["RETURN_VALUE True","RETURN_VALUE False","BINARY_OP True","RESUME True"], 0, "The result of the operation is the top of the stack, and this is returned."],
  ["o", `def f(x):
    try:
        return 10 // x
    except ZeroDivisionError:
        return "zero"
print(len(f.__code__.co_exceptiontable) > 0, f(0))`, ["False zero","True 0","False ZeroDivisionError","True zero"], 3, "The handler is noted in a table of the code object. No instruction sets it up."],
  ["t", "What happens step by step when a Python function is called?", "The interpreter takes the function object from the stack and through it the code object. It reserves a frame on the data stack of the thread, with places for locals, cells and the value stack, and puts the arguments, defaults and `*args` into their places. The frame notes the caller, and the same loop goes on with the first instruction of the new code. The instructions move addresses. At `RETURN_VALUE` the top of the stack goes to the caller, the locals are released, and the frame is given back."],
  ["t", "What is the difference between a code object, a function and a frame?", "The code object is the compiled, unchangeable plan: instructions, constants, names, tables. The function object is made by `def` at run time and binds the plan to its surroundings: globals, defaults, closure, attributes. The frame is one execution: values of the locals, value stack, position and caller. So one code object can belong to many functions, as with lambdas in a loop, and one function can have many frames at once, as in recursion."],
  ["t", "Why could Python 3.10 crash with a high recursion limit, and what is different today?", "In 3.10 each Python call was a nested call of the evaluation loop in C, so every level used the C stack. With a limit that was too high, this stack overflowed and the operating system ended the process. Since 3.11 a call from Python to Python only creates a frame in the data stack, and the same loop goes on. So a depth of 100,000 is possible. If C code lies between the levels, the C stack is still used; there Python 3.14 measures the use and raises a RecursionError in time."],
  ["t", "How would you walk through a very deep tree without recursion?", "With a stack of my own. I put the root into a list, and as long as the list is not empty, I take the last node, process it, and add its children, in reverse order if the order matters. If something has to be done after the children, I put a marker or a pair of node and state on the list, or the iterator of the children. The list lies on the heap and is limited only by memory, no limit has to be changed, and the code is safe against data from outside."],
  ["t", "How do generators work internally?", "Calling a generator function does not run the body; it creates a generator object that contains a frame. `next()` hangs this frame into the chain, and the evaluation loop continues at the stored position. `yield` hands the value to the caller, stores the position and takes the frame out again. The locals and the value stack stay in the generator. At the end StopIteration is raised and the frame is released. Coroutines use the same mechanism, so a waiting task costs only a frame, not a thread."],
  ["t", "Your service keeps failed jobs with their exceptions in a list, and memory grows. Why, and what do you do?", "Each exception has `__traceback__`, which refers to all frames of the call chain, and each frame keeps its local variables: requests, tables, connections. So one stored exception can hold hundreds of megabytes. I store what I need: type, message and the text, for example with `traceback.TracebackException.from_exception(e)`, which does not keep the frames. If the object itself is required, `e.with_traceback(None)` removes the chain; also look at `__cause__` and `__context__`."],
  ["t", "What is the “eval breaker”, and which effects of it do you see in daily work?", "It is a flag per thread that the loop checks at the start of functions and at jumps back. Other parts set it if they want something: a waiting thread asks for the GIL, a signal has arrived, the garbage collector should run, an exception for this thread is pending. Effects: Ctrl+C works only between instructions and not inside a long C call; a thread switch cannot happen inside one instruction; and an endless C loop that keeps the GIL blocks all other threads."],
  ["t", "Explain how `try` works since Python 3.11.", "The compiler creates no instruction for the start of the block. Instead it writes entries into the exception table of the code object: range of instructions, position of the handler, height of the stack. As long as nothing is raised, the table is not read, so the block is free. When an exception occurs, the interpreter searches the table for the current position. If there is an entry, it lowers the stack and jumps to the handler. If not, it leaves the frame, adds an entry to the traceback and searches in the caller."],
  ["t", "Is Python interpreted or compiled? Give a precise answer.", "CPython does both. The source text is parsed into a tree and compiled to bytecode, small instructions for a virtual stack machine; for imported modules this is stored in `.pyc` files. A loop written in C then executes these instructions. Since 3.11 it replaces them at run time with versions for the types it sees, and since 3.13 there is an experimental JIT that turns hot paths into machine code. Other implementations such as PyPy always compile hot code. So the word describes the implementation, not the language."],
  ["t", "Are function calls in Python slow, and how does this influence your design?", "A call costs some tens of nanoseconds: frame, arguments, two changes of the frame, release of the locals. That is much compared with an addition, and nothing compared with a query or a file. So I write small, clear functions and measure. Only if a profiler shows millions of calls in a hot spot, I change the shape: a function that takes the whole list, a comprehension, functions in C such as `sum` or `sorted`, or NumPy. Copying code by hand to save calls is the last way, with a comment and a measurement."],
  ["c", "Walk without recursion", "Write `flatten(items)`. It returns a flat list of all values in lists that are nested in any depth, in the same order. It has to work for a depth of 50,000, so do not use recursion and do not change the recursion limit.", `def flatten(items):
    out = []
    for x in items:
        if isinstance(x, list):
            out.extend(flatten(x))
        else:
            out.append(x)
    return out`, `import sys
assert flatten([1, [2, [3, 4], []], 5]) == [1, 2, 3, 4, 5]
assert flatten([]) == []
assert flatten(["ab", ["c"]]) == ["ab", "c"]
limit = sys.getrecursionlimit()
deep = [0]
for i in range(1, 5_000):
    deep = [i, deep]
try:
    flat = flatten(deep)
except RecursionError:
    raise AssertionError("no recursion, please") from None
assert flat[0] == 4_999 and flat[-1] == 0 and len(flat) == 5_000
assert sys.getrecursionlimit() == limit
while len(deep) == 2:
    deep = deep[1]`, `def flatten(items):
    out, todo = [], [iter(items)]
    while todo:
        for x in todo[-1]:
            if isinstance(x, list):
                todo.append(iter(x))
                break
            out.append(x)
        else:
            todo.pop()
    return out`],
  ["c", "Who called me?", "Write `caller_name(skip=0)`. It returns the name of the function that called the function in which `caller_name` is used. With `skip=1` one level further out, and so on. If there is no such level, return `None`. Do not use `inspect.stack()`, it reads source files and is slow.", `def caller_name(skip=0):
    return "?"`, `def a(skip=0): return b(skip)
def b(skip): return caller_name(skip)
def outer(): return a(1)
assert a() == "a"
assert outer() == "outer"
assert a(500) is None
class K:
    def m(self): return b(0)
assert K().m() == "m"`, `import sys

def caller_name(skip=0):
    frame = sys._getframe(1)
    for _ in range(skip + 1):
        frame = frame.f_back
        if frame is None:
            return None
    return frame.f_code.co_name`],
  ["c", "A small stack machine", "Write `run(program, variables)`. `program` is a list of tuples: `(\"load\", name)` puts a variable on the stack, `(\"const\", value)` a constant, `(\"op\", sign)` takes two values and puts the result there for `+`, `-` and `*`, `(\"jump_if_zero\", index)` takes a value and jumps if it is 0, `(\"jump\", index)`, `(\"store\", name)` takes a value and stores it, and `(\"return\",)` ends with the top value. The dict that was passed must not be changed.", `def run(program, variables):
    stack = []
    for step in program:
        if step[0] == "const":
            stack.append(step[1])
        elif step[0] == "return":
            return stack.pop()`, `p = [("load", "net"), ("load", "net"), ("load", "rate"), ("op", "*"), ("op", "+"), ("return",)]
assert run(p, {"net": 100, "rate": 2}) == 300
assert run([("const", 7), ("const", 2), ("op", "-"), ("return",)], {}) == 5, "order of the operands"
fact = [("const", 1), ("store", "r"),
        ("load", "n"), ("jump_if_zero", 13),
        ("load", "r"), ("load", "n"), ("op", "*"), ("store", "r"),
        ("load", "n"), ("const", 1), ("op", "-"), ("store", "n"), ("jump", 2),
        ("load", "r"), ("return",)]
v = {"n": 5}
assert run(fact, v) == 120
assert v == {"n": 5}, "do not change the caller's dict"`, `import operator

def run(program, variables):
    ops = {"+": operator.add, "-": operator.sub, "*": operator.mul}
    stack, names, at = [], dict(variables), 0
    while True:
        kind, *arg = program[at]
        at += 1
        if kind == "load":
            stack.append(names[arg[0]])
        elif kind == "const":
            stack.append(arg[0])
        elif kind == "store":
            names[arg[0]] = stack.pop()
        elif kind == "op":
            b, a = stack.pop(), stack.pop()
            stack.append(ops[arg[0]](a, b))
        elif kind == "jump":
            at = arg[0]
        elif kind == "jump_if_zero":
            if stack.pop() == 0:
                at = arg[0]
        elif kind == "return":
            return stack.pop()`],
],
/* == end eval-loop-frames == */
};
