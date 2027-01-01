import { lesson } from '../mk.js';
export default {
/* == generics == */
'generics': lesson({
  learn: ['Write generic functions and classes with TypeVar and the 3.12 [T] syntax', 'Use bounds and constraints on type variables', 'Explain variance (invariant, covariant, contravariant) with real examples', 'Type decorators precisely with ParamSpec and Concatenate', 'Use Protocol for structural generics and Self for fluent APIs', 'Use @overload for functions whose return type depends on arguments'],
  met: ['Tool', 'Keeps', 'Precision'],
  boxes: [['tv', 'TypeVar T', 'key', 'placeholder type'], ['fn', 'Generic function', 'code', 'first(xs: list[T]) -> T'], ['cls', 'Generic class', 'layers', 'Stack[T]'], ['ps', 'ParamSpec P', 'gear', 'whole signature'], ['var', 'Variance', 'scale', 'in / out']],
  extra: { syn: { k: 'chips', x: 500, y: 330, w: 860, l: '3.12 SYNTAX (PEP 695)', c: ['def first[T](xs: Sequence[T]) -> T', 'class Stack[T]: ...', 'def clamp[N: (int, float)](x: N) -> N', 'def deco[**P, R](f: Callable[P, R])', 'type Pair[T] = tuple[T, T]'] } },
  steps: [
    { tag: 'SETUP', n: 'The problem', h: 'The problem: Any loses information',
      p: ['`def first(xs: list) -> Any: return xs[0]` works, but callers lose the type: `first(["a"]).upper()` is unchecked, and `first([1]).upper()` passes the checker too. Writing separate `first_str`, `first_int` is absurd. We need to say "whatever type the elements have, the result has the same type". That relationship between input and output types is what **generics** express.',
        'The tool is a **type variable**: a placeholder that the checker solves at each call site. `first(["a"])` binds `T = str`, so the result is `str`; `first([1])` binds `T = int`. One definition, precise types everywhere it is used.'],
      c: ['key', 'Generics express relationships between types ("returns the element type") that Any would erase.'], on: ['fn'], bad: ['tv'], note: 'def first(xs: list) -> Any       ✗ result type lost\ndef first[T](xs: list[T]) -> T  ✓ str in → str out', m: ['problem', 'nothing', 'Any'] },
    { tag: 'CONCEPT', n: 'TypeVar', h: 'TypeVar and the 3.12 type-parameter syntax',
      p: ['Classic syntax: `T = TypeVar("T")` at module level, then `def first(xs: Sequence[T]) -> T`. Python 3.12 (PEP 695) adds inline syntax: `def first[T](xs: Sequence[T]) -> T:` declares `T` scoped to that function, no module-level boilerplate, and the variance of class type parameters is **inferred**. Both are understood by mypy and pyright; use the new syntax when your minimum Python is 3.12.',
        'A TypeVar must appear at least twice to be useful (linking two positions); one occurrence is just a verbose `object`. Common shapes: `def identity[T](x: T) -> T`, `def merge[K, V](a: dict[K, V], b: dict[K, V]) -> dict[K, V]`, `def pick[T](items: Iterable[T], pred: Callable[[T], bool]) -> list[T]`.'],
      c: ['key', 'def f[T](x: Sequence[T]) -> T (3.12) or T = TypeVar("T"). A TypeVar should link at least two positions.'], on: ['tv', 'fn'], o: { syn: { hl: [0, 4] } }, f: [['tv', 'fn', 'good', 'binds']], note: 'def pick[T](items: Iterable[T], pred: Callable[[T], bool]) -> list[T]:\n    return [x for x in items if pred(x)]', m: ['TypeVar', 'element type', 'exact'] },
    { tag: 'CONCEPT', n: 'Bounds', h: 'Bounds and constraints',
      p: ['An **upper bound** restricts T to subtypes of something while keeping the precise type: `def longest[T: Sized](a: T, b: T) -> T` (classic: `TypeVar("T", bound=Sized)`) accepts lists, strings or sets and returns the **same** type passed in, unlike `def longest(a: Sized, b: Sized) -> Sized` which loses it. Bounds are how you write `max_by_key`, `sort_by_priority` or repository methods returning the exact model type.',
        '**Constraints** restrict T to one of an explicit list: `def concat[S: (str, bytes)](a: S, b: S) -> S` (classic `TypeVar("S", str, bytes)`): both arguments must be str, or both bytes, never mixed, and the result matches. That is exactly how `AnyStr` is defined. Use bounds for "anything with this capability", constraints for "exactly one of these unrelated types".'],
      c: ['tip', 'Bound: T: Sized keeps the precise subtype. Constraints: S: (str, bytes) means exactly one of them, consistently.'], on: ['tv'], o: { syn: { hl: [2] } }, note: 'def longest[T: Sized](a: T, b: T) -> T: return a if len(a) >= len(b) else b\nlongest([1], [1, 2]) → list[int]   ·   longest("a", "bb") → str', m: ['bound', 'subtype', 'exact'] },
    { tag: 'CONCEPT', n: 'Generic classes', h: 'Generic classes: containers and repositories',
      p: ['`class Stack[T]:` (3.12) or `class Stack(Generic[T]):` makes a class parameterised by T: `def push(self, item: T) -> None`, `def pop(self) -> T`. Users write `s: Stack[int] = Stack()` (or `Stack[int]()`), and the checker rejects `s.push("x")`. At runtime `Stack[int]` is a `GenericAlias`-like object; instances do not remember T (type erasure), so `isinstance(s, Stack[int])` is not allowed.',
        'Real uses beyond containers: `Repository[Model]` with `get(id) -> Model | None`, `Result[T, E]` types, `Event[Payload]` buses, typed caches `Cache[K, V]`. Generic **protocols** (`class SupportsRead[T](Protocol): def read(self) -> T`) combine structural typing with generics, which is how much of the standard library is described in typeshed.'],
      c: ['key', 'class Box[T] / Generic[T] parameterises a class; types are erased at runtime (no isinstance with Box[int]).'], on: ['cls', 'tv'], o: { syn: { hl: [1] } }, f: [['tv', 'cls', 'good', 'parameterises']], note: 'class Repository[M: Model]:\n    def get(self, id: int) -> M | None: ...\nusers: Repository[User]', m: ['generic class', 'per instance', 'exact'] },
    { tag: 'THEORY', n: 'Variance', h: 'Theory: variance (why list[int] is not list[float])',
      p: ['If `Cat` is a subtype of `Animal`, is `list[Cat]` a subtype of `list[Animal]`? **No**: code receiving a `list[Animal]` may append a `Dog`, corrupting the cat list. Mutable containers are **invariant**. Read-only containers are **covariant**: `Sequence[Cat]` is a `Sequence[Animal]` because you can only read animals out of it (same for `tuple`, `frozenset`, `Mapping` values, `Iterator`). Consumers are **contravariant**: a `Callable[[Animal], None]` can be used where `Callable[[Cat], None]` is expected, since it handles any animal.',
        'Practical rules: accept `Sequence`/`Iterable`/`Mapping` in parameters to get covariance (callers can pass lists of subtypes), return concrete types. With the 3.12 syntax variance of class parameters is inferred from usage; with classic TypeVars you declare `covariant=True` for producer-only types and `contravariant=True` for consumer-only types.'],
      c: ['key', 'Mutable → invariant (list[Cat] is not list[Animal]). Read-only → covariant (Sequence). Inputs of callables → contravariant.'], on: ['var'], note: 'def feed(xs: list[Animal]): xs.append(Dog())\nfeed(cats)   # rejected: would put a Dog in list[Cat]\ndef show(xs: Sequence[Animal]): ...   # accepts list[Cat]', m: ['variance', 'direction', 'sound'] },
    { tag: 'PROBLEM', n: 'Typing decorators', h: 'Problem: decorators that destroy signatures',
      p: ['Typing a decorator as `def deco(fn: Callable[..., Any]) -> Callable[..., Any]` makes every decorated function accept **anything** and return `Any`: the checker no longer catches wrong arguments to `@retry`-decorated functions, and IDE completion shows `(*args, **kwargs)`. Using `TypeVar("F", bound=Callable[..., Any])` and returning `F` keeps the signature only if the wrapper truly has the same signature, and the wrapper body itself is unchecked.',
        'This mattered because decorators are everywhere (module “Decorators Inside Out”). The fix is a dedicated tool that captures a function’s **entire parameter list** as one variable: `ParamSpec`.'],
      c: ['warn', 'Callable[..., Any] in a decorator erases every decorated signature: wrong calls stop being caught.'], bad: ['fn'], note: 'def retry(fn: Callable[..., Any]) -> Callable[..., Any]   ✗\n@retry\ndef get(url: str) -> bytes: ...\nget(123, 456)   # no error', m: ['decorators', 'nothing', 'lost'] },
    { tag: 'SOLUTION', n: 'ParamSpec', h: 'Solution: ParamSpec and Concatenate',
      p: ['`def retry[**P, R](fn: Callable[P, R]) -> Callable[P, R]:` (classic: `P = ParamSpec("P")`, `R = TypeVar("R")`) with `def wrapper(*args: P.args, **kwargs: P.kwargs) -> R: return fn(*args, **kwargs)`. The decorated function keeps its exact parameters and return type; wrong calls are errors again. For async functions return `Callable[P, Awaitable[R]]` or `Coroutine[Any, Any, R]`.',
        '`Concatenate` describes decorators that **add or remove** leading parameters: a decorator that injects a `db` session takes `Callable[Concatenate[Session, P], R]` and returns `Callable[P, R]` (callers no longer pass the session). This is how frameworks type dependency-injecting decorators. If the decorator changes the return type (`-> R | None` for a "suppress errors" decorator), say so in the returned Callable.'],
      c: ['key', 'Callable[P, R] with *args: P.args, **kwargs: P.kwargs preserves signatures; Concatenate adds/removes leading params.'], on: ['ps', 'fn'], o: { syn: { hl: [3] } }, f: [['ps', 'fn', 'good', 'preserves']], note: 'def with_session[**P, R](fn: Callable[Concatenate[Session, P], R]) -> Callable[P, R]:\n    def wrapper(*a: P.args, **k: P.kwargs) -> R:\n        with Session() as s: return fn(s, *a, **k)\n    return wrapper', m: ['ParamSpec', 'full signature', 'exact'] },
    { tag: 'CONCEPT', n: 'Self & overload', h: 'Self for fluent APIs, @overload for argument-dependent returns',
      p: ['`from typing import Self` (3.11): `def with_limit(self, n: int) -> Self:` returns the **subclass** type when called on a subclass, so builder chains on subclasses keep their extra methods; it also types alternative constructors (`@classmethod def from_json(cls, s) -> Self`). Before 3.11 this needed a bound TypeVar on `self`.',
        '`@overload` declares several signatures for one function whose return type depends on argument values or types: `@overload def get(key: str, default: None = None) -> str | None`, `@overload def get(key: str, default: str) -> str`, then one real implementation without `@overload`. Use it sparingly (it is verbose); `Literal` arguments in overloads (`open(..., mode: Literal["rb"]) -> BufferedReader`) are how typeshed types `open()` precisely.'],
      c: ['tip', '-> Self for builders and alternative constructors; @overload when the return type depends on the arguments.'], on: ['cls', 'fn'], note: '@overload\ndef parse(raw: str, as_int: Literal[True]) -> int: ...\n@overload\ndef parse(raw: str, as_int: Literal[False] = ...) -> str: ...', m: ['Self / overload', 'subclass / per call', 'exact'] },
    { tag: 'CASE', n: 'Typed event bus', h: 'Case: a typed event bus and repository',
      p: ['A generic `EventBus` where handlers are registered per event class: `def subscribe[E: Event](self, kind: type[E], handler: Callable[[E], None]) -> None` and `def publish(self, event: Event) -> None`. The checker verifies that a handler for `OrderPlaced` accepts an `OrderPlaced`, not any event. Combined with a `Repository[T]` and `Protocol`-typed services, the core of a service layer becomes fully checked without runtime overhead.',
        'The code tab implements a generic `Stack[T]`, a bounded `longest`, a ParamSpec-typed `retry` and the typed event bus, then runs them. Paste it into a local editor with pyright or mypy and introduce mistakes (`stack.push("x")` on `Stack[int]`, wrong arguments to the retried function) to see the checker catch them.'],
      c: ['tip', 'type[E] + Callable[[E], None] ties handlers to event classes: wrong handler types are caught statically.'], on: ['tv', 'fn', 'cls', 'ps'], note: 'bus.subscribe(OrderPlaced, send_receipt)   # send_receipt(e: OrderPlaced) ✓\nbus.subscribe(OrderPlaced, refund)         # refund(e: Refunded) ✗', m: ['case', 'all positions', 'exact'] },
    { tag: 'TRADE-OFF', n: 'Complexity', h: 'Trade-off: precision vs readability',
      p: ['Generic code can become unreadable: five type parameters, nested Callables and overload ladders scare reviewers and slow checkers. Prefer simple generic signatures, name complex types with aliases (`type Handler[E] = Callable[[E], None]`), use Protocols instead of long Callable types for anything with keyword arguments, and stop when the remaining imprecision is cheaper than the complexity.',
        'Library authors need more precision (their users rely on it); application code usually needs less. A good benchmark: a teammate should understand the signature in one read. If a function needs `@overload` with four variants, consider splitting it into four functions with clear names.'],
      c: ['key', 'Alias complex types, prefer Protocols over long Callables, split functions that need many overloads.'], on: ['fn', 'cls'], note: 'type Handler[E] = Callable[[E], None]\ndef subscribe[E: Event](kind: type[E], h: Handler[E]) -> None', m: ['balance', 'readability', 'enough'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: generics',
      table: [['Tool', 'Use'], ['T (TypeVar / [T])', 'link input and output types'], ['bound T: X', 'capability + precise subtype'], ['constraints (str, bytes)', 'exactly one of a set'], ['Generic class', 'Stack[T], Repository[M]'], ['Variance', 'mutable invariant, read-only covariant, inputs contravariant'], ['ParamSpec / Concatenate', 'decorators that keep or alter signatures'], ['Self / @overload', 'fluent APIs, argument-dependent returns']],
      c: ['tip', 'Next: runtime validation with dataclasses and Pydantic.'], on: ['tv', 'fn', 'cls', 'ps', 'var'], note: 'One definition, precise types at every call site.', m: ['done', 'everything', 'exact'] },
  ],
  code: { title: 'PYTHON', src: `from typing import Callable, ParamSpec, TypeVar, Generic, Sized, Self
from collections.abc import Sequence
import functools

T = TypeVar("T")
S = TypeVar("S", bound=Sized)
P = ParamSpec("P")
R = TypeVar("R")

def first(xs: Sequence[T]) -> T:
    return xs[0]

def longest(a: S, b: S) -> S:
    return a if len(a) >= len(b) else b

class Stack(Generic[T]):
    def __init__(self) -> None:
        self._items: list[T] = []
    def push(self, item: T) -> Self:
        self._items.append(item)
        return self
    def pop(self) -> T:
        return self._items.pop()

def retry(times: int) -> Callable[[Callable[P, R]], Callable[P, R]]:
    def deco(fn: Callable[P, R]) -> Callable[P, R]:
        @functools.wraps(fn)
        def wrapper(*args: P.args, **kwargs: P.kwargs) -> R:
            for attempt in range(times):
                try:
                    return fn(*args, **kwargs)
                except ValueError:
                    if attempt == times - 1:
                        raise
            raise AssertionError("unreachable")
        return wrapper
    return deco

calls = {"n": 0}
@retry(times=3)
def parse(raw: str, base: int = 10) -> int:
    calls["n"] += 1
    if calls["n"] < 3:
        raise ValueError("flaky")
    return int(raw, base)

class Event: pass
class OrderPlaced(Event):
    def __init__(self, oid: int) -> None: self.oid = oid

E = TypeVar("E", bound=Event)
class Bus:
    def __init__(self) -> None:
        self.handlers: dict[type, list[Callable]] = {}
    def subscribe(self, kind: type[E], handler: Callable[[E], None]) -> None:
        self.handlers.setdefault(kind, []).append(handler)
    def publish(self, event: Event) -> None:
        for h in self.handlers.get(type(event), []):
            h(event)

print(first(["a", "b"]).upper(), longest([1], [1, 2]), longest("hey", "yo"))
s: Stack[int] = Stack()
print(s.push(1).push(2).pop())
print(parse("ff", base=16), "after", calls["n"], "attempts")
bus = Bus()
bus.subscribe(OrderPlaced, lambda e: print("receipt for", e.oid))
bus.publish(OrderPlaced(42))` },
  quiz: [
    ['Why is list[Cat] not a list[Animal]?', ['Performance', 'A list[Animal] user could append a Dog', 'Cats are not animals'], 1, 'Mutable containers are invariant.'],
    ['Which tool preserves a decorated function’s full signature?', ['Callable[..., Any]', 'ParamSpec', 'Any'], 1, 'Callable[P, R] with P.args/P.kwargs.'],
    ['def longest[T: Sized](a: T, b: T) -> T returns for two lists…', ['Sized', 'the list type', 'Any'], 1, 'Bounds keep the precise subtype.'],
  ] }),
/* == end generics == */
/* == runtime-validation == */
'runtime-validation': lesson({
  learn: ['Explain where static typing stops and runtime validation starts', 'Validate in dataclasses with __post_init__ and converters', 'Use Pydantic models: parsing, coercion, validators and serialisation', 'Compare dataclasses, attrs, Pydantic and TypedDict for different layers', 'Design validation at system boundaries (parse, don’t validate)', 'Handle validation errors and report them usefully'],
  met: ['Layer', 'Tool', 'Guarantee'],
  boxes: [['in', 'Untrusted input', 'globe', 'JSON, env, CLI'], ['val', 'Validation', 'shield', 'parse + check'], ['model', 'Typed model', 'layers', 'dataclass / Pydantic'], ['core', 'Domain code', 'brain', 'trusts types'], ['err', 'Errors', 'x', 'clear messages']],
  extra: { tools: { k: 'chips', x: 500, y: 330, w: 860, l: 'TOOLS', c: ['dataclass + __post_init__', 'attrs validators', 'Pydantic BaseModel', 'TypedDict (no runtime check)', 'msgspec', 'marshmallow'] } },
  steps: [
    { tag: 'SETUP', n: 'The gap', h: 'The gap: type checkers cannot see your inputs',
      p: ['mypy proves that **your code** is consistent with its annotations, but data arriving at runtime (HTTP bodies, JSON files, environment variables, CLI args, database rows, messages from a queue) was never checked by anyone. `json.loads` returns `Any`; an annotation saying `payload: Order` is a promise nobody kept. If the client sends `"qty": "three"`, the error surfaces deep inside business logic, far from the cause, or worse, silently corrupts data.',
        'Runtime validation closes the gap: at the **boundary**, convert untrusted data into well-typed objects or reject it with a clear error. Inside the boundary, code can trust the types, and the static checker’s guarantees become real.'],
      c: ['key', 'Static checks cover your code; runtime validation covers your inputs. Validate at boundaries, trust types inside.'], on: ['in'], bad: ['core'], note: 'order: Order = json.loads(body)   # a promise, not a check\norder["qty"] * price               # TypeError deep inside, or wrong data', m: ['boundary', 'none', 'none'] },
    { tag: 'THEORY', n: 'Parse, don’t validate', h: 'Theory: parse, don’t validate',
      p: ['The principle (from Alexis King’s essay) is to turn raw data into a **type that cannot represent invalid states** at the edge, instead of sprinkling `if` checks throughout the code. A validated `Email` object, a `PositiveInt`, an `Order` whose `qty` is guaranteed int ≥ 1: once constructed, no later code needs to re-check. Functions then take `Order`, not `dict`, and the type signature documents the guarantee.',
        'Contrast with "validate" style, which checks a dict and then passes the **same dict** onward: every consumer must trust that someone validated it earlier, and nothing in the types says so. Parsing also normalises (strip whitespace, lowercase emails, convert ISO strings to `datetime`), so the core never deals with format variations.'],
      c: ['key', 'Parse at the edge into types that cannot be invalid; inner functions accept those types, not raw dicts.'], on: ['val', 'model'], f: [['in', 'val', 'good', 'raw'], ['val', 'model', 'good', 'typed']], note: 'def handle(raw: dict) → Order.parse(raw) → place(order: Order)   # core never sees raw', m: ['parse', 'types', 'by construction'] },
    { tag: 'CONCEPT', n: 'dataclasses', h: 'dataclasses with __post_init__ validation',
      p: ['Dataclasses do **not** validate types: `Point(x="a")` happily stores a string. Add checks in `__post_init__`: `if self.qty < 1: raise ValueError("qty must be ≥ 1")`, normalise fields (`self.email = self.email.strip().lower()` — use `object.__setattr__` if frozen), and convert types (`self.when = datetime.fromisoformat(self.when)` when given a string). Combine with `field(default_factory=list)`, `frozen=True` and `slots=True` for robust value objects.',
        'This is enough for internal value objects and small services: zero dependencies, fast, explicit. It gets verbose for nested JSON (lists of objects, optional sub-objects), collecting **all** errors instead of the first, and generating JSON Schema; that is where Pydantic or attrs earn their place.'],
      c: ['tip', 'Dataclasses store whatever you pass: validate and normalise in __post_init__. Good for value objects; verbose for nested JSON.'], on: ['model'], o: { tools: { hl: [0] } }, note: '@dataclass(frozen=True, slots=True)\nclass Money:\n    amount: Decimal; currency: str\n    def __post_init__(self):\n        if self.amount < 0: raise ValueError("negative")', m: ['dataclass', '__post_init__', 'manual'] },
    { tag: 'CONCEPT', n: 'Pydantic', h: 'Pydantic: models that parse',
      p: ['`class Order(BaseModel): id: int; qty: int = Field(ge=1); email: EmailStr; tags: list[str] = []`. `Order.model_validate(data)` (or `Order(**data)`) **parses**: coerces `"3"` to `3` in the default lax mode, validates constraints, builds nested models from nested dicts, and raises a `ValidationError` listing **every** problem with its location (`items.2.qty`). `order.model_dump()` / `model_dump_json()` serialise back, `Order.model_json_schema()` produces JSON Schema (which FastAPI turns into OpenAPI docs).',
        'Pydantic v2’s core is written in Rust (pydantic-core), making it fast enough for request validation at scale. Mutable default lists are safe (copied per instance). Use `model_config = ConfigDict(strict=True)` to refuse coercion, `extra="forbid"` to reject unknown fields (catches typos from clients), and `frozen=True` for immutability.'],
      c: ['key', 'Pydantic parses: coercion, constraints, nested models, all errors with locations, JSON (Schema) in and out.'], on: ['val', 'model', 'err'], o: { tools: { hl: [2] } }, f: [['val', 'err', 'bad', 'ValidationError']], note: 'Order.model_validate({"id": "7", "qty": 0})\n→ ValidationError: qty  Input should be greater than or equal to 1', m: ['Pydantic', 'BaseModel', 'all errors'] },
    { tag: 'CONCEPT', n: 'Validators', h: 'Custom validators and computed fields',
      p: ['Field-level: `@field_validator("email") @classmethod def lower(cls, v: str) -> str: return v.strip().lower()` (mode "before" runs on the raw input, "after" on the parsed value). Model-level: `@model_validator(mode="after") def check_dates(self) -> Self: if self.end < self.start: raise ValueError("end before start"); return self` for rules spanning several fields. `Annotated[int, Field(gt=0)]` builds reusable constrained types (`PositiveInt = Annotated[int, Field(gt=0)]`).',
        '`@computed_field` exposes derived values in serialisation. Keep validators **pure and fast** (no database calls inside a model validator: that couples parsing to infrastructure and makes tests slow); do existence checks ("does this user id exist?") in the service layer after parsing.'],
      c: ['tip', 'field_validator for one field, model_validator for cross-field rules, Annotated types for reuse; no I/O inside validators.'], on: ['val'], note: 'PositiveInt = Annotated[int, Field(gt=0)]\n@model_validator(mode="after")\ndef dates(self) -> Self: ...', m: ['validators', 'Pydantic', 'custom rules'] },
    { tag: 'TRADE-OFF', n: 'Which tool', h: 'Trade-off: dataclass vs attrs vs Pydantic vs TypedDict',
      p: ['**TypedDict**: static shape only, no runtime cost or checks; good for typing dicts you already trust (internal kwargs, already validated JSON). **dataclasses**: standard library, fast, no validation by default; the default for internal domain objects. **attrs**: dataclasses’ more powerful ancestor with validators and converters (`attrs.field(validator=attrs.validators.instance_of(int), converter=int)`), slots by default. **Pydantic**: parsing and serialisation for **boundaries** (APIs, config, messages); heavier objects, coercion semantics to understand. **msgspec**: very fast typed decoding for high-throughput services.',
        'A common architecture: Pydantic models at the API edge (request/response schemas, settings via `pydantic-settings` reading env vars), dataclasses or plain classes in the domain core (no framework dependency), and explicit mapping between them. Avoid passing Pydantic request models deep into the domain: it couples business logic to the transport format.'],
      c: ['key', 'Edges: Pydantic (or msgspec). Core: dataclasses/attrs. TypedDict: typing trusted dicts only. Map explicitly between layers.'], on: ['in', 'val', 'model', 'core'], o: { tools: { hl: [0, 1, 2, 3, 4] } }, note: 'API: OrderIn (Pydantic) → service: Order (dataclass) → API: OrderOut (Pydantic)', m: ['layers', 'per layer', 'right tool'] },
    { tag: 'PROBLEM', n: 'Coercion surprises', h: 'Problem: coercion and validation surprises',
      p: ['Lax mode is convenient and occasionally wrong: `"1"` becomes `1` (good for query strings), but `1.0` to int and `"true"` to bool may surprise you, and an `int | str` union resolves by "smart mode" rules that you should verify. Optional fields: `x: int | None` without a default is **required** (must be sent, may be null) in Pydantic v2, unlike v1; `x: int | None = None` is optional. Mutable defaults are copied, but defaults are **not validated** unless `validate_default=True`.',
        'Also: validation runs on construction, not on attribute assignment unless `validate_assignment=True`; `model_construct()` skips validation entirely (fast, dangerous); and huge nested payloads cost CPU, so set size limits at the HTTP layer. Write tests for edge inputs (empty strings, nulls, wrong types, extra fields) the same way you test business logic.'],
      c: ['warn', 'Know lax vs strict coercion, required-but-nullable fields, unvalidated defaults and assignment. Test edge inputs.'], bad: ['val'], note: 'class M(BaseModel): x: int | None       # required! must be present (may be null)\nM()  → ValidationError: x Field required', m: ['pitfalls', 'config', 'surprises'] },
    { tag: 'CONCEPT', n: 'Error reporting', h: 'Reporting validation errors well',
      p: ['A good boundary collects **all** errors and returns them in a structured form: field path, message, offending value (unless sensitive). Pydantic’s `e.errors()` returns a list of dicts with `loc`, `msg`, `type`, `input`; FastAPI turns it into a 422 response automatically. For dataclass-based validation, accumulate errors in a list and raise one exception (or an `ExceptionGroup`) at the end, rather than failing on the first bad field and forcing the client into fix-retry cycles.',
        'Keep validation errors separate from internal errors: a `ValidationError` should map to HTTP 400/422 with details, while a bug inside your code should map to 500 with no internals leaked. Log validation failures at a low level (they are client mistakes), but count them in metrics: a spike usually means a client deployed a breaking change.'],
      c: ['tip', 'Collect all errors with paths; map validation errors to 4xx with details, internal errors to 5xx without details.'], on: ['err'], note: '[{"loc": ["items", 2, "qty"], "msg": "Input should be greater than or equal to 1", "type": "greater_than_equal"}]', m: ['errors', 'structured', 'actionable'] },
    { tag: 'CASE', n: 'Settings', h: 'Case: typed configuration from the environment',
      p: ['Configuration is untrusted input too: a missing or misspelled environment variable should fail **at start-up**, not on the first request that needs it. With `pydantic-settings`: `class Settings(BaseSettings): database_url: PostgresDsn; workers: int = 4; debug: bool = False; model_config = SettingsConfigDict(env_prefix="APP_")`. Instantiating `Settings()` reads `APP_DATABASE_URL`, coerces `"8"` to 8 and `"true"` to True, validates the URL, and fails fast with every problem listed.',
        'Without Pydantic, a frozen dataclass with a `from_env()` classmethod that reads `os.environ`, converts types and collects errors does the same job. Either way, create settings **once** at start-up and pass them in (dependency injection) rather than reading `os.environ` all over the code.'],
      c: ['tip', 'Parse configuration once at start-up into a typed, validated object; fail fast; inject it.'], on: ['in', 'val', 'model'], note: 'settings = Settings()        # fails at boot: APP_DATABASE_URL Field required\napp = create_app(settings)', m: ['config', 'Settings', 'fail fast'] },
    { tag: 'CASE', n: 'Interview angle', h: 'Case: validation questions in interviews',
      p: ['"Do type hints validate data?" No; they guide checkers. Runtime validation needs code: `__post_init__`, attrs validators, Pydantic. "Why Pydantic over dataclasses for APIs?" Parsing and coercion, nested models, all-errors reporting, JSON Schema, serialisation. "Where do you validate?" At boundaries, once, into types that make invalid states unrepresentable.',
        '"Pydantic v1 vs v2?" v2 has a Rust core (much faster), `model_validate`/`model_dump` APIs, `field_validator`/`model_validator`, stricter optional semantics, and `ConfigDict`. Being able to sketch a request model with a cross-field validator and explain the error response is a typical FastAPI interview task.'],
      c: ['tip', 'Hints don’t validate; validate once at the edge; know v2 APIs (model_validate, field_validator, model_validator).'], on: ['val', 'model'], note: 'Static (mypy) + runtime (Pydantic at the edge) = trustworthy types end to end.', m: ['interview', '—', '—'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: runtime validation',
      table: [['Need', 'Tool'], ['Untrusted JSON at an API', 'Pydantic model (strict where it matters)'], ['Internal value object', 'frozen dataclass + __post_init__'], ['Validators/converters without Pydantic', 'attrs'], ['Typed dict shape, already trusted', 'TypedDict'], ['Configuration', 'pydantic-settings or dataclass.from_env'], ['Errors', 'collect all, with paths; 4xx vs 5xx'], ['Principle', 'parse, don’t validate']],
      c: ['tip', 'Next module: modules, packaging and testing.'], on: ['in', 'val', 'model', 'core', 'err'], note: 'Validate at the edge; trust types inside.', m: ['done', 'layered', 'end to end'] },
  ],
  code: { title: 'PYTHON', src: `from dataclasses import dataclass, field
from datetime import date

class ValidationErrors(Exception):
    def __init__(self, errors):
        super().__init__("; ".join(loc + ": " + msg for loc, msg in errors))
        self.errors = errors

@dataclass(frozen=True)
class Order:
    id: int
    qty: int
    email: str
    start: date
    end: date
    tags: list = field(default_factory=list)

    @classmethod
    def parse(cls, raw: dict) -> "Order":
        errs, out = [], {}
        for name, conv in [("id", int), ("qty", int), ("email", str),
                           ("start", date.fromisoformat), ("end", date.fromisoformat)]:
            if name not in raw:
                errs.append((name, "field required"))
                continue
            try:
                out[name] = conv(raw[name])
            except (TypeError, ValueError) as e:
                errs.append((name, "invalid: " + str(e)[:40]))
        if "qty" in out and out["qty"] < 1:
            errs.append(("qty", "must be >= 1"))
        if "email" in out:
            out["email"] = out["email"].strip().lower()
            if "@" not in out["email"]:
                errs.append(("email", "not an email"))
        if "start" in out and "end" in out and out["end"] < out["start"]:
            errs.append(("end", "before start"))
        extra = set(raw) - {"id", "qty", "email", "start", "end", "tags"}
        if extra:
            errs.append(("extra", "unknown fields " + str(sorted(extra))))
        if errs:
            raise ValidationErrors(errs)
        return cls(tags=list(raw.get("tags", [])), **out)

print(Order.parse({"id": "7", "qty": "2", "email": " Ada@X.io ", "start": "2026-01-01", "end": "2026-01-05"}))
try:
    Order.parse({"id": "x", "qty": 0, "email": "nope", "start": "2026-02-01", "end": "2026-01-01", "colour": 1})
except ValidationErrors as e:
    for loc, msg in e.errors:
        print("  ", loc, "->", msg)

try:
    from pydantic import BaseModel, Field, ValidationError
    class OrderIn(BaseModel):
        id: int
        qty: int = Field(ge=1)
        tags: list[str] = []
    print(OrderIn.model_validate({"id": "7", "qty": 3}).model_dump())
    try:
        OrderIn.model_validate({"id": "x", "qty": 0})
    except ValidationError as e:
        print([(err["loc"], err["type"]) for err in e.errors()])
except ImportError:
    print("pydantic not available here; the dataclass version above shows the same idea")` },
  quiz: [
    ['Does a dataclass check that x: int receives an int?', ['Yes', 'No; add __post_init__ checks or use Pydantic', 'Only when frozen'], 1, 'Dataclasses store what you pass.'],
    ['Where should untrusted JSON be validated?', ['Everywhere it is used', 'Once at the boundary, into typed objects', 'Nowhere; mypy covers it'], 1, 'Parse, don’t validate.'],
    ['In Pydantic v2, x: int | None (no default) is…', ['optional with default None', 'required but may be null', 'invalid'], 1, 'Add = None to make it optional.'],
  ] }),
/* == end runtime-validation == */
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
};
