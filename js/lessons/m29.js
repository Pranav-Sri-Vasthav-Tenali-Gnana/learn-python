import { lesson } from '../mk.js';

export default {
/* == pyobject-layout == */
'pyobject-layout': lesson({
  min: 30,
  learn: ["Describe the two fields that every Python object starts with","Predict the size of ints, strings, tuples and own objects","Explain what a type slot is and why special methods are looked up on the type","Read `sys.getrefcount` correctly, also since 3.14","Say what an immortal object is and why Python 3.12 introduced it","Decide when `__slots__`, `array` or NumPy save memory"],
  met: ["Input", "Operation", "Result"],
  boxes: [["name","Name or slot","tag","holds an address"],["obj","Object","doc","count, type, data"],["type","Type object","gear","slots: pointers to C functions"],["heap","Memory","db","blocks of 16 bytes"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "A million readings", h: "Why does a list of a million small numbers need 36 MB?", 
      p: ["A weather station keeps its last million readings in a list. The largest value is about 100,000, so four bytes per number would be enough, 4 MB together. The process, however, grows by almost 40 MB. Nobody has made a mistake in the program. The answer lies in the way CPython builds its objects, and this lesson opens one of them and looks at every field.",
          "A list does not contain numbers. It contains addresses, eight bytes each, so 8 MB for the million. At each address lies a complete object: a reference count, a pointer to its type, a length and only then the number. Together this makes 28 bytes, and memory is handed out in steps of 16, so each number occupies 32. That is where the rest goes. When you know the parts, you can calculate such sums before you write the program."],
      c: ["key","A list holds addresses. Each number behind them is a complete object with a header."], on: ["heap"], o: {"mem":{"l":"A million readings","c":["1,000,000 ints in a list","8 bytes address + 32 bytes object","about 40 MB"],"hl":[2]}},
      f: [["heap","mem","good","8 bytes address + 32 bytes object"]], note: "array.array(\"i\", values)   # 4 bytes per number, no objects", m: ["1,000,000 ints in a list","8 bytes address + 32 bytes object","about 40 MB"] },
    { tag: "THEORY", n: "The header", h: "Which two fields does every object have?", 
      p: ["In the C source every object starts with the same structure, `PyObject`. It has two fields: `ob_refcnt`, the reference count, and `ob_type`, a pointer to the type object. On a 64-bit system these are eight bytes each, 16 together. A plain `object()` is nothing more than this header. Every other object starts with it as well and adds its own data behind it: a float adds eight bytes, a list a length, a pointer to its array and a capacity.",
          "Because the beginning is always the same, C code can treat any object as a `PyObject *` without knowing what it is. It can count references, and it can ask for the type. That is all you need for a dynamic language: a variable has no type, but the object behind it always knows its own. `id(x)` in CPython is simply the address of this header. The free-threaded build has a longer header of 32 bytes, since it needs two counts, the owning thread and a small lock."],
      c: ["key","Every object starts with a reference count and a type pointer: 16 bytes before the first byte of data."], on: ["obj"], o: {"mem":{"l":"The header","c":["object()","ob_refcnt + ob_type","16 bytes"],"hl":[2]}},
      f: [["obj","mem","good","ob_refcnt + ob_type"]], note: "typedef struct { Py_ssize_t ob_refcnt; PyTypeObject *ob_type; } PyObject;   /* simplified */", m: ["object()","ob_refcnt + ob_type","16 bytes"] },
    { tag: "CONCEPT", n: "Do the sums", h: "How large are the objects you use every day?", 
      p: ["`sys.getsizeof(x)` tells you the size of one object in bytes. A float has 24: the header and a C double. An int has 28: header, a field with length and sign, and one “digit” of 30 bits in four bytes. From 2**30 on it needs a second digit, 32 bytes, and so on without limit. An empty string has 41 bytes, and each ASCII letter adds one. As soon as one character needs more, all characters of the string get two or four bytes.",
          "`getsizeof` counts only the object itself, not what it refers to. A list with three huge strings has 80 bytes, the strings are extra. So it does not answer the question “how much memory does this structure need?”. For that you have to walk through the contents, count each object once, or measure with `tracemalloc`. Also remember that sizes belong to a build and a version. Do not write them into tests, use them to understand and to estimate."],
      c: ["warn","`getsizeof` is shallow: it counts the container, not the contents."], on: ["obj"], o: {"mem":{"l":"Do the sums","c":["\"hello\"","40 bytes + 5 letters + 1 zero byte","46 bytes"],"hl":[2]}},
      f: [["obj","mem","good","40 bytes + 5 letters + 1 zero byte"]], note: "sys.getsizeof(1), sys.getsizeof(2**30)   # 28, 32", m: ["\"hello\"","40 bytes + 5 letters + 1 zero byte","46 bytes"],
      table: [["Object","Bytes (64 bit, 3.14)","Made of"],["`object()`","16","header"],["`1.5`","24","header + double"],["`1`","28","header + length and sign + 1 digit"],["`\"hello\"`","46","40 + letters + end byte"],["`()` / `[]`","48 / 56","with 16 bytes for the garbage collector"]] },
    { tag: "THEORY", n: "Fixed or growing", h: "Why is a tuple one piece and a list two?", 
      p: ["There are two ways to store something of variable length. A tuple keeps its addresses directly behind the header, in the same block. This is possible because its length never changes. The type says how to calculate the size: `tuple.__basicsize__` for the fixed part plus `tuple.__itemsize__`, 8 bytes, per entry. Ints and bytes objects work in the same way. One block, one allocation, and the data lie next to the header, which the processor cache likes.",
          "A list has to grow, but an object must never move, because its address is stored in many places. So the list object itself stays small and always has the same size, and the addresses are in a second block somewhere else. If this becomes too small, only the second block is replaced by a larger one, and the pointer in the list is changed. Dicts and sets do the same. `__itemsize__` of these types is 0, a quick way to see which kind you have in front of you."],
      c: ["key","An object never moves. What has to grow lies in a second block."], on: ["heap"], o: {"mem":{"l":"Fixed or growing","c":["(1, 2, 3) / [1, 2, 3]","one block / two blocks","72 bytes / 56 + array"],"hl":[2]}},
      f: [["heap","mem","good","one block / two blocks"]], note: "tuple.__itemsize__, list.__itemsize__   # 8, 0", m: ["(1, 2, 3) / [1, 2, 3]","one block / two blocks","72 bytes / 56 + array"] },
    { tag: "CONCEPT", n: "The type object", h: "Where are the abilities of an object?", 
      p: ["The second field of the header points to the type. A type is an object, too, a large structure called `PyTypeObject`. In it are the name, the sizes from the last step, a set of flags and above all the type slots. A slot is a field that holds a pointer to a C function. `tp_repr` makes the text for `repr`, `tp_hash` the hash, `tp_iter` starts a loop, `tp_call` is used for the round brackets, `tp_dealloc` cleans up at the end.",
          "Some slots are in groups: `nb_add` and `nb_multiply` belong to the group for numbers, `sq_length` and `sq_item` to the one for sequences. An operation in Python is therefore a short way in C. `len(x)` goes from the object to its type, takes the function in the length slot, and calls it. No name is looked up, no dict is asked. If the slot is empty, a `TypeError` is raised: “object of type 'int' has no len()”. The type is the list of all that an object can do."],
      c: ["key","An operation = header → type → slot → C function. An empty slot is a TypeError."], on: ["type"], o: {"mem":{"l":"The type object","c":["len([1, 2, 3])","ob_type → sq_length","3"],"hl":[2]}},
      f: [["type","mem","good","ob_type → sq_length"]], note: "Py_TYPE(x)->tp_as_sequence->sq_length(x)", m: ["len([1, 2, 3])","ob_type → sq_length","3"],
      table: [["In Python","Slot in C"],["`repr(x)`","`tp_repr`"],["`x + y`","`nb_add`"],["`len(x)`","`sq_length` or `mp_length`"],["`x[k]`","`mp_subscript` or `sq_item`"],["`x()`","`tp_call`"],["`for … in x`","`tp_iter`"]] },
    { tag: "PROBLEM", n: "The ignored method", h: "Why does `len` not see a method on the instance?", 
      p: ["A tester wants to replace the length of one object and writes `station.__len__ = lambda: 3`. A call of `station.__len__()` returns 3, but `len(station)` ends with a TypeError. In the light of the last step this is clear: `len` never looks at the instance. It goes to the type and takes the slot, and the slot is still empty. The same holds for `+`, `[]`, `with`, `for`, `repr` and all other operations.",
          "This rule has a reason, and speed is only the smaller one. Types are objects as well. `hash(int)` must hash the type `int` itself, and `int.__hash__` is the method for its instances. If Python asked the object first, it would find the wrong function. So the documentation says: special methods are only guaranteed to work if they are defined on the type. The cure is to set the method on the class, or to use a small subclass for the one special object."],
      c: ["warn","Operators and built-in functions look at the type, never at the instance."], bad: ["type"], o: {"mem":{"l":"The ignored method","c":["station.__len__ = lambda: 3","len(station)","TypeError: no len()"],"hl":[2]}},
      f: [["type","mem","bad","len(station)"]], note: "type(station).__len__ = lambda self: 3   # this works", m: ["station.__len__ = lambda: 3","len(station)","TypeError: no len()"] },
    { tag: "THEORY", n: "Both directions", h: "How does a Python method get into a C slot?", 
      p: ["When you write a class with `__len__`, its type object is created at run time, and Python fills the length slot with a small general C function. This function looks up `__len__` on the class and calls it. So C code that asks for the length does not notice whether the type was written in C or in Python. If you set `Station.__len__` later, the assignment to the class updates the slot at the same moment. This is why the repair from the last step works for objects that already exist.",
          "The other direction exists as well. The type `int` has only the C function in `nb_add`, but you can call `int.__add__(1, 2)`. For each filled slot Python puts a wrapper object into the dict of the type, and `type(int.__add__)` shows `wrapper_descriptor`. The two worlds always fit together. The price: a call through a slot with a Python method costs a method lookup and a Python call, many times more than the direct C function of a built-in type."],
      c: ["key","Class with `__len__` → slot with a general function. C type with a slot → wrapper called `__len__`."], on: ["type"], o: {"mem":{"l":"Both directions","c":["Station.__len__ = f","assignment to the class","slot filled, all instances have a length"],"hl":[2]}},
      f: [["type","mem","good","assignment to the class"]], note: "type(int.__add__)   # <class 'wrapper_descriptor'>", m: ["Station.__len__ = f","assignment to the class","slot filled, all instances have a length"] },
    { tag: "CONCEPT", n: "The count", h: "When does an object die?", 
      p: ["Each place that holds the address of an object counts as one reference: a name, an entry in a list, an attribute, an argument. If a place is added, C code calls `Py_INCREF`, and the count rises by one. If a place goes away, through `del`, a new assignment or the end of a function, `Py_DECREF` lowers it. When it reaches zero, `tp_dealloc` of the type runs at once. It gives back the references that the object itself held, and then the memory.",
          "So most objects die immediately and at a predictable place, not some time later. This is the reason why a file is closed in CPython when its last name disappears, although you should not build on it. The weakness is also clear: two objects that point to each other never reach zero. For these cycles there is the garbage collector, which has a lesson of its own in this module. And the count is changed so often that it needs protection, by the GIL or by the special counting of the free-threaded build."],
      c: ["key","Count 0 → `tp_dealloc` at once. Only cycles have to wait for the garbage collector."], on: ["obj"], o: {"mem":{"l":"The count","c":["del reading (last name)","Py_DECREF: 1 → 0","memory is free again"],"hl":[2]}},
      f: [["obj","mem","good","Py_DECREF: 1 → 0"]], note: "#define Py_DECREF(o)  if (--(o)->ob_refcnt == 0) _Py_Dealloc(o);   /* simplified */", m: ["del reading (last name)","Py_DECREF: 1 → 0","memory is free again"] },
    { tag: "PROBLEM", n: "One too many, or not", h: "Why does `getrefcount` show different numbers?", v: "Python 3.14", 
      p: ["`sys.getrefcount(x)` shows the count, and books warn that the result is one too high, since the argument of the call is a reference as well. That was always true until Python 3.13. Since 3.14 the interpreter “borrows” references when it can prove that the local variable will live long enough. It then leaves out the increment and the decrement. A new list in a function shows 1 now, where older versions showed 2. At module level, with a global name, you still see 2.",
          "So never write a test or even a program that depends on the exact number. Use the value to compare: before and after a call, with and without a cache. If the difference grows with each call, somebody keeps references. To find out who, use `gc.get_referrers(x)`. For the question “is it still alive?” there is a better tool, `weakref.ref(x)`, which returns `None` when the object has gone, without counting as a reference itself."],
      c: ["warn","Compare reference counts, never rely on one exact number."], bad: ["name"], o: {"mem":{"l":"One too many, or not","c":["def f(): x = []; return getrefcount(x)","borrowed argument","1 in 3.14, 2 in 3.13"],"hl":[2]}},
      f: [["name","mem","bad","borrowed argument"]], note: "sys.getrefcount(x)   # a tool for looking, not for logic", m: ["def f(): x = []; return getrefcount(x)","borrowed argument","1 in 3.14, 2 in 3.13"] },
    { tag: "VERSION", n: "Immortal", h: "Why does `None` have more than three billion references?", v: "Python 3.12", 
      p: ["`sys.getrefcount(None)` returns 3221225472 in Python 3.14. Nobody has counted this. It is a mark that says: this object is immortal. `Py_INCREF` and `Py_DECREF` see the mark and leave the count alone. The object is never freed. PEP 683 introduced this in Python 3.12. Immortal are `None`, `True`, `False`, the small ints, the empty tuple, single letters, and the built-in types such as `int`.",
          "Why? These objects are used by everybody, and before, each use wrote to their memory. This write has three costs. Two interpreters with a GIL of their own could not share them. After a `fork`, each write made the system copy a page that parent and child could have shared. And on several cores the same cache line wandered to and fro. An object that is never written to is free of all three. For your programs nothing changes, except that these counts mean nothing any more."],
      c: ["key","Immortal: the count is only a mark and never changes. Good for subinterpreters, `fork` and several cores."], on: ["obj"], o: {"mem":{"l":"Immortal","c":["a = [None] * 1000","Py_INCREF sees the mark","count unchanged"],"hl":[2]}},
      f: [["obj","mem","good","Py_INCREF sees the mark"]], note: "sys.getrefcount(None)   # 3221225472 in 3.14", m: ["a = [None] * 1000","Py_INCREF sees the mark","count unchanged"] },
    { tag: "TRADE-OFF", n: "Your own classes", h: "What does one object of your class cost?", 
      p: ["An instance of an ordinary class has 48 bytes in `getsizeof`: the header, 16 bytes in front of it for the garbage collector, and two pointers for the dict and for weak references. The attribute values are extra; with two of them `tracemalloc` measures 88 bytes. Since 3.13 they usually lie directly behind the object, as “inline values”, and a real dict is only created if somebody asks for `obj.__dict__`. The names of the attributes are stored once per class. This is much better than its reputation, and it got better from version to version.",
          "With `__slots__ = (\"time\", \"value\")` the class has a fixed place for each attribute, like a C structure: 48 bytes in all for two attributes, no dict, no weak references. For millions of equal objects this is a real gain. But also think of the step after it: do they have to be objects at all? A million readings in two `array` objects or in a NumPy array need no headers, no counts, no addresses, and calculate far more quickly."],
      c: ["key","Ordinary object: fine. Millions of them: `__slots__`. Millions of numbers: `array` or NumPy."], on: ["heap"], o: {"mem":{"l":"Your own classes","c":["class Reading, 2 attributes","__slots__","48 bytes instead of 88"],"hl":[2]}},
      f: [["heap","mem","good","__slots__"]], note: "class Reading: __slots__ = (\"time\", \"value\")", m: ["class Reading, 2 attributes","__slots__","48 bytes instead of 88"],
      table: [["One million readings (time, value)","About"],["two `array(\"d\")`","16 MB"],["objects with `__slots__`, floats extra","96 MB and a list"],["dicts, floats extra","230 MB and a list"]] },
    { tag: "INTERVIEW", n: "Everything is an object", h: "What do you say about this famous sentence?", 
      p: ["“In Python everything is an object. What does that mean?” The weak answer stops at “ints have methods”. The strong one goes to the memory: “Every value is a structure on the heap that starts with a reference count and a pointer to its type. Names, list entries and attributes hold only addresses. That is why assignment never copies, why a list can mix types, and why a million ints cost about ten times more than in C.”",
          "Typical questions follow. “Why is `x + y` slow compared with C?” Because the types are looked up, a slot is called through a pointer and a new object is created for the result. “Is a class an object?” Yes, its header points to `type`, and `type` points to itself. “How do you save memory?” First measure, then `__slots__`, then arrays. Whoever says “it depends on the build, let me check with `getsizeof`” gains more than somebody who recites numbers."],
      c: ["key","Value = structure on the heap with count and type. Names and containers hold only addresses."], on: ["type"], o: {"mem":{"l":"Everything is an object","c":["type(int), type(type)","ob_type of a type","type, type"],"hl":[2]}},
      f: [["type","mem","good","ob_type of a type"]], note: "“Every value is a heap object with a refcount and a type pointer.”", m: ["type(int), type(type)","ob_type of a type","type, type"] },
    { tag: "RECAP", n: "The readings again", h: "What does the station do now?", 
      p: ["The readings go into an `array(\"i\")`: one object with one header and a million times four bytes behind a pointer. 36 of the 40 MB are gone. When a single reading is taken out, Python creates an int object for this moment, and it dies again right after its use. The code outside looks the same, since an array has the same slots for length, index and loop as a list. Only the memory behind them is different.",
          "Keep the picture for the rest of the module. An object is header plus data. The count in the header decides about its life. The type in the header decides about its abilities, through slots. All that follows builds on these two fields: the evaluation loop moves addresses and changes counts, specialisation remembers the type to save the way through the slots, the allocator hands out the blocks, and the garbage collector finds what the count cannot find."],
      c: ["key","Header = life (count) + abilities (type). The rest is data."], on: ["heap"], o: {"mem":{"l":"The readings again","c":["list of ints → array(\"i\")","one header instead of a million","40 MB → 4 MB"],"hl":[2]}},
      f: [["heap","mem","good","one header instead of a million"]], note: "readings = array.array(\"i\", readings)", m: ["list of ints → array(\"i\")","one header instead of a million","40 MB → 4 MB"],
      table: [["Remember","Because"],["16 bytes before any data","`ob_refcnt` and `ob_type`"],["`getsizeof` is shallow","containers hold addresses"],["operators ask the type","slots are fields of the type object"],["`None`, small ints: count without meaning","immortal since 3.12"],["many equal objects → `__slots__`, `array`","fewer headers, no dicts"]] },
  ],
  code: { title: 'PYTHON', name: "header.py", py: "3.14", local: "reads the memory of a 64-bit build", src: `import ctypes
import sys
from array import array

x = object()
count = ctypes.c_uint32.from_address(id(x)).value           # the first field
kind = ctypes.c_void_p.from_address(id(x) + 8).value         # the second one
print("size:", sys.getsizeof(x), "| count:", count, "| type is object:", kind == id(object))

y = z = x                                                    # two more names, no copy
print("count now:", ctypes.c_uint32.from_address(id(x)).value)

print("ints:", [sys.getsizeof(n) for n in (0, 1, 2**30, 2**60)])
print("text:", [sys.getsizeof(s) for s in ("", "hello", "h€llo")])
print("tuple:", [sys.getsizeof(t) for t in ((), (1,), (1, 2))], tuple.__basicsize__, tuple.__itemsize__)

class Plain:
    pass

class Slotted:
    __slots__ = ("time", "value")

print("objects:", sys.getsizeof(Plain()), sys.getsizeof(Slotted()))

million = 1_000_000
as_list = 8 * million + 32 * million                         # addresses + blocks of 32 bytes
as_array = sys.getsizeof(array("i", [0]) * million)
print("list of ints:", as_list // million, "MB | array:", as_array // million, "MB")
print("None:", sys.getrefcount(None) == 3 << 30, "| before and after:", end=" ")
before = sys.getrefcount(None)
many = [None] * 1000
print(sys.getrefcount(None) - before)                        # immortal: nothing is counted`, out: `size: 16 | count: 1 | type is object: True
count now: 3
ints: [28, 28, 32, 36]
text: [41, 46, 68]
tuple: [48, 56, 64] 32 8
objects: 48 48
list of ints: 40 MB | array: 4 MB
None: True | before and after: 0
` },
  codes: [{ title: 'PYTHON', name: "slots.py", src: `class Station:
    def __init__(self, values):
        self.values = values

s = Station([18, 21, 19])

s.__len__ = lambda: 3                       # on the instance ...
print("call by hand:", s.__len__())
try:
    len(s)
except TypeError as e:
    print("len(s):", e)                     # ... the slot of the type is still empty

Station.__len__ = lambda self: len(self.values)
print("on the class:", len(s))              # the assignment fills the slot, also for s

del Station.__len__
try:
    len(s)
except TypeError:
    print("empty again")

print(type(int.__add__).__name__, "|", int.__add__(1, 2))      # a slot of C, seen from Python
print(type(Station), type(type) is type)

try:
    list.first = lambda self: self[0]       # types written in C are closed
except TypeError as e:
    print(e)

class Fake:
    __class__ = int                         # tells isinstance a story, the header does not change

print(isinstance(Fake(), int), type(Fake()) is int)`, out: `call by hand: 3
len(s): object of type 'Station' has no len()
on the class: 3
empty again
wrapper_descriptor | 3
<class 'type'> True
cannot set 'first' attribute of immutable type 'list'
True False
` }],
  quiz: [["What are the two fields at the beginning of every object?",["Name and value","Reference count and pointer to the type","Length and hash"],1,"`ob_refcnt` and `ob_type`, 16 bytes on a 64-bit system."],["You set `obj.__len__ = lambda: 3`. What does `len(obj)` do?",["It returns 3","It looks only at the type and raises a TypeError","It returns 0"],1,"Operations use the slots of the type. The instance is not asked."],["Why did Python 3.12 make `None` immortal?",["So that nobody can delete it","So that its memory is never written to: good for subinterpreters, fork and several cores","To save the 16 bytes"],1,"Without changes of the count, the object can be shared by all."]],
  cheat: ["Object = `ob_refcnt` + `ob_type` + data: 16 bytes before the first byte of data (64 bit).","`object()` 16 · float 24 · int 28 · `\"\"` 41 · `()` 48 · `[]` 56 bytes.","`sys.getsizeof` is shallow. For whole structures: `tracemalloc`.","Objects never move: lists, dicts and sets keep their entries in a second block.","`len`, `+`, `[]`, `for`: header → type → slot. The instance is not asked.","`getrefcount`: only compare. Since 3.14 often 1 for a local object.","Immortal since 3.12: `None`, `True`, small ints, built-in types.","Millions of objects: `__slots__`. Millions of numbers: `array`, NumPy."],
}),
/* == end pyobject-layout == */
/* == adaptive-interpreter-jit == */
'adaptive-interpreter-jit': lesson({
  min: 30,
  learn: ["Explain how the interpreter replaces general instructions with special ones","Read `dis.dis(f, adaptive=True)` and find out what a function has learned","Say what an inline cache holds and what a guard checks","Recognise code that keeps the interpreter from specialising","Describe the copy-and-patch JIT and its state in 3.13, 3.14 and 3.15","Decide what really helps a slow Python program"],
  met: ["Input", "Operation", "Result"],
  boxes: [["code","Bytecode","code","general instructions"],["spec","Specialised","bolt","for the types seen so far"],["cache","Inline cache","db","notes behind the instruction"],["jit","JIT","gear","machine code for hot paths"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The same plus sign", h: "Why does a function get quicker while it runs?", 
      p: ["A program adds up the readings of a power plant. In the loop stands `total + x`. For the compiler this plus sign can mean anything: ints, floats, strings, lists, your own class. So it writes the general instruction `BINARY_OP`, which looks at both types each time and searches for the right function in the slots. In the running program, however, x has been an int a million times in a row. The search always gives the same result.",
          "Since Python 3.11 the interpreter uses this. It watches which types arrive, and after a few executions it replaces the instruction by a special one, `BINARY_OP_ADD_INT`. This one only checks quickly whether it is still an int, and adds. PEP 659 calls this the “specializing adaptive interpreter”. It was the largest part of the gain of 3.11, on average about 25 percent. And it is the base on which the JIT is built. No program has to be changed for it."],
      c: ["key","Types hardly ever change at one place in the code. The interpreter bets on that."], on: ["code"], o: {"mem":{"l":"The same plus sign","c":["total + x, always int","BINARY_OP → BINARY_OP_ADD_INT","no search in the slots any more"],"hl":[2]}},
      f: [["code","mem","good","BINARY_OP → BINARY_OP_ADD_INT"]], note: "dis.dis(f, adaptive=True)", m: ["total + x, always int","BINARY_OP → BINARY_OP_ADD_INT","no search in the slots any more"] },
    { tag: "THEORY", n: "Warm up, replace", h: "What happens at the first executions?", v: "Python 3.11", 
      p: ["Each instruction that can be specialised has a small counter. As long as the code is new, the general form runs and the counter goes down. After about two executions the interpreter calls the specialiser for this place. It looks at the objects on the stack: two ints of normal size? Then it writes the number of the special instruction over the general one, directly in the bytecode of the running function. From the next round on the special form runs.",
          "If nothing fits, for example two lists, the general form stays, and the counter is set higher, so that the next attempt comes later. So a place that cannot be specialised costs almost nothing. All this belongs to the code object. Each plus sign in your program learns on its own, and one place may be an int addition while the next one joins strings. With a new start of the program all is forgotten: the `.pyc` file contains only the general form."],
      c: ["key","The bytecode in memory is changed at run time, place by place."], on: ["spec"], o: {"mem":{"l":"Warm up, replace","c":["second execution with ints","specialiser looks at the operands","BINARY_OP_ADD_INT"],"hl":[2]}},
      f: [["spec","mem","good","specialiser looks at the operands"]], note: "f(1, 2); f(1, 2); dis.dis(f, adaptive=True)", m: ["second execution with ints","specialiser looks at the operands","BINARY_OP_ADD_INT"] },
    { tag: "CONCEPT", n: "Watching it", h: "How do you see what a function has learned?", 
      p: ["`dis.dis(f)` shows the compiled form. `dis.dis(f, adaptive=True)` shows what stands in memory now. Before the first call both are equal. After some calls you find names with an ending: `LOAD_ATTR_INSTANCE_VALUE`, `COMPARE_OP_INT`, `FOR_ITER_LIST`, `LOAD_GLOBAL_BUILTIN`. The name tells you the bet. If an instruction in a hot loop still has its general name after a thousand rounds, the interpreter has found no fitting special form there.",
          "Do not make a sport of this. The names change with each version, and a missing ending is no error. But it is a good way to understand a surprise in a measurement: why is the loop over the list quicker than the one over my own iterator? In the program below you see how one function learns ints, unlearns them and learns floats. For whole programs a profiler is the right tool, not `dis`."],
      c: ["key","`adaptive=True` shows the learned form. A general name in a hot loop is a hint, not an error."], on: ["code"], o: {"mem":{"l":"Watching it","c":["dis.dis(f) / dis.dis(f, adaptive=True)","compiled / learned","BINARY_OP / BINARY_OP_ADD_INT"],"hl":[2]}},
      f: [["code","mem","good","compiled / learned"]], note: "[i.opname for i in dis.get_instructions(f, adaptive=True)]", m: ["dis.dis(f) / dis.dis(f, adaptive=True)","compiled / learned","BINARY_OP / BINARY_OP_ADD_INT"],
      table: [["General","Special form","Bet"],["`BINARY_OP`","`…_ADD_INT`, `…_ADD_FLOAT`, `…_ADD_UNICODE`","both have this type"],["`BINARY_OP []`","`…_SUBSCR_LIST_INT`, `…_SUBSCR_DICT`","list with int index, dict"],["`LOAD_ATTR`","`…_INSTANCE_VALUE`, `…_SLOT`","same class as before"],["`LOAD_GLOBAL`","`…_MODULE`, `…_BUILTIN`","the dict has kept its keys"],["`CALL`","`…_PY_EXACT_ARGS`, `…_LEN`","same function, fitting arguments"]] },
    { tag: "THEORY", n: "The guard", h: "How can a bet be safe?", 
      p: ["A special instruction must never give a wrong result, even if a string arrives after a million ints. So it begins with a guard, a cheap check: is the type pointer of both operands equal to `int`? This is one comparison with the second field of the header. If it is right, the quick way follows. If not, the instruction does nothing itself. It passes on to the general form, which works for everything. This is called “deoptimising”. The result is always the same, only the time differs.",
          "So specialisation never changes what your program does. It also needs no type hints. The interpreter does not read them, it looks at the objects. `def f(x: int)` with floats gets the special form for floats. This is a popular interview question: hints make a program neither quicker nor slower, because Python does not trust them. Tools such as mypyc or Cython do, but they check at the border and compile in advance."],
      c: ["key","First the guard, then the quick way. If the guard fails: back to the general form."], on: ["spec"], o: {"mem":{"l":"The guard","c":["\"a\" + \"b\" in an ADD_INT place","guard: type is not int","general form, correct result"],"hl":[2]}},
      f: [["spec","mem","good","guard: type is not int"]], note: "if (Py_TYPE(left) != &PyLong_Type) goto deopt;   /* simplified */", m: ["\"a\" + \"b\" in an ADD_INT place","guard: type is not int","general form, correct result"] },
    { tag: "CONCEPT", n: "The inline cache", h: "Where does the interpreter write its notes?", 
      p: ["For `reading.value` a type check is not enough. The interpreter also has to know where the value lies. The general way: look in the class and its base classes for a descriptor, then in the instance. The special form remembers the result: “class with version 4711, value at place 2”. These notes lie directly behind the instruction, in the bytecode itself, as `CACHE` entries. This is quick, since the processor has already loaded this memory together with the instruction.",
          "The version is the trick. Each class has a number that changes as soon as somebody changes the class or one of its bases. So one comparison of a number replaces the whole search: same version, same place. Dicts of modules have a similar number for their keys. That is why a global name such as `len` costs hardly more than a local one today: the note says at which index it stands, and the number says that this is still true."],
      c: ["key","Cache = place of the value + version number of the class or dict."], on: ["cache"], o: {"mem":{"l":"The inline cache","c":["reading.value, class version 4711","number is equal","value at place 2, without a search"],"hl":[2]}},
      f: [["cache","mem","good","number is equal"]], note: "dis.dis(f, show_caches=True)", m: ["reading.value, class version 4711","number is equal","value at place 2, without a search"] },
    { tag: "PROBLEM", n: "The bet is lost", h: "What happens when types change?", 
      p: ["The power plant gets new sensors, and from now on they send floats. The place with `ADD_INT` misses its guard again and again. Each miss counts. After about fifty misses the interpreter gives up the old bet and looks again, and the place becomes `BINARY_OP_ADD_FLOAT`. So a program that changes its habits adapts. The short phase in between is a bit slower, and nobody notices it.",
          "It is different if two types come in turns at the same place, for ever: int, string, int, string. Then the guard fails in half the cases, and each miss costs the check plus the general way. In a small test on the computer where this lesson was written an addition took 37 nanoseconds with equal types and 55 when ints and strings took turns. That is no catastrophe. But in a hot loop it is a reason to sort the values by type first, or to change them to one type at the entrance."],
      c: ["warn","Mixed types at one hot place cost twice: the failed guard and the general way."], bad: ["spec"], o: {"mem":{"l":"The bet is lost","c":["1, \"a\", 1, \"a\", …","guard fails every second time","slower than any single type"],"hl":[2]}},
      f: [["spec","mem","bad","guard fails every second time"]], note: "values = [float(v) for v in raw]   # one type at the entrance", m: ["1, \"a\", 1, \"a\", …","guard fails every second time","slower than any single type"] },
    { tag: "CASE", n: "Classes that stay the same", h: "How do you write classes that the interpreter likes?", 
      p: ["Attribute access is the most frequent operation in object-oriented code. It becomes quick if all instances of a class get the same attributes in the same order, best in `__init__`. Then they share their key table, and the note “place 2” holds for all. If somebody adds attributes later, in varying order, or removes them with `del`, the instance gets a dict of its own, and the quickest form does not fit any more.",
          "The same holds for changes of the class at run time. Counting calls with `Reading.count += 1` changes the class each time, so it gets a new version, and all notes about it become worthless. After many such changes the interpreter does not give the class new numbers any more, and its attribute accesses stay general. A counter therefore belongs in a separate object or a module variable. For classes with very many instances use `__slots__`: fixed places, small objects and a special form of their own."],
      c: ["key","All attributes in `__init__`, no changes to the class while the program is running."], on: ["cache"], o: {"mem":{"l":"Classes that stay the same","c":["Reading.count += 1 in a loop","new class version each time","all notes about the class are worthless"],"hl":[2]}},
      f: [["cache","mem","good","new class version each time"]], note: "class Stats: count = 0\\nstats = Stats(); stats.count += 1", m: ["Reading.count += 1 in a loop","new class version each time","all notes about the class are worthless"] },
    { tag: "THEORY", n: "From bytecode to machine code", h: "What does the JIT add?", v: "Python 3.13: experimental", 
      p: ["Even with the best special instruction the loop has to read it, jump, and keep the stack in memory. A JIT, a “just in time” compiler, removes this part for hot places: it makes machine code out of a sequence of instructions. CPython has had one since 3.13 (PEP 744), experimental and switched off. The way is called “copy and patch”. When Python itself is built, the compiler LLVM creates a finished piece of machine code with gaps for each small operation.",
          "At run time the JIT only copies the pieces one behind the other and fills in the gaps: addresses, constants, jump targets. That is very quick and needs no compiler on the user’s computer. Compare it with the JVM or PyPy: they have a real optimising compiler at run time, which needs time and memory but knows many more tricks. CPython has chosen the small solution, because it can be maintained by volunteers and because a short script must not start slowly."],
      c: ["key","Copy finished pieces, fill in addresses: compiling without a compiler."], on: ["jit"], o: {"mem":{"l":"From bytecode to machine code","c":["hot loop","copy pieces + fill the gaps","machine code without the loop of the interpreter"],"hl":[2]}},
      f: [["jit","mem","good","copy pieces + fill the gaps"]], note: "PYTHON_JIT=1 python app.py", m: ["hot loop","copy pieces + fill the gaps","machine code without the loop of the interpreter"] },
    { tag: "THEORY", n: "Micro-steps and traces", h: "How does the JIT find its pieces?", v: "Python 3.15", 
      p: ["A special instruction consists of smaller steps, the micro-operations: check the type of the left, check the right, add, store. If a loop runs often enough, about some thousand jumps back, the interpreter records the way that is really taken, across calls and branches. This record is a trace, a straight line of micro-steps. Where a branch could go the other way there is an exit back to the interpreter.",
          "On a straight line much can be left out. If the type of `total` was checked in the first step, the check in the second is superfluous. Locals can stay in registers, and intermediate results do not have to be stored. The optimiser removes such steps, and then the pieces are copied. In Python 3.15 this recorder is new. It follows the real execution instead of guessing from counters, and it understands more instructions, among them many calls and object creations. This has brought the first clear gain."],
      c: ["key","Hot loop → recorded trace of micro-steps → remove double checks → machine code."], on: ["jit"], o: {"mem":{"l":"Micro-steps and traces","c":["total += x twice in a trace","second type check is superfluous","removed"],"hl":[2]}},
      f: [["jit","mem","good","second type check is superfluous"]], note: "guard int · guard int · add · store   →   add · store", m: ["total += x twice in a trace","second type check is superfluous","removed"] },
    { tag: "VERSION", n: "How far is it?", h: "Should you switch on the JIT today?", v: "Python 3.15", 
      p: ["Since 3.14 the official installers for Windows and macOS contain the JIT, switched off. The environment variable `PYTHON_JIT=1` turns it on, `sys._jit.is_enabled()` tells you the state. In 3.13 and 3.14 it often brought nothing, and some programs became slower. For 3.15 the developers report 7 to 8 percent on x86-64 Linux and 11 to 12 percent on Macs with Apple chips, as an average over many programs. Single ones gain much more, others lose up to 15 percent.",
          "So what do you do in a real project? Try it with a measurement of your own work, in a test environment, with the real load. A pure calculation loop has good chances: a small test here went from 0.17 to 0.13 seconds. A web application that waits for a database will hardly notice anything. Memory use rises a little, and debuggers and profilers need new versions. The JIT is still marked as experimental: the names in `sys._jit` may change at any time."],
      c: ["warn","Experimental and off by default. Only a measurement with your own program counts."], on: ["jit"], o: {"mem":{"l":"How far is it?","c":["PYTHON_JIT=1, 3.15","average gain 7–12 %","from −15 % to more than +100 %"],"hl":[2]}},
      f: [["jit","mem","good","average gain 7–12 %"]], note: "sys._jit.is_available(), sys._jit.is_enabled()", m: ["PYTHON_JIT=1, 3.15","average gain 7–12 %","from −15 % to more than +100 %"],
      table: [["Version","State of the JIT"],["3.13","experimental, only with a build of your own"],["3.14","in the installers for Windows and macOS, off"],["3.15","new recorder, 7–12 % on average, off"]] },
    { tag: "TRADE-OFF", n: "Where help really comes from", h: "Is it worth writing code for the specialiser?", 
      p: ["A list by effect. First the algorithm: a set instead of a list for a search can bring a factor of a thousand. Then fewer round trips: one query instead of a hundred. Then the work in C: `sum`, `sorted`, `str.join`, NumPy, Polars. Then a newer Python version, which costs only the tests and has brought 10 to 25 percent several times. Only then come the details of this lesson: one type per place, stable classes, no changes of globals in a loop.",
          "The good news is that these details are the same as good style. Attributes in `__init__`, functions that do one thing with one type of data, no patches on classes at run time: that is what you would write anyway. The interpreter is optimised for normal code. So the tricks of the past, `append = out.append` before a loop or `len=len` as a default argument, bring almost nothing today and make the code harder to read."],
      c: ["key","Algorithm, round trips, work in C, new version. Only then the details."], on: ["spec"], o: {"mem":{"l":"Where help really comes from","c":["append = out.append before the loop","method call has a special form today","hardly any gain"],"hl":[2]}},
      f: [["spec","mem","good","method call has a special form today"]], note: "for x in items: out.append(x)   # fine as it is", m: ["append = out.append before the loop","method call has a special form today","hardly any gain"] },
    { tag: "INTERVIEW", n: "Why did Python get quicker?", h: "What is a good answer?", 
      p: ["“What made Python 3.11 so much faster?” A complete short answer has three parts: “The specialising adaptive interpreter replaces instructions with versions for the types it sees, with a guard and an inline cache. Calls from Python to Python no longer go through C. And frames and exceptions became cheaper.” If you add that this needs no changes in the code and no type hints, you have already answered the usual second question.",
          "The third one is about the JIT. Say what it is, copy-and-patch, since 3.13, experimental, off by default, and which size of gain to expect: some percent, not a factor. If you know Java, compare: HotSpot counts calls, compiles whole methods in several stages and inlines a lot; CPython records traces and uses finished pieces. And be honest about the limits: every int is still an object, so the JIT will not turn Python into C."],
      c: ["key","Special instructions with guard and cache, cheaper calls, cheaper frames. JIT: some percent."], on: ["code"], o: {"mem":{"l":"Why did Python get quicker?","c":["“Do type hints make it faster?”","the interpreter looks at the objects","no"],"hl":[2]}},
      f: [["code","mem","good","the interpreter looks at the objects"]], note: "PEP 659: specialising (3.11) · PEP 744: JIT (3.13)", m: ["“Do type hints make it faster?”","the interpreter looks at the objects","no"] },
    { tag: "RECAP", n: "The power plant again", h: "What does the loop look like now?", 
      p: ["The function that adds up the readings has run a few times. `FOR_ITER_LIST` takes the next value directly out of the list. `BINARY_OP_ADD_FLOAT` checks two type pointers and adds. The jump back leads to the start. Nobody has changed the source text. With the JIT in 3.15 the loop would also become machine code, and one of the two type checks would be gone, since the sum was just calculated and must be a float.",
          "The team has changed one thing: all readings are converted to float at the entrance, instead of letting ints, floats and strings meet in the hot loop. That is good for the interpreter, and even better for the reader. For the large monthly sum they use NumPy, which does without objects. Both go together well: understand how the machine works, write normal code, and measure before you use a trick."],
      c: ["key","One type per place, stable classes, normal code. The interpreter does the rest."], on: ["spec"], o: {"mem":{"l":"The power plant again","c":["total += x with floats","FOR_ITER_LIST, BINARY_OP_ADD_FLOAT","no search in slots"],"hl":[2]}},
      f: [["spec","mem","good","FOR_ITER_LIST, BINARY_OP_ADD_FLOAT"]], note: "readings = [float(x) for x in raw]", m: ["total += x with floats","FOR_ITER_LIST, BINARY_OP_ADD_FLOAT","no search in slots"],
      table: [["Remember","Because"],["instructions learn at run time","PEP 659, since 3.11"],["guard first, then the quick way","the result is always correct"],["cache = place + version","changes to a class make it worthless"],["hints do not speed up","the interpreter looks at objects"],["the JIT is experimental","some percent, measure"]] },
  ],
  code: { title: 'PYTHON', name: "watch.py", src: `import dis

def learned(f):
    skip = ("RESUME", "LOAD_FAST", "RETURN", "STORE_FAST")
    return [i.opname for i in dis.get_instructions(f, adaptive=True) if not i.opname.startswith(skip)]

def add(a, b):
    return a + b

print("new:     ", learned(add))
for _ in range(10):
    add(1, 2)
print("ints:    ", learned(add))
print("a string:", add("x", "y"), learned(add))        # guard fails, the result is correct

for _ in range(200):
    add(1.5, 2.5)
print("floats:  ", learned(add))                       # the old bet was given up

def item(box, key):
    return box[key]

for box, key in (([7, 8], 0), ({"a": 7}, "a")):
    for _ in range(300):
        item(box, key)
    print("box[key]:", type(box).__name__, learned(item))

def hint(a: int, b: int) -> int:
    return a + b

for _ in range(10):
    hint(0.5, 0.5)
print("hints say int:", learned(hint))                 # it looks at the objects`, out: `new:      ['BINARY_OP']
ints:     ['BINARY_OP_ADD_INT']
a string: xy ['BINARY_OP_ADD_INT']
floats:   ['BINARY_OP_ADD_FLOAT']
box[key]: list ['BINARY_OP_SUBSCR_LIST_INT']
box[key]: dict ['BINARY_OP_SUBSCR_DICT']
hints say int: ['BINARY_OP_ADD_FLOAT']
` },
  codes: [{ title: 'PYTHON', name: "classes.py", src: `import dis

def form(f, start):
    return [i.opname for i in dis.get_instructions(f, adaptive=True) if i.opname.startswith(start)][0]

class Reading:
    def __init__(self, value):
        self.value = value

class Slim:
    __slots__ = ("value",)
    def __init__(self, value):
        self.value = value

def value_of(r):
    return r.value

def slim_value(r):
    return r.value

def size(x):
    return len(x)

print("new:  ", form(value_of, "LOAD_ATTR"))
for _ in range(20):
    value_of(Reading(1))
    slim_value(Slim(1))
    size("abc")
print("class:", form(value_of, "LOAD_ATTR"))           # same class, known place
print("slots:", form(slim_value, "LOAD_ATTR"))
print("len:  ", form(size, "LOAD_GLOBAL"), form(size, "CALL"))

def caches(f):
    return [(i.opname, len(i.cache_info or ())) for i in dis.get_instructions(f) if i.cache_info]

print("notes:", caches(size)[-2:])                     # kinds of notes behind each instruction

Reading.value = property(lambda self: 42)              # the class changes ...
print("after the change:", value_of(Slim(5)), type(Reading.value).__name__)`, out: `new:   LOAD_ATTR
class: LOAD_ATTR_INSTANCE_VALUE
slots: LOAD_ATTR_SLOT
len:   LOAD_GLOBAL_BUILTIN CALL_LEN
notes: [('LOAD_GLOBAL', 4), ('CALL', 2)]
after the change: 5 property
` }],
  quiz: [["When does `BINARY_OP` become `BINARY_OP_ADD_INT`?",["At compile time, if the hints say int","At run time, after a few executions with ints at this place","Only with the JIT"],1,"Each place in the bytecode learns for itself."],["A place has learned ints, and a string addition comes. What happens?",["A TypeError","The guard fails and the general form gives the correct result","The string is changed to an int"],1,"Specialisation changes the time, never the result."],["What gain do the developers report for the JIT in 3.15?",["A factor of 10","About 7 to 12 percent on average","None"],1,"And it is experimental and off by default. Single programs vary a lot."]],
  cheat: ["3.11: the interpreter replaces instructions with forms for the types it sees (PEP 659).","Special form = guard (type or version) + quick way. Otherwise back to the general form.","`dis.dis(f, adaptive=True)` shows the learned form, `show_caches=True` the notes.","Type hints do not make it faster.","Good: one type per place, all attributes in `__init__`, no changes to classes in a loop.","JIT: copy and patch, since 3.13, experimental, `PYTHON_JIT=1`.","3.15: recorder for traces, 7–12 % on average, off by default.","First algorithm, round trips, work in C, new version. Then details."],
}),
/* == end adaptive-interpreter-jit == */
/* == memory-allocator == */
'memory-allocator': lesson({
  min: 30,
  learn: ["Explain blocks, pools and arenas and their sizes","Say which requests go to pymalloc and which to the system","Explain why the memory of a process often does not fall after `del`","Tell fragmentation from a leak","Choose between pymalloc, mimalloc and malloc and use the debug mode","Keep the memory of a long-running service under control"],
  met: ["Input", "Operation", "Result"],
  boxes: [["code","Your objects","code","many, small, short-lived"],["pool","Pool","layers","16 KB, one block size"],["arena","Arena","db","1 MB from the system"],["os","Operating system","server","sees only whole arenas"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The report that stays", h: "Why does the memory not fall after the work is done?", 
      p: ["A service creates a large report on the first of each month. For this it loads a few million rows, and the process grows from 150 MB to 1.4 GB. Half a minute later the report is sent, all lists are gone, and `gc.collect()` finds nothing. But the monitoring still shows 1.3 GB, for days, until the next restart. The team looks for a leak and does not find one. There is none.",
          "Between your objects and the operating system there is a warehouse keeper: the memory allocator of CPython. It buys memory from the system in large pieces, cuts it into small ones, and gives them to your objects. If an object dies, its place goes back to the keeper, not to the system. Only a large piece that is completely empty is returned. This lesson shows how the pieces are organised, and why one survivor in the wrong place can hold a whole megabyte."],
      c: ["key","“Freed” means: free for Python. Not: given back to the operating system."], on: ["os"], o: {"mem":{"l":"The report that stays","c":["del rows","places are free for new objects","the process stays at 1.3 GB"],"hl":[2]}},
      f: [["os","mem","good","places are free for new objects"]], note: "sys.getallocatedblocks()   # falls. The memory of the process: does not", m: ["del rows","places are free for new objects","the process stays at 1.3 GB"] },
    { tag: "THEORY", n: "Why a warehouse of its own", h: "What is wrong with `malloc`?", 
      p: ["A Python program creates and destroys objects all the time. Even a loop over numbers makes a new int in each round. Most are small, less than 100 bytes, and live for microseconds. The general `malloc` of the system must handle every size, from 8 bytes to gigabytes, and it has to be safe for threads. In earlier times it was also slow for many tiny pieces, and it stored extra bytes of administration for each one.",
          "So CPython got an allocator for exactly this case, called pymalloc. It handles requests up to 512 bytes. Everything larger goes on to the system: the array of a long list, a long string, a large `bytes`. As a rule the object itself, with its header, comes from pymalloc, and its large second block from the system. This matters later: large blocks are usually returned quickly, small ones often are not. A million small objects are the difficult case."],
      c: ["key","Up to 512 bytes: pymalloc. Above: the system’s allocator."], on: ["code"], o: {"mem":{"l":"Why a warehouse of its own","c":["float, 24 bytes / list array, 8 MB","small / large","pymalloc / system"],"hl":[2]}},
      f: [["code","mem","good","small / large"]], note: "Small block threshold = 512, in 32 size classes.   /* sys._debugmallocstats() */", m: ["float, 24 bytes / list array, 8 MB","small / large","pymalloc / system"] },
    { tag: "CONCEPT", n: "Blocks and classes", h: "How large is the place that you get?", 
      p: ["Pymalloc knows only 32 sizes: 16, 32, 48 and so on up to 512 bytes. Each request is rounded up to the next one. An int of 28 bytes gets a block of 32, a string of 50 bytes one of 64. A few bytes are wasted, on average 8, but in return the administration is trivial. All blocks of one size are equal, so any free one will do. There is no search for “a gap that is large enough”.",
          "This is why the addresses of new objects are often exactly 16, 32 or 48 bytes apart, and always divisible by 16. It also explains why a new object often gets the address of one that has just died: `id` is not a number for eternity. If you use `id(x)` as a key in a dict and do not keep the object itself, sooner or later another object will have the same key. That is a real bug that occurs in caches again and again."],
      c: ["warn","An `id` is used again after the death of the object. Never keep it without the object."], on: ["pool"], o: {"mem":{"l":"Blocks and classes","c":["28 bytes for an int","rounded up to a class","block of 32 bytes"],"hl":[2]}},
      f: [["pool","mem","good","rounded up to a class"]], note: "classes: 16, 32, 48, 64, … 496, 512", m: ["28 bytes for an int","rounded up to a class","block of 32 bytes"] },
    { tag: "THEORY", n: "Pools", h: "Where do the blocks lie?", 
      p: ["A pool is a piece of 16 KB that is cut into blocks of one single size. A pool for 32 bytes has about 500 places, one for 512 only about 31. At its beginning there are 48 bytes of administration: how many blocks are in use, and where the first free one is. The free blocks form a chain: each contains the address of the next. So no additional list is needed, since the free places store it themselves.",
          "Getting a block takes a few instructions: take the first of the chain, note the next one as the first. Giving it back: write the old first address into it, note it as the new first. To find the pool of a block, the address is rounded down to 16 KB. There is no lock, because the GIL protects all this. For each size there is a list of pools that still have free places. If a pool becomes completely empty, it may be used for another size."],
      c: ["key","One pool, one size. Free blocks form a chain, so taking and returning are a few instructions."], on: ["pool"], o: {"mem":{"l":"Pools","c":["new int","first block of the chain","a few nanoseconds"],"hl":[2]}},
      f: [["pool","mem","good","first block of the chain"]], note: "pool = address & ~(16 * 1024 - 1)", m: ["new int","first block of the chain","a few nanoseconds"] },
    { tag: "THEORY", n: "Arenas", h: "What does the system see of all this?", 
      p: ["Pools come from arenas. An arena is one megabyte that pymalloc gets from the system in one go, with `mmap` on Linux or `VirtualAlloc` on Windows. It holds 64 pools. Only here does Python talk to the operating system. When the last block in the last pool of an arena becomes free, the whole megabyte is given back. As long as one single block is in use, everything stays, even if it is just an int of 28 bytes.",
          "Pymalloc tries to help itself. New pools are taken from the arena that is already the fullest, so that the emptier ones have a chance to become completely empty. This works well if a program slowly uses less memory. It does not work if long-lived objects are scattered over all arenas. And they cannot be pushed together, since an object must never move. Other languages do exactly that, the JVM for example. CPython cannot, because C code holds raw addresses."],
      c: ["key","An arena goes back only if it is completely empty. Objects cannot be moved."], on: ["arena"], o: {"mem":{"l":"Arenas","c":["1 MB arena, 1 int still alive","not empty","the megabyte stays"],"hl":[2]}},
      f: [["arena","mem","good","not empty"]], note: "1 arena = 64 pools of 16 KB   (since Python 3.10)", m: ["1 MB arena, 1 int still alive","not empty","the megabyte stays"],
      table: [["Level","Size","Contains"],["block","16 to 512 bytes","one object"],["pool","16 KB","blocks of one size"],["arena","1 MB","64 pools"],["larger than 512 bytes","any","directly from the system’s allocator"]] },
    { tag: "PROBLEM", n: "One in two hundred", h: "How few survivors keep everything?", 
      p: ["An experiment with numbers that you can repeat. The program creates 400,000 `bytes` objects of about 100 bytes. The number of arenas rises from 2 to 51. Now all are deleted: 3 arenas are left, everything has gone back. The second run is the same, but every two hundredth object stays in a list. That is half a percent, 2,000 objects, 250 KB. How many arenas are left? 51, all of them. In each megabyte there were some survivors.",
          "This is fragmentation: enough free space, but in pieces between occupied places. The report of our service does the same. While it loads millions of rows, it fills a cache here, a log entry there, an interned string. These live on after the report, scattered over the whole mountain. The free places are not lost. The next report will use them, and the process will not grow further. That is how you recognise that it is no leak."],
      c: ["warn","Half a percent of survivors is enough to keep all arenas."], bad: ["arena"], o: {"mem":{"l":"One in two hundred","c":["400,000 objects, every 200th stays","51 arenas before","51 arenas after"],"hl":[2]}},
      f: [["arena","mem","bad","51 arenas before"]], note: "keep = data[::200]; del data", m: ["400,000 objects, every 200th stays","51 arenas before","51 arenas after"] },
    { tag: "CONCEPT", n: "Leak or not", h: "How do you tell the two apart?", 
      p: ["Look at the curve over several rounds. With fragmentation the memory rises at the first large job and then stays at a level: 150, 1300, 1300, 1300. With a leak it rises with each round: 150, 400, 650, 900. So before searching, run the same job five times. The second test is `sys.getallocatedblocks()`: it counts the blocks in use. If this number returns to the old value after each round, Python has no leak, whatever the monitoring says.",
          "If the number grows, look for the owner with `tracemalloc`: take a snapshot before and after, and compare by line. It sees everything that Python’s allocators hand out. If the process grows but neither the blocks nor `tracemalloc` do, the memory is outside: in a C library that calls `malloc` itself, or in the free lists of the system’s allocator. On Linux with many threads that is a frequent case, and `MALLOC_ARENA_MAX=2` or another allocator such as jemalloc often helps."],
      c: ["key","Level after round one: fragmentation. A staircase: leak."], on: ["os"], o: {"mem":{"l":"Leak or not","c":["getallocatedblocks after each round","equal / growing","no leak / leak in Python"],"hl":[2]}},
      f: [["os","mem","good","equal / growing"]], note: "tracemalloc.start(); before = tracemalloc.take_snapshot()", m: ["getallocatedblocks after each round","equal / growing","no leak / leak in Python"],
      table: [["Process","Blocks","Meaning"],["rises once, then level","equal","normal, free places in arenas"],["rises each round","rises","leak in Python: `tracemalloc`"],["rises each round","equal","C library or the system’s allocator"]] },
    { tag: "SOLUTION", n: "Small mountains", h: "What can you do against it?", 
      p: ["The best way is not to build the mountain. Read the rows in portions, with a generator or a server-side cursor, and write the report as you go. Then the highest point is 200 MB instead of 1.4 GB, and there is nothing to return. The second way: large blocks instead of many small ones. A NumPy array or an Arrow table with ten million numbers is one block, which goes back to the system at once when it is deleted.",
          "The third way is to let the mountain stand in another process. Start the report in a child process, and with its end all its memory is gone, guaranteed. Process pools have `max_tasks_per_child` for this, Gunicorn `--max-requests`, Celery `worker_max_memory_per_child`. This is not a trick to be ashamed of, it is normal in large systems. What does not help: calling `gc.collect()` after each job. The collector finds cycles. It does not push anything together."],
      c: ["key","Portions, large blocks, or a child process that ends. `gc.collect()` does not help here."], on: ["code"], o: {"mem":{"l":"Small mountains","c":["report in a child process","child ends","all of its memory goes back"],"hl":[2]}},
      f: [["code","mem","good","child ends"]], note: "with ProcessPoolExecutor(1, max_tasks_per_child=1) as pool: pool.submit(report)", m: ["report in a child process","child ends","all of its memory goes back"] },
    { tag: "THEORY", n: "Free lists", h: "What lies in front of pymalloc?", 
      p: ["For some types even pymalloc is not quick enough. Floats, tuples, lists, dicts and a few others have a free list: when such an object dies, its memory is not given back at all, but put aside in a short list for its type, and the next object of this type takes it from there. So in a long calculation with floats the same few places are used again and again. You notice this only in one place: a new list often has the `id` of the one that was just deleted.",
          "The lists are short, some dozens up to a few thousand entries depending on the type, so they are not the reason for large memory. A full run of `gc.collect()` empties them. Each interpreter has its own, and in the free-threaded build each thread. The whole chain for a new float is therefore: free list of the type, if empty the first block of a pool, if there is none a new pool from an arena, and only if there is none either, the operating system."],
      c: ["key","Free list → pool → arena → system. Almost always the first or second step is enough."], on: ["code"], o: {"mem":{"l":"Free lists","c":["del a; b = [2]","list from the free list","often the same id"],"hl":[2]}},
      f: [["code","mem","good","list from the free list"]], note: "free list → block → pool → arena → mmap", m: ["del a; b = [2]","list from the free list","often the same id"] },
    { tag: "VERSION", n: "mimalloc", h: "Why is there a second allocator?", v: "Python 3.13", 
      p: ["Pymalloc relies on the GIL: only one thread at a time takes a block, so no lock is needed. The free-threaded build has no GIL. There CPython uses mimalloc, a modern allocator by Microsoft that is included in the source. In it each thread has its own pages, 64 KB of one block size, so threads hardly ever get in each other’s way. If a thread frees an object of another thread, it puts it into a separate list that the owner empties later.",
          "Mimalloc also has another property that this build needs: from any address it can find all living objects of a kind. The garbage collector uses this instead of the lists of the normal build. In the normal build you can try mimalloc with `PYTHONMALLOC=mimalloc`. Since 3.15 it also serves the raw domain there, that is, the large blocks and internal data for which the system’s `malloc` was used before. For most programs the difference is small. Measure if you have millions of small objects."],
      c: ["key","Normal build: pymalloc, protected by the GIL. Free-threaded build: mimalloc, own pages for each thread."], on: ["pool"], o: {"mem":{"l":"mimalloc","c":["PYTHONMALLOC=mimalloc","normal build uses the other allocator","same results, other speed and memory"],"hl":[2]}},
      f: [["pool","mem","good","normal build uses the other allocator"]], note: "PYTHONMALLOC=mimalloc python app.py", m: ["PYTHONMALLOC=mimalloc","normal build uses the other allocator","same results, other speed and memory"],
      table: [["`PYTHONMALLOC`","Meaning"],["`pymalloc`","default in the normal build"],["`mimalloc`","the one of the free-threaded build"],["`malloc`","everything to the system, good for Valgrind and ASan"],["`debug`","default allocator with protection bytes"]] },
    { tag: "CONCEPT", n: "Protection bytes", h: "How do you find a C extension that writes too far?", 
      p: ["In Python code you cannot write behind an object. In a C extension you can, and then the program crashes minutes later at a completely different place. For this there is the debug mode: `PYTHONMALLOC=debug` or `python -X dev`. Then each block gets eight bytes with the value `0xFD` in front of it and behind it. When the block is freed, they are checked. If one has changed, Python stops with a message that shows the address, the size and, with `tracemalloc`, the line where the block was created.",
          "New memory is filled with `0xCD`, freed memory with `0xDD`. So if you see an address like `0xDDDDDDDD` in a crash, someone has used an object after its death: a missing `Py_INCREF`. A third check finds calls without the GIL. The mode costs some time and memory, so use it in tests, not in production. Everybody who uses their own C or Cython code should run the test suite with `-X dev` once per night."],
      c: ["key","`0xFD` border, `0xCD` new, `0xDD` freed. `python -X dev` switches the checks on."], on: ["pool"], o: {"mem":{"l":"Protection bytes","c":["C code writes byte 11 of 10","border 0xFD changed","“bad trailing pad byte”"],"hl":[2]}},
      f: [["pool","mem","good","border 0xFD changed"]], note: "python -X dev -m pytest", m: ["C code writes byte 11 of 10","border 0xFD changed","“bad trailing pad byte”"] },
    { tag: "INTERVIEW", n: "The favourite question", h: "“I deleted the list, why is the memory still used?”", 
      p: ["A good answer has three levels. “First: `del` removes a name. If somebody else still holds the list, nothing is freed; I check that with `gc.get_referrers` or `tracemalloc`. Second: if the objects are really dead, their blocks go back to pymalloc, not to the system. Third: pymalloc returns only complete arenas of one megabyte, and single survivors keep them.” With this you have separated references, allocator and system.",
          "Then say what you would do: “I run the job several times. If the process stays at a level, it is not a leak, and I ask whether the peak itself is a problem. If so, I process in portions or in a child process.” Two more points are popular. Is `gc.collect()` a solution? No, only for cycles. Does Python compact its memory? No, objects have fixed addresses. And a number that shows practice: arenas have had 1 MB instead of 256 KB since 3.10."],
      c: ["key","Three levels: references, blocks in pymalloc, whole arenas for the system."], on: ["os"], o: {"mem":{"l":"The favourite question","c":["“Is it a leak?”","run the job five times","level = no, staircase = yes"],"hl":[2]}},
      f: [["os","mem","good","run the job five times"]], note: "“del removes a name, the refcount frees the block, only an empty arena goes back.”", m: ["“Is it a leak?”","run the job five times","level = no, staircase = yes"] },
    { tag: "RECAP", n: "The report again", h: "What has the team changed?", 
      p: ["First they measured: five reports one after the other, the process stayed at 1.3 GB, and `sys.getallocatedblocks()` was the same after each. So no leak. Then they looked at the peak. The rows are now read in portions of 10,000, and the sums are calculated on the way. The highest point is 210 MB. For the yearly report, which really needs everything at once, a child process is started. When it ends, its memory is gone.",
          "And they changed the alarm. It no longer fires at a high level, but at a growth over several days, because that is what a leak looks like. The view from this lesson helps in every such case: which layer am I talking about? Your references decide whether an object lives. Pymalloc decides which place it gets. The arena decides whether the system gets something back. Whoever keeps these three apart does not search for leaks that do not exist."],
      c: ["key","Lower the peak or let it stand in a child process. Watch the growth, not the level."], on: ["os"], o: {"mem":{"l":"The report again","c":["rows in portions of 10,000","peak 1.4 GB → 210 MB","nothing to return"],"hl":[2]}},
      f: [["os","mem","good","peak 1.4 GB → 210 MB"]], note: "for part in batched(rows, 10_000): total += summarise(part)", m: ["rows in portions of 10,000","peak 1.4 GB → 210 MB","nothing to return"],
      table: [["Remember","Because"],["up to 512 bytes: pymalloc","32 sizes in steps of 16"],["block → pool 16 KB → arena 1 MB","only empty arenas go back"],["few survivors keep much","objects cannot be moved"],["level = normal, staircase = leak","compare several rounds"],["big peaks in a child process","its end returns everything"]] },
  ],
  code: { title: 'PYTHON', name: "arenas.py", py: "3.14", local: "starts processes and reads the statistics of pymalloc", src: `import re
import subprocess
import sys

child = """
import sys
def show():
    sys._debugmallocstats()                               # writes to stderr
show()
data = [bytes(80) + b"x" for _ in range(400_000)]         # 113 bytes, blocks of 128
show()
keep = data[::200] if sys.argv[1] == "some" else []
del data
show()
"""

def arenas(mode):
    text = subprocess.run([sys.executable, "-c", child, mode], capture_output=True, text=True).stderr
    return [int(n) for n in re.findall(r"arenas allocated current\\s+=\\s+(\\d+)", text)]

for mode, meaning in (("none", "all deleted"), ("some", "1 of 200 stays")):
    start, full, after = arenas(mode)
    print(f"{meaning:15} full: about {round(full, -1)} arenas, after: {'almost all returned' if after < 10 else 'all still there' if after == full else after}")

text = subprocess.run([sys.executable, "-c", child, "none"], capture_output=True, text=True).stderr
print(re.search(r"Small block threshold.*", text).group())
print(re.search(r"\\* (\\d+) bytes/arena", text).group(1), "bytes per arena,",
      re.search(r"unused pools \\* (\\d+) bytes", text).group(1), "bytes per pool")`, out: `all deleted     full: about 50 arenas, after: almost all returned
1 of 200 stays  full: about 50 arenas, after: all still there
Small block threshold = 512, in 32 size classes.
1048576 bytes per arena, 16384 bytes per pool
` },
  codes: [{ title: 'PYTHON', name: "blocks.py", py: "3.14", local: "counts the blocks of a 64-bit build", src: `import sys
import tracemalloc

def block(size):                                    # what pymalloc hands out for a request
    return "system" if size > 512 else (size + 15) // 16 * 16

print({n: block(n) for n in (1, 16, 24, 28, 50, 512, 513)})

things = [object() for _ in range(2000)]
steps = [id(b) - id(a) for a, b in zip(things, things[1:])]
print("most frequent distance:", max(set(steps), key=steps.count), "| all divisible by 16:", all(id(t) % 16 == 0 for t in things))

before = sys.getallocatedblocks()
many = [object() for _ in range(1000)]
print("new blocks:", round(sys.getallocatedblocks() - before, -2))
del many
print("after del: ", round(sys.getallocatedblocks() - before, -2))      # the keeper has them back

a = [1]
old = id(a)
del a
b = [2]
print("same place:", id(b) == old)                  # from the free list: an id is no identity card

tracemalloc.start()
first = tracemalloc.take_snapshot()
cache = [bytes(1000) for _ in range(1000)]
second = tracemalloc.take_snapshot()
top = second.compare_to(first, "lineno")[0]
print("grown by about", round(top.size_diff / 1e6, 1), "MB in line", top.traceback[0].lineno)`, out: `{1: 16, 16: 16, 24: 32, 28: 32, 50: 64, 512: 512, 513: 'system'}
most frequent distance: 16 | all divisible by 16: True
new blocks: 1000
after del:  0
same place: True
grown by about 1.0 MB in line 27
` }],
  quiz: [["Which requests does pymalloc handle itself?",["All","Up to 512 bytes","Only ints and floats"],1,"In 32 size classes. Larger ones go to the system’s allocator."],["When does an arena go back to the operating system?",["When it is half empty","When all its blocks are free","At `gc.collect()`"],1,"One living int is enough to keep the whole megabyte."],["A process grows at the first big job and then stays at this level. What is it?",["A leak","Free places in arenas, which the next job will use","An error of the GIL"],1,"A leak would grow with each round."]],
  cheat: ["Up to 512 bytes: pymalloc. Sizes 16, 32, … 512. Larger: the system.","Block → pool (16 KB, one size) → arena (1 MB, 64 pools).","Only an empty arena goes back to the system. Objects are never moved.","0.5 % survivors kept all 51 arenas in the test.","Level after round one: normal. Staircase: leak → `tracemalloc`.","`sys.getallocatedblocks()` counts blocks in use, `sys._debugmallocstats()` shows all.","Against peaks: portions, large arrays, child process (`max_tasks_per_child`).","`PYTHONMALLOC=mimalloc | malloc | debug` · `python -X dev` for C extensions."],
}),
/* == end memory-allocator == */
/* == gc-internals == */
'gc-internals': lesson({
  min: 30,
  learn: ["Explain why reference counting needs a second mechanism","Follow the algorithm that finds dead cycles, step by step","Say what the three generations and the thresholds do","Describe the order at the end: weak references, finalisers, clearing","Use `gc.freeze`, `gc.disable` and `gc.collect` at the right places","Know what changed in 3.14.0, 3.14.5 and 3.15"],
  met: ["Input", "Operation", "Result"],
  boxes: [["obj","Containers","layers","objects that can refer to others"],["gc","Collector","gear","finds dead cycles"],["gen","Generations","db","young, middle, old"],["end","Finaliser","x","the last action of an object"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Two that hold each other", h: "Why do rooms of a chat server never disappear?", 
      p: ["A chat server has rooms and members. A room has a list of its members, and each member has an attribute `room`. When all people have left, the server deletes the room from its table. No name leads to it any more. But the room still holds its members, and each member holds the room. The reference counts of all stand at 1 or higher, so nobody is freed. The group floats in memory like an island without a bridge.",
          "Reference counting is quick and immediate, but it sees only the number, not where the references come from. For such cycles CPython has a second mechanism, the cyclic garbage collector in the module `gc`. It looks from time to time for groups that are held only by themselves. This lesson shows how it finds them without knowing the roots of your program, when it runs, what it costs, and in which order things happen at the end."],
      c: ["key","The reference count frees almost everything at once. The collector is only for cycles."], on: ["obj"], o: {"mem":{"l":"Two that hold each other","c":["room ↔ members, no name left","each count ≥ 1","alive until the collector comes"],"hl":[2]}},
      f: [["obj","mem","good","each count ≥ 1"]], note: "del rooms[\"python\"]   # the count does not reach zero", m: ["room ↔ members, no name left","each count ≥ 1","alive until the collector comes"] },
    { tag: "THEORY", n: "Who is watched?", h: "Must the collector look at every object?", 
      p: ["A cycle needs objects that can hold other objects. An int, a string or a float cannot do this, so the collector ignores them. It watches only containers: lists, dicts, sets, tuples, instances of your classes, functions, frames. These have 16 additional bytes in front of their header, two pointers, with which they are linked into a chain. If a container is created, it is hung in; if its count reaches zero, it is taken out. `gc.is_tracked(x)` tells you whether an object is in the chain.",
          "Tuples are a special case. A tuple that contains only numbers and strings can never be part of a cycle and never changes. So it is not tracked; since 3.14 this is decided when it is created, before that the collector removed it at its first visit. A list of tuples with numbers is therefore cheaper for the collector than a list of small dicts or lists. With millions of records you can measure this difference clearly."],
      c: ["key","Only containers are tracked. Numbers, strings and tuples of them cost the collector nothing."], on: ["obj"], o: {"mem":{"l":"Who is watched?","c":["(1, \"a\") / [1, \"a\"]","can it hold a cycle?","not tracked / tracked"],"hl":[2]}},
      f: [["obj","mem","good","can it hold a cycle?"]], note: "gc.is_tracked([]), gc.is_tracked((1, 2))   # True, False", m: ["(1, \"a\") / [1, \"a\"]","can it hold a cycle?","not tracked / tracked"] },
    { tag: "THEORY", n: "The trick", h: "How do you find an island without knowing the roots?", 
      p: ["Many collectors start at the roots, that is, at global names and stacks, and mark all that can be reached. CPython cannot do this safely, because C extensions hold references that nobody knows about. So it turns the question round. It takes a group of containers, copies the count of each one, and then goes through all references inside the group. For each reference from A to B it lowers the copy of B by one.",
          "What is left over? If a copy still has a value above zero, there must be a reference from outside: a name, a frame, C code. This object is alive, and so is all that it can reach. If the copy is zero, the object is held only from within the group, at least so far. After the living ones have passed on their life to everything they reach, the rest is garbage. For our room: count 2 for two members, two references from inside, zero left. Dead."],
      c: ["key","Copy of the count minus the references from inside = references from outside. Zero everywhere: garbage."], on: ["gc"], o: {"mem":{"l":"The trick","c":["room: count 2","− 2 references from its members","0 from outside"],"hl":[2]}},
      f: [["gc","mem","good","− 2 references from its members"]], note: "gc_refs[b] -= 1   for every reference a → b inside the group", m: ["room: count 2","− 2 references from its members","0 from outside"] },
    { tag: "CASE", n: "Calculated by hand", h: "Is a member with a name still alive?", 
      p: ["Take four objects: room A with members Ann and Ben, room B with member Cem. Ann’s object is also in the global table `online`. Counts: room A 2, Ann 2, Ben 1, room B 1, Cem 1. Now subtract the references from inside: Ann and Ben point to room A, minus 2, so 0. Room A points to Ann, 2 − 1 = 1, and to Ben, 0. Room B and Cem each end at 0. Only Ann has a rest.",
          "Now the second pass. Ann is alive, so everything that she reaches is alive: she points to room A, and room A points to Ben. All three are saved, although two of them had a zero. Room B and Cem were reached by nobody. They are garbage. So a single forgotten reference to one member holds the entire room with all other members. That is the usual form of a leak in Python: not a lost cycle, but a global table that holds one end."],
      c: ["warn","The collector frees no living cycle. One reference from outside holds the whole group."], on: ["gc"], o: {"mem":{"l":"Calculated by hand","c":["online → Ann → room A → Ben","one external reference","three objects alive"],"hl":[2]}},
      f: [["gc","mem","good","one external reference"]], note: "gc.get_referrers(ann)   # who holds her?", m: ["online → Ann → room A → Ben","one external reference","three objects alive"],
      table: [["Object","Count","From inside","Rest","Result"],["Ann","2","1","1","alive"],["room A","2","2","0","alive, reached from Ann"],["Ben","1","1","0","alive, reached from room A"],["room B","1","1","0","garbage"],["Cem","1","1","0","garbage"]] },
    { tag: "CONCEPT", n: "Three generations", h: "Does it have to look at everything each time?", 
      p: ["Most objects die young. An object that has survived several checks will probably live much longer: modules, classes, caches, configuration. So the collector sorts the containers into three generations. New ones begin in generation 0. When this is examined, the survivors move to generation 1, and from there to generation 2. The young one is small and is examined often, the old one is large and is examined rarely.",
          "`gc.get_threshold()` shows `(2000, 10, 10)`. The first number: a run of generation 0 starts when 2,000 more containers have been created than destroyed. The second: after more than ten such runs generation 1 is examined as well. For the oldest there is an additional condition: only when the objects waiting there are more than a quarter of those that have already been checked. Without it a program that builds up a large structure would examine all of it again and again."],
      c: ["key","Young often, old rarely. A run starts by the number of new containers, not by time."], on: ["gen"], o: {"mem":{"l":"Three generations","c":["2,000 more containers created than freed","generation 0","survivors move to generation 1"],"hl":[2]}},
      f: [["gen","mem","good","generation 0"]], note: "gc.get_threshold()   # (2000, 10, 10), up to 3.12: (700, 10, 10)", m: ["2,000 more containers created than freed","generation 0","survivors move to generation 1"] },
    { tag: "VERSION", n: "There and back", h: "What was the “incremental collector”?", v: "Python 3.14", 
      p: ["A run over the oldest generation stops the whole program. With a million small dicts and lists it takes more than 100 milliseconds, and a server notices that. For this reason Python 3.14.0 got an incremental collector: only two generations, and the old one was examined in small slices. The pauses became much shorter. In practice, however, the memory of some programs rose clearly, because garbage was found later.",
          "So the developers took it back. Since 3.14.5 the collector with three generations from 3.13 is at work again, and so it is in 3.15. This is unusual within a series, and it means: 3.14.0 to 3.14.4 behave differently from later versions. If you measured your program with one of them, measure again. For you as a user little changes, since the interface is the same. In 3.15 `gc.get_stats()` also shows how long the runs took (`duration`) and how many objects were examined (`candidates`)."],
      c: ["warn","3.14.0–3.14.4: incremental. 3.14.5 and later, and 3.15: three generations again."], on: ["gc"], o: {"mem":{"l":"There and back","c":["gc.get_stats()[2] in 3.15","collections, collected, candidates, duration","how long did the full runs take?"],"hl":[2]}},
      f: [["gc","mem","good","collections, collected, candidates, duration"]], note: "sys.version_info >= (3, 14, 5)", m: ["gc.get_stats()[2] in 3.15","collections, collected, candidates, duration","how long did the full runs take?"] },
    { tag: "THEORY", n: "The order at the end", h: "What happens to an island that was found?", 
      p: ["The collector must be careful, since at the end your own code can run: `__del__` methods and callbacks of weak references. The order is fixed. First the weak references to the objects are cleared and their callbacks are called. From now on `ref()` returns `None`. Then the finalisers run: `__del__` of all objects in the group, and all these objects are still complete at that moment, so a member can still read `self.room.name`.",
          "Then comes a question: has a finaliser rescued one of the objects, for example by putting it into a global list? This is called resurrection. If so, the group is examined once more, and the rescued part stays alive. Only then are the links cut: `tp_clear` empties lists and dicts, the counts fall to zero, and everything goes the normal way. `__del__` is called only once per object, even if it was rescued and dies again later. Since Python 3.4 cycles with `__del__` are collected without problems."],
      c: ["key","Weak references → `__del__` → check for rescue → cut the links."], on: ["end"], o: {"mem":{"l":"The order at the end","c":["room and member, both with __del__","both run on complete objects","then the memory is free"],"hl":[2]}},
      f: [["end","mem","good","both run on complete objects"]], note: "PEP 442: Safe object finalization (3.4)", m: ["room and member, both with __del__","both run on complete objects","then the memory is free"] },
    { tag: "PROBLEM", n: "`__del__` is no `close`", h: "Why should you not tidy up in `__del__`?", 
      p: ["A member object closes its network connection in `__del__`. In the test this works, since the count reaches zero at once. In production room and member form a cycle, so `__del__` runs only at some later run of the collector: after seconds, after minutes, or, if hardly any new containers are created, not for hours. In the meantime the connection stays open. At the end of the program it is not even guaranteed that `__del__` is called at all.",
          "There are more traps. An exception in `__del__` cannot be caught, it is only printed. The method can run in any thread, at a moment when that thread holds a lock. Therefore: a `with` block or an explicit `close()` for everything that has to be released. As a safety net `weakref.finalize(obj, function, …)` is better, since it does not touch the object itself, runs only once, and is also called at the end of the program."],
      c: ["warn","`__del__` comes at an unknown time and in an unknown thread. Resources belong in `with`."], bad: ["end"], o: {"mem":{"l":"`__del__` is no `close`","c":["connection closed in __del__, object in a cycle","waits for the collector","open for minutes"],"hl":[2]}},
      f: [["end","mem","bad","waits for the collector"]], note: "weakref.finalize(self, sock.close)   # the safety net", m: ["connection closed in __del__, object in a cycle","waits for the collector","open for minutes"] },
    { tag: "SOLUTION", n: "Without a cycle", h: "How do you avoid that the collector is needed?", 
      p: ["The cleanest way is to have no cycle. In many structures one direction is the owner and the other only a look back: parent and child, room and member, document and page. The look back may be a weak reference: `self._room = weakref.ref(room)`, and a property returns `self._room()`. Then the room’s count reaches zero as soon as the table lets it go, and all is freed at once, without a run of the collector.",
          "For tables there are finished classes: `WeakValueDictionary` for a cache that does not keep its values alive, `WeakKeyDictionary` for additional data about objects, `WeakSet` for listeners. But do not overdo it. A weak reference has to be checked for `None` at each access. A few cycles are no problem, the collector is made for them. The effort is worth it for large objects, for resources and for groups that are created and dropped in large numbers."],
      c: ["key","The owner holds strongly, the way back is weak. Then the count is enough."], on: ["obj"], o: {"mem":{"l":"Without a cycle","c":["member._room = weakref.ref(room)","del rooms[\"python\"]","room freed at once"],"hl":[2]}},
      f: [["obj","mem","good","del rooms[\"python\"]"]], note: "self._room = weakref.ref(room)", m: ["member._room = weakref.ref(room)","del rooms[\"python\"]","room freed at once"] },
    { tag: "TRADE-OFF", n: "The cost", h: "When does the collector get expensive?", 
      p: ["A full run costs time in proportion to the living containers, not to the garbage. A service with ten million objects in a cache pays for all of them each time, although nothing changes there. A typical moment is loading: if a program builds a million dicts, the counter rises steadily, and the young generation is examined hundreds of times, without finding anything. In our test building took 0.65 seconds with the collector and 0.21 without.",
          "So for a loading phase you may write `gc.disable()`, load, `gc.enable()`, in a `try … finally`. Some large services have switched the collector off completely. This is possible if you know exactly that you create no cycles, or if the workers are restarted regularly. For most programs, however, the default is right. First measure: `gc.callbacks` calls your function before and after each run, so you can write the duration into your metrics."],
      c: ["key","The price depends on the living containers. While loading, a pause of the collector is worth it."], on: ["gc"], o: {"mem":{"l":"The cost","c":["build 1,000,000 dicts","with / without collector","0.65 s / 0.21 s"],"hl":[2]}},
      f: [["gc","mem","good","with / without collector"]], note: "gc.disable()\\ntry: data = load()\\nfinally: gc.enable()", m: ["build 1,000,000 dicts","with / without collector","0.65 s / 0.21 s"] },
    { tag: "CONCEPT", n: "freeze and fork", h: "What does `gc.freeze()` do?", 
      p: ["A web server such as Gunicorn can load the application first and then create its workers with `fork`. The workers then share the memory pages of the parent as long as nobody writes to them. But the collector writes: for its calculation it stores the copy of the count in the 16 bytes in front of each object. After the first full run nearly all pages have been copied, and the memory for eight workers is eight times as large.",
          "`gc.freeze()` moves all existing objects into a permanent generation, which is never examined. The recommended order: `gc.disable()` early in the parent, load everything, `gc.freeze()` directly before the `fork`, `gc.enable()` in the child. This has a second use, even without `fork`: after the start of a large service call `gc.freeze()`, and all full runs will skip the modules, classes and configuration. In our test a run over a million objects fell from 127 milliseconds to practically nothing."],
      c: ["key","`freeze` = “these live for ever, do not look at them again”."], on: ["gen"], o: {"mem":{"l":"freeze and fork","c":["load, gc.freeze(), fork","the collector does not write to these pages","common memory stays common"],"hl":[2]}},
      f: [["gen","mem","good","the collector does not write to these pages"]], note: "gc.disable(); load(); gc.freeze(); os.fork()", m: ["load, gc.freeze(), fork","the collector does not write to these pages","common memory stays common"] },
    { tag: "INTERVIEW", n: "From count to cycle", h: "How do you answer “How does Python manage memory”?", 
      p: ["A structure that works: “Each object has a reference count. If it falls to zero, the object is freed at once. That covers most objects. Cycles never reach zero, so there is a second collector for containers. It copies the counts, subtracts the references inside the group, and what has nothing left and is not reached from a living object is garbage. It works in generations, because most objects die young.”",
          "Then you can choose what to add. For performance: a full run costs in proportion to the living objects, `freeze` helps for services. For design: `with` instead of `__del__`, weak references for the way back. For versions: the incremental collector in 3.14.0 was taken back in 3.14.5. And one difference shows real understanding: in the free-threaded build there are no generations; there all threads are stopped for a run, and the objects are found through the allocator."],
      c: ["key","Count for all, collector for cycles, generations for speed."], on: ["gc"], o: {"mem":{"l":"From count to cycle","c":["“Can Python have memory leaks?”","references that somebody forgets","yes, and `gc` does not help"],"hl":[2]}},
      f: [["gc","mem","good","references that somebody forgets"]], note: "“Refcounts free immediately, the cyclic GC handles what refcounts cannot see.”", m: ["“Can Python have memory leaks?”","references that somebody forgets","yes, and `gc` does not help"] },
    { tag: "RECAP", n: "The rooms again", h: "What does the chat server do now?", 
      p: ["The members have a weak reference to their room. If a room is deleted from the table, its count is zero, and the whole group goes at once. Connections are closed in an `async with` block, not in `__del__`. After loading its configuration the server calls `gc.freeze()`. And a small function in `gc.callbacks` measures the full runs. The dashboard now shows a run of 15 milliseconds every few minutes, and nobody has to worry about it.",
          "The search for the original leak ended elsewhere, by the way. The rooms did not only form cycles, there was also a global dict `last_message` which held one member per room. No collector in the world could have helped there, because these objects were reachable. So the first question is always: who still holds it? Only when the answer is “nobody but the group itself” is the collector responsible."],
      c: ["key","First look for a forgotten reference. Then avoid cycles. Then think about the collector."], on: ["obj"], o: {"mem":{"l":"The rooms again","c":["weak way back + with + freeze","rooms die at once","short, rare runs"],"hl":[2]}},
      f: [["obj","mem","good","rooms die at once"]], note: "gc.callbacks.append(measure)", m: ["weak way back + with + freeze","rooms die at once","short, rare runs"],
      table: [["Remember","Because"],["only containers are tracked","others cannot build cycles"],["copy of the count − inner references","what is left comes from outside"],["`(2000, 10, 10)`","started by the number of new containers"],["`__del__` runs late, once","resources belong in `with`"],["`gc.freeze()` after loading","permanent objects are skipped"]] },
  ],
  code: { title: 'PYTHON', name: "collector.py", src: `# The algorithm of the collector, on a small picture of memory: who refers to whom?
refs = {
    "online": ["ann"],                          # a global table: not part of the group
    "room A": ["ann", "ben"], "ann": ["room A"], "ben": ["room A"],
    "room B": ["cem"], "cem": ["room B"],
}
group = ["room A", "ann", "ben", "room B", "cem"]          # the containers that are examined

count = {name: 0 for name in group}                        # the real reference counts
for targets in refs.values():
    for t in targets:
        count[t] += 1
print("counts:     ", count)

rest = dict(count)                                         # step 1: a copy ...
for name in group:
    for t in refs[name]:                                   # ... minus references from inside
        rest[t] -= 1
print("from outside:", rest)

alive, todo = set(), [n for n in group if rest[n] > 0]     # step 2: life is passed on
while todo:
    name = todo.pop()
    if name not in alive:
        alive.add(name)
        todo += refs[name]

print("alive:  ", sorted(alive))
print("garbage:", [n for n in group if n not in alive])`, out: `counts:      {'room A': 2, 'ann': 2, 'ben': 1, 'room B': 1, 'cem': 1}
from outside: {'room A': 0, 'ann': 1, 'ben': 0, 'room B': 0, 'cem': 0}
alive:   ['ann', 'ben', 'room A']
garbage: ['room B', 'cem']
` },
  codes: [{ title: 'PYTHON', name: "rooms.py", src: `import gc
import weakref

class Room:
    def __init__(self, name):
        self.name, self.members = name, []
    def __del__(self):
        print("  __del__ room", self.name, "with", len(self.members), "member")

class Member:
    def __init__(self, room, weak):
        self._room = weakref.ref(room) if weak else (lambda: room)
        room.members.append(self)

gc.disable()                                    # so that no run comes in between

print("strong way back:")
room = Room("A")
Member(room, weak=False)
watch = weakref.ref(room, lambda ref: print("  weak reference cleared"))
del room
print("  after del:", "alive" if watch() else "gone")
gc.collect()
print("  after collect:", "alive" if watch() else "gone")

print("weak way back:")
room = Room("B")
Member(room, weak=True)
del room                                        # the count is enough
print("  gone at once")

class Phoenix:
    def __del__(self):
        saved.append(self)                      # rescues itself, but only once

saved = []
p = Phoenix()
p.me = p
del p
gc.collect()
print("rescued:", len(saved), "| finalised:", gc.is_finalized(saved[0]))
saved.clear()
gc.collect()
print("second death, __del__ is not called again:", len(saved))
gc.enable()

print("tracked:", gc.is_tracked([1]), gc.is_tracked(room_list := [Room]), "| not tracked:", gc.is_tracked("a"), gc.is_tracked(1.5))`, out: `strong way back:
  after del: alive
  weak reference cleared
  __del__ room A with 1 member
  after collect: gone
weak way back:
  __del__ room B with 1 member
  gone at once
rescued: 1 | finalised: True
second death, __del__ is not called again: 0
tracked: True True | not tracked: False False
` }, { title: 'PYTHON', name: "runs.py", py: "3.14", local: "three generations need 3.14.5 or newer, the browser has 3.14.2", src: `import gc

print("thresholds:", gc.get_threshold())

log = []
def measure(phase, info):
    if phase == "stop":
        log.append((info["generation"], info["collected"]))

gc.collect()
gc.callbacks.append(measure)
for generation in (0, 1, 2):
    x = []
    x.append(x)                                 # a small cycle
    del x
    gc.collect(generation)
gc.callbacks.remove(measure)
print("runs (generation, collected):", log)

gc.freeze()
print("frozen:", gc.get_freeze_count() > 1000)
gc.unfreeze()
print("after unfreeze:", gc.get_freeze_count())

def runs_while_building(n):
    before = gc.get_stats()[0]["collections"]
    data = [{"id": i} for i in range(n)]
    return gc.get_stats()[0]["collections"] - before

print("200,000 dicts, runs of generation 0: about", round(runs_while_building(200_000), -1))
gc.disable()
print("switched off:", runs_while_building(200_000))
gc.enable()`, out: `thresholds: (2000, 10, 10)
runs (generation, collected): [(0, 1), (1, 1), (2, 1)]
frozen: True
after unfreeze: 0
200,000 dicts, runs of generation 0: about 90
switched off: 0
` }],
  quiz: [["How does the collector find out that a cycle is dead?",["It starts from all global names","It subtracts the references from inside the group from a copy of the counts","It waits until the objects are old"],1,"What is left are references from outside. Without any, and not reached by a living object, it is garbage."],["What starts a run of generation 0?",["A timer","More containers created than freed, by the threshold","A low amount of memory"],1,"By default 2,000. That is why building large structures triggers many runs."],["What is `gc.freeze()` good for?",["It stops the program","All present objects are ignored by later runs: good before fork and after loading","It makes objects immutable"],1,"The collector does not write to their memory any more, so pages stay shared."]],
  cheat: ["Reference count: frees at once. Collector: only for cycles of containers.","Copy of the count − references from inside = references from outside.","Generations 0, 1, 2 · `gc.get_threshold()` → `(2000, 10, 10)`.","3.14.0–3.14.4 incremental, from 3.14.5 and in 3.15 three generations again.","End: weak references → `__del__` (once) → check for rescue → cut the links.","Resources: `with` / `close()`. Safety net: `weakref.finalize`.","Way back as `weakref.ref`: no cycle, freed at once.","Loading: `gc.disable()` … `gc.enable()`. After loading or before fork: `gc.freeze()`."],
}),
/* == end gc-internals == */
/* == import-hooks == */
'import-hooks': lesson({
  min: 30,
  learn: ["Follow an `import` from `sys.modules` to the finished module","Explain finder, spec and loader and their tasks","Write an importer that loads modules from a dict or from TOML files","Know the traps: half-finished modules, second imports, `reload`","Explain what a lazy import does inside Python 3.15","Decide between lazy imports, local imports and faster modules"],
  met: ["Input", "Operation", "Result"],
  boxes: [["stmt","import x","code","statement in your code"],["cache","sys.modules","db","all loaded modules"],["finder","Finder","search","knows where it is: spec"],["loader","Loader","gear","creates and fills the module"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Two wishes", h: "How far can you bend `import`?", 
      p: ["A shop system has two wishes. First: the price rules of each customer are stored in a database, as small Python texts. The program should be able to write `from rules import vip`, as if there were a file. Second: the command-line tool of the shop needs 1.8 seconds even for `shop --help`, because at the beginning it imports pandas, an HTTP library and forty modules of its own, of which `--help` needs none.",
          "Both wishes lead to the same place. `import` is not a fixed built-in thing that reads files. It is a short protocol with exchangeable parts, and nearly everything is written in Python, in the module `importlib`. You can add your own parts: pytest does it to rewrite assertions, and zip files on `sys.path` work in this way. And since Python 3.15 the statement can be postponed, with the new word `lazy`. This lesson shows the machine first and then both solutions."],
      c: ["key","`import` is a protocol: look into the cache, ask finders, let a loader work."], on: ["stmt"], o: {"mem":{"l":"Two wishes","c":["from rules import vip","no file anywhere","your own finder answers"],"hl":[2]}},
      f: [["stmt","mem","good","no file anywhere"]], note: "python -X importtime -c \"import shop\"", m: ["from rules import vip","no file anywhere","your own finder answers"] },
    { tag: "THEORY", n: "The way of an import", h: "What happens at `import prices`?", 
      p: ["First Python looks into `sys.modules`, a normal dict from names to modules. If the name is there, that is all: the module is bound to the name in your file. So the second import in a program costs almost nothing, and the code of a module runs only once. If it is not there, Python goes through the list `sys.meta_path` and asks each finder: do you know “prices”? The first one that answers with a spec wins. If all say `None`, there is a `ModuleNotFoundError`.",
          "With the spec a new, empty module object is created. It is put into `sys.modules` at once, before its code runs. Then the loader executes the code, with the dict of the module as its globals. If an exception occurs, the entry is taken out again. At the very end the name is bound in the importing file. For `import a.b.c` this happens three times, one after the other: `a`, `a.b`, `a.b.c`, and each part becomes an attribute of the one before."],
      c: ["key","`sys.modules` → `sys.meta_path` → spec → empty module → entry → execute → bind the name."], on: ["cache"], o: {"mem":{"l":"The way of an import","c":["import prices, second time","found in sys.modules","nothing is executed"],"hl":[2]}},
      f: [["cache","mem","good","found in sys.modules"]], note: "sys.modules[\"prices\"]", m: ["import prices, second time","found in sys.modules","nothing is executed"] },
    { tag: "CONCEPT", n: "Finder, spec, loader", h: "Who does what?", 
      p: ["The finder answers only one question: where is it? Its method `find_spec(fullname, path, target=None)` returns a `ModuleSpec` or `None`. The spec is a slip of paper with all that is needed: the name, the `loader`, the `origin` for messages, and for packages `submodule_search_locations`. You can see it afterwards on each module as `__spec__`. `importlib.util.find_spec(\"pandas\")` gives you a spec without loading the module, a good test for whether something is installed.",
          "The loader does the work. `create_module(spec)` may return a module object of its own; mostly it returns `None`, then Python takes a normal one. `exec_module(module)` fills it. That is all: two classes, or one class with three methods. Python itself has three finders in `sys.meta_path`: one for modules in C that are built in, one for “frozen” ones such as parts of `importlib`, and the `PathFinder`, which goes through `sys.path`."],
      c: ["key","Finder: where? → spec. Loader: create and execute."], on: ["finder"], o: {"mem":{"l":"Finder, spec, loader","c":["importlib.util.find_spec(\"json\")","finder only","spec with origin, nothing is executed"],"hl":[2]}},
      f: [["finder","mem","good","finder only"]], note: "[f.__name__ for f in sys.meta_path]   # BuiltinImporter, FrozenImporter, PathFinder", m: ["importlib.util.find_spec(\"json\")","finder only","spec with origin, nothing is executed"],
      table: [["Part","Method","Returns"],["finder","`find_spec(name, path, target)`","`ModuleSpec` or `None`"],["spec","–","name, loader, origin, search locations"],["loader","`create_module(spec)`","module or `None`"],["loader","`exec_module(module)`","nothing, fills the module"]] },
    { tag: "CASE", n: "Rules from a dict", h: "How do you import something that is not a file?", 
      p: ["For the first wish we write one class that is finder and loader. `find_spec` looks whether the name is `rules` or begins with `rules.`. If not, it returns `None`, and the next finder has its turn. If so, it returns `importlib.util.spec_from_loader(name, self, is_package=…)`. `exec_module` fetches the text, compiles it with a speaking name such as `<rule vip>`, and executes it: `exec(code, module.__dict__)`. With `sys.meta_path.append(…)` it is active.",
          "From now on `from rules import vip` works, with everything that belongs to it: the module is in `sys.modules`, it is executed only once, `vip.__spec__` shows its origin, and an error in a rule gives a traceback with the name of the rule. Put it at the end of the list, not at the beginning, so that no normal import becomes slower. And think of safety: code from a database is code. Whoever can write there can do everything that your program can do."],
      c: ["warn","`find_spec` has to return `None` for foreign names, or you break all other imports."], on: ["loader"], o: {"mem":{"l":"Rules from a dict","c":["from rules import vip","RuleImporter.find_spec → exec_module","module from the database"],"hl":[2]}},
      f: [["loader","mem","good","RuleImporter.find_spec → exec_module"]], note: "sys.meta_path.append(RuleImporter(load_text))", m: ["from rules import vip","RuleImporter.find_spec → exec_module","module from the database"] },
    { tag: "THEORY", n: "Path and hooks", h: "What does the PathFinder do with `sys.path`?", 
      p: ["The `PathFinder` goes through the entries of `sys.path`. For each it needs a finder that understands this kind of place. For this there is a second list, `sys.path_hooks`. Each hook is a function that takes an entry and either returns a finder or raises an `ImportError`: “not mine”. For a folder this is a `FileFinder`, for a zip file a `zipimporter`. The results are kept in `sys.path_importer_cache`, so the question is asked only once per entry.",
          "The `FileFinder` also remembers the contents of its folder and reads it again only if the modification time has changed. This is quick, but it has a consequence: if your program writes a module and imports it in the same moment, it can happen that it is not found. `importlib.invalidate_caches()` helps. Which endings are looked for is fixed too: first C extensions, then `.py`, then `.pyc`. The first entry of `sys.path` that fits wins, and so a file `random.py` in your folder hides the one of the standard library."],
      c: ["key","`sys.path_hooks` makes a finder out of each path entry. The first hit wins."], on: ["finder"], o: {"mem":{"l":"Path and hooks","c":["file written, then imported at once","the folder’s contents are remembered","importlib.invalidate_caches()"],"hl":[2]}},
      f: [["finder","mem","good","the folder’s contents are remembered"]], note: "sys.path_hooks, sys.path_importer_cache", m: ["file written, then imported at once","the folder’s contents are remembered","importlib.invalidate_caches()"] },
    { tag: "CASE", n: "Settings as a module", h: "How do you import a TOML file?", 
      p: ["A popular exercise: `import settings` should read a `settings.toml`. This time we want to search in the folders of `sys.path`. The finder gets `path`: for a module at the top it is `None`, then take `sys.path`; for a submodule it is the `__path__` of the package. If the file exists, it returns `spec_from_loader(name, TomlLoader(file), origin=str(file))`. The loader reads the file with `tomllib` and writes the values into the module: `module.__dict__.update(data)`.",
          "Is this a good idea? For a test, a small tool or a lesson, yes. In a product a function `load_settings(path)` that returns a dataclass is nearly always better: you can call it twice with different files, test it, and see in the code where the values come from. Editors and type checkers know nothing about your hook, so `settings.port` is marked red. Import hooks are right where existing code must keep its `import` lines and something has to happen behind them."],
      c: ["warn","Possible is not the same as sensible. A function with a path is usually the better interface."], on: ["loader"], o: {"mem":{"l":"Settings as a module","c":["import settings, settings.toml in a folder","TomlFinder + TomlLoader","settings.port == 8080"],"hl":[2]}},
      f: [["loader","mem","good","TomlFinder + TomlLoader"]], note: "module.__dict__.update(tomllib.loads(text))", m: ["import settings, settings.toml in a folder","TomlFinder + TomlLoader","settings.port == 8080"] },
    { tag: "PROBLEM", n: "Half finished", h: "Why does “partially initialized module” appear?", 
      p: ["Module `a` begins with `import b`, module `b` begins with `from a import total`. You start with `a`. Its empty module is in `sys.modules`, its code begins, and goes to `b`. This one asks for `a`, and it is there: not finished, but existing. `from a import total` looks for the name, but the line with `def total` has not been executed yet. The error is: “cannot import name 'total' from partially initialized module 'a' (most likely due to a circular import)”.",
          "The entry before the execution is on purpose. Without it `a` would load `b`, `b` would load `a`, and so on for ever. With `import a` and `a.total` later, inside a function, the circle works, since by then all is ready. The clean solution is to move the common part into a third module. In 3.15 `lazy import` helps here as well, because it looks for the name only at the first use. But it hides the circle rather than removing it."],
      c: ["warn","The module is in `sys.modules` before its code has run. In a circle you see it half finished."], bad: ["cache"], o: {"mem":{"l":"Half finished","c":["a → b → from a import total","a is only half executed","ImportError: partially initialized module"],"hl":[2]}},
      f: [["cache","mem","bad","a is only half executed"]], note: "import a   # and a.total only inside functions", m: ["a → b → from a import total","a is only half executed","ImportError: partially initialized module"] },
    { tag: "CONCEPT", n: "Once more, please", h: "What does `importlib.reload` really do?", 
      p: ["`importlib.reload(prices)` executes the code of the module again, in the same module object and the same dict. New names are added, changed ones replaced, but names that no longer exist in the file stay. Everything that somebody has fetched before remains old: `from prices import total` in another file still points to the old function, and existing objects keep their old class. Then `isinstance(x, prices.Rule)` is suddenly False, although it looks the same.",
          "So for a server reload is no way to bring in new code. Start the process again; that is why development servers do it like this. In a notebook `%autoreload 2` is practical, with the same limits. For tests that need a fresh module: take the entry out of `sys.modules` and import again, and afterwards put the old one back, best with `monkeypatch.delitem(sys.modules, \"prices\")`. And with `sys.modules[\"pandas\"] = None` you can test what happens if a package is missing."],
      c: ["warn","`reload` changes the module, not what others have taken out of it. For new code: restart."], on: ["cache"], o: {"mem":{"l":"Once more, please","c":["from prices import total; reload(prices)","same module, new function","total still points to the old one"],"hl":[2]}},
      f: [["cache","mem","good","same module, new function"]], note: "monkeypatch.setitem(sys.modules, \"pandas\", None)   # import pandas → ImportError", m: ["from prices import total; reload(prices)","same module, new function","total still points to the old one"] },
    { tag: "THEORY", n: "Lazy imports", h: "What does `lazy import pandas` leave behind?", v: "Python 3.15", 
      p: ["With `lazy import pandas` (PEP 810) nothing is loaded. In the global names a placeholder of the type `types.LazyImportType` is stored, with a note of what is to be imported. Not even a search takes place, so a module that does not exist causes no error here. As soon as the code reads the global name `pandas`, the interpreter notices the placeholder, performs the real import, and writes the module in its place. From then on it is a normal global variable, with the same speed.",
          "It works in the same way for `lazy from decimal import Decimal`. The first use of the name loads the module and puts the class there. This has a natural limit: `lazy` is allowed only at module level, not in functions, classes or `try` blocks, and not with a star. The placeholder can only be seen from outside, with `globals()[\"pandas\"]`; its method `resolve()` performs the import. `sys.lazy_modules` lists what has been postponed."],
      c: ["key","Placeholder now, real import at the first use of the name, then a normal variable."], on: ["stmt"], o: {"mem":{"l":"Lazy imports","c":["lazy import pandas","first reading of the name pandas","loaded and replaced"],"hl":[2]}},
      f: [["stmt","mem","good","first reading of the name pandas"]], note: "type(globals()[\"pandas\"])   # <class 'lazy_import'>", m: ["lazy import pandas","first reading of the name pandas","loaded and replaced"] },
    { tag: "PROBLEM", n: "The shifted moment", h: "What changes when an import is lazy?", v: "Python 3.15", 
      p: ["The import now happens in the middle of your program, and so do its side effects and errors. A package that is missing is not reported at the start but at the first use, perhaps on a Friday evening in a rare branch. The traceback shows both places, since the original line is attached as the cause. For this reason `try: import x except ImportError` must stay eager: Python does not allow `lazy` there. For such cases ask `importlib.util.find_spec`.",
          "The second trap is modules that register something when they are imported: plugins, Django models, handlers of a web framework. If nobody uses the name, the code never runs, and the plugin is missing without any message. Such imports must stay normal. The third is the time: the first request pays for the loading. A server should therefore load everything at its start and use `lazy` sparingly. For command-line tools it is ideal, because each call needs only a small part."],
      c: ["warn","Errors, side effects and costs move to the first use. Registering modules must be imported normally."], bad: ["stmt"], o: {"mem":{"l":"The shifted moment","c":["lazy import plugin_csv, never used","code of the module does not run","plugin is not registered"],"hl":[2]}},
      f: [["stmt","mem","bad","code of the module does not run"]], note: "importlib.util.find_spec(\"pandas\") is not None", m: ["lazy import plugin_csv, never used","code of the module does not run","plugin is not registered"],
      table: [["Import","Lazy?"],["heavy package, needed only in some commands","yes"],["only for type hints","yes, replaces `if TYPE_CHECKING:`"],["module that registers something","no"],["package that may be missing (`try`)","not allowed, use `find_spec`"],["everything in a web server","no, load at the start"]] },
    { tag: "SOLUTION", n: "Quick start", h: "How do you get `--help` below 0.2 seconds?", 
      p: ["Measure first: `python -X importtime -m shop --help 2> times.txt` shows two times in microseconds for each module: its own and the total with everything below it. Look at the largest totals. Often there are only two or three packages, and frequently a module that you do not need at all, brought in by an `__init__.py` that imports everything. Then you have three tools: remove the import, put it into the function that needs it, or make it lazy.",
          "Before 3.15 the import inside the function is the usual way. It works everywhere, costs a dict lookup per call, and hides the dependency a little. From 3.15 on use `lazy` at the top of the file. If the code must also run on older versions, the list `__lazy_modules__ = [\"pandas\"]` at the beginning of the module helps: 3.15 treats these imports as lazy, older versions ignore the variable. And `python -X lazy_imports=all` makes all imports at module level lazy, a quick test of what could be gained."],
      c: ["key","Measure with `-X importtime`, then remove, move into the function, or `lazy`."], on: ["loader"], o: {"mem":{"l":"Quick start","c":["shop --help with pandas at the top","lazy import pandas","1.8 s → 0.15 s"],"hl":[2]}},
      f: [["loader","mem","good","lazy import pandas"]], note: "__lazy_modules__ = [\"pandas\", \"httpx\"]   # 3.15 uses it, older versions ignore it", m: ["shop --help with pandas at the top","lazy import pandas","1.8 s → 0.15 s"] },
    { tag: "INTERVIEW", n: "Under the bonnet", h: "“What happens when you write `import x`?”", 
      p: ["The answer in five steps: “Python looks into `sys.modules`. If it is not there, it asks the finders in `sys.meta_path`; the PathFinder goes through `sys.path`. The spec names a loader. The module is created and entered into `sys.modules`, then its code is executed. Finally the name is bound.” Whoever adds that the entry comes before the execution can explain circular imports without effort, and that is the usual next question.",
          "Further questions: “Is `import` in a function expensive?” Only the first time, afterwards it is a lookup in a dict. “How does pytest rewrite assertions?” With a finder of its own at the front of `sys.meta_path`. “What is new in 3.15?” Lazy imports with a placeholder in the globals. “When would you write a hook?” Rarely, for tools; and you should be able to say what is bad about it: editors, type checkers and colleagues do not see it."],
      c: ["key","Cache, finder, spec, loader, name. And: the entry comes before the execution."], on: ["cache"], o: {"mem":{"l":"Under the bonnet","c":["“Why do circular imports sometimes work?”","half-finished module in sys.modules","it depends on when the name is read"],"hl":[2]}},
      f: [["cache","mem","good","half-finished module in sys.modules"]], note: "sys.modules → sys.meta_path → spec → loader → bind", m: ["“Why do circular imports sometimes work?”","half-finished module in sys.modules","it depends on when the name is read"] },
    { tag: "RECAP", n: "Both wishes fulfilled", h: "What has the shop chosen?", 
      p: ["The rules now come from the database through an importer of 25 lines. The rule texts are checked by the lint rule from the last lesson before they are stored, and only two people may write there. For new customers no restart is necessary, since each rule is loaded at its first import. When a rule is changed, the importer takes the entry out of `sys.modules`. The settings, by the way, are read by an ordinary function. The hook was a nice exercise.",
          "The command-line tool has three lazy imports, and `--help` answers in 0.15 seconds. The web server, which uses the same modules, loads everything at its start. With this the module “CPython from the Inside” ends. You have seen objects, frames, instructions that learn, the warehouse for memory, the collector, the tree and the import. None of this is magic: it is code that you can look at, measure, and, with moderation, change."],
      c: ["key","Import hooks for tools, `lazy` for quick starts, normal imports for everything else."], on: ["loader"], o: {"mem":{"l":"Both wishes fulfilled","c":["1.8 s for --help","three lazy imports","0.15 s"],"hl":[2]}},
      f: [["loader","mem","good","three lazy imports"]], note: "lazy import pandas", m: ["1.8 s for --help","three lazy imports","0.15 s"],
      table: [["Remember","Because"],["`sys.modules` first","the code of a module runs once"],["finder → spec, loader → module","two small interfaces"],["entry before execution","circles see half-finished modules"],["`reload` does not reach others","names point to the old objects"],["`lazy` moves errors and effects","they come at the first use"]] },
  ],
  code: { title: 'PYTHON', name: "importer.py", src: `import importlib.abc
import importlib.util
import sys
import traceback

RULES = {                                                   # imagine a database here
    "vip": "RATE = 0.8\\ndef price(net):\\n    return net * RATE\\nprint('  (rule vip is executed)')",
    "broken": "x = 1\\ny = x / 0",
}

class RuleImporter(importlib.abc.MetaPathFinder, importlib.abc.Loader):
    def find_spec(self, name, path, target=None):
        if name == "rules":
            return importlib.util.spec_from_loader(name, self, is_package=True)
        head, _, rule = name.rpartition(".")
        if head == "rules" and rule in RULES:
            return importlib.util.spec_from_loader(name, self, origin=f"<rule {rule}>")
        return None                                         # not mine: ask the next finder

    def create_module(self, spec):
        return None                                         # an ordinary module is enough

    def exec_module(self, module):
        rule = module.__name__.rpartition(".")[2]
        if rule in RULES:
            exec(compile(RULES[rule], f"<rule {rule}>", "exec"), module.__dict__)

importer = RuleImporter()
sys.meta_path.append(importer)
try:
    from rules import vip
    print("price:", vip.price(100), "| origin:", vip.__spec__.origin)

    import rules.vip                                        # second import: nothing is executed
    print("same module:", rules.vip is vip, "| in sys.modules:", "rules.vip" in sys.modules)

    try:
        import rules.broken
    except ZeroDivisionError as e:
        print("error in", traceback.extract_tb(e.__traceback__)[-1].filename, "| left in sys.modules:", "rules.broken" in sys.modules)
    try:
        import rules.gold
    except ModuleNotFoundError as e:
        print(e)
finally:                                                    # leave no traces for the next program
    sys.meta_path.remove(importer)
    for name in [n for n in sys.modules if n.partition(".")[0] == "rules"]:
        del sys.modules[name]`, out: `  (rule vip is executed)
price: 80.0 | origin: <rule vip>
same module: True | in sys.modules: True
error in <rule broken> | left in sys.modules: False
No module named 'rules.gold'
` },
  codes: [{ title: 'PYTHON', name: "machine.py", src: `import importlib
import importlib.util
import sys
import tempfile
from pathlib import Path

print("finders:", [getattr(f, "__name__", type(f).__name__) for f in sys.meta_path][:3])
spec = importlib.util.find_spec("json.decoder")
print("spec:", spec.name, "| parent:", spec.parent, "| missing:", importlib.util.find_spec("no_such_thing"))

folder = Path(tempfile.mkdtemp())
sys.path.insert(0, str(folder))
sys.dont_write_bytecode, old = True, sys.dont_write_bytecode

(folder / "circle_a.py").write_text("import circle_b\\ndef total(): return 1\\n")
(folder / "circle_b.py").write_text("from circle_a import total\\n")
(folder / "rates.py").write_text("OLD = 1\\ndef rate(): return 'old'\\n")
importlib.invalidate_caches()                               # the folder has just been filled

try:
    import circle_a
except ImportError as e:
    print("circle:", str(e).split(" (")[0])

import rates
from rates import rate
(folder / "rates.py").write_text("def rate(): return 'new, and longer'\\n")
importlib.reload(rates)
print("module:", rates.rate(), "| fetched before:", rate(), "| OLD is still there:", hasattr(rates, "OLD"))

sys.modules["pretend_missing"] = None                       # for tests: this import fails
try:
    import pretend_missing
except ModuleNotFoundError as e:
    print("blocked:", e.name)

del sys.modules["pretend_missing"], sys.modules["rates"]
sys.path.remove(str(folder))
sys.dont_write_bytecode = old`, out: `finders: ['BuiltinImporter', 'FrozenImporter', 'PathFinder']
spec: json.decoder | parent: json | missing: None
circle: cannot import name 'total' from partially initialized module 'circle_a'
module: new, and longer | fetched before: old | OLD is still there: True
blocked: pretend_missing
` }, { title: 'PYTHON', name: "lazy.py", py: "3.15", src: `import sys
import tempfile
from pathlib import Path

folder = Path(tempfile.mkdtemp())
(folder / "heavy.py").write_text("print('  loading heavy')\\nANSWER = 42\\n")
(folder / "plugin.py").write_text("print('  plugin registered')\\n")
sys.path.insert(0, str(folder))

lazy import heavy
lazy import plugin                                          # never used: it never runs
lazy import not_installed                                   # no error here

print("loaded:", "heavy" in sys.modules, "|", type(globals()["heavy"]).__name__)
print("answer:", heavy.ANSWER)                              # the first use loads it
print("loaded:", "heavy" in sys.modules, "|", type(globals()["heavy"]).__name__)
print("plugin:", "plugin" in sys.modules)

try:
    not_installed.run()
except ModuleNotFoundError as e:
    print("at first use:", e, "| cause:", type(e.__cause__).__name__)

for text in ("def f():\\n    lazy import json", "try:\\n    lazy import json\\nexcept ImportError: pass", "lazy from json import *"):
    try:
        compile(text, "demo", "exec")
    except SyntaxError as e:
        print("not allowed:", e.msg)`, out: `loaded: False | lazy_import
  loading heavy
answer: 42
loaded: True | module
plugin: False
at first use: No module named 'not_installed' | cause: ImportError
not allowed: lazy import not allowed inside functions
not allowed: lazy import not allowed inside try/except blocks
not allowed: lazy from ... import * is not allowed
` }],
  quiz: [["Where does Python look first at `import x`?",["In `sys.path`","In `sys.modules`","In the current folder"],1,"If the module is there, nothing is loaded or executed."],["What does a finder return?",["The finished module","A spec, or None if it does not know the name","The source text"],1,"The spec names the loader, and the loader fills the module."],["When does an error in a lazily imported module appear?",["At the line `lazy import x`","At the first use of the name","Never"],1,"Up to then there is only a placeholder. The traceback also shows the import line."]],
  cheat: ["`import x`: `sys.modules` → finders in `sys.meta_path` → spec → loader → bind the name.","Finder: `find_spec(name, path, target)` → spec or `None`. Loader: `create_module`, `exec_module`.","`importlib.util.find_spec(\"x\")` tests whether x exists, without loading it (for `x.y` it loads x).","The entry in `sys.modules` comes before the execution: circles see half-finished modules.","`reload` executes again in the same module; names fetched before stay old.","3.15: `lazy import x` at module level, loaded at the first use of the name.","Never lazy: modules that register something. For old versions: `__lazy_modules__`.","Slow start: `python -X importtime`."],
}),
/* == end import-hooks == */
/* == ast-tools == */
'ast-tools': lesson({
  min: 30,
  learn: ["Read a syntax tree and find the node that you need","Write a lint rule with `ast.NodeVisitor`","Change programs with `ast.NodeTransformer` and compile them","Explain why `ast.unparse` loses comments and what to use instead","Replace text at exact positions for a safe codemod","Choose between regular expression, `ast`, LibCST and a Ruff rule"],
  met: ["Input", "Operation", "Result"],
  boxes: [["src","Source text","doc","comments, spaces, names"],["tree","Syntax tree","graph","nodes with fields"],["visit","Visitor","search","looks and reports"],["trans","Transformer","gear","returns new nodes"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "400 wrong calls", h: "How do you change something in 1,200 files?", 
      p: ["A company has 1,200 Python files. In 400 places stands `datetime.utcnow()`, which is deprecated and returns a time without a time zone. It should become `datetime.now(UTC)`. Search and replace finds most places, but also the one in a comment, the one in a string, and the method `utcnow` of a class of the company’s own. And it misses `dt.datetime.utcnow()` and the call that goes over two lines.",
          "A program is not a text, it is a structure that has been written down as text. Python can give you this structure: the module `ast` turns source text into an abstract syntax tree. In it a call is a call, no matter how it is formatted. Linters such as Flake8 and Bandit, the assert messages of pytest, template engines and many code generators are built on it. In this lesson you write a lint rule and a tool that repairs the code."],
      c: ["key","Regular expressions see letters. The tree sees calls, names and strings."], on: ["src"], o: {"mem":{"l":"400 wrong calls","c":["\"datetime.utcnow()\" in a string / as a call","ast.parse","Constant / Call"],"hl":[2]}},
      f: [["src","mem","good","ast.parse"]], note: "tree = ast.parse(source)", m: ["\"datetime.utcnow()\" in a string / as a call","ast.parse","Constant / Call"] },
    { tag: "CONCEPT", n: "Reading the tree", h: "What does `total = price * 2` look like?", 
      p: ["`ast.parse(source)` returns a `Module`. Its field `body` is a list of statements. Our line is an `Assign` with the fields `targets` and `value`. The value is a `BinOp` with `left`, `op` and `right`: a `Name`, a `Mult` and a `Constant`. So each node is an object of a class, with fields that contain other nodes, lists of nodes or simple values. `ast.dump(tree, indent=2)` prints it, and in the terminal `python -m ast file.py` does the same.",
          "You do not have to learn the classes by heart. The way of working is always the same: write a small example of what you are looking for, dump it, and read off the shape. There are two families: statements such as `Assign`, `FunctionDef`, `If`, and expressions such as `Call`, `Attribute`, `Name`. An expression that stands alone in a line is wrapped into an `Expr`. The complete list is the grammar at the beginning of the documentation of `ast`."],
      c: ["key","Write an example, dump it, read off the shape."], on: ["tree"], o: {"mem":{"l":"Reading the tree","c":["price * 2","BinOp","left=Name, op=Mult, right=Constant"],"hl":[2]}},
      f: [["tree","mem","good","BinOp"]], note: "print(ast.dump(ast.parse(\"total = price * 2\"), indent=2))", m: ["price * 2","BinOp","left=Name, op=Mult, right=Constant"],
      table: [["Source","Node","Important fields"],["`f(x, k=1)`","`Call`","`func`, `args`, `keywords`"],["`a.b`","`Attribute`","`value`, `attr`"],["`x`","`Name`","`id`, `ctx` (Load, Store, Del)"],["`3`, `\"a\"`, `None`","`Constant`","`value`"],["`def f(): …`","`FunctionDef`","`name`, `args`, `body`, `decorator_list`"]] },
    { tag: "THEORY", n: "What is lost", h: "Where are my comments and brackets?", 
      p: ["“Abstract” means: only what is needed for the meaning. Comments are not in the tree, nor are blank lines, the kind of quotation marks, or superfluous brackets. `(a + b)` and `a + b` give the same tree. The order of calculation is not shown by brackets but by the shape: what is calculated first lies further down. That is ideal for examining and for compiling. For changing files it is a problem, as we shall see.",
          "What the tree does keep are positions. Each statement and each expression has `lineno` and `col_offset`, and since Python 3.8 also `end_lineno` and `end_col_offset`. So you can always find the text that belongs to a node: `ast.get_source_segment(source, node)`. Two traps: lines count from 1, columns from 0. And the columns count bytes in UTF-8, not characters. If a German “ü” stands in front of it in the line, the column is one larger than you expect."],
      c: ["warn","Comments and formatting are not in the tree. Columns count bytes, not characters."], on: ["src"], o: {"mem":{"l":"What is lost","c":["x = (1 + 2)  # sum","ast.parse, ast.unparse","x = 1 + 2"],"hl":[2]}},
      f: [["src","mem","good","ast.parse, ast.unparse"]], note: "ast.get_source_segment(source, node)", m: ["x = (1 + 2)  # sum","ast.parse, ast.unparse","x = 1 + 2"] },
    { tag: "CONCEPT", n: "The visitor", h: "How do you walk through the tree?", 
      p: ["For simple questions `ast.walk(tree)` is enough. It returns all nodes, in no useful order: `[n.name for n in ast.walk(tree) if isinstance(n, ast.FunctionDef)]` lists all functions. As soon as it matters where you are, for example inside which function, take `ast.NodeVisitor`. You write a subclass with methods `visit_Call`, `visit_FunctionDef` and so on. `visit(node)` looks at the class name of the node and calls the fitting method.",
          "If there is no method for a node, `generic_visit` runs and visits all children. And here is the most frequent mistake: if you write your own `visit_FunctionDef` and do not call `self.generic_visit(node)` in it, the walk ends at this place. Everything inside the function is never seen. Sometimes that is intended, mostly it is not. Also remember `AsyncFunctionDef`: it is a class of its own, and rules for functions forget it regularly."],
      c: ["warn","Your own `visit_…` has to call `self.generic_visit(node)`, or the children are left out."], on: ["visit"], o: {"mem":{"l":"The visitor","c":["visit(FunctionDef)","visit_FunctionDef, then generic_visit","the calls inside are found"],"hl":[2]}},
      f: [["visit","mem","good","visit_FunctionDef, then generic_visit"]], note: "visit_AsyncFunctionDef = visit_FunctionDef", m: ["visit(FunctionDef)","visit_FunctionDef, then generic_visit","the calls inside are found"] },
    { tag: "CASE", n: "A lint rule", h: "How do you find `utcnow` for sure?", 
      p: ["We dump `datetime.utcnow()` and see: a `Call` whose `func` is an `Attribute` with `attr=\"utcnow\"`. So the rule is `visit_Call`: if the function is such an attribute, note the line and a message. This already ignores comments and strings and finds calls over several lines. But `clock.utcnow()` of our own class would be reported, too. So look at the left side: it should be the name `datetime`, or `dt.datetime`.",
          "Which name is correct depends on the imports. `from datetime import datetime as D` makes `D.utcnow()` a hit. So the visitor notes in `visit_ImportFrom` and `visit_Import` under which name the class was imported, and compares with it. That is how real linters work, only with more care for scopes. What the tree cannot tell you is the type of a variable: whether `x.utcnow()` is a datetime is known only by a type checker, or not at all."],
      c: ["key","Dump the example, write `visit_Call`, note the imports to know the real names."], on: ["visit"], o: {"mem":{"l":"A lint rule","c":["from datetime import datetime as D; D.utcnow()","imports noted: D","reported with line and column"],"hl":[2]}},
      f: [["visit","mem","good","imports noted: D"]], note: "app.py:14:11 TIME001 use datetime.now(UTC)", m: ["from datetime import datetime as D; D.utcnow()","imports noted: D","reported with line and column"] },
    { tag: "THEORY", n: "The transformer", h: "How do you change a tree?", 
      p: ["`ast.NodeTransformer` is a visitor whose methods return something. Return the node: it stays. Return another node: it is replaced. Return `None`: it is deleted. For statements you may also return a list, then one becomes several. Then `new = Transformer().visit(tree)`. New nodes have no positions, but the compiler needs them. So call `ast.fix_missing_locations(new)`, which copies the position of the parent, or `ast.copy_location(new, old)` for a single node.",
          "Two rules avoid most errors. Call `self.generic_visit(node)` first, so that the inner nodes are already changed when you work on the outer one. And never delete the last statement of a body: a function without statements is not valid, so put a `Pass` there. Build new nodes most simply out of text: `ast.parse(\"datetime.now(UTC)\", mode=\"eval\").body` is shorter and safer than five nested constructors."],
      c: ["key","Return the node, a new one, `None`, or a list. Children first, then positions."], on: ["trans"], o: {"mem":{"l":"The transformer","c":["visit_Call returns ast.parse(\"datetime.now(UTC)\", mode=\"eval\").body","the node is replaced","new tree"],"hl":[2]}},
      f: [["trans","mem","good","the node is replaced"]], note: "tree = ast.fix_missing_locations(Fix().visit(tree))", m: ["visit_Call returns ast.parse(\"datetime.now(UTC)\", mode=\"eval\").body","the node is replaced","new tree"] },
    { tag: "CASE", n: "Running the tree", h: "What can you do with a changed tree?", 
      p: ["`compile(tree, \"name\", \"exec\")` turns a tree into a code object, and `exec` runs it. So you can change code before it is executed, without touching the file. The best-known user is pytest. It turns `assert a == b` into code that stores both values and, if the comparison fails, shows them. That is why a simple `assert` gives such good messages there, and why in other modules, which are not rewritten, only “AssertionError” appears.",
          "Other examples: Numba reads functions and compiles them, a calculator for users allows only certain nodes, measuring tools insert counters. For your own work the rule is: this is a tool for tools. A decorator is nearly always easier to understand than a rewritten function. If you do it, keep the positions, so that tracebacks point to the correct line. And cache the result, since parsing costs time."],
      c: ["key","Tree → `compile` → code object. pytest’s assert messages are made in this way."], on: ["trans"], o: {"mem":{"l":"Running the tree","c":["assert total == 3","rewritten tree","“assert 4 == 3” instead of an empty error"],"hl":[2]}},
      f: [["trans","mem","good","rewritten tree"]], note: "exec(compile(tree, \"rules.py\", \"exec\"), namespace)", m: ["assert total == 3","rewritten tree","“assert 4 == 3” instead of an empty error"] },
    { tag: "PROBLEM", n: "The lost comments", h: "Why should a codemod not write back `ast.unparse`?", 
      p: ["The first version of our repair tool parses each file, changes the tree and writes `ast.unparse(tree)`. The tests are green, and the pull request shows 1,200 changed files with 90,000 lines. All comments are gone, among them the licence and all `# noqa`. Double quotation marks have become single ones, long lists stand in one line. The program does the same as before. Nevertheless nobody will accept this change.",
          "The solution: use the tree only to find the place, and change the text. Each node knows its beginning and its end. Collect a list of (start, end, new text), and replace from back to front, so that the earlier positions stay correct. What you do not touch stays exactly as it was, byte for byte. This is how Ruff’s repairs work in principle, too. For larger changes there is LibCST: its tree is “concrete” and also keeps spaces and comments."],
      c: ["warn","Find with the tree, change in the text. `ast.unparse` is for generated code."], bad: ["src"], o: {"mem":{"l":"The lost comments","c":["400 hits","replace text from back to front","400 changed lines, all comments still there"],"hl":[2]}},
      f: [["src","mem","bad","replace text from back to front"]], note: "for start, end, new in sorted(edits, reverse=True): data[start:end] = new", m: ["400 hits","replace text from back to front","400 changed lines, all comments still there"] },
    { tag: "CONCEPT", n: "Text of users", h: "Is `ast` a safe way to calculate something?", 
      p: ["`ast.literal_eval(\"[1, 2, {'a': None}]\")` reads Python literals: numbers, strings, lists, dicts, sets, `None`, `True`. It executes nothing, calls no functions and looks up no names. For settings and test data that is very useful. It is, however, not meant for text from strangers: a very deep or very large input can use up the memory or the stack. For data from outside JSON is the better choice, with a limit for the length.",
          "For a small calculator, such as discount rules that customers write, use a list of what is allowed. Parse with `mode=\"eval\"`, go through the nodes, and calculate only `BinOp` with certain operators, `Constant` with numbers, and `Name` from a fixed dict. Everything else is an error. Never the other way round, that is, everything except some forbidden words: with `eval` people find ways through `__class__` and `__subclasses__` that you have not thought of. Power needs a limit, too."],
      c: ["warn","List what is allowed, not what is forbidden. No `eval` with text from outside."], on: ["tree"], o: {"mem":{"l":"Text of users","c":["\"price * 0.9\" / \"__import__('os')\"","only listed nodes","90.0 / ValueError"],"hl":[2]}},
      f: [["tree","mem","good","only listed nodes"]], note: "ast.literal_eval(text)   # literals only", m: ["\"price * 0.9\" / \"__import__('os')\"","only listed nodes","90.0 / ValueError"] },
    { tag: "VERSION", n: "The tree changes", h: "What must a tool for several versions look out for?", v: "Python 3.15", 
      p: ["The tree belongs to the version of Python that runs your tool, not to the code that you examine. A tool on 3.11 cannot read a file with `type X = int` or template strings, it gets a SyntaxError. So run linters with the newest Python version that you support. `feature_version=(3, 10)` checks the other direction, though only roughly. In addition classes change: `ast.Num` and `ast.Str` were removed in 3.14, since 3.8 everything has been a `Constant`.",
          "Since 3.15 the constructors are strict. If a required field is missing, `ast.Name()` raises a TypeError, where before a broken node was created that crashed only in the compiler. New nodes come with new syntax: `Match`, `TryStar`, `TypeAlias`, `TemplateStr`. For this reason a visitor should let unknown nodes through with `generic_visit`, while a calculator should refuse them. This is the difference between looking and executing."],
      c: ["warn","The tool’s Python must be at least as new as the code it reads."], on: ["tree"], o: {"mem":{"l":"The tree changes","c":["ast.Name() in 3.15","required field id is missing","TypeError"],"hl":[2]}},
      f: [["tree","mem","good","required field id is missing"]], note: "isinstance(node, ast.Constant) and isinstance(node.value, str)", m: ["ast.Name() in 3.15","required field id is missing","TypeError"],
      table: [["Version","What changed"],["3.8","`Constant` for all literals, end positions"],["3.9","`ast.unparse`"],["3.14","`Num`, `Str`, `NameConstant` removed; `ast.compare`"],["3.15","constructors raise a TypeError if fields are missing"]] },
    { tag: "TRADE-OFF", n: "Which tool?", h: "Do you have to write this yourself?", 
      p: ["First look at what exists. Ruff has hundreds of rules, among them one for `utcnow` (DTZ003), and many can repair the code. A setting takes a minute. For “this module must not import that one” there is import-linter, for simple patterns Semgrep or `ast-grep`, which work with example code instead of classes. A rule of your own is worth it for things that only your company knows: “no direct access to the table `payments` outside the module billing”.",
          "If you write one: `ast` for looking, as a small script or a test in pytest that goes through all files. LibCST for changing many files with formatting. A regular expression only if you will read every hit yourself. And always run a codemod like this: tests before, the tool, the formatter, tests after, a small sample read by a person, and the script itself in the pull request, so that others can check it and run it again."],
      c: ["key","Existing rule → pattern tool → your own `ast` rule. Changing many files: text edits or LibCST."], on: ["visit"], o: {"mem":{"l":"Which tool?","c":["rule only your company knows","30 lines of ast in a test","checked at each commit"],"hl":[2]}},
      f: [["visit","mem","good","30 lines of ast in a test"]], note: "ruff check --select DTZ003", m: ["rule only your company knows","30 lines of ast in a test","checked at each commit"],
      table: [["Task","Tool"],["a well-known rule","Ruff, Pylint"],["a pattern with example code","Semgrep, ast-grep"],["your own rule, only looking","`ast` in a test"],["changing files, keeping comments","text edits by position, LibCST"],["generating code","`ast.unparse`"]] },
    { tag: "INTERVIEW", n: "From text to bytecode", h: "Where is the tree on the way?", 
      p: ["“What happens between the source file and the execution?” The tokenizer splits the text into tokens. The parser, a PEG parser since 3.9, builds the syntax tree from them. The compiler creates the symbol table, which decides which names are local, then the bytecode, and does small optimisations, such as calculating `2 * 3`. At the end there is the code object. With `ast` you can step in exactly in the middle, look and change.",
          "Good additional points: “A decorator works on the finished function, the tree on the text before compiling.” “`inspect.getsource` plus `ast.parse` gives you the tree of a function, but only if the source file is there.” And the question of when you have needed it: a lint rule that forbids something in the company, a codemod for a renamed function, or a test which checks that every endpoint has a permission decorator. Such small examples convince more than theory."],
      c: ["key","Text → tokens → tree → symbol table → bytecode. `ast` lets you in at the middle."], on: ["tree"], o: {"mem":{"l":"From text to bytecode","c":["“Regex or ast?”","nesting, strings, comments","ast"],"hl":[2]}},
      f: [["tree","mem","good","nesting, strings, comments"]], note: "ast.parse(inspect.getsource(f))", m: ["“Regex or ast?”","nesting, strings, comments","ast"] },
    { tag: "RECAP", n: "400 places later", h: "What did the tool do in the end?", 
      p: ["The script has 60 lines. It reads each file, parses it, notes the imports, and collects the positions of all real `utcnow` calls. It replaces them in the text from back to front and adds the import of `UTC` where it is missing. Then `ruff format` runs over the changed files. The pull request shows 400 changed lines and no lost comment. Three places were strange and are listed for a person to look at.",
          "The visitor has stayed. As a test in CI it reports every new `utcnow()` with file and line, and so the problem does not come back. That is the pattern for the whole theme: look with the tree, change in the text, keep the rule as a test. In the next lesson you go one step further: there you step in when a module is loaded, and could apply such changes without any file on the disk being touched."],
      c: ["key","Find with the tree, change the text, keep the rule as a test."], on: ["trans"], o: {"mem":{"l":"400 places later","c":["1,200 files, 400 hits","60 lines of Python","400 changed lines, comments kept"],"hl":[2]}},
      f: [["trans","mem","good","60 lines of Python"]], note: "pytest tests/test_code_rules.py", m: ["1,200 files, 400 hits","60 lines of Python","400 changed lines, comments kept"],
      table: [["Remember","Because"],["dump an example first","it shows the shape"],["call `generic_visit`","otherwise children are left out"],["columns count bytes","work with `source.encode()`"],["do not write back `unparse`","comments and format are lost"],["allow, do not forbid","text of users is dangerous"]] },
  ],
  code: { title: 'PYTHON', name: "rules.py", src: `import ast

SOURCE = '''from datetime import datetime as D
import datetime as dt

class Clock:
    def utcnow(self): return 0

def stamp(clock):
    # D.utcnow() in a comment
    text = "D.utcnow()"
    a = D.utcnow()
    b = dt.datetime.utcnow(
    )
    return clock.utcnow(), a, b, text

async def later():
    try:
        return D.utcnow()
    except:
        pass
'''

class Rules(ast.NodeVisitor):
    def __init__(self):
        self.classes, self.modules, self.where, self.found = set(), set(), [], []

    def report(self, node, text):
        self.found.append((node.lineno, node.col_offset, ".".join(self.where) or "<module>", text))

    def visit_ImportFrom(self, node):
        if node.module == "datetime":
            self.classes |= {a.asname or a.name for a in node.names if a.name == "datetime"}

    def visit_Import(self, node):
        self.modules |= {a.asname or a.name for a in node.names if a.name == "datetime"}

    def visit_FunctionDef(self, node):
        self.where.append(node.name)
        self.generic_visit(node)                      # without this the body is never seen
        self.where.pop()

    visit_AsyncFunctionDef = visit_ClassDef = visit_FunctionDef

    def visit_Call(self, node):
        match node.func:
            case ast.Attribute(value=ast.Name(id=name), attr="utcnow") if name in self.classes:
                self.report(node, "use datetime.now(UTC)")
            case ast.Attribute(value=ast.Attribute(value=ast.Name(id=name), attr="datetime"), attr="utcnow") if name in self.modules:
                self.report(node, "use datetime.now(UTC)")
        self.generic_visit(node)

    def visit_ExceptHandler(self, node):
        if node.type is None:
            self.report(node, "bare except")
        self.generic_visit(node)

rules = Rules()
rules.visit(ast.parse(SOURCE))
for line, column, where, text in rules.found:
    print(f"{line}:{column} in {where}: {text}")`, out: `10:8 in stamp: use datetime.now(UTC)
11:8 in stamp: use datetime.now(UTC)
17:15 in later: use datetime.now(UTC)
18:4 in later: bare except
` },
  codes: [{ title: 'PYTHON', name: "codemod.py", src: `import ast

SOURCE = '''# licence: keep me
total = old_name(1,  2)      # two spaces stay
größe = "ü"; x = old_name( old_name(3) )
'''

class Rename(ast.NodeTransformer):                    # way 1: change the tree
    def visit_Call(self, node):
        self.generic_visit(node)
        if isinstance(node.func, ast.Name) and node.func.id == "old_name":
            node.func = ast.copy_location(ast.Name("new_name", ast.Load()), node.func)
        return node

print("unparse:")
print(ast.unparse(Rename().visit(ast.parse(SOURCE))))

def rename(source, old, new):                         # way 2: find in the tree, change the text
    data = source.encode()
    starts = [0]
    for line in data.splitlines(keepends=True):
        starts.append(starts[-1] + len(line))
    edits = []
    for node in ast.walk(ast.parse(source)):
        if isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id == old:
            f = node.func
            edits.append((starts[f.lineno - 1] + f.col_offset, starts[f.end_lineno - 1] + f.end_col_offset))
    for start, end in sorted(edits, reverse=True):    # from back to front
        data = data[:start] + new.encode() + data[end:]
    return data.decode()

print("\\nedited text:")
print(rename(SOURCE, "old_name", "new_name"))

class Double(ast.NodeTransformer):                    # a changed tree can be executed
    def visit_Constant(self, node):
        return ast.copy_location(ast.Constant(node.value * 2), node)

tree = Double().visit(ast.parse("[1, 2, 'ab']", mode="eval"))
print("executed:", eval(compile(tree, "demo", "eval")))`, out: `unparse:
total = new_name(1, 2)
größe = 'ü'
x = new_name(new_name(3))

edited text:
# licence: keep me
total = new_name(1,  2)      # two spaces stay
größe = "ü"; x = new_name( new_name(3) )

executed: [2, 4, 'abab']
` }],
  quiz: [["Your `visit_FunctionDef` finds no calls inside functions. What is missing?",["`ast.walk`","`self.generic_visit(node)`","`fix_missing_locations`"],1,"Your method replaces the default, which visits the children."],["Why do you not write `ast.unparse(tree)` back into the files?",["It is too slow","Comments and formatting are lost","It creates wrong code"],1,"Find with the tree, change the text at the positions."],["What does `ast.literal_eval` accept?",["Any expression","Only literals such as numbers, strings, lists and dicts","Function calls without arguments"],1,"No names, no calls. For data from outside JSON is still better."]],
  cheat: ["`ast.parse(source)` → tree · `ast.dump(tree, indent=2)` or `python -m ast file.py`.","Look: `ast.walk` or `NodeVisitor` with `visit_Call` … and `self.generic_visit(node)`.","Change: `NodeTransformer`, return a node, `None` or a list, then `fix_missing_locations`.","`compile(tree, name, \"exec\")` makes it executable.","Comments and brackets are not in the tree. Columns count UTF-8 bytes.","Codemod: collect positions, replace the text from back to front, or use LibCST.","`ast.literal_eval` for literals. Calculator for users: list the allowed nodes.","First look whether Ruff already has the rule."],
}),
/* == end ast-tools == */
/* == eval-loop-frames == */
'eval-loop-frames': lesson({
  min: 30,
  learn: ["Read a code object: constants, names, stack size, line table","Follow a function through the stack machine, step by step","Say what a frame contains and where it lies","Explain why Python calls no longer use the C stack since 3.11","Tell a RecursionError from a real stack overflow","Describe how generators and exceptions use frames"],
  met: ["Input", "Operation", "Result"],
  boxes: [["code","Code object","doc","instructions, constants, names"],["loop","Evaluation loop","gear","fetch, execute, next"],["frame","Frame","layers","locals, stack, position"],["stack","Value stack","db","where operands wait"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The price function", h: "What happens between two lines of Python?", 
      p: ["A web shop has the function `def price(net, rate): return net + net * rate`. It is called a hundred million times a day. A profiler says it takes about 80 nanoseconds, while the two calculations would need less than one in C. So what does Python do in the remaining time? To answer this you have to know the machine that runs your code: a loop in C which reads small instructions and moves addresses to and fro.",
          "The same machine explains other riddles. Why does a recursive walk through a folder tree stop at a depth of about 1,000? Why can the limit be raised to 100,000 today, while Python 3.10 crashed with that? Why does a traceback keep a file of two gigabytes in memory? How can a generator stop in the middle and go on later? All these questions have the same answer, the frame. This lesson builds it up piece by piece."],
      c: ["key","CPython is a loop in C that executes small instructions on a stack."], on: ["loop"], o: {"mem":{"l":"The price function","c":["price(100, 0.19)","5 instructions","119.0"],"hl":[2]}},
      f: [["loop","mem","good","5 instructions"]], note: "dis.dis(price)", m: ["price(100, 0.19)","5 instructions","119.0"] },
    { tag: "THEORY", n: "The code object", h: "What does `def` really produce?", 
      p: ["When a module is compiled, the body of each function becomes a code object. It contains all that is known before the first call: the instructions as bytes in `co_code`, the constants in `co_consts`, the names of the local variables in `co_varnames`, the names of globals and attributes in `co_names`. It also has `co_stacksize`, the largest number of values that will wait on the stack, and tables that translate positions into lines and columns.",
          "A code object cannot be changed, and it knows nothing about a call. `def` is an instruction that runs later: it takes the finished code object and packs it into a function object, together with the defaults, the globals of the module and the closure. So ten functions that come out of the same `def` in a loop share one code object. This is also what stands in a `.pyc` file: the code object of the module, which contains the others as constants."],
      c: ["key","Code object: fixed plan. Function: plan + globals + defaults + closure."], on: ["code"], o: {"mem":{"l":"The code object","c":["price.__code__.co_varnames","known before the first call","(\"net\", \"rate\")"],"hl":[2]}},
      f: [["code","mem","good","known before the first call"]], note: "price.__code__.co_consts, price.__code__.co_stacksize", m: ["price.__code__.co_varnames","known before the first call","(\"net\", \"rate\")"],
      table: [["Field","Content"],["`co_code`","the instructions"],["`co_consts`, `co_names`","constants, names of globals and attributes"],["`co_varnames`","arguments and local variables"],["`co_stacksize`","the greatest height of the stack"],["`co_positions()`","line and column for each instruction"]] },
    { tag: "CONCEPT", n: "The stack machine", h: "How is `net + net * rate` calculated?", 
      p: ["CPython has no registers with names. Operands lie on a stack. The instructions for our function are: load `net`, load `net`, load `rate`, multiply, add, return. Each load puts an address on top. Multiply takes the two upper addresses away, calls the multiplication and puts the address of the result there. Add does the same. In the end one address is left, and it is the return value. The order of the instructions already contains the rule that multiplication comes first.",
          "Note that only addresses are moved, never the objects. The stack has a fixed greatest height, here 3, which the compiler has calculated. So there is no check for overflow while the function runs. `dis.dis(price)` shows you the instructions. Newer versions combine frequent pairs: `LOAD_FAST_BORROW_LOAD_FAST_BORROW` puts two locals on the stack at once and, since 3.14, does not even change their reference counts."],
      c: ["key","Load puts an address on top, an operation takes two away and puts one back."], on: ["stack"], o: {"mem":{"l":"The stack machine","c":["net, net, rate on the stack","* then +","one address: the result"],"hl":[2]}},
      f: [["stack","mem","good","* then +"]], note: "LOAD net · LOAD net · LOAD rate · BINARY_OP * · BINARY_OP + · RETURN_VALUE", m: ["net, net, rate on the stack","* then +","one address: the result"] },
    { tag: "THEORY", n: "The loop", h: "Who executes the instructions?", 
      p: ["In `ceval.c` there is a function with a loop. In each round it reads two bytes, the instruction and its argument, jumps to the piece of C code that belongs to it, and moves the pointer on. For each instruction this jump costs a little time, and the processor has to guess where it goes. That is why so much work goes into it: tables with jump addresses, instructions that do two things at once, and since 3.14, with some compilers, a form where each instruction is a small function that calls the next one.",
          "The loop has another duty. At certain points, at the beginning of a function and at the jump back in a loop, it looks at a flag, the “eval breaker”. If it is set, somebody wants something: another thread asks for the GIL, a signal such as Ctrl+C has arrived, or the garbage collector is to run. So these things never happen in the middle of an instruction. This is also why a long call into C cannot be interrupted by Ctrl+C."],
      c: ["key","Read, jump, execute, next. Interruptions only at a function start or a jump back."], on: ["loop"], o: {"mem":{"l":"The loop","c":["Ctrl+C during a Python loop","flag is seen at the jump back","KeyboardInterrupt"],"hl":[2]}},
      f: [["loop","mem","good","flag is seen at the jump back"]], note: "for (;;) { opcode = *next_instr++; switch (opcode) { … } }   /* simplified */", m: ["Ctrl+C during a Python loop","flag is seen at the jump back","KeyboardInterrupt"] },
    { tag: "CONCEPT", n: "The frame", h: "Where does a call keep its data?", 
      p: ["The code object is the plan, the frame is one execution of it. Each call gets a frame with places for the local variables, then for cells of closures, then for the value stack. In addition it notes the code object, the globals, the position in the code, and the frame that called it. Because the number of locals and the stack size are known, the size of the frame can be calculated in advance. Three calls of `price` at the same time are three frames with one code object.",
          "Local variables are therefore not in a dict. `LOAD_FAST 1` means “take place number 1”, one memory access. A global name needs a dict lookup, in the module and perhaps in the builtins as well, although a cache makes this quicker today. This is also why a function cannot get new local variables at run time: the compiler has given each one its number. An assignment anywhere in the function makes the name local, and reading it before is an `UnboundLocalError`."],
      c: ["key","Frame = numbered places for locals + value stack + position + caller."], on: ["frame"], o: {"mem":{"l":"The frame","c":["LOAD_FAST_BORROW 1","place number 1 of the frame","address of rate"],"hl":[2]}},
      f: [["frame","mem","good","place number 1 of the frame"]], note: "| net | rate | stack 0 | stack 1 | stack 2 |", m: ["LOAD_FAST_BORROW 1","place number 1 of the frame","address of rate"] },
    { tag: "THEORY", n: "Where frames lie", h: "What changed for calls in Python 3.11?", v: "Python 3.11", 
      p: ["Up to 3.10 each frame was a Python object on the heap, with a header and many fields. And each call of a Python function called the evaluation loop again, as a C function inside the C function. So a Python call always was a C call, too. Since 3.11 frames are slim structures that lie one behind the other in a large block of memory, the data stack of the thread. A call takes the next piece, a return gives it back. That is only a change of one pointer.",
          "The loop also stays the same one. If a Python function calls another Python function, the loop creates the new frame, remembers the old one as caller, and goes on with the first instruction of the new code. On return it goes back. The C stack does not grow. This “inlined” call is one of the reasons why 3.11 was so much quicker, and it is what makes very deep recursion in pure Python possible at all."],
      c: ["key","Since 3.11: a call from Python to Python is a new frame in the same loop, not a new C call."], on: ["frame"], o: {"mem":{"l":"Where frames lie","c":["price() called by order()","the loop changes the frame","C stack unchanged"],"hl":[2]}},
      f: [["frame","mem","good","the loop changes the frame"]], note: "frame->previous = current;  current = frame;   /* simplified */", m: ["price() called by order()","the loop changes the frame","C stack unchanged"] },
    { tag: "PROBLEM", n: "Two limits", h: "RecursionError or a real overflow?", 
      p: ["The shop walks through nested categories with a recursive function. At a depth of about 1,000 it ends with “maximum recursion depth exceeded”. This is a counter, nothing more. `sys.getrecursionlimit()` shows it, and `sys.setrecursionlimit(200_000)` raises it. For pure Python functions this is really safe now, since the frames lie on the heap. A depth of 100,000 works and needs some memory.",
          "But as soon as C code is in between, each level uses the C stack again: `sorted(key=…)`, `repr` of a nested list, `json`, a Python `__add__`, a function with `lru_cache`. This stack has a fixed size, on Windows only a few megabytes. Up to 3.11 a high limit then ended in a crash without a message. Since 3.14 Python measures the use of the C stack and raises a RecursionError: “Stack overflow (used 2912 kB)”. The limit you set does not help here. Use a loop with a list of your own as the stack."],
      c: ["warn","`setrecursionlimit` helps for pure Python only. Through C code the C stack is the limit."], bad: ["frame"], o: {"mem":{"l":"Two limits","c":["walk(depth 100,000)","pure Python / with C in between","works / RecursionError"],"hl":[2]}},
      f: [["frame","mem","bad","pure Python / with C in between"]], note: "todo = [root]\\nwhile todo: node = todo.pop(); todo.extend(node.children)", m: ["walk(depth 100,000)","pure Python / with C in between","works / RecursionError"] },
    { tag: "CONCEPT", n: "A frame you can touch", h: "What does `sys._getframe` return?", 
      p: ["The slim frames are not Python objects. Only when somebody asks, Python creates a frame object that points to the inner frame: `sys._getframe()`, an exception with its traceback, a debugger, `inspect.stack()`. In it you find `f_code`, `f_lineno`, `f_locals` and `f_back`, the caller. This is how `logging` finds the file and the line of your call and how a traceback is written. If a program never asks, it does not pay.",
          "If a function ends while its frame object still exists, the frame data is copied into the object, and all its local variables live on. This is the well-known trap: you store an exception in a list, and with it its traceback, all frames and all the large local variables in them. `traceback.TracebackException` keeps only the text. `e.with_traceback(None)` or `frame.clear()` cuts the chain. Since 3.13 `f_locals` is a direct view, a debugger can really change a local variable with it."],
      c: ["warn","A stored exception keeps all local variables of all its frames alive."], on: ["frame"], o: {"mem":{"l":"A frame you can touch","c":["errors.append(e)","e.__traceback__ → frame → locals","the 2 GB table stays"],"hl":[2]}},
      f: [["frame","mem","good","e.__traceback__ → frame → locals"]], note: "errors.append(traceback.TracebackException.from_exception(e))", m: ["errors.append(e)","e.__traceback__ → frame → locals","the 2 GB table stays"] },
    { tag: "CONCEPT", n: "Frames that wait", h: "How can a generator stop in the middle?", 
      p: ["A normal frame lies on the data stack and disappears on return. A generator needs a frame that outlives its call. So it carries the frame inside itself, on the heap. `next(g)` hangs this frame onto the current one, and the loop goes on at the stored position. `yield` takes the top of the stack as the result, stores the position and goes back to the caller. Locals and value stack stay where they are. Nothing is copied, no thread is needed.",
          "You can watch it: `g.gi_frame.f_lineno` shows where it waits, `g.gi_frame.f_locals` its variables, and after the end `g.gi_frame` is `None`. Coroutines work in the same way, with `cr_frame` instead. This is why ten thousand waiting tasks in asyncio need only a few megabytes: each is a frame with some places, not a thread with a stack of its own. And it explains why only the outermost function can stop, not a normal function called by it."],
      c: ["key","A generator owns its frame. `yield` stores the position, `next` hangs the frame back in."], on: ["frame"], o: {"mem":{"l":"Frames that wait","c":["next(g)","frame goes back into the chain","it continues after the last yield"],"hl":[2]}},
      f: [["frame","mem","good","frame goes back into the chain"]], note: "g.gi_frame.f_locals, g.gi_frame.f_lineno", m: ["next(g)","frame goes back into the chain","it continues after the last yield"] },
    { tag: "THEORY", n: "When something breaks", h: "What does a `try` cost?", v: "Python 3.11", 
      p: ["Before 3.11 an instruction at the beginning of each `try` noted where the handler was. Now nothing is executed there. The compiler writes a table into the code object, `co_exceptiontable`: “for the instructions from here to there the handler is at this place, and the stack has this height”. If no error occurs, a `try` costs practically nothing. That is meant by “zero-cost exceptions”. `dis` shows the table at the end of its output.",
          "If an exception is raised, the loop looks for the current position in the table. If it finds an entry, it lowers the stack to the noted height, puts the exception on it and jumps to the handler. If there is none, the frame is given up, a traceback entry is added, and the search goes on in the caller. So a raised exception is clearly more expensive than an `if`. Rule: `try` where errors are rare, a check where they are the normal case."],
      c: ["key","`try` without an error: free. A raised exception: search in tables, frame by frame."], on: ["loop"], o: {"mem":{"l":"When something breaks","c":["ValueError in price","no entry in the table","the frame ends, search in the caller"],"hl":[2]}},
      f: [["loop","mem","good","no entry in the table"]], note: "ExceptionTable:  L1 to L2 -> L3 [0]", m: ["ValueError in price","no entry in the table","the frame ends, search in the caller"] },
    { tag: "TRADE-OFF", n: "What a call costs", h: "Should you avoid functions because of the frames?", 
      p: ["A call has to get a frame, put the arguments into their places, change the frame twice, and clean up the locals. That is a few dozen nanoseconds. In a loop with a million rounds this can be seen, in a function that asks a database it cannot. So first measure. If a small function really is the hot spot, there are three good ways: move the loop into the function, so that there is one call for a thousand values; use a function in C such as `sum`, `map` with a built-in, or `str.join`; or leave the work to NumPy.",
          "Bad ways are copying the body to ten places, and tricks such as `len` as a default argument. Those come from a time when global names had no cache. Since 3.11 the calls themselves have become quicker, and a comprehension no longer needs a frame of its own since 3.12. The interpreter is getting better at exactly these things. Code that is simple profits from each new version, code that is clever often does not."],
      c: ["key","Do not avoid functions. Avoid a million calls where one call with the whole list is possible."], on: ["loop"], o: {"mem":{"l":"What a call costs","c":["price(x) for 1,000,000 rows","prices(rows): loop inside","one frame instead of a million"],"hl":[2]}},
      f: [["loop","mem","good","prices(rows): loop inside"]], note: "def prices(rows): return [n + n * r for n, r in rows]", m: ["price(x) for 1,000,000 rows","prices(rows): loop inside","one frame instead of a million"] },
    { tag: "INTERVIEW", n: "From call to result", h: "Can you tell the whole way in one minute?", 
      p: ["“What happens when you call a Python function?” A good order: “The function object leads to its code object. The interpreter takes a frame with places for the locals and the value stack, puts the arguments into the first places, and goes on with the first instruction of the new code in the same loop. The instructions move addresses between locals and stack. `RETURN_VALUE` gives the top to the caller’s stack, and the frame is given back.”",
          "Then the questions go deeper. “Why is there a recursion limit?” As a brake against endless recursion; in earlier times it protected the C stack. “Where are local variables?” In numbered places of the frame, not in a dict. “What does a generator do differently?” It owns its frame. “Is Python compiled or interpreted?” Both: compiled to bytecode, then interpreted, and hot parts may even become machine code, which is the theme of the next lesson."],
      c: ["key","Function → code object → frame → loop → value on the caller’s stack."], on: ["loop"], o: {"mem":{"l":"From call to result","c":["“Where do locals live?”","numbered places in the frame","not in a dict"],"hl":[2]}},
      f: [["loop","mem","good","numbered places in the frame"]], note: "“A call is a new frame in the same loop, since 3.11.”", m: ["“Where do locals live?”","numbered places in the frame","not in a dict"] },
    { tag: "RECAP", n: "The price again", h: "Where do the 80 nanoseconds go?", 
      p: ["Now the bill of `price(100, 0.19)` can be read. A frame is taken, two addresses are put into it. Five instructions run, each with a jump. The multiplication looks at the types, finds an int and a float, and creates a new float object. The addition does the same. The result goes to the caller, the frame is given back, the intermediate result dies. The two calculations are the smallest item on the bill.",
          "This view helps in daily work. If a program is slow, count calls and objects, not lines. If recursion breaks, ask whether C code is in between. If memory does not become free, look for frames that somebody keeps. And if you want to see for yourself, `dis.dis(f)` is one line away. The next lesson shows how the loop itself learns: it notices which types come, and replaces its instructions with quicker ones."],
      c: ["key","Slow Python = many calls, many small objects, many jumps. The calculation itself hardly counts."], on: ["loop"], o: {"mem":{"l":"The price again","c":["80 ns for price","frame + 5 jumps + 2 new objects","calculation below 1 ns"],"hl":[2]}},
      f: [["loop","mem","good","frame + 5 jumps + 2 new objects"]], note: "dis.dis(price)   # the first look", m: ["80 ns for price","frame + 5 jumps + 2 new objects","calculation below 1 ns"],
      table: [["Remember","Because"],["code object = plan, frame = one execution","ten calls, one code object"],["locals have numbers","`LOAD_FAST` is one memory access"],["Python calls do not use the C stack","frames on the data stack since 3.11"],["C code in between: limited depth","`key=`, `repr`, `lru_cache`"],["exceptions and frames keep locals","clear or store only the text"]] },
  ],
  code: { title: 'PYTHON', name: "machine.py", src: `import dis

def price(net, rate):
    return net + net * rate

code = price.__code__
print("locals:", code.co_varnames, "| stack:", code.co_stacksize)

def run(code, *args):
    """A tiny evaluation loop for simple functions."""
    places = list(args) + [None] * (code.co_nlocals - len(args))
    stack = []
    for ins in dis.get_instructions(code):
        op, arg = ins.opname, ins.arg
        if op == "RESUME":
            continue
        if "LOAD_FAST" in op and op.count("LOAD_FAST") == 2:      # two locals at once
            stack += [places[arg >> 4], places[arg & 15]]
        elif op.startswith("LOAD_FAST"):
            stack.append(places[arg])
        elif op == "LOAD_SMALL_INT":
            stack.append(arg)
        elif op == "STORE_FAST":
            places[arg] = stack.pop()
        elif op == "BINARY_OP":
            b, a = stack.pop(), stack.pop()
            stack.append({"+": a + b, "-": a - b, "*": a * b}[ins.argrepr])
            print(f"  {a} {ins.argrepr} {b}  -> stack {stack}")
        elif op == "RETURN_VALUE":
            return stack.pop()
        else:
            raise NotImplementedError(op)

print("result:", run(code, 100, 0.5))
print("the same:", price(100, 0.5))

def twice(x):
    y = x - 1
    return y * 2

print("result:", run(twice.__code__, 11))`, out: `locals: ('net', 'rate') | stack: 3
  100 * 0.5  -> stack [100, 50.0]
  100 + 50.0  -> stack [150.0]
result: 150.0
the same: 150.0
  11 - 1  -> stack [10]
  10 * 2  -> stack [20]
result: 20
` },
  codes: [{ title: 'PYTHON', name: "frames.py", py: "3.14", local: "needs a deep stack", src: `import sys

def who():
    frame = sys._getframe()                      # a frame object, made on request
    names = []
    while frame:
        names.append(frame.f_code.co_name)
        if names[-1] == "<module>":
            break
        frame = frame.f_back
    return names

def order():
    return who()

print("chain:", order())

def depth(n):
    return 0 if n == 0 else 1 + depth(n - 1)

def through_c(n):
    return 0 if n == 0 else max([n], key=lambda _: through_c(n - 1))      # C code in between

sys.setrecursionlimit(200_000)
print("pure Python:", depth(100_000))            # frames on the data stack
try:
    through_c(50_000)
except RecursionError as e:
    print("through C:", str(e)[:14])
sys.setrecursionlimit(1000)

def readings():
    total = 0
    for x in (5, 7):
        total += x
        yield total

g = readings()
next(g)
print("waiting:", g.gi_frame.f_locals)           # the frame lives inside the generator
print("rest:", list(g), "| frame:", g.gi_frame)

def load():
    table = "2 GB"
    raise ValueError("bad row")

try:
    load()
except ValueError as e:
    kept = e                                     # keeps the frames, too
frame = kept.__traceback__.tb_next.tb_frame
print("still there:", frame.f_locals)
frame.clear()
print("cleared:", frame.f_locals)`, out: `chain: ['who', 'order', '<module>']
pure Python: 100000
through C: Stack overflow
waiting: {'total': 5, 'x': 5}
rest: [12] | frame: None
still there: {'table': '2 GB'}
cleared: {}
` }],
  quiz: [["What is the difference between a code object and a frame?",["None, two names for the same","The code object is the plan, a frame is one execution of it","The frame is stored in the .pyc file"],1,"Ten calls at the same time are ten frames with one code object."],["A pure Python function recurses 100,000 levels deep after `setrecursionlimit(200_000)`. What happens in 3.14?",["It works","The process crashes","The limit cannot be set so high"],0,"Since 3.11 calls from Python to Python do not use the C stack. With C code in between it would fail."],["What does a `try` cost when nothing is raised (3.11+)?",["As much as a function call","Practically nothing, the handlers are in a table","It copies the frame"],1,"The table is only read when an exception is raised."]],
  cheat: ["Code object = plan: `co_code`, `co_consts`, `co_varnames`, `co_stacksize`.","Frame = one execution: numbered locals, value stack, position, caller.","Load puts an address on the stack, an operation takes two and puts one back.","Since 3.11 a Python call is a new frame in the same C loop.","`setrecursionlimit` helps for pure Python; C code in between uses the C stack.","Generators and coroutines own their frame: `gi_frame`, `cr_frame`.","A stored exception keeps frames and locals: `TracebackException` or `frame.clear()`.","`try` is free until something is raised."],
}),
/* == end eval-loop-frames == */
};
