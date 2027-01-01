import { lesson } from '../mk.js';
export default {
/* == bytecode == */
'bytecode': lesson({
  min: 35,
  learn: ["Trace source → tokens → AST → bytecode → evaluation","Read dis output: offsets, opcodes, arguments and line numbers","Explain code objects, frames and the value stack","Describe the 3.11+ specialising adaptive interpreter","Use bytecode knowledge to explain real performance differences","Know what .pyc files are and when they are rebuilt"],
  met: ["Input", "Operation", "Result"],
  boxes: [["src","Source","doc",".py text"],["ast","AST","graph","ast.parse"],["code","Code object","code","co_code, consts"],["eval","Eval loop","gear","ceval.c"],["frame","Frame","layers","locals + stack"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Pipeline", h: "What happens between your text and its result?", 
      p: ["CPython does not interpret your source text directly. When a module is imported or a script runs, the source is **tokenized**, **parsed** into an **AST** (abstract syntax tree; since 3.9 by a PEG parser), the AST is **compiled** into **code objects** containing bytecode, constants and names, and then the **evaluation loop** (`_PyEval_EvalFrameDefault` in `Python/ceval.c`) executes the bytecode instruction by instruction, one **frame** per function call.",
          "You can observe each stage from Python: `tokenize` for tokens, `ast.parse` and `ast.dump` for the tree, `compile()` for code objects, `dis.dis` for bytecode, and `sys._getframe()` for frames. Knowing the pipeline explains error types (a `SyntaxError` happens before any code runs, so a syntax error anywhere in a module prevents the whole module from importing), why some optimisations happen at compile time (constant folding), and where time is spent at runtime."],
      c: ["key","Text → tokens → tree → code object → loop. The whole file is translated before its first line runs."], on: ["src"], o: {"mem":{"l":"Pipeline","c":["x = 1 + 2","Assign(BinOp) → LOAD_CONST, STORE_NAME","x is 3"],"hl":[2]}},
      f: [["src","mem","good","Assign(BinOp) → LOAD_CONST, STORE_NAME"]], note: "ast.dump(ast.parse(\"x = 1 + 2\"))   ·   compile(src, \"<s>\", \"exec\")   ·   dis.dis(fn)", m: ["x = 1 + 2","Assign(BinOp) → LOAD_CONST, STORE_NAME","x is 3"] },
    { tag: "THEORY", n: "Code objects", h: "What does a function consist of?", 
      p: ["A function object wraps a **code object** (`fn.__code__`) plus runtime context (globals, defaults, closure cells). The code object is immutable and holds: `co_code` (the raw bytecode bytes), `co_consts` (constants used: numbers, strings, nested code objects for inner functions and comprehensions), `co_names` (global and attribute names), `co_varnames` (local variable names, parameters first), `co_freevars`/`co_cellvars` (closure variables), `co_argcount` and friends, `co_firstlineno` and a line table for tracebacks.",
          "This is why locals are fast: the compiler assigns each local a **slot index**, and `LOAD_FAST 0` reads slot 0 of the frame’s array, no dictionary lookup. Globals and builtins use `LOAD_GLOBAL` with a name lookup (cached since 3.11). Seeing `co_varnames` also explains `UnboundLocalError`: an assignment anywhere in the function makes the name local for the whole function."],
      c: ["key","`fn.__code__` holds everything that never changes: bytecode, constants, names, and the numbered places for the locals."], on: ["code"], o: {"mem":{"l":"Code objects","c":["def add(a, b): c = a + b","co_varnames = ('a', 'b', 'c')","c is place number 2"],"hl":[2]}},
      f: [["code","mem","good","co_varnames = ('a', 'b', 'c')"]], note: "f.__code__.co_varnames   ·   f.__code__.co_consts   ·   f.__code__.co_names", m: ["def add(a, b): c = a + b","co_varnames = ('a', 'b', 'c')","c is place number 2"] },
    { tag: "CONCEPT", n: "Reading dis", h: "How do you read bytecode?", 
      p: ["`dis.dis(fn)` prints one instruction per line: the **source line number** (when it changes), the **byte offset**, the **opcode name**, its **argument** (an index) and, in parentheses, the resolved meaning (the local name, constant value or operator). `>>` marks jump targets. CPython uses a **stack machine**: `LOAD_FAST a` and `LOAD_FAST b` push values (newer versions do both in one instruction), `BINARY_OP +` pops two and pushes the sum, `RETURN_VALUE` pops and returns.",
          "Patterns worth recognising: `LOAD_ATTR` for `obj.attr` (method calls use `LOAD_ATTR` with a method flag in 3.12, then `CALL`), `COMPARE_OP`, `POP_JUMP_IF_FALSE` for `if`, `FOR_ITER`/`JUMP_BACKWARD` for loops, `BUILD_LIST`, `LIST_APPEND` inside comprehensions, `STORE_FAST` for assignment. Since 3.12 comprehensions are **inlined** (PEP 709) instead of creating a hidden nested function, making them faster. `dis.Bytecode(fn)` gives the same data as objects for programmatic analysis."],
      c: ["key","Line, offset, instruction, argument, meaning. Loading puts something on the stack, an operation takes it off and puts the result back."], on: ["code"], o: {"mem":{"l":"Reading dis","c":["a + b","push a, push b, BINARY_OP +","the sum lies on top of the stack"],"hl":[2]}},
      f: [["code","mem","good","push a, push b, BINARY_OP +"]], note: "dis.dis(add)     # RESUME, LOAD_FAST a, LOAD_FAST b, BINARY_OP +, RETURN_VALUE", m: ["a + b","push a, push b, BINARY_OP +","the sum lies on top of the stack"] },
    { tag: "CONCEPT", n: "Frames", h: "Where do the local variables live?", 
      p: ["Each call creates a **frame**: a pointer to the code object, the **local variable slots**, the **value stack**, the instruction pointer, a reference to globals and builtins, and a link to the caller (`f_back`). In 3.11+ frames live in a contiguous per-thread “data stack” and are only materialised as full Python `frame` objects when something asks for them (tracebacks, `sys._getframe`, debuggers), which made calls much cheaper.",
          "Recursion depth is bounded by `sys.getrecursionlimit()` (default 1000) to protect the C stack; deep recursion raises `RecursionError`. In 3.11 pure-Python-to-Python calls no longer consume C stack (“inlined” calls in the eval loop), which is part of why recursion got faster. Generators and coroutines keep their frame alive between `next()` calls: that suspended frame is exactly what `yield` and `await` preserve."],
      c: ["key","One frame per call: places for the locals, a small stack, where we are, and who called. A generator keeps its frame."], on: ["frame"], o: {"mem":{"l":"Frames","c":["f calls g calls h","three frames, linked by f_back","the traceback shows just this chain"],"hl":[2]}},
      f: [["frame","mem","good","three frames, linked by f_back"]], note: "sys._getframe().f_code.co_name   ·   f.f_back.f_lineno   ·   gen.gi_frame.f_locals", m: ["f calls g calls h","three frames, linked by f_back","the traceback shows just this chain"] },
    { tag: "CONCEPT", n: "Names", h: "How does Python know whose x it is?", 
      p: ["Python decides **while compiling** where each name lives, and you can see the decision in the instruction. `LOAD_FAST`: a local variable, a numbered place. `LOAD_DEREF`: a variable of an outer function, kept in a **cell** that both functions share. `LOAD_GLOBAL`: first the dictionary of the module, then the built-ins. In a class body and at the top of a module there are no numbered places; there it is `LOAD_NAME`, and that looks in dictionaries.",
          "Two well-known riddles are solved by this. Whoever assigns a name anywhere in a function makes it local for the **whole** function, so reading it earlier gives an `UnboundLocalError`, even if there is a global of the same name. And closures in a loop all show the last value, because they share one cell and only look into it when they are called. In both cases the bytecode shows the reason in a single line, where a long discussion about “scope” would leave you guessing."],
      c: ["key","FAST: a numbered place. DEREF: a shared cell. GLOBAL: two dictionaries. It is decided before the first line runs."], on: ["code"], o: {"mem":{"l":"Names","c":["def f(): print(x); x = 1","LOAD_FAST x, and the place is still empty","UnboundLocalError"],"hl":[2]}},
      f: [["code","mem","good","LOAD_FAST x, and the place is still empty"]], note: "{i.opname for i in dis.get_instructions(f) if i.argval == \"x\"}", m: ["def f(): print(x); x = 1","LOAD_FAST x, and the place is still empty","UnboundLocalError"] },
    { tag: "THEORY", n: "Specialising interpreter", h: "Why does code get faster while it runs?", 
      p: ["PEP 659 made CPython 3.11 about 25% faster on average. Instructions that run often are **quickened**: after a warm-up count, a generic instruction like `BINARY_OP` is replaced in place by a **specialised** variant based on the types it actually saw: `BINARY_OP_ADD_INT`, `BINARY_OP_ADD_FLOAT`, `LOAD_ATTR_INSTANCE_VALUE`, `LOAD_GLOBAL_MODULE`, `CALL_PY_EXACT_ARGS`. Each specialised instruction checks its assumption cheaply (a “guard”); if it fails repeatedly, it **de-optimises** back to the generic form.",
          "See it with `dis.dis(fn, adaptive=True)` after calling the function a few dozen times. The practical lesson: code with **stable types** at each site (always ints here, always the same class there) runs faster than code that mixes types at the same instruction. That is also why the first hundred runs say little about the speed: measure only when the code is warm."],
      c: ["key","Instructions adapt to the types they see. If the types at one place stay the same, the code there gets faster."], on: ["eval"], o: {"mem":{"l":"Specialising interpreter","c":["add(1, 2) a hundred times","BINARY_OP → BINARY_OP_ADD_INT","add(\"a\", \"b\") a thousand times: BINARY_OP_ADD_UNICODE"],"hl":[2]}},
      f: [["eval","mem","good","BINARY_OP → BINARY_OP_ADD_INT"]], note: "for _ in range(100): add(1, 2)   then   dis.dis(add, adaptive=True)", m: ["add(1, 2) a hundred times","BINARY_OP → BINARY_OP_ADD_INT","add(\"a\", \"b\") a thousand times: BINARY_OP_ADD_UNICODE"] },
    { tag: "VERSION", n: "The JIT", h: "Does Python have a real compiler now?", v: "Python 3.15", 
      p: ["A JIT turns hot code into **machine code** while the program runs. CPython has had one since 3.13, as an experiment for which you had to build Python yourself. Since 3.14 it is contained in the official installers for Windows and macOS, but switched off: `PYTHON_JIT=1` in the environment switches it on. It follows a hot loop, writes down the small steps it takes, removes checks that are not needed twice, and copies prepared pieces of machine code one after the other. Hence the name **copy-and-patch**.",
          "Do not expect miracles. For 3.15 the documentation gives 7 to 8 % on average on Linux with x86-64, and 11 to 12 % on macOS with Apple’s chips; single programs range from somewhat slower to twice as fast. This is a different league from PyPy or from a loop in C, because the values remain Python objects. So for you: try it with your own program, measure, and decide then. And `sys._jit.is_enabled()` tells you what you are actually running; the underscore says that this may change."],
      c: ["key","Since 3.13 there is an experimental JIT, off by default. It brings some per cent, not a multiple. Measure with your own program."], on: ["eval"], o: {"mem":{"l":"The JIT","c":["a hot loop","trace, simplify, machine code","about 7 to 12 % on average in 3.15"],"hl":[2]}},
      f: [["eval","mem","good","trace, simplify, machine code"]], note: "PYTHON_JIT=1 python app.py   ·   sys._jit.is_available(), sys._jit.is_enabled()", m: ["a hot loop","trace, simplify, machine code","about 7 to 12 % on average in 3.15"] },
    { tag: "CONCEPT", n: "Zero-cost try", h: "What does a try block cost?", 
      p: ["Many people avoid `try` in hot code because it is said to be expensive. Look at the bytecode: since 3.11 there is **no instruction** for entering a `try`. The function carries a small table instead: “if something fails between here and there, go on over there”. As long as nothing happens, nobody looks at the table. So a `try` whose block succeeds costs practically nothing, and the code of the `except` lies out of the way at the end.",
          "It is different when the exception **is** raised. Then an object must be created, the traceback written, the table searched and the frames unwound, and that takes many times as long as a simple `if`. From this follows a useful rule of thumb. If the error is rare, take `try`: it costs nothing in the normal case and cannot be overtaken by another process. If every second value is bad, ask first: `d.get(key)` or `if key in d`."],
      c: ["key","A try that succeeds is free since 3.11. An exception that is raised is not. So: rare → try, frequent → ask first."], on: ["code"], o: {"mem":{"l":"Zero-cost try","c":["int(\"42\") in a try","no extra instruction","int(\"x\"): an object, a traceback, a search"],"hl":[2]}},
      f: [["code","mem","good","no extra instruction"]], note: "dis.Bytecode(f).exception_entries     # the table; empty without try", m: ["int(\"42\") in a try","no extra instruction","int(\"x\"): an object, a traceback, a search"] },
    { tag: "CASE", n: "Explaining speed", h: "Why is this line faster than that one?", 
      p: ["Why is a **local** variable faster than a global? `LOAD_FAST` (array index) vs `LOAD_GLOBAL` (dict lookup, even if cached). Why do people write `append = result.append` before a hot loop? It replaces `LOAD_ATTR` + method call setup per iteration with one `LOAD_FAST` (less important since 3.11, still measurable). Why is a **comprehension** faster than a for-loop with `.append`? It uses `LIST_APPEND`, a dedicated opcode, and (3.12) is inlined.",
          "Why is `x in some_set` fast but `x in some_list` slow? Both are one `CONTAINS_OP` instruction; the cost hides in the C implementation (hash lookup vs linear scan), which bytecode does not show. That is the limit of bytecode reasoning: it counts **instructions**, not the work inside each. Always confirm with `timeit`. Bytecode gives you the idea, the clock decides."],
      c: ["key","Few and cheap instructions in the hot loop are good. But what happens inside one instruction often counts far more."], on: ["code"], o: {"mem":{"l":"Explaining speed","c":["x in a list, x in a set","the same instruction: CONTAINS_OP","a million comparisons or one"],"hl":[2]}},
      f: [["code","mem","good","the same instruction: CONTAINS_OP"]], note: "LOAD_FAST (local) < LOAD_GLOBAL (cached) < LOAD_ATTR chains", m: ["x in a list, x in a set","the same instruction: CONTAINS_OP","a million comparisons or one"] },
    { tag: "CONCEPT", n: "Compile-time work", h: "What does the compiler do for you, and what not?", 
      p: ["The compiler does a few safe optimisations: **constant folding** (`60 * 60 * 24` becomes `86400`; `\"a\" * 3` becomes `\"aaa\"` for short results), converting `x in [1, 2, 3]` with a literal list into a tuple constant, dead-code elimination after `return`, and peephole jump optimisations. `if __debug__:` blocks and `assert` statements are removed under `python -O`, which is why you must never use `assert` for real validation.",
          "It does **not** inline functions, hoist loop invariants, or eliminate repeated attribute lookups, because Python semantics allow almost anything to change at runtime (a global can be rebound, `__getattr__` can have side effects). That dynamism is why CPython optimises at **runtime** (specialisation) rather than compile time, and why PyPy’s tracing JIT can be much faster on long-running loops."],
      c: ["warn","`python -O` removes every `assert`. So never check a password, a right or an input with assert."], on: ["ast"], o: {"mem":{"l":"Compile-time work","c":["60 * 60 * 24","LOAD_CONST 86400","calculated once, before the start"],"hl":[2]}},
      f: [["ast","mem","good","LOAD_CONST 86400"]], note: "python -O app.py     # assert user.is_admin is simply gone", m: ["60 * 60 * 24","LOAD_CONST 86400","calculated once, before the start"] },
    { tag: "CONCEPT", n: ".pyc files", h: "What is in the folder __pycache__?", 
      p: ["Compiling is cheap but not free, so CPython caches code objects on disk: importing `utils.py` writes `__pycache__/utils.cpython-314.pyc`, a marshalled code object with a header containing a magic number (bytecode version) and either the source **mtime and size** or a **hash** (PEP 552). On the next import, if the header matches, CPython loads the .pyc and skips parsing and compiling. The main script is never cached, only imported modules.",
          "Practical consequences: bytecode is **version-specific** (a 3.13 .pyc is useless to 3.14); deleting `__pycache__` is always safe; Docker images can precompile with `python -m compileall` for faster cold starts; `PYTHONDONTWRITEBYTECODE=1` disables writing (useful in read-only containers); and .pyc files are not obfuscation: `dis` or decompilers recover the logic easily. Whoever gets the file can read your program."],
      c: ["key","The translated code object, stored for one Python version and checked against the source. You may delete it at any time."], on: ["code"], o: {"mem":{"l":".pyc files","c":["import utils","header fits: load, otherwise translate","the next start is quicker"],"hl":[2]}},
      f: [["code","mem","good","header fits: load, otherwise translate"]], note: "__pycache__/utils.cpython-314.pyc   ·   python -m compileall src/", m: ["import utils","header fits: load, otherwise translate","the next start is quicker"] },
    { tag: "PROBLEM", n: "Misreading dis", h: "Which conclusions are wrong?", 
      p: ["Three common mistakes: (1) counting instructions as if each costs the same: `CALL` into a Python function or `CONTAINS_OP` on a list can be thousands of times more expensive than `LOAD_FAST`. (2) Assuming `dis` output is stable: opcodes change in every minor version (3.11 replaced `BINARY_ADD` etc. with `BINARY_OP`, 3.12 changed `LOAD_ATTR`/`LOAD_METHOD`, 3.13 changed more), so code that inspects bytecode breaks between versions. (3) Thinking a single bytecode is thread-safe “so my operation is atomic”: your operation is usually many bytecodes.",
          "Use bytecode for **understanding** (why `UnboundLocalError`, why closures use `LOAD_DEREF`, why a comprehension has its own scope) and for **teaching**; use profilers and `timeit` for performance decisions. The same holds for tools: coverage and debuggers no longer count instructions themselves, they register with `sys.monitoring` (3.12), and the interpreter tells them about lines, calls and returns. That is quicker and survives a new version."],
      c: ["warn","Instructions are not equally expensive, they change with each version, and one line is several of them."], bad: ["eval"], o: {"mem":{"l":"Misreading dis","c":["n = n + f()","load, call, add, store","four chances for another thread in between"],"hl":[2]}},
      f: [["eval","mem","bad","load, call, add, store"]], note: "BINARY_ADD (up to 3.10)  →  BINARY_OP + (3.11)  →  BINARY_OP_ADD_INT while running", m: ["n = n + f()","load, call, add, store","four chances for another thread in between"] },
    { tag: "INTERVIEW", n: "Interview angle", h: "Is Python compiled or interpreted?", 
      p: ["“Is Python compiled or interpreted?” Both: CPython compiles to bytecode, then interprets bytecode (with runtime specialisation, and an optional JIT in 3.13+). “What is in a .pyc?” A marshalled code object plus a validation header. “Why is my `x += 1` racy?” Several bytecodes. “Why does `def f(): print(x); x = 1` fail?” The compiler marks `x` local for the whole function (`co_varnames`), so `LOAD_FAST` finds an empty slot.",
          "“How does a closure find its variable?” Cells: the outer function stores into a cell (`STORE_DEREF`), the inner one reads with `LOAD_DEREF` from `__closure__`. “Why is Python slower than C?” Dynamic typing means each operation dispatches on types at runtime, objects are heap-allocated with refcounts, and the eval loop has overhead per instruction; specialisation and JITs attack exactly those costs."],
      c: ["key","Both: compiled to bytecode, then interpreted. Locals by number, closures by cell, globals by name."], on: ["code"], o: {"mem":{"l":"Interview angle","c":["“compiled or interpreted?”","bytecode, loop, adapting, optional JIT","four sentences, and you have shown the whole path"],"hl":[2]}},
      f: [["code","mem","good","bytecode, loop, adapting, optional JIT"]], note: "def f(): print(x); x = 1     # UnboundLocalError: x is in co_varnames", m: ["“compiled or interpreted?”","bytecode, loop, adapting, optional JIT","four sentences, and you have shown the whole path"] },
    { tag: "RECAP", n: "Recap", h: "What do you take along?", 
      p: ["Your file becomes a tree, the tree becomes code objects, and a loop runs their instructions, one frame for each call. The compiler decides early where a name lives, folds constants, and does little else, because in Python almost anything may still change later. What makes code fast therefore happens **while it runs**: instructions adapt to the types they see, and with the JIT they may even become machine code.",
          "Use `dis` to **understand**: why a name is unbound, why a closure sees the last value, why an update can get lost. Do not use it to judge speed, for a single instruction may hide a million comparisons; there you need a clock. And never build on the exact instructions, because each version changes them. If you want to see all of this from the side of C, read on in the module CPython from the Inside."],
      c: ["key","Read bytecode to understand, measure to optimise."], on: ["src"], o: {"mem":{"l":"Recap","c":["a strange behaviour","dis.dis(fn) on three lines","the reason, in one instruction"],"hl":[2]}},
      f: [["src","mem","good","dis.dis(fn) on three lines"]], note: "python -m dis app.py", m: ["a strange behaviour","dis.dis(fn) on three lines","the reason, in one instruction"],
      table: [["Concept","Detail"],["Pipeline","tokens → AST → code object → eval loop"],["Code object","bytecode, consts, names, local slots"],["Frame","locals, value stack, instruction pointer"],["dis","stack-machine instructions per line"],["3.11+","specialising adaptive interpreter (PEP 659)"],["Compiler","constant folding; no inlining"],[".pyc","cached code object per Python version"],["try","a table, no cost without an error (3.11)"],["JIT","experimental, off by default: PYTHON_JIT=1"]] },
  ],
  code: { title: 'PYTHON', name: "main.py", src: `import ast, dis, sys

print(ast.unparse(ast.parse("total=price*qty+60*60")), "|", type(ast.parse("a+b").body[0].value).__name__)

def names(f, **kw): return [i.opname for i in dis.get_instructions(f, **kw)]
def add(a, b):
    c = a + b
    return c
code = add.__code__
print(code.co_varnames, code.co_argcount, "BINARY_OP" in names(add))

for _ in range(100): add(1, 2)                        # one place, always int
print("ints   :", [n for n in names(add, adaptive=True) if n.startswith("BINARY_OP")])
for _ in range(5000): add("a", "b")                   # now always str
print("strings:", [n for n in names(add, adaptive=True) if n.startswith("BINARY_OP")])

day = compile("x = 60 * 60 * 24", "<s>", "exec")      # calculated before the start
print("folded:", 86400 in day.co_consts, " multiplies:", "BINARY_OP" in names(day))

x = "global"
def reads(): return x
def assigns():
    print(x)
    x = 1
def outer():
    n = 0
    def inner(): return n
    return inner
def how(f, name): return [i.opname.split("_")[1] for i in dis.get_instructions(f) if i.argval == name and i.opname.startswith("LOAD")]
print(how(reads, "x"), how(assigns, "x"), how(outer(), "n"))
try: assigns()
except UnboundLocalError as e: print("UnboundLocalError:", e)`, out: `total = price * qty + 60 * 60 | BinOp
('a', 'b', 'c') 2 True
ints   : ['BINARY_OP_ADD_INT']
strings: ['BINARY_OP_ADD_UNICODE']
folded: True  multiplies: False
['GLOBAL'] ['FAST'] ['DEREF']
UnboundLocalError: cannot access local variable 'x' where it is not associated with a value
` },
  codes: [{ title: 'PYTHON', name: "mini_vm.py", src: `import operator

def compile_expr(node):
    """('+', 2, ('*', 'x', 3)) becomes instructions for a stack machine, as CPython does it."""
    if isinstance(node, tuple):
        op, left, right = node
        if isinstance(left, int) and isinstance(right, int):          # constant folding
            return [("LOAD_CONST", OPS[op](left, right))]
        return compile_expr(left) + compile_expr(right) + [("BINARY_OP", op)]
    return [("LOAD_CONST", node)] if isinstance(node, int) else [("LOAD_FAST", node)]

OPS = {"+": operator.add, "*": operator.mul}

def run(code, local, show=False):
    stack = []
    for name, arg in code:
        if name == "LOAD_CONST": stack.append(arg)
        elif name == "LOAD_FAST": stack.append(local[arg])
        else:
            right, left = stack.pop(), stack.pop()
            stack.append(OPS[arg](left, right))
        if show: print(f"{name:10} {arg!s:3} {stack}")
    return stack.pop()

code = compile_expr(("+", ("*", 60, 60), ("*", "x", 3)))
print(run(code, {"x": 5}, show=True))

import dis, sys                                                        # and the real one, step by step
def real(x): return 60 * 60 + x * 3
print([(i.opname.split("_")[0], i.argrepr) for i in dis.get_instructions(real) if i.opname == "BINARY_OP"], real(5))`, out: `LOAD_CONST 3600 [3600]
LOAD_FAST  x   [3600, 5]
LOAD_CONST 3   [3600, 5, 3]
BINARY_OP  *   [3600, 15]
BINARY_OP  +   [3615]
3615
[('BINARY', '*'), ('BINARY', '+')] 3615
` }, { title: 'PYTHON', name: "table.py", src: `import dis, marshal, sys, timeit

def plain(x): return int(x)
def guarded(x):
    try: return int(x)
    except ValueError: return 0
def names(f): return [i.opname for i in dis.get_instructions(f)]

n = names(guarded)
print("the same until return:", names(plain) == n[:n.index("RETURN_VALUE") + 1])
print("tables:", len(dis.Bytecode(plain).exception_entries), len(dis.Bytecode(guarded).exception_entries) > 0)

good = min(timeit.repeat(lambda: guarded("42"), number=20_000, repeat=5))
bad = min(timeit.repeat(lambda: guarded("x"), number=20_000, repeat=5))
print("an exception costs clearly more:", bad > good * 1.5)

data = marshal.dumps(compile("print(6 * 7)", "<cached>", "exec"))      # what lies in a .pyc after the header
exec(marshal.loads(data))

events = []
mon = sys.monitoring                                                   # 3.12: how coverage and debuggers listen
mon.use_tool_id(3, "demo")
mon.register_callback(3, mon.events.PY_START, lambda code, offset: events.append(code.co_name))
mon.set_local_events(3, guarded.__code__, mon.events.PY_START)
guarded("1"); plain("1"); guarded("2")
mon.set_local_events(3, guarded.__code__, 0); mon.free_tool_id(3)
print("heard:", events)`, out: `the same until return: True
tables: 0 True
an exception costs clearly more: True
42
heard: ['guarded', 'guarded']
` }],
  quiz: [["Why is LOAD_FAST faster than LOAD_GLOBAL?",["It is cached on disk","Locals are array slots, globals need a name lookup","It skips type checks"],1,"The compiler assigns locals fixed slot indexes."],["What did 3.11’s PEP 659 add?",["A JIT for all code","A specialising adaptive interpreter","Removal of the GIL"],1,"Instructions specialise to observed types."],["What does python -O remove?",["Comments","assert statements and __debug__ blocks","Type hints"],1,"Never validate input with assert."]],
  cheat: ["Text → tokens → AST → code object → loop: one frame per call, with places for locals and a stack.","`dis.dis(f)`: line, offset, instruction, argument, (meaning). `dis.dis(f, adaptive=True)`: what it has become.","Names: `LOAD_FAST` local, `LOAD_DEREF` closure, `LOAD_GLOBAL` module or built-in. Decided when compiling.","`UnboundLocalError`: an assignment anywhere in the function makes the name local everywhere in it.","3.11+: instructions adapt to the types they see. Always the same types at one place = faster.","JIT: since 3.13, off by default, `PYTHON_JIT=1`; some per cent on average.","`try` without an error costs nothing (3.11), a raised exception does. `python -O` removes every `assert`.","`.pyc`: stored code object per version, may be deleted, protects nothing."],
}),
/* == end bytecode == */
/* == memory-gc == */
'memory-gc': lesson({
  min: 36,
  learn: ["Explain reference counting and when objects are freed","Explain why cycles need the generational garbage collector","Use weakref for caches and back-references without leaks","Explain small-int caching, string interning and why is on literals is wrong","Measure memory with sys.getsizeof, tracemalloc and gc tools","Diagnose common memory leaks in long-running services"],
  met: ["Input", "Operation", "Result"],
  boxes: [["name","Names","key","references"],["obj","Object","layers","ob_refcnt"],["cyc","Cycle","route","a ↔ b"],["gc","Cycle GC","search","gen 0/1/2"],["weak","weakref","eye","no ownership"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Refcounting", h: "When does an object disappear?", 
      p: ["Every CPython object carries a **reference count**: the number of references pointing at it from names, containers, attributes, frames and C code. Binding `a = [1]` sets the count to 1, `b = a` makes it 2, `del a` drops it to 1, and when it reaches **0 the object is freed immediately**, its `__del__` (if any) runs, and the references it held are decremented in turn. `sys.getrefcount(x)` shows the count (often one higher than you expect, because the argument itself is a reference too).",
          "Immediacy is the big advantage over tracing collectors: files closed by going out of scope are closed **right then** in CPython, memory is returned predictably, and there are no long pauses. The costs: every assignment and container operation touches counts (cache traffic, and the reason for the GIL), and **reference cycles** never reach zero on their own."],
      c: ["key","Count at 0: the object is freed at once. That is predictable, and it is how most objects go."], on: ["obj"], o: {"mem":{"l":"Refcounting","c":["a = []; b = a","del a: count 1","b = None: count 0, freed at once"],"hl":[2]}},
      f: [["obj","mem","good","del a: count 1"]], note: "a = []; b = a   →  2      del a   →  1      b = None   →  0, freed", m: ["a = []; b = a","del a: count 1","b = None: count 0, freed at once"] },
    { tag: "PROBLEM", n: "Cycles", h: "Who holds on to whom?", 
      p: ["A cycle is any loop of references: `a.partner = b; b.partner = a`, a node whose children point back to their parent, an exception object stored in a local variable of the frame its traceback references, a closure referring to an object that holds the closure, or a list that contains itself. When the outside names go away, each object in the loop still has a refcount of at least 1 from its neighbour, so refcounting alone never frees them.",
          "Cycles are common in real code: trees with parent pointers, doubly linked lists, observer patterns where subjects and observers reference each other, ORM sessions and identity maps, and caught exceptions (`except E as e:` is cleared automatically at the end of the block for exactly this reason). So a cycle is not a mistake. It is only something that counting cannot tidy up."],
      c: ["warn","Parents and children, observers, lists that contain themselves, stored tracebacks: they hold each other, and the count never reaches 0."], bad: ["cyc"], o: {"mem":{"l":"Cycles","c":["a.partner = b; b.partner = a","del a, b","both still have a count of 1"],"hl":[2]}},
      f: [["cyc","mem","bad","del a, b"]], note: "a.partner = b; b.partner = a; del a, b       # unreachable, but not freed", m: ["a.partner = b; b.partner = a","del a, b","both still have a count of 1"] },
    { tag: "CONCEPT", n: "Cycle GC", h: "How do you find what nobody can reach?", 
      p: ["The `gc` module implements a collector **only for container objects** (lists, dicts, instances, etc.; ints and strings cannot form cycles and are not tracked). It finds groups of objects that are only referenced from **inside** the group: for each tracked object it copies the refcount, subtracts references coming from other tracked objects, and anything left with zero external references and not reachable from an object that has external references is garbage. Those objects are then freed (finalizers run first, PEP 442).",
          "Objects are grouped into **generations** (0, 1, 2) by age, on the observation that most objects die young. A collection of generation 0 runs when allocations minus deallocations exceed a threshold (`gc.get_threshold()`, `(2000, 10, 10)` in 3.14.11 and 3.15); survivors move to older generations, which are collected less often. 3.14.0 replaced this by an incremental collector with only two generations, but because of growing memory in production 3.14.5 went back to the generations, and 3.15 uses them too. The principle, find unreachable cycles periodically, stays."],
      c: ["key","The collector subtracts all references from inside the group. What is left at 0, and cannot be reached from outside, is garbage."], on: ["gc"], o: {"mem":{"l":"Cycle GC","c":["x ↔ y, counts 1 and 1","minus the references from inside: 0 and 0","nobody outside: both are freed"],"hl":[2]}},
      f: [["gc","mem","good","minus the references from inside: 0 and 0"]], note: "gc.get_threshold() → (2000, 10, 10)   ·   gc.collect() → number of unreachable objects found", m: ["x ↔ y, counts 1 and 1","minus the references from inside: 0 and 0","nobody outside: both are freed"] },
    { tag: "SOLUTION", n: "weakref", h: "How do you point at something without holding it?", 
      p: ["A **weak reference** points to an object without increasing its refcount. `r = weakref.ref(obj)` gives a callable returning the object or `None` once it has been freed. `weakref.WeakValueDictionary` (cache that does not keep values alive), `WeakKeyDictionary` (attach data to objects you do not own without extending their life), `WeakSet` (observers that disappear when unused) and `weakref.finalize(obj, callback)` (cleanup when an object dies, more reliable than `__del__`) cover most needs.",
          "Use them to **break cycles by design**: a child holds a weak reference to its parent; a subject keeps observers in a `WeakSet`; a cache maps ids to objects via `WeakValueDictionary` so it never becomes the only thing keeping big objects alive. Not every object supports weak references: ints, strings, tuples and classes using `__slots__` without `\"__weakref__\"` do not."],
      c: ["key","A weak reference does not count. Good for the way back to the parent, for observers and for caches."], on: ["weak"], o: {"mem":{"l":"weakref","c":["child → parent by weakref","the parent is dropped","child._parent() returns None"],"hl":[2]}},
      f: [["weak","mem","good","the parent is dropped"]], note: "self._parent = weakref.ref(parent) if parent else None", m: ["child → parent by weakref","the parent is dropped","child._parent() returns None"] },
    { tag: "CONCEPT", n: "__del__", h: "Can you rely on __del__?", 
      p: ["`__del__` runs when an object is about to be destroyed: immediately on refcount zero, or during a GC pass for cyclic garbage. It is **not** a destructor you can rely on for resource cleanup: at interpreter shutdown module globals may already be `None`, exceptions in `__del__` are printed and ignored, and resurrecting `self` (storing it somewhere) is legal but confusing. Since 3.4 (PEP 442) objects with `__del__` in cycles are collected; before that they leaked into `gc.garbage`.",
          "For deterministic cleanup use **context managers** (`with open(...)`) or explicit `close()` methods; for “clean up when this object dies” use `weakref.finalize`, which is guaranteed to run at most once, can be called early, and runs at exit for objects still alive (if `atexit` is true). `tempfile.TemporaryDirectory` uses exactly this pattern. So you need `__del__` itself almost never."],
      c: ["warn","`with` for everything that must be released, `weakref.finalize` as a safety net. Never only `__del__`."], bad: ["obj"], o: {"mem":{"l":"__del__","c":["file = Report(path), then an error","__del__ comes some time, or never","with: closed in any case"],"hl":[2]}},
      f: [["obj","mem","bad","__del__ comes some time, or never"]], note: "self._cleanup = weakref.finalize(self, shutil.rmtree, path)", m: ["file = Report(path), then an error","__del__ comes some time, or never","with: closed in any case"] },
    { tag: "CONCEPT", n: "Interning", h: "Why is “is” sometimes true for numbers?", 
      p: ["CPython creates small integers in advance, **-5 to 256**, since 3.15 up to 1024, and reuses them, so `a = 256; b = 256; a is b` is True while the same with `100000` may be False (or True, if both constants come from the same code object, which shares constants). Strings that look like identifiers are often **interned** (one shared copy) automatically, and `sys.intern(s)` interns any string explicitly, which saves memory and makes dict lookups faster when the same strings repeat millions of times (CSV column values, JSON keys).",
          "These are **implementation details**: never use `is` to compare numbers or strings; use `==`. `is` is for identity, with singletons like `None`, `True`, `False`, `Ellipsis` and sentinel objects. Since 3.12 (PEP 683) such singletons and small ints are **immortal**: their refcount is never modified, which avoids cache-line contention between threads and is a prerequisite for free-threading."],
      c: ["warn","Compare values with `==`. `is` belongs to `None` and to sentinels, or your program depends on the version of Python."], on: ["obj"], o: {"mem":{"l":"Interning","c":["int(\"1000\") is int(\"1000\")","3.14: False","3.15: True"],"hl":[2]}},
      f: [["obj","mem","good","3.14: False"]], note: "x = int(\"256\"); y = int(\"256\"); x is y   → True        x == y   → always right", m: ["int(\"1000\") is int(\"1000\")","3.14: False","3.15: True"] },
    { tag: "VERSION", n: "Counting today", h: "Can you still trust getrefcount?", v: "Python 3.14", 
      p: ["In many books you read: “the answer is one too high, because of the argument”. Since 3.14 that is no longer always so. The compiler notices when a local variable certainly lives long enough, and then only **borrows** the reference instead of counting it. So within a function `sys.getrefcount(a)` may give 1, where 3.13 gave 2. For immortal objects such as `None` or small ints you see a huge number that means nothing. In your tests, compare **before and after**, never with a fixed number.",
          "In the builds without a GIL it goes further. There an object has two counts, one for the thread that created it and one for all others, and for functions and modules the counting is postponed until the collector comes. So an object may live a little longer than its last name. And PyPy does not count at all. All these Pythons keep the same promise, and only this one: what you can still reach stays alive. Whoever needs something to happen **at a certain moment** writes `with`."],
      c: ["key","The number itself is a detail of one version. You can only rely on this: reachable objects live. For a fixed moment use `with`."], on: ["obj"], o: {"mem":{"l":"Counting today","c":["a = []; sys.getrefcount(a) in a function","3.13: 2","3.14: 1"],"hl":[2]}},
      f: [["obj","mem","good","3.13: 2"]], note: "before = sys.getrefcount(x); keep(x); assert sys.getrefcount(x) == before      # does keep() hold on to it?", m: ["a = []; sys.getrefcount(a) in a function","3.13: 2","3.14: 1"] },
    { tag: "CONCEPT", n: "Measuring", h: "Where has the memory gone?", 
      p: ["`sys.getsizeof(obj)` gives the **shallow** size: a list reports its pointer array, not the objects it points to (a list of 1,000 strings is about 8 KB plus every string separately). For deep sizes, walk references or use `pympler.asizeof`. `tracemalloc.start()` then `snapshot = tracemalloc.take_snapshot(); snapshot.statistics(\"lineno\")[:10]` shows which **source lines** allocated the most memory, and comparing two snapshots pinpoints growth: the standard leak-hunting tool.",
          "`gc.get_objects()`, `gc.get_referrers(obj)` and `objgraph.show_backrefs` answer “who keeps this alive?”. In production, track RSS over time (memory that never comes back after load spikes may be allocator fragmentation rather than a leak: CPython’s `pymalloc` keeps arenas for small objects and returns them to the OS only when completely empty). The lesson “Memory Profiling & Leaks” shows these tools at work."],
      c: ["key","`getsizeof` shows only the outermost object. `tracemalloc` compares two moments, line by line. `gc.get_referrers` tells who holds something."], on: ["obj"], o: {"mem":{"l":"Measuring","c":["a list of 1,000 strings","getsizeof: about 8 KB","with the strings: about 60 KB"],"hl":[2]}},
      f: [["obj","mem","good","getsizeof: about 8 KB"]], note: "for s in after.compare_to(before, \"lineno\")[:5]: print(s)", m: ["a list of 1,000 strings","getsizeof: about 8 KB","with the strings: about 60 KB"] },
    { tag: "SOLUTION", n: "Saving memory", h: "How do you get a million objects into memory?", 
      p: ["First ask whether they must all be there at the same time. A generator, a loop over the file, `fetchmany` from the database: whoever handles one after the other needs the memory for **one**. If they must all be there, look at the single object. An ordinary instance brings along room for a dictionary. With `__slots__`, or `@dataclass(slots=True)`, only the fields themselves are stored, and that often saves a third to a half. A tuple is small as well, but you lose the names.",
          "The biggest step is to have no objects at all. A list of a million floats is a million separate objects plus a million pointers to them, about 32 MB. An `array(\"d\")` or a NumPy array puts the bare numbers side by side: 8 MB, and the collector has nothing to look through. For texts that repeat, such as countries or states, one shared copy is enough: `sys.intern`, or a small dictionary. So: fewer at once, smaller ones, and best none at all."],
      c: ["key","Generator instead of list, slots instead of a dictionary per object, array instead of a million single numbers."], on: ["obj"], o: {"mem":{"l":"Saving memory","c":["a million floats","list: about 32 MB","array(\"d\"): 8 MB"],"hl":[2]}},
      f: [["obj","mem","good","list: about 32 MB"]], note: "@dataclass(slots=True)  class Point: x: float; y: float", m: ["a million floats","list: about 32 MB","array(\"d\"): 8 MB"] },
    { tag: "PROBLEM", n: "Not given back", h: "Why does the process stay so large?", 
      p: ["You delete a huge list, and the operating system still reports 2 GB. That need not be a leak. CPython does not give memory back piece by piece; it keeps it in **arenas**, blocks of up to 1 MB, for the next small objects. Such an arena can only be returned when it is completely empty, and a single surviving string is enough to hold it. The C library below keeps some back as well. So after a peak the process stays large, although Python could reuse the space at once.",
          "How do you tell it from a leak? Repeat the same work several times. If the memory rises once and then **stays level**, it is the peak. If it rises with every round, something is being kept. For a true peak only one thing helps: let it happen elsewhere. Do the large job in a process of its own that ends afterwards, or restart workers regularly, `max_requests` in Gunicorn and `max_tasks_per_child` in process pools. Better still, process in portions, and there is no peak."],
      c: ["warn","High after a peak and then level: normal. Rising with every round: a leak. Large jobs belong in a process that ends."], bad: ["obj"], o: {"mem":{"l":"Not given back","c":["a report needs 2 GB once","deleted, yet the process stays at 1.8 GB","the second report needs no more"],"hl":[2]}},
      f: [["obj","mem","bad","deleted, yet the process stays at 1.8 GB"]], note: "ProcessPoolExecutor(max_tasks_per_child=100)     # each worker is replaced after 100 tasks", m: ["a report needs 2 GB once","deleted, yet the process stays at 1.8 GB","the second report needs no more"] },
    { tag: "CASE", n: "Leak hunting", h: "What grows in a service that runs for weeks?", 
      p: ["Memory that grows forever in a long-running process is almost never a refcount bug in CPython; it is a **reference you are keeping**: (1) an **unbounded cache** (`@lru_cache(maxsize=None)` on a method keyed by `self` keeps every instance alive forever), (2) a module-level list or dict that only grows (metrics, “seen ids”), (3) **listeners/observers** registered and never removed, (4) **stored exceptions or tracebacks** (they reference every frame and its locals), (5) threads or tasks that never finish, holding their frames.",
          "The workflow: reproduce with load, take tracemalloc snapshots before and after, find the growing line, then use `gc.get_referrers` or objgraph to see who holds the objects, and fix ownership (bound the cache, use weak references, unregister listeners, clear tracebacks with `e.__traceback__ = None` or `traceback.clear_frames`). Then run the same load once more and look whether the line stays flat."],
      c: ["warn","The usual suspects: caches without a limit, `lru_cache` on methods, lists in modules, listeners never removed, stored exceptions."], bad: ["name"], o: {"mem":{"l":"Leak hunting","c":["lru_cache(maxsize=None) on a method","self is part of the key","no instance is ever freed"],"hl":[2]}},
      f: [["name","mem","bad","self is part of the key"]], note: "self.get = functools.lru_cache(maxsize=1000)(self._get)     # a cache of its own for each instance", m: ["lru_cache(maxsize=None) on a method","self is part of the key","no instance is ever freed"] },
    { tag: "TRADE-OFF", n: "Tuning the GC", h: "Should you switch the collector off?", 
      p: ["The cycle collector costs CPU: generation-2 collections in processes with millions of objects can pause for tens or hundreds of milliseconds. Some large services tune it: Instagram famously **disabled** GC (`gc.disable()`) and later used `gc.freeze()` (3.7+) to move all objects created at start-up into a permanent generation, which avoids copy-on-write page touches in forked workers and skips scanning long-lived objects.",
          "Options: raise thresholds (`gc.set_threshold(50_000, 20, 20)`) for allocation-heavy batch jobs, call `gc.collect()` at known-idle points, `gc.freeze()` after loading in pre-fork servers, or reduce the number of container objects (tuples instead of lists, `__slots__`, NumPy arrays instead of lists of floats). Only tune after measuring with `gc.callbacks` or `gc.set_debug(gc.DEBUG_STATS)`: disabling GC with real cycles turns them into leaks."],
      c: ["key","First measure whether it costs anything. Then thresholds, `gc.freeze()` before a fork, or fewer containers. Off only if you have no cycles."], on: ["gc"], o: {"mem":{"l":"Tuning the GC","c":["3 million objects loaded at the start","gc.freeze()","the collector never looks at them again"],"hl":[2]}},
      f: [["gc","mem","good","gc.freeze()"]], note: "load_app(); gc.collect(); gc.freeze()     # then fork the workers", m: ["3 million objects loaded at the start","gc.freeze()","the collector never looks at them again"] },
    { tag: "INTERVIEW", n: "Interview angle", h: "What does del really do?", 
      p: ["“How does Python manage memory?” Private heap, refcounting for immediate reclamation, a generational cycle collector for reference cycles, and `pymalloc` for small objects (≤512 bytes) in pools and arenas. “When is `__del__` called?” When the refcount hits zero, or when the GC collects a cycle, or maybe never at shutdown. “Why is `a is b` True for 256 and maybe False for 100000?” Small-int cache, an implementation detail.",
          "“How do you find a memory leak?” tracemalloc snapshot comparison, then referrer graphs. “What is a weak reference for?” Caches, observers and back-references that should not keep objects alive. “Does `del x` free memory?” It removes one reference; the object is freed only if that was the last one. Three sentences on counting, cycles and kept references cover nearly every question on this topic."],
      c: ["key","`del` removes a name, not an object. The object goes with its last reference, or when the collector finds the cycle."], on: ["name"], o: {"mem":{"l":"Interview angle","c":["del x","count minus 1","freed only if it was the last one"],"hl":[2]}},
      f: [["name","mem","good","count minus 1"]], note: "x = y = []; del x; y   → []       # still there", m: ["del x","count minus 1","freed only if it was the last one"] },
    { tag: "RECAP", n: "Recap", h: "What do you take along?", 
      p: ["CPython frees most objects **at once**, by counting references. Only cycles need the collector, which looks from time to time for groups that nobody outside can reach. You can help by design: the way back to the parent, observers and caches hold their objects only weakly. And whatever must be released at a certain moment, a file, a lock, a connection, belongs in a `with`, because neither counting nor the collector promises you a moment on every Python.",
          "If memory grows, look for the reference that you are keeping yourself: a cache without a limit, a list in a module, a listener that was never removed. `tracemalloc` shows the line, `gc.get_referrers` the holder. If it only stays high after a peak, that is normal. And before you tune the collector, measure whether it costs anything at all. Next we turn to time: how do you find out what makes a program slow?"],
      c: ["key","Counting frees at once, the collector frees cycles, and leaks are references that you keep."], on: ["name"], o: {"mem":{"l":"Recap","c":["memory rises every hour","two snapshots, compare_to","one line in cache.py"],"hl":[2]}},
      f: [["name","mem","good","two snapshots, compare_to"]], note: "tracemalloc.start(); before = tracemalloc.take_snapshot()", m: ["memory rises every hour","two snapshots, compare_to","one line in cache.py"],
      table: [["Mechanism","Detail"],["Refcounting","immediate free at 0; deterministic"],["Cycles","need the generational GC"],["gc thresholds","(700, 10, 10); generations by age"],["weakref","caches, observers, parent links"],["__del__","unreliable; prefer with/finalize"],["Interning","-5..256 cached; compare with =="],["Tools","getsizeof (shallow), tracemalloc, gc.get_referrers"],["Small objects","__slots__, array, generators"]] },
  ],
  code: { title: 'PYTHON', name: "main.py", src: `import gc, sys, weakref

class Node:
    def __init__(self, name): self.name, self.partner = name, None
    def __repr__(self): return f"Node({self.name})"

def counting():
    a = []
    first = sys.getrefcount(a)
    b = [a, a]                                            # two more references
    return sys.getrefcount(a) - first
print("two more:", counting())

log = []
n = Node("single"); weakref.finalize(n, log.append, "freed at once")
del n
print(log)

gc.disable()                                              # so that it does not come by chance
x, y = Node("x"), Node("y")
x.partner, y.partner = y, x                               # a cycle
probe = weakref.ref(x)
del x, y
print("nobody can reach it, but:", probe())
print("found at least:", gc.collect() >= 2, " now:", probe())
gc.enable()

class Child:
    def __init__(self, parent): self._parent = weakref.ref(parent)
class Parent:
    def __init__(self): self.children = [Child(self)]     # down strong, up weak: no cycle
p = Parent(); child = p.children[0]; gone = weakref.ref(p)
del p
print("parent freed without the collector:", gone() is None, child._parent())

big = [int(s) for s in ("100000", "100000")]
print("is:", big[0] is big[1], " ==:", big[0] == big[1])`, out: `two more: 2
['freed at once']
nobody can reach it, but: Node(x)
found at least: True  now: None
parent freed without the collector: True None
is: False  ==: True
` },
  codes: [{ title: 'PYTHON', name: "collector.py", src: `def find_garbage(objects, refs):
    """The idea of the cycle collector. refs: who points at whom; 'outside' stands for your variables."""
    count = {o: sum(targets.count(o) for targets in refs.values()) for o in objects}
    print("counts       ", count)
    inside = dict(count)
    for o in objects:                                     # 1. subtract the references from inside
        for target in refs.get(o, []): inside[target] -= 1
    print("from outside ", inside)
    alive, todo = set(), [o for o in objects if inside[o] > 0]
    while todo:                                           # 2. what can be reached from there is alive
        o = todo.pop()
        if o not in alive:
            alive.add(o); todo += refs.get(o, [])
    return sorted(set(objects) - alive)

print("garbage:", find_garbage("abcd", {"outside": ["c"], "a": ["b"], "b": ["a"], "c": ["d"], "d": ["c"]}))

import functools, gc, weakref                             # a leak by lru_cache, and the way out
class Leaky:
    @functools.lru_cache(maxsize=None)
    def get(self, key): return key * 2
class Fine:
    def __init__(self): self.get = functools.lru_cache(maxsize=100)(self._get)
    def _get(self, key): return key * 2
for cls in (Leaky, Fine):
    o = cls(); o.get(1); r = weakref.ref(o)
    del o; gc.collect()
    print(f"{cls.__name__:6} still in memory: {r() is not None}")`, out: `counts        {'a': 1, 'b': 1, 'c': 2, 'd': 1}
from outside  {'a': 0, 'b': 0, 'c': 1, 'd': 0}
garbage: ['a', 'b']
Leaky  still in memory: True
Fine   still in memory: False
` }, { title: 'PYTHON', name: "sizes.py", src: `import sys, tracemalloc
from array import array
from dataclasses import dataclass

@dataclass
class Plain: x: float; y: float; z: float
@dataclass(slots=True)
class Slim: x: float; y: float; z: float

def memory(make):
    """Bytes that are still there after make(), divided by the number of entries."""
    tracemalloc.start()
    before = tracemalloc.get_traced_memory()[0]
    kept = make()
    size = tracemalloc.get_traced_memory()[0] - before
    tracemalloc.stop()
    return size / 10_000

plain = memory(lambda: [Plain(1.5, 2.5, 3.5) for _ in range(10_000)])
slim = memory(lambda: [Slim(1.5, 2.5, 3.5) for _ in range(10_000)])
print("slots need clearly less:", slim < plain * 0.85)

floats = memory(lambda: [i + 0.5 for i in range(10_000)])
packed = memory(lambda: array("d", (i + 0.5 for i in range(10_000))))
print("a list of floats is much larger than an array:", floats > 2 * packed)

row = ["x" * 1000 for _ in range(100)]
print("getsizeof sees only the list:", sys.getsizeof(row) < 2000, sum(map(sys.getsizeof, row)) > 100_000)

tracemalloc.start()
before = tracemalloc.take_snapshot()
seen = [str(i) * 50 for i in range(2000)]                 # the line that grows
growth = tracemalloc.take_snapshot().compare_to(before, "lineno")[0]
tracemalloc.stop()
print("the line is found:", growth.size_diff > 100_000, growth.traceback[0].lineno > 0)`, out: `slots need clearly less: True
a list of floats is much larger than an array: True
getsizeof sees only the list: True True
the line is found: True True
` }],
  quiz: [["When is an object without cycles freed in CPython?",["At the next GC run","Immediately when its refcount reaches 0","At exit"],1,"Refcounting is immediate and deterministic."],["Best tool to find which line allocates growing memory?",["sys.getsizeof","tracemalloc snapshot comparison","gc.disable"],1,"compare_to(..., \"lineno\") shows growth by line."],["Why is @lru_cache(maxsize=None) on a method a leak risk?",["It is slow","It keeps self (every instance) alive forever","It disables GC"],1,"self is part of the cache key."]],
  cheat: ["Count at 0 → freed at once. Cycles → `gc`, from time to time or with `gc.collect()`.","`del x` removes a name. The object goes with its last reference.","Weak: `weakref.ref(o)()`, `WeakValueDictionary` (cache), `WeakSet` (observers), way back to the parent.","Release at a certain moment: `with`. Safety net: `weakref.finalize(obj, fn, …)`. Not `__del__`.","Values with `==`, only `None` and sentinels with `is`. Small ints are shared: to 256, since 3.15 to 1024.","Leak: `tracemalloc` snapshot, load, snapshot, `compare_to(before, \"lineno\")`; who holds it: `gc.get_referrers(o)`.","Suspects: caches without limit, `lru_cache` on methods, lists in modules, listeners, stored exceptions.","Smaller: generators, `@dataclass(slots=True)`, `array`/NumPy. High after a peak but level: no leak."],
}),
/* == end memory-gc == */
/* == performance == */
'performance': lesson({
  min: 36,
  learn: ["Measure correctly with timeit and perf_counter","Profile with cProfile/pstats and sampling profilers like py-spy","Pick data structures by complexity (list/deque/set/dict/heapq/bisect)","Apply idiomatic speed-ups: comprehensions, builtins, local names, generators","Use caching and algorithmic changes before micro-optimisation","Know when to reach for NumPy, multiprocessing, Cython/Rust or PyPy"],
  met: ["Input", "Operation", "Result"],
  boxes: [["meas","Measure","clock","timeit, perf_counter"],["prof","Profile","chart","cProfile, py-spy"],["algo","Algorithm","brain","big-O, data structures"],["idiom","Idioms","code","builtins, comprehensions"],["native","Native","bolt","NumPy, Cython, Rust"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Measure first", h: "Do you know where the time goes?", 
      p: ["Intuition about where time goes is wrong more often than right: the slow part of a request is usually a database query, an N+1 loop of API calls, JSON serialisation or logging, not the loop you are staring at. “Premature optimisation” wastes time and makes code harder to read; **measured** optimisation of the actual hot spot is engineering. The workflow is always: define the metric (latency p95, throughput, batch duration), reproduce with realistic data, measure, profile, change one thing, measure again.",
          "Use `time.perf_counter()` (monotonic, highest resolution) for wall time, never `time.time()`. For CPU time of the process use `time.process_time()`. Compare against a baseline and keep the benchmark in the repo so regressions are caught later. Without the number from before, nobody can say later what your change was really worth, or whether it was worth anything."],
      c: ["key","Say what you measure, reproduce it, find the place, change one thing, measure again."], on: ["meas"], o: {"mem":{"l":"Measure first","c":["“the loop is slow”","measured: 92 % in one SQL query","the loop was not the problem"],"hl":[2]}},
      f: [["meas","mem","good","measured: 92 % in one SQL query"]], note: "t = time.perf_counter(); work(); print(time.perf_counter() - t)", m: ["“the loop is slow”","measured: 92 % in one SQL query","the loop was not the problem"] },
    { tag: "CONCEPT", n: "timeit", h: "How do you time a single line?", 
      p: ["`timeit` runs a snippet many times, disables the GC during timing and uses `perf_counter`. From the shell: `python -m timeit -s \"data = list(range(1000))\" \"sum(data)\"` auto-chooses a loop count and reports the best of several repeats. In code: `timeit.repeat(stmt, setup, number=1000, repeat=5)` and take the **minimum** (the least-disturbed run), not the mean, for micro-benchmarks. Noise only ever makes a run slower, never quicker.",
          "Pitfalls: benchmarking something that gets optimised away (constant expressions folded at compile time), including setup cost in the measurement, comparing on tiny inputs when production inputs are large (complexity dominates at scale), and forgetting that results differ across Python versions. For anything bigger than a snippet, use `pyperf` (stable statistics, CPU isolation) or `pytest-benchmark`. The lesson “Benchmarking Honestly” goes into that."],
      c: ["key","Repeat, take the minimum, keep the preparation outside, and use inputs as large as in real life."], on: ["meas"], o: {"mem":{"l":"timeit","c":["9_999 in list(…)","9_999 in set(…)","the same line, a thousand times quicker"],"hl":[2]}},
      f: [["meas","mem","good","9_999 in set(…)"]], note: "python -m timeit -s \"s = set(range(10_000))\" \"9_999 in s\"", m: ["9_999 in list(…)","9_999 in set(…)","the same line, a thousand times quicker"] },
    { tag: "CONCEPT", n: "Averages lie", h: "Why are users unhappy although the average is good?", 
      p: ["A service answers in 50 ms on average. That sounds good. But behind it there may be 95 requests of 20 ms and five of 600 ms. Nobody experiences the average. Therefore one sorts all times and reads off places: **p50** is the one in the middle, **p95** is the time that 95 of 100 requests stay under, p99 the one for 99. If a page makes 30 calls, nearly every visitor meets one of the slow ones, so the slow end decides how the whole thing feels.",
          "The second trap is the question of how much a change can bring at all. If a part takes 10 % of the time, then even making it infinitely fast gives you at most 10 %. This is **Amdahl’s law**, and it holds for more cores as well: if a quarter of the work cannot be divided, no number of cores makes it more than four times as quick. So look at the share first and at the cleverness of the idea second. The largest block comes first, even if it is boring."],
      c: ["key","Give p50 and p95, not the average. And nothing brings more than its share of the time."], on: ["meas"], o: {"mem":{"l":"Averages lie","c":["95 × 20 ms, 5 × 600 ms","average 49 ms, p50 20 ms","p99 600 ms: that is what people notice"],"hl":[2]}},
      f: [["meas","mem","good","average 49 ms, p50 20 ms"]], note: "statistics.quantiles(times, n=100)[94]     # p95", m: ["95 × 20 ms, 5 × 600 ms","average 49 ms, p50 20 ms","p99 600 ms: that is what people notice"] },
    { tag: "CONCEPT", n: "Profilers", h: "Which function is it?", 
      p: ["**cProfile** is a deterministic profiler: it records every function call. `python -m cProfile -o out.prof app.py` then `pstats.Stats(\"out.prof\").sort_stats(\"cumulative\").print_stats(15)`. Read **tottime** (time inside the function itself) to find hot code and **cumtime** (including callees) to find hot paths; **ncalls** reveals N+1 patterns (a function called 10,000 times per request). Visualise with snakeviz or gprof2dot. Overhead is significant (can double runtime) and distorts very small functions.",
          "**Sampling profilers** like **py-spy** (`py-spy top --pid 1234`, `py-spy record -o flame.svg -- python app.py`) attach to running processes with negligible overhead, show **flame graphs**, include native frames and can show GIL waits: ideal for production. **Scalene** profiles CPU, memory and GPU per line; **line_profiler** times each line of selected functions. Pick deterministic profiling for development, sampling in production."],
      c: ["key","`tottime`: in the function itself. `cumtime`: with everything it calls. `ncalls`: too often? In production a sampling profiler."], on: ["prof"], o: {"mem":{"l":"Profilers","c":["get_user: ncalls 5,000, tottime small","5,000 queries for one page","N+1 found"],"hl":[2]}},
      f: [["prof","mem","good","5,000 queries for one page"]], note: "python -m cProfile -s cumtime app.py   ·   py-spy record -o flame.svg --pid 1234", m: ["get_user: ncalls 5,000, tottime small","5,000 queries for one page","N+1 found"] },
    { tag: "VERSION", n: "A sampler on board", h: "Do you still have to install a profiler?", v: "Python 3.15", 
      p: ["Until now Python brought only profilers that note **every** call. That is exact, but it slows the program down, and small functions look worse than they are. Since 3.15 there is a sampling profiler in the standard library: **`profiling.sampling`**. It looks into the process from outside, a thousand times per second or more, and notes which line is running. What appears often takes long. The program itself is hardly disturbed, and it need not be prepared: a process that is already running can be examined by its number.",
          "`python -m profiling.sampling run app.py` starts a program, `attach 1234` looks into a running one; the result is a table, a flame graph as an HTML file, or a live view in the terminal. The old profiler has a second name now, `profiling.tracing`, and `cProfile` goes on working. The slow module `profile`, written in Python, is deprecated. Which one should you take? If you want to know **how often** something is called, trace. If you want to know **where the time goes**, sample."],
      c: ["key","Since 3.15: `profiling.sampling` looks from outside and hardly disturbs. Tracing counts calls, sampling shows where the time goes."], on: ["prof"], o: {"mem":{"l":"A sampler on board","c":["a slow worker, process 1234","attach 1234","70 % in json.dumps, without a restart"],"hl":[2]}},
      f: [["prof","mem","good","attach 1234"]], note: "python -m profiling.sampling run --flamegraph -o out.html app.py", m: ["a slow worker, process 1234","attach 1234","70 % in json.dumps, without a restart"] },
    { tag: "CONCEPT", n: "Data structures", h: "Which question do you ask your data?", 
      p: ["Know the costs: `list` append/pop at the end O(1), insert/pop at the front O(n), `x in list` O(n); `collections.deque` O(1) at both ends; `set`/`dict` membership and lookup O(1) average; `heapq` push/pop O(log n) for top-k and priority queues; `bisect` O(log n) search in sorted lists; `str` concatenation with `+=` in a loop is O(n²) in general (CPython often resizes in place when the string has no other references, but any extra reference, or another implementation like PyPy, loses that trick; `\"\".join(parts)` is reliably linear). Replacing `if x in big_list` inside a loop with a set often turns minutes into milliseconds.",
          "Algorithmic wins come from **not doing work**: precompute lookups (dict by id instead of scanning), sort once instead of repeatedly finding the max, stream with generators instead of building huge lists, push filtering into the database (`WHERE` instead of Python loops), batch API and DB calls to kill N+1 round trips. These changes routinely give 10-1000x; micro-optimisations give 10-30%."],
      c: ["key","Often searching in a list means n · m steps. A set or dict makes n out of it. Such changes bring factors, not per cent."], on: ["algo"], o: {"mem":{"l":"Data structures","c":["200,000 × `x in list` of 20,000","4,000,000,000 comparisons","with a set: 200,000 lookups"],"hl":[2]}},
      f: [["algo","mem","good","4,000,000,000 comparisons"]], note: "seen = set(ids)   ·   heapq.nlargest(10, rows, key=score)   ·   \"\".join(parts)", m: ["200,000 × `x in list` of 20,000","4,000,000,000 comparisons","with a set: 200,000 lookups"] },
    { tag: "CONCEPT", n: "Caching", h: "Have you not worked that out already?", 
      p: ["If the same expensive computation repeats with the same inputs, cache it: `functools.lru_cache(maxsize=1024)` or `functools.cache` for pure functions, `functools.cached_property` for per-instance derived values, an explicit dict for memoising inside an algorithm (dynamic programming), or an external cache (Redis) shared across processes with a TTL. Cache keys must be hashable and complete (every input that affects the result).",
          "Caching trades memory and staleness for speed: bound it (`maxsize`), give external caches TTLs, invalidate on writes, and beware caching methods on instances (leaks, previous lesson). Batching is the I/O equivalent: one query `WHERE id IN (...)` instead of 500 queries, `executemany`, bulk APIs. N+1 query patterns in ORMs (`select_related`/`prefetch_related` in Django, `selectinload` in SQLAlchemy) are the most common real-world performance bug."],
      c: ["key","The fastest work is the work you do not do. Limit every cache, and fetch things together instead of one by one."], on: ["algo"], o: {"mem":{"l":"Caching","c":["500 orders, 500 × SELECT customer","WHERE id IN (…)","1 query instead of 500"],"hl":[2]}},
      f: [["algo","mem","good","WHERE id IN (…)"]], note: "@functools.lru_cache(maxsize=4096)  def rate(currency, day): ...", m: ["500 orders, 500 × SELECT customer","WHERE id IN (…)","1 query instead of 500"] },
    { tag: "CONCEPT", n: "Idioms", h: "Which line does the work in C?", 
      p: ["Built-in functions run in C: `sum`, `min`, `max`, `any`, `all`, `sorted`, `map` with a builtin, `str.join`, `collections.Counter`, `itertools` are much faster than the equivalent Python loop. Comprehensions beat `for` loops with `.append`. `dict.get` and `setdefault`/`defaultdict` avoid double lookups. In very hot loops, binding attribute lookups to locals (`push = stack.append`) and avoiding repeated global lookups still helps a little in 3.11+.",
          "Generators keep memory flat when you only iterate once (`sum(x * x for x in data)`), but if you need the data twice, a list is faster than recomputing. `__slots__` reduces memory and slightly speeds attribute access for millions of instances. String formatting with f-strings is the fastest form. Use `str.translate`, `re.compile` (once) and `operator.itemgetter`/`attrgetter` as sort keys instead of lambdas."],
      c: ["key","Hand the loop over to C: `sum`, `sorted`, `Counter`, `join`, a comprehension. This is usually nicer to read, too."], on: ["idiom"], o: {"mem":{"l":"Idioms","c":["for … total += o.price","sum(o.price for o in orders)","shorter, and seldom slower"],"hl":[2]}},
      f: [["idiom","mem","good","sum(o.price for o in orders)"]], note: "counts = Counter(words)   ·   rows.sort(key=itemgetter(\"date\"))", m: ["for … total += o.price","sum(o.price for o in orders)","shorter, and seldom slower"] },
    { tag: "CONCEPT", n: "Going native", h: "When is Python itself the limit?", 
      p: ["When the hot spot is numeric work on many values, **vectorise** with NumPy/pandas/Polars: one C loop over an array replaces millions of Python-level operations (100x is common). When it is custom logic that cannot be vectorised, compile it: **Cython** (annotate types, compile to C), **Rust via PyO3/maturin** (memory-safe, popular for new extensions: Polars, pydantic-core, ruff), **Numba** (`@njit` JIT for numeric loops), or **mypyc** (compiles type-annotated Python).",
          "Alternatively change the runtime: **PyPy** runs long-running pure-Python code several times faster with a tracing JIT (but C-extension compatibility varies). Or parallelise CPU-bound work across processes (previous module). Each step up adds build complexity and deployment cost; only climb as far as the measured need. Before each of these steps, check with a small trial that it is worth it."],
      c: ["key","Many numbers: NumPy or Polars. A loop of your own: Numba, Cython, Rust. Independent tasks: processes."], on: ["native"], o: {"mem":{"l":"Going native","c":["a million square roots","loop in Python: a million steps","np.sqrt(a): one call"],"hl":[2]}},
      f: [["native","mem","good","loop in Python: a million steps"]], note: "np.sqrt(arr).sum()     # one loop in C", m: ["a million square roots","loop in Python: a million steps","np.sqrt(a): one call"] },
    { tag: "PROBLEM", n: "Anti-patterns", h: "What do you find in nearly every slow program?", 
      p: ["Frequent offenders: string building with `+=` in loops; `list.pop(0)` as a queue; `x in list` inside a loop; repeated `len()` or attribute chains on objects that compute expensively (properties doing I/O!); regexes compiled per call in hot paths; loading a whole file into memory to read the first line; logging with f-strings at debug level (`log.debug(f\"...{expensive()}\")` computes even when debug is off; use `log.debug(\"%s\", value)`); deep copies “just in case”.",
          "At the architectural level: N+1 queries, synchronous calls in loops that could be batched or concurrent, missing database indexes, serialising huge payloads with the standard `json` when `orjson` would be 5-10x faster, and caching nothing. Profilers find them in minutes, which is the real argument for profiling first. And most of them cost only one line to repair."],
      c: ["warn","`+=` on strings, `pop(0)`, `in` on a list, expensive arguments for a log that is off, and a query in a loop."], bad: ["algo"], o: {"mem":{"l":"Anti-patterns","c":["log.debug(f\"{dump(state)}\")","debug is off","dump() runs all the same"],"hl":[2]}},
      f: [["algo","mem","bad","debug is off"]], note: "log.debug(\"state %s\", state)     # formatted only when it is needed", m: ["log.debug(f\"{dump(state)}\")","debug is off","dump() runs all the same"] },
    { tag: "CASE", n: "Case study", h: "How do 40 seconds become 0.4?", 
      p: ["A report job takes 40 s. cProfile shows 95% in `find_customer`, called 200,000 times, each scanning a list of 20,000 customers: O(n·m). Building `by_id = {c.id: c for c in customers}` once makes each lookup O(1): 1.2 s. The profile now shows `datetime.strptime` dominant; parsing a fixed format with slicing or `datetime.fromisoformat` (C-accelerated): 0.6 s. Finally, grouping with `collections.defaultdict(list)` instead of repeated filtering: 0.4 s.",
          "Note what did **not** happen: no Cython, no multiprocessing, no clever bit tricks. Each step was suggested by the profiler and verified by re-measuring. Write the before/after numbers in the pull request; reviewers trust measured changes. And note when you stopped: at 0.4 seconds the job was quick enough, and every further step would only have cost readability."],
      c: ["key","Profile, repair the largest block, profile again. Mostly it is a dict, a set or a better parser."], on: ["prof"], o: {"mem":{"l":"Case study","c":["40 s → a dict as index → 1.2 s","fromisoformat → 0.6 s","defaultdict → 0.4 s"],"hl":[2]}},
      f: [["prof","mem","good","fromisoformat → 0.6 s"]], note: "by_id = {c.id: c for c in customers}     # 40 s → 1.2 s", m: ["40 s → a dict as index → 1.2 s","fromisoformat → 0.6 s","defaultdict → 0.4 s"] },
    { tag: "TRADE-OFF", n: "Readability", h: "What does the speed cost?", 
      p: ["Every optimisation has a maintenance cost. Micro-optimisations (`append = lst.append`, manual inlining) make code uglier for small gains and often disappear with the next CPython release, which keeps getting faster (3.11 +25%, 3.12 and 3.13 incremental). Keep them to measured hot loops, with a comment explaining the benchmark. Native extensions add build pipelines, wheels per platform and new failure modes.",
          "Also weigh **hardware cost** against engineer time: doubling a worker count may be cheaper than a week of optimisation, while a 100x algorithmic fix is almost always worth it. And performance includes **latency under load**: concurrency choices, timeouts and caching often matter more to users than raw CPU speed. So measure what the user feels."],
      c: ["key","Only hot places, only with a measurement, with a comment. A better algorithm is nearly always worth it, a trick seldom."], on: ["algo"], o: {"mem":{"l":"Readability","c":["3.1 s → 2.4 s by a trick","a comment with the benchmark","the next version of Python may make it superfluous"],"hl":[2]}},
      f: [["algo","mem","good","a comment with the benchmark"]], note: "# hot loop: 3.1 s → 2.4 s, see bench/report.py", m: ["3.1 s → 2.4 s by a trick","a comment with the benchmark","the next version of Python may make it superfluous"] },
    { tag: "INTERVIEW", n: "In the interview", h: "“The page is slow. What do you do?”", 
      p: ["This question does not ask for tricks but for an **order**. First: what does slow mean? For everybody or for one customer, since when, p50 or p99? A change yesterday evening is often half the answer. Second: where does the time go, roughly? Database, other services, or our own code. A trace or the log of the queries tells you that in minutes. Third: only if it is our code do you take the profiler, with real data, and then you look at the largest block.",
          "Then the usual suspects, in the order in which they bring the most: a query in a loop, a missing index, a list where a set belongs, the same calculation again and again, and only at the end a faster library or another language. Say what you would measure afterwards, and how you would notice if it comes back: a limit in the monitoring or a benchmark in the repository. Anyone who starts with “I would rewrite it in Rust” has skipped the first three questions."],
      c: ["key","What is slow, where does the time go, what is the largest block? Then change one thing and measure again."], on: ["meas"], o: {"mem":{"l":"In the interview","c":["“slow since yesterday”","trace: 312 queries per page","N+1 by a new field: repaired with one line"],"hl":[2]}},
      f: [["meas","mem","good","trace: 312 queries per page"]], note: "define → locate → profile → fix the biggest → measure → guard", m: ["“slow since yesterday”","trace: 312 queries per page","N+1 by a new field: repaired with one line"] },
    { tag: "RECAP", n: "Recap", h: "What do you take along?", 
      p: ["Speed begins with a number. Say what you measure, and how good it must become, then look for the largest block with a profiler instead of guessing. Most of the time the repair is unspectacular: a set instead of a list, one query instead of five hundred, a result that is kept instead of calculated anew. Such changes bring factors of ten and more, while tricks in single lines bring a few per cent and make the code harder to read.",
          "Only when the algorithm is right and the place is still hot do you go further: hand the loop over to C, take NumPy for numbers, several processes for independent work, and a compiled extension for the rare rest. After each step measure again and write down both numbers. And stop when it is quick enough. The module Profiling & Troubleshooting shows all these tools in detail; here we go on with types."],
      c: ["key","Measure, find the largest block, repair it simply, measure again, and stop when it is enough."], on: ["meas"], o: {"mem":{"l":"Recap","c":["40 s","three small changes","0.4 s"],"hl":[2]}},
      f: [["meas","mem","good","three small changes"]], note: "Measure, profile, fix the biggest thing, repeat.", m: ["40 s","three small changes","0.4 s"],
      table: [["Step","Tools"],["Measure","perf_counter, timeit (min of repeats), pyperf"],["Profile","cProfile + pstats, py-spy, scalene, line_profiler"],["Algorithm","set/dict lookups, deque, heapq, bisect, batching"],["Avoid work","lru_cache, cached_property, select_related"],["Idioms","builtins, comprehensions, join, Counter, itemgetter"],["Native","NumPy/Polars, Cython, Rust/PyO3, Numba, PyPy"],["Parallel","processes for CPU, asyncio/threads for I/O"],["Since 3.15","profiling.sampling, profiling.tracing"]] },
  ],
  code: { title: 'PYTHON', name: "main.py", src: `import cProfile, io, pstats, timeit
from collections import defaultdict

customers = [{"id": i, "name": f"c{i}"} for i in range(500)]
orders = [{"customer": i * 7 % 500, "amount": i % 7} for i in range(2000)]

def find(customer_id):
    for c in customers:                                   # looks through the list each time
        if c["id"] == customer_id: return c
def slow_report():
    out = defaultdict(int)
    for o in orders: out[find(o["customer"])["name"]] += o["amount"]
    return out
def fast_report():
    by_id = {c["id"]: c for c in customers}               # once, and then only look up
    out = defaultdict(int)
    for o in orders: out[by_id[o["customer"]]["name"]] += o["amount"]
    return out
print("same result:", slow_report() == fast_report())

profile = cProfile.Profile()
profile.runcall(slow_report)
stats = pstats.Stats(profile, stream=io.StringIO()).stats # (file, line, name) → calls, …, tottime, cumtime
rows = {name: (calls, tot, cum) for (_, _, name), (_, calls, tot, cum, _) in stats.items()}
hottest = max(rows, key=lambda n: rows[n][1])
print("hottest:", hottest, " calls:", rows[hottest][0], " cumulative is larger for slow_report:",
      rows["slow_report"][2] > rows["find"][2])

slow = min(timeit.repeat(slow_report, number=1, repeat=3))
fast = min(timeit.repeat(fast_report, number=1, repeat=3))
print("more than 5 times as quick:", slow > 5 * fast)

calls = []                                                # a log that is switched off
import logging
def dump(x): calls.append(x); return str(x)
logging.debug(f"state {dump(1)}"); logging.debug("state %s", 2)
print("dump ran although debug is off:", calls)`, out: `same result: True
hottest: find  calls: 2000  cumulative is larger for slow_report: True
more than 5 times as quick: True
dump ran although debug is off: [1]
` },
  codes: [{ title: 'PYTHON', name: "percentiles.py", src: `import statistics

times = [20] * 94 + [600] * 6                             # ms
q = statistics.quantiles(times, n=100, method="inclusive")
print("average:", statistics.mean(times), " p50:", q[49], " p95:", round(q[94]), " p99:", q[98])
print("a page with 30 calls meets a slow one:", f"{1 - 0.94 ** 30:.0%}")

def speedup(share, factor):
    """Amdahl: a part with this share of the time becomes \`factor\` times as quick."""
    return 1 / ((1 - share) + share / factor)
print("10 % of the time, 1000 times as quick:", round(speedup(0.10, 1000), 2))
print("80 % of the time, 3 times as quick:   ", round(speedup(0.80, 3), 2))
for cores in (2, 4, 16, 1000): print(cores, "cores, 75 % can be divided:", round(speedup(0.75, cores), 2))`, out: `average: 54.8  p50: 20.0  p95: 600  p99: 600.0
a page with 30 calls meets a slow one: 84%
10 % of the time, 1000 times as quick: 1.11
80 % of the time, 3 times as quick:    2.14
2 cores, 75 % can be divided: 1.6
4 cores, 75 % can be divided: 2.29
16 cores, 75 % can be divided: 3.37
1000 cores, 75 % can be divided: 3.99
` }, { title: 'PYTHON', name: "counting.py", src: `from bisect import bisect_left
from collections import deque

class Counted:
    """A number that counts how often it is compared."""
    steps = 0
    def __init__(self, n): self.n = n
    def __eq__(self, other): Counted.steps += 1; return self.n == other.n
    def __lt__(self, other): Counted.steps += 1; return self.n < other.n
    def __hash__(self): return hash(self.n)

data = [Counted(n) for n in range(10_000)]
def steps(action):
    Counted.steps = 0; action(); return Counted.steps
wanted = Counted(9_999)
as_set = set(data)
print("list  :", steps(lambda: wanted in data))
print("bisect:", steps(lambda: data[bisect_left(data, wanted)] == wanted))
print("set   :", steps(lambda: wanted in as_set))

def moved_by_pop0(n): return sum(range(n))                # each pop(0) moves all the others
print("pop(0) for 10,000 entries moves", f"{moved_by_pop0(10_000):,}", "pointers, deque.popleft() none")
d = deque([1, 2, 3]); d.popleft(); print(list(d))`, out: `list  : 10000
bisect: 14
set   : 1
pop(0) for 10,000 entries moves 49,995,000 pointers, deque.popleft() none
[2, 3]
` }],
  quiz: [["In cProfile output, which column shows time spent inside the function itself?",["cumtime","tottime","ncalls"],1,"cumtime includes callees."],["Biggest typical win for \"if x in big_list\" inside a loop?",["Use a set or dict","Use a while loop","Use NumPy"],0,"O(1) membership."],["Which timeit statistic is best for micro-benchmarks?",["Mean","Minimum of repeats","Maximum"],1,"The least-disturbed run."]],
  cheat: ["Order: define the number → measure → profile → repair the largest block → measure again → stop.","Time: `time.perf_counter()`. Small things: `python -m timeit -s \"setup\" \"line\"`, take the minimum.","p50 and p95 instead of the average: `statistics.quantiles(times, n=100)[94]`.","`python -m cProfile -s cumtime app.py`: `tottime` itself, `cumtime` with calls, `ncalls` how often.","In production: `py-spy record -o flame.svg --pid 1234`, since 3.15 `python -m profiling.sampling attach 1234`.","Set/dict for searching, `deque` for both ends, `heapq` for the top ten, `bisect` in sorted data, `\"\".join`.","Do not do it twice: `lru_cache(maxsize=…)`, one query instead of N+1.","Then: builtins → NumPy/Polars → processes → Numba/Cython/Rust."],
}),
/* == end performance == */
};
