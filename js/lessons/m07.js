import { lesson } from '../mk.js';
export default {
/* == descriptors == */
'descriptors': lesson({
  min: 36,
  learn: ["Say when Python calls __get__, __set__ and __set_name__","Keep the value in the instance, never in the descriptor","Predict who wins: descriptor, instance or class","Write a family of checking fields","Rebuild property, classmethod and cached_property","Know the ways past a descriptor, and when a property is enough"],
  met: ["Input", "Operation", "Result"],
  boxes: [["desc","Between","shield","one object per field"],["inst","Station","gauge","holds the values"],["cls","class body","layers","where descriptors live"],["fn","function","code","a descriptor too"],["rule","Order","list","who is asked first"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "One rule, five times", h: "How do I avoid five equal properties?", 
      p: ["A weather station stores temperature, humidity, wind, pressure and rain. Each value has a smallest and a largest sensible number: a humidity of 130 per cent is a broken sensor. With `property` you can check that, but you write ten methods, and they are the same except for the name and the limits. What you would like to write is `humidity = Between(0, 100)`, one line per field, and the rule exactly once.",
          "This is possible, because `property` is no special case in the language. Behind it stands a small agreement: if a **class** attribute is an object with the method `__get__`, Python does not hand out the object itself, it calls this method. Such an object is called a *descriptor*. Methods, `classmethod`, `cached_property`, slots and the columns of an ORM are all built on it. Whoever knows the four methods of this agreement can build his own kind of attribute."],
      c: ["key","A descriptor is an object in the class that answers when somebody reads or writes the attribute."], on: ["inst"], o: {"mem":{"l":"One rule, five times","c":["station.humidity = 130","humidity is a Between in the class","its __set__ runs: ValueError"],"hl":[2]}},
      f: [["inst","mem","good","humidity is a Between in the class"]], note: "class Station: · temp = Between(-60, 60) · humidity = Between(0, 100)", m: ["station.humidity = 130","humidity is a Between in the class","its __set__ runs: ValueError"] },
    { tag: "CONCEPT", n: "Three methods", h: "What exactly does Python call?", 
      p: ["`station.temp` becomes `descr.__get__(station, Station)`, `station.temp = 21` becomes `descr.__set__(station, 21)`, and `del station.temp` becomes `descr.__delete__(station)`. Here `descr` is the object that lies in the class under the name `temp`. In these methods `self` is the **descriptor**, and the station comes as the second argument, mostly called `obj`. Confusing the two is the beginner’s mistake of the whole subject.",
          "Two conditions apply. The object has to lie in the **class**, or in one of its parents; an object in `self.temp` of the instance is handed out as it is, and `__get__` is never called. And the methods are looked for on the **type** of the descriptor, as with all special methods. Not all three are necessary. What is missing has a meaning: with `__get__` alone it is a *non-data descriptor*, and as soon as `__set__` or `__delete__` exists, a *data descriptor*. We need that difference soon."],
      c: ["key","The object must lie in the class. `self` is the descriptor, `obj` is the station."], on: ["desc"], o: {"mem":{"l":"Three methods","c":["station.temp","found in the class, has __get__","descr.__get__(station, Station)"],"hl":[2]}},
      f: [["desc","mem","good","found in the class, has __get__"]], note: "__get__(self, obj, objtype=None)   __set__(self, obj, value)   __delete__(self, obj)", m: ["station.temp","found in the class, has __get__","descr.__get__(station, Station)"] },
    { tag: "CONCEPT", n: "Without an object", h: "What does Station.temp give?", 
      p: ["Reading through the class calls `__get__` as well, but there is no station: `obj` is **None**. If you do not think of it, `Station.temp` fails with a strange `AttributeError: 'NoneType' object has no attribute '__dict__'`, and with it `help(Station)`, many editors and every tool that looks through classes. By custom the descriptor returns itself in this case: `if obj is None: return self`. Then one gets at its limits by `Station.temp.hi`.",
          "But it may also return something useful of its own, and libraries live on that. In SQLAlchemy `user.age` is a number, and `User.age` an object that can be compared: `User.age > 30` gives no `True`, it gives a piece of SQL. One name, two meanings, separated by this single `if`. Writing is different: `Station.temp = 5` does **not** call `__set__`. It replaces the descriptor in the class, and from then on nothing is checked any more."],
      c: ["key","`if obj is None: return self`. Writing to the class replaces the descriptor."], on: ["cls"], o: {"mem":{"l":"Without an object","c":["Station.temp","__get__(None, Station)","the descriptor itself, with lo and hi"],"hl":[2]}},
      f: [["cls","mem","good","__get__(None, Station)"]], note: "def __get__(self, obj, objtype=None): · if obj is None: return self", m: ["Station.temp","__get__(None, Station)","the descriptor itself, with lo and hi"] },
    { tag: "CONCEPT", n: "Its own name", h: "How does Between know that it is “temp”?", 
      p: ["For a good message, and for the place where the value is stored, the descriptor needs the name of the attribute. In old code you read `temp = Between(\"temp\", -60, 60)`, and after copying a line one name is wrong. Since 3.6 Python tells it: when the class statement is finished, `type` goes through the body and calls `__set_name__(owner, name)` on every object that has it, once and in the order of the lines.",
          "It runs only then. If you attach a descriptor later, `Station.rain = Between(0, 500)`, nobody calls it, and you have to do it yourself: `Station.rain.__set_name__(Station, \"rain\")`. If the method raises, the class is not created at all. So it is a good place to refuse nonsense early, such as limits in the wrong order. Since 3.12 the error arrives as it is, with a note that says which class it was; before, it was wrapped in a `RuntimeError`."],
      c: ["key","`__set_name__(owner, name)` is called once, when the class is created. Not when you attach something later."], on: ["desc"], o: {"mem":{"l":"Its own name","c":["class Station: temp = Between(-60, 60)","the class is being created","__set_name__(Station, \"temp\")"],"hl":[2]}},
      f: [["desc","mem","good","the class is being created"]], note: "def __set_name__(self, owner, name): self.name = name", m: ["class Station: temp = Between(-60, 60)","the class is being created","__set_name__(Station, \"temp\")"] },
    { tag: "PROBLEM", n: "One for all", h: "Why do all stations show the same value?", 
      p: ["The first attempt is nearly always `self.value = value` in `__set__`. With one station it works, and so does the test. With two it goes wrong: the harbour reports 21 degrees, and the mountain shows 21 as well. There is only **one** `Between` object for `temp`, it lies in the class, and a thousand stations share it. Whatever you store in `self` is valid for everyone.",
          "So the value belongs to the station: `obj.__dict__[self.name] = value`. You may use the same name for it, since a data descriptor is asked before the dict of the object, as you will see now. If the class has `__slots__` and no dict, take a second slot and `setattr(obj, \"_temp\", value)`. In old code you find a `WeakKeyDictionary` in the descriptor, from the object to its value. It works too, but demands that the objects can be hashed, and two **equal** stations would share one entry."],
      c: ["warn","`self.value` in a descriptor is valid for all instances. The value belongs into `obj.__dict__`."], bad: ["desc"], o: {"mem":{"l":"One for all","c":["harbour.temp = 21, then mountain.temp","one Between for both, self.value","the mountain shows 21"],"hl":[2]}},
      f: [["desc","mem","bad","one Between for both, self.value"]], note: "obj.__dict__[self.name] = value        # not: self.value = value", m: ["harbour.temp = 21, then mountain.temp","one Between for both, self.value","the mountain shows 21"] },
    { tag: "THEORY", n: "Who comes first?", h: "Descriptor, instance or class?", 
      p: ["For `station.temp` Python asks in this order. First: is there a **data** descriptor in the class or a parent? Then it answers, whatever the object has in its dict. Second: the dict of the **instance**. Third: what else lies in the class, a **non-data** descriptor by its `__get__`, or a simple value. If nothing is found, `__getattr__` is asked, and then the `AttributeError` comes.",
          "Everything else follows from these three lines. A property cannot be hidden by an entry in the dict, for it is a data descriptor, even without a setter: its `__set__` exists and raises. A method can be replaced in a single object, `station.report = lambda: \"test\"`, since functions have only `__get__`. And our `Between` may store under its own name. It is the order that decides, and **not** the descriptor: it has no means to say “I go first” except by having a `__set__`."],
      c: ["key","Data descriptor, then instance dict, then non-data descriptor or class value."], on: ["rule"], o: {"mem":{"l":"Who comes first?","c":["both the class and station.__dict__ have “temp”","Between has __set__","Between is asked, the dict is only its store"],"hl":[2]}},
      f: [["rule","mem","good","Between has __set__"]], note: "data descriptor  >  obj.__dict__  >  non-data descriptor, class value  >  __getattr__", m: ["both the class and station.__dict__ have “temp”","Between has __set__","Between is asked, the dict is only its store"] },
    { tag: "SOLUTION", n: "A family", h: "How do I get more kinds of fields?", 
      p: ["Write the storing part once, in a base class `Field`, and leave one gap: `check(self, value)`. `Between` fills it with two limits, `OneOf` with a list, `Text` with a length. `__set__` calls `self.check(value)` and then stores. If `check` **returns** the value, a field may also convert, turning `\"21.5\"` into `21.5`. The station then reads like a form, and every assignment is checked, including the ones in `__init__`.",
          "Mind the order within: check first, store afterwards. Otherwise the wrong value is in there, and the exception comes too late. Say in the message which field it was, which value came and what was allowed: “humidity: 130 is not between 0 and 100”. And a type checker sees only a `Between` object in the class. So that it knows `station.temp` is a `float`, annotate the return value of `__get__`, for both cases with `@overload`."],
      c: ["key","Storing once in the base class, one gap per kind. Check first, then store."], on: ["desc"], o: {"mem":{"l":"A family","c":["station.humidity = 130","check raises before the store","old value is still there"],"hl":[2]}},
      f: [["desc","mem","good","check raises before the store"]], note: "class Between(Field): def check(self, v): if not self.lo <= v <= self.hi: raise ValueError(…)", m: ["station.humidity = 130","check raises before the store","old value is still there"] },
    { tag: "THEORY", n: "Methods too", h: "Why does self arrive in a method?", 
      p: ["A function has a `__get__`. If it lies in a class and you read it through an object, `station.report`, Python calls `report.__get__(station, Station)`, and that returns a *bound method*: a small object that remembers the function and the station. When called, it puts the station in front. That is the whole secret of `self`. Read through the class, `Station.report`, there is nobody to be bound, and you get the plain function.",
          "Now the other two are clear as well. `classmethod` is a descriptor that binds the **class** instead of the object. `staticmethod` is one that binds nothing and simply returns the function. And so you understand an odd error: a callable object of your own, such as a decorator written as a class, has no `__get__`. Put on a method, it does not receive `self`, and the call complains of a missing argument. The cure is one line: `def __get__(self, obj, t=None): return self if obj is None else MethodType(self, obj)`."],
      c: ["key","`function.__get__(obj)` gives the bound method. `classmethod` binds the class, `staticmethod` nothing."], on: ["fn"], o: {"mem":{"l":"Methods too","c":["station.report()","function.__get__(station, Station)","bound method: self is station"],"hl":[2]}},
      f: [["fn","mem","good","function.__get__(station, Station)"]], note: "Station.report.__get__(station)() == station.report()", m: ["station.report()","function.__get__(station, Station)","bound method: self is station"] },
    { tag: "SOLUTION", n: "Build property", h: "What does @property do inside?", 
      p: ["It is a data descriptor that holds up to three functions: `fget`, `fset` and `fdel`. Its `__get__` calls `fget(obj)`, its `__set__` calls `fset(obj, value)`, and if there is none, it raises “has no setter”. `@property` is an ordinary decorator, so `feels = property(feels)`. And `@feels.setter` calls a method that returns a **new** property with the same `fget` and the additional `fset`.",
          "From this comes the rule that the setter has to have the same name. The decorated result is stored under the name of the function. If that is `set_feels`, then `feels` stays without a setter, and `set_feels` is the one that has both. In interviews you are often asked to write this class; it takes fifteen lines and shows that you know the agreement. Do not forget `obj is None`, and that `__set__` has to exist even without a setter, or else an entry in the dict could hide the property."],
      c: ["key","`property` is a data descriptor with three functions. `.setter` returns a new one."], on: ["fn"], o: {"mem":{"l":"Build property","c":["@feels.setter def feels(…)","new property with fget and fset","stored under the same name"],"hl":[2]}},
      f: [["fn","mem","good","new property with fget and fset"]], note: "def setter(self, fset): return type(self)(self.fget, fset)", m: ["@feels.setter def feels(…)","new property with fget and fset","stored under the same name"] },
    { tag: "SOLUTION", n: "Compute once", h: "How does cached_property save the second call?", 
      p: ["By the order from before. `cached_property` has **no** `__set__`, so it is a non-data descriptor and comes after the dict. On the first access there is nothing in the dict, its `__get__` runs, computes, and writes the result into `obj.__dict__` under the **same name**. On the second access the dict answers, and the descriptor is not even asked. No check, no flag, as fast as an ordinary attribute.",
          "The same explains its limits. It needs a dict, so it does not work with `__slots__` alone. `del station.summary` removes the entry, and then it is computed afresh. Who assigns to it simply overwrites the value. It does not notice when the measured values change: it is for objects that stay as they are. And since 3.12 it has no lock any more: if two threads read at the same time for the first time, both may compute. Mostly that does no harm, as long as the function has no effects."],
      c: ["key","No `__set__`, so the entry in the dict wins from the second access on."], on: ["rule"], o: {"mem":{"l":"Compute once","c":["station.summary, second access","the dict of the instance has “summary”","the descriptor is not called"],"hl":[2]}},
      f: [["rule","mem","good","the dict of the instance has “summary”"]], note: "obj.__dict__[self.name] = value = self.fn(obj)", m: ["station.summary, second access","the dict of the instance has “summary”","the descriptor is not called"] },
    { tag: "CASE", n: "Columns", h: "How does User.age > 30 become SQL?", 
      p: ["With what you know you can build the core of an ORM. A `Column` is a descriptor. Read through an object it returns the value from the dict. Read through the class it returns itself, and it has the comparison operators: `__gt__` does not return `True` or `False`, it returns a text `age > ?` with the value 30 beside it. `select(User).where(User.age > 30)` only has to put these pieces together.",
          "Writing has a second task: `__set__` notes the name in a set of changed fields. When saving, only these columns are written. That is the “dirty” of the unit of work in SQLAlchemy. And a field that has not been loaded yet can fetch its value in `__get__` at the first access. This is convenient and the source of the N+1 problem: an innocent looking `order.customer` in a loop is a query each time. Which one it is you cannot see from the line; that is the price of such attributes."],
      c: ["key","Through the class a query, through the object a value. Writing notes what has changed."], on: ["cls"], o: {"mem":{"l":"Columns","c":["User.age > 30","__get__ with obj None, then __gt__","“age > ?” and 30, not a bool"],"hl":[2]}},
      f: [["cls","mem","good","__get__ with obj None, then __gt__"]], note: "select(User).where(User.age > 30)        user.age → 41", m: ["User.age > 30","__get__ with obj None, then __gt__","“age > ?” and 30, not a bool"] },
    { tag: "PROBLEM", n: "Ways past it", h: "When is nothing checked?", 
      p: ["A descriptor guards the door, not the room. `station.__dict__[\"temp\"] = 999` writes past it, and so do `vars(station).update(row)`, and `pickle` and `copy`, which fill the dict directly. `Station.temp = 5` removes the guard itself. And a value that can be changed on the inside slips through: a field with a list is checked when it is assigned, not at `station.notes.append(…)`. For data from outside check at the border, and let the object be built only after that.",
          "Then the usual mistakes. The descriptor is assigned in `__init__`, `self.temp = Between(…)`: now it is an ordinary object in the dict, and `station.temp` gives `<Between object>`. Reading before the first writing raises a `KeyError` from the inside of your class; turn it into an `AttributeError`, because `hasattr` and `getattr(…, default)` understand only that one. And one and the same descriptor object under two names shares one name, the last."],
      c: ["warn","The dict, `pickle` and the class itself go past it. And it works only as a class attribute."], bad: ["inst"], o: {"mem":{"l":"Ways past it","c":["hasattr(station, \"temp\") before the first value","KeyError from __get__","the program breaks off, hasattr catches only AttributeError"],"hl":[2]}},
      f: [["inst","mem","bad","KeyError from __get__"]], note: "except KeyError: raise AttributeError(f\"{self.name} has not been set\") from None", m: ["hasattr(station, \"temp\") before the first value","KeyError from __get__","the program breaks off, hasattr catches only AttributeError"] },
    { tag: "TRADE-OFF", n: "Worth it?", h: "Property, descriptor or dataclass?", 
      p: ["For **one** field with a rule take a `property`; everybody can read it. If the same rule is needed for several fields or in several classes, a descriptor saves repetition. If you only want to check when the object is created, `__post_init__` of a dataclass is enough, and it can also compare two fields with each other, which a descriptor cannot do well. For data that comes from outside, as JSON, take a library such as Pydantic.",
          "A descriptor costs something too. Each access is a Python call and some ten times slower than a plain attribute, which you notice in hot loops and nowhere else. And whoever reads `station.temp = x` does not expect a file to be written. So keep `__get__` and `__set__` quick and without surprises. In daily work you write descriptors rarely, and use them every hour. Knowing them pays when you debug a framework, and in interviews, where “how does property work?” is a favourite."],
      c: ["key","One field: property. The same rule many times: descriptor. Check at creation: `__post_init__`."], on: ["inst"], o: {"mem":{"l":"Worth it?","c":["five fields with limits","the same rule five times","one Between, five lines"],"hl":[2]}},
      f: [["inst","mem","good","the same rule five times"]], note: "one field → property · many → descriptor · JSON → Pydantic", m: ["five fields with limits","the same rule five times","one Between, five lines"] },
    { tag: "RECAP", n: "Recap", h: "What do you take along?", 
      p: ["An object in the class with `__get__`, `__set__` or `__delete__` answers when the attribute is used. `__set_name__` tells it its name. The value belongs to the instance and not to the descriptor, for there is only one of these. With `__set__` it is asked before the dict of the object, without it only after that. This single rule explains `property`, methods that can be replaced, and `cached_property`.",
          "The weather station now has five fields in five lines, and a broken sensor is noticed at the assignment, with the name of the field. If you are to explain it in an interview, begin with the order of the three places, and then derive from it why `property` needs a `__set__` and `cached_property` must not have one. That shows more than a definition. The next lesson deals with the room that an object takes up, and with classes that Python writes for you."],
      c: ["key","In the class, the value in the instance, and `__set__` decides who goes first."], on: ["desc"], o: {"mem":{"l":"Recap","c":["station.temp = 21","Between.__set__(station, 21)","checked, stored in station.__dict__[\"temp\"]"],"hl":[2]}},
      f: [["desc","mem","good","Between.__set__(station, 21)"]], note: "property · methods · classmethod · cached_property · slots · columns: all of them descriptors", m: ["station.temp = 21","Between.__set__(station, 21)","checked, stored in station.__dict__[\"temp\"]"],
      table: [["Question","Answer"],["Where must it lie?","in the class, never in the instance"],["Station.temp","obj is None: return self"],["Name","__set_name__, when the class is created"],["Value","obj.__dict__[self.name]"],["Order","data > instance dict > non-data"],["property","data descriptor, .setter returns a new one"],["cached_property","no __set__, result goes into the dict"]] },
  ],
  code: { title: 'PYTHON', name: "station.py", src: `class Field:
    def __set_name__(self, owner, name): self.name = name
    def __get__(self, obj, objtype=None):
        if obj is None: return self
        try: return obj.__dict__[self.name]
        except KeyError: raise AttributeError(f"{self.name} has not been set") from None
    def __set__(self, obj, value): obj.__dict__[self.name] = self.check(value)   # check first
    def check(self, value): return value

class Between(Field):
    def __init__(self, lo, hi): self.lo, self.hi = lo, hi
    def check(self, value):
        value = float(value)                            # "21.5" from a sensor is fine
        if not self.lo <= value <= self.hi:
            raise ValueError(f"{self.name}: {value:g} is not between {self.lo} and {self.hi}")
        return value
class OneOf(Field):
    def __init__(self, *options): self.options = options
    def check(self, value):
        if value not in self.options: raise ValueError(f"{self.name}: {value!r} is not one of {self.options}")
        return value

class Station:
    temp = Between(-60, 60)
    humidity = Between(0, 100)
    state = OneOf("ok", "service")
    def __init__(self, temp, humidity, state="ok"):
        self.temp, self.humidity, self.state = temp, humidity, state

harbour, mountain = Station("21.5", 60), Station(-4, 85)
print(harbour.temp, mountain.temp, vars(mountain))
for field, value in ("humidity", 130), ("state", "broken"), ("temp", "warm"):
    try: setattr(harbour, field, value)
    except ValueError as e: print(e)
print("still:", harbour.humidity, "| limits:", Station.temp.lo, Station.temp.hi)
print("before the first value:", hasattr(object.__new__(Station), "temp"))`, out: `21.5 -4.0 {'temp': -4.0, 'humidity': 85.0, 'state': 'ok'}
humidity: 130 is not between 0 and 100
state: 'broken' is not one of ('ok', 'service')
could not convert string to float: 'warm'
still: 60.0 | limits: -60 60
before the first value: False
` },
  codes: [{ title: 'PYTHON', name: "rebuild.py", src: `from types import MethodType

class prop:
    def __init__(self, fget, fset=None): self.fget, self.fset = fget, fset
    def __set_name__(self, owner, name): self.name = name
    def __get__(self, obj, t=None): return self if obj is None else self.fget(obj)
    def __set__(self, obj, value):
        if self.fset is None: raise AttributeError(f"{self.name} has no setter")
        self.fset(obj, value)
    def setter(self, fset): return type(self)(self.fget, fset)
class class_method:
    def __init__(self, fn): self.fn = fn
    def __get__(self, obj, t=None): return MethodType(self.fn, t or type(obj))
class lazy:                                             # no __set__: the dict wins
    def __init__(self, fn): self.fn = fn
    def __set_name__(self, owner, name): self.name = name
    def __get__(self, obj, t=None):
        if obj is None: return self
        value = obj.__dict__[self.name] = self.fn(obj)
        return value

class Station:
    def __init__(self, values): self.values = values
    @prop
    def last(self): return self.values[-1]
    @last.setter
    def last(self, v): self.values[-1] = v
    @prop
    def first(self): return self.values[0]
    @class_method
    def empty(cls): return cls([])
    @lazy
    def mean(self): print("  (computing)"); return sum(self.values) / len(self.values)
    def report(self): return f"{len(self.values)} values"

s = Station([18, 20, 25])
s.last = 22
print(s.last, type(Station.empty()).__name__)
try: s.first = 1
except AttributeError as e: print("AttributeError:", e)
s.__dict__["first"] = "hidden?"; print("data descriptor first:", s.first)
print(s.mean); print(s.mean)
s.values.append(100); print("does not notice:", s.mean)
del s.mean; print(s.mean)
bound = Station.report.__get__(s, Station)
print(bound(), bound.__self__ is s, type(Station.report).__name__, type(s.report).__name__)
s.report = lambda: "replaced in this object"; print(s.report())`, out: `22 Station
AttributeError: first has no setter
data descriptor first: 18
  (computing)
20.0
20.0
does not notice: 20.0
  (computing)
40.0
4 values True function method
replaced in this object
` }, { title: 'PYTHON', name: "columns.py", src: `class Column:
    def __set_name__(self, owner, name): self.name = name
    def __get__(self, obj, t=None): return self if obj is None else obj.__dict__[self.name]
    def __set__(self, obj, value):
        obj.__dict__.setdefault("_dirty", set()).add(self.name)
        obj.__dict__[self.name] = value
    def __gt__(self, other): return f"{self.name} > ?", other
class User:
    name, age = Column(), Column()
def where(cls, condition):
    text, value = condition
    return f"SELECT * FROM {cls.__name__.lower()} WHERE {text}", [value]

print(where(User, User.age > 30))
u = User(); u.__dict__.update(name="Ada", age=41)       # loaded: past __set__, not dirty
u.age = 42
print(u.age, u.age > 30, "| to be saved:", u._dirty)

class Shared:
    def __get__(self, obj, t=None): return self.value
    def __set__(self, obj, value): self.value = value   # the bug
class S: temp = Shared()
a, b = S(), S()
a.temp = 21; print("the other one:", b.temp)
S.temp = 5; a.temp = "anything"; print("guard removed:", a.temp, b.temp)

class Picky:
    def __set_name__(self, owner, name): raise ValueError("limits in the wrong order")
try:
    class Bad: rain = Picky()
except (ValueError, RuntimeError) as e: print(type(e).__name__, "|", getattr(e, "__notes__", [""])[0])`, out: `('SELECT * FROM user WHERE age > ?', [30])
42 True | to be saved: {'age'}
the other one: 21
guard removed: anything 5
ValueError | Error calling __set_name__ on 'Picky' instance 'rain' in 'Bad'
` }],
  quiz: [["Where does Between store the temperature of a station?",["In self, the descriptor","In obj.__dict__, the station","In the class"],1,"There is one descriptor for all stations, so self would be shared."],["Why does cached_property have no __set__?",["So that the entry in the dict is found first from then on","Because it is read-only","To save memory"],0,"A non-data descriptor comes after the dict of the instance."],["What does Station.temp = 5 do?",["Calls __set__ with obj None","Raises an AttributeError","Replaces the descriptor in the class"],2,"Writing to the class does not ask the descriptor; the check is gone."]],
  cheat: ["A descriptor is a **class** attribute with `__get__` / `__set__` / `__delete__`. `self` is the descriptor, `obj` the instance.","`Station.temp`: `obj is None`, return `self`. `Station.temp = x` replaces it.","`__set_name__(owner, name)`: once, when the class is created.","Value: `obj.__dict__[self.name]`. In `self` it would be shared by all.","Order: data descriptor (`__set__`) > instance dict > non-data descriptor, class value > `__getattr__`.","`function.__get__` binds `self`. `classmethod` binds the class, `staticmethod` nothing.","`property` = data descriptor with fget/fset; `cached_property` = non-data, result into the dict.","Past it: `__dict__`, `pickle`, `copy`. Not set yet: raise `AttributeError`, not `KeyError`."],
}),
/* == end descriptors == */
/* == slots-dataclasses == */
'slots-dataclasses': lesson({
  min: 36,
  learn: ["Say what @dataclass writes for you, and what it does not check","Give every object its own list, and hide fields from repr or from comparing","Validate and derive values in __post_init__","Explain which dataclasses can be dict keys","Explain what __slots__ saves and what it forbids","Choose between dataclass, NamedTuple, plain class and Pydantic"],
  met: ["Input", "Operation", "Result"],
  boxes: [["dc","@dataclass","code","writes the methods"],["fld","field()","tag","settings per field"],["frozen","frozen=True","lock","a value, a key"],["slots","__slots__","grid","fixed places"],["nt","NamedTuple","layers","a tuple with names"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Twelve lines", h: "Why write __init__ by hand?", 
      p: ["A coin dealer keeps a catalogue: country, year, face value, condition. As a class this is an `__init__` with four parameters and four assignments, in which each name occurs three times. Then a `__repr__`, so that one can read the coins in the log. Then an `__eq__`, so that two entries for the same coin are equal. When a fifth field is added, you change four places, and you forget one: mostly `__eq__`, and nobody notices.",
          "With `@dataclass` you write down the fields once, each with its type, and the methods are generated from them. The result is an ordinary class with ordinary methods: you can add your own, inherit, and put breakpoints. This lesson shows what is generated, and then the two questions behind it: when may such an object be a key in a dict, and how much room do two million of them take? For the second there are **slots**, which are older than dataclasses and work without them."],
      c: ["key","Write down the fields once; `__init__`, `__repr__` and `__eq__` are generated from them."], on: ["dc"], o: {"mem":{"l":"Twelve lines","c":["country: str; year: int; face: float","@dataclass reads the annotations","Coin(country='FR', year=1898, face=20)"],"hl":[2]}},
      f: [["dc","mem","good","@dataclass reads the annotations"]], note: "@dataclass · class Coin: country: str; year: int; face: float", m: ["country: str; year: int; face: float","@dataclass reads the annotations","Coin(country='FR', year=1898, face=20)"] },
    { tag: "CONCEPT", n: "What is written", h: "What does @dataclass do, and what not?", 
      p: ["It is a class decorator: it is given the finished class, reads `__annotations__` in the order of the lines, builds the source of the methods, runs it, and puts them into the class. By default that is `__init__`, `__repr__`, `__eq__` and `__match_args__` for `match`. `__eq__` compares field by field, and only with an object of **exactly the same class**; a subclass with the same values is not equal. A method that you have written yourself stays as it is.",
          "Two things are often expected, and it does not do them. It does **not check types**: `Coin(\"FR\", \"old\", None)` is created without a murmur, because annotations are for readers and type checkers. And a line **without** an annotation is no field: `metal = \"silver\"` stays an ordinary class attribute, which all share, and is missing in the `__init__`. If you do want an attribute of the class with an annotation, write `ClassVar[str]`; then it is left out on purpose."],
      c: ["key","Annotations make the fields, in the order of the lines. Types are not checked."], on: ["dc"], o: {"mem":{"l":"What is written","c":["metal = \"silver\" without an annotation","no field","missing in __init__, __repr__ and =="],"hl":[2]}},
      f: [["dc","mem","good","no field"]], note: "fields(Coin) → what counts as a field", m: ["metal = \"silver\" without an annotation","no field","missing in __init__, __repr__ and =="] },
    { tag: "PROBLEM", n: "One list for all", h: "Why does tags: list = [] raise?", 
      p: ["A default value lies in the class once, and the generated `__init__` would hand the same list to every coin: the trap of the mutable default argument. Dataclasses refuse it when the class is created: `ValueError: mutable default <class 'list'> for field tags is not allowed`. Since 3.11 this holds for every default that cannot be **hashed**, and not just for list, dict and set. But an object of your own class, which is mutable and has the normal hash, is still let through.",
          "The way out is `field(default_factory=list)`: a function that is called for each new object. `field` has more switches. `repr=False` keeps a password or a long text out of the log. `compare=False` leaves a cache or a note out of `==` and of the order. `init=False` takes the field out of the `__init__`, because it is computed. A default of `None`, which everybody then has to check, is usually the worse solution."],
      c: ["warn","`default_factory` for everything mutable. Your own mutable classes are not recognised as a default."], bad: ["fld"], o: {"mem":{"l":"One list for all","c":["tags: list = []","would be one list for all","ValueError when the class is created"],"hl":[2]}},
      f: [["fld","mem","bad","would be one list for all"]], note: "tags: list[str] = field(default_factory=list)        note: str = field(default=\"\", compare=False)", m: ["tags: list = []","would be one list for all","ValueError when the class is created"] },
    { tag: "CONCEPT", n: "After the init", h: "Where do checks belong?", 
      p: ["The generated `__init__` calls `self.__post_init__()` at its end, if there is one. That is the place for rules, also for those between two fields: “a coin in mint condition must not have a scratch note”. It is also the place to bring values into one form, `self.country = self.country.upper()`, and to compute derived fields that are declared with `field(init=False)`. Afterwards the object is valid, or there is an exception and no object.",
          "Sometimes you need a value only while creating, for example the exchange rate. `rate: InitVar[float]` makes it a parameter of the `__init__`, which is handed on to `__post_init__(self, rate)` but not stored. Mind inheritance: if the parent has a `__post_init__` and you write one as well, call `super().__post_init__()`. The **`__init__`** of an ordinary parent, by contrast, is not called at all by the generated one. And no network and no files in here: who creates a coin does not expect to wait."],
      c: ["key","`__post_init__`: check, bring into one form, derive. It runs after all fields have been set."], on: ["dc"], o: {"mem":{"l":"After the init","c":["Coin(\"fr\", 1898, 20)","__init__ sets, then __post_init__","country is \"FR\", year is checked"],"hl":[2]}},
      f: [["dc","mem","good","__init__ sets, then __post_init__"]], note: "def __post_init__(self): if self.year < -700: raise ValueError(self.year)", m: ["Coin(\"fr\", 1898, 20)","__init__ sets, then __post_init__","country is \"FR\", year is checked"] },
    { tag: "CONCEPT", n: "A value", h: "What does frozen=True give you?", 
      p: ["A sum of money, a date range, a condition code: such things have no life of their own. Two are equal if their contents are equal, and instead of changing one you take another. They are called *value objects*. `@dataclass(frozen=True)` forbids assignment: `FrozenInstanceError: cannot assign to field 'face'`. So you can pass them around without a fear that somebody changes them behind your back, and use them as keys.",
          "For a changed copy there is `replace(coin, year=1899)`. It calls the `__init__` again, so the checks run as well. Since 3.13 the general `copy.replace` does the same, for dates and named tuples too. In the `__post_init__` of a frozen class an assignment fails too; the documented way is `object.__setattr__(self, \"country\", …)`. Freezing is **shallow**: if a field contains a list, one can append to it. Use tuples inside. And it is an agreement, not a lock: with `object.__setattr__` everybody gets past it."],
      c: ["key","Equal if the contents are equal, and never changed. A “change” is a new object with `replace`."], on: ["frozen"], o: {"mem":{"l":"A value","c":["coin.face = 50","frozen","FrozenInstanceError; replace(coin, face=50) gives a second one"],"hl":[2]}},
      f: [["frozen","mem","good","frozen"]], note: "@dataclass(frozen=True) · class Money: cents: int; currency: str", m: ["coin.face = 50","frozen","FrozenInstanceError; replace(coin, face=50) gives a second one"], hub: [["java","records"]] },
    { tag: "PROBLEM", n: "Keys", h: "Why is my dataclass unhashable?", 
      p: ["`{coin: 3}` fails with `TypeError: cannot use 'Coin' as a dict key (unhashable type: 'Coin')`. The reason: the dataclass has written an `__eq__`. Equal objects must have equal hashes, so the hash would have to come from the fields. But these can change, and a coin that changes while it lies in a dict would no longer be found there. So Python takes the safe way out and sets `__hash__ = None`.",
          "There are three cases. With `frozen=True` the hash is built from the fields, and everything fits, as long as each **field** can be hashed: a list in it fails at the first use, and not when the class is created. With `eq=False` the object is equal only to itself and has the hash of its identity; that is right for things with a life of their own, such as a customer. And `unsafe_hash=True` forces it although the object can change. Its name is meant as a warning. If you need it, usually only an id should be compared."],
      c: ["warn","`==` by value and mutable: no hash. Either `frozen=True` or `eq=False`."], bad: ["frozen"], o: {"mem":{"l":"Keys","c":["@dataclass with eq and without frozen","__hash__ = None","TypeError as a dict key or in a set"],"hl":[2]}},
      f: [["frozen","mem","bad","__hash__ = None"]], note: "eq + frozen → hash of the fields      eq alone → None      eq=False → identity", m: ["@dataclass with eq and without frozen","__hash__ = None","TypeError as a dict key or in a set"], hub: [["java","equals-hashcode-contract"]] },
    { tag: "CONCEPT", n: "In order", h: "What does order=True compare?", 
      p: ["It writes `<`, `<=`, `>` and `>=`, and they compare the fields **in the order of the lines**, like tuples: first the country, in case of a tie the year, and so on. So the order of the fields is suddenly part of the meaning. If you insert a field at the top, everything is sorted in another way, without an error. For one fixed sorting of its own, such as by condition, people put a hidden field at the front: `sort_index: int = field(init=False, repr=False)`.",
          "Most of the time you do not need it. `sorted(coins, key=attrgetter(\"year\", \"country\"))` says at the place itself what it sorts by, and another report sorts by something else. Use `order=True` where there is exactly **one** natural order, as with versions or amounts. A trap with `==`: if a field holds a `nan`, then even `a == a` is False since 3.13, because the fields are now compared one by one with `==`, and no longer as tuples, which look at the identity first."],
      c: ["key","The order of the lines is the order of comparing. For one-time sorting take `key=`."], on: ["fld"], o: {"mem":{"l":"In order","c":["Version(1, 10) < Version(1, 9)?","first major, then minor, as numbers","False, unlike the texts \"1.10\" and \"1.9\""],"hl":[2]}},
      f: [["fld","mem","good","first major, then minor, as numbers"]], note: "sorted(coins, key=attrgetter(\"year\", \"country\"))", m: ["Version(1, 10) < Version(1, 9)?","first major, then minor, as numbers","False, unlike the texts \"1.10\" and \"1.9\""] },
    { tag: "CONCEPT", n: "Names only", h: "How do I add a field without breaking callers?", 
      p: ["`Coin(\"FR\", 1898, 20, \"fine\", True, False)`: nobody can read that any more, and a field inserted in the middle moves all the others. With `kw_only=True` all fields have to be named, `Coin(country=\"FR\", …)`. Then the order is no longer part of your interface. If only some are to be named, put `_: KW_ONLY` in between: everything after it can be given by name only. For classes with more than three or four fields this should be the normal case.",
          "It also solves an old quarrel with inheritance. The fields of the parent come first. If one of them has a default, a field of the child must not be without one: `TypeError: non-default argument 'c' follows default argument 'b'`. The rule comes from ordinary functions. Named fields may come in any order, and so the child with `field(kw_only=True)` works. Nevertheless: dataclass families of several levels are rarely a good idea. Put one into the other instead."],
      c: ["key","From four fields on `kw_only=True`. Then the order is free, and new fields hurt nobody."], on: ["fld"], o: {"mem":{"l":"Names only","c":["parent with a default, child field without","TypeError when the class is created","kw_only=True solves it"],"hl":[2]}},
      f: [["fld","mem","good","TypeError when the class is created"]], note: "@dataclass(kw_only=True) · class Coin: country: str; year: int; condition: str = \"fine\"", m: ["parent with a default, child field without","TypeError when the class is created","kw_only=True solves it"] },
    { tag: "THEORY", n: "Fixed places", h: "What does __slots__ change in the object?", 
      p: ["An ordinary object can take on any attribute, so it needs something flexible for them, its dict. `__slots__ = (\"country\", \"year\", \"face\")` says: these three and no others. Now each name gets a fixed place inside the object, and the class gets a descriptor for each, which knows the place. No dict is created. Reading goes directly to the place, and a typing error such as `coin.yaer = 1900` becomes an `AttributeError` instead of a new attribute.",
          "How much does it save? Less than older books say. Since 3.13 the values of ordinary objects lie directly beside the object as well, and the dict is created only if somebody asks for it, for instance by `vars(obj)`. With three fields, measured on 3.14: about 97 bytes for an ordinary object, 57 with slots, 81 for a named tuple, and 161 as soon as the dict has been asked for. With two million coins that is the difference between 200 and 115 megabytes. With a thousand coins it does not matter."],
      c: ["key","A fixed place per name instead of an open dict. Less room, and typing errors are noticed."], on: ["slots"], o: {"mem":{"l":"Fixed places","c":["2 million coins with 3 fields","ordinary 97 bytes each, slots 57","about 200 against 115 MB"],"hl":[2]}},
      f: [["slots","mem","good","ordinary 97 bytes each, slots 57"]], note: "class Coin: __slots__ = (\"country\", \"year\", \"face\")", m: ["2 million coins with 3 fields","ordinary 97 bytes each, slots 57","about 200 against 115 MB"] },
    { tag: "PROBLEM", n: "What is missing", h: "What no longer works with slots?", 
      p: ["Everything that needs a dict or a hidden extra place. `cached_property` writes into the dict: `TypeError: No '__dict__' attribute on 'Coin' instance`. `weakref.ref(coin)` needs the place `__weakref__`. A default value in the class collides with the descriptor of the same name: `ValueError: 'year' in __slots__ conflicts with class variable`. And two parents that both have non-empty slots cannot be combined: `multiple bases have instance lay-out conflict`. So mixins get `__slots__ = ()`.",
          "The quietest trap is inheritance. Slots hold only for the class in which they stand. If one class in the chain does not have them, **parent or child**, every object gets a dict again. There is no message; you have forbidden nothing and saved little. The child lists only its **own** new names. Check it with `hasattr(obj, \"__dict__\")`. Until 3.14 classes derived from `tuple` or `int` could not have non-empty slots either; 3.15 allows them for `tuple`."],
      c: ["warn","One class in the chain without `__slots__`, and the dict is back, without a message."], bad: ["slots"], o: {"mem":{"l":"What is missing","c":["class Rare(Coin): pass","no __slots__ in Rare","rare.anything = 1 works, the dict is there"],"hl":[2]}},
      f: [["slots","mem","bad","no __slots__ in Rare"]], note: "hasattr(coin, \"__dict__\") → should be False", m: ["class Rare(Coin): pass","no __slots__ in Rare","rare.anything = 1 works, the dict is there"] },
    { tag: "CONCEPT", n: "Both together", h: "What does slots=True do in a dataclass?", 
      p: ["By hand, slots and defaults get in each other’s way, as just seen. `@dataclass(slots=True)`, since 3.10, solves that: it reads the fields and their defaults first and then creates the class **anew**, with `__slots__`, because slots cannot be added to a finished class. Mostly you do not notice. For small immutable values `@dataclass(frozen=True, slots=True)` is a good standard combination.",
          "Two things follow from the new class. Whoever kept the **old** one has the wrong one: a decorator underneath that registers the class has registered a class of which there are no objects. So put registering decorators on top. And an empty `super()` in a method still pointed to the old class and raised a `TypeError`; on 3.11 and 3.13 this is so, on 3.14 it works. For weak references there is `weakref_slot=True`, since 3.11. And `__init_subclass__` of a parent runs twice, once for each class."],
      c: ["key","`slots=True` creates a second class. Registering decorators belong above `@dataclass`."], on: ["slots"], o: {"mem":{"l":"Both together","c":["@dataclass(slots=True) over @register","register keeps the old class","the registry knows a class without objects"],"hl":[2]}},
      f: [["slots","mem","good","register keeps the old class"]], note: "@register · @dataclass(frozen=True, slots=True) · class Money: …", m: ["@dataclass(slots=True) over @register","register keeps the old class","the registry knows a class without objects"] },
    { tag: "CONCEPT", n: "A tuple with names", h: "When is NamedTuple better?", 
      p: ["`class Grade(NamedTuple): code: str; points: int` creates a **tuple** whose places have names as well. It can do everything a tuple can: unpack it with `code, points = grade`, hand it to `executemany`, compare, use it as a key. It cannot be changed, and `_replace` makes a copy. It is ideal for a function that returns two or three things, and for rows from a file or a database.",
          "Being a tuple is also its disadvantage. `Grade(\"XF\", 45) == (\"XF\", 45)` is true, and it is equal to an entirely different named tuple with the same contents: 5 metres equal to 5 seconds. Everybody can write `grade[1]`, so the order is part of the interface, and a further field breaks every unpacking. As with a dataclass, types are not checked. So: a small package that travels for a short distance, NamedTuple; a thing in your domain with rules of its own, dataclass."],
      c: ["key","A tuple in every respect. Good as a return value, too generous as a domain object."], on: ["nt"], o: {"mem":{"l":"A tuple with names","c":["Metres(5) == Seconds(5)","both are the tuple (5,)","True"],"hl":[2]}},
      f: [["nt","mem","good","both are the tuple (5,)"]], note: "code, points = grade        grade.points        grade == (\"XF\", 45)", m: ["Metres(5) == Seconds(5)","both are the tuple (5,)","True"] },
    { tag: "TRADE-OFF", n: "Which one?", h: "Dataclass, NamedTuple, Pydantic or a plain class?", 
      p: ["For data inside your program the **dataclass** is the normal case, frozen for values. For what comes from **outside**, JSON, forms, answers of a language model, you need checking and converting, with messages for every field: that is **Pydantic**, and FastAPI builds on it. Between the two you draw a line: outside Pydantic, inside dataclasses, and one function that translates. `attrs` is the older sister of dataclasses, with validators and converters per field, and slots from the start.",
          "A dict, annotated as a `TypedDict`, is right when the data is only passed through. And a **plain class** is right when the behaviour is the main thing: a `Connection` has fields too, but nobody wants to compare two of them or print all of their contents. A dataclass says to the reader: this is my data, all of it is visible. If you find yourself writing `repr=False`, `init=False` and `compare=False` on every second field, you have picked the wrong tool."],
      c: ["key","Inside a dataclass, outside Pydantic, in passing a NamedTuple, for behaviour a class."], on: ["dc"], o: {"mem":{"l":"Which one?","c":["JSON from a partner","Pydantic checks and converts","dataclass Coin for everything after that"],"hl":[2]}},
      f: [["dc","mem","good","Pydantic checks and converts"]], note: "CoinIn.model_validate(raw) → Coin(…)", m: ["JSON from a partner","Pydantic checks and converts","dataclass Coin for everything after that"] },
    { tag: "RECAP", n: "Recap", h: "What do you take along?", 
      p: ["`@dataclass` writes `__init__`, `__repr__` and `__eq__` from the annotations and checks no types. Mutable defaults need a `default_factory`, rules belong into `__post_init__`. With `==` by value and without `frozen` there is no hash. `frozen=True` makes a value of it, as deep as its fields are. `order=True` and the unnamed `__init__` both depend on the order of the lines, `kw_only=True` frees you of that.",
          "`__slots__` exchanges the open dict for fixed places: about 40 per cent less with three fields, and no typing errors, but no `cached_property` and only if the whole chain joins in. In the catalogue the coin is a frozen dataclass with slots, and two million of them fit into 115 megabytes. In an interview, do not say “slots make it fast”. Say what they replace, name a number that you have measured, and the price."],
      c: ["key","Frozen and with slots for small values. Measure before you save memory."], on: ["dc"], o: {"mem":{"l":"Recap","c":["@dataclass(frozen=True, slots=True)","value, key, no dict","Coin('FR', 1898, 20) in a set"],"hl":[2]}},
      f: [["dc","mem","good","value, key, no dict"]], note: "replace(coin, year=1899) · hash(coin) · hasattr(coin, \"__dict__\") → False", m: ["@dataclass(frozen=True, slots=True)","value, key, no dict","Coin('FR', 1898, 20) in a set"],
      table: [["Switch","Effect"],["field(default_factory=list)","a new list per object"],["field(repr=False, compare=False)","out of the log, out of =="],["frozen=True","no assignment, hash of the fields"],["eq=False","identity: equal only to itself"],["kw_only=True","named arguments, free order"],["slots=True","fixed places, creates a new class"],["NamedTuple","is a tuple, also in =="]] },
  ],
  code: { title: 'PYTHON', name: "catalogue.py", src: `from dataclasses import dataclass, field, replace, fields, FrozenInstanceError, InitVar

@dataclass
class Entry:
    country: str
    year: int
    euros: float = field(init=False)
    price: InitVar[float]
    rate: InitVar[float] = 1.0
    tags: list[str] = field(default_factory=list)
    note: str = field(default="", repr=False, compare=False)
    metal = "silver"                                    # no annotation: no field
    def __post_init__(self, price, rate):
        self.country = self.country.upper()
        if self.year > 2100: raise ValueError(f"year {self.year}")
        self.euros = round(price * rate, 2)

a, b = Entry("fr", 1898, 100, 0.9), Entry("FR", 1898, 90, note="scratched")
a.tags.append("gold")
print(a, "|", b.tags, [f.name for f in fields(a)])
a.tags.clear(); print("equal without the note:", a == b)
print("types are not checked:", Entry("it", 1900, 1, tags="no list").tags)
for bad in (lambda: Entry("fr", 9999, 1)), (lambda: {a: 1}):
    try: bad()
    except (ValueError, TypeError) as e: print(type(e).__name__, "|", e)

@dataclass(frozen=True, order=True)
class Money:
    cents: int
    currency: str = "EUR"
m = Money(500)
try: m.cents = 1
except FrozenInstanceError as e: print(type(e).__name__, "|", e)
print(replace(m, cents=700), {Money(500): "found"}[m], max(Money(5), Money(70)))

class Kind: pass
for eq, frozen in (True, False), (True, True), (False, False):
    C = dataclass(eq=eq, frozen=frozen)(type("C", (), {"__annotations__": {"x": int}}))
    print(f"eq={eq!s:5} frozen={frozen!s:5}", "no hash" if C.__hash__ is None else "identity" if C.__hash__ is object.__hash__ else "hash of the fields")`, out: `Entry(country='FR', year=1898, euros=90.0, tags=['gold']) | [] ['country', 'year', 'euros', 'tags', 'note']
equal without the note: True
types are not checked: no list
ValueError | year 9999
TypeError | cannot use 'Entry' as a dict key (unhashable type: 'Entry')
FrozenInstanceError | cannot assign to field 'cents'
Money(cents=700, currency='EUR') found Money(cents=70, currency='EUR')
eq=True  frozen=False no hash
eq=True  frozen=True  hash of the fields
eq=False frozen=False identity
` },
  codes: [{ title: 'PYTHON', name: "room.py", src: `import tracemalloc
from dataclasses import dataclass
from typing import NamedTuple

@dataclass
class Plain: country: str; year: int; face: float
@dataclass(slots=True)
class Slotted: country: str; year: int; face: float
class Named(NamedTuple): country: str; year: int; face: float

def room(make, n=20_000):
    tracemalloc.start()
    keep = [make() for _ in range(n)]
    size = tracemalloc.get_traced_memory()[0]; tracemalloc.stop()
    return size / n
def asked():
    p = Plain("FR", 1898, 20.0); vars(p); return p      # somebody looks at the dict
r = {"slots": room(lambda: Slotted("FR", 1898, 20.0)), "named tuple": room(lambda: Named("FR", 1898, 20.0)),
     "ordinary": room(lambda: Plain("FR", 1898, 20.0)), "dict asked for": room(asked)}
print("from small to large:", sorted(r, key=r.get))
print("slots save at least a quarter:", r["slots"] < 0.75 * r["ordinary"])

c = Slotted("FR", 1898, 20.0)
try: c.yaer = 1900
except AttributeError as e: print("AttributeError:", e)
class Rare(Slotted): pass
rare = Rare("FR", 1898, 20.0); rare.anything = 1
print("child without slots:", hasattr(c, "__dict__"), hasattr(rare, "__dict__"))`, out: `from small to large: ['slots', 'named tuple', 'ordinary', 'dict asked for']
slots save at least a quarter: True
AttributeError: 'Slotted' object has no attribute 'yaer' and no __dict__ for setting new attributes
child without slots: False True
` }, { title: 'PYTHON', name: "traps.py", src: `from dataclasses import dataclass, field
from functools import cached_property
from typing import NamedTuple

def attempt(label, fn):
    try: print(f"{label}: {fn()}")
    except (TypeError, ValueError) as e: print(f"{label}: {type(e).__name__}: {e}")

def one_list():
    @dataclass
    class C: tags: list = []
def default_in_slots():
    class C: __slots__ = ("year",); year = 1900
def two_layouts():
    A, B = (type(n, (), {"__slots__": (n,)}) for n in "ab")
    return type("C", (A, B), {})
def parent_default():
    @dataclass
    class P: a: int; b: int = 0
    @dataclass
    class C(P): c: int
def parent_named():
    @dataclass
    class P: a: int; b: int = 0
    @dataclass
    class C(P): c: int = field(kw_only=True)
    return C(1, c=3)
def cached():
    @dataclass(slots=True)
    class C:
        x: int
        @cached_property
        def twice(self): return self.x * 2
    return C(1).twice
for f in one_list, default_in_slots, two_layouts, parent_default, parent_named, cached:
    attempt(f.__name__, f)

@dataclass(frozen=True)
class Tagged: tags: list
t = Tagged([]); t.tags.append("shallow"); print(t)
attempt("hash", lambda: hash(t))

registry = []
def register(cls): registry.append(cls); return cls
@dataclass(slots=True)
@register
class Coin: year: int
print("registered class is Coin:", registry[0] is Coin)

class Metres(NamedTuple): n: int
class Seconds(NamedTuple): n: int
print("5 m == 5 s:", Metres(5) == Seconds(5))`, out: `one_list: ValueError: mutable default <class 'list'> for field tags is not allowed: use default_factory
default_in_slots: ValueError: 'year' in __slots__ conflicts with class variable
two_layouts: TypeError: multiple bases have instance lay-out conflict
parent_default: TypeError: non-default argument 'c' follows default argument 'b'
parent_named: parent_named.<locals>.C(a=1, b=0, c=3)
cached: TypeError: No '__dict__' attribute on 'C' instance to cache 'twice' property.
Tagged(tags=['shallow'])
hash: TypeError: unhashable type: 'list'
registered class is Coin: False
5 m == 5 s: True
` }],
  quiz: [["A dataclass with the default settings is used as a dict key. What happens?",["It works, by value","It works, by identity","TypeError: unhashable"],2,"eq without frozen sets __hash__ to None."],["class Rare(Coin): pass, and Coin has __slots__. What is true?",["Rare objects have a dict again","Rare inherits the prohibition","TypeError"],0,"Each class in the chain has to declare __slots__."],["Metres(5) == Seconds(5), both NamedTuples. Result?",["False","True","TypeError"],1,"Both are the tuple (5,), and tuples compare contents only."]],
  cheat: ["`@dataclass`: `__init__`, `__repr__`, `__eq__` from the annotations. No check of types. No annotation, no field.","Mutable: `field(default_factory=list)`. `repr=False`, `compare=False`, `init=False`.","`__post_init__`: rules, one form, derived fields. `InitVar` is handed on, not stored.","Hash: eq + frozen → fields; eq alone → none; `eq=False` → identity.","`frozen=True` is shallow. `replace(x, year=1)`; inside `object.__setattr__`.","`kw_only=True`: free order, no quarrel with defaults of the parent.","`__slots__`: fixed places, no dict; the whole chain has to join in; no `cached_property`.","`slots=True` creates a new class: registering decorators go on top. NamedTuple is a tuple, also in `==`."],
}),
/* == end slots-dataclasses == */
/* == abc-protocols == */
'abc-protocols': lesson({
  min: 36,
  learn: ["Name the three ways of saying “this object can do X”","Write an abstract base class, with methods that come for free","Say exactly what an ABC checks, and where it checks nothing","Describe with a Protocol what your code needs","Understand isinstance with Iterable, register and runtime_checkable","Choose type hints: wide for arguments, narrow for results"],
  met: ["Input", "Operation", "Result"],
  boxes: [["duck","Duck typing","chat","just call it"],["abc","Source(ABC)","layers","inherit and fill in"],["proto","Protocol","route","the shape is enough"],["cabc","collections.abc","grid","Mapping, Sequence …"],["player","Player","play","uses a source"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "What does it need?", h: "Three ways to say “can be played”", 
      p: ["A music player gets its sound from a **source**: a file, a radio station, a generator for tests. It needs three things of it: `read(n)` for the next samples, `title` for the display, and `close()`. It does not matter to the player what class the source has. What matters is that everybody who writes a source knows what it must be able to do, and that an error shows up early, not in the middle of the concert.",
          "Python offers three ways. Write nothing down and just call: *duck typing*. Write a base class from which every source must inherit: an *abstract base class*, ABC. Or describe the shape and leave the rest to the type checker: a *protocol*. They differ in **when** a mistake is noticed, and in **who** has to know whom. None is best for everything, and large programs use all three side by side."],
      c: ["key","Duck typing notices at the call, an ABC at the creation, a protocol before the program runs."], on: ["player"], o: {"mem":{"l":"What does it need?","c":["Player(source)","needs read, title, close","file, radio or test tone: the class does not matter"],"hl":[2]}},
      f: [["player","mem","good","needs read, title, close"]], note: "duck typing · class Source(ABC) · class Source(Protocol)", m: ["Player(source)","needs read, title, close","file, radio or test tone: the class does not matter"] },
    { tag: "CONCEPT", n: "Just call", h: "What speaks against duck typing?", 
      p: ["“If it walks like a duck and quacks like a duck, it is a duck.” Python looks for the method at the moment of the call, and if it is there, it is used. That is why `len` works with your classes, and `json.dump` writes into everything that has a `write`. No declaration, no import, and a test object of three lines is a full source. For small programs and inside a module nothing more is needed.",
          "There are two weaknesses. The error comes **late** and in the wrong place: the source was handed in at the start, and `AttributeError: 'Radio' object has no attribute 'close'` comes an hour later, in the player, when switching off. And the same name does not mean the same thing: `draw()` of a picture paints, `draw()` of a lottery picks a winner. Nowhere is it written what is expected. The other two ways cure exactly this, and you pay with some lines of description."],
      c: ["key","Needs no declaration, but the mistake shows only at the call, and in somebody else’s code."], on: ["duck"], o: {"mem":{"l":"Just call","c":["Radio without close()","plays for an hour","AttributeError when switching off"],"hl":[2]}},
      f: [["duck","mem","good","plays for an hour"]], note: "def play(source): data = source.read(1024)        # whoever has read() may come", m: ["Radio without close()","plays for an hour","AttributeError when switching off"] },
    { tag: "CONCEPT", n: "Abstract", h: "When does an ABC raise?", 
      p: ["`class Source(ABC):` with `@abstractmethod` over `read` says: this method has to be there, and I do not write it. Whoever inherits and forgets it gets an error, and the time is important: **not** at the class statement, and not at the first call, but when an object is **created**. `Radio()` gives `TypeError: Can’t instantiate abstract class Radio without an implementation for abstract method 'close'`. All missing ones are listed.",
          "Behind it is simple bookkeeping. When a class is created, `ABCMeta` collects the names of all abstract methods that have not been overridden, in `__abstractmethods__`. `object.__new__` looks there and refuses if the set is not empty. So a class in between may stay abstract on purpose. And a test that creates each source once is enough to find all the gaps. Compare it with `raise NotImplementedError` in the base class: that is only noticed when somebody calls the method."],
      c: ["key","The error comes when the object is created, and it names everything that is missing."], on: ["abc"], o: {"mem":{"l":"Abstract","c":["class Radio(Source) without close","class is created, __abstractmethods__ = {'close'}","Radio() → TypeError"],"hl":[2]}},
      f: [["abc","mem","good","class is created, __abstractmethods__ = {'close'}"]], note: "class Source(ABC): · @abstractmethod · def read(self, n): ...", m: ["class Radio(Source) without close","class is created, __abstractmethods__ = {'close'}","Radio() → TypeError"] },
    { tag: "SOLUTION", n: "For free", h: "What can an ABC give, and a protocol not?", 
      p: ["Code. The base class may contain finished methods that build on the abstract ones. `Source` has `seconds(s)`, which calls `read` with the right number, `skip(s)`, and `__enter__`/`__exit__`, which call `close`. Who writes a new source fills in three gaps and has a source that works with `with`. The base class lays down the sequence, the subclass fills the gap; this is the pattern *template method*, which you will meet again in the module “Design Patterns in Python”.",
          "An abstract method may also have a **body**. It has to be overridden nevertheless, but can be called with `super().close()`. That is useful for a part that everybody needs, such as writing a line into the log. Keep the two things apart in the docstring: what has to be filled in, what may be overridden, and what should be left alone. Otherwise the base class becomes a fragile one, as in the lesson about inheritance."],
      c: ["key","Fill in three gaps, get the rest: that is the reason for an ABC."], on: ["abc"], o: {"mem":{"l":"For free","c":["class Tone(Source) with read, title, close","seconds(), skip(), with … come from Source","a complete source"],"hl":[2]}},
      f: [["abc","mem","good","seconds(), skip(), with … come from Source"]], note: "def seconds(self, s): return self.read(int(s * self.rate))", m: ["class Tone(Source) with read, title, close","seconds(), skip(), with … come from Source","a complete source"] },
    { tag: "PROBLEM", n: "Gaps in the check", h: "What does an ABC not notice?", 
      p: ["It compares **names** and nothing else. `def read(self)` without `n` is accepted, as is `read = None`. Signature and meaning are left to the type checker and the tests. If you forget `ABC` as a parent, `@abstractmethod` is a decoration without any effect, since it is `ABCMeta` that does the bookkeeping. And a method attached later, `Radio.close = …`, does not count: the set was computed when the class was created; `abc.update_abstractmethods(Radio)` computes it afresh.",
          "The least known gap: the check sits in `object.__new__`. Classes that derive from `dict`, `list`, `Exception` and other built-in types have a `__new__` of their own, and it does not ask. `class Problem(Exception, ABC)` with an abstract method can be created without further ado. For a family of exceptions or dict children the ABC thus gives a false sense of safety. There a check in `__init_subclass__` helps, which runs already when the class is created."],
      c: ["warn","Only names. And with `Exception` or `dict` as a parent nothing is checked at all."], bad: ["abc"], o: {"mem":{"l":"Gaps in the check","c":["class Problem(Exception, ABC), abstract code()","Exception.__new__ does not ask","Problem() works"],"hl":[2]}},
      f: [["abc","mem","bad","Exception.__new__ does not ask"]], note: "@abstractmethod without ABC as the parent → no effect", m: ["class Problem(Exception, ABC), abstract code()","Exception.__new__ does not ask","Problem() works"] },
    { tag: "CONCEPT", n: "Abstract attributes", h: "How do I demand a title?", 
      p: ["`title` is to be an attribute and not a method. In the base class you write `@property` and below it `@abstractmethod`, **in this order**: the abstract mark belongs directly to the function. The same holds for `@classmethod` and `@staticmethod`. The old `abstractproperty` has been obsolete since 3.3. The subclass need not use a property for it. Only the name counts, so a plain class attribute `title = \"Test tone\"` fills the gap as well.",
          "But setting it in the `__init__`, `self.title = …`, is **not** enough. The check takes place before `__init__`, and in the class there is still nothing. In addition the property of the base class has no setter, and the assignment would fail. If a source reads its title from a file, it therefore writes its own property. This confuses many people, and it is a reason to demand as few attributes as possible in an ABC. A protocol has no trouble with it: there `title: str` may be set in the `__init__`."],
      c: ["key","`@property` on top, `@abstractmethod` below. A class attribute fills the gap, `self.title` does not."], on: ["abc"], o: {"mem":{"l":"Abstract attributes","c":["self.title = \"FM4\" in __init__","the class itself has no title","TypeError before __init__ runs"],"hl":[2]}},
      f: [["abc","mem","good","the class itself has no title"]], note: "@property · @abstractmethod · def title(self) -> str: ...", m: ["self.title = \"FM4\" in __init__","the class itself has no title","TypeError before __init__ runs"] },
    { tag: "CONCEPT", n: "The shape is enough", h: "What does a Protocol do?", 
      p: ["`class Source(Protocol):` describes the same three things, but **nobody inherits** from it. The player writes `def __init__(self, source: Source)`, and the type checker compares: does the class of what is handed in have `read`, `title` and `close` with fitting types? If so, all is well, also for a class from a library whose author has never heard of your player. This is called *structural* typing: the shape decides. With an ABC it is *nominal*: the name in the list of parents decides.",
          "So the direction changes. An ABC belongs to the one who **offers** something and is imported by every source. A protocol belongs to the one who **uses** it, and no source knows it. Every user can demand exactly what he needs: the display a protocol with `title` only. When the program runs, a protocol does nothing at all. Without mypy, pyright or your editor it is no more than a well-written comment, but that in itself is worth something."],
      c: ["key","Describes what you need. Whoever has the shape fits, without inheriting. Checked by the type checker only."], on: ["proto"], o: {"mem":{"l":"The shape is enough","c":["io.BytesIO from the standard library","has read(n) and close()","fits Readable(Protocol), and has never heard of it"],"hl":[2]}},
      f: [["proto","mem","good","has read(n) and close()"]], note: "class Source(Protocol): · title: str · def read(self, n: int) -> bytes: ... · def close(self) -> None: ...", m: ["io.BytesIO from the standard library","has read(n) and close()","fits Readable(Protocol), and has never heard of it"], hub: [["java","abstract-vs-interface"]] },
    { tag: "THEORY", n: "When does it fit?", h: "What does the type checker compare exactly?", 
      p: ["The **arguments** may be wider, the **result** may be narrower. If the protocol demands `read(n: int) -> bytes`, then `read(n: int | None = None) -> bytes` fits as well, since it accepts everything the player hands over. `read(n: int) -> bytes | None` does not fit: the player does not expect the `None`. The names of the parameters count too, because one could call with `read(n=5)`; a slash, `read(self, n, /)`, switches that off.",
          "Attributes are stricter than you think. `title: str` means: to be read **and written**. So an object whose `title` is a property without a setter does not fit, and neither does a frozen dataclass. If you only read, describe it as a property in the protocol. You may also inherit from a protocol expressly, `class Radio(Source)`. Then the checker reports the mistake at the class and not only where it is used, and you inherit its bodies, if there are any."],
      c: ["key","Accept more, return less. `title: str` demands that it can be written; otherwise take a property."], on: ["proto"], o: {"mem":{"l":"When does it fit?","c":["frozen dataclass with title","protocol says title: str, so writable","does not fit; with @property in the protocol it does"],"hl":[2]}},
      f: [["proto","mem","good","protocol says title: str, so writable"]], note: "@property · def title(self) -> str: ...        # only to be read", m: ["frozen dataclass with title","protocol says title: str, so writable","does not fit; with @property in the protocol it does"] },
    { tag: "PROBLEM", n: "isinstance", h: "What does runtime_checkable really check?", 
      p: ["`isinstance(x, Source)` with a protocol is a `TypeError`, unless `@runtime_checkable` stands above it. Then it works, and it checks exactly one thing: are there attributes with these **names**? No signature, no types, not even whether `read` can be called at all. A class with `read = 1` passes. So it is good for a friendly error message at the entrance, but not as a proof that an object fits.",
          "Two more details. Every check looks for every name one by one, so in a hot loop it is clearly slower than a normal `isinstance`. And `issubclass` is not possible if the protocol contains attributes that are not methods, because a class does not show what its `__init__` will set. Protocols with **one** method make the best use of it, just like those in the standard library: `typing.SupportsInt` or `contextlib.AbstractContextManager`. Who checks five names by `isinstance` probably wants an ABC."],
      c: ["warn","Looks for names, nothing else. `read = 1` passes the check."], bad: ["proto"], o: {"mem":{"l":"isinstance","c":["class Fake: read = 1; title = \"\"; close = 2","isinstance(Fake(), Source)","True, and the first read(…) fails"],"hl":[2]}},
      f: [["proto","mem","bad","isinstance(Fake(), Source)"]], note: "@runtime_checkable · class Closes(Protocol): def close(self) -> None: ...", m: ["class Fake: read = 1; title = \"\"; close = 2","isinstance(Fake(), Source)","True, and the first read(…) fails"] },
    { tag: "SOLUTION", n: "Containers", h: "How do I build my own list or dict?", 
      p: ["`collections.abc` contains ABCs for everything that holds something, and they have the same structure as our `Source`: few gaps, many gifts. For a `Sequence` you write `__getitem__` and `__len__` and get `in`, `for`, `reversed`, `index` and `count`. For a `MutableMapping` you write five methods and get `get`, `pop`, `update`, `setdefault`, `items`, `==` and more. All of them go through *your* methods, unlike with `class MyDict(dict)`.",
          "A playlist is a good example: two methods, and `\"Waltz\" in playlist` works. What you get for free is correct but not always fast. `Sequence.__contains__` goes through all of it from the front, and `index` as well. If you have a set beside it, override `__contains__`. With slices, `playlist[2:5]` hands a `slice` object to your `__getitem__`; decide whether it returns a list or a playlist again. And `==` is not given for `Sequence`: two playlists with the same contents are unequal until you write it."],
      c: ["key","`Sequence`: 2 gaps. `MutableMapping`: 5 gaps. The rest comes for free and uses your methods."], on: ["cabc"], o: {"mem":{"l":"Containers","c":["__getitem__ and __len__ written","Sequence adds the rest","in, for, reversed, index, count"],"hl":[2]}},
      f: [["cabc","mem","good","Sequence adds the rest"]], note: "class Playlist(Sequence): def __getitem__(self, i): …  def __len__(self): …", m: ["__getitem__ and __len__ written","Sequence adds the rest","in, for, reversed, index, count"] },
    { tag: "THEORY", n: "Without inheriting", h: "Why is my class an Iterable?", 
      p: ["`isinstance(x, Iterable)` is True for every object whose class has `__iter__`, although it does not inherit. An ABC may take part in the decision, with the class method `__subclasshook__`; the one of `Iterable` simply looks for the name. This works for the small ones with one or two methods: `Sized`, `Hashable`, `Callable`, `Iterator`. For `Sequence` and `Mapping` the names would say too little, since a dict has `__getitem__` and `__len__` too. There you have to inherit or **register**.",
          "`Sequence.register(Playlist)` is a promise: from then on `isinstance` says yes. Nothing is checked, nothing inherited, and the class does not appear in the MRO. `list`, `tuple` and `range` are registered in this way. One old exception: an object with only `__getitem__` can be walked through with `for`, but `isinstance(x, Iterable)` says no. The only reliable question is `iter(x)`, and a `TypeError` means no."],
      c: ["key","Small ABCs look for the method, large ones want inheritance or `register`. Registering checks nothing."], on: ["cabc"], o: {"mem":{"l":"Without inheriting","c":["class Old has only __getitem__","for works, isinstance(x, Iterable) is False","iter(x) gives the right answer"],"hl":[2]}},
      f: [["cabc","mem","good","for works, isinstance(x, Iterable) is False"]], note: "Sequence.register(Playlist)        # a promise, not a check", m: ["class Old has only __getitem__","for works, isinstance(x, Iterable) is False","iter(x) gives the right answer"] },
    { tag: "CONCEPT", n: "Wide and narrow", h: "list, Sequence or Iterable in the signature?", 
      p: ["For **arguments** ask for as little as you need. If you only go through it once: `Iterable[str]`. If you need `len` or a second pass: `Collection` or `Sequence`. If you look things up: `Mapping[str, int]`. Then a tuple, a set or your playlist is allowed to come, and the signature promises that you change nothing, since `Sequence` has no `append`. For **results** be exact and say `list[str]`, because then the caller knows what he can do with it.",
          "Two traps. With `Iterable` a **generator** may come, and that is empty after the first pass: `total = sum(x); n = len(list(x))` then counts 0. If you need it twice, make a `list(x)` at the top. And a `str` is an `Iterable[str]` and even a `Sequence[str]`: `add_tags(\"rock\")` adds four tags, r, o, c and k, and no type checker complains. Where that is a danger, check for `isinstance(tags, str)` and raise."],
      c: ["key","Arguments wide, results exact. An `Iterable` can be gone through only once."], on: ["cabc"], o: {"mem":{"l":"Wide and narrow","c":["add_tags(\"rock\") with Iterable[str]","a text is a sequence of texts","four tags: r, o, c, k"],"hl":[2]}},
      f: [["cabc","mem","good","a text is a sequence of texts"]], note: "def add(songs: Iterable[str]) -> list[str]: …", m: ["add_tags(\"rock\") with Iterable[str]","a text is a sequence of texts","four tags: r, o, c, k"] },
    { tag: "TRADE-OFF", n: "Which one?", h: "ABC, Protocol, or nothing?", 
      p: ["Ask who knows whom. Do you use objects that **others** have written, or is it about a test object? Then a **Protocol** at the place where it is used. Do you want to make it **easy** for others to write a source, with ready-made methods and an early error? Then an **ABC**. Both together are common as well: the player asks for a protocol, and beside it lies an ABC that fulfils it, as a help for those who want it. Nobody is forced to.",
          "And often you need neither. If only **one** function is needed, take a function: `Callable[[int], bytes]`. If there is one implementation and no second in sight, an interface is a second file which has to be changed each time. In interviews the comparison with Java comes up: a protocol is an interface that nobody has to declare, like in Go, and an ABC is an abstract class. Add when each of them notices a mistake, and the answer is complete."],
      c: ["key","For users a Protocol, for implementers an ABC, for one method a function."], on: ["player"], o: {"mem":{"l":"Which one?","c":["source from a library, or a fake in the test","nobody can inherit there","Protocol"],"hl":[2]}},
      f: [["player","mem","good","nobody can inherit there"]], note: "def play(read: Callable[[int], bytes]): …        # the smallest interface", m: ["source from a library, or a fake in the test","nobody can inherit there","Protocol"] },
    { tag: "RECAP", n: "Recap", h: "What do you take along?", 
      p: ["Duck typing simply calls and notices a mistake at the call. An ABC notices it at the creation, compares only names, and may give code away. It does nothing when the class also derives from `dict` or `Exception`. A protocol describes the shape that the user needs, the type checker compares it, and the others need not know anything about it. At run time it only looks for names, and only if you allow it.",
          "The player now accepts files, radio stations, the test tone and `io.BytesIO`, and the sources that inherit from the ABC get `skip` and `with` for nothing. For containers take the finished ABCs from `collections.abc`, and ask for as little as possible in the arguments. In an interview tell it by the time of the error: at the call, at the creation, before the start. The next lesson is about the methods with two underscores that make your objects work with `+`, `==` and `[ ]`."],
      c: ["key","Call, creation, before the start: three times at which the same mistake is noticed."], on: ["proto"], o: {"mem":{"l":"Recap","c":["Radio without close","duck: when switching off, ABC: at Radio(), Protocol: in the editor","the earlier, the cheaper"],"hl":[2]}},
      f: [["proto","mem","good","duck: when switching off, ABC: at Radio(), Protocol: in the editor"]], note: "users: Protocol · implementers: ABC · one method: a function", m: ["Radio without close","duck: when switching off, ABC: at Radio(), Protocol: in the editor","the earlier, the cheaper"],
      table: [["| ABC","Protocol"],["Fits if","it inherits (or is registered)","it has the shape"],["Noticed","when the object is created","by the type checker"],["Gives code","yes","only if one inherits"],["Belongs to","the one who offers","the one who uses"],["isinstance","yes","with runtime_checkable: names only"]] },
  ],
  code: { title: 'PYTHON', name: "player.py", src: `from abc import ABC, abstractmethod
from typing import Protocol
import io

class Source(ABC):
    rate = 8                                            # samples per second, small for reading
    @property
    @abstractmethod
    def title(self) -> str: ...
    @abstractmethod
    def read(self, n): ...
    @abstractmethod
    def close(self): print("closed:", self.title)       # may have a body
    def seconds(self, s): return self.read(int(s * self.rate))      # for free
    def skip(self, s): self.seconds(s); return self
    def __enter__(self): return self
    def __exit__(self, *exc): self.close()

class Tone(Source):
    title = "test tone"                                 # a class attribute fills the gap
    def __init__(self): self.at = 0
    def read(self, n):
        self.at += n
        return bytes((self.at - n + i) % 4 for i in range(n))
    def close(self): super().close()
with Tone() as t: print(t.seconds(1), t.skip(0.25).at)

class Radio(Source):
    def __init__(self): self.title = "FM4"
    def read(self, n): return b""
print("class exists, still missing:", sorted(Radio.__abstractmethods__))
for cls in Source, Radio:
    try: cls()
    except TypeError as e: print(e)

class Readable(Protocol):                               # what the meter needs, no more
    def read(self, n: int) -> bytes: ...
def peak(source: Readable) -> int: return max(source.read(4))
print("peak:", peak(Tone()), peak(io.BytesIO(b"\\x05\\x09\\x01\\x02")))      # BytesIO knows nothing of it`, out: `b'\\x00\\x01\\x02\\x03\\x00\\x01\\x02\\x03' 10
closed: test tone
class exists, still missing: ['close', 'title']
Can't instantiate abstract class Source without an implementation for abstract methods 'close', 'read', 'title'
Can't instantiate abstract class Radio without an implementation for abstract methods 'close', 'title'
peak: 3 9
` },
  codes: [{ title: 'PYTHON', name: "gaps.py", src: `from abc import ABC, abstractmethod, update_abstractmethods
from typing import Protocol, runtime_checkable

def create(cls):
    try: cls(); return "created"
    except TypeError: return "refused"

class Source(ABC):
    @abstractmethod
    def read(self, n): ...
class WrongArgs(Source):
    def read(self): ...
class NoAbc:
    @abstractmethod
    def read(self, n): ...
class Problem(Exception, ABC):
    @abstractmethod
    def code(self): ...
class Table(dict, ABC):
    @abstractmethod
    def code(self): ...
class Late(Source): pass
print("gap left open:", create(Late))
Late.read = lambda self, n: b""
print("attached later:", create(Late), "| after update:", create(update_abstractmethods(Late)))
for cls in WrongArgs, NoAbc, Problem, Table: print(f"{cls.__name__:9}", create(cls))

@runtime_checkable
class Closes(Protocol):
    def close(self) -> None: ...
@runtime_checkable
class Titled(Protocol):
    title: str
class Fake: close = 1
class Song:
    def __init__(self): self.title = "Waltz"
print("close = 1 passes:", isinstance(Fake(), Closes), "| title:", isinstance(Song(), Titled))
class Plain(Protocol):
    def close(self) -> None: ...
for check in (lambda: issubclass(Song, Titled)), (lambda: isinstance(Fake(), Plain)), Plain:
    try: check()
    except TypeError as e: print("TypeError:", str(e).split(". ")[0])`, out: `gap left open: refused
attached later: refused | after update: created
WrongArgs created
NoAbc     created
Problem   created
Table     created
close = 1 passes: True | title: True
TypeError: Protocols with non-method members don't support issubclass()
TypeError: Instance and class checks can only be used with @runtime_checkable protocols
TypeError: Protocols cannot be instantiated
` }, { title: 'PYTHON', name: "playlist.py", src: `from collections.abc import Sequence, Iterable, Sized, MutableMapping

class Playlist(Sequence):
    def __init__(self, *songs): self._songs = songs
    def __getitem__(self, i): return self._songs[i]
    def __len__(self): return len(self._songs)
p = Playlist("Waltz", "Tango", "Waltz")
print("Tango" in p, p.count("Waltz"), p.index("Tango"), list(reversed(p)), p[1:])
print("equal contents, equal?", p == Playlist("Waltz", "Tango", "Waltz"))

class Old:
    def __getitem__(self, i):
        if i == 3: raise IndexError
        return i * i
class Box:
    def __len__(self): return 3
    def __iter__(self): return iter("abc")
print("only __getitem__:", list(Old()), isinstance(Old(), Iterable))
print("Box:", isinstance(Box(), Iterable), isinstance(Box(), Sized), isinstance(Box(), Sequence))
Sequence.register(Box)
print("registered:", isinstance(Box(), Sequence), "| has index:", hasattr(Box(), "index"), "| in the MRO:", Sequence in Box.__mro__)

def average(values: Iterable[int]) -> float: return sum(values) / max(1, len(list(values)))
def average_ok(values: Iterable[int]) -> float:
    values = list(values)
    return sum(values) / len(values)
print("list:", average([2, 4]), "generator:", average(x for x in (2, 4)), "right:", average_ok(x for x in (2, 4)))
def add_tags(tags: Iterable[str]) -> list[str]: return sorted(tags)
print(add_tags(["rock"]), add_tags("rock"))`, out: `True 2 1 ['Waltz', 'Tango', 'Waltz'] ('Tango', 'Waltz')
equal contents, equal? False
only __getitem__: [0, 1, 4] False
Box: True True False
registered: True | has index: False | in the MRO: False
list: 3.0 generator: 6.0 right: 3.0
['rock'] ['c', 'k', 'o', 'r']
` }],
  quiz: [["class Problem(Exception, ABC) has an abstract method that is not filled in. What does Problem() do?",["Raises a TypeError","Creates the object","Fails at the class statement"],1,"The check sits in object.__new__, and Exception has a __new__ of its own."],["io.BytesIO is to be used as a source and cannot be changed. Which interface fits?",["An ABC","A Protocol","Neither"],1,"The shape is enough. Nobody has to inherit."],["isinstance(Fake(), Closes) with @runtime_checkable and close = 1 in Fake?",["True","False","TypeError"],0,"Only the name is looked for, not whether it can be called."]],
  cheat: ["Duck typing notices a mistake at the call, an ABC at the creation, a Protocol in the type checker.","ABC: `@abstractmethod`, `__abstractmethods__`; only names are checked. May contain finished methods.","No effect without `ABC` as the parent, nor with `dict` or `Exception` as the other parent.","`@property` on top, `@abstractmethod` below. A class attribute fills the gap, `self.x` in `__init__` does not.","Protocol: belongs to the user, nobody inherits. `title: str` means writable, `@property` means read only.","`@runtime_checkable`: looks for names, nothing else.","`Sequence` (2 gaps), `MutableMapping` (5 gaps). `register` is a promise without a check.","Arguments wide (`Iterable`, `Mapping`), results exact (`list`). Generator: once only. `str` is a `Sequence[str]`."],
}),
/* == end abc-protocols == */
/* == operator-overloading == */
'operator-overloading': lesson({
  min: 36,
  learn: ["Say which method Python calls for an operator, and on what","Return NotImplemented and write __radd__, so that sum() works","Make += right for changeable and for fixed objects","Order objects without contradictions","Make a class behave like a list or a function","Explain how an ORM builds SQL from >, and where that fails"],
  met: ["Input", "Operation", "Result"],
  boxes: [["add","a + b","sparkle","__add__, __radd__"],["iadd","a += b","loop","__iadd__ or new"],["cmp","a < b","scale","__eq__, __lt__"],["cont","diary[0]","list","len, [ ], in"],["call","obj(…)","play","__call__, __format__"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Plus", h: "What does a + b call?", 
      p: ["A training diary adds up times: 45 minutes of running, 1 hour 10 of cycling. With a class `Span` you could write `a.plus(b).times(2)`. `(a + b) * 2` reads better, and everybody knows at once what is meant. Python translates each operator into a method with two underscores on each side: `a + b` becomes `type(a).__add__(a, b)`, `a[0]` becomes `__getitem__`, `len(a)` becomes `__len__`, `a < b` becomes `__lt__`. Your classes may have these methods just like the built-in ones.",
          "Python looks for them on the **type** and not on the object. `a.__add__ = …` on a single object has no effect, and neither has a `__getattr__` that passes everything on. This is how it stays quick, and it avoids the confusion between “the class can be called” and “the object can be called”. For real programs there is `datetime.timedelta`, which does all this already. We build a small one of our own, since it shows every rule that matters."],
      c: ["key","Operators are method calls, and the method is looked for on the type."], on: ["add"], o: {"mem":{"l":"Plus","c":["Span(45) + Span(70)","type(a).__add__(a, b)","a new Span(115)"],"hl":[2]}},
      f: [["add","mem","good","type(a).__add__(a, b)"]], note: "a + b  ·  a[0]  ·  len(a)  ·  a < b  ·  a(1)  ·  f\"{a:h}\"", m: ["Span(45) + Span(70)","type(a).__add__(a, b)","a new Span(115)"] },
    { tag: "THEORY", n: "Two sides", h: "What if the left one does not know the right one?", 
      p: ["`span + 15` is clear: `Span.__add__` gets a number and can decide. But `15 + span`? There `int.__add__(15, span)` is asked first, and it has never heard of a `Span`. It returns the special value **NotImplemented**, which means: “not me, ask the other one”. Then Python tries the mirrored method on the right, `span.__radd__(15)`, where `r` stands for *right* or *reflected*. Only if that one declines as well does the `TypeError` come.",
          "For your own class this means two duties. If you do not know the type of the other one, `return NotImplemented`. Do not raise an exception, for with that you take away the chance of the other side: somebody else’s class might know how to deal with a `Span`. And write `__radd__` if the order may be the other way round. With `+` it is mostly enough to put `__radd__ = __add__`. With `-` it is not, since `15 - span` is something different from `span - 15`."],
      c: ["key","Unknown type: `return NotImplemented`. Then the right side has its turn with `__radd__`."], on: ["add"], o: {"mem":{"l":"Two sides","c":["15 + span","int.__add__ → NotImplemented","span.__radd__(15)"],"hl":[2]}},
      f: [["add","mem","good","int.__add__ → NotImplemented"]], note: "if not isinstance(other, Span): return NotImplemented", m: ["15 + span","int.__add__ → NotImplemented","span.__radd__(15)"] },
    { tag: "SOLUTION", n: "sum()", h: "Why does sum(spans) fail?", 
      p: ["`sum` begins with the number **0** and adds one after the other: `0 + a`, then the result plus `b`. So the very first step is `0 + Span(45)`, and without `__radd__` you get `TypeError: unsupported operand type(s) for +: 'int' and 'Span'`. It is the most frequent reason to write `__radd__` at all. Many write `if other == 0: return self`; the meaning is “adding nothing changes nothing”.",
          "The alternative is to leave your class strict and to name the starting value: `sum(spans, Span(0))`. It is clearer if other numbers make no sense, as with money: 5 plus 10 euros is a mistake and should be one. And an empty list shows the difference once more: `sum([])` is the number 0 and no `Span`, so that `.minutes` fails on it. With the starting value the result is always a `Span`, also for a week without training."],
      c: ["key","`sum` begins with 0. So either `__radd__`, or better a starting value of your own."], on: ["add"], o: {"mem":{"l":"sum()","c":["sum([a, b])","0 + a comes first","int does not know Span, so __radd__ is needed"],"hl":[2]}},
      f: [["add","mem","good","0 + a comes first"]], note: "sum(spans, Span(0))        # right also for an empty list", m: ["sum([a, b])","0 + a comes first","int does not know Span, so __radd__ is needed"] },
    { tag: "PROBLEM", n: "False return", h: "What can go wrong with NotImplemented?", 
      p: ["First: `NotImplementedError` is something else, an exception for methods that are still missing. Second: whoever returns `None` or `False` instead has **answered**. `None` then goes through the program as the result of an addition. Third: NotImplemented is a value, and one may pass it on by mistake. `not self.__eq__(other)` used to be `False`, since the value counted as true. In 3.14 it is an error: `TypeError: NotImplemented should not be used in a boolean context`. So write `not self == other`, never the underscore method.",
          "With `==` both sides declining is no error: in the end Python compares the identity, and the answer is `False`. So `Span(45) == \"45\"` is False and not an exception, as one expects. With `<` there is no such way out, so the `TypeError` comes, and that is right too. And do not catch too much: an `__eq__` with `other.minutes` and without a check raises an `AttributeError` as soon as someone looks for a `Span` in a mixed list."],
      c: ["warn","Return `NotImplemented`, do not raise it, and do not return `False` or `None` in its place."], bad: ["add"], o: {"mem":{"l":"False return","c":["__add__ returns None for an unknown type","None counts as an answer","the error appears somewhere else, much later"],"hl":[2]}},
      f: [["add","mem","bad","None counts as an answer"]], note: "Span(45) == \"45\" → False        Span(45) < \"45\" → TypeError", m: ["__add__ returns None for an unknown type","None counts as an answer","the error appears somewhere else, much later"] },
    { tag: "THEORY", n: "The child first", h: "When is the right side asked first?", 
      p: ["There is one exception to the order. If the type of the **right** one is a subclass of the type of the left one and has its own version of the mirrored method, then it is asked **first**. Say `Interval(Span)` also knows the pauses. `Span(45) + Interval(20, pause=5)` would otherwise be answered by `Span.__add__`, which knows nothing of pauses and would lose them. So the more specialised one decides, no matter on which side it stands.",
          "The same holds for comparisons, whose mirror images are `<` and `>`, `<=` and `>=`, and `==` with itself. It makes another question important: of which class is the result? With `return Span(…)` even two intervals give a plain `Span`. With `return type(self)(…)` the class is kept, but then every child must be able to be created with the same arguments. Choose the first as a rule, and let the child override it if it knows better."],
      c: ["key","If the right one is a child with its own `__radd__`, it is asked first."], on: ["add"], o: {"mem":{"l":"The child first","c":["Span(45) + Interval(20, pause=5)","the right type is a subclass","Interval.__radd__ goes first, the pause is kept"],"hl":[2]}},
      f: [["add","mem","good","the right type is a subclass"]], note: "a < b  ↔  b > a        a == b  ↔  b == a", m: ["Span(45) + Interval(20, pause=5)","the right type is a subclass","Interval.__radd__ goes first, the pause is kept"] },
    { tag: "CONCEPT", n: "In place", h: "What does a += b do?", 
      p: ["It is an **assignment**, in any case. If the class has an `__iadd__`, this is called, and whatever it returns is stored under the name `a`. If it has none, Python computes `a + b` and stores the new object. For fixed values like `Span`, text or numbers you leave `__iadd__` out, and all is well. For things that can be changed, such as the diary, it may change the object itself and has to return **self**. If you forget that, `a` is `None` afterwards.",
          "The difference is visible as soon as there is a second name. With lists, `b = a; a += [1]` also changes `b`, `a = a + [1]` does not. One and the same class should not surprise: `+` **never** changes its operands, `+=` may do so. The assignment itself also causes a well-known riddle: `t[0] += [1]` with a tuple `t` extends the list inside and then raises a `TypeError`, since storing into the tuple fails. Both have happened."],
      c: ["key","`+=` always assigns. `__iadd__` changes the object and returns `self`; fixed values do not have one."], on: ["iadd"], o: {"mem":{"l":"In place","c":["diary += more","__iadd__ changes, and returns nothing","diary is None"],"hl":[2]}},
      f: [["iadd","mem","good","__iadd__ changes, and returns nothing"]], note: "def __iadd__(self, other): self.days += other.days; return self", m: ["diary += more","__iadd__ changes, and returns nothing","diary is None"] },
    { tag: "CONCEPT", n: "Comparing", h: "How many comparison methods do I need?", 
      p: ["Two: `__eq__` and `__lt__`. `!=` is derived from `==` by itself, `a > b` is answered by `b < a`, and `sorted`, `min` and `max` need nothing but `<`. For `<=` and `>=`, `functools.total_ordering` adds the rest. Do not forget `__eq__` here: without it `<=` means “less, or the same object”, and then `Span(45) <= Span(45)` is **False**, with no error message at all. If you write `__eq__`, think of `__hash__` as well, or the objects can no longer go into a set.",
          "The order has to be free of contradictions: whatever is equal must not be smaller at the same time, and from a < b and b < c follows a < c. Otherwise `sorted` gives a different result for each order of the input. Do not compare what cannot be compared: 5 kilometres and 30 minutes should give a `TypeError`, by `return NotImplemented`. And for a dataclass `order=True` is usually enough. If you sort only once, you need no method, just `key=`."],
      c: ["key","`__eq__` and `__lt__`, then `@total_ordering`. Without `__eq__`, `<=` is wrong without a message."], on: ["cmp"], o: {"mem":{"l":"Comparing","c":["@total_ordering with __lt__ only","a <= b means a < b or a is the same object","Span(45) <= Span(45) → False"],"hl":[2]}},
      f: [["cmp","mem","good","a <= b means a < b or a is the same object"]], note: "sorted(days, key=lambda d: d.span)        # needs __lt__ of Span only", m: ["@total_ordering with __lt__ only","a <= b means a < b or a is the same object","Span(45) <= Span(45) → False"], hub: [["java","comparable-comparator"]] },
    { tag: "CONCEPT", n: "True or false", h: "When is an object false?", 
      p: ["`if diary:` asks `__bool__`, which must return True or False. If there is none, `__len__` is asked, and length 0 is false. If neither exists, every object is true. So a class gets a second meaning with its `__len__` that you may not have intended: an empty diary is now false, and `diary = diary or Diary()` replaces an empty diary that somebody has handed in. `if diary is not None:` is the right question there.",
          "Should `Span(0)` be false? For numbers it is the custom, and so it is with `timedelta(0)`. But Python has burnt its fingers on this: until 3.5 midnight, `time(0, 0)`, was false, and `if start:` skipped everything that began at midnight. So define `__bool__` only if “nothing” is a real meaning of your class. NumPy arrays refuse to answer at all and raise, since with many values it is not clear which is meant. That is a good answer as well."],
      c: ["key","`__bool__`, else `__len__`, else true. To find out whether something is there, ask `is None`."], on: ["cont"], o: {"mem":{"l":"True or false","c":["Diary with __len__, empty","if diary: → False","“not handed in” and “empty” are mixed up"],"hl":[2]}},
      f: [["cont","mem","good","if diary: → False"]], note: "if start is not None: …        # not: if start:", m: ["Diary with __len__, empty","if diary: → False","“not handed in” and “empty” are mixed up"] },
    { tag: "CONCEPT", n: "Like a list", h: "What arrives in diary[1:3]?", 
      p: ["`__getitem__` gets whatever stands in the brackets, and that is one object in each case. With `diary[2]` the number 2, with `diary[-1]` the −1, which Python does not convert for you. With `diary[1:3]` a **slice** object with `start`, `stop` and `step`. With `table[1, \"km\"]` a tuple. The simplest way: pass it on to an inner list, which can do all of this. For a slice return an object of your own class, as texts and lists do, so that `diary[1:3].total()` works.",
          "Which exception you raise is part of the agreement. `IndexError` for a number that is too large, `KeyError` for a missing key, `TypeError` for a kind of index you do not know. The old way of walking through with `for` relies on the `IndexError` in order to stop. `in` without a `__contains__` goes through everything one by one. Everything together, correctly, is given by `collections.abc.Sequence` from the last lesson, if you write these two methods."],
      c: ["key","A slice arrives as one object. For a slice return your own class, for a number an element."], on: ["cont"], o: {"mem":{"l":"Like a list","c":["diary[1:3]","__getitem__(slice(1, 3, None))","Diary(self.days[1:3])"],"hl":[2]}},
      f: [["cont","mem","good","__getitem__(slice(1, 3, None))"]], note: "if isinstance(i, slice): return Diary(self.days[i])", m: ["diary[1:3]","__getitem__(slice(1, 3, None))","Diary(self.days[1:3])"] },
    { tag: "CONCEPT", n: "Like a function", h: "What is __call__ good for?", 
      p: ["An object with `__call__` can be used like a function: `zone = PulseZone(120, 150)`, and then `zone(133)` gives True. You can hand it over wherever a function is expected, to `filter(zone, pulses)` for instance. In contrast to a function it carries its settings **visibly** with it: `zone.low` can be read, changed and tested, and it has a `repr`. In contrast to a closure it can be pickled and sent to another process.",
          "This is the custom in many libraries. Every layer in PyTorch is an object that is called, a class-based decorator is one, and so are limiters and caches with state. For one or two fixed values `functools.partial` or a closure is shorter. Take `__call__` if the object has **one** main task. If it has three, they deserve names: `zone.contains(133)` says more than `zone(133)`, and nobody has to look into the class to find out."],
      c: ["key","A function with visible settings and a state. Only if there is one single main task."], on: ["call"], o: {"mem":{"l":"Like a function","c":["zone = PulseZone(120, 150)","filter(zone, pulses) calls zone(p)","settings stay readable: zone.low"],"hl":[2]}},
      f: [["call","mem","good","filter(zone, pulses) calls zone(p)"]], note: "callable(zone) → True        PulseZone itself is callable too: type.__call__", m: ["zone = PulseZone(120, 150)","filter(zone, pulses) calls zone(p)","settings stay readable: zone.low"] },
    { tag: "CONCEPT", n: "In the text", h: "How does f\"{span:h}\" work?", 
      p: ["In an f-string everything after the colon is handed on **unread**: `f\"{span:h}\"` calls `span.__format__(\"h\")`. What “h” means is for you to decide: 1.9 hours here, 1:55 for “clock”. Without a colon the text is empty, and then the object is to behave as with `str()`. If you do not know the text, pass it on to a built-in type, `format(str(self), spec)`. Then `f\"{span:>8}\"` works for tables too, without a line of effort on your part.",
          "Who has no `__format__` gets the one of `object`, and it accepts nothing but an empty text: `TypeError: unsupported format string passed to Span.__format__`. It is a surprise for many that even `:>8` fails there. Do not mix up the three: `__repr__` for developers, exact; `__str__` for people; `__format__` for people with a wish. `f\"{span!r}\"` asks for the repr, and `f\"{span!s:>8}\"` first makes a text and then aligns that."],
      c: ["key","What stands after the colon arrives as a text in `__format__`. Pass on what you do not know."], on: ["call"], o: {"mem":{"l":"In the text","c":["f\"{span:>8}\" without a __format__ of its own","object.__format__(\">8\")","TypeError; with !s it works"],"hl":[2]}},
      f: [["call","mem","good","object.__format__(\">8\")"]], note: "def __format__(self, spec): · if spec == \"h\": return f\"{self.minutes / 60:.1f} h\"", m: ["f\"{span:>8}\" without a __format__ of its own","object.__format__(\">8\")","TypeError; with !s it works"] },
    { tag: "CASE", n: "Expressions", h: "How does > become SQL, and where does it fail?", 
      p: ["An operator does not have to compute. `User.age > 30` returns an object that remembers the column, the sign and the 30, as you saw with the descriptors. Combined with `&` and `|`, whole conditions arise: `(User.age > 30) & (User.city == \"Ulm\")`. That is how SQLAlchemy, pandas, Polars and NumPy work. The round brackets are necessary, because `&` binds **stronger** than `>` and `==`.",
          "What cannot be overloaded are `and`, `or` and `not`, since they decide which side is evaluated at all. They ask for the truth of the left object, and a condition without a `__bool__` is always true. So `cond1 and cond2` is simply `cond2`, and half of the filter is missing, without an error. The same happens in a chain: `18 < User.age < 30` means `(18 < User.age) and (User.age < 30)`. This is why good libraries make `__bool__` raise. Do that as well if your operators build expressions."],
      c: ["key","`&` and `|` with brackets, never `and`/`or`. `__bool__` should raise for expressions."], on: ["cmp"], o: {"mem":{"l":"Expressions","c":["18 < age < 30","(18 < age) and (age < 30), the left one is true","only age < 30 is left"],"hl":[2]}},
      f: [["cmp","mem","good","(18 < age) and (age < 30), the left one is true"]], note: "def __bool__(self): raise TypeError(\"use & and | instead of and/or\")", m: ["18 < age < 30","(18 < age) and (age < 30), the left one is true","only age < 30 is left"] },
    { tag: "TRADE-OFF", n: "When not?", h: "Is an operator clearer than a name?", 
      p: ["Use one if the reader knows the meaning without looking it up: `+` for sums, `*` for “so many times”, `<` for an order, `/` with paths, `|` for combining sets and dicts, `[ ]` for access. And then keep what people expect of it. `+` changes nothing. `==` never raises. `a + b` and `b + a` are of the same kind. If `a < b` is allowed, so is `sorted`. A network request behind `+` is a bad joke.",
          "Do not invent a language: `order << item`, `user - permission`, `menu @ 7`. It saves three characters and costs every reader a search, and you cannot even search for `-`. A name such as `grant` can be found, has a docstring and takes further arguments. In interviews the task “write a Money class” is a favourite. Say there what you leave **out**, too: money times money makes no sense, and euros plus dollars is a mistake and no zero."],
      c: ["key","Only where everybody knows the meaning. Otherwise a method with a name."], on: ["add"], o: {"mem":{"l":"When not?","c":["user - permission","takes away? until when? by whom?","user.revoke(permission, until=…)"],"hl":[2]}},
      f: [["add","mem","good","takes away? until when? by whom?"]], note: "path / \"a.txt\" ✓     vector * 2 ✓     order << item ✗", m: ["user - permission","takes away? until when? by whom?","user.revoke(permission, until=…)"] },
    { tag: "RECAP", n: "Recap", h: "What do you take along?", 
      p: ["Each operator is a method on the type. Unknown types get `NotImplemented`, then the other side is asked, and `sum` needs `__radd__` or a starting value. A subclass on the right goes first. `+` makes something new, `+=` may change and returns `self`. For an order `__eq__` and `__lt__` are enough, but both have to be there. `__len__` also decides about true and false.",
          "The diary now reads like a built-in type: `sum(d.span for d in diary[1:3])`, `f\"{total:h}\"`, `if zone(133)`. Operators can also build expressions, and then `and`, `or` and chains are the trap. With this the module is complete: descriptors control access, slots and dataclasses the shape, ABCs and protocols the promises, and these methods the language. The next module uses all of it for the classic design patterns."],
      c: ["key","Return `NotImplemented`, change nothing with `+`, and do not invent a language."], on: ["add"], o: {"mem":{"l":"Recap","c":["sum(spans, Span(0)) * 2 < goal","__add__, __mul__, __lt__","reads like arithmetic, and it is"],"hl":[2]}},
      f: [["add","mem","good","__add__, __mul__, __lt__"]], note: "unknown type → NotImplemented · += → return self · slice → own class", m: ["sum(spans, Span(0)) * 2 < goal","__add__, __mul__, __lt__","reads like arithmetic, and it is"],
      table: [["Written","Called","Mind"],["a + b","__add__, then __radd__","NotImplemented, never None"],["a += b","__iadd__ or a = a + b","return self"],["a <= b","__le__, or by total_ordering","needs __eq__"],["if a","__bool__, then __len__","empty is false"],["a[1:3]","__getitem__(slice)","return the own class"],["f\"{a:h}\"","__format__(\"h\")","pass on what is unknown"],["a and b","cannot be overloaded","take & with brackets"]] },
  ],
  code: { title: 'PYTHON', name: "span.py", src: `from functools import total_ordering

@total_ordering
class Span:
    __slots__ = ("minutes",)
    def __init__(self, minutes): self.minutes = minutes
    def __repr__(self): return f"Span({self.minutes})"
    def __str__(self): return f"{self.minutes // 60}:{self.minutes % 60:02}"
    def __format__(self, spec):
        return f"{self.minutes / 60:.1f} h" if spec == "h" else format(str(self), spec)
    def __add__(self, other):
        if not isinstance(other, Span): return NotImplemented
        return Span(self.minutes + other.minutes)
    def __radd__(self, other): return self if other == 0 else NotImplemented     # for sum()
    def __mul__(self, n): return Span(self.minutes * n) if isinstance(n, int) else NotImplemented
    __rmul__ = __mul__
    def __eq__(self, other): return self.minutes == other.minutes if isinstance(other, Span) else NotImplemented
    def __lt__(self, other): return self.minutes < other.minutes if isinstance(other, Span) else NotImplemented
    def __hash__(self): return hash(self.minutes)

class Interval(Span):
    def __init__(self, minutes, pause): super().__init__(minutes); self.pause = pause
    def __radd__(self, other):
        return Interval(other.minutes + self.minutes, self.pause) if isinstance(other, Span) else super().__radd__(other)
    def __repr__(self): return f"Interval({self.minutes}, pause={self.pause})"

run, ride = Span(45), Span(70)
print(repr(run + ride), 2 * run, f"{ride:h}|{ride:>6}|", sum([run, ride]), sum([], Span(0)))
print("child first:", repr(run + Interval(20, pause=5)))
print(run <= Span(45), max(run, ride), run == "45", len({run, Span(45)}))
for bad in (lambda: run + 5), (lambda: run < "45"), (lambda: run * 1.5):
    try: bad()
    except TypeError as e: print("TypeError:", e)`, out: `Span(115) 1:30 1.2 h|  1:10| 1:55 0:00
child first: Interval(65, pause=5)
True 1:10 False 1
TypeError: unsupported operand type(s) for +: 'Span' and 'int'
TypeError: '<' not supported between instances of 'Span' and 'str'
TypeError: unsupported operand type(s) for *: 'Span' and 'float'
` },
  codes: [{ title: 'PYTHON', name: "diary.py", src: `class Diary:
    def __init__(self, days): self.days = list(days)
    def __len__(self): return len(self.days)
    def __getitem__(self, i): return Diary(self.days[i]) if isinstance(i, slice) else self.days[i]
    def __iadd__(self, other): self.days += other.days; return self
    def __repr__(self): return f"Diary({self.days})"
class Forgetful(Diary):
    def __iadd__(self, other): self.days += other.days                   # no return self

d = Diary([45, 70, 30, 20]); same = d
print(d[-1], d[1:3], [x for x in d], 30 in d, list(reversed(d)))
d += Diary([60]); print("same object:", d is same, len(same))
f = Forgetful([1]); f += Forgetful([2]); print("forgotten:", f)
empty = Diary([]); print("or replaces an empty one:", (empty or "another") is empty)

class PulseZone:
    def __init__(self, low, high): self.low, self.high = low, high
    def __call__(self, pulse): return self.low <= pulse <= self.high
zone = PulseZone(120, 150)
print(list(filter(zone, [95, 133, 148, 171])), zone.low, callable(zone))

t = ([1],)
try: t[0] += [2]
except TypeError as e: print("TypeError, and yet:", t)
class Plain: pass
for spec in "", ">8":
    try: print(repr(spec), format(Plain(), spec)[:10])
    except TypeError as e: print(repr(spec), e)
a = Plain(); a.__len__ = lambda: 3
try: len(a)
except TypeError as e: print("on the object, no effect:", e)`, out: `20 Diary([70, 30]) [45, 70, 30, 20] True [20, 30, 70, 45]
same object: True 5
forgotten: None
or replaces an empty one: False
[133, 148] 120 True
TypeError, and yet: ([1, 2],)
'' <__main__.
'>8' unsupported format string passed to Plain.__format__
on the object, no effect: object of type 'Plain' has no len()
` }, { title: 'PYTHON', name: "conditions.py", src: `from functools import total_ordering

class Cond:
    def __init__(self, text): self.text = text
    def __and__(self, other): return Cond(f"({self.text} AND {other.text})")
    def __or__(self, other): return Cond(f"({self.text} OR {other.text})")
class Col:
    def __init__(self, name): self.name = name
    def __gt__(self, v): return Cond(f"{self.name} > {v!r}")
    def __lt__(self, v): return Cond(f"{self.name} < {v!r}")
    def __eq__(self, v): return Cond(f"{self.name} = {v!r}")
age, city = Col("age"), Col("city")
print("&     ", ((age > 18) & (city == "Ulm")).text)
print("and   ", ((age > 18) and (city == "Ulm")).text)
print("chain ", (18 < age < 30).text)
Cond.__bool__ = lambda self: (_ for _ in ()).throw(TypeError("use & and | instead of and/or"))
try: 18 < age < 30
except TypeError as e: print("better:", e)

@total_ordering
class Half:                                             # no __eq__
    def __init__(self, n): self.n = n
    def __lt__(self, other): return self.n < other.n
print("equal spans, <= :", Half(45) <= Half(45))

class Strange:
    def __eq__(self, other): return NotImplemented
    def __ne__(self, other): return not self.__eq__(other)
try: print(Strange() != 1)
except TypeError as e: print("3.14:", e)`, out: `&      (age > 18 AND city = 'Ulm')
and    city = 'Ulm'
chain  age < 30
better: use & and | instead of and/or
equal spans, <= : False
3.14: NotImplemented should not be used in a boolean context
` }],
  quiz: [["sum([Span(45), Span(70)]) without __radd__ and without a starting value?",["Span(115)","TypeError, because sum begins with 0","0"],1,"The first step is 0 + Span(45), and int does not know Span."],["18 < User.age < 30, where the comparisons return condition objects. What is left?",["Both conditions","Only User.age < 30","Only 18 < User.age"],1,"A chain contains a hidden and; the left object is true, so the right one is returned."],["@total_ordering with __lt__ but without __eq__. Span(45) <= Span(45)?",["True","False","TypeError"],1,"<= becomes: less, or equal by identity. Two objects are not identical."]],
  cheat: ["Operators are methods on the **type**: `a + b` → `type(a).__add__(a, b)`.","Unknown type: `return NotImplemented`. Then `b.__radd__(a)`, then `TypeError`. A child on the right goes first.","`sum` begins with 0: `__radd__`, or `sum(x, Span(0))`.","`+` changes nothing. `__iadd__` changes and returns `self`; leave it out for fixed values.","`__eq__` + `__lt__` + `@total_ordering`; `__hash__` along with `__eq__`.","Truth: `__bool__`, else `__len__`, else true. “Is it there?” → `is not None`.","`a[1:3]` → `__getitem__(slice)`: return the own class. `f\"{a:h}\"` → `__format__(\"h\")`.","Conditions: `&` and `|` with brackets. `and`, `or`, `not` and chains cannot be overloaded."],
}),
/* == end operator-overloading == */
};
