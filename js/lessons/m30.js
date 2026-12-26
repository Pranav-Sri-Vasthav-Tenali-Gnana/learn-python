import { lesson } from '../mk.js';

export default {
/* == ctypes-cffi == */
'ctypes-cffi': lesson({
  min: 36,
  learn: ["Say what a shared library contains and what it does not tell you","Declare argument and result types, and see what happens without them","Read C structs with their padding","Decide who frees which memory","Keep callbacks and buffers alive as long as C needs them","Choose between ctypes and the two modes of cffi"],
  met: ["Input", "Operation", "Result"],
  boxes: [["py","Python","code","objects with a type"],["dec","The declaration","doc","argtypes, restype, struct"],["lib","The C library","chip","machine code, no types"],["mem","The memory","db","who frees it?"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "A box with a cable", h: "How does Python talk to a C library?", 
      p: ["The harbour office buys a tide gauge, a grey box that measures the height of the water. The manufacturer delivers two files: `tide.dll` (on Linux `libtide.so`) and `tide.h`. There is no Python package, and the only example is written in C. The office has one program in Python that draws the curve and warns the ferries. Nobody there wants to write C, and nobody has the source code of the library.",
          "Python can load such a file and call the functions in it, with nothing but the standard library: the module is called **ctypes**. Ten lines are enough for the first number. The eleventh line crashes the whole process, without a traceback, because in C there is nobody who checks. This lesson shows what you have to tell Python so that it goes well. The tool **cffi** does the same with less typing, and we look at it at the end."],
      c: ["key","A shared library can be called from Python without a compiler. But you must describe it correctly yourself."], on: ["lib"], o: {"mem":{"l":"A box with a cable","c":["tide.dll and tide.h, no Python package","ctypes.CDLL(\"tide.dll\")","functions that Python can call"],"hl":[2]}},
      f: [["lib","mem","good","ctypes.CDLL(\"tide.dll\")"]], note: "lib = ctypes.CDLL(\"./tide.dll\")", m: ["tide.dll and tide.h, no Python package","ctypes.CDLL(\"tide.dll\")","functions that Python can call"] },
    { tag: "THEORY", n: "What is in the file", h: "What does the library know about itself?", 
      p: ["A shared library is machine code with a list of names. The list says: `tide_read` begins at address 0x1a40. It does **not** say how many arguments the function takes, of which type they are, or what comes back. In C this stands in the header file, and the compiler needs it only while compiling. Afterwards the knowledge is gone. A Python function can be asked with `inspect.signature`; a C function in a library cannot.",
          "The rules by which arguments are handed over are the **ABI**, the application binary interface: the first whole number goes into this register, the first float into that one, the result comes back in a third. Caller and function must follow the same rules, or the function reads whatever happens to be in the register. The compiler takes care of it in C. With ctypes this is your task, and the header file is your only source."],
      c: ["key","The file contains names and addresses, no types. The types stand in the header, and you copy them by hand."], on: ["lib"], o: {"mem":{"l":"What is in the file","c":["the name tide_read","look it up in the table of the library","an address, and no word about arguments"],"hl":[2]}},
      f: [["lib","mem","good","look it up in the table of the library"]], note: "double tide_level(int handle);   // stands only in tide.h", m: ["the name tide_read","look it up in the table of the library","an address, and no word about arguments"] },
    { tag: "CONCEPT", n: "Load and call", h: "What do the first lines look like?", 
      p: ["`ctypes.CDLL(name)` loads the file. On Windows the C functions of the system are in `ucrtbase`; on Linux and macOS `CDLL(None)` gives you everything that the process has already loaded, the C library included. For a file of your own, give the full path, or Python searches in places that differ from system to system. `ctypes.util.find_library(\"sqlite3\")` helps with system libraries. If the file is missing, or a library that it needs itself, you get an `OSError`.",
          "A function is an attribute: `lib.strlen(b\"harbour\")` returns 7. The address is looked up at the first access, and a wrong name gives an `AttributeError`. Without further information ctypes accepts four kinds of values: whole numbers become a C `int`, `bytes` become `char *`, `str` becomes `wchar_t *`, and None becomes the null pointer. A Python float is refused with an `ArgumentError`, for ctypes does not know whether C expects `float` or `double`."],
      c: ["key","CDLL loads, attributes are functions. Only int, bytes, str and None go in without a declaration."], on: ["py"], o: {"mem":{"l":"Load and call","c":["b\"harbour\"","lib.strlen(…)","7"],"hl":[2]}},
      f: [["py","mem","good","lib.strlen(…)"]], note: "C = ctypes.CDLL(\"ucrtbase\") if sys.platform == \"win32\" else ctypes.CDLL(None)", m: ["b\"harbour\"","lib.strlen(…)","7"] },
    { tag: "PROBLEM", n: "Everything is an int", h: "Why is atof(\"4.25\") a huge number?", 
      p: ["`atof` turns a text into a `double`. Call it without a declaration, and `4.25` becomes 185421664, next time 279400240. Nothing is broken: ctypes assumes that **every function returns an int**. So it reads the register for whole numbers, while the result waits in the register for floats. What you see is a leftover. The really bad case is a pointer: it has 64 bits, `int` has 32, the upper half is cut off, and the next access crashes, sometimes.",
          "So declare each function before the first call, with two lines. `argtypes` is the list of argument types, `restype` the type of the result, `None` for `void`. Then ctypes converts correctly, and it also **checks**: the wrong number of arguments or a `str` instead of `bytes` becomes an `ArgumentError` in Python instead of a crash in C. Whoever leaves the lines out because “it works” has only been lucky with the types."],
      c: ["warn","Without `restype` every result is a 32-bit int: floats are nonsense, pointers are cut in half."], bad: ["dec"], o: {"mem":{"l":"Everything is an int","c":["atof(b\"4.25\")","read as int, then as double","a random number, then 4.25"],"hl":[2]}},
      f: [["dec","mem","bad","read as int, then as double"]], note: "C.atof.argtypes, C.atof.restype = [c_char_p], c_double", m: ["atof(b\"4.25\")","read as int, then as double","a random number, then 4.25"] },
    { tag: "CONCEPT", n: "The types", h: "Which Python type stands for which C type?", 
      p: ["ctypes has a class for each basic type of C. Take the ones with a fixed width whenever the header does: `int32_t` is `c_int32` everywhere. The plain names are treacherous, since `long` has 32 bits on Windows and 64 on Linux; `c_long` follows the system, which is right if the header says `long`, and wrong if you guessed. Lengths are `size_t`, so `c_size_t`. Python’s int has no limit, and ctypes does not check: `c_uint8(300)` is silently 44.",
          "Two types for text are mixed up often. `c_char_p` is a pointer to bytes that end with a zero; as a result type it is converted to a Python `bytes` at once, and the pointer is gone. `c_void_p` is just an address, returned as an int or None. If you must hand the pointer back later, for example to free it, take `c_void_p`. Text of Python must be encoded first: `\"Höhe\".encode()` has five bytes, not four."],
      c: ["key","Fixed widths where possible, `c_size_t` for lengths, `c_void_p` for a pointer that you must give back."], on: ["dec"], o: {"mem":{"l":"The types","c":["the value 300 for a uint8_t","300 modulo 256, without an error","44"],"hl":[2]}},
      f: [["dec","mem","good","300 modulo 256, without an error"]], note: "ctypes.c_uint8(300).value   # 44", m: ["the value 300 for a uint8_t","300 modulo 256, without an error","44"],
      table: [["C","ctypes","Python value"],["int32_t, uint8_t","c_int32, c_uint8","int, cut off without a check"],["double","c_double","float"],["const char *","c_char_p","bytes or None"],["void *","c_void_p","int or None"],["reading *","POINTER(Reading)","byref(r), or an array"]] },
    { tag: "CONCEPT", n: "Structs", h: "Why is this struct 24 bytes long and not 11?", 
      p: ["The gauge delivers a struct: `uint8_t ok; double level; uint16_t station;`. That is 1 + 8 + 2 = 11 bytes, but in memory it takes 24. The processor reads a double fastest at an address that can be divided by 8, so the compiler leaves seven bytes empty after `ok`. At the end six more follow, so that the next struct in an array lies correctly as well. This filling is called **padding**.",
          "In ctypes you write a class that inherits from `Structure` with a list `_fields_`, in exactly the same order as in the header. ctypes then calculates the padding like the compiler. If you swap two fields or forget one, there is no error: every value behind it is read from the wrong place. Check with `sizeof(Reading)` and compare it with the C side. If the header says `#pragma pack(1)`, set `_pack_ = 1`; since 3.14 write `_layout_ = \"ms\"` beside it."],
      c: ["key","The same fields in the same order. Padding is calculated for you, so compare `sizeof` with the C side."], on: ["mem"], o: {"mem":{"l":"Structs","c":["1 + 8 + 2 bytes","the double must begin at 8, the total is a multiple of 8","24 bytes"],"hl":[2]}},
      f: [["mem","mem","good","the double must begin at 8, the total is a multiple of 8"]], note: "ctypes.sizeof(Reading), Reading.level.offset   # 24, 8", m: ["1 + 8 + 2 bytes","the double must begin at 8, the total is a multiple of 8","24 bytes"] },
    { tag: "CONCEPT", n: "Pointers", h: "How does C write into my variable?", 
      p: ["A C function can return only one value. So many functions take a pointer and write the result there, and return an error code: `int tide_read(int handle, reading *out)`. In Python you create the empty struct first, `r = Reading()`, and pass `byref(r)`, its address. After the call the values are in `r.level`. `byref` is quick and only good as an argument; `pointer(r)` creates a real pointer object, which you need more rarely.",
          "For text that C writes, create the space with `create_string_buffer(100)` and pass its length as well. A Python `bytes` must never be used for it, since it is immutable, and C would overwrite a value that is shared by others, without any error. An array is created by multiplying the type: `(Reading * 60)()` gives space for 60 readings. An index beyond the end is an `IndexError` for an array, but a **pointer** knows no length: `p[1000]` reads whatever is there."],
      c: ["key","You create the space, C fills it: `byref(r)` for one struct, a buffer with its length for text."], on: ["mem"], o: {"mem":{"l":"Pointers","c":["an empty Reading","tide_read(handle, byref(r))","r.level is 4.25, the return value 0 means success"],"hl":[2]}},
      f: [["mem","mem","good","tide_read(handle, byref(r))"]], note: "r = Reading(); code = lib.tide_read(handle, ctypes.byref(r))", m: ["an empty Reading","tide_read(handle, byref(r))","r.level is 4.25, the return value 0 means success"] },
    { tag: "PROBLEM", n: "Who frees it?", h: "Where does the memory go?", 
      p: ["Python counts references and frees by itself. C knows nothing of this: what `malloc` gives, somebody has to return with `free`, exactly once. `char *tide_report(int handle)` returns a text, and only the documentation says whose it is. Case one: it belongs to the library, and you may only read it, quickly. Case two: it belongs to **you**, and you have to free it. Never: a leak. Twice: the heap is destroyed, and the crash comes minutes later elsewhere.",
          "Free it with the function of **the same library**, `tide_free`, not with some other `free`. On Windows each library can bring its own heap. And declare the result as `c_void_p`: with `c_char_p` ctypes copies the text into bytes and throws the pointer away, so nobody can free it any more. Wrap both into a class with `close()` and `with`, and add `weakref.finalize` as a safety net. Then no other part of the program ever sees a raw pointer."],
      c: ["warn","Each pointer needs an owner. Ask the documentation, free once, with the function of the same library."], bad: ["mem"], o: {"mem":{"l":"Who frees it?","c":["char * from tide_report","string_at(p), then tide_free(p)","a Python bytes, and no leak"],"hl":[2]}},
      f: [["mem","mem","bad","string_at(p), then tide_free(p)"]], note: "p = lib.tide_report(h); text = ctypes.string_at(p); lib.tide_free(p)", m: ["char * from tide_report","string_at(p), then tide_free(p)","a Python bytes, and no leak"] },
    { tag: "CONCEPT", n: "Callbacks", h: "How does C call a Python function?", 
      p: ["Some libraries want a function from you: `tide_on_alarm(callback)` calls it when the water is too high, and `qsort` of the C library calls one for each comparison. `CFUNCTYPE(result, *arguments)` describes the signature, and calling this type with a Python function gives a small piece of machine code that C can jump to. It fetches the GIL, converts the arguments, calls your function and converts the result back.",
          "The trap is its **lifetime**. C stores only the address and counts no references. In `lib.tide_on_alarm(CB(warn))` the object is garbage right after the line, and hours later C jumps to freed memory. So keep it in a variable that lives as long as the library may call it, for example `self._callback`. The same holds for buffers. An exception in a callback cannot travel through C: ctypes prints it and returns 0, so catch it yourself and store it."],
      c: ["key","C holds no reference. Keep callback and buffers in an attribute as long as C may use them."], on: ["py"], o: {"mem":{"l":"Callbacks","c":["register(CB(warn))","the object is freed after the line","the first alarm jumps into freed memory"],"hl":[2]}},
      f: [["py","mem","good","the object is freed after the line"]], note: "self._callback = CB(self.warn); lib.tide_on_alarm(self._callback)", m: ["register(CB(warn))","the object is freed after the line","the first alarm jumps into freed memory"] },
    { tag: "PROBLEM", n: "It crashes", h: "What do you see when it goes wrong?", 
      p: ["Read address 0, and the operating system ends the process: “Segmentation fault” on Linux, no traceback, no `finally`, the other requests of the server die too. No `except` catches it. On Windows ctypes catches some of these accesses and turns them into `OSError: exception: access violation`, which is friendlier but no cure, since the memory may already be damaged. Worse than a crash is none: a wrong length overwrites a neighbour, and the error shows up far away.",
          "Three tools help. `python -X faulthandler` prints at least the Python line of the crash. Declaring all types prevents most mistakes. And whatever you do not trust runs in a **process of its own**: if it falls, the main program sees an exit code and starts it again. When searching, first check the types against the header, then the lifetime of buffers and callbacks, then the lengths. A debugger comes afterwards."],
      c: ["warn","A wrong type or length ends the process or silently damages it. `faulthandler` shows the line, a child process limits the harm."], bad: ["lib"], o: {"mem":{"l":"It crashes","c":["string_at(0) in a child process","access to address 0","exit code is not 0, the parent lives on"],"hl":[2]}},
      f: [["lib","mem","bad","access to address 0"]], note: "py -X faulthandler gauge.py", m: ["string_at(0) in a child process","access to address 0","exit code is not 0, the parent lives on"] },
    { tag: "CONCEPT", n: "Errors and threads", h: "How do C errors become exceptions?", 
      p: ["C has no exceptions. A function returns a code, and whoever does not look at it goes on with an empty struct. Do the check in one place: ctypes calls the function `errcheck(result, function, arguments)` after each call if you set it, and there you raise an exception. Functions of the system set `errno` as well; load the library with `use_errno=True` and read it by `ctypes.get_errno()`, otherwise other code may have overwritten it in the meantime.",
          "There is one good thing about C: `CDLL` **releases the GIL** during the call. If `tide_wait()` blocks for ten seconds, other Python threads go on running, and long calculations run truly in parallel. In return the library must stand it when two threads call at the same time; many cannot, so read the documentation or take a lock per device. `PyDLL` keeps the GIL and is needed only for functions of the Python C API itself."],
      c: ["key","Check the return code once, in `errcheck`. During a CDLL call the GIL is free, so ask if the library is thread-safe."], on: ["dec"], o: {"mem":{"l":"Errors and threads","c":["the return value is 3","errcheck looks it up","TideError: cable not connected"],"hl":[2]}},
      f: [["dec","mem","good","errcheck looks it up"]], note: "lib.tide_read.errcheck = check", m: ["the return value is 3","errcheck looks it up","TideError: cable not connected"] },
    { tag: "SOLUTION", n: "cffi", h: "Is there a way with less typing?", 
      p: ["With **cffi** you copy the declarations out of the header as they are: `ffi.cdef(\"double atof(const char *);\")`. It parses real C, so there are no `argtypes` to translate and to forget. `ffi.new(\"reading *\")` creates memory that is freed when the Python object goes, `ffi.string(p)` copies a text, and a wrong type is a clear `TypeError`. `ffi.gc(p, lib.tide_free)` connects a pointer with its free function. It works with PyPy as well, where ctypes is slow.",
          "cffi has two modes. The **ABI mode**, `ffi.dlopen(\"tide.dll\")`, works like ctypes: no compiler, and errors in the declaration are not noticed. In the **API mode** `ffi.set_source` generates a C file that includes the real header, and a compiler builds an extension module from it. Then the compiler checks each declaration, `...` in a struct lets it fill in the size, macros work, and calls are quicker. Packages such as cryptography used it for years. You need a compiler, or ready-made wheels."],
      c: ["key","cffi reads C declarations. ABI mode needs no compiler, API mode lets the compiler check everything."], on: ["dec"], o: {"mem":{"l":"cffi","c":["a line from tide.h","ffi.cdef(line)","a function with the right types"],"hl":[2]}},
      f: [["dec","mem","good","ffi.cdef(line)"]], note: "ffi.cdef(\"double atof(const char *s);\"); C = ffi.dlopen(\"ucrtbase\")", m: ["a line from tide.h","ffi.cdef(line)","a function with the right types"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["A shared library knows names, no types. Declare every function: `argtypes` and `restype`, structs in the order of the header, and compare `sizeof`. Create the space that C fills, and pass the length. Give each pointer an owner that frees it once, and keep callbacks alive. Turn error codes into exceptions in one place. Hide all of it in one small module, so that the rest of the program sees ordinary classes and floats.",
          "Use ctypes for a handful of functions, since it is always there. Use cffi if there are many, or if PyPy matters, and its API mode if you can compile. Neither makes Python faster: each call costs a conversion, often more than the work itself, so call few functions that do much. The harbour office now reads its gauge once a minute. But the manufacturer’s next box comes with source code, and then you can write a real module in C: the next lesson."],
      c: ["key","Declare all, own each pointer, keep callbacks, check codes, hide it behind a class."], on: ["dec"], o: {"mem":{"l":"The rules","c":["a DLL without a Python package","one module with declarations and one class","with Gauge(\"COM3\") as g: g.level()"],"hl":[2]}},
      f: [["dec","mem","good","one module with declarations and one class"]], note: "ctypes: always there · cffi ABI: C syntax · cffi API: compiler checks", m: ["a DLL without a Python package","one module with declarations and one class","with Gauge(\"COM3\") as g: g.level()"],
      table: [["Question","Rule"],["No restype set?","the result is read as a 32-bit int"],["Result is a float or a pointer?","c_double, c_void_p"],["C writes into it?","byref(struct), create_string_buffer(n)"],["C keeps a callback?","store it in an attribute"],["C gave you memory?","copy, then free with the same library"],["Many functions?","cffi"]] },
  ],
  code: { title: 'PYTHON', name: "first_calls.py", local: "loads the C library of the system", src: `import ctypes, sys
from ctypes import c_char_p, c_double, c_int, c_size_t, c_void_p

name = "ucrtbase" if sys.platform == "win32" else None      # None: everything the process has loaded already
C = ctypes.CDLL(name)
print("strlen:", C.strlen(b"harbour"))

raw = ctypes.CDLL(name)                                     # a second object, so its declarations are separate
print("atof without restype is right:", raw.atof(b"4.25") == 4.25)
try: raw.sqrt(2.0)
except ctypes.ArgumentError as e: print("float without argtypes:", e)

C.atof.argtypes, C.atof.restype = [c_char_p], c_double
C.sqrt.argtypes, C.sqrt.restype = [c_double], c_double
print("atof:", C.atof(b"4.25"), " sqrt:", C.sqrt(2.0))
try: C.atof("4.25")
except ctypes.ArgumentError as e: print("str instead of bytes:", e)
try: C.tide_read
except AttributeError: print("tide_read is not in this library")

# C calls Python: qsort asks our function for each comparison
COMPARE = ctypes.CFUNCTYPE(c_int, ctypes.POINTER(c_double), ctypes.POINTER(c_double))
C.qsort.argtypes, C.qsort.restype = [c_void_p, c_size_t, c_size_t, COMPARE], None
calls = 0

def compare(a, b):
    global calls
    calls += 1
    return (a[0] > b[0]) - (a[0] < b[0])

callback = COMPARE(compare)                                 # keep it in a variable while C may use it
levels = (c_double * 5)(4.25, 1.5, 3.75, 0.5, 2.0)
C.qsort(levels, len(levels), ctypes.sizeof(c_double), callback)
print("sorted by C:", list(levels), " Python was asked:", calls > 4)`, out: `strlen: 7
atof without restype is right: False
float without argtypes: argument 1: TypeError: Don't know how to convert parameter 1
atof: 4.25  sqrt: 1.4142135623730951
str instead of bytes: argument 1: TypeError: 'str' object cannot be interpreted as ctypes.c_char_p
tide_read is not in this library
sorted by C: [0.5, 1.5, 2.0, 3.75, 4.25]  Python was asked: True
` },
  codes: [{ title: 'PYTHON', name: "structs.py", src: `from ctypes import Structure, c_double, c_uint8, c_uint16, byref, cast, create_string_buffer, sizeof, POINTER

class Reading(Structure):                                   # same fields, same order as in tide.h
    _fields_ = [("ok", c_uint8), ("level", c_double), ("station", c_uint16)]

class Sorted(Structure):                                    # the big ones first: less padding
    _fields_ = [("level", c_double), ("station", c_uint16), ("ok", c_uint8)]

print("offsets:", {n: getattr(Reading, n).offset for n, _ in Reading._fields_}, " size:", sizeof(Reading))
print("sorted: ", {n: getattr(Sorted, n).offset for n, _ in Sorted._fields_}, " size:", sizeof(Sorted))

def tide_read(handle, out):
    """Stands for the C function: writes through a pointer and returns a code."""
    r = cast(out, POINTER(Reading)).contents
    r.ok, r.level, r.station = 1, 4.25, 300 + handle
    return 0

r = Reading()                                               # all fields are zero
print("before:", r.ok, r.level, r.station)
code = tide_read(7, byref(r))
print("after: ", r.ok, r.level, r.station, " code", code)

day = (Reading * 3)(Reading(1, 1.5, 7), Reading(1, 3.75, 7))   # space for three, two are filled
print("array:", [x.level for x in day], sizeof(day), "bytes")
try: day[3]
except IndexError as e: print("array[3]:", e)

print("300 in a uint8:", c_uint8(300).value, "  70000 in a uint16:", c_uint16(70000).value)
buffer = create_string_buffer(8)
buffer.value = "Höhe".encode()
print("buffer:", buffer.value, " raw:", buffer.raw, " text:", buffer.value.decode())`, out: `offsets: {'ok': 0, 'level': 8, 'station': 16}  size: 24
sorted:  {'level': 0, 'station': 8, 'ok': 10}  size: 16
before: 0 0.0 0
after:  1 4.25 307  code 0
array: [1.5, 3.75, 0.0] 72 bytes
array[3]: invalid index
300 in a uint8: 44   70000 in a uint16: 4464
buffer: b'H\\xc3\\xb6he'  raw: b'H\\xc3\\xb6he\\x00\\x00\\x00'  text: Höhe
` }, { title: 'PYTHON', name: "ownership.py", local: "C memory and a child process", src: `import ctypes, subprocess, sys, weakref
from ctypes import c_size_t, c_void_p

C = ctypes.CDLL("ucrtbase" if sys.platform == "win32" else None)
C.malloc.argtypes, C.malloc.restype = [c_size_t], c_void_p
C.free.argtypes, C.free.restype = [c_void_p], None
open_blocks = set()

def tide_report():
    """Stands for char *tide_report(): the caller has to free it."""
    text = b"level 4.25 m, rising\\0"
    p = C.malloc(len(text))
    ctypes.memmove(p, text, len(text))
    open_blocks.add(p)
    return p

def tide_free(p):
    open_blocks.remove(p)                                   # KeyError if somebody frees it twice
    C.free(p)

class Report:
    """The only place that sees a raw pointer."""
    def __init__(self):
        self._pointer = tide_report()
        self._free = weakref.finalize(self, tide_free, self._pointer)    # safety net, runs at most once
    def text(self):
        if not self._free.alive: raise ValueError("report is closed")
        return ctypes.string_at(self._pointer).decode()                  # a copy, belongs to Python
    def close(self): self._free()
    def __enter__(self): return self
    def __exit__(self, *_): self.close()

with Report() as report: print(report.text())
report.close()                                              # a second time: harmless
print("open after with:", len(open_blocks))
try: report.text()
except ValueError as e: print("later:", e)
forgotten = Report()
print("open:", len(open_blocks), end="  ")
del forgotten                                               # nobody called close()
print("after del:", len(open_blocks))

crash = "import ctypes; print('before', flush=True); ctypes.string_at(0); print('after')"
child = subprocess.run([sys.executable, "-X", "faulthandler", "-c", crash], capture_output=True, text=True)
print("child printed:", child.stdout.strip(), " failed:", child.returncode != 0, " line shown:", "in <module>" in child.stderr)`, out: `level 4.25 m, rising
open after with: 0
later: report is closed
open: 1  after del: 0
child printed: before  failed: True  line shown: True
` }, { title: 'PYTHON', name: "with_cffi.py", lib: "cffi 1.17", src: `import sys
import cffi

ffi = cffi.FFI()
ffi.cdef("""
    typedef struct { uint8_t ok; double level; uint16_t station; } reading;
    size_t strlen(const char *s);
    double atof(const char *s);
    void qsort(void *base, size_t n, size_t size, int (*compare)(const void *, const void *));
""")                                                        # copied out of the headers
C = ffi.dlopen("ucrtbase" if sys.platform == "win32" else None)     # ABI mode: no compiler
print(C.strlen(b"harbour"), C.atof(b"4.25"), ffi.sizeof("reading"))
try: C.atof("4.25")
except TypeError as e: print("TypeError:", e)

readings = ffi.new("reading[3]", [(1, 4.25, 7), (1, 1.5, 7), (1, 2.75, 7)])     # freed with the Python object

@ffi.callback("int(const void *, const void *)")
def compare(a, b):
    a, b = ffi.cast("reading *", a).level, ffi.cast("reading *", b).level
    return (a > b) - (a < b)

C.qsort(readings, len(readings), ffi.sizeof("reading"), compare)
print([r.level for r in readings])
try: readings[3]
except IndexError as e: print("IndexError:", e)
try: readings[0].ok = 300
except OverflowError as e: print("OverflowError:", e)
text = ffi.new("char[]", b"rising")
print(ffi.string(text), len(text))`, out: `7 4.25 24
TypeError: initializer for ctype 'char *' must be a bytes or list or tuple, not str
[1.5, 2.75, 4.25]
IndexError: index too large for cdata 'reading[3]' (expected 3 < 3)
OverflowError: integer 300 does not fit 'uint8_t'
b'rising' 7
` }, { title: 'C', name: "tide.h", src: `/* What the manufacturer delivers. Nothing of this is in tide.dll. */
#include <stdint.h>

typedef struct { uint8_t ok; double level; uint16_t station; } reading;

int   tide_open(const char *port);              /* handle, or -1 */
int   tide_read(int handle, reading *out);      /* 0 = success   */
char *tide_report(int handle);                  /* the caller frees it with tide_free */
void  tide_free(void *p);
void  tide_on_alarm(int handle, void (*callback)(double level));
void  tide_close(int handle);` }, { title: 'PYTHON', name: "gauge.py", norun: true, src: `import ctypes, weakref
from ctypes import CFUNCTYPE, POINTER, Structure, byref, c_char_p, c_double, c_int, c_uint8, c_uint16, c_void_p

class TideError(Exception): pass
class Reading(Structure):
    _fields_ = [("ok", c_uint8), ("level", c_double), ("station", c_uint16)]

ALARM = CFUNCTYPE(None, c_double)
lib = ctypes.CDLL(r"C:\\tide\\tide.dll")

def check(code, function, arguments):                       # runs after each call that has it as errcheck
    if code != 0: raise TideError(f"{function.__name__}: code {code}")
    return code

lib.tide_open.argtypes, lib.tide_open.restype = [c_char_p], c_int
lib.tide_read.argtypes, lib.tide_read.restype = [c_int, POINTER(Reading)], c_int
lib.tide_read.errcheck = check
lib.tide_report.argtypes, lib.tide_report.restype = [c_int], c_void_p       # not c_char_p: we must free it
lib.tide_free.argtypes, lib.tide_free.restype = [c_void_p], None
lib.tide_on_alarm.argtypes, lib.tide_on_alarm.restype = [c_int, ALARM], None
lib.tide_close.argtypes, lib.tide_close.restype = [c_int], None

class Gauge:
    def __init__(self, port, on_alarm):
        self._h = lib.tide_open(port.encode())
        if self._h < 0: raise TideError(f"cannot open {port}")
        self._close = weakref.finalize(self, lib.tide_close, self._h)
        self._callback = ALARM(on_alarm)                    # must live as long as C may call it
        lib.tide_on_alarm(self._h, self._callback)

    def level(self):
        r = Reading()
        lib.tide_read(self._h, byref(r))                    # a code other than 0 raises
        return r.level

    def report(self):
        p = lib.tide_report(self._h)
        try: return ctypes.string_at(p).decode()
        finally: lib.tide_free(p)

    def __enter__(self): return self
    def __exit__(self, *_): self._close()` }],
  quiz: [["`lib.level()` returns a C `double`, and you set nothing. What do you get?",["The right number","A meaningless whole number","An exception"],1,"Without restype the result is read as an int, from the wrong register."],["C returns a `char *` that you have to free. Which restype?",["c_void_p, then string_at, then free","c_char_p","c_wchar_p"],0,"c_char_p copies the text at once and loses the pointer."],["`lib.on_alarm(CB(warn))` crashes hours later. Why?",["CB has the wrong name","Callbacks work only once","The callback object was freed right after the line"],2,"C holds no reference. Store the object in an attribute."]],
  cheat: ["Load: `lib = ctypes.CDLL(path)`, on Linux and macOS `CDLL(None)` for the C library.","Always: `lib.f.argtypes = [c_int, c_char_p]` and `lib.f.restype = c_double` (`None` for void).","Struct: `class R(Structure): _fields_ = [(\"ok\", c_uint8), …]`, then compare `sizeof(R)`.","C writes: `r = R(); lib.read(byref(r))`, text into `create_string_buffer(n)`.","Pointer that you own: `restype = c_void_p`, `string_at(p)`, then the free function of the same library.","Callback: `cb = CFUNCTYPE(None, c_double)(f)`, kept in an attribute.","Codes to exceptions: `lib.f.errcheck = check`. During a CDLL call the GIL is released.","cffi: `ffi.cdef(\"…\")`, `ffi.dlopen(…)` (ABI) or `ffi.set_source(…)` (API, with a compiler)."],
}),
/* == end ctypes-cffi == */
/* == c-extension == */
'c-extension': lesson({
  min: 38,
  learn: ["Read and write a function of a C extension","Define a module with a method table and slots","Tell new, borrowed and stolen references apart, and count them","Report errors as NULL with an exception, and clean up on every path","Release the GIL correctly, and say what free-threaded Python changes","Choose between a normal build and the stable ABI"],
  met: ["Input", "Operation", "Result"],
  boxes: [["py","Python","code","import tide"],["mod","The module","doc","methods and slots"],["ref","References","scale","who owns, who gives back"],["work","Pure C","chip","runs without the GIL"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Now with source code", h: "How does C become a real Python module?", 
      p: ["The next tide gauge comes with source code, among it `mean_of(const double *v, size_t n)`, which calculates the mean of a million levels in a millisecond. The harbour office wants to write `import tide; tide.mean(levels)`, with a help text, with proper exceptions, and without a page of ctypes declarations. That is an **extension module**: a shared library that is written for Python and speaks its own language, the C API. `math`, `_json` and the core of NumPy are built like this.",
          "Today few people write one entirely by hand. Cython, PyO3 and pybind11 generate the same calls. But their error messages, their crashes and their rules come from this layer, and whoever has seen it once understands them. There is no compiler on every computer, so the C files of this lesson are shown and not run. Beside them stand programs that call the **real** C API from Python, with `ctypes.pythonapi`. With them you can watch the reference counts."],
      c: ["key","An extension module is a shared library that knows Python: it takes objects, returns objects and raises exceptions."], on: ["mod"], o: {"mem":{"l":"Now with source code","c":["mean_of() in C","wrapped with the C API and compiled","import tide; tide.mean([4.25, 1.5])"],"hl":[2]}},
      f: [["mod","mem","good","wrapped with the C API and compiled"]], note: "tide.c → tide.cp314-win_amd64.pyd → import tide", m: ["mean_of() in C","wrapped with the C API and compiled","import tide; tide.mean([4.25, 1.5])"] },
    { tag: "THEORY", n: "Everything is a PyObject*", h: "What does a Python value look like in C?", 
      p: ["In C every Python value is a pointer of the type `PyObject *`. At the address stand a **reference count** and a pointer to the type, and behind them the content, which differs from type to type: for a float a C `double`, for a list its length and a pointer to the slots. Your code should not reach into it but use functions: `PyFloat_AsDouble(o)` fetches the double, `PyFloat_FromDouble(d)` creates a new float object, `PyList_Size(o)` gives the length.",
          "Two rules hold nearly everywhere. A function that returns `PyObject *` returns **NULL** if something went wrong, and in this case an exception is already set. So after each call there is an `if`. And whoever receives a pointer must know whether it was *lent* or *given*, for this decides who has to lower the count again. There is no other help: the C compiler knows neither rule, and a mistake compiles without a warning."],
      c: ["key","`PyObject *` everywhere. NULL means: failed, an exception is set. Check after every call."], on: ["ref"], o: {"mem":{"l":"Everything is a PyObject*","c":["the Python float 4.25","PyFloat_AsDouble(o)","a C double, with which C can calculate"],"hl":[2]}},
      f: [["ref","mem","good","PyFloat_AsDouble(o)"]], note: "PyObject *x = PyFloat_FromDouble(4.25);  if (x == NULL) return NULL;", m: ["the Python float 4.25","PyFloat_AsDouble(o)","a C double, with which C can calculate"] },
    { tag: "CONCEPT", n: "One function", h: "How do you wrap mean_of?", 
      p: ["A wrapper has three parts: **unpack, calculate, pack**. It takes the module and the arguments as `PyObject *`. First it turns the argument into C values: `PySequence_Tuple(arg)` makes a tuple out of anything that can be iterated, and `PyFloat_AsDouble` reads each element into an array of doubles. Then it calls the pure C function, which knows nothing of Python. In the end it packs the result by `PyFloat_FromDouble` and returns it.",
          "How the arguments arrive is written in the method table. `METH_O` means exactly one object, `METH_NOARGS` none, and `METH_FASTCALL` an array of pointers, which is the quickest for several. The old `METH_VARARGS` delivers a tuple, which `PyArg_ParseTuple(args, \"Oi\", &obj, &n)` takes apart by a format text. Keep the calculation in a function of its own. So you can test it without Python, and later release the GIL around it, because it touches no object."],
      c: ["key","Unpack objects into C values, calculate in pure C, pack the result. Keep the middle free of Python."], on: ["work"], o: {"mem":{"l":"One function","c":["a list of floats","tuple → double[] → mean_of → PyFloat_FromDouble","a new Python float"],"hl":[2]}},
      f: [["work","mem","good","tuple → double[] → mean_of → PyFloat_FromDouble"]], note: "static PyObject *tide_mean(PyObject *module, PyObject *arg)", m: ["a list of floats","tuple → double[] → mean_of → PyFloat_FromDouble","a new Python float"] },
    { tag: "CONCEPT", n: "The definition", h: "How does import find the function?", 
      p: ["Three tables describe a module. The **method table** lists name, C function, kind of call and help text. The **slots** say what happens on import: `Py_mod_exec` names a function that adds constants, classes and exceptions. The `PyModuleDef` connects both and carries the name. A single function is visible from outside, `PyInit_tide`. Its name must fit the file, otherwise you read “dynamic module does not define module export function”.",
          "`PyInit_tide` returns `PyModuleDef_Init(&def)`, and Python then creates the module itself: this is **multi-phase initialisation**, and it has existed since 3.5. The old way, `PyModule_Create`, still works, but such modules cannot be loaded into subinterpreters with their own GIL. Python 3.15 brings a new entry, `PyModExport_tide`, which returns only an array of slots and needs no `PyModuleDef`. Older versions do not know it, so for years libraries will contain both."],
      c: ["key","Method table + slots + one exported function named after the module. Use multi-phase initialisation."], on: ["mod"], o: {"mem":{"l":"The definition","c":["import tide","finds the file, calls PyInit_tide, runs Py_mod_exec","a module with mean()"],"hl":[2]}},
      f: [["mod","mem","good","finds the file, calls PyInit_tide, runs Py_mod_exec"]], note: "PyMODINIT_FUNC PyInit_tide(void) { return PyModuleDef_Init(&tide_module); }", m: ["import tide","finds the file, calls PyInit_tide, runs Py_mod_exec","a module with mean()"],
      table: [["Part","Contains"],["PyMethodDef[]","name, function, METH_O …, help text; ends with an empty row"],["PyModuleDef_Slot[]","Py_mod_exec, Py_mod_gil, Py_mod_multiple_interpreters"],["PyModuleDef","name, help text, size of the state, both tables"],["PyInit_tide","the only name that is visible from outside"]] },
    { tag: "THEORY", n: "Ownership", h: "New, borrowed or stolen?", 
      p: ["Each reference has an **owner**, who must give it back once by `Py_DECREF`. At zero the object is freed. The documentation of each function says what you get. **New**: you are the owner now, as with `PyFloat_FromDouble`, `PyList_New`, `PyObject_GetAttr` and almost everything that creates or fetches something. **Borrowed**: somebody else owns it, you may only look, as with `PyList_GetItem`, `PyTuple_GetItem`, and with the arguments of your function.",
          "**Stolen**: a function takes your reference over, and you must not give it back any more. There are few: `PyList_SetItem`, `PyTuple_SetItem` and `PyModule_AddObject`. If you want to keep something that was borrowed, or return it, make a reference of your own out of it with `Py_INCREF` or `Py_NewRef`. What you return always goes to the caller as a new reference. So in the end every function has a balance: received minus given back or handed on is zero."],
      c: ["key","New: give it back once. Borrowed: look only, or Py_INCREF. Stolen: it is no longer yours."], on: ["ref"], o: {"mem":{"l":"Ownership","c":["PyList_New, Py_INCREF(item), PyList_SetItem","own, own, handed over to the list","one DECREF on the list frees both"],"hl":[2]}},
      f: [["ref","mem","good","own, own, handed over to the list"]], note: "Py_DECREF(o)  Py_XDECREF(o)  Py_NewRef(o)  Py_CLEAR(self->o)", m: ["PyList_New, Py_INCREF(item), PyList_SetItem","own, own, handed over to the list","one DECREF on the list frees both"] },
    { tag: "PROBLEM", n: "One too many", h: "What do wrong counts look like?", 
      p: ["Forget a `Py_DECREF`, and the object is never freed. The program is right, only the memory grows, by a float per call. This is a **leak**, and it happens above all on the error paths, because nobody tests them: the `return NULL` in the middle of a function, three lines after a `PyList_New`. The opposite is worse. One `Py_DECREF` too many frees an object that others still use. The memory is given to a new object, and later somebody finds a string where a list had been.",
          "Such a crash happens far away from its cause, often in the garbage collector. Tools help: a debug build of Python counts all references, and `python -X showrefcount` prints the total; the test suite option `-R` repeats a test and compares. `sys.getrefcount` before and after 1,000 calls is a simple test for everybody. Since 3.12 `None`, `True` and small numbers are **immortal**, and their count does not move, so test with an object of your own."],
      c: ["warn","A missing DECREF leaks, one too many destroys the memory of others. Test the error paths too."], bad: ["ref"], o: {"mem":{"l":"One too many","c":["Py_DECREF twice on one reference","the object is freed while a list still points to it","a crash, later and somewhere else"],"hl":[2]}},
      f: [["ref","mem","bad","the object is freed while a list still points to it"]], note: "before = sys.getrefcount(x); f(x); sys.getrefcount(x) == before", m: ["Py_DECREF twice on one reference","the object is freed while a list still points to it","a crash, later and somewhere else"] },
    { tag: "PROBLEM", n: "Lent and lost", h: "When does a borrowed reference become dangerous?", 
      p: ["You take `item = PyList_GetItem(list, 0)`, borrowed, and call `PyFloat_AsDouble(item)`. This is harmless for a float. But the element can be an object of a class with `__float__`, and this method is **Python code that may do anything**, for example `levels.clear()`. Now the list has let go of the object, its count is zero, and your pointer leads into freed memory. The same can happen with every `Py_DECREF`, since it may run a `__del__`.",
          "There are three remedies. Hold a reference of your own while you work with it: `Py_INCREF` right after fetching. Since 3.13 there is `PyList_GetItemRef`, which gives a new reference from the start, and `PyDict_GetItemRef` for dicts. Or take a copy that nobody else can change: `PySequence_Tuple(arg)` creates a tuple that holds all the elements. In free-threaded Python this is no longer a rare case, for another thread can change the list at any moment."],
      c: ["warn","Between borrowing and using, no foreign code may run. If in doubt, take a reference of your own."], bad: ["ref"], o: {"mem":{"l":"Lent and lost","c":["borrowed item, then its __float__ clears the list","the object is freed while you use it","PyList_GetItemRef prevents it"],"hl":[2]}},
      f: [["ref","mem","bad","the object is freed while you use it"]], note: "PyObject *item = PyList_GetItemRef(list, i);  /* new, 3.13 */", m: ["borrowed item, then its __float__ clears the list","the object is freed while you use it","PyList_GetItemRef prevents it"] },
    { tag: "CONCEPT", n: "Errors", h: "How does C raise an exception?", 
      p: ["There is no `raise` and no `finally`. You set the exception, `PyErr_SetString(PyExc_ValueError, \"no readings\")`, and return NULL. The interpreter sees the NULL and raises in the Python code. If a function that you called has failed, it has already set one, so only return NULL. If you return NULL without an exception, you get `SystemError: … returned NULL without setting an exception`; with a value **and** a set exception it is a SystemError as well.",
          "A few functions return a number, and then −1 can be a true value: `PyFloat_AsDouble(o)` returns −1.0 on error, and −1.0 is a possible level too. So ask in addition: `if (x == -1.0 && PyErr_Occurred())`. For cleaning up C programmers use `goto done`: all exits lead to one place at the end, where everything is given back. The variables start with NULL, and `Py_XDECREF` ignores a NULL. It looks old-fashioned and is the safest pattern."],
      c: ["key","Set the exception, return NULL, and clean up in one place at the end with `goto done`."], on: ["work"], o: {"mem":{"l":"Errors","c":["[\"x\"]","PyFloat_AsDouble sets TypeError, goto done, return NULL","TypeError in Python, nothing leaked"],"hl":[2]}},
      f: [["work","mem","good","PyFloat_AsDouble sets TypeError, goto done, return NULL"]], note: "if (x == -1.0 && PyErr_Occurred()) goto done;", m: ["[\"x\"]","PyFloat_AsDouble sets TypeError, goto done, return NULL","TypeError in Python, nothing leaked"] },
    { tag: "CONCEPT", n: "Without the GIL", h: "How do you use several cores?", 
      p: ["While C code runs, it holds the GIL, and all other Python threads wait. For a millisecond nobody notices. For two seconds the whole server stands still. So let it go around the pure calculation: `Py_BEGIN_ALLOW_THREADS` in front, `Py_END_ALLOW_THREADS` behind. Then four threads with four arrays really use four cores, and that is how NumPy, `zlib` and `hashlib` do it for large data.",
          "The condition is strict: between the two lines you must not touch **any** Python object. No `Py_DECREF`, no `PyErr_SetString`, no `PyList_GetItem`, not even a look at a count. Copy the values into a C array before, or hold a buffer such as `memoryview`, whose memory stays where it is. Errors are stored in a C variable and reported afterwards. The other direction exists too: if a thread made by C wants to call Python, it first needs `PyGILState_Ensure()`."],
      c: ["key","Release the GIL only around code that touches no Python object. Unpack before, pack and report after."], on: ["work"], o: {"mem":{"l":"Without the GIL","c":["four threads, each with 10 million doubles","ALLOW_THREADS around mean_of","four cores work at once"],"hl":[2]}},
      f: [["work","mem","good","ALLOW_THREADS around mean_of"]], note: "Py_BEGIN_ALLOW_THREADS  m = mean_of(values, n);  Py_END_ALLOW_THREADS", m: ["four threads, each with 10 million doubles","ALLOW_THREADS around mean_of","four cores work at once"] },
    { tag: "CONCEPT", n: "No GIL at all", h: "What does free-threaded Python demand?", v: "Python 3.13", 
      p: ["In the free-threaded build, officially supported since 3.14, there is no GIL that protects your global variables. A module has to say that it can live with this: the slot `Py_mod_gil` with `Py_MOD_GIL_NOT_USED`. Without this line Python **switches the GIL on again** for the whole process when it imports your module, and prints a warning. So one old extension takes away the parallel threads of the whole program. It is correct, only slow.",
          "Before you write the line, clean up. Global `static PyObject *` variables belong into the **module state**, a struct for each module that `PyModule_GetState` returns. What several threads change needs a lock: `PyMutex` exists since 3.13, and `Py_BEGIN_CRITICAL_SECTION(obj)` locks one object. Borrowed references become new ones. The same cleaning up helps with subinterpreters, where a second copy of your module must not share anything with the first."],
      c: ["key","No global state, locks where threads change something, then `Py_MOD_GIL_NOT_USED`. Otherwise the GIL comes back."], on: ["mod"], o: {"mem":{"l":"No GIL at all","c":["a module without the slot in 3.14t","import switches the GIL on, with a RuntimeWarning","correct, but no parallel threads"],"hl":[2]}},
      f: [["mod","mem","good","import switches the GIL on, with a RuntimeWarning"]], note: "{Py_mod_gil, Py_MOD_GIL_NOT_USED}", m: ["a module without the slot in 3.14t","import switches the GIL on, with a RuntimeWarning","correct, but no parallel threads"] },
    { tag: "TRADE-OFF", n: "The stable ABI", h: "How many wheels do you have to build?", 
      p: ["A module that was compiled for 3.13 does not run on 3.14, since structs and functions change from version to version. So the file name contains it: `tide.cp314-win_amd64.pyd`. With five Python versions and six platforms you build 30 wheels. If you define `Py_LIMITED_API` before the include, the compiler allows only functions that are promised for ever: the **limited API**. The result has the tag `abi3` and runs on this version and **all later ones**. 30 wheels become six.",
          "The price: some macros that reach into structs are missing, `PyTuple_GET_ITEM` for example, and calls are a little slower. For a wrapper around long calculations this does not matter. The free-threaded builds had no stable ABI until 3.14 and needed wheels of their own, `cp314t`. Python 3.15 adds **abi3t** for them (PEP 803), and a wheel can carry both tags. Cython and PyO3 can build for the limited API with one switch."],
      c: ["key","Limited API → one abi3 wheel per platform for all later versions. Free-threaded builds: abi3t since 3.15."], on: ["mod"], o: {"mem":{"l":"The stable ABI","c":["5 versions × 6 platforms","#define Py_LIMITED_API 0x030c0000","6 wheels: cp312-abi3-…"],"hl":[2]}},
      f: [["mod","mem","good","#define Py_LIMITED_API 0x030c0000"]], note: "tide-1.0-cp312-abi3-win_amd64.whl   # 3.12, 3.13, 3.14, 3.15 …", m: ["5 versions × 6 platforms","#define Py_LIMITED_API 0x030c0000","6 wheels: cp312-abi3-…"] },
    { tag: "CONCEPT", n: "Building", h: "How does tide.c become a wheel?", 
      p: ["You need a C compiler: MSVC Build Tools on Windows, Xcode tools on a Mac, gcc or clang on Linux. The rest stands in `pyproject.toml`: a build system, for example setuptools with an `Extension(\"tide\", [\"tide.c\"])`, or meson-python and scikit-build-core for larger projects. `pip install .` compiles and installs, `python -m build` makes a wheel. `distutils` was removed in 3.12, so old instructions with it no longer work.",
          "Users should never have to compile. If no wheel fits, pip takes the source package and calls the compiler on their computer, and then come the famous error messages with 200 lines. So **cibuildwheel** builds the wheels for all platforms in GitHub Actions, tests them, and on Linux `auditwheel` checks that the library fits old distributions, `manylinux`. Test with a debug build or AddressSanitizer in CI as well, because a wrong reference count passes most normal tests."],
      c: ["key","Extension in pyproject.toml, wheels from cibuildwheel, so that no user needs a compiler."], on: ["py"], o: {"mem":{"l":"Building","c":["tide.c + pyproject.toml","cibuildwheel in CI","wheels for Windows, macOS, manylinux"],"hl":[2]}},
      f: [["py","mem","good","cibuildwheel in CI"]], note: "[build-system] requires = [\"setuptools>=77\"]", m: ["tide.c + pyproject.toml","cibuildwheel in CI","wheels for Windows, macOS, manylinux"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["A module consists of a method table, slots and one exported function. Each wrapper unpacks, calculates and packs. After every call check for NULL, and clean up in one place. Every reference has one owner: new ones are given back, borrowed ones only looked at, stolen ones forgotten. Release the GIL only around code without Python objects. Keep state in the module, declare `Py_mod_gil`, and use the limited API if you want few wheels.",
          "Is it worth it by hand? For a small, stable module without dependencies, yes, and for reading the code of others always. Otherwise the 60 lines for one function are a lot, and 50 of them deal with types, counts and errors: work that a machine does better. The harbour office asks for ten more functions next week. So the next lesson looks at a language that looks like Python and writes this C code by itself: Cython."],
      c: ["key","NULL checks, one owner per reference, one exit, no objects without the GIL, limited API."], on: ["mod"], o: {"mem":{"l":"The rules","c":["one function by hand","10 lines of work, 50 lines of care","let a tool write the care"],"hl":[2]}},
      f: [["mod","mem","good","10 lines of work, 50 lines of care"]], note: "unpack → release → calculate → take → pack", m: ["one function by hand","10 lines of work, 50 lines of care","let a tool write the care"],
      table: [["You see","You do"],["“new reference”","Py_DECREF once, or return it"],["“borrowed reference”","only look, or Py_INCREF"],["“steals a reference”","do not give it back"],["NULL or −1","goto done, return NULL"],["long calculation in pure C","Py_BEGIN_ALLOW_THREADS"]] },
  ],
  code: { title: 'PYTHON', name: "references.py", local: "calls the C API of this Python", src: `import sys, weakref
from ctypes import c_ssize_t, c_void_p, pythonapi as api          # the real C API

def declare(name, result, *arguments):
    f = getattr(api, name)
    f.restype, f.argtypes = result, arguments
    return f

Py_INCREF, Py_DECREF = declare("Py_IncRef", None, c_void_p), declare("Py_DecRef", None, c_void_p)
PyList_New = declare("PyList_New", c_void_p, c_ssize_t)                             # new
PyList_GetItem = declare("PyList_GetItem", c_void_p, c_void_p, c_ssize_t)           # borrowed
PyList_GetItemRef = declare("PyList_GetItemRef", c_void_p, c_void_p, c_ssize_t)     # new, since 3.13
PyList_SetItem = declare("PyList_SetItem", None, c_void_p, c_ssize_t, c_void_p)     # steals

class Reading: pass
r = Reading()
start = sys.getrefcount(r)
def more(): return sys.getrefcount(r) - start                       # owners in addition to the variable r

levels = PyList_New(1)                                              # we own the list
Py_INCREF(id(r))                                                    # a reference for the list …
PyList_SetItem(levels, 0, id(r))                                    # … which SetItem takes over
print("stored in the list:   ", more())
item = PyList_GetItem(levels, 0)
print("PyList_GetItem:       ", more(), "(borrowed)")
item = PyList_GetItemRef(levels, 0)
print("PyList_GetItemRef:    ", more(), "(new, must be given back)")
Py_DECREF(item)
print("after Py_DECREF:      ", more())
Py_DECREF(levels)                                                   # count 0: the list goes and lets go of its item
print("list freed:           ", more())

watch = weakref.ref(r)
Py_INCREF(id(r))                                                    # nobody will ever give this one back
del r
print("leak, still alive:    ", watch() is not None)
Py_DECREF(id(watch()))
print("given back, alive:    ", watch() is not None)
before = sys.getrefcount(None)
for _ in range(1000): Py_INCREF(id(None))
print("None is immortal:     ", sys.getrefcount(None) == before)`, out: `stored in the list:    1
PyList_GetItem:        1 (borrowed)
PyList_GetItemRef:     2 (new, must be given back)
after Py_DECREF:       1
list freed:            0
leak, still alive:     True
given back, alive:     False
None is immortal:      True
` },
  codes: [{ title: 'PYTHON', name: "mean_like_c.py", local: "calls the C API of this Python", src: `import sys
from ctypes import c_double, c_ssize_t, c_void_p, py_object, pythonapi as api

def declare(name, result, *arguments):
    f = getattr(api, name)
    f.restype, f.argtypes = result, arguments
    return f

Py_DECREF = declare("Py_DecRef", None, c_void_p)
PySequence_Tuple = declare("PySequence_Tuple", c_void_p, py_object)              # new
PyTuple_Size = declare("PyTuple_Size", c_ssize_t, c_void_p)
PyTuple_GetItem = declare("PyTuple_GetItem", c_void_p, c_void_p, c_ssize_t)      # borrowed
PyFloat_AsDouble = declare("PyFloat_AsDouble", c_double, c_void_p)
live = 0

def tide_mean(arg):
    """Line by line what tide.c does. pythonapi raises as soon as the C function has set an exception."""
    global live
    seq = PySequence_Tuple(arg)                                     # a copy that nobody else can change
    live += 1
    try:                                                            # in C: goto done
        n = PyTuple_Size(seq)
        if n == 0: raise ValueError("no readings")
        values = (c_double * n)()
        for i in range(n):
            values[i] = PyFloat_AsDouble(PyTuple_GetItem(seq, i))
        return sum(values) / n                                      # in C: without the GIL
    finally:
        Py_DECREF(seq)                                              # done: one place for all paths
        live -= 1

class Sly:
    def __float__(self):
        levels.clear()                                              # foreign code runs in the middle
        return 1.0

for data in ([4.25, 1.5, 0.25], range(5), [], [1.0, "x"], 7):
    try: print(f"{str(data):18} {tide_mean(data)}")
    except (TypeError, ValueError) as e: print(f"{str(data):18} {type(e).__name__}: {e}")
levels = [3.0, Sly(), 5.0]
print("a list that clears itself:", tide_mean(levels), levels)

class Level(float): pass
x = Level(2.5)
before = sys.getrefcount(x)
for _ in range(1000):
    tide_mean([x])
    try: tide_mean([x, "bad"])
    except TypeError: pass
print("leaked per 1,000 calls:", sys.getrefcount(x) - before, " open tuples:", live)`, out: `[4.25, 1.5, 0.25]  2.0
range(0, 5)        2.0
[]                 ValueError: no readings
[1.0, 'x']         TypeError: must be real number, not str
7                  TypeError: 'int' object is not iterable
a list that clears itself: 3.0 []
leaked per 1,000 calls: 0  open tuples: 0
` }, { title: 'PYTHON', name: "which_wheel.py", src: `def fits(tag, version, free_threaded=False):
    """Would this wheel run? tag: 'cp312-abi3' as in the file name; version: (3, 14)."""
    python, abi = tag.split("-")
    built_for = (int(python[2]), int(python[3:]))
    kinds = abi.split(".")
    if "abi3t" in kinds and version >= (3, 15) and built_for <= version: return True     # both kinds of build
    if free_threaded: return abi == f"{python}t" and built_for == version
    return "abi3" in kinds and built_for <= version or abi == python and built_for == version

pythons = [((3, 12), False), ((3, 13), False), ((3, 14), False), ((3, 14), True), ((3, 15), False), ((3, 15), True)]
print(f"{'':18}", *(f"{a}.{b}{'t' if t else ' '}" for (a, b), t in pythons))
for tag in ("cp314-cp314", "cp314-cp314t", "cp312-abi3", "cp315-abi3.abi3t"):
    print(f"{tag:18}", *("  yes" if fits(tag, *p) else "    -" for p in pythons))

versions, platforms = 5, 6
print("wheels per release:", versions * platforms, "or with abi3:", platforms)`, out: `                   3.12  3.13  3.14  3.14t 3.15  3.15t
cp314-cp314            -     -   yes     -     -     -
cp314-cp314t           -     -     -   yes     -     -
cp312-abi3           yes   yes   yes     -   yes     -
cp315-abi3.abi3t       -     -     -     -   yes   yes
wheels per release: 30 or with abi3: 6
` }, { title: 'C', name: "tide.c", src: `#define PY_SSIZE_T_CLEAN
#include <Python.h>

/* Pure C: knows nothing of Python, can be tested alone and may run without the GIL */
static double mean_of(const double *v, Py_ssize_t n) {
    double sum = 0.0;
    for (Py_ssize_t i = 0; i < n; i++) sum += v[i];
    return sum / (double)n;
}

static PyObject *tide_mean(PyObject *module, PyObject *arg) {       /* arg is borrowed */
    PyObject *result = NULL;
    double *values = NULL;
    double mean;
    PyObject *seq = PySequence_Tuple(arg);                          /* new: a copy nobody can change */
    if (seq == NULL) return NULL;                                   /* TypeError is already set */
    Py_ssize_t n = PyTuple_Size(seq);
    if (n == 0) { PyErr_SetString(PyExc_ValueError, "no readings"); goto done; }
    values = PyMem_Malloc(n * sizeof(double));
    if (values == NULL) { PyErr_NoMemory(); goto done; }
    for (Py_ssize_t i = 0; i < n; i++) {
        values[i] = PyFloat_AsDouble(PyTuple_GetItem(seq, i));      /* item borrowed, the tuple holds it */
        if (values[i] == -1.0 && PyErr_Occurred()) goto done;
    }
    Py_BEGIN_ALLOW_THREADS                                          /* from here no Python object */
    mean = mean_of(values, n);
    Py_END_ALLOW_THREADS
    result = PyFloat_FromDouble(mean);                              /* new, goes to the caller */
done:
    PyMem_Free(values);                                             /* may be NULL */
    Py_DECREF(seq);
    return result;
}

static PyMethodDef tide_methods[] = {
    {"mean", tide_mean, METH_O, PyDoc_STR("mean(levels) -> float")},
    {NULL, NULL, 0, NULL}
};

static int tide_exec(PyObject *module) {                            /* runs once per import */
    return PyModule_AddIntConstant(module, "MAX_STATIONS", 64);     /* 0, or -1 with an exception */
}

static PyModuleDef_Slot tide_slots[] = {
    {Py_mod_exec, tide_exec},
#if PY_VERSION_HEX >= 0x030C0000
    {Py_mod_multiple_interpreters, Py_MOD_PER_INTERPRETER_GIL_SUPPORTED},
#endif
#if PY_VERSION_HEX >= 0x030D0000
    {Py_mod_gil, Py_MOD_GIL_NOT_USED},
#endif
    {0, NULL}
};

static struct PyModuleDef tide_module = {
    PyModuleDef_HEAD_INIT, .m_name = "tide", .m_doc = PyDoc_STR("Tide levels."),
    .m_size = 0, .m_methods = tide_methods, .m_slots = tide_slots
};

PyMODINIT_FUNC PyInit_tide(void) { return PyModuleDef_Init(&tide_module); }` }, { title: 'C', name: "tide_315.c", src: `/* The same definition for Python 3.15 and later: no PyModuleDef, only slots (PEP 793) */
PyABIInfo_VAR(abi_info);

static PySlot tide_slots[] = {
    PySlot_STATIC_DATA(Py_mod_abi, &abi_info),                      /* checked at import: does the build fit? */
    PySlot_STATIC_DATA(Py_mod_name, "tide"),
    PySlot_STATIC_DATA(Py_mod_methods, tide_methods),
    PySlot_FUNC(Py_mod_exec, tide_exec),
    PySlot_DATA(Py_mod_gil, Py_MOD_GIL_NOT_USED),
    PySlot_END
};

PyMODEXPORT_FUNC PyModExport_tide(void) { return tide_slots; }` }, { title: 'TOML', name: "pyproject.toml", src: `[build-system]
requires = ["setuptools>=77"]
build-backend = "setuptools.build_meta"

[project]
name = "tide"
version = "1.0"
requires-python = ">=3.12"

[[tool.setuptools.ext-modules]]
name = "tide"
sources = ["tide.c"]
define-macros = [["Py_LIMITED_API", "0x030c0000"]]
py-limited-api = true

[tool.distutils.bdist_wheel]
py-limited-api = "cp312"        # the wheel gets the name …-cp312-abi3-…

[tool.cibuildwheel]
build = "cp312-*"               # one build per platform is enough
test-command = "python -c \\"import tide; assert tide.mean([1, 3]) == 2\\""` }],
  quiz: [["`PyList_GetItem` returns a borrowed reference. What do you do when you only read it?",["Call Py_DECREF","Nothing","Call free()"],1,"It belongs to the list. If foreign code can run in between, take a reference of your own."],["Your function has to report an error. What does it return?",["NULL, after setting an exception","Py_None","-1 without anything else"],0,"NULL without an exception becomes a SystemError."],["What is forbidden between Py_BEGIN_ALLOW_THREADS and Py_END_ALLOW_THREADS?",["Loops","malloc","Touching any Python object"],2,"Without the GIL another thread may be changing it. That includes reference counts."]],
  cheat: ["Wrapper: `static PyObject *f(PyObject *module, PyObject *arg)`: unpack, calculate, pack.","Error: `PyErr_SetString(PyExc_ValueError, \"…\"); goto done;` … `return NULL`.","New → `Py_DECREF` once. Borrowed → look, or `Py_INCREF`. Stolen (`PyList_SetItem`) → no longer yours.","`-1` can be a value: `if (x == -1.0 && PyErr_Occurred())`.","Foreign code (`__float__`, `__del__`) may change the list: `PyList_GetItemRef` (3.13) or `PySequence_Tuple`.","`Py_BEGIN_ALLOW_THREADS … Py_END_ALLOW_THREADS` around pure C only.","Slots: `Py_mod_exec`, `Py_mod_gil: Py_MOD_GIL_NOT_USED`, state in the module instead of `static`.","`Py_LIMITED_API` → `abi3` wheel for all later versions; `abi3t` for free-threaded builds since 3.15."],
}),
/* == end c-extension == */
/* == cython == */
'cython': lesson({
  min: 34,
  learn: ["Say what Cython does between your file and the finished module","Give a loop C types and know what you lose by it","Tell def, cdef and cpdef apart","Read arrays without copying through typed memoryviews","Find the slow lines in the annotated output","Release the GIL, build a wheel, and wrap an existing C library"],
  met: ["Input", "Operation", "Result"],
  boxes: [["src","tide.pyx","code","Python with types"],["cy","Cython","gear","translates to C"],["c","tide.c","doc","thousands of lines"],["mod","The module","bolt","import tide"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Smoothing the waves", h: "Which code is worth a translation?", 
      p: ["The curve of the tide gauge trembles, because every wave moves the water. So the office calculates a **moving average**: for each of a million levels the mean of the 60 values around it. NumPy has tricks for this simple case, but the real rule has exceptions: faulty values are skipped, and after a jump the average starts anew. That is a loop with `if` in it, and in Python it takes many seconds.",
          "Writing it by hand in C means 60 lines of wrapper, as in the last lesson. **Cython** lets you keep the loop. You write it as in Python, add types to the variables, and a translator makes C out of it, with all reference counts and error checks. scikit-learn, pandas, SciPy and lxml contain hundreds of thousands of lines of it. In this lesson the Cython files are only shown, because Cython and a compiler are not installed here. The programs beside them show the same rules in plain Python."],
      c: ["key","Cython is for loops that no library offers: Python syntax, C types, C speed."], on: ["src"], o: {"mem":{"l":"Smoothing the waves","c":["a loop with 60 million steps and an if","typed and compiled","milliseconds instead of many seconds"],"hl":[2]}},
      f: [["src","mem","good","typed and compiled"]], note: "tide.pyx → tide.c → tide.cp314-win_amd64.pyd", m: ["a loop with 60 million steps and an if","typed and compiled","milliseconds instead of many seconds"] },
    { tag: "THEORY", n: "What it does", h: "What happens to your file?", 
      p: ["Cython is a **compiler from Python to C**. It reads `tide.pyx`, or an ordinary `.py` file, and writes `tide.c`, which can easily have 8,000 lines. In it stand exactly the calls that you know from the last lesson: `PyNumber_Add`, `Py_DECREF`, `if (!tmp) goto error`. A normal C compiler turns this into an extension module. At run time Cython is not needed any more, only the finished file.",
          "Without types the module works like before and is only a little faster, often 20 to 50 per cent. The interpreter loop is gone, but `a + b` must still find out what a and b are, since they could be texts. Only if Cython **knows** that both are C doubles does it write `a + b` in C, a single machine instruction. The gain does not come from compiling, it comes from the types. That is why you type the inner loop and leave the rest alone."],
      c: ["key","Compiling alone brings little. Types bring the factor of 50 to 100, since then no object is needed."], on: ["cy"], o: {"mem":{"l":"What it does","c":["a + b, untyped, then as double","PyNumber_Add(a, b), then a + b","a function call, then one instruction"],"hl":[2]}},
      f: [["cy","mem","good","PyNumber_Add(a, b), then a + b"]], note: "cythonize -i -a tide.pyx", m: ["a + b, untyped, then as double","PyNumber_Add(a, b), then a + b","a function call, then one instruction"] },
    { tag: "CONCEPT", n: "Types", h: "How do you tell Cython the types?", 
      p: ["Inside a function `cdef` declares C variables: `cdef double total = 0`, `cdef Py_ssize_t i`. For parameters the type stands in front of the name: `def mean(double[:] v)`. The usual ones are `double`, `int`, `long long`, `bint` for true and false, and `Py_ssize_t` for every index, since it is as wide as a list can be long. A loop `for i in range(n)` with a typed `i` becomes a real C `for` loop.",
          "At the border Cython converts: if the caller passes an int for a `double`, it becomes 7.0, and for the text \"x\" there is a `TypeError`, before your loop starts. Python objects can be typed as well: `cdef list rows` or `cdef dict cache` allow quicker access. A variable that you forget remains a Python object. The result is still right, but each time it is used, the value is packed and unpacked, and the loop is slow. So look at all the variables of the loop."],
      c: ["key","Type every variable of the inner loop, the index as `Py_ssize_t`. One forgotten one slows it all down."], on: ["src"], o: {"mem":{"l":"Types","c":["for i in range(n)","i and n are Py_ssize_t","for (i = 0; i < n; i++)"],"hl":[2]}},
      f: [["src","mem","good","i and n are Py_ssize_t"]], note: "cdef Py_ssize_t i, n = v.shape[0]", m: ["for i in range(n)","i and n are Py_ssize_t","for (i = 0; i < n; i++)"] },
    { tag: "PROBLEM", n: "Numbers with an end", h: "What do C numbers do differently?", 
      p: ["A Python int grows as far as you like. A C `int` has 32 bits, and 2,147,483,647 + 1 is not an error but −2,147,483,648, or whatever the compiler makes of it. If you sum up millimetres in an `int`, the result is wrong after 2.1 billion, silently. Take `long long` or `double`, or switch on `overflowcheck` for tests. Conversion at the border is checked: a number that does not fit raises an `OverflowError`.",
          "With division Cython keeps to Python by default: `-7 // 2` is −4, and a division by zero raises an exception. In C it would be −3, and with zero the process dies. This politeness costs a check at each division, and `cdivision=True` switches it off. Then `%` with negative numbers has another sign as well. Finally, a `double` compares and rounds like a Python float, so here nothing changes."],
      c: ["warn","C ints overflow without a word. Use long long or double for sums, and `cdivision` only if you have checked the divisor."], bad: ["src"], o: {"mem":{"l":"Numbers with an end","c":["int total = 2147483647","total += 1","−2147483648, no error"],"hl":[2]}},
      f: [["src","mem","bad","total += 1"]], note: "# cython: overflowcheck=True   while testing", m: ["int total = 2147483647","total += 1","−2147483648, no error"] },
    { tag: "CONCEPT", n: "def, cdef, cpdef", h: "Which kind of function do you take?", 
      p: ["`def` makes a normal Python function: it can be imported, takes objects, returns an object. `cdef` makes a **C function**: arguments and result are C values, a call costs a nanosecond or two, and the compiler may even build it into the loop. In return nobody outside the module sees it. If your loop calls a helper a million times, this helper must be `cdef`, or each call packs and unpacks its values.",
          "`cpdef` creates both: a quick C function and a thin Python wrapper with the same name. This is handy, but it keeps a small cost, since for methods it must look whether a subclass has overridden it. So take `def` at the border, `cdef` inside, and `cpdef` only when both are needed. Classes exist as well: `cdef class Gauge` has its attributes as C fields in a struct, no `__dict__`, and typed access to `self.level` is as quick as in C."],
      c: ["key","`def` for callers from Python, `cdef` for helpers in the loop, `cpdef` only when you need both."], on: ["src"], o: {"mem":{"l":"def, cdef, cpdef","c":["a helper called a million times","def, then cdef","packing each time, then a direct C call"],"hl":[2]}},
      f: [["src","mem","good","def, then cdef"]], note: "cdef inline double weight(double d) noexcept nogil: return 1.0 / (1.0 + d)", m: ["a helper called a million times","def, then cdef","packing each time, then a direct C call"] },
    { tag: "CONCEPT", n: "Memoryviews", h: "How do you read an array without copying?", 
      p: ["`def smooth(double[:] v)` takes everything that offers its memory by the **buffer protocol**: NumPy arrays, `array.array`, `memoryview`. Nothing is copied. A typed memoryview is a small struct with the address of the first element, the length, and the **stride**, the distance in bytes to the next element. `v[i]` becomes `*(base + i * stride)`. Two dimensions are `double[:, :]`, and `v.shape[0]` is the length.",
          "If you write `double[::1]`, you promise that the values lie side by side. Then the stride is known, and the compiler can use SIMD instructions, which handle four doubles at once. A slice such as `a[::2]` is refused with a ValueError. The type has to fit exactly: an array of `float32` does not go into `double[:]`. And a view on data that must not be written is `const double[:]`; without `const` a read-only array is refused."],
      c: ["key","`double[:]` takes any buffer without copying. `double[::1]` promises contiguous memory and allows SIMD."], on: ["c"], o: {"mem":{"l":"Memoryviews","c":["a NumPy array with a million doubles","def smooth(const double[::1] v)","an address and a length, no copy"],"hl":[2]}},
      f: [["c","mem","good","def smooth(const double[::1] v)"]], note: "cdef double[::1] out = np.empty(n)", m: ["a NumPy array with a million doubles","def smooth(const double[::1] v)","an address and a length, no copy"] },
    { tag: "CONCEPT", n: "The safety net", h: "Which checks can you switch off?", 
      p: ["`v[i]` on a memoryview is still not pure C. Cython checks if i is inside, and if it is negative, it counts from the end, as Python does. These are two comparisons at each access. The directive `boundscheck(False)` removes the first, `wraparound(False)` the second. You put them as decorators on a single function, or as a comment at the beginning of the file for all. The compiler can then often vectorise the loop.",
          "What you switch off, you have to guarantee. With `boundscheck(False)` an index beyond the end reads foreign memory: no IndexError, but a wrong number or a crash. So first write with checks, test it, measure, and only then switch them off in the one function where it matters. Often it brings only 10 to 30 per cent. Tests should run with the checks on; many projects compile twice for this reason."],
      c: ["warn","boundscheck(False) turns an IndexError into reading foreign memory. Only after tests, only in the inner loop."], on: ["cy"], o: {"mem":{"l":"The safety net","c":["v[n] with one step too many","boundscheck(True), then False","IndexError, then some number or a crash"],"hl":[2]}},
      f: [["cy","mem","good","boundscheck(True), then False"]], note: "@cython.boundscheck(False)  @cython.wraparound(False)", m: ["v[n] with one step too many","boundscheck(True), then False","IndexError, then some number or a crash"] },
    { tag: "SOLUTION", n: "The yellow lines", h: "Where is it still slow?", 
      p: ["You need not guess. `cython -a tide.pyx` writes `tide.html`: your source text, each line with a background from white to dark yellow. **White** means pure C. **Yellow** means calls to the Python C API, the more the darker. Click on a line, and you see the C code made from it. The aim is not a white file but a white inner loop. The line `def …` is always yellow, since there the arguments are unpacked.",
          "Typical finds: a variable in the loop without a type; `x ** 2`, where `x * x` is simpler; `abs` or `sqrt` from Python instead of `from libc.math cimport sqrt`; a `list.append` per element; or a division with its check for zero. You change one thing, translate again and look at the colour. In a Jupyter notebook it is even quicker: `%load_ext cython` and a cell with `%%cython -a`. And measure in the end, because yellow outside the loop costs nothing."],
      c: ["key","`cython -a`: white is C, yellow is Python. Make the inner loop white and ignore the rest."], on: ["c"], o: {"mem":{"l":"The yellow lines","c":["total += sqrt(v[i]) is dark yellow","from libc.math cimport sqrt","white, no Python call any more"],"hl":[2]}},
      f: [["c","mem","good","from libc.math cimport sqrt"]], note: "cython -a tide.pyx  →  tide.html", m: ["total += sqrt(v[i]) is dark yellow","from libc.math cimport sqrt","white, no Python call any more"] },
    { tag: "CONCEPT", n: "Pure Python mode", h: "Can the file stay normal Python?", 
      p: ["A `.pyx` file is not Python: no debugger, no linter, no type checker understands `cdef`. So there is a second way of writing, the **pure Python mode**. You write a `.py` file, `import cython`, and give the types as annotations: `i: cython.Py_ssize_t`, `v: cython.double[:]`, and `@cython.cfunc` instead of `cdef`. It can be translated just as well, and the C code is the same.",
          "The charm: the same file also runs **without** translation, only slowly. You can debug it, test it with coverage, and a colleague without a compiler can work with it. `cython.compiled` says which of the two is running. For this the package `cython` must be installed, as it brings a module with harmless stand-ins. Careful: uncompiled, `cython.int` does not overflow, so test the compiled module too. For new code this style is a good choice."],
      c: ["key","The same `.py` file: compiled it is fast, uncompiled you can debug it. Test both."], on: ["src"], o: {"mem":{"l":"Pure Python mode","c":["total: cython.double = 0","Python ignores it, Cython uses it","one source, two ways to run"],"hl":[2]}},
      f: [["src","mem","good","Python ignores it, Cython uses it"]], note: "if cython.compiled: print(\"fast\")", m: ["total: cython.double = 0","Python ignores it, Cython uses it","one source, two ways to run"] },
    { tag: "CONCEPT", n: "Errors", h: "How does an exception leave a C function?", 
      p: ["A `def` function returns an object, and NULL means an error. But a `cdef double level()` returns a number, so where does the exception go? Since Cython 3 it is passed on **by default**: the function returns a special value, −1, and the caller then asks if an exception is set. You may write it out: `except? -1.0`. For functions without a result, `void`, the caller must ask after **every** call, and without the GIL this is expensive.",
          "If a function certainly raises nothing, write `noexcept`: then the question is left out. If something is raised nevertheless, it is only printed and swallowed. In Cython 0.29 this was the default, and old code relied on it, so a loop can become slower when moving to Cython 3, until somebody adds `noexcept`. The annotated output shows such places in yellow. Functions that you hand to a C library as callbacks usually need `noexcept` as well."],
      c: ["key","Since Cython 3, exceptions leave cdef functions by themselves. `noexcept` for small helpers that raise nothing."], on: ["cy"], o: {"mem":{"l":"Errors","c":["cdef double weight(d) in the loop","asks for exceptions, then noexcept","the question at each call is gone"],"hl":[2]}},
      f: [["cy","mem","good","asks for exceptions, then noexcept"]], note: "cdef double f(double x) except? -1.0:   ·   cdef double g(double x) noexcept nogil:", m: ["cdef double weight(d) in the loop","asks for exceptions, then noexcept","the question at each call is gone"] },
    { tag: "CONCEPT", n: "Without the GIL", h: "How do you use all the cores?", 
      p: ["If the inner loop is white, it touches no Python object, so it can release the GIL: `with nogil:` in front of the block. Cython **checks** this while translating. If a Python operation stands in it, you get an error message instead of a crash, a great advantage over C. Functions that are called there must be marked `nogil`. Now several Python threads can smooth several curves at once.",
          "For one large loop there is `prange` from `cython.parallel`: `for i in prange(n, nogil=True)` spreads the steps over all cores with OpenMP. The compiler needs a switch for it, `-fopenmp` or `/openmp`. Sums such as `total += v[i]` are recognised as a reduction. For free-threaded Python a module has to declare itself: `# cython: freethreading_compatible=True`, since Cython 3.1. You are still responsible for your global variables."],
      c: ["key","`with nogil` is checked by Cython. `prange` spreads a loop over the cores, with OpenMP."], on: ["mod"], o: {"mem":{"l":"Without the GIL","c":["a white loop over 60 million steps","prange(n, nogil=True) on 8 cores","about a sixth of the time"],"hl":[2]}},
      f: [["mod","mem","good","prange(n, nogil=True) on 8 cores"]], note: "for i in prange(n, nogil=True, schedule=\"static\"):", m: ["a white loop over 60 million steps","prange(n, nogil=True) on 8 cores","about a sixth of the time"] },
    { tag: "BRIDGE", n: "Building and wrapping", h: "How does it get into a package?", 
      p: ["In `pyproject.toml` Cython stands under the build requirements, and a short `setup.py` calls `cythonize([\"src/tide.pyx\"])`; meson-python and scikit-build-core know Cython as well. While trying things out, `cythonize -i tide.pyx` puts the module next to the source. Publish wheels, built by cibuildwheel, so that users need neither Cython nor a compiler. Put the generated C file into no repository.",
          "Cython is also good glue for a **C library**. `cdef extern from \"tide.h\":` repeats the declarations that you need, and then you call them like Cython functions, with the header checked by the compiler. A `cdef class` holds the handle, opens it in `__cinit__` and closes it in `__dealloc__`, which runs even after an exception. That is safer and quicker than ctypes. For C++ it works too, but pybind11 or nanobind are more comfortable there."],
      c: ["key","cythonize in the build, wheels for the users. `cdef extern from` wraps C libraries, checked by the compiler."], on: ["mod"], o: {"mem":{"l":"Building and wrapping","c":["tide.h with its functions","cdef extern from \"tide.h\"","a class Gauge without ctypes declarations"],"hl":[2]}},
      f: [["mod","mem","good","cdef extern from \"tide.h\""]], note: "cdef extern from \"tide.h\":  int tide_read(int handle, reading *out)", m: ["tide.h with its functions","cdef extern from \"tide.h\"","a class Gauge without ctypes declarations"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["First measure, then translate only the function that takes the time. Type all variables of the inner loop, take arrays as memoryviews, make helpers `cdef … noexcept nogil`. Look at `cython -a` until the loop is white. Then, if it still matters, switch off the bounds check, release the GIL and use `prange`. Watch out for ints that overflow. Keep a plain Python version for tests that compares both results.",
          "Do not use it if NumPy already has the operation, or if the time goes into waiting for the network or a database. And try Numba first when the function works only on numbers and arrays: one decorator instead of a build. Cython is strong when the module has to be delivered, when Python objects are mixed in, or when a C library must be wrapped. Its weakness: like in C, a wrong index with checks off reads foreign memory. A language that forbids this comes next: Rust."],
      c: ["key","Measure, type the loop, make it white, then remove checks. And keep a Python version for comparison."], on: ["src"], o: {"mem":{"l":"The rules","c":["a loop over a million levels","types, memoryview, white loop, nogil","as fast as C, and it still looks like Python"],"hl":[2]}},
      f: [["src","mem","good","types, memoryview, white loop, nogil"]], note: "measure → type → cython -a → directives → nogil", m: ["a loop over a million levels","types, memoryview, white loop, nogil","as fast as C, and it still looks like Python"],
      table: [["You see","You do"],["yellow line in the loop","find the variable without a type"],["helper called in the loop","cdef inline … noexcept nogil"],["sum in an int","long long or double"],["array from the caller","const double[::1]"],["file must stay normal Python","pure Python mode"]] },
  ],
  code: { title: 'PYTHON', name: "pure_mode.py", src: `import sys, types

# Cython is not installed here, so this is a small stand-in for the module that it brings along.
# Uncompiled, the real one does the same: the types are there, and do nothing.
class Type:
    def __getitem__(self, _): return self                          # cython.double[:]

shadow = types.ModuleType("cython")
shadow.compiled = False
shadow.double = shadow.int = shadow.Py_ssize_t = Type()
shadow.cfunc = lambda f: f
shadow.boundscheck = shadow.wraparound = lambda on: lambda f: f
before = sys.modules.get("cython")
sys.modules["cython"] = shadow

import cython                                                      # from here on: a normal pure mode file

@cython.cfunc
def usable(level: cython.double) -> cython.int:
    return -2.0 < level < 12.0                                     # the gauge cannot deliver anything else

@cython.boundscheck(False)
@cython.wraparound(False)
def smooth(v: cython.double[:], out: cython.double[:], width: cython.Py_ssize_t):
    n: cython.Py_ssize_t = len(v)
    i: cython.Py_ssize_t
    total: cython.double = 0.0
    count: cython.Py_ssize_t = 0
    for i in range(n):
        if usable(v[i]): total += v[i]; count += 1
        if i >= width and usable(v[i - width]): total -= v[i - width]; count -= 1
        out[i] = total / count if count else 0.0

from array import array
levels = array("d", [4.0, 4.5, 99.0, 5.0, 4.5, 4.0])               # 99.0 is a fault
result = array("d", bytes(8 * len(levels)))
smooth(levels, result, 3)
print("compiled:", cython.compiled)
print([round(x, 3) for x in result])
if before is None: del sys.modules["cython"]
else: sys.modules["cython"] = before`, out: `compiled: False
[4.0, 4.25, 4.25, 4.75, 4.75, 4.5]
` },
  codes: [{ title: 'PYTHON', name: "views.py", src: `from array import array

levels = array("d", [4.0, 4.5, 5.0, 4.5, 4.0, 3.5])
view = memoryview(levels)                                          # what double[:] receives: no copy
print("format", view.format, " shape", view.shape, " strides", view.strides, " contiguous", view.c_contiguous)

every_second = view[::2]
print("slice: ", every_second.tolist(), " strides", every_second.strides, " contiguous", every_second.c_contiguous)
every_second[0] = 9.0                                              # writes into the original
print("levels:", levels.tolist())

table = view.cast("B").cast("d", (2, 3))                           # the same memory as 2 rows with 3 columns
print("table: ", table.tolist(), " strides", table.strides, " element [1, 2]:", table[1, 2])

def takes_double_view(buffer, contiguous=False, const=False):
    """The questions that Cython asks when a function with double[:] or double[::1] is called."""
    v = memoryview(buffer)
    if v.format != "d": return f"ValueError: expected 'd', got '{v.format}'"
    if v.readonly and not const: return "BufferError or ValueError: read-only"
    if contiguous and not v.c_contiguous: return "ValueError: not contiguous"
    return "accepted"

print("double[:]    float32:   ", takes_double_view(array("f", [1.0])))
print("double[::1]  slice:     ", takes_double_view(every_second, contiguous=True))
print("double[:]    slice:     ", takes_double_view(every_second))
print("double[:]    read-only: ", takes_double_view(view.toreadonly()))
print("const double[:]:        ", takes_double_view(view.toreadonly(), const=True))`, out: `format d  shape (6,)  strides (8,)  contiguous True
slice:  [4.0, 5.0, 4.0]  strides (16,)  contiguous False
levels: [9.0, 4.5, 5.0, 4.5, 4.0, 3.5]
table:  [[9.0, 4.5, 5.0], [4.5, 4.0, 3.5]]  strides (24, 8)  element [1, 2]: 3.5
double[:]    float32:    ValueError: expected 'd', got 'f'
double[::1]  slice:      ValueError: not contiguous
double[:]    slice:      accepted
double[:]    read-only:  BufferError or ValueError: read-only
const double[:]:         accepted
` }, { title: 'PYTHON', name: "c_numbers.py", src: `from ctypes import c_int32
from math import trunc

def c_int(n): return c_int32(n).value                              # what usually remains of an overflow in C

total = 2_147_483_000
for millimetres in (300, 300, 300):
    print(f"Python {total + millimetres:>13,}   C int {c_int(total + millimetres):>14,}")
    total = total + millimetres

def c_div(a, b): return trunc(a / b)                               # C cuts towards zero
def c_mod(a, b): return a - b * c_div(a, b)
print("       Python     C (cdivision=True)")
for a, b in ((7, 2), (-7, 2), (7, -2)):
    print(f"{a:>2} // {b:>2} {a // b:>3}  % {a % b:>2}   {c_div(a, b):>3}  % {c_mod(a, b):>2}")

def checked(n):
    """At the border between Python and C Cython does check."""
    if not -2**31 <= n < 2**31: raise OverflowError("value too large to convert to int")
    return n
try: checked(3_000_000_000)
except OverflowError as e: print("OverflowError:", e)`, out: `Python 2,147,483,300   C int  2,147,483,300
Python 2,147,483,600   C int  2,147,483,600
Python 2,147,483,900   C int -2,147,483,396
       Python     C (cdivision=True)
 7 //  2   3  %  1     3  %  1
-7 //  2  -4  %  1    -3  % -1
 7 // -2  -4  % -1    -3  %  1
OverflowError: value too large to convert to int
` }, { title: 'CYTHON', name: "tide.pyx", src: `# cython: language_level=3, boundscheck=False, wraparound=False
import numpy as np
from cython.parallel import prange

cdef inline bint usable(double level) noexcept nogil:
    return -2.0 < level < 12.0

def smooth(const double[::1] v, Py_ssize_t width):
    """Moving average of the last \`width\` levels, faulty ones are skipped."""
    if width < 1: raise ValueError("width must be at least 1")      # checks where Python is still near
    cdef Py_ssize_t i, count = 0, n = v.shape[0]
    cdef double total = 0
    result = np.empty(n)
    cdef double[::1] out = result                                   # a view of the array that we return
    with nogil:                                                     # Cython checks: no Python in here
        for i in range(n):
            if usable(v[i]):
                total += v[i]; count += 1
            if i >= width and usable(v[i - width]):
                total -= v[i - width]; count -= 1
            out[i] = total / count if count else 0.0
    return result

def energy(const double[::1] v):
    cdef Py_ssize_t i
    cdef double total = 0
    for i in prange(v.shape[0], nogil=True):                        # all cores, needs OpenMP
        total += v[i] * v[i]                                        # recognised as a reduction
    return total

# ---- the C library of the first lesson, wrapped ----
from libc.stdint cimport uint8_t, uint16_t
cdef extern from "tide.h":
    ctypedef struct reading:
        uint8_t ok
        double level
        uint16_t station
    int tide_open(const char *port)
    int tide_read(int handle, reading *out)
    void tide_close(int handle)

cdef class Gauge:
    cdef int _h                                                     # a C field, invisible from Python
    def __cinit__(self, str port):
        self._h = tide_open(port.encode())
        if self._h < 0: raise OSError(f"cannot open {port}")
    def __dealloc__(self):
        if self._h >= 0: tide_close(self._h)
    @property
    def level(self):
        cdef reading r
        if tide_read(self._h, &r) != 0: raise OSError("no answer")
        return r.level` }, { title: 'PYTHON', name: "setup.py", norun: true, src: `# pyproject.toml:  [build-system]
#                  requires = ["setuptools>=77", "cython>=3.1", "numpy>=2"]
import sys
from setuptools import Extension, setup
from Cython.Build import cythonize

openmp = ["/openmp"] if sys.platform == "win32" else ["-fopenmp"]
setup(ext_modules=cythonize(
    [Extension("tide", ["src/tide.pyx"], libraries=["tide"], extra_compile_args=openmp,
               extra_link_args=[] if sys.platform == "win32" else openmp)],
    annotate=True,                                                  # writes tide.html with the yellow lines
    compiler_directives={"freethreading_compatible": True},         # since Cython 3.1
))` }],
  quiz: [["You compile a Python file with Cython without adding types. What do you gain?",["A factor of 100","A little, since every operation still works on objects","Nothing at all, it does not compile"],1,"The interpreter loop is gone, but a + b still asks for the types."],["What does a dark yellow line in tide.html mean?",["A syntax error","Pure C","Many calls to the Python C API"],2,"In the inner loop you want white."],["A helper is called a million times in your loop. How do you define it?",["cdef … noexcept nogil","def","As a method of a Python class"],0,"Arguments and result remain C values, and nobody asks for exceptions."]],
  cheat: ["Try it: `cythonize -i -a tide.pyx`, or `%%cython -a` in a notebook.","Types: `cdef Py_ssize_t i`, `cdef double total = 0`; a loop with a typed index becomes C.","`def` for Python, `cdef inline … noexcept nogil` for helpers in the loop, `cpdef` for both.","Arrays: `const double[::1] v` (contiguous), `double[:]` (any stride), `v.shape[0]`.","C ints overflow silently: `long long`, `double`, or `overflowcheck=True` in tests.","`boundscheck(False)`, `wraparound(False)`, `cdivision(True)`: only after tests, only where it matters.","`with nogil:` is checked while translating; `prange(n, nogil=True)` uses all cores.","Pure mode: `import cython`, `i: cython.Py_ssize_t`, `@cython.cfunc` in a normal `.py` file."],
}),
/* == end cython == */
/* == numba-mypyc == */
'numba-mypyc': lesson({
  min: 34,
  learn: ["Compile a numeric function with one decorator","Explain why the first call is slow and each argument type gets its own version","Name what Numba cannot do and what it does differently from Python","Use several cores and avoid the traps of fastmath","Compile a typed module with mypyc","Choose among all the ways of this module"],
  met: ["Input", "Operation", "Result"],
  boxes: [["fn","The function","code","loops over numbers"],["nb","Numba","bolt","compiles while running"],["my","mypyc","doc","compiles before, from type hints"],["mc","Machine code","chip","one version per type"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Ten small functions", h: "What if a project in Rust is too much?", 
      p: ["Beside the smoothing the harbour office has ten small calculations: the energy of the waves, the time above a mark, the largest rise within an hour. Each is a loop of eight lines over a million levels, and every week a scientist changes one of them. A build with a compiler, wheels and CI for each change is out of the question, and in plain Python every run takes seconds to minutes.",
          "For this there are two compilers that need nothing but your Python file. **Numba** compiles a single function while the program runs: you write `@njit` above it. **mypyc** compiles a whole module before it is delivered, and takes the types from the ordinary type hints. Numba is made for numbers and arrays, mypyc for ordinary programs with classes, texts and dicts. At the end of this lesson stands the comparison of all the ways that you have seen in this module."],
      c: ["key","Numba: one decorator, compiled at the first call, for numbers. mypyc: type hints, compiled before, for ordinary code."], on: ["fn"], o: {"mem":{"l":"Ten small functions","c":["a loop of eight lines, changed every week","@njit above it","machine code, without a build"],"hl":[2]}},
      f: [["fn","mem","good","@njit above it"]], note: "from numba import njit", m: ["a loop of eight lines, changed every week","@njit above it","machine code, without a build"] },
    { tag: "CONCEPT", n: "One decorator", h: "What does @njit change?", 
      p: ["`@njit` replaces your function by an object that looks the same from outside. At the first call it looks at the arguments: an array of `float64` with one dimension, and an `int64`. For exactly these types it creates machine code and runs it. From the second call on the machine code runs directly. A loop over a million levels, which takes a second or more in Python, now takes a few milliseconds, as quick as C.",
          "The name stands for “no Python”: no Python object occurs inside, so there is no reference count, no type check, and the GIL could be released. If Numba cannot manage without objects, it reports an error. In old versions `@jit` alone fell back to a slow “object mode” silently; since 0.59 `@jit` means the same as `@njit`. The original function is still there as `smooth.py_func`, and with it you can test and debug as usual."],
      c: ["key","`@njit` compiles for the types of the first call. `f.py_func` is the original for tests."], on: ["nb"], o: {"mem":{"l":"One decorator","c":["smooth(array of float64, 60)","compiled for (float64[:], int64)","the same numbers, about 100 times faster"],"hl":[2]}},
      f: [["nb","mem","good","compiled for (float64[:], int64)"]], note: "smooth.signatures   # the versions that exist", m: ["smooth(array of float64, 60)","compiled for (float64[:], int64)","the same numbers, about 100 times faster"] },
    { tag: "THEORY", n: "What happens inside", h: "How does Python become machine code at run time?", 
      p: ["Numba reads the **bytecode** of the function, not the text. From it, it builds a diagram of the operations. Then comes the step on which everything depends, **type inference**: from the types of the arguments it follows that `v[i]` is a float64, so `total` is one too, and so on to the return value. If the type of each variable is known, the operations are translated to the intermediate language of **LLVM**, the same tool that clang and Rust use for optimising.",
          "LLVM unrolls loops, uses SIMD instructions and writes machine code into memory. That takes some tenths of a second to several seconds, for every combination of types anew: if you call `smooth` later with `float32`, a second version is created. This is why the decorator is called a *just-in-time* compiler. The JIT of CPython itself is something else: it takes any code, but translates small pieces and gains per cents, not a factor of 100."],
      c: ["key","Bytecode → types of all variables → LLVM → machine code. One version for each combination of argument types."], on: ["nb"], o: {"mem":{"l":"What happens inside","c":["smooth(float64[:], int64), then with float32[:]","types inferred anew","two versions, compiled twice"],"hl":[2]}},
      f: [["nb","mem","good","types inferred anew"]], note: "bytecode → type inference → LLVM IR → machine code", m: ["smooth(float64[:], int64), then with float32[:]","types inferred anew","two versions, compiled twice"] },
    { tag: "PROBLEM", n: "The first call", h: "Why does the request take four seconds?", 
      p: ["A web service starts, the first request calls `smooth`, and the user waits four seconds: Numba is compiling. The import of Numba itself takes about a second, too. In a notebook nobody minds; in a command-line tool that runs for half a second it makes everything slower. And whoever measures “Numba against Python” with one call measures the compiler. So call it once before measuring.",
          "There are three remedies. `@njit(cache=True)` stores the machine code in `__pycache__`, and the next process loads it, as long as file, types and processor are the same. With a signature, `@njit(\"float64[:](float64[::1], int64)\")`, it is compiled at import and not at the first request. Or you warm it up: at the start of the server you call each function once with a tiny array **of the same types**. A cache does not notice when another function changes that your function calls from a different file."],
      c: ["warn","The first call contains the compiler. Warm up at the start, use `cache=True`, and never measure the first call."], bad: ["nb"], o: {"mem":{"l":"The first call","c":["first call 4 s, second 8 ms","cache=True, warm-up at start","the first request is quick as well"],"hl":[2]}},
      f: [["nb","mem","bad","cache=True, warm-up at start"]], note: "@njit(cache=True)", m: ["first call 4 s, second 8 ms","cache=True, warm-up at start","the first request is quick as well"] },
    { tag: "CONCEPT", n: "Write loops", h: "How should code for Numba look?", 
      p: ["With NumPy you have learned to avoid loops. With Numba you may write them again: a loop with `if` is translated like in C. Often it is even **quicker than NumPy**, because `np.sum((a - b) ** 2)` creates two temporary arrays with a million values each, while the loop adds up in one pass without any memory. NumPy functions work in it as well, several hundred of them, but the plain loop is the home ground.",
          "Create the result array outside the loop with `np.empty(n)`, and let the types stay stable: `total = 0.0` and not `0`, if you add floats. Split large functions into several small ones with `@njit`; they call each other directly, without going through Python. Whatever deals with files, dates, texts and dicts stays outside. The pattern is like in C: a Python function prepares the arrays, a compiled one calculates, and Python takes over the result."],
      c: ["key","Plain loops over arrays, stable types, result array created before. Preparation stays in Python."], on: ["fn"], o: {"mem":{"l":"Write loops","c":["np.sum((a - b) ** 2)","one loop: d = a[i] - b[i]; total += d * d","no temporary arrays"],"hl":[2]}},
      f: [["fn","mem","good","one loop: d = a[i] - b[i]; total += d * d"]], note: "total = 0.0; for i in range(len(a)): total += (a[i] - b[i]) ** 2", m: ["np.sum((a - b) ** 2)","one loop: d = a[i] - b[i]; total += d * d","no temporary arrays"] },
    { tag: "PROBLEM", n: "It refuses", h: "What does Numba not understand?", 
      p: ["Numba knows numbers, tuples, NumPy arrays and a part of the standard library. A normal dict, a list with mixed content, your own classes, pandas tables, `open`, `datetime` and most packages it does not know. Then comes a `TypingError` with 30 lines, of which the important one says for example `non-precise type pyobject`: here an ordinary Python object came in. For a pandas column pass `df[\"level\"].to_numpy()`.",
          "The second frequent cause: a variable has two types. `x = None` first and a float later, or in one branch a number and in another a text: `Can’t unify`. In Python this is allowed, in machine code each variable needs one type. So use `np.nan` instead of None. Exceptions work: `raise ValueError(\"width\")` with a fixed text is possible, and a simple `try` as well. If you are stuck, make the function smaller, until you see the line that it does not like."],
      c: ["warn","Only numbers and arrays, and one type per variable. Read the line with “non-precise” or “unify” in the error."], bad: ["nb"], o: {"mem":{"l":"It refuses","c":["x = None, later x = 4.5","none and float64 have no common type","TypingError; with np.nan it works"],"hl":[2]}},
      f: [["nb","mem","bad","none and float64 have no common type"]], note: "smooth(df[\"level\"].to_numpy(), 60)", m: ["x = None, later x = 4.5","none and float64 have no common type","TypingError; with np.nan it works"] },
    { tag: "PROBLEM", n: "Quietly different", h: "Where does it calculate differently from Python?", 
      p: ["Three differences give no error. First, whole numbers have **64 bits** and overflow: `2**63 - 1 + 1` becomes −9223372036854775808. A factorial of 25 is simply wrong. Second, an index is **not checked**: `v[10]` for three elements reads foreign memory and returns some number. For tests use `@njit(boundscheck=True)`, or set the environment variable `NUMBA_BOUNDSCHECK=1`, and then there is an IndexError.",
          "Third, **global variables are frozen**: Numba enters their value when compiling. If you later change `LIMIT = 5.0`, the finished version still calculates with the old one. Only a version for new types sees the new value, and then two versions of the same function disagree. So hand such values over as arguments. The best protection against all three is a test that compares the compiled function with `f.py_func` on random data, small and large."],
      c: ["warn","64-bit overflow, no bounds check, frozen globals. Compare with `py_func` in a test."], bad: ["mc"], o: {"mem":{"l":"Quietly different","c":["LIMIT = 2.0, compiled, then LIMIT = 5.0","the value was built in","still 2.0"],"hl":[2]}},
      f: [["mc","mem","bad","the value was built in"]], note: "assert np.allclose(smooth(v, 60), smooth.py_func(v, 60))", m: ["LIMIT = 2.0, compiled, then LIMIT = 5.0","the value was built in","still 2.0"] },
    { tag: "CONCEPT", n: "All the cores", h: "What do parallel, nogil and fastmath do?", 
      p: ["`@njit(parallel=True)` with `prange` instead of `range` spreads the loop over all cores. Sums are recognised as a reduction. The steps must be independent: in our smoothing each step uses the total of the one before, so it cannot be cut, but the energy of the waves can. If two steps write to the same element, the result is random, and nobody warns you. `@njit(nogil=True)` releases the GIL, so that several Python threads can calculate at once.",
          "`fastmath=True` allows LLVM to rearrange additions and to assume that there is **no NaN and no infinity**. A sum becomes quicker by SIMD, but the last digits change, and a test such as `x != x`, which looks for NaN, may simply be removed. For levels with gaps, where NaN means “no value”, that is a serious mistake. So use it only for clean data and compare the results, or allow single things: `fastmath={\"reassoc\"}`."],
      c: ["key","`prange` only for independent steps. `fastmath` changes digits and breaks tests for NaN."], on: ["mc"], o: {"mem":{"l":"All the cores","c":["total += v[i] ** 2","parallel=True, prange, 8 cores","each core adds up its part"],"hl":[2]}},
      f: [["mc","mem","good","parallel=True, prange, 8 cores"]], note: "@njit(parallel=True, fastmath={\"reassoc\"})", m: ["total += v[i] ** 2","parallel=True, prange, 8 cores","each core adds up its part"] },
    { tag: "CONCEPT", n: "More than arrays", h: "Which other tools does Numba bring?", 
      p: ["`@vectorize` makes a function for one number into a real NumPy function: `f(a, b)` then works on whole arrays with broadcasting, and has `reduce` and `accumulate`. For typed containers there are `numba.typed.List` and `numba.typed.Dict`, which hold only one type each. `@jitclass` compiles a small class whose fields you describe by types. This is useful, but compiling takes long, and arrays of numbers are usually simpler and quicker.",
          "With `numba.cuda` the same style runs on a graphics card from Nvidia. Numba is large, because it brings along LLVM, more than 100 MB, and it follows new Python versions with some delay: Python 3.14 came with version 0.63, two months after its release. Check this before you upgrade. As an alternative in the world of tensors, JAX compiles whole array expressions, and a `polars` or DuckDB query often replaces the loop altogether."],
      c: ["key","`@vectorize` for new NumPy functions, typed containers if necessary. Look at the supported Python versions before upgrading."], on: ["nb"], o: {"mem":{"l":"More than arrays","c":["@vectorize on a function for one level","works on arrays with broadcasting","like np.sin"],"hl":[2]}},
      f: [["nb","mem","good","works on arrays with broadcasting"]], note: "from numba.typed import Dict, List", m: ["@vectorize on a function for one level","works on arrays with broadcasting","like np.sin"] },
    { tag: "CONCEPT", n: "mypyc", h: "How do type hints become machine code?", 
      p: ["Not every slow program calculates with arrays. A parser, a linter or a rule engine works with objects, texts and dicts. For these there is **mypyc**. It takes a normal module with type hints, lets mypy check them, and writes C code from it, which a C compiler turns into an extension. `setup.py` contains a single line: `ext_modules=mypycify([\"tide/rules.py\"])`. The source remains ordinary Python and also runs without compiling.",
          "The hints become **promises**. If a function says `v: list[float]`, a call with a tuple is a `TypeError` at run time. `self.station` of a compiled class is a field in a struct and no search in a dict, method calls go through a table, and a `float` stays a C double inside a function. This typically makes a program 1.5 to 5 times faster. mypy compiles itself like this and became four times faster, and Black is delivered compiled as well."],
      c: ["key","mypyc compiles typed modules before delivery. Hints are checked at run time, classes become structs."], on: ["my"], o: {"mem":{"l":"mypyc","c":["def total(v: list[float]) -> float","mypycify([\"rules.py\"])","a C function that returns a double"],"hl":[2]}},
      f: [["my","mem","good","mypycify([\"rules.py\"])"]], note: "python -m mypyc rules.py   →   rules.cp314-win_amd64.pyd", m: ["def total(v: list[float]) -> float","mypycify([\"rules.py\"])","a C function that returns a double"] },
    { tag: "PROBLEM", n: "The price of promises", h: "What does compiled code no longer allow?", 
      p: ["A compiled class is fixed. You cannot attach a new attribute, `setattr(Gauge, \"add\", fake)` fails, so **monkeypatching in tests** does not work, and an ordinary class cannot simply inherit from it. Module functions call each other directly: replacing `rules.total` from outside changes nothing for the callers inside the module. Constants with `Final` are built in. Tracebacks have fewer details, and a debugger does not stop there.",
          "And little is gained where the types are missing: with `Any` everything goes the long way through Python objects, as before. Heavy use of `**kwargs`, of nested functions or of libraries gains little. So run the tests on the uncompiled source **and** on the wheel, and compile only the few modules that take the time. Dataclasses and Protocols work, with some limits. Until now mypyc is officially called beta, although large projects have been using it for years."],
      c: ["warn","No monkeypatching, no new attributes, hardly any gain with `Any`. Test both, compiled and uncompiled."], bad: ["my"], o: {"mem":{"l":"The price of promises","c":["setattr(Gauge, \"add\", fake) in a test","the compiled class is fixed","TypeError; test the plain source instead"],"hl":[2]}},
      f: [["my","mem","bad","the compiled class is fixed"]], note: "LIMIT: Final = 12.0   # built into the machine code", m: ["setattr(Gauge, \"add\", fake) in a test","the compiled class is fixed","TypeError; test the plain source instead"] },
    { tag: "TRADE-OFF", n: "All the ways", h: "Which one do you take?", 
      p: ["The table puts together what this module has shown. The order in which you try them is more important than the speed, for the compiled ones are all about equally quick in a loop: they produce similar machine code. They differ in what they cost: a decorator, a build, a new language. And in what they can do: numbers only, Python objects too, existing libraries, threads without fear.",
          "First of all look for a better algorithm and for a function that NumPy, Polars or a database already has. Then ask who will use it. For your own evaluation and for services Numba is unbeatable. For a published package its size and start time are a burden, and Cython or Rust with a wheel is better. For an existing C library cffi or Cython, for C++ nanobind. And for a typed program without number loops first try a newer Python, then mypyc, or PyPy."],
      c: ["key","Algorithm → NumPy → Numba → Cython or Rust. mypyc for typed programs, ctypes and cffi for finished libraries."], on: ["mc"], o: {"mem":{"l":"All the ways","c":["a slow function","what is it, and who gets it?","one row of the table"],"hl":[2]}},
      f: [["mc","mem","good","what is it, and who gets it?"]], note: "measure first: 90 % of the time is in 3 % of the code", m: ["a slow function","what is it, and who gets it?","one row of the table"],
      table: [["Way","Strong at","Costs"],["ctypes, cffi","finished C libraries","declarations, slow calls"],["C by hand","full control, no tools","counts and crashes"],["Cython","loops with objects, wrapping C","a build, yellow lines"],["Rust, PyO3","new cores, threads, foreign data","a new language"],["Numba","loops over arrays","start time, 100 MB, only numbers"],["mypyc","typed modules with classes","a build, no monkeypatching"]] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Numba compiles a function at its first call, once for each combination of types. Write simple loops over arrays, keep types stable, hand over globals as arguments, and warm up at the start. Remember the quiet differences: 64-bit integers, no bounds check, frozen globals, and fastmath without NaN. mypyc compiles typed modules before delivery, keeps ordinary Python as the source, and takes the hints at their word. For both: a test that compares compiled and uncompiled results.",
          "The harbour now uses four of the ways: cffi for the box with the cable, Rust for parser and smoothing, Numba for the ten calculations of the scientists, and Python for everything else. No page of the program had to be rewritten for it, since each core hides behind a normal module. One question was left out on purpose: how did they know **which** functions were slow? They measured. How this is done properly is the subject of the next module, “Profiling & Troubleshooting”."],
      c: ["key","Numba for loops over numbers, mypyc for typed modules. Test against the uncompiled original."], on: ["nb"], o: {"mem":{"l":"The rules","c":["ten calculations that change every week","@njit(cache=True) and a warm-up","milliseconds, and nobody builds anything"],"hl":[2]}},
      f: [["nb","mem","good","@njit(cache=True) and a warm-up"]], note: "algorithm → library → Numba → Cython, Rust", m: ["ten calculations that change every week","@njit(cache=True) and a warm-up","milliseconds, and nobody builds anything"] },
  ],
  code: { title: 'PYTHON', name: "numba_smooth.py", lib: "numba 0.61", src: `import time
import numpy as np
from numba import njit

@njit
def smooth(v, width):
    n = len(v)
    out = np.empty(n)
    total, count = 0.0, 0
    for i in range(n):                                             # plain loops are welcome here
        if -2.0 < v[i] < 12.0: total += v[i]; count += 1
        if i >= width and -2.0 < v[i - width] < 12.0: total -= v[i - width]; count -= 1
        out[i] = total / count if count else 0.0
    return out

def seconds(f, *args):
    start = time.perf_counter()
    f(*args)
    return time.perf_counter() - start

levels = np.tile([4.0, 4.5, 99.0, 5.0], 250_000)                   # a million levels
first, second = seconds(smooth, levels, 60), seconds(smooth, levels, 60)
python = seconds(smooth.py_func, levels[:20_000], 60) * 50         # a 50th of the work, scaled up
print("first call contains the compiler:", first > 10 * second)
print("more than 10 times faster than Python:", python > 10 * second)
print("same result:", np.allclose(smooth(levels, 60)[:20_000], smooth.py_func(levels[:20_000], 60)))
print("versions:", len(smooth.signatures), end="")
smooth(levels.astype(np.float32), 60)
print(", after a float32 array:", len(smooth.signatures))`, out: `first call contains the compiler: True
more than 10 times faster than Python: True
same result: True
versions: 1, after a float32 array: 2
` },
  codes: [{ title: 'PYTHON', name: "numba_traps.py", lib: "numba 0.61", src: `import numpy as np
from numba import njit
from numba.core.errors import TypingError

@njit
def add_one(n): return n + 1
print("overflow:", add_one(2**63 - 1), " Python:", add_one.py_func(2**63 - 1))

LIMIT = 2.0
@njit
def scaled(x): return x * LIMIT
before = scaled(1.0)
LIMIT = 5.0
print("global changed:", before, scaled(1.0), " version for int:", scaled(1))

@njit(boundscheck=True)
def at(v, i): return v[i]
try: at(np.zeros(3), 10)
except IndexError as e: print("with boundscheck:", e)              # without it: some number out of foreign memory

@njit
def mixed(flag):
    if flag: x = 1
    else: x = "none"
    return x
def reason(f, *args):
    try: f(*args)
    except TypingError as e:
        return next(w for w in ("unify", "non-precise type pyobject") if w in str(e))
print("two types:  ", reason(mixed, True))
print("a dict:     ", reason(njit(lambda d: len(d)), {"level": 4.0}))`, out: `overflow: -9223372036854775808  Python: 9223372036854775808
global changed: 2.0 2.0  version for int: 5.0
with boundscheck: index is out of bounds
two types:   unify
a dict:      non-precise type pyobject
` }, { title: 'PYTHON', name: "mypyc_c.py", lib: "mypy 1.14 (mypyc writes the C code, no compiler needed for that)", src: `import contextlib, io, os, pathlib, re, sys, tempfile
from mypyc.build import mypycify

SOURCE = '''
from typing import Any, Final
LIMIT: Final = 12.0

def total(v: list[float]) -> float:
    t = 0.0
    for x in v:
        if x < LIMIT: t += x
    return t

def total_any(v: Any) -> Any:
    t = 0.0
    for x in v:
        if x < LIMIT: t += x
    return t
'''
here, old_path = os.getcwd(), list(sys.path)
with tempfile.TemporaryDirectory() as folder:
    os.chdir(folder)
    try:
        pathlib.Path("rules.py").write_text(SOURCE)
        with contextlib.redirect_stdout(io.StringIO()): mypycify(["rules.py"])     # setup.py would compile this now
        c = next(pathlib.Path("build").rglob("__native*.c")).read_text()
    finally: os.chdir(here); sys.path[:] = old_path

def body(name):
    return re.search(rf"^\\S+ \\*?CPyDef_{name}\\(.*?^}}", c, re.M | re.S).group(0)
typed, untyped = body("total"), body("total_any")
print(typed.splitlines()[0])
print(untyped.splitlines()[0])
print("adds with a C plus:     ", bool(re.search(r"cpy_r_t \\+ cpy_r_r\\d+", typed)))
print("calls PyNumber_ functions: typed", "PyNumber_" in typed, "  Any", "PyNumber_" in untyped)
print("LIMIT is built in:      ", "12.0" in typed)`, out: `double CPyDef_total(PyObject *cpy_r_v) {
PyObject *CPyDef_total_any(PyObject *cpy_r_v) {
adds with a C plus:      True
calls PyNumber_ functions: typed False   Any True
LIMIT is built in:       True
` }, { title: 'PYTHON', name: "small_jit.py", src: `class Specialised:
    """The idea of Numba in 25 lines: one version per combination of types, compiled at the first call."""
    def __init__(self, f): self.py_func, self.versions, self.log = f, {}, []

    def compile(self, types):
        self.log.append("compile for (" + ", ".join(t.__name__ for t in types) + ")")
        allowed = {int, float}
        if not set(types) <= allowed: raise TypeError("non-precise type pyobject")
        scope = dict(self.py_func.__globals__)                     # a copy: globals are frozen from now on
        code = self.py_func.__code__
        inner = type(self.py_func)(code, scope)
        if types == (int,) * len(types):                           # whole numbers have 64 bits
            return lambda *a: (inner(*a) + 2**63) % 2**64 - 2**63
        return inner

    def __call__(self, *args):
        types = tuple(map(type, args))
        if types not in self.versions: self.versions[types] = self.compile(types)
        return self.versions[types](*args)

FACTOR = 2
@Specialised
def scale(x): return x * FACTOR

print(scale(21), scale(4), scale(1.5))
print(scale.log)
FACTOR = 10
print("after FACTOR = 10:", scale(21), " original:", scale.py_func(21))
print("overflow:", scale(2**62), " original:", scale.py_func(2**62))
try: scale("ab")
except TypeError as e: print("TypeError:", e)`, out: `42 8 3.0
['compile for (int)', 'compile for (float)']
after FACTOR = 10: 42  original: 210
overflow: -9223372036854775808  original: 46116860184273879040
TypeError: non-precise type pyobject
` }],
  quiz: [["The first call of an `@njit` function takes 3 seconds, the second 5 ms. Why?",["The data were in the cache","At the first call it is compiled","The GIL was busy"],1,"Per combination of types. `cache=True` stores the result for the next process."],["You change a global that an `@njit` function uses. What happens?",["The function uses the new value","A NameError","The compiled version keeps the old value"],2,"Hand such values over as arguments."],["Your slow program is a parser with many small classes and type hints. What fits?",["mypyc","Numba","ctypes"],0,"Numba is for numbers and arrays."]],
  cheat: ["`from numba import njit, prange`; `@njit(cache=True)`; original: `f.py_func`; versions: `f.signatures`.","First call = compiling. Warm up at the start with a tiny array of the same types.","Write loops, `np.empty(n)` before them, `total = 0.0`, `np.nan` instead of None.","Quiet differences: 64-bit overflow, no bounds check (`boundscheck=True` in tests), frozen globals.","`@njit(parallel=True)` + `prange` for independent steps. `fastmath=True` assumes: no NaN.","pandas: pass `df[\"x\"].to_numpy()`. A TypingError: look for “non-precise” or “unify”.","mypyc: `ext_modules=mypycify([\"rules.py\"])`; hints are checked, classes are fixed, `Any` gains nothing.","Order: algorithm → NumPy → Numba → Cython or Rust; test compiled against uncompiled."],
}),
/* == end numba-mypyc == */
/* == rust-pyo3 == */
'rust-pyo3': lesson({
  min: 34,
  learn: ["Say which mistakes of C the Rust compiler refuses","Write a function, a class and an exception with PyO3","Know what is copied when values cross the border","Release the GIL with detach and use all cores","Build and publish with maturin","Judge when Rust is worth it, and when it is not"],
  met: ["Input", "Operation", "Result"],
  boxes: [["py","Python","code","import tide"],["pyo3","PyO3","layers","macros write the wrapper"],["rust","Rust","shield","checked by the compiler"],["mod","The wheel","folder","built by maturin"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "No more crashes", h: "What is wrong with C, if it is so fast?", 
      p: ["The smoothing function runs in Cython, and it is fast. Then somebody passes a width of 0, the bounds check is off, and once a week the server of the harbour dies without a traceback. In C and Cython the programmer is responsible for memory, and one mistake in a thousand lines is enough. Microsoft and Google have counted: about 70 per cent of their serious security holes came from such memory mistakes.",
          "**Rust** is as fast as C, but its compiler refuses programs that could use freed memory, read beyond the end or change data in two threads at once. **PyO3** is the library that connects Rust with Python, and **maturin** builds the wheel. You use the result daily: `ruff`, `uv`, Pydantic, Polars and `cryptography` are written like this. Rust is not installed here, so the Rust code is shown only, and the programs beside it demonstrate the rules in Python."],
      c: ["key","Rust has the speed of C, and the compiler finds the memory mistakes. PyO3 is the bridge to Python."], on: ["rust"], o: {"mem":{"l":"No more crashes","c":["use of freed memory","the Rust compiler refuses it","no crash at night, but an error on your screen"],"hl":[2]}},
      f: [["rust","mem","good","the Rust compiler refuses it"]], note: "maturin new --bindings pyo3 tide", m: ["use of freed memory","the Rust compiler refuses it","no crash at night, but an error on your screen"] },
    { tag: "THEORY", n: "Owner and borrower", h: "How can a compiler know who frees what?", 
      p: ["In the lesson about C you were told to give each piece of memory exactly one owner. In Rust this is not advice but grammar. Every value has **one owner**, and when the owner goes out of scope, the value is freed. If you write `let b = a;` for a vector, b becomes the owner, and any later use of a is an error while compiling. There is no garbage collector and no reference counting, unless you ask for it.",
          "Whoever only wants to look **borrows**: `&v` for reading, `&mut v` for changing. The rule: at the same time either any number of readers or exactly one writer. So nobody can empty a list while somebody else runs through it, neither in one thread nor in two. That is the *borrow checker* about which beginners complain. It is strict, it needs some weeks of practice, and it is the reason why the crash of the last lessons cannot happen."],
      c: ["key","One owner per value. Many readers or one writer, never both. Checked while compiling, free at run time."], on: ["rust"], o: {"mem":{"l":"Owner and borrower","c":["let b = a; println!(\"{a:?}\")","a was moved to b","error[E0382]: borrow of moved value"],"hl":[2]}},
      f: [["rust","mem","good","a was moved to b"]], note: "fn mean(v: &[f64]) -> f64   // borrows, does not own", m: ["let b = a; println!(\"{a:?}\")","a was moved to b","error[E0382]: borrow of moved value"] },
    { tag: "CONCEPT", n: "The first function", h: "How does Python see a Rust function?", 
      p: ["You write a normal Rust function and put `#[pyfunction]` in front of it. This is a **macro**: at compile time it writes the wrapper that you wrote by hand in C, with unpacking, checks and reference counts. A module is a Rust `mod` with `#[pymodule]`, and all functions with the mark inside it belong to the Python module. Its name must be the name of the library.",
          "The signature is translated: `fn smooth(levels: Vec<f64>, width: usize) -> Vec<f64>` takes a sequence of numbers and a whole number that is not negative, and returns a list. If a text comes instead, there is a `TypeError` that names the argument; for a negative width there is an `OverflowError`. Default values and keyword arguments stand in `#[pyo3(signature = (levels, width = 60))]`. The `///` comment above the function becomes its docstring."],
      c: ["key","`#[pyfunction]` and `#[pymodule]`: macros write the wrapper, and the Rust types become checks."], on: ["pyo3"], o: {"mem":{"l":"The first function","c":["smooth([4.0, \"x\"], 2)","Vec<f64> demands numbers","TypeError: argument 'levels': …"],"hl":[2]}},
      f: [["pyo3","mem","good","Vec<f64> demands numbers"]], note: "#[pyfunction] fn double(x: i64) -> i64 { 2 * x }", m: ["smooth([4.0, \"x\"], 2)","Vec<f64> demands numbers","TypeError: argument 'levels': …"] },
    { tag: "CONCEPT", n: "The border", h: "What is copied?", 
      p: ["`Vec<f64>` as a parameter is comfortable, but it is a **copy**: PyO3 walks through the Python list, unpacks each float and builds a vector of its own. The result makes the same way back, with one new float object per element. For a million values this takes some tens of milliseconds, often longer than the calculation. So the rule of the earlier lessons holds here too: few calls that do much, and large data as a buffer.",
          "Three ways avoid the copy. `&str` and `&[u8]` borrow the content of a Python `str` or `bytes` directly. With the crate **numpy** the type `PyReadonlyArray1<f64>` gives a slice `&[f64]` on the memory of the array. And `Bound<'py, PyList>` is the Python list itself, whose elements you fetch when you need them. For structured data there is `#[derive(FromPyObject)]`, which fills a Rust struct from an object or a dict."],
      c: ["key","`Vec<T>` copies at the border. `&str`, `&[u8]` and NumPy slices do not."], on: ["pyo3"], o: {"mem":{"l":"The border","c":["a list with a million floats","Vec<f64>, then PyReadonlyArray1<f64>","a million conversions, then an address and a length"],"hl":[2]}},
      f: [["pyo3","mem","good","Vec<f64>, then PyReadonlyArray1<f64>"]], note: "fn mean(v: PyReadonlyArray1<'_, f64>) -> PyResult<f64> { let v = v.as_slice()?; … }", m: ["a list with a million floats","Vec<f64>, then PyReadonlyArray1<f64>","a million conversions, then an address and a length"],
      table: [["Rust type","takes from Python","Copy?"],["i64, f64, bool","int, float, bool","yes, but tiny"],["Vec<f64>","every sequence of numbers","yes, each element"],["&str, &[u8]","str, bytes","no"],["Option<f64>","float or None","tiny"],["HashMap<String, f64>","dict","yes"],["Bound<'py, PyAny>","anything","no, the object itself"]] },
    { tag: "CONCEPT", n: "Errors", h: "How does a Rust error become an exception?", 
      p: ["Rust has no exceptions. A function that can fail returns `Result<T, E>`: either `Ok(value)` or `Err(error)`, and the compiler warns you if you ignore it. In PyO3 the type is `PyResult<T>`, and an `Err` becomes a Python exception at the border: `Err(PyValueError::new_err(\"width must be at least 1\"))`. The question mark is the short form for “if this failed, return the error”: `let v = levels.as_slice()?;`. It does what `goto done` did in C.",
          "Own exceptions are created by `create_exception!(tide, GaugeError, PyException)`. For the errors of another crate you write `impl From<TideError> for PyErr` once, and then `?` works for them everywhere. Then there is the **panic**, for bugs: an index beyond the end, `unwrap()` on nothing. PyO3 catches it and raises a `PanicException`. It inherits from `BaseException`, so `except Exception` does not swallow it. The process lives on."],
      c: ["key","`PyResult` and `?` for expected errors. A panic is a bug and arrives as PanicException."], on: ["rust"], o: {"mem":{"l":"Errors","c":["smooth(levels, 0)","Err(PyValueError::new_err(…))","ValueError: width must be at least 1"],"hl":[2]}},
      f: [["rust","mem","good","Err(PyValueError::new_err(…))"]], note: "let text = std::fs::read_to_string(path)?;   // io::Error → OSError", m: ["smooth(levels, 0)","Err(PyValueError::new_err(…))","ValueError: width must be at least 1"] },
    { tag: "CONCEPT", n: "A class", h: "How does a struct become a Python class?", 
      p: ["`#[pyclass]` in front of a `struct` makes a Python class of it, and `#[pymethods]` in front of the `impl` block makes the functions into methods. `#[new]` marks the constructor, `#[getter]` a property, and `__len__`, `__repr__` or `__iter__` are simply called that. A field with `#[pyo3(get)]` can be read from Python, all others are invisible. The data lie in the struct, not in a `__dict__`, so a million of them need little memory.",
          "In `&self` and `&mut self` stands who changes something. A method with `&self` only reads, one with `&mut self` writes. By default nobody can inherit from the class and nobody can add attributes; `subclass` and `dict` as options of `#[pyclass]` allow it. If the class holds Python objects, for example callbacks, implement `__traverse__` and `__clear__`, or the garbage collector does not see cycles through it."],
      c: ["key","`#[pyclass]` for the struct, `#[pymethods]` for the methods. `&self` reads, `&mut self` writes."], on: ["pyo3"], o: {"mem":{"l":"A class","c":["struct Gauge { station: u16, levels: Vec<f64> }","#[pyclass], #[pymethods]","g = tide.Gauge(7); g.add(4.25); len(g)"],"hl":[2]}},
      f: [["pyo3","mem","good","#[pyclass], #[pymethods]"]], note: "#[new] fn new(station: u16) -> Self { Gauge { station, levels: vec![] } }", m: ["struct Gauge { station: u16, levels: Vec<f64> }","#[pyclass], #[pymethods]","g = tide.Gauge(7); g.add(4.25); len(g)"] },
    { tag: "PROBLEM", n: "Already borrowed", h: "Why a RuntimeError in the middle of a method?", 
      p: ["The compiler checks borrowing only inside Rust. Python may hold the same object in ten variables and call it from two threads. So PyO3 counts at **run time**: each `&self` is a reader, each `&mut self` a writer. If both come together, you get `RuntimeError: Already borrowed` or `Already mutably borrowed`. In one thread this happens when a `&mut self` method calls a Python callback, and the callback uses the same object again.",
          "In free-threaded Python, or when a method releases the GIL, two threads can meet by pure chance, and the error comes once a day. The remedy: `#[pyclass(frozen)]`, a class with only `&self` methods, and what changes stands in a `Mutex` or an atomic number inside. Then the second thread waits instead of failing. Hold no lock while you call Python, for this would be a deadlock. A frozen class is also quicker, since nothing has to be counted."],
      c: ["warn","`&mut self` plus a callback or a second thread gives “Already borrowed”. Better: frozen with a Mutex inside."], bad: ["pyo3"], o: {"mem":{"l":"Already borrowed","c":["add() calls a callback that asks len(gauge)","a writer is active, now comes a reader","RuntimeError: Already mutably borrowed"],"hl":[2]}},
      f: [["pyo3","mem","bad","a writer is active, now comes a reader"]], note: "#[pyclass(frozen)] struct Gauge { levels: Mutex<Vec<f64>> }", m: ["add() calls a callback that asks len(gauge)","a writer is active, now comes a reader","RuntimeError: Already mutably borrowed"] },
    { tag: "THEORY", n: "The token", h: "What does Python<'py> mean?", 
      p: ["In C you could call `Py_DECREF` without the GIL, and nobody noticed until it crashed. In PyO3 this does not compile. Whoever wants to touch Python objects needs a proof: a value of the type `Python<'py>`, usually called `py`. You get it as a parameter of your function or by `Python::attach(|py| …)`. The **lifetime** `'py` says how long the proof is valid, and every object that you obtain with it, `Bound<'py, T>`, carries it along.",
          "So `Bound<'py, PyList>` is an object that you may use **now**. If you want to keep one for longer, in a struct or for another thread, turn it into `Py<T>` with `.unbind()`; to use it again you need a token again: `.bind(py)`. Reference counts are correct by themselves: `clone_ref(py)` raises, the end of the variable lowers. Older texts say `with_gil` and `allow_threads`; since PyO3 0.26 these are called `attach` and `detach`."],
      c: ["key","Without a `Python<'py>` token no Python object can be touched. The compiler checks what was discipline in C."], on: ["pyo3"], o: {"mem":{"l":"The token","c":["use a Bound object without the GIL","the lifetime 'py does not fit","an error while compiling"],"hl":[2]}},
      f: [["pyo3","mem","good","the lifetime 'py does not fit"]], note: "fn f(py: Python<'_>, list: &Bound<'_, PyList>) -> PyResult<usize>", m: ["use a Bound object without the GIL","the lifetime 'py does not fit","an error while compiling"] },
    { tag: "CONCEPT", n: "All the cores", h: "How do you calculate without the GIL?", 
      p: ["`py.detach(|| smooth_rs(&levels, width))` gives the GIL away for as long as the block runs. The compiler makes sure that nothing in it touches Python, because the token stays outside. Other Python threads run on, and several calls of `smooth` use several cores. For one large calculation take the crate **rayon**: from `v.iter()` you make `v.par_iter()`, and the work is spread over all cores. If two threads could change the same value, it does not compile.",
          "For free-threaded Python, PyO3 has assumed since version 0.28 that your module gets by without the GIL, for a Rust program without `unsafe` has no data races. If yours relies on the GIL nevertheless, write `#[pymodule(gil_used = true)]`. In this build `detach` is still needed for long work: the garbage collector stops all attached threads, and has to wait for yours if you do not detach it."],
      c: ["key","`py.detach` around long work, rayon for several cores. Data races are compile errors."], on: ["rust"], o: {"mem":{"l":"All the cores","c":["four Python threads call smooth","each detaches while calculating","four cores at work"],"hl":[2]}},
      f: [["rust","mem","good","each detaches while calculating"]], note: "Ok(py.detach(|| smooth_rs(&levels, width)))", m: ["four Python threads call smooth","each detaches while calculating","four cores at work"] },
    { tag: "SOLUTION", n: "maturin", h: "How does it become a wheel?", 
      p: ["`maturin new --bindings pyo3 tide` creates the project: `Cargo.toml` with the Rust packages, `pyproject.toml` with maturin as the build backend, and `src/lib.rs`. `maturin develop` compiles and installs the module into your virtual environment, and you try it at once. Careful when measuring: this is a **debug build**, 10 to 100 times slower. Only `maturin develop --release` shows the real speed. This is the most frequent reason for “Rust is not faster at all”.",
          "`maturin build --release` makes a wheel, and `maturin generate-ci github` writes a workflow that builds wheels for all platforms. With the feature `abi3-py312` one wheel serves all versions from 3.12 on. Mixed projects are usual: a Python package with a thin, readable layer and a Rust module `tide._core` below it. Type stubs in a file `tide.pyi` tell editors and type checkers what the module contains, since they cannot read Rust."],
      c: ["key","`maturin develop --release` for measuring, `maturin build` for wheels, `abi3-py312` for one wheel per platform."], on: ["mod"], o: {"mem":{"l":"maturin","c":["maturin develop","a debug build","slower than NumPy; with --release it is quick"],"hl":[2]}},
      f: [["mod","mem","good","a debug build"]], note: "maturin develop --release && pytest", m: ["maturin develop","a debug build","slower than NumPy; with --release it is quick"] },
    { tag: "CASE", n: "Why so many", h: "Why do so many tools choose Rust?", 
      p: ["Look at what you use. **ruff** checks code and **uv** installs packages, both 10 to 100 times faster than their predecessors. **Pydantic** moved its core to Rust and became many times faster. **Polars** competes with pandas, `cryptography` replaced its C code step by step because of security, and `tiktoken` cuts texts into tokens for language models. The pattern is the same each time: a pleasant interface in Python, below it a core in Rust.",
          "The reasons are not only speed. The compiler makes threads safe, so tools use all cores without fear. Dependencies come with `cargo add`, whereas in C each library is a project of its own. The program is one file without a run-time environment. And people without ten years of C experience can contribute without tearing open a security hole. For Python 3.15 there was also a discussion about Rust inside CPython itself, as an optional part."],
      c: ["key","Python outside, Rust inside: speed, safe threads, and packages that are easy to include."], on: ["mod"], o: {"mem":{"l":"Why so many","c":["a linter in Python, minutes for a large project","the same rules in Rust on all cores","under a second"],"hl":[2]}},
      f: [["mod","mem","good","the same rules in Rust on all cores"]], note: "pydantic → pydantic_core (Rust) → a wheel, no compiler needed", m: ["a linter in Python, minutes for a large project","the same rules in Rust on all cores","under a second"] },
    { tag: "TRADE-OFF", n: "When not", h: "What does Rust cost you?", 
      p: ["Time to learn, above all. Whoever knows Python writes useful Cython after a day; for Rust you should plan weeks until the borrow checker is no enemy. Compiling takes seconds to minutes instead of nothing. The team needs at least two people who can read it, or else the core becomes a black box. And at the border the old costs remain: a function that is called for each element and calculates little becomes hardly faster.",
          "So choose by the task. Numbers in arrays: first NumPy, then Numba. A loop with Python objects or an existing C library: Cython. An existing C++ library: pybind11 or nanobind. Rust is right for new, larger cores that parse, search, compress or keep a lot of state, that use threads, or that work with data from strangers. For a web application that waits for its database, none of all these is right."],
      c: ["key","Rust for new cores with state, threads or foreign data. For a single numeric loop, Numba or Cython is cheaper."], on: ["rust"], o: {"mem":{"l":"When not","c":["one loop over an array","@njit: one line; Rust: a project","Numba"],"hl":[2]}},
      f: [["rust","mem","good","@njit: one line; Rust: a project"]], note: "measure → NumPy → Numba or Cython → Rust", m: ["one loop over an array","@njit: one line; Rust: a project","Numba"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Rust gives every value one owner, and allows many readers or one writer. So use after free, reading beyond the end and data races do not get into the program. PyO3 writes the wrapper: `#[pyfunction]`, `#[pyclass]`, `PyResult` with `?`. Watch what is copied at the border. Use `py.detach` for long work, and frozen classes with a Mutex when several threads are involved. Measure only builds with `--release`.",
          "The harbour office moved its smoothing and the parser of the raw messages to Rust. The width of 0 is now a ValueError, broken messages of a faulty gauge raise a GaugeError, and the server has not died since. The rest, 95 per cent of the program, remained Python. For the small statistics functions that change every week a project in Rust would be too much. For them there is a tool that compiles while the program runs: Numba, in the next lesson."],
      c: ["key","Owner, borrower, Result, detach, release. And only the core, not the whole program."], on: ["rust"], o: {"mem":{"l":"The rules","c":["95 % Python, 5 % Rust","a wheel by maturin","fast, and no crash any more"],"hl":[2]}},
      f: [["rust","mem","good","a wheel by maturin"]], note: "#[pyfunction] · #[pyclass(frozen)] · PyResult · py.detach · maturin", m: ["95 % Python, 5 % Rust","a wheel by maturin","fast, and no crash any more"] },
  ],
  code: { title: 'PYTHON', name: "borrowed.py", src: `from contextlib import contextmanager

class PyCell:
    """What PyO3 does for each #[pyclass] object at run time: many readers or one writer."""
    def __init__(self, value): self._value, self._readers, self._writer = value, 0, False

    @contextmanager
    def borrow(self):                                              # a method with &self
        if self._writer: raise RuntimeError("Already mutably borrowed")
        self._readers += 1
        try: yield self._value
        finally: self._readers -= 1

    @contextmanager
    def borrow_mut(self):                                          # a method with &mut self
        if self._writer or self._readers: raise RuntimeError("Already borrowed")
        self._writer = True
        try: yield self._value
        finally: self._writer = False

class Gauge:
    def __init__(self, on_add=None): self._cell, self._on_add = PyCell([]), on_add
    def __len__(self):
        with self._cell.borrow() as levels: return len(levels)
    def add(self, level):                                          # calls Python while it is writing
        with self._cell.borrow_mut() as levels:
            levels.append(level)
            if self._on_add: self._on_add(self)
    def add_better(self, level):                                   # first finish writing, then call
        with self._cell.borrow_mut() as levels: levels.append(level)
        if self._on_add: self._on_add(self)
    def each(self, function):
        with self._cell.borrow() as levels:
            for level in levels: function(level)

g = Gauge(on_add=lambda g: print("callback sees", len(g), "levels"))
try: g.add(4.25)
except RuntimeError as e: print("add:       ", e)
g.add_better(4.5)
g.each(lambda level: print("level", level, "of", len(g)))          # two readers: allowed
try: g.each(g.add_better)                                          # a writer during reading: refused
except RuntimeError as e: print("each + add:", e)
print("still usable:", len(g))`, out: `add:        Already mutably borrowed
callback sees 2 levels
level 4.25 of 2
level 4.5 of 2
each + add: Already borrowed
still usable: 2
` },
  codes: [{ title: 'PYTHON', name: "results.py", src: `from dataclasses import dataclass

@dataclass(frozen=True)
class Ok: value: object
@dataclass(frozen=True)
class Err: error: Exception

class GaugeError(Exception): pass
class PanicException(BaseException): pass                          # as in PyO3: not an Exception

def parse(message):                                                # fn parse(message: &str) -> Result<(u16, f64), GaugeError>
    station, sep, level = message.partition(":")
    if not sep: return Err(GaugeError(f"no colon in {message!r}"))
    if not (station.isdecimal() and int(station) < 2**16): return Err(GaugeError(f"bad station {station!r}"))
    try: return Ok((int(station), float(level)))
    except ValueError: return Err(GaugeError(f"bad level {level!r}"))

def pyfunction(f):
    """The border: Ok(value) → value, Err(error) → raise."""
    def wrapper(*args):
        try: result = f(*args)
        except IndexError as bug: raise PanicException(str(bug)) from None      # a bug in Rust: panic
        if isinstance(result, Err): raise result.error
        return result.value
    return wrapper

read = pyfunction(parse)
for message in ("7:4.25", "7 4.25", "70000:4.25", "7:high"):
    try: print(f"{message:11} → {read(message)}")
    except GaugeError as e: print(f"{message:11} → GaugeError: {e}")

last = pyfunction(lambda levels: Ok(levels[len(levels)]))          # one too far
try:
    try: last([4.0])
    except Exception: print("swallowed")
except BaseException as e: print("not caught by \`except Exception\`:", type(e).__name__)

# whole numbers in Rust have a size, and you say what happens at the end
top = 2**31 - 1
print("checked_add:   ", None if top + 1 > top else top + 1)       # Option<i32>: None
print("wrapping_add:  ", (top + 1 + 2**31) % 2**32 - 2**31)
print("saturating_add:", min(top + 1, top))`, out: `7:4.25      → (7, 4.25)
7 4.25      → GaugeError: no colon in '7 4.25'
70000:4.25  → GaugeError: bad station '70000'
7:high      → GaugeError: bad level 'high'
not caught by \`except Exception\`: PanicException
checked_add:    None
wrapping_add:   -2147483648
saturating_add: 2147483647
` }, { title: 'PYTHON', name: "a_real_one.py", lib: "Pydantic 2 (its core is written in Rust)", src: `import importlib.machinery, pathlib, sys
import pydantic_core
from pydantic_core import SchemaValidator, ValidationError, core_schema as cs

core = sys.modules["pydantic_core._pydantic_core"]
print("a compiled module:", any(core.__file__.endswith(s) for s in importlib.machinery.EXTENSION_SUFFIXES))
print("class from Rust:  ", SchemaValidator, " has a __dict__:", hasattr(SchemaValidator(cs.int_schema()), "__dict__"))

reading = SchemaValidator(cs.typed_dict_schema({
    "station": cs.typed_dict_field(cs.int_schema(ge=1, lt=2**16)),
    "level": cs.typed_dict_field(cs.float_schema(allow_inf_nan=False)),
}))
print(reading.validate_json('{"station": 7, "level": 4.25}'))      # bytes in, Python objects out: one call
try: reading.validate_json('{"station": 70000, "level": "high"}')
except ValidationError as e:
    print(type(e).__mro__[1].__name__, [(x["loc"], x["type"]) for x in e.errors()])
try: SchemaValidator.new_attribute = 1
except TypeError as e: print("TypeError: the class cannot be changed")`, out: `a compiled module: True
class from Rust:   <class 'pydantic_core._pydantic_core.SchemaValidator'>  has a __dict__: False
{'station': 7, 'level': 4.25}
ValueError [(('station',), 'less_than'), (('level',), 'float_parsing')]
` }, { title: 'RUST', name: "lib.rs", src: `use pyo3::create_exception;
use pyo3::exceptions::{PyException, PyValueError};
use pyo3::prelude::*;
use std::sync::Mutex;

create_exception!(tide, GaugeError, PyException);

/// Pure Rust: knows nothing of Python, is tested with \`cargo test\`
fn smooth_rs(v: &[f64], width: usize) -> Vec<f64> {
    let usable = |x: f64| x > -2.0 && x < 12.0;
    let (mut total, mut count) = (0.0, 0u32);
    let mut out = Vec::with_capacity(v.len());
    for (i, &level) in v.iter().enumerate() {
        if usable(level) { total += level; count += 1; }
        if i >= width && usable(v[i - width]) { total -= v[i - width]; count -= 1; }
        out.push(if count > 0 { total / f64::from(count) } else { 0.0 });
    }
    out                                         // no \`return\`: the last expression is the result
}

#[pymodule]
mod tide {
    use super::*;
    #[pymodule_export]
    use super::GaugeError;

    /// Moving average of the last \`width\` levels. Faulty ones are skipped.
    #[pyfunction]
    #[pyo3(signature = (levels, width = 60))]
    fn smooth(py: Python<'_>, levels: Vec<f64>, width: usize) -> PyResult<Vec<f64>> {
        if width < 1 { return Err(PyValueError::new_err("width must be at least 1")); }
        Ok(py.detach(|| smooth_rs(&levels, width)))         // other threads run meanwhile
    }

    #[pyclass(frozen)]                                      // only &self, so never “Already borrowed”
    struct Gauge {
        #[pyo3(get)]
        station: u16,
        levels: Mutex<Vec<f64>>,
    }

    #[pymethods]
    impl Gauge {
        #[new]
        fn new(station: u16) -> Self { Gauge { station, levels: Mutex::new(Vec::new()) } }

        fn add(&self, message: &str) -> PyResult<()> {
            let level: f64 = message.trim().parse()
                .map_err(|_| GaugeError::new_err(format!("station {}: {message:?}", self.station)))?;
            self.levels.lock().unwrap().push(level);
            Ok(())
        }

        #[getter]
        fn last(&self) -> Option<f64> { self.levels.lock().unwrap().last().copied() }     // None if empty

        fn __len__(&self) -> usize { self.levels.lock().unwrap().len() }
        fn __repr__(&self) -> String { format!("Gauge({}, {} levels)", self.station, self.__len__()) }
    }
}` }, { title: 'TOML', name: "Cargo.toml", src: `[package]
name = "tide"
version = "1.0.0"
edition = "2024"

[lib]
name = "tide"                       # the name of the Python module
crate-type = ["cdylib"]             # a shared library

[dependencies]
pyo3 = { version = "0.29", features = ["abi3-py312"] }

# ---- pyproject.toml ----
# [build-system]
# requires = ["maturin>=1.9,<2"]
# build-backend = "maturin"` }],
  quiz: [["Your Rust module is slower than expected after `maturin develop`. What do you check first?",["Whether the GIL is released","Whether you forgot `--release`","The version of Python"],1,"Without it you measure a debug build, 10 to 100 times slower."],["What does `Vec<f64>` as a parameter do?",["It copies each number out of the Python sequence","It borrows the memory of the list","It accepts only NumPy arrays"],0,"For large arrays take a NumPy slice."],["Which rule does the borrow checker enforce?",["One reader at a time","No loops with an index","Many readers or one writer, never both"],2,"So nobody can change what somebody else is reading."]],
  cheat: ["Function: `#[pyfunction] fn f(x: f64) -> PyResult<f64>`, module: `#[pymodule] mod tide { … }`.","Error: `Err(PyValueError::new_err(\"…\"))`, pass it on with `?`, own type by `create_exception!`.","Class: `#[pyclass(frozen)]`, `#[pymethods]`, `#[new]`, `#[getter]`, state in a `Mutex`.","Copy at the border: `Vec<T>` yes; `&str`, `&[u8]`, `PyReadonlyArray1<f64>` no.","Python objects need the token `py: Python<'py>`; keep them as `Py<T>`, use them as `Bound<'py, T>`.","Long work: `py.detach(|| …)` (before 0.26: `allow_threads`); all cores: `rayon`, `par_iter()`.","Build: `maturin develop --release`, `maturin build --release`, feature `abi3-py312`.","Numbers: `checked_add`, `wrapping_add`, `saturating_add`; overflow panics in debug builds only."],
}),
/* == end rust-pyo3 == */
};
