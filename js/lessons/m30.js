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
};
