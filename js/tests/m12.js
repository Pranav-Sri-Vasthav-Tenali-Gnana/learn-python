export default {
/* == typing-basics == */
'typing-basics': [
  ["m", "Does Python enforce type hints at runtime?", ["Yes always","No; checkers and some libraries use them, the interpreter ignores them","Only for ints","Only in 3.12"], 1, "They are kept in __annotations__, and the program runs as if they were not there."],
  ["m", "What does `int | None` mean?", ["int or a missing parameter","Optional parameter with default","Any","A value that may be an int or None"], 3, "Optional[int] means the same. It says nothing about whether the argument may be left out."],
  ["m", "Which parameter type is best for a function that only iterates?", ["Iterable[str]","list[str]","Any","tuple"], 0, "Lists, tuples, sets and generators all fit. Be general with what you take in."],
  ["m", "What is `Literal[\"r\", \"w\"]` for?", ["Strings in general","Regex","Restricting a value to specific constants","Enums only"], 2, "A misspelled mode is then an error in the editor."],
  ["m", "TypedDict describes…", ["a class","a dataclass","an Enum","the shape of a dict with specific keys and value types"], 3, "At run time it remains an ordinary dict, without any check."],
  ["m", "NewType(\"UserId\", int) gives…", ["a subclass at runtime","a distinct type for the checker with zero runtime cost","validation","an Enum"], 1, "`UserId(5)` simply returns 5, but the checker does not accept a bare int any more."],
  ["m", "Why prefer `object` over `Any` for unknown values?", ["Speed","No difference","The checker forces you to narrow before use; Any disables checking","object is faster"], 2, "With object you must look first. Any allows everything and spreads."],
  ["m", "What does `Final` mean?", ["A name that must not be reassigned (checker-enforced)","Cannot be subclassed","Immutable value","Constant at runtime"], 0, "Python itself would allow the second assignment, the checker reports it."],
  ["m", "Which construct narrows `x: int | str`?", ["cast","isinstance(x, int) in an if","type hints","assert False"], 1, "Inside the if the checker knows that x is an int, and after it that x is a str."],
  ["m", "What does `assert_never(x)` in a final match case achieve?", ["Runtime speed","Logging","Nothing","Checker error if a union/enum case is not handled (exhaustiveness)"], 3, "If somebody adds a new variant, this line becomes an error in the checker."],
  ["m", "What is a TypeGuard / TypeIs function?", ["A user-defined predicate that narrows types for the checker","A decorator","A runtime validator","A metaclass"], 0, "TypeIs (3.13) also narrows when the test fails, TypeGuard does not."],
  ["m", "Why annotate `-> None` on a function?", ["Required","Speed","Otherwise mypy treats unannotated functions as untyped and skips checking their bodies","Docs only"], 2, "Or switch on --check-untyped-defs, which strict does for you."],
  ["m", "`dict[str, int]` is accepted where `Mapping[str, float]` is expected because…", ["dicts are floats","No reason","It is not","Mapping is read-only (covariant in values) and int is compatible with float"], 3, "dict[str, float] would reject it (invariant)."],
  ["m", "Where are third-party types for untyped libraries found?", ["In the library always","Stub packages like types-requests (typeshed)","PEP 8","Nowhere"], 1, "For example types-requests. Packages with a py.typed file bring their own types."],
  ["m", "What does `reveal_type(x)` do?", ["Prints at runtime always","Casts","Asks the checker to report the inferred type","Raises"], 2, "The best tool if you do not understand an error message of the checker."],
  ["m", "What does `# type: ignore[arg-type]` do?", ["Suppresses one specific checker error on that line","Fixes the bug","Disables mypy","Nothing"], 0, "Always name the code, or you hide other errors on this line as well."],
  ["m", "What is different about annotations since Python 3.14?", ["They are checked at run time","They are only worked out when somebody asks for them","They are removed when compiling","They must be written in quotes"], 1, "So a class may mention itself, and names may stand further down (PEP 649 and 749)."],
  ["m", "Is `isinstance(x, list[int])` valid?", ["Yes","Only in 3.12","Returns False","No: parameterised generics are not runtime-checkable (TypeError)"], 3, "Check `isinstance(x, list)` and then the elements, or use Pydantic."],
  ["m", "What does `cast(int, x)` do at runtime?", ["Returns x unchanged; it only informs the checker","Converts x","Validates","Raises if wrong"], 0, "It is a promise to the checker. If it is wrong, nobody notices."],
  ["m", "Gradual typing means…", ["Types are mandatory","Types slowly appear at runtime","Unannotated code is treated as Any and typing can be adopted incrementally","Only new code is checked by Python"], 2, "So you can begin with one module and leave the rest as it is."],
  ["o", `def greet(name: str, times: int = 1) -> str:
    return name * times
print(greet("ab", 2), greet(3, 2), greet.__annotations__["return"].__name__)`, ["abab TypeError str","ab 6 str","TypeError","abab 6 str"], 3, "`3 * 2` is 6. Nobody checks whether name is a str."],
  ["o", `from typing import TypedDict, NotRequired
class Movie(TypedDict):
    title: str
    year: NotRequired[int]
m: Movie = {"title": "Up"}
print(type(m).__name__, m, Movie.__required_keys__)`, ["Movie {'title': 'Up'} {'title'}","dict {'title': 'Up'} frozenset({'title'})","dict {'title': 'Up'} frozenset({'title', 'year'})","TypeError"], 1, "An ordinary dict. The class only remembers which keys are required."],
  ["o", `from typing import NewType
UserId = NewType("UserId", int)
u = UserId(42)
print(u, type(u).__name__, UserId.__supertype__.__name__)`, ["42 UserId int","UserId(42) int int","42 int int","TypeError"], 2, "NewType exists only for the checker, the value stays an int."],
  ["o", `from typing import get_type_hints, Optional
def f(a: int, b: Optional[str] = None) -> list[int]: ...
h = get_type_hints(f)
print(h["a"].__name__, h["b"] == (str | None), h["return"])`, ["int True list[int]","int False list[int]","int Optional[str] list","TypeError"], 0, "Optional[str] represents the union of str and None."],
  ["o", `from typing import get_origin, get_args
print(get_origin(dict[str, list[int]]).__name__, get_args(dict[str, list[int]]))`, ["dict (str, list)","dict (<class 'str'>, list[int])","Dict (<class 'str'>, list[int])","None ()"], 1, "So libraries find out what belongs inside."],
  ["o", `try:
    isinstance([1], list[int])
except TypeError:
    print("not runtime-checkable")`, ["True","False","None","not runtime-checkable"], 3, "list[int] is a hint, not a class that one could ask."],
  ["o", `from typing import cast
x = cast(int, "not an int")
print(x, type(x).__name__)`, ["not an int str","0 int","TypeError","not an int int"], 0, "cast returns its second argument unchanged, whatever you claim."],
  ["o", `from typing import Literal, get_args
Mode = Literal["r", "w", "a"]
def check(m: str) -> bool: return m in get_args(Mode)
print(check("w"), check("x"), get_args(Mode))`, ["True True ('r', 'w', 'a')","False False ()","True False ('r', 'w', 'a')","TypeError"], 2, "get_args gives the allowed values, so they need to stand in only one place."],
  ["o", `from typing import assert_never
def area(kind: str) -> int:
    match kind:
        case "sq": return 4
        case "tri": return 3
        case _:
            assert_never(kind)
print(area("sq"))
try:
    area("hex")
except AssertionError:
    print("unhandled case")`, ["4","unhandled case","None","4\nunhandled case"], 3, "At run time it raises an AssertionError, if a value gets there after all."],
  ["o", `def f(x: Later) -> int:
    return 1
print(f(0), end=" ")
try:
    f.__annotations__
except NameError:
    print("unknown", end=" ")
class Later: pass
print(f.__annotations__["x"].__name__)`, ["NameError","1 unknown Later","1 Later Later","1 unknown NameError"], 1, "Since 3.14 annotations are worked out when asked for. At the first time Later did not exist yet."],
  ["o", `from typing import TypeGuard
def all_str(xs: list[object]) -> TypeGuard[list[str]]:
    return all(isinstance(x, str) for x in xs)
items: list[object] = ["a", "b"]
if all_str(items):
    print(" ".join(items).upper())`, ["a b","TypeError","A B","Nothing is printed"], 2, "At run time a TypeGuard function simply returns a bool."],
  ["o", `from collections.abc import Iterable
def total(xs: Iterable[int]) -> int: return sum(xs)
print(total([1, 2]), total((3,)), total(x for x in range(3)), total({4: "a"}))`, ["3 3 3 4","3 3 3 TypeError","3 TypeError 3 4","TypeError"], 0, "Each of them can be iterated; with a dict you get the keys."],
  ["t", "What are type hints for, and how should a team adopt them?", "Type hints document interfaces, let static checkers (mypy, pyright) find bugs before running code (None handling, wrong argument types, typos in attributes, wrong return types), power IDE completion and safe refactoring, and feed runtime libraries (dataclasses, Pydantic, FastAPI). The interpreter itself ignores them. Adoption: add a checker to CI with permissive settings, annotate public functions and data models first, enable stricter options per package as modules are cleaned up, install stub packages, forbid new untyped code in strict packages, and use `reveal_type` to learn. Typing is gradual, so it can be adopted incrementally."],
  ["t", "Explain Optional, unions and None handling with an API design perspective.", "`X | None` (Optional[X]) means the value may be None; the checker forces every caller to handle None before using it (narrowing with `if x is not None`, early returns). It is the most valuable annotation because None errors are so common. Note it says nothing about whether a parameter has a default. Design choice: returning `User | None` for lookups is reasonable when absence is normal; raising an exception keeps the return type clean when absence is exceptional. Avoid functions returning many unrelated types; use separate functions or a result object."],
  ["t", "Why is Any dangerous and how do you contain it?", "Any is compatible with everything in both directions, so operations on an Any value are not checked and Any propagates: values derived from it are also Any. JSON parsing, untyped libraries, missing annotations and `# type: ignore` all introduce it, so a codebase can look typed while checking little. Contain it by validating external data into typed objects at the boundary (TypedDict + validation, dataclasses, Pydantic), using `object` when you mean “unknown”, installing stubs, avoiding casts, and enabling options like `--disallow-any-generics`, `--warn-return-any`, or pyright strict mode in mature packages."],
  ["t", "How do checkers narrow types, and how do you write your own narrowing functions?", "Checkers follow control flow: after `if x is None: return`, x is non-optional; inside `if isinstance(x, str)` it is str; `match` cases narrow by pattern; truthiness, `in` with Literal values, `callable()`, and comparisons with Enum members narrow too. Assignments and early exits update the narrowed type. For custom checks, return `TypeGuard[T]` (narrows the positive branch) or `TypeIs[T]` (3.13, narrows both branches) from a boolean function. For exhaustiveness, call `assert_never(x)` in the final branch so adding a new variant produces a type error where it is unhandled."],
  ["t", "Explain variance as it applies to list vs Sequence parameters.", "`list[T]` is invariant: a `list[int]` is not a `list[float]` because a function accepting `list[float]` could append a float to a list that callers think contains only ints. `Sequence[T]` is read-only and covariant: a `Sequence[int]` can be used where `Sequence[float]` is expected, since the function can only read numbers. So annotate parameters with the least capable abstract type you need (`Iterable`, `Sequence`, `Mapping`), which makes your functions accept more callers’ types without errors, and annotate return values concretely."],
  ["t", "What are TypedDict, NamedTuple and dataclasses each good for?", "TypedDict types existing dict-shaped data (JSON payloads, kwargs) without changing runtime representation; good at boundaries after validation or for compatibility with code expecting dicts; no runtime checks. NamedTuple is an immutable, tuple-compatible record with names; good for lightweight return values. Dataclasses define real classes with defaults, methods, optional immutability and validation hooks; the default for domain objects. Choose by runtime needs: keep dicts (TypedDict), need tuple behaviour (NamedTuple), or need a class (dataclass)."],
  ["t", "How do you type code that interacts with untyped third-party libraries?", "Look for stub packages (types-*) or libraries shipping py.typed. If none exist, wrap the library in a thin typed adapter module (your functions have precise signatures; the Any stays inside), or write local stub files (`.pyi`) for the parts you use, configured via mypy_path/stubPath. Use `# type: ignore[import-untyped]` with a code only where necessary. The adapter approach also isolates the library for testing and replacement."],
  ["t", "What does `from __future__ import annotations` do and what are its trade-offs?", "It makes all annotations in the module stored as strings (PEP 563) instead of evaluated at definition time. Benefits: forward references without quotes, no import cycles caused by annotation-only imports (combine with TYPE_CHECKING), slightly faster imports. Trade-offs: runtime consumers must evaluate strings (get_type_hints), which fails if names are only imported under TYPE_CHECKING or defined in local scopes, affecting libraries like Pydantic or FastAPI in some patterns. Python 3.14 introduces deferred evaluation (PEP 649/749) as the default, which evaluates annotations lazily when accessed."],
  ["t", "Describe mypy/pyright configuration for a growing codebase.", "Configure in pyproject.toml: a baseline (`python_version`, `warn_unused_ignores`, `warn_redundant_casts`, `check_untyped_defs`), then per-module overrides that enable `strict = true` for well-typed packages and relax rules (`ignore_errors`) for legacy ones. Run the checker in CI and pre-commit; fail on new errors. Pyright can run in “basic” for most code and “strict” per file with comments. Track progress (percentage of strict modules), require annotations for new public functions, and review `# type: ignore` usage in code review."],
  ["t", "What are common typing mistakes you would flag in code review?", "Using `list`/`dict` parameter types where `Iterable`/`Mapping` would do; `Optional` misunderstood as optional parameter; `Any` used to silence errors; bare `# type: ignore`; overly wide unions as return types; mutable default arguments with type hints that look fine; `cast` to paper over wrong types; annotating with concrete classes where a Protocol would allow fakes; missing return annotations on public functions; and type hints that contradict runtime behaviour (function sometimes returns None). Each reduces the value of the checker or misleads readers."],
  ["c", "Runtime type check for simple hints", "Write `check_call(fn, *args, **kwargs)` that binds arguments to `fn`’s signature and verifies them against `typing.get_type_hints(fn)` supporting plain classes, `X | None`/`Optional[X]`, and `list[X]` (check every element). Raise `TypeError` naming the parameter on mismatch; otherwise return `fn(*args, **kwargs)`.", `def check_call(fn, *args, **kwargs):
    return fn(*args, **kwargs)`, `from typing import Optional
def f(name: str, tags: list[str], limit: Optional[int] = None) -> str:
    return name + str(len(tags)) + str(limit)
assert check_call(f, "a", ["x", "y"]) == "a2None" and check_call(f, "a", [], limit=3) == "a03"
for bad, param in [((1, []), "name"), (("a", ["x", 2]), "tags"), (("a", [], "3"), "limit")]:
    try:
        check_call(f, *bad); raise AssertionError("should fail " + param)
    except TypeError as e:
        assert param in str(e), e`, `import inspect, typing, types

def _ok(value, hint):
    origin, args = typing.get_origin(hint), typing.get_args(hint)
    if hint is type(None):
        return value is None
    if origin in (typing.Union, types.UnionType):
        return any(_ok(value, a) for a in args)
    if origin is list:
        return isinstance(value, list) and all(_ok(v, args[0]) for v in value) if args else isinstance(value, list)
    if isinstance(hint, type):
        return isinstance(value, hint)
    return True

def check_call(fn, *args, **kwargs):
    hints = typing.get_type_hints(fn)
    bound = inspect.signature(fn).bind(*args, **kwargs)
    bound.apply_defaults()
    for name, value in bound.arguments.items():
        if name in hints and not _ok(value, hints[name]):
            raise TypeError(f"{name}: expected {hints[name]}, got {value!r}")
    return fn(*args, **kwargs)`],
  ["c", "Validate a TypedDict at runtime", "Write `validate_typed_dict(td_class, data)` that checks a dict against a TypedDict class: all `__required_keys__` present, no unknown keys, and each present value is an instance of its annotated class (plain classes only). Return the data on success; raise ValueError listing problems otherwise.", `def validate_typed_dict(td_class, data):
    return data`, `from typing import TypedDict, NotRequired
class Movie(TypedDict):
    title: str
    year: NotRequired[int]
assert validate_typed_dict(Movie, {"title": "Up"}) == {"title": "Up"}
assert validate_typed_dict(Movie, {"title": "Up", "year": 2009})["year"] == 2009
for bad in [{}, {"title": 1}, {"title": "x", "year": "2009"}, {"title": "x", "rating": 5}]:
    try:
        validate_typed_dict(Movie, bad); raise AssertionError(bad)
    except ValueError:
        pass`, `import typing

def validate_typed_dict(td_class, data):
    hints = typing.get_type_hints(td_class)
    problems = []
    for key in td_class.__required_keys__:
        if key not in data:
            problems.append("missing " + key)
    for key, value in data.items():
        if key not in hints:
            problems.append("unknown key " + key)
        elif isinstance(hints[key], type) and not isinstance(value, hints[key]):
            problems.append(f"{key} should be {hints[key].__name__}")
    if problems:
        raise ValueError("; ".join(problems))
    return data`],
  ["c", "Exhaustive event handling", "Given `Literal[\"created\", \"paid\", \"shipped\"]` event kinds, write `describe(kind)` using `match` with one case per kind (\"Order created\", \"Payment received\", \"On its way\") and `assert_never` in the default case; also write `KINDS` as the tuple of allowed kinds derived with `typing.get_args`.", `from typing import Literal

Kind = Literal["created", "paid", "shipped"]

def describe(kind):
    return "?"`, `assert describe("created") == "Order created" and describe("paid") == "Payment received" and describe("shipped") == "On its way"
assert KINDS == ("created", "paid", "shipped")
try:
    describe("refunded"); raise AssertionError
except AssertionError as e:
    assert "refunded" in str(e) or "Expected code to be unreachable" in str(e)`, `from typing import Literal, assert_never, get_args

Kind = Literal["created", "paid", "shipped"]
KINDS = get_args(Kind)

def describe(kind: Kind) -> str:
    match kind:
        case "created":
            return "Order created"
        case "paid":
            return "Payment received"
        case "shipped":
            return "On its way"
        case _:
            assert_never(kind)`],
],
/* == end typing-basics == */
/* == runtime-validation == */
'runtime-validation': [
  ["m", "Why is runtime validation needed if you use mypy?", ["It is not","Static checks cover your code, not untrusted data arriving at runtime (JSON, env, user input)","mypy is slow","For speed"], 1, "The checker never sees what a client sends. So check it where it comes in."],
  ["m", "“Parse, don’t validate” means…", ["Use regex","Skip validation","Validate twice","Convert raw input into types that cannot represent invalid states, once, at the edge"], 3, "Behind the border there are only valid objects, and nobody has to ask again."],
  ["m", "Does a dataclass check that `x: int` receives an int?", ["No; add checks in __post_init__ or use a validation library","Yes","Only frozen","Only with slots"], 0, "The hint only says what belongs there. Nobody looks at it when assigning."],
  ["m", "What does Pydantic do with `\"3\"` for an int field in default (lax) mode?", ["Raises","Keeps a string","Coerces it to 3","Returns None"], 2, "With `ConfigDict(strict=True)` it would be refused."],
  ["m", "Pydantic ValidationError contains…", ["only the first error","a stack trace only","nothing structured","all errors with locations (field paths), messages and types"], 3, "`e.errors()` gives a list with loc, msg, type and input for each of them."],
  ["m", "Pydantic v2 method to parse a dict?", ["parse_obj","model_validate","from_dict","load"], 1, "And `model_dump()` turns the model back into a dict."],
  ["m", "How do you reject unknown fields in Pydantic?", ["Nothing to do","strict=True","model_config = ConfigDict(extra='forbid')","frozen=True"], 2, "Otherwise Pydantic silently drops unknown fields, also misspelled ones."],
  ["m", "In Pydantic v2, `x: int | None` without a default is…", ["required (must be present, may be null)","optional","invalid","defaulted to 0"], 0, "Only `x: int | None = None` makes it optional."],
  ["m", "Cross-field validation in Pydantic uses…", ["field_validator","model_validator(mode=\"after\")","__init__","Config"], 1, "It sees the finished object, so it can compare start and end."],
  ["m", "Which is NOT a good place for a database existence check?", ["Service layer","A repository call","A use-case function","Inside a Pydantic validator"], 3, "Reading data would then need a database, in every test as well."],
  ["m", "Where should Pydantic models typically live in a layered app?", ["At the boundaries (API requests/responses, settings, messages)","Deep in the domain core","In templates","Nowhere"], 0, "So a change of the API does not reach into your business rules."],
  ["m", "What does `model_construct()` do?", ["Validates","Serialises","Builds a model WITHOUT validation (fast, dangerous)","Copies"], 2, "Only for data that you have checked already, for example from your own database."],
  ["m", "Validation errors should map to which HTTP status family?", ["5xx","2xx","3xx","4xx (400/422) with details"], 3, "The caller has sent something wrong, and can repair it with the details."],
  ["m", "pydantic-settings is used for…", ["HTTP","typed configuration from environment variables and files","testing","ORM"], 1, "So a missing variable is noticed at the start, not by the first customer."],
  ["m", "A payment is either `{\"kind\": \"card\", \"number\": …}` or `{\"kind\": \"transfer\", \"iban\": …}`. What is the best model?", ["One model in which every field is optional","A dict[str, Any]","Two models with `kind: Literal[...]` and `Field(discriminator=\"kind\")`","One model with number and iban both required"], 2, "Then only the model that belongs to kind is checked, and the messages stay short."],
  ["m", "attrs differs from dataclasses by offering…", ["validators and converters per field, slots by default","nothing","JSON schema","async support"], 0, "For example `field(validator=instance_of(int), converter=int)`."],
  ["m", "Should you collect all validation errors or stop at the first?", ["First only","Collect all so clients can fix everything in one round","Neither","Log only"], 1, "Otherwise the client needs a new attempt for each field."],
  ["m", "Defaults in Pydantic are validated…", ["always","never possible","only for strings","not by default (validate_default=True to enable)"], 3, "So `n: int = \"x\"` is accepted and comes out as a text."],
  ["m", "Assignments after construction are validated in Pydantic when…", ["validate_assignment=True","always","frozen=True","never"], 0, "Otherwise `m.qty = \"three\"` is simply stored later on."],
  ["m", "A frozen dataclass normalising an email in __post_init__ uses…", ["self.email = ...","replace()","object.__setattr__(self, \"email\", ...)","impossible"], 2, "An ordinary assignment raises FrozenInstanceError in a frozen dataclass."],
  ["o", `from dataclasses import dataclass
@dataclass
class P:
    qty: int
p = P("three")
print(p.qty, type(p.qty).__name__)`, ["TypeError","3 int","None NoneType","three str"], 3, "The text is stored as it is, although the hint says int."],
  ["o", `from dataclasses import dataclass
@dataclass(frozen=True)
class Email:
    value: str
    def __post_init__(self):
        v = self.value.strip().lower()
        if "@" not in v: raise ValueError("bad email")
        object.__setattr__(self, "value", v)
print(Email("  Ada@X.io ").value)
try:
    Email("nope")
except ValueError as e:
    print(e)`, ["  Ada@X.io  bad email","ada@x.io\nbad email","ada@x.io","FrozenInstanceError"], 1, "It tidies up first and then checks, and an invalid Email cannot exist."],
  ["o", `def parse_port(raw):
    try:
        p = int(raw)
    except ValueError:
        raise ValueError(f"port must be an integer, got {raw!r}") from None
    if not 1 <= p <= 65535:
        raise ValueError(f"port out of range: {p}")
    return p
out = []
for r in ["8080", "x", "70000"]:
    try: out.append(parse_port(r))
    except ValueError as e: out.append(str(e))
print(out)`, ["[8080, 'x', 70000]","[8080]","[8080, \"port must be an integer, got 'x'\", 'port out of range: 70000']","ValueError"], 2, "Each message says what was expected and what came."],
  ["o", `import json
raw = '{"id": "7", "tags": ["a"], "extra": 1}'
data = json.loads(raw)
allowed = {"id", "tags"}
errors = [f"unknown field {k}" for k in data if k not in allowed]
clean = {"id": int(data["id"]), "tags": list(data["tags"])}
print(clean, errors)`, ["{'id': 7, 'tags': ['a']} ['unknown field extra']","{'id': '7', 'tags': ['a']} []","{'id': 7} ['extra']","KeyError"], 0, "Only known fields are taken over, the others are reported."],
  ["o", `errors = []
data = {"qty": 0, "email": "x"}
if data.get("qty", 0) < 1: errors.append(("qty", "must be >= 1"))
if "@" not in data.get("email", ""): errors.append(("email", "invalid"))
if "id" not in data: errors.append(("id", "required"))
print(len(errors), [e[0] for e in errors])`, ["1 ['qty']","3 ['qty', 'email', 'id']","2 ['qty', 'email']","0 []"], 1, "Nobody stops at the first error, so the caller sees all three."],
  ["o", `from typing import TypedDict
class Row(TypedDict):
    id: int
r: Row = {"id": "not an int"}
print(r["id"], type(r).__name__)`, ["TypeError","0 Row","not an int Row","not an int dict"], 3, "A TypedDict is an ordinary dict. Only the checker would complain."],
  ["o", `from dataclasses import dataclass, field, asdict
@dataclass
class Item:
    sku: str
    qty: int = 1
    tags: list = field(default_factory=list)
items = [Item(**d) for d in [{"sku": "a"}, {"sku": "b", "qty": 3}]]
print([asdict(i) for i in items])`, ["[{'sku': 'a', 'qty': 1, 'tags': []}, {'sku': 'b', 'qty': 3, 'tags': []}]","[Item(sku='a'), Item(sku='b')]","TypeError","[{'sku': 'a'}, {'sku': 'b', 'qty': 3}]"], 0, "Missing fields get their defaults, each item a list of its own."],
  ["o", `def register(data):
    user = {"name": "", "is_admin": False}
    user.update(data)
    return user
def register2(data):
    return {"name": str(data["name"])[:80], "is_admin": False}
evil = {"name": "Eve", "is_admin": True}
print(register(evil)["is_admin"], register2(evil)["is_admin"])`, ["False False","True True","True False","KeyError"], 2, "Whoever takes over all fields lets the client decide about rights. Name the permitted ones."],
  ["o", `from datetime import date
def parse_range(start, end):
    s, e = date.fromisoformat(start), date.fromisoformat(end)
    if e < s: raise ValueError("end before start")
    return (e - s).days
print(parse_range("2026-01-01", "2026-01-31"))
try:
    parse_range("2026-02-01", "2026-01-01")
except ValueError as err:
    print(err)`, ["31\nend before start","30","ValueError","30\nend before start"], 3, "Both texts become dates first, and only then can they be compared."],
  ["o", `BOOL = {"true": True, "1": True, "yes": True, "false": False, "0": False, "no": False}
def env_bool(v):
    try:
        return BOOL[v.strip().lower()]
    except KeyError:
        raise ValueError(f"not a boolean: {v!r}") from None
print([env_bool(x) for x in ["Yes", " 0 ", "TRUE"]])`, ["[True, True, True]","[True, False, True]","ValueError","['Yes', ' 0 ', 'TRUE']"], 1, "A table with the permitted words, and everything else is refused."],
  ["o", `print(bool("False"), bool(""), bool("0"))`, ["False False False","True True True","True False True","False False True"], 2, "Every text that is not empty is true. So \"False\" and \"0\" need a conversion of their own."],
  ["o", `from decimal import Decimal, InvalidOperation
def money(raw):
    try:
        d = Decimal(raw)
    except InvalidOperation:
        raise ValueError("not a number") from None
    if d.as_tuple().exponent < -2: raise ValueError("too many decimals")
    return d
print(money("10.50"), money("3"))
try:
    money("1.005")
except ValueError as e:
    print(e)`, ["10.50 3\ntoo many decimals","10.5 3\ntoo many decimals","10.50 3","ValueError"], 0, "Decimal keeps the places after the point, so one can count them."],
  ["t", "Where should validation happen in a system, and why?", "At every trust boundary: incoming HTTP requests, message consumers, CLI arguments, configuration and environment variables, file imports, responses from external APIs. Validate once there and convert raw data into well-typed domain objects (parse, don’t validate), so the core can rely on invariants without re-checking. Inside the core, enforce domain invariants in constructors of value objects and entities. Do not scatter ad hoc checks of the same rules throughout the code, and do not pass raw dicts beyond the boundary."],
  ["t", "Compare dataclasses, attrs, Pydantic and msgspec for validation.", "Dataclasses: standard library, no validation unless you write __post_init__ checks; great for internal value objects. attrs: validators and converters per field, slots by default, mature; still not a full parsing framework. Pydantic: parsing and validation of untrusted data with coercion modes, nested models, all-errors reporting, JSON Schema, serialisation; v2 is fast (Rust core); integrates with FastAPI and settings. msgspec: extremely fast decoding/encoding of typed structs for high-throughput services, stricter by default. Typical stack: Pydantic or msgspec at the edges, dataclasses/attrs in the core, explicit mapping between them."],
  ["t", "Explain lax vs strict modes and coercion pitfalls in Pydantic.", "In lax mode (default) Pydantic coerces compatible inputs: numeric strings to numbers, \"true\"/\"1\" to bool, ISO strings to datetimes, floats with zero fraction to ints. This is convenient for query parameters and form data but can accept surprising values (1.0 → 1, \"false\" handled carefully) and hide client bugs. Strict mode (per field or model) requires exact types. Also note: unions are resolved in “smart mode”; required-but-nullable vs optional semantics changed in v2; defaults are not validated unless configured; assignment is not validated unless validate_assignment=True. Write tests for edge inputs."],
  ["t", "How should validation errors be reported to API clients?", "Collect all errors rather than stopping at the first; return a 400/422 response with a structured body listing each problem with a machine-readable location (field path like items[2].qty), a human-readable message, and an error code/type; never include stack traces or internals; avoid echoing sensitive input values. Keep the format consistent across endpoints (RFC 9457 Problem Details is a good standard). Log validation failures at a low level but count them in metrics, since spikes signal client regressions."],
  ["t", "How do you validate configuration safely at application start-up?", "Define a typed settings object (pydantic-settings BaseSettings, or a frozen dataclass with a from_env classmethod), read all environment variables and config files once at start-up, convert types explicitly (ints, booleans from an allow-list of strings, URLs, durations), validate ranges and required values, and fail fast with a single error listing every problem. Inject the settings object into the app (no scattered os.environ reads), keep secrets out of logs and reprs (SecretStr), and provide test settings via constructor overrides."],
  ["t", "Explain “parse, don’t validate” with a before/after example.", "Before: a handler receives a dict, calls `validate_order(d)` that checks fields and returns True, then passes the same dict around; every function re-checks or assumes things like `d[\"qty\"]` being a positive int, and nothing in the types enforces it. After: `order = Order.parse(d)` returns an Order whose constructor guarantees qty is an int ≥ 1, email is normalised and valid, dates are date objects; functions accept Order, not dict. The guarantee lives in the type, invalid states are unrepresentable, and the checker helps ensure raw data never leaks past the boundary."],
  ["t", "What belongs in a validator and what belongs in the service layer?", "Validators should be pure, fast and context-free: types, formats, ranges, required fields, cross-field consistency (end ≥ start), normalisation. Checks that require I/O or business context (does this user exist, is this SKU in stock, does the caller have permission, is this coupon still valid) belong in the service layer, after parsing, where dependencies are available and failures can be handled appropriately. Mixing them makes validation slow, hard to test and dependent on infrastructure."],
  ["t", "How can validation be both strict and user-friendly?", "Be strict about types and invariants internally, but friendly at the edge: accept reasonable input variations explicitly (trim whitespace, case-insensitive enums, ISO dates), normalise them, and give precise, actionable error messages (which field, what was expected, an example). Report all problems at once. Document the accepted formats (JSON Schema/OpenAPI). Avoid silent coercions that change meaning (rounding money, truncating strings); reject them with a clear message instead."],
  ["t", "What are the risks of passing Pydantic request models deep into the domain?", "The domain becomes coupled to transport concerns: field names and shapes chosen for the API (camelCase aliases, optional fields for partial updates, versioning artefacts) leak into business logic; changing the API forces domain changes; domain tests need Pydantic; and validation semantics (coercion) influence business rules. Map request models to domain objects (dataclasses/entities) in the API layer, and map domain results to response models. The extra mapping code buys independence between layers."],
  ["t", "How would you test validation logic?", "Parametrised tests covering valid inputs (including boundary values), each invalid case (wrong type, missing field, out of range, malformed format, unknown fields), combinations producing multiple errors (assert all are reported with correct locations), normalisation results (trimmed, lower-cased), and round-trips (parse → dump → parse). Property-based tests (Hypothesis) generate edge inputs and check invariants (parsed values always satisfy constraints). Also test error response formatting at the API level."],
  ["c", "Order parser with all errors", "Write `parse_order(raw: dict) -> Order` (frozen dataclass with `id: int`, `qty: int`, `email: str`, `coupon: str | None = None`). Coerce numeric strings for id/qty, require qty >= 1, normalise email (strip, lower) and require \"@\", reject unknown keys. Collect ALL problems into one `ValueError` whose `.errors` attribute is a list of `(field, message)` tuples.", `from dataclasses import dataclass

@dataclass(frozen=True)
class Order:
    id: int
    qty: int
    email: str
    coupon: str | None = None

def parse_order(raw):
    return Order(**raw)`, `o = parse_order({"id": "7", "qty": "2", "email": " Ada@X.io "})
assert o == Order(7, 2, "ada@x.io") and o.coupon is None
try:
    parse_order({"id": "x", "qty": 0, "email": "nope", "colour": "red"})
    raise AssertionError
except ValueError as e:
    fields = sorted(f for f, _ in e.errors)
    assert fields == ["colour", "email", "id", "qty"], e.errors
try:
    parse_order({}); raise AssertionError
except ValueError as e:
    assert sorted(f for f, _ in e.errors) == ["email", "id", "qty"]`, `from dataclasses import dataclass

@dataclass(frozen=True)
class Order:
    id: int
    qty: int
    email: str
    coupon: str | None = None

def parse_order(raw):
    errors, values = [], {}
    known = {"id", "qty", "email", "coupon"}
    for key in raw:
        if key not in known:
            errors.append((key, "unknown field"))
    for name in ("id", "qty"):
        if name not in raw:
            errors.append((name, "required"))
            continue
        try:
            values[name] = int(raw[name])
        except (TypeError, ValueError):
            errors.append((name, "must be an integer"))
    if "qty" in values and values["qty"] < 1:
        errors.append(("qty", "must be >= 1")); values.pop("qty")
    email = raw.get("email")
    if email is None:
        errors.append(("email", "required"))
    else:
        email = str(email).strip().lower()
        if "@" not in email:
            errors.append(("email", "invalid"))
        values["email"] = email
    if errors:
        err = ValueError("; ".join(f"{f}: {m}" for f, m in errors))
        err.errors = errors
        raise err
    return Order(coupon=raw.get("coupon"), **values)`],
  ["c", "Typed settings from the environment", "Write frozen dataclass `Settings` (`api_url: str` required and must start with \"https://\", `timeout: float = 5.0` > 0, `debug: bool = False` from \"true/false/1/0/yes/no\", `workers: int = 2` 1..32) and classmethod `from_env(env, prefix=\"APP_\")` reading upper-case prefixed keys, collecting all errors into one ValueError (message lists field names).", `from dataclasses import dataclass

@dataclass(frozen=True)
class Settings:
    api_url: str
    timeout: float = 5.0
    debug: bool = False
    workers: int = 2

    @classmethod
    def from_env(cls, env, prefix="APP_"):
        return cls(env[prefix + "API_URL"])`, `s = Settings.from_env({"APP_API_URL": "https://x", "APP_DEBUG": "Yes", "APP_WORKERS": "8", "APP_TIMEOUT": "2.5"})
assert s == Settings("https://x", 2.5, True, 8)
assert Settings.from_env({"APP_API_URL": "https://y"}) == Settings("https://y")
try:
    Settings.from_env({"APP_API_URL": "http://insecure", "APP_TIMEOUT": "-1", "APP_DEBUG": "maybe", "APP_WORKERS": "99"})
    raise AssertionError
except ValueError as e:
    for f in ("api_url", "timeout", "debug", "workers"):
        assert f in str(e), (f, str(e))`, `from dataclasses import dataclass

BOOLS = {"true": True, "1": True, "yes": True, "false": False, "0": False, "no": False}

@dataclass(frozen=True)
class Settings:
    api_url: str
    timeout: float = 5.0
    debug: bool = False
    workers: int = 2

    @classmethod
    def from_env(cls, env, prefix="APP_"):
        get = lambda k: env.get(prefix + k.upper())
        errors, vals = [], {}
        url = get("api_url")
        if not url or not url.startswith("https://"):
            errors.append("api_url: required https URL")
        else:
            vals["api_url"] = url
        if get("timeout") is not None:
            try:
                t = float(get("timeout"))
                if t <= 0: raise ValueError
                vals["timeout"] = t
            except ValueError:
                errors.append("timeout: positive number")
        if get("debug") is not None:
            key = get("debug").strip().lower()
            if key in BOOLS: vals["debug"] = BOOLS[key]
            else: errors.append("debug: boolean")
        if get("workers") is not None:
            try:
                w = int(get("workers"))
                if not 1 <= w <= 32: raise ValueError
                vals["workers"] = w
            except ValueError:
                errors.append("workers: integer 1-32")
        if errors:
            raise ValueError("; ".join(errors))
        return cls(**vals)`],
  ["c", "Mini schema validator", "Write `validate(schema, data, path=\"\")` where schema is a dict mapping field → type, nested dict schema, or a one-element list `[type_or_schema]` for lists. Return a list of error strings like `\"items[1].qty: expected int\"` and `\"name: missing\"`; return [] if valid. Extra fields are errors (`\"x: unexpected\"`).", `def validate(schema, data, path=""):
    return []`, `schema = {"name": str, "items": [{"sku": str, "qty": int}], "meta": {"source": str}}
ok = {"name": "a", "items": [{"sku": "x", "qty": 1}], "meta": {"source": "web"}}
assert validate(schema, ok) == []
bad = {"items": [{"sku": "x", "qty": 1}, {"sku": 2, "qty": "3"}], "meta": {}, "x": 1}
assert sorted(validate(schema, bad)) == sorted(["name: missing", "items[1].sku: expected str", "items[1].qty: expected int", "meta.source: missing", "x: unexpected"]), validate(schema, bad)`, `def validate(schema, data, path=""):
    errors = []
    def where(key):
        return f"{path}.{key}" if path else key
    if not isinstance(data, dict):
        return [f"{path or '<root>'}: expected object"]
    for key, rule in schema.items():
        loc = where(key)
        if key not in data:
            errors.append(f"{loc}: missing")
            continue
        errors.extend(_check(rule, data[key], loc))
    for key in data:
        if key not in schema:
            errors.append(f"{where(key)}: unexpected")
    return errors

def _check(rule, value, loc):
    if isinstance(rule, dict):
        return validate(rule, value, loc)
    if isinstance(rule, list):
        if not isinstance(value, list):
            return [f"{loc}: expected list"]
        out = []
        for i, item in enumerate(value):
            out.extend(_check(rule[0], item, f"{loc}[{i}]"))
        return out
    if not isinstance(value, rule) or (rule is int and isinstance(value, bool)):
        return [f"{loc}: expected {rule.__name__}"]
    return []`],
],
/* == end runtime-validation == */
/* == generics == */
'generics': [
  ["m", "Why use a TypeVar instead of Any in `def first(xs)`?", ["Speed","To link input and output types: str in → str out","Runtime checks","Required syntax"], 1, "With Any the checker forgets what went in, and checks nothing any more."],
  ["m", "Python 3.12 generic function syntax?", ["def f<T>(x: T)","def f(x: T) with T global only","generic def","def f[T](x: T) -> T"], 3, "The type parameter stands in square brackets right at the function (PEP 695)."],
  ["m", "What does `T: Sized` (bound) mean?", ["T can be any subtype of Sized, and the precise type is preserved","T must be exactly Sized","T is Sized at runtime","Nothing"], 0, "With a bound you may call len(), and the result still has the exact type."],
  ["m", "What do constraints `S: (str, bytes)` mean?", ["Either type, mixing allowed","A union","S is exactly str or exactly bytes, consistently within a call","A tuple type"], 2, "join(\"a\", b\"b\") is refused. AnyStr in typing is defined in this way."],
  ["m", "Which is covariant?", ["list[T]","dict[K, V] in V","set[T]","Sequence[T]"], 3, "A Sequence can only be read, so a list of cats may stand for one of animals."],
  ["m", "Callable parameter types are…", ["covariant","contravariant","invariant","bivariant"], 1, "A handler of Animal can be used where a handler of Cat is expected."],
  ["m", "What does ParamSpec capture?", ["Return type","Keyword names only","A callable’s entire parameter list","Defaults"], 2, "Names, types and defaults together, so that a decorator can hand them on."],
  ["m", "How are wrapper parameters annotated with ParamSpec P?", ["*args: P.args, **kwargs: P.kwargs","*args: Any","*args: P","args: list"], 0, "So calls of the decorated function are checked against the original signature."],
  ["m", "What does Concatenate do?", ["Joins strings","Describes adding/removing leading parameters (e.g. injected session)","Merges classes","Combines TypeVars"], 1, "Callable[Concatenate[Session, P], R]."],
  ["m", "What does `-> Self` give a fluent method?", ["The base class type always","Any","None","The subclass type when called on a subclass"], 3, "So chained calls keep the methods of the subclass (3.11)."],
  ["m", "When is @overload appropriate?", ["When the return type depends on argument types/values","Always","For speed","For runtime dispatch"], 0, "The variants are only for the checker. At run time there is a single function."],
  ["m", "Do instances remember their type parameter (`Box[int]()`)?", ["Yes, fully","Only with slots","No: type erasure; isinstance(x, Box[int]) is not allowed","Only in 3.12"], 2, "The [int] leaves no trace that one could rely on. Pass the class along if you need it."],
  ["m", "Generic class syntax in 3.12?", ["class Box(Generic): ...","class Box<T>: ...","generic class Box","class Box[T]: ..."], 3, "Since 3.12 no Generic is needed, and the variance is worked out by the checker."],
  ["m", "How does the 3.12 syntax handle variance?", ["Must declare covariant=True","Inferred from usage by the checker","Always invariant","Not supported"], 1, "The checker looks whether T only comes out, only goes in, or both."],
  ["m", "What is `type Pair[T] = tuple[T, T]`?", ["A runtime tuple","A class","A generic type alias (PEP 695, lazily evaluated)","A TypeVar"], 2, "It is worked out only when asked for, so it may even mention itself."],
  ["m", "Typing a decorator with `Callable[..., Any]` causes…", ["decorated functions lose their signatures for the checker","nothing","runtime errors","speedups"], 0, "get(123, 456) then passes the checker although get wants one str."],
  ["m", "Which is a generic Protocol?", ["class P(Protocol): ...","class SupportsRead[T](Protocol): def read(self) -> T: ...","TypeVar","NewType"], 1, "Structural like any Protocol, and with a type parameter for the result."],
  ["m", "A TypeVar used only once in a signature is…", ["required","covariant","an error at runtime","pointless; equivalent to object/upper bound"], 3, "Without a second place there is nothing that it could connect."],
  ["m", "`type[E]` as a parameter means…", ["the class E itself (or a subclass)","an instance of E","a string","a Protocol"], 0, "So the function can create objects, and the checker knows their type."],
  ["m", "Best way to name a complex Callable type?", ["Repeat it everywhere","Any","A type alias (type Handler[E] = Callable[[E], None])","Comments"], 2, "The name explains the intention, and it stands in only one place."],
  ["o", `from typing import TypeVar, Sequence
T = TypeVar("T")
def first(xs: Sequence[T]) -> T: return xs[0]
print(first([3, 1]), first("hey"), first((None,)))`, ["3 hey None","[3] h None","TypeError","3 h None"], 3, "At run time the function simply takes the first element."],
  ["o", `from typing import Generic, TypeVar
T = TypeVar("T")
class Box(Generic[T]):
    def __init__(self, v: T): self.v = v
b = Box[int](5)
print(b.v, type(b).__name__, b.__orig_class__)`, ["5 Box[int] int","5 Box __main__.Box[int]","5 Box Box","TypeError"], 1, "The instance notes the alias, but is an ordinary Box all the same."],
  ["o", `from typing import TypeVar
T = TypeVar("T", bound=int)
S = TypeVar("S", str, bytes)
print(T.__bound__.__name__, S.__constraints__)`, ["int ()","None (str, bytes)","int (<class 'str'>, <class 'bytes'>)","TypeError"], 2, "Libraries can read bounds and constraints at run time."],
  ["o", `def first[T](xs: list[T]) -> T:
    return xs[0]
print(first.__type_params__, first([9]))`, ["(T,) 9","() 9","[T] 9","SyntaxError"], 0, "Functions written in the new way list their type parameters there."],
  ["o", `from typing import Generic, TypeVar
T = TypeVar("T")
class Stack(Generic[T]):
    def __init__(self) -> None:
        self.items: list[T] = []
    def push(self, x: T) -> "Stack[T]":
        self.items.append(x)
        return self
print(Stack.__parameters__, Stack[int]().push(1).push(2).items)`, ["() [1, 2]","(~T,) [1, 2]","TypeError","(~T,) []"], 1, "A classic Generic[T] class records its TypeVars in __parameters__ (printed as ~T); Stack[int] is only a runtime alias, so the instance works normally. The 3.12 form `class Stack[T]:` is equivalent and exposes __type_params__ instead."],
  ["o", `class Response[B = dict]:
    def __init__(self, body: B):
        self.body = body
T = Response.__type_params__[0]
print(T.__name__, T.has_default(), T.__default__.__name__, type(Response[bytes]("x").body).__name__)`, ["B True dict bytes","B False dict str","SyntaxError","B True dict str"], 3, "Since 3.13 a type parameter may have a default. And nobody checks that the body is really bytes."],
  ["o", `import functools, inspect
from typing import Callable, ParamSpec, TypeVar
P = ParamSpec("P"); R = TypeVar("R")
def logged(fn: Callable[P, R]) -> Callable[P, R]:
    @functools.wraps(fn)
    def w(*args: P.args, **kwargs: P.kwargs) -> R:
        return fn(*args, **kwargs)
    return w
@logged
def area(w: float, h: float = 1.0) -> float: return w * h
print(area(2, h=3), inspect.signature(area))`, ["6 (w: float, h: float = 1.0) -> float","6 (*args, **kwargs)","6.0 (w, h)","TypeError"], 0, "Signature preserved at runtime by wraps; statically by ParamSpec."],
  ["o", `from typing import overload, Literal
@overload
def parse(s: str, as_int: Literal[True]) -> int: ...
@overload
def parse(s: str, as_int: Literal[False] = ...) -> str: ...
def parse(s, as_int=False):
    return int(s) if as_int else s.strip()
print(parse(" 7 ", True), repr(parse(" 7 ")))`, ["7 ' 7 '","TypeError","7 '7'","' 7 ' '7'"], 2, "Only the last definition remains. It gets both kinds of calls."],
  ["o", `from typing import Self
class Builder:
    def __init__(self): self.parts = []
    def add(self, p) -> Self:
        self.parts.append(p); return self
class HtmlBuilder(Builder):
    def bold(self, t) -> Self:
        return self.add("<b>" + t + "</b>")
print(HtmlBuilder().add("x").bold("y").parts)`, ["['x']","AttributeError","['<b>y</b>']","['x', '<b>y</b>']"], 3, "add returns the object itself, and bold exists in the subclass."],
  ["o", `from typing import Protocol, TypeVar
T = TypeVar("T", covariant=True)
class Source(Protocol[T]):
    def read(self) -> T: ...
class Num:
    def read(self) -> int: return 7
def take(src: Source[int]) -> int: return src.read() * 2
print(take(Num()))`, ["7","14","TypeError","None"], 1, "Num never mentions Source. Having the right method is enough."],
  ["o", `from typing import Callable, TypeVar
E = TypeVar("E")
handlers: dict[type, list[Callable]] = {}
def subscribe(kind: type[E], h: Callable[[E], None]) -> None:
    handlers.setdefault(kind, []).append(h)
class Paid:
    def __init__(self, amt): self.amt = amt
got = []
subscribe(Paid, lambda e: got.append(e.amt))
for h in handlers[Paid]: h(Paid(5))
print(got)`, ["[]","TypeError","[5]","[Paid]"], 2, "For the checker, E connects the class with the argument of the handler."],
  ["o", `from typing import TypeVar
T = TypeVar("T")
def longest(a: T, b: T) -> T:
    return a if len(a) >= len(b) else b
print(longest([1, 2], [3]), longest("ab", "abc"))`, ["[1, 2] abc","[3] ab","TypeError","[1, 2] ab"], 0, "At run time T does nothing. A checker would demand a bound here, because of len()."],
  ["t", "Explain generics in Python typing and when to use them.", "Generics let a function or class work with many types while preserving the relationship between them for the type checker: `def first[T](xs: Sequence[T]) -> T` means the result type equals the element type; `class Repository[M: Model]` means `get()` returns the specific model type. Type variables are solved at each call site. Use generics for containers, utilities that pass values through (identity, retry, caching), repositories/services parameterised by entity type, and typed event systems. Avoid them when a concrete type or a Protocol suffices; one-off TypeVars add noise."],
  ["t", "Explain covariance, contravariance and invariance with Python examples.", "Invariant: `list[Cat]` is not a `list[Animal]` (or vice versa) because lists are read-write: a function accepting list[Animal] could insert a Dog. Covariant: read-only producers like `Sequence[Cat]`, `tuple[Cat, ...]`, `Iterator[Cat]`, `frozenset[Cat]` are usable as `Sequence[Animal]` since you can only get animals out. Contravariant: consumers like `Callable[[Animal], None]` are usable where `Callable[[Cat], None]` is expected, since a function handling any animal can handle cats. Practical rule: accept abstract read-only types in parameters; declare variance for classic TypeVars (covariant=True for producers), or let 3.12 syntax infer it."],
  ["t", "How do you type a decorator properly?", "Use ParamSpec and TypeVar: `def deco[**P, R](fn: Callable[P, R]) -> Callable[P, R]` with `def wrapper(*args: P.args, **kwargs: P.kwargs) -> R`. For decorators with arguments, the factory returns `Callable[[Callable[P, R]], Callable[P, R]]`. If the decorator changes the return type (e.g. may return None), reflect it (`Callable[P, R | None]`); for async functions use `Callable[P, Awaitable[R]]`/`Coroutine`. If it injects a leading parameter, use `Concatenate[Session, P]` in the input type and `P` in the output. At runtime keep functools.wraps so introspection matches."],
  ["t", "What is the difference between bounds and constraints on TypeVars?", "A bound (`T: Sized` or `bound=Sized`) allows any subtype of the bound and keeps the precise type: `longest(list_a, list_b)` returns a list type. Constraints (`S: (str, bytes)`) restrict the variable to exactly one of the listed types per call (no mixing), and the result is that listed type, not a subtype. Use bounds for “anything with this capability”; use constraints for a small closed set of unrelated types that must not be mixed, like AnyStr."],
  ["t", "What did PEP 695 (Python 3.12) change for generics?", "It added inline type parameter syntax for functions (`def f[T](x: T) -> T`), classes (`class Box[T]:`), and type aliases (`type Pair[T] = tuple[T, T]`), scoping type parameters to the definition instead of module-level TypeVar objects. Variance of class type parameters is inferred; bounds and constraints use `T: Bound` and `T: (A, B)`; ParamSpec and TypeVarTuple use `**P` and `*Ts`. Type aliases are lazily evaluated, allowing forward and recursive references. It reduces boilerplate and errors (reusing TypeVars across unrelated functions)."],
  ["t", "When would you use @overload, and what are its pitfalls?", "Use overloads when a function’s return type depends on the argument types or literal values: `open()` returns text or binary file types depending on mode, `get(key, default)` returns `V | None` without a default and `V` with one, `parse(s, as_int=True)` returns int. The checker selects the first matching overload. Pitfalls: overloads are verbose, must be consistent with the implementation (checkers verify partially), ordering matters, and many overloads signal an API that should be split into separate functions. At runtime only the final undecorated implementation exists."],
  ["t", "Explain Self and why it is better than returning the class name.", "Annotating `-> \"Builder\"` in a fluent method makes chains on subclasses lose their type: `HtmlBuilder().add(x)` would be typed as Builder, so subclass-only methods cannot follow. `-> Self` (3.11) means “the type of the receiver”, so subclasses keep their precise type through chains, alternative constructors (`@classmethod def create(cls) -> Self`), and copy/replace methods. Before Self, the pattern was a TypeVar bound to the class annotating `self: T` and returning T, which is noisier."],
  ["t", "How do generic Protocols differ from generic ABCs?", "A generic Protocol (`class SupportsRead[T](Protocol): def read(self) -> T`) describes a structural interface: any class with a matching `read` method returning the right type satisfies `SupportsRead[int]`, no inheritance needed; typeshed uses this heavily for stdlib APIs. A generic ABC (`class Repository(ABC, Generic[T])`) requires implementations to subclass it and can share implementation and enforce abstract methods at runtime. Use Protocols for consumer-side requirements and third-party compatibility, ABCs for framework base classes."],
  ["t", "Why is type erasure relevant at runtime, and how do libraries work around it?", "Type arguments exist for the checker; at runtime `Box[int]()` creates a plain Box instance (it stores `__orig_class__` as a convenience but `isinstance(x, Box[int])` raises TypeError). Code cannot branch on the element type of a generic container without inspecting values. Libraries like Pydantic, FastAPI and cattrs read annotations (`typing.get_type_hints`, `get_origin`, `get_args`) from class definitions or function signatures, not from instances, to build validators and serializers. If you need runtime type information, pass the type explicitly (`load(data, as_type=list[User])`)."],
  ["t", "How would you keep generic signatures readable?", "Name complex types with aliases (`type Handler[E] = Callable[[E], None]`), prefer Protocols with named methods over long Callable types (especially with keyword arguments), limit the number of type parameters, avoid stacking many overloads, put type parameters close to usage (3.12 syntax), and document intent in docstrings. If a signature is hard to read, the API might be doing too much: split it. Remember the audience: application code needs clarity more than maximal precision."],
  ["c", "A typed generic LRU wrapper", "Write a generic `class Cache[K, V]` (3.12 syntax) with `get(key: K) -> V | None`, `put(key: K, value: V) -> None` and LRU eviction at `capacity`. Also expose `__type_params__` (automatic with the syntax). Runtime behaviour is tested.", `class Cache:
    def __init__(self, capacity):
        self.data = {}
    def get(self, key):
        return self.data.get(key)
    def put(self, key, value):
        self.data[key] = value`, `c = Cache[str, int](2)
c.put("a", 1); c.put("b", 2); c.get("a"); c.put("c", 3)
assert c.get("b") is None and c.get("a") == 1 and c.get("c") == 3
assert len(Cache.__type_params__) == 2`, `from collections import OrderedDict

class Cache[K, V]:
    def __init__(self, capacity: int) -> None:
        self.capacity = capacity
        self._data: OrderedDict[K, V] = OrderedDict()
    def get(self, key: K) -> V | None:
        if key not in self._data:
            return None
        self._data.move_to_end(key)
        return self._data[key]
    def put(self, key: K, value: V) -> None:
        self._data[key] = value
        self._data.move_to_end(key)
        if len(self._data) > self.capacity:
            self._data.popitem(last=False)`],
  ["c", "ParamSpec-typed retry decorator", "Write `retry[**P, R](times: int) -> Callable[[Callable[P, R]], Callable[P, R]]` (3.12 syntax or ParamSpec) retrying on `ConnectionError`, re-raising after the last attempt, preserving the signature with functools.wraps, and annotating the wrapper with `P.args`/`P.kwargs`.", `def retry(times):
    def deco(fn):
        return fn
    return deco`, `import inspect, typing
n = {"c": 0}
@retry(3)
def fetch(url: str, timeout: float = 1.0) -> str:
    n["c"] += 1
    if n["c"] < 3: raise ConnectionError
    return url
assert fetch("x") == "x" and n["c"] == 3
assert str(inspect.signature(fetch)) == "(url: str, timeout: float = 1.0) -> str"
@retry(2)
def down() -> None: raise ConnectionError("down")
try:
    down(); raise AssertionError
except ConnectionError:
    pass
w = inspect.unwrap(fetch)
assert w is not fetch`, `import functools
from typing import Callable

def retry[**P, R](times: int) -> Callable[[Callable[P, R]], Callable[P, R]]:
    def deco(fn: Callable[P, R]) -> Callable[P, R]:
        @functools.wraps(fn)
        def wrapper(*args: P.args, **kwargs: P.kwargs) -> R:
            for attempt in range(times):
                try:
                    return fn(*args, **kwargs)
                except ConnectionError:
                    if attempt == times - 1:
                        raise
            raise AssertionError("unreachable")
        return wrapper
    return deco`],
  ["c", "Typed event bus", "Write a `Bus` with `subscribe[E](self, kind: type[E], handler: Callable[[E], None])` and `publish(event: object) -> int` that calls handlers registered for the event’s class **and its base classes** (walk the MRO) and returns how many handlers ran.", `class Bus:
    def __init__(self):
        self.handlers = {}
    def subscribe(self, kind, handler):
        self.handlers[kind] = handler
    def publish(self, event):
        return 0`, `class Event: pass
class OrderPlaced(Event):
    def __init__(self, oid): self.oid = oid
seen = []
bus = Bus()
bus.subscribe(OrderPlaced, lambda e: seen.append(("order", e.oid)))
bus.subscribe(Event, lambda e: seen.append(("any", type(e).__name__)))
assert bus.publish(OrderPlaced(7)) == 2 and seen == [("order", 7), ("any", "OrderPlaced")]
assert bus.publish(Event()) == 1 and bus.publish("str") == 0`, `from typing import Callable

class Bus:
    def __init__(self) -> None:
        self._handlers: dict[type, list[Callable]] = {}
    def subscribe[E](self, kind: type[E], handler: Callable[[E], None]) -> None:
        self._handlers.setdefault(kind, []).append(handler)
    def publish(self, event: object) -> int:
        count = 0
        for cls in type(event).__mro__:
            for h in self._handlers.get(cls, []):
                h(event)
                count += 1
        return count`],
],
/* == end generics == */
};
