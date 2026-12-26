export default {
/* == ctypes-cffi == */
'ctypes-cffi': [
  ["m", "What does a shared library (`.dll`, `.so`) contain?", ["Machine code and a table of names with addresses","The C source code","The types of all arguments and results","Python bytecode"], 0, "The types stand only in the header file."],
  ["m", "Which result type does ctypes assume if you declare nothing?", ["double","int","void *","The one from the header"], 1, "That is why floats become nonsense and 64-bit pointers are cut off."],
  ["m", "What does `restype = None` mean?", ["The type is unknown","The function returns a null pointer","The function returns nothing (void)","ctypes decides at run time"], 2, "None stands for void."],
  ["m", "Which Python value can NOT be passed without `argtypes`?", ["An int","bytes","None","A float"], 3, "ctypes does not know whether C expects float or double: ArgumentError."],
  ["m", "What do you gain by `argtypes` besides the right conversion?", ["Wrong arguments become an ArgumentError in Python instead of a crash in C","The function becomes thread-safe","The memory is freed automatically","The function runs without the GIL"], 0, "Number and types are checked before the call."],
  ["m", "A struct has the fields `uint8_t`, `double`, `uint16_t`. Why does it take 24 bytes?", ["Every field takes 8 bytes as a rule","The double must begin at a multiple of 8, and the total is filled up to a multiple of 8","ctypes adds a type pointer","Python stores a reference count in it"], 1, "1 + 7 empty + 8 + 2 + 6 empty."],
  ["m", "You swap two fields in `_fields_` by mistake. What happens?", ["ctypes raises a TypeError","The library refuses the struct","No error, but the values are read from the wrong places","The size becomes 0"], 2, "Nobody can compare it with the header. Check sizeof and a known value."],
  ["m", "How do you pass a struct that C is to fill?", ["`lib.read(r.value)`","`lib.read(id(r))`","`lib.read(str(r))`","`lib.read(byref(r))`"], 3, "byref passes the address of its memory."],
  ["m", "Where may C write a text?", ["Into `create_string_buffer(100)`","Into `b\" \" * 100`","Into `\"\" * 100`","Into a list of 100 characters"], 0, "bytes and str are immutable and may be shared by other code."],
  ["m", "C returns a `char *` that the caller has to free. Which `restype` do you take?", ["c_char_p","c_void_p","c_wchar_p","c_int"], 1, "c_char_p turns it into bytes at once, and the address for freeing is lost."],
  ["m", "With which function do you free memory that a library gave you?", ["Always with `libc.free`","With `del`","With the function that the same library provides for it","With `gc.collect()`"], 2, "Each library can have its own heap, above all on Windows."],
  ["m", "Why does `lib.on_alarm(CB(warn))` often crash later?", ["CB may be called only once","The callback runs without a GIL","warn must be a method","Nobody holds a reference to the callback object, so it is freed"], 3, "C stores only the address. Keep the object in an attribute."],
  ["m", "What happens to an exception that is raised in a ctypes callback?", ["It is printed, and C gets 0 back; it does not reach the caller","It travels through C to the caller","The process ends","C receives the exception object"], 0, "So catch it in the callback and store it."],
  ["m", "What happens on Linux when C reads the address 0?", ["A Python exception ValueError","The system ends the process with a segmentation fault","The value is 0","ctypes starts the function again"], 1, "No except and no finally helps. On Windows ctypes turns some of these into an OSError."],
  ["m", "What does `python -X faulthandler` do?", ["It prevents crashes","It checks the types against the header","It prints the Python traceback when the process crashes","It restarts the process"], 2, "At least you know which line made the call."],
  ["m", "Does the GIL stay locked during a call through `ctypes.CDLL`?", ["Yes, always","Only on Windows","Only for calls longer than 5 ms","No, it is released, so other threads can run"], 3, "PyDLL keeps it, for functions of the Python C API."],
  ["m", "What is `errcheck` for?", ["A function that ctypes calls after each call, for example to turn codes into exceptions","It checks the header file","It counts the errors of a library","It frees the memory after errors"], 0, "So the check stands in one place and cannot be forgotten."],
  ["m", "How do you describe functions with cffi?", ["With lists of ctypes classes","By copying the C declarations into `ffi.cdef`","By decorators","With type hints"], 1, "cffi parses C, so there is nothing to translate."],
  ["m", "What is the difference between the API mode and the ABI mode of cffi?", ["API mode works only on Linux","ABI mode needs a compiler","In API mode a C compiler checks the declarations and builds an extension module","API mode keeps the GIL"], 2, "ABI mode loads the library directly, like ctypes, without any check."],
  ["m", "You call a tiny C function ten million times through ctypes. What is likely?", ["It is a hundred times faster than Python","ctypes bundles the calls","The GIL makes it impossible","The conversion at each call costs more than the work of the function"], 3, "Call few functions that do much, for example with a whole array."],
  ["o", `from ctypes import c_uint8, c_int8
print(c_uint8(300).value, c_uint8(-1).value, c_int8(200).value)`, ["300 -1 200","255 0 127","44 255 -56","OverflowError"], 2, "Only the lowest 8 bits remain, and ctypes says nothing."],
  ["o", `from ctypes import Structure, c_uint8, c_double, sizeof
class A(Structure): _fields_ = [("ok", c_uint8), ("level", c_double)]
class B(Structure): _fields_ = [("level", c_double), ("ok", c_uint8)]
print(sizeof(A), A.level.offset, sizeof(B), B.ok.offset)`, ["9 1 9 8","16 8 16 8","16 8 9 8","16 1 16 8"], 1, "In A the gap is in the middle, in B at the end, for arrays."],
  ["o", `from ctypes import Structure, c_uint16, c_uint32, sizeof
class R(Structure): _fields_ = [("a", c_uint16), ("b", c_uint16), ("c", c_uint32)]
print(sizeof(R), sizeof(R * 10))`, ["12 120","16 160","8 88","8 80"], 3, "Two 2-byte fields fill the first four bytes, so there is no gap at all."],
  ["o", `from ctypes import c_int, byref, cast, POINTER
def c_function(p):
    cast(p, POINTER(c_int))[0] = 42
    return 0

n = c_int(7)
code = c_function(byref(n))
print(n.value, code)`, ["42 0","7 0","7 42","42 42"], 0, "The function writes through the address into the memory of n."],
  ["o", `from ctypes import create_string_buffer
b = create_string_buffer(6)
b.value = b"tide"
print(len(b), b.value, b.raw)`, ["4 b'tide' b'tide'","6 b'tide' b'tide\\x00\\x00'","6 b'tide\\x00\\x00' b'tide'","5 b'tide' b'tide\\x00'"], 1, "value stops at the first zero byte, raw shows all six."],
  ["o", `from ctypes import create_string_buffer
print(len(create_string_buffer(b"tide")), len(create_string_buffer(4)))`, ["4 4","4 5","5 4","5 5"], 2, "From a text it makes room for the zero at the end; a number is the exact size."],
  ["o", `from ctypes import c_double
levels = (c_double * 4)(1.5, 2.5)
try:
    levels[4] = 1.0
    print("written")
except IndexError:
    print(list(levels), len(levels))`, ["written","[1.5, 2.5] 2","[1.5, 2.5, None, None] 4","[1.5, 2.5, 0.0, 0.0] 4"], 3, "Missing values are zero, and an array knows its length. A bare pointer does not."],
  ["o", `from ctypes import CFUNCTYPE, c_int
CB = CFUNCTYPE(c_int, c_int)
double = CB(lambda n: 2 * n)
print(double(21), type(double) is CB)`, ["42 True","21 True","42 False","TypeError"], 0, "The object is a real C function pointer around a Python function, and Python can call it as well."],
  ["o", `from ctypes import Structure, c_int
class P(Structure): _fields_ = [("x", c_int), ("y", c_int)]
a = P(1)
b = a
c = P.from_buffer_copy(a)
a.y = 5
print(a.y, b.y, c.y)`, ["5 0 0","5 5 0","5 5 5","TypeError"], 1, "b is the same object, c has its own memory. Missing fields start at 0."],
  ["o", `from ctypes import c_char_p
text = "Höhe"
try:
    c_char_p(text)
    print("accepted")
except TypeError:
    print(len(text), len(c_char_p(text.encode()).value))`, ["accepted","4 4","4 5","5 5"], 2, "char * needs bytes. The ö takes two bytes in UTF-8."],
  ["o", `import struct
from ctypes import LittleEndianStructure, c_uint8, c_uint32, sizeof
class H(LittleEndianStructure): _fields_ = [("kind", c_uint8), ("length", c_uint32)]
h = H.from_buffer_copy(b"\\x01\\xff\\xff\\xff\\x05\\x00\\x00\\x00")
print(h.kind, h.length, sizeof(H), struct.calcsize("<BI"))`, ["1 5 5 5","1 1535 8 8","1 5 8 8","1 5 8 5"], 3, "The struct has three bytes of padding. With “<” the struct module uses none."],
  ["o", `from ctypes import Union, Structure, c_uint32, c_uint16, sizeof
class Half(Structure): _fields_ = [("a", c_uint16), ("b", c_uint16)]
class Both(Union): _fields_ = [("whole", c_uint32), ("half", Half)]
u = Both()
u.half.a = u.half.b = 1
print(u.whole, sizeof(Both))`, ["65537 4","2 4","65537 8","0 8"], 0, "A union shows the same four bytes in two ways: 1 + 1 · 65536."],
  ["t", "How do you call a function of a C library from Python with ctypes?", "I load the library with ctypes.CDLL and the full path. Then I look up the declaration in the header and copy it: argtypes gets the list of argument types and restype the type of the result, None for void. If I leave it out, ctypes takes every result for an int, which makes floats nonsense and cuts 64-bit pointers. Structs become classes with _fields_ in the same order, and results through pointers are passed with byref. Error codes are turned into exceptions by errcheck. All of it goes into one module behind a class, so that the rest of the program never sees a pointer."],
  ["t", "Why can a C library not tell which arguments its functions take?", "A shared library contains machine code and a table that maps names to addresses. The types existed only in the source and the header, and the compiler used them to choose registers and conversions. In the finished file nothing of this is left, apart from optional debug information. The caller and the function must simply agree on the calling rules of the platform, the ABI. So a tool such as ctypes has to trust what I declare. If I declare a double as an int, the function reads another register, and no one reports an error. That is why I copy the header carefully or use a tool that reads it, such as cffi."],
  ["t", "What is padding in a struct, and what does it mean for ctypes?", "Processors read values fastest, or only, at addresses that are a multiple of their size. So the compiler leaves empty bytes between the fields and at the end, so that in an array each element is aligned as well. A struct of uint8, double and uint16 takes 24 instead of 11 bytes. ctypes follows the same rules if the fields stand in the same order and with the same types as in the header. If the C side uses pragma pack, I must set _pack_, and since Python 3.14 also _layout_. I compare sizeof with the value of the C compiler and test one struct with known values."],
  ["t", "Who owns memory that comes from C, and how do you handle it in Python?", "Only the documentation says it. Either the library keeps it, then I copy it at once and never free it; or it belongs to the caller, then I must free it exactly once, with the function of the same library, because heaps can differ. I declare such a result as c_void_p, not c_char_p, since otherwise ctypes makes bytes from it and the address is lost. I copy with string_at and free in a finally block. For longer lifetimes I write a class with close and the with statement, and weakref.finalize as a safety net. The opposite direction matters too: memory of Python must live as long as C uses it."],
  ["t", "What must you consider with callbacks from C to Python?", "I describe the signature with CFUNCTYPE and wrap the Python function. The resulting object contains machine code, and C stores only its address without counting a reference. So I must keep the object as long as C may call it, typically in an attribute of the wrapper class, and only release it after the callback was removed. ctypes fetches the GIL for the call, also from threads that C created. Exceptions do not travel through C: they are printed and 0 is returned, so I catch them, store them and raise them after the call. And a callback per element is slow."],
  ["t", "Your process disappears without a traceback since you use a C library. How do you search?", "First I switch on faulthandler, which prints the Python line at which the process crashed. Then I check this call: do number, order and types of the arguments agree with the header, is restype set, above all for pointers. Next come lifetimes: is a callback or buffer still needed by C, although Python has freed it? Then lengths: is the buffer large enough, is the final zero counted, does sizeof of the struct agree? I make a small program that only makes this call and run it in a child process many times. If that does not help, a debugger or AddressSanitizer shows the place in C."],
  ["t", "How do ctypes and the GIL work together?", "With CDLL ctypes releases the GIL right before the C function and takes it again afterwards. So while one thread waits or calculates in C, other threads run Python code, and several C calls can truly run in parallel on several cores. This requires that the library is thread-safe; if it is not, I protect it with a lock of my own. In callbacks ctypes takes the GIL back for the time of the Python code. PyDLL does not release the GIL; it is meant for functions of the Python C API, which may only be called with it. For very short calls the release itself is part of the overhead."],
  ["t", "Compare ctypes with cffi.", "ctypes is part of the standard library and describes C with Python classes: good for a handful of functions and scripts without dependencies. cffi is a package, reads declarations in C syntax, so I can copy the header, and it checks conversions more strictly, for example for numbers that are too large. In ABI mode it loads the library directly like ctypes. In API mode it generates C code that includes the real header, and the compiler finds wrong declarations; the calls are faster too, and macros work. But this needs a compiler or ready wheels. For PyPy cffi is clearly the better choice. For C++ I would take pybind11 or nanobind."],
  ["t", "Will a program become faster if you replace a Python function by a C function called through ctypes?", "Only if each call does a lot of work. At every call ctypes looks at the arguments, converts them, releases the GIL, calls through libffi and converts the result back. This costs much more than a call of a built-in function. If a loop calls a tiny C function a million times, the program can even become slower. It pays when a single call works on a whole array: I pass a buffer or a NumPy array and its length, and the loop runs in C. For many small calls a real extension module, Cython or the API mode of cffi has less overhead per call."],
  ["t", "How do you pass a NumPy array or a bytearray to a C function without copying?", "Both have a block of memory that C can use directly. For a bytearray or array.array I create a ctypes array on the same memory, for example (c_double * n).from_buffer(a). For NumPy there is numpy.ctypeslib.ndpointer for argtypes, which also checks type, dimensions and layout, or a.ctypes.data_as with a pointer type. I pass the length separately, since a pointer knows none. The array must have the expected type and be contiguous; a slice with steps must be copied first. And it has to live until C is finished: if the library keeps the pointer after the call, I have to keep a reference."],
  ["c", "A struct with padding", "Write `layout(fields)`: `fields` is a list of `(name, size)`, and each size is 1, 2, 4 or 8. Return `(offsets, total)` as a C compiler lays out the struct: each field begins at the next multiple of its size, and the total is filled up to a multiple of the largest size. `offsets` is a dict of name to offset. An empty list gives `({}, 0)`. Do it by calculation, without ctypes.", `def layout(fields):
    offsets, position = {}, 0
    for name, size in fields:
        offsets[name] = position
        position += size
    return offsets, position`, `from ctypes import Structure, c_uint8, c_uint16, c_uint32, c_uint64, sizeof
import itertools
assert layout([("ok", 1), ("level", 8), ("station", 2)]) == ({"ok": 0, "level": 8, "station": 16}, 24)
assert layout([("level", 8), ("station", 2), ("ok", 1)]) == ({"level": 0, "station": 8, "ok": 10}, 16)
assert layout([("a", 1), ("b", 1), ("c", 1)]) == ({"a": 0, "b": 1, "c": 2}, 3)
assert layout([]) == ({}, 0)
T = {1: c_uint8, 2: c_uint16, 4: c_uint32, 8: c_uint64}
for sizes in itertools.product((1, 2, 4, 8), repeat=3):
    fields = [(f"f{i}", s) for i, s in enumerate(sizes)]
    S = type("S", (Structure,), {"_fields_": [(n, T[s]) for n, s in fields]})
    assert layout(fields) == ({n: getattr(S, n).offset for n, _ in fields}, sizeof(S)), sizes`, `def layout(fields):
    offsets, position, largest = {}, 0, 1
    for name, size in fields:
        position = (position + size - 1) // size * size
        offsets[name] = position
        position += size
        largest = max(largest, size)
    return offsets, (position + largest - 1) // largest * largest`],
  ["c", "Read records of the gauge", "The gauge sends records of 16 bytes, written by a C program on a PC (little-endian): `uint16_t station; uint8_t ok; float level; double time;`. Define the class `Reading` as a `LittleEndianStructure` with these fields and write `read(data)`: it returns a list of `(station, level, time)` for all records with `ok == 1`. Raise `ValueError` if the length of `data` is no multiple of the size of a record.", `from ctypes import LittleEndianStructure, c_double, c_float, c_uint8, c_uint16, sizeof

class Reading(LittleEndianStructure):
    _fields_ = [("ok", c_uint8), ("station", c_uint16)]

def read(data):
    return []`, `import struct
def rec(station, ok, level, time): return struct.pack("<HBxfd", station, ok, level, time)
assert sizeof(Reading) == 16, "2 + 1 + 1 empty + 4 + 8"
assert [Reading.station.offset, Reading.ok.offset, Reading.level.offset, Reading.time.offset] == [0, 2, 4, 8]
data = rec(7, 1, 4.25, 100.5) + rec(8, 0, 9.5, 101.0) + rec(300, 1, -0.5, 102.0)
assert read(data) == [(7, 4.25, 100.5), (300, -0.5, 102.0)]
assert read(b"") == []
assert read(bytearray(data))[0] == (7, 4.25, 100.5)
for wrong in (data[:-1], b"x"):
    try: read(wrong)
    except ValueError: pass
    else: raise AssertionError("ValueError expected")`, `from ctypes import LittleEndianStructure, c_double, c_float, c_uint8, c_uint16, sizeof

class Reading(LittleEndianStructure):
    _fields_ = [("station", c_uint16), ("ok", c_uint8), ("level", c_float), ("time", c_double)]

def read(data):
    n, rest = divmod(len(data), sizeof(Reading))
    if rest:
        raise ValueError("incomplete record")
    records = (Reading * n).from_buffer_copy(data) if n else []
    return [(r.station, r.level, r.time) for r in records if r.ok == 1]`],
  ["c", "An owner for a handle", "Write the class `Handle(open, close, *args)`. It calls `open(*args)`, which returns a whole number; a negative one raises `OSError`. `value` gives the number, and after closing it raises `ValueError`. `close()` calls the C function `close(number)` exactly once, however often it is called. `with` closes at the end, also after an exception, and an object that nobody holds any more is closed as well (use `weakref.finalize`).", `import weakref

class Handle:
    def __init__(self, open, close, *args):
        self.value = open(*args)
    def close(self):
        pass
    def __enter__(self):
        return self
    def __exit__(self, *_):
        pass`, `import gc
closed = []
numbers = iter(range(3, 100))
def c_open(port): return next(numbers) if port != "bad" else -1
h = Handle(c_open, closed.append, "COM3")
assert h.value == 3 and closed == []
h.close(); h.close()
assert closed == [3], "exactly once"
try: h.value
except ValueError: pass
else: raise AssertionError("closed: ValueError")
try:
    with Handle(c_open, closed.append, "COM3") as g:
        assert g.value == 4
        raise KeyError("x")
except KeyError: pass
assert closed == [3, 4]
try: Handle(c_open, closed.append, "bad")
except OSError: pass
else: raise AssertionError("OSError expected")
assert closed == [3, 4], "nothing was opened, so nothing is closed"
f = Handle(c_open, closed.append, "COM3")
del f; gc.collect()
assert closed == [3, 4, 5], "the safety net"`, `import weakref

class Handle:
    def __init__(self, open, close, *args):
        number = open(*args)
        if number < 0:
            raise OSError(f"open failed: {number}")
        self._number = number
        self._close = weakref.finalize(self, close, number)

    @property
    def value(self):
        if not self._close.alive:
            raise ValueError("handle is closed")
        return self._number

    def close(self):
        self._close()

    def __enter__(self):
        return self

    def __exit__(self, *_):
        self.close()`],
],
/* == end ctypes-cffi == */
/* == c-extension == */
'c-extension': [
  ["m", "Of which type is every Python value in the C API?", ["`void`","`PyObject *`","`PyValue`","`char *`"], 1, "A pointer to a struct that begins with reference count and type."],
  ["m", "A C API function that returns `PyObject *` gives you NULL. What does it mean?", ["It failed, and an exception is set","The result is None","The list is empty","The GIL is missing"], 0, "None would be `Py_None`, a real object."],
  ["m", "What does your wrapper do after such a NULL?", ["Set a new exception and return None","Call the function again","Clean up and return NULL","Call `exit(1)`"], 2, "The exception is already set and reaches the Python code."],
  ["m", "What is a “new reference”?", ["An object that was created just now","A reference that lasts only until the next line","A reference with the count 0","A reference that belongs to you, so that you have to give it back once"], 3, "The object itself can be old, as with PyObject_GetAttr."],
  ["m", "What do you do with a borrowed reference that you only read?", ["Nothing, it belongs to somebody else","Py_DECREF","PyMem_Free","Py_DECREF twice"], 0, "A DECREF would take away the reference of the real owner."],
  ["m", "Which function “steals” a reference?", ["PyList_Append","PyList_SetItem","PyDict_SetItem","PyObject_SetAttr"], 1, "Append and the others take a reference of their own, SetItem takes over yours."],
  ["m", "What is the result of a forgotten `Py_DECREF`?", ["An immediate crash","A SystemError","A memory leak","A deadlock"], 2, "The count never gets to zero, so the object lives for ever."],
  ["m", "What is the result of one `Py_DECREF` too many?", ["A leak","A ValueError in the same line","Nothing, the count stays at 0","The object is freed although others use it: a crash, often much later"], 3, "The memory gets a new tenant."],
  ["m", "Why can `PyFloat_AsDouble(item)` make a borrowed `item` invalid?", ["`__float__` is Python code and may empty the list that holds the item","It always calls Py_DECREF","It releases the GIL for ever","Floats are immutable"], 0, "Take a reference of your own, for example by PyList_GetItemRef."],
  ["m", "`PyFloat_AsDouble` returned -1.0. What now?", ["It is an error for sure","Ask `PyErr_Occurred()`, since -1.0 may be the true value","Call it again","Ignore it"], 1, "Only number and set exception together mean failure."],
  ["m", "What do C programmers use `goto done` for in extensions?", ["For loops","For releasing the GIL","So that all paths lead to one place that gives everything back","For recursion"], 2, "It replaces `finally`."],
  ["m", "What may code between `Py_BEGIN_ALLOW_THREADS` and `Py_END_ALLOW_THREADS` NOT do?", ["Call `sqrt`","Read a C array","Run for longer than 5 ms","Call `Py_DECREF`"], 3, "Without the GIL no Python object may be touched, including its count."],
  ["m", "What happens in free-threaded Python if you import a module without the slot `Py_mod_gil`?", ["The GIL is switched on again for the whole process, with a warning","The import fails","The module is loaded in a process of its own","Nothing"], 0, "With `Py_MOD_GIL_NOT_USED` the module says that it needs none."],
  ["m", "Where do global Python objects of a module belong?", ["Into `static PyObject *` variables","Into the module state","Into the environment","Into the method table"], 1, "So several interpreters and threads do not share them by accident."],
  ["m", "What does multi-phase initialisation mean?", ["The module is compiled twice","Functions are loaded at the first call","`PyInit_x` returns only the definition, and Python creates the module and then runs `Py_mod_exec`","The module is loaded in several threads"], 2, "It is needed for subinterpreters with their own GIL."],
  ["m", "What must the exported function of the module `tide` be called?", ["`init`","`main`","`tide`","`PyInit_tide`"], 3, "Since 3.15 `PyModExport_tide` is possible as well."],
  ["m", "What do you gain by `Py_LIMITED_API`?", ["One wheel (`abi3`) runs on this and all later Python versions","Faster calls","Smaller memory","The GIL is released automatically"], 0, "Only functions with a promise for ever are allowed, so struct macros are missing."],
  ["m", "Which wheel does Python 3.15 (normal build) accept?", ["cp314-cp314","cp312-abi3","cp316-abi3","cp315-cp315t"], 1, "abi3 fits from the named version on. 3.16 would be too new."],
  ["m", "Why does `sys.getrefcount(None)` not rise after 1,000 INCREFs?", ["None has no count","ctypes ignores None","None is immortal since Python 3.12","The GIL prevents it"], 2, "The same holds for True, False and small whole numbers."],
  ["m", "Which module can call functions of the C API directly from Python, without a compiler?", ["`inspect`","`dis`","`sysconfig`","`ctypes.pythonapi`"], 3, "Good for watching and learning, not for production."],
  ["o", `import sys
class R: pass
r = R()
a = sys.getrefcount(r)
box = [r, r]
b = sys.getrefcount(r)
box.pop()
print(b - a, sys.getrefcount(r) - a)`, ["2 1","1 0","1 1","2 0"], 0, "Each slot of the list owns a reference."],
  ["o", `class Ref:
    def __init__(self): self.count, self.freed = 1, False
    def incref(self): self.count += 1
    def decref(self):
        self.count -= 1
        self.freed = self.count == 0

x = Ref()                 # new
x.incref()                # for a second owner
x.decref()
print(x.count, x.freed, end=" ")
x.decref()
print(x.count, x.freed)`, ["1 True 0 True","1 False 0 True","2 False 1 False","0 True -1 False"], 1, "Only when the last owner lets go is the object freed."],
  ["o", `class Sly:
    def __float__(self):
        levels.clear()
        return 1.0
levels = [3.0, Sly(), 5.0]
copy = tuple(levels)
print(sum(float(x) for x in copy), levels)`, ["3.0 []","4.0 []","9.0 []","9.0 [3.0, 5.0]"], 2, "The tuple holds all the elements, so the emptied list does no harm."],
  ["o", `class Sly:
    def __float__(self):
        levels.clear()
        return 1.0
levels = [3.0, Sly(), 5.0]
total = 0.0
for x in levels:
    total += float(x)
print(total, len(levels))`, ["9.0 0","9.0 3","IndexError","4.0 0"], 3, "Python stays safe but stops early. In C with a stored length you would read freed memory."],
  ["o", `def wrapper(values):
    opened = []
    try:
        opened.append("tuple")
        if not values: return "NULL"
        opened.append("buffer")
        return sum(values) / len(values)
    finally:
        print(len(opened), end=" ")
        opened.clear()
print(wrapper([]), wrapper([1, 3]))`, ["1 2 NULL 2.0","NULL 1 2.0 2","0 2 NULL 2.0","1 1 NULL 2.0"], 0, "Like goto done: each path gives back exactly what it has opened. print comes last."],
  ["o", `def fits(tag, version):
    python, abi = tag.split("-")
    built = (int(python[2]), int(python[3:]))
    return built == version if abi == python else built <= version

print([fits("cp313-cp313", (3, 14)), fits("cp39-abi3", (3, 15)), fits("cp314-abi3", (3, 13)), fits("cp313-cp313", (3, 13))])`, ["[True, True, False, True]","[False, True, False, True]","[False, False, False, True]","[False, True, True, True]"], 1, "A normal build fits one version, abi3 fits from its version on."],
  ["o", `import math, inspect
print(type(math.sqrt).__name__, inspect.isbuiltin(math.sqrt), type(inspect.isbuiltin).__name__)`, ["function True function","builtin_function_or_method False builtin_function_or_method","builtin_function_or_method True function","method True function"], 2, "Functions from C are a type of their own, without bytecode."],
  ["o", `import math
try:
    math.sqrt("4")
except TypeError as e:
    a = type(e).__name__
try:
    math.sqrt(-1)
except ValueError as e:
    b = type(e).__name__
print(a, b)`, ["ValueError TypeError","TypeError TypeError","SystemError ValueError","TypeError ValueError"], 3, "The first error comes from unpacking, the second one is set by the function itself."],
  ["o", `class Level:
    def __float__(self): return -1.0

def as_double(o):
    """like PyFloat_AsDouble: (value, error)"""
    try: return float(o), None
    except (TypeError, ValueError) as e: return -1.0, type(e).__name__

print([as_double(o) for o in (2, Level(), "x")])`, ["[(2.0, None), (-1.0, None), (-1.0, 'ValueError')]","[(2.0, None), (-1.0, 'ValueError'), (-1.0, 'ValueError')]","[(2, None), (-1.0, None), ('x', None)]","[(2.0, None), (-1.0, None), (-1.0, None)]"], 0, "The value -1.0 alone says nothing. That is why C asks PyErr_Occurred too."],
  ["o", `import array
levels = array.array("d", [4.25, 1.5])
view = memoryview(levels)
try:
    levels.append(2.0)
    print("appended")
except BufferError:
    view.release()
    levels.append(2.0)
    print(len(levels), levels.itemsize)`, ["appended","3 8","2 8","3 4"], 1, "As long as somebody holds the buffer, its memory must not move. So C can read it without the GIL."],
  ["o", `import weakref
class R: pass
def leak(o, cellar=[]):
    cellar.append(o)
r = R()
w = weakref.ref(r)
leak(r)
del r
print(w() is None, len(leak.__defaults__[0]))`, ["True 0","True 1","False 1","False 0"], 2, "A reference that nobody gives back keeps the object alive, exactly like a missing Py_DECREF."],
  ["o", `versions, platforms = ["3.12", "3.13", "3.14", "3.15"], ["win", "mac", "manylinux", "musllinux"]
normal = {(v, p) for v in versions for p in platforms}
stable = {("abi3", p) for p in platforms}
print(len(normal), len(stable), len({p for _, p in stable}))`, ["16 16 4","8 4 4","16 1 1","16 4 4"], 3, "The stable ABI saves the versions, not the platforms."],
  ["t", "Explain new, borrowed and stolen references.", "Every reference to a Python object has an owner who must give it back exactly once. If a function returns a new reference, I am the owner: I call Py_DECREF, return it to my caller, or hand it over. A borrowed reference belongs to somebody else, for example the list from which PyList_GetItem took it; I may look at it as long as the owner lives, and call Py_INCREF if I want to keep it. A few functions, above all PyList_SetItem and PyTuple_SetItem, steal a reference: they take over mine, so I must not give it back. Which case applies is written in the documentation of each function."],
  ["t", "How does an extension function report an error to Python?", "It sets an exception for the current thread, for example with PyErr_SetString and a type such as PyExc_ValueError, and returns NULL, or -1 if it returns an int. The interpreter sees this and raises the exception at the calling line. If a C API function that I called has failed, the exception is already set, and I only clean up and return NULL. With functions such as PyFloat_AsDouble, where -1 can be a true value, I ask PyErr_Occurred as well. NULL without an exception, or a result with one, becomes a SystemError. For cleaning up all paths lead to one label at the end of the function."],
  ["t", "When may you release the GIL in C, and how?", "I surround the piece with Py_BEGIN_ALLOW_THREADS and Py_END_ALLOW_THREADS. In between other threads may run Python code, so I must not touch any Python object: no reading, no reference counts, no exceptions. Therefore I first copy the arguments into C values or hold a buffer whose memory cannot move, then calculate without the GIL, and afterwards take it back, create the result and report errors. It is worth it for blocking calls and for calculations of more than some microseconds. A thread that C created itself must call PyGILState_Ensure before it uses Python."],
  ["t", "What do you have to change in an extension for free-threaded Python?", "Without the GIL several threads can be in my code at the same time. So I look for global state: static PyObject variables go into the module state, caches and counters get a PyMutex or atomic operations, and operations on one object that belong together stand in a critical section. Borrowed references from lists and dicts are replaced by functions that return new ones, such as PyList_GetItemRef and PyDict_GetItemRef. Only then do I set the slot Py_mod_gil to Py_MOD_GIL_NOT_USED; without it the import switches the GIL on for the whole process. I test with many threads and with ThreadSanitizer, and I build separate wheels, or abi3t from 3.15 on."],
  ["t", "What is the stable ABI, and when would you use it?", "Normally a compiled module fits exactly one minor version of Python, because it reaches into structs whose layout changes. If I define Py_LIMITED_API, the headers offer only functions that remain compatible for ever. The result, tagged abi3, runs on the chosen version and all later ones, so I need one wheel per platform instead of one per version and platform, and new Python versions work on the first day. The price is that fast macros and some functions are missing. For wrappers around large calculations that is unimportant. For free-threaded builds the corresponding abi3t exists since Python 3.15."],
  ["t", "How do you find reference count errors?", "First by a simple test: I call the function a thousand times and compare sys.getrefcount of an object of my own before and after, for the successful path and for each error path. None and small numbers are not suitable, as they are immortal. A growing process shows leaks too. For too many DECREFs I use a debug build of Python, which checks counts and fills freed memory with a pattern, so the crash comes earlier, and AddressSanitizer, which names the place of the free. In CI I let the tests run in this configuration. When reading the code I check the kind of reference at each call and every return."],
  ["t", "What happens when you write `import tide` and tide is an extension?", "The import system searches the path for a file with a fitting suffix, such as tide.cp314-win_amd64.pyd or tide.abi3.so. It loads the shared library into the process and looks for the exported function PyInit_tide, in 3.15 first for PyModExport_tide. With multi-phase initialisation this function returns only a definition. Python then creates the module object, enters the functions of the method table and calls the function of the slot Py_mod_exec, which adds constants, types and exceptions. If the exported name does not fit the file, there is an ImportError. Afterwards the module stands in sys.modules like any other."],
  ["t", "Why should the actual calculation stand in a pure C function without PyObject?", "There are three reasons. First, it can be tested, measured and reused without Python, also with the usual tools for C. Second, the GIL may only be released around code that touches no Python object, so the separation makes parallel threads possible. Third, the dangerous part becomes small: reference counts and exceptions occur only in the wrapper, which always looks the same: unpack, calculate, pack. If I later change from a hand-written module to Cython, pybind11 or PyO3, only the wrapper is replaced, and the calculation remains. The compiler can also optimise a simple loop over doubles much better."],
  ["t", "When would you still write an extension by hand instead of with Cython, pybind11 or PyO3?", "Rarely. By hand makes sense if the module is small and stable, should have no build dependency besides a C compiler, or needs functions of the C API that the tools do not offer, for example special types or hooks into the interpreter. CPython itself and some very widespread packages do this. In all other cases the tools write the same calls with fewer mistakes: Cython for loops over numbers, pybind11 or nanobind for C++ libraries, PyO3 for Rust with memory safety. The knowledge is still valuable, because crashes, build problems and questions about the GIL come from this layer."],
  ["t", "How do you deliver an extension so that users need no compiler?", "I publish wheels, that is, packages with the finished binary file. The tool cibuildwheel builds them in CI for Windows, macOS and Linux, for all supported versions, and runs the tests against each installed wheel. On Linux it uses the manylinux images, so that the file also runs on older distributions, and auditwheel copies foreign libraries into the wheel. With the limited API one build per platform is enough. In addition I publish the source package, which pip uses if nothing fits; then the user needs a compiler. I check this by installing with --only-binary in a clean environment."],
  ["c", "A ledger for references", "Write `balance(calls)`: it checks one path through a C function. `calls` is a list of `(kind, name)` with the kinds `\"new\"` (you get a reference), `\"borrowed\"` (you get only a look), `\"incref\"`, `\"decref\"`, `\"stolen\"` (a function takes yours over) and `\"return\"` (it goes to the caller). Return a dict with the result for each name, in the order of the first occurrence: `\"ok\"`, `\"leak\"` if you still own references at the end, or `\"too many\"` as soon as you give away more than you own at that moment (this result stays).", `def balance(calls):
    return {name: "ok" for kind, name in calls}`, `assert balance([("new", "seq"), ("decref", "seq")]) == {"seq": "ok"}
assert balance([("new", "seq")]) == {"seq": "leak"}, "error path without DECREF"
assert balance([("borrowed", "item")]) == {"item": "ok"}, "only looked at"
assert balance([("borrowed", "item"), ("decref", "item")]) == {"item": "too many"}
assert balance([("borrowed", "item"), ("incref", "item"), ("return", "item")]) == {"item": "ok"}
assert balance([("borrowed", "item"), ("return", "item")]) == {"item": "too many"}, "returned without a reference of its own"
assert balance([("new", "x"), ("stolen", "x"), ("decref", "x")]) == {"x": "too many"}, "it was stolen"
assert balance([("new", "l"), ("new", "x"), ("stolen", "x"), ("return", "l")]) == {"l": "ok", "x": "ok"}
assert balance([("borrowed", "x"), ("decref", "x"), ("incref", "x")]) == {"x": "too many"}, "for a moment it was freed"
assert list(balance([("new", "b"), ("new", "a"), ("decref", "a")]).items()) == [("b", "leak"), ("a", "ok")]
assert balance([]) == {}`, `def balance(calls):
    owned, wrong = {}, set()
    change = {"new": 1, "borrowed": 0, "incref": 1, "decref": -1, "stolen": -1, "return": -1}
    for kind, name in calls:
        owned[name] = owned.get(name, 0) + change[kind]
        if owned[name] < 0:
            wrong.add(name)
    return {name: "too many" if name in wrong else "leak" if n else "ok" for name, n in owned.items()}`],
  ["c", "Find leaks with a test", "Write `leaks(function, make_arguments, n=100)`: it calls `function(*args)` `n` times with the **same** arguments (`args = make_arguments()`, a tuple) and ignores exceptions of the type `Exception`. It returns the set of positions of those arguments of which each call keeps at least one reference, that is, whose `sys.getrefcount` has risen by at least `n`.", `import sys

def leaks(function, make_arguments, n=100):
    args = make_arguments()
    for _ in range(n):
        function(*args)
    return set()`, `class R: pass
cellar = []
def good(a, b): return [a, b]
def bad(a, b): cellar.append(b)
def on_error(a, b):
    cellar.append(a)
    raise ValueError("error path")
def once(a, b): cellar[:] = [a, b]
make = lambda: (R(), R())
assert leaks(good, make) == set()
assert leaks(bad, make) == {1}
assert leaks(on_error, make) == {0}, "the error path counts too"
assert leaks(once, make) == set(), "one reference in total is a cache, not a leak per call"
assert leaks(lambda a: cellar.extend([a, a]), lambda: (R(),), n=10) == {0}
cellar.clear()`, `import sys

def leaks(function, make_arguments, n=100):
    args = make_arguments()
    before = [sys.getrefcount(a) for a in args]
    for _ in range(n):
        try:
            function(*args)
        except Exception:
            pass
    after = [sys.getrefcount(a) for a in args]
    return {i for i, (x, y) in enumerate(zip(before, after)) if y - x >= n}`],
  ["c", "Choose a wheel", "Write `choose(tags, version, free_threaded=False)`. `tags` are texts like `\"cp313-cp313\"`, `\"cp314-cp314t\"`, `\"cp310-abi3\"`, `version` is a tuple like `(3, 14)`. A tag `cpXY-cpXY` fits only this version in the normal build, `cpXY-cpXYt` only this version in the free-threaded build, `cpXY-abi3` all versions from XY on in the normal build. Return the best tag: an exact one before `abi3`, and among several `abi3` the one with the highest version. If none fits, return `\"source\"`.", `def choose(tags, version, free_threaded=False):
    return tags[0] if tags else "source"`, `T = ["cp39-abi3", "cp313-cp313", "cp312-abi3", "cp314-cp314t", "cp315-abi3"]
assert choose(T, (3, 13)) == "cp313-cp313", "exact before abi3"
assert choose(T, (3, 14)) == "cp312-abi3", "the highest abi3 that is not too new"
assert choose(T, (3, 11)) == "cp39-abi3"
assert choose(T, (3, 16)) == "cp315-abi3"
assert choose(T, (3, 8)) == "source"
assert choose(T, (3, 14), free_threaded=True) == "cp314-cp314t"
assert choose(T, (3, 13), free_threaded=True) == "source", "abi3 does not fit free-threaded builds"
assert choose(["cp314-cp314"], (3, 14), free_threaded=True) == "source"
assert choose(["cp314-cp314t"], (3, 14)) == "source"
assert choose([], (3, 14)) == "source"`, `def choose(tags, version, free_threaded=False):
    stable = []
    for tag in tags:
        python, abi = tag.split("-")
        built = (int(python[2]), int(python[3:]))
        if abi == python + ("t" if free_threaded else "") and built == version:
            return tag
        if abi == "abi3" and not free_threaded and built <= version:
            stable.append((built, tag))
    return max(stable)[1] if stable else "source"`],
],
/* == end c-extension == */
/* == cython == */
'cython': [
  ["m", "What does Cython produce from a `.pyx` file?", ["A C file, from which a C compiler makes an extension module","Bytecode","Machine code directly","A Rust file"], 0, "At run time Cython itself is no longer needed."],
  ["m", "You compile untyped Python code with Cython. What do you typically get?", ["A factor of 100","A modest gain, because all operations still work on objects","An error, types are required","Slower code"], 1, "The large gain comes from C types, not from compiling."],
  ["m", "Which type should an index in a loop have?", ["double","int, always","Py_ssize_t","object"], 2, "It is as wide as a container can be long, also on 64 bits."],
  ["m", "What does a `cdef int` do when it gets too large?", ["It becomes a Python int","It raises an OverflowError","It stays at the maximum","It overflows silently"], 3, "With `overflowcheck=True` you can find it in tests."],
  ["m", "What is a `cdef` function?", ["A C function that only code in Cython can call directly","A function that is defined lazily","A Python function with a docstring","A function that runs in a thread"], 0, "Arguments and result are C values, so calls are very cheap."],
  ["m", "When do you need `cpdef`?", ["For all functions in a loop","When a function is to be called quickly in Cython and from Python as well","For functions without a result","For generators"], 1, "It makes both a C function and a Python wrapper."],
  ["m", "What does a parameter `double[:] v` accept?", ["Only lists of floats","Only NumPy arrays","Every object with a buffer of doubles, without a copy","Every iterable"], 2, "NumPy arrays, array.array, memoryview … A list has no such buffer."],
  ["m", "What does `double[::1]` promise in contrast to `double[:]`?", ["Only one element","One dimension","Read-only data","The values lie side by side in memory"], 3, "So the compiler knows the distance and can use SIMD."],
  ["m", "A function takes `double[:]`, and you pass a read-only array. What helps?", ["`const double[:]` in the signature","`wraparound(False)`","`cpdef`","A larger array"], 0, "Without const Cython asks for a writable buffer."],
  ["m", "What happens with `boundscheck(False)` and an index that is too large?", ["IndexError","Foreign memory is read or written, without an error","The last element is used","The loop ends"], 1, "What you switch off, you have to guarantee yourself."],
  ["m", "What does `wraparound(False)` switch off?", ["The overflow of ints","The conversion to Python objects","Negative indexes that count from the end","The GIL"], 2, "`v[-1]` is then an access before the beginning."],
  ["m", "What does the yellow colour in the output of `cython -a` show?", ["Lines without tests","Lines with syntax errors","Lines that run often","Lines with many calls to the Python C API"], 3, "White is pure C. It does not say how often a line runs."],
  ["m", "Which line of a function is almost always yellow and still unimportant?", ["The `def` line, where the arguments are unpacked","The line in the inner loop","The line with `total += v[i]`","A comment"], 0, "It runs once per call."],
  ["m", "What is the pure Python mode?", ["Cython without a C compiler","A normal `.py` file with types as annotations that runs both compiled and uncompiled","A mode in which all types are forbidden","A faster interpreter"], 1, "`cython.compiled` tells you which of the two is running."],
  ["m", "What is new about exceptions in `cdef` functions since Cython 3?", ["They end the process","They are forbidden","They are passed on by default","They are always swallowed"], 2, "Before, they were printed and ignored unless you wrote `except`."],
  ["m", "What does `noexcept` mean on a `cdef` function?", ["It may not be called in a try block","It returns None","It handles all exceptions","It promises to raise nothing, so the caller need not ask"], 3, "If it raises nevertheless, the exception is only printed."],
  ["m", "What does Cython do if there is a Python operation in a `with nogil:` block?", ["It reports an error while translating","It takes the GIL for a moment","It crashes at run time","It ignores the line"], 0, "That is a great advantage over C written by hand."],
  ["m", "What does `prange` do?", ["It checks the range of an index","It spreads the steps of a loop over several cores with OpenMP","It creates a list","It starts processes"], 1, "It needs a loop without Python objects and a compiler switch."],
  ["m", "How do you make the functions of an existing C library known to Cython?", ["`import tide.h`","`ctypes.CDLL`","`cdef extern from \"tide.h\":` with the declarations","`cpdef library`"], 2, "The C compiler then checks them against the real header."],
  ["m", "When is Cython NOT the right tool?", ["For a loop with special rules over numbers","For wrapping a C library","For a hot function in a delivered package","For a program that mostly waits for a database"], 3, "Waiting does not become shorter by C."],
  ["o", `from ctypes import c_int32
total = c_int32(2_147_483_647)
total.value += 1
print(total.value, 2_147_483_647 + 1)`, ["-2147483648 2147483648","2147483648 2147483648","-1 2147483648","2147483647 2147483648"], 0, "This is what a cdef int usually does. The Python int just grows."],
  ["o", `from array import array
v = memoryview(array("d", [1.0, 2.0, 3.0, 4.0, 5.0]))
s = v[::2]
print(s.tolist(), s.strides, s.c_contiguous)`, ["[1.0, 3.0, 5.0] (8,) True","[1.0, 3.0, 5.0] (16,) False","[1.0, 2.0, 3.0] (16,) False","[1.0, 3.0, 5.0] (2,) False"], 1, "Every second double: 16 bytes apart. `double[::1]` would refuse it."],
  ["o", `from array import array
a = array("d", [4.0, 5.0])
v = memoryview(a)
v[0] = 9.0
copy = list(a)
v[1] = 0.0
print(a.tolist(), copy)`, ["[4.0, 5.0] [4.0, 5.0]","[9.0, 0.0] [9.0, 0.0]","[9.0, 0.0] [9.0, 5.0]","[4.0, 0.0] [9.0, 5.0]"], 2, "The view writes into the array, the list is a copy."],
  ["o", `from array import array
print([memoryview(x).format for x in (array("d"), array("f"), array("i"), b"ab")])`, ["['d', 'd', 'i', 's']","['float64', 'float32', 'int32', 'bytes']","['d', 'f', 'i', 'b']","['d', 'f', 'i', 'B']"], 3, "The format has to fit the type of the memoryview in Cython: 'f' does not go into double[:]."],
  ["o", `from math import trunc
print(-7 // 2, trunc(-7 / 2), -7 % 2, -7 - 2 * trunc(-7 / 2))`, ["-4 -3 1 -1","-3 -4 1 -1","-4 -4 1 1","-3 -3 -1 -1"], 0, "Python rounds down, C cuts towards zero, so the remainder has another sign as well."],
  ["o", `def scale(v: "double", factor: "int" = 2):
    return v * factor
print(scale("ab"), scale(1.5), scale.__annotations__["v"])`, ["TypeError","abab 3.0 double","3.0 3.0 double","abab 3 None"], 1, "In plain Python annotations do nothing. Compiled by Cython, \"ab\" would be a TypeError."],
  ["o", `from array import array
m = memoryview(array("d", range(6))).cast("B").cast("d", (2, 3))
print(m.shape, m.strides, m[1, 0])`, ["(3, 2) (16, 8) 2.0","(2, 3) (8, 24) 1.0","(2, 3) (24, 8) 3.0","(6,) (8,) 1.0"], 2, "A row has three doubles: 24 bytes to the next row, 8 to the next column."],
  ["o", `levels = [4.0, 4.5, 5.0]
i = len(levels) - 4
print(i, levels[i], end=" ")
try: print(levels[3])
except IndexError: print("IndexError")`, ["-1 IndexError IndexError","-1 4.0 5.0","1 4.5 IndexError","-1 5.0 IndexError"], 3, "A negative index counts from the end, a mistake that is easy to overlook. wraparound(False) removes this meaning."],
  ["o", `def smooth(v, width):
    total, out = 0.0, []
    for i in range(len(v)):
        total += v[i]
        if i >= width: total -= v[i - width]
        out.append(total / min(i + 1, width))
    return out
print(smooth([2.0, 4.0, 6.0, 8.0], 2))`, ["[2.0, 3.0, 5.0, 7.0]","[2.0, 4.0, 6.0, 8.0]","[1.0, 3.0, 5.0, 7.0]","[2.0, 3.0, 4.0, 5.0]"], 0, "The window has at most two values; one comes in, one goes out."],
  ["o", `v = memoryview(b"tide")
try:
    v[0] = 1
except TypeError:
    print(v.readonly, memoryview(bytearray(b"tide")).readonly)`, ["True True","True False","False True","False False"], 1, "bytes give only a read-only buffer: in Cython that needs `const unsigned char[:]`."],
  ["o", `def c_like(f):
    """a cdef double function: -1.0 plus a set exception"""
    state = {}
    def call(x):
        try: return f(x)
        except Exception as e:
            state["error"] = type(e).__name__
            return -1.0
    return call, state

root, state = c_like(lambda x: 1 / x - 2)
print(root(1), state, root(0), state)`, ["-1.0 {'error': 'ValueError'} -1.0 {'error': 'ZeroDivisionError'}","-1 {} -1.0 {}","-1.0 {'error': 'ZeroDivisionError'} -1.0 {'error': 'ZeroDivisionError'}","-1.0 {} 0 {'error': 'ZeroDivisionError'}"], 2, "The first -1.0 is a true value. The dict is one object, so print shows its last state twice. That is why the caller asks for the exception too."],
  ["o", `n, cores = 10, 4
size = -(-n // cores)
parts = [range(k, min(k + size, n)) for k in range(0, n, size)]
print([len(p) for p in parts], sum(sum(p) for p in parts))`, ["[2, 2, 2, 4] 45","[3, 3, 3] 36","[4, 4, 2] 45","[3, 3, 3, 1] 45"], 3, "As with prange: each core gets a piece, and the partial sums are added up."],
  ["t", "How does Cython make Python code faster?", "It translates the file to C, which removes the interpreter loop, but this alone gives little, because every operation still works on Python objects. The large gain comes from static types: if Cython knows that i is a Py_ssize_t and total a double, it writes plain C arithmetic and a C for loop, without creating objects, counting references or looking up types. So I type exactly the variables of the hot loop and leave the rest as it is."],
  ["t", "Explain def, cdef and cpdef.", "def creates a normal Python function that takes and returns objects; it is the entry from outside. cdef creates a C function with C arguments and a C result, very cheap to call and possibly inlined, but invisible from Python. cpdef creates both, a C function and a Python wrapper, with a small extra cost for methods because of overriding. Typically I use def at the border and cdef inline for helpers within loops."],
  ["t", "What is a typed memoryview, and what is it good for?", "It is a view on the memory of another object, declared for example as double[:]. It consists of an address, the shape and the strides, and it accepts everything with the buffer protocol, such as NumPy arrays, without copying. Element access becomes pointer arithmetic in C and also works without the GIL. With double[::1] I demand contiguous data, which helps the compiler to use SIMD, and const allows read-only arrays."],
  ["t", "How do you find out where a Cython module is still slow?", "First I profile, to know that this function matters at all. Then I create the annotated HTML with cython -a. White lines are pure C, yellow ones call the Python C API, and a click shows the generated code. I look only at the inner loop: untyped variables, Python functions such as sqrt or abs, divisions with checks, or helpers that are def instead of cdef. After every change I translate again and finally measure with real data."],
  ["t", "Which dangers do you accept with boundscheck(False), wraparound(False) and cdivision(True)?", "They remove checks that Python programmers rely on. Without boundscheck a wrong index reads or overwrites foreign memory, which can give wrong numbers or a crash much later. Without wraparound a negative index lies before the array. With cdivision a division by zero is undefined, and negative numbers are rounded as in C. So I use them only on a single tested function, and I run the tests in a build with the checks switched on."],
  ["t", "What is the pure Python mode of Cython, and when do you use it?", "I write a normal .py file, import cython and give the types as annotations or decorators, for example i: cython.Py_ssize_t and @cython.cfunc. Uncompiled it runs as ordinary Python, so debugger, linter and coverage work; compiled it is as fast as a .pyx file. I use it for new code in teams without much C knowledge. One must test both, because uncompiled ints do not overflow and types are not checked."],
  ["t", "How do you use several cores with Cython?", "If the inner loop touches no Python objects, I put it into a with nogil block. Then several Python threads can run it at the same time, and Cython already checks during translation that no Python operation is inside. For a single large loop I use prange from cython.parallel, which distributes the steps by OpenMP and recognises sums as reductions; this needs a compiler option. For free-threaded Python I also declare the module as compatible."],
  ["t", "How do exceptions work in cdef functions?", "A cdef function with a C result cannot return NULL. Since Cython 3 it returns a special value such as -1 after an exception, and the caller then checks whether an exception is set; I can write this explicitly as except? -1. For void functions the check comes after every call. If a helper certainly raises nothing, I mark it noexcept, which saves the check. An exception in it would then only be printed, so the promise must be true."],
  ["t", "Compare Cython with Numba for a numerical loop.", "Numba needs only a decorator: it compiles at the first call and is ideal for functions on NumPy arrays and numbers in notebooks and services. But users need Numba with LLVM, the first call is slow, and general Python objects are hardly supported. Cython needs a build with a C compiler, but delivers an ordinary module without a run-time dependency, copes with Python objects and classes, and can wrap C libraries. For a published package I prefer Cython, for quick work Numba."],
  ["t", "How do you wrap a C library with Cython, and what is better than with ctypes?", "With cdef extern from \"tide.h\" I repeat the declarations I need. The generated C code includes the real header, so the compiler finds wrong types, whereas ctypes would crash at run time. A cdef class holds the handle as a C field, opens it in __cinit__ and closes it in __dealloc__. Error codes become exceptions in its methods. Calls are much cheaper than through ctypes, but I need a build and wheels."],
  ["c", "The loop before translation", "Write `smooth(v, width)`, the plain Python version against which the compiled one will be tested. For each index `i` it gives the mean of the usable levels among the last `width` values up to `i`; usable is `-2.0 < level < 12.0`. If none is usable, the value is 0.0. It returns a list, must work in one pass (no inner loop over the window), and raises `ValueError` for a width below 1. `v` may be any sequence, also a memoryview.", `def smooth(v, width):
    return [float(x) for x in v]`, `from array import array
assert smooth([4.0, 5.0, 6.0], 2) == [4.0, 4.5, 5.5]
assert smooth([4.0, 99.0, 6.0], 2) == [4.0, 4.0, 6.0], "99 is a fault"
assert smooth([99.0, 4.0], 1) == [0.0, 4.0]
assert smooth([], 3) == []
assert smooth(memoryview(array("d", [1.0, 3.0])), 10) == [1.0, 2.0]
for w in (0, -1):
    try: smooth([1.0], w)
    except ValueError: pass
    else: raise AssertionError("width")
class Counting(list):
    reads = 0
    def __getitem__(self, i):
        Counting.reads += 1
        return super().__getitem__(i)
v = Counting(float(i % 5) for i in range(2000))
result = smooth(v, 500)
assert Counting.reads <= 8 * len(v), "one pass, not a loop over the window"
assert abs(result[-1] - 2.0) < 1e-9`, `def smooth(v, width):
    if width < 1:
        raise ValueError("width must be at least 1")
    total, count, out = 0.0, 0, []
    for i in range(len(v)):
        new = v[i]
        if -2.0 < new < 12.0:
            total += new
            count += 1
        if i >= width:
            old = v[i - width]
            if -2.0 < old < 12.0:
                total -= old
                count -= 1
        out.append(total / count if count else 0.0)
    return out`],
  ["c", "A C int with a check", "Write the class `CInt(value, bits=32, check=False)`, a signed whole number of C. `+`, `-` and `*` with an int or another `CInt` give a new `CInt` with the same `bits` and `check`. With `check=False` the result overflows as in C (two’s complement), with `check=True` it raises `OverflowError`. Creating one with a value that does not fit always raises `OverflowError`, like the conversion at the border. `int(x)` gives the value.", `class CInt:
    def __init__(self, value, bits=32, check=False):
        self.value, self.bits, self.check = value, bits, check
    def __int__(self):
        return self.value
    def __add__(self, other):
        return CInt(self.value + int(other), self.bits, self.check)`, `def overflows(f):
    try: f()
    except OverflowError: return True
    return False
top = 2**31 - 1
assert int(CInt(5) + 3) == 8 and int(CInt(5) - CInt(7)) == -2 and int(CInt(-6) * 7) == -42
assert int(CInt(top) + 1) == -2**31, "as in C"
assert int(CInt(-2**31) - 1) == top
assert int(CInt(65536) * 65536) == 0
assert int(CInt(100, bits=8) + 100) == -56
assert overflows(lambda: CInt(2**31)) and overflows(lambda: CInt(200, bits=8)), "the border is checked"
assert overflows(lambda: CInt(top, check=True) + 1)
assert int(CInt(top - 1, check=True) + 1) == top
assert overflows(lambda: CInt(100, 8, True) + 1 + 100), "check and bits are kept"`, `class CInt:
    def __init__(self, value, bits=32, check=False):
        half = 1 << (bits - 1)
        if not -half <= value < half:
            raise OverflowError(f"{value} does not fit into {bits} bits")
        self.value, self.bits, self.check = value, bits, check

    def __int__(self):
        return self.value

    def _new(self, value):
        if not self.check:
            half = 1 << (self.bits - 1)
            value = (value + half) % (2 * half) - half
        return CInt(value, self.bits, self.check)

    def __add__(self, other):
        return self._new(self.value + int(other))

    def __sub__(self, other):
        return self._new(self.value - int(other))

    def __mul__(self, other):
        return self._new(self.value * int(other))`],
  ["c", "A view with a stride", "Write the class `View(data, start=0, length=None, step=1)`, a small typed memoryview over a list: it copies nothing. `len(v)`, `v[i]` and `v[i] = x` work with whole numbers, negative ones count from the end, and an index outside raises `IndexError`. `v[a:b:c]` gives a new `View` of the same list. `contiguous` is True if the elements lie side by side (`step == 1`, or fewer than two elements).", `class View:
    def __init__(self, data, start=0, length=None, step=1):
        self.data = list(data)
    def __len__(self):
        return len(self.data)
    def __getitem__(self, i):
        return self.data[i]`, `data = [0, 1, 2, 3, 4, 5, 6, 7]
v = View(data)
assert len(v) == 8 and v[0] == 0 and v[-1] == 7 and v.contiguous is True
s = v[1::2]
assert isinstance(s, View) and [s[i] for i in range(len(s))] == [1, 3, 5, 7] and s.contiguous is False
s[1] = 30
assert data[3] == 30 and v[3] == 30, "the same memory"
t = s[::-1]
assert [t[i] for i in range(len(t))] == [7, 5, 30, 1]
u = s[1:3]
assert [u[0], u[1]] == [30, 5] and len(u) == 2
assert v[2:5].contiguous and v[3:4:2].contiguous and len(v[5:2]) == 0
for bad in (8, -9):
    try: v[bad]
    except IndexError: pass
    else: raise AssertionError("IndexError expected")
try: u[2]
except IndexError: pass
else: raise AssertionError("outside the view, although the list goes on")`, `class View:
    def __init__(self, data, start=0, length=None, step=1):
        self.data, self.start, self.step = data, start, step
        self.length = len(data) if length is None else length

    def __len__(self):
        return self.length

    @property
    def contiguous(self):
        return self.step == 1 or self.length < 2

    def _place(self, i):
        if i < 0:
            i += self.length
        if not 0 <= i < self.length:
            raise IndexError("index out of range")
        return self.start + i * self.step

    def __getitem__(self, i):
        if isinstance(i, slice):
            a, b, c = i.indices(self.length)
            return View(self.data, self.start + a * self.step, len(range(a, b, c)), self.step * c)
        return self.data[self._place(i)]

    def __setitem__(self, i, value):
        self.data[self._place(i)] = value`],
],
/* == end cython == */
/* == numba-mypyc == */
'numba-mypyc': [
  ["m", "When does Numba compile a function with `@njit`?", ["At the first call, for the types of the arguments","When Python is installed","When the file is saved","At each call"], 0, "With a signature in the decorator it happens at import."],
  ["m", "What does the “n” in `njit` stand for?", ["new","nopython: inside there are no Python objects","nogil","numeric"], 1, "If that is impossible, there is an error instead of a slow fallback."],
  ["m", "You call the function with float64 and later with float32. What happens?", ["The second call fails","The array is converted to float64","A second version is compiled","The first version is replaced"], 2, "`f.signatures` shows all versions."],
  ["m", "What must be known of every variable so that Numba can create machine code?", ["Its value","Its name","Its docstring","Its type"], 3, "That is the task of type inference."],
  ["m", "How do you avoid that the first request of a service is slow?", ["Call the function once at the start with a small array of the same types","Use float32","Set `boundscheck=True`","Use more threads"], 0, "`cache=True` also helps the next process."],
  ["m", "What does `@njit(cache=True)` store?", ["The results of earlier calls","The compiled machine code on disk","The arrays","The type hints"], 1, "It is not a memory for results, unlike functools.cache."],
  ["m", "Why is a Numba loop often quicker than `np.sum((a - b) ** 2)`?", ["NumPy is written in Python","NumPy checks each element for NaN","The loop needs no temporary arrays","The loop uses float32"], 2, "One pass over the data instead of three."],
  ["m", "Which argument does Numba refuse?", ["A NumPy array","A tuple of floats","An int","A pandas DataFrame"], 3, "Pass the array of a column by to_numpy()."],
  ["m", "The error says “Can’t unify int64 and unicode_type”. What is the reason?", ["A variable would have two types","A file is missing","The array is too large","The GIL is held"], 0, "In machine code each variable has exactly one type."],
  ["m", "What does `v[10]` do in an `@njit` function if v has three elements?", ["IndexError as in Python","It reads foreign memory without an error","It returns 0.0","It returns the last element"], 1, "In tests use `boundscheck=True`."],
  ["m", "A global `LIMIT` changes after the first call. What does the compiled version use?", ["The new value","None","The old value, which was built in when compiling","Both, by chance"], 2, "Pass such values as arguments."],
  ["m", "What is `f.py_func`?", ["The generated C code","A profile","The name of the function","The original Python function"], 3, "Ideal for comparing results in a test."],
  ["m", "Which loop may you change to `prange`?", ["One whose steps do not depend on each other, apart from sums","Every loop","Only loops with fewer than 100 steps","A loop that uses the result of the step before"], 0, "A running total of a window depends on the step before."],
  ["m", "What does `fastmath=True` assume?", ["That all numbers are positive","That there is no NaN and no infinity, and that additions may be rearranged","That the array is sorted","That the GIL is free"], 1, "With gaps marked by NaN the results can be wrong."],
  ["m", "Where does mypyc take the types from?", ["From the first call","From a `.pyx` file","From the ordinary type hints in the source","From tests"], 2, "mypy checks them before compiling."],
  ["m", "What does mypyc need in contrast to Numba?", ["NumPy","A graphics card","The arguments of the first call","A C compiler when building"], 3, "It writes C code. The users of the wheel need none."],
  ["m", "What happens if you call a mypyc function with the wrong type?", ["TypeError at run time","Nothing, hints are ignored","The process crashes","It is compiled again"], 0, "The hints have become promises that are checked."],
  ["m", "Why do tests with monkeypatching fail with a module compiled by mypyc?", ["pytest cannot import it","Compiled classes are fixed, and functions of the module call each other directly","There are no names in it","mypyc removes tests"], 1, "Run such tests on the uncompiled source."],
  ["m", "What do you gain by mypyc if all is annotated with `Any`?", ["A factor of 5","A factor of 100","Hardly anything","It does not compile"], 2, "Without types everything still goes through Python objects."],
  ["m", "You publish a package with one hot loop for thousands of users. Why rather Cython or Rust than Numba?", ["Numba costs money","Numba is slower in loops","Numba works only on Linux","Numba brings a dependency of more than 100 MB and compiles on the user’s computer at the first call"], 3, "A wheel contains the finished machine code."],
  ["o", `from ctypes import c_int64
def add(a, b): return c_int64(a + b).value
print(add(2**63 - 1, 1) == -2**63, add(1, 2))`, ["True 3","False 3","True 4","OverflowError"], 0, "So calculate int64 values in Numba and NumPy: they jump to the other end."],
  ["o", `versions = {}
def call(*args):
    key = tuple(type(a).__name__ for a in args)
    versions[key] = versions.get(key, 0) + 1
for a in (1, 2, 1.5, True, 3): call(a)
print(len(versions), versions[("int",)])`, ["2 4","3 3","5 1","1 5"], 1, "One version per combination of types: int, float and bool."],
  ["o", `LIMIT = 2
def make():
    frozen = LIMIT
    return lambda x: x * frozen
f = make()
LIMIT = 5
g = make()
print(f(10), g(10), LIMIT)`, ["50 50 5","20 20 5","20 50 5","20 50 2"], 2, "Numba builds in globals in the same way. A version compiled later sees another value."],
  ["o", `nan = float("nan")
levels = [4.0, nan, 5.0]
print(sum(x for x in levels if x == x), len([x for x in levels if x != x]))`, ["nan 1","9.0 0","nan 0","9.0 1"], 3, "NaN is not equal to itself. fastmath allows the compiler to remove exactly this test."],
  ["o", `a = [1e16, 1.0, -1e16, 1.0]
left = 0.0
for x in a: left += x
other = (a[0] + a[2]) + (a[1] + a[3])
print(left, other)`, ["1.0 2.0","2.0 2.0","0.0 2.0","1.0 1.0"], 0, "Another order gives another sum. That is why rearranging needs a permission, fastmath."],
  ["o", `v = [2.0, 4.0, 6.0, 8.0]
parts = [v[0:2], v[2:4]]
squares = [sum(x * x for x in p) for p in parts]
print(squares, sum(squares))`, ["[6.0, 14.0] 20.0","[20.0, 100.0] 120.0","[20.0, 100.0] 400.0","[4.0, 16.0] 20.0"], 1, "A reduction: each core adds up its part, and at the end the parts are added."],
  ["o", `v = [1, 2, 3, 4]
whole = []
total = 0
for x in v: total += x; whole.append(total)
cut = []
for part in (v[:2], v[2:]):
    total = 0
    for x in part: total += x; cut.append(total)
print(whole, cut)`, ["[1, 3, 6, 10] [1, 3, 6, 10]","[1, 2, 3, 4] [1, 3, 3, 7]","[1, 3, 6, 10] [1, 3, 3, 7]","[1, 3, 6, 10] [3, 7]"], 2, "A running total needs the step before. Cut with prange, it is wrong."],
  ["o", `from typing import Final
LIMIT: Final = 12.0
LIMIT = 5.0
def total(v: list[float]) -> float:
    return sum(x for x in v if x < LIMIT)
print(total((4.0, 7.0, 13.0)))`, ["11.0","TypeError","24.0","4.0"], 3, "Plain Python ignores Final and hints. mypyc would refuse the second line and the tuple."],
  ["o", `import functools
calls = []
@functools.cache
def slow(x):
    calls.append(x)
    return x * 2
slow(1); slow(1); slow(2); slow(1)
print(len(calls))`, ["2","3","4","1"], 0, "This cache stores results, so only 1 and 2 are calculated. Numba’s cache=True stores machine code instead."],
  ["o", `def unify(types):
    if types == {"int64"}: return "int64"
    if types <= {"int64", "float64"}: return "float64"
    return "TypingError"
print(unify({"int64"}), unify({"int64", "float64"}), unify({"none", "float64"}))`, ["int64 int64 TypingError","int64 float64 TypingError","int64 float64 float64","int64 TypingError TypingError"], 1, "int and float have a common type. None and float have none, so take NaN."],
  ["o", `import numba, numpy as np
@numba.njit
def f(a):
    total = 0
    for x in a: total += x
    return total
print(f(np.array([1, 2])), f(np.array([1.5, 2.0])), len(f.signatures))`, ["3 3 1","3.0 3.5 1","3 3.5 2","3 3.5 1"], 2, "Each type of array gets its own version, with its own type for total.", {"lib":"numba 0.61"}],
  ["o", `import numba
@numba.njit
def factorial(n):
    r = 1
    for i in range(2, n + 1): r *= i
    return r
print(factorial(20) == factorial.py_func(20), factorial(25) == factorial.py_func(25))`, ["True True","False False","OverflowError","True False"], 3, "20! just fits into 64 bits, 25! does not. There is no error, only a wrong number.", {"lib":"numba 0.61"}],
  ["t", "How does Numba work, from the decorator to machine code?", "The decorator wraps the function. At the first call Numba looks at the types of the arguments, reads the bytecode and infers the type of each variable from them. If all types are clear and no Python object is needed, it translates the operations to LLVM, which optimises them and creates machine code in memory. This version is stored under the combination of types; later calls with the same types run it directly, other types lead to another version."],
  ["t", "The first call of a Numba function is slow. What do you do in production?", "I separate compiling from the first request. When the service starts, I call each function once with a small array of exactly the types that will be used later, including the memory layout. With cache=True the machine code is stored on disk and loaded by the next process, provided the cache directory survives, which I check in containers. An explicit signature moves compiling to the import. For short command-line programs I would rather choose Cython or Rust."],
  ["t", "Which silent differences between Numba and Python must you know?", "Integers have 64 bits and overflow without an error. Indexes are not checked by default, so a wrong one reads foreign memory. Global variables are constants from the moment of compiling. With fastmath the compiler may rearrange sums and assume that there is no NaN. I protect myself with tests that compare the function with its py_func on random and extreme data, with boundscheck switched on, and by passing all parameters as arguments."],
  ["t", "Why may a loop in Numba be faster than vectorised NumPy?", "A NumPy expression runs operation by operation: each creates a complete temporary array that must be allocated, written and read again, and for large data these do not fit into the processor cache. The compiled loop handles one element completely before it goes to the next, so it needs no additional memory and one pass. It can also stop early or treat exceptions with an if. For a single operation, such as one sum, NumPy is just as fast."],
  ["t", "What does TypingError tell you, and how do you solve it?", "It says that Numba could not find a type for a variable. “non-precise type pyobject” means that an ordinary Python object came in, such as a dict, a DataFrame or an object of my class; I then pass arrays and numbers instead. “Can't unify” means that a variable or the return value has different types in different branches; I use NaN instead of None and start sums with 0.0. For long messages I cut the function down until the responsible line is clear."],
  ["t", "What is mypyc, and which programs profit from it?", "mypyc compiles Python modules with type hints to C extension modules. It uses mypy to check the types and then relies on them: attributes become struct fields, method calls go through a table, floats and small ints need no objects. Programs with many classes, method calls and simple operations profit, such as linters, parsers or type checkers, typically by a factor between 1.5 and 5. Numeric loops over arrays are better in Numba, and code with a lot of Any gains hardly anything."],
  ["t", "What restrictions does code compiled by mypyc have?", "The type hints are enforced at run time, so wrong hints that did no harm before become TypeErrors. Compiled classes are fixed: no new attributes, no replaced methods, and ordinary classes cannot inherit from them without a special decorator. Functions within the module are called directly, so monkeypatching has no effect. Tracebacks and debugging are poorer. Therefore I test both the source and the wheel and compile only modules where the time is really spent."],
  ["t", "Compare Numba, Cython, Rust and mypyc.", "Numba needs a decorator and is for numeric functions on arrays, but costs start time and a large dependency. Cython is a Python-like language with C types; it copes with objects, wraps C libraries and gives wheels, yet memory mistakes are possible. Rust with PyO3 is a language of its own with memory and thread safety, right for larger new cores. mypyc compiles ordinary typed Python with a moderate gain. In a tight loop the first three reach about the same speed."],
  ["t", "When do you use parallel=True with prange, and what can go wrong?", "For large loops whose steps are independent of each other, such as a calculation per row or a sum, which Numba recognises as a reduction. It goes wrong if steps depend on earlier ones or write to the same element: then the result is random without any warning. For small arrays starting the threads costs more than it brings. In a server with several worker processes the threads multiply, so I limit them by NUMBA_NUM_THREADS."],
  ["t", "How do you decide which way to take when a function is too slow?", "First I measure and make sure that this function really takes the time. Then I look for a better algorithm and for a ready function in NumPy, Polars or a database. If a loop over numbers remains, I try Numba, because it costs only a line. If the code is to be published, or works with Python objects, I take Cython; for larger cores with threads or foreign data Rust. An existing C library I call with cffi. After each step I measure again and stop when it is fast enough."],
  ["c", "A small just-in-time compiler", "Write the decorator `specialise(compile)`. `compile(f, types)` returns a function for the tuple `types` of argument types. The decorated function calls `compile` only once for each combination of types and then uses the stored version. It has the attributes `py_func` (the original) and `signatures` (list of the type tuples in the order in which they were compiled). If `compile` raises an exception, nothing is stored, and the exception goes to the caller.", `def specialise(compile):
    def decorator(f):
        return f
    return decorator`, `log = []
def compile(f, types):
    log.append(types)
    if str in types: raise TypeError("non-precise type")
    return lambda *a: ("fast", f(*a))
@specialise(compile)
def add(a, b): return a + b
assert add.signatures == [] and log == [], "nothing happens before the first call"
assert add(1, 2) == ("fast", 3) and add(3, 4) == ("fast", 7)
assert log == [(int, int)]
assert add(1, 2.0) == ("fast", 3.0) and add.signatures == [(int, int), (int, float)]
assert add.py_func(1, 2) == 3
for _ in range(2):
    try: add("a", "b")
    except TypeError: pass
    else: raise AssertionError("TypeError expected")
assert log.count((str, str)) == 2 and add.signatures == [(int, int), (int, float)]
@specialise(compile)
def one(a): return a
one(1)
assert one.signatures == [(int,)] and add.signatures == [(int, int), (int, float)], "each function has its own versions"`, `import functools

def specialise(compile):
    def decorator(f):
        versions = {}
        @functools.wraps(f)
        def wrapper(*args):
            types = tuple(map(type, args))
            if types not in versions:
                versions[types] = compile(f, types)
                wrapper.signatures.append(types)
            return versions[types](*args)
        wrapper.py_func = f
        wrapper.signatures = []
        return wrapper
    return decorator`],
  ["c", "Compare compiled with uncompiled", "Write `compare(fast, slow, cases)`: it calls both functions with each case (a tuple of arguments) and returns the list of those cases where they differ. Results are equal if they are equal, or if both are floats that agree by `math.isclose(rel_tol=1e-9, abs_tol=1e-12)`, or if both are NaN; lists and tuples are compared element by element by the same rule and must have the same length. If a function raises an `Exception`, its type counts as the result.", `def compare(fast, slow, cases):
    return [c for c in cases if fast(*c) != slow(*c)]`, `import math
nan = float("nan")
def wrap64(n): return (n + 2**63) % 2**64 - 2**63
assert compare(lambda n: wrap64(n + 1), lambda n: n + 1, [(1,), (2**63 - 1,), (0,)]) == [(2**63 - 1,)]
assert compare(lambda a: 0.1 + 0.2, lambda a: 0.3, [(1,)]) == [], "the last digit does not count"
assert compare(lambda a: 0.31, lambda a: 0.3, [(1,)]) == [(1,)]
assert compare(lambda a: nan, lambda a: nan, [(1,)]) == [] and compare(lambda a: nan, lambda a: 1.0, [(1,)]) == [(1,)]
assert compare(lambda a: [1.0, nan], lambda a: [1.0 + 1e-15, nan], [(1,)]) == []
assert compare(lambda a: [1.0], lambda a: [1.0, 2.0], [(1,)]) == [(1,)], "length"
assert compare(lambda v, i: 0.0, lambda v, i: v[i], [([0.0], 0), ([0.0], 5)]) == [([0.0], 5)], "one raises"
assert compare(lambda a, b: a // b, lambda a, b: a // b, [(1, 0), (4, 2)]) == [], "both raise the same"
assert compare(lambda x: int(x), lambda x: 1 / 0, [("x",)]) == [("x",)], "different exceptions"`, `import math

def compare(fast, slow, cases):
    def result(f, case):
        try:
            return f(*case)
        except Exception as e:
            return type(e)

    def same(a, b):
        if isinstance(a, (list, tuple)) and isinstance(b, (list, tuple)):
            return len(a) == len(b) and all(map(same, a, b))
        if isinstance(a, float) and isinstance(b, float):
            return math.isnan(a) and math.isnan(b) or math.isclose(a, b, rel_tol=1e-9, abs_tol=1e-12)
        return a == b

    return [c for c in cases if not same(result(fast, c), result(slow, c))]`],
  ["c", "Type inference", "Write `infer(program, arguments)`. `arguments` is a dict of name to type (`\"int\"` or `\"float\"`). `program` is a list of assignments `(target, left, op, right)`; `left` and `right` are names, or whole numbers or floats as constants, `op` is `\"+\"`, `\"*\"` or `\"/\"`. The result type is `\"float\"` for `/` or if one side is float, otherwise `\"int\"`. Return the dict of all names to types. If a name that already has a type gets another one, it becomes `\"float\"` for int and float. Repeat until nothing changes, since a loop runs through the program several times. An unknown name raises `TypeError`.", `def infer(program, arguments):
    types = dict(arguments)
    for target, left, op, right in program:
        types[target] = "float"
    return types`, `assert infer([("y", "x", "+", 1)], {"x": "int"}) == {"x": "int", "y": "int"}
assert infer([("y", "x", "+", 1.5)], {"x": "int"}) == {"x": "int", "y": "float"}
assert infer([("y", "x", "/", 2)], {"x": "int"})["y"] == "float"
assert infer([("y", "x", "*", "x"), ("z", "y", "+", 1)], {"x": "float"}) == {"x": "float", "y": "float", "z": "float"}
loop = [("total", 0, "+", 0), ("k", "total", "*", 1), ("total", "total", "+", "v")]
assert infer(loop, {"v": "float"}) == {"v": "float", "total": "float", "k": "float"}, "k is seen as float only in the second round"
assert infer(loop, {"v": "int"}) == {"v": "int", "total": "int", "k": "int"}
args = {"x": "int"}
infer([("x", "x", "/", 2)], args)
assert args == {"x": "int"}, "the argument is not changed"
try: infer([("y", "q", "+", 1)], {})
except TypeError: pass
else: raise AssertionError("TypeError expected")`, `def infer(program, arguments):
    types = dict(arguments)

    def of(x):
        if isinstance(x, str):
            if x not in types:
                raise TypeError(f"unknown name {x}")
            return types[x]
        return "float" if isinstance(x, float) else "int"

    while True:
        before = dict(types)
        for target, left, op, right in program:
            kinds = {of(left), of(right)}
            new = "float" if op == "/" or "float" in kinds else "int"
            if types.get(target, new) != new:
                new = "float"
            types[target] = new
        if types == before:
            return types`],
],
/* == end numba-mypyc == */
/* == rust-pyo3 == */
'rust-pyo3': [
  ["m", "What is PyO3?", ["A Rust library that connects Rust and Python in both directions","A Python interpreter written in Rust","A build tool for wheels","A translator from Python to Rust"], 0, "The build tool is maturin."],
  ["m", "Which mistakes does the Rust compiler refuse?", ["All logical errors","Use of freed memory and data races","Endless loops","Wrong formulas"], 1, "Safe Rust excludes exactly the mistakes that crash C programs."],
  ["m", "What does `let b = a;` do for a `Vec`?", ["It copies all the elements","Both names own the vector","It moves the ownership: a may no longer be used","It borrows a"], 2, "For a copy you write a.clone()."],
  ["m", "Which references may exist at the same time?", ["One reader and one writer","Several writers","Only one of any kind","Any number of readers, or exactly one writer"], 3, "Then nobody can change what somebody else is reading."],
  ["m", "What does the macro `#[pyfunction]` do?", ["It writes the wrapper that unpacks and checks arguments and packs the result","It makes the function faster","It releases the GIL","It tests the function"], 0, "This is the code that you write by hand in a C extension."],
  ["m", "What happens when Python passes the text \"x\" to a parameter `f64`?", ["It becomes 0.0","TypeError","The process ends","A panic"], 1, "The Rust types become checks at the border."],
  ["m", "What does a parameter `Vec<f64>` cost for a list with a million floats?", ["Nothing, the memory is shared","One pointer","A copy: each element is unpacked","A new process"], 2, "For large data take a NumPy slice."],
  ["m", "Which parameter type borrows without copying?", ["`String`","`Vec<u8>`","`HashMap<String, f64>`","`&str`"], 3, "It looks at the content of the Python str directly."],
  ["m", "How do you raise a ValueError in a `#[pyfunction]`?", ["`return Err(PyValueError::new_err(\"…\"))`","`raise ValueError(\"…\")`","`panic!(\"ValueError\")`","`return None`"], 0, "The function returns PyResult<T>."],
  ["m", "What does the `?` in `let x = parse(text)?;` mean?", ["x may be None","On an Err the function returns at once with this error","The value is printed","The line is optional"], 1, "It is the short form for checking and passing on."],
  ["m", "What arrives in Python when the Rust code panics?", ["Nothing, the process ends","A ValueError","A `PanicException`, which inherits from BaseException","None"], 2, "`except Exception` does not catch it, since it is a bug."],
  ["m", "When does `RuntimeError: Already mutably borrowed` appear?", ["When a list is too long","When the compiler finds two owners","When the GIL is missing","When an object is used while a `&mut self` method of it is still running"], 3, "For example in a callback or by a second thread."],
  ["m", "What is recommended for classes that several threads use?", ["`#[pyclass(frozen)]` with a Mutex or atomic values inside","`&mut self` everywhere","A global variable","`unsafe`"], 0, "Then the second thread waits instead of getting an error."],
  ["m", "What is the `py: Python<'py>` parameter for?", ["It names the Python version","It is the proof that the thread is attached, without which no Python object can be touched","It holds the arguments","It starts an interpreter"], 1, "So the compiler checks what was only discipline in C."],
  ["m", "What does `py.detach(|| …)` do?", ["It ends the thread","It copies the closure into a process","It releases the GIL while the closure runs","It deletes the token for ever"], 2, "Before PyO3 0.26 it was called allow_threads."],
  ["m", "Since version 0.28, what does PyO3 assume about your module in free-threaded Python?", ["That it needs the GIL","That it cannot be loaded","That it has no classes","That it works without the GIL, unless you write `gil_used = true`"], 3, "Safe Rust has no data races, so this is a reasonable default."],
  ["m", "You measure after `maturin develop` and are disappointed. What is the likely reason?", ["It was a debug build; use `--release`","Python calls Rust through a socket","The wheel is missing","abi3 is slow"], 0, "The difference is a factor of 10 to 100."],
  ["m", "What does the feature `abi3-py312` achieve?", ["The module runs only on 3.12","One wheel per platform runs on Python 3.12 and all later versions","The module contains three ABIs","It switches off type checks"], 1, "The stable ABI, as with Py_LIMITED_API in C."],
  ["m", "Why does `cryptography` use Rust?", ["Because Python forbids C","Because Rust needs no compiler","Because it reads data from strangers, and memory mistakes there are security holes","Because of the shorter code"], 2, "Speed was not the main reason."],
  ["m", "For which task is Rust NOT the natural choice?", ["A parser for foreign files","A search engine with threads","A core with a lot of state","A web application that waits for its database"], 3, "Waiting does not get shorter. And a single numeric loop is cheaper with Numba."],
  ["o", `class Cell:
    readers, writer = 0, False
    def borrow(self):
        if self.writer: raise RuntimeError("Already mutably borrowed")
        self.readers += 1
    def borrow_mut(self):
        if self.writer or self.readers: raise RuntimeError("Already borrowed")
        self.writer = True

c = Cell()
c.borrow(); c.borrow()
try: c.borrow_mut()
except RuntimeError as e: print(c.readers, e)`, ["2 Already borrowed","2 Already mutably borrowed","1 Already borrowed","0 Already borrowed"], 0, "Two readers are allowed, a writer beside them is not."],
  ["o", `levels = [99.0, 98.0, 4.0]
for x in levels:
    if x > 12: levels.remove(x)
print(levels)`, ["[4.0]","[98.0, 4.0]","[99.0, 98.0, 4.0]","RuntimeError"], 1, "After the removal everything moves up, and the loop skips the 98. In Rust such a loop does not compile."],
  ["o", `def checked_add(a, b, bits=32):
    r = a + b
    return r if -2**(bits-1) <= r < 2**(bits-1) else None

def saturating_add(a, b, bits=32):
    return max(-2**(bits-1), min(a + b, 2**(bits-1) - 1))

print(checked_add(100, 27, 8), checked_add(100, 28, 8), saturating_add(100, 28, 8), saturating_add(-100, -100, 8))`, ["127 128 127 -128","127 None 128 -200","127 None 127 -128","None None 127 -127"], 2, "An i8 goes from -128 to 127. You choose what happens at the end."],
  ["o", `class PanicException(BaseException): pass
def f():
    raise PanicException("index out of bounds")
try:
    try: f()
    except Exception: print("inner")
except BaseException as e:
    print("outer", isinstance(e, Exception))`, ["inner","inner outer False","outer True","outer False"], 3, "A panic is a bug, and an ordinary `except Exception` does not hide it."],
  ["o", `def split(message):
    head, sep, tail = message.partition(":")
    return (head, tail) if sep else None

print([split(m) for m in ("7:4.25", "7", ":")])`, ["[('7', '4.25'), None, ('', '')]","[('7', '4.25'), ('7', ''), ('', '')]","[('7', '4.25'), None, None]","[('7', ':', '4.25'), None, None]"], 0, "In Rust: split_once(':'), which returns an Option<(&str, &str)>."],
  ["o", `text = "Höhe 4.25"
data = text.encode()
view = memoryview(data)
part = view[6:]
print(len(text), len(data), bytes(part).decode(), part.obj is data)`, ["9 9 4.25 True","9 10 4.25 True","9 10 4.25 False","10 10 .25 True"], 1, "A slice borrows, like &[u8] in Rust. &str counts bytes as well: the ö has two."],
  ["o", `from math import inf, nan, isfinite
def add(levels, x):
    if not isfinite(x): return ("Err", "not finite")
    levels.append(x)
    return ("Ok", len(levels))
v = []
print([add(v, x)[0] for x in (4.0, nan, 5.0, inf)], len(v))`, ["['Ok', 'Err', 'Ok', 'Err'] 4","['Ok', 'Ok', 'Ok', 'Err'] 3","['Ok', 'Err', 'Ok', 'Err'] 2","['Ok', 'Err', 'Err', 'Err'] 1"], 2, "As with a Result: an Err changes nothing."],
  ["o", `def usize(n):
    if n < 0: raise OverflowError("can't convert negative int to unsigned")
    return n
out = []
for w in (2, 0, -1):
    try:
        if usize(w) < 1: raise ValueError("width")
        out.append("ok")
    except (OverflowError, ValueError) as e: out.append(type(e).__name__)
print(out)`, ["['ok', 'ValueError', 'ValueError']","['ok', 'OverflowError', 'OverflowError']","['ok', 'ok', 'OverflowError']","['ok', 'ValueError', 'OverflowError']"], 3, "The conversion fails before your function starts, the 0 is your own check."],
  ["o", `import threading
lock = threading.Lock()
def outer(callback):
    with lock:
        return callback()
print(outer(lambda: lock.acquire(blocking=False)), lock.locked())`, ["False False","True False","False True","True True"], 0, "The callback cannot get the lock that its caller holds. A waiting acquire would be a deadlock."],
  ["o", `class Gauge:
    __slots__ = ("station",)
    def __init__(self, station): self.station = station
g = Gauge(7)
try:
    g.name = "pier"
except AttributeError:
    print(hasattr(g, "__dict__"), g.station)`, ["True 7","False 7","False pier","True pier"], 1, "A #[pyclass] behaves like this by default: fixed fields, no __dict__."],
  ["o", `def drop_order():
    log = []
    class Owner:
        def __init__(self, name): self.name = name
        def __enter__(self): return self
        def __exit__(self, *a): log.append(self.name)
    with Owner("file"), Owner("lock"):
        log.append("work")
    return log
print(drop_order())`, ["['file', 'lock', 'work']","['work', 'file', 'lock']","['work', 'lock', 'file']","['lock', 'file', 'work']"], 2, "Backwards, as in Rust, where values are dropped at the end of the scope without any `with`."],
  ["o", `from concurrent.futures import Future
def attempt(f, *a):
    r = Future()
    try: r.set_result(f(*a))
    except Exception as e: r.set_exception(e)
    return r
ok, bad = attempt(int, "7"), attempt(int, "x")
print(ok.exception(), type(bad.exception()).__name__, ok.result() + 1)`, ["7 ValueError 8","None None 8","None ValueError 7","None ValueError 8"], 3, "A Result carries either a value or an error, and nobody is surprised by it."],
  ["t", "Why do so many Python tools move their core to Rust?", "They get the speed of compiled code without the typical dangers of C: the compiler excludes use after free, reading beyond the end and data races. So they can use all cores without fear, and also process data from strangers. Dependencies are easy to include with cargo, and PyO3 with maturin makes wheels almost as simple as for pure Python. Examples are ruff, uv, pydantic-core, Polars and cryptography."],
  ["t", "Explain ownership and borrowing to a Python programmer.", "In Python any number of names can refer to an object, and the garbage collector frees it at some time. In Rust each value has exactly one owner; when its scope ends, the value is freed at once. An assignment moves the ownership. Others can borrow it: either many read references or a single write reference at a time. The compiler checks this, so there is no cost at run time, and nobody can change data that somebody else is reading."],
  ["t", "How are errors handled between Rust and Python?", "A Rust function returns Result, with PyO3 PyResult. An Ok becomes the return value, an Err is raised as a Python exception, for example PyValueError. The question mark passes errors on, and by implementing From for PyErr I convert the error types of my own crate in one place. In the other direction calls into Python return PyResult as well. A panic is meant for bugs; PyO3 turns it into PanicException, which does not inherit from Exception."],
  ["t", "What is the borrow check at run time in PyO3, and how do you avoid its errors?", "Python can hold many references to the same object, so the compiler cannot check borrowing there. PyO3 therefore counts readers and writers per object at run time and raises RuntimeError with “Already borrowed” in case of a conflict. This happens when a &mut self method calls back into Python or when two threads use the object. I avoid it with frozen classes that have only &self methods and keep changeable state in a Mutex, and I never call Python while holding the lock."],
  ["t", "What must you know about copying at the border between Python and Rust?", "Types such as Vec, String or HashMap are owned by Rust, so PyO3 converts every element, there and back. For large lists this can cost more than the work. &str and &[u8] borrow the content of str and bytes, and the numpy crate gives a slice on the memory of an array. With Bound objects I can walk through a Python object without converting all of it. In general: few calls that do a lot, and results that stay in Rust as long as possible."],
  ["t", "How do you release the GIL in PyO3, and why is it safer than in C?", "I call py.detach with a closure that contains the long calculation. While it runs, other Python threads can work. In C nobody prevents me from touching a Python object in between. In PyO3 every access needs a token of the type Python with a lifetime, and this token cannot be taken into the closure, so the mistake does not compile. For parallel work inside I use rayon. In free-threaded Python detach is still important, because the garbage collector waits for attached threads."],
  ["t", "Describe the workflow with maturin from the first line to the published package.", "maturin new creates Cargo.toml, pyproject.toml and src/lib.rs. While developing I call maturin develop, which compiles and installs into the active environment, and run pytest; for measurements I add --release. I keep pure Rust functions testable with cargo test. For publishing, maturin generate-ci writes a workflow that builds wheels for all platforms; with an abi3 feature one wheel per platform is enough. I add a .pyi file so that type checkers know the functions."],
  ["t", "When would you advise against Rust in a Python project?", "If the program mostly waits for network or database, no compiled language helps. If a single loop over numbers is slow, NumPy, Numba or Cython solve it with much less effort. If an existing C++ library is to be used, pybind11 fits better. And if nobody in the team knows Rust or wants to learn it, the core becomes a black box that nobody maintains. Rust pays for larger new cores with state, threads or untrusted input that will live for years."],
  ["t", "Compare PyO3 with a hand-written C extension.", "Both end up as an extension module that uses the C API. In C I write method tables, argument parsing, reference counts and error paths myself, and mistakes appear as leaks or crashes. In PyO3 macros generate this, reference counts follow the lifetime of variables, and the token type prevents access without the GIL. Errors are Results that cannot be overlooked. In return I need the Rust toolchain, compile times are longer, and very special functions of the C API are reachable only with unsafe."],
  ["t", "How do you design a class in PyO3 that is used from several threads?", "I declare it frozen, so all methods take &self and there is no run-time borrow error. Immutable configuration stands in normal fields. Changeable state goes into a Mutex or RwLock, simple counters into atomics. I hold a lock only briefly and never while calling Python code, because this could call back or wait for the GIL, which gives deadlocks. Long calculations work on a copy or an Arc of the data within py.detach. Then the class works in the free-threaded build too."],
  ["c", "Many readers or one writer", "Write the class `PyCell(value)` that checks borrowing like PyO3. `borrow()` and `borrow_mut()` are context managers that give the value. Any number of readers may be active at once, but a writer only alone. A conflict raises `RuntimeError`: `\"Already mutably borrowed\"` if a writer is active, `\"Already borrowed\"` if `borrow_mut` meets readers. After the block, also after an exception, the borrow ends. `state` is `\"free\"`, `\"writing\"` or `\"reading n\"`.", `from contextlib import contextmanager

class PyCell:
    def __init__(self, value):
        self._value = value
        self.state = "free"

    @contextmanager
    def borrow(self):
        yield self._value

    @contextmanager
    def borrow_mut(self):
        yield self._value`, `def message(f):
    try:
        with f(): pass
    except RuntimeError as e: return str(e)
    return None
c = PyCell([1])
assert c.state == "free"
with c.borrow() as a, c.borrow() as b:
    assert a is b and c.state == "reading 2"
    assert message(c.borrow_mut) == "Already borrowed"
    assert c.state == "reading 2", "the refused one is not counted"
assert c.state == "free"
with c.borrow_mut() as v:
    v.append(2)
    assert c.state == "writing"
    assert message(c.borrow) == message(c.borrow_mut) == "Already mutably borrowed"
    assert c.state == "writing"
assert c.state == "free"
for m in (c.borrow, c.borrow_mut):
    try:
        with m(): raise KeyError("x")
    except KeyError: pass
    assert c.state == "free", "also after an exception"
with c.borrow() as v: assert v == [1, 2]`, `from contextlib import contextmanager

class PyCell:
    def __init__(self, value):
        self._value, self._readers, self._writer = value, 0, False

    @property
    def state(self):
        if self._writer:
            return "writing"
        return f"reading {self._readers}" if self._readers else "free"

    @contextmanager
    def borrow(self):
        if self._writer:
            raise RuntimeError("Already mutably borrowed")
        self._readers += 1
        try:
            yield self._value
        finally:
            self._readers -= 1

    @contextmanager
    def borrow_mut(self):
        if self._writer:
            raise RuntimeError("Already mutably borrowed")
        if self._readers:
            raise RuntimeError("Already borrowed")
        self._writer = True
        try:
            yield self._value
        finally:
            self._writer = False`],
  ["c", "A Result type", "Write the classes `Ok(value)` and `Err(error)`. Both have `is_ok()`, `map(f)` (an Ok gives a new `Ok(f(value))`, an Err stays the same object), `and_then(f)` (`f` itself returns a Result; an Err stays), `unwrap_or(default)`, and `unwrap()`: it returns the value, or raises the stored exception. Two results are equal if class and content are equal.", `class Ok:
    def __init__(self, value): self.value = value

class Err:
    def __init__(self, error): self.error = error`, `def parse(text):
    try: return Ok(float(text))
    except ValueError: return Err("no number")
def positive(x): return Ok(x) if x > 0 else Err("not positive")
assert parse("4.5").is_ok() is True and parse("x").is_ok() is False
assert parse("4.5").map(lambda x: x * 2) == Ok(9.0)
e = parse("x")
assert e.map(lambda x: 1 / 0) is e and e.and_then(positive) is e
assert parse("4").and_then(positive).map(int) == Ok(4)
assert parse("-4").and_then(positive) == Err("not positive")
assert parse("x").unwrap_or(0.0) == 0.0 and parse("2").unwrap_or(0.0) == 2.0
assert Ok(1) != Err(1) and Ok(1) != Ok(2) and Ok(None).is_ok()
assert Ok(None).unwrap() is None and Ok(None).unwrap_or(5) is None
try: Err(KeyError("k")).unwrap()
except KeyError: pass
else: raise AssertionError("unwrap raises the stored exception")`, `from dataclasses import dataclass

@dataclass(frozen=True)
class Ok:
    value: object
    def is_ok(self): return True
    def map(self, f): return Ok(f(self.value))
    def and_then(self, f): return f(self.value)
    def unwrap_or(self, default): return self.value
    def unwrap(self): return self.value

@dataclass(frozen=True)
class Err:
    error: object
    def is_ok(self): return False
    def map(self, f): return self
    def and_then(self, f): return self
    def unwrap_or(self, default): return default
    def unwrap(self): raise self.error`],
  ["c", "A parser without copies", "Raw messages of the gauge arrive as `bytes`: `b\"7:4.25;8:-0.5;\"`. Write the generator `messages(data)`: it yields `(station, level)` with `station` as `memoryview` slices of the original (no copy) and `level` as a float. Each message ends with `;`, and a rest without `;` at the end is ignored, because it is incomplete. A message without `:`, or with a level that is no number, raises `ValueError` with the text `\"bad message at N\"`, where N is the position of its first byte. Empty input yields nothing.", `def messages(data):
    for part in data.split(b";"):
        station, level = part.split(b":")
        yield memoryview(station), float(level)`, `data = b"7:4.25;8:-0.5;12:1"
out = list(messages(data))
assert [(bytes(s), l) for s, l in out] == [(b"7", 4.25), (b"8", -0.5)], "the rest is incomplete"
assert all(isinstance(s, memoryview) and s.obj is data for s, _ in out), "slices of the original"
assert list(messages(b"")) == [] and list(messages(b"7:4")) == []
def error(d):
    try: list(messages(d))
    except ValueError as e: return str(e)
assert error(b"7:4.25;8;9:1;") == "bad message at 7"
assert error(b"7:high;") == "bad message at 0"
assert error(b"7:1;;") == "bad message at 4"
g = messages(b"7:1;x;")
assert bytes(next(g)[0]) == b"7", "lazy: the first one comes before the error"`, `def messages(data):
    view, start = memoryview(data), 0
    while (end := data.find(b";", start)) >= 0:
        colon = data.find(b":", start, end)
        try:
            if colon < 0:
                raise ValueError
            level = float(bytes(view[colon + 1:end]))
        except ValueError:
            raise ValueError(f"bad message at {start}") from None
        yield view[start:colon], level
        start = end + 1`],
],
/* == end rust-pyo3 == */
};
