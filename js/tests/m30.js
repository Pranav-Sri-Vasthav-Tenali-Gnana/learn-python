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
};
