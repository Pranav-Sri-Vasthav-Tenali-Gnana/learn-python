export default {
/* == metaclasses == */
'metaclasses': [
  ["m", "What is a metaclass?", ["A parent class","The class of a class: what is called to create class objects","A decorator","A module"], 1, "type is the default metaclass."],
  ["m", "What does `type(name, bases, ns)` do?", ["Returns a type name","Checks types","Casts objects","Creates a new class"], 3, "Three-argument form."],
  ["m", "Which runs first when a class statement executes?", ["metaclass __prepare__","metaclass __init__","class __init__","__init_subclass__"], 0, "Namespace before the body runs."],
  ["m", "Override metaclass `__new__` when you need to…", ["inspect a finished class","create instances","change what gets built (namespace, bases)","nothing"], 2, "__init__ for inspection/registration."],
  ["m", "Metaclass `__call__` controls…", ["class creation","imports","pickling","instance creation of classes using that metaclass"], 3, "Cls(...) → type(Cls).__call__."],
  ["m", "Metaclass conflict occurs when…", ["Two classes share a name","Bases have unrelated metaclasses","A class has no metaclass","Using ABCs"], 1, "Create a combined metaclass."],
  ["m", "Methods defined on a metaclass are available…", ["on instances","nowhere","on the class objects (not their instances)","on both"], 2, "list(Color) via EnumType.__iter__."],
  ["m", "Which standard library classes use metaclasses?", ["ABCMeta, EnumType","list, dict","int, str","tuple"], 0, "Also typing internals historically."],
  ["m", "What does `__prepare__` return?", ["The class","The mapping used as the class body namespace","A bool","The MRO"], 1, "A classmethod on the metaclass."],
  ["m", "Why do most metaclasses skip the base class (if not bases)?", ["Speed","Required","Pickling","The abstract root also goes through the metaclass and should not be registered/validated"], 3, "The root class goes through the metaclass as well, so it must be left out on purpose."],
  ["m", "A metaclass of 2021 collects fields with `ns.get(\"__annotations__\", {})`. What does it find on Python 3.14?", ["Nothing: annotations are evaluated later, the namespace holds only a function","The same dict as before","A dict of strings","A NameError"], 0, "Use annotationlib.get_annotate_from_class_namespace(ns), or read them from the finished class."],
  ["m", "What is `type.__bases__`?", ["()","(type,)","(object,)","None"], 2, "type inherits from object; object is an instance of type."],
  ["m", "Your metaclass builds a new dict from selected names and one class with `super()` now raises `RuntimeError: __class__ not set`. Why?", ["super() is forbidden in such classes","The metaclass needs __slots__","__init__ was not called","The entry `__classcell__` was left out of the new namespace"], 3, "__classcell__ connects methods with their class. Pass on the whole namespace."],
  ["m", "Class keyword arguments `class A(Base, flag=True)` are passed to…", ["__init__ of instances","metaclass __new__/__init__ and __init_subclass__","nothing","__call__"], 1, "They go to `__prepare__`, `__new__` and `__init__`, and from type.__new__ to `__init_subclass__`."],
  ["m", "Enum forbids reusing a member name via…", ["__slots__","a decorator","a custom __prepare__ namespace (_EnumDict)","eval"], 2, "TypeError at class creation."],
  ["m", "Attribute lookup on a class (`A.x`) checks the metaclass…", ["after the class MRO (data descriptors on the metaclass win)","first always","never","only for dunders"], 0, "Mirrors instance lookup rules one level up."],
  ["m", "Can a metaclass change a class’s bases?", ["No","Yes, in __new__ before calling type.__new__","Only in __init__","Only via __prepare__"], 1, "Possible, because bases is only an argument there, but readers will hardly expect it."],
  ["m", "`class B(metaclass=f): pass`, where `f` is an ordinary function with three parameters. What is `B`?", ["A TypeError is raised","A class whose type is f","Always an instance of type","Whatever `f(name, bases, ns)` returns"], 3, "Any callable may stand there. Python calls it and binds the result to the name."],
  ["m", "`class Dog` defines `__len__` in its body. What does `len(Dog)` do?", ["TypeError: the method is looked up on type(Dog), and type has no __len__","Calls Dog.__len__ with the class","Returns the number of attributes","Returns 0"], 0, "Operators use the type of the object. For a class that is the metaclass."],
  ["m", "Which is a justified metaclass use?", ["Registering subclasses","Adding a method","Making the class object itself iterable/subscriptable or customising isinstance","Validation of attributes"], 2, "Class-level behaviour."],
  ["o", `Point = type("Point", (), {"x": 1, "show": lambda self: "x=" + str(self.x)})
p = Point()
print(Point.__name__, p.show(), type(Point).__name__)`, ["type x=1 Point","Point x=1 Point","TypeError","Point x=1 type"], 3, "Dynamic class creation."],
  ["o", `class Meta(type):
    def __len__(cls): return 5
class Box(metaclass=Meta):
    def __len__(self): return 1
print(len(Box), len(Box()))`, ["1 1","5 1","5 5","TypeError"], 1, "The class asks its metaclass, the instance asks its class."],
  ["o", `class Meta(type):
    def __new__(mcls, name, bases, ns):
        print("creating", name)
        return super().__new__(mcls, name, bases, ns)
class A(metaclass=Meta): pass
class B(A): pass
print(type(B).__name__)`, ["creating A\nMeta","creating B\ncreating A\ntype","creating A\ncreating B\nMeta","Meta"], 2, "Metaclasses are inherited."],
  ["o", `class Upper(type):
    def __new__(mcls, name, bases, ns):
        ns = {k if k.startswith("__") else k.upper(): v for k, v in ns.items()}
        return super().__new__(mcls, name, bases, ns)
class C(metaclass=Upper):
    greeting = "hi"
print(hasattr(C, "greeting"), C.GREETING)`, ["False hi","True hi","AttributeError","False HI"], 0, "Rewriting the namespace."],
  ["o", `class Counted(type):
    def __call__(cls, *a, **k):
        cls.instances = getattr(cls, "instances", 0) + 1
        return super().__call__(*a, **k)
class W(metaclass=Counted): pass
W(); W(); W()
print(W.instances)`, ["0","3","1","AttributeError"], 1, "Every instantiation passes through __call__."],
  ["o", `class Order(type):
    @classmethod
    def __prepare__(mcls, name, bases):
        print("prepare", name)
        return {}
    def __new__(mcls, name, bases, ns):
        print("new", list(k for k in ns if not k.startswith("__")))
        return super().__new__(mcls, name, bases, ns)
class C(metaclass=Order):
    b = 1
    a = 2`, ["new ['a', 'b']\nprepare C","prepare C\nnew ['a', 'b']","TypeError","prepare C\nnew ['b', 'a']"], 3, "prepare before body; definition order kept."],
  ["o", `class M1(type): pass
class M2(type): pass
class A(metaclass=M1): pass
class B(metaclass=M2): pass
try:
    class C(A, B): pass
except TypeError:
    print("metaclass conflict")
class M12(M1, M2): pass
class D(A, B, metaclass=M12): pass
print(type(D).__name__)`, ["metaclass conflict\nM12","M12","metaclass conflict","TypeError"], 0, "Combine the metaclasses."],
  ["o", `class M(type):
    tag = "meta"
    def hello(cls): return "hello from " + cls.__name__
class A(metaclass=M): pass
print(A.tag, A.hello(), hasattr(A(), "hello"))`, ["meta hello from A True","AttributeError","meta hello from A False","None None False"], 2, "Metaclass attributes are for the class only."],
  ["o", `from enum import Enum
try:
    class Color(Enum):
        RED = 1
        RED = 2
except TypeError:
    print("duplicate member")
class C(Enum):
    A = 1
    B = 2
print(list(C), len(C), C["B"].value)`, ["[<C.A: 1>, <C.B: 2>] 2 2","duplicate member","TypeError","duplicate member\n[<C.A: 1>, <C.B: 2>] 2 2"], 3, "Enum’s metaclass at work."],
  ["o", `class Strict(type):
    def __init__(cls, name, bases, ns):
        super().__init__(name, bases, ns)
        if bases and "run" not in ns:
            raise TypeError(name + " missing run")
class Job(metaclass=Strict): pass
class Ok(Job):
    def run(self): return 1
try:
    class Bad(Job): pass
except TypeError as e:
    print(e)
print(Ok().run())`, ["1","Bad missing run\n1","Job missing run","TypeError"], 1, "Validation at class creation, root skipped."],
  ["o", `class Single(type):
    _i = {}
    def __call__(cls, *a):
        return cls._i.setdefault(cls, super().__call__(*a))
class Cfg(metaclass=Single):
    def __init__(self, v): self.v = v
a = Cfg(1); b = Cfg(2)
print(a is b, a.v)`, ["False 2","True 2","True 1","TypeError"], 2, "setdefault keeps the first instance (note: the second object is still constructed)."],
  ["o", `class Meta(type):
    @property
    def label(cls): return "meta"
class Box(metaclass=Meta):
    label = "own"
print(Box.label, Box().label)`, ["meta own","own own","meta meta","own AttributeError"], 0, "A property on the metaclass is a data descriptor and wins over the class dict. Instances never see it."],
  ["t", "Walk through exactly what happens when Python executes a class statement with a metaclass.", "(1) Determine the metaclass: explicit `metaclass=` or the most derived metaclass of the bases. (2) Call `M.__prepare__(name, bases, **kw)` to get the namespace mapping. (3) Execute the class body with that mapping as locals, collecting attributes and functions. (4) Call `M(name, bases, ns, **kw)`: `type.__call__` runs `M.__new__` (which calls `type.__new__` to build the class, invoking `__set_name__` on descriptors and the parent’s `__init_subclass__`) then `M.__init__`. (5) Apply class decorators bottom-up. (6) Bind the name. Knowing this order explains where each hook can see what."],
  ["t", "When is a metaclass genuinely the right tool?", "When behaviour must belong to the class object itself or to class creation in ways other hooks cannot provide: making classes iterable, subscriptable or comparable (Enum), customising isinstance/issubclass (ABCMeta’s __instancecheck__), providing a custom body namespace via `__prepare__` (detecting duplicates, auto-numbering, DSLs), controlling instantiation for an entire hierarchy via `__call__`, or modifying the class before it is built (bases, slots). Registration, validation, configuration and adding methods are better done with `__init_subclass__`, `__set_name__` or class decorators."],
  ["t", "Explain the metaclass conflict error and how to resolve it.", "A class’s metaclass must be a (non-strict) subclass of the metaclasses of all its bases. If base A uses MetaA and base B uses MetaB and neither metaclass inherits from the other, Python cannot pick one and raises “metaclass conflict”. It commonly occurs when combining framework classes (an ORM model with an ABC, a Qt object with a custom metaclass). Resolve by defining `class MetaAB(MetaA, MetaB): pass` (both must be cooperative, calling super) and using it explicitly, or by redesigning to avoid one of the metaclasses (e.g. replace ABC with a Protocol)."],
  ["t", "Compare metaclass __new__, __init__ and __call__.", "`__new__(mcls, name, bases, ns, **kw)` runs before the class exists and returns it: use it to change the namespace, bases or the returned object. `__init__(cls, name, bases, ns, **kw)` runs after the class is created: use it to inspect, validate or register. `__call__(cls, *args, **kwargs)` runs when instances of the class are created (Cls(...)): use it to cache instances, enforce post-init checks or count instantiations. All should delegate to super() and forward keyword arguments to stay cooperative."],
  ["t", "How do Enum and ABCMeta use metaclass features?", "EnumType (EnumMeta) uses `__prepare__` to return a special dict that records member definitions and rejects duplicates, `__new__` to convert class attributes into member instances, and defines `__iter__`, `__len__`, `__contains__`, `__getitem__` and `__call__` on the metaclass so `list(Color)`, `Color[\"RED\"]` and `Color(1)` work on the class. ABCMeta computes `__abstractmethods__` at class creation and implements `__instancecheck__`/`__subclasscheck__` plus `register()` to support virtual subclasses and structural checks via `__subclasshook__`."],
  ["t", "Why does attribute lookup on classes involve the metaclass, and what surprises does it cause?", "A class is an instance of its metaclass, so `Cls.attr` follows the same descriptor rules one level up: data descriptors on the metaclass take precedence, then the class MRO dicts, then non-data descriptors/attributes on the metaclass. Methods defined on the metaclass become bound methods of the class. Surprises: a metaclass attribute is visible as `Cls.attr` but not as `instance.attr`; a metaclass property can shadow a class attribute; and special methods looked up implicitly for classes (len(Cls), iter(Cls)) come from the metaclass, not from the class body."],
  ["t", "How can you create classes dynamically without the class statement, and when is it useful?", "Use `type(name, bases, ns)` for simple cases, `types.new_class(name, bases, kwds, exec_body)` to respect metaclasses and `__prepare__`, or higher-level factories: `collections.namedtuple`, `dataclasses.make_dataclass`, `enum.Enum(\"Name\", \"A B\")`, `typing.NamedTuple`. Useful for generating model classes from schemas (database tables, JSON Schema, protobuf), parametrised test classes, exception classes per error code, or adapters per API version. Set `__module__` and `__qualname__` so pickling, logging and documentation work."],
  ["t", "A colleague uses a metaclass only to register plugins. How do you replace it, and what do you check?", "Move the registration into `__init_subclass__(cls, **kw)` of the plugin base: `cls` is the new subclass, class keywords arrive as parameters, and the base itself is not registered, so the guard `if bases` disappears. Call `super().__init_subclass__(**kw)`. Check whether anybody uses the metaclass by name (`isinstance(x, PluginMeta)`), whether it also defines `__call__`, `__prepare__` or operators, and whether the order matters: the new hook runs inside type.__new__, before a metaclass `__init__`. The gain is that plugins can be combined with ABCs and Enums without a metaclass conflict."],
  ["t", "How would you debug a problem caused by a third-party metaclass?", "Check `type(cls)` and `type(cls).__mro__` to see which metaclass built the class; print or log in a subclass metaclass’s `__new__`/`__init__` to observe the namespace and kwargs; inspect `cls.__dict__` for injected attributes; check the order of `__init_subclass__` and decorators; and read the library source for its metaclass hooks. Common culprits: missing `**kwargs` forwarding, metaclass conflicts, attributes moved or renamed by the metaclass (ORMs move fields into `_meta`), and import-time side effects."],
  ["t", "Explain __prepare__ with a practical use case.", "`__prepare__(name, bases, **kw)` is a classmethod on the metaclass returning the mapping in which the class body executes. Custom mappings can observe every assignment: reject duplicate method names (catching accidental redefinitions), record definition order with extra metadata, auto-number bare names (like Enum’s `auto()`), or inject helper names available in the body (DSL keywords). The mapping must support item assignment and lookup; `type.__new__` copies it into a real dict for the class."],
  ["c", "Interface-enforcing metaclass", "Write metaclass `Interface` so that any class using it (except the root, which declares `required = (...)` names) must define every name listed in its root’s `required` tuple; otherwise raise `TypeError` naming the missing methods at class definition. Also register implementations in `Interface.implementations[name] = cls`.", `class Interface(type):
    implementations = {}

class Storage(metaclass=Interface):
    required = ("get", "put")

class Mem(Storage):
    def get(self, k): return 1
    def put(self, k, v): pass`, `try:
    class Broken(Storage):
        def get(self, k): pass
    raise AssertionError("missing put must fail")
except TypeError as e:
    assert "put" in str(e)
assert Interface.implementations.get("Mem") is Mem and "Storage" not in Interface.implementations
class Disk(Storage):
    def get(self, k): pass
    def put(self, k, v): pass
assert "Disk" in Interface.implementations`, `class Interface(type):
    implementations = {}
    def __new__(mcls, name, bases, ns, **kw):
        cls = super().__new__(mcls, name, bases, ns, **kw)
        if bases:
            required = getattr(cls, "required", ())
            missing = [m for m in required if not callable(getattr(cls, m, None))]
            if missing:
                raise TypeError(f"{name} must define: {', '.join(missing)}")
            Interface.implementations[name] = cls
        return cls

class Storage(metaclass=Interface):
    required = ("get", "put")

class Mem(Storage):
    def get(self, k): return 1
    def put(self, k, v): pass`],
  ["c", "No-duplicates namespace", "Write metaclass `NoDupes` whose `__prepare__` returns a dict subclass that raises `TypeError(\"duplicate definition: name\")` when a non-dunder name is assigned twice in a class body.", `class NoDupes(type):
    pass`, `class Ok(metaclass=NoDupes):
    def a(self): return 1
    def b(self): return 2
assert Ok().b() == 2
try:
    class Bad(metaclass=NoDupes):
        def run(self): return 1
        def run(self): return 2
    raise AssertionError("duplicate must fail")
except TypeError as e:
    assert "run" in str(e)`, `class _Ns(dict):
    def __setitem__(self, key, value):
        if key in self and not (key.startswith("__") and key.endswith("__")):
            raise TypeError("duplicate definition: " + key)
        super().__setitem__(key, value)

class NoDupes(type):
    @classmethod
    def __prepare__(mcls, name, bases, **kw):
        return _Ns()
    def __new__(mcls, name, bases, ns, **kw):
        return super().__new__(mcls, name, bases, dict(ns), **kw)`],
  ["c", "Classes from a schema", "Write `make_model(name, fields)` where fields maps attribute name → type. Return a new class (built with `type`) whose `__init__(**kwargs)` requires exactly those fields, converts each value with its type, and whose `__repr__` is `Name(a=1, b=\"x\")` style (values shown with repr). Set `__module__` to `\"models\"`.", `def make_model(name, fields):
    return type(name, (), {})`, `User = make_model("User", {"id": int, "name": str})
u = User(id="7", name="ada")
assert u.id == 7 and repr(u) == "User(id=7, name='ada')" and User.__name__ == "User" and User.__module__ == "models"
for bad in (dict(id=1), dict(id=1, name="a", age=3)):
    try:
        User(**bad); raise AssertionError
    except TypeError:
        pass`, `def make_model(name, fields):
    def __init__(self, **kwargs):
        if set(kwargs) != set(fields):
            raise TypeError(f"{name} expects fields {sorted(fields)}, got {sorted(kwargs)}")
        for key, kind in fields.items():
            setattr(self, key, kind(kwargs[key]))
    def __repr__(self):
        inner = ", ".join(f"{k}={getattr(self, k)!r}" for k in fields)
        return f"{name}({inner})"
    return type(name, (), {"__init__": __init__, "__repr__": __repr__, "__module__": "models", "_fields": dict(fields)})`],
],
/* == end metaclasses == */
/* == init-subclass == */
'init-subclass': [
  ["m", "Your `__init_subclass__` looks at `cls.__init__` of a `@dataclass` subclass. What does it see?", ["The `__init__` that @dataclass generated","An inherited `__init__`, because the decorator has not run yet","None","An AttributeError"], 1, "Class decorators run after the hook, so nothing generated is there yet."],
  ["m", "Is `__init_subclass__` called for the base class itself?", ["Yes","Only with metaclass","Only once","No"], 3, "Only for subclasses."],
  ["m", "What kind of method is `__init_subclass__`?", ["Implicit classmethod receiving the new subclass","Instance method","Staticmethod","Property"], 0, "You write no @classmethod, Python converts the function while the class is built."],
  ["m", "How are class keyword arguments delivered?", ["As class attributes","Ignored","As keyword arguments to __init_subclass__","To __init__"], 2, "class X(Base, flag=True)."],
  ["m", "Why call `super().__init_subclass__(**kw)`?", ["Required syntax","Speed","Pickling","So other bases in a multiple-inheritance chain also run their hooks"], 3, "A hook that does not call super() ends the chain without an error message."],
  ["m", "What does `__set_name__(owner, name)` receive?", ["The instance","The owning class and the attribute name","The value","The module"], 1, "Called during class creation."],
  ["m", "Order during class creation?", ["__init_subclass__ then __set_name__","decorators first","__set_name__ on descriptors, then parent __init_subclass__, then decorators","random"], 2, "Names first, so that the parent hook can already rely on them."],
  ["m", "What does `__class_getitem__` support?", ["Cls[x] subscription on the class (generics)","Instance indexing","Slicing","Iteration"], 0, "list[int] and your own Generic classes work through it."],
  ["m", "Does `__init_subclass__` run for grandchildren?", ["No","Yes, for every descendant (unless an intermediate class overrides without super)","Only once","Only with metaclass"], 1, "Every subclass definition."],
  ["m", "Validation in `__init_subclass__` fails…", ["at instantiation","never","at call time","at import/definition time"], 3, "Earlier than abstractmethod."],
  ["m", "`plugins/csv.py` defines `class Csv(Plugin)`, but `Plugin.registry` has no entry. What is the most likely reason?", ["Nobody has imported the module","The class has no instance yet","__init_subclass__ needs a metaclass","The registry must be a list"], 0, "The hook runs when the class statement runs, and that happens at import."],
  ["m", "`cls.count += 1` inside __init_subclass__ where count is inherited…", ["updates the base","raises","creates an attribute on the subclass","is ignored"], 2, "Reads inherited, writes on cls."],
  ["m", "Which hook replaced most metaclass-based registries?", ["__new__","__del__","__getattr__","__init_subclass__ (PEP 487)"], 3, "PEP 487 came with Python 3.6, together with __set_name__."],
  ["m", "If a subclass passes an unexpected class keyword…", ["ignored","TypeError from object.__init_subclass__","stored","warning"], 1, "The leftover keyword reaches object.__init_subclass__, which takes none. Typos show up at import."],
  ["m", "`@dataclass(slots=True) class A(Base)`: how often does `Base.__init_subclass__` run?", ["Never","Once","Twice: the decorator builds a second class with `__slots__`","Once per instance"], 2, "Slots can only be set while a class is built, so the class is copied. Register under a key."],
  ["m", "To give each sub-hierarchy its own registry you can…", ["create cls.registry = {} for direct children in the hook","share one dict","use globals","not possible"], 0, "Test `Node in cls.__bases__` in the hook to recognise the direct children."],
  ["m", "Is __set_name__ called when assigning a descriptor after class creation?", ["Yes","No: call it manually","Only for properties","Only with slots"], 1, "Only during type.__new__."],
  ["m", "Which built-in uses __set_name__?", ["property","staticmethod","list","functools.cached_property"], 3, "Learns its attribute name."],
  ["m", "A metaclass `__getitem__` vs `__class_getitem__`: which wins for Cls[x]?", ["The metaclass __getitem__","__class_getitem__","Neither","Random"], 0, "Enum uses metaclass __getitem__."],
  ["m", "A base class in the middle, `class HttpPlugin(Plugin)`, must not be registered. Which solution is not inherited by its children?", ["`abstract = True` as a class attribute","Deleting it from the registry later","A class keyword: `class HttpPlugin(Plugin, abstract=True)`","Naming it with an underscore"], 2, "A keyword belongs to one class statement. An attribute would also be True for every child."],
  ["o", `class Plugin:
    registry = {}
    def __init_subclass__(cls, **kw):
        super().__init_subclass__(**kw)
        Plugin.registry[cls.__name__] = cls
class A(Plugin): pass
class B(A): pass
print(sorted(Plugin.registry))`, ["['A']","['A', 'B', 'Plugin']","[]","['A', 'B']"], 3, "Descendants register; base does not."],
  ["o", `class Ser:
    def __init_subclass__(cls, /, fmt, **kw):
        super().__init_subclass__(**kw)
        cls.fmt = fmt
class Json(Ser, fmt="json"): pass
try:
    class Bad(Ser): pass
except TypeError:
    print("fmt required")
print(Json.fmt)`, ["json","fmt required\njson","fmt required","TypeError"], 1, "Required class keyword."],
  ["o", `class Field:
    def __set_name__(self, owner, name):
        print("set_name", name)
class Base:
    def __init_subclass__(cls, **kw):
        print("init_subclass", cls.__name__)
def deco(cls):
    print("decorator", cls.__name__)
    return cls
@deco
class M(Base):
    f = Field()`, ["init_subclass M\nset_name f\ndecorator M","decorator M\nset_name f\ninit_subclass M","set_name f\ninit_subclass M\ndecorator M","set_name f\ndecorator M"], 2, "Names of descriptors, then the hook of the parent, then the decorator above the class."],
  ["o", `class Base:
    def __init_subclass__(cls, **kw):
        super().__init_subclass__(**kw)
        if "save" in vars(cls):
            raise TypeError(cls.__name__ + ": override _save")
    def save(self): return self._save()
    def _save(self): return "saved"
class Ok(Base):
    def _save(self): return "custom"
try:
    class Bad(Base):
        def save(self): return "x"
except TypeError as e:
    print(e)
print(Ok().save())`, ["Bad: override _save\ncustom","custom","Bad: override _save","saved"], 0, "A lightweight final method."],
  ["o", `class A:
    def __init_subclass__(cls, **kw):
        print("A hook", cls.__name__)
        super().__init_subclass__(**kw)
class B:
    def __init_subclass__(cls, **kw):
        print("B hook", cls.__name__)
        super().__init_subclass__(**kw)
class C(A, B): pass`, ["A hook C","A hook C\nB hook C","B hook C\nA hook C","Nothing is printed"], 1, "Cooperative hooks run along the MRO."],
  ["o", `class A:
    def __init_subclass__(cls, **kw):
        print("A hook", cls.__name__)
class B:
    def __init_subclass__(cls, **kw):
        print("B hook", cls.__name__)
class C(A, B): pass`, ["A hook C\nB hook C","B hook C","Nothing is printed","A hook C"], 3, "Without super(), the hook of B never runs."],
  ["o", `class Vec:
    def __class_getitem__(cls, n):
        return type(f"Vec{n}", (cls,), {"dim": n})
V3 = Vec[3]
print(V3.__name__, V3.dim, issubclass(V3, Vec))`, ["Vec3 3 True","Vec 3 True","TypeError","Vec3 3 False"], 0, "The subscript on the class builds a subclass with a fixed dimension."],
  ["o", `class Counted:
    count = 0
    def __init_subclass__(cls, **kw):
        super().__init_subclass__(**kw)
        cls.count = 0
    def __init__(self):
        type(self).count += 1
class X(Counted): pass
class Y(Counted): pass
X(); X(); Y()
print(Counted.count, X.count, Y.count)`, ["3 2 1","0 3 3","0 2 1","AttributeError"], 2, "Per-subclass counters."],
  ["o", `class Model:
    def __init_subclass__(cls, table=None, **kw):
        super().__init_subclass__(**kw)
        cls.table = table or cls.__name__.lower() + "s"
class User(Model): pass
class Person(Model, table="people"): pass
print(User.table, Person.table)`, ["user people","users persons","None people","users people"], 3, "Defaults from the class name."],
  ["o", `from dataclasses import dataclass
seen = []
class Base:
    def __init_subclass__(cls, **kw):
        super().__init_subclass__(**kw)
        seen.append(cls)
@dataclass
class A(Base):
    x: int
@dataclass(slots=True)
class B(Base):
    x: int
print(len(seen), seen[0] is A, seen[1] is B, seen[2] is B)`, ["2 True True True","3 True False True","3 True True False","4 True False True"], 1, "With slots=True a second class is built. The name B belongs to the second one."],
  ["o", `class Desc:
    def __set_name__(self, owner, name): self.name = name
    def __get__(self, obj, t=None): return self.name
class C: pass
d = Desc()
C.late = d
try:
    print(C().late)
except AttributeError:
    print("no name")
d.__set_name__(C, "late")
print(C().late)`, ["late\nlate","no name\nno name","no name\nlate","TypeError"], 2, "__set_name__ not called automatically after creation."],
  ["o", `class Handler:
    handlers = {}
    def __init_subclass__(cls, /, event, **kw):
        super().__init_subclass__(**kw)
        Handler.handlers.setdefault(event, []).append(cls.__name__)
class Email(Handler, event="signup"): pass
class Welcome(Handler, event="signup"): pass
class Audit(Handler, event="login"): pass
print(Handler.handlers)`, ["{'signup': ['Email', 'Welcome'], 'login': ['Audit']}","{'signup': ['Welcome'], 'login': ['Audit']}","{}","TypeError"], 0, "Grouped registration."],
  ["t", "Explain __init_subclass__ and give three practical uses.", "`__init_subclass__(cls, **kwargs)` is an implicit classmethod defined on a base class that Python calls whenever a subclass is created, with `cls` set to the new subclass and keyword arguments from the class statement. It replaces most metaclass uses since 3.6 and composes through super(). Uses: (1) registries of plugins/handlers keyed by name or class keyword; (2) validation of subclass contracts at import time (required attributes or methods, forbidden overrides); (3) per-subclass configuration from class keywords (`class JsonExporter(Exporter, format=\"json\")`), including computing derived class attributes (table names, field maps)."],
  ["t", "What is __set_name__ and why was it added?", "When a class is created, `type.__new__` calls `value.__set_name__(owner, name)` for every object in the class namespace that defines it. Descriptors can thus learn the attribute name they were assigned to and their owner class, removing the old duplication `age = Positive(\"age\")` and enabling better error messages and storage keys. It runs before `__init_subclass__`, only during class creation (not for later setattr), and powers cached_property, dataclass-like field descriptors and ORM fields."],
  ["t", "Compare __init_subclass__ with metaclasses and class decorators.", "`__init_subclass__` runs for every subclass of a base, receives class keywords, composes via super with mixins, and never causes metaclass conflicts: ideal for hierarchy-wide registration and validation. Class decorators apply explicitly to one class at a time and can replace or transform it; not inherited. Metaclasses can do everything (custom namespaces, class-level operators, instantiation control) but compose poorly and add complexity. Order: `__set_name__`, then `__init_subclass__` (inside type.__new__), then decorators after the class exists."],
  ["t", "What pitfalls exist with __init_subclass__ in multiple inheritance?", "If any class in the MRO defines `__init_subclass__` without calling `super().__init_subclass__(**kwargs)`, hooks of classes later in the MRO never run. Keyword arguments must be consumed by the class that understands them and the rest forwarded; leftover keywords reaching `object.__init_subclass__` raise TypeError. Also watch shared mutable state on the base (one registry for every branch) and attribute writes that create subclass attributes instead of updating the base."],
  ["t", "How does implicit registration interact with imports, and how do you make discovery reliable?", "A subclass registers itself only when its module is imported, because the class statement must execute. If nothing imports `plugins/csv.py`, the CSV exporter silently does not exist. Reliability options: an explicit import list (`from . import csv, json` in the package __init__), importing all modules in a package with `pkgutil.iter_modules` and `importlib.import_module`, or entry points declared by installed packages (`importlib.metadata.entry_points`). Log which plugins were registered at start-up and fail fast on duplicates or missing required plugins."],
  ["t", "How do you write a mini-ORM with __init_subclass__ and __set_name__?", "Fields are descriptors with `__set_name__` storing their name and validation in `__set__`. The Model base’s `__init_subclass__` collects fields from the class and its bases (walking the MRO) into `cls._fields`, reads a `table=` keyword (default derived from the class name) and registers the model. `__init__(**values)` checks keys against `_fields` and assigns through the descriptors; `to_row()`/`from_row()` convert in field order. This mirrors how Django, SQLAlchemy and Pydantic structure models, without a metaclass."],
  ["t", "What is __class_getitem__ for, and how does it differ from __getitem__?", "`Cls[x]` on a class object calls `type(Cls).__getitem__` if the metaclass defines it, otherwise `Cls.__class_getitem__(x)` (an implicit classmethod). It exists to support generic aliases (`list[int]`, `MyGeneric[T]`) returning `types.GenericAlias`-like objects for type hints. `__getitem__` defined in the class body handles `instance[x]`. Using `__class_getitem__` for runtime behaviour (creating specialised classes) works but surprises readers and type checkers; prefer explicit factories."],
  ["t", "How would you prevent subclasses from overriding a method?", "At runtime: check in `__init_subclass__` whether the subclass’s own namespace (`vars(cls)`) defines the protected name and raise TypeError at definition time. Statically: decorate with `typing.final` (`@final def save(self)`), which type checkers enforce but the runtime ignores. Often the better design is the template method: make the public method non-overridable by convention and provide a protected hook (`_save`) for customisation."],
  ["t", "Why might a framework use class keywords instead of class attributes for configuration?", "Class keywords (`class JsonExporter(Exporter, format=\"json\")`) are delivered to `__init_subclass__` as real parameters: they can be required (missing → TypeError at definition), validated, and misspellings are rejected because unknown keywords reach `object.__init_subclass__`. Class attributes can be forgotten, misspelled silently (`fromat = \"json\"`), or inherited unintentionally from a parent. Keywords also make configuration visually distinct from regular attributes."],
  ["t", "Describe how dataclasses interact with __init_subclass__ hooks.", "A `@dataclass` decorator runs after the class is created, so a base class’s `__init_subclass__` sees the subclass before dataclass adds `__init__`, `__repr__` and field metadata (`__dataclass_fields__`). Hooks relying on those generated attributes will not find them. Options: make the hook lazy (validate on first use), apply the dataclass transformation inside the hook itself (call `dataclasses.dataclass(cls)` there, as some libraries do, though it may return a new class with slots=True), or use `typing.dataclass_transform` (PEP 681) to tell type checkers that your base behaves like a dataclass."],
  ["c", "Command registry with aliases", "Write base `Command` whose subclasses register via `class Hello(Command, name=\"hello\", aliases=(\"hi\",))`. `Command.get(name)` returns the class by name or alias; duplicate names/aliases raise `TypeError` at definition; subclasses must define `run(self, *args)` (TypeError otherwise).", `class Command:
    @classmethod
    def get(cls, name):
        return None`, `class Hello(Command, name="hello", aliases=("hi", "hey")):
    def run(self, who): return "hello " + who
assert Command.get("hi") is Hello and Command.get("hello")().run("ada") == "hello ada"
try:
    class Dup(Command, name="hey"):
        def run(self): pass
    raise AssertionError("duplicate")
except TypeError:
    pass
try:
    class NoRun(Command, name="norun"): pass
    raise AssertionError("missing run")
except TypeError:
    pass
try:
    Command.get("nope"); raise AssertionError
except KeyError:
    pass`, `class Command:
    _registry = {}
    def __init_subclass__(cls, /, name, aliases=(), **kw):
        super().__init_subclass__(**kw)
        if not callable(getattr(cls, "run", None)):
            raise TypeError(cls.__name__ + " must define run()")
        keys = (name, *aliases)
        clash = [k for k in keys if k in Command._registry]
        if clash:
            raise TypeError("duplicate command names: " + ", ".join(clash))
        for k in keys:
            Command._registry[k] = cls
    @classmethod
    def get(cls, name):
        return Command._registry[name]`],
  ["c", "Mini ORM fields", "Write descriptor `Field(kind, default=None)` using `__set_name__`, converting values with `kind` on set, and base `Model` whose `__init_subclass__` collects fields (including inherited ones, in definition order) into `cls._fields`. `Model(**kw)` must reject unknown keys (TypeError) and `to_dict()` returns fields in order with defaults applied.", `class Field:
    def __init__(self, kind, default=None):
        self.kind, self.default = kind, default

class Model:
    def __init__(self, **kw):
        self.__dict__.update(kw)`, `class Base(Model):
    id = Field(int)
class User(Base):
    name = Field(str, "anon")
    age = Field(int, 0)
u = User(id="5", age="30")
assert u.to_dict() == {"id": 5, "name": "anon", "age": 30} and list(User._fields) == ["id", "name", "age"]
try:
    User(colour="red"); raise AssertionError
except TypeError:
    pass`, `class Field:
    def __init__(self, kind, default=None):
        self.kind, self.default = kind, default
    def __set_name__(self, owner, name):
        self.name = name
    def __get__(self, obj, objtype=None):
        if obj is None:
            return self
        return obj.__dict__.get(self.name, self.default)
    def __set__(self, obj, value):
        obj.__dict__[self.name] = self.kind(value)

class Model:
    _fields = {}
    def __init_subclass__(cls, **kw):
        super().__init_subclass__(**kw)
        fields = {}
        for klass in reversed(cls.__mro__):
            for k, v in vars(klass).items():
                if isinstance(v, Field):
                    fields[k] = v
        cls._fields = fields
    def __init__(self, **kw):
        unknown = set(kw) - set(self._fields)
        if unknown:
            raise TypeError("unknown fields: " + ", ".join(sorted(unknown)))
        for k, v in kw.items():
            setattr(self, k, v)
    def to_dict(self):
        return {k: getattr(self, k) for k in self._fields}`],
  ["c", "Per-branch registries", "Write `Node` so each **direct** subclass of Node (a “kind”, e.g. `Shape`) gets its own `registry` dict, and every deeper subclass registers itself (by lower-cased class name) in its kind’s registry only.", `class Node:
    registry = {}
    def __init_subclass__(cls, **kw):
        super().__init_subclass__(**kw)
        cls.registry[cls.__name__.lower()] = cls`, `class Shape(Node): pass
class Circle(Shape): pass
class Square(Shape): pass
class Event(Node): pass
class Click(Event): pass
assert Shape.registry == {"circle": Circle, "square": Square}
assert Event.registry == {"click": Click}
assert "shape" not in Shape.registry and Circle.registry is Shape.registry`, `class Node:
    def __init_subclass__(cls, **kw):
        super().__init_subclass__(**kw)
        if Node in cls.__bases__:
            cls.registry = {}
        else:
            cls.registry[cls.__name__.lower()] = cls`],
],
/* == end init-subclass == */
/* == introspection == */
'introspection': [
  ["m", "What does `vars(obj)` return?", ["All attributes including inherited","obj.__dict__ (own attributes)","Methods only","A sorted list"], 1, "TypeError for objects without __dict__."],
  ["m", "What does `dir(obj)` return?", ["obj.__dict__","Only methods","Only public names","A sorted list of names including inherited ones (customisable by __dir__)"], 3, "For exploration, not contracts."],
  ["m", "`getattr(obj, \"x\", default)` returns default when…", ["AttributeError is raised","x is None","x is private","always"], 0, "Other exceptions propagate."],
  ["m", "What does `inspect.signature(fn).bind(*a, **k)` do?", ["Calls fn","Returns source","Maps arguments to parameters like a real call, raising TypeError if invalid","Caches"], 2, "apply_defaults() fills defaults."],
  ["m", "Which Parameter kinds exist?", ["POSITIONAL, KEYWORD","ARG, KWARG","REQUIRED, OPTIONAL","POSITIONAL_ONLY, POSITIONAL_OR_KEYWORD, VAR_POSITIONAL, KEYWORD_ONLY, VAR_KEYWORD"], 3, "Matches Python’s syntax."],
  ["m", "`inspect.getsource(fn)` fails when…", ["fn has a docstring","the source text is not available (made by `exec`, written in C)","fn is longer than a screen","fn is decorated with functools.wraps"], 1, "It reads the text from the file of the module. Without a file there is nothing to read."],
  ["m", "Why is `inspect.stack()` expensive?", ["It forks","It locks the GIL","It builds frame info for every frame and may read source files","It is not"], 2, "It walks the whole stack, so keep it out of code that runs often."],
  ["m", "What happens in `def f(): x = 0; exec(\"x = 1\"); return x`?", ["It returns 0","It returns 1","NameError","SyntaxError"], 0, "exec without a namespace writes into a snapshot of the locals, which is thrown away."],
  ["m", "What does `warnings.warn(msg, DeprecationWarning, stacklevel=2)` do?", ["Logs twice","Attributes the warning to the caller’s line","Raises","Silences"], 1, "Points users at their code."],
  ["m", "Is `eval(s, {\"__builtins__\": {}})` safe for untrusted input?", ["Yes","Only for numbers","Only in 3.12","No: attribute walks can reach dangerous objects"], 3, "An attribute walk such as ().__class__.__base__.__subclasses__() leads out of it."],
  ["m", "What does `ast.literal_eval` allow?", ["Only Python literals (strings, numbers, tuples, lists, dicts, sets, booleans, None)","Any expression","Function calls","Imports"], 0, "It parses the text and accepts literals only, so nothing is ever called."],
  ["m", "How do you call a method chosen by a string safely?", ["eval","exec","getattr with a prefix/whitelist (e.g. \"on_\" + name) and a default","globals()[name]"], 2, "Never call arbitrary names from input."],
  ["m", "`typing.get_type_hints(fn)` vs `fn.__annotations__`?", ["Same","annotations are resolved","get_type_hints only for classes","get_type_hints resolves string annotations and forward references"], 3, "Postponed evaluation."],
  ["m", "What does `inspect.getmembers(obj, inspect.ismethod)` return?", ["Names only","Sorted (name, value) pairs of bound methods","A dict","Source"], 1, "The predicate filters the values, here only methods that are bound to an instance."],
  ["m", "A debugger wants to show that `user.orders` is a property, without running it. What does it use?", ["getattr(user, \"orders\")","hasattr(user, \"orders\")","inspect.getattr_static(user, \"orders\")","user.__dict__[\"orders\"]"], 2, "getattr and hasattr run the property. The instance dict does not contain it, since it lives in the class."],
  ["m", "Signature-based dependency injection (pytest fixtures) relies on…", ["reading parameter names via inspect.signature","type()","eval","globals"], 0, "Names drive injection."],
  ["m", "Main cost of heavy reflection in application code?", ["None","Harder to read, grep, type-check and refactor","Memory only","Slower imports only"], 1, "Hidden calls escape the search, the type checker and the next reader."],
  ["m", "On Python 3.14, `User` was imported only under `if TYPE_CHECKING`. What does `handler.__annotations__` do for `def handler(user: User)`?", ["It returns {'user': 'User'}","It returns an empty dict","The module cannot be imported","It raises a NameError, because the annotation is evaluated now"], 3, "Evaluation is deferred until somebody asks. annotationlib with Format.FORWARDREF copes with the missing name."],
  ["m", "How can you list the parameters a function needs (excluding defaults)?", ["Parameters in inspect.signature(fn) whose default is Parameter.empty and kind is not VAR_*","fn.__defaults__","fn.__code__.co_argcount only","dir(fn)"], 0, "Signature introspection."],
  ["m", "What does `inspect.unwrap(fn)` follow?", ["__func__","__self__","the __wrapped__ chain","__code__"], 2, "Set by functools.wraps."],
  ["o", `class Bot:
    def on_greet(self, who): return "hi " + who
    def on_unknown(self, *a): return "?"
    def dispatch(self, kind, *a):
        return getattr(self, "on_" + kind, self.on_unknown)(*a)
b = Bot()
print(b.dispatch("greet", "ada"), b.dispatch("delete_all"))`, ["hi ada AttributeError","? ?","TypeError","hi ada ?"], 3, "Prefixed dispatch with a default."],
  ["o", `class P:
    k = 1
    def __init__(self): self.x = 2
    def m(self): pass
p = P()
print(vars(p), "m" in dir(p), "k" in vars(p), "k" in dir(p))`, ["{'x': 2, 'k': 1} True True True","{'x': 2} True False True","{'x': 2} False False False","TypeError"], 1, "vars is own dict; dir includes class names."],
  ["o", `import inspect
def f(a, b=2, *args, c, d=4, **kw): pass
print([(p.name, p.kind.name) for p in inspect.signature(f).parameters.values()][:3])`, ["[('a', 'POSITIONAL_ONLY'), ('b', 'KEYWORD_ONLY'), ('args', 'VAR_POSITIONAL')]","['a', 'b', 'args']","[('a', 'POSITIONAL_OR_KEYWORD'), ('b', 'POSITIONAL_OR_KEYWORD'), ('args', 'VAR_POSITIONAL')]","TypeError"], 2, "Parameters without * or / accept both forms, and *args is VAR_POSITIONAL."],
  ["o", `import inspect
def transfer(src, dst, /, amount, *, currency="INR"): pass
b = inspect.signature(transfer).bind("a", "b", 10)
b.apply_defaults()
print(dict(b.arguments))
try:
    inspect.signature(transfer).bind("a", dst="b", amount=1)
except TypeError:
    print("TypeError")`, ["{'src': 'a', 'dst': 'b', 'amount': 10, 'currency': 'INR'}\nTypeError","{'src': 'a', 'dst': 'b', 'amount': 10}\nTypeError","{'src': 'a', 'dst': 'b', 'amount': 10, 'currency': 'INR'}","TypeError"], 0, "Binding follows real rules."],
  ["o", `import ast
print(ast.literal_eval("[1, 2, {'a': (3, None)}]"))
try:
    ast.literal_eval("__import__('os')")
except ValueError:
    print("rejected")`, ["rejected","[1, 2, {'a': (3, None)}]\nrejected","[1, 2, {'a': (3, None)}]","NameError"], 1, "A call is no literal, so literal_eval refuses it with a ValueError."],
  ["o", `x = 10
print(eval("x * 2"), eval("x * 2", {"x": 3}), eval("y", {}, {"y": 5}))`, ["20 20 5","6 6 5","NameError","20 6 5"], 3, "eval with explicit namespaces."],
  ["o", `source = "def helper(): return 21\\ndef double(): return helper() * 2"
loc = {}
exec(source, {}, loc)
try:
    print(loc["double"]())
except NameError:
    print("NameError")
ns = {}
exec(source, ns)
print(ns["double"]())`, ["NameError\n42","42\n42","NameError\nNameError","21\n42"], 0, "With two dicts the functions land in the locals, but search each other in the globals."],
  ["o", `from dataclasses import make_dataclass
Pt = make_dataclass("Pt", [("x", int), ("y", int, 0)], frozen=True)
print(Pt(1), Pt(1) == Pt(1, 0), hash(Pt(1)) == hash(Pt(1, 0)))`, ["Pt(1) True True","Pt(x=1, y=0) True False","Pt(x=1, y=0) True True","TypeError"], 2, "A frozen dataclass from data compares and hashes by its fields, like a written one."],
  ["o", `import inspect
def caller_name():
    return inspect.stack()[1].function
def outer():
    return caller_name()
print(outer())`, ["caller_name","<module>","None","outer"], 3, "Frame 1 is the caller."],
  ["o", `import inspect, functools
def deco(fn):
    @functools.wraps(fn)
    def w(*a, **k): return fn(*a, **k)
    return w
@deco
@deco
def target(x: int) -> int: return x
print(inspect.unwrap(target) is target, inspect.unwrap(target).__name__, inspect.signature(target))`, ["True target (x: int) -> int","False target (x: int) -> int","False w (*a, **k)","TypeError"], 1, "Unwrap follows __wrapped__."],
  ["o", `import inspect
class A:
    def a(self): pass
    @staticmethod
    def s(): pass
    @classmethod
    def c(cls): pass
names = [n for n, _ in inspect.getmembers(A(), inspect.ismethod)]
print(names)`, ["['a', 'c', 's']","['a']","['a', 'c']","['s']"], 2, "Static methods are plain functions."],
  ["o", `import inspect
class U:
    calls = 0
    @property
    def orders(self):
        U.calls += 1
        return []
u = U()
hasattr(u, "orders")
inspect.getattr_static(u, "orders")
getattr(u, "orders")
print(U.calls)`, ["2","0","1","3"], 0, "hasattr and getattr run the property, the static look does not."],
  ["t", "Compare type(), isinstance(), vars(), dir() and getattr().", "`type(x)` gives the exact class (use for exact-type checks or diagnostics); `isinstance(x, C)` respects inheritance and ABC virtual subclasses (use for type checks). `vars(x)` returns the instance’s own `__dict__` (fails for slot-only objects); `dir(x)` returns a sorted list of names including inherited and metaclass attributes, meant for interactive exploration and customisable by `__dir__`. `getattr(x, name, default)` performs real attribute access by name (descriptors, properties, __getattr__), returning the default on AttributeError. Knowing the differences avoids bugs like checking `\"method\" in vars(obj)` (False) or relying on dir() output as an API."],
  ["t", "How do frameworks use inspect.signature, and what are the pitfalls?", "pytest reads test function parameter names to inject fixtures; FastAPI reads parameters and annotations to parse request bodies, query parameters and dependencies; Click/Typer build CLI options; dependency-injection containers resolve constructor parameters; decorators use `bind` to validate or log arguments by name. Pitfalls: decorators without functools.wraps hide the real signature; renaming a parameter changes behaviour; `from __future__ import annotations` makes annotations strings (use get_type_hints); signature introspection of C functions may fail; and heavy introspection at call time is slow (compute signatures once)."],
  ["t", "Why is eval/exec on user input dangerous, and what are safe alternatives?", "`eval` and `exec` run arbitrary Python with the process’s permissions: file access, network, subprocesses, reading secrets. Restricting globals (`{\"__builtins__\": {}}`) is not a sandbox because object attribute traversal (`().__class__.__base__.__subclasses__()`) reaches powerful objects from any literal; CPython offers no safe in-process sandbox. Alternatives: `json.loads`/`tomllib`/`ast.literal_eval` for data, parsing with `ast.parse` and evaluating a whitelisted subset of node types for formulas, dispatch dictionaries for commands, and OS-level isolation (separate process, container, WebAssembly) if untrusted code must run."],
  ["t", "When is exec legitimately used in Python libraries?", "Code generation where the library controls the source: dataclasses and attrs generate `__init__`/`__repr__`/`__eq__` source from field definitions and compile it with exec for speed (equivalent to hand-written code); namedtuple historically did the same; template engines compile templates to Python code; REPLs, notebooks and debuggers execute user-typed code by design; plugin loaders run trusted files. Even then, pass an explicit namespace, keep generated source available for debugging, and never interpolate untrusted strings into the generated code."],
  ["t", "What can you learn from frames and how should stack inspection be used?", "Frames (`inspect.currentframe()`, `inspect.stack()`, `sys._getframe(n)`) expose the code object (function name, file, line), local and global variables, and the caller chain (`f_back`). Uses: logging “called from”, warnings with stacklevel, debugging tools, tracing and profilers, test helpers that report the caller’s line. Use sparingly: stack inspection is slow, depends on CPython details, and holding frame references creates reference cycles (delete them in finally). Prefer explicit parameters (pass a context object) over inspecting the caller."],
  ["t", "How would you implement a safe calculator for user formulas?", "Parse the formula with `ast.parse(expr, mode=\"eval\")` (SyntaxError → user error), then evaluate recursively with a whitelist: `Constant` (int/float only), `Name` (look up in an allowed variables dict), `BinOp` with an operator table (Add, Sub, Mult, Div, Pow with limits), `UnaryOp` (USub), maybe `Call` restricted to a dict of allowed functions (min, max, round). Reject anything else with a clear error. Add limits: maximum expression length, depth, exponent size (to prevent 9**9**9), and timeouts if formulas are evaluated at scale."],
  ["t", "Explain getattr-based dispatch and how to keep it safe.", "Dispatching by name (`getattr(self, \"handle_\" + event_type, self.handle_unknown)(event)`) maps strings to methods without a long if/elif. It is used in cmd.Cmd, ast.NodeVisitor, HTTP method handlers (do_GET) and state machines. Safety: always prefix the name so only intended methods are reachable, validate the input against an allowed set, provide a default handler, and never call `getattr(obj, user_input)()` unprefixed (it could reach `delete_all` or dunder methods). An explicit dict of handlers is safer and greppable when the set is small."],
  ["t", "How do you build classes dynamically while keeping them debuggable and picklable?", "Give them meaningful `__name__` and `__qualname__`, set `__module__` to the module where they will be reachable, and register them as module attributes under that name if they must be pickled (pickle locates classes by module and qualified name). Prefer `types.new_class` (respects metaclasses), `dataclasses.make_dataclass` or `enum.Enum` functional APIs over raw `type()` for complex cases. Keep generated classes small, document how they are generated, and expose the schema they came from for debugging."],
  ["t", "What is the difference between reading annotations with __annotations__ and typing.get_type_hints?", "`fn.__annotations__` returns the raw annotation objects as stored; with `from __future__ import annotations` (or string annotations, or 3.14’s deferred evaluation) they may be strings or unevaluated forms. `typing.get_type_hints(obj)` evaluates string annotations in the right namespace, resolves forward references, handles `Optional` defaults historically, and merges class hierarchies; `inspect.get_annotations(obj, eval_str=True)` is the lower-level modern API. Frameworks should use get_type_hints/get_annotations to work regardless of how annotations were written."],
  ["t", "When should you avoid introspection and reflection?", "When explicit code is short and clear: a dict mapping names to handlers is better than getattr over module names; explicit registration beats scanning globals; explicit parameters beat inspecting the caller’s frame. Reflection hides dependencies from IDEs, type checkers and code search, makes refactoring risky (rename a method → silent behaviour change) and can be slow. Use it to remove large-scale boilerplate (frameworks, plugins, serialisation, testing tools) and encapsulate it in one well-tested place."],
  ["c", "Signature-driven injection", "Write `inject(fn, providers)` that calls `fn`, supplying each parameter whose name is in `providers` by calling the provider (zero-argument callable); parameters with defaults that are not provided keep their defaults; a required parameter with no provider raises `TypeError(\"missing provider for <name>\")`. Extra keyword arguments passed to `inject(fn, providers, **overrides)` take precedence over providers.", `def inject(fn, providers, **overrides):
    return fn()`, `def handler(db, clock, limit=10): return (db, clock, limit)
providers = {"db": lambda: "DB", "clock": lambda: 123}
assert inject(handler, providers) == ("DB", 123, 10)
assert inject(handler, providers, limit=5, db="fake") == ("fake", 123, 5)
def needs_user(user): return user
try:
    inject(needs_user, providers); raise AssertionError
except TypeError as e:
    assert "user" in str(e)`, `import inspect

def inject(fn, providers, **overrides):
    kwargs = {}
    for name, param in inspect.signature(fn).parameters.items():
        if name in overrides:
            kwargs[name] = overrides[name]
        elif name in providers:
            kwargs[name] = providers[name]()
        elif param.default is inspect.Parameter.empty and param.kind not in (param.VAR_POSITIONAL, param.VAR_KEYWORD):
            raise TypeError("missing provider for " + name)
    return fn(**kwargs)`],
  ["c", "Object diff by introspection", "Write `diff(a, b)` for two objects of the same class returning a dict `{attr: (old, new)}` for attributes in `vars()` whose values differ, including attributes present in only one (missing side shown as `None`). Raise TypeError if the classes differ.", `def diff(a, b):
    return {}`, `class U:
    def __init__(self, **kw): self.__dict__.update(kw)
assert diff(U(name="a", age=1), U(name="b", age=1)) == {"name": ("a", "b")}
assert diff(U(x=1), U(x=1, y=2)) == {"y": (None, 2)}
assert diff(U(), U()) == {}
class V: pass
try:
    diff(U(), V()); raise AssertionError
except TypeError:
    pass`, `def diff(a, b):
    if type(a) is not type(b):
        raise TypeError("cannot diff different types")
    va, vb = vars(a), vars(b)
    out = {}
    for key in sorted(set(va) | set(vb)):
        old, new = va.get(key), vb.get(key)
        if old != new:
            out[key] = (old, new)
    return out`],
  ["c", "Safe config parser", "Write `parse_config(text)` for lines `key = value` (blank lines and `#` comments ignored) where values are Python literals parsed with `ast.literal_eval`; bare words that are not valid literals become strings. Reject keys that are not identifiers (ValueError) and never execute code: `x = __import__(\"os\")` must become the string `__import__(\"os\")`, not run.", `def parse_config(text):
    out = {}
    for line in text.splitlines():
        if "=" in line:
            k, v = line.split("=", 1)
            out[k.strip()] = eval(v)
    return out`, `cfg = parse_config("""
# comment
port = 8080
debug = True
hosts = ["a", "b"]
name = service-a
evil = __import__("os")
""")
assert cfg == {"port": 8080, "debug": True, "hosts": ["a", "b"], "name": "service-a", "evil": '__import__("os")'}, cfg
try:
    parse_config("bad key = 1"); raise AssertionError
except ValueError:
    pass`, `import ast

def parse_config(text):
    out = {}
    for line in text.splitlines():
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        key, _, raw = line.partition("=")
        key, raw = key.strip(), raw.strip()
        if not key.isidentifier():
            raise ValueError("invalid key: " + key)
        try:
            out[key] = ast.literal_eval(raw)
        except (ValueError, SyntaxError):
            out[key] = raw
    return out`],
],
/* == end introspection == */
};
