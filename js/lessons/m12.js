import { lesson } from '../mk.js';
export default {
/* == typing-basics == */
'typing-basics': lesson({
  min: 36,
  learn: ["Explain what type hints are (and are not) at runtime","Annotate functions, variables, collections and optional values correctly","Use unions, Literal, Final, TypedDict, NamedTuple and type aliases","Narrow types with isinstance, None checks, TypeGuard/TypeIs and assert_never","Run mypy/pyright and configure strictness gradually","Avoid Any leaks, mutable-default and Optional mistakes"],
  met: ["Input", "Operation", "Result"],
  boxes: [["code","Annotated code","code","def f(x: int) -> str"],["chk","Type checker","check","mypy / pyright"],["ide","IDE","eye","completion, refactors"],["rt","Runtime","play","__annotations__ only"],["bug","Bug","bug","caught before running"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "What hints are", h: "Who reads the types if Python does not?", 
      p: ["`def greet(name: str, times: int = 1) -> str:` adds **annotations**. Python stores them in `greet.__annotations__` and otherwise **ignores them**: calling `greet(42, \"x\")` runs without complaint. Their value comes from **static type checkers** (mypy, pyright, pyre) that read the code without running it and report mismatches, and from **IDEs** that use them for completion, navigation and safe refactors. Libraries can also read them at runtime on purpose (dataclasses, Pydantic, FastAPI, Typer).",
          "Why bother in a dynamic language? In a codebase of any size, hints are executable documentation, catch whole classes of bugs before tests run (None where a value was expected, wrong argument order, misspelled attributes), and make refactoring safe. Python’s typing is **gradual**: unannotated code is treated as `Any` and is not checked, so you can adopt it module by module."],
      c: ["key","Python stores hints and ignores them. Checkers and editors read them, and some libraries do so on purpose."], on: ["code"], o: {"mem":{"l":"What hints are","c":["greet(42) with name: str","python: runs","mypy: error before the first start"],"hl":[2]}},
      f: [["code","mem","good","python: runs"]], note: "def greet(name: str) -> str: ...      greet(42)     # mypy: incompatible type \"int\"; expected \"str\"", m: ["greet(42) with name: str","python: runs","mypy: error before the first start"] },
    { tag: "CONCEPT", n: "Basics", h: "Which type do you write down?", 
      p: ["Annotate **parameters and return types** of every public function (checkers infer most local variables). Use built-in generics directly (3.9+): `list[int]`, `dict[str, list[int]]`, `tuple[int, str]` (fixed length), `tuple[int, ...]` (variable length), `set[str]`. Prefer **abstract** types for parameters (`Iterable[str]`, `Sequence[int]`, `Mapping[str, Any]` from `collections.abc`) and **concrete** types for return values: accept anything iterable, return a list. This follows “be liberal in what you accept”.",
          "Variable annotations (`count: int = 0`) are useful for empty containers (`seen: set[str] = set()`) and class attributes. `-> None` matters: without it, mypy treats an unannotated function as untyped and skips checking its body (unless `--check-untyped-defs`). Callables are `Callable[[int, str], bool]`; for anything more complex (keyword args, overloads) use a `Protocol` with `__call__`. That is a small class that says how it may be called."],
      c: ["key","Take in something general (`Iterable`, `Mapping`), give back something exact (`list`, `dict`). And always write `-> None`."], on: ["code"], o: {"mem":{"l":"Basics","c":["def top(words: list[str])","a generator is refused","words: Iterable[str]: all are welcome"],"hl":[2]}},
      f: [["code","mem","good","a generator is refused"]], note: "def top(words: Iterable[str], n: int = 3) -> list[tuple[str, int]]: ...", m: ["def top(words: list[str])","a generator is refused","words: Iterable[str]: all are welcome"] },
    { tag: "CONCEPT", n: "Optional & unions", h: "What if there is no result?", 
      p: ["`int | str` (3.10+, or `Union[int, str]`) means either type. `X | None` (or `Optional[X]`) means “may be None”, and it is the most valuable annotation of all: the checker then **forces** you to handle None before using the value (`user.name` on `User | None` is an error until you check). Note `Optional` is about the **value**, not about the parameter being optional: `def f(x: int = 0)` is an optional parameter of type int; `def f(x: int | None)` is a required parameter that may be None.",
          "A function returning `X | None` makes every caller handle the None case, which is often right (lookup that can miss). Sometimes it is better to raise an exception instead, keeping the return type `X` and the happy path clean. Decide per API, and avoid functions that return three or four unrelated types; they are hard to use correctly."],
      c: ["key","`X | None` forces everybody who calls to think of None. This one annotation prevents the most common error of all."], on: ["code"], o: {"mem":{"l":"Optional & unions","c":["u = find(1); u.name","mypy: \"None\" has no attribute \"name\"","if u is not None: u.name"],"hl":[2]}},
      f: [["code","mem","good","mypy: \"None\" has no attribute \"name\""]], note: "def find(uid: int) -> User | None: ...", m: ["u = find(1); u.name","mypy: \"None\" has no attribute \"name\"","if u is not None: u.name"] },
    { tag: "CONCEPT", n: "Precise types", h: "Can you be more precise than str and dict?", 
      p: ["`Literal[\"r\", \"w\", \"a\"]` restricts a value to specific constants: perfect for mode strings and enum-like options without an Enum. `Final` marks a name that must not be reassigned (`MAX: Final = 10`) and `ClassVar[int]` marks class-level attributes in dataclasses. `TypedDict` types **dict shapes** (JSON payloads, kwargs): `class Movie(TypedDict): title: str; year: int` plus `NotRequired[...]`/`Required[...]` per key; at runtime it is still a plain dict.",
          "`typing.NamedTuple` gives a typed immutable record; dataclasses are the more flexible default. Type aliases name complex types: `type JSON = dict[str, \"JSON\"] | list[\"JSON\"] | str | int | float | bool | None` (3.12 `type` statement, lazily evaluated so recursion works) or `JSON: TypeAlias = ...` on older versions. `NewType(\"UserId\", int)` creates a distinct type for the checker (cannot pass a plain int where a UserId is expected) with zero runtime cost."],
      c: ["key","`Literal` for a few fixed values, `TypedDict` for a dict with known keys, `NewType` for ids that must not be mixed up."], on: ["code"], o: {"mem":{"l":"Precise types","c":["open_file(\"a.txt\", \"x\")","mode: Literal[\"r\", \"w\"]","error in the editor, not at the customer"],"hl":[2]}},
      f: [["code","mem","good","mode: Literal[\"r\", \"w\"]"]], note: "UserId = NewType(\"UserId\", int)   ·   type Json = dict[str, Json] | list[Json] | str | float | bool | None", m: ["open_file(\"a.txt\", \"x\")","mode: Literal[\"r\", \"w\"]","error in the editor, not at the customer"] },
    { tag: "CONCEPT", n: "Protocols", h: "Must a class be related to fit?", 
      p: ["Python has always asked “can it do what I need?” and not “what is it called?”. A **Protocol** says this to the checker. `class Closable(Protocol): def close(self) -> None: ...` describes everything that has a `close()` without arguments. A file fits, a socket, your own class, and none of them has to inherit from `Closable` or even know of it. So you name only the few methods that your function really uses.",
          "This makes functions easy to test, because any small class with the right method will do as a replacement. It keeps foreign libraries out of your signatures as well. Use an abstract base class instead if you want to **share code** or make sure at run time that nobody forgets a method. And note that `isinstance(x, Closable)` only works with `@runtime_checkable`, and then only looks whether the name exists, not whether the arguments fit."],
      c: ["key","A Protocol describes what something can do. Whoever has the methods fits, without inheriting."], on: ["code"], o: {"mem":{"l":"Protocols","c":["def shut(x: Closable)","a file, a socket, your FakeClient","all fit: they have close()"],"hl":[2]}},
      f: [["code","mem","good","a file, a socket, your FakeClient"]], note: "class Closable(Protocol): def close(self) -> None: ...", m: ["def shut(x: Closable)","a file, a socket, your FakeClient","all fit: they have close()"] },
    { tag: "CONCEPT", n: "Narrowing", h: "How does the checker understand your if?", 
      p: ["Checkers **narrow** a variable’s type inside branches: after `if x is None: return`, `x` is no longer optional; inside `if isinstance(v, str):` it is `str`; `match` statements narrow per case; `callable(f)`, `in` checks against Literal values and truthiness checks also narrow. This is why idiomatic code with early returns type-checks cleanly. You write ordinary Python, and the checker reads along.",
          "For custom checks write a **type guard**: `def is_str_list(v: list[object]) -> TypeGuard[list[str]]:` (3.10) or the stricter `TypeIs[...]` (3.13) which also narrows the negative branch. For exhaustive handling of a union or enum, end with `case _: assert_never(x)` (3.11): if someone adds a new variant, the checker flags every place that does not handle it. You need not remember those places yourself."],
      c: ["key","After an `if`, `isinstance` or `case` the checker knows more. `assert_never` at the end reports any case you have forgotten."], on: ["chk"], o: {"mem":{"l":"Narrowing","c":["x may be int, str or None","if x is None: return","from here on: int or str"],"hl":[2]}},
      f: [["chk","mem","good","if x is None: return"]], note: "case _: assert_never(shape)     # error as soon as somebody adds a Triangle", m: ["x may be int, str or None","if x is None: return","from here on: int or str"] },
    { tag: "PROBLEM", n: "Any leaks", h: "Why does the checker find nothing?", 
      p: ["`Any` is compatible with everything in both directions, so once a value is `Any`, every operation on it is unchecked and the `Any` **spreads**: `data = json.loads(s)` is `Any`, `data[\"user\"][\"nmae\"]` is fine to the checker, and the result assigned to a `str` variable is accepted. Untyped third-party libraries, `# type: ignore` comments and missing annotations are other sources. A codebase can be “fully typed” yet mostly unchecked.",
          "Contain it: parse untrusted data into typed structures at the boundary (TypedDict with a cast after validation, dataclasses, or Pydantic models), prefer `object` over `Any` when you mean “anything, but I will check before use” (the checker then forces narrowing), install stubs (`types-requests`), and enable `--disallow-any-generics`, `--warn-return-any` or pyright strict mode to surface leaks. So look for the leaks first when a checker seems too friendly."],
      c: ["warn","`Any` switches the checking off and spreads. For “could be anything” write `object`; then you must look before you use it."], bad: ["chk"], o: {"mem":{"l":"Any leaks","c":["data = json.loads(raw)","data[\"usr\"][\"nmae\"]: no error","KeyError at the customer"],"hl":[2]}},
      f: [["chk","mem","bad","data[\"usr\"][\"nmae\"]: no error"]], note: "value: object = load()      # must be narrowed first: if isinstance(value, dict): ...", m: ["data = json.loads(raw)","data[\"usr\"][\"nmae\"]: no error","KeyError at the customer"] },
    { tag: "CONCEPT", n: "Tooling", h: "How do you start in an old project?", 
      p: ["**mypy** (the reference checker, run via CLI/CI) and **pyright** (fast, powers VS Code’s Pylance) both implement the typing PEPs with small differences in inference. Configure in `pyproject.toml`: start with defaults on new code, then turn on `strict = true` per package (`[[tool.mypy.overrides]]`) as modules get annotated. Run the checker in CI so types cannot rot. `reveal_type(x)` prints what the checker thinks a type is: the best debugging tool.",
          "Handle untyped dependencies with stub packages (`types-*`), `py.typed` markers for your own packages so downstream users get your types, and `# type: ignore[code]` with a specific error code (never bare) for the rare justified suppression. There are quicker ones too, such as ty and pyrefly, written in Rust; the lesson “mypy, Pyright & the Fast Ones” compares them."],
      c: ["key","Let the checker run in CI, strict for new modules, relaxed for old ones. `reveal_type(x)` shows what it thinks."], on: ["chk"], o: {"mem":{"l":"Tooling","c":["300 old files, 4,000 errors","relaxed for legacy.*, strict for the rest","nothing new gets worse"],"hl":[2]}},
      f: [["chk","mem","good","relaxed for legacy.*, strict for the rest"]], note: "[tool.mypy] strict = true      [[tool.mypy.overrides]] module = \"legacy.*\"  ignore_errors = true", m: ["300 old files, 4,000 errors","relaxed for legacy.*, strict for the rest","nothing new gets worse"] },
    { tag: "VERSION", n: "Lazy annotations", h: "Why do you no longer need quotes?", v: "Python 3.14", 
      p: ["Up to 3.13 Python worked out annotations at once, when it came to the `def`. So a class could not mention itself or a class further down without quotes: `def add(self, other: \"Money\")`. Since 3.14 annotations are **lazy** (PEP 649 and 749). Python keeps a small function that would work them out, and calls it only when somebody asks for `__annotations__`. So names may stand further down, circles between classes are no problem, and importing a module with many types becomes a little quicker.",
          "If you read annotations yourself, use `annotationlib.get_annotations(f, format=…)`. `VALUE` gives the real objects, `FORWARDREF` puts a placeholder wherever a name is missing, and `STRING` gives the text. An import under `if TYPE_CHECKING:` is not there at run time; with `VALUE` you then get a NameError, with the other two you do not. The old way, `from __future__ import annotations`, goes on working and turns everything into text. For code that only runs from 3.14 on you no longer need it."],
      c: ["key","Since 3.14 annotations are only worked out when somebody asks. No quotes, no circles, no __future__ any more."], on: ["rt"], o: {"mem":{"l":"Lazy annotations","c":["class Node: next: Node","3.13: NameError","3.14: fine"],"hl":[2]}},
      f: [["rt","mem","good","3.13: NameError"]], note: "annotationlib.get_annotations(f, format=annotationlib.Format.FORWARDREF)", m: ["class Node: next: Node","3.13: NameError","3.14: fine"] },
    { tag: "CONCEPT", n: "Runtime view", h: "What remains of the types at run time?", 
      p: ["At runtime annotations are just data: `fn.__annotations__` maps parameter names to the annotation objects (or strings with postponed evaluation). `typing.get_type_hints(fn)` resolves strings and forward references into real types, and `inspect.get_annotations(fn, eval_str=True)` (3.10+) is the safer modern API. `typing.get_origin(list[int])` is `list` and `get_args` is `(int,)`, which is how libraries interpret generic types. All of this is ordinary data that you can look at.",
          "This is the bridge to the third lesson: frameworks like dataclasses, Pydantic, attrs, FastAPI and Typer **read** these hints to generate `__init__` methods, validators, OpenAPI schemas and CLI parsers. The checker and the runtime library then agree on one source of truth, the annotation. So you write the types once, and several tools live on them."],
      c: ["key","`get_type_hints` gives the types, `get_origin` and `get_args` take `list[int]` apart. Dataclasses, FastAPI and Pydantic work this way."], on: ["rt"], o: {"mem":{"l":"Runtime view","c":["dict[str, int]","get_origin: dict","get_args: (str, int)"],"hl":[2]}},
      f: [["rt","mem","good","get_origin: dict"]], note: "get_type_hints(f) → {'x': int, 'return': list[str]}", m: ["dict[str, int]","get_origin: dict","get_args: (str, int)"] },
    { tag: "PROBLEM", n: "Common mistakes", h: "What does nearly everybody get wrong at first?", 
      p: ["(1) `def f(items: list = [])`: still the mutable default bug, typing does not help; use `items: list[str] | None = None`. (2) Annotating parameters as `list[str]` when the function only iterates: callers with tuples or generators get spurious errors; use `Iterable[str]`. (3) `dict` invariance surprises: a `dict[str, int]` is **not** a `dict[str, float]` (it could be written to with floats); accept `Mapping[str, float]` instead (read-only, covariant).",
          "(4) Using `isinstance(x, list[int])`: generic aliases are not runtime-checkable (TypeError). (5) Annotating `self` returns in subclasses manually instead of `-> Self` (3.11). (6) Huge unions returned from functions. (7) Trusting `cast()`: it is an unchecked assertion to the checker; wrong casts lie silently. If you need more than two or three casts in a file, the types at the border are wrong, and that is the place to repair."],
      c: ["warn","`Mapping` instead of `dict`, `Iterable` instead of `list`, no `isinstance(x, list[int])`, and `cast` only if you really know better."], bad: ["code"], o: {"mem":{"l":"Common mistakes","c":["def total(x: dict[str, float])","total({\"a\": 1}) with a dict[str, int] variable: refused","Mapping[str, float]: fine"],"hl":[2]}},
      f: [["code","mem","bad","total({\"a\": 1}) with a dict[str, int] variable: refused"]], note: "def f(items: list[str] | None = None) -> None: ...     # never = []", m: ["def total(x: dict[str, float])","total({\"a\": 1}) with a dict[str, int] variable: refused","Mapping[str, float]: fine"] },
    { tag: "TRADE-OFF", n: "How much", h: "Does everything need a type?", 
      p: ["Typing pays off most on **public interfaces** (functions other modules call), **data models**, and **long-lived code** maintained by several people. It pays least on throwaway scripts and highly dynamic metaprogramming. Over-typing (elaborate generics, overloads for every variant) can make code harder to read than the bugs it prevents; aim for precise but simple signatures, and prefer redesigning an API that is hard to type.",
          "In interviews and code reviews, showing that you use `X | None` deliberately, accept abstract types, avoid `Any`, and run a checker in CI signals senior-level Python. And be quite honest about the limits: types find wrong connections between parts, but not a wrong formula. Tests remain necessary, you only need fewer of the dull ones."],
      c: ["key","First the functions that others call, and the data. Simple and exact. What is hard to type is often badly cut."], on: ["code"], o: {"mem":{"l":"How much","c":["a script for today: no","a service for five years: yes","a library: in any case"],"hl":[2]}},
      f: [["code","mem","good","a service for five years: yes"]], note: "new modules strict, old ones relaxed, a little tighter each month", m: ["a script for today: no","a service for five years: yes","a library: in any case"] },
    { tag: "INTERVIEW", n: "In the interview", h: "“Why types in a dynamic language?”", 
      p: ["A good answer begins with the facts: Python does not check them, tools do. Then the use, with an example of your own. “We had `find_user`, which returned None in rare cases. With `User | None` the checker showed us eleven places that did not think of it.” That is worth more than a list of advantages. After that the price: a little more writing, some fighting with old libraries, and the danger of `Any` that gives you a false feeling of safety.",
          "Typical questions that follow. What is the difference between `Any` and `object`? With one you may do everything, with the other nothing before you have looked. Why `Sequence` rather than `list` as a parameter? It lets in more and promises not to change anything. What do types do at run time? Nothing, unless a library reads them, and then you can name dataclasses, FastAPI and Pydantic. And when would you leave them out? In scripts, experiments, and very dynamic code."],
      c: ["key","Facts, one example of your own, the price. And be able to explain Any against object."], on: ["ide"], o: {"mem":{"l":"In the interview","c":["“Any or object?”","Any: everything allowed, nothing checked","object: look first, then use"],"hl":[2]}},
      f: [["ide","mem","good","Any: everything allowed, nothing checked"]], note: "eleven places that did not think of None, found by one annotation", m: ["“Any or object?”","Any: everything allowed, nothing checked","object: look first, then use"] },
    { tag: "RECAP", n: "Recap", h: "What do you take along?", 
      p: ["Types are notes that tools read. Python stores them, since 3.14 even without working them out, and runs the program as before. The use lies in the checker, which follows your `if` and `match` and finds the forgotten None, the wrong order of arguments and the misspelled key. That only works as long as it knows something: every `Any` is a hole through which errors slip, and most holes lie at the border, where JSON and foreign libraries come in.",
          "So write types first where others call your functions, and for your data. Take in something general and give back something exact. Say `X | None` when something may be missing, `Literal` for a handful of values, a `Protocol` for what something must be able to do. Let the checker run in CI, strict for new code. Next lesson: how you say “whatever goes in, the same comes out”, with type parameters."],
      c: ["key","Annotations document, checkers enforce, the interpreter ignores."], on: ["code"], o: {"mem":{"l":"Recap","c":["a new function","Iterable in, list out, Optional if it may fail","checked in CI"],"hl":[2]}},
      f: [["code","mem","good","Iterable in, list out, Optional if it may fail"]], note: "def find(uid: UserId) -> User | None: ...", m: ["a new function","Iterable in, list out, Optional if it may fail","checked in CI"],
      table: [["Form","Use"],["X or None","may be None; forces handling"],["Iterable / Mapping","flexible parameters"],["Literal","fixed string/int options"],["TypedDict","dict shapes (JSON)"],["NewType","distinct ids, zero cost"],["TypeGuard / TypeIs / assert_never","custom narrowing, exhaustiveness"],["object vs Any","checked unknown vs unchecked anything"],["Protocol","what something can do"]] },
  ],
  code: { title: 'PYTHON', name: "main.py", src: `from collections import Counter
from collections.abc import Iterable, Mapping
from dataclasses import dataclass
from typing import Literal, NewType, NotRequired, Protocol, TypedDict, assert_never, get_type_hints

UserId = NewType("UserId", int)

class Movie(TypedDict):
    title: str
    year: NotRequired[int]

@dataclass
class User:
    id: UserId
    name: str

USERS = {1: User(UserId(1), "Ada")}
def find(uid: int) -> User | None: return USERS.get(uid)

def top(words: Iterable[str], n: int = 2) -> list[tuple[str, int]]:
    return Counter(words).most_common(n)

def mean(values: Mapping[str, float]) -> float:
    return sum(values.values()) / len(values)

def describe(mode: Literal["r", "w"]) -> str:
    match mode:
        case "r": return "reading"
        case "w": return "writing"
        case _: assert_never(mode)                        # a new mode would be reported here

class Closable(Protocol):
    def close(self) -> None: ...
class FakeClient:                                         # inherits nothing, and fits all the same
    def close(self) -> None: print("closed")
def shut(x: Closable) -> None: x.close()

print(top(w for w in "a b a c a b".split()), mean({"x": 1, "y": 2}))
for uid in (1, 2):
    user = find(uid)
    print(user.name if user is not None else "nobody")
movie: Movie = {"title": "Up"}
print(movie, type(movie).__name__, describe("r"))
shut(FakeClient())
print(get_type_hints(mean)["return"].__name__, top.__annotations__["n"].__name__)

def double(x: int) -> int: return x * 2
print("Python does not check:", double("ab"))             # type: ignore[arg-type]`, out: `[('a', 3), ('b', 2)] 1.5
Ada
nobody
{'title': 'Up'} dict reading
closed
float int
Python does not check: abab
` },
  codes: [{ title: 'PYTHON', name: "lazy.py", src: `import annotationlib
from annotationlib import Format
from dataclasses import dataclass, fields

class Node:
    def __init__(self, value: int, next: Node | None = None): self.value, self.next = value, next
    def chain(self) -> list[Node]: return [self] + (self.next.chain() if self.next else [])
print([n.value for n in Node(1, Node(2)).chain()], Node.chain.__annotations__)

asked = []
def expensive(): asked.append(1); return int
def f(x: expensive()): ...
print("worked out so far:", len(asked)); f.__annotations__; print("after asking:", len(asked))

def g(a: int, b: OnlyForTheChecker) -> str: ...           # as if imported under TYPE_CHECKING
try: annotationlib.get_annotations(g, format=Format.VALUE)
except NameError as e: print("VALUE:", e)
print("STRING:", annotationlib.get_annotations(g, format=Format.STRING))
hints = annotationlib.get_annotations(g, format=Format.FORWARDREF)
print("FORWARDREF:", hints["a"], type(hints["b"]).__name__, hints["b"].__forward_arg__)`, out: `[1, 2] {'return': list[__main__.Node]}
worked out so far: 0
after asking: 1
VALUE: name 'OnlyForTheChecker' is not defined
STRING: {'a': 'int', 'b': 'OnlyForTheChecker', 'return': 'str'}
FORWARDREF: <class 'int'> ForwardRef OnlyForTheChecker
` }, { title: 'PYTHON', name: "checker.py", lib: "mypy 1.14", src: `import os
from mypy import api

SOURCE = '''
import json
from typing import Literal, NewType, assert_never
class User:
    name: str = "Ada"
UserId = NewType("UserId", int)
def find(uid: UserId) -> User | None: ...
def greet(name: str) -> str: return "Hi " + name
def total(x: dict[str, float]) -> float: return sum(x.values())
def area(kind: Literal["circle", "square", "star"]) -> int:
    match kind:
        case "circle": return 3
        case "square": return 4
        case _: assert_never(kind)

greet(42)
find(1)
user = find(UserId(1))
user.name
if user is not None:
    user.nmae
counts = {"a": 1}
total(counts)
data = json.loads("{}")
greet(data["usr"]["nmae"])
value: object = data
value.upper()
'''
out, err, code = api.run(["--hide-error-context", "--no-error-summary", "--disable-error-code=empty-body",
                          "--cache-dir", os.devnull, "--no-incremental", "-c", SOURCE])
lines = SOURCE.splitlines()
for line in out.splitlines():
    _, number, kind, text = line.split(":", 3)
    if kind.strip() == "error": print(f"{lines[int(number) - 1].strip()[:28]:28} {text.strip()[:95]}")
print("exit code", code)`, out: `case _: assert_never(kind)   Argument 1 to "assert_never" has incompatible type "Literal['star']"; expected "Never"  [arg-ty
greet(42)                    Argument 1 to "greet" has incompatible type "int"; expected "str"  [arg-type]
find(1)                      Argument 1 to "find" has incompatible type "int"; expected "UserId"  [arg-type]
user.name                    Item "None" of "User | None" has no attribute "name"  [union-attr]
user.nmae                    "User" has no attribute "nmae"  [attr-defined]
total(counts)                Argument 1 to "total" has incompatible type "dict[str, int]"; expected "dict[str, float]"  [arg
value.upper()                "object" has no attribute "upper"  [attr-defined]
exit code 1
` }],
  quiz: [["What happens at runtime when you call f(x: int) with a string?",["TypeError","It runs; hints are not enforced","A warning"],1,"Checkers enforce; the interpreter does not."],["Best parameter type for a function that only loops over names?",["list[str]","Iterable[str]","Any"],1,"Accept abstract, return concrete."],["Which annotation forces callers to handle a missing result?",["User","User | None","Any"],1,"The checker requires narrowing before use."]],
  cheat: ["Parameters general: `Iterable[str]`, `Mapping[str, float]`. Results exact: `list[str]`. Always `-> None`.","May be missing: `X | None`. That is not the same as a parameter with a default.","Few fixed values: `Literal[\"r\", \"w\"]`. Dict with known keys: `TypedDict`. Ids: `NewType(\"UserId\", int)`.","What something can do: `class Closable(Protocol): def close(self) -> None: ...`","Narrowing: `is None`, `isinstance`, `match`; own test: `-> TypeIs[X]`; nothing forgotten: `assert_never(x)`.","Unknown value: `object`, not `Any`. Parse JSON at the border into your own types.","Checker in CI: `strict = true`, old modules by override. `reveal_type(x)`, `# type: ignore[code]`.","3.14: annotations are worked out late; read them with `annotationlib.get_annotations`."],
}),
/* == end typing-basics == */
/* == generics == */
'generics': lesson({
  min: 36,
  learn: ["Write generic functions and classes with TypeVar and the 3.12 [T] syntax","Use bounds and constraints on type variables","Explain variance (invariant, covariant, contravariant) with real examples","Type decorators precisely with ParamSpec and Concatenate","Use Protocol for structural generics and Self for fluent APIs","Use @overload for functions whose return type depends on arguments"],
  met: ["Input", "Operation", "Result"],
  boxes: [["tv","TypeVar T","key","placeholder type"],["fn","Generic function","code","first(xs: list[T]) -> T"],["cls","Generic class","layers","Stack[T]"],["ps","ParamSpec P","gear","whole signature"],["var","Variance","scale","in / out"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The problem", h: "What goes in comes out again. How do you say that?", 
      p: ["`def first(xs: list) -> Any: return xs[0]` works, but callers lose the type: `first([\"a\"]).upper()` is unchecked, and `first([1]).upper()` passes the checker too. Writing separate `first_str`, `first_int` is absurd. We need to say “whatever type the elements have, the result has the same type”. That relationship between input and output types is what **generics** express. With `Any` the checker has simply stopped looking.",
          "The tool is a **type variable**: a placeholder that the checker solves at each call site. `first([\"a\"])` binds `T = str`, so the result is `str`; `first([1])` binds `T = int`. One definition, precise types everywhere it is used. So a type parameter does not say what the type is. It says that two places have the **same** one."],
      c: ["key","A type parameter connects places: whatever goes in here comes out there. `Any` would forget it."], bad: ["tv"], o: {"mem":{"l":"The problem","c":["first([\"a\"])","T = str","the result is a str, and .upper() is checked"],"hl":[2]}},
      f: [["tv","mem","bad","T = str"]], note: "def first(xs: list) -> Any      →      def first[T](xs: list[T]) -> T", m: ["first([\"a\"])","T = str","the result is a str, and .upper() is checked"] },
    { tag: "CONCEPT", n: "TypeVar", h: "How do you write it today?", 
      p: ["Classic syntax: `T = TypeVar(\"T\")` at module level, then `def first(xs: Sequence[T]) -> T`. Python 3.12 (PEP 695) adds inline syntax: `def first[T](xs: Sequence[T]) -> T:` declares `T` scoped to that function, no module-level boilerplate, and the variance of class type parameters is **inferred**. Both are understood by mypy and pyright; use the new syntax when your minimum Python is 3.12.",
          "A TypeVar must appear at least twice to be useful (linking two positions); one occurrence is just a verbose `object`. Common shapes: `def identity[T](x: T) -> T`, `def merge[K, V](a: dict[K, V], b: dict[K, V]) -> dict[K, V]`, `def pick[T](items: Iterable[T], pred: Callable[[T], bool]) -> list[T]`. Look at them: each one connects at least two places."],
      c: ["key","`def f[T](x: list[T]) -> T` since 3.12, before that `T = TypeVar(\"T\")`. T must appear at least twice."], on: ["tv"], o: {"mem":{"l":"TypeVar","c":["pick([1, 2, 3], is_even)","T = int, from the first argument","list[int]"],"hl":[2]}},
      f: [["tv","mem","good","T = int, from the first argument"]], note: "def pick[T](items: Iterable[T], pred: Callable[[T], bool]) -> list[T]: ...", m: ["pick([1, 2, 3], is_even)","T = int, from the first argument","list[int]"] },
    { tag: "CONCEPT", n: "Bounds", h: "What if T must be able to do something?", 
      p: ["An **upper bound** restricts T to subtypes of something while keeping the precise type: `def longest[T: Sized](a: T, b: T) -> T` (classic: `TypeVar(\"T\", bound=Sized)`) accepts lists, strings or sets and returns the **same** type passed in, unlike `def longest(a: Sized, b: Sized) -> Sized` which loses it. Bounds are how you write `max_by_key`, `sort_by_priority` or repository methods returning the exact model type.",
          "**Constraints** restrict T to one of an explicit list: `def concat[S: (str, bytes)](a: S, b: S) -> S` (classic `TypeVar(\"S\", str, bytes)`): both arguments must be str, or both bytes, never mixed, and the result matches. That is exactly how `AnyStr` is defined. Use bounds for “anything with this capability”, constraints for “exactly one of these unrelated types”."],
      c: ["key","`T: Sized`: anything that has a length, and the exact type is kept. `S: (str, bytes)`: one of the two, and the same everywhere."], on: ["tv"], o: {"mem":{"l":"Bounds","c":["longest([1], [1, 2])","T: Sized, here list[int]","the result is list[int], not only Sized"],"hl":[2]}},
      f: [["tv","mem","good","T: Sized, here list[int]"]], note: "def longest[T: Sized](a: T, b: T) -> T: return a if len(a) >= len(b) else b", m: ["longest([1], [1, 2])","T: Sized, here list[int]","the result is list[int], not only Sized"] },
    { tag: "CONCEPT", n: "Generic classes", h: "One class for all contents?", 
      p: ["`class Stack[T]:` (3.12) or `class Stack(Generic[T]):` makes a class parameterised by T: `def push(self, item: T) -> None`, `def pop(self) -> T`. Users write `s: Stack[int] = Stack()` (or `Stack[int]()`), and the checker rejects `s.push(\"x\")`. At runtime `Stack[int]` is a `GenericAlias`-like object; instances do not remember T (type erasure), so `isinstance(s, Stack[int])` is not allowed.",
          "Real uses beyond containers: `Repository[Model]` with `get(id) -> Model | None`, `Result[T, E]` types, `Event[Payload]` buses, typed caches `Cache[K, V]`. Generic **protocols** (`class SupportsRead[T](Protocol): def read(self) -> T`) combine structural typing with generics, which is how much of the standard library is described in typeshed. You meet this every day without noticing, for `list[int]` is nothing else."],
      c: ["key","`class Stack[T]`: the contents are fixed when it is used. At run time nothing of it is checked."], on: ["cls"], o: {"mem":{"l":"Generic classes","c":["s = Stack[int]()","s.push(\"x\")","the checker: expected \"int\"; Python: no objection"],"hl":[2]}},
      f: [["cls","mem","good","s.push(\"x\")"]], note: "class Repository[M: Model]: def get(self, id: int) -> M | None: ...", m: ["s = Stack[int]()","s.push(\"x\")","the checker: expected \"int\"; Python: no objection"] },
    { tag: "THEORY", n: "Variance", h: "Why is a list of cats not a list of animals?", 
      p: ["If `Cat` is a subtype of `Animal`, is `list[Cat]` a subtype of `list[Animal]`? **No**: code receiving a `list[Animal]` may append a `Dog`, corrupting the cat list. Mutable containers are **invariant**. Read-only containers are **covariant**: `Sequence[Cat]` is a `Sequence[Animal]` because you can only read animals out of it (same for `tuple`, `frozenset`, `Mapping` values, `Iterator`). Consumers are **contravariant**: a `Callable[[Animal], None]` can be used where `Callable[[Cat], None]` is expected, since it handles any animal.",
          "Practical rules: accept `Sequence`/`Iterable`/`Mapping` in parameters to get covariance (callers can pass lists of subtypes), return concrete types. With the 3.12 syntax variance of class parameters is inferred from usage; with classic TypeVars you declare `covariant=True` for producer-only types and `contravariant=True` for consumer-only types. If you forget the three words, ask a single question: can this function put something in, or does it only look?"],
      c: ["key","Whoever can write needs exactly the type (`list`). Whoever only reads may take subtypes (`Sequence`). For parameters of functions it is the other way round."], bad: ["var"], o: {"mem":{"l":"Variance","c":["feed(animals: list[Animal]) appends a Dog","feed(cats)","a dog among the cats: therefore refused"],"hl":[2]}},
      f: [["var","mem","bad","feed(cats)"]], note: "def show(xs: Sequence[Animal]): ...     # accepts list[Cat], because it only reads", m: ["feed(animals: list[Animal]) appends a Dog","feed(cats)","a dog among the cats: therefore refused"] },
    { tag: "PROBLEM", n: "Typing decorators", h: "Who has lost my signature?", 
      p: ["Typing a decorator as `def deco(fn: Callable[..., Any]) -> Callable[..., Any]` makes every decorated function accept **anything** and return `Any`: the checker no longer catches wrong arguments to `@retry`-decorated functions, and IDE completion shows `(*args, **kwargs)`. Using `TypeVar(\"F\", bound=Callable[..., Any])` and returning `F` keeps the signature only if the wrapper truly has the same signature, and the wrapper body itself is unchecked.",
          "This mattered because decorators are everywhere (module “Decorators Inside Out”). The fix is a dedicated tool that captures a function’s **entire parameter list** as one variable: `ParamSpec`. It takes note of names, types, defaults and keyword arguments together, and hands them on as they are. No list of single type variables could do that, because nobody knows beforehand how many there will be."],
      c: ["warn","`Callable[..., Any]` in a decorator wipes out the signature of everything it decorates. Wrong calls go through."], bad: ["ps"], o: {"mem":{"l":"Typing decorators","c":["@retry on get(url: str)","get(123, 456)","no error, until it runs"],"hl":[2]}},
      f: [["ps","mem","bad","get(123, 456)"]], note: "def retry(fn: Callable[..., Any]) -> Callable[..., Any]     # the types end here", m: ["@retry on get(url: str)","get(123, 456)","no error, until it runs"] },
    { tag: "SOLUTION", n: "ParamSpec", h: "How do you hand on all parameters at once?", 
      p: ["`def retry[**P, R](fn: Callable[P, R]) -> Callable[P, R]:` (classic: `P = ParamSpec(\"P\")`, `R = TypeVar(\"R\")`) with `def wrapper(*args: P.args, **kwargs: P.kwargs) -> R: return fn(*args, **kwargs)`. The decorated function keeps its exact parameters and return type; wrong calls are errors again. For async functions return `Callable[P, Awaitable[R]]` or `Coroutine[Any, Any, R]`. The body does nothing with them except pass them on.",
          "`Concatenate` describes decorators that **add or remove** leading parameters: a decorator that injects a `db` session takes `Callable[Concatenate[Session, P], R]` and returns `Callable[P, R]` (callers no longer pass the session). This is how frameworks type dependency-injecting decorators. If the decorator changes the return type (`-> R | None` for a “suppress errors” decorator), say so in the returned Callable."],
      c: ["key","`**P` stands for all parameters, `R` for the result. `Concatenate` adds one in front or takes one away."], on: ["ps"], o: {"mem":{"l":"ParamSpec","c":["@with_session def load(s: Session, id: int) -> User","Concatenate[Session, P] → P","the caller writes load(7)"],"hl":[2]}},
      f: [["ps","mem","good","Concatenate[Session, P] → P"]], note: "def retry[**P, R](fn: Callable[P, R]) -> Callable[P, R]: ...", m: ["@with_session def load(s: Session, id: int) -> User","Concatenate[Session, P] → P","the caller writes load(7)"] },
    { tag: "CONCEPT", n: "Self & overload", h: "What if the result depends on the call?", 
      p: ["`from typing import Self` (3.11): `def with_limit(self, n: int) -> Self:` returns the **subclass** type when called on a subclass, so builder chains on subclasses keep their extra methods; it also types alternative constructors (`@classmethod def from_json(cls, s) -> Self`). Before 3.11 this needed a bound TypeVar on `self`. At run time nothing changes by this.",
          "`@overload` declares several signatures for one function whose return type depends on argument values or types: `@overload def get(key: str, default: None = None) -> str | None`, `@overload def get(key: str, default: str) -> str`, then one real implementation without `@overload`. Use it sparingly (it is verbose); `Literal` arguments in overloads (`open(..., mode: Literal[\"rb\"]) -> BufferedReader`) are how typeshed types `open()` precisely."],
      c: ["key","`-> Self`: the class on which it was called. `@overload`: one signature for each kind of call, one body for all."], on: ["fn"], o: {"mem":{"l":"Self & overload","c":["HtmlBuilder().add(\"x\")","add is in Builder: -> Self","HtmlBuilder, so .bold() is there"],"hl":[2]}},
      f: [["fn","mem","good","add is in Builder: -> Self"]], note: "@overload  def get(key: str) -> str | None: ...      @overload  def get(key: str, default: str) -> str: ...", m: ["HtmlBuilder().add(\"x\")","add is in Builder: -> Self","HtmlBuilder, so .bold() is there"] },
    { tag: "VERSION", n: "Defaults", h: "What if nobody names the type?", v: "Python 3.13", 
      p: ["Some type parameters nearly always have the same value. A `Response[Body]` mostly carries a dict, a generator mostly receives nothing and returns nothing. Until now one had to write everything out or got `Any` in silence. Since 3.13 a type parameter may have a **default** (PEP 696): `class Response[B = dict[str, str]]`. Whoever writes only `Response` gets this type, and whoever needs another says `Response[bytes]`. For parameters without a default the old rule stays: nothing said means `Any`.",
          "That is why `Generator[int]` has been enough since 3.13, where you once wrote `Generator[int, None, None]`. In your own code this helps when a class **gets another parameter later on**. With a default the old places keep their meaning, and nobody has to touch them. As with arguments, parameters with a default come after those without. In strict mode the checker also reports a bare `list` or `Stack` without contents, and you should follow it: `Any` comes in most often through this door."],
      c: ["key","`class Response[B = dict]`: whoever says nothing gets the default and not `Any`. So a class can grow without breaking old code."], on: ["tv"], o: {"mem":{"l":"Defaults","c":["def count() -> Generator[int]","send type and return type: default None","no more Generator[int, None, None]"],"hl":[2]}},
      f: [["tv","mem","good","send type and return type: default None"]], note: "class Response[B = dict[str, str]]:  body: B", m: ["def count() -> Generator[int]","send type and return type: default None","no more Generator[int, None, None]"] },
    { tag: "CONCEPT", n: "At run time", h: "What is left of T when the program runs?", 
      p: ["Nearly nothing. `Stack[int]()` makes an ordinary `Stack`; the `[int]` is noted in an attribute and has no effect. So you cannot ask `isinstance(s, Stack[int])`, and inside the class you cannot find out what T is. Many a beginner tries `T()` or `if T is int`. If the program **needs** the class, for instance to create an object or to read JSON into it, then pass it along: `def load[M: Model](cls: type[M], raw: bytes) -> M`. With `type[M]` you have both, the class at run time and the type for the checker.",
          "Libraries get at the types in a different way: they look at the class definition, where the hints are stored. `Box[int].__args__` gives `(int,)`, and `get_type_hints` the fields. Pydantic goes one step further and really builds a new class for `Page[User]`, with checks of its own. This is an exception that somebody programmed by hand. In ordinary Python the rule holds: type parameters are for reading, not for running."],
      c: ["key","At run time `Stack[int]()` is simply a Stack. If you need the class, pass it on: `cls: type[M]`."], on: ["cls"], o: {"mem":{"l":"At run time","c":["def load[M](raw: bytes) -> M","which class should it create?","cls: type[M], and then cls(**data)"],"hl":[2]}},
      f: [["cls","mem","good","which class should it create?"]], note: "def load[M: Model](cls: type[M], raw: bytes) -> M: return cls(**json.loads(raw))", m: ["def load[M](raw: bytes) -> M","which class should it create?","cls: type[M], and then cls(**data)"] },
    { tag: "CASE", n: "Typed event bus", h: "What does it bring in a real program?", 
      p: ["A generic `EventBus` where handlers are registered per event class: `def subscribe[E: Event](self, kind: type[E], handler: Callable[[E], None]) -> None` and `def publish(self, event: Event) -> None`. The checker verifies that a handler for `OrderPlaced` accepts an `OrderPlaced`, not any event. Combined with a `Repository[T]` and `Protocol`-typed services, the core of a service layer becomes fully checked without runtime overhead.",
          "The program `main.py` builds a generic `Stack[T]`, a bounded `longest`, a `retry` that keeps the signature, and the event bus. The program `checker.py` lets mypy loose on the typical mistakes (`stack.push(\"x\")` on `Stack[int]`, wrong arguments to the retried function) to see the checker catch them. Read its output line by line: one decorator lets everything through, the other one does not."],
      c: ["key","`kind: type[E]` and `handler: Callable[[E], None]`: the same E. So only a handler that fits can be registered."], on: ["cls"], o: {"mem":{"l":"Typed event bus","c":["subscribe(OrderPlaced, refund)","refund takes a Refunded","error in the editor"],"hl":[2]}},
      f: [["cls","mem","good","refund takes a Refunded"]], note: "def subscribe[E: Event](self, kind: type[E], handler: Callable[[E], None]) -> None: ...", m: ["subscribe(OrderPlaced, refund)","refund takes a Refunded","error in the editor"] },
    { tag: "TRADE-OFF", n: "Complexity", h: "When have you gone too far?", 
      p: ["Generic code can become unreadable: five type parameters, nested Callables and overload ladders scare reviewers and slow checkers. Prefer simple generic signatures, name complex types with aliases (`type Handler[E] = Callable[[E], None]`), use Protocols instead of long Callable types for anything with keyword arguments, and stop when the remaining imprecision is cheaper than the complexity.",
          "Library authors need more precision (their users rely on it); application code usually needs less. A good benchmark: a teammate should understand the signature in one read. If a function needs `@overload` with four variants, consider splitting it into four functions with clear names. The names of the variants then say more than any type could."],
      c: ["key","Give long types a name with `type`. Protocol instead of a long Callable. Four overloads are four functions."], on: ["fn"], o: {"mem":{"l":"Complexity","c":["dict[str, list[Callable[[E], Awaitable[None]]]]","type Handlers[E] = …","dict[str, Handlers[E]]"],"hl":[2]}},
      f: [["fn","mem","good","type Handlers[E] = …"]], note: "type Handler[E] = Callable[[E], None]", m: ["dict[str, list[Callable[[E], Awaitable[None]]]]","type Handlers[E] = …","dict[str, Handlers[E]]"] },
    { tag: "INTERVIEW", n: "In the interview", h: "“Type a decorator for me, please.”", 
      p: ["A favourite, because it shows in five minutes how far somebody has come. Begin out loud: the decorator takes a function and returns one **with the same signature**. So two parameters, `**P` for everything that goes in, `R` for what comes out. Inside, the wrapper has `*args: P.args, **kwargs: P.kwargs`, and `functools.wraps` copies the name at run time. Say that these are two different things: `ParamSpec` is for the checker, `wraps` for the running program.",
          "The second favourite is the list of cats. Do not recite “invariant”, show what would happen: `animals = cats; animals.append(Dog())`, and now there is a dog in the list of cats. Therefore the checker refuses already the first line. `Sequence` cannot append anything, so there it is allowed. And if they ask when you would do without all this: as soon as a colleague has to read the signature three times. A clear name and a simple type are often worth more than the last bit of precision."],
      c: ["key","Decorator: `**P` in, `R` out, plus `wraps`. Variance: show the dog in the list of cats."], on: ["ps"], o: {"mem":{"l":"In the interview","c":["def timed(fn) without types","Callable[P, R] → Callable[P, R]","wrong calls are reported again"],"hl":[2]}},
      f: [["ps","mem","good","Callable[P, R] → Callable[P, R]"]], note: "def timed[**P, R](fn: Callable[P, R]) -> Callable[P, R]: ...", m: ["def timed(fn) without types","Callable[P, R] → Callable[P, R]","wrong calls are reported again"] },
    { tag: "RECAP", n: "Recap", h: "What do you take along?", 
      p: ["A type parameter says that two places belong together. That is all it does, and it is a lot: a function for all types that still gives back the exact one, a container that knows its contents, a decorator that does not swallow the signature. With a bound you demand an ability, with constraints one of a few types, and with a default you spare everybody the usual case. Since 3.12 you write it right at the function or class, in square brackets.",
          "Variance you need not learn by heart. Ask: can somebody **put something in**? Then the type must fit exactly. Does it only give something out? Then a subtype is fine. So take `Sequence`, `Iterable` and `Mapping` for parameters, and the question hardly ever comes up. And remember that all this disappears at run time. Whoever wants to check real data needs more than that, and this is the next lesson."],
      c: ["key","The same T in two places: what goes in comes out. At run time nothing of it is left."], on: ["tv"], o: {"mem":{"l":"Recap","c":["one function, many types","def f[T](x: T) -> T","exact at every call"],"hl":[2]}},
      f: [["tv","mem","good","def f[T](x: T) -> T"]], note: "One definition, precise types at every call site.", m: ["one function, many types","def f[T](x: T) -> T","exact at every call"],
      table: [["Tool","Use"],["T (TypeVar / [T])","link input and output types"],["bound T: X","capability + precise subtype"],["constraints (str, bytes)","exactly one of a set"],["Generic class","Stack[T], Repository[M]"],["Variance","mutable invariant, read-only covariant, inputs contravariant"],["ParamSpec / Concatenate","decorators that keep or alter signatures"],["Self / @overload","fluent APIs, argument-dependent returns"],["Default (3.13)","class Response[B = dict]"]] },
  ],
  code: { title: 'PYTHON', name: "main.py", src: `import functools
from collections.abc import Callable, Sequence, Sized
from typing import Self

def first[T](xs: Sequence[T]) -> T: return xs[0]
def longest[T: Sized](a: T, b: T) -> T: return a if len(a) >= len(b) else b

class Stack[T]:
    def __init__(self) -> None: self._items: list[T] = []
    def push(self, item: T) -> Self:
        self._items.append(item)
        return self
    def pop(self) -> T: return self._items.pop()

def retry[**P, R](times: int) -> Callable[[Callable[P, R]], Callable[P, R]]:
    def deco(fn: Callable[P, R]) -> Callable[P, R]:
        @functools.wraps(fn)                              # for the running program
        def wrapper(*args: P.args, **kwargs: P.kwargs) -> R:   # for the checker
            for _ in range(times - 1):
                try: return fn(*args, **kwargs)
                except ConnectionError: tries.append(fn.__name__)
            return fn(*args, **kwargs)
        return wrapper
    return deco

tries: list[str] = []
@retry(times=3)
def load(url: str, limit: int = 10) -> str:
    if len(tries) < 2: raise ConnectionError(url)
    return f"{url} [{limit}]"

class Event: ...
class OrderPlaced(Event):
    def __init__(self, number: int) -> None: self.number = number
class Refunded(Event): ...

type Handler[E] = Callable[[E], None]
class Bus:
    def __init__(self) -> None: self._handlers: dict[type, list[Callable]] = {}
    def subscribe[E: Event](self, kind: type[E], handler: Handler[E]) -> None:
        self._handlers.setdefault(kind, []).append(handler)
    def publish(self, event: Event) -> int:
        handlers = self._handlers.get(type(event), [])
        for h in handlers: h(event)
        return len(handlers)

print(first(["a", "b"]).upper(), longest([1], [1, 2]), longest("hey", "yo"))
print(Stack[int]().push(1).push(2).pop(), load("a.com", limit=5), tries)
bus = Bus()
bus.subscribe(OrderPlaced, lambda e: print("receipt for", e.number))
print(bus.publish(OrderPlaced(42)), bus.publish(Refunded()))`, out: `A [1, 2] hey
2 a.com [5] ['load', 'load']
receipt for 42
1 0
` },
  codes: [{ title: 'PYTHON', name: "runtime.py", src: `import json
from dataclasses import dataclass
from typing import Generator, get_args, get_origin, get_type_hints

class Box[T]:
    def __init__(self, value: T): self.value = value
b = Box[int]("not an int at all")                          # nobody checks it
print(type(b) is Box, b.value, get_origin(Box[int]) is Box, get_args(Box[int]))
try: isinstance(b, Box[int])
except TypeError as e: print("isinstance:", e)

@dataclass
class User: name: str
@dataclass
class Item: sku: str; price: float
def load[M](cls: type[M], raw: str) -> M:                  # pass the class along, then it can be created
    return cls(**json.loads(raw))
print(load(User, '{"name": "Ada"}'), load(Item, '{"sku": "x1", "price": 2.5}'))

class Response[B = dict[str, str]]:                        # 3.13: a default
    def __init__(self, body: B): self.body = body
T = Response.__type_params__[0]
print(T, T.has_default(), T.__default__)
print([a is type(None) for a in get_args(Generator[int])])   # the other two have a default as well

type Pair[A] = tuple[A, A]                                 # worked out only when asked for
type Json = dict[str, Json] | list[Json] | str | float | bool | None
print(Pair[int].__args__, Pair.__value__, type(Json).__name__)

class Animal: ...
class Cat(Animal): ...
class Dog(Animal): ...
def feed(xs): xs.append(Dog())                             # written for list[Animal]
cats = [Cat()]; feed(cats)
print([type(c).__name__ for c in cats])                    # therefore list[Cat] is no list[Animal]`, out: `True not an int at all True (<class 'int'>,)
isinstance: Subscripted generics cannot be used with class and instance checks
User(name='Ada') Item(sku='x1', price=2.5)
B True dict[str, str]
[False, True, True]
(<class 'int'>,) tuple[A, A] TypeAliasType
['Cat', 'Dog']
` }, { title: 'PYTHON', name: "checker.py", lib: "mypy 1.14", src: `import os
from mypy import api

SOURCE = '''
from collections.abc import Callable, Sequence
from typing import Any, Self
class Animal: ...
class Cat(Animal): ...
def feed(xs: list[Animal]) -> None: ...
def show(xs: Sequence[Animal]) -> None: ...
class Stack[T]:
    def push(self, x: T) -> Self: return self
    def pop(self) -> T: raise IndexError
def loose(fn: Callable[..., Any]) -> Callable[..., Any]: return fn
def exact[**P, R](fn: Callable[P, R]) -> Callable[P, R]: return fn
@loose
def get1(url: str) -> bytes: return b""
@exact
def get2(url: str) -> bytes: return b""
def join[S: (str, bytes)](a: S, b: S) -> S: return a + b
def on[E](kind: type[E], handler: Callable[[E], None]) -> None: ...
def pet(c: Cat) -> None: ...

cats = [Cat()]
show(cats)
feed(cats)
Stack[int]().push("x")
Stack[int]().pop().upper()
get1(123, 456)
get2(123)
join("a", b"b")
on(Cat, pet)
on(str, pet)
'''
out, err, code = api.run(["--hide-error-context", "--no-error-summary", "--cache-dir", os.devnull, "--no-incremental", "-c", SOURCE])
lines = SOURCE.splitlines()
wrong = {}
for line in out.splitlines():
    _, number, kind, text = line.split(":", 3)
    if kind.strip() == "error": wrong[int(number) - 1] = text.strip()
for i in range(lines.index("show(cats)"), len(lines)):
    print(f"{lines[i]:28} {wrong.get(i, 'fine')[:96]}")`, out: `show(cats)                   fine
feed(cats)                   Argument 1 to "feed" has incompatible type "list[Cat]"; expected "list[Animal]"  [arg-type]
Stack[int]().push("x")       Argument 1 to "push" of "Stack" has incompatible type "str"; expected "int"  [arg-type]
Stack[int]().pop().upper()   "int" has no attribute "upper"  [attr-defined]
get1(123, 456)               fine
get2(123)                    Argument 1 to "get2" has incompatible type "int"; expected "str"  [arg-type]
join("a", b"b")              Value of type variable "S" of "join" cannot be "Sequence[object]"  [type-var]
on(Cat, pet)                 fine
on(str, pet)                 Argument 2 to "on" has incompatible type "Callable[[Cat], None]"; expected "Callable[[str], None
` }],
  quiz: [["Why is list[Cat] not a list[Animal]?",["Performance","A list[Animal] user could append a Dog","Cats are not animals"],1,"Mutable containers are invariant."],["Which tool preserves a decorated function’s full signature?",["Callable[..., Any]","ParamSpec","Any"],1,"Callable[P, R] with P.args/P.kwargs."],["def longest[T: Sized](a: T, b: T) -> T returns for two lists…",["Sized","the list type","Any"],1,"Bounds keep the precise subtype."]],
  cheat: ["`def first[T](xs: Sequence[T]) -> T` (3.12), before: `T = TypeVar(\"T\")`. T connects at least two places.","Needs an ability: `[T: Sized]`. Exactly one of a few: `[S: (str, bytes)]`. Default: `[B = dict]` (3.13).","Class: `class Stack[T]:`, used as `Stack[int]()`. Nobody checks that at run time.","Can write: exact type (`list`). Only reads: subtypes allowed (`Sequence`, `Mapping`).","Decorator: `def d[**P, R](fn: Callable[P, R]) -> Callable[P, R]`, inside `*args: P.args, **kwargs: P.kwargs`.","Adds or removes the first argument: `Concatenate[Session, P]`.","Builder and alternative constructor: `-> Self`. Result depends on the call: `@overload`.","Long types get a name: `type Handler[E] = Callable[[E], None]`. Need the class itself: `cls: type[M]`."],
}),
/* == end generics == */
/* == runtime-validation == */
'runtime-validation': lesson({
  min: 36,
  learn: ["Explain where static typing stops and runtime validation starts","Validate in dataclasses with __post_init__ and converters","Use Pydantic models: parsing, coercion, validators and serialisation","Compare dataclasses, attrs, Pydantic and TypedDict for different layers","Design validation at system boundaries (parse, don’t validate)","Handle validation errors and report them usefully"],
  met: ["Input", "Operation", "Result"],
  boxes: [["in","Untrusted input","globe","JSON, env, CLI"],["val","Validation","shield","parse + check"],["model","Typed model","layers","dataclass / Pydantic"],["core","Domain code","brain","trusts types"],["err","Errors","x","clear messages"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The gap", h: "All types are right, and it still crashes. Why?", 
      p: ["mypy proves that **your code** is consistent with its annotations, but data arriving at runtime (HTTP bodies, JSON files, environment variables, CLI args, database rows, messages from a queue) was never checked by anyone. `json.loads` returns `Any`; an annotation saying `payload: Order` is a promise nobody kept. If the client sends `\"qty\": \"three\"`, the error surfaces deep inside business logic, far from the cause, or worse, silently corrupts data.",
          "Runtime validation closes the gap: at the **boundary**, convert untrusted data into well-typed objects or reject it with a clear error. Inside the boundary, code can trust the types, and the static checker’s guarantees become real. So both belong together: the checker for your own code, a check at run time for everything that comes from outside."],
      c: ["key","The checker knows your code, not your data. Check at the border, and trust the types inside."], bad: ["in"], o: {"mem":{"l":"The gap","c":["{\"qty\": \"three\"} arrives","order: Order = json.loads(body)","TypeError, three functions further on"],"hl":[2]}},
      f: [["in","mem","bad","order: Order = json.loads(body)"]], note: "order: Order = json.loads(body)     # a promise that nobody has checked", m: ["{\"qty\": \"three\"} arrives","order: Order = json.loads(body)","TypeError, three functions further on"] },
    { tag: "THEORY", n: "Parse, don’t validate", h: "Why not simply check the dict?", 
      p: ["The principle (from Alexis King’s essay) is to turn raw data into a **type that cannot represent invalid states** at the edge, instead of sprinkling `if` checks throughout the code. A validated `Email` object, a `PositiveInt`, an `Order` whose `qty` is guaranteed int ≥ 1: once constructed, no later code needs to re-check. Functions then take `Order`, not `dict`, and the type signature documents the guarantee.",
          "Contrast with “validate” style, which checks a dict and then passes the **same dict** onward: every consumer must trust that someone validated it earlier, and nothing in the types says so. Parsing also normalises (strip whitespace, lowercase emails, convert ISO strings to `datetime`), so the core never deals with format variations. It sees one form, always the same."],
      c: ["key","Do not check and pass on the same dict. Turn it into a type that cannot be wrong, once, at the edge."], on: ["val"], o: {"mem":{"l":"Parse, don’t validate","c":["dict from outside","Order.parse(raw)","from here on an Order, and nobody asks again"],"hl":[2]}},
      f: [["val","mem","good","Order.parse(raw)"]], note: "def place(order: Order) -> None: ...     # no dict gets in here", m: ["dict from outside","Order.parse(raw)","from here on an Order, and nobody asks again"] },
    { tag: "CONCEPT", n: "dataclasses", h: "What does a dataclass check?", 
      p: ["Dataclasses do **not** validate types: `Point(x=\"a\")` happily stores a string. Add checks in `__post_init__`: `if self.qty < 1: raise ValueError(\"qty must be ≥ 1\")`, normalise fields (`self.email = self.email.strip().lower()` — use `object.__setattr__` if frozen), and convert types (`self.when = datetime.fromisoformat(self.when)` when given a string). Combine with `field(default_factory=list)`, `frozen=True` and `slots=True` for robust value objects. From then on every object that exists is a valid one.",
          "This is enough for internal value objects and small services: zero dependencies, fast, explicit. It gets verbose for nested JSON (lists of objects, optional sub-objects), collecting **all** errors instead of the first, and generating JSON Schema; that is where Pydantic or attrs earn their place. Until you need these things, a dataclass is the better choice."],
      c: ["key","By itself a dataclass checks nothing. `__post_init__` is the place to refuse, to tidy up and to convert."], on: ["model"], o: {"mem":{"l":"dataclasses","c":["Money(-5, \"EUR\")","__post_init__: amount < 0","ValueError, and no object comes into being"],"hl":[2]}},
      f: [["model","mem","good","__post_init__: amount < 0"]], note: "def __post_init__(self): if self.amount < 0: raise ValueError(\"negative amount\")", m: ["Money(-5, \"EUR\")","__post_init__: amount < 0","ValueError, and no object comes into being"] },
    { tag: "CONCEPT", n: "Pydantic", h: "What does Pydantic do for you?", 
      p: ["`class Order(BaseModel): id: int; qty: int = Field(ge=1); email: EmailStr; tags: list[str] = []`. `Order.model_validate(data)` (or `Order(**data)`) **parses**: coerces `\"3\"` to `3` in the default lax mode, validates constraints, builds nested models from nested dicts, and raises a `ValidationError` listing **every** problem with its location (`items.2.qty`). `order.model_dump()` / `model_dump_json()` serialise back, `Order.model_json_schema()` produces JSON Schema (which FastAPI turns into OpenAPI docs).",
          "Pydantic v2’s core is written in Rust (pydantic-core), making it fast enough for request validation at scale. Mutable default lists are safe (copied per instance). Use `model_config = ConfigDict(strict=True)` to refuse coercion, `extra=\"forbid\"` to reject unknown fields (catches typos from clients), and `frozen=True` for immutability. Each of them is a single line in the model."],
      c: ["key","Pydantic reads the types and does the rest: converts, checks, builds nested models, and reports all the errors with their places."], on: ["val"], o: {"mem":{"l":"Pydantic","c":["{\"id\": \"7\", \"qty\": 0}","id becomes 7, qty fails","qty: Input should be greater than or equal to 1"],"hl":[2]}},
      f: [["val","mem","good","id becomes 7, qty fails"]], note: "class OrderIn(BaseModel): id: int; qty: int = Field(ge=1); tags: list[str] = []", m: ["{\"id\": \"7\", \"qty\": 0}","id becomes 7, qty fails","qty: Input should be greater than or equal to 1"] },
    { tag: "CONCEPT", n: "Validators", h: "What if a rule concerns two fields?", 
      p: ["Field-level: `@field_validator(\"email\") @classmethod def lower(cls, v: str) -> str: return v.strip().lower()` (mode “before” runs on the raw input, “after” on the parsed value). Model-level: `@model_validator(mode=\"after\") def check_dates(self) -> Self: if self.end < self.start: raise ValueError(\"end before start\"); return self` for rules spanning several fields. `Annotated[int, Field(gt=0)]` builds reusable constrained types (`PositiveInt = Annotated[int, Field(gt=0)]`). With it you write a rule once and use it in many models.",
          "`@computed_field` exposes derived values in serialisation. Keep validators **pure and fast** (no database calls inside a model validator: that couples parsing to infrastructure and makes tests slow); do existence checks (“does this user id exist?”) in the service layer after parsing. The model should only say whether the data is **possible**, not whether it is true."],
      c: ["key","One field: `field_validator`. Several fields: `model_validator`. The same rule in many places: `Annotated`. Never ask the database in there."], on: ["val"], o: {"mem":{"l":"Validators","c":["start 5 March, end 1 March","both are valid dates","model_validator: end before start"],"hl":[2]}},
      f: [["val","mem","good","both are valid dates"]], note: "PositiveInt = Annotated[int, Field(gt=0)]", m: ["start 5 March, end 1 March","both are valid dates","model_validator: end before start"] },
    { tag: "CONCEPT", n: "Several shapes", h: "What if each message looks different?", 
      p: ["Often a field decides what the rest looks like. A payment by card has a number, one by bank transfer has an IBAN. Anyone who makes every field optional for this gets a model that allows everything, even a payment with neither. Better are **several models and a field that distinguishes them**: each has `kind: Literal[\"card\"]` or `kind: Literal[\"transfer\"]`, and the whole is `Annotated[Card | Transfer, Field(discriminator=\"kind\")]`. Pydantic looks at `kind` first and then checks only the model that belongs to it.",
          "This has two advantages. The error messages become useful, because they do not list why it fits none of five models. And in your code `match payment: case Card(): …` works with the checker, which reminds you by `assert_never` when a third kind is added. To check a type that is no model, such as `list[Payment]`, take `TypeAdapter(list[Payment]).validate_python(data)`. It understands everything that Pydantic knows, also dataclasses and TypedDicts, and needs no model around it."],
      c: ["key","Several shapes: one model each, and a field like `kind` that decides. `TypeAdapter` checks any type without a model."], on: ["val"], o: {"mem":{"l":"Several shapes","c":["{\"kind\": \"card\"} without a number","kind says: Card","card.number: Field required"],"hl":[2]}},
      f: [["val","mem","good","kind says: Card"]], note: "Payment = Annotated[Card | Transfer, Field(discriminator=\"kind\")]", m: ["{\"kind\": \"card\"} without a number","kind says: Card","card.number: Field required"] },
    { tag: "TRADE-OFF", n: "Which tool", h: "Which one belongs where?", 
      p: ["**TypedDict**: static shape only, no runtime cost or checks; good for typing dicts you already trust (internal kwargs, already validated JSON). **dataclasses**: standard library, fast, no validation by default; the default for internal domain objects. **attrs**: dataclasses’ more powerful ancestor with validators and converters (`attrs.field(validator=attrs.validators.instance_of(int), converter=int)`), slots by default. **Pydantic**: parsing and serialisation for **boundaries** (APIs, config, messages); heavier objects, coercion semantics to understand. **msgspec**: very fast typed decoding for high-throughput services.",
          "A common architecture: Pydantic models at the API edge (request/response schemas, settings via `pydantic-settings` reading env vars), dataclasses or plain classes in the domain core (no framework dependency), and explicit mapping between them. Avoid passing Pydantic request models deep into the domain: it couples business logic to the transport format. A new field in the API should not change your business rules."],
      c: ["key","At the edge Pydantic or msgspec, in the core dataclasses, TypedDict only for data you trust already."], on: ["model"], o: {"mem":{"l":"Which tool","c":["OrderIn (Pydantic)","Order (dataclass)","OrderOut (Pydantic)"],"hl":[2]}},
      f: [["model","mem","good","Order (dataclass)"]], note: "order = Order(id=dto.id, lines=[Line(l.sku, l.qty) for l in dto.lines])", m: ["OrderIn (Pydantic)","Order (dataclass)","OrderOut (Pydantic)"] },
    { tag: "PROBLEM", n: "Coercion surprises", h: "What gets through although it should not?", 
      p: ["Lax mode is convenient and occasionally wrong: `\"1\"` becomes `1` (good for query strings), but `1.0` to int and `\"true\"` to bool may surprise you, and an `int | str` union resolves by “smart mode” rules that you should verify. Optional fields: `x: int | None` without a default is **required** (must be sent, may be null) in Pydantic v2, unlike v1; `x: int | None = None` is optional. Mutable defaults are copied, but defaults are **not validated** unless `validate_default=True`.",
          "Also: validation runs on construction, not on attribute assignment unless `validate_assignment=True`; `model_construct()` skips validation entirely (fast, dangerous); and huge nested payloads cost CPU, so set size limits at the HTTP layer. Write tests for edge inputs (empty strings, nulls, wrong types, extra fields) the same way you test business logic. These are the cases that customers really send."],
      c: ["warn","`X | None` without a default is required. Defaults and later assignments are not checked. And decide whether `\"1\"` may be a number."], bad: ["val"], o: {"mem":{"l":"Coercion surprises","c":["class M(BaseModel): x: Optional[int]","M()","x: Field required, although None would be allowed"],"hl":[2]}},
      f: [["val","mem","bad","M()"]], note: "model_config = ConfigDict(strict=True, extra=\"forbid\", validate_assignment=True)", m: ["class M(BaseModel): x: Optional[int]","M()","x: Field required, although None would be allowed"] },
    { tag: "CONCEPT", n: "Error reporting", h: "What does the caller need to know?", 
      p: ["A good boundary collects **all** errors and returns them in a structured form: field path, message, offending value (unless sensitive). Pydantic’s `e.errors()` returns a list of dicts with `loc`, `msg`, `type`, `input`; FastAPI turns it into a 422 response automatically. For dataclass-based validation, accumulate errors in a list and raise one exception (or an `ExceptionGroup`) at the end, rather than failing on the first bad field and forcing the client into fix-retry cycles.",
          "Keep validation errors separate from internal errors: a `ValidationError` should map to HTTP 400/422 with details, while a bug inside your code should map to 500 with no internals leaked. Log validation failures at a low level (they are client mistakes), but count them in metrics: a spike usually means a client deployed a breaking change."],
      c: ["key","All errors at once, each with its place. The caller’s mistake is a 4xx with details, your own is a 500 without any."], on: ["err"], o: {"mem":{"l":"Error reporting","c":["three wrong fields","one answer with three entries","the client repairs all in one go"],"hl":[2]}},
      f: [["err","mem","good","one answer with three entries"]], note: "[{\"loc\": [\"lines\", 2, \"qty\"], \"msg\": \"Input should be greater than or equal to 1\", \"type\": \"greater_than_equal\"}]", m: ["three wrong fields","one answer with three entries","the client repairs all in one go"] },
    { tag: "PROBLEM", n: "Hostile input", h: "What if somebody means harm?", 
      p: ["Wrong data is mostly a mistake, but sometimes it is an attack. Three things are easily forgotten. **Size**: a body of 500 MB is read before the first rule is checked, so limit it in the web server, and give lists and texts a `max_length`. **Unknown fields**: if a client sends `\"is_admin\": true` and you hand the whole dict on to the database, they have just promoted themselves. So never write `User(**request.json())`, but a model that has only the permitted fields.",
          "**Patterns**: a regular expression such as `(a+)+$` takes longer than your patience with the right text, because it tries every division. Pydantic’s own `pattern=` uses an engine from Rust that cannot fall into this trap; with `re` in your own validator it can happen. And do not write the input into the error message and the log if it may contain passwords. `SecretStr` shows only asterisks, and `hide_input_in_errors=True` keeps the value out of the message."],
      c: ["warn","Limit the size, name the permitted fields, no dangerous patterns, and no secrets in error messages."], bad: ["in"], o: {"mem":{"l":"Hostile input","c":["{\"name\": \"Eve\", \"is_admin\": true}","User(**data)","Eve is an administrator"],"hl":[2]}},
      f: [["in","mem","bad","User(**data)"]], note: "class SignUp(BaseModel): name: str = Field(max_length=80); password: SecretStr", m: ["{\"name\": \"Eve\", \"is_admin\": true}","User(**data)","Eve is an administrator"] },
    { tag: "CASE", n: "Settings", h: "When should a missing variable be noticed?", 
      p: ["Configuration is untrusted input too: a missing or misspelled environment variable should fail **at start-up**, not on the first request that needs it. With `pydantic-settings`: `class Settings(BaseSettings): database_url: PostgresDsn; workers: int = 4; debug: bool = False; model_config = SettingsConfigDict(env_prefix=\"APP_\")`. Instantiating `Settings()` reads `APP_DATABASE_URL`, coerces `\"8\"` to 8 and `\"true\"` to True, validates the URL, and fails fast with every problem listed.",
          "Without Pydantic, a frozen dataclass with a `from_env()` classmethod that reads `os.environ`, converts types and collects errors does the same job. Either way, create settings **once** at start-up and pass them in (dependency injection) rather than reading `os.environ` all over the code. Your tests will thank you for it as well, because they can pass in any settings they like."],
      c: ["key","Read the configuration once, at the start, into a checked object. If something is missing, the program does not start at all."], on: ["in"], o: {"mem":{"l":"Settings","c":["APP_DATABASE_URL is missing","Settings() at the start","the deployment fails, not the first customer"],"hl":[2]}},
      f: [["in","mem","good","Settings() at the start"]], note: "settings = Settings()     # once, at the very top", m: ["APP_DATABASE_URL is missing","Settings() at the start","the deployment fails, not the first customer"] },
    { tag: "INTERVIEW", n: "Interview angle", h: "“Do type hints validate data?”", 
      p: ["“Do type hints validate data?” No; they guide checkers. Runtime validation needs code: `__post_init__`, attrs validators, Pydantic. “Why Pydantic over dataclasses for APIs?” Parsing and coercion, nested models, all-errors reporting, JSON Schema, serialisation. “Where do you validate?” At boundaries, once, into types that make invalid states unrepresentable. That is one sentence for each question, and more is rarely needed.",
          "“Pydantic v1 vs v2?” v2 has a Rust core (much faster), `model_validate`/`model_dump` APIs, `field_validator`/`model_validator`, stricter optional semantics, and `ConfigDict`. Being able to sketch a request model with a cross-field validator and explain the error response is a typical FastAPI interview task. Practise it once without looking anything up: two fields, a date range, the 422."],
      c: ["key","Hints check nothing. Once at the edge, into your own types, all errors together. And know the names of version 2."], on: ["val"], o: {"mem":{"l":"Interview angle","c":["“Where do you validate?”","at the border, once","the core gets only valid objects"],"hl":[2]}},
      f: [["val","mem","good","at the border, once"]], note: "model_validate · model_dump · field_validator · model_validator · ConfigDict", m: ["“Where do you validate?”","at the border, once","the core gets only valid objects"] },
    { tag: "RECAP", n: "Recap", h: "What do you take along?", 
      p: ["The checker proves that your code fits together. It cannot know what the world sends. So there is a border, and there you turn raw data into a type of your own: converted, tidied up, checked, or refused with a clear message. Behind the border nobody asks again, because an object that exists is valid. This is the meaning of “parse, don’t validate”, and it makes the rest of the program shorter.",
          "For the border Pydantic is the usual tool: it reads the types and reports all the errors with their places. In the core a frozen dataclass with `__post_init__` is enough. Decide consciously about three things: may `\"3\"` become a 3, what happens to unknown fields, and what belongs in the answer. And do not forget that configuration comes from outside as well. Next comes how to cut a program into modules and packages, and how to test it."],
      c: ["key","Outside everything is possible, inside everything is valid. In between there is exactly one place."], on: ["core"], o: {"mem":{"l":"Recap","c":["raw data","parse once","Order, Email, Settings"],"hl":[2]}},
      f: [["core","mem","good","parse once"]], note: "Validate at the edge; trust types inside.", m: ["raw data","parse once","Order, Email, Settings"],
      table: [["Need","Tool"],["Untrusted JSON at an API","Pydantic model (strict where it matters)"],["Internal value object","frozen dataclass + __post_init__"],["Validators/converters without Pydantic","attrs"],["Typed dict shape, already trusted","TypedDict"],["Configuration","pydantic-settings or dataclass.from_env"],["Errors","collect all, with paths; 4xx vs 5xx"],["Principle","parse, don’t validate"],["Several shapes","Literal field + discriminator"],["Any type without a model","TypeAdapter"]] },
  ],
  code: { title: 'PYTHON', name: "main.py", src: `from dataclasses import dataclass
from datetime import date

class Invalid(Exception):
    def __init__(self, errors): super().__init__(f"{len(errors)} errors"); self.errors = errors

@dataclass(frozen=True)
class Email:
    value: str
    def __post_init__(self):
        v = self.value.strip().lower()
        if "@" not in v: raise ValueError("not an e-mail address")
        object.__setattr__(self, "value", v)                 # frozen, therefore this detour

def quantity(raw):
    n = int(raw)
    if n < 1: raise ValueError("must be at least 1")
    return n

@dataclass(frozen=True)
class Order:
    id: int
    qty: int
    email: Email
    start: date
    end: date

    @classmethod
    def parse(cls, raw: dict) -> "Order":
        rules = {"id": int, "qty": quantity, "email": Email, "start": date.fromisoformat, "end": date.fromisoformat}
        good, errors = {}, []
        for name, convert in rules.items():
            if name not in raw: errors.append((name, "field required")); continue
            try: good[name] = convert(raw[name])
            except (TypeError, ValueError) as e: errors.append((name, str(e)))
        for name in sorted(raw.keys() - rules.keys()): errors.append((name, "unknown field"))
        if "start" in good and "end" in good and good["end"] < good["start"]:
            errors.append(("end", "before start"))           # a rule over two fields
        if errors: raise Invalid(errors)
        return cls(**good)

o = Order.parse({"id": "7", "qty": "2", "email": " Ada@X.io ", "start": "2026-01-01", "end": "2026-01-05"})
print(o.id + 1, o.qty, o.email.value, (o.end - o.start).days)
try: Order.parse({"qty": 0, "email": "nope", "start": "2026-02-01", "end": "2026-01-01", "is_admin": True})
except Invalid as e:
    for name, message in e.errors: print(f"  {name:9} {message}")`, out: `8 2 ada@x.io 4
  id        field required
  qty       must be at least 1
  email     not an e-mail address
  is_admin  unknown field
  end       before start
` },
  codes: [{ title: 'PYTHON', name: "models.py", lib: "pydantic 2.10", src: `from datetime import date
from typing import Annotated, Literal, Self
from pydantic import (BaseModel, ConfigDict, Field, SecretStr, TypeAdapter, ValidationError, field_validator, model_validator)

class Card(BaseModel):
    kind: Literal["card"]; number: str = Field(pattern=r"^\\d{4}$")
class Transfer(BaseModel):
    kind: Literal["transfer"]; iban: str
Payment = Annotated[Card | Transfer, Field(discriminator="kind")]

class Booking(BaseModel):
    model_config = ConfigDict(extra="forbid")
    guests: int = Field(ge=1)
    email: str
    start: date
    end: date
    payment: Payment
    @field_validator("email")
    @classmethod
    def tidy(cls, v: str) -> str: return v.strip().lower()
    @model_validator(mode="after")
    def order(self) -> Self:
        if self.end < self.start: raise ValueError("end before start")
        return self

def show(model, data):
    try: print(repr(model.model_validate(data)))
    except ValidationError as e:
        for x in e.errors(): print("  ", ".".join(map(str, x["loc"])) or "(whole)", "→", x["msg"])

good = {"guests": "2", "email": " Ada@X.io", "start": "2026-01-01", "end": "2026-01-05", "payment": {"kind": "card", "number": "4242"}}
print(Booking.model_validate(good).model_dump(mode="json"))
show(Booking, good | {"guests": 0, "payment": {"kind": "transfer"}, "is_admin": True})
show(Booking, good | {"end": "2025-12-31"})

class Loose(BaseModel): x: int | None; n: int = "not checked"
show(Loose, {})
print(Loose(x=None).n)
class Strict(BaseModel):
    model_config = ConfigDict(strict=True)
    n: int
show(Strict, {"n": "3"})
class Login(BaseModel): user: str; password: SecretStr
print(Login(user="ada", password="geheim"))
print(TypeAdapter(list[Payment]).validate_python([{"kind": "transfer", "iban": "DE1"}]))`, out: `{'guests': 2, 'email': 'ada@x.io', 'start': '2026-01-01', 'end': '2026-01-05', 'payment': {'kind': 'card', 'number': '4242'}}
   guests → Input should be greater than or equal to 1
   payment.transfer.iban → Field required
   is_admin → Extra inputs are not permitted
   (whole) → Value error, end before start
   x → Field required
not checked
   n → Input should be a valid integer
user='ada' password=SecretStr('**********')
[Transfer(kind='transfer', iban='DE1')]
` }, { title: 'PYTHON', name: "settings.py", src: `import re, time
from dataclasses import dataclass, fields

def as_bool(v):
    try: return {"true": True, "1": True, "yes": True, "false": False, "0": False, "no": False}[v.strip().lower()]
    except KeyError: raise ValueError(f"not a boolean: {v!r}") from None

@dataclass(frozen=True)
class Settings:
    database_url: str
    workers: int = 4
    debug: bool = False

    @classmethod
    def from_env(cls, env, prefix="APP_"):
        convert, found, problems = {"database_url": str, "workers": int, "debug": as_bool}, {}, []
        for f in fields(cls):
            key = prefix + f.name.upper()
            if key not in env: continue
            try: found[f.name] = convert[f.name](env[key])
            except ValueError as e: problems.append(f"{key}: {e}")
        if "database_url" not in found: problems.append(f"{prefix}DATABASE_URL: is missing")
        if problems: raise SystemExit("cannot start\\n  " + "\\n  ".join(problems))
        return cls(**found)

print(Settings.from_env({"APP_DATABASE_URL": "postgresql://db/shop", "APP_WORKERS": "8", "APP_DEBUG": "0", "PATH": "/bin"}))
try: Settings.from_env({"APP_WORKERS": "many", "APP_DEBUG": "perhaps"})
except SystemExit as e: print(e)
print("bool of a text:", bool("False"))                      # therefore as_bool

def seconds(pattern, text):
    t = time.perf_counter(); re.match(pattern, text); return time.perf_counter() - t
evil = "a" * 20 + "!"                                         # each further a doubles the work
print("(a+)+$ is more than 20 times slower than a+$:", seconds(r"(a+)+$", evil) > 20 * seconds(r"a+$", evil))`, out: `Settings(database_url='postgresql://db/shop', workers=8, debug=False)
cannot start
  APP_WORKERS: invalid literal for int() with base 10: 'many'
  APP_DEBUG: not a boolean: 'perhaps'
  APP_DATABASE_URL: is missing
bool of a text: True
(a+)+$ is more than 20 times slower than a+$: True
` }],
  quiz: [["Does a dataclass check that x: int receives an int?",["Yes","No; add __post_init__ checks or use Pydantic","Only when frozen"],1,"Dataclasses store what you pass."],["Where should untrusted JSON be validated?",["Everywhere it is used","Once at the boundary, into typed objects","Nowhere; mypy covers it"],1,"Parse, don’t validate."],["In Pydantic v2, x: int | None (no default) is…",["optional with default None","required but may be null","invalid"],1,"Add = None to make it optional."]],
  cheat: ["Type hints check nothing at run time. Check once, at the border, and turn raw data into a type of your own.","Dataclass: `__post_init__` refuses and tidies up; if frozen, `object.__setattr__(self, \"email\", v)`.","Pydantic 2: `M.model_validate(d)`, `m.model_dump()`, `Field(ge=1, max_length=80)`, `e.errors()`.","One field: `@field_validator(\"x\")` + `@classmethod`. Several: `@model_validator(mode=\"after\")` → `Self`.","`ConfigDict(extra=\"forbid\", strict=True, validate_assignment=True, frozen=True)`.","`x: int | None` without a default is required. Defaults are not checked.","Several shapes: `kind: Literal[\"card\"]` + `Field(discriminator=\"kind\")`. Without a model: `TypeAdapter(list[X])`.","All errors together with their places → 422. Limit sizes, keep secrets out (`SecretStr`). Settings once at the start."],
}),
/* == end runtime-validation == */
};
