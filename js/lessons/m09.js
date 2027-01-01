import { lesson } from '../mk.js';
export default {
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
/* == init-subclass == */
'init-subclass': lesson({
  min: 34,
  learn: ["Use __init_subclass__ to register and validate subclasses","Pass class keywords (class X(Base, key=val)) and receive them","Use __set_name__ to give descriptors their attribute names","Use __class_getitem__ for Cls[...] syntax","Combine hooks with cooperative super() calls and with dataclasses","Know in which order the hooks run and when nothing is registered"],
  met: ["Input", "Operation", "Result"],
  boxes: [["base","Base class","layers","defines hooks"],["sub","Subclass","code","class X(Base)"],["isc","__init_subclass__","bolt","on the parent"],["sn","__set_name__","key","on descriptors"],["reg","Registry","folder","name → class"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The need", h: "How does a base class learn of its subclasses?", v: "Python 3.6", 
      p: ["Frameworks constantly need to know about subclasses: a plugin base wants a registry of plugins, a serializer base wants each subclass to declare a `format`, an ORM base wants to collect field definitions, a command framework wants every command registered by name. Before Python 3.6 the only way to run code whenever a subclass was **defined** (not instantiated) was a metaclass, with all the composition problems that come with it.",
          "PEP 487 (Python 3.6) added two hooks that cover almost all of these cases with ordinary methods: `__init_subclass__` on a base class, called when a subclass is created, and `__set_name__` on descriptors, called when the descriptor is assigned in a class body. Both run inside `type.__new__`, so they work with any metaclass and compose through `super()`."],
      c: ["key","PEP 487: `__init_subclass__` and `__set_name__` do with plain methods what most metaclasses were written for."], on: ["base"], o: {"mem":{"l":"The need","c":["class Csv(Plugin) is defined","a hook of Plugin runs","Csv is known, no instance needed"],"hl":[2]}},
      f: [["base","mem","good","a hook of Plugin runs"]], note: "class Csv(Plugin): ...   # from now on Plugin knows Csv", m: ["class Csv(Plugin) is defined","a hook of Plugin runs","Csv is known, no instance needed"] },
    { tag: "CONCEPT", n: "__init_subclass__", h: "Who calls it, when, and with what?", 
      p: ["Define `def __init_subclass__(cls, **kwargs):` on the base. It is **implicitly a classmethod**: `cls` is the **new subclass**, not the base. It runs once per subclass, at definition time, after the subclass object exists (so you can read its attributes and methods) and after `__set_name__` has been called on its descriptors. Always end with (or start with) `super().__init_subclass__(**kwargs)` so other bases in a multiple-inheritance chain get their turn.",
          "It is called for **every** descendant, not only direct children: `class A(Base)`, `class B(A)` both trigger `Base.__init_subclass__` (unless `A` overrides it and does not call super). It is **not** called for `Base` itself, which conveniently means the abstract root is never registered or validated. A class made by `type(\"Dyn\", (Base,), {})` triggers it just the same."],
      c: ["key","`__init_subclass__(cls, **kw)` is a classmethod without the decorator. `cls` is the new subclass. It runs for every descendant, not for the base."], on: ["isc"], o: {"mem":{"l":"__init_subclass__","c":["class Csv(Plugin)","Plugin.__init_subclass__(cls=Csv)","registry[\"csv\"] is Csv"],"hl":[2]}},
      f: [["isc","mem","good","Plugin.__init_subclass__(cls=Csv)"]], note: "def __init_subclass__(cls, **kw): super().__init_subclass__(**kw); Plugin.registry[cls.__name__.lower()] = cls", m: ["class Csv(Plugin)","Plugin.__init_subclass__(cls=Csv)","registry[\"csv\"] is Csv"] },
    { tag: "CONCEPT", n: "Class keywords", h: "How do you configure a single subclass?", 
      p: ["Keywords in the class statement other than `metaclass` are passed to `__init_subclass__`: `class JSONSerializer(Serializer, format=\"json\", priority=10): ...` calls `Serializer.__init_subclass__(format=\"json\", priority=10)` with `cls = JSONSerializer`. Declare them as keyword-only parameters, ideally with defaults or making them required: `def __init_subclass__(cls, /, format, priority=0, **kw)`. Inside the hook you store what the subclass needs later, mostly as an attribute of `cls`.",
          "This gives clean per-subclass configuration without class attributes that subclasses might forget or misspell: a missing required keyword is a `TypeError` at definition time pointing at the class. Pass the leftover `**kw` to `super().__init_subclass__(**kw)`; `object.__init_subclass__` accepts no keywords, so an unexpected keyword (a typo like `fromat=`) also fails loudly at import. With a class attribute the same typo would stay unnoticed for months."],
      c: ["key","`class X(Base, key=value)` → `Base.__init_subclass__(key=value)`. A parameter without a default makes the setting compulsory."], on: ["sub"], o: {"mem":{"l":"Class keywords","c":["class Json(Serializer, format=\"json\")","__init_subclass__(cls, /, format, **kw)","Json.format == \"json\""],"hl":[2]}},
      f: [["sub","mem","good","__init_subclass__(cls, /, format, **kw)"]], note: "def __init_subclass__(cls, /, format, **kw): super().__init_subclass__(**kw); cls.format = format", m: ["class Json(Serializer, format=\"json\")","__init_subclass__(cls, /, format, **kw)","Json.format == \"json\""] },
    { tag: "CONCEPT", n: "Validation", h: "When does a forgotten method show up?", 
      p: ["`__init_subclass__` sees the finished subclass, so it can enforce contracts: required methods (`if not callable(getattr(cls, \"handle\", None)): raise TypeError(...)`), required class attributes, naming conventions, or forbidden overrides (`if \"save\" in cls.__dict__: raise TypeError(\"override _save, not save\")`, a lightweight `final`). Errors surface at **import**, long before a request reaches the broken code path. A test suite that only imports the package already finds them.",
          "Compare with `abc.abstractmethod`, which only fails at **instantiation**: a subclass that forgets a method imports fine and breaks the first time something calls `Subclass()`. Use ABCs for interfaces that third parties implement (they document intent and work with `isinstance`), and `__init_subclass__` checks when you want stricter, earlier, custom validation; they combine fine. Keep the checks short and the messages precise: name the class, the missing part and the way to fix it."],
      c: ["key","A check in `__init_subclass__` fails at import. `@abstractmethod` fails only when somebody creates an instance."], on: ["isc"], o: {"mem":{"l":"Validation","c":["a subclass that overrides save","\"save\" in vars(cls)","TypeError while importing"],"hl":[2]}},
      f: [["isc","mem","good","\"save\" in vars(cls)"]], note: "if \"save\" in vars(cls): raise TypeError(f\"{cls.__name__}: override _save, not save\")", m: ["a subclass that overrides save","\"save\" in vars(cls)","TypeError while importing"] },
    { tag: "CONCEPT", n: "Abstract in between", h: "What if an intermediate class should not count?", 
      p: ["Real hierarchies have classes in the middle. `class HttpPlugin(Plugin)` only collects shared code; nobody should find it in the registry, and it has no `run` yet. But the hook runs for it like for every other descendant, so the strict check rejects it. The usual remedy is a keyword with a default: `def __init_subclass__(cls, /, abstract=False, **kw)`. The class in the middle says `class HttpPlugin(Plugin, abstract=True)`, and the hook returns before it checks and registers.",
          "Here the difference between `vars(cls)` and `getattr(cls, …)` decides. `getattr` also finds what was **inherited**; that is right for the question “is there a run method at all?”. `vars(cls)` sees only what this very class wrote; that is right for “did this class override save?” and for the flag itself. If you stored it as an attribute, `cls.abstract = True`, every child would inherit the True. A class keyword avoids the trap, because it is passed for one class statement only and is never inherited."],
      c: ["key","Skip classes in the middle with a keyword such as `abstract=True`. Keywords are not inherited, attributes are."], on: ["isc"], o: {"mem":{"l":"Abstract in between","c":["class HttpPlugin(Plugin, abstract=True)","the hook returns early","not checked, not registered, children are"],"hl":[2]}},
      f: [["isc","mem","good","the hook returns early"]], note: "def __init_subclass__(cls, /, abstract=False, **kw): ...", m: ["class HttpPlugin(Plugin, abstract=True)","the hook returns early","not checked, not registered, children are"] },
    { tag: "THEORY", n: "__set_name__", h: "How does a descriptor know that it is called qty?", 
      p: ["When `type.__new__` builds a class, it scans the namespace and, for every value that has a `__set_name__` method, calls `value.__set_name__(owner_class, attribute_name)`. A validated field descriptor can therefore store `self.name = name` and `self.private = \"_\" + name` without the old duplication `age = Positive(\"age\")`. It also learns its owner, useful for error messages (`Order.qty must be > 0`).",
          "`__set_name__` is called only during class creation. If you attach a descriptor later with `setattr(Cls, \"x\", Desc())`, you must call `__set_name__` yourself. `functools.cached_property` uses `__set_name__` to know which instance-dict key to cache into, and complains if the same instance is assigned to two names. The hooks run in this order: all `__set_name__` calls first, then `__init_subclass__`, so a parent hook can rely on descriptors being named."],
      c: ["key","`__set_name__(owner, name)` runs for each object in the class body that has it, before `__init_subclass__`."], on: ["sn"], o: {"mem":{"l":"__set_name__","c":["qty = Field() in class Order","Field.__set_name__(Order, \"qty\")","field.name == \"qty\""],"hl":[2]}},
      f: [["sn","mem","good","Field.__set_name__(Order, \"qty\")"]], note: "def __set_name__(self, owner, name): self.name = name", m: ["qty = Field() in class Order","Field.__set_name__(Order, \"qty\")","field.name == \"qty\""] },
    { tag: "CASE", n: "Mini ORM", h: "What can both hooks build together?", 
      p: ["Put them together: `Field` descriptors record their names via `__set_name__`; `Model.__init_subclass__` collects `cls._fields = {n: f for n, f in vars(cls).items() if isinstance(f, Field)}` (inheriting parent fields by merging over the MRO), and accepts a `table=` keyword defaulting to the lower-cased class name. `Model.__init__(**values)` then validates keyword arguments against `_fields`, and a `to_row()` method serialises in field order.",
          "This is the skeleton of Django models, SQLAlchemy declarative classes and Pydantic models, built with no metaclass at all. The code tab builds it: run it in the playground. Then give a field a value of the wrong type, or ask for a field that does not exist, and watch which part notices it: the descriptor or the base class. What is missing for a real ORM is the SQL, not the magic."],
      c: ["key","Descriptors name themselves, the base collects them: the skeleton of an ORM without a metaclass."], on: ["base"], o: {"mem":{"l":"Mini ORM","c":["class Admin(User): level = Field(int, 1)","collect over the MRO","_fields: id, name, level"],"hl":[2]}},
      f: [["base","mem","good","collect over the MRO"]], note: "class User(Model, table=\"users\"): id = Field(int); name = Field(str, \"anon\")", m: ["class Admin(User): level = Field(int, 1)","collect over the MRO","_fields: id, name, level"] },
    { tag: "CONCEPT", n: "__class_getitem__", h: "What happens in Vector[3]?", 
      p: ["`Cls[x]` on a class (not an instance) looks for `Cls.__class_getitem__(x)` (another implicit classmethod). It exists for generics: `list[int]` returns a `types.GenericAlias`, and `typing.Generic` implements it so `Box[int]` works for your own classes. You can implement it yourself for small DSLs, for example `Vector[3]` returning a cached subclass with a fixed dimension, or `Matrix[float]` returning a specialised class.",
          "Keep in mind that the official guidance is that `__class_getitem__` is for **type hinting**; using it for runtime behaviour works but surprises readers and type checkers. Do not confuse it with `__getitem__` on a metaclass, which also makes `Cls[x]` work (Enum uses that for `Color[\"RED\"]`) and takes priority over `__class_getitem__`. If you build classes this way, keep them in a cache, or else `Vector[3] is Vector[3]` is False and `isinstance` fails."],
      c: ["key","`Cls[x]` first tries `__getitem__` of the metaclass, then `Cls.__class_getitem__(x)`. It is meant for generics."], on: ["base"], o: {"mem":{"l":"__class_getitem__","c":["Vector[3]","Vector.__class_getitem__(3)","a class Vector3 with dim = 3"],"hl":[2]}},
      f: [["base","mem","good","Vector.__class_getitem__(3)"]], note: "def __class_getitem__(cls, n): return cls._cache.setdefault(n, type(f\"Vector{n}\", (cls,), {\"dim\": n}))", m: ["Vector[3]","Vector.__class_getitem__(3)","a class Vector3 with dim = 3"] },
    { tag: "PROBLEM", n: "Pitfalls", h: "Why does the second hook never run?", 
      p: ["(1) **Forgetting `super().__init_subclass__(**kw)`** silently disables hooks of other bases: with `class C(RegistryMixin, ValidatedMixin)`, if the first one does not call super, the second never runs. (2) **Shared mutable state**: `registry = {}` on the base is shared by the whole hierarchy; that is usually what you want, but if each sub-hierarchy needs its own registry, create it in the hook (`cls.registry = {}` on direct children). (3) **Writing `cls.registry[...] = cls` when `cls.registry` is inherited** mutates the parent dict, which is correct, but **`cls.count += 1`** creates a new attribute on the subclass, not on the base.",
          "(4) **Order with decorators**: class decorators run after `__init_subclass__`, so a decorator that adds a method (like `@dataclass` adding `__init__`) does so **after** your validation ran. If your hook checks for `__init__` or fields generated by `@dataclass`, it will not see them. Either validate lazily, or make the dataclass transformation part of the hook (as `__init_subclass__`-based libraries do)."],
      c: ["warn","Always call `super().__init_subclass__(**kw)`. And remember that decorators such as `@dataclass` run after your hook."], bad: ["isc"], o: {"mem":{"l":"Pitfalls","c":["class C(RegistryMixin, CheckMixin)","the first hook does not call super()","the check never runs, without any error"],"hl":[2]}},
      f: [["isc","mem","bad","the first hook does not call super()"]], note: "def __init_subclass__(cls, **kw): ...; super().__init_subclass__(**kw)", m: ["class C(RegistryMixin, CheckMixin)","the first hook does not call super()","the check never runs, without any error"] },
    { tag: "PROBLEM", n: "Twice with slots", h: "Why is a dataclass registered twice?", v: "Python 3.10", 
      p: ["`@dataclass` adds methods to the class it receives and returns the same object. With `slots=True` that is impossible, because `__slots__` only works while a class is being built. So the decorator copies the content into a **second class** with the same name and returns this one. And a second class statement in disguise means that `__init_subclass__` runs a second time. A hook that appends to a list now has two entries, and the first one is a class that nobody can reach by its name.",
          "There is a second surprise: class keywords are not repeated. If your hook demands `size` and the class says `class B(Base, size=3)`, the copy is built without it, and you get `missing 1 required positional argument: 'size'` although it stands there. So register under a **key**, so that the second class replaces the first, and give keywords a default if slotted dataclasses are to be allowed. Or register with a decorator above `@dataclass`, which receives only the finished class."],
      c: ["warn","`@dataclass(slots=True)` builds the class a second time. The hook runs twice, and the second time without the class keywords."], bad: ["reg"], o: {"mem":{"l":"Twice with slots","c":["@dataclass(slots=True) class A(Base)","a copy is built with __slots__","the hook ran twice, two different classes"],"hl":[2]}},
      f: [["reg","mem","bad","a copy is built with __slots__"]], note: "Base.registry[cls.__name__] = cls   # the second replaces the first", m: ["@dataclass(slots=True) class A(Base)","a copy is built with __slots__","the hook ran twice, two different classes"] },
    { tag: "PROBLEM", n: "Nobody imported it", h: "Why is the registry empty?", 
      p: ["Registration is a side effect of the class statement, and that runs only when the module is **imported**. `plugins/csv.py` may be perfect: if nobody imports it, there is no `Csv`. The nasty part is how this fails. In your tests it works, because the test file imports the plugin. In production the lookup says “unknown format csv”, and you search the error in the registry. Linters make it worse: they remove the “unused” import that kept everything alive.",
          "So make the import a visible step at the start. For your own plugins walk through the package: `for m in pkgutil.iter_modules(plugins.__path__): importlib.import_module(f\"plugins.{m.name}\")`. For plugins of other packages use entry points, which are read from the installed metadata. Then log what was found and stop if something compulsory is missing. Since 3.15 a module can also be imported with `lazy import`; a module that exists for its side effects must never be imported like that."],
      c: ["warn","No import, no registration. Load the plugins on purpose at the start, log them, and never rely on an import that happens by chance."], bad: ["reg"], o: {"mem":{"l":"Nobody imported it","c":["registry[\"csv\"], plugins/csv.py never imported","the class statement did not run","KeyError: 'csv'"],"hl":[2]}},
      f: [["reg","mem","bad","the class statement did not run"]], note: "for m in pkgutil.iter_modules(plugins.__path__): importlib.import_module(f\"plugins.{m.name}\")", m: ["registry[\"csv\"], plugins/csv.py never imported","the class statement did not run","KeyError: 'csv'"] },
    { tag: "TRADE-OFF", n: "Choosing", h: "Which hook for which job?", 
      p: ["**Registration** of every subclass: `__init_subclass__`. **Per-subclass configuration**: class keywords to `__init_subclass__`. **Descriptor naming**: `__set_name__`. **Generic syntax**: `__class_getitem__` (or inherit `typing.Generic`). **Transforming one class** (adding methods, wrapping): a class decorator, explicit at the use site. **Explicit registration** of plain functions or classes without inheritance: a registry decorator (`@register(\"csv\")`), which is often clearer than inheritance-based magic because the registration is visible where the class is defined.",
          "Implicit registration has a cost: a plugin is only registered if its module is **imported**. Large systems combine `__init_subclass__` (or a decorator) with **entry points** or an explicit import of a plugins package so discovery is deterministic. A rule of thumb: inherit if the subclass really **is** one of these things, register by decorator if you only need its name in a table."],
      c: ["key","A whole family: `__init_subclass__`. Names for descriptors: `__set_name__`. One class: a decorator."], on: ["isc"], o: {"mem":{"l":"Choosing","c":["functions and classes without a common base","a registry decorator","@register(\"csv\") stands above the class"],"hl":[2]}},
      f: [["isc","mem","good","a registry decorator"]], note: "@register(\"csv\") is easier to search for than an effect of inheritance", m: ["functions and classes without a common base","a registry decorator","@register(\"csv\") stands above the class"] },
    { tag: "INTERVIEW", n: "Interview angle", h: "“How would you register handlers automatically?”", 
      p: ["A strong answer to “how would you auto-register handlers?” walks through options: a module-level dict plus a decorator (simplest, explicit); `__init_subclass__` on a base class (automatic for a hierarchy, supports keywords and validation); a metaclass (only if the class object itself needs special behaviour). Then mention the catch: registration happens at import, so you must ensure modules are imported (an explicit `plugins/__init__.py` import list, `importlib` scanning, or `importlib.metadata.entry_points`).",
          "Follow-ups to expect: “when does `__set_name__` run relative to `__init_subclass__`?” (before), “is `__init_subclass__` called for the base?” (no), “how do you pass arguments?” (class keywords), “what breaks with multiple inheritance?” (missing super calls). Being able to write the 10-line registry from memory is a common live-coding task. Write it with the `super()` call, for that is the line the interviewer waits for."],
      c: ["key","Decorator with a dict → `__init_subclass__` → metaclass, in this order. And say that somebody must import the modules."], on: ["base"], o: {"mem":{"l":"Interview angle","c":["“When does __set_name__ run?”","inside type.__new__, before the parent hook","name first, then register"],"hl":[2]}},
      f: [["base","mem","good","inside type.__new__, before the parent hook"]], note: "__set_name__ for each descriptor → parent.__init_subclass__ → class decorators", m: ["“When does __set_name__ run?”","inside type.__new__, before the parent hook","name first, then register"] },
    { tag: "RECAP", n: "Recap", h: "What do you take along?", 
      p: ["Two small methods replace most metaclasses. `__set_name__` tells an object in the class body what it is called, and `__init_subclass__` tells the base class that somebody has inherited from it. Both run while the class is being built, in this order, and class decorators come last. Because they are ordinary methods, they can be combined by `super()` with mixins, ABCs and Enums, and nobody gets a metaclass conflict.",
          "Three things go wrong in practice. A hook without `super()` silently switches off the ones behind it. `@dataclass(slots=True)` builds the class twice, so the hook sees two classes. And a registry only knows what was imported. If you remember these, you can build a plugin system or a small ORM in thirty lines. The next lesson turns to the other side: how a program reads objects, signatures and its own code while it is running."],
      c: ["key","Name first, then register, then decorate. Call `super()`, and import the modules on purpose."], on: ["base"], o: {"mem":{"l":"Recap","c":["a registry with a metaclass","__set_name__ + __init_subclass__","the same with plain methods"],"hl":[2]}},
      f: [["base","mem","good","__set_name__ + __init_subclass__"]], note: "class Base:  def __init_subclass__(cls, **kw): super().__init_subclass__(**kw); ...", m: ["a registry with a metaclass","__set_name__ + __init_subclass__","the same with plain methods"],
      table: [["Hook","Called","Typical use"],["__init_subclass__","each subclass definition (not base)","registry, validation, config"],["class keywords","class X(Base, k=v)","per-subclass settings"],["__set_name__","descriptor assigned in class body","field names, cached_property"],["__class_getitem__","Cls[x]","generics, typed aliases"],["class decorator","after the class is built","one-off transformation"],["super() chain","every hook","composition with mixins"],["@dataclass(slots=True)","builds a second class: the hook runs twice"]] },
  ],
  code: { title: 'PYTHON', name: "mini_orm.py", src: `class Field:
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

print({table: model.__name__ for table, model in Model.registry.items()})
print(Admin(id=1, name="ada").to_row())
try:
    User(id="x")
except TypeError as e:
    print("rejected:", e)`, out: `defining User
  __set_name__ User.id
  __set_name__ User.name
  __init_subclass__ User -> users ['id', 'name']
defining Admin
  __set_name__ Admin.level
  __init_subclass__ Admin -> admin ['id', 'name', 'level']
{'users': 'User', 'admin': 'Admin'}
{'id': 1, 'name': 'ada', 'level': 1}
rejected: id must be int
` },
  codes: [{ title: 'PYTHON', name: "plugins.py", src: `import inspect

class Plugin:
    registry = {}
    def __init_subclass__(cls, /, name=None, abstract=False, **kw):
        super().__init_subclass__(**kw)                     # first the others, unknown keywords fail here
        if abstract: return
        if not callable(getattr(cls, "run", None)):           # may be inherited
            raise TypeError(f"{cls.__name__}: define run(self, text)")
        if "describe" in vars(cls):                           # only what this class wrote itself
            raise TypeError(f"{cls.__name__}: describe() is final")
        key = name or cls.__name__.lower()
        if key in Plugin.registry:
            raise TypeError(f"{cls.__name__}: the name {key!r} is taken")
        Plugin.registry[key] = cls
    def describe(self): return f"{type(self).__name__}{inspect.signature(self.run)}"

class TextPlugin(Plugin, abstract=True):                      # in the middle: not registered
    def run(self, text): return self.change(text)

class Upper(TextPlugin):
    def change(self, text): return text.upper()
class Backwards(TextPlugin, name="reverse"):
    def change(self, text): return text[::-1]

print(sorted(Plugin.registry), Plugin.registry["reverse"]().run("abc"), Upper().describe())

def attempt(source):
    try: exec(source, globals())
    except TypeError as e: print("import fails:", e)
attempt("class Empty(Plugin): pass")
attempt("class Sly(TextPlugin):\\n    def describe(self): return ''")
attempt("class Other(TextPlugin, name='upper'): pass")
attempt("class Typo(TextPlugin, nmae='x'): pass")`, out: `['reverse', 'upper'] cba Upper(text)
import fails: Empty: define run(self, text)
import fails: Sly: describe() is final
import fails: Other: the name 'upper' is taken
import fails: Typo.__init_subclass__() takes no keyword arguments
` }, { title: 'PYTHON', name: "twice.py", src: `from dataclasses import dataclass

class Shape:
    seen, by_name = [], {}
    def __init_subclass__(cls, /, sides=None, **kw):
        super().__init_subclass__(**kw)
        Shape.seen.append(cls)
        Shape.by_name[cls.__name__] = cls
        print(f"  hook: {cls.__name__}, sides={sides}, slots={'__slots__' in vars(cls)}")

@dataclass
class Circle(Shape, sides=0):
    r: float
print("dataclass:", len(Shape.seen), "call,", Shape.seen[0] is Circle)

Shape.seen.clear()
@dataclass(slots=True)
class Square(Shape, sides=4):
    a: float
print("slots=True:", len(Shape.seen), "calls,", [c is Square for c in Shape.seen])
print("by name:", Shape.by_name["Square"] is Square)`, out: `  hook: Circle, sides=0, slots=False
dataclass: 1 call, True
  hook: Square, sides=4, slots=False
  hook: Square, sides=None, slots=True
slots=True: 2 calls, [False, True]
by name: True
` }],
  quiz: [["In __init_subclass__(cls, **kw), what is cls?",["The base class","The newly created subclass","The metaclass"],1,"It is an implicit classmethod receiving the new subclass."],["Which runs first during class creation?",["__init_subclass__","__set_name__ on descriptors","class decorators"],1,"__set_name__, then __init_subclass__, then decorators."],["How do you pass format=\"json\" to the parent hook?",["class J(Base): format = \"json\"","class J(Base, format=\"json\")","Base.configure(\"json\")"],1,"Class keywords go to __init_subclass__."]],
  cheat: ["`def __init_subclass__(cls, /, key=default, **kw)`: no decorator, first line `super().__init_subclass__(**kw)`.","Runs for each descendant at its definition, never for the base itself.","`class X(Base, key=value)`: keywords reach the hook and are not inherited. Unknown ones raise a TypeError.","`vars(cls)`: what this class wrote. `getattr(cls, n, None)`: inherited parts as well.","`def __set_name__(self, owner, name)`: runs before `__init_subclass__`, not for a later `setattr`.","Order: `__set_name__` → `__init_subclass__` → class decorators.","`@dataclass(slots=True)` creates a second class: the hook runs twice, without keywords the second time.","No import, no registration: `pkgutil.iter_modules` + `importlib.import_module`, or entry points."],
}),
/* == end init-subclass == */
/* == introspection == */
'introspection': lesson({
  min: 36,
  learn: ["Inspect objects with type, vars, dir, getattr and hasattr precisely","Look at an attribute without running its code","Use inspect.signature and bind to treat parameters as data","Create classes and functions dynamically","Explain the risks of eval/exec and the scope rules of exec","Use introspection in decorators, CLIs and dependency injection"],
  met: ["Input", "Operation", "Result"],
  boxes: [["obj","Live object","user","any value"],["attr","getattr / vars / dir","search","attributes"],["ins","inspect","eye","signature, source"],["dyn","Dynamic code","gear","type(), setattr"],["ev","eval / exec","bug","untrusted input?"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Why", h: "How does pytest know which fixture you want?", 
      p: ["Python keeps almost everything available at runtime: an object’s type, its attributes, a function’s parameters and defaults, its source file and line, the current call stack, the bytecode. **Introspection** is reading that information; **reflection** (or dynamic programming) is acting on it: calling methods by name, adding attributes, building classes. Frameworks are built on it: pytest discovers tests by name and injects fixtures by parameter name, FastAPI reads type hints to validate requests, dataclasses read annotations, Click builds CLIs from signatures.",
          "Used well, introspection removes boilerplate (no manual registration, no duplicated parameter lists). Used badly, it creates code that is hard to grep, type-check and refactor. This lesson covers the tools in order of power, ending with the most dangerous: `eval` and `exec`. For each of them you will see what it returns and what it costs."],
      c: ["key","Introspection reads the structure of a running program, reflection acts on it. pytest, FastAPI, dataclasses and Click live on it."], on: ["obj"], o: {"mem":{"l":"Why","c":["def test_x(tmp_path)","pytest reads the parameter names","the fixture tmp_path is passed in"],"hl":[2]}},
      f: [["obj","mem","good","pytest reads the parameter names"]], note: "list(inspect.signature(test_x).parameters)  →  [\"tmp_path\"]", m: ["def test_x(tmp_path)","pytest reads the parameter names","the fixture tmp_path is passed in"] },
    { tag: "THEORY", n: "type, vars, dir", h: "What does each of them really return?", 
      p: ["`type(x)` gives the exact class; `isinstance(x, C)` respects inheritance and ABC virtual subclasses (prefer it for checks). `vars(x)` returns `x.__dict__`, the **instance’s own** attributes only (a `mappingproxy` for classes); it fails for objects with `__slots__` and no dict. `dir(x)` returns a **sorted list of names** including inherited attributes from the whole MRO and the metaclass for classes; it is meant for interactive exploration and can be customised by `__dir__`, so it is not a reliable contract.",
          "Typical interview question: why does `vars(obj)` not show a method? Because methods live in the class `__dict__`, not the instance dict. Why does `dir(obj)` show it? Because dir walks the class and its bases. And `obj.__dict__` changes immediately when you assign `obj.x = 1`, which is the mechanism behind attribute lookup from module “Objects & the Data Model”."],
      c: ["key","`vars(x)` is the object’s own `__dict__`; `dir(x)` is a sorted list of names, inherited ones included. For checks use `isinstance`."], on: ["obj"], o: {"mem":{"l":"type, vars, dir","c":["rex = Dog(\"Rex\")","vars(rex), then \"speak\" in dir(rex)","{\"name\": \"Rex\"}, then True"],"hl":[2]}},
      f: [["obj","mem","good","vars(rex), then \"speak\" in dir(rex)"]], note: "\"speak\" in vars(rex)  →  False, for methods live in the class", m: ["rex = Dog(\"Rex\")","vars(rex), then \"speak\" in dir(rex)","{\"name\": \"Rex\"}, then True"] },
    { tag: "CONCEPT", n: "getattr family", h: "How do you reach an attribute by its name?", 
      p: ["`getattr(obj, \"name\", default)` is exactly `obj.name` with the name as a string, going through descriptors, properties and `__getattr__`. The three-argument form returns the default on `AttributeError`. `setattr(obj, \"x\", v)` is `obj.x = v` (calls `__setattr__` and data descriptors), `delattr` is `del obj.x`. `hasattr(obj, \"x\")` calls `getattr` and returns False **only for AttributeError** (since 3.2 other exceptions propagate), which means it **executes** properties: `hasattr` on an expensive or side-effecting property runs it.",
          "Use them for dispatch by name: `handler = getattr(self, f\"on_{event.kind}\", self.on_unknown)` is the classic “command dispatcher” in a dozen lines (cmd.Cmd, ast.NodeVisitor and many state machines use exactly this). Always whitelist or prefix names when the string comes from outside, or a request can call `getattr(obj, \"delete_all\")`. With `onecmd` or `visit_BinOp` you have met this pattern before."],
      c: ["warn","`hasattr` runs properties. A name that comes from outside needs a prefix or a list of allowed names."], on: ["attr"], o: {"mem":{"l":"getattr family","c":["dispatch(\"greet\")","getattr(self, \"on_greet\", self.on_unknown)","the method on_greet, or the default"],"hl":[2]}},
      f: [["attr","mem","good","getattr(self, \"on_greet\", self.on_unknown)"]], note: "method = getattr(self, \"on_\" + event.kind, self.on_unknown)", m: ["dispatch(\"greet\")","getattr(self, \"on_greet\", self.on_unknown)","the method on_greet, or the default"] },
    { tag: "THEORY", n: "Looking without touching", h: "How do you look at an attribute without starting it?", 
      p: ["`getattr` is not a harmless look. It runs the whole lookup: a property calculates, `__getattr__` may open a connection, a lazy ORM field sends a query. For a debugger, a documentation tool or a serializer that walks over foreign objects this is dangerous: merely displaying the object changes it or takes seconds. `inspect.getmembers(obj)` has the same effect, since it calls `getattr` for each name that `dir` reports. One broken property, and the tool crashes.",
          "`inspect.getattr_static(obj, name)` searches the dicts of the instance and of its classes and returns what **lies** there, without calling a descriptor. For a property you get the property object, for a method the plain function, for a classmethod the wrapper. `inspect.getmembers_static`, since 3.11, does it for all the names. The price: attributes that exist only through `__getattr__` are not found. Since 3.12 `isinstance` with a runtime-checkable Protocol uses the static look too, so a check no longer triggers your properties."],
      c: ["key","`getattr` runs code. `inspect.getattr_static` shows what is stored, without starting a property."], on: ["attr"], o: {"mem":{"l":"Looking without touching","c":["a property that queries the database","inspect.getattr_static(user, \"orders\")","the property object, no query"],"hl":[2]}},
      f: [["attr","mem","good","inspect.getattr_static(user, \"orders\")"]], note: "isinstance(inspect.getattr_static(user, \"orders\"), property)  →  True", m: ["a property that queries the database","inspect.getattr_static(user, \"orders\")","the property object, no query"] },
    { tag: "CONCEPT", n: "inspect.signature", h: "How do you read the parameters of a function?", 
      p: ["`inspect.signature(fn)` returns a `Signature` with ordered `Parameter` objects, each having `.name`, `.kind` (POSITIONAL_ONLY, POSITIONAL_OR_KEYWORD, VAR_POSITIONAL, KEYWORD_ONLY, VAR_KEYWORD), `.default` (or `Parameter.empty`) and `.annotation`. It follows `__wrapped__`, so a decorated function with `functools.wraps` reports the original signature, and it understands `functools.partial`, bound methods (drops `self`) and classes (reports `__init__` minus self). For classes of C extensions it may raise a ValueError, because they do not always publish a signature.",
          "The killer method is **`sig.bind(*args, **kwargs)`**: it applies Python’s own argument-binding rules and returns a `BoundArguments` (call `.apply_defaults()` to fill defaults), or raises `TypeError` exactly like a real call would. Decorators use this to validate or log arguments **by name** regardless of how the caller passed them: positionally, by keyword, or via defaults. Calculate the signature once while decorating, not at each call."],
      c: ["key","`sig.bind(*a, **k)` applies the real rules of a call: each value gets the name of its parameter. Then `.apply_defaults()`."], on: ["ins"], o: {"mem":{"l":"inspect.signature","c":["transfer(\"a\", \"b\", 100)","sig.bind(\"a\", \"b\", 100) + apply_defaults()","src, dst, amount and currency by name"],"hl":[2]}},
      f: [["ins","mem","good","sig.bind(\"a\", \"b\", 100) + apply_defaults()"]], note: "b = sig.bind(\"a\", \"b\", 100); b.apply_defaults(); b.arguments", m: ["transfer(\"a\", \"b\", 100)","sig.bind(\"a\", \"b\", 100) + apply_defaults()","src, dst, amount and currency by name"] },
    { tag: "CONCEPT", n: "More inspect", h: "What else does inspect know?", 
      p: ["`inspect.getmembers(obj, predicate)` returns sorted `(name, value)` pairs, with predicates like `inspect.isfunction`, `ismethod`, `isclass` or `iscoroutinefunction`. `inspect.getsource(fn)` and `getsourcelines` read the source text from the file; they fail for functions that were made by `exec` or written in C. `getdoc` cleans the indentation of a docstring, `isabstract` and `getmro` do what they say, and `unwrap` follows the chain of `functools.wraps` down to the original function.",
          "`inspect.stack()` and `inspect.currentframe()` expose the **call stack**: each frame has `f_code.co_name`, `f_lineno`, `f_locals`, `f_globals`, `f_back`. Loggers use it for “called from”; deprecation helpers use `warnings.warn(..., stacklevel=2)` to blame the caller. It is slow (it can read source for each frame) and keeping frame references creates reference cycles, so delete them (`del frame`) and never use stack inspection on hot paths."],
      c: ["warn","`inspect.stack()` is slow, and a stored frame keeps all its local variables alive. For warnings `stacklevel=` is enough."], on: ["ins"], o: {"mem":{"l":"More inspect","c":["a helper wants to know its caller","inspect.stack()[1].function","the name of the calling function"],"hl":[2]}},
      f: [["ins","mem","good","inspect.stack()[1].function"]], note: "warnings.warn(\"old API\", DeprecationWarning, stacklevel=2)", m: ["a helper wants to know its caller","inspect.stack()[1].function","the name of the calling function"] },
    { tag: "CONCEPT", n: "Dynamic classes", h: "How do you build a class from data?", 
      p: ["`type(name, bases, ns)` creates classes from data; `types.new_class(name, bases, kwds, exec_body)` does the same while honouring metaclasses and `__prepare__` properly. Higher-level factories exist for common shapes: `collections.namedtuple(\"P\", \"x y\")`, `dataclasses.make_dataclass(\"P\", [(\"x\", int), (\"y\", int, 0)])`, `enum.Enum(\"Color\", \"RED GREEN\")`, `typing.NamedTuple(\"P\", [(\"x\", int)])`. Functions can be produced by closures (always prefer these) or, rarely, by `types.FunctionType(code, globals)`.",
          "Practical uses: generating model classes from a schema (JSON Schema or database tables), building test cases per data file, creating exception subclasses per error code, or adapters per API version. Keep generated classes **introspectable**: give them meaningful `__name__`, `__qualname__` and `__module__`, otherwise pickling, logging and debuggers show useless names. `make_dataclass` has a parameter `module=` for it."],
      c: ["key","First `make_dataclass`, `namedtuple` or the functional API of Enum. Set `__module__` and `__qualname__`, so that pickle and logs work."], on: ["dyn"], o: {"mem":{"l":"Dynamic classes","c":["[(\"x\", int), (\"y\", int, 0)]","make_dataclass(\"Point\", …, frozen=True)","Point(1) → Point(x=1, y=0)"],"hl":[2]}},
      f: [["dyn","mem","good","make_dataclass(\"Point\", …, frozen=True)"]], note: "Point = dataclasses.make_dataclass(\"Point\", [(\"x\", int), (\"y\", int, 0)], frozen=True)", m: ["[(\"x\", int), (\"y\", int, 0)]","make_dataclass(\"Point\", …, frozen=True)","Point(1) → Point(x=1, y=0)"] },
    { tag: "PROBLEM", n: "eval/exec", h: "What can a formula from a web form do?", 
      p: ["`eval(expr)` evaluates an expression string, `exec(code)` runs statements. Both execute **arbitrary code** with the permissions of your process. `eval(user_input)` in a calculator endpoint is remote code execution: `__import__(\"os\").system(\"rm -rf /\")` is a valid expression. Passing restricted globals (`eval(s, {\"__builtins__\": {}})`) is **not a sandbox**: attribute walks like `().__class__.__base__.__subclasses__()` reach `os` and file objects from any literal.",
          "There is no safe way to run untrusted Python inside CPython. If you must, use an OS-level sandbox (a process with seccomp, a container, or WebAssembly like this playground). For data, use real parsers: `json.loads`, `ast.literal_eval` (only literals: strings, numbers, tuples, lists, dicts, sets, booleans, None), `configparser`, `tomllib`. For dispatch, use a dict of allowed functions."],
      c: ["warn","`eval` on foreign input runs foreign code. Restricted globals are no sandbox. Use a parser or a dict of allowed functions."], bad: ["ev"], o: {"mem":{"l":"eval/exec","c":["\"__import__('os').getcwd()\" from a form","eval(text)","runs with all the rights of the server"],"hl":[2]}},
      f: [["ev","mem","bad","eval(text)"]], note: "ast.literal_eval(\"[1, 2, {'a': 3}]\")   # only literals, no names, no calls", m: ["\"__import__('os').getcwd()\" from a form","eval(text)","runs with all the rights of the server"] },
    { tag: "SOLUTION", n: "Safe alternatives", h: "How do you build a calculator that cannot do harm?", 
      p: ["`ast.literal_eval` covers configuration-style literals. For more (a small formula language), parse with `ast.parse(expr, mode=\"eval\")` and **walk the tree** with a whitelist: allow `BinOp` with `Add/Sub/Mult/Div`, `UnaryOp`, `Constant` numbers and `Name` nodes looked up in a dict of variables; raise on anything else. This is a real technique used for spreadsheet-like formulas and rule engines, and it is how you answer “build a safe calculator” in an interview.",
          "Legitimate `exec` uses exist: code generation where **you** control the source (namedtuple historically, dataclasses today build `__init__` source and exec it for speed), REPLs, notebooks, plugin loaders that run trusted files. Even then, pass an explicit globals dict, never the caller’s, and keep generated source available for debugging (dataclasses sets `__qualname__` and the function name so tracebacks are readable)."],
      c: ["key","Parse with `ast`, and evaluate only the node types you allow. Keep `exec` for source that you generate yourself."], on: ["ins"], o: {"mem":{"l":"Safe alternatives","c":["\"price * qty - 5\"","ast.parse + a walk over allowed nodes","55, and ValueError for any call"],"hl":[2]}},
      f: [["ins","mem","good","ast.parse + a walk over allowed nodes"]], note: "tree = ast.parse(expr, mode=\"eval\")", m: ["\"price * qty - 5\"","ast.parse + a walk over allowed nodes","55, and ValueError for any call"] },
    { tag: "VERSION", n: "The scope of exec", h: "Why can exec not create a local variable?", v: "Python 3.13", 
      p: ["Inside a function the compiler decides which names are local, before anything runs, and they live in numbered slots and not in a dict. `exec(\"x = 1\")` is compiled separately and knows nothing of these slots. So `def f(): exec(\"x = 1\"); return x` fails with a NameError: for the compiler `x` is a global. And `x = 0; exec(\"x = 1\"); return x` returns 0. At module level both work, since there the variables really are a dict. This is why it seems to work in every first experiment.",
          "Since 3.13 (PEP 667) the rules are written down: in a function each call of `locals()` returns a fresh, independent **snapshot**, and `exec` without a namespace writes into such a snapshot, which is then thrown away. Only `frame.f_locals`, meant for debuggers, writes through to the real variables. So always pass a dict of your own: `ns = {}; exec(code, ns); f = ns[\"f\"]`. Pass only **one** dict: with separate globals and locals the code runs like a class body, and functions inside it do not see each other."],
      c: ["key","Always `ns = {}; exec(code, ns)` and take the result out of `ns`. One dict, not two."], on: ["ev"], o: {"mem":{"l":"The scope of exec","c":["def f(): x = 0; exec(\"x = 1\"); return x","exec writes into a snapshot","0"],"hl":[2]}},
      f: [["ev","mem","good","exec writes into a snapshot"]], note: "ns = {}; exec(source, ns); double = ns[\"double\"]", m: ["def f(): x = 0; exec(\"x = 1\"); return x","exec writes into a snapshot","0"] },
    { tag: "VERSION", n: "Annotations as data", h: "Where do the types stand that FastAPI reads?", v: "Python 3.14", 
      p: ["Annotations are the richest source for introspection: names, types and, with `Annotated`, whole rules. Until 3.13 they were evaluated when the function was defined. Since 3.14 Python evaluates them only when somebody asks. So `fn.__annotations__` can now raise a NameError, for a type that was imported only under `if TYPE_CHECKING`. Tools should use `annotationlib.get_annotations(fn, format=Format.FORWARDREF)`: known names come as objects, unknown ones as a `ForwardRef`, and nothing crashes.",
          "`inspect.signature` has received the parameter `annotation_format` for the same purpose, and `Format.STRING` gives the text for documentation. `typing.get_type_hints` goes further: it resolves strings and merges the annotations of a whole class hierarchy, and it removes `Annotated` unless you say `include_extras=True`. Do the reading once at the start and store the result; frameworks build their plan when a route is registered, not at each request. The lesson “Annotations at Run Time” of the module Advanced Typing builds a validator with it."],
      c: ["key","Read annotations through `annotationlib` or `get_type_hints`, once at the start, and expect names that do not exist yet."], on: ["ins"], o: {"mem":{"l":"Annotations as data","c":["def handler(user: User), User not imported","get_annotations(…, Format.FORWARDREF)","ForwardRef('User') instead of a NameError"],"hl":[2]}},
      f: [["ins","mem","good","get_annotations(…, Format.FORWARDREF)"]], note: "annotationlib.get_annotations(handler, format=Format.STRING)  →  {\"user\": \"User\"}", m: ["def handler(user: User), User not imported","get_annotations(…, Format.FORWARDREF)","ForwardRef('User') instead of a NameError"] },
    { tag: "CASE", n: "Dependency injection", h: "Can we build FastAPI’s Depends in ten lines?", 
      p: ["Frameworks like pytest and FastAPI inject dependencies by **parameter name or type**. A minimal version: a container dict `providers = {\"db\": make_db, \"clock\": time.time}`; `def call(fn): sig = inspect.signature(fn); kwargs = {p: providers[p]() for p in sig.parameters if p in providers}; return fn(**kwargs)`. FastAPI goes further, reading annotations (`user: User = Depends(get_user)`) via `typing.get_type_hints` and caching dependency results per request.",
          "The benefits are real (handlers declare what they need; tests swap providers), and so are the costs: renaming a parameter changes behaviour, errors appear at call time, and static analysis cannot follow the wiring. Keep the magic shallow, document the injectable names, and add a startup check that every handler’s parameters can be satisfied, so misconfiguration fails at boot rather than on the first request."],
      c: ["key","Parameters say what a function needs, a table supplies it. Check all handlers at the start, not at the first request."], on: ["dyn"], o: {"mem":{"l":"Dependency injection","c":["def handler(db, clock)","for each parameter: providers[name]()","handler(db=<Db>, clock=1735.2)"],"hl":[2]}},
      f: [["dyn","mem","good","for each parameter: providers[name]()"]], note: "kwargs = {p: providers[p]() for p in sig.parameters if p in providers}; fn(**kwargs)", m: ["def handler(db, clock)","for each parameter: providers[name]()","handler(db=<Db>, clock=1735.2)"] },
    { tag: "TRADE-OFF", n: "When not to", h: "When is a dict better than getattr?", 
      p: ["Every `getattr(self, name)` hides a call from “find usages”, from type checkers and from readers. Every dynamically created class lacks a definition you can jump to. Reflection is worth it when it removes **large, repetitive** boilerplate or enables **extension by third parties** (plugins, fixtures, routes). It is not worth it to save three `if` branches.",
          "Middle grounds keep the benefits with less magic: a **dispatch dict** (`HANDLERS = {\"csv\": read_csv, \"json\": read_json}`) is explicit and greppable; `functools.singledispatch` dispatches on type with registration you can see; `typing.Protocol` plus explicit registration keeps static checking. When you do reflect, wrap it in one well-tested function rather than spreading `getattr` across the codebase. Then there is one place to test and one place to read."],
      c: ["key","Reflect to save much repetition or to allow plugins. Otherwise a dict, `singledispatch` and plain code."], on: ["attr"], o: {"mem":{"l":"When not to","c":["read_csv, read_json, two formats","HANDLERS = {\"csv\": read_csv, …}","“find usages” finds both functions"],"hl":[2]}},
      f: [["attr","mem","good","HANDLERS = {\"csv\": read_csv, …}"]], note: "HANDLERS[fmt](path)   instead of   getattr(module, \"read_\" + fmt)(path)", m: ["read_csv, read_json, two formats","HANDLERS = {\"csv\": read_csv, …}","“find usages” finds both functions"] },
    { tag: "RECAP", n: "Recap", h: "What do you take along?", 
      p: ["An object in Python can be asked almost anything. `vars` shows what it holds itself, `dir` lists all the names, `getattr` fetches by name and runs code while doing so, `getattr_static` only looks. `inspect.signature` turns parameters into data, and `bind` applies the real rules of a call. With these five you understand how pytest finds fixtures and how FastAPI fills a handler, and you can write a decorator that logs arguments by name.",
          "The stronger tools need more care. Build classes with `make_dataclass` before you reach for `type`. Give `exec` a dict of its own, and only source that you wrote yourself. Never give `eval` anything from outside: use `literal_eval`, a parser over allowed nodes, or a table of functions. And ask each time whether the reader will still find the call, because what introspection hides from the eye it also hides from the type checker and the search. This ends the module on metaprogramming."],
      c: ["key","Look freely, act with care, and never run text that came from outside."], on: ["obj"], o: {"mem":{"l":"Recap","c":["a name as text","prefix or table of allowed names","the right function, or a clear error"],"hl":[2]}},
      f: [["obj","mem","good","prefix or table of allowed names"]], note: "type · vars · dir · getattr · getattr_static · signature · bind", m: ["a name as text","prefix or table of allowed names","the right function, or a clear error"],
      table: [["Tool","Use"],["type / isinstance","exact type vs inheritance-aware check"],["vars / dir","own __dict__ vs all names (exploration)"],["getattr family","attribute access by name (whitelist inputs)"],["inspect.signature + bind","parameters as data, real binding rules"],["inspect.stack","caller info; slow, delete frames"],["type() / make_dataclass","classes from data"],["eval / exec","never on untrusted input; ast.literal_eval or a whitelisted AST walk"],["getattr_static","look without running a property"],["annotationlib (3.14)","annotations with names that do not exist yet"]] },
  ],
  code: { title: 'PYTHON', name: "inspect_all.py", src: `import ast, inspect, operator, dataclasses, functools

def transfer(src, dst, /, amount, *, currency="INR"):
    "Move money."
    return src, dst, amount, currency

sig = inspect.signature(transfer)
for p in sig.parameters.values():
    print(p.name, p.kind.name, "-" if p.default is p.empty else p.default)

def log_args(fn):
    sig = inspect.signature(fn)                  # once, while decorating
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
print(Point(1))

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
print(ast.literal_eval("[1, 2, {'a': 3}]"))`, out: `src POSITIONAL_ONLY -
dst POSITIONAL_ONLY -
amount POSITIONAL_OR_KEYWORD -
currency KEYWORD_ONLY INR
call transfer {'src': 'a', 'dst': 'b', 'amount': 100, 'currency': 'INR'}
hi ada ?
{} True
Point(x=1, y=0)
55
not allowed: Call
[1, 2, {'a': 3}]
` },
  codes: [{ title: 'PYTHON', name: "static_look.py", src: `import inspect

class User:
    queries = 0
    def __init__(self, name): self.name = name
    @property
    def orders(self):
        User.queries += 1                        # imagine a database here
        return ["book", "lamp"]
    @property
    def broken(self): raise RuntimeError("connection lost")
    def greet(self): return "hi"

ada = User("ada")
print("hasattr:", hasattr(ada, "orders"), "queries:", User.queries)

found = inspect.getattr_static(ada, "orders")
print("static:", type(found).__name__, "queries:", User.queries)

def outline(obj):
    """Describes a foreign object without running any of its code."""
    for name, value in inspect.getmembers_static(obj):
        if name.startswith("_"): continue
        yield f"{name}: {'property' if isinstance(value, property) else 'method' if inspect.isfunction(value) else repr(value)}"
print(list(outline(ada)))

try:
    inspect.getmembers(ada)                       # asks every property
except RuntimeError as e:
    print("getmembers:", e)`, out: `hasattr: True queries: 1
static: property queries: 1
['broken: property', 'greet: method', "name: 'ada'", 'orders: property', 'queries: 1']
getmembers: connection lost
` }, { title: 'PYTHON', name: "scopes.py", src: `import annotationlib
from annotationlib import Format

def without():
    x = 0
    exec("x = 1")                                 # writes into a snapshot
    return x
def own_dict():
    ns = {"x": 0}
    exec("x = 1", ns)
    return ns["x"]
print("without a dict:", without(), " with a dict:", own_dict())

source = "def helper(): return 21\\ndef double(): return helper() * 2"
one = {}
exec(source, one)
print("one dict:", one["double"]())
loc = {}
exec(source, {}, loc)                             # globals and locals apart
try: loc["double"]()
except NameError as e: print("two dicts:", e)

def handler(user: User, limit: int = 10): ...     # User was never imported
try: handler.__annotations__
except NameError as e: print("directly:", e)
known = annotationlib.get_annotations(handler, format=Format.FORWARDREF)
print("FORWARDREF:", type(known["user"]).__name__, known["limit"])
print("STRING:", annotationlib.get_annotations(handler, format=Format.STRING))`, out: `without a dict: 0  with a dict: 1
one dict: 42
two dicts: name 'helper' is not defined
directly: name 'User' is not defined
FORWARDREF: ForwardRef <class 'int'>
STRING: {'user': 'User', 'limit': 'int'}
` }],
  quiz: [["vars(obj) returns…",["All attributes including inherited","The instance’s own __dict__","Only methods"],1,"dir() includes inherited names; vars() does not."],["Which maps any call to parameter names using real binding rules?",["inspect.getsource","inspect.signature(fn).bind(...)","fn.__code__.co_varnames"],1,"bind raises TypeError exactly as the call would."],["Is eval(s, {\"__builtins__\": {}}) a safe sandbox?",["Yes","No: attribute walks escape it","Only for numbers"],1,"Use ast.literal_eval or a whitelisted AST walker."]],
  cheat: ["`vars(x)`: own `__dict__`. `dir(x)`: names, inherited ones too. `isinstance(x, C)` for checks.","`getattr(x, name, default)` runs properties, `inspect.getattr_static(x, name)` only looks.","`sig = inspect.signature(f)`; `b = sig.bind(*a, **k)`; `b.apply_defaults()`; `b.arguments`.","Name from outside: `getattr(self, \"on_\" + kind, self.on_unknown)` or a dict of functions.","Classes from data: `make_dataclass`, `namedtuple`, `Enum(\"Color\", \"RED GREEN\")`, `types.new_class`.","`ns = {}; exec(source, ns)`: one dict of your own, only source you generated yourself.","Foreign text: `json.loads`, `ast.literal_eval`, or `ast.parse` + allowed node types. Never `eval`.","Annotations since 3.14: `annotationlib.get_annotations(f, format=Format.FORWARDREF)`."],
}),
/* == end introspection == */
};
