import { lesson } from '../mk.js';
export default {
/* == init-subclass == */
'init-subclass': lesson({
  learn: ['Use __init_subclass__ to register and validate subclasses', 'Pass class keywords (class X(Base, key=val)) and receive them', 'Use __set_name__ to give descriptors their attribute names', 'Use __class_getitem__ for Cls[...] syntax', 'Combine hooks with cooperative super() calls', 'Know the order these hooks run in'],
  met: ['Hook', 'Runs', 'Replaces'],
  boxes: [['base', 'Base class', 'layers', 'defines hooks'], ['sub', 'Subclass', 'code', 'class X(Base)'], ['isc', '__init_subclass__', 'bolt', 'on the parent'], ['sn', '__set_name__', 'key', 'on descriptors'], ['reg', 'Registry', 'folder', 'name → class']],
  extra: { hooks: { k: 'chips', x: 500, y: 330, w: 860, l: 'CLASS HOOKS (NO METACLASS NEEDED)', c: ['__init_subclass__: subclass created', '__set_name__: descriptor named', '__class_getitem__: Cls[T]', '__mro_entries__: non-class base', 'class decorator: after all'] } },
  steps: [
    { tag: 'SETUP', n: 'The need', h: 'The need: react whenever someone subclasses you',
      p: ['Frameworks constantly need to know about subclasses: a plugin base wants a registry of plugins, a serializer base wants each subclass to declare a `format`, an ORM base wants to collect field definitions, a command framework wants every command registered by name. Before Python 3.6 the only way to run code whenever a subclass was **defined** (not instantiated) was a metaclass, with all the composition problems that come with it.',
        'PEP 487 (Python 3.6) added two hooks that cover almost all of these cases with ordinary methods: `__init_subclass__` on a base class, called when a subclass is created, and `__set_name__` on descriptors, called when the descriptor is assigned in a class body. Both run inside `type.__new__`, so they work with any metaclass and compose through `super()`.'],
      c: ['key', 'PEP 487 (3.6): __init_subclass__ and __set_name__ replace most metaclass uses with plain methods.'], on: ['base', 'sub'], note: 'Goal: run code at class-definition time for every subclass, without a metaclass.', m: ['need', 'definition time', 'metaclass'] },
    { tag: 'CONCEPT', n: '__init_subclass__', h: '__init_subclass__: a classmethod on the parent',
      p: ['Define `def __init_subclass__(cls, **kwargs):` on the base. It is **implicitly a classmethod**: `cls` is the **new subclass**, not the base. It runs once per subclass, at definition time, after the subclass object exists (so you can read its attributes and methods) and after `__set_name__` has been called on its descriptors. Always end with (or start with) `super().__init_subclass__(**kwargs)` so other bases in a multiple-inheritance chain get their turn.',
        'It is called for **every** descendant, not only direct children: `class A(Base)`, `class B(A)` both trigger `Base.__init_subclass__` (unless `A` overrides it and does not call super). It is **not** called for `Base` itself, which conveniently means the abstract root is never registered or validated.'],
      c: ['key', '__init_subclass__(cls, **kw): implicit classmethod, cls = the new subclass, runs for every descendant but not the base itself.'], on: ['base', 'isc', 'sub'], f: [['sub', 'isc', 'good', 'defined']], note: 'class Plugin:\n    registry = {}\n    def __init_subclass__(cls, **kw):\n        super().__init_subclass__(**kw)\n        Plugin.registry[cls.__name__.lower()] = cls', m: ['__init_subclass__', 'definition time', 'registry meta'] },
    { tag: 'CONCEPT', n: 'Class keywords', h: 'Class keyword arguments: configuring each subclass',
      p: ['Keywords in the class statement other than `metaclass` are passed to `__init_subclass__`: `class JSONSerializer(Serializer, format="json", priority=10): ...` calls `Serializer.__init_subclass__(format="json", priority=10)` with `cls = JSONSerializer`. Declare them as keyword-only parameters, ideally with defaults or making them required: `def __init_subclass__(cls, /, format, priority=0, **kw)`.',
        'This gives clean per-subclass configuration without class attributes that subclasses might forget or misspell: a missing required keyword is a `TypeError` at definition time pointing at the class. Pass the leftover `**kw` to `super().__init_subclass__(**kw)`; `object.__init_subclass__` accepts no keywords, so an unexpected keyword (a typo like `fromat=`) also fails loudly at import.'],
      c: ['tip', 'class X(Base, key=value) → Base.__init_subclass__(key=value). Required keyword-only parameters make configuration mandatory.'], on: ['isc', 'sub'], note: 'class Serializer:\n    def __init_subclass__(cls, /, format, **kw):\n        super().__init_subclass__(**kw)\n        cls.format = format\nclass Json(Serializer, format="json"): ...', m: ['keywords', 'definition time', 'class attrs'] },
    { tag: 'CONCEPT', n: 'Validation', h: 'Validating subclasses at definition time',
      p: ['`__init_subclass__` sees the finished subclass, so it can enforce contracts: required methods (`if not callable(getattr(cls, "handle", None)): raise TypeError(...)`), required class attributes, naming conventions, or forbidden overrides (`if "save" in cls.__dict__: raise TypeError("override _save, not save")`, a lightweight `final`). Errors surface at **import**, long before a request reaches the broken code path.',
        'Compare with `abc.abstractmethod`, which only fails at **instantiation**: a subclass that forgets a method imports fine and breaks the first time something calls `Subclass()`. Use ABCs for interfaces that third parties implement (they document intent and work with `isinstance`), and `__init_subclass__` checks when you want stricter, earlier, custom validation; they combine fine.'],
      c: ['tip', 'Validate in __init_subclass__ to fail at import time; abstractmethod fails only at instantiation.'], on: ['isc'], bad: ['sub'], note: 'def __init_subclass__(cls, **kw):\n    super().__init_subclass__(**kw)\n    if "save" in vars(cls): raise TypeError(f"{cls.__name__}: override _save, not save")', m: ['validate', 'import time', 'metaclass __new__'] },
    { tag: 'CONCEPT', n: '__set_name__', h: '__set_name__: descriptors learn their own names',
      p: ['When `type.__new__` builds a class, it scans the namespace and, for every value that has a `__set_name__` method, calls `value.__set_name__(owner_class, attribute_name)`. A validated field descriptor can therefore store `self.name = name` and `self.private = "_" + name` without the old duplication `age = Positive("age")`. It also learns its owner, useful for error messages (`Order.qty must be > 0`).',
        '`__set_name__` is called only during class creation. If you attach a descriptor later with `setattr(Cls, "x", Desc())`, you must call `__set_name__` yourself. `functools.cached_property` uses `__set_name__` to know which instance-dict key to cache into, and complains if the same instance is assigned to two names. The hooks run in this order: all `__set_name__` calls first, then `__init_subclass__`, so a parent hook can rely on descriptors being named.'],
      c: ['key', '__set_name__(owner, name) runs for each descriptor during class creation, before __init_subclass__.'], on: ['sn', 'sub'], f: [['sub', 'sn', 'good', 'named']], note: 'class Field:\n    def __set_name__(self, owner, name): self.name = name\nclass Order: qty = Field()     # Field.__set_name__(Order, "qty")', m: ['__set_name__', 'class creation', 'name duplication'] },
    { tag: 'CASE', n: 'Mini ORM', h: 'Case: a mini ORM with both hooks',
      p: ['Put them together: `Field` descriptors record their names via `__set_name__`; `Model.__init_subclass__` collects `cls._fields = {n: f for n, f in vars(cls).items() if isinstance(f, Field)}` (inheriting parent fields by merging over the MRO), and accepts a `table=` keyword defaulting to the lower-cased class name. `Model.__init__(**values)` then validates keyword arguments against `_fields`, and a `to_row()` method serialises in field order.',
        'This is the skeleton of Django models, SQLAlchemy declarative classes and Pydantic models, built with no metaclass at all. The code tab builds it: run it in the playground and try adding a field with a bad default, or a subclass that forgets `table=`.'],
      c: ['tip', 'Descriptors name themselves (__set_name__); the base collects them (__init_subclass__): an ORM skeleton without metaclasses.'], on: ['base', 'sub', 'isc', 'sn', 'reg'], note: 'class User(Model, table="users"):\n    id = Int()\n    name = Str(max_len=20)\nUser._fields → {"id": Int, "name": Str}', m: ['both hooks', 'class creation', 'ORM metaclass'] },
    { tag: 'CONCEPT', n: '__class_getitem__', h: '__class_getitem__: subscripting a class',
      p: ['`Cls[x]` on a class (not an instance) looks for `Cls.__class_getitem__(x)` (another implicit classmethod). It exists for generics: `list[int]` returns a `types.GenericAlias`, and `typing.Generic` implements it so `Box[int]` works for your own classes. You can implement it yourself for small DSLs, for example `Vector[3]` returning a cached subclass with a fixed dimension, or `Matrix[float]` returning a specialised class.',
        'Keep in mind that the official guidance is that `__class_getitem__` is for **type hinting**; using it for runtime behaviour works but surprises readers and type checkers. Do not confuse it with `__getitem__` on a metaclass, which also makes `Cls[x]` work (Enum uses that for `Color["RED"]`) and takes priority over `__class_getitem__`.'],
      c: ['tip', 'Cls[x] → metaclass __getitem__ if defined, else Cls.__class_getitem__(x). Mainly for generics.'], on: ['base'], note: 'class Vector:\n    def __class_getitem__(cls, n): return type(f"Vector{n}", (cls,), {"dim": n})\nVector[3]().dim → 3', m: ['__class_getitem__', 'subscription', 'metaclass __getitem__'] },
    { tag: 'PROBLEM', n: 'Pitfalls', h: 'Pitfalls: super(), shared state and mixins',
      p: ['(1) **Forgetting `super().__init_subclass__(**kw)`** silently disables hooks of other bases: with `class C(RegistryMixin, ValidatedMixin)`, if the first one does not call super, the second never runs. (2) **Shared mutable state**: `registry = {}` on the base is shared by the whole hierarchy; that is usually what you want, but if each sub-hierarchy needs its own registry, create it in the hook (`cls.registry = {}` on direct children). (3) **Writing `cls.registry[...] = cls` when `cls.registry` is inherited** mutates the parent dict, which is correct, but **`cls.count += 1`** creates a new attribute on the subclass, not on the base.',
        '(4) **Order with decorators**: class decorators run after `__init_subclass__`, so a decorator that adds a method (like `@dataclass` adding `__init__`) does so **after** your validation ran. If your hook checks for `__init__` or fields generated by `@dataclass`, it will not see them. Either validate lazily, or make the dataclass transformation part of the hook (as `__init_subclass__`-based libraries do).'],
      c: ['warn', 'Always call super().__init_subclass__(**kw); remember decorators like @dataclass run after your hook.'], bad: ['isc'], note: 'class A(Base):\n    def __init_subclass__(cls, **kw): pass      # ✗ forgot super(): Base hook never runs for A’s children', m: ['pitfalls', 'order', '—'] },
    { tag: 'TRADE-OFF', n: 'Choosing', h: 'Trade-off: which hook for which job',
      p: ['**Registration** of every subclass: `__init_subclass__`. **Per-subclass configuration**: class keywords to `__init_subclass__`. **Descriptor naming**: `__set_name__`. **Generic syntax**: `__class_getitem__` (or inherit `typing.Generic`). **Transforming one class** (adding methods, wrapping): a class decorator, explicit at the use site. **Explicit registration** of plain functions or classes without inheritance: a registry decorator (`@register("csv")`), which is often clearer than inheritance-based magic because the registration is visible where the class is defined.',
        'Implicit registration has a cost: a plugin is only registered if its module is **imported**. Large systems combine `__init_subclass__` (or a decorator) with **entry points** or an explicit import of a plugins package so discovery is deterministic (covered in the import-system and plugin-system lessons).'],
      c: ['key', 'Hierarchy-wide: __init_subclass__. Descriptor names: __set_name__. One class: decorator. Remember registration needs the module imported.'], on: ['isc', 'sn', 'reg'], note: 'Implicit (inherit Base) vs explicit (@register("csv")): explicit is easier to grep and debug.', m: ['choose', 'per job', 'most metaclasses'] },
    { tag: 'CASE', n: 'Interview angle', h: 'Interview angle: explain the hooks in order',
      p: ['A strong answer to "how would you auto-register handlers?" walks through options: a module-level dict plus a decorator (simplest, explicit); `__init_subclass__` on a base class (automatic for a hierarchy, supports keywords and validation); a metaclass (only if the class object itself needs special behaviour). Then mention the catch: registration happens at import, so you must ensure modules are imported (an explicit `plugins/__init__.py` import list, `importlib` scanning, or `importlib.metadata.entry_points`).',
        'Follow-ups to expect: "when does `__set_name__` run relative to `__init_subclass__`?" (before), "is `__init_subclass__` called for the base?" (no), "how do you pass arguments?" (class keywords), "what breaks with multiple inheritance?" (missing super calls). Being able to write the 10-line registry from memory is a common live-coding task.'],
      c: ['tip', 'Decorator registry → __init_subclass__ → metaclass, in that order of preference; mention import-time discovery.'], on: ['base', 'reg'], note: 'Order inside type.__new__: __set_name__ for each descriptor → parent.__init_subclass__ → (then) class decorators', m: ['interview', 'ordered', 'metaclass'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: class hooks',
      table: [['Hook', 'Called', 'Typical use'], ['__init_subclass__', 'each subclass definition (not base)', 'registry, validation, config'], ['class keywords', 'class X(Base, k=v)', 'per-subclass settings'], ['__set_name__', 'descriptor assigned in class body', 'field names, cached_property'], ['__class_getitem__', 'Cls[x]', 'generics, typed aliases'], ['class decorator', 'after the class is built', 'one-off transformation'], ['super() chain', 'every hook', 'composition with mixins']],
      c: ['tip', 'Next: introspection: reading and building code at runtime.'], on: ['base', 'sub', 'isc', 'sn', 'reg'], note: 'Plain methods, composable, no metaclass conflicts.', m: ['done', 'definition time', 'metaclasses'] },
  ],
  code: { title: 'PYTHON', src: `class Field:
    def __init__(self, kind, default=None):
        self.kind, self.default = kind, default
    def __set_name__(self, owner, name):
        self.name = name                      # learned automatically
        print("  __set_name__", owner.__name__ + "." + name)
    def __get__(self, obj, objtype=None):
        if obj is None:
            return self
        return obj.__dict__.get(self.name, self.default)
    def __set__(self, obj, value):
        if not isinstance(value, self.kind):
            raise TypeError(self.name + " must be " + self.kind.__name__)
        obj.__dict__[self.name] = value

class Model:
    registry = {}
    def __init_subclass__(cls, /, table=None, **kw):
        super().__init_subclass__(**kw)
        cls.table = table or cls.__name__.lower()
        fields = {}
        for klass in reversed(cls.__mro__):   # inherit parent fields
            fields.update({k: v for k, v in vars(klass).items() if isinstance(v, Field)})
        cls._fields = fields
        Model.registry[cls.table] = cls
        print("  __init_subclass__", cls.__name__, "->", cls.table, list(fields))

    def __init__(self, **values):
        unknown = set(values) - set(self._fields)
        if unknown:
            raise TypeError("unknown fields: " + str(sorted(unknown)))
        for k, v in values.items():
            setattr(self, k, v)

    def to_row(self):
        return {k: getattr(self, k) for k in self._fields}

print("defining User")
class User(Model, table="users"):
    id = Field(int)
    name = Field(str, "anon")

print("defining Admin")
class Admin(User):
    level = Field(int, 1)

print(Model.registry)
print(Admin(id=1, name="ada").to_row())
try:
    User(id="x")
except TypeError as e:
    print("rejected:", e)` },
  quiz: [
    ['In __init_subclass__(cls, **kw), what is cls?', ['The base class', 'The newly created subclass', 'The metaclass'], 1, 'It is an implicit classmethod receiving the new subclass.'],
    ['Which runs first during class creation?', ['__init_subclass__', '__set_name__ on descriptors', 'class decorators'], 1, '__set_name__, then __init_subclass__, then decorators.'],
    ['How do you pass format="json" to the parent hook?', ['class J(Base): format = "json"', 'class J(Base, format="json")', 'Base.configure("json")'], 1, 'Class keywords go to __init_subclass__.'],
  ] }),
/* == end init-subclass == */
/* == introspection == */
'introspection': lesson({
  learn: ['Inspect objects with type, vars, dir, getattr and hasattr precisely', 'Use the inspect module: signature, getmembers, getsource, stack', 'Bind arguments to a signature to validate calls', 'Create classes and functions dynamically', 'Explain the risks of eval/exec and safer alternatives (ast.literal_eval)', 'Use introspection in decorators, CLIs and dependency injection'],
  met: ['Tool', 'Scope', 'Risk'],
  boxes: [['obj', 'Live object', 'user', 'any value'], ['attr', 'getattr / vars / dir', 'search', 'attributes'], ['ins', 'inspect', 'eye', 'signature, source'], ['dyn', 'Dynamic code', 'gear', 'type(), setattr'], ['ev', 'eval / exec', 'bug', 'untrusted input?']],
  extra: { tools: { k: 'chips', x: 500, y: 330, w: 860, l: 'INTROSPECTION TOOLBOX', c: ['type / isinstance', 'vars / dir', 'getattr / setattr / hasattr', 'inspect.signature', 'inspect.getmembers', 'inspect.stack', 'ast.literal_eval'] } },
  steps: [
    { tag: 'SETUP', n: 'Why', h: 'Introspection: programs that look at themselves',
      p: ['Python keeps almost everything available at runtime: an object’s type, its attributes, a function’s parameters and defaults, its source file and line, the current call stack, the bytecode. **Introspection** is reading that information; **reflection** (or dynamic programming) is acting on it: calling methods by name, adding attributes, building classes. Frameworks are built on it: pytest discovers tests by name and injects fixtures by parameter name, FastAPI reads type hints to validate requests, dataclasses read annotations, Click builds CLIs from signatures.',
        'Used well, introspection removes boilerplate (no manual registration, no duplicated parameter lists). Used badly, it creates code that is hard to grep, type-check and refactor. This lesson covers the tools in order of power, ending with the most dangerous: `eval` and `exec`.'],
      c: ['key', 'Introspection = reading runtime structure; reflection = acting on it. pytest, FastAPI, dataclasses and Click all depend on it.'], on: ['obj', 'attr', 'ins'], o: { tools: { hl: [0, 1, 2] } }, note: 'pytest: def test_x(tmp_path) → reads the parameter name "tmp_path" and injects a fixture', m: ['overview', 'runtime', 'low'] },
    { tag: 'CONCEPT', n: 'type, vars, dir', h: 'type, isinstance, vars and dir: what each really returns',
      p: ['`type(x)` gives the exact class; `isinstance(x, C)` respects inheritance and ABC virtual subclasses (prefer it for checks). `vars(x)` returns `x.__dict__`, the **instance’s own** attributes only (a `mappingproxy` for classes); it fails for objects with `__slots__` and no dict. `dir(x)` returns a **sorted list of names** including inherited attributes from the whole MRO and the metaclass for classes; it is meant for interactive exploration and can be customised by `__dir__`, so it is not a reliable contract.',
        'Typical interview question: why does `vars(obj)` not show a method? Because methods live in the class `__dict__`, not the instance dict. Why does `dir(obj)` show it? Because dir walks the class and its bases. And `obj.__dict__` changes immediately when you assign `obj.x = 1`, which is the mechanism behind attribute lookup from module “Objects & the Data Model”.'],
      c: ['tip', 'vars(x) = own __dict__ only; dir(x) = sorted names incl. inherited (exploration only); isinstance over type() for checks.'], on: ['obj', 'attr'], note: 'vars(rex) → {"name": "Rex"}   ·   "speak" in dir(rex) → True   ·   "speak" in vars(rex) → False', m: ['vars/dir', 'object', 'low'] },
    { tag: 'CONCEPT', n: 'getattr family', h: 'getattr, setattr, hasattr, delattr: attribute access by name',
      p: ['`getattr(obj, "name", default)` is exactly `obj.name` with the name as a string, going through descriptors, properties and `__getattr__`. The three-argument form returns the default on `AttributeError`. `setattr(obj, "x", v)` is `obj.x = v` (calls `__setattr__` and data descriptors), `delattr` is `del obj.x`. `hasattr(obj, "x")` calls `getattr` and returns False **only for AttributeError** (since 3.2 other exceptions propagate), which means it **executes** properties: `hasattr` on an expensive or side-effecting property runs it.',
        'Use them for dispatch by name: `handler = getattr(self, f"on_{event.kind}", self.on_unknown)` is the classic "command dispatcher" in a dozen lines (cmd.Cmd, ast.NodeVisitor and many state machines use exactly this). Always whitelist or prefix names when the string comes from outside, or a request can call `getattr(obj, "delete_all")`.'],
      c: ['warn', 'hasattr runs properties; getattr with user input needs a prefix or whitelist (on_<event>) to avoid calling arbitrary methods.'], on: ['attr'], note: 'def dispatch(self, event):\n    method = getattr(self, "on_" + event.kind, self.on_unknown)\n    return method(event)', m: ['getattr', 'by name', 'medium'] },
    { tag: 'CONCEPT', n: 'inspect.signature', h: 'inspect.signature: parameters as data',
      p: ['`inspect.signature(fn)` returns a `Signature` with ordered `Parameter` objects, each having `.name`, `.kind` (POSITIONAL_ONLY, POSITIONAL_OR_KEYWORD, VAR_POSITIONAL, KEYWORD_ONLY, VAR_KEYWORD), `.default` (or `Parameter.empty`) and `.annotation`. It follows `__wrapped__`, so a decorated function with `functools.wraps` reports the original signature, and it understands `functools.partial`, bound methods (drops `self`) and classes (reports `__init__` minus self).',
        'The killer method is **`sig.bind(*args, **kwargs)`**: it applies Python’s own argument-binding rules and returns a `BoundArguments` (call `.apply_defaults()` to fill defaults), or raises `TypeError` exactly like a real call would. Decorators use this to validate or log arguments **by name** regardless of how the caller passed them: positionally, by keyword, or via defaults.'],
      c: ['key', 'sig.bind(*a, **k) applies real binding rules: map any call to parameter names, then .apply_defaults().'], on: ['ins'], f: [['obj', 'ins', 'good', 'signature']], note: 'b = inspect.signature(transfer).bind("a", "b", 100)\nb.apply_defaults(); b.arguments → {"src": "a", "dst": "b", "amount": 100, "currency": "INR"}', m: ['signature', 'functions', 'low'] },
    { tag: 'CONCEPT', n: 'More inspect', h: 'getmembers, getsource, stack and friends',
      p: ['`inspect.getmembers(obj, predicate)` returns sorted `(name, value)` pairs, with predicates like `inspect.isfunction`, `ismethod`, `isclass`, `iscoroutinefunction`. `inspect.getsource(fn)`/`getsourcefile`/`getsourcelines` read the source from disk (they fail for code typed in a REPL or created with exec). `inspect.getmodule`, `getdoc` (cleans indentation), `isabstract`, `getmro` and `get_annotations` (evaluates string annotations safely in 3.10+) round it out.',
        '`inspect.stack()` and `inspect.currentframe()` expose the **call stack**: each frame has `f_code.co_name`, `f_lineno`, `f_locals`, `f_globals`, `f_back`. Loggers use it for "called from"; deprecation helpers use `warnings.warn(..., stacklevel=2)` to blame the caller. It is slow (it can read source for each frame) and keeping frame references creates reference cycles, so delete them (`del frame`) and never use stack inspection on hot paths.'],
      c: ['warn', 'inspect.stack() is slow and frame references create cycles: use sparingly, delete frames, prefer stacklevel= for warnings.'], on: ['ins'], note: 'caller = inspect.stack()[1]; print(caller.function, caller.lineno)\nwarnings.warn("old API", DeprecationWarning, stacklevel=2)', m: ['inspect', 'modules, frames', 'medium'] },
    { tag: 'CONCEPT', n: 'Dynamic classes', h: 'Building classes and functions at runtime',
      p: ['`type(name, bases, ns)` creates classes from data; `types.new_class(name, bases, kwds, exec_body)` does the same while honouring metaclasses and `__prepare__` properly. Higher-level factories exist for common shapes: `collections.namedtuple("P", "x y")`, `dataclasses.make_dataclass("P", [("x", int), ("y", int, 0)])`, `enum.Enum("Color", "RED GREEN")`, `typing.NamedTuple("P", [("x", int)])`. Functions can be produced by closures (always prefer these) or, rarely, by `types.FunctionType(code, globals)`.',
        'Practical uses: generating model classes from a schema (JSON Schema or database tables), building test cases per data file, creating exception subclasses per error code, or adapters per API version. Keep generated classes **introspectable**: give them meaningful `__name__`, `__qualname__` and `__module__`, otherwise pickling, logging and debuggers show useless names.'],
      c: ['tip', 'Prefer make_dataclass/namedtuple/Enum functional APIs or types.new_class; set __module__ and __qualname__ so pickling and logs work.'], on: ['dyn'], f: [['dyn', 'obj', 'good', 'builds']], note: 'Point = dataclasses.make_dataclass("Point", [("x", int), ("y", int, 0)], frozen=True)\nPoint(1) → Point(x=1, y=0)', m: ['dynamic', 'classes', 'medium'] },
    { tag: 'PROBLEM', n: 'eval/exec', h: 'Problem: eval and exec on untrusted input',
      p: ['`eval(expr)` evaluates an expression string, `exec(code)` runs statements. Both execute **arbitrary code** with the permissions of your process. `eval(user_input)` in a calculator endpoint is remote code execution: `__import__("os").system("rm -rf /")` is a valid expression. Passing restricted globals (`eval(s, {"__builtins__": {}})`) is **not a sandbox**: attribute walks like `().__class__.__base__.__subclasses__()` reach `os` and file objects from any literal.',
        'There is no safe way to run untrusted Python inside CPython. If you must, use an OS-level sandbox (a separate process with seccomp, a container, WebAssembly as this playground does). For data, use real parsers: `json.loads`, `ast.literal_eval` (only literals: strings, numbers, tuples, lists, dicts, sets, booleans, None), `configparser`, `tomllib`. For dispatch, use a dict of allowed functions.'],
      c: ['warn', 'eval/exec on untrusted input = remote code execution. Restricted globals are not a sandbox. Use ast.literal_eval, json, or a dispatch dict.'], bad: ['ev'], note: 'eval("__import__(\'os\').getcwd()")   # runs!\nast.literal_eval("[1, 2, {\'a\': 3}]")   # only literals → safe', m: ['eval', 'arbitrary code', 'critical'] },
    { tag: 'SOLUTION', n: 'Safe alternatives', h: 'Solution: ast for safe, structured evaluation',
      p: ['`ast.literal_eval` covers configuration-style literals. For more (a small formula language), parse with `ast.parse(expr, mode="eval")` and **walk the tree** with a whitelist: allow `BinOp` with `Add/Sub/Mult/Div`, `UnaryOp`, `Constant` numbers and `Name` nodes looked up in a dict of variables; raise on anything else. This is a real technique used for spreadsheet-like formulas and rule engines, and it is how you answer "build a safe calculator" in an interview.',
        'Legitimate `exec` uses exist: code generation where **you** control the source (namedtuple historically, dataclasses today build `__init__` source and exec it for speed), REPLs, notebooks, plugin loaders that run trusted files. Even then, pass an explicit globals dict, never the caller’s, and keep generated source available for debugging (dataclasses sets `__qualname__` and the function name so tracebacks are readable).'],
      c: ['tip', 'Parse with ast and evaluate a whitelisted subset; reserve exec for source you generate yourself.'], on: ['ins', 'dyn'], dim: ['ev'], note: 'tree = ast.parse("price * qty - 5", mode="eval")\nevaluate(tree.body, {"price": 20, "qty": 3}) → 55   # only allowed node types', m: ['ast', 'whitelisted', 'low'] },
    { tag: 'CASE', n: 'Dependency injection', h: 'Case: signature-driven dependency injection',
      p: ['Frameworks like pytest and FastAPI inject dependencies by **parameter name or type**. A minimal version: a container dict `providers = {"db": make_db, "clock": time.time}`; `def call(fn): sig = inspect.signature(fn); kwargs = {p: providers[p]() for p in sig.parameters if p in providers}; return fn(**kwargs)`. FastAPI goes further, reading annotations (`user: User = Depends(get_user)`) via `typing.get_type_hints` and caching dependency results per request.',
        'The benefits are real (handlers declare what they need; tests swap providers), and so are the costs: renaming a parameter changes behaviour, errors appear at call time, and static analysis cannot follow the wiring. Keep the magic shallow, document the injectable names, and add a startup check that every handler’s parameters can be satisfied, so misconfiguration fails at boot rather than on the first request.'],
      c: ['tip', 'Signature-based injection: declare needs as parameters, resolve from a provider map, verify all handlers at startup.'], on: ['ins', 'obj'], note: 'def handler(db, clock): ...\ncall(handler)  # → handler(db=make_db(), clock=time.time())', m: ['DI', 'handlers', 'medium'] },
    { tag: 'TRADE-OFF', n: 'When not to', h: 'Trade-off: explicit code vs reflective code',
      p: ['Every `getattr(self, name)` hides a call from "find usages", from type checkers and from readers. Every dynamically created class lacks a definition you can jump to. Reflection is worth it when it removes **large, repetitive** boilerplate or enables **extension by third parties** (plugins, fixtures, routes). It is not worth it to save three `if` branches.',
        'Middle grounds keep the benefits with less magic: a **dispatch dict** (`HANDLERS = {"csv": read_csv, "json": read_json}`) is explicit and greppable; `functools.singledispatch` dispatches on type with registration you can see; `typing.Protocol` plus explicit registration keeps static checking. When you do reflect, wrap it in one well-tested function rather than spreading `getattr` across the codebase.'],
      c: ['key', 'Reflect to remove large boilerplate or enable plugins; otherwise prefer dicts, singledispatch and explicit code.'], on: ['attr', 'ins'], dim: ['ev'], note: 'HANDLERS = {"csv": read_csv, "json": read_json}   # explicit > getattr(module, "read_" + fmt)', m: ['choose', 'codebase', 'managed'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: introspection and dynamic code',
      table: [['Tool', 'Use'], ['type / isinstance', 'exact type vs inheritance-aware check'], ['vars / dir', 'own __dict__ vs all names (exploration)'], ['getattr family', 'attribute access by name (whitelist inputs)'], ['inspect.signature + bind', 'parameters as data, real binding rules'], ['inspect.stack', 'caller info; slow, delete frames'], ['type() / make_dataclass', 'classes from data'], ['eval / exec', 'never on untrusted input; ast.literal_eval or a whitelisted AST walk']],
      c: ['tip', 'Next module: concurrency, the GIL and asyncio.'], on: ['obj', 'attr', 'ins', 'dyn'], dim: ['ev'], note: 'Introspect freely, reflect deliberately, eval never on input.', m: ['done', 'runtime', 'controlled'] },
  ],
  code: { title: 'PYTHON', src: `import ast, inspect, operator, dataclasses, functools

def transfer(src, dst, /, amount, *, currency="INR"):
    "Move money."
    return src, dst, amount, currency

sig = inspect.signature(transfer)
for p in sig.parameters.values():
    print(p.name, p.kind.name, p.default)

def log_args(fn):
    sig = inspect.signature(fn)
    @functools.wraps(fn)
    def wrapper(*args, **kwargs):
        bound = sig.bind(*args, **kwargs)
        bound.apply_defaults()
        print("call", fn.__name__, dict(bound.arguments))
        return fn(*args, **kwargs)
    return wrapper

log_args(transfer)("a", "b", 100)

class Bot:
    def on_greet(self, who): return "hi " + who
    def on_unknown(self, *a): return "?"
    def dispatch(self, kind, *args):
        return getattr(self, "on_" + kind, self.on_unknown)(*args)

b = Bot()
print(b.dispatch("greet", "ada"), b.dispatch("delete_all"))
print(vars(b), "dispatch" in dir(b))

Point = dataclasses.make_dataclass("Point", [("x", int), ("y", int, 0)], frozen=True)
print(Point(1), Point.__module__)

OPS = {ast.Add: operator.add, ast.Sub: operator.sub, ast.Mult: operator.mul, ast.Div: operator.truediv}
def safe_eval(expr, names):
    def ev(node):
        if isinstance(node, ast.Constant) and isinstance(node.value, (int, float)):
            return node.value
        if isinstance(node, ast.Name) and node.id in names:
            return names[node.id]
        if isinstance(node, ast.BinOp) and type(node.op) in OPS:
            return OPS[type(node.op)](ev(node.left), ev(node.right))
        raise ValueError("not allowed: " + type(node).__name__)
    return ev(ast.parse(expr, mode="eval").body)

print(safe_eval("price * qty - 5", {"price": 20, "qty": 3}))
try:
    safe_eval("__import__('os').getcwd()", {})
except ValueError as e:
    print(e)
print(ast.literal_eval("[1, 2, {'a': 3}]"))` },
  quiz: [
    ['vars(obj) returns…', ['All attributes including inherited', 'The instance’s own __dict__', 'Only methods'], 1, 'dir() includes inherited names; vars() does not.'],
    ['Which maps any call to parameter names using real binding rules?', ['inspect.getsource', 'inspect.signature(fn).bind(...)', 'fn.__code__.co_varnames'], 1, 'bind raises TypeError exactly as the call would.'],
    ['Is eval(s, {"__builtins__": {}}) a safe sandbox?', ['Yes', 'No: attribute walks escape it', 'Only for numbers'], 1, 'Use ast.literal_eval or a whitelisted AST walker.'],
  ] }),
/* == end introspection == */
/* == metaclasses == */
'metaclasses': lesson({
  min: 34,
  learn: ["Explain that classes are objects created by type","Walk through the class statement step by step (__prepare__, body, metaclass call)","Write a metaclass with __new__ and __init__ and know which to use","Give a class its own len(), iteration or instance creation","Resolve metaclass conflicts in multiple inheritance","Replace a metaclass by a simpler hook when one is enough"],
  met: ["Input", "Operation", "Result"],
  boxes: [["src","class body","code","source text"],["prep","__prepare__","folder","namespace dict"],["meta","Metaclass","gear","type(name, bases, ns)"],["cls","Class object","layers","instance of meta"],["inst","Instance","user","Meta.__call__"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Classes are objects", h: "What is the type of a class?", 
      p: ["Everything in Python is an object, including classes. `class Dog: ...` creates an object bound to the name `Dog`; you can pass it to functions, store it in a dict, add attributes to it at runtime. Every object has a type, so what is the type of a class? `type(Dog)` is `type`. And `type(type)` is `type`: it is its own metaclass, the end of the chain. A **metaclass** is simply “the class of a class”: the thing that is called to build a class object, exactly as a class is called to build an instance.",
          "This gives a two-level picture you should be able to draw in an interview: an instance `rex` has type `Dog` (`rex.__class__`), and `Dog` has type `type` (`Dog.__class__`). Inheritance is a different axis: `Dog.__bases__` is `(object,)`, and `object` itself is an instance of `type` while `type` is a subclass of `object`. The “is-instance-of” and “is-subclass-of” relations are separate graphs, and metaclasses live on the instance-of axis."],
      c: ["key","Instance → class (`type(rex) is Dog`); class → metaclass (`type(Dog) is type`). A metaclass is the class of a class."], on: ["cls"], o: {"mem":{"l":"Classes are objects","c":["rex, an instance of Dog","type(), applied twice","Dog, then type"],"hl":[2]}},
      f: [["cls","mem","good","type(), applied twice"]], note: "type(rex) is Dog;  type(Dog) is type;  type(type) is type", m: ["rex, an instance of Dog","type(), applied twice","Dog, then type"] },
    { tag: "THEORY", n: "type() builds classes", h: "What does the class statement call in the end?", 
      p: ["Called with one argument, `type(x)` returns the type. Called with **three**, it **creates a class**: `Dog = type(\"Dog\", (Animal,), {\"sound\": \"woof\", \"speak\": lambda self: self.sound})` is equivalent to writing the class statement. The namespace dict becomes the class `__dict__` (functions in it become methods because functions are descriptors), the bases tuple sets up inheritance and the MRO, and the name sets `__name__` and `__qualname__`.",
          "Seeing this makes the class statement less magical: it is syntax that gathers a name, a tuple of bases and a dict of definitions, then calls a metaclass with them. That is also why classes can be generated programmatically (ORMs build model classes from database schemas, test frameworks build parametrised test classes, `collections.namedtuple` and `dataclasses.make_dataclass` build classes from field lists)."],
      c: ["key","`type(name, bases, ns)` creates a class. The class statement is syntax for calling the metaclass with those three arguments."], on: ["meta"], o: {"mem":{"l":"type() builds classes","c":["\"Dog\", (Animal,), {\"sound\": \"woof\"}","type(name, bases, ns)","the class Dog"],"hl":[2]}},
      f: [["meta","mem","good","type(name, bases, ns)"]], note: "Dog = type(\"Dog\", (Animal,), {\"sound\": \"woof\"})", m: ["\"Dog\", (Animal,), {\"sound\": \"woof\"}","type(name, bases, ns)","the class Dog"] },
    { tag: "THEORY", n: "Class creation steps", h: "In which order does everything run?", 
      p: ["For `class Order(Base, metaclass=M): body` Python: (1) **determines the metaclass**: the explicit `metaclass=`, otherwise the most derived metaclass among the bases (usually `type`); (2) calls **`M.__prepare__(name, bases, **kwargs)`** to get the namespace mapping (a plain dict by default); (3) **executes the body** as code with that mapping as its locals, so every `def` and assignment lands in it; (4) calls **`M(name, bases, ns, **kwargs)`**, which runs `M.__new__` then `M.__init__`; (5) inside `type.__new__`, calls `__set_name__` on every descriptor in the namespace and then `__init_subclass__` on the parent; (6) applies any **class decorators**, bottom-up, and binds the result to the name.",
          "Knowing the order answers many “why does X see Y” questions: `__init_subclass__` runs before class decorators, so a decorator can rely on registration done by the parent; descriptors already know their attribute names in `__init_subclass__`; and a metaclass `__prepare__` can return a custom mapping that observes every name defined in the body, in order, including duplicates."],
      c: ["key","Metaclass chosen → `__prepare__` → body runs → `M.__new__` (which calls `__set_name__`, then `__init_subclass__`) → `M.__init__` → class decorators."], on: ["src"], o: {"mem":{"l":"Class creation steps","c":["class Order(Base, metaclass=M)","prepare, body, new, init, decorators","the name Order is bound last"],"hl":[2]}},
      f: [["src","mem","good","prepare, body, new, init, decorators"]], note: "ns = M.__prepare__(\"Order\", (Base,)); exec(body, globals(), ns); Order = M(\"Order\", (Base,), ns)", m: ["class Order(Base, metaclass=M)","prepare, body, new, init, decorators","the name Order is bound last"] },
    { tag: "CONCEPT", n: "Writing one", h: "Which method do you override?", 
      p: ["A metaclass is a subclass of `type`. Override **`__new__(mcls, name, bases, ns, **kw)`** when you need to **change what gets built**: add or rewrite entries in the namespace, change the bases, or return a different object entirely. Override **`__init__(cls, name, bases, ns, **kw)`** when the class is already built and you just want to **inspect or register** it. Always call `super().__new__(mcls, name, bases, ns)` so `type` does the real work, and forward `**kw` so class keywords like `class X(Base, flag=True)` reach `__init_subclass__`.",
          "A classic example is an interface checker: `class Strict(type): def __new__(mcls, name, bases, ns): missing = [m for m in (\"run\", \"stop\") if m not in ns]; ...`. Another is an auto-registry: `__init__` adds every new class to `mcls.registry[name]`. Note the base class itself also goes through the metaclass, so most metaclasses skip the root (`if not bases: return`) to avoid registering or validating the abstract base."],
      c: ["key","`__new__` to change the class that is built, `__init__` to inspect or register a finished one. Always go through `super()` and pass on `**kw`."], on: ["meta"], o: {"mem":{"l":"Writing one","c":["class Upper(Plugin)","PluginMeta.__init__","registry[\"upper\"] is Upper"],"hl":[2]}},
      f: [["meta","mem","good","PluginMeta.__init__"]], note: "class Registry(type):  def __init__(cls, name, bases, ns, **kw): ...", m: ["class Upper(Plugin)","PluginMeta.__init__","registry[\"upper\"] is Upper"] },
    { tag: "CONCEPT", n: "__prepare__", h: "Who supplies the dict that the body writes into?", 
      p: ["`__prepare__` is a classmethod on the metaclass that returns the mapping used while the class body executes. Since Python 3.7 a plain dict is ordered, so the historical use (an `OrderedDict` to remember definition order for ORM fields) is no longer needed. What remains is more interesting: a custom mapping can **reject duplicate names** (catching an accidental redefinition of a method), **record every assignment** (an enum that auto-numbers bare names), or **inject names** visible inside the body (a DSL where `Field` is available without import).",
          "The mapping must support `__setitem__` and `__getitem__`; `type.__new__` copies it into a real dict for the class `__dict__`. This is exactly how `enum.Enum` works: its metaclass `EnumType.__prepare__` returns an `_EnumDict` that tracks member names and refuses to reuse one, which is why `class Color(Enum): RED = 1; RED = 2` raises a TypeError at class creation."],
      c: ["key","`__prepare__` returns the mapping of the class body: use it to catch duplicates, number names or offer extra names. Enum relies on it."], on: ["prep"], o: {"mem":{"l":"__prepare__","c":["def run twice in one body","NoDupes.__setitem__","TypeError at the second def"],"hl":[2]}},
      f: [["prep","mem","good","NoDupes.__setitem__"]], note: "if key in self and not key.startswith(\"__\"): raise TypeError(f\"duplicate {key}\")", m: ["def run twice in one body","NoDupes.__setitem__","TypeError at the second def"] },
    { tag: "CONCEPT", n: "Metaclass __call__", h: "What happens between Dog( and the finished instance?", 
      p: ["`Dog(\"rex\")` calls `type(Dog).__call__(Dog, \"rex\")`. The default `type.__call__` does `obj = Dog.__new__(Dog, \"rex\")` and then, if `obj` is an instance of `Dog`, `obj.__init__(\"rex\")`, and returns `obj`. Overriding `__call__` in a metaclass therefore controls **every instantiation** of every class that uses it, before `__new__` and `__init__` run. The class itself cannot bypass it, because the call belongs to the metaclass.",
          "This is how a metaclass singleton or instance cache works: `def __call__(cls, *a, **k): if cls not in cls._instances: cls._instances[cls] = super().__call__(*a, **k); return cls._instances[cls]`. It is also how you can enforce post-init validation (`obj = super().__call__(...); obj._validate(); return obj`) that subclasses cannot forget to call. Remember the module-level-instance alternative : usually simpler and more testable than a singleton metaclass."],
      c: ["key","`Cls(...)` → `type(Cls).__call__` → `__new__` → `__init__`. Override it to cache, count or validate every new instance."], on: ["inst"], o: {"mem":{"l":"Metaclass __call__","c":["Cfg(1), then Cfg(2)","Single.__call__","the same object, both times"],"hl":[2]}},
      f: [["inst","mem","good","Single.__call__"]], note: "def __call__(cls, *a, **k): obj = super().__call__(*a, **k); obj.validate(); return obj", m: ["Cfg(1), then Cfg(2)","Single.__call__","the same object, both times"] },
    { tag: "CONCEPT", n: "Operators on the class", h: "Why does len(Color) work, but list(Dog) not?", 
      p: ["`len(x)` does not look at `x` itself. Python takes the special method from the **type** of `x`, and never from the instance. For an ordinary object that is its class. But if `x` is a class, its type is the metaclass. So a `__len__` in the class body answers `len(Dog(\"rex\"))`, and never `len(Dog)`. If you want to write `len(Color)`, `for c in Color`, `\"RED\" in Color` or `Color[\"RED\"]`, these methods must stand in the metaclass.",
          "This is the one power that no other hook has. A class decorator can add a method to a class, but it cannot give the class object itself an operator. For `Cls[...]` and for `isinstance` there are shortcuts that need no metaclass of your own: `__class_getitem__` is called for a subscript on the class, and `abc.ABC` offers `__subclasshook__`. For everything else, ask first whether a plain classmethod such as `Color.members()` is not clearer to the reader than an operator on the class."],
      c: ["key","An operator on an object uses the methods of its type. For a class that is the metaclass, so class-level operators live there."], on: ["cls"], o: {"mem":{"l":"Operators on the class","c":["len(Color)","type(Color).__len__(Color)","2 members"],"hl":[2]}},
      f: [["cls","mem","good","type(Color).__len__(Color)"]], note: "class EnumLike(type):  def __iter__(cls): return iter(cls._members.values())", m: ["len(Color)","type(Color).__len__(Color)","2 members"] },
    { tag: "PROBLEM", n: "Conflicts", h: "Two bases, two metaclasses: who wins?", 
      p: ["A class can have only one metaclass, and it must be a (non-strict) subclass of the metaclasses of **all** its bases. If `A` uses `MetaA` and `B` uses `MetaB` and neither metaclass derives from the other, `class C(A, B)` fails with `TypeError: metaclass conflict: the metaclass of a derived class must be a (non-strict) subclass of the metaclasses of all its bases`. This hits real projects when mixing frameworks: an `ABC` (metaclass `ABCMeta`) with a Django model, a Qt object or an Enum.",
          "The fix is to create a combined metaclass, `class Combined(MetaA, MetaB): pass`, and use it explicitly: `class C(A, B, metaclass=Combined)`. That only works if both metaclasses are cooperative (they call `super()`). The deeper lesson: metaclasses do not compose well, which is the strongest argument for preferring `__init_subclass__` and class decorators, which compose freely. A Protocol in place of an ABC often removes one of the two."],
      c: ["warn","Two unrelated metaclasses in one hierarchy raise a TypeError. Combine them in `class Both(MetaA, MetaB)`, or avoid one of them."], bad: ["meta"], o: {"mem":{"l":"Conflicts","c":["class C(Model, ABC)","ModelBase and ABCMeta are not related","TypeError: metaclass conflict"],"hl":[2]}},
      f: [["meta","mem","bad","ModelBase and ABCMeta are not related"]], note: "class ModelABCMeta(type(Model), ABCMeta): pass", m: ["class C(Model, ABC)","ModelBase and ABCMeta are not related","TypeError: metaclass conflict"] },
    { tag: "CASE", n: "In the wild", h: "Where do real libraries need one?", 
      p: ["**`abc.ABCMeta`** computes `__abstractmethods__` at class creation and its `__instancecheck__`/`__subclasscheck__` power `register()` and virtual subclasses. **`enum.EnumType`** uses `__prepare__` to collect members and makes the class iterable (`list(Color)`) via metaclass `__iter__`, plus `__len__`, `__contains__` and `__getitem__`. **Django `ModelBase`** turns field attributes into a `_meta` options object and creates per-model exception classes (`DoesNotExist`). **SQLAlchemy** declarative base maps a class to a table.",
          "Notice the pattern: metaclasses appear where a library needs the **class object itself** to behave specially (be iterable, answer `isinstance` differently, have operators) or needs to intercept class creation for every subclass across a large ecosystem. Methods defined on a metaclass are available on the class but **not** on instances: `Color.__iter__` exists for `list(Color)`, but `Color.RED` has no `__iter__`."],
      c: ["key","Methods of a metaclass act on the class (`list(Color)`, a different `isinstance`), not on its instances. That is their unique power."], on: ["meta"], o: {"mem":{"l":"In the wild","c":["list(Color)","EnumType.__iter__(Color)","[Color.RED, Color.GREEN]"],"hl":[2]}},
      f: [["meta","mem","good","EnumType.__iter__(Color)"]], note: "isinstance(3, numbers.Number)  →  ABCMeta.__instancecheck__(numbers.Number, 3)", m: ["list(Color)","EnumType.__iter__(Color)","[Color.RED, Color.GREEN]"] },
    { tag: "SOLUTION", n: "Replace it", h: "Can this metaclass go?", 
      p: ["In a review you often meet a metaclass that fills a registry. Look at what it uses. If it only reads the finished class, in `__init__` or after `super().__new__`, then the same lines fit into `__init_subclass__` of the base class: `cls` is the new subclass, class keywords arrive as parameters, and the base itself is skipped without `if not bases`. If it only changes one marked class, a class decorator is enough. If it only needs the attribute names of descriptors, `__set_name__` delivers them.",
          "The change is small, and the users of the base class notice nothing: `class Csv(Plugin)` stays as it is. What you gain is that the class can now be combined with an ABC or an Enum without a conflict. Check two things before you delete the old code. Does somebody call `type(cls)` or `isinstance(x, PluginMeta)`? And does the order matter, because `__init_subclass__` runs **inside** `type.__new__`, that is earlier than the `__init__` of a metaclass? The next lesson takes these hooks apart."],
      c: ["key","A metaclass that only looks at finished classes can become `__init_subclass__` in a few lines, and the conflict risk is gone."], on: ["meta"], o: {"mem":{"l":"Replace it","c":["PluginMeta.__init__ with a registry","move the lines to Plugin.__init_subclass__","same registry, no metaclass"],"hl":[2]}},
      f: [["meta","mem","good","move the lines to Plugin.__init_subclass__"]], note: "def __init_subclass__(cls, **kw): super().__init_subclass__(**kw); Plugin.registry[cls.__name__] = cls", m: ["PluginMeta.__init__ with a registry","move the lines to Plugin.__init_subclass__","same registry, no metaclass"] },
    { tag: "TRADE-OFF", n: "When to use", h: "Metaclass, __init_subclass__ or class decorator?", 
      p: ["Tim Peters’ line still applies: “Metaclasses are deeper magic than 99% of users should ever worry about.” Since 3.6, **`__init_subclass__`** covers registration, validation and per-subclass configuration (with class keywords) for whole hierarchies, and **`__set_name__`** lets descriptors learn their names. **Class decorators** handle one-off transformations (`@dataclass`). Both are explicit, compose with other bases, and never cause metaclass conflicts.",
          "Reach for a metaclass only when you need: (a) a custom **`__prepare__`** namespace; (b) behaviour on the **class object** itself (operators, iteration, `isinstance` customisation); (c) control of **instantiation for a whole hierarchy** via `__call__`; or (d) to modify the class **before** `type.__new__` builds it (for example changing bases or `__slots__`). Anything else is easier to read, test and debug with the simpler hooks covered in the next lesson."],
      c: ["key","Operators on the class, `__prepare__`, control of `__call__`: metaclass. Registration and validation: `__init_subclass__`. One single class: decorator."], on: ["meta"], o: {"mem":{"l":"When to use","c":["“register every subclass”","does the class object need new abilities? no","__init_subclass__ is enough"],"hl":[2]}},
      f: [["meta","mem","good","does the class object need new abilities? no"]], note: "metaclass only for: __prepare__ | operators on the class | __call__ | changes before the class exists", m: ["“register every subclass”","does the class object need new abilities? no","__init_subclass__ is enough"] },
    { tag: "CASE", n: "Debugging", h: "Where do you look when a class behaves strangely?", 
      p: ["Metaclass bugs show up at **import time**, often far from the code you are editing, because class bodies run when the module loads. Useful tools: `type(cls)` to see which metaclass actually built a class; `cls.__mro__` vs `type(cls).__mro__` (the class MRO and the metaclass MRO are different chains); printing inside `__new__` to observe the namespace; and `inspect.getmro`. A frequent bug is forgetting `**kwargs` in `__new__`/`__init__`, which breaks every class that passes keywords.",
          "Another trap is attribute lookup on classes: `Dog.x` searches `Dog.__mro__` first, then the metaclass (`type(Dog).__mro__`). So a metaclass attribute is visible as `Dog.x` but not as `rex.x`, which surprises people who expected “class attributes” to reach instances. Data descriptors on the metaclass win over class `__dict__` entries, mirroring the instance rules from the attribute-lookup lesson one level up."],
      c: ["warn","`Cls.attr` searches the class MRO and then the metaclass. What the metaclass defines is visible on the class, never on instances."], on: ["cls"], o: {"mem":{"l":"Debugging","c":["class M(type): tag = \"meta\"","A.tag and A().tag","\"meta\", then AttributeError"],"hl":[2]}},
      f: [["cls","mem","good","A.tag and A().tag"]], note: "type(cls), type(cls).__mro__, cls.__mro__", m: ["class M(type): tag = \"meta\"","A.tag and A().tag","\"meta\", then AttributeError"] },
    { tag: "VERSION", n: "The namespace today", h: "What else lies in the namespace?", v: "Python 3.14", 
      p: ["A metaclass sees more names than you have written. Besides `__module__` and `__qualname__` there are `__firstlineno__` and `__static_attributes__` since 3.13, and `__classcell__` whenever a method uses `super()` or `__class__`. That last one is the trap: if your `__new__` builds a *new* dict from selected names and forgets it, Python raises `RuntimeError: __class__ not set defining …`. So copy the whole namespace and change only what you mean to change. Filters such as “everything without an underscore” must leave the dunder names in.",
          "Since 3.14 annotations are evaluated only when somebody asks, and this hits metaclasses that read them. `ns[\"__annotations__\"]` does not exist any more during class creation; an old ORM that looked there finds **no fields** and reports no error. The namespace holds a function in its place. `annotationlib.get_annotate_from_class_namespace(ns)` returns it, and `call_annotate_function(f, Format.FORWARDREF)` calls it without failing on names that do not exist yet. Simpler still: build the class first and then read the annotations from it."],
      c: ["warn","Copy the whole namespace, `__classcell__` included. And since 3.14 read annotations through `annotationlib`, not from `ns[\"__annotations__\"]`."], on: ["prep"], o: {"mem":{"l":"The namespace today","c":["ns.get(\"__annotations__\") in 3.14","annotations wait in a function","None: the fields are overlooked"],"hl":[2]}},
      f: [["prep","mem","good","annotations wait in a function"]], note: "f = annotationlib.get_annotate_from_class_namespace(ns)", m: ["ns.get(\"__annotations__\") in 3.14","annotations wait in a function","None: the fields are overlooked"] },
    { tag: "RECAP", n: "Recap", h: "What do you take along?", 
      p: ["A class is an object, and its metaclass is the class that built it. The class statement chooses the metaclass, asks it for a namespace, runs the body in it, and then calls it with name, bases and namespace. Each override has its place: `__prepare__` before the body, `__new__` while the class is built, `__init__` when it is there, and `__call__` each time an instance is made. Special methods on a metaclass give operators to the class itself.",
          "In an interview the best answer contains both halves: you can explain the mechanism, and you would rarely choose it. Say what you would try first, `__init_subclass__`, `__set_name__` or a decorator, and name the cases where only a metaclass helps, with Enum and ABCMeta as proof. Then mention the price: conflicts between unrelated metaclasses, errors at import time, and code that fewer colleagues dare to touch. The next lesson shows the hooks that replace most metaclasses."],
      c: ["key","Powerful and rarely needed. First `__init_subclass__` or a decorator, then a metaclass."], on: ["meta"], o: {"mem":{"l":"Recap","c":["a wish for class magic","does the class object itself need it?","mostly no: use a hook"],"hl":[2]}},
      f: [["meta","mem","good","does the class object itself need it?"]], note: "class X(Base, metaclass=M, flag=True): ...", m: ["a wish for class magic","does the class object itself need it?","mostly no: use a hook"],
      table: [["Idea","Detail"],["Metaclass","the class of a class; default type"],["type(n, b, ns)","creates a class programmatically"],["Creation order","resolve → __prepare__ → body → __new__/__init__ → __set_name__/__init_subclass__ → decorators"],["__new__ vs __init__","change the build vs inspect/register"],["__call__","controls every instantiation"],["Conflict","unrelated metaclasses need a combined subclass"],["Prefer","__init_subclass__ / decorators unless class-level behaviour is needed"],["Instance operators","from the class; operators on the class: from the metaclass"],["Python 3.14","annotations are no longer in the namespace"]] },
  ],
  code: { title: 'PYTHON', name: "plugins.py", src: `# 1. Classes are objects; type builds them
Point = type("Point", (), {"x": 0, "y": 0,
                           "__repr__": lambda s: "Point(%s, %s)" % (s.x, s.y)})
print(Point(), type(Point), type(type))

# 2. A metaclass that registers and validates subclasses
class PluginMeta(type):
    registry = {}

    @classmethod
    def __prepare__(mcls, name, bases, **kw):
        print("prepare", name)
        return {}

    def __new__(mcls, name, bases, ns, **kw):
        if bases and "run" not in ns:
            raise TypeError(name + " must define run()")
        return super().__new__(mcls, name, bases, ns, **kw)

    def __init__(cls, name, bases, ns, **kw):
        super().__init__(name, bases, ns)
        if bases:
            PluginMeta.registry[name.lower()] = cls

    def __call__(cls, *args, **kwargs):
        obj = super().__call__(*args, **kwargs)
        obj.ready = True            # post-init hook for every plugin
        return obj

class Plugin(metaclass=PluginMeta):
    pass

class Upper(Plugin):
    def run(self, text):
        return text.upper()

try:
    class Broken(Plugin):
        pass
except TypeError as e:
    print("rejected:", e)

p = PluginMeta.registry["upper"]()
print(list(PluginMeta.registry), p.run("hi"), p.ready)
print(type(Upper) is PluginMeta, Upper.registry is PluginMeta.registry)

# 3. Metaclass attributes are visible on the class, not on instances
print(hasattr(Upper, "registry"), hasattr(p, "registry"))`, out: `Point(0, 0) <class 'type'> <class 'type'>
prepare Plugin
prepare Upper
prepare Broken
rejected: Broken must define run()
['upper'] HI True
True True
True False
` },
  codes: [{ title: 'PYTHON', name: "mini_enum.py", src: `class Members(dict):
    """Namespace of the class body: refuses a name that is used twice."""
    def __setitem__(self, key, value):
        if key in self and not key.startswith("__"):
            raise TypeError(f"{key} is already defined")
        super().__setitem__(key, value)

class MiniEnumType(type):
    @classmethod
    def __prepare__(mcls, name, bases, **kw):
        return Members()

    def __new__(mcls, name, bases, ns, **kw):
        cls = super().__new__(mcls, name, bases, dict(ns), **kw)      # the whole namespace, __classcell__ too
        cls._members = {}
        for key, value in ns.items():
            if key.startswith("_") or callable(value): continue
            member = object.__new__(cls)
            member.name, member.value = key, value
            cls._members[key] = member
            setattr(cls, key, member)
        return cls

    # operators of the CLASS
    def __iter__(cls): return iter(cls._members.values())
    def __len__(cls): return len(cls._members)
    def __getitem__(cls, name): return cls._members[name]
    def __call__(cls, value):                                       # Color(2) searches instead of creating
        for member in cls:
            if member.value == value: return member
        raise ValueError(f"{value!r} is not a valid {cls.__name__}")

class MiniEnum(metaclass=MiniEnumType):
    def __repr__(self): return f"<{type(self).__name__}.{self.name}: {self.value}>"

class Color(MiniEnum):
    RED = 1
    GREEN = 2

print(len(Color), list(Color), Color["RED"], Color(2) is Color.GREEN)
print("iter on a member?", hasattr(Color.RED, "__iter__"))
for bad in (lambda: Color(7), lambda: exec("class C(MiniEnum):\\n    A = 1\\n    A = 2", globals())):
    try: bad()
    except (ValueError, TypeError) as e: print(type(e).__name__, "-", e)`, out: `2 [<Color.RED: 1>, <Color.GREEN: 2>] <Color.RED: 1> True
iter on a member? False
ValueError - 7 is not a valid Color
TypeError - A is already defined
` }, { title: 'PYTHON', name: "namespace.py", src: `import annotationlib

class Fields(type):
    def __new__(mcls, name, bases, ns, **kw):
        print(name, "- old way:", ns.get("__annotations__"))
        f = annotationlib.get_annotate_from_class_namespace(ns)
        found = annotationlib.call_annotate_function(f, annotationlib.Format.FORWARDREF) if f else {}
        cls = super().__new__(mcls, name, bases, ns, **kw)
        cls.fields = list(found)
        return cls

class Order(metaclass=Fields):
    id: int
    customer: Customer                       # does not exist yet
print("fields:", Order.fields)

class Picky(type):
    def __new__(mcls, name, bases, ns):
        keep = {k: v for k, v in ns.items() if k != "__classcell__"}     # a filter that is too strict
        return super().__new__(mcls, name, bases, keep)
try:
    class Broken(metaclass=Picky):
        def __repr__(self): return "my " + super().__repr__()
except RuntimeError as e:
    print("RuntimeError -", str(e).split(" defining")[0])`, out: `Order - old way: None
fields: ['id', 'customer']
RuntimeError - __class__ not set
` }],
  quiz: [["What is type(type)?",["object","type","metaclass"],1,"type is its own metaclass."],["Which metaclass method runs before the class body executes?",["__new__","__init__","__prepare__"],2,"__prepare__ returns the namespace the body runs in."],["Simplest tool to auto-register every subclass of Base?",["A metaclass","__init_subclass__ on Base","A module-level loop"],1,"No metaclass needed since 3.6."]],
  cheat: ["`type(x)` is the class, `type(Cls)` the metaclass. `type(name, bases, ns)` builds a class.","Order: metaclass → `__prepare__` → body → `__new__` (`__set_name__`, `__init_subclass__`) → `__init__` → decorators.","`__new__(mcls, name, bases, ns, **kw)` changes the class, `__init__(cls, …)` only looks at it.","`__call__(cls, *a, **k)` runs for every `Cls(...)`: cache, count, check afterwards.","`len(Cls)`, `for x in Cls`, `Cls[k]`: the methods must stand in the metaclass.","Conflict: `class Both(type(A), type(B)): pass`, then `class C(A, B, metaclass=Both)`.","Pass on the whole namespace: a lost `__classcell__` breaks `super()`. Annotations since 3.14: `annotationlib`.","First choice: `__init_subclass__`, `__set_name__` or a class decorator."],
}),
/* == end metaclasses == */
};
