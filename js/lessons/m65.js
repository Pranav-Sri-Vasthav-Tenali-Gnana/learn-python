import { lesson } from '../mk.js';

export default {
/* == interview-oop-patterns == */
'interview-oop-patterns': lesson({
  min: 40,
  learn: ["Say in which order Python looks for an attribute","Work out an MRO on paper and explain what super() really calls","Explain descriptors with property as the example","Choose between dataclass, slots, ABC and Protocol with a reason","Answer metaclass questions with the simpler alternative","Name patterns by the problem, and show their Python form"],
  met: ["Input", "Operation", "Result"],
  boxes: [["obj","Object","layers","its own dict"],["cls","Class","code","methods, descriptors"],["mro","MRO","route","the order of the search"],["pat","Patterns","tool","problem before name"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "One line, five questions", h: "What is behind `user.name`?", 
      p: ["An interviewer writes `print(user.name)` on the board and asks: “Where does Python look?” Out of this one line come nearly all questions of the topic. Is the name in the object? In the class? In a parent class, and in which one if there are several? Is it a property, so that code runs? What happens if nothing is found? Whoever can walk this path aloud has already answered questions about inheritance, descriptors and `__getattr__`.",
          "This lesson follows the path from the object to the class, along the MRO, into descriptors and up to the metaclass. After that come the design patterns, since the two topics are usually asked together. Each step explains the mechanism first and then gives short questions with answers in a table. Cover the right column and answer aloud. The outputs of the programs at the end were made with a real Python, so you can check your guesses."],
      c: ["key","Walk the path aloud: object, class, parents, and the special cases on the way."], on: ["obj"], o: {"mem":{"l":"One line, five questions","c":["user.name","where does Python look?","one path answers ten questions"],"hl":[2]}},
      f: [["obj","mem","good","where does Python look?"]], note: "user.name → type(user).__mro__ → user.__dict__ → __getattr__", m: ["user.name","where does Python look?","one path answers ten questions"] },
    { tag: "THEORY", n: "Class and instance", h: "What is `self`, really?", 
      p: ["A class is itself an object, made when the `class` statement runs. It has a dict with the methods and class attributes. An instance has a dict of its own and a reference to its class. Methods are normal functions in the dict of the class. In `user.greet()` Python finds the function in the class and binds it to the object, so that `user` is passed as the first argument. `User.greet(user)` does the same. `self` is no keyword, only a custom.",
          "The classic trap is a class attribute that can be changed. `class Cart: items = []` gives all carts the same list, because `self.items.append(x)` finds the list in the class and changes it. An assignment, however, `self.count = 5`, always creates an entry in the instance and covers the one of the class. So reading falls back to the class, writing does not. With `self.count += 1` both happen: read from the class, written into the instance."],
      c: ["warn","Reading falls back to the class, assignment goes into the instance. A list in the class body is shared."], on: ["obj"], o: {"mem":{"l":"Class and instance","c":["self.count += 1","read from the class, written into the object","the class keeps its 0"],"hl":[2]}},
      f: [["obj","mem","good","read from the class, written into the object"]], note: "user.greet()  ==  User.greet(user)", m: ["self.count += 1","read from the class, written into the object","the class keeps its 0"],
      table: [["Question","Answer"],["What is `self`?","The object before the dot, passed as the first argument. A custom, no keyword."],["`__init__` or `__new__`?","`__new__` creates the object, `__init__` fills it."],["Class or instance attribute?","One for all, or one per object. An assignment by `self.` makes the second."],["`_x` and `__x`?","A custom “internal”, or renamed to `_Class__x` against clashes in subclasses."],["classmethod for what?","Alternative constructors: `User.from_json(text)`; `cls` may be a subclass."],["staticmethod for what?","A function that belongs to the topic but needs neither object nor class."],["What is a bound method?","An object with `__self__` and `__func__`."]] },
    { tag: "THEORY", n: "The order of the search", h: "What wins: the object or the class?", 
      p: ["For `obj.x` this happens. Python looks for `x` along the MRO of the class. If what it finds there is a data descriptor, that is, it has `__set__` or `__delete__`, it wins at once: that is how `property` works. Otherwise the dict of the object is asked. If the name is there, it is used. If not, what was found in the class is taken: a function becomes a bound method, a normal value is returned. If nothing was found, `__getattr__` is called, if it exists, otherwise there is an AttributeError.",
          "So the short formula is: data descriptor, instance, class, `__getattr__`. Remember the difference between two similar names. `__getattribute__` is called at each access and contains this whole path. `__getattr__` is only the last resort. Whoever overrides the first and writes `self.x` in it ends in an endless recursion. And special methods such as `__len__` are looked for by `len(obj)` only in the class, never in the object."],
      c: ["key","Data descriptor, then the instance, then the class, at last `__getattr__`."], on: ["cls"], o: {"mem":{"l":"The order of the search","c":["property x, and \"x\" in obj.__dict__","data descriptor first","the property wins"],"hl":[2]}},
      f: [["cls","mem","good","data descriptor first"]], note: "type(obj).__mro__ → obj.__dict__ → class value → __getattr__", m: ["property x, and \"x\" in obj.__dict__","data descriptor first","the property wins"],
      table: [["Question","Answer"],["What wins, property or instance dict?","The property: it is a data descriptor."],["Method or instance dict?","The instance: functions have only `__get__`."],["`__getattr__` or `__getattribute__`?","Only if nothing was found, or always."],["Why does `obj.__len__ = f` not help `len(obj)`?","Special methods are looked up in the type."],["What does `__slots__` change?","Fixed places instead of a dict: less memory, no new names."],["What do `getattr(o, n, d)` and `hasattr` do?","A default for a missing name; hasattr tries it and catches AttributeError."]] },
    { tag: "CONCEPT", n: "Special methods", h: "Which ones must I know?", 
      p: ["Special methods connect your class with the syntax of the language: `len(x)` calls `__len__`, `x[k]` calls `__getitem__`, `x + y` calls `__add__`, `with x` calls `__enter__`. For an interview take five groups: text (`__repr__`, `__str__`), comparison (`__eq__`, `__hash__`, `__lt__`), container (`__len__`, `__getitem__`, `__iter__`, `__contains__`), call (`__call__`) and context (`__enter__`, `__exit__`). Write `__repr__` first: it is used in the debugger, in logs and inside lists.",
          "The detail that separates good answers is `NotImplemented`. If your `__eq__` or `__add__` does not know the other type, do not return False and do not raise, but return the value `NotImplemented`. Then Python asks the other side, for example with `__radd__`, and only if both decline is there a TypeError, or, with `==`, a comparison by identity. The name resembles the exception NotImplementedError, but it is something completely different. And equal objects need equal hashes, otherwise they get lost in a dict."],
      c: ["key","Unknown type in `__eq__` or `__add__`: return `NotImplemented`, and Python asks the other side."], on: ["cls"], o: {"mem":{"l":"Special methods","c":["money + 5","__add__ returns NotImplemented","then int.__radd__, then TypeError"],"hl":[2]}},
      f: [["cls","mem","good","__add__ returns NotImplemented"]], note: "if not isinstance(other, Money): return NotImplemented", m: ["money + 5","__add__ returns NotImplemented","then int.__radd__, then TypeError"],
      table: [["Question","Answer"],["`__repr__` or `__str__`?","For developers, or for users. Without `__str__`, `__repr__` is used."],["`__eq__` without `__hash__`?","The class becomes unhashable."],["What does `if obj:` ask?","`__bool__`, then `__len__`, otherwise True."],["What makes an object loopable?","`__iter__`, or the old way `__getitem__` from 0 on."],["When is `__radd__` called?","If the left side has no answer; first if the right type is a subclass with its own."],["Why not rely on `__del__`?","One does not know when it runs. Use `with`."]] },
    { tag: "THEORY", n: "MRO", h: "In which order are the parents asked?", 
      p: ["With `class D(B, C)`, and B and C both inheriting from A, there are two ways to A. Python calculates one line out of it, the method resolution order: D, B, C, A, object. Three rules lie behind the algorithm, which is called C3: children before their parents, the order in the brackets is kept, and each class appears once. You can see it with `D.__mro__` or `D.mro()`. If the rules contradict each other, the class cannot be created: “Cannot create a consistent method resolution order”.",
          "On paper it goes like this. Write down the lists of the parents, `[B, A, object]`, `[C, A, object]`, and then `[B, C]`. Always take the first head that does not stand in the tail of another list. B is free. Then A? No, it still stands behind C. So C, then A, then object. Do this once with your own example, and you will never fear this question again. In practice one needs it with mixins, which therefore stand on the left."],
      c: ["key","Children before parents, order of the brackets, each class once."], on: ["mro"], o: {"mem":{"l":"MRO","c":["class D(B, C), both from A","C3","D B C A object"],"hl":[2]}},
      f: [["mro","mem","good","C3"]], note: "D.__mro__   # A comes only after both B and C", m: ["class D(B, C), both from A","C3","D B C A object"],
      table: [["Question","Answer"],["What is the MRO?","The order in which classes are searched, calculated by C3."],["What is the diamond problem?","Two ways to one base. The MRO visits it only once."],["When does creating a class fail?","`class X(A, B)` if B is a subclass of A: contradiction."],["Where does a mixin stand?","On the left, before the base class, so that it can override."],["`type(x) == A` or `isinstance`?","Exactly this class, or subclasses too. Mostly the second."]] },
    { tag: "CONCEPT", n: "super()", h: "Does super() call the parent class?", 
      p: ["Not necessarily. `super().save()` means: the next class after mine in the MRO of the actual object. With simple inheritance this is the parent. With several parents it can be a sibling that my class does not even know. In the diamond `D(B, C)` the `super()` in B calls C, if the object is a D, and A, if it is a B. This is called cooperative inheritance, and it works only if each class in the chain calls `super()` too.",
          "From this follows a rule for `__init__` with mixins: take `**kwargs`, use what belongs to you, and pass on the rest with `super().__init__(**kwargs)`. If one class calls its parent by name, `A.__init__(self)`, the chain breaks: A runs twice or C not at all. If the interviewer asks what you do in practice: avoid deep trees, use few small mixins, and otherwise a field instead of a parent."],
      c: ["warn","`super()` is the next one in the MRO of the object, not “my parent”."], on: ["mro"], o: {"mem":{"l":"super()","c":["super() in B, object is a D","next after B in D’s MRO","C, not A"],"hl":[2]}},
      f: [["mro","mem","good","next after B in D’s MRO"]], note: "def __init__(self, **kw): super().__init__(**kw)", m: ["super() in B, object is a D","next after B in D’s MRO","C, not A"],
      table: [["Question","Answer"],["What does `super()` return?","A proxy that searches from the next class in the MRO."],["How does it know class and object?","From the cell `__class__` and the first argument."],["What if `__init__` lacks super()?","The attributes of the parents are missing."],["Why `**kwargs` in mixins?","Each takes its part and passes on the rest."],["`Parent.method(self)`: when?","Hardly ever. It skips the chain."]] },
    { tag: "CONCEPT", n: "Descriptors", h: "What do property, methods and Django fields have in common?", 
      p: ["All are descriptors: objects in the class with a method `__get__`, perhaps also `__set__` and `__delete__`. If Python finds one in the class when looking for an attribute, it does not return the object but calls `__get__(obj, type)`. That is how a function becomes a bound method, how `property` calls your function, and how a field of an ORM loads its value. `__set_name__(owner, name)` tells the descriptor at the creation of the class under which name it lies there.",
          "Write one by heart that checks a value: `Positive` with `__set_name__`, `__get__` and `__set__`. Store the value in the object, for example under `\"_\" + name`, never in the descriptor itself, since it exists only once for all objects. This is the mistake that is waited for. With `__set__` it is a data descriptor and wins against the instance dict. With only `__get__` the instance wins, and `functools.cached_property` uses exactly that: it stores the result there and is never asked again."],
      c: ["warn","A descriptor exists once per class. Store values in the object, not in `self` of the descriptor."], on: ["cls"], o: {"mem":{"l":"Descriptors","c":["order.price = -5","Positive.__set__(order, -5)","ValueError"],"hl":[2]}},
      f: [["cls","mem","good","Positive.__set__(order, -5)"]], note: "class Positive: def __set__(self, obj, value): …  obj.__dict__[self.name] = value", m: ["order.price = -5","Positive.__set__(order, -5)","ValueError"],
      table: [["Question","Answer"],["What is a descriptor?","An object in the class with `__get__`, `__set__` or `__delete__`."],["Data or non-data?","With `__set__`/`__delete__`, or only `__get__`. The first beats the instance."],["Property or descriptor?","One attribute, or a rule that is reused for many."],["How does `cached_property` work?","Without `__set__`: the result in the instance dict covers it."],["What does `__set_name__` do?","It gets class and name when the class is created."]] },
    { tag: "CONCEPT", n: "ABC and Protocol", h: "How do I demand methods?", 
      p: ["An `ABC` with `@abstractmethod` demands at run time: whoever inherits and lacks a method cannot create an object, and the TypeError comes at the creation and not at the call. An ABC may also contain finished methods that use the abstract ones. A `Protocol` demands nothing at run time. It describes what an object must be able to do, and the type checker compares. The class need not know the Protocol, which fits classes from other libraries. This is called structural typing, or duck typing with a check.",
          "The choice in one sentence: ABC if you own the family and share code, Protocol if you only want to say what a parameter needs. With `@runtime_checkable` `isinstance` also works with a Protocol, but it only looks whether the names exist, not at the signatures. And a third way is often enough: nothing at all, simply call the method. In small scripts that is right, at the border of a module better say it with a type."],
      c: ["key","ABC: family with shared code, checked at creation. Protocol: ability, checked by the tool."], on: ["cls"], o: {"mem":{"l":"ABC and Protocol","c":["class Csv(Export) without write()","Csv()","TypeError at creation"],"hl":[2]}},
      f: [["cls","mem","good","Csv()"]], note: "class Export(ABC): @abstractmethod  def write(self, rows): ...", m: ["class Csv(Export) without write()","Csv()","TypeError at creation"],
      table: [["Question","Answer"],["When does an ABC complain?","When an object is created, not at the class statement."],["Is there an interface in Python?","No keyword. ABC or Protocol take the role."],["What is duck typing?","What counts is what an object can do, not its class."],["What does `register` do on an ABC?","Declares a class as a subclass, without checking its methods."],["What does `runtime_checkable` check?","Only that the names exist."]] },
    { tag: "CONCEPT", n: "dataclass, slots, enum", h: "Which kind of class do I take?", 
      p: ["`@dataclass` writes `__init__`, `__repr__` and `__eq__` from the annotated fields. With `frozen=True` assignments raise an error, and together with `eq` the object becomes hashable. Changeable defaults need `field(default_factory=list)`. `slots=True` saves the dict of each object, which can halve the memory with millions of small objects, and typing errors in attribute names are noticed. For checking and converting data from outside a dataclass is not enough, it checks nothing. There Pydantic is the usual choice.",
          "`NamedTuple` is a tuple with names: small, cannot be changed, can be unpacked, but equal to every tuple with the same content, which is sometimes a surprise. An `Enum` is for a fixed set of values, compared with `is`. `Flag` allows combinations. So if somebody asks “dataclass or normal class?”, the answer is: dataclass for data with little behaviour, a normal class if rules protect the inside, since then a free `__init__` and public fields are in the way."],
      c: ["key","Data: dataclass, best frozen. Fixed set: Enum. Input from outside: Pydantic. Rules: a normal class."], on: ["obj"], o: {"mem":{"l":"dataclass, slots, enum","c":["@dataclass class A: xs: list = []","refused at the definition","ValueError: use default_factory"],"hl":[2]}},
      f: [["obj","mem","good","refused at the definition"]], note: "@dataclass(frozen=True, slots=True)  class Point: x: int; y: int", m: ["@dataclass class A: xs: list = []","refused at the definition","ValueError: use default_factory"],
      table: [["Question","Answer"],["What does `@dataclass` generate?","`__init__`, `__repr__`, `__eq__`, on request order, slots, frozen."],["Does it check types?","No. The annotations only name the fields."],["frozen and a list inside?","The list can still be changed."],["Where do calculated fields go?","Into `__post_init__`, with `field(init=False)`."],["Is a dataclass hashable?","With `eq=True` only if it is frozen."]] },
    { tag: "THEORY", n: "Metaclasses", h: "“What is a metaclass, and when do you need one?”", 
      p: ["A class is an object too, so it has a type: `type(User)` is `type`. This type of a class is called its metaclass. The `class` statement collects the names of the body and then calls `type(name, bases, namespace)`. With `class Base(metaclass=Meta)` it calls your Meta instead, and you can look at the class or change it while it is created. Django models, Enum and ABC use this. So the answer has two parts: what it is, and that you nearly never need one yourself.",
          "Since Python 3.6 there is an easier way for most cases: `__init_subclass__` in the base class runs for each new subclass, for example to register plugins, and `__set_name__` tells descriptors their name. A class decorator is the third possibility. A metaclass is inherited and must fit those of all other parents, otherwise there is a conflict of metaclasses. The good closing sentence is: “I would first try `__init_subclass__` or a decorator.”"],
      c: ["key","A metaclass is the class of a class. Mostly `__init_subclass__` or a class decorator is enough."], on: ["cls"], o: {"mem":{"l":"Metaclasses","c":["class Csv(Plugin)","Plugin.__init_subclass__ runs","Csv is registered, without a metaclass"],"hl":[2]}},
      f: [["cls","mem","good","Plugin.__init_subclass__ runs"]], note: "type(\"Point\", (), {\"x\": 0})   # a class without a class statement", m: ["class Csv(Plugin)","Plugin.__init_subclass__ runs","Csv is registered, without a metaclass"],
      table: [["Question","Answer"],["What is `type(int)`?","`type`. And `type(type)` is `type` too."],["When does the body of a class run?","Once, at the class statement."],["What does `__init_subclass__` do?","Runs in the base class for each new subclass."],["What does `__call__` of `type` do?","Calls `__new__` and then `__init__`."],["Who uses metaclasses?","ABCMeta, EnumType, ORMs such as Django."]] },
    { tag: "CONCEPT", n: "Creating patterns", h: "“Write a singleton in Python.”", 
      p: ["The best answer begins with a question: “What for?” A module is already a singleton, since it is loaded only once. So `settings = Settings()` in a module, imported by the others, is enough nearly always. For creation at the first use there is `@functools.cache` above a function without parameters. If the task is meant as an exercise, override `__new__`, and mention the trap: `__init__` runs again at each call. And with threads two can arise if both ask at the same time.",
          "Factory: in Python often a function or a dict from name to class, or a `classmethod` such as `from_json`. Classes are objects, so one can pass them on, and no factory class is needed. Builder: mostly replaced by keyword parameters with defaults and `dataclasses.replace`. It is still useful if an object is built in steps, such as a query in SQLAlchemy. Prototype is `copy.copy` or `replace`. Always name first the problem and then the small Python form."],
      c: ["key","Singleton: a module or `@cache`. Factory: a function, a dict, a classmethod."], on: ["pat"], o: {"mem":{"l":"Creating patterns","c":["@cache def get_settings()","first call creates","every other call gives the same object"],"hl":[2]}},
      f: [["pat","mem","good","first call creates"]], note: "PARSERS = {\"csv\": CsvParser, \"json\": JsonParser};  PARSERS[kind]()", m: ["@cache def get_settings()","first call creates","every other call gives the same object"],
      table: [["Question","Answer"],["Singleton in Python?","A module, or a function with `@cache`."],["What is bad about it?","Hidden global state, tests influence each other."],["Factory without a class?","A dict from key to class or function."],["Alternative constructors?","`@classmethod`, since there is no overloading."],["Builder?","Mostly keyword arguments. In steps: methods that return `self`."]] },
    { tag: "CONCEPT", n: "Behaviour patterns", h: "Strategy, observer, state: what remains of them in Python?", 
      p: ["Many patterns were made for languages in which functions cannot be passed on. In Python they become smaller. Strategy: a function as a parameter, `sorted(key=…)` is one. Command: a function with its arguments, `partial` or a closure, and a class only if `undo` is needed. Template method: a base class with a finished process and gaps for the subclasses, or a function with callbacks. Iterator: built into the language, a generator. Observer: a list of functions that are called.",
          "State: a class for each state if the behaviour differs, or an enum with a table if only the changes matter. Chain of responsibility: the middlewares of a web framework. Do not confuse the similar pairs. Strategy is chosen from outside and does not know the others, a state changes to the next by itself. Adapter changes an interface, decorator keeps it and adds something, proxy keeps it and controls access, facade makes a simple one for many."],
      c: ["key","Strategy is a function, observer a list of functions, iterator a generator. The problem remains, the class goes."], on: ["pat"], o: {"mem":{"l":"Behaviour patterns","c":["pay(order, method=card)","a function as a parameter","a strategy without a class"],"hl":[2]}},
      f: [["pat","mem","good","a function as a parameter"]], note: "for listener in self._listeners: listener(event)", m: ["pay(order, method=card)","a function as a parameter","a strategy without a class"],
      table: [["Question","Answer"],["Strategy or State?","Chosen from outside, or changes itself."],["Adapter or Decorator?","Another interface, or the same with more behaviour."],["Proxy or Decorator?","Controls access (lazy, remote), or adds something."],["Pattern decorator or `@decorator`?","Wraps an object at run time, or a function at the definition."],["The trap of Observer?","Listeners that are never removed keep objects alive: weak references."],["Template method or Strategy?","By inheritance, or by passing in."]] },
    { tag: "INTERVIEW", n: "“Inheritance or composition?”", h: "How do I answer the design question?", 
      p: ["Say the rule and its reason: “I start with composition, since a part can be exchanged at run time and only its public methods are visible. I inherit if it is really a kind of the base and can replace it everywhere.” Then an example of a mistake: `class Stack(list)` inherits `insert` and `sort`, which a stack must not have. With a field `self._items` it offers only push and pop. A sentence like this shows that you have already suffered from the wrong choice.",
          "The next question is often: “Where did you use a pattern in your project?” Prepare one story with four sentences: the problem, the first attempt, the pattern, what became better. “We had an `if` with nine ways to send. Each new one broke a test. Now each is a function in a dict. A new one takes ten minutes.” Do not name more than two patterns, but be able to draw them. And be ready to say where you removed one because it was too much."],
      c: ["key","Composition first. Inheritance only if the subclass can replace the base everywhere."], on: ["pat"], o: {"mem":{"l":"“Inheritance or composition?”","c":["class Stack(list)","inherits insert and sort","the promise of a stack is broken"],"hl":[2]}},
      f: [["pat","mem","good","inherits insert and sort"]], note: "class Stack: def __init__(self): self._items = []", m: ["class Stack(list)","inherits insert and sort","the promise of a stack is broken"] },
    { tag: "RECAP", n: "The map", h: "What must sit?", 
      p: ["Seven things carry this round. The path of an attribute: data descriptor, instance, class, `__getattr__`. Reading falls back to the class, writing does not. The MRO by C3, and `super()` as the next one in it. `NotImplemented` for foreign types, equal hashes for equal objects. Descriptors store in the object. ABC for families, Protocol for abilities. And a metaclass only after `__init_subclass__` and a class decorator.",
          "For patterns the order is always the same: the problem, the smallest Python form, the limit. If you are asked for a pattern that you do not know, ask which problem it solves, and design a solution of your own. That is worth more than a name. Practise by writing the second program of this lesson without looking: a checking descriptor, a registry and a cooperative chain. The next lesson goes to the inside of the machine: GIL, asyncio, memory and speed."],
      c: ["key","Path, MRO, super, NotImplemented, descriptor, ABC or Protocol, no metaclass."], on: ["mro"], o: {"mem":{"l":"The map","c":["a class question","walk the path aloud","the answer comes out of the mechanism"],"hl":[2]}},
      f: [["mro","mem","good","walk the path aloud"]], note: "data descriptor → instance → class → __getattr__", m: ["a class question","walk the path aloud","the answer comes out of the mechanism"],
      table: [["Keyword","One sentence"],["super()","the next class in the MRO of the object"],["property","a data descriptor, so it beats the instance"],["metaclass","the class of a class; first try `__init_subclass__`"],["singleton","a module"],["strategy","a function as a parameter"]] },
  ],
  code: { title: 'PYTHON', name: "lookup.py", src: `"""The path of an attribute, and the path of super()."""

class Loud:                                      # a data descriptor
    def __get__(self, obj, owner=None):
        return "descriptor"
    def __set__(self, obj, value):
        obj.__dict__["x"] = value

class Quiet:                                     # only __get__
    def __get__(self, obj, owner=None):
        return "descriptor"

class Demo:
    x = Loud()
    y = Quiet()
    z = "class"
    def __getattr__(self, name):                 # only if nothing was found
        return f"__getattr__({name})"

d = Demo()
print("empty instance:", d.x, d.y, d.z, d.nothing)
d.__dict__.update(x="instance", y="instance", z="instance")
print("filled instance:", d.x, d.y, d.z)

class A:
    def path(self):
        return ["A"]
class B(A):
    def path(self):
        return ["B", *super().path()]
class C(A):
    def path(self):
        return ["C", *super().path()]
class D(B, C):
    def path(self):
        return ["D", *super().path()]

print("B alone:", B().path(), "| in D:", D().path())
print([c.__name__ for c in D.__mro__])
try:
    class Wrong(A, B): ...
except TypeError as e:
    print("TypeError:", str(e).split("\\n")[0].split("(")[0].strip())`, out: `empty instance: descriptor descriptor class __getattr__(nothing)
filled instance: descriptor instance instance
B alone: ['B', 'A'] | in D: ['D', 'B', 'C', 'A']
['D', 'B', 'C', 'A', 'object']
TypeError: Cannot create a consistent method resolution order
` },
  codes: [{ title: 'PYTHON', name: "toolbox.py", src: `"""A checking descriptor, a registry and small patterns."""
from functools import cache
from dataclasses import dataclass, field

class Positive:
    def __set_name__(self, owner, name):
        self.name = name
    def __get__(self, obj, owner=None):
        return self if obj is None else obj.__dict__[self.name]
    def __set__(self, obj, value):
        if value <= 0:
            raise ValueError(f"{self.name} must be positive, got {value}")
        obj.__dict__[self.name] = value          # in the object, not in the descriptor

class Export:
    kinds: dict[str, type] = {}
    def __init_subclass__(cls, kind, **kw):      # instead of a metaclass
        super().__init_subclass__(**kw)
        Export.kinds[kind] = cls

class Csv(Export, kind="csv"):
    def write(self, row):
        return ",".join(map(str, row))

class Tab(Export, kind="tab"):
    def write(self, row):
        return "\\t".join(map(str, row)).expandtabs(6)

class Item:
    price, count = Positive(), Positive()
    def __init__(self, price, count):
        self.price, self.count = price, count

@dataclass
class Cart:                                      # observer: a list of functions
    listeners: list = field(default_factory=list)
    def add(self, item, discount=lambda total: total):      # strategy: a function
        total = discount(item.price * item.count)
        for tell in self.listeners:
            tell(total)
        return total

@cache
def get_cart():                                  # singleton: created at the first call
    return Cart()

a, b = Item(5, 2), Item(7, 1)
print(a.price, b.price, Item.price is Item.__dict__["price"])
try:
    a.count = 0
except ValueError as e:
    print("ValueError:", e, "| still", a.count)
print({k: c().write([1, 2]) for k, c in Export.kinds.items()})
get_cart().listeners.append(lambda t: print("told:", t))
print(get_cart().add(a), get_cart().add(a, lambda t: t * 0.9), get_cart() is get_cart())`, out: `5 7 True
ValueError: count must be positive, got 0 | still 2
{'csv': '1,2', 'tab': '1     2'}
told: 10
told: 9.0
10 9.0 True
` }],
  quiz: [["A name lies in the instance dict and as a property in the class. What does `obj.x` give?",["The value of the instance dict","The result of the property","AttributeError"],1,"property is a data descriptor and is asked before the instance."],["`super().save()` in class B, the object is a D(B, C). Which method runs?",["The one of A, the parent of B","The one of C, the next in the MRO","The one of D"],1,"super() goes along the MRO of the object."],["“Write a singleton.” What is the best beginning?",["A metaclass","The question what for, and the hint that a module is one","A global variable with a lock"],1,"A module is loaded only once. `@cache` creates at the first use."]],
  cheat: ["Lookup: data descriptor → instance → class → `__getattr__`.","Reading falls back to the class, `self.x = …` writes into the instance.","MRO (C3): children first, order of the brackets, each class once. `super()` = next in it.","Unknown type in an operator: `return NotImplemented`. `__eq__` needs `__hash__`.","Descriptor: `__get__`, `__set__`, `__set_name__`; store in the object.","ABC: TypeError when the object is created. Protocol: only the type checker.","Before a metaclass: `__init_subclass__`, class decorator.","Singleton = module or `@cache`, strategy = function, observer = list of functions, factory = dict or classmethod."],
}),
/* == end interview-oop-patterns == */
/* == interview-core-python == */
'interview-core-python': lesson({
  min: 45,
  learn: ["Answer 150 short questions on the language, each in one or two sentences","Build an answer from three parts: what, why, example","Explain names, objects and copies without the usual mistakes","Tell scope, closures and default arguments apart under pressure","Move from generators to context managers to typing without a gap","Say “I do not know, but I would check it like this” in a good way"],
  met: ["Input", "Operation", "Result"],
  boxes: [["q","Question","chat","ten seconds to think"],["core","Mechanism","gear","what really happens"],["ex","Example","code","one line that proves it"],["trap","Trap","bug","what others say wrong"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Ten seconds", h: "How does a rapid-fire round work?", 
      p: ["Many interviews begin with fifteen minutes of short questions: “Is Python pass by reference?”, “What is the difference between `is` and `==`?”, “When does a generator start?” Nobody expects an essay. The interviewer wants to find out quickly whether you know the mechanism or have only learned the words, and for each question there is a second one behind it that shows the difference. This lesson has 150 of them in thirteen groups, with answers that you can say aloud.",
          "Use it like this. Cover the right column, answer aloud, then compare. A good short answer has three parts: what it is, why it is so, and one example. “`is` compares identity, `==` calls `__eq__`. So two equal lists are `==` but not `is`.” That takes eight seconds. If you do not know something, say what you do know and how you would check it. The two paragraphs above each table explain the idea behind the group, so that you do not have to learn by heart."],
      c: ["key","What, why, example: eight seconds. The second question is about the why."], on: ["q"], o: {"mem":{"l":"Ten seconds","c":["“is or ==?”","what + why + example","eight seconds, and no gap"],"hl":[2]}},
      f: [["q","mem","good","what + why + example"]], note: "a = [1]; b = [1]   # a == b: True, a is b: False", m: ["“is or ==?”","what + why + example","eight seconds, and no gap"] },
    { tag: "THEORY", n: "Names and objects", h: "Is Python pass by value or by reference?", 
      p: ["Neither fits. A name in Python is a label that points to an object. An assignment moves the label and never copies the object. When you call a function, the parameter becomes a second label for the same object. So the function can change a list that the caller sees, because it is the same list. But if it assigns something new to its parameter, only its own label moves. This is called call by sharing or pass by object reference.",
          "Nearly all questions of this group follow from that one picture. `b = a` makes no copy. `a is b` asks whether both labels are on one object. `del x` removes a label and not the object, which goes when no label is left. And “immutable” belongs to the object, not to the name: `s += \"x\"` on a string makes a new object and moves the label. If you draw labels and boxes on paper, you will not be caught out here."],
      c: ["key","Names are labels. Assignment moves a label, only methods and item assignment change an object."], on: ["core"], o: {"mem":{"l":"Names and objects","c":["def f(x): x.append(1); x = []","first the object, then only the label","the caller sees the append"],"hl":[2]}},
      f: [["core","mem","good","first the object, then only the label"]], note: "b = a; b is a   # True, one object with two names", m: ["def f(x): x.append(1); x = []","first the object, then only the label","the caller sees the append"],
      table: [["Question","Answer"],["1. By value or by reference?","By sharing: the parameter is a new name for the same object."],["2. `is` or `==`?","`is`: same object. `==`: equal content, calls `__eq__`."],["3. When do you use `is`?","With `None`, `True`/`False` as identity, sentinels, enum members."],["4. What does `b = a` copy?","Nothing. Two names, one object."],["5. What does `del x` do?","Removes the name. The object goes when nothing refers to it."],["6. Mutable built-in types?","list, dict, set, bytearray, most of your own classes."],["7. Immutable ones?","int, float, str, bytes, tuple, frozenset, bool, None."],["8. Can a tuple change?","Its slots cannot, but a list inside it can."],["9. Shallow or deep copy?","Shallow: new outer object, same elements. Deep: copies all levels."],["10. How do you copy a list?","`a[:]`, `a.copy()`, `list(a)`: all shallow. Deep: `copy.deepcopy`."],["11. Why can `256 is 256` differ from larger numbers?","CPython shares small ints. Never rely on it."],["12. What has every object?","An identity, a type and a value."]] },
    { tag: "CONCEPT", n: "Numbers", h: "Why is 0.1 + 0.2 not 0.3?", 
      p: ["An `int` in Python has any length, there is no overflow. A `float` is a 64-bit binary number according to IEEE 754, about 15 to 17 decimal digits. 0.1 has no exact binary form, just as 1/3 has no exact decimal one, so the stored value is a tiny bit off, and after the addition you see it. This is not a Python error and happens in nearly all languages. For money take `Decimal(\"0.10\")` or whole cents, for a comparison `math.isclose`.",
          "The second classic is division. `/` always gives a float, `//` rounds down, towards minus infinity, so `-7 // 2` is −4 and not −3. The rest follows the sign of the divisor: `-7 % 2` is 1. And `round` goes to the nearest even number if the value lies exactly in the middle: `round(2.5)` is 2. This is called banker’s rounding and avoids a drift when you add many rounded values."],
      c: ["warn","`Decimal(0.1)` copies the error of the float. Give a string: `Decimal(\"0.1\")`."], on: ["core"], o: {"mem":{"l":"Numbers","c":["0.1 + 0.2","binary fractions","0.30000000000000004"],"hl":[2]}},
      f: [["core","mem","good","binary fractions"]], note: "-7 // 2 == -4 and -7 % 2 == 1", m: ["0.1 + 0.2","binary fractions","0.30000000000000004"],
      table: [["Question","Answer"],["13. Can an int overflow?","No, it grows. Only memory and time limit it."],["14. Why 0.1 + 0.2 != 0.3?","Binary floats cannot store 0.1 exactly."],["15. How do you compare floats?","`math.isclose(a, b)`, with `abs_tol` near zero."],["16. What do you take for money?","`Decimal` from a string, or integer cents."],["17. `/` or `//`?","`/` always gives a float, `//` rounds down."],["18. `-7 // 2`?","−4: down means towards minus infinity."],["19. `round(2.5)`?","2: ties go to the even number."],["20. What is `True + True`?","2: bool is a subclass of int."],["21. `int(\"1_000\")`?","1000: underscores are allowed between digits."],["22. How is NaN different?","It is not equal to anything, not even itself: use `math.isnan`."],["23. `10 ** -1`?","0.1: a negative exponent gives a float."],["24. How do you get both quotient and rest?","`divmod(a, b)`."]] },
    { tag: "CONCEPT", n: "Text and bytes", h: "What is the difference between str and bytes?", 
      p: ["A `str` is a sequence of Unicode characters, more precisely code points. `bytes` is a sequence of numbers from 0 to 255. In between stands an encoding: `encode` goes from text to bytes, `decode` back. Files, sockets and databases only know bytes, so somewhere one always translates, and errors arise if both sides use different encodings. The rule is: decode at the entrance, work with `str` inside, encode at the exit, and name the encoding, nearly always UTF-8.",
          "Strings are immutable. So each `s += part` in principle makes a new string, and in a loop this can become quadratic. Collect the parts in a list and use `\"\".join(parts)`. CPython has a trick that often hides the effect, but do not rely on it. For formatting there are f-strings, `f\"{x!r}\"`, `f\"{price:.2f}\"`, `f\"{x=}\"`. Never build SQL with them, since the text then becomes part of the command. That belongs to the parameters of the database driver."],
      c: ["key","Decode at the entrance, str inside, encode at the exit."], on: ["core"], o: {"mem":{"l":"Text and bytes","c":["\"Köln\".encode(\"utf-8\")","4 characters","5 bytes"],"hl":[2]}},
      f: [["core","mem","good","4 characters"]], note: "\", \".join(parts)   # not: s += part in a loop", m: ["\"Köln\".encode(\"utf-8\")","4 characters","5 bytes"],
      table: [["Question","Answer"],["25. str or bytes?","Code points or numbers 0–255. `encode` / `decode` translate."],["26. Why are strings immutable?","They can be shared, hashed, used as keys, passed on safely."],["27. How do you join many parts?","`\"\".join(parts)`, linear instead of possibly quadratic."],["28. `\"abc\"[5]` and `\"abc\"[5:]`?","IndexError, but the slice gives an empty string."],["29. How do you reverse a string?","`s[::-1]`."],["30. `find` or `index`?","`find` returns −1, `index` raises ValueError."],["31. What does `f\"{x!r}\"` do?","It uses `repr(x)`. `f\"{x=}\"` also shows the expression."],["32. `split()` or `split(\" \")`?","Without argument: any whitespace, no empty parts."],["33. `str` or `repr`?","For people, or for developers and as unambiguous as possible."],["34. What is a raw string?","`r\"\\d\"`: the backslash is an ordinary character."],["35. How do you compare without upper and lower case?","`a.casefold() == b.casefold()`."]] },
    { tag: "CONCEPT", n: "Lists and tuples", h: "When do you take a tuple?", 
      p: ["A list is an array of references that can grow. Access by index takes the same time everywhere, and so does appending on average, since some reserve is allocated. Inserting or deleting at the front moves everything behind it, so it takes O(n). For a queue take `collections.deque`. A tuple has a fixed length and cannot be changed. So it is a bit smaller, can be hashed if its elements can, and says to the reader: these positions have a meaning. A list says: many of the same kind.",
          "The famous trap is `[[0] * 3] * 3`. The outer star copies references, so there are three names for one row. A second one is deleting while looping: the list moves together under the loop, and elements are skipped. Loop over a copy or build a new list with a comprehension. And `sort` changes the list and returns None, while `sorted` takes anything that can be looped over and returns a new list. Both are stable: equal elements keep their order."],
      c: ["warn","`xs = xs.sort()` makes xs None. Methods that change usually return None."], on: ["core"], o: {"mem":{"l":"Lists and tuples","c":["[[0] * 3] * 3","copies references","one row with three names"],"hl":[2]}},
      f: [["core","mem","good","copies references"]], note: "grid = [[0] * 3 for _ in range(3)]", m: ["[[0] * 3] * 3","copies references","one row with three names"],
      table: [["Question","Answer"],["36. List or tuple?","Many of a kind that change, or a fixed record with positions."],["37. Cost of `append` and `insert(0, x)`?","O(1) on average, O(n)."],["38. What do you take for a queue?","`collections.deque`: O(1) at both ends."],["39. `sort` or `sorted`?","In place and None, or a new list from any iterable."],["40. What does stable mean?","Equal elements keep their order. So sort by the second key first."],["41. `(1)` or `(1,)`?","An int, a tuple. The comma makes the tuple."],["42. `[[0] * 3] * 3`?","Three references to one row. Use a comprehension."],["43. Deleting while looping?","Skips elements. Loop over a copy or filter into a new list."],["44. `append` or `extend`?","One element, or all from an iterable."],["45. How do you remove duplicates and keep the order?","`list(dict.fromkeys(xs))`."],["46. `a, *b = [1, 2, 3]`?","a is 1, b is the list [2, 3]."],["47. What does `xs[1:3] = []` do?","Deletes the elements 1 and 2 in place."]] },
    { tag: "THEORY", n: "Dicts and sets", h: "What makes a good key?", 
      p: ["A dict is a hash table. From `hash(key)` follows the place, then `==` decides whether it is really this key. That is why finding takes the same time on average, no matter how large the dict is, and in the worst case, if all collide, O(n). A key must be hashable: the hash must not change as long as it lies in the dict, and equal objects must have the same hash. Lists have none, since they can change. If you define `__eq__` in a class, Python takes away `__hash__`.",
          "Since 3.7 dicts keep the order of insertion, as a promise of the language. Sets do not. Changing the size of a dict while looping over it raises a RuntimeError. For missing keys there are four ways: `d.get(k, default)`, `setdefault`, `defaultdict`, and the exception. And `1`, `1.0` and `True` are the same key, because they are equal and have the same hash. That is a favourite for output puzzles."],
      c: ["key","Equal objects need equal hashes, and the hash must not change."], on: ["core"], o: {"mem":{"l":"Dicts and sets","c":["{1: \"a\", True: \"b\"}","1 == True, same hash","{1: 'b'}"],"hl":[2]}},
      f: [["core","mem","good","1 == True, same hash"]], note: "d[key] → hash(key) → place → key == found?", m: ["{1: \"a\", True: \"b\"}","1 == True, same hash","{1: 'b'}"],
      table: [["Question","Answer"],["48. How does a dict find a key?","By `hash`, then `==`. O(1) on average."],["49. What can be a key?","Anything hashable: str, int, tuple of hashables, frozenset."],["50. Why not a list?","It can change, so its hash would change too."],["51. Is a dict ordered?","By insertion, guaranteed since 3.7."],["52. `d[k]` or `d.get(k)`?","KeyError, or None / a default."],["53. `get` or `setdefault`?","`setdefault` also stores the default."],["54. What does `defaultdict(list)` do?","It creates a list at the first `d[k]`, but not at `d.get(k)`."],["55. How do you merge two dicts?","With the operator `|` since 3.9; the right one wins."],["56. Changing while looping?","RuntimeError if the size changes. Loop over `list(d)`."],["57. What are `d.keys()`?","A live view, not a list. It supports set operations."],["58. `{}`: dict or set?","A dict. The empty set is `set()`."]] },
    { tag: "CONCEPT", n: "Functions and arguments", h: "What is wrong with `def f(x, items=[])`?", 
      p: ["Default values are calculated once, when `def` is executed, and then stored in the function object. A list there exists once for all calls, and each call that changes it leaves traces for the next one. The cure is `items=None` and `if items is None: items = []` inside. The same reason holds for `when=datetime.now()`: the time is that of the definition. If you see why, you also know the answer to “where are the defaults stored?”: in `f.__defaults__`.",
          "Then the kinds of parameters. `*args` collects additional positional ones in a tuple, `**kwargs` additional named ones in a dict. What stands after `*` can only be passed by name, what stands before `/` only by position. In the call the stars work the other way round and unpack. A function without `return` returns None. And functions are objects like others: they can be stored in a dict, passed on, returned, and they can have attributes."],
      c: ["warn","Defaults are made once at `def`. Never use a changeable object there."], on: ["trap"], o: {"mem":{"l":"Functions and arguments","c":["f(1), f(2) with items=[]","the same list in f.__defaults__","[1, 2]"],"hl":[2]}},
      f: [["trap","mem","good","the same list in f.__defaults__"]], note: "def f(pos, /, both, *, named): ...", m: ["f(1), f(2) with items=[]","the same list in f.__defaults__","[1, 2]"],
      table: [["Question","Answer"],["59. When are defaults calculated?","Once, when `def` runs. Stored in `__defaults__`."],["60. How do you avoid the list trap?","`items=None`, then create it inside."],["61. What are `*args` and `**kwargs`?","Extra positional ones as a tuple, extra named ones as a dict."],["62. What does a lone `*` do?","Everything after it must be named."],["63. And `/`?","Everything before it is positional only."],["64. What does a function without return give?","None."],["65. Lambda or def?","A lambda is one expression. Otherwise there is no difference."],["66. Can a function return several values?","One tuple, which is then unpacked."],["67. What is a first-class object?","It can be stored, passed and returned. Functions can."],["68. What does `functools.partial` do?","It fixes some arguments and gives a new callable."],["69. Is there a tail call optimisation?","No. Deep recursion raises RecursionError, by default near 1,000."],["70. What are type hints at run time?","Data in `__annotations__`. They are not checked."]] },
    { tag: "CONCEPT", n: "Scope and closures", h: "Why do all lambdas give the same number?", 
      p: ["Names are searched in the order LEGB: local, enclosing functions, global, built-in. Whether a name is local is decided when the function is compiled, not at run time: if there is an assignment anywhere in the function, it is local everywhere in it. So `print(x); x = 1` ends in an UnboundLocalError, although there is a global x. With `global` or `nonlocal` you say that the outer name is meant.",
          "A closure is a function that remembers variables of the surrounding function. It remembers the variable, not the value at the time. In `[lambda: i for i in range(3)]` all three lambdas look at the same `i`, and that is 2 at the end. The cure is `lambda i=i: i`, since a default is calculated at once, or a function that makes the function. Class bodies are special: methods do not see their names, one needs `self.x` or the name of the class."],
      c: ["key","A closure holds the variable, not its value. It is read at the time of the call."], on: ["trap"], o: {"mem":{"l":"Scope and closures","c":["[lambda: i for i in range(3)]","one variable i, now 2","2 2 2"],"hl":[2]}},
      f: [["trap","mem","good","one variable i, now 2"]], note: "fs = [lambda i=i: i for i in range(3)]   # 0 1 2", m: ["[lambda: i for i in range(3)]","one variable i, now 2","2 2 2"],
      table: [["Question","Answer"],["71. What is LEGB?","Local, Enclosing, Global, Built-in: the order of the search."],["72. When does UnboundLocalError arise?","A name is assigned in the function and read before."],["73. `global` or `nonlocal`?","Name of the module, or of the surrounding function."],["74. What is a closure?","A function plus the variables of the surrounding one that it uses."],["75. Where does it store them?","In cells: `f.__closure__`."],["76. Why do all lambdas of a loop agree?","They read the same variable, later."],["77. The cure?","`lambda i=i: …` or a factory function."],["78. Does `if` create a scope?","No. Only functions, classes, modules and comprehensions."],["79. Is the loop variable alive after the loop?","Yes with `for`, no in a comprehension."],["80. Do methods see class attributes by name?","No, only through `self.` or the class."],["81. What does `globals()` return?","The real dict of the module."]] },
    { tag: "CONCEPT", n: "Decorators", h: "What does the @ do exactly?", 
      p: ["`@timer` above `def work()` is a short form for `work = timer(work)`. It is executed once, directly after the `def`, that is, on import. The decorator gets the function and returns something that takes its place, mostly an inner function that does something before and after. With `functools.wraps` the new one takes over name, docstring and signature. If you forget it, all decorated functions are called `wrapper`, which hurts in logs and in help texts.",
          "With arguments there is one more level: `@retry(3)` first calls `retry(3)`, and what this returns is the decorator. So three functions inside each other. Several decorators are applied from the bottom to the top, and when called they run from the outside to the inside. Decorators need not be functions: any callable will do, for example a class with `__call__`. And one can decorate classes, as `@dataclass` does, which adds methods and returns the same class."],
      c: ["key","`@d` means `f = d(f)`, once at the definition. With arguments: `f = d(args)(f)`."], on: ["core"], o: {"mem":{"l":"Decorators","c":["@a above @b above def f","f = a(b(f))","b first when decorating, a first when calling"],"hl":[2]}},
      f: [["core","mem","good","f = a(b(f))"]], note: "def deco(f):  @wraps(f)  def inner(*a, **k): return f(*a, **k)", m: ["@a above @b above def f","f = a(b(f))","b first when decorating, a first when calling"],
      table: [["Question","Answer"],["82. What is a decorator?","A callable that takes a function and returns its replacement."],["83. When does it run?","Once at the definition, so usually on import."],["84. What does `functools.wraps` do?","Copies name, docstring and more, sets `__wrapped__`."],["85. How do you give it arguments?","One more level: a function that returns the decorator."],["86. Order with several?","Applied from the bottom up, called from the outside in."],["87. What does `@lru_cache` need?","Hashable arguments. It should only wrap pure functions."],["88. The trap with lru_cache on methods?","`self` is part of the key, so objects stay alive."],["89. `@property`?","Turns a method into an attribute that is calculated."],["90. `@staticmethod` or `@classmethod`?","No first argument, or the class as the first one."],["91. Can a class be a decorator?","Yes, with `__init__(f)` and `__call__`."],["92. How do you test the original?","`f.__wrapped__`."]] },
    { tag: "THEORY", n: "Iterators and generators", h: "When does the code of a generator run?", 
      p: ["An iterable can give an iterator: `__iter__`. An iterator gives the next value with `__next__` and raises StopIteration at the end. A list is an iterable but not an iterator, so one can loop over it several times. A `for` loop calls `iter()` once and then `next()` until StopIteration. A generator is the simplest way to write an iterator: a function with `yield`. Calling it runs nothing at all. Only the first `next()` runs the body up to the first `yield`.",
          "From this follow the usual questions. A generator can be used only once. It needs hardly any memory, since one value exists at a time. Errors in it appear late, at the first `next`, not at the call. `yield from` passes on everything from another iterable. And `(x for x in xs)` is a generator expression, `[x for x in xs]` a list. The first iterable of the expression is evaluated at once, everything else later."],
      c: ["warn","A generator is empty after one pass. `list(g)` twice gives the values and then `[]`."], on: ["core"], o: {"mem":{"l":"Iterators and generators","c":["g = gen()","nothing runs yet","the first next() starts the body"],"hl":[2]}},
      f: [["core","mem","good","nothing runs yet"]], note: "for x in xs:   # it = iter(xs); next(it) … until StopIteration", m: ["g = gen()","nothing runs yet","the first next() starts the body"],
      table: [["Question","Answer"],["93. Iterable or iterator?","Has `__iter__`; has `__next__` too and is used up."],["94. What ends a for loop?","StopIteration, which the loop catches."],["95. When does a generator start?","At the first `next`, not at the call."],["96. Why use one?","One value at a time: little memory, endless sequences, pipelines."],["97. Can you use it twice?","No. Call the function again."],["98. `yield` or `return`?","Pause and give out, or end. The return value stands in `StopIteration.value`."],["99. What does `yield from` do?","Passes on all values, also `send` and exceptions."],["100. What does `send(x)` do?","Continues, and the `yield` expression gives x."],["101. `range(10)`: iterator?","No, a sequence. It can be used many times and has a length."],["102. What does `zip` do with different lengths?","It stops at the shortest. `strict=True` raises."],["103. `any([])` and `all([])`?","False and True."],["104. How do you take the first five?","`itertools.islice(it, 5)`."]] },
    { tag: "CONCEPT", n: "Exceptions", h: "What are else and finally for?", 
      p: ["`try` contains as little as possible, `except` names the exact class, `else` runs if there was no error, and `finally` always runs, also with `return`, `break` or a new error. `else` keeps the line that may fail apart from the lines that only follow. A `return` in `finally` swallows a running exception and replaces every other return value. It is so confusing that Python 3.14 gives a SyntaxWarning for it. An `except:` without a class also catches KeyboardInterrupt and SystemExit, so write at least `except Exception`.",
          "The style of Python is EAFP: easier to ask forgiveness than permission. Try it and catch the error, instead of asking first with `if`, since between question and deed something can change, for example with files. If you translate an error, write `raise NewError(…) from e`, and the original remains visible. A bare `raise` passes on the same error with its traceback. Your own classes inherit from `Exception`, not from `BaseException`."],
      c: ["key","Little in `try`, exact class, `else` for the good case, `finally` always."], on: ["core"], o: {"mem":{"l":"Exceptions","c":["raise AppError() from e","e in __cause__","the traceback shows both"],"hl":[2]}},
      f: [["core","mem","good","e in __cause__"]], note: "try: … except KeyError: … else: … finally: …", m: ["raise AppError() from e","e in __cause__","the traceback shows both"],
      table: [["Question","Answer"],["105. When does `else` run?","If the try block ended without an exception."],["106. When does `finally` run?","Always, also with return, break or an error."],["107. A `return` in finally?","Swallows the exception. SyntaxWarning since 3.14."],["108. Why no bare `except:`?","It also catches KeyboardInterrupt and SystemExit."],["109. EAFP or LBYL?","Try and catch, or check first. Python prefers the first."],["110. What does `raise … from e` do?","Sets `__cause__`, both errors are shown."],["111. How do you pass an error on?","A bare `raise`: same object, same traceback."],["112. From what does your own error inherit?","From `Exception`, best through one base class of your own."],["113. Does `try` cost time?","Without an error practically nothing, since 3.11."],["114. What is an ExceptionGroup?","Several errors at once (3.11), caught with `except*`."],["115. What is `e` after the except block?","Deleted. Reading it raises NameError."]] },
    { tag: "CONCEPT", n: "Files and with", h: "What does a context manager guarantee?", 
      p: ["`with open(path) as f:` calls `__enter__` and binds its result to `f`. At the end of the block `__exit__` is called, no matter how it ends: normally, with an error, with return. So files are closed, locks released, transactions finished. `__exit__` gets the type, value and traceback of the error. If it returns True, the error is swallowed. The shortest way to write your own is `@contextlib.contextmanager` with one `yield`, and around it `try … finally`.",
          "With files three things are asked. Name the encoding, `encoding=\"utf-8\"`, since before 3.15 the default depended on the system. Loop over the file itself, `for line in f`, and only one line is in memory at a time. `read()` fetches everything. And mode \"w\" empties the file at once when it is opened, before you have written anything. If the old content matters, write to a new file and replace the old one with `os.replace`."],
      c: ["key","`__exit__` always runs. If it returns True, the exception is gone."], on: ["core"], o: {"mem":{"l":"Files and with","c":["with open(p) as f: … error","__exit__ closes the file","then the error goes on"],"hl":[2]}},
      f: [["core","mem","good","__exit__ closes the file"]], note: "@contextmanager  def timer():  start = …  try: yield  finally: print(…)", m: ["with open(p) as f: … error","__exit__ closes the file","then the error goes on"],
      table: [["Question","Answer"],["116. What does `with` guarantee?","`__exit__` runs, however the block ends."],["117. What does `as f` bind?","The result of `__enter__`, not the manager itself."],["118. How does a manager swallow an error?","`__exit__` returns True."],["119. The short way to write one?","`@contextmanager` with one `yield` in `try … finally`."],["120. How do you read a huge file?","`for line in f:`: one line at a time."],["121. `\"w\"`, `\"a\"`, `\"x\"`?","Empty and write, append, only create."],["122. Why name the encoding?","Before 3.15 the default depended on the system."],["123. Path as a string or `pathlib`?","`Path`: `/` joins, methods read, write and search."],["124. How do you ignore one certain error?","`with contextlib.suppress(FileNotFoundError):`."],["125. Several managers in one with?","Yes, with commas. They are closed in reverse order."],["126. How do you replace a file safely?","Write a new one next to it, then `os.replace`."]] },
    { tag: "CONCEPT", n: "Modules", h: "What happens on the second import?", 
      p: ["At the first `import shop` Python looks for the module along `sys.path`, compiles it to bytecode, stores that in `__pycache__`, creates a module object, puts it into `sys.modules` and then executes the file from top to bottom. The second import finds it in `sys.modules` and executes nothing. So a module is a natural singleton. This also explains circular imports: the second module gets the first one half finished, and names from its lower part do not exist yet.",
          "`if __name__ == \"__main__\":` separates running from importing: on direct start `__name__` is `\"__main__\"`, otherwise the name of the module. `from m import x` creates a name of your own for the object. If `m.x` is assigned anew later, your name still points to the old object. That is why one patches in tests where a name is used and not where it is defined."],
      c: ["key","The body of a module runs once. After that `sys.modules` answers."], on: ["core"], o: {"mem":{"l":"Modules","c":["import shop, twice","sys.modules has it","the body ran only once"],"hl":[2]}},
      f: [["core","mem","good","sys.modules has it"]], note: "if __name__ == \"__main__\": main()", m: ["import shop, twice","sys.modules has it","the body ran only once"],
      table: [["Question","Answer"],["127. What does the second import do?","Fetches the module from `sys.modules`. No code runs."],["128. What is `if __name__ == \"__main__\"`?","True only if the file was started directly."],["129. Module or package?","One file, or a folder of modules, usually with `__init__.py`."],["130. Where does Python search?","`sys.modules`, then built-in modules, then along `sys.path`."],["131. What is a circular import?","A imports B, which needs a name of A that does not exist yet."],["132. The cure?","Move the common part out, or import inside the function."],["133. What is in `__pycache__`?","Bytecode, to skip compiling. It does not run faster."],["134. What does `__all__` do?","It names what `from m import *` takes over."],["135. Why a virtual environment?","Its own packages and versions for each project."],["136. What does a lock file add?","Exact versions, so the same installation everywhere."],["137. Why is `from m import *` bad?","One cannot see where names come from, and some get overwritten."]] },
    { tag: "VERSION", n: "Modern Python", h: "“What is new that you use?”", v: "Python 3.15", 
      p: ["This question tests whether you follow the language. Have three things ready that you really use, each with the reason. For example structural pattern matching (3.10) for messages with different shapes, `ExceptionGroup` and `asyncio.TaskGroup` (3.11) for several tasks, the new syntax for type parameters (3.12). From the last versions: free-threaded builds are officially supported since 3.14, template strings with `t\"…\"` came in 3.14, and 3.15 brought explicit lazy imports, `frozendict` and UTF-8 as the default encoding.",
          "Then the typing questions. Hints are not checked at run time, tools such as mypy or Pyright do that before. `X | None` means that None is allowed, and not that the argument may be left out. A `Protocol` checks what an object can do, an `ABC` where it comes from. `Any` switches checking off, `object` allows everything in but nothing with it. If you say of one feature that you do not use it and why, it sounds more like experience than a list."],
      c: ["key","Three features with a reason of your own are better than ten names."], on: ["ex"], o: {"mem":{"l":"Modern Python","c":["“What is new?”","TaskGroup, because errors no longer get lost","reason instead of a list"],"hl":[2]}},
      f: [["ex","mem","good","TaskGroup, because errors no longer get lost"]], note: "match event: case {\"type\": \"paid\", \"id\": int(id)}: ...", m: ["“What is new?”","TaskGroup, because errors no longer get lost","reason instead of a list"],
      table: [["Question","Answer"],["138. Does Python check type hints?","No. mypy or Pyright do so before the program runs."],["139. What does `Optional[X]` mean?","None is an allowed value. It says nothing about a default."],["140. `Any` or `object`?","Checking switched off, or only what every object can do."],["141. Protocol or ABC?","By ability, or by inheritance with a check at run time."],["142. What does `:=` do?","Assigns inside an expression: `while chunk := f.read(8192):`."],["143. `match` or `if`?","`match` for shapes and taking apart, `if` for simple conditions."],["144. What does `case name:` do?","It matches everything and binds the name. Constants need a dot."],["145. dataclass or NamedTuple?","A class with fields that can change, or a tuple with names."],["146. What does `slots=True` bring?","Less memory, no unknown attributes, no `__dict__`."],["147. What does `TaskGroup` improve on `gather`?","If one task fails, the others are cancelled and awaited."],["148. Can Python run threads in parallel?","In the free-threaded build, supported since 3.14. Not in the normal one."],["149. What is a t-string?","`t\"…\"` (3.14) gives a Template and not a str, for safe HTML or SQL."],["150. What changed for `open()` in 3.15?","Without `encoding` it now takes UTF-8."]] },
    { tag: "RECAP", n: "How to practise", h: "How do 150 answers stay in your head?", 
      p: ["Not by reading. Take one group per day, cover the right column and speak. Mark the questions at which you stumbled, and take only these the next day. After two weeks everything has come round twice. For each answer ask yourself “why?” once more, since that is the second question of the interviewer. “Because it is hashable.” Why must a key be hashable? If you get to the mechanism, a different wording can no longer surprise you.",
          "In the interview itself: short answer first, then stop. If more is wanted, somebody will ask. Do not guess with a firm voice. “I am not sure about the version. I would look at the What’s New page” is a good answer, a wrong one said with confidence is not. The questions of this lesson concern functions and data. The next one goes on with classes: method resolution order, descriptors, metaclasses and the patterns that belong to them."],
      c: ["key","Speak aloud, one group per day, always one “why?” further."], on: ["q"], o: {"mem":{"l":"How to practise","c":["150 questions","one group a day, aloud","two rounds in a month"],"hl":[2]}},
      f: [["q","mem","good","one group a day, aloud"]], note: "# known: once a week    stumbled: tomorrow again", m: ["150 questions","one group a day, aloud","two rounds in a month"],
      table: [["You notice …","Do this"],["you know the word but not the reason","write five lines that prove it"],["your answer takes a minute","leave out everything after the example"],["you do not know it","say what you know and how you would check it"],["you were wrong","“Right, thank you”, correct it, go on"]] },
  ],
  code: { title: 'PYTHON', name: "prove.py", src: `"""Many answers of this lesson as lines that prove themselves."""
import copy
import math
from collections import defaultdict
from decimal import Decimal

proofs = []
def proof(number, text, ok):
    proofs.append(ok)
    print(f"{number:>3} {'ok   ' if ok else 'WRONG'} {text}")

def change(x):
    x.append(1)
    x = ["new"]                                  # moves only the local label

seen = []
change(seen)
proof(1, "the caller sees the append, not the assignment", seen == [1])
row = [[1]]
proof(9, "a shallow copy shares the elements", row.copy()[0] is row[0] and copy.deepcopy(row)[0] is not row[0])
proof(16, "Decimal from a float keeps the error", Decimal(0.1) != Decimal("0.1"))
proof(18, "// rounds down, % follows the divisor", (-7 // 2, -7 % 2) == (-4, 1))
proof(22, "NaN is not equal to itself", math.nan != math.nan)
proof(42, "one row with three names", len({id(r) for r in [[0] * 3] * 3}) == 1)
d = defaultdict(list)
d.get("a")
proof(54, "get does not create, d[k] does", "a" not in d and d["a"] == [] and "a" in d)

def remember(x, items=[]):
    items.append(x)
    return items
remember(1)
proof(59, "the default lives in the function", remember(2) == [1, 2] == remember.__defaults__[0])
proof(76, "closures read the variable later", [f() for f in [lambda: i for i in range(3)]] == [2, 2, 2])
proof(77, "a default binds at once", [f() for f in [lambda i=i: i for i in range(3)]] == [0, 1, 2])

log = []
def gen():
    log.append("started")
    yield 1
g = gen()
proof(95, "a generator starts at the first next", log == [] and next(g) == 1 and log == ["started"])
proof(103, "any and all of nothing", (any([]), all([])) == (False, True))
print(sum(proofs), "of", len(proofs), "proved")`, out: `  1 ok    the caller sees the append, not the assignment
  9 ok    a shallow copy shares the elements
 16 ok    Decimal from a float keeps the error
 18 ok    // rounds down, % follows the divisor
 22 ok    NaN is not equal to itself
 42 ok    one row with three names
 54 ok    get does not create, d[k] does
 59 ok    the default lives in the function
 76 ok    closures read the variable later
 77 ok    a default binds at once
 95 ok    a generator starts at the first next
103 ok    any and all of nothing
12 of 12 proved
` },
  codes: [{ title: 'PYTHON', name: "trainer.py", src: `"""A small trainer: what you stumble over comes back sooner."""
from collections import deque

CARDS = {"is or ==?": "identity / equality", "defaults: when?": "once, at def",
         "generator: when?": "at the first next()", "d.get or d[k]?": "default / KeyError"}

def session(cards, answers, back=2):
    """\`answers\` says for each question shown whether it was known. Wrong ones return after \`back\` cards."""
    todo, shown = deque(cards), []
    while todo:
        q = todo.popleft()
        shown.append(q)
        if not answers(q, shown.count(q)):
            todo.insert(min(back, len(todo)), q)
    return shown

# “generator” is known only at the third time
order = session(CARDS, lambda q, times: not q.startswith("gen") or times == 3)
for n, q in enumerate(order, 1):
    print(n, q, "→", CARDS[q])`, out: `1 is or ==? → identity / equality
2 defaults: when? → once, at def
3 generator: when? → at the first next()
4 d.get or d[k]? → default / KeyError
5 generator: when? → at the first next()
6 generator: when? → at the first next()
` }],
  quiz: [["What is the best form of a short answer?",["A definition from the documentation","What, why, one example, then stop","Everything you know about the topic"],1,"About eight seconds. If more is wanted, somebody will ask."],["“Is Python pass by reference?” What fits best?",["Yes, always","No, by value","The parameter becomes a new name for the same object"],2,"So a change of the object is seen by the caller, a new assignment is not."],["You are not sure in which version something came. What do you say?",["A number with a firm voice","“I am not sure, I would look at What’s New”","Nothing"],1,"A wrong answer said with confidence costs more than an honest one."]],
  cheat: ["Answer: what, why, example, stop.","Names are labels: assignment moves them, methods change the object.","`is` identity, `==` equality; `is` only for None, sentinels, enums.","Defaults are made once at `def`; closures hold the variable, not the value.","Key: hashable, equal objects have equal hashes. Dicts keep insertion order (3.7).","Generator: starts at the first `next`, usable once.","`finally` always runs; `raise … from e` keeps the cause; `__exit__` returning True swallows.","Second import: from `sys.modules`, no code runs."],
}),
/* == end interview-core-python == */
/* == interview-concurrency-internals == */
'interview-concurrency-internals': lesson({
  min: 40,
  learn: ["Explain the GIL in two minutes, including what it does not protect","Choose between threads, processes and asyncio with a reason","Show a lost update and repair it","Explain the event loop, tasks, TaskGroup and cancellation","Describe reference counting, the cycle collector and typical leaks","Answer “make it faster” with a measurement first"],
  met: ["Input", "Operation", "Result"],
  boxes: [["gil","GIL","lock","one thread in the interpreter"],["loop","Event loop","loop","tasks that wait"],["mem","Memory","layers","counting and cycles"],["speed","Speed","gauge","measure first"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Wait or calculate?", h: "What does the program spend its time on?", 
      p: ["“The program downloads 500 files and then resizes 500 pictures. How do you make it faster?” A good answer begins with a separation. The download waits: for the network, for the other computer. The resizing calculates: the processor is busy. Waiting can be overlapped with threads or asyncio, even on one core. Calculating needs more cores, so processes, or a library that does the work outside the interpreter. Nearly every concurrency question can be opened with this one sentence.",
          "This lesson takes the questions in the order in which they are usually asked: GIL, threads, processes, asyncio, then memory and speed. Each step gives the mechanism and then short questions with answers. Cover the right column and speak aloud. Be careful with absolute sentences. “Threads are useless in Python” is as wrong as “asyncio is faster”. What interviewers want to hear is under which condition a sentence is true."],
      c: ["key","First separate waiting from calculating. The tool follows from that."], on: ["speed"], o: {"mem":{"l":"Wait or calculate?","c":["500 downloads, 500 resizes","waiting, calculating","asyncio or threads, then processes"],"hl":[2]}},
      f: [["speed","mem","good","waiting, calculating"]], note: "waits → asyncio / threads      calculates → processes / native code", m: ["500 downloads, 500 resizes","waiting, calculating","asyncio or threads, then processes"] },
    { tag: "THEORY", n: "The GIL", h: "“What is the GIL?”", 
      p: ["The global interpreter lock is a lock in CPython, the usual Python. Only the thread that holds it may execute Python bytecode. It exists because every object has a reference count, and without a lock two threads could spoil this count. A thread gives the lock up when it waits, for a file, a socket or `sleep`, and otherwise is asked to do so after about five milliseconds. Many native libraries, such as NumPy or zlib, also give it up while they calculate.",
          "From this follow three sentences. Pure Python calculations do not get faster by threads. Waiting does get faster, since the lock is free meanwhile. And the GIL does not protect your data: it guards the inside of the interpreter, but a change of threads can come between reading and writing of `n += 1`. This third point is the one that is most often missing. Add that there has been a build without the GIL since 3.13, and the answer is complete."],
      c: ["warn","The GIL protects the interpreter, not your data. `n += 1` still needs a lock."], on: ["gil"], o: {"mem":{"l":"The GIL","c":["n += 1","read, add, write","a switch in between loses one update"],"hl":[2]}},
      f: [["gil","mem","good","read, add, write"]], note: "sys.getswitchinterval()   # 0.005 seconds", m: ["n += 1","read, add, write","a switch in between loses one update"],
      table: [["Question","Answer"],["Why does the GIL exist?","It protects reference counts and other inner states cheaply."],["When is it released?","At waiting for I/O, in many native libraries, and on request after about 5 ms."],["Do threads help with calculations?","Not in pure Python. With NumPy or hashing of large data, yes."],["Is it part of the language?","No, of CPython. Jython and IronPython have none."],["Does it make code thread-safe?","No. Only single steps of built-in types are safe in practice."]] },
    { tag: "CONCEPT", n: "Threads and locks", h: "How is an update lost, and what helps?", 
      p: ["Two threads read the balance 100, both add 10, both write 110. One deposit is gone. This is called a race condition: the result depends on who is faster. The repair is a `Lock` around everything that belongs together, reading, deciding and writing, with `with lock:`, so that it is released after an exception as well. A lock around only the writing does not help. The better design is often without shared data: the threads pass their work through a `queue.Queue`, and one alone changes the state.",
          "A deadlock arises if A holds lock 1 and waits for 2, while B holds 2 and waits for 1. The usual rule against it: always take locks in the same order. Further, hold them only shortly and never call foreign code meanwhile. In the daily work one does not start threads by hand but uses `ThreadPoolExecutor`, which limits their number and passes on exceptions when `result()` is asked for. Whoever forgets `result()` never sees the error."],
      c: ["key","The lock surrounds reading, deciding and writing. Better still: a queue and no shared state."], on: ["gil"], o: {"mem":{"l":"Threads and locks","c":["100, two deposits of 10","both read 100","110 instead of 120"],"hl":[2]}},
      f: [["gil","mem","good","both read 100"]], note: "with lock:  balance += amount", m: ["100, two deposits of 10","both read 100","110 instead of 120"],
      table: [["Question","Answer"],["What is a race condition?","The result depends on the order of the threads."],["Lock or RLock?","The same thread may take an RLock several times."],["How do you avoid a deadlock?","The same order of locks everywhere, short holding, timeouts."],["What is a daemon thread?","It does not keep the program alive and is cut off at the end."],["What is `threading.local`?","An own value for each thread. For asyncio: `ContextVar`."],["Where does an exception in a pool go?","Into the Future. It appears at `result()`."]] },
    { tag: "CONCEPT", n: "Processes", h: "What does a second process cost?", 
      p: ["Each process has its own interpreter and its own GIL, so eight processes can calculate on eight cores. The price is the separation. Nothing is shared, and arguments and results are packed with pickle, sent, and unpacked. Starting costs time and each one needs memory. So the pieces must be large: sending a million numbers one by one is slower than a loop. With `ProcessPoolExecutor.map` the parameter `chunksize` packs many small tasks into one parcel.",
          "Three traps are asked. The function must be importable, a lambda cannot be pickled. The program needs `if __name__ == \"__main__\":`, since with the start method spawn each child imports the file again. And a change of a global variable in the child is not seen by the parent. On Linux the standard was fork, a copy of the running process. That is dangerous together with threads, and since 3.14 it is forkserver. On Windows and macOS it is spawn."],
      c: ["warn","Every argument travels by pickle. Many tiny tasks make processes slower than a loop."], on: ["gil"], o: {"mem":{"l":"Processes","c":["pool.map(f, million, chunksize=1000)","1000 parcels instead of a million","the cores calculate, not the transport"],"hl":[2]}},
      f: [["gil","mem","good","1000 parcels instead of a million"]], note: "if __name__ == \"__main__\":  with ProcessPoolExecutor() as pool: …", m: ["pool.map(f, million, chunksize=1000)","1000 parcels instead of a million","the cores calculate, not the transport"],
      table: [["Question","Answer"],["Why can a lambda not be sent?","pickle stores functions by name, and a lambda has none that can be imported."],["What do spawn and fork do?","Start fresh and import, or copy the running process."],["How do processes share large data?","`shared_memory`, a file with mmap, or a database."],["How many processes?","About as many as cores for calculations."],["What does a subinterpreter offer?","An own GIL in the same process, in the library since 3.14."]] },
    { tag: "CONCEPT", n: "The event loop", h: "How can one thread serve 10,000 connections?", 
      p: ["Because connections mostly wait. asyncio has a loop in one thread. It holds a list of tasks that are ready, takes the first and lets it run until its next real waiting. There the task gives control back, and the loop takes the next one. The operating system reports which sockets have news, and their tasks get on the list again. A waiting task costs a few kilobytes, a thread needs much more and is switched by the system.",
          "The switch happens only at `await`, and only if there is really something to wait for. So between two `await`s nobody interferes, which makes many races impossible, but not all: whoever reads a value, awaits, and then writes has the same lost update as with threads. `async def` creates a coroutine function. Its call runs nothing, it only gives a coroutine object. It runs when it is awaited or put into a task. This is the most frequent mistake of beginners."],
      c: ["key","One thread, many waiting tasks. The switch happens only at an `await` that really waits."], on: ["loop"], o: {"mem":{"l":"The event loop","c":["fetch(url) without await","only a coroutine object","“was never awaited”"],"hl":[2]}},
      f: [["loop","mem","good","only a coroutine object"]], note: "ready list → run until await → next task → … → ask the system for news", m: ["fetch(url) without await","only a coroutine object","“was never awaited”"],
      table: [["Question","Answer"],["Coroutine, task, future?","A paused function, a coroutine the loop drives, a place for a later result."],["What does `await x` do?","Runs x, or waits for it, and gives control back if it must wait."],["Is there a race in asyncio?","Yes, if an await stands between reading and writing. `asyncio.Lock`."],["Is asyncio faster?","Not at calculating. It holds many waiting connections cheaply."],["What is `uvloop`?","A faster loop written in Cython, on libuv."]] },
    { tag: "CONCEPT", n: "Tasks and cancelling", h: "What do `gather` and `TaskGroup` do with errors?", 
      p: ["`await a(); await b()` runs one after the other. Together they run only as tasks: `asyncio.gather(a(), b())` or, since 3.11, a `TaskGroup`. The difference is shown by an error. With gather the exception comes out at once, but the other tasks go on running, unnoticed. With `return_exceptions=True` errors stand among the results. A TaskGroup cancels the remaining tasks, waits until they are finished, and raises an ExceptionGroup, which you catch with `except*`. So no task gets lost.",
          "Cancelling is an exception too: `task.cancel()` raises `CancelledError` in the task at its next await. It can clean up in `finally` and must pass the exception on. Whoever swallows it makes timeouts useless, since `asyncio.timeout(5)` works with it. It inherits from BaseException, so `except Exception` does not catch it. And keep a reference to a task made with `create_task`: the loop holds it only weakly, and it could vanish in the middle of the work."],
      c: ["warn","Never swallow `CancelledError`. And keep a reference to every task you create."], on: ["loop"], o: {"mem":{"l":"Tasks and cancelling","c":["TaskGroup, one task fails","the others are cancelled and awaited","ExceptionGroup, no leftover"],"hl":[2]}},
      f: [["loop","mem","good","the others are cancelled and awaited"]], note: "async with asyncio.TaskGroup() as tg: a = tg.create_task(f())", m: ["TaskGroup, one task fails","the others are cancelled and awaited","ExceptionGroup, no leftover"],
      table: [["Question","Answer"],["gather or TaskGroup?","TaskGroup: an error cancels the rest. gather lets it go on."],["How do you limit 1000 requests?","`asyncio.Semaphore(20)`, or 20 workers at a queue."],["How do you set a time limit?","`async with asyncio.timeout(5):`"],["What does `shield` do?","Protects the inner task from the cancelling of the outer one."],["In which order does gather return?","In that of the arguments, not of finishing."]] },
    { tag: "PROBLEM", n: "The blocked loop", h: "Why does one request stop all others?", 
      p: ["“Our async service answers all requests slowly as soon as somebody creates a report.” The reason is nearly always a call that does not give control back: `time.sleep`, `requests.get`, a synchronous database driver, or two seconds of pure calculation. The loop has only one thread. While this call runs, nobody else is served, not even the health check. `async def` in front of a function does not change this. What counts is whether an `await` that really waits stands inside.",
          "You find it with the debug mode, `asyncio.run(main(), debug=True)`: it reports steps that take longer than 100 milliseconds. Repair in this order. Take an async library, for example httpx instead of requests. If there is none, put the call into a thread with `await asyncio.to_thread(f, x)`. If it calculates, use a process pool with `run_in_executor`, since a thread would still fight for the GIL. In FastAPI a normal `def` is put into a thread automatically."],
      c: ["warn","`time.sleep` in `async def` stops everybody. Async library, `to_thread`, or a process pool."], bad: ["loop"], o: {"mem":{"l":"The blocked loop","c":["requests.get in async def","the loop stands still","await asyncio.to_thread(requests.get, url)"],"hl":[2]}},
      f: [["loop","mem","bad","the loop stands still"]], note: "PYTHONASYNCIODEBUG=1   # Executing <Task …> took 2.013 seconds", m: ["requests.get in async def","the loop stands still","await asyncio.to_thread(requests.get, url)"],
      table: [["Question","Answer"],["What blocks the loop?","Everything that takes long without awaiting."],["How do you find it?","Debug mode, or measure how late a `sleep(0.1)` wakes up."],["Calculation in an async service?","A process pool or a job queue."],["Does `await asyncio.sleep(0)` help?","It lets others run once. For long loops an emergency aid."]] },
    { tag: "TRADE-OFF", n: "Which one?", h: "Threads, processes, asyncio: how do I decide?", 
      p: ["Four questions in this order. Does it calculate in pure Python? Then processes, or first a better algorithm or NumPy. Does it wait for few things, or are the libraries synchronous? Then a thread pool, it fits into existing code. Does it wait for hundreds or thousands of things, and are there async libraries? Then asyncio. Must the work survive a restart, or may it run on another computer? Then none of the three, but a job queue with workers.",
          "State the price each time. Threads: races, and memory per thread. Processes: transport by pickle, start time, memory. asyncio: it spreads through the whole code, since only async functions can await, and one blocking call hurts all. A mixture is normal: an async web service with a thread pool for an old library and a job queue for reports. Say also when you would do nothing: if the program runs once at night for ten minutes, a plain loop is the best solution."],
      c: ["key","Calculates: processes. Few waits: threads. Many waits: asyncio. Must survive: a job queue."], on: ["loop"], o: {"mem":{"l":"Which one?","c":["5000 slow APIs, httpx","asyncio with a Semaphore","one thread is enough"],"hl":[2]}},
      f: [["loop","mem","good","asyncio with a Semaphore"]], note: "ThreadPoolExecutor | ProcessPoolExecutor | asyncio | Celery", m: ["5000 slow APIs, httpx","asyncio with a Semaphore","one thread is enough"],
      table: [["Situation","Choice"],["20 files from a slow server, with requests","Thread pool"],["5000 open connections","asyncio"],["Scale 10,000 pictures","Process pool, or a native library in threads"],["Send an e-mail after an order","Job queue, it must survive a restart"],["One script, 30 seconds a day","A loop"]] },
    { tag: "VERSION", n: "Without the GIL", h: "What changes with free threading?", v: "3.14", 
      p: ["PEP 703 described a CPython without the GIL. Since 3.13 there has been such a build as an experiment, and since 3.14 it is officially supported, though it is not the standard: one installs it separately, `python3.14t`. In it threads really calculate at the same time. Reference counts are split between the owning thread and the others, and built-in containers have locks of their own. A program with one thread runs somewhat slower in it.",
          "What does this mean for your answer? Races that were rare become frequent, since threads really run at the same time. Whoever wrote correct locks has nothing to fear. Extension modules must be built for it. If one is imported that does not declare its support, the GIL is switched on again, with a warning. You can ask with `sys._is_gil_enabled()`. A careful final sentence is good: “I would measure it for calculations with many threads, but I would not change a normal web service for it.”"],
      c: ["key","Officially supported since 3.14, but a separate build. Locks are needed more than before."], on: ["gil"], o: {"mem":{"l":"Without the GIL","c":["python3.14t, 4 threads calculate","no GIL","up to about 4 cores busy, races more frequent"],"hl":[2]}},
      f: [["gil","mem","good","no GIL"]], note: "sys._is_gil_enabled()   # False in a free-threaded build", m: ["python3.14t, 4 threads calculate","no GIL","up to about 4 cores busy, races more frequent"] },
    { tag: "THEORY", n: "Memory", h: "When is an object deleted?", 
      p: ["CPython counts references. Each name, each list entry, each attribute that points at an object adds one. If the count falls to zero, the object is freed at once, not some time later. That is why `del x` deletes only the name, and why a file is mostly closed when its last name goes. But rely on `with` anyway, since other Pythons do it differently and an exception can keep the object alive through its traceback.",
          "Counting cannot see cycles: a parent that knows its child and a child that knows its parent hold each other alive. For this there is a second mechanism, the garbage collector in the module `gc`. From time to time it searches for groups that are reachable only from inside. It works by generations, since most objects die young. With `weakref` you avoid the cycle: the child knows its parent only weakly. Small numbers and some strings exist only once and live for ever, which is why `is` seems to work with them."],
      c: ["key","Count zero: gone at once. Cycles: later, by the collector. `del` removes a name, not an object."], on: ["mem"], o: {"mem":{"l":"Memory","c":["parent ↔ child, both names deleted","counts stay at 1","only gc.collect() finds them"],"hl":[2]}},
      f: [["mem","mem","good","counts stay at 1"]], note: "gc.collect()   weakref.ref(obj)()   # None if it is gone", m: ["parent ↔ child, both names deleted","counts stay at 1","only gc.collect() finds them"],
      table: [["Question","Answer"],["How does Python free memory?","Reference counting, plus a collector for cycles."],["What does `del x` do?","It removes the name. The object goes if nobody else has it."],["What is a weak reference?","One that does not count. It gives None when the object is gone."],["Why does the process not shrink?","The allocator keeps partly used blocks for later."],["What does `sys.getsizeof` leave out?","The contents: a list counts only its places."]] },
    { tag: "CONCEPT", n: "Leaks", h: "“The memory grows and grows. Why?”", 
      p: ["In Python a leak is mostly not lost memory, but memory that somebody still holds. The usual suspects: a global dict used as a cache without a limit, `@lru_cache(maxsize=None)` on a method, which keeps every `self` alive, listeners that are never removed, a list of all requests “for the statistics”, a stored exception with its traceback and all local variables in it. And lists of a whole table where a generator would have been enough.",
          "Go about it like this. First see whether it grows with the requests or only at the start. Then compare two snapshots with `tracemalloc`: the difference names the line that allocated the memory. With `gc.get_referrers` or the package objgraph you see who holds the object. As a repair give caches an upper limit, use `WeakKeyDictionary` for additional data on objects, and generators for rows. Workers that restart after a number of requests are a bandage, but an honest one, if a foreign library leaks."],
      c: ["warn","`@cache` on a method keeps every object alive. Use `cached_property` or a limit."], on: ["mem"], o: {"mem":{"l":"Leaks","c":["snapshot, 1000 requests, snapshot","compare_to(…, \"lineno\")","the line that holds the memory"],"hl":[2]}},
      f: [["mem","mem","good","compare_to(…, \"lineno\")"]], note: "tracemalloc.start(); a = tracemalloc.take_snapshot()", m: ["snapshot, 1000 requests, snapshot","compare_to(…, \"lineno\")","the line that holds the memory"],
      table: [["Question","Answer"],["Can Python leak?","Yes: objects that are still reachable but no longer needed."],["What is the usual cause?","Caches and lists without a limit, listeners, stored exceptions."],["Which tool first?","`tracemalloc`, two snapshots compared."],["How do you read a 10 GB file?","Line by line, with a generator."]] },
    { tag: "THEORY", n: "How Python runs", h: "Is Python interpreted or compiled?", 
      p: ["Both. The source text is first turned into a tree, then into bytecode, small instructions for a virtual machine, and stored in `__pycache__` for imported modules. The interpreter executes these instructions. Local variables are places with numbers, `LOAD_FAST`, global names are looked up in a dict. That is one of the reasons why code in a function is faster than at the top of a file. With `dis.dis(f)` you can look at it.",
          "Since 3.11 the interpreter specializes itself: if an addition has seen integers several times, the instruction is replaced by a fast one for integers, and changed back if it does not fit. That made programs clearly faster without any change of the code. A JIT compiler has been included as an experiment since 3.13. PyPy is another Python with a mature JIT, very fast at pure loops, but not always fitting for extension modules. You need no numbers here, but you should know the terms."],
      c: ["key","Source → bytecode → virtual machine. Since 3.11 the instructions adapt to the types they see."], on: ["speed"], o: {"mem":{"l":"How Python runs","c":["a + b with integers, often","BINARY_OP becomes BINARY_OP_ADD_INT","no search for the type"],"hl":[2]}},
      f: [["speed","mem","good","BINARY_OP becomes BINARY_OP_ADD_INT"]], note: "python -m dis file.py     __pycache__/mod.cpython-314.pyc", m: ["a + b with integers, often","BINARY_OP becomes BINARY_OP_ADD_INT","no search for the type"],
      table: [["Question","Answer"],["What is in a `.pyc`?","Bytecode, not machine code. It saves the translation, not the run time."],["Why are locals faster than globals?","A place with a number instead of a dict lookup."],["Why is a loop slower than in Java?","Types are checked at run time, each number is an object, mostly no JIT."],["CPython, PyPy, Cython?","The usual one, one with a JIT, a compiler of Python-like code to C."]] },
    { tag: "INTERVIEW", n: "“Make it faster”", h: "In which order do I go about it?", 
      p: ["The wrong answer begins with a trick, the right one with a question: “How slow is it, how fast must it be, and where is the time spent?” Then measure: `cProfile` for functions, `py-spy` for a running process without a change, `timeit` for small comparisons. Often one place takes most of the time. In web services it is mostly the database: hundreds of queries instead of one, a missing index. No thread helps with that.",
          "Then comes the order: do less (cache, no double work), a better algorithm or container (set instead of list), work in one go (one query, NumPy instead of a loop), and only then more cores or native code. Name Amdahl’s law in one sentence: if 80 % can run in parallel, the limit is five times, however many cores there are. Finally measure again and say the number. “From 12 to 0.8 seconds, by one JOIN” is a sentence that is remembered."],
      c: ["key","Ask for the target, measure, do less, better algorithm, in one go, then more cores."], on: ["speed"], o: {"mem":{"l":"“Make it faster”","c":["80 % in parallel, endless cores","1 / (1 − 0.8)","at most 5 times faster"],"hl":[2]}},
      f: [["speed","mem","good","1 / (1 − 0.8)"]], note: "python -m cProfile -s cumtime app.py     py-spy top --pid 4711", m: ["80 % in parallel, endless cores","1 / (1 − 0.8)","at most 5 times faster"],
      table: [["Question","Answer"],["Which profiler?","cProfile for a run, py-spy for a running process."],["The quickest win?","Often `x in set` instead of `x in list`, or one query instead of N."],["When is native code worth it?","If a small hot loop remains after everything else."],["Why `timeit` and not `time`?","It repeats, switches off gc and uses the best clock."]] },
    { tag: "RECAP", n: "The map", h: "What must sit?", 
      p: ["Begin with waiting or calculating. The GIL lets one thread at a time run bytecode, is given up while waiting, and protects no data of yours. A lock surrounds reading, deciding and writing. Processes have a GIL each and pay by pickle. The event loop switches only at `await`, so a blocking call stops all. A TaskGroup leaves no task behind, and CancelledError is passed on. These are the sentences for the first half.",
          "The second half: references are counted, cycles are found by the collector, a leak is mostly a forgotten cache. Source becomes bytecode, and the interpreter adapts to types. For speed: measure, do less, better algorithm, in one go, more cores. Practise by drawing the lost update on paper, with threads and with coroutines, and explain it aloud in one minute. The next lesson covers what you build with it: Django, FastAPI, Flask, SQLAlchemy and Celery."],
      c: ["key","Waiting or calculating, GIL, lock, pickle, await, TaskGroup, counting, measuring."], on: ["gil"], o: {"mem":{"l":"The map","c":["any concurrency question","does it wait or calculate?","the tool, and its price"],"hl":[2]}},
      f: [["gil","mem","good","does it wait or calculate?"]], note: "wait: asyncio, threads     calculate: processes     survive: job queue", m: ["any concurrency question","does it wait or calculate?","the tool, and its price"],
      table: [["Keyword","One sentence"],["GIL","one thread runs bytecode; released while waiting"],["race","an await or a switch between reading and writing"],["blocked loop","a slow call without await stops everybody"],["gc","only for cycles; the rest goes by counting"],["speed","measure first, then do less"]] },
  ],
  code: { title: 'PYTHON', name: "loop_facts.py", src: `"""Four facts about asyncio that can be proved without a clock."""
import asyncio

log = []

async def worker(name, steps):
    for i in range(steps):
        log.append(f"{name}{i}")
        await asyncio.sleep(0)                   # gives control back
    return name.upper()

balance = 100
async def deposit(amount, lock=None):
    global balance
    if lock:
        async with lock:
            await deposit(amount)
        return
    seen = balance
    await asyncio.sleep(0)                       # a switch between reading and writing
    balance = seen + amount

async def fails():
    await asyncio.sleep(0)
    raise ValueError("broken")

async def long(name):
    try:
        await asyncio.sleep(60)
    except asyncio.CancelledError:
        log.append(f"{name} cancelled")
        raise                                    # never swallow it

async def main():
    global balance
    print("1", await asyncio.gather(worker("a", 2), worker("b", 3)), log)

    await asyncio.gather(*(deposit(10) for _ in range(5)))
    print("2 five deposits of 10, no lock:", balance)
    balance, lock = 100, asyncio.Lock()
    await asyncio.gather(*(deposit(10, lock) for _ in range(5)))
    print("  with a lock:", balance)

    log.clear()
    try:
        async with asyncio.TaskGroup() as tg:
            tg.create_task(long("c"))
            tg.create_task(fails())
    except* ValueError as group:
        print("3", [str(e) for e in group.exceptions], log)

    coro = worker("d", 1)
    print("4 a call runs nothing:", type(coro).__name__, "d0" in log)
    coro.close()

await main()`, out: `1 ['A', 'B'] ['a0', 'b0', 'a1', 'b1', 'b2']
2 five deposits of 10, no lock: 110
  with a lock: 150
3 ['broken'] ['c cancelled']
4 a call runs nothing: coroutine False
` },
  codes: [{ title: 'PYTHON', name: "memory_facts.py", src: `"""Counting, cycles, weak references and a leak."""
import dis
import functools
import gc
import weakref

class Node:
    def __init__(self, name):
        self.name, self.other = name, None

gc.disable()                                     # so that only we call it
a = Node("a")
seen = weakref.ref(a)
b = a
del a
print("one name deleted, alive:", seen() is not None)
del b
print("the last one deleted, alive:", seen() is not None)

x, y = Node("x"), Node("y")
x.other, y.other = y, x                          # a cycle
seen = weakref.ref(x)
del x, y
print("cycle without names, alive:", seen() is not None)
gc.collect()
print("after gc.collect(), alive:", seen() is not None)

class Report:
    @functools.cache                             # the cache holds self
    def total(self):
        return 42

r = Report()
r.total()
seen = weakref.ref(r)
del r
gc.collect()
print("cached method, alive:", seen() is not None)
Report.total.cache_clear()
print("cache cleared, alive:", seen() is not None)
gc.enable()

count = 0
def add_global():
    global count
    count += 1
names = [i.opname for i in dis.get_instructions(add_global)]
print("count += 1 reads and writes:", "LOAD_GLOBAL" in names, "STORE_GLOBAL" in names)`, out: `one name deleted, alive: True
the last one deleted, alive: False
cycle without names, alive: True
after gc.collect(), alive: False
cached method, alive: True
cache cleared, alive: False
count += 1 reads and writes: True True
` }, { title: 'PYTHON', name: "pools.py", local: "starts threads]", src: `"""Threads help with waiting, a lock helps with counting."""
import threading
import time
from concurrent.futures import ThreadPoolExecutor

def wait(n):
    time.sleep(0.05)
    return n * n

start = time.perf_counter()
with ThreadPoolExecutor(10) as pool:
    squares = list(pool.map(wait, range(10)))
together = time.perf_counter() - start
print(squares, "| faster than one after the other:", together < 0.4)

total, lock = 0, threading.Lock()
def add(times):
    global total
    for _ in range(times):
        with lock:
            total += 1
with ThreadPoolExecutor(4) as pool:
    list(pool.map(add, [5_000] * 4))
print("with a lock:", total)

with ThreadPoolExecutor(1) as pool:
    future = pool.submit(int, "x")               # nothing is reported here
print("hidden error:", type(future.exception()).__name__)`, out: `[0, 1, 4, 9, 16, 25, 36, 49, 64, 81] | faster than one after the other: True
with a lock: 20000
hidden error: ValueError
` }],
  quiz: [["Which sentence about the GIL is right?",["It makes `n += 1` safe in threads","It is given up while a thread waits for the network","It is part of the language definition"],1,"That is why threads help with waiting. Your data still need a lock."],["An `async def` handler calls `requests.get`. What happens?",["The loop stands still until the answer arrives","Python puts the call into a thread by itself","A SyntaxError"],0,"Without await no control goes back. Use an async library or to_thread."],["`del x` for an object that also lies in a list: what happens?",["The object is deleted","Only the name disappears, the object lives on","The collector deletes it at the next run"],1,"The list still counts as a reference."]],
  cheat: ["First question: does it wait or calculate?","GIL: one thread runs bytecode, released while waiting, does not protect your data.","Calculates: processes (pickle, `__main__`). Few waits: threads. Many waits: asyncio. Must survive: job queue.","Race: read, switch, write. Lock around all three. Also possible with an `await` in between.","A blocking call in `async def` stops all: async library, `asyncio.to_thread`, process pool.","TaskGroup cancels the rest at an error; `gather` lets it run. Pass on `CancelledError`.","Memory: counting, `gc` for cycles, `weakref`. Leak: a cache without a limit, `tracemalloc`.","Faster: target, measure, do less, better algorithm, in one go, more cores."],
}),
/* == end interview-concurrency-internals == */
/* == interview-web-python == */
'interview-web-python': lesson({
  min: 40,
  learn: ["Tell the path of a request from the browser to the database and back","Recognise N+1 and repair it in Django and SQLAlchemy","Explain sessions, transactions and lost updates in a web application","Say when FastAPI uses a thread and what Depends does","Describe what a job queue guarantees and why tasks must be idempotent","Choose between Django, FastAPI and Flask with a reason"],
  met: ["Input", "Operation", "Result"],
  boxes: [["web","Request","route","server, middleware, view"],["db","Data","db","ORM, session, transaction"],["job","Jobs","loop","queue and worker"],["safe","Security","lock","login, CSRF, SQL"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "One request", h: "What happens after the click?", 
      p: ["“A user clicks on Buy. Tell me everything that happens until the answer is there.” This question suits every framework. The browser sends HTTP to a reverse proxy, such as nginx, which ends TLS and delivers static files. An application server, gunicorn or uvicorn, passes the request to your code by WSGI or ASGI. Middlewares run, the router finds the function, the input is checked, a session talks to the database, the answer is written as JSON or HTML, and middlewares see it on the way back.",
          "Whoever tells this path calmly offers the interviewer ten places for the next question. So this lesson follows it: the server, the framework, the database, the jobs behind it, and security. The tables hold the short questions. You need not know all three frameworks equally well. Say honestly which one you have worked with, and explain the ideas, which are the same in all of them. The programs here run without any installed package, so that the ideas can be seen bare."],
      c: ["key","Tell the path: proxy, server, middleware, router, check, database, answer."], on: ["web"], o: {"mem":{"l":"One request","c":["POST /orders","through six stations","201 Created and a job for the e-mail"],"hl":[2]}},
      f: [["web","mem","good","through six stations"]], note: "browser → nginx → uvicorn → middleware → route → service → database", m: ["POST /orders","through six stations","201 Created and a job for the e-mail"] },
    { tag: "THEORY", n: "WSGI and ASGI", h: "What lies between server and framework?", 
      p: ["WSGI is an agreement from the year 2003: the application is a function `app(environ, start_response)`, which returns the body. One call handles one request, and the worker is occupied until the end. Flask uses it, and Django can. ASGI is the successor for async: `async def app(scope, receive, send)`. Here messages are received and sent, so that WebSockets and long streams work, and one worker can serve many waiting requests. FastAPI and Starlette build upon it, and Django offers it too.",
          "The agreement has one big advantage: every server can run every framework. Gunicorn starts several worker processes, so that more than one core works and a crash hits only one of them. The rule of thumb for the number of synchronous workers is two times the cores plus one, then measure. The development server of a framework is never used in production, it is neither fast nor safe enough. With a memory leak in a library `--max-requests` restarts workers from time to time."],
      c: ["key","WSGI: one call per request. ASGI: messages, so also WebSockets and many waiting requests."], on: ["web"], o: {"mem":{"l":"WSGI and ASGI","c":["4 cores, synchronous","2 × 4 + 1","9 workers as a starting point"],"hl":[2]}},
      f: [["web","mem","good","2 × 4 + 1"]], note: "gunicorn shop.wsgi -w 9     uvicorn shop:app --workers 4", m: ["4 cores, synchronous","2 × 4 + 1","9 workers as a starting point"],
      table: [["Question","Answer"],["WSGI or ASGI?","A synchronous call per request, or async messages with WebSockets."],["Why nginx in front?","TLS, static files, slow clients, limits, several servers."],["Why several workers?","Several cores, and one crash does not stop all."],["What is a middleware?","A layer around the application: sees each request and each answer."]] },
    { tag: "CONCEPT", n: "Django", h: "What does Django bring, and how does a request run?", 
      p: ["Django comes complete: ORM with migrations, admin, forms, templates, users and permissions, protection against the usual attacks. A request goes through the list `MIDDLEWARE` from top to bottom, then `urls.py` finds the view, the view uses models and templates, and the answer goes through the same middlewares from bottom to top. Therefore their order matters: the authentication needs the session, so it stands after it. Django calls its structure model, template, view, where the view is what others call a controller.",
          "Often asked is where the logic belongs. Not into the view, since then it cannot be reused by a command or a job, and not into signals, since nobody sees them in the code. Good places are methods of the model or its manager, or simple functions in a `services.py`. Migrations are files that belong into git. In a running system a change goes in small steps: add a column that may be empty, deploy code that fills it, later demand it."],
      c: ["key","Middlewares: down in the order of the list, back up in the opposite one. Logic into services, not into views."], on: ["web"], o: {"mem":{"l":"Django","c":["new required column","nullable, fill, then NOT NULL","no downtime"],"hl":[2]}},
      f: [["web","mem","good","nullable, fill, then NOT NULL"]], note: "python manage.py makemigrations     python manage.py migrate", m: ["new required column","nullable, fill, then NOT NULL","no downtime"],
      table: [["Question","Answer"],["What is a QuerySet?","A lazy query. It runs when it is looped over, counted, sliced with a step or printed."],["`null=True` or `blank=True`?","The database allows NULL, or the form allows empty."],["What do signals do?","Call functions at save and other events. Use them rarely, they are hidden."],["ForeignKey `on_delete`?","CASCADE, PROTECT, SET_NULL: what happens to the children."],["`get()` with no hit?","`DoesNotExist`; with several `MultipleObjectsReturned`."]] },
    { tag: "PROBLEM", n: "N+1", h: "Why does one page need 101 queries?", 
      p: ["`for order in Order.objects.all()[:100]: print(order.customer.name)`. The first query fetches 100 orders. Then each access to `customer` sends one more, so 101. On your own computer with ten rows nobody notices it, in production the page takes seconds. That is the N+1 problem, and it is asked in nearly every interview about web applications, because it exists with each ORM. You see it in the Django Debug Toolbar, or with `echo=True` in SQLAlchemy.",
          "The repair in Django: `select_related(\"customer\")` for a single object, that is a JOIN in the same query. `prefetch_related(\"items\")` for many, that is a second query with `IN (…)`, joined in Python. In SQLAlchemy they are called `joinedload` and `selectinload`. Do not take a JOIN for two lists at the same time, since the rows multiply. And as a guard a test with `assertNumQueries(2)`, so that the error does not come back with the next template."],
      c: ["warn","One object: `select_related` (JOIN). Many: `prefetch_related` (second query)."], bad: ["db"], o: {"mem":{"l":"N+1","c":["100 orders with customer","1 + 100 queries","1 with JOIN"],"hl":[2]}},
      f: [["db","mem","bad","1 + 100 queries"]], note: "Order.objects.select_related(\"customer\").prefetch_related(\"items\")", m: ["100 orders with customer","1 + 100 queries","1 with JOIN"],
      table: [["Question","Answer"],["How do you find N+1?","Count queries: toolbar, log, `assertNumQueries`."],["Why not always a JOIN?","With lists the parent’s data are repeated for each child."],["`only()` and `defer()`?","Fetch fewer columns. An access to a missing one sends a query."],["Why is `len(qs)` bad?","It fetches all rows. `qs.count()` lets the database count."]] },
    { tag: "CONCEPT", n: "Transactions", h: "Two customers buy the last piece. And now?", 
      p: ["Without care both read stock 1, both write 0, and two parcels are to be sent. A transaction alone does not prevent this at the usual isolation level read committed. There are three ways. Let the database calculate in one statement: `UPDATE … SET stock = stock - 1 WHERE id = 7 AND stock > 0` and look whether a row was changed; in Django `F(\"stock\") - 1` with a filter. Or lock the row: `select_for_update()`. Or a version number and trying again.",
          "The second trap is the border between database and the outside. `transaction.atomic()` takes back the database, but no e-mail and no job that has already been started. If you start the job inside the block, the worker may look for the order before it is visible. So use `transaction.on_commit(lambda: send_mail.delay(order.id))`. Whoever wants to be completely safe writes the job into a table in the same transaction, the outbox, and a separate process sends it."],
      c: ["warn","Reading, checking and writing in Python loses updates. Let the database calculate or lock the row."], on: ["db"], o: {"mem":{"l":"Transactions","c":["UPDATE … WHERE stock > 0","1 row or 0 rows","the second buyer hears “sold out”"],"hl":[2]}},
      f: [["db","mem","good","1 row or 0 rows"]], note: "transaction.on_commit(lambda: send_mail.delay(order.id))", m: ["UPDATE … WHERE stock > 0","1 row or 0 rows","the second buyer hears “sold out”"],
      table: [["Question","Answer"],["What does ACID mean?","All or nothing, valid rules, separated from others, permanent."],["Optimistic or pessimistic?","Check a version when writing, or lock when reading."],["Is `get_or_create` safe?","Only with a UNIQUE constraint in the database."],["What helps against a double click?","An idempotency key with UNIQUE."],["Which isolation level is usual?","Read committed in PostgreSQL, repeatable read in MySQL."]] },
    { tag: "CONCEPT", n: "FastAPI", h: "`def` or `async def`: what is the difference?", 
      p: ["An `async def` route runs directly in the event loop. If you call something blocking in it, all requests stand still. A normal `def` route is put by FastAPI into a thread pool, so blocking code does no harm there, but the pool is limited, 40 threads by default. So the rule is: async only if everything inside is awaited, otherwise `def`. The worst mixture is `async def` with a synchronous database session, and it is the most frequent one.",
          "`Depends` is dependency injection: the route declares what it needs, and FastAPI calls these functions first, once per request, even if several ask for the same one. With `yield` there is a part before and one after, ideal for a session. In tests `app.dependency_overrides` replaces it. Types control the rest: path, query and body are read and checked, an error gives 422 with a precise description, and from the same types comes the documentation at `/docs`."],
      c: ["key","async only with awaited calls. Otherwise `def`, FastAPI then uses a thread."], on: ["web"], o: {"mem":{"l":"FastAPI","c":["async def + requests.get","the loop stands still","def, or httpx with await"],"hl":[2]}},
      f: [["web","mem","good","the loop stands still"]], note: "def get_db(): db = Session();  try: yield db  finally: db.close()", m: ["async def + requests.get","the loop stands still","def, or httpx with await"],
      table: [["Question","Answer"],["What does `Depends` do?","Calls the function first, gives in the result, once per request."],["What does `response_model` do?","Filters and documents the output: no password hash gets out."],["Where do start and end belong?","Into the `lifespan` function: open pools, close pools."],["`BackgroundTasks` or Celery?","Small things after the answer, or work that must not be lost."],["Which code for wrong input?","422 by default, with the place of the error."]] },
    { tag: "CONCEPT", n: "Validating", h: "Why three models for one user?", 
      p: ["`UserIn` with a password, `UserOut` without, and the class of the database table. One model for all looks shorter, but it leads to two well-known holes. If the output uses the table class, a new column such as `password_hash` appears in the API by itself. If the input uses it, a client can send `is_admin: true` and it gets stored: mass assignment. Separate models say exactly what may come in and what may go out.",
          "Pydantic converts while it validates: “5” becomes 5, unless you demand `strict`. Rules for a field stand in `Field(gt=0, max_length=50)`, those for several fields in a `model_validator`. By default unknown fields are ignored, with `extra=\"forbid\"` they are refused. The checking belongs to the border of the system. Inside, trust your types, and do not check the same thing on each level. The database keeps its constraints anyway, since not every write comes through your API."],
      c: ["key","One model for input, one for output, one for the table. So no field slips through."], on: ["web"], o: {"mem":{"l":"Validating","c":["{\"name\": \"Ada\", \"is_admin\": true}","UserIn knows no is_admin","the field is dropped or refused"],"hl":[2]}},
      f: [["web","mem","good","UserIn knows no is_admin"]], note: "class UserOut(BaseModel): id: int; name: str", m: ["{\"name\": \"Ada\", \"is_admin\": true}","UserIn knows no is_admin","the field is dropped or refused"],
      table: [["Question","Answer"],["Pydantic or dataclass?","Checks and converts data from outside, or only holds data."],["DRF: what is a serializer?","The same task in Django: checks input, shapes output."],["What is mass assignment?","A client sets fields that it should not be able to set."],["400, 409 or 422?","Malformed, in conflict with the state, or understood but invalid."]] },
    { tag: "CONCEPT", n: "Flask", h: "What are these contexts?", 
      p: ["Flask is small: routes, requests, templates, and the rest by extensions. The strange thing is `from flask import request`: a global name, but different in every request. Behind it is a proxy that looks for the current request in a context variable. For each request Flask opens a request context, with `request` and `session`, and an application context, with `current_app` and `g`. Outside a request you get “Working outside of application context”. Then `with app.app_context():` helps.",
          "Bigger applications are built with a function `create_app(config)`, the application factory, and with blueprints, which gather routes of a topic. The factory makes it possible to create an application with a test configuration for each test, and avoids circular imports, because extensions are created without an application and connected later with `init_app`. The `session` of Flask lies in the cookie, signed but not encrypted: the user can read it, but not change it. So no secrets in it."],
      c: ["key","`request` is a proxy to the present request. `g` lives for one request, not longer."], on: ["web"], o: {"mem":{"l":"Flask","c":["current_app in a script","no context","with app.app_context():"],"hl":[2]}},
      f: [["web","mem","good","no context"]], note: "def create_app(config): app = Flask(__name__); db.init_app(app); return app", m: ["current_app in a script","no context","with app.app_context():"],
      table: [["Question","Answer"],["What is `g` for?","Things for the length of one request, for example a connection."],["What is a blueprint?","A group of routes that is registered on the application."],["Is the session cookie secret?","No, only signed. Everybody can read the content."],["Can Flask do `async def`?","Yes, but one worker stays occupied per request."]] },
    { tag: "TRADE-OFF", n: "Which framework?", h: "“Django, FastAPI or Flask for a new project?”", 
      p: ["Do not answer with a name but with the project. A shop with an admin area, users, forms and one team: Django, because everything fits together and a new colleague finds his way at once. A pure API with many waiting calls to other services, WebSockets, or a model for machine learning: FastAPI, since types, checks and documentation come from one source. A small internal tool or a very unusual structure: Flask, you add only what you need, but you also decide everything yourself.",
          "Then the price. With Django one swims against the current if one does not want its ORM. FastAPI brings no ORM, no admin and no users, that is work which is easily forgotten in a comparison. And speed is nearly never the reason: the database takes 50 milliseconds, the framework one. The best sentence at the end is: “What does the team know?” Experience in the team weighs more than a benchmark, and that is what an experienced interviewer wants to hear."],
      c: ["key","Django: complete. FastAPI: APIs with types and async. Flask: small and free. The team decides too."], on: ["web"], o: {"mem":{"l":"Which framework?","c":["50 ms database, 1 ms framework","which part decides?","not the benchmark of the framework"],"hl":[2]}},
      f: [["web","mem","good","which part decides?"]], note: "Django + DRF | FastAPI + SQLAlchemy | Flask + extensions", m: ["50 ms database, 1 ms framework","which part decides?","not the benchmark of the framework"],
      table: [["Situation","Choice"],["Admin, users, forms, one database","Django"],["API gateway in front of ten services","FastAPI"],["Webhook receiver with two routes","Flask or FastAPI"],["Existing Django, new API","Django REST Framework or Django Ninja, no second system"]] },
    { tag: "CONCEPT", n: "SQLAlchemy", h: "What does the Session do?", 
      p: ["The Engine holds the pool of connections, once per process. The Session is a workplace for one task, in the web for one request. It has an identity map: if you load row 7 twice, you get the same object. It is a unit of work: it notices changes and writes them together at `flush`, which happens by itself before queries and at `commit`. Flush sends SQL, but the transaction is still open. Only commit makes it permanent.",
          "From this come the usual errors. A Session is not made for several threads or tasks at the same time. After `commit` the objects are expired and are loaded again at the next access. If the Session is closed by then, there is a `DetachedInstanceError`; load what you need before, or set `expire_on_commit=False`. With the async version lazy loading does not work at all, so write `selectinload`. In version 2 one writes `session.scalars(select(User).where(…))` instead of `session.query`."],
      c: ["key","Engine once per process, Session once per request. flush sends, commit makes permanent."], on: ["db"], o: {"mem":{"l":"SQLAlchemy","c":["user.orders after the session is closed","lazy loading has no connection","DetachedInstanceError"],"hl":[2]}},
      f: [["db","mem","good","lazy loading has no connection"]], note: "with Session(engine) as s, s.begin(): s.add(order)", m: ["user.orders after the session is closed","lazy loading has no connection","DetachedInstanceError"],
      table: [["Question","Answer"],["flush or commit?","SQL is sent within the transaction, or the transaction is ended."],["What is the identity map?","One object for each row within a Session."],["Core or ORM?","SQL as Python expressions, or objects on top of it."],["Why Alembic?","Changes of the schema as files in git, forwards and backwards."],["How big is the pool?","5 plus 10 more by default, per process."]] },
    { tag: "CONCEPT", n: "Celery", h: "What does a job queue guarantee?", 
      p: ["The web process writes a message into a broker, Redis or RabbitMQ, and answers at once. A worker takes it and does the work. So slow and unreliable things leave the request: e-mails, reports, calls to other services. By default a message is confirmed before the task starts: if the worker dies, the task is lost. With `acks_late=True` it is confirmed afterwards: then it can run twice. “Exactly once” does not exist, you choose between at most once and at least once.",
          "So the most important sentence is: tasks must be idempotent, running twice must do no harm. Check first whether it is already done, or use a UNIQUE key. Further rules: pass ids, not objects, since the object may have changed and must be readable as JSON. Repeat with growing pauses and some chance in them, `retry_backoff=True`, and only for errors that go away. Set time limits. And watch the length of the queue, it shows trouble first."],
      c: ["warn","At least once means: sometimes twice. Make tasks idempotent and pass ids."], on: ["job"], o: {"mem":{"l":"Celery","c":["worker dies after the payment, before the ack","the message comes again","already paid: do nothing"],"hl":[2]}},
      f: [["job","mem","good","the message comes again"]], note: "@app.task(acks_late=True, autoretry_for=(ConnectionError,), retry_backoff=True)", m: ["worker dies after the payment, before the ack","the message comes again","already paid: do nothing"],
      table: [["Question","Answer"],["Broker or result backend?","Carries the messages, or keeps the results."],["What does `beat` do?","Sends tasks at fixed times. Only one may run."],["Why ids and not objects?","Small, readable, and the worker sees the present state."],["What about a task that always fails?","Limit the attempts, then a dead letter queue and an alarm."],["Is there something smaller?","RQ, Dramatiq, or tasks in Django itself since 6.0, with a worker of your choice."]] },
    { tag: "THEORY", n: "Security", h: "Session or token, CSRF or CORS?", 
      p: ["A session keeps the state on the server and gives the browser only a random number in a cookie. It can be ended at once. A JWT contains the data itself, signed, so that several services can check it without a database, but it is valid until it expires. So give it a short life, and add a refresh token that can be blocked. For an ordinary website the session cookie with `HttpOnly`, `Secure` and `SameSite` is the simpler and safer choice.",
          "CSRF: a foreign page lets the browser send a request, and the cookie goes along by itself. A secret token in the form helps, which the foreign page does not know. CORS is something different: it permits the JavaScript of another origin to read answers, so it loosens a protection of the browser. It protects no server. SQL injection is prevented by parameters, never by string formatting, and XSS by the automatic escaping of the templates. Passwords are stored with Argon2 or bcrypt."],
      c: ["key","CSRF: the cookie comes along by itself. CORS: a permission, no protection. SQL: only parameters."], on: ["safe"], o: {"mem":{"l":"Security","c":["f\"… WHERE name = '{name}'\"","name = \"' OR 1=1 --\"","all rows; with parameters none"],"hl":[2]}},
      f: [["safe","mem","good","name = \"' OR 1=1 --\""]], note: "cur.execute(\"SELECT … WHERE name = ?\", (name,))", m: ["f\"… WHERE name = '{name}'\"","name = \"' OR 1=1 --\"","all rows; with parameters none"],
      table: [["Question","Answer"],["401 or 403?","Not logged in, or logged in but not allowed."],["Where does the browser keep a JWT?","Best in an HttpOnly cookie. localStorage can be read by every script."],["What is IDOR?","`/orders/8` shows a foreign order, since nobody checks the owner."],["Why bcrypt and not SHA-256?","It is slow on purpose and has a salt."],["Where do secrets live?","In the environment or a vault, never in git."]] },
    { tag: "INTERVIEW", n: "Calculating", h: "“Too many connections.” Why?", 
      p: ["Give a calculation, not a guess. Four servers, each with nine gunicorn workers, each worker is a process with its own pool of up to 15 connections: 4 × 9 × 15 = 540. PostgreSQL allows 100 by default. It worked in the test, because there was one server. The repair: smaller pools, since a synchronous worker needs hardly more than one connection, or a pooler such as PgBouncer in front of the database. More `max_connections` costs memory and only moves the problem.",
          "The same way of thinking answers “How many requests can we serve?” A synchronous worker with 100 milliseconds per request manages ten per second. 36 workers manage 360 at best. If the request falls to 50 milliseconds, because an index was missing, it doubles, without a new server. And for paging: `OFFSET 100000` reads and throws away 100,000 rows. Better `WHERE id > last_seen ORDER BY id LIMIT 20`. Such small calculations convince more than names of products."],
      c: ["key","Servers × workers × pool size = connections. Calculate before you turn a knob."], on: ["db"], o: {"mem":{"l":"Calculating","c":["4 × 9 × 15","540 wanted, 100 allowed","pool of 2, or PgBouncer"],"hl":[2]}},
      f: [["db","mem","good","540 wanted, 100 allowed"]], note: "requests per second ≈ workers / seconds per request", m: ["4 × 9 × 15","540 wanted, 100 allowed","pool of 2, or PgBouncer"],
      table: [["Question","Answer"],["What does PgBouncer do?","Many clients share few real connections."],["Why is a big OFFSET slow?","The rows before are read and thrown away."],["How do you cache in the web?","HTTP headers, then Redis with an expiry, and a plan for deleting."],["How do you test a view?","With the test client, a real test database, and replaced foreign services."]] },
    { tag: "RECAP", n: "The map", h: "What must sit?", 
      p: ["Tell the path of a request: proxy, server, middleware, router, validation, service, database, answer. WSGI is one call per request, ASGI is messages. In FastAPI `async def` only with awaited calls. In Flask `request` is a proxy to the context. In Django QuerySets are lazy, and N+1 is repaired with `select_related` and `prefetch_related`. In SQLAlchemy the Session belongs to one request, flush sends and commit makes permanent.",
          "Then the three sentences that show experience. “Reading and writing in Python loses updates, so I let the database calculate.” “The queue delivers at least once, so my tasks are idempotent.” “Servers times workers times pool is the number of connections.” Each of them invites a story from your own project; prepare it. The next lesson turns to something completely different: one hundred small programs whose output you must predict, from simple to nasty."],
      c: ["key","Path, N+1, lost update, Session, idempotent, connections."], on: ["web"], o: {"mem":{"l":"The map","c":["a web question","place it on the path","mechanism, trap, repair"],"hl":[2]}},
      f: [["web","mem","good","place it on the path"]], note: "select_related · F() · on_commit · Depends · acks_late · SameSite", m: ["a web question","place it on the path","mechanism, trap, repair"],
      table: [["Keyword","One sentence"],["N+1","one query for the list, one more for each row"],["Depends","declared needs, called once per request"],["flush","sends SQL, the transaction stays open"],["idempotent","twice does the same as once"],["CORS","a permission for foreign origins, no protection of the server"]] },
  ],
  code: { title: 'PYTHON', name: "queries.py", src: `"""N+1, the lost update, and paging, counted with sqlite3."""
import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
    CREATE TABLE customer(id INTEGER PRIMARY KEY, name TEXT);
    CREATE TABLE orders(id INTEGER PRIMARY KEY, customer_id INT, total INT);
    CREATE TABLE product(id INTEGER PRIMARY KEY, stock INT CHECK (stock >= 0));
    INSERT INTO product VALUES (7, 1);
""")
db.executemany("INSERT INTO customer VALUES (?, ?)", [(i, f"c{i}") for i in range(1, 11)])
db.executemany("INSERT INTO orders VALUES (?, ?, ?)", [(i, i % 10 + 1, i * 5) for i in range(1, 101)])

count = 0
def ask(sql, *args):
    global count
    count += 1
    return db.execute(sql, args).fetchall()

lazy = []
for oid, cid in ask("SELECT id, customer_id FROM orders"):
    lazy.append((oid, ask("SELECT name FROM customer WHERE id = ?", cid)[0][0]))
print("lazy loading:", count, "queries")

count = 0
joined = ask("SELECT o.id, c.name FROM orders o JOIN customer c ON c.id = o.customer_id ORDER BY o.id")
print("JOIN (select_related):", count, "query, same result:", joined == lazy)

count = 0
rows = ask("SELECT id, customer_id FROM orders")
ids = sorted({cid for _, cid in rows})
names = dict(ask(f"SELECT id, name FROM customer WHERE id IN ({','.join('?' * len(ids))})", *ids))
print("IN (prefetch_related):", count, "queries, same result:", [(o, names[c]) for o, c in rows] == lazy)

# two buyers read before one of them writes
seen = [ask("SELECT stock FROM product WHERE id = 7")[0][0] for _ in range(2)]
print("both saw", seen, "-> two parcels, one piece")
for buyer in ("Ada", "Bob"):
    done = db.execute("UPDATE product SET stock = stock - 1 WHERE id = 7 AND stock > 0").rowcount
    print(f"  {buyer}:", "bought" if done else "sold out")

last, pages = 0, []
while page := ask("SELECT id FROM orders WHERE id > ? ORDER BY id LIMIT 40", last):
    last = page[-1][0]
    pages.append(len(page))
print("pages without OFFSET:", pages)

evil = "' OR 1=1 --"
print("formatted:", len(ask(f"SELECT * FROM customer WHERE name = '{evil}'")),
      "rows | parameter:", len(ask("SELECT * FROM customer WHERE name = ?", evil)), "rows")`, out: `lazy loading: 101 queries
JOIN (select_related): 1 query, same result: True
IN (prefetch_related): 2 queries, same result: True
both saw [1, 1] -> two parcels, one piece
  Ada: bought
  Bob: sold out
pages without OFFSET: [40, 40, 20]
formatted: 10 rows | parameter: 0 rows
` },
  codes: [{ title: 'PYTHON', name: "tiny_wsgi.py", src: `"""A web framework in a few lines: WSGI, routes, middleware, validation."""
import io
import json

routes = {}
def route(method, path):
    def add(f):
        routes[method, path] = f
        return f
    return add

@route("GET", "/health")
def health(body):
    return 200, {"ok": True}

@route("POST", "/users")
def create_user(body):
    allowed = {"name"}                           # the input model: no is_admin
    if not isinstance(body.get("name"), str) or not body["name"]:
        return 422, {"field": "name", "error": "text expected"}
    return 201, {"id": 1, **{k: v for k, v in body.items() if k in allowed}}

def app(environ, start_response):                # this is all that WSGI demands
    key = environ["REQUEST_METHOD"], environ["PATH_INFO"]
    if key in routes:
        raw = environ["wsgi.input"].read() or b"{}"
        status, data = routes[key](json.loads(raw))
    else:
        known = any(path == key[1] for _, path in routes)
        status, data = (405, {"error": "method"}) if known else (404, {"error": "path"})
    start_response(str(status), [("Content-Type", "application/json")])
    return [json.dumps(data).encode()]

def middleware(name, inner):                     # an onion: down and up again
    def layer(environ, start_response):
        trace.append(f">{name}")
        answer = inner(environ, start_response)
        trace.append(f"<{name}")
        return answer
    return layer

trace = []
app = middleware("log", middleware("auth", app))

def call(method, path, body=None):
    seen = []
    env = {"REQUEST_METHOD": method, "PATH_INFO": path,
           "wsgi.input": io.BytesIO(json.dumps(body).encode() if body else b"")}
    out = b"".join(app(env, lambda status, headers: seen.append(status)))
    print(method, path, "->", seen[0], out.decode())

call("GET", "/health")
print(" ".join(trace))
call("POST", "/users", {"name": "Ada", "is_admin": True})
call("POST", "/users", {"name": ""})
call("GET", "/users")
call("GET", "/nothing")`, out: `GET /health -> 200 {"ok": true}
>log >auth <auth <log
POST /users -> 201 {"id": 1, "name": "Ada"}
POST /users -> 422 {"field": "name", "error": "text expected"}
GET /users -> 405 {"error": "method"}
GET /nothing -> 404 {"error": "path"}
` }, { title: 'PYTHON', name: "worker.py", src: `"""At least once: why a task must be idempotent."""
from collections import deque

class Crash(Exception): ...

def run(task, messages, acks_late):
    queue, crashed = deque(messages), False
    while queue:
        message = queue.popleft()
        try:
            task(message)
            if message == "order-2" and not crashed:
                crashed = True
                raise Crash                      # after the work, before the late ack
        except Crash:
            if acks_late:
                queue.append(message)            # nobody confirmed: it comes again

charged = []
def naive(order):
    charged.append(order)

keys = set()                                     # in reality a UNIQUE column
def idempotent(order):
    if order in keys:
        return
    keys.add(order)
    charged.append(order)

orders = ["order-1", "order-2", "order-3"]
for task in (naive, idempotent):
    charged.clear()
    run(task, orders, acks_late=True)
    print(f"{task.__name__:<11}", charged)

pause = [min(60, 2 ** n) for n in range(8)]
print("pauses before new attempts:", pause)`, out: `naive       ['order-1', 'order-2', 'order-3', 'order-2']
idempotent  ['order-1', 'order-2', 'order-3']
pauses before new attempts: [1, 2, 4, 8, 16, 32, 60, 60]
` }],
  quiz: [["100 orders are listed with the name of the customer. The log shows 101 queries. What helps in Django?",["`select_related(\"customer\")`","A bigger connection pool","`Order.objects.all().cache()`"],0,"One object per row: a JOIN in the same query."],["A FastAPI route is `async def` and uses a synchronous database driver. What happens under load?",["FastAPI puts the call into a thread by itself","Each query stops all other requests of this worker","Nothing special"],1,"Only normal `def` routes go into the thread pool."],["A queue delivers at least once. What follows for the task?",["It must be fast","It must be idempotent","It must return a result"],1,"It can run twice, for example if the worker dies before the confirmation."]],
  cheat: ["Path: proxy → WSGI/ASGI server → middleware → router → validation → service → database.","N+1: `select_related` / `joinedload` for one, `prefetch_related` / `selectinload` for many.","Last piece: `UPDATE … WHERE stock > 0`, `F()`, `select_for_update()`. Jobs with `on_commit`.","FastAPI: `async def` only if everything is awaited, otherwise `def` (thread pool). `Depends` with `yield`.","Session per request, Engine per process. flush sends, commit makes permanent.","Celery: at least once, so idempotent; ids instead of objects; retries with growing pauses.","401 not logged in, 403 not allowed, 409 conflict, 422 invalid. CORS is a permission, no protection.","Connections = servers × workers × pool. Paging: `WHERE id > last` instead of OFFSET."],
}),
/* == end interview-web-python == */
/* == interview-python-output == */
'interview-python-output': lesson({
  min: 60,
  learn: ["Read a small program slowly and in a fixed order","Predict the output of 100 puzzles, from simple to nasty","Name the rule behind each surprise in one sentence","Recognise the ten families from which nearly all puzzles come","Say aloud what you think, also when you are not sure"],
  met: ["Input", "Operation", "Result"],
  boxes: [["val","Values","binary","numbers, text"],["box","Containers","layers","lists, dicts, sets"],["name","Names","link","who points at what"],["run","Order","route","when does what run?"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "A hundred small programs", h: "How do I use this lesson?", 
      p: ["“What does this print?” is a cheap question for an interviewer and an expensive one for a nervous candidate. The programs have two or three lines, and still the first answer is often wrong. But they are not endless. Nearly all of them come from ten families: numbers, text, lists, dicts, copies, functions, closures, exceptions, classes, and a last one for the really nasty ones. Whoever knows the rule of a family answers new puzzles from it as well.",
          "Each step holds ten puzzles as a table: program, output, reason. Cover the two right columns, say your guess aloud, and only then look. The sign ⏎ stands for a new line, in the program and in the output. If a program ends with an exception, the table shows its name. Every output here was made by real Pythons, 3.14 and 3.15. Mark those you got wrong and repeat only these tomorrow. After three rounds hardly any is left."],
      c: ["key","Guess first, then look. Repeat only the wrong ones."], on: ["val"], o: {"mem":{"l":"A hundred small programs","c":["a puzzle","which family?","the rule gives the output"],"hl":[2]}},
      f: [["val","mem","good","which family?"]], note: "⏎ means: a new line begins here", m: ["a puzzle","which family?","the rule gives the output"] },
    { tag: "THEORY", n: "Reading slowly", h: "In which order do I read?", 
      p: ["Most mistakes arise from reading too fast. Go in this order. First: which names are there, and to which object does each point? Draw labels and boxes. Second: which line runs when? The body of a function runs at the call, the default values once at `def`, the body of a class at once. Third: does the operation change an object or make a new one? `append` changes, `+` makes a new one. Fourth: what does `print` show, `str` or `repr`? Inside a list it is `repr`.",
          "Speak while you do so. “b is the same list as a, so the append is visible in both.” If you then make a mistake, the interviewer sees that the way was right. If you do not know something, say what it depends on: “It depends on whether round goes to the even number, and I think it does.” That is worth more than a silent hit. And if the program is bad style, say at the end how you would write it. This is often the real question."],
      c: ["key","Names, order, change or new, what does print show. In this order, aloud."], on: ["run"], o: {"mem":{"l":"Reading slowly","c":["b = a; b.append(1)","same object","visible in a too"],"hl":[2]}},
      f: [["run","mem","good","same object"]], note: "1 names → 2 order → 3 change or new → 4 str or repr", m: ["b = a; b.append(1)","same object","visible in a too"] },
    { tag: "CODE", n: "1–10 Numbers", h: "What do numbers do that nobody expects?", 
      p: ["Five rules carry this group. `/` always gives a float, `//` rounds down, and the remainder has the sign of the divisor. `round` takes the even number if it is exactly in the middle. Floats are binary fractions, so 0.1 is not exact. `bool` is a subclass of int, so True counts as 1. And `**` binds more tightly than the minus in front of it, so that −2 to the power of 2 is negative.",
          "Then there is the chain of comparisons: `a < b < c` means `a < b and b < c`. This also holds for `==` and `in`, which leads to strange lines nobody should write. `and` and `or` do not give True or False but one of the two values: `or` the first one that counts as true, `and` the first one that counts as false, otherwise the last. With these rules you need not learn any of the ten by heart."],
      c: ["key","`//` rounds down, `round` to the even one, `and`/`or` return a value, comparisons are chained."], on: ["val"], o: {"mem":{"l":"1–10 Numbers","c":["-7 // 2","rounded down","-4"],"hl":[2]}},
      f: [["val","mem","good","rounded down"]], note: "a < b < c   ==   a < b and b < c", m: ["-7 // 2","rounded down","-4"],
      table: [["Program","Output","Why"],["1. `print(-7 // 2, -7 % 2)`","`-4 1`","Down, and the remainder fits: −4 · 2 + 1."],["2. `print(round(0.5), round(1.5), round(2.5))`","`0 2 2`","In the middle to the even number."],["3. `print(0.1 + 0.2 == 0.3)`","`False`","Neither is exact in binary. Use `math.isclose`."],["4. `print(True + True * 3)`","`4`","True is 1."],["5. `print(-2 ** 2)`","`-4`","First the power, then the minus."],["6. `print(2 ** 3 ** 2)`","`512`","`**` is worked out from the right: 2 to the power of 9."],["7. `print(1 < 3 > 2)`","`True`","1 < 3 and 3 > 2."],["8. `print(0 or [] or \"x\" or 5)`","`x`","`or` gives the first true value."],["9. `print(3 and 0 and 1)`","`0`","`and` stops at the first false value."],["10. `print(1 == 1.0, 1 is True, hash(1) == hash(1.0))`","`True False True`","Equal, but not the same object. Equal means equal hash."]] },
    { tag: "CODE", n: "11–20 Text", h: "Which rules hold for strings?", 
      p: ["Strings cannot be changed, so every method gives a new one. If nobody takes the result, nothing has happened. Slices never raise an error, even outside of the string, single indices do. `split()` without an argument treats all blanks together and leaves out empty parts, `split(\" \")` does not. `strip(\"abc\")` removes a set of characters, not a word; for that there are `removeprefix` and `removesuffix`.",
          "`in` looks for a part, and the empty string is a part of every string. Two literals next to each other are joined, which hides forgotten commas in lists. Comparison goes by the code point, so all capitals come before all small letters, and “10” is smaller than “9”. An f-string evaluates its part at once, with `=` it shows the expression as well, and after `!r` the `repr`. Remember finally that `print` of a list shows the `repr` of its entries."],
      c: ["key","Every method gives a new string. `strip` takes characters, not a word."], on: ["val"], o: {"mem":{"l":"11–20 Text","c":["\"xxabcx\".strip(\"x\")","removes x on both sides","\"abc\""],"hl":[2]}},
      f: [["val","mem","good","removes x on both sides"]], note: "s = s.upper()   # without the assignment nothing happens", m: ["\"xxabcx\".strip(\"x\")","removes x on both sides","\"abc\""],
      table: [["Program","Output","Why"],["11. `s = \"abc\" ⏎ s.upper() ⏎ print(s)`","`abc`","The new string was thrown away."],["12. `print(\"abc\"[5:], \"abc\"[-5:2] + \"!\")`","` ab!`","Slices are cut to the string: an empty one, then ab."],["13. `print(\"a,b,,c\".split(\",\"), \" a  b \".split())`","`['a', 'b', '', 'c'] ['a', 'b']`","Only without an argument empty parts disappear."],["14. `print(\"test.txt\".rstrip(\".txt\"))`","`tes`","A set of characters: the t of test goes too."],["15. `print([\"a\" \"b\", \"c\"])`","`['ab', 'c']`","Two literals side by side become one."],["16. `print(\"10\" < \"9\", \"Z\" < \"a\")`","`True True`","Compared character by character, by code point."],["17. `print(\"\" in \"abc\", \"abc\".count(\"\"))`","`True 4`","The empty string lies at each of the four places."],["18. `x = 5 ⏎ print(f\"{x=} {x!r:>3} {'x'!r}\")`","`x=5   5 'x'`","`=` shows the name, `!r` the repr."],["19. `print(\"-\".join(\"abc\"), \"ab\" * 2 + \"c\")`","`a-b-c ababc`","join puts it between the characters."],["20. `print(\"ß\".upper(), len(\"ß\".upper()))`","`SS 2`","One character can become two."]] },
    { tag: "CODE", n: "21–30 Lists and slices", h: "What is new, what is changed?", 
      p: ["Methods that change a list return None: `sort`, `append`, `reverse`, `extend`. So `x = x.sort()` destroys x. `sorted`, slices and `+` make a new list. A slice on the left side replaces a part, even with another length. `[[0] * 2] * 2` contains the same inner list twice. And if you remove entries while going through a list, one is skipped each time, since the loop only counts positions.",
          "With tuples it is the comma that makes the tuple, not the bracket. A tuple cannot be changed, but a list in it can. `a += [1]` changes the list in place, `a = a + [1]` makes a new one, and that difference returns in the group about names. In a slice with a negative step start and end are reversed: `[::-1]` turns around, `[2:0:-1]` gives two entries. Comparison of lists goes entry by entry, like words in a dictionary."],
      c: ["warn","`sort`, `append` and `reverse` return None. `[[0] * 2] * 2` is one list twice."], on: ["box"], o: {"mem":{"l":"21–30 Lists and slices","c":["x = [3, 1].sort()","sorts in place","x is None"],"hl":[2]}},
      f: [["box","mem","good","sorts in place"]], note: "a[1:2] = [7, 8, 9]   # the list may grow", m: ["x = [3, 1].sort()","sorts in place","x is None"],
      table: [["Program","Output","Why"],["21. `print([3, 1, 2].sort())`","`None`","It sorts in place and returns None."],["22. `a = [[0] * 2] * 2 ⏎ a[0][0] = 1 ⏎ print(a)`","`[[1, 0], [1, 0]]`","Both rows are the same list."],["23. `a = [1, 2, 3, 4] ⏎ for x in a: ⏎    if x < 3: a.remove(x) ⏎ print(a)`","`[2, 3, 4]`","After the removal the 2 slips to the place that was already visited."],["24. `a = [1, 2, 3] ⏎ a[1:2] = [7, 8, 9] ⏎ print(a)`","`[1, 7, 8, 9, 3]`","A part is replaced, and the list grows."],["25. `print([1, 2, 3][::-1], [1, 2, 3][2:0:-1])`","`[3, 2, 1] [3, 2]`","Backwards. The end is not included."],["26. `a = [1, 2] ⏎ a.append([3, 4]) ⏎ a.extend([5]) ⏎ print(len(a))`","`4`","append puts in one entry, extend several."],["27. `t = (1) ⏎ u = (1,) ⏎ print(type(t).__name__, type(u).__name__)`","`int tuple`","The comma makes the tuple."],["28. `print([1, 2] < [1, 2, 0], [2] > [1, 9])`","`True True`","Entry by entry. If all are equal, the shorter is smaller."],["29. `a, *b, c = \"wxyz\" ⏎ print(a, b, c)`","`w ['x', 'y'] z`","The star takes the rest, always as a list."],["30. `a = [1, 2, 3] ⏎ a[len(a):] = [4] ⏎ print(a, a[-1:], a[9:])`","`[1, 2, 3, 4] [4] []`","An assignment at the end appends. Slices raise no error."]] },
    { tag: "CODE", n: "31–40 Dicts and sets", h: "Which key is equal to which?", 
      p: ["A dict looks for a key by hash and `==`. Since 1, 1.0 and True are equal and have the same hash, they are one key. The first key stays, the last value wins. Dicts keep the order of insertion, and an assignment to an existing key does not change its place. Going through a dict gives the keys. `{}` is an empty dict, the empty set is `set()`. Only hashable things can be keys, so a tuple can, but not if there is a list in it.",
          "`d.get(k)` gives None and does not store anything. `setdefault` stores and returns. `dict.fromkeys(keys, [])` gives all keys the same list, the old error in a new dress. If you add keys to a dict while going through it, a RuntimeError comes. `|` joins two dicts, the right one wins. Sets have no order that you may rely on, so no puzzle here asks for it; whoever prints a set of strings gets another order at each start of Python."],
      c: ["key","Equal and same hash: one key. The first key stays, the last value wins."], on: ["box"], o: {"mem":{"l":"31–40 Dicts and sets","c":["{1: \"a\", True: \"b\"}","1 == True, same hash","{1: \"b\"}"],"hl":[2]}},
      f: [["box","mem","good","1 == True, same hash"]], note: "d.setdefault(k, []).append(v)", m: ["{1: \"a\", True: \"b\"}","1 == True, same hash","{1: \"b\"}"],
      table: [["Program","Output","Why"],["31. `print({1: \"a\", 1.0: \"b\", True: \"c\"})`","`{1: 'c'}`","One key. The first key stays, the last value wins."],["32. `d = {\"a\": 1, \"b\": 2} ⏎ d[\"a\"] = 3 ⏎ print(d)`","`{'a': 3, 'b': 2}`","The place stays the same."],["33. `print(type({}).__name__, type({1}).__name__)`","`dict set`","Empty curly brackets are a dict."],["34. `d = dict.fromkeys(\"ab\", []) ⏎ d[\"a\"].append(1) ⏎ print(d)`","`{'a': [1], 'b': [1]}`","One list for all keys."],["35. `d = {} ⏎ d.get(\"x\", []).append(1) ⏎ print(d, d.setdefault(\"x\", 5), d)`","`{'x': 5} 5 {'x': 5}`","get stores nothing. print gets the same dict twice, setdefault has already filled it."],["36. `d = {\"a\": 1} ⏎ for k in d: ⏎    d[k + \"x\"] = 2`","`RuntimeError`","The size may not change during the loop."],["37. `print(len({(), (1,), (1, 2)} & {(), (2, 1)}))`","`1`","Only the empty tuple is in both."],["38. `d = {(1, [2]): 3}`","`TypeError`","A list in the tuple makes it unhashable."],["39. `a, b = {\"x\": 1, \"y\": 2} ⏎ print(a, b)`","`x y`","Unpacking a dict gives the keys."],["40. `print({1, 2} < {1, 2, 3}, {1, 2} < {3, 4, 5})`","`True False`","`<` asks for a real subset, not for size."]] },
    { tag: "CODE", n: "41–50 Names and copies", h: "Who else sees the change?", 
      p: ["An assignment never copies. `b = a` puts a second name on the same object. If one of them changes the object, the other sees it. If one of them is assigned anew, only the label moves. `a[:]`, `list(a)` and `copy.copy(a)` copy one level, the inner lists are shared. Only `deepcopy` copies everything. So with every puzzle of this group you draw arrows, and the answer falls out of the picture.",
          "A special case is `+=`. For a list it changes the object in place, for a number or a string it makes a new one and moves the name. In a tuple `t[0] += [1]` does both: the list grows, and then the assignment into the tuple fails, so that there is an error and a change. And `is` compares objects, not values. That small numbers seem to be “the same” is a detail of CPython on which nobody may rely."],
      c: ["key","Assignment never copies. A slice copies one level."], on: ["name"], o: {"mem":{"l":"41–50 Names and copies","c":["b = a[:]; b[0].append(1)","the inner list is shared","visible in a"],"hl":[2]}},
      f: [["name","mem","good","the inner list is shared"]], note: "b = a   ·   b = a[:]   ·   b = copy.deepcopy(a)", m: ["b = a[:]; b[0].append(1)","the inner list is shared","visible in a"],
      table: [["Program","Output","Why"],["41. `a = [1] ⏎ b = a ⏎ b += [2] ⏎ print(a)`","`[1, 2]`","`+=` changes the shared list."],["42. `a = [1] ⏎ b = a ⏎ b = b + [2] ⏎ print(a)`","`[1]`","`+` makes a new list, only b moves."],["43. `a = (1,) ⏎ b = a ⏎ b += (2,) ⏎ print(a)`","`(1,)`","A tuple cannot be changed, so a new one is made."],["44. `a = [[1], [2]] ⏎ b = a[:] ⏎ b[0].append(9) ⏎ b[1] = 0 ⏎ print(a)`","`[[1, 9], [2]]`","Shared inside, separate outside."],["45. `a = b = [] ⏎ a.append(1) ⏎ a = [2] ⏎ print(b)`","`[1]`","One list with two names. Then a leaves."],["46. `t = ([1],) ⏎ try: ⏎    t[0] += [2] ⏎ except TypeError: ⏎    print(t)`","`([1, 2],)`","The list has grown before the assignment fails."],["47. `a = [1, 2, 3] ⏎ b = a ⏎ del a[0] ⏎ del a ⏎ print(b)`","`[2, 3]`","`del a[0]` changes the list, `del a` only removes the name."],["48. `a = [1, 2] ⏎ a.append(a) ⏎ print(a, len(a))`","`[1, 2, [...]] 3`","A list can contain itself. print shows it as three dots."],["49. `x = 1 ⏎ y = x ⏎ x += 1 ⏎ print(x, y)`","`2 1`","Numbers cannot be changed. x gets a new one."],["50. `a, b = 1, 2 ⏎ a, b = b, a + b ⏎ print(a, b)`","`2 3`","The right side is worked out completely first."]] },
    { tag: "CODE", n: "51–60 Functions", h: "When is what evaluated?", 
      p: ["Default values are evaluated once, at `def`. A list there lives from call to call. A function without `return` gives None, and `print(print(…))` shows it. Parameters are new labels: changing the object is visible outside, assigning is not. If a name is assigned anywhere in a function, it is local everywhere in it, so reading it before raises an UnboundLocalError, although a global one exists.",
          "Arguments are evaluated from left to right before the call. `*args` is a tuple, `**kwargs` a new dict. After a star in the head parameters can be passed only by name. A `return` in the middle of a loop ends the function, not just the loop. And with recursion watch what happens before the call and what after it: what stands before goes down, what stands after comes back up in the opposite order."],
      c: ["warn","Default values are created once. A name that is assigned is local in the whole function."], on: ["run"], o: {"mem":{"l":"51–60 Functions","c":["def f(x=[])","one list for all calls","it grows from call to call"],"hl":[2]}},
      f: [["run","mem","good","one list for all calls"]], note: "def f(x=None): x = [] if x is None else x", m: ["def f(x=[])","one list for all calls","it grows from call to call"],
      table: [["Program","Output","Why"],["51. `def f(x=[]): ⏎    x.append(1) ⏎    return x ⏎ f() ⏎ print(f(), f([0]))`","`[1, 1] [0, 1]`","The list of the default stays alive."],["52. `n = 1 ⏎ def f(d=n): return d ⏎ n = 2 ⏎ print(f())`","`1`","Evaluated at `def`, when n was 1."],["53. `print(print(\"a\"))`","`a ⏎ None`","First the inner call. It returns None."],["54. `x = 1 ⏎ def f(): ⏎    print(x) ⏎    x = 2 ⏎ f()`","`UnboundLocalError`","The assignment makes x local in the whole function."],["55. `def f(a): ⏎    a.append(1) ⏎    a = [9] ⏎ b = [] ⏎ f(b) ⏎ print(b)`","`[1]`","The change is visible, the assignment is not."],["56. `def f(*a, **k): return a, k ⏎ print(f(1, *[2, 3], x=4))`","`((1, 2, 3), {'x': 4})`","A tuple and a dict."],["57. `def f(n): ⏎    if n: ⏎       print(n, end=\" \") ⏎       f(n - 1) ⏎       print(n, end=\" \") ⏎ f(3)`","`3 2 1 1 2 3`","Before the call on the way down, after it on the way up."],["58. `def f(a, b=2, *, c): return a + b + c ⏎ print(f(1, c=3)) ⏎ print(f(1, 2, 3))`","`6 ⏎ TypeError`","c can be passed only by name."],["59. `def f(): ⏎    for i in range(3): ⏎       return i ⏎ print(f())`","`0`","return ends the function in the first round."],["60. `def a(x): print(x, end=\" \"); return x ⏎ print(a(1) or a(2) and a(3))`","`1 1`","or stops at the first true value. The rest does not run."]] },
    { tag: "CODE", n: "61–70 Closures and generators", h: "When does a function look at its variable?", 
      p: ["A closure remembers the variable, not its value. If three functions arise in a loop, they share the loop variable and see its last value when they are called. The way out is a default value, `lambda i=i: i`, which is evaluated at once. To change an outer variable you need `nonlocal`. In a comprehension the variable has a scope of its own, so an outer one with the same name stays unchanged. A normal loop, however, leaves its variable behind.",
          "A generator runs only when somebody asks, and it runs only once. A second round gives nothing. Its first source, `for x in source`, is evaluated at once, the conditions only later. `zip`, `map` and `filter` are lazy in the same way. `zip` takes the first from the left before it notices that the right one is empty, so an entry gets lost. And `x in generator` uses up everything up to the hit."],
      c: ["key","Closures hold the variable. Generators run late, and only once."], on: ["run"], o: {"mem":{"l":"61–70 Closures and generators","c":["[lambda: i for i in range(3)]","all share one i","2, 2, 2"],"hl":[2]}},
      f: [["run","mem","good","all share one i"]], note: "[lambda i=i: i for i in range(3)]   # 0, 1, 2", m: ["[lambda: i for i in range(3)]","all share one i","2, 2, 2"],
      table: [["Program","Output","Why"],["61. `fs = [lambda: i for i in range(3)] ⏎ print([f() for f in fs])`","`[2, 2, 2]`","All look at the same i, which is 2 at the end."],["62. `fs = [lambda i=i: i for i in range(3)] ⏎ print([f() for f in fs])`","`[0, 1, 2]`","The default is evaluated at once."],["63. `x = 5 ⏎ a = [x for x in range(3)] ⏎ print(x)`","`5`","The comprehension has its own x."],["64. `for x in range(3): pass ⏎ print(x)`","`2`","The normal loop leaves x behind."],["65. `g = (i for i in range(3)) ⏎ print(sum(g), sum(g))`","`3 0`","The second time it is empty."],["66. `g = (i for i in range(5)) ⏎ print(2 in g, list(g))`","`True [3, 4]`","`in` has used up 0, 1 and 2."],["67. `a = [1, 2] ⏎ g = (x for x in a if x in a) ⏎ a = [2, 3] ⏎ print(list(g))`","`[2]`","The source is fixed at once, the condition looks at the new a."],["68. `i = iter([1, 2, 3]) ⏎ print(list(zip(i, i)), list(i))`","`[(1, 2)] []`","Pairs from one iterator. The 3 was taken and is lost."],["69. `def c(): ⏎    n = 0 ⏎    def f(): ⏎       nonlocal n ⏎       n += 1 ⏎       return n ⏎    return f ⏎ a, b = c(), c() ⏎ print(a(), a(), b())`","`1 2 1`","Each call of c makes a new n."],["70. `def g(): ⏎    print(\"start\", end=\" \") ⏎    yield 1 ⏎ x = g() ⏎ print(\"made\", end=\" \") ⏎ print(next(x))`","`made start 1`","The body starts only at next."]] },
    { tag: "CODE", n: "71–80 Exceptions", h: "What does `finally` do to `return`?", 
      p: ["`finally` always runs, also after a `return`. But the value of the return has already been worked out by then: a later assignment to the name does not change it, a change of the object does. If `finally` itself contains a `return`, it wins and swallows even an exception. Since 3.14 Python warns about this. `else` runs if there was no exception, and it stands before `finally`. With loops `else` runs if there was no `break`.",
          "The first `except` that fits is taken, not the best one, so special ones stand before general ones. The name after `as` is deleted at the end of the block. If an exception is raised within an `except`, the first one hangs on it as `__context__`. And `except (A, B)` needs the brackets as soon as `as` follows. Go through these programs with your finger, line by line: where does it jump, and what runs on the way out?"],
      c: ["key","finally always runs. The return value is fixed before it. `else`: no exception, or no break."], on: ["run"], o: {"mem":{"l":"71–80 Exceptions","c":["return x … finally: x = 2","the value was already fixed","the old x"],"hl":[2]}},
      f: [["run","mem","good","the value was already fixed"]], note: "try → except or else → finally", m: ["return x … finally: x = 2","the value was already fixed","the old x"],
      table: [["Program","Output","Why"],["71. `def f(): ⏎    x = 1 ⏎    try: return x ⏎    finally: x = 2 ⏎ print(f())`","`1`","The value was fixed before finally ran."],["72. `def f(): ⏎    x = [1] ⏎    try: return x ⏎    finally: x.append(2) ⏎ print(f())`","`[1, 2]`","The same object, changed afterwards."],["73. `def f(): ⏎    try: return \"try\" ⏎    finally: return \"finally\" ⏎ print(f())`","`finally`","The later return wins. Bad style, 3.14 warns."],["74. `try: ⏎    print(\"a\", end=\" \") ⏎ except ValueError: print(\"b\", end=\" \") ⏎ else: print(\"c\", end=\" \") ⏎ finally: print(\"d\")`","`a c d`","No exception: else, then finally."],["75. `for i in range(3): ⏎    if i == 5: break ⏎ else: ⏎    print(\"else\", i)`","`else 2`","There was no break."],["76. `try: ⏎    [][1] ⏎ except LookupError: print(\"Lookup\") ⏎ except IndexError: print(\"Index\")`","`Lookup`","The first one that fits. IndexError is a LookupError."],["77. `e = 1 ⏎ try: 1 / 0 ⏎ except ZeroDivisionError as e: pass ⏎ print(e)`","`NameError`","The name after `as` is deleted at the end."],["78. `try: ⏎    try: 1 / 0 ⏎    except ZeroDivisionError: {}[\"x\"] ⏎ except KeyError as e: ⏎    print(type(e.__context__).__name__)`","`ZeroDivisionError`","The first error hangs on the second."],["79. `for i in range(3): ⏎    try: ⏎       if i == 1: continue ⏎       print(i, end=\" \") ⏎    finally: print(\"f\", end=\" \")`","`0 f f 2 f`","finally runs at continue as well."],["80. `try: ⏎    raise ValueError(\"a\", \"b\") ⏎ except Exception as e: ⏎    print(e, len(e.args))`","`('a', 'b') 2`","With several arguments a tuple is shown."]] },
    { tag: "CODE", n: "81–90 Classes", h: "Where is the attribute?", 
      p: ["Reading looks in the object, then in the class. An assignment by `self.` always goes into the object. So `self.n += 1` reads from the class and writes into the object, but `self.items.append` changes the shared list. The body of a class runs at once, at the `class` statement. Methods do not see its names, they need `self.` or the name of the class. In a comprehension inside the class body only the first source sees them.",
          "`print` of an object uses `__str__`, inside a list `__repr__`. If `__str__` is missing, `__repr__` takes over, but not the other way round. `super()` follows the MRO of the object. Two leading underscores are renamed to `_Class__name`. `__eq__` without `__hash__` makes the class unhashable. And if `__init__` calls a method that a subclass has overridden, the one of the subclass runs, perhaps before its attributes exist."],
      c: ["key","Read: object, then class. Write: always the object. In a list `repr` is shown."], on: ["name"], o: {"mem":{"l":"81–90 Classes","c":["a.n += 1","reads the class, writes the object","A.n stays the same"],"hl":[2]}},
      f: [["name","mem","good","reads the class, writes the object"]], note: "print([obj])   # uses __repr__, not __str__", m: ["a.n += 1","reads the class, writes the object","A.n stays the same"],
      table: [["Program","Output","Why"],["81. `class A: n = 0 ⏎ a, b = A(), A() ⏎ a.n += 1 ⏎ A.n = 5 ⏎ print(a.n, b.n)`","`1 5`","a has its own n, b looks into the class."],["82. `class A: xs = [] ⏎ A().xs.append(1) ⏎ print(A().xs)`","`[1]`","One list for all objects."],["83. `class A: ⏎    print(\"body\", end=\" \") ⏎    def __init__(self): print(\"init\", end=\" \") ⏎ print(\"made\", end=\" \") ⏎ A()`","`body made init`","The body of the class runs at once."],["84. `class A: ⏎    def __str__(self): return \"str\" ⏎    def __repr__(self): return \"repr\" ⏎ print(A(), [A()], f\"{A()}\")`","`str [repr] str`","In containers the repr is shown."],["85. `class A: ⏎    def __init__(self): self.show() ⏎    def show(self): print(\"A\") ⏎ class B(A): ⏎    def show(self): print(\"B\") ⏎ B()`","`B`","self is a B, so the method of B runs."],["86. `class A: ⏎    def f(self): return \"A\" ⏎ class B(A): ⏎    def f(self): return \"B\" + super().f() ⏎ class C(A): ⏎    def f(self): return \"C\" + super().f() ⏎ class D(B, C): pass ⏎ print(D().f())`","`BCA`","The MRO is D, B, C, A."],["87. `class A: __x = 1 ⏎ print(hasattr(A, \"__x\"), hasattr(A, \"_A__x\"))`","`False True`","The name was changed."],["88. `class A: ⏎    n = 2 ⏎    a = [i for i in range(n)] ⏎    b = [n for i in range(2)]`","`NameError`","Only the first source sees n. The body does not."],["89. `class A: ⏎    def __eq__(self, o): return True ⏎ print(A() == 1, A() != 1, A() in [3])`","`True False True`","`!=` is the opposite, and `in` uses `==`."],["90. `class A: ⏎    def __bool__(self): return False ⏎    def __len__(self): return 5 ⏎ print(\"yes\" if A() else \"no\")`","`no`","`__bool__` is asked before `__len__`."]] },
    { tag: "CODE", n: "91–100 The nasty ones", h: "Which rules meet here?", 
      p: ["In the last ten several rules meet. No interviewer expects that you know them by heart. They want to see how you go about it. Take the program apart: which part is evaluated first, which value goes into the next one? In a chain of comparisons `False == False in [False]` you first write the long form with `and`. For a chained assignment `i = a[i] = 1` you remember that the targets are filled from left to right.",
          "If you really do not know, name the two possible answers and the rule on which it depends. After that say how you would write it so that nobody has to think about it. None of these lines belongs into real code. And a last piece of advice: try out variants yourself. Change one character, guess again, run it. That is how ten puzzles become fifty, and in the end you no longer see tricks but only the same few rules."],
      c: ["warn","Several rules at once: take it apart and write the long form."], bad: ["run"], o: {"mem":{"l":"91–100 The nasty ones","c":["False == False in [False]","== and in are chained","False == False and False in [False]"],"hl":[2]}},
      f: [["run","mem","bad","== and in are chained"]], note: "a = b = x   # x first, then a, then b", m: ["False == False in [False]","== and in are chained","False == False and False in [False]"],
      table: [["Program","Output","Why"],["91. `print(False == False in [False])`","`True`","A chain: False == False and False in [False]."],["92. `a = [0, 0] ⏎ i = 0 ⏎ i = a[i] = 1 ⏎ print(i, a)`","`1 [0, 1]`","Targets from left to right: first i, then a[1]."],["93. `print([] == False, not [], bool(\"False\"))`","`False True True`","Counting as false is not the same as being equal to False."],["94. `print(max(\"a\", \"B\", key=str.lower), max([1, 2], [1, 3], [0, 9]))`","`B [1, 3]`","By the key b wins. Lists entry by entry."],["95. `print((lambda *a, k=1: (a, k))(*\"ab\", **{\"k\": 2}))`","`(('a', 'b'), 2)`","Unpacked into positions and names."],["96. `x = [1, 2, 3] ⏎ for x[0] in x: pass ⏎ print(x)`","`[3, 2, 3]`","The loop variable is the place x[0]. At the end the 3 is in it."],["97. `print(sum([[1], [2]], []), sum([0.1] * 10) == 1.0)`","`[1, 2] True`","Lists are added too. Since 3.12 sum corrects rounding errors."],["98. `d = {} ⏎ d[float(\"nan\")] = 1 ⏎ d[float(\"nan\")] = 2 ⏎ print(len(d), float(\"nan\") in d)`","`2 False`","nan is not even equal to itself."],["99. `def f(): ⏎    yield from (print(i, end=\" \") for i in range(3)) ⏎ print(list(f()))`","`0 1 2 [None, None, None]`","print returns None, and that is what the list collects."],["100. `a = [1, 2, 3] ⏎ print(*a, sep=\"\", end=\"!\") ⏎ print(*[])`","`123!`","No separator, own ending. Then an empty line."]] },
    { tag: "INTERVIEW", n: "At the board", h: "“I do not know it.” And then?", 
      p: ["You need not know each puzzle. If you hesitate, say aloud what you are sure of: “b is the same list. The question is whether += makes a new one. For lists it changes in place, so the output is [1, 2].” With this the interviewer sees the rule, and a slip of the pen no longer matters. If you are wrong, do not defend the answer. Ask to run it, look at the output and explain it. How somebody deals with a surprise says more than a hit.",
          "The second half of the answer is the advice for daily work. For the default value: None and a new list in the body. For the closure in the loop: a default or `functools.partial`. For copies: say with `list(a)` that you want one. For `finally`: no return in it. Also mention the tool that would have found it: ruff has rules for changeable defaults (B006) and closures in loops (B023). That turns a trick question into a talk between colleagues."],
      c: ["key","Say the rule, then the output, then how you would write it."], on: ["val"], o: {"mem":{"l":"At the board","c":["def f(x=[])","rule, output, repair","x=None and a new list in the body"],"hl":[2]}},
      f: [["val","mem","good","rule, output, repair"]], note: "ruff check --select B     # finds B006 and B023", m: ["def f(x=[])","rule, output, repair","x=None and a new list in the body"] },
    { tag: "RECAP", n: "The ten rules", h: "What do I take with me?", 
      p: ["Nearly all hundred come from these ten. Division rounds down. Strings are never changed. Methods that change return None. Equal keys are one key. Assignment does not copy. Defaults are evaluated once. Closures look at the variable late. finally comes last, but the return value is fixed. Reading falls back to the class, writing does not. And comparisons are chained. If you can say each of them with an example of your own, you are ready.",
          "Repeat like this: tomorrow only the wrong ones, in three days the wrong ones again, in a week ten at random. The second program of this lesson is a trainer that does exactly that. Then change the puzzles yourself, since recognising a line is not the same as understanding it. In the next lesson Java comes into play: what is the same, what only looks the same, and what a Java developer has to unlearn."],
      c: ["key","Ten rules, a hundred puzzles. Learn the rules."], on: ["name"], o: {"mem":{"l":"The ten rules","c":["a new puzzle","which of the ten rules?","the output follows"],"hl":[2]}},
      f: [["name","mem","good","which of the ten rules?"]], note: "python -c \"…\"   # guess first, then press Enter", m: ["a new puzzle","which of the ten rules?","the output follows"],
      table: [["Family","Rule in one sentence"],["Numbers","`//` rounds down, `and`/`or` return a value"],["Text","every method gives a new string"],["Lists","what changes returns None"],["Dicts","equal and same hash is one key"],["Names","assignment never copies"],["Functions","defaults once, at `def`"],["Closures","the variable, not the value"],["Exceptions","the return value is fixed before finally"],["Classes","reading falls back, writing does not"],["Nasty ones","write the long form"]] },
  ],
  code: { title: 'PYTHON', name: "trainer.py", src: `"""A trainer: it runs each snippet itself, so the answers are always right."""
import contextlib
import io

PUZZLES = {
    "round": "print(round(2.5), round(3.5))",
    "sort": "x = [2, 1].sort()\\nprint(x)",
    "default": "def f(x=[]):\\n    x.append(1)\\n    return x\\nf()\\nprint(f())",
    "closure": "fs = [lambda: i for i in range(3)]\\nprint(fs[0]())",
    "finally": "def f():\\n    x = 1\\n    try:\\n        return x\\n    finally:\\n        x = 2\\nprint(f())",
    "key": "d = {'a': 1}\\nprint(d['b'])",
}

def run(src):
    out = io.StringIO()
    with contextlib.redirect_stdout(out):
        try:
            exec(src, {})
        except Exception as e:                   # the name of the exception counts as output
            print(type(e).__name__)
    return out.getvalue().strip()

def practise(guess, rounds=3):
    todo = list(PUZZLES)
    for n in range(1, rounds + 1):
        wrong = [k for k in todo if guess(k, n) != run(PUZZLES[k])]
        print(f"round {n}: {len(todo) - len(wrong)} of {len(todo)} right, again: {wrong}")
        if not (todo := wrong):
            return

# somebody who learns: at first the usual mistakes, then the rules
FIRST = {"round": "3 4", "sort": "[1, 2]", "default": "[1]", "closure": "0", "finally": "1", "key": "KeyError"}
LEARNT = {"sort": "None", "round": "2 4"}
def learner(k, n):
    if n == 1:
        return FIRST[k]
    if n == 2:
        return LEARNT.get(k, "?")
    return run(PUZZLES[k])

practise(learner)`, out: `round 1: 2 of 6 right, again: ['round', 'sort', 'default', 'closure']
round 2: 2 of 4 right, again: ['default', 'closure']
round 3: 2 of 2 right, again: []
` },
  codes: [{ title: 'PYTHON', name: "long_form.py", src: `"""Three nasty lines, written in the long form."""
print("1:", False == False in [False], "|", (False == False) and (False in [False]))

a, i = [0, 0], 0
i = a[i] = 1
b, j = [0, 0], 0
value = 1                                        # the right side first
j = value                                        # then the targets from the left
b[j] = value
print("2:", (i, a) == (j, b), a)

x = [1, 2, 3]
for x[0] in x:
    pass
y = [1, 2, 3]
for pos in range(len(y)):
    y[0] = y[pos]                                # the loop variable is a place
print("3:", x == y, x)

def surprising(x=[]):
    x.append(1)
    return x
def clear(x=None):
    x = [] if x is None else x
    x.append(1)
    return x
print("4:", [len(surprising()) for _ in range(3)], [len(clear()) for _ in range(3)])`, out: `1: True | True
2: True [0, 1]
3: True [3, 2, 3]
4: [1, 2, 3] [1, 1, 1]
` }],
  quiz: [["`a = [1]; b = a; b += [2]; print(a)`",["[1]","[1, 2]","TypeError"],1,"For lists += changes in place. a and b are the same list."],["`print([3, 1].sort())`",["[1, 3]","[3, 1]","None"],2,"Methods that change return None. sorted gives a new list."],["You do not know the output for sure. What do you do in the interview?",["Name the rule on which it depends and decide","Say quickly any answer","Remain silent until you are sure"],0,"The way counts. Then ask to run it."]],
  cheat: ["`//` rounds down, `round` to the even one, `-2 ** 2` is −4, comparisons are chained.","`and`/`or` return one of the values. `[] == False` is False, `not []` is True.","Strings: every method gives a new one. `strip(\"abc\")` removes characters, not a word.","`sort`, `append`, `reverse` return None. `[[0] * 2] * 2` is one list twice.","`{1: …, True: …}` is one key: first key, last value. `{}` is a dict.","Assignment never copies. `+=` changes lists in place, `+` makes a new one.","Defaults once at `def`. Closures look at the variable late: `lambda i=i: i`.","finally always runs, the return value is fixed before. Reading falls back to the class, writing does not."],
}),
/* == end interview-python-output == */
/* == interview-python-vs-java == */
'interview-python-vs-java': lesson({
  min: 40,
  learn: ["Compare how Java and Python run, type and store","Avoid the false friends: ==, /, private, overloading, checked exceptions","Translate streams, interfaces and builders into good Python","Compare threads, virtual threads and asyncio fairly","Map the tools of one world to those of the other","Answer “Java or Python?” with the project in mind"],
  met: ["Input", "Operation", "Result"],
  boxes: [["java","Java","code","JVM, static types"],["py","Python","code","CPython, dynamic types"],["false","False friends","bug","looks the same, is not"],["pick","Choice","scale","which one for what"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Two languages, one head", h: "What does an interviewer want from a comparison?", 
      p: ["“You know Java and Python. What is the difference?” Many candidates answer “Python is slower and shorter”. That is not wrong, but it ends the talk. A good answer names three axes: when types are checked, how the program is executed, and how work at the same time is organised. To each belongs a consequence for daily work. Java finds a wrong type before the start, Python with a type checker or at run time. The JVM gets fast while running, CPython starts at once.",
          "This lesson goes through both worlds in pairs. Each table has Java on the left and Python on the right. If you come from Java, look for the false friends, that is, things which look the same and behave differently. If you come from Python, read the tables from right to left. The programs are Python, but they imitate Java where this shows the difference. The sister course on Java covers its side in depth."],
      c: ["key","Three axes: when are types checked, how does it run, how does work at the same time look."], on: ["java"], o: {"mem":{"l":"Two languages, one head","c":["“the difference?”","types, running, concurrency","a consequence for each"],"hl":[2]}},
      f: [["java","mem","good","types, running, concurrency"]], note: "javac Shop.java → Shop.class → JVM      shop.py → bytecode → CPython", m: ["“the difference?”","types, running, concurrency","a consequence for each"],
      table: [["Question","Java","Python"],["When are types checked?","when compiling","by a checker, or at run time"],["What runs?","bytecode, then machine code by JIT","bytecode in an interpreter"],["Smallest program?","`void main()` in a file (since 25)","one line"]] },
    { tag: "BRIDGE", n: "Running", h: "Both have bytecode. Why is Java faster?", 
      p: ["Java is translated by `javac` into class files, and the JVM starts by interpreting them. It counts which methods run often and turns these into machine code, with knowledge from the run: which types really occur, which branch is hardly ever taken. After some seconds a loop over numbers is about as fast as in C. CPython translates while importing and mostly stays with interpreting. Since 3.11 the instructions adapt to the types they see, and a JIT is included only as an experiment.",
          "Therefore for a pure loop Java is often ten to fifty times faster; the number depends strongly on the program. But most programs are not pure loops. A web service waits for the database, and a data analysis runs in NumPy or Polars, that is, in C or Rust. In return Python starts in some hundredths of a second, while a big Java application needs seconds to start and to warm up. With GraalVM native images Java closes this gap, at the price of long builds."],
      c: ["key","The JVM compiles hot code to machine code. CPython interprets, and leaves heavy work to libraries."], on: ["java"], o: {"mem":{"l":"Running","c":["a loop over a billion numbers","JVM: machine code · CPython: bytecode","Java far ahead"],"hl":[2]}},
      f: [["java","mem","good","JVM: machine code · CPython: bytecode"]], note: "heavy work in Python: numpy, polars, or a Rust extension", m: ["a loop over a billion numbers","JVM: machine code · CPython: bytecode","Java far ahead"],
      table: [["Topic","Java","Python"],["Start","slower, then warms up","quick, no warming up"],["Pure loops","fast by JIT","slow, use a library"],["Distribution","JAR plus JVM","wheel plus interpreter"],["Other implementations","OpenJ9, GraalVM","PyPy, GraalPy"]] },
    { tag: "BRIDGE", n: "Types", h: "Is Python without types?", 
      p: ["No. In Python the object has a type, not the name. `x = 5; x = \"a\"` is allowed, but `\"a\" + 5` raises a TypeError: dynamic, but strong. Java binds the type to the variable and checks when compiling. With type hints and mypy or pyright Python gets a similar check, but as a separate step, and at run time nobody looks at it. Generics exist in both: `List<String>` and `list[str]`. Both forget them mostly at run time, in Java this is called type erasure.",
          "The bigger difference lies in the idea. In Java a class must say `implements Payable`. In Python it is enough to have a fitting method: duck typing, and with `Protocol` the checker can test it. So a function takes foreign classes without an adapter. Null is similar: Java has `Optional` and NullPointerException, Python has None and AttributeError. With `str or None` written as a type, though, the checker demands the test for None, which Java itself still does not do."],
      c: ["key","Java: the variable has a type. Python: the object has one, hints are checked separately."], on: ["py"], o: {"mem":{"l":"Types","c":["class Foreign with pay()","Java: does not implement Payable · Python: fits","duck typing"],"hl":[2]}},
      f: [["py","mem","good","Java: does not implement Payable · Python: fits"]], note: "class Payable(Protocol): def pay(self, amount: int) -> bool: ...", m: ["class Foreign with pay()","Java: does not implement Payable · Python: fits","duck typing"],
      table: [["Topic","Java","Python"],["Local variable","`var x = 5;`","`x = 5`"],["Interface","`interface`, `implements`","`Protocol` or ABC"],["Data class","`record Point(int x, int y)`","`@dataclass(frozen=True)`"],["Closed set","`sealed`, `enum`","union of types, `Enum`"],["Match","`switch` with patterns","`match`, not checked for completeness"]] },
    { tag: "PROBLEM", n: "False friend ==", h: "Why is `==` the most frequent trap?", 
      p: ["In Java `==` compares objects by identity and only primitive values by content. For strings one writes `a.equals(b)`. In Python it is the other way round: `==` calls `__eq__` and compares content, `is` compares identity. A Java developer in Python writes too little by mistake, a Python developer in Java writes `if (name == \"ada\")`, which works in the test, because literals are shared, and fails with a string from outside.",
          "The numbers make it worse. `Integer a = 127, b = 127` are the same object, with 128 they are not, since Java keeps −128 to 127 ready. CPython does something similar with small numbers, and that is why `is` seems to work there. In both the same contract holds: equal objects need equal hashes. In Java you override `equals` and `hashCode` together, in Python `__eq__` and `__hash__`. If you forget the second one, Java silently loses entries in a HashMap, Python refuses the object as a key."],
      c: ["warn","Java `==` is Python `is`. Java `equals` is Python `==`."], bad: ["false"], o: {"mem":{"l":"False friend ==","c":["Integer 128 == 128","two objects","false, with 127 true"],"hl":[2]}},
      f: [["false","mem","bad","two objects"]], note: "Java: a.equals(b)   Python: a == b", m: ["Integer 128 == 128","two objects","false, with 127 true"],
      table: [["Question","Java","Python"],["Same content?","`a.equals(b)`","`a == b`"],["Same object?","`a == b`","`a is b`"],["Null-safe?","`Objects.equals(a, b)`","`a == b`, None is an object"],["equals without hash?","entries get lost","TypeError as a key"],["Order","`Comparable`, `Comparator`","`__lt__`, `key=`"]] },
    { tag: "BRIDGE", n: "Memory", h: "How do the two clean up?", 
      p: ["Java has a garbage collector that looks for reachable objects from the roots, copies the living ones and forgets the rest. It works by generations and mostly beside the program, G1 by default, ZGC for very short pauses. When an object goes, nobody knows. CPython counts references and frees an object at once when nobody points at it. Only for cycles is there a collector in addition. So cleaning up is spread evenly, but every assignment costs a little counting.",
          "From this come different troubles. In Java one sets the heap with `-Xmx`, reads GC logs and gets an OutOfMemoryError when it is full. In Python there is no such limit, the process grows until the operating system ends it. An int in Java needs 4 bytes, in Python an object of 28. An array of a million ints is therefore 4 MB there, a list of a million different big numbers more than 30 MB here, unless you take `array` or NumPy. Leaks look the same in both: a forgotten static map or a global dict."],
      c: ["key","Java: tracing, sometime later. CPython: counting, at once, plus a collector for cycles."], on: ["py"], o: {"mem":{"l":"Memory","c":["last reference gone","Java: sometime · CPython: now","never rely on it, use with / try-with-resources"],"hl":[2]}},
      f: [["py","mem","good","Java: sometime · CPython: now"]], note: "java -Xmx2g      ·      no such switch in Python", m: ["last reference gone","Java: sometime · CPython: now","never rely on it, use with / try-with-resources"],
      table: [["Topic","Java","Python"],["Method","reachable from the roots","counting plus cycles"],["Size of an int","4 bytes, Integer 16","28 bytes"],["Find a leak","heap dump, Eclipse MAT","tracemalloc, objgraph"],["Weak references","`WeakReference`, `WeakHashMap`","`weakref`, `WeakKeyDictionary`"]] },
    { tag: "BRIDGE", n: "Numbers and text", h: "Why does -7 / 2 give something else?", 
      p: ["In Java `/` between ints cuts off the fraction, −7 / 2 is −3 and −7 % 2 is −1. In Python `/` always gives a float, −3.5, and `//` rounds down: −4, with the remainder 1. Whoever translates an algorithm with negative numbers must look here. The second trap: an int in Java overflows silently, 2,147,483,647 + 1 becomes negative. Python’s int grows as large as needed. So the well-known bug in `(low + high) / 2` does not exist in Python.",
          "Rounding differs as well. `Math.round(2.5)` gives 3, `round(2.5)` gives 2, since Python takes the even number. Strings cannot be changed in either language. In both, joining in a loop is slow, so `StringBuilder` here and `\"\".join(parts)` there. Java’s char is a unit of UTF-16, an emoji needs two of them and `length()` counts 2. Python counts code points, so `len` gives 1. Java has primitive types beside objects, in Python everything is an object."],
      c: ["warn","Java: −7 / 2 = −3 and ints overflow. Python: −7 // 2 = −4 and ints grow."], on: ["false"], o: {"mem":{"l":"Numbers and text","c":["2147483647 + 1","Java: −2147483648 · Python: 2147483648","no overflow"],"hl":[2]}},
      f: [["false","mem","good","Java: −2147483648 · Python: 2147483648"]], note: "Java: Math.floorDiv(-7, 2) == -4", m: ["2147483647 + 1","Java: −2147483648 · Python: 2147483648","no overflow"],
      table: [["Expression","Java","Python"],["7 / 2","3","3.5"],["-7 % 2","-1","1"],["round(2.5)","3","2"],["int maximum","2³¹ − 1, overflows","no limit"],["Length of 😀","2","1"],["Money","`BigDecimal`","`Decimal`"]] },
    { tag: "BRIDGE", n: "Collections and streams", h: "How do I translate a stream?", 
      p: ["`orders.stream().filter(o -> o.total() > 100).map(Order::name).toList()` becomes `[o.name for o in orders if o.total > 100]`. The comprehension reads from left to right: what, from where, under which condition. If you want it lazy like a stream, take round brackets: a generator. A stream and a generator can both be used only once. For `Collectors.groupingBy` there is a `defaultdict(list)` with a loop, for `counting` a `Counter`, and for `flatMap` two `for` in one comprehension.",
          "The containers match closely: ArrayList is list, HashMap is dict, HashSet is set, ArrayDeque is deque, PriorityQueue is heapq. But: a dict keeps the order of insertion, a HashMap does not, there you need LinkedHashMap. Java has sorted trees, `TreeMap`, Python has none in the standard library, only `bisect` or the package sortedcontainers. And `List.of(…)` cannot be changed, as with a tuple. Changing a list during a loop raises a ConcurrentModificationException in Java, Python skips entries silently."],
      c: ["key","filter and map become a comprehension, lazy with round brackets. groupingBy becomes defaultdict."], on: ["py"], o: {"mem":{"l":"Collections and streams","c":["stream().filter().map().toList()","[f(x) for x in xs if p(x)]","the same list"],"hl":[2]}},
      f: [["py","mem","good","[f(x) for x in xs if p(x)]"]], note: "groups[o.city].append(o)    # groupingBy", m: ["stream().filter().map().toList()","[f(x) for x in xs if p(x)]","the same list"],
      table: [["Task","Java","Python"],["List, map","`ArrayList`, `HashMap`","`list`, `dict`"],["Keeps the order","`LinkedHashMap`","every `dict`"],["Sorted map","`TreeMap`","none, `bisect` or a package"],["Unchangeable list","`List.of(1, 2)`","`(1, 2)`"],["Changed in the loop","exception","list: skipped entries, dict: RuntimeError"]] },
    { tag: "BRIDGE", n: "Classes", h: "Where are private, overloading and interfaces?", 
      p: ["Python has no `private`. An underscore, `_balance`, says “internal”, and everybody keeps to it. Getters and setters are not written in advance: begin with a public attribute, and if a rule is needed later, a `property` replaces it without changing the callers. In Java that would change every call, hence the habit there. The constructor is `__init__`, `self` stands visibly in the head, and there is no `new`.",
          "Overloading does not exist: a second `def` with the same name replaces the first. Instead there are default values, keyword arguments, and `functools.singledispatch` by type. That also makes most builders superfluous: `Pizza(size=30, cheese=True)` is readable. Several base classes are allowed, with a fixed order, the MRO; Java allows only several interfaces, which may contain default methods. Static methods are often simply functions in a module, since not everything must be in a class. A file may hold as many classes as fit together."],
      c: ["key","No private, no getters in advance, no overloading. Attributes, property, keyword arguments."], on: ["false"], o: {"mem":{"l":"Classes","c":["two def with the same name","the second replaces the first","default values instead of overloading"],"hl":[2]}},
      f: [["false","mem","good","the second replaces the first"]], note: "@property  def total(self): return self.net + self.tax", m: ["two def with the same name","the second replaces the first","default values instead of overloading"],
      table: [["Java","Python"],["`private int x`","`self._x`, a custom"],["`getX()`, `setX()`","`obj.x`, later `@property`"],["overloading","defaults, `singledispatch`, `@classmethod`"],["builder","keyword arguments, `dataclasses.replace`"],["static utility class","a module with functions"],["`toString()`, `this`, `null`","`__repr__`, `self`, `None`"]] },
    { tag: "BRIDGE", n: "Exceptions", h: "Must I declare what I throw?", 
      p: ["In Java some exceptions are checked: whoever calls `Files.readString` must catch the IOException or declare it with `throws`. Python has no such thing. No checker tells you what a function raises, so it belongs into the docstring, and tests must cover it. The attitude is different too. In Python one often tries and catches: `try: d[k] except KeyError`. That is called EAFP, easier to ask forgiveness than permission. Java tends to look first, `if (map.containsKey(k))`.",
          "`try-with-resources` is `with`. Java demands `AutoCloseable`, Python `__enter__` and `__exit__`, and with `@contextmanager` a generator is enough. `finally` behaves the same in both, including the trap that a `return` in it swallows the exception. Python’s `else` after `except` does not exist in Java. The cause is passed on with `raise X from e` or `new X(msg, e)`. And in both the same mistake is the worst: an empty catch block. Exceptions are cheaper in Python than one thinks, and in Java building the stack trace is the expensive part."],
      c: ["key","No checked exceptions: write them in the docstring. `with` is try-with-resources."], on: ["java"], o: {"mem":{"l":"Exceptions","c":["try (var in = open()) { }","with open(p) as f:","closed in both, even after an error"],"hl":[2]}},
      f: [["java","mem","good","with open(p) as f:"]], note: "raise OrderError(\"no stock\") from e", m: ["try (var in = open()) { }","with open(p) as f:","closed in both, even after an error"],
      table: [["Java","Python"],["`throws IOException`","docstring, no check"],["try-with-resources","`with`"],["`catch (A or B e)`, with a bar","`except (A, B) as e`"],["`new X(\"…\", cause)`","`raise X(\"…\") from cause`"],["`NullPointerException`","`AttributeError: 'NoneType' object …`"]] },
    { tag: "BRIDGE", n: "Concurrency", h: "Virtual threads or asyncio?", 
      p: ["Java threads really run at the same time on several cores. Therefore Java has a rich toolbox: `synchronized`, `volatile`, `ConcurrentHashMap`, `CompletableFuture`, and a memory model. In CPython the GIL lets one thread at a time calculate; for calculations one takes processes, or since 3.14 the separate free-threaded build. For waiting, threads work in both. A `ThreadPoolExecutor` exists in both, even with nearly the same name and with futures.",
          "For very many waiting tasks the ways part. Java 21 brought virtual threads: ordinary blocking code, but the JVM parks the thread cheaply when it waits. Python has asyncio: the switch is visible at each `await`, and functions fall into two colours, async and normal. The advantage of await: between two of them nobody interferes. The advantage of virtual threads: old code goes on working. Spring and FastAPI thus reach the same goal by different ways, and the database behind them limits both."],
      c: ["key","Java: real parallel threads, virtual threads since 21. Python: GIL, processes, asyncio."], on: ["java"], o: {"mem":{"l":"Concurrency","c":["10,000 waiting requests","Java: a virtual thread each · Python: a task each","both hold it in few system threads"],"hl":[2]}},
      f: [["java","mem","good","Java: a virtual thread each · Python: a task each"]], note: "Executors.newVirtualThreadPerTaskExecutor()   ·   asyncio.TaskGroup()", m: ["10,000 waiting requests","Java: a virtual thread each · Python: a task each","both hold it in few system threads"],
      table: [["Topic","Java","Python"],["Calculate in parallel","threads, parallel streams","processes, NumPy, free-threaded build"],["Lock","`synchronized`, `ReentrantLock`","`with lock:`, RLock"],["Result later","`CompletableFuture`","`Future`, `Task`"],["Many waits","virtual threads","asyncio"],["Safe map","`ConcurrentHashMap`","dict plus lock"]] },
    { tag: "BRIDGE", n: "Tools", h: "What is Maven called over here?", 
      p: ["Maven or Gradle fetch, build, test and pack. In Python this was long spread over several tools, today `uv` or Poetry take on most of it, and `pyproject.toml` is the `pom.xml`. Instead of the local repository in `~/.m2` each project has a virtual environment, since Python can load only one version of a package per interpreter. Instead of Maven Central there is PyPI. A lock file fixes the versions, which many Maven projects do without.",
          "Spring Boot corresponds most closely to Django as a complete framework, or to FastAPI for APIs with dependency injection. Hibernate is SQLAlchemy, with the same questions: session, lazy loading, N+1. Flyway or Liquibase is Alembic. JUnit is pytest, Mockito is `unittest.mock`, and Checkstyle plus SpotBugs is ruff with mypy. Dependency injection by a container is rare in Python: one passes parameters, and because functions and modules can be replaced easily in tests, the need is smaller."],
      c: ["key","Maven → uv, Spring → Django or FastAPI, Hibernate → SQLAlchemy, JUnit → pytest."], on: ["py"], o: {"mem":{"l":"Tools","c":["pom.xml","pyproject.toml plus uv.lock","the same dependencies everywhere"],"hl":[2]}},
      f: [["py","mem","good","pyproject.toml plus uv.lock"]], note: "mvn test   ·   uv run pytest", m: ["pom.xml","pyproject.toml plus uv.lock","the same dependencies everywhere"],
      table: [["Java","Python"],["Maven, Gradle","uv, Poetry"],["Spring Boot","Django, FastAPI"],["Hibernate, Flyway","SQLAlchemy, Alembic"],["JUnit, Mockito","pytest, `unittest.mock`"],["SLF4J, Logback","`logging`, structlog"],["Checkstyle, SpotBugs","ruff, mypy"]] },
    { tag: "TRADE-OFF", n: "Which one for what?", h: "“Why not write everything in Java?”", 
      p: ["Name the kind of work. Python is strong where people try things out and where libraries do the calculating: data, machine learning, automation, glue between systems, APIs that must be ready soon. Java is strong where many teams work for years on one large system, where each millisecond of calculating counts, or where the company already has a hundred services with Spring. The compiler then takes over part of the talking between teams. Python can do large systems too, but it needs discipline: types, tests, clear borders.",
          "Do not play one against the other. In many companies both live side by side: a Java system for orders, a Python service for recommendations, and an HTTP or message border between them. Say honestly what you would miss in each case. In Python: a compiler that finds the forgotten place after a rename. In Java: the short way from an idea to a program that runs. An interviewer remembers such a sentence longer than a table of speeds."],
      c: ["key","Python: data, automation, quick APIs. Java: large long-lived systems, much own calculating."], on: ["pick"], o: {"mem":{"l":"Which one for what?","c":["recommendation model for a Java shop","Python service behind HTTP","both do what they are good at"],"hl":[2]}},
      f: [["pick","mem","good","Python service behind HTTP"]], note: "border between them: OpenAPI, gRPC or messages", m: ["recommendation model for a Java shop","Python service behind HTTP","both do what they are good at"],
      table: [["Situation","Tends to"],["Train a model, clean data","Python"],["60 developers, 10 years, one domain","Java"],["Script that renames 5000 files","Python"],["Trading with 50 microseconds","Java, C++ or Rust"],["New API, 3 people, 2 months","what the team knows"]] },
    { tag: "INTERVIEW", n: "Unlearning", h: "“I can see that you come from Java.”", 
      p: ["This is not a compliment. It is said when a Python program has getters for every field, a class `StringUtils` with only static methods, an `AbstractOrderFactory`, loops with `for i in range(len(xs))`, and files with one class each. All of it runs, but nobody at the new place writes like this. Good Python is flat: functions, a dataclass, a comprehension, a module. Say it in the interview: “I had to unlearn getters.” That shows you know both.",
          "The other way round it is noticed too. A Python developer in Java passes `Map<String, Object>` around instead of a record, avoids types with `var` everywhere, catches `Exception`, and is surprised that `==` does not compare strings. The best preparation is a small exercise: write the same program, a bank account with a history and tests, in both languages, each in its own style. After that you can give an example for every row of these tables."],
      c: ["warn","Getters, utility classes, factories, `range(len(xs))`: Java in Python’s clothes."], on: ["false"], o: {"mem":{"l":"Unlearning","c":["class with 6 getters and equals","@dataclass(frozen=True)","4 lines"],"hl":[2]}},
      f: [["false","mem","good","@dataclass(frozen=True)"]], note: "for i, x in enumerate(xs):    # not range(len(xs))", m: ["class with 6 getters and equals","@dataclass(frozen=True)","4 lines"],
      table: [["Java habit","In Python"],["`for i in range(len(xs))`","`for x in xs`, `enumerate`, `zip`"],["`if len(xs) == 0`","`if not xs`"],["class with one method","a function"],["getter and setter","attribute"],["`if key in d: d[key]`","`d.get(key)` or try"]] },
    { tag: "RECAP", n: "The map", h: "What must sit?", 
      p: ["Three axes: types, running, concurrency. Java checks when compiling, Python by a separate tool. The JVM compiles hot code, CPython interprets and gives heavy work to libraries. Java threads calculate in parallel, Python takes processes, and for waiting one has virtual threads, the other asyncio. Memory: tracing sometime later, or counting at once. And the false friends: `==`, `/` with negative numbers, overflow, overloading, private.",
          "As a finish have one sentence for each direction ready: what you like about it, and what you miss. Do not speak badly about a language, the interviewer may have worked with it for ten years. If you have experience with only one of them, say so and use the tables to show that you know where your habits will mislead you. The next lesson leaves the languages: the API is slow, the worker hangs, the customer is angry. How do you go about it?"],
      c: ["key","Types, running, concurrency, and five false friends."], on: ["pick"], o: {"mem":{"l":"The map","c":["a comparison question","axis, consequence, example","no contest"],"hl":[2]}},
      f: [["pick","mem","good","axis, consequence, example"]], note: "equals ↔ ==   ·   == ↔ is   ·   / ↔ //   ·   with ↔ try-with-resources", m: ["a comparison question","axis, consequence, example","no contest"],
      table: [["Keyword","Java","Python"],["Types","compiler","checker, duck typing"],["Speed","JIT","libraries"],["Many waits","virtual threads","asyncio"],["Memory","tracing","counting"],["Equality","`equals`","`==`"]] },
  ],
  code: { title: 'PYTHON', name: "java_numbers.py", src: `"""How Java calculates, imitated in Python."""

def java_int(x):                                 # 32 bits, overflows silently
    return (x + 2**31) % 2**32 - 2**31

def java_div(a, b):                              # cuts off towards zero
    q = abs(a) // abs(b)
    return q if (a < 0) == (b < 0) else -q

def java_mod(a, b):
    return a - b * java_div(a, b)

print(f"{'':<10}{'Java':>14}{'Python':>14}")
for text, java, python in [
    ("-7 / 2", java_div(-7, 2), -7 // 2),
    ("-7 % 2", java_mod(-7, 2), -7 % 2),
    ("max + 1", java_int(2**31 - 1 + 1), 2**31 - 1 + 1),
    ("50000²", java_int(50_000 ** 2), 50_000 ** 2),
    ("len 😀", len("😀".encode("utf-16-le")) // 2, len("😀")),
]:
    print(f"{text:<10}{java:>14}{python:>14}")

def java_hash(s):                                # String.hashCode()
    h = 0
    for c in s:
        h = java_int(31 * h + ord(c))
    return h
print("hashCode of 'Aa' and 'BB':", java_hash("Aa"), java_hash("BB"))`, out: `                    Java        Python
-7 / 2                -3            -4
-7 % 2                -1             1
max + 1      -2147483648    2147483648
50000²       -1794967296    2500000000
len 😀                  2             1
hashCode of 'Aa' and 'BB': 2112 2112
` },
  codes: [{ title: 'PYTHON', name: "same_task.py", src: `"""One task, twice: Java habits, then Python."""
from collections import defaultdict
from dataclasses import dataclass

class JavaOrder:                                 # it runs, but nobody writes it like this
    def __init__(self, city, total):
        self.__city = city
        self.__total = total
    def get_city(self):
        return self.__city
    def get_total(self):
        return self.__total
    def equals(self, other):
        return self.__city == other.get_city() and self.__total == other.get_total()

class OrderUtils:
    @staticmethod
    def group_by_city(orders):
        result = {}
        for i in range(len(orders)):
            order = orders[i]
            if order.get_city() not in result:
                result[order.get_city()] = []
            result[order.get_city()].append(order.get_total())
        return result

@dataclass(frozen=True)                          # the record of Python
class Order:
    city: str
    total: int

def by_city(orders):                             # Collectors.groupingBy
    groups = defaultdict(list)
    for o in orders:
        groups[o.city].append(o.total)
    return dict(groups)

data = [("Oslo", 120), ("Rome", 80), ("Oslo", 40)]
old, new = [JavaOrder(*d) for d in data], [Order(*d) for d in data]
print(by_city(new), OrderUtils.group_by_city(old) == by_city(new))
print("==:", JavaOrder("Oslo", 1) == JavaOrder("Oslo", 1), Order("Oslo", 1) == Order("Oslo", 1))
print("as a key:", {Order("Oslo", 1): "found"}[Order("Oslo", 1)])
print("filter, map:", [o.city for o in new if o.total > 50])
print("lazy, stops early:", next(o.total for o in new if o.city == "Rome"))

def area(w, h=None):                             # instead of two overloaded methods
    return w * (w if h is None else h)
print(area(3), area(3, h=4))`, out: `{'Oslo': [120, 40], 'Rome': [80]} True
==: False True
as a key: found
filter, map: ['Oslo', 'Rome']
lazy, stops early: 80
9 12
` }],
  quiz: [["In Java `a == b` for two strings compares …",["the content","the identity, like Python’s `is`","the hash"],1,"For the content one writes `a.equals(b)`."],["What does `-7 / 2` give in Java, and `-7 // 2` in Python?",["−3 and −4","−4 and −4","−3 and −3"],0,"Java cuts off towards zero, Python rounds down."],["What is closest to Java’s virtual threads in Python?",["Processes","asyncio, but with a visible `await`","The GIL"],1,"Both hold many waiting tasks in few system threads."]],
  cheat: ["Java `equals` = Python `==`. Java `==` = Python `is`.","−7 / 2: Java −3, Python −3.5; −7 // 2 = −4. Java ints overflow, Python’s grow.","Types: the compiler, or mypy/pyright plus `Protocol` (duck typing).","Running: JVM with a JIT, CPython interprets, heavy work in NumPy & Co.","Memory: tracing sometime later, or counting at once. Close with `with` / try-with-resources.","No private, no overloading, no checked exceptions: `_x`, defaults, docstring.","Many waits: virtual threads (21), or asyncio. Parallel calculating: threads, or processes.","Maven → uv, Spring → Django/FastAPI, Hibernate → SQLAlchemy, JUnit → pytest."],
}),
/* == end interview-python-vs-java == */
/* == interview-system-python == */
'interview-system-python': lesson({
  min: 40,
  learn: ["Answer an open question in a fixed order instead of guessing","Go about “The API is slow” with measurements","Find out why a worker hangs, without a restart","Estimate load, storage and connections in your head","Design a small system aloud, with its weak points","Tell about an incident calmly and without blame"],
  met: ["Input", "Operation", "Result"],
  boxes: [["ask","Clarify","chat","what, since when, how many"],["meas","Measure","gauge","before every change"],["fix","Repair","tool","first stop the damage"],["des","Design","layers","estimate, draw, doubt"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "No right answer", h: "“The API is slow.” And now?", 
      p: ["Such questions have no single right answer. The interviewer wants to see how you go about it. Whoever says at once “I would add Redis” has already lost, since nobody knows yet what is slow. Good candidates ask first, then measure, then name two or three possible causes, and only at the end a repair with its price. That is true for a breakdown at night and also for the design of a new system on the whiteboard.",
          "This lesson trains the way with scenes from daily work: a slow API, a worker that hangs, growing memory, a full database, a job that ran twice. After that come estimates and two small designs. Read the question of each step and answer aloud for a minute before you go on. Compare then not the words but the order. If you asked before you answered, you are already better than most."],
      c: ["key","Ask, measure, name causes, repair with its price. In this order."], on: ["ask"], o: {"mem":{"l":"No right answer","c":["“The API is slow”","since when? all or one route? how slow?","the cause becomes narrower"],"hl":[2]}},
      f: [["ask","mem","good","since when? all or one route? how slow?"]], note: "clarify → measure → suspect → repair → prevent", m: ["“The API is slow”","since when? all or one route? how slow?","the cause becomes narrower"] },
    { tag: "CONCEPT", n: "The five steps", h: "Which order works for every scenario?", 
      p: ["One. Clarify: what exactly, since when, for whom, how many, and what has changed? A deployment one hour ago is the most frequent cause. Two. Stop the damage: roll back, switch off the feature, start more workers. The users come before the curiosity. Three. Measure: logs, metrics and traces say where the time goes. Four. Repair the cause, with a test that would have found it. Five. Prevent: an alarm, a limit, a note for the colleagues.",
          "Say these steps aloud, even if the interviewer only wants the third. “First I would look whether something was deployed, and if so, roll it back. Then I look for the cause in peace.” This sentence shows that you have already carried responsibility. And think of the difference between the average and the percentiles: if the average is 100 milliseconds but p99 is five seconds, one request in a hundred is terrible. On a page with 50 requests that hits nearly every second user."],
      c: ["key","Clarify, stop the damage, measure, repair, prevent. Rolling back comes before understanding."], on: ["ask"], o: {"mem":{"l":"The five steps","c":["average 100 ms, p99 5 s","1 of 100 requests","50 per page: about 40 % of the pages are hit"],"hl":[2]}},
      f: [["ask","mem","good","1 of 100 requests"]], note: "1 - 0.99 ** 50 = 0.39", m: ["average 100 ms, p99 5 s","1 of 100 requests","50 per page: about 40 % of the pages are hit"] },
    { tag: "CASE", n: "The slow API", h: "Where are the 3 seconds?", 
      p: ["“Since yesterday `GET /orders` takes three seconds.” You ask: all routes or this one? All customers or big ones? Then you open the trace of a slow request. It shows bars: 40 milliseconds in Python, 2.9 seconds in the database, spread over 301 queries. So it is N+1, brought by a new field in the answer. Without a trace you count queries in the log or measure with a middleware. The repair is one line with `selectinload`, and a test that limits the number of queries.",
          "If it had been one single slow query, then `EXPLAIN ANALYZE`: does it read the whole table, is an index missing? If the time were in a foreign service: a time limit, a cache, or a job behind the answer. If it were in Python: `py-spy`. And if the requests wait before they start, all workers or all connections are taken, and the reason lies in another route. Name these four places, since that is the whole map: database, foreign service, own code, waiting in a queue."],
      c: ["key","Four places: database, foreign service, own code, waiting in line. The trace says which."], on: ["meas"], o: {"mem":{"l":"The slow API","c":["trace: 40 ms Python, 301 queries","N+1 since yesterday’s field","selectinload plus a test"],"hl":[2]}},
      f: [["meas","mem","good","N+1 since yesterday’s field"]], note: "EXPLAIN (ANALYZE, BUFFERS) SELECT …", m: ["trace: 40 ms Python, 301 queries","N+1 since yesterday’s field","selectinload plus a test"],
      table: [["Where is the time?","Tool","Usual repair"],["Many queries","trace, SQL log","load together"],["One slow query","`EXPLAIN ANALYZE`","index, fewer rows"],["Foreign service","trace","time limit, cache, job"],["Own code","py-spy","better algorithm, worker"],["Waiting in line","busy workers, pool","find the route that blocks"]] },
    { tag: "CASE", n: "The hanging worker", h: "“The worker does nothing any more.”", 
      p: ["The process lives, needs no CPU, and the queue grows. No restart yet, since it destroys the traces. Start another worker beside it, so that the users get on, and look into the hanging one: `py-spy dump --pid 4711` shows the line where each thread stands, without changing the program. Mostly it stands in `recv` of a socket: a request without a time limit. `requests.get(url)` waits for ever by default. The repair is `timeout=(3, 10)`, and the same for the database and the queue.",
          "If two threads each stand at a `lock.acquire`, it is a deadlock: always take locks in the same order. If the line is in the database, somebody else holds a lock there, `pg_stat_activity` shows who. If CPU stands at 100 percent instead, it is an endless loop or a regular expression that goes mad on a special input. After that comes prevention: time limits for tasks, a heartbeat, and an alarm on the length and the age of the queue."],
      c: ["warn","No network call without a time limit. `requests.get(url)` waits for ever by default."], on: ["meas"], o: {"mem":{"l":"The hanging worker","c":["py-spy dump: recv in every worker","no time limit","timeout=(3, 10)"],"hl":[2]}},
      f: [["meas","mem","good","no time limit"]], note: "py-spy dump --pid 4711     faulthandler.dump_traceback_later(60)", m: ["py-spy dump: recv in every worker","no time limit","timeout=(3, 10)"] },
    { tag: "CASE", n: "Growing memory", h: "“Every night the pod is killed.”", 
      p: ["The container is ended because it exceeds its memory limit, code 137. First look at the curve. If it climbs evenly with the requests, something is kept: a dict as a cache, `lru_cache` on a method, a list for statistics. If it jumps, one request loads too much, for example an export that turns a million rows into a list. If it climbs only at the start and then stays, there is no leak, the limit is too small.",
          "Then compare two snapshots of `tracemalloc` in a test environment with a repeated request. The difference names the line. The repair for the cache is an upper limit, for the export a generator with a streamed answer, and rows from the database in blocks. Until it is found, let workers restart after a thousand requests; say openly that this is a bandage. Do not simply raise the limit: a leak fills it up too, only one night later."],
      c: ["key","Even climb: something is kept. Jump: one request loads too much. Flat: the limit is too small."], on: ["meas"], o: {"mem":{"l":"Growing memory","c":["export of a million rows","list → generator, blocks of 1000","900 MB become 20 MB"],"hl":[2]}},
      f: [["meas","mem","good","list → generator, blocks of 1000"]], note: "tracemalloc: snapshot2.compare_to(snapshot1, \"lineno\")[:5]", m: ["export of a million rows","list → generator, blocks of 1000","900 MB become 20 MB"] },
    { tag: "CASE", n: "It happened twice", h: "“The customer was charged twice.”", 
      p: ["First the customer: pay back, apologise, see who else is affected. Then the cause. The client sent the payment, the answer got lost, the client tried again. Or the queue delivered a second time, because the worker died before the confirmation. In both cases nobody made a mistake in the usual sense: in a network one cannot know whether a lost answer means a lost request. So repeating must be harmless.",
          "The tool is the idempotency key. The client makes a random number for each order and sends it along with every attempt. The server stores the key with a UNIQUE constraint in the same transaction as the payment, together with the answer. If the key comes again, it sends the stored answer and does nothing. Checking first and then inserting is not enough, since two attempts may arrive at the same time; the constraint decides. The payment provider gets a key as well."],
      c: ["warn","A lost answer does not mean a lost request. Repeating must be harmless."], on: ["fix"], o: {"mem":{"l":"It happened twice","c":["POST with key 8f3a, twice","UNIQUE refuses the second","the stored answer, one payment"],"hl":[2]}},
      f: [["fix","mem","good","UNIQUE refuses the second"]], note: "INSERT … ON CONFLICT (key) DO NOTHING RETURNING id", m: ["POST with key 8f3a, twice","UNIQUE refuses the second","the stored answer, one payment"] },
    { tag: "CONCEPT", n: "When others fail", h: "What if the foreign service is down?", 
      p: ["Every call to the outside gets four things. A time limit, so that nobody waits for ever. A few repetitions with growing pauses and some chance, only for errors that go away and only if repeating is harmless. A circuit breaker: after several failures it answers at once with an error for a while and spares both sides. And a plan B: the last known value from the cache, or an answer without this part. The shop works without recommendations, but not without prices.",
          "Without these a small failure becomes a big one. The foreign service gets slow, all workers wait for it, and soon even pages that do not need it are dead. If then all clients repeat at once, the service that is just recovering is knocked down again. That is why there is chance in the pauses. Repetitions multiply too: three levels with three attempts each make 27 calls. Repeat only on one level."],
      c: ["key","Time limit, few repetitions with chance, circuit breaker, plan B."], on: ["fix"], o: {"mem":{"l":"When others fail","c":["3 levels with 3 attempts each","3 × 3 × 3","27 calls hit the weak service"],"hl":[2]}},
      f: [["fix","mem","good","3 × 3 × 3"]], note: "pause = random.uniform(0, min(30, 2 ** attempt))", m: ["3 levels with 3 attempts each","3 × 3 × 3","27 calls hit the weak service"] },
    { tag: "THEORY", n: "Estimating", h: "How many servers do we need?", 
      p: ["Calculate with round numbers. A day has about 100,000 seconds. A million requests per day are thus ten per second, at the peak perhaps fifty. A synchronous worker with 100 milliseconds per request manages ten per second, so five to ten workers are enough, a single server. That is the first insight: most systems are smaller than one thinks. Storage: a million orders per day of one kilobyte each are one gigabyte per day, 365 per year.",
          "Learn a few sizes by heart. Reading in main memory takes 100 nanoseconds, from an SSD 100 microseconds, a round trip in the same data centre half a millisecond, across the ocean 100 milliseconds. PostgreSQL answers some thousand simple queries per second, Redis about a hundred thousand. You need not hit the numbers exactly. What matters is the order of magnitude and that you calculate aloud: “Even if I am wrong by a factor of three, one database is enough.”"],
      c: ["key","A day is 100,000 seconds. A million per day is ten per second."], on: ["des"], o: {"mem":{"l":"Estimating","c":["1,000,000 a day, 100 ms each","10/s × 0.1 s","1 busy worker, 5 at the peak"],"hl":[2]}},
      f: [["des","mem","good","10/s × 0.1 s"]], note: "workers busy = requests per second × seconds per request", m: ["1,000,000 a day, 100 ms each","10/s × 0.1 s","1 busy worker, 5 at the peak"],
      table: [["What","Order of magnitude"],["Main memory","100 ns"],["SSD","100 µs"],["Same data centre","0.5 ms"],["Across the ocean","100 ms"],["PostgreSQL, simple queries","thousands per second"],["Redis","about 100,000 per second"]] },
    { tag: "CASE", n: "Design: short links", h: "“Design a service like bit.ly.”", 
      p: ["Clarify first: how many links, how many calls, must they expire, are statistics wanted? Say ten million links per year and a thousand calls per second. Then the interface: `POST /links` returns a code, `GET /{code}` answers with a redirect, 302 if you want to count, since 301 is remembered by browsers. The data: one table with code, target, owner, expiry. Seven characters from 62 are 3.5 trillion possibilities, enough for ever.",
          "How does the code arise? A counter in base 62 is simple and without collisions, but can be guessed. A random one needs a UNIQUE constraint and a second attempt. Reading is far more frequent than writing, so put Redis in front, the few popular links are nearly always there. Statistics go into a queue, so that the redirect does not wait. Finally name the weak points yourself: harmful links, one link that suddenly gets a million calls, and what happens when Redis is down."],
      c: ["key","Clarify, interface, data, path of a request, bottleneck, weak points."], on: ["des"], o: {"mem":{"l":"Design: short links","c":["62 ** 7","3.5 trillion codes","10 million per year are nothing"],"hl":[2]}},
      f: [["des","mem","good","3.5 trillion codes"]], note: "GET /x7Kp2aQ → Redis → PostgreSQL → 302 Location: …", m: ["62 ** 7","3.5 trillion codes","10 million per year are nothing"] },
    { tag: "CASE", n: "Design: reports", h: "“Create PDF reports for 5000 customers every night.”", 
      p: ["A single loop would take: 5000 times six seconds, more than eight hours, and an error at customer 312 stops the rest. So a queue. A timer puts one task per customer into it, ten workers need 50 minutes. Each task is idempotent: the file is called after customer and date, a second run overwrites the same one. It is written under another name first and then renamed, so that nobody sees half a file. The status stands in a table: waiting, running, finished, failed.",
          "Failed tasks are tried again three times and then land in a list for people. The calculation is CPU work, thus processes and not threads. The big query goes to a replica, so that the shop is not slowed down. Then the questions one should ask oneself: what if the timer runs twice? A UNIQUE constraint on customer and date. What if the night is too short? More workers, and the rate shows it already after ten minutes. How do I notice that nothing ran at all? An alarm if no report is there at six."],
      c: ["key","One task per customer, idempotent, with a status. And an alarm for “nothing happened”."], on: ["des"], o: {"mem":{"l":"Design: reports","c":["5000 × 6 s","1 worker: 8.3 h","10 workers: 50 minutes"],"hl":[2]}},
      f: [["des","mem","good","1 worker: 8.3 h"]], note: "reports/2026-12-26/customer-312.pdf.tmp → rename", m: ["5000 × 6 s","1 worker: 8.3 h","10 workers: 50 minutes"] },
    { tag: "TRADE-OFF", n: "The price", h: "Why is “it depends” only half an answer?", 
      p: ["Every decision has a price, and that is exactly what is asked. “It depends” is right, but only with a continuation: on what, and what would you choose here? A cache makes reading fast, but shows old data and needs a plan for deleting. A queue makes the answer fast, but the user must learn later whether it worked. Microservices let teams deploy on their own, but a function call becomes a network call that can fail. An index speeds up reading and slows down writing.",
          "So speak in this form: “I take X, because here Y matters more. The price is Z, and I accept it as long as W.” For example: “I take one application with one database, since there are three of us. The price is that we deploy together. When that hurts, I cut out the reports first.” With this you show that you know the big solution but do not need it. Beginning small and naming the moment for the next step is what experienced people do."],
      c: ["key","“I take X, because Y. The price is Z, acceptable as long as W.”"], on: ["des"], o: {"mem":{"l":"The price","c":["three people, one product","one application, one database","the reports can be cut out later"],"hl":[2]}},
      f: [["des","mem","good","one application, one database"]], note: "cache: fast ↔ old     queue: fast answer ↔ later result     index: read ↔ write", m: ["three people, one product","one application, one database","the reports can be cut out later"] },
    { tag: "INTERVIEW", n: "“Tell me about a breakdown”", h: "How do I speak about my own mistake?", 
      p: ["Everybody who has worked has broken something. Whoever says “never” seems to have had no responsibility. Tell it in five sentences: what the users saw, how you noticed it, what you did at once, what the cause was, what is different since then. “After a migration orders failed for twenty minutes. An alarm told us. I rolled back. The migration locked the table. Since then we have a lock timeout and try migrations on a copy.” Numbers make it believable.",
          "Do not blame anybody, not even indirectly. “A colleague had not tested” costs you more than the mistake itself. Speak of the system: which net was missing, so that one person could cause this? That is called a blameless postmortem. And prepare the usual next question: “What would you do differently today?” An honest small answer is enough. Never tell internal details or names of customers; say “a payment provider”. The interviewer imagines that you will later speak about their company in the same way."],
      c: ["key","Effect, noticed, stopped, cause, changed. With numbers, without blame."], on: ["fix"], o: {"mem":{"l":"“Tell me about a breakdown”","c":["“a colleague forgot the test”","speak of the missing net","“the pipeline did not check it”"],"hl":[2]}},
      f: [["fix","mem","good","speak of the missing net"]], note: "20 minutes · 140 orders · rolled back after 6 minutes", m: ["“a colleague forgot the test”","speak of the missing net","“the pipeline did not check it”"] },
    { tag: "RECAP", n: "The map", h: "What must sit?", 
      p: ["Clarify, stop the damage, measure, repair, prevent. Slow means one of four places: database, foreign service, own code, waiting in line. Hanging mostly means a call without a time limit, and `py-spy dump` shows the line. Growing memory: look at the shape of the curve. Twice: idempotency key with UNIQUE. Foreign failure: time limit, few repetitions, circuit breaker, plan B. With these five you master most scenarios.",
          "For a design: clarify the numbers, estimate, define the interface and the data, follow one request, name the bottleneck and the weak points yourself. Every decision gets its price. Practise with a friend and a clock: ten minutes per question, and speak the whole time, since silence cannot be judged. The last lesson of this module is about what you bring along to the interview: your own projects, your CV, and your first contribution to open source."],
      c: ["key","Ask first. Measure before changing. Name the price."], on: ["ask"], o: {"mem":{"l":"The map","c":["an open question","clarify → measure → decide → price","a way that can be followed"],"hl":[2]}},
      f: [["ask","mem","good","clarify → measure → decide → price"]], note: "trace · py-spy dump · EXPLAIN · tracemalloc · UNIQUE · timeout", m: ["an open question","clarify → measure → decide → price","a way that can be followed"],
      table: [["Scenario","First step"],["The API is slow","One route or all? Then a trace."],["The worker hangs","`py-spy dump` before the restart"],["Memory grows","the shape of the curve"],["Charged twice","pay back, then idempotency key"],["Design X","ask for numbers and estimate"]] },
  ],
  code: { title: 'PYTHON', name: "slow_api.py", src: `"""Where is the time? A trace, percentiles and an estimate."""
import math
import statistics

trace = [("python", 40)] + [("sql", 9)] * 301 + [("http", 60)]
total = sum(ms for _, ms in trace)
print("total:", total, "ms")
for name in ("sql", "http", "python"):
    spans = [ms for n, ms in trace if n == name]
    print(f"  {name:<7}{sum(spans):>5} ms {len(spans):>4}x {'#' * round(sum(spans) / total * 30)}")

times = [100] * 97 + [4000, 5000, 6000]          # 97 good requests, 3 terrible ones
def percentile(xs, p):
    xs = sorted(xs)
    return xs[math.ceil(p / 100 * len(xs)) - 1]
print("mean:", statistics.mean(times), "| p50:", percentile(times, 50),
      "| p95:", percentile(times, 95), "| p99:", percentile(times, 99))
print("pages with 50 requests hit by the worst 1 %:", f"{1 - 0.99 ** 50:.0%}")

def estimate(per_day, seconds, peak=5):
    rate = per_day / 100_000                     # a day has about 100,000 seconds
    return f"{rate:g}/s, {rate * seconds:g} workers busy, {rate * peak * seconds:g} at the peak"
print("1 million a day, 0.1 s:", estimate(1_000_000, 0.1))
print("nightly reports:", f"{5000 * 6 / 3600:.1f} h alone, {5000 * 6 / 10 / 60:.0f} min with 10 workers")`, out: `total: 2809 ms
  sql     2709 ms  301x #############################
  http      60 ms    1x #
  python    40 ms    1x 
mean: 247 | p50: 100 | p95: 100 | p99: 5000
pages with 50 requests hit by the worst 1 %: 39%
1 million a day, 0.1 s: 10/s, 1 workers busy, 5 at the peak
nightly reports: 8.3 h alone, 50 min with 10 workers
` },
  codes: [{ title: 'PYTHON', name: "breaker.py", src: `"""Circuit breaker, plan B and the idempotency key."""

class Down(Exception): ...

class Breaker:
    def __init__(self, limit, pause, clock):
        self.limit, self.pause, self.clock = limit, pause, clock
        self.failures, self.opened = 0, None
    def call(self, f, plan_b):
        if self.opened is not None and self.clock() < self.opened + self.pause:
            return plan_b                        # do not even ask
        try:
            result = f()
        except Down:
            self.failures += 1
            if self.failures >= self.limit:
                self.opened = self.clock()
            return plan_b
        self.failures, self.opened = 0, None
        return result

now, asked = 0, []
def service():
    asked.append(now)
    if now < 60:
        raise Down
    return "fresh"

b = Breaker(limit=3, pause=30, clock=lambda: now)
answers = []
for now in range(0, 100, 5):                     # a call every 5 seconds
    answers.append(b.call(service, "cache"))
print("asked at:", asked)
print("answers:", answers.count("cache"), "from the cache,", answers.count("fresh"), "fresh")

payments, stored = [], {}
def pay(key, cents):
    if key not in stored:                        # in reality: INSERT with UNIQUE
        payments.append(cents)
        stored[key] = f"paid {cents}"
    return stored[key]
print(pay("8f3a", 500), "|", pay("8f3a", 500), "| payments:", payments)
print("attempts on 3 levels with 3 each:", 3 ** 3)`, out: `asked at: [0, 5, 10, 40, 70, 75, 80, 85, 90, 95]
answers: 14 from the cache, 6 fresh
paid 500 | paid 500 | payments: [500]
attempts on 3 levels with 3 each: 27
` }],
  quiz: [["“The API is slow since this morning.” What comes first?",["Add Redis","Ask which routes and what was changed this morning","Start more servers"],1,"The most frequent cause is the last change. Then roll back and measure."],["A worker hangs without using CPU. What do you do before the restart?",["`py-spy dump` to see where it stands","Delete the queue","Nothing, restart at once"],0,"The restart destroys the trace. Mostly it is a call without a time limit."],["One million requests a day are roughly …",["10 per second","100 per second","1000 per second"],0,"A day has about 100,000 seconds."]],
  cheat: ["Order: clarify, stop the damage (roll back), measure, repair, prevent.","Slow: database, foreign service, own code, waiting in line. The trace says which.","Hangs: `py-spy dump --pid …`, mostly a call without a time limit.","Memory: even climb = kept, jump = loads too much, flat = the limit is too small.","Twice: idempotency key with UNIQUE in the same transaction.","Foreign service: time limit, few repetitions with chance, circuit breaker, plan B.","Estimate: a day = 100,000 s; busy workers = requests per second × seconds.","“I take X, because Y. The price is Z, acceptable as long as W.”"],
}),
/* == end interview-system-python == */
/* == career-portfolio-python == */
'career-portfolio-python': lesson({
  min: 35,
  learn: ["Choose one project that shows more than ten tutorials","Write a README that answers three questions in thirty seconds","Turn a CV line into evidence with an effect and a number","Make a first contribution to open source, step by step","Prepare the talk about your own project","Stay current with little time"],
  met: ["Input", "Operation", "Result"],
  boxes: [["proj","Project","code","one that is finished"],["cv","CV","file","claims with evidence"],["oss","Open source","branch","small, polite, tested"],["grow","Staying current","loop","little, but regularly"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Thirty seconds", h: "What does a stranger see of you?", 
      p: ["Somebody has eighty applications on the table and opens your GitHub profile. There are perhaps thirty seconds. They see twenty repositories called `test2`, `python-course` and `todo-app`, without a description. Or they see two pinned projects with one sentence each, a picture, and a green badge of the tests. The knowledge behind may be the same. But in the first case nobody finds it. A portfolio does not make you better, it makes visible what you can do.",
          "This lesson has four parts: the project, the CV, open source, and staying current. None needs a talent for advertising. It is about evidence instead of claims: “good knowledge of Python” is a claim, a finished tool with tests is evidence. Not every firm looks at GitHub, and nobody must code in the evening to be a good developer. If you have a job, evidence comes from there too. But if you are changing fields, this is your strongest lever."],
      c: ["key","Show evidence instead of claims. Two finished things beat twenty begun ones."], on: ["cv"], o: {"mem":{"l":"Thirty seconds","c":["20 repositories without a README","pin two, hide the rest","thirty seconds are enough"],"hl":[2]}},
      f: [["cv","mem","good","pin two, hide the rest"]], note: "github.com → your profile → Customize your pins", m: ["20 repositories without a README","pin two, hide the rest","thirty seconds are enough"] },
    { tag: "CONCEPT", n: "The right project", h: "What should I build?", 
      p: ["Something that you or somebody near you needs. The library of the sports club, a warning when the train is late, the evaluation of your own electricity bill. A real need brings real questions: what if the data are wrong, what if the service does not answer? Exactly these make the talk interesting. The hundredth to-do list or a copy of a well-known tutorial shows only that you can follow instructions, and the interviewer has seen it many times.",
          "Choose it small enough to be finished in four weeks. Write down first what does not belong to it. Finished means: somebody else can install and use it. Then deepen instead of beginning anew: add tests, then a queue, then monitoring. One project with a history of three months, with decisions and corrections, shows more than five weekend projects. And take the technology of the jobs you want: for an API job an API with a database, for a data job a pipeline with checks."],
      c: ["key","A real need, small, finished, then deepened. Not the hundredth to-do list."], on: ["proj"], o: {"mem":{"l":"The right project","c":["“I want to build a social network”","cut until it fits in 4 weeks","a club library with lending and reminders"],"hl":[2]}},
      f: [["proj","mem","good","cut until it fits in 4 weeks"]], note: "SCOPE.md: belongs to it · does not belong to it", m: ["“I want to build a social network”","cut until it fits in 4 weeks","a club library with lending and reminders"],
      table: [["Goal","A project that fits"],["Backend","API with login, database, queue, tests"],["Data","pipeline from a public source, with checks and a report"],["Tools","a command line program on PyPI"],["Machine learning","a small model with evaluation and an API"]] },
    { tag: "CONCEPT", n: "A README that works", h: "What stands at the top?", 
      p: ["Three questions in this order: what is it, what does it look like, how do I start it? One sentence without foreign words: “Reminds members of a club library when a book is due.” Then a picture or ten lines of example output. Then the commands for installing and starting, copied from a fresh folder and really tried. Only after that the details: structure, configuration, decisions. Who wants to know more reads on, all others have already understood what you built.",
          "A section that hardly anybody writes, and that every interviewer reads: “Decisions”. Why SQLite and not PostgreSQL? “One user, one file, no server. With several writers I would change.” Two or three such sentences show more judgement than a list of technologies. Say also what is missing: “No login yet.” That is not a weakness but an honest border. And check the text for secrets: a key in the history stays there, even if you delete it later. Then replace the key."],
      c: ["key","What is it, what does it look like, how do I start it. Then the decisions."], on: ["proj"], o: {"mem":{"l":"A README that works","c":["“A FastAPI microservice with DDD”","say what it is for","“Reminds members when a book is due”"],"hl":[2]}},
      f: [["proj","mem","good","say what it is for"]], note: "git clone … && uv run library --demo", m: ["“A FastAPI microservice with DDD”","say what it is for","“Reminds members when a book is due”"] },
    { tag: "CONCEPT", n: "What experts look at", h: "How does one recognise good work in five minutes?", 
      p: ["An experienced reader does not read everything. They look at `pyproject.toml`: are versions and tools set up? At the tests: are there any, do they test behaviour, do they run in the CI? At one central file: are names clear, functions short, types present? At the history: small commits with sensible messages, or one with “final final 2”? And at error handling: is there an `except Exception: pass`? That is the five-minute check, and you can do it with your own project before others do.",
          "More is not better. Clean architecture with seven layers for 200 lines makes one doubt your judgement. A Dockerfile is fine if somebody is to run a service, and superfluous for a small library. Let a friend install the project from the README while you remain silent; every question they ask is a gap in the text. And if you used an AI tool, that is all right, but you must be able to explain each line. In the interview somebody will point at one."],
      c: ["warn","`except Exception: pass`, no tests, one commit “final”: three things that are seen at once."], on: ["proj"], o: {"mem":{"l":"What experts look at","c":["clone in a fresh folder, follow the README","every question is a gap","fix the text, not the person"],"hl":[2]}},
      f: [["proj","mem","good","every question is a gap"]], note: "ruff check . && mypy src && pytest -q", m: ["clone in a fresh folder, follow the README","every question is a gap","fix the text, not the person"],
      table: [["Look","Good","Bad"],["Commits","“Fix due date in leap years”","“stuff”"],["Tests","names of behaviour, green CI","one empty file"],["Structure","fits the size","seven layers for 200 lines"],["Dependencies","few, locked","everything ever tried"]] },
    { tag: "CONCEPT", n: "CV lines", h: "How does a claim become evidence?", 
      p: ["“Responsible for the backend” says where you sat. “Cut the loading time of the order page from 4 to 0.6 seconds by loading related data together” says what you did, how and with which effect. The form is: verb, what, by which means, effect. If you have no number, take a size that you know: number of users, of rows, of colleagues, how often per week. Never invent one, the next question is always: “How did you measure that?”",
          "Keep the CV to one or two pages, the most recent first, and adapt the first third to the advertisement. Do not list 40 technologies; write those which you want to be asked about, and be ready for each. Stars or percentages, “Python 85 %”, say nothing. Mention projects like jobs, with a link and one line about the effect. Studies and courses go short, and a certificate is worth less than a link to something that runs. Then have somebody else read it for mistakes."],
      c: ["key","Verb, what, by which means, effect. Only numbers that you can explain."], on: ["cv"], o: {"mem":{"l":"CV lines","c":["“worked on the backend”","what, how, effect","“cut loading time from 4 s to 0.6 s with one JOIN”"],"hl":[2]}},
      f: [["cv","mem","good","what, how, effect"]], note: "Built · Cut · Moved · Automated · Found — not: was involved in", m: ["“worked on the backend”","what, how, effect","“cut loading time from 4 s to 0.6 s with one JOIN”"],
      table: [["Weak","Strong"],["Knowledge of pandas","Automated the monthly report, 2 days → 10 minutes"],["Wrote tests","Raised test coverage of payments from 20 to 85 %, two bugs found"],["Worked in a team","Introduced code reviews in a team of 5"]] },
    { tag: "THEORY", n: "Why open source?", h: "What do I get from it?", 
      p: ["You read code of people who are better than you, and you get reviews for free. You learn to find your way in a strange, large code base, which is exactly what happens on the first day of a new job. And your name stands under a public talk in which one sees how you write, ask and take criticism. That is evidence no certificate can give. It need not be a famous project. A small library that you use yourself is mostly friendlier and quicker.",
          "Be honest about the effort: the first contribution takes a few evenings, mostly for the setup. Many begin with the documentation, since they stumble over something as a newcomer that the authors no longer see. This is real help, as long as it is a real error and not a comma for the statistics. Maintainers work mostly unpaid. Every request costs them time, so make it easy: small, tested, explained. A flood of generated requests is a plague, do not add to it."],
      c: ["key","Strange code, free reviews, visible cooperation. Best in a library that you use yourself."], on: ["oss"], o: {"mem":{"l":"Why open source?","c":["the documentation shows an old parameter","you noticed it as a user","the best first contribution"],"hl":[2]}},
      f: [["oss","mem","good","you noticed it as a user"]], note: "CONTRIBUTING.md · “good first issue” · CODE_OF_CONDUCT.md", m: ["the documentation shows an old parameter","you noticed it as a user","the best first contribution"] },
    { tag: "CONCEPT", n: "The first contribution", h: "Which steps, in which order?", 
      p: ["First look whether the project lives: are there answers and commits in the last weeks? Read `CONTRIBUTING.md`. Look for an open issue, or write one yourself, and ask before larger changes whether it is wanted. Then fork, clone, set up, and let the tests run before you change anything. If they are already red, you know it is not you. Make a branch, write a test that shows the error, then the repair. Keep the change small, and do not tidy up on the side.",
          "In the pull request stands: what, why, how tested, and `Fixes` with the number of the issue. Then wait, a week is normal, and after that ask once politely. Criticism of the code is no criticism of you: answer each remark, change it or give a reason. If it is refused, say thank you and close it; the reason mostly teaches something. After the merge you update your fork. The second time everything goes three times as fast."],
      c: ["key","Read the rules, ask, run the tests, small branch, test first, explain, wait politely."], on: ["oss"], o: {"mem":{"l":"The first contribution","c":["fork → clone → tests green → branch → test + fix → pull request","one topic each","easy to review"],"hl":[2]}},
      f: [["oss","mem","good","one topic each"]], note: "git switch -c fix-leap-year     git push -u origin fix-leap-year", m: ["fork → clone → tests green → branch → test + fix → pull request","one topic each","easy to review"] },
    { tag: "CONCEPT", n: "Good questions, good reports", h: "Why does nobody answer?", 
      p: ["Because the question makes work. “It does not work, please help” forces the other person to ask five times. A good report has four parts: what I did, as a program of ten lines that one can copy; what I expected; what happened, with the full traceback as text and not as a photo; and the versions of Python, the package and the system. While making the program smaller you find the error yourself every second time. This is called a minimal reproducible example.",
          "Before asking, search the open and closed issues for the text of the error. Say what you have already tried. Then nobody proposes it again, and one sees that you have worked. The same art helps in daily work: a colleague helps gladly if they can start at once. And turn it round: answer questions of others yourself, on a forum or in the issues of a project. Explaining is the quickest way to find gaps in your own knowledge."],
      c: ["key","Ten lines to copy, expected, happened, versions. Text instead of a photo."], on: ["oss"], o: {"mem":{"l":"Good questions, good reports","c":["“it does not work”","program, traceback, versions","an answer on the same day"],"hl":[2]}},
      f: [["oss","mem","good","program, traceback, versions"]], note: "python -VV     uv pip show httpx", m: ["“it does not work”","program, traceback, versions","an answer on the same day"] },
    { tag: "CASE", n: "Talking about your project", h: "“Tell me about something you built.”", 
      p: ["This question comes nearly always, and hardly anybody prepares it. Two minutes: for whom is it, what was difficult, what did you decide and why, what would you do differently today? Not: which technologies are in it. “The reminder was sent twice. First I thought of the clock, then I saw that two workers took the same task. Now a constraint in the database prevents that.” Such a story about a mistake shows more than a perfect demonstration.",
          "Then come the deeper questions, and you can foresee them: What happens with ten thousand users? How do you test it? Why this database? What is the weakest place? Answer the last one honestly and at once, since whoever knows the weak point has understood the system. Have the project open on the computer, with a prepared example. If something from a former employer is concerned, tell the problem and the way, but no names, figures or code that belong to them."],
      c: ["key","For whom, what was difficult, which decision, what differently today. Two minutes."], on: ["proj"], o: {"mem":{"l":"Talking about your project","c":["“It has FastAPI, Redis and Docker”","tell a problem instead","“the reminder came twice, because …”"],"hl":[2]}},
      f: [["proj","mem","good","tell a problem instead"]], note: "the weakest place: …   with 10,000 users: …", m: ["“It has FastAPI, Redis and Docker”","tell a problem instead","“the reminder came twice, because …”"] },
    { tag: "CONCEPT", n: "Publishing a package", h: "Is it worth being on PyPI?", 
      p: ["If you have a tool that others could use, publishing it is a good exercise, since it forces you to do what is often left out: a name, a version, a licence, a description, a changelog. Without a licence nobody may legally use your code, even if it is public; MIT or Apache 2.0 are usual for libraries. Version numbers follow meaning: a repair raises the last place, a new feature the middle one, a break the first. A changelog says it in words for people.",
          "The way itself is short: `uv build` and then `uv publish`, best from the CI with trusted publishing, so that no password lies around anywhere. Try it first on TestPyPI. Then look whether the package can be installed in a fresh environment. Do not publish a package only for the CV, though; an abandoned one under a good name annoys others. A tool in a repository with clear instructions is quite enough, and `uvx --from git+https://…` runs it directly from there."],
      c: ["key","Name, version, licence, changelog. Without a licence nobody may use it."], on: ["proj"], o: {"mem":{"l":"Publishing a package","c":["1.4.2 and a new parameter with a default","compatible, new feature","1.5.0"],"hl":[2]}},
      f: [["proj","mem","good","compatible, new feature"]], note: "uv build && uv publish     # first to TestPyPI", m: ["1.4.2 and a new parameter with a default","compatible, new feature","1.5.0"] },
    { tag: "THEORY", n: "Staying current", h: "How do I keep up without burning out?", 
      p: ["You cannot follow everything, and you do not need to. The core of the language changes slowly: one version per year, in October. An hour with the page “What’s New in Python” is enough for a whole year. Choose two or three sources instead of thirty: a weekly newsletter, one podcast or a few talks from PyCon. Read with the question “Would that have helped me last month?” If not, remember only that it exists. Most new frameworks will be gone in two years.",
          "Depth comes from doing. One small habit works better than a big plan: one evening a week, or half an hour in the morning, always at the same time. Read code of a library that you use, `requests` or `click` are readable. Rebuild something small to understand it, as you did in this course. Write down what surprised you, ten lines are enough. And take breaks. A developer who has slept well learns more than one with six open courses."],
      c: ["key","One hour for “What’s New” each year, two or three sources, one fixed small habit."], on: ["grow"], o: {"mem":{"l":"Staying current","c":["30 newsletters","cut down to 3","read instead of saved"],"hl":[2]}},
      f: [["grow","mem","good","cut down to 3"]], note: "docs.python.org/3/whatsnew/", m: ["30 newsletters","cut down to 3","read instead of saved"] },
    { tag: "INTERVIEW", n: "Your questions", h: "“Do you have any questions for us?”", 
      p: ["“No” is the wrong answer, since the talk goes in both directions. Ask what you really want to know. How does a change get from the idea to the customer, and how long does it take? What happens if something breaks at night? How do you review code? What would I do in the first month? Which problem annoys the team most? The answers tell more about the daily work than any careers page. If somebody hesitates at “Do you have tests?”, that is an answer too.",
          "After a refusal ask politely for one hint, and write down the questions you could not answer: that is your curriculum for next week. A refusal mostly says little about you, often somebody else simply fitted better, or the job was stopped. Apply also when you fulfil only two thirds of the list, since the list is a wish. And be honest about gaps: “I have not used Celery, but I built a small queue and know why tasks must be idempotent” is a strong sentence."],
      c: ["key","Ask about the way of a change, the nights, the reviews and the first month."], on: ["cv"], o: {"mem":{"l":"Your questions","c":["a gap in your knowledge","name it, plus the nearest thing you know","“not Celery, but I know at least once”"],"hl":[2]}},
      f: [["cv","mem","good","name it, plus the nearest thing you know"]], note: "after each interview: three questions I could not answer", m: ["a gap in your knowledge","name it, plus the nearest thing you know","“not Celery, but I know at least once”"] },
    { tag: "RECAP", n: "The next four weeks", h: "What do I do now?", 
      p: ["Week one: tidy up your profile, pin two projects, hide the rest, write the first sentence of each README anew. Week two: do the five-minute check with your main project, add tests and CI, let a friend install it. Week three: rewrite five lines of your CV by the form verb, what, means, effect, and tell the project aloud in two minutes. Week four: look for one library that you use, let its tests run, and make one small contribution or a good report.",
          "With this lesson the interview module ends, but not the learning. You have now seen core questions, classes and patterns, concurrency, the web, a hundred puzzles, Java, and scenarios. Come back to the tables before an interview, half an hour is enough. And do not forget what all this is for: not to answer trick questions, but to build things that work, with people you like working with. Good luck, and tell others what helped you."],
      c: ["key","Four weeks: profile, project, CV, contribution. One step per week."], on: ["grow"], o: {"mem":{"l":"The next four weeks","c":["this evening","pin two projects, write two sentences","the first step is done"],"hl":[2]}},
      f: [["grow","mem","good","pin two projects, write two sentences"]], note: "1 profile → 2 project → 3 CV → 4 contribution", m: ["this evening","pin two projects, write two sentences","the first step is done"],
      table: [["Week","Result"],["1","two pinned projects with a clear first sentence"],["2","tests, CI, installed by a stranger"],["3","five lines with an effect, the story in two minutes"],["4","one contribution or one good report"]] },
  ],
  code: { title: 'PYTHON', name: "five_minutes.py", src: `"""The five-minute check for a project, as a program."""
import ast
import re

PROJECT = {                                      # path: content; with pathlib it would be a real folder
    "README.md": "# Library\\nReminds members when a book is due.\\n\\n## Start\\n    uv run library --demo\\n",
    "pyproject.toml": "[project]\\nname = 'library'\\n",
    "src/library.py": (
        "KEY = 'sk_live_4f9a8b7c6d5e'\\n"
        "def due(days, today):\\n    \\"Days left.\\"\\n    return days - today\\n"
        "def remind(member):\\n    try:\\n        member.send()\\n    except Exception:\\n        pass\\n"),
    "tests/test_library.py": "def test_due():\\n    assert True\\n",
}
COMMITS = ["Fix due date in leap years", "stuff", "Add reminder by e-mail", "final final 2"]

def swallowed(tree):
    return [n.lineno for n in ast.walk(tree)
            if isinstance(n, ast.ExceptHandler) and all(isinstance(b, ast.Pass) for b in n.body)]

def check(files, commits):
    readme = files.get("README.md", "")
    yield "README says how to start", bool(re.search(r"^#+ *(start|install|usage)", readme, re.M | re.I))
    yield "licence", any(p.lower().startswith(("license", "licence")) for p in files)
    yield "tests", any(p.startswith("tests/test_") for p in files)
    yield "CI", any(p.startswith(".github/workflows/") for p in files)
    code = {p: s for p, s in files.items() if p.endswith(".py")}
    yield "no swallowed errors", not any(swallowed(ast.parse(s)) for s in code.values())
    yield "no secrets", not any(re.search(r"(sk_live_|AKIA|password *= *['\\"])", s) for s in code.values())
    vague = [c for c in commits if len(c.split()) < 3 or re.search(r"\\b(final|stuff|wip)\\b", c, re.I)]
    yield f"clear commits (vague: {len(vague)})", not vague

results = list(check(PROJECT, COMMITS))
for name, ok in results:
    print("ok  " if ok else "TODO", name)
print(sum(ok for _, ok in results), "of", len(results))`, out: `ok   README says how to start
TODO licence
ok   tests
TODO CI
TODO no swallowed errors
TODO no secrets
TODO clear commits (vague: 2)
2 of 7
` },
  codes: [{ title: 'PYTHON', name: "cv_lines.py", src: `"""Does a CV line contain evidence? And: which version number comes next?"""
import re

VAGUE = re.compile(r"\\b(responsible|involved|worked on|knowledge of|various|helped)\\b", re.I)

def judge(line):
    hints = []
    if VAGUE.search(line):
        hints.append("vague word")
    if not re.search(r"\\d", line):
        hints.append("no number or size")
    if not re.search(r"\\b(by|with|using)\\b", line):
        hints.append("how?")
    return hints or ["evidence"]

for line in [
    "Responsible for the backend",
    "Cut the loading time from 4 s to 0.6 s by loading orders with one JOIN",
    "Automated the monthly report with pandas",
]:
    print(f"{', '.join(judge(line)):<42} {line}")

def next_version(version, changes):              # semantic versioning
    major, minor, patch = map(int, version.split("."))
    if "break" in changes:
        return f"{major + 1}.0.0"
    if "feature" in changes:
        return f"{major}.{minor + 1}.0"
    return f"{major}.{minor}.{patch + 1}"

for changes in (["fix"], ["fix", "feature"], ["feature", "break"]):
    print("1.4.2 +", changes, "->", next_version("1.4.2", changes))`, out: `vague word, no number or size, how?        Responsible for the backend
evidence                                   Cut the loading time from 4 s to 0.6 s by loading orders with one JOIN
no number or size                          Automated the monthly report with pandas
1.4.2 + ['fix'] -> 1.4.3
1.4.2 + ['fix', 'feature'] -> 1.5.0
1.4.2 + ['feature', 'break'] -> 2.0.0
` }],
  quiz: [["Which project says most about you?",["Twenty begun ones","One finished one for a real need, with tests and decisions","The best-known tutorial, copied exactly"],1,"Finished and deepened beats many. It also gives you stories for the talk."],["Which CV line is the best?",["Responsible for databases","Python 85 %","Cut the nightly import from 3 h to 12 min by loading in blocks"],2,"Verb, what, by which means, effect. And you can explain the number."],["What do you do first in a strange project before you change anything?",["Tidy up the code","Let the tests run","Raise the version"],1,"So you know that the setup works, and which tests were already red."]],
  cheat: ["Two finished projects instead of twenty begun ones. Real need, small, then deepened.","README: what is it, what does it look like, how do I start it. Then the decisions.","Five-minute check: pyproject, tests, CI, names, commits, no `except: pass`, no secrets.","CV: verb, what, by which means, effect. Only numbers that you can explain.","Contribution: rules, ask, tests green, small branch, test + repair, explain, wait politely.","Report: ten lines to copy, expected, happened with traceback, versions.","Project talk: for whom, what was difficult, which decision, what differently today.","Staying current: “What’s New” once a year, three sources, one fixed small habit."],
}),
/* == end career-portfolio-python == */
};
