import { lesson } from '../mk.js';
export default {
/* == encapsulation-properties == */
'encapsulation-properties': lesson({
  min: 34,
  learn: ["Say what one and two underscores mean, and what they do not do","Name the invariants of a class and guard them in one place","Turn an attribute into a property without changing its callers","Validate by a setter, also during construction","Avoid leaking inner lists and hiding errors in properties","Decide between attribute, property, cached_property and method"],
  met: ["Input", "Operation", "Result"],
  boxes: [["pub","Public","globe","seats"],["prot","Internal","shield","_seats"],["mangle","Mangled","lock","__x → _Boat__x"],["prop","@property","key","getter, setter"],["inv","Invariants","check","always true"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "No locks", h: "Who prevents ida.seats = -2?", 
      p: ["The boat refuses a negative number of seats in `__init__`. A week later somebody writes `ida.seats = -2` in another file, and nobody objects. In Java you would now make the field `private` and write `getSeats()` and `setSeats()`. Python has no `private`. Every attribute can be reached from outside, and that is on purpose: “we are all consenting adults”. A debugger, a test or an emergency repair gets everywhere without tricks.",
          "So how do you protect an object? Not with locks but with a **clear surface**. You say by the name what is meant for others and what is not. You put the rules in one place through which every change has to go. And you can do this *later*, when the need arises, because Python lets you put a method behind an attribute without the callers noticing. Hence the custom: begin with plain attributes, no getters and setters in stock."],
      c: ["key","No locks, but a clear surface and one place for the rules. Plain attributes first."], on: ["pub"], o: {"mem":{"l":"No locks","c":["ida.seats = -2 somewhere else","__init__ is long over","accepted, unless a property stands there"],"hl":[2]}},
      f: [["pub","mem","good","__init__ is long over"]], note: "ida.seats        # today an attribute, tomorrow a property, the caller stays the same", m: ["ida.seats = -2 somewhere else","__init__ is long over","accepted, unless a property stands there"] },
    { tag: "CONCEPT", n: "One underscore", h: "What does _seats say?", 
      p: ["It says: this is internal, do not rely on it, it may be different tomorrow. It is a **convention**, and the interpreter does nothing about it: `ida._seats = -2` works. But the tools know the custom. `from boats import *` leaves names with an underscore out, editors do not offer them, linters such as Ruff and type checkers report access from outside. In a code review `other._something` is always worth a question.",
          "So decide for each name: does it belong to the promise you make to others? Everything without an underscore does, and can only be changed with a deprecation period. Therefore keep the public part small: it is easy to publish a name later and hard to take it back. The same rule holds for modules, where `__all__` lists the public names, and for methods: `_check` is a helper, `rent` is the offer."],
      c: ["key","`_name` means internal. Nobody forbids access, but nobody promises anything either."], on: ["prot"], o: {"mem":{"l":"One underscore","c":["ida._seats = -2","allowed by Python, reported by the linter","your own fault if it breaks tomorrow"],"hl":[2]}},
      f: [["prot","mem","good","allowed by Python, reported by the linter"]], note: "__all__ = [\"Boat\", \"Booking\"]      # the public names of a module", m: ["ida._seats = -2","allowed by Python, reported by the linter","your own fault if it breaks tomorrow"] },
    { tag: "THEORY", n: "Two underscores", h: "Is __secret private?", 
      p: ["No, only renamed. If a name in a class body begins with two underscores and does not end with two, the **compiler** writes the class name in front: `self.__log` in the class `Boat` becomes `self._Boat__log`. That happens with the text of the program, before it runs. From outside you get there with the long name. Methods are renamed as well; `__init__` is not, since it ends with two. And `getattr(ida, \"__log\")` finds nothing, because a string is not rewritten.",
          "The purpose is another: to avoid **collisions by accident**. Your class `Boat` is meant to be inherited from, and a subclass written by a stranger happens to have a `self._log` too. Then the two overwrite each other. With `__log` there are two attributes, `_Boat__log` and `_Canoe__log`. That is useful for mixins and frameworks. In ordinary code it only makes debugging and testing harder, so one underscore is the normal case."],
      c: ["key","`__x` becomes `_Class__x`. That helps against collisions in subclasses, not against curiosity."], on: ["mangle"], o: {"mem":{"l":"Two underscores","c":["self.__log in Boat and in Canoe","two different real names","nobody overwrites the other"],"hl":[2]}},
      f: [["mangle","mem","good","two different real names"]], note: "vars(canoe) → {'_Boat__log': […], '_Canoe__log': […]}", m: ["self.__log in Boat and in Canoe","two different real names","nobody overwrites the other"] },
    { tag: "THEORY", n: "Invariants", h: "What is to be protected at all?", 
      p: ["Not the fields but the **rules**: sentences that must always be true. A boat has at least one seat. A booking ends after it begins. The sum of the cash box is the sum of its entries. Such a sentence is called an *invariant*. As long as it holds, all the other methods may rely on it and need not check anything. If it is broken once, the error shows up somewhere else, days later. Encapsulation means that no way leads past these rules.",
          "Write the rules down before you write the class, two or three sentences are enough. Then offer **operations** and not the raw state: `box.take(20)` instead of `box.sum -= 20`. The operation knows the rule, writes the entry and changes the sum, all three together. A class that only consists of fields with a getter and a setter each has all the effort and none of the protection: outside still stands `box.set_sum(box.get_sum() - 20)`."],
      c: ["key","First the rules in words, then operations that keep them. The fields follow from that."], on: ["inv"], o: {"mem":{"l":"Invariants","c":["“never below 0” and box.take(50) with 30 inside","the operation checks first","ValueError, and the state is unchanged"],"hl":[2]}},
      f: [["inv","mem","good","the operation checks first"]], note: "box.take(20)   ✓        box._sum -= 20   ✗ past the rule", m: ["“never below 0” and box.take(50) with 30 inside","the operation checks first","ValueError, and the state is unchanged"] },
    { tag: "CONCEPT", n: "@property", h: "How does a method become an attribute?", 
      p: ["`@property` above `def free(self): return self.seats - self.taken` lets the caller write `ida.free`, without parentheses. At each access the function runs, and the value is always right: nobody has to remember to update a second field. Assigning fails: `AttributeError: property 'free' of 'Boat' object has no setter`. So a property without a setter is the usual way to show something without letting it be changed.",
          "The real gain is in **time**. Suppose `seats` has been a plain attribute for a year and is used in 80 places. Now a rule is needed. You write a property with the same name, and all 80 places stay as they are. In Java it would have been too late, which is why getters are written there in stock. Here that would be noise. Technically a property is a *data descriptor* in the class; it comes before the dictionary of the instance. The module “Advanced OOP” takes it apart."],
      c: ["key","The caller writes an attribute, a function runs. That can be added later without touching a caller."], on: ["prop"], o: {"mem":{"l":"@property","c":["ida.seats in 80 places, now a check is needed","a property with the same name","80 places unchanged"],"hl":[2]}},
      f: [["prop","mem","good","a property with the same name"]], note: "@property · def free(self): return self.seats - self.taken          # ida.free", m: ["ida.seats in 80 places, now a check is needed","a property with the same name","80 places unchanged"] },
    { tag: "CONCEPT", n: "The setter", h: "How is every assignment checked?", 
      p: ["`@seats.setter` above a second function with the **same name** is called at `ida.seats = 5`. It checks the value, perhaps converts it, and stores it under another name, by custom `self._seats`, where the getter finds it again. Both functions together are one property. With `@seats.deleter` you could also control what `del ida.seats` does, which is rarely needed.",
          "Use the property in `__init__` as well: `self.seats = seats`, without underscore. Then construction goes through the same check, and the rule is written down **once**. `self._seats = seats` at this place is the classic gap: `Boat(\"Tub\", -2)` works, only changing it later is refused. Let the setter raise a `ValueError` or `TypeError` with a text that names field and value. And let it do nothing else. Whoever writes an assignment expects that a value is set, and not that a mail is sent."],
      c: ["key","Assign through the property in `__init__` too. One rule, one place, for both ways."], on: ["prop"], o: {"mem":{"l":"The setter","c":["Boat(\"Tub\", -2)","__init__ → self.seats = -2 → setter","ValueError: seats must be at least 1, not -2"],"hl":[2]}},
      f: [["prop","mem","good","__init__ → self.seats = -2 → setter"]], note: "@seats.setter · def seats(self, n): if n < 1: raise ValueError(…); self._seats = n", m: ["Boat(\"Tub\", -2)","__init__ → self.seats = -2 → setter","ValueError: seats must be at least 1, not -2"] },
    { tag: "PROBLEM", n: "Traps with setters", h: "Why does it recurse, and where is my setter?", 
      p: ["If the setter says `self.seats = n`, it assigns to the property, which calls the setter, which assigns … `RecursionError`. The value has to be stored under **another** name. The same happens in the getter with `return self.seats`. A second classic: the setter function is called `set_seats`. Then there are two properties, `seats` without and `set_seats` with a setter, and `ida.seats = 5` fails. Both functions must have the same name.",
          "The third trap waits in subclasses. `class Canoe(Boat)` overrides the getter with a new `@property def seats`. That is a **new** property with a getter only; the setter of `Boat` is gone, and the assignment in the inherited `__init__` raises an `AttributeError`. Use `@Boat.seats.getter` to copy the property with a different getter, or, much simpler, let the property call an ordinary method, `self._check_seats(n)`, and override that."],
      c: ["warn","In the setter store under `_name`. Same function name for both. A new `@property` in the subclass drops the setter."], bad: ["prop"], o: {"mem":{"l":"Traps with setters","c":["def seats(self, n): self.seats = n","the setter calls itself","RecursionError"],"hl":[2]}},
      f: [["prop","mem","bad","the setter calls itself"]], note: "@Boat.seats.getter · def seats(self): return min(self._seats, 2)      # keeps the setter", m: ["def seats(self, n): self.seats = n","the setter calls itself","RecursionError"] },
    { tag: "PROBLEM", n: "The open back door", h: "Why can they still change my list?", 
      p: ["`@property def trips(self): return self._trips` looks read-only. The **name** is: `ida.trips = []` fails. But what the caller gets is your inner list itself, and `ida.trips.append(\"moon\")` changes it, past every rule. Return a `tuple(self._trips)` instead, for dictionaries a `MappingProxyType(self._prices)`, a view that follows the changes but refuses to be written to. Or offer what is really wanted: `len(ida)`, `ida.has_been(\"lake\")`, iteration.",
          "The same door stands open in the other direction. `self._trips = trips` in `__init__` stores the list of the **caller**, and he goes on changing it, perhaps because he uses the same list for the next boat. So copy on the way in, `list(trips)`, and on the way out, `tuple(…)`. That costs something for a million entries and next to nothing for ten. A copy is flat: if the elements themselves can be changed, they remain the same ones."],
      c: ["warn","A property protects the name, not the object behind it. Copy on the way in and on the way out."], bad: ["inv"], o: {"mem":{"l":"The open back door","c":["ida.trips.append(\"moon\")","the getter returned the inner list","“moon” is in the boat, no method was asked"],"hl":[2]}},
      f: [["inv","mem","bad","the getter returned the inner list"]], note: "return tuple(self._trips)   ·   MappingProxyType(self._prices)   ·   self._trips = list(trips)", m: ["ida.trips.append(\"moon\")","the getter returned the inner list","“moon” is in the boat, no method was asked"] },
    { tag: "CONCEPT", n: "Calculate once", h: "What if the calculation is expensive?", v: "Python 3.12", 
      p: ["A property calculates at **each** access. For `seats - taken` that is fine, for a statistic over 100,000 trips it is not. `functools.cached_property` calculates at the first access and stores the result under the same name in the dictionary of the instance; from then on it is an ordinary attribute, and the function is not even asked. `del ida.statistics` throws it away, the next access calculates anew.",
          "That has consequences. The value does **not** follow when the data changes, so it fits objects that do not change any more; otherwise every changing method must delete it. It can be overwritten by assignment, for unlike a property it is not guarded. It needs a `__dict__`, so it does not work with plain `__slots__`. And since Python 3.12 it has no lock any more: if two threads ask for the first time at once, both may calculate. Mostly that is harmless, and the old lock was worse, because it held up all instances."],
      c: ["key","`cached_property` for expensive and unchanging things. If the data changes, `del` is your duty."], on: ["prop"], o: {"mem":{"l":"Calculate once","c":["three times report.total","the function runs once","the result lies in the __dict__ of the instance"],"hl":[2]}},
      f: [["prop","mem","good","the function runs once"]], note: "@cached_property · def statistics(self): …        del ida.statistics   # calculate anew", m: ["three times report.total","the function runs once","the result lies in the __dict__ of the instance"] },
    { tag: "PROBLEM", n: "Hidden errors", h: "Why does it say there is no seats?", 
      p: ["Inside a property you wrote `self.takn`, a typing error. That raises an `AttributeError`. But `hasattr(ida, \"free\")` means “does reading raise an AttributeError?”, and answers **False**: the attribute seems not to exist. It gets worse if the class has a `__getattr__`. Python calls this whenever the normal way ends with an AttributeError, also one from the inside of a property, and then a message about `free` appears that no longer mentions `takn`.",
          "So keep properties so simple that little can go wrong. If one may fail for good reasons, raise something else than `AttributeError`, for example a `RuntimeError` or an error of your own. And do not ask with `hasattr` for things that may be properties: the question executes the code, with all its costs. Since 3.10 the attribute error names the missing name and its object, `e.name` and `e.obj`, so that you can find the real place."],
      c: ["warn","An AttributeError from the inside of a property looks as if the property did not exist."], bad: ["prop"], o: {"mem":{"l":"Hidden errors","c":["self.takn inside free","AttributeError, caught by hasattr","hasattr(ida, \"free\") is False"],"hl":[2]}},
      f: [["prop","mem","bad","AttributeError, caught by hasattr"]], note: "except AttributeError as e: print(e.name, e.obj)      # takn, and not free", m: ["self.takn inside free","AttributeError, caught by hasattr","hasattr(ida, \"free\") is False"] },
    { tag: "TRADE-OFF", n: "Or a method?", h: "When does a property lie?", 
      p: ["An attribute makes a promise: it is there **at once**, it changes nothing, and asking twice gives the same. If a property makes a database query, somebody writes it into a loop, and 1,000 queries are sent, without a single pair of parentheses in the code as a warning. Then take a method with a verb: `ida.load_invoice()`. Likewise if it needs arguments, if it can easily fail, or if it changes something. Async properties are possible, `await ida.owner`, but hardly anybody expects them.",
          "In the other direction a method without need is noise: `ida.get_name()` tells nothing that `ida.name` does not. And a property that only reads `_name` and only writes `_name`, without a rule, is a plain attribute with six more lines. Ask in this order: is it stored, and is there no rule? Attribute. Calculated cheaply, or with a rule? Property. Expensive and unchanging? `cached_property`. Everything else is a method."],
      c: ["key","Cheap, harmless, repeatable: property. Otherwise a method, so that the parentheses warn the reader."], on: ["prop"], o: {"mem":{"l":"Or a method?","c":["for b in boats: b.owner.name","each access is a query","1,000 queries: b.load_owner() would have warned"],"hl":[2]}},
      f: [["prop","mem","good","each access is a query"]], note: "ida.free   ✓      ida.invoice → HTTP   ✗ → ida.fetch_invoice()", m: ["for b in boats: b.owner.name","each access is a query","1,000 queries: b.load_owner() would have warned"] },
    { tag: "SOLUTION", n: "Fixed for good", h: "What if nothing may change at all?", 
      p: ["Then there is nothing to guard after the construction. For **values**, an amount, a position, a period, that is the best solution: `@dataclass(frozen=True)` forbids every assignment, compares by content and can be a key in a dictionary. The rule is checked once, in `__post_init__`, and holds for ever. `NamedTuple` is the small sister that is a tuple as well. To change something you make a new object: `dataclasses.replace(p, end=5)`, and this runs through the check again.",
          "Things with a **life** of their own, a boat, a cash box, an order, remain changeable, with operations that keep the rules. A good mixture is an entity whose parts are values: the boat changes, its `Period` is exchanged as a whole. “Frozen” is only as deep as its fields: a list in a frozen class can still be changed, so take tuples. And whoever really wants to can get past it with `object.__setattr__`. Here too it is a clear sign and no safe."],
      c: ["key","Values are frozen and checked once. Things with a life get operations."], on: ["inv"], o: {"mem":{"l":"Fixed for good","c":["replace(period, end=5)","a new object, checked again","the old one is still valid for whoever holds it"],"hl":[2]}},
      f: [["inv","mem","good","a new object, checked again"]], note: "@dataclass(frozen=True) · class Period: start: int; end: int; def __post_init__(self): …", m: ["replace(period, end=5)","a new object, checked again","the old one is still valid for whoever holds it"] },
    { tag: "CASE", n: "Two fields, one rule", h: "What if the rule concerns both?", 
      p: ["A booking from 10 to 12 o’clock is to be moved to 14 to 16. The rule is `start < end`. With one setter per field it gets stuck: `b.start = 14` is refused, because for a moment 14 to 12 would stand there. Whoever then sets `end` first has to know the order, and for moving forward it is the other way round. A rule about **several** fields cannot be guarded by setters for single ones.",
          "So offer the change as **one** operation: `b.move(14, 16)`. It checks the new pair first and only then sets both, so the object never has a forbidden state, not even in between, and if it raises, nothing has changed. Or both stand in a frozen `Period`, which is exchanged as a whole: `b.period = Period(14, 16)`. This solution also reads best. With threads, by the way, one needs a lock for “check, then set”; a property is no help there."],
      c: ["key","A rule over several fields needs one operation that checks everything first and then sets everything."], on: ["inv"], o: {"mem":{"l":"Two fields, one rule","c":["10–12 becomes 14–16","b.start = 14 is refused, b.move(14, 16)","never an invalid state, not even for a moment"],"hl":[2]}},
      f: [["inv","mem","good","b.start = 14 is refused, b.move(14, 16)"]], note: "def move(self, start, end): · if not start < end: raise ValueError · self._start, self._end = start, end", m: ["10–12 becomes 14–16","b.start = 14 is refused, b.move(14, 16)","never an invalid state, not even for a moment"] },
    { tag: "RECAP", n: "Recap", h: "What do you take along?", 
      p: ["Python does not lock anything. One underscore says “internal”, two prevent collisions in subclasses. What is to be protected are rules, and they are kept where every change goes through: in a setter for one field, in an operation for several, and in `__post_init__` for values that never change. You begin with plain attributes, because a property can be put in their place at any time without touching a caller.",
          "The boat is complete now: `seats` checks itself, also in the constructor, `free` is calculated, `trips` comes out as a tuple, and a booking is moved in one step. Nobody writes `get_`. In an interview the question mostly is “how do you make something private in Python?”. The good answer begins with “not at all”, and then explains what one does instead. The next lesson derives one class from another, and there the two underscores get their use."],
      c: ["key","Name what is internal, keep the rules in one place, give no inner objects away."], on: ["inv"], o: {"mem":{"l":"Recap","c":["ida.seats = -2","property → setter → rule","ValueError, and the boat is unchanged"],"hl":[2]}},
      f: [["inv","mem","good","property → setter → rule"]], note: "attribute → property → cached_property → method: the cheapest that fits", m: ["ida.seats = -2","property → setter → rule","ValueError, and the boat is unchanged"],
      table: [["Tool","Meaning"],["_name","internal, by convention"],["__name","renamed to _Class__name; against collisions, no secret"],["@property","calculated or guarded; can be added later"],["Setter","check, store under _name; use it in __init__ too"],["Inner lists","copy on the way in, tuple or view on the way out"],["cached_property","once per instance; del after a change"],["Several fields","one operation or a frozen value"]] },
  ],
  code: { title: 'PYTHON', name: "boat.py", src: `from types import MappingProxyType

class Boat:
    def __init__(self, name, seats, trips=()):
        self.name = name                                # no rule: a plain attribute
        self.seats = seats                              # through the setter: checked here too
        self._taken = 0
        self._trips = list(trips)                       # a copy on the way in
        self._prices = {"hour": 12, "day": 60}

    @property
    def seats(self): return self._seats
    @seats.setter
    def seats(self, n):
        if n < 1: raise ValueError(f"seats must be at least 1, not {n}")
        self._seats = n

    @property
    def free(self): return self.seats - self._taken     # calculated, always right
    @property
    def trips(self): return tuple(self._trips)          # a copy on the way out
    @property
    def prices(self): return MappingProxyType(self._prices)     # a view, cannot be written to

    def board(self, people):                            # an operation that knows the rule
        if people > self.free: raise ValueError(f"only {self.free} seats free")
        self._taken += people

def attempt(what, f):
    try: f(); print(f"{what}: done")
    except (AttributeError, TypeError, ValueError) as e: print(f"{what}: {type(e).__name__}: {e}")

ida = Boat("Ida", 4)
attempt("Boat with -2", lambda: Boat("Tub", -2))
attempt("seats = -2", lambda: setattr(ida, "seats", -2))
attempt("board 3", lambda: ida.board(3))
attempt("board 2", lambda: ida.board(2))
attempt("free = 9", lambda: setattr(ida, "free", 9))
attempt("trips.append", lambda: ida.trips.append("moon"))
def cheaper(): ida.prices["hour"] = 1
attempt("prices[...] =", cheaper)
print(ida.seats, ida.free, ida.trips, dict(ida.prices))
ida._seats = -2                                         # nobody prevents it: a convention, not a lock
print("with force:", ida.seats)`, out: `Boat with -2: ValueError: seats must be at least 1, not -2
seats = -2: ValueError: seats must be at least 1, not -2
board 3: done
board 2: ValueError: only 1 seats free
free = 9: AttributeError: property 'free' of 'Boat' object has no setter
trips.append: AttributeError: 'tuple' object has no attribute 'append'
prices[...] =: TypeError: 'mappingproxy' object does not support item assignment
4 1 () {'hour': 12, 'day': 60}
with force: -2
` },
  codes: [{ title: 'PYTHON', name: "underscores.py", src: `from functools import cached_property

class Boat:
    def __init__(self): self.__log = ["boat"]
    def boat_log(self): return self.__log
class Canoe(Boat):
    def __init__(self):
        super().__init__()
        self.__log = ["canoe"]                          # a different real name
c = Canoe()
print(c.boat_log(), vars(c))
print(hasattr(c, "__log"), c._Boat__log)                # a string is not rewritten

class Report:
    runs = 0
    def __init__(self, data): self.data = data
    @cached_property
    def total(self):
        Report.runs += 1
        return sum(self.data)
r = Report([1, 2, 3])
print(r.total, r.total, "calculated:", Report.runs, "| in the dict:", "total" in vars(r))
r.data.append(4); print("after a change still", r.total)
del r.total; print("after del", r.total, "calculated:", Report.runs)

class Hidden:
    @property
    def free(self): return self.takn                    # a typing error inside
h = Hidden()
print("hasattr says", hasattr(h, "free"))
try: h.free
except AttributeError as e: print("the real name:", e.name)

class Loud:
    def __init__(self): self.seats = 4
    @property
    def seats(self): return self._seats
    @seats.setter
    def seats(self, n): self._seats = n
class Small(Loud):
    @property
    def seats(self): return 2                           # a new property, without the setter
try: Small()
except AttributeError as e: print(e)
class Right(Loud):
    @Loud.seats.getter
    def seats(self): return min(self._seats, 2)         # a copy with another getter, the setter stays
print(Right().seats)`, out: `['boat'] {'_Boat__log': ['boat'], '_Canoe__log': ['canoe']}
False ['boat']
6 6 calculated: 1 | in the dict: True
after a change still 6
after del 10 calculated: 2
hasattr says False
the real name: takn
property 'seats' of 'Small' object has no setter
2
` }, { title: 'PYTHON', name: "booking.py", src: `from dataclasses import FrozenInstanceError, dataclass, replace

class Stuck:
    """One setter per field: the rule concerns both."""
    def __init__(self, start, end): self._start, self._end = start, end
    @property
    def start(self): return self._start
    @start.setter
    def start(self, v):
        if not v < self._end: raise ValueError(f"{v} to {self._end}")
        self._start = v
try: Stuck(10, 12).start = 14
except ValueError as e: print("refused in between:", e)

@dataclass(frozen=True)
class Period:
    start: int
    end: int
    def __post_init__(self):
        if not self.start < self.end: raise ValueError(f"{self.start} to {self.end}")

class Booking:
    def __init__(self, boat, period): self.boat, self.period = boat, period
b = Booking("Ida", Period(10, 12))
old = b.period
b.period = Period(14, 16)                               # exchanged as a whole
print(b.period, "| the old one is unchanged:", old)
for what in (lambda: Period(12, 10), lambda: replace(old, end=5), lambda: setattr(old, "end", 20)):
    try: what()
    except (ValueError, FrozenInstanceError) as e: print(type(e).__name__, e)
print({old: "morning"}[Period(10, 12)])                 # equal content, equal key`, out: `refused in between: 14 to 12
Period(start=14, end=16) | the old one is unchanged: Period(start=10, end=12)
ValueError 12 to 10
ValueError 10 to 5
FrozenInstanceError cannot assign to field 'end'
morning
` }],
  quiz: [["What does `self.__log` in the class Boat do?",["It makes the attribute private","The compiler renames it to _Boat__log","It makes it read-only"],1,"Against collisions in subclasses. Whoever knows the long name gets there."],["Why does `__init__` say self.seats = seats and not self._seats = seats?",["It is faster","So that construction goes through the same check","Otherwise a recursion arises"],1,"Otherwise Boat(\"Tub\", -2) would work, and only a later assignment would be refused."],["A property makes an HTTP call. What do you do?",["Turn it into a method with a verb","Add a setter","Nothing, that is what properties are for"],0,"An attribute promises to be cheap and harmless. Parentheses warn the reader."]],
  cheat: ["`_x`: internal by convention. `__x`: renamed to `_Class__x`, against collisions in subclasses.","Plain attributes first; a property can replace them later without changing a caller. No `get_x()`.","`@property` / `@x.setter`, same function name, stored under `_x`, also assigned through in `__init__`.","No setter: `AttributeError … has no setter`. A new `@property` in a subclass drops the setter.","Inner lists: `list(x)` on the way in, `tuple(…)` or `MappingProxyType` on the way out.","`cached_property`: once, in the `__dict__`; `del` to renew; no lock since 3.12; not with plain slots.","AttributeError inside a property: `hasattr` says False. Look at `e.name`.","Rule over several fields: one operation, or a frozen dataclass exchanged as a whole."],
}),
/* == end encapsulation-properties == */
/* == classes-instances == */
'classes-instances': lesson({
  min: 34,
  learn: ["Explain what the class object and the instance are, and what each of them stores","Trace what happens between Boat(...) and the finished object","Tell reading an attribute from writing one, and avoid the shared list","Choose between instance, class and static method","Offer further ways of construction with classmethod","Write a __repr__ that helps, and decide when no class is needed"],
  met: ["Input", "Operation", "Result"],
  boxes: [["cls","Class object","layers","Boat"],["inst","Instance","cube","ida"],["new","__new__","sparkle","creates"],["init","__init__","gear","fills in"],["meth","Methods","code","self, cls or nothing"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Two objects", h: "What is there after class Boat?", 
      p: ["A boat rental writes `class Boat:` with a few methods, and then `ida = Boat(\"Ida\", 4)`. In many languages a class is a plan that exists only in the source code. In Python it is an **object**: after the `class` statement there is something in memory, bound to the name `Boat`, that you can print, pass to a function or put into a dictionary. Calling it gives a second object, the instance. Its type is the class, and the type of the class is `type`.",
          "Each of them has a place of its own for its data. The **class** keeps what all the boats have in common: the methods and things like `HARBOUR = \"Ulm\"`. The **instance** keeps only what makes this boat different: name and seats. Ten thousand boats have ten thousand small dictionaries, but each method exists once. Whoever has this picture in mind, one shelf for all and one drawer per boat, can answer almost every question of this lesson by drawing arrows."],
      c: ["key","The class is an object with the common things. The instance has only its own data and points to its class."], on: ["cls"], o: {"mem":{"l":"Two objects","c":["ida = Boat(\"Ida\", 4)","type(ida), type(Boat)","Boat, type: both are objects"],"hl":[2]}},
      f: [["cls","mem","good","type(ida), type(Boat)"]], note: "vars(Boat) → methods, HARBOUR      vars(ida) → {'name': 'Ida', 'seats': 4}", m: ["ida = Boat(\"Ida\", 4)","type(ida), type(Boat)","Boat, type: both are objects"] },
    { tag: "THEORY", n: "The class body", h: "When does the code in the class run?", 
      p: ["At once, from top to bottom, when the `class` statement is reached. The body is ordinary code: it can contain a `print`, an `if` or a loop. Python runs it with an empty dictionary as its namespace, and every name that is assigned there, also by `def`, lands in it. At the end `type(name, bases, namespace)` makes the class object out of it. So `def` in a class creates a normal function, and nothing else, which is stored under its name in the class.",
          "Two consequences surprise people. A default or a list in the body is created **once**, when the module is imported, and not for each instance. And the names of the body are not visible inside the methods: a method sees its local names, the module and the built-in names, but not its class. `HARBOUR` alone gives a `NameError` there; you write `self.HARBOUR` or `Boat.HARBOUR`. The same holds for the inner part of a comprehension in the class body."],
      c: ["key","The body runs once, like a function without a call. Its names become the attributes of the class."], on: ["cls"], o: {"mem":{"l":"The class body","c":["class Boat: HARBOUR = \"Ulm\"; def where(self): return HARBOUR","the method looks in local, module, built-in","NameError: write self.HARBOUR"],"hl":[2]}},
      f: [["cls","mem","good","the method looks in local, module, built-in"]], note: "class Boat: …   ≡   Boat = type(\"Boat\", (), {\"HARBOUR\": \"Ulm\", \"where\": where})", m: ["class Boat: HARBOUR = \"Ulm\"; def where(self): return HARBOUR","the method looks in local, module, built-in","NameError: write self.HARBOUR"] },
    { tag: "THEORY", n: "Creation", h: "What happens in Boat(\"Ida\", 4)?", 
      p: ["Calling a class is calling an object, so `type.__call__` runs. It does two things. First `obj = Boat.__new__(Boat, \"Ida\", 4)`: an empty instance is created, nearly always by `object.__new__`. Then, **if** `obj` is an instance of `Boat`, `obj.__init__(\"Ida\", 4)` fills it in. Finally `obj` is returned. So `__init__` is not really the constructor: when it begins, the object is already there, as `self`.",
          "From this three rules follow. `__init__` must return `None`, or you get a `TypeError`, for its result would be thrown away. If `__new__` returns something else, such as a number, `__init__` is skipped. And if `__init__` raises, there is no object for the caller: the half-finished one is dropped. That makes `__init__` the right place to refuse nonsense, such as a boat with minus two seats: then no invalid boat can ever exist."],
      c: ["key","`__new__` creates, `__init__` fills in. Raise in `__init__`, and no invalid object ever reaches the caller."], on: ["new"], o: {"mem":{"l":"Creation","c":["Boat(\"Ida\", -2)","__new__ creates, __init__ raises ValueError","the caller gets no boat at all"],"hl":[2]}},
      f: [["new","mem","good","__new__ creates, __init__ raises ValueError"]], note: "obj = Boat.__new__(Boat, \"Ida\", 4) → obj.__init__(\"Ida\", 4) → return obj", m: ["Boat(\"Ida\", -2)","__new__ creates, __init__ raises ValueError","the caller gets no boat at all"] },
    { tag: "CONCEPT", n: "self", h: "Where does self come from?", 
      p: ["From the dot. `ida.rent(2)` looks for `rent`, does not find it in the boat, but finds a function in the class, and because it was reached **through an instance**, Python ties the two together into a *bound method*. The call then hands over the instance as the first argument: `Boat.rent(ida, 2)`. Both lines do the same. So `self` is no keyword but an ordinary parameter, and the name is only a convention that everybody keeps.",
          "Now two error messages explain themselves. “takes 1 positional argument but 2 were given” means that `self` is missing in the `def`: the second one is the boat. And a bare `name` inside a method is a local or global variable, never an attribute, so you always write `self.name`. A bound method is an object too: `callback = ida.rent` remembers its boat, and the boat stays alive as long as somebody keeps the callback. How the dot does that is shown by the lesson “Descriptors”."],
      c: ["key","`ida.rent(2)` is `Boat.rent(ida, 2)`. The dot supplies `self`."], on: ["meth"], o: {"mem":{"l":"self","c":["def rent(hours): … and ida.rent(2)","the boat is handed over as well","TypeError: takes 1 argument but 2 were given"],"hl":[2]}},
      f: [["meth","mem","good","the boat is handed over as well"]], note: "m = ida.rent; m.__self__ is ida; m.__func__ is Boat.rent", m: ["def rent(hours): … and ida.rent(2)","the boat is handed over as well","TypeError: takes 1 argument but 2 were given"] },
    { tag: "CONCEPT", n: "Read and write", h: "Why is reading not the mirror of writing?", 
      p: ["**Reading** `ida.HARBOUR` asks the instance first and then the class with its parents; the first hit counts. **Writing** `ida.HARBOUR = \"Bonn\"` does not search at all: it puts the value into the drawer of this one boat. From now on this boat shows Bonn, all the others still Ulm, and `del ida.HARBOUR` uncovers the common value again. The class attribute is *shadowed*, not changed. So class attributes are good default values.",
          "The combination of both is treacherous: `self.count += 1` means `self.count = self.count + 1`. It **reads** from the class and **writes** into the instance. The common counter stays 0 for ever, and each boat has a 1 of its own. To change something common, name the class: `Boat.count += 1` counts all boats, `type(self).count += 1` counts per concrete class. Set all the instance attributes in `__init__`, even if the value is only `None`: then a reader sees them all in one place."],
      c: ["warn","`self.count += 1` reads from the class and writes into the instance. Change common values through the class."], on: ["inst"], o: {"mem":{"l":"Read and write","c":["Boat.count is 0, then self.count += 1 in two boats","read 0 above, write 1 below","Boat.count is still 0"],"hl":[2]}},
      f: [["inst","mem","good","read 0 above, write 1 below"]], note: "Boat.count += 1        # common      type(self).count += 1   # per class", m: ["Boat.count is 0, then self.count += 1 in two boats","read 0 above, write 1 below","Boat.count is still 0"] },
    { tag: "PROBLEM", n: "The shared list", h: "Why does Ida have the trips of Max?", 
      p: ["`class Boat: trips = []` looks like “every boat has a list of trips”. It means: **the class** has one list. `self.trips.append(\"lake\")` only reads `self.trips`, finds the list in the class, and changes this one object. Nothing is assigned, so nothing gets into the drawer of the boat. All boats show the same trips. With a number the error would have been visible at once, with a list everything seems to work, as long as there is only one boat, for example in the test.",
          "The remedy is one line in `__init__`: `self.trips = []`. It runs for each boat and creates a new list each time. The same trap sits in default arguments, `def __init__(self, trips=[])`: this list, too, is created once. Use `None` as the default. Related is the opposite error: `self.trips = trips` stores the list of the **caller**, who may go on changing it. If the boat should have its own, copy it: `self.trips = list(trips)`. A dataclass refuses a mutable default with an error."],
      c: ["warn","Mutable things belong into `__init__`. In the class body there is only one for all."], bad: ["cls"], o: {"mem":{"l":"The shared list","c":["two boats, a.trips.append(\"lake\")","found in the class, changed in place","b.trips == [\"lake\"]"],"hl":[2]}},
      f: [["cls","mem","bad","found in the class, changed in place"]], note: "def __init__(self, name, trips=()): self.trips = list(trips)", m: ["two boats, a.trips.append(\"lake\")","found in the class, changed in place","b.trips == [\"lake\"]"] },
    { tag: "CONCEPT", n: "Three kinds", h: "self, cls or nothing?", 
      p: ["Most methods work with one object and take `self`. A `@classmethod` takes the **class** on which it was called, by custom `cls`; it does not need an object yet, or it changes something common. A `@staticmethod` gets nothing and is a normal function that lives in the class because it belongs there by its subject. All three can be called on the class and on an instance. Since 3.10 static methods can also be called directly inside the class body.",
          "To choose, ask what the body uses. Does it use `self`? Instance method. Does it create objects or read class attributes? `classmethod`, for then a subclass gets its own kind: `SailingBoat.from_text(…)` gives a `SailingBoat`. None of it? Then a plain function in the module is mostly the better place; a class is not a drawer for functions. A `staticmethod` is worthwhile if subclasses should be able to replace it, or if it is part of the vocabulary of the class."],
      c: ["key","Uses `self`: instance method. Creates objects: `classmethod`. Uses nothing: mostly a function in the module."], on: ["meth"], o: {"mem":{"l":"Three kinds","c":["SailingBoat.from_text(\"Ida;4\")","cls is SailingBoat","a SailingBoat, without any code in the subclass"],"hl":[2]}},
      f: [["meth","mem","good","cls is SailingBoat"]], note: "@classmethod · def from_text(cls, text): name, seats = text.split(\";\"); return cls(name, int(seats))", m: ["SailingBoat.from_text(\"Ida;4\")","cls is SailingBoat","a SailingBoat, without any code in the subclass"] },
    { tag: "SOLUTION", n: "More ways in", h: "How do you offer several constructors?", 
      p: ["Python has one `__init__` per class, no overloading. The tempting way out is an `__init__(self, name=None, text=None, row=None, file=None)` with many `if`s, in which nobody knows any more which combinations are allowed. Better: `__init__` takes the finished fields, as simple as possible, and every other way gets a **name of its own** as a classmethod: `Boat.from_text(\"Ida;4\")`, `Boat.from_row(row)`. Such names say more than overloading does. You know them already: `dict.fromkeys`, `date.fromisoformat`, `datetime.now`.",
          "Every one of these ways ends in `cls(…)` and therefore passes the same checks. So there is exactly one place that decides what a valid boat is. Reading files or asking the network does not belong into `__init__` either: an object that needs the internet in order to exist can hardly be tested. And an asynchronous construction is not possible in `__init__` at all, as it cannot `await`; there an `async` classmethod, `await Boat.load(7)`, is the usual form."],
      c: ["key","One plain `__init__` with the finished fields, and named classmethods for all other ways."], on: ["init"], o: {"mem":{"l":"More ways in","c":["\"Ida;4\" from a file","Boat.from_text → cls(\"Ida\", 4)","the same checks as for Boat(\"Ida\", 4)"],"hl":[2]}},
      f: [["init","mem","good","Boat.from_text → cls(\"Ida\", 4)"]], note: "Boat(\"Ida\", 4) · Boat.from_text(\"Ida;4\") · Boat.from_row(row) · await Boat.load(7)", m: ["\"Ida;4\" from a file","Boat.from_text → cls(\"Ida\", 4)","the same checks as for Boat(\"Ida\", 4)"] },
    { tag: "CONCEPT", n: "When __new__?", h: "Who has to write __new__?", 
      p: ["Hardly anybody. There are two honest reasons. First, **immutable** parents: a `str` or `int` gets its value at birth, and in `__init__` it is too late. `class Code(str)` that wants to store capital letters must do so in `__new__`: `return super().__new__(cls, text.upper())`. Second, if the call should *not always* give a new object: a cache that hands out the same `Colour(\"red\")` each time, or a subclass chosen by the arguments, as `pathlib.Path` does on Windows and Linux.",
          "In the second case a trap is waiting. `type.__call__` runs `__init__` after **every** call, also if `__new__` returned an old object from the cache. Then the counter of the existing boat is set back to 0 without a word. So either write no `__init__` and fill in the new object in `__new__`, or leave the whole thing and take a function: `def get_colour(name)` with a cache in front of an ordinary class surprises nobody. The lesson “Singleton” compares the variants."],
      c: ["warn","`__init__` runs again even if `__new__` returns an old object."], bad: ["new"], o: {"mem":{"l":"When __new__?","c":["Colour(\"red\") twice, cached in __new__","__init__ runs twice","the same object, set back the second time"],"hl":[2]}},
      f: [["new","mem","bad","__init__ runs twice"]], note: "class Code(str): · def __new__(cls, text): return super().__new__(cls, text.upper())", m: ["Colour(\"red\") twice, cached in __new__","__init__ runs twice","the same object, set back the second time"] },
    { tag: "CONCEPT", n: "repr & str", h: "What does a boat look like in the log?", 
      p: ["Without your help like this: `<__main__.Boat object at 0x7f3a…>`. In a list of 50 boats that is useless. `__repr__` is the text for **developers**: unambiguous, if possible like the call that would create the object, `Boat('Ida', seats=4)`. It appears in the REPL, in the debugger, in assertion errors of pytest, in log lines and for each element when a list is printed. `__str__` is the text for **users**; `print` and f-strings use it, and if it is missing, they take `__repr__`.",
          "So write `__repr__` first, and `__str__` only if somebody other than you will read it. Use `{self.name!r}` for the parts, so that the text `4` can be told from the number 4, and `type(self).__name__` instead of the written name, so that subclasses show their own. A repr must be cheap and must never raise: the debugger calls it also for half-finished objects. And it must not contain secrets, for it lands in the log. A dataclass writes it for you."],
      c: ["key","Always `__repr__`, looking like the call. `__str__` only for people who do not program."], on: ["inst"], o: {"mem":{"l":"repr & str","c":["print([ida])","the list calls repr(ida)","[Boat('Ida', seats=4)] instead of an address"],"hl":[2]}},
      f: [["inst","mem","good","the list calls repr(ida)"]], note: "def __repr__(self): return f\"{type(self).__name__}({self.name!r}, seats={self.seats})\"", m: ["print([ida])","the list calls repr(ida)","[Boat('Ida', seats=4)] instead of an address"] },
    { tag: "THEORY", n: "The drawer", h: "What does an instance cost?", v: "Python 3.13", 
      p: ["Formally every instance has a dictionary, `ida.__dict__`. But Python saves. All boats have the same **names** of attributes, so these are stored only once, in the class, and each boat keeps only its values. Since 3.13 they usually stand directly in the object, without any dictionary; it is made only when somebody asks for it with `vars(ida)`. For three attributes a boat then needs roughly a hundred bytes, not counting the values themselves.",
          "This works only as long as the boats are built **alike**: the same attributes in the same order, all of them set in `__init__`. Whoever adds `self.note` to some boats later, in different orders, loses a part of the saving, and the interpreter can no longer shorten the access `self.seats` so well. Setting an unknown name is allowed, and so `ida.seat = 5` with a missing s goes unnoticed. If this matters, or if there are millions of objects, take `__slots__`; the module “Advanced OOP” measures it."],
      c: ["key","Same attributes, same order, all in `__init__`: smaller, faster, and readable in one place."], on: ["inst"], o: {"mem":{"l":"The drawer","c":["10,000 boats with 3 attributes","names once in the class, values in each boat","ida.seat = 5 is still accepted, a typing error"],"hl":[2]}},
      f: [["inst","mem","good","names once in the class, values in each boat"]], note: "vars(ida) is ida.__dict__        # creates the dictionary if it was not there", m: ["10,000 boats with 3 attributes","names once in the class, values in each boat","ida.seat = 5 is still accepted, a typing error"] },
    { tag: "CONCEPT", n: "Asking the kind", h: "isinstance or type(x) ==?", 
      p: ["`isinstance(x, Boat)` also says yes for a `SailingBoat`, and so it should: whoever works with boats can also work with sailing boats. `type(x) is Boat` demands exactly this class and breaks as soon as somebody derives from it, or a test passes a stand-in. The exact form is right in few places, such as serialisation, where the class name is written down. `isinstance` also takes a tuple, `isinstance(x, (int, float))`, or since 3.10 `int | float`. Keep in mind that `True` is an `int` as well.",
          "Before you ask at all: do you need the answer? A chain of `if isinstance(x, Boat) … elif isinstance(x, Canoe)` in many places means that the difference belongs **into** the classes, as a method that each of them has. Then a third kind of boat needs no change in the chain. Asking is fine at the edges: when data comes in from outside, and in `__eq__`, where a foreign type gets `NotImplemented`. And `match` offers a readable form for it."],
      c: ["key","`isinstance`, not `type() ==`. And if you ask often, a method is missing."], on: ["cls"], o: {"mem":{"l":"Asking the kind","c":["type(x) is Boat with a SailingBoat","exact comparison","False, although it is a boat"],"hl":[2]}},
      f: [["cls","mem","good","exact comparison"]], note: "isinstance(x, (Boat, Canoe))   ·   x.price(hours)   # better: each kind knows its own", m: ["type(x) is Boat with a SailingBoat","exact comparison","False, although it is a boat"] },
    { tag: "TRADE-OFF", n: "Class or not?", h: "Does everything need a class?", 
      p: ["No. A class is worthwhile if data and **rules** belong together: a boat cannot be rented twice at the same time, and only its own methods change the state. It is worthwhile if there are many things with a state of their own, several kinds with the same interface, or something with a beginning and an end, such as a connection. A class with `__init__` and one single method, used only once, is a function in disguise: `PriceCalculator(hours).calculate()` is `price(hours)`.",
          "If only fields belong together without rules, take a `@dataclass` or a `NamedTuple`; that is a class too, but without the typing work. For loose data from JSON a `dict` is enough, as long as it is passed through only a few functions. The sign for the opposite direction: ten functions that all take the same dictionary as their first argument. That is a class that nobody has written down yet, and the first argument is its `self`."],
      c: ["key","State plus rules: class. Only fields: dataclass. Only calculation: function."], on: ["cls"], o: {"mem":{"l":"Class or not?","c":["class with __init__ and one method","no state between calls","a function says it in one line"],"hl":[2]}},
      f: [["cls","mem","good","no state between calls"]], note: "@dataclass · class Booking: boat: str; hours: int = 1", m: ["class with __init__ and one method","no state between calls","a function says it in one line"] },
    { tag: "RECAP", n: "Recap", h: "What do you take along?", 
      p: ["The class is an object with the common things, the instance a drawer with its own. The body runs once. `Boat(\"Ida\", 4)` creates with `__new__` and fills in with `__init__`, and whoever raises there prevents an invalid boat. The dot hands over `self`. Reading searches upwards, writing stays below, and a mutable thing in the class body belongs to all. Further ways of construction are classmethods, and `__repr__` makes the log readable.",
          "The rental now has a `Boat` that refuses negative seats, its own list of trips per boat, `Boat.from_text` for the old file, and a line in the log that says which boat is meant. What is still missing: anybody can write `ida.seats = -2` afterwards, and the check in `__init__` does not notice. In other languages one would now write getters and setters. Python has something better for it, and that is the next lesson."],
      c: ["key","Common things in the class, own things in `__init__`, and a repr for every class."], on: ["cls"], o: {"mem":{"l":"Recap","c":["Boat.from_text(\"Ida;4\")","cls → __new__ → __init__ → check","Boat('Ida', seats=4)"],"hl":[2]}},
      f: [["cls","mem","good","cls → __new__ → __init__ → check"]], note: "read: instance → class → parents      write: always the instance", m: ["Boat.from_text(\"Ida;4\")","cls → __new__ → __init__ → check","Boat('Ida', seats=4)"],
      table: [["Topic","Rule"],["Creation","__new__ creates, __init__ fills in and refuses"],["self","supplied by the dot: Boat.rent(ida, 2)"],["Common value","change it with Boat.x = …, not with self.x"],["List in the body","one for all; create it in __init__"],["Methods","self for one, cls for constructors, static rarely"],["Constructors","one plain __init__, named classmethods"],["repr","like the call, with !r and type(self).__name__"]] },
  ],
  code: { title: 'PYTHON', name: "boats.py", src: `class Boat:
    HARBOUR = "Ulm"                                     # common
    count = 0

    def __init__(self, name, seats, trips=()):
        if seats < 1: raise ValueError(f"{name}: {seats} seats")
        self.name, self.seats = name, seats
        self.trips = list(trips)                        # a list of its own, not that of the caller
        Boat.count += 1                                 # through the class

    @classmethod
    def from_text(cls, text):
        name, seats = text.split(";")
        return cls(name, int(seats))                    # cls: the class on which it was called

    @staticmethod
    def price(hours): return 12 * hours

    def rent(self, hours, where):
        self.trips.append(where)
        return self.price(hours)

    def __repr__(self): return f"{type(self).__name__}({self.name!r}, seats={self.seats})"

class SailingBoat(Boat): pass

ida, max_ = Boat("Ida", 4), SailingBoat.from_text("Max;2")
print([ida, max_], Boat.count)
print(ida.rent(2, "lake"), Boat.rent(ida, 1, "river"), ida.trips, max_.trips)

ida.HARBOUR = "Bonn"                                    # covers the common value for this boat only
print(ida.HARBOUR, max_.HARBOUR, vars(ida))
del ida.HARBOUR
print(ida.HARBOUR)
try: Boat("Tub", -2)
except ValueError as e: print("refused:", e, "| count is still", Boat.count)
m = ida.rent
print(m.__self__ is ida, m.__func__ is Boat.rent, type(ida) is Boat, type(Boat) is type)`, out: `[Boat('Ida', seats=4), SailingBoat('Max', seats=2)] 2
24 12 ['lake', 'river'] []
Bonn Ulm {'name': 'Ida', 'seats': 4, 'trips': ['lake', 'river'], 'HARBOUR': 'Bonn'}
Ulm
refused: Tub: -2 seats | count is still 2
True True True True
` },
  codes: [{ title: 'PYTHON', name: "creation.py", src: `class Traced:
    print("the body runs, once")
    def __new__(cls, *args):
        print("  __new__ ", cls.__name__, args)
        return super().__new__(cls)
    def __init__(self, x):
        print("  __init__", x)
        self.x = x
print("x =", Traced(5).x)

def by_hand(cls, *args):
    """What type.__call__ does."""
    obj = cls.__new__(cls, *args)
    if isinstance(obj, cls): obj.__init__(*args)
    return obj
print("x =", by_hand(Traced, 6).x)

class Code(str):                                        # immutable: the value has to be right at birth
    def __new__(cls, text): return super().__new__(cls, text.upper())
print(Code("ulm-7"), isinstance(Code("x"), str))

class Cached:
    seen = {}
    def __new__(cls, name):
        if name not in cls.seen: cls.seen[name] = super().__new__(cls)
        return cls.seen[name]
    def __init__(self, name): self.name, self.used = name, 0      # runs each time!
a = Cached("red"); a.used = 3
b = Cached("red")
print("same object:", a is b, "| used:", a.used, "(set back)")`, out: `the body runs, once
  __new__  Traced (5,)
  __init__ 5
x = 5
  __new__  Traced (6,)
  __init__ 6
x = 6
ULM-7 True
same object: True | used: 0 (set back)
` }, { title: 'PYTHON', name: "traps.py", src: `class Shared:
    trips = []                                          # one list, in the class
    count = 0
    def go(self, where):
        self.trips.append(where)                        # reads only: changes the common list
        self.count += 1                                 # reads above, writes below
a, b = Shared(), Shared()
a.go("lake"); b.go("river")
print("trips of b:", b.trips, "| own entries:", vars(b), "| Shared.count:", Shared.count)

class Boat:
    HARBOUR = "Ulm"
    def where(self): return HARBOUR                     # the class body is not a scope for methods
    def right(self): return self.HARBOUR
try: Boat().where()
except NameError as e: print(type(e).__name__, "|", Boat().right())

class Wrong:
    def rent(hours): return hours                       # self is missing
try: Wrong().rent(2)
except TypeError as e: print(e)

class Returns:
    def __init__(self): return 5
try: Returns()
except TypeError as e: print(e)

boat = Boat()
boat.harbor = "Bonn"                                    # a typing error is a new attribute
print(vars(boat), boat.HARBOUR)
print(isinstance(True, int), type(True) is int, isinstance(5, int | str))`, out: `trips of b: ['lake', 'river'] | own entries: {'count': 1} | Shared.count: 0
NameError | Ulm
Wrong.rent() takes 1 positional argument but 2 were given
__init__() should return None, not 'int'
{'harbor': 'Bonn'} Ulm
True False True
` }],
  quiz: [["What runs first in Boat(\"Ida\", 4)?",["__init__","__new__","the class body"],1,"__new__ creates the object, __init__ fills it in. The body ran long ago, once."],["count = 0 stands in the class, self.count += 1 in a method. What happens?",["The common counter grows","An error","The instance gets its own count, the class keeps 0"],2,"Read above, written below. Use Boat.count += 1."],["How do you offer “a boat from a line of text”?",["A second __init__","A classmethod from_text that returns cls(…)","A global function with type checks"],1,"It has a name, and subclasses get their own kind."]],
  cheat: ["Class: methods and common values, once. Instance: own values. `type(ida) is Boat`, `type(Boat) is type`.","`Boat(…)`: `__new__` creates → `__init__` fills in (returns None). Raise there: no invalid object.","`ida.rent(2)` is `Boat.rent(ida, 2)`. Inside always `self.name`.","Read: instance → class → parents. Write: always the instance. Common: `Boat.count += 1`.","Lists and dicts into `__init__`, default `None` or `()`, copy those of the caller.","`self` one object · `cls` constructors · static: mostly better a function.","`__repr__`: `f\"{type(self).__name__}({self.name!r})\"`. Never expensive, never secrets.","`isinstance`, not `type() ==`. Only fields: `@dataclass`. Only calculation: function."],
}),
/* == end classes-instances == */
/* == inheritance-mro == */
'inheritance-mro': lesson({
  min: 36,
  learn: ["Say what a subclass inherits and how overriding works","Use super() and explain why it is not simply “my parent”","Work out the order of a diamond by hand with C3","Write cooperative __init__ methods and mixins","Recognise the traps: fragile base classes, dict subclasses, Square and Rectangle","Decide when inheritance is right, and mark it with @override and @final"],
  met: ["Input", "Operation", "Result"],
  boxes: [["base","Boat","layers","base class"],["sail","Sailing","flag","mast(), check()"],["motor","Motor","gear","fuel, check()"],["sub","MotorSailer","user","both parents"],["mro","__mro__","list","the order"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Is a", h: "What does a sailing boat get from Boat?", 
      p: ["The rental has a class `Boat` and now buys sailing boats and motor boats. Both have a name and seats, can be rented and have to be checked before they leave. `class Sailing(Boat):` says: a sailing boat **is a** boat. It has everything a boat has, and the class contains only what is new or different. Nothing is copied. If a name is not found in `Sailing`, Python goes on looking in `Boat`, and then in `object`, where every class ends.",
          "That gives two things at the same time, and it is good to keep them apart. One is **reuse**: the code for renting exists once. The other is a **promise**: wherever a boat is expected, a sailing boat may come. The second is the more important one. Whoever inherits only because a method would be handy gives a promise that he cannot keep. Then a difficult day comes: a motor sailer, which is both. This lesson builds it, and shows what Python does with two parents."],
      c: ["key","Inheritance is a promise: wherever a Boat is expected, a Sailing fits. Reuse is the by-product."], on: ["base"], o: {"mem":{"l":"Is a","c":["Sailing(\"Ida\", 4).rent(2)","rent is not in Sailing","found in Boat, called with the sailing boat as self"],"hl":[2]}},
      f: [["base","mem","good","rent is not in Sailing"]], note: "class Sailing(Boat): …        issubclass(Sailing, Boat) → True", m: ["Sailing(\"Ida\", 4).rent(2)","rent is not in Sailing","found in Boat, called with the sailing boat as self"] },
    { tag: "CONCEPT", n: "Overriding", h: "Which check() is called?", 
      p: ["If the subclass defines a method with the same name, this one is found first: it is *overridden*. What matters is always the class of the **object**, not the class in whose code the call stands. In `Boat.rent` there is a line `self.check()`. If a sailing boat is rented, this old line calls the new `Sailing.check`. So `Boat` can call things that were written years later. This is called polymorphism, and a program without long `if` chains rests on it.",
          "It works in Python without inheritance as well: everything that has a `check()` can be checked. What you must keep is the **signature**. Who overrides `check(self, strict=False)` as `check(self)` breaks every caller that hands over `strict`. Since 3.12 there is a marker, `@typing.override`. It does nothing when the program runs, but the type checker then complains if the method does not exist in the base class, for example after somebody has renamed it there."],
      c: ["key","The class of the object decides, also for calls inside the base class. Keep the signature."], on: ["sail"], o: {"mem":{"l":"Overriding","c":["Boat.rent calls self.check(), self is a Sailing","search begins at Sailing","Sailing.check runs"],"hl":[2]}},
      f: [["sail","mem","good","search begins at Sailing"]], note: "@override · def check(self, strict=False): …        # typing, 3.12", m: ["Boat.rent calls self.check(), self is a Sailing","search begins at Sailing","Sailing.check runs"] },
    { tag: "CONCEPT", n: "super()", h: "How do you extend instead of replace?", 
      p: ["A sailing boat is to be checked like a boat **and** its mast as well. `super().check()` calls the implementation that comes next, and you add your part: `return super().check() + [\"mast\"]`. You decide whether it runs before, after or not at all. That way the code of the base class is not copied, and if something is added there, the sailing boat gets it for free.",
          "The most frequent case is `__init__`. It is a method like any other: if `Sailing` defines its own, the one of `Boat` does **not** run by itself, unlike in Java. Who forgets `super().__init__(name, seats)` gets a sailing boat without a name, and the error appears only later: `AttributeError: 'Sailing' object has no attribute 'name'`. Call it first, so that the boat is complete before you add to it. If you have nothing to add, write no `__init__` at all; then the inherited one is taken."],
      c: ["key","`super().method()` and your own part. No `__init__` of the parent runs by itself."], on: ["sail"], o: {"mem":{"l":"super()","c":["Sailing.__init__ without super()","Boat.__init__ never runs","AttributeError: no attribute 'name', later"],"hl":[2]}},
      f: [["sail","mem","good","Boat.__init__ never runs"]], note: "def __init__(self, name, seats, mast): super().__init__(name, seats); self.mast = mast", m: ["Sailing.__init__ without super()","Boat.__init__ never runs","AttributeError: no attribute 'name', later"] },
    { tag: "PROBLEM", n: "The diamond", h: "What if a boat has two parents?", 
      p: ["The motor sailer inherits from `Sailing` **and** `Motor`, and both inherit from `Boat`. Drawn, that is a diamond. Each class has a `check()` that first calls the one of its parent. If they do that **by name**, `Boat.check(self)`, then the hull is checked twice: once by way of `Sailing`, once by way of `Motor`. For a list of checks it is a blemish. For an `__init__` that opens a connection or counts boats, it is an error.",
          "And if only the left parent is called, the motor is never checked. So a rule is needed by which every class has its turn **exactly once**, and the base class comes only after everybody who wants to build on it. Other languages forbid several parents for this reason, or allow them only for interfaces. Python allows them and answers with an order that it works out for every class: the *method resolution order*, `MotorSailer.__mro__`."],
      c: ["warn","Calling parents by name visits the common base class twice. Use `super()` everywhere instead."], bad: ["sub"], o: {"mem":{"l":"The diamond","c":["Sailing.check and Motor.check each call Boat.check(self)","two ways down the diamond","the hull is checked twice"],"hl":[2]}},
      f: [["sub","mem","bad","two ways down the diamond"]], note: "MotorSailer → (Sailing, Motor) → Boat", m: ["Sailing.check and Motor.check each call Boat.check(self)","two ways down the diamond","the hull is checked twice"] },
    { tag: "THEORY", n: "The order", h: "How does Python work out the MRO?", 
      p: ["By a procedure called **C3**, with three rules. A class comes before its parents. The parents keep the order in which they stand in the brackets. And what was true for a parent stays true for its children. It works like this: put the finished orders of all the parents side by side, and last the list of the parents themselves. Now take the **first** element of the first list that does not stand further **back** in any of the lists. Cross it out everywhere, and begin again.",
          "For the motor sailer: `[Sailing, Boat, object]`, `[Motor, Boat, object]`, `[Sailing, Motor]`. Sailing stands nowhere further back: take it. Next would be Boat, but it still stands behind Motor in the second list, so no. Motor: take it. Now Boat, then object. If no candidate is left, the demands contradict each other, and the class statement fails: `TypeError: Cannot create a consistent method resolution order (MRO)`."],
      c: ["key","Child before parent, left before right. A common base class comes after everybody who derives from it."], on: ["mro"], o: {"mem":{"l":"The order","c":["class MotorSailer(Sailing, Motor)","merge the orders of the parents","MotorSailer, Sailing, Motor, Boat, object"],"hl":[2]}},
      f: [["mro","mem","good","merge the orders of the parents"]], note: "[c.__name__ for c in MotorSailer.__mro__]", m: ["class MotorSailer(Sailing, Motor)","merge the orders of the parents","MotorSailer, Sailing, Motor, Boat, object"] },
    { tag: "THEORY", n: "The next one", h: "Whom does super() really call?", 
      p: ["Not “my parent” but **the next one in the MRO of the object**. `super()` in `Sailing.check` looks at what `self` is, finds `Sailing` in the order of *that* class, and goes on behind it. For a pure sailing boat the next one is `Boat`. For a motor sailer it is `Motor`, a class that `Sailing` has never heard of. The same line of code, two different targets.",
          "So the chain runs through the whole diamond like through beads on a string: MotorSailer, Sailing, Motor, Boat, each once. This is called *cooperative* inheritance, and it holds only if everybody joins in. If one class does not call `super()`, the chain breaks there, and all behind it are skipped without a message. The last one, `Boat`, does not call `super().check()`, since `object` has none; it is the **root** that ends the chain."],
      c: ["key","`super()` goes on in the MRO of the object. In a diamond the next one is a sister, not the parent."], on: ["mro"], o: {"mem":{"l":"The next one","c":["super().check() in Sailing, self is a MotorSailer","the one behind Sailing in this MRO","Motor.check, not Boat.check"],"hl":[2]}},
      f: [["mro","mem","good","the one behind Sailing in this MRO"]], note: "MotorSailer → Sailing → Motor → Boat        each exactly once", m: ["super().check() in Sailing, self is a MotorSailer","the one behind Sailing in this MRO","Motor.check, not Boat.check"] },
    { tag: "CONCEPT", n: "__init__ with two", h: "Who gets which argument?", 
      p: ["`Sailing` wants a `mast`, `Motor` wants `fuel`, `Boat` wants `name` and `seats`. Nobody knows who comes next. The solution is a custom: everybody takes **keyword** arguments, picks out its own, and passes the rest on. `def __init__(self, *, mast, **rest): super().__init__(**rest); self.mast = mast`. So `MotorSailer(name=\"Ida\", seats=6, mast=9, fuel=40)` arrives correctly with everyone, whatever the order.",
          "Three details make it reliable. The star forbids positional arguments, because their meaning would depend on the order of the classes. What nobody wants reaches `object.__init__`, which complains, and so a typing error such as `feul=40` is found. And the root may check that nothing is left over. If you cannot change a class because it comes from a library and does not pass anything on, then it has to stand last, or you do without a second parent. Dataclasses do **not** work in this way: they set their fields without calling `super().__init__`."],
      c: ["key","Keywords only, take your own, pass the rest on with `**rest`."], on: ["sub"], o: {"mem":{"l":"__init__ with two","c":["name, seats, mast, fuel","Sailing takes mast, Motor takes fuel, Boat the rest","everybody has its own, feul=40 is a TypeError"],"hl":[2]}},
      f: [["sub","mem","good","Sailing takes mast, Motor takes fuel, Boat the rest"]], note: "def __init__(self, *, fuel, **rest): super().__init__(**rest); self.fuel = fuel", m: ["name, seats, mast, fuel","Sailing takes mast, Motor takes fuel, Boat the rest","everybody has its own, feul=40 is a TypeError"] },
    { tag: "CONCEPT", n: "Mixins", h: "What is a parent that is no thing?", 
      p: ["A *mixin* gives an ability and is nothing by itself. `LogMixin` writes a line at each rental, `JsonMixin` adds `to_json()`. Nobody creates a `LogMixin()`. It has mostly no `__init__` and no fields, only methods that build on others: it relies on there being a `rent` behind it. Typical examples are `LoginRequiredMixin` in Django and `ThreadingMixIn` in `socketserver`.",
          "Its place is on the **left**: `class LoggedBoat(LogMixin, Boat)`. Only then does it stand before `Boat` in the order and can wrap its `rent` with `super().rent()`. On the right, `class LoggedBoat(Boat, LogMixin)`, `Boat.rent` is found first, calls no `super()`, and the mixin is simply never asked. No error message, no log. Keep mixins small, say in the docstring what they expect from the class, and do not use more than two or three: five of them in one line are a puzzle for everybody who reads it."],
      c: ["key","An ability, not a thing. On the left of the real class, and with `super()`."], on: ["sub"], o: {"mem":{"l":"Mixins","c":["class LoggedBoat(Boat, LogMixin)","Boat.rent is found first, without super()","the mixin never runs"],"hl":[2]}},
      f: [["sub","mem","good","Boat.rent is found first, without super()"]], note: "class LoggedBoat(LogMixin, Boat): pass        # left: it wraps Boat", m: ["class LoggedBoat(Boat, LogMixin)","Boat.rent is found first, without super()","the mixin never runs"] },
    { tag: "PROBLEM", n: "How super() knows", h: "Why must it not be super(type(self), self)?", v: "Python 3.12", 
      p: ["`super()` needs two things: the class **in which the code stands**, and the object. The compiler puts the class into a hidden variable `__class__` as soon as `super` appears in a method, and the object is the first argument. Somebody who wants to write it out by hand may think of `super(type(self), self)`. That is wrong: `type(self)` is the class of the *object*. With a subclass it gives the subclass again, the search ends in the same method, and the program runs into a `RecursionError`.",
          "From the mechanism it follows where `super()` fails. In a function that you attach to a class from outside there is no `__class__`: `RuntimeError: super(): __class__ cell not found`. In a generator expression or an inner function the first argument is another one. In list comprehensions it used to fail as well; since Python 3.12 these run in the function itself, and it works. In case of doubt fetch it before: `parent = super()`."],
      c: ["warn","Always the empty `super()`. `super(type(self), self)` runs in a circle as soon as there is a subclass."], bad: ["mro"], o: {"mem":{"l":"How super() knows","c":["super(type(self), self) in Sailing, self is a Racer","type(self) is Racer, the next one is Sailing","Sailing calls itself: RecursionError"],"hl":[2]}},
      f: [["mro","mem","bad","type(self) is Racer, the next one is Sailing"]], note: "super()  ≡  super(__class__, self)        # __class__: where the code stands", m: ["super(type(self), self) in Sailing, self is a Racer","type(self) is Racer, the next one is Sailing","Sailing calls itself: RecursionError"] },
    { tag: "PROBLEM", n: "Fragile base", h: "Why does my class break when Boat changes?", 
      p: ["`CountingCrate(Crate)` overrides `add` and `add_all` and counts in both. In the base class `add_all` happens to call `self.add` for each element. So everything is counted twice. If you work around it, by counting only in `add`, your class depends on an **inner detail** of the other. One day somebody makes `add_all` faster, without calling `add`, and your counter stands still. Both have done nothing wrong, and yet it is broken. This is the *fragile base class* problem.",
          "Inheritance sees the inside of its parent, and that is a much closer tie than a call. So rely only on what is documented as a place to hook in: “override `format_row`”. If you write a base class, say so, mark the rest with an underscore, and let methods not call each other unnoticed. In foreign classes that are not made for it, do not inherit: put the object **into** yours and pass on what you need. That is the subject of the next lesson."],
      c: ["warn","Whoever inherits depends on which method calls which. Override only what is meant for it."], bad: ["base"], o: {"mem":{"l":"Fragile base","c":["add_all calls add in the base class, both count","3 elements","the counter says 6"],"hl":[2]}},
      f: [["base","mem","bad","3 elements"]], note: "“Subclasses override format_row(); everything else is internal.”", m: ["add_all calls add in the base class, both count","3 elements","the counter says 6"] },
    { tag: "PROBLEM", n: "dict as a parent", h: "Why does update() ignore my __setitem__?", 
      p: ["`class LowerDict(dict)` with its own `__setitem__` that writes keys in small letters works for `d[\"A\"] = 1`. But `d.update(A=1)` and `LowerDict(A=1)` write the capital `A`, past your method. The built-in types are written in C, and their methods do not call the methods that you have overridden, except in few cases such as `__missing__`. It is the fragile base class again, only the other way round.",
          "For that reason the standard library has parents that are made for it. `collections.UserDict`, `UserList` and `UserString` are written in Python, and everything goes through the few basic methods. Or you derive from `collections.abc.MutableMapping`: you write five methods, `__getitem__`, `__setitem__`, `__delitem__`, `__iter__` and `__len__`, and get `update`, `get`, `pop`, `setdefault` and the rest built on top of them. Deriving from `dict` is fine if you only **add** something, for example `__missing__` or a further method."],
      c: ["warn","`dict.update` does not call your `__setitem__`. To change the behaviour, take `UserDict` or `MutableMapping`."], bad: ["base"], o: {"mem":{"l":"dict as a parent","c":["LowerDict(dict).update(A=1)","C code writes directly","the key \"A\" is there, in capital letters"],"hl":[2]}},
      f: [["base","mem","bad","C code writes directly"]], note: "from collections import UserDict        # update, setdefault, |= all go through __setitem__", m: ["LowerDict(dict).update(A=1)","C code writes directly","the key \"A\" is there, in capital letters"] },
    { tag: "THEORY", n: "Substitution", h: "Is a square a rectangle?", 
      p: ["In mathematics yes, in a program not necessarily. A `Rectangle` promises: I set the width, and the height stays as it is. A `Square(Rectangle)` has to change both, or it is no square any more. A function that stretches a rectangle to the width of the page and expects the height to be unchanged is now wrong, although it has not been touched. That is the **Liskov principle**: a subclass must be usable wherever the base class is expected, *without a surprise*.",
          "Put as a test: run the tests of the base class with the subclass. It may demand **less** and promise **more**, not the other way round. Signs of a violation are a method that raises `NotImplementedError` because “it does not make sense for me”, an additional compulsory argument, or `if isinstance(x, Square)` in the calling code. Often the quarrel disappears if nothing can be changed: a frozen rectangle has no “width is set”, and there a square is a perfectly good rectangle."],
      c: ["key","A subclass keeps every promise of the base class. It may demand less and give more."], on: ["base"], o: {"mem":{"l":"Substitution","c":["r.width = 10 with a Square","the height changes too","the caller calculates with the wrong area"],"hl":[2]}},
      f: [["base","mem","good","the height changes too"]], note: "run the tests of Boat with every subclass: they have to pass", m: ["r.width = 10 with a Square","the height changes too","the caller calculates with the wrong area"], hub: [["sys","solid-principles"]] },
    { tag: "TRADE-OFF", n: "Or not at all?", h: "When should you inherit?", 
      p: ["When three things come together: it **is** one, and for ever; the parent is **made** for it; and you need the promise, because somebody works with the base class. Good examples are your exceptions, an `Exporter` with one gap to be filled, classes of a framework. Do not inherit in order to save ten lines, nor for something that can change: a boat that gets a motor later would have to change its class. “Has a motor” is an attribute.",
          "Keep it flat: one level below the base class, perhaps two. In a tower of six classes you read a method in pieces, in six files. A healthy pattern: an abstract base class that says what is needed, and below it leaves that do not inherit from each other. Mark classes that nobody should derive from with `@typing.final`; the type checker enforces it. And for “everything that can be checked” you need no common parent, a `Protocol` is enough; that comes in the module “Advanced OOP”."],
      c: ["key","Is it one, for ever, and is the parent made for it? Otherwise put the object inside."], on: ["sub"], o: {"mem":{"l":"Or not at all?","c":["a boat gets a motor in spring","class cannot be changed, an attribute can","boat.motor = Motor(40)"],"hl":[2]}},
      f: [["sub","mem","good","class cannot be changed, an attribute can"]], note: "@final · class Rowboat(Boat): …        # no further level", m: ["a boat gets a motor in spring","class cannot be changed, an attribute can","boat.motor = Motor(40)"] },
    { tag: "RECAP", n: "Recap", h: "What do you take along?", 
      p: ["A subclass contains only the difference. The class of the object decides which method runs. `super()` goes on in the MRO of this object, and this order is worked out by C3: child before parent, left before right, the common base class last. So in a diamond everybody has a turn exactly once, if everybody calls `super()` and passes on the arguments that are not its own. A mixin stands on the left.",
          "The motor sailer now has a name, a mast and a tank, and before it leaves, hull, motor and mast are checked, each once. In an interview you will be asked for the MRO of a diamond and for the meaning of `super()`. Draw the order, and say the sentence “the next one in the MRO, not the parent”. Then say why you would perhaps build it without a second parent: a boat **has** a motor. The next lesson does exactly that."],
      c: ["key","The next one in the MRO, not the parent. And inherit only what really is one."], on: ["mro"], o: {"mem":{"l":"Recap","c":["MotorSailer.check()","Sailing → Motor → Boat, each calls super()","['hull', 'motor', 'mast']"],"hl":[2]}},
      f: [["mro","mem","good","Sailing → Motor → Boat, each calls super()"]], note: "MotorSailer → Sailing → Motor → Boat → object", m: ["MotorSailer.check()","Sailing → Motor → Boat, each calls super()","['hull', 'motor', 'mast']"],
      table: [["Topic","Rule"],["Overriding","the class of the object decides; same signature"],["super()","next one in the MRO of the object; always without arguments"],["C3","child before parent, left before right"],["__init__","not automatic; keywords, pass on **rest"],["Mixin","ability without fields, on the left"],["dict, list","take UserDict or MutableMapping as the parent"],["Liskov","passes all the tests of the base class"]] },
  ],
  code: { title: 'PYTHON', name: "motorsailer.py", src: `class Boat:
    def __init__(self, *, name, seats, **rest):
        super().__init__(**rest)                        # object complains about what nobody wanted
        self.name, self.seats = name, seats
    def check(self): return ["hull"]                    # the root: no super().check()
    def rent(self): return f"{self.name}: {', '.join(self.check())} checked"

class Sailing(Boat):
    def __init__(self, *, mast, **rest):
        super().__init__(**rest)
        self.mast = mast
    def check(self): return super().check() + ["mast"]

class Motor(Boat):
    def __init__(self, *, fuel, **rest):
        super().__init__(**rest)
        self.fuel = fuel
    def check(self): return super().check() + ["motor"]

class MotorSailer(Sailing, Motor): pass

for cls in Sailing, MotorSailer: print([c.__name__ for c in cls.__mro__])
ida = MotorSailer(name="Ida", seats=6, mast=9, fuel=40)
print(ida.rent(), vars(ida))
print("behind Sailing comes", super(Sailing, ida).check.__func__.__qualname__,
      "- for a pure one", super(Sailing, Sailing(name="a", seats=2, mast=5)).check.__func__.__qualname__)
try: MotorSailer(name="Ida", seats=6, mast=9, fuel=40, colour="red")
except TypeError as e: print("TypeError:", e)

class ByName(Boat):
    def check(self): return Boat.check(self) + ["mast"]
class ByName2(Boat):
    def check(self): return Boat.check(self) + ["motor"]
class Twice(ByName, ByName2):
    def check(self): return ByName.check(self) + ByName2.check(self)
print("parents by name:", Twice(name="x", seats=1).check())
try:
    class Wrong(Boat, Sailing): pass
except TypeError as e: print(str(e).split("\\n")[0])`, out: `['Sailing', 'Boat', 'object']
['MotorSailer', 'Sailing', 'Motor', 'Boat', 'object']
Ida: hull, motor, mast checked {'name': 'Ida', 'seats': 6, 'fuel': 40, 'mast': 9}
behind Sailing comes Motor.check - for a pure one Boat.check
TypeError: object.__init__() takes exactly one argument (the instance to initialize)
parents by name: ['hull', 'mast', 'hull', 'motor']
Cannot create a consistent method resolution order (MRO) for bases Boat, Sailing
` },
  codes: [{ title: 'PYTHON', name: "c3.py", src: `def c3(name, *bases):
    """The order that Python works out. A class is a tuple: (its name, its finished order)."""
    lists = [list(order) for _, order in bases] + [[n for n, _ in bases]]
    result = [name]
    while any(lists):
        lists = [l for l in lists if l]
        for l in lists:
            head = l[0]
            if not any(head in other[1:] for other in lists): break       # stands nowhere further back
        else: raise TypeError(f"no consistent order for {name}: {lists}")
        print(f"  {head:8} from {lists}")
        result.append(head)
        lists = [[x for x in l if x != head] for l in lists]
    return name, result

boat = ("Boat", ["Boat", "object"])
sailing = ("Sailing", ["Sailing", "Boat", "object"])
motor = ("Motor", ["Motor", "Boat", "object"])
print(c3("MotorSailer", sailing, motor)[1])
try: c3("Wrong", boat, sailing)
except TypeError as e: print(e)`, out: `  Sailing  from [['Sailing', 'Boat', 'object'], ['Motor', 'Boat', 'object'], ['Sailing', 'Motor']]
  Motor    from [['Boat', 'object'], ['Motor', 'Boat', 'object'], ['Motor']]
  Boat     from [['Boat', 'object'], ['Boat', 'object']]
  object   from [['object'], ['object']]
['MotorSailer', 'Sailing', 'Motor', 'Boat', 'object']
no consistent order for Wrong: [['Boat', 'object'], ['Sailing', 'Boat', 'object'], ['Boat', 'Sailing']]
` }, { title: 'PYTHON', name: "traps.py", src: `from collections import UserDict

class LogMixin:
    def rent(self): return "log + " + super().rent()
class Boat:
    def rent(self): return "rented"
class Left(LogMixin, Boat): pass
class Right(Boat, LogMixin): pass
print("left:", Left().rent(), "| right:", Right().rent())

class Crate:
    def __init__(self): self.items = []
    def add(self, x): self.items.append(x)
    def add_all(self, xs):
        for x in xs: self.add(x)                        # an inner detail
class Counting(Crate):
    n = 0
    def add(self, x): self.n += 1; super().add(x)
    def add_all(self, xs): self.n += len(xs); super().add_all(xs)
c = Counting(); c.add_all("abc")
print("3 things, counted:", c.n)

def lower(parent):
    class Lower(parent):
        def __setitem__(self, k, v): super().__setitem__(k.lower(), v)
    return Lower
for parent in dict, UserDict:
    d = lower(parent)(A=1); d["B"] = 2; d.update(C=3)
    print(f"{parent.__name__:8}", dict(d))

class Base:
    def hi(self): return ["Base"]
class Child(Base):
    def hi(self): return super(type(self), self).hi() + ["Child"]           # wrong
class Grandchild(Child): pass
print(Child().hi())
try: Grandchild().hi()
except RecursionError: print("RecursionError: type(self) is Grandchild, so it finds Child.hi again")

def outside(self): return super().hi()                  # not written in a class
Base.late = outside
try: Base().late()
except RuntimeError as e: print(e)`, out: `left: log + rented | right: rented
3 things, counted: 6
dict     {'A': 1, 'b': 2, 'C': 3}
UserDict {'a': 1, 'b': 2, 'c': 3}
['Base', 'Child']
RecursionError: type(self) is Grandchild, so it finds Child.hi again
super(): __class__ cell not found
` }],
  quiz: [["In Sailing.check stands super().check(). self is a MotorSailer(Sailing, Motor). What is called?",["Boat.check","Motor.check","MotorSailer.check"],1,"The next one in the MRO of the object: MotorSailer, Sailing, Motor, Boat."],["Where does a mixin belong?",["On the right of the real class","On the left","The place does not matter"],1,"Only on the left does it come first in the MRO and can wrap the real method."],["class LowerDict(dict) overrides __setitem__. What does update(A=1) do?",["Calls it","Raises","Writes past it"],2,"The C code of dict does not call it. Take UserDict or MutableMapping."]],
  cheat: ["`class Sailing(Boat)`: only the difference. The class of the object decides which method runs.","`super()`: the next one in the MRO of `self`, not the parent. Always without arguments.","No `__init__` of the parent runs by itself: `super().__init__(…)` first.","MRO (C3): child before parent, left before right, common base last. `Cls.__mro__`.","Several parents: everybody calls `super()`, keywords only, pass on `**rest`.","Mixin: an ability without fields, on the left: `class LoggedBoat(LogMixin, Boat)`.","To change `dict`/`list`: `UserDict`, `UserList`, `MutableMapping`.","`@override` (3.12), `@final`. Is it one for ever, and is the parent made for it? Otherwise compose."],
}),
/* == end inheritance-mro == */
/* == composition-solid == */
'composition-solid': lesson({
  min: 36,
  learn: ["Build objects from objects and pass calls on","See why subclasses multiply and parts do not","Know what a wrapper with __getattr__ does not forward","Explain each SOLID principle by what goes wrong without it","Inject dependencies and wire them in one place","Say when all this is too much"],
  met: ["Input", "Operation", "Result"],
  boxes: [["comp","Rental","graph","has a tariff, a messenger, a clock"],["tariff","Tariff","scale","computes the price"],["send","Messenger","bell","tells the customer"],["repo","Logbook","book","stores the rentals"],["root","main()","plug","puts all together"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Has a", h: "What if the boat simply has a motor?", 
      p: ["In the last lesson the motor sailer got two parents. There is a simpler way: a boat **has** a motor. `Boat(\"Ida\", motor=Motor(40))` keeps the motor in an attribute, and when the boat has to start, it asks the motor. This is called **composition**: objects are put together from objects. A motor can be added in spring, exchanged, or be missing, and the class `Boat` stays the same. With a parent none of that would be possible.",
          "The rental as a whole is built in the same way. `Rental` has a *tariff* that computes the price, a *messenger* that tells the customer, a *logbook* that stores, and a clock. It does none of it itself, it only says who does what and when. The five letters **SOLID** describe what good parts look like. They come from Robert C. Martin, and in this lesson each of them answers a question that the rental really has."],
      c: ["key","Composition: an object holds others and lets them work. Parts can be exchanged, parents cannot."], on: ["comp"], o: {"mem":{"l":"Has a","c":["ida.start()","ida has a motor and asks it","self.motor.start()"],"hl":[2]}},
      f: [["comp","mem","good","ida has a motor and asks it"]], note: "ida.motor = Motor(40)        # a new motor, the same boat, the same class", m: ["ida.start()","ida has a motor and asks it","self.motor.start()"], hub: [["java","composition-relationships"]] },
    { tag: "CONCEPT", n: "Passing on", h: "What does delegation cost?", 
      p: ["A line per method: `def start(self): return self.motor.start()`. Passing a call on to a part is called *delegation*. It looks like idle work, but it is a decision: what is written there belongs to your interface, and everything else of the motor stays hidden. If the motor is replaced by one whose method is called `ignite`, you change this one line, and no caller notices it.",
          "There is one important difference to inheritance. If the motor calls one of **its own** methods, it stays within the motor. It does not know that it has been installed in a boat, and the boat cannot override anything in it. With a parent, `self` would be the subclass and the call would come back to it. So a wrapper around a crate that counts in `add` does not notice when `add_all` of the inner crate calls its own `add`. The fragile base class is gone by this, and with it also the trick of hooking in between."],
      c: ["key","One line per method, and only what you want to show. The part does not know its owner."], on: ["comp"], o: {"mem":{"l":"Passing on","c":["wrapper.add_all(xs)","the inner crate calls its own self.add","the wrapper's add is not asked"],"hl":[2]}},
      f: [["comp","mem","good","the inner crate calls its own self.add"]], note: "def start(self): return self.motor.start()", m: ["wrapper.add_all(xs)","the inner crate calls its own self.add","the wrapper's add is not asked"] },
    { tag: "PROBLEM", n: "Passing all on", h: "Why does len() fail on my wrapper?", 
      p: ["If you want to pass on everything, `__getattr__` saves the lines: it is asked only when an attribute has **not** been found, and `return getattr(self._inner, name)` fetches it from the part. Good for a transparent cover, such as one that logs every call. But `len(wrapper)` raises `TypeError: object of type 'Cover' has no len()`, although `wrapper.__len__()` works. Python looks for special methods on the **class**, past `__getattr__`. Each of them has to be written out: `__len__`, `__iter__`, `__getitem__`, `__enter__`.",
          "The second trap comes with `copy.copy` and `pickle`. They build the object without `__init__` and then ask for `__setstate__`. `__getattr__` looks for `self._inner`, which does not exist yet, so `__getattr__` is called for it, and so on: `RecursionError`. Hence let names that begin with an underscore fail at once. And the editor knows nothing of methods that are passed on like this. So for a small, clear interface write the methods out."],
      c: ["warn","`__getattr__` does not pass on special methods, and without `_inner` it runs in a circle."], bad: ["comp"], o: {"mem":{"l":"Passing all on","c":["len(Cover([1, 2]))","looked for on type(cover), not on the object","TypeError: no len()"],"hl":[2]}},
      f: [["comp","mem","bad","looked for on type(cover), not on the object"]], note: "def __getattr__(self, name): · if name.startswith(\"_\"): raise AttributeError(name)", m: ["len(Cover([1, 2]))","looked for on type(cover), not on the object","TypeError: no len()"] },
    { tag: "PROBLEM", n: "Too many children", h: "Why not a subclass per variant?", 
      p: ["The rental has boats by the hour and by the day, prices for members and for guests, messages by SMS and by mail. With subclasses there is soon `HourlyMemberSmsRental` and its sisters: 2 × 2 × 2 = 8 classes. A third way of sending a message makes 12 of them. Each new kind **multiplies**, and the same code stands in several places, because it has to be inherited along one line only.",
          "With parts you **add**: two billing rules, two price lists, two messengers are 6 small classes, and a third messenger is the seventh. You combine them when creating: `Rental(tariff=Hourly(12), messenger=Sms())`. Whenever a class name consists of adjectives, look for the questions behind them: billed how? paid by whom? told by what? Each question becomes a part. Exactly this step stands behind the patterns Strategy, Bridge and Decorator, which are the subject of the next modules."],
      c: ["warn","With subclasses variants multiply, with parts they add up."], bad: ["tariff"], o: {"mem":{"l":"Too many children","c":["3 questions with 2 answers each, plus one messenger","subclasses 8 → 12","parts 6 → 7"],"hl":[2]}},
      f: [["tariff","mem","bad","subclasses 8 → 12"]], note: "Rental(tariff=Hourly(12), messenger=Sms(), logbook=Logbook())", m: ["3 questions with 2 answers each, plus one messenger","subclasses 8 → 12","parts 6 → 7"] },
    { tag: "PROBLEM", n: "Too much inherited", h: "What is wrong with Stack(list)?", 
      p: ["The waiting boats are to be a stack: the last one in goes out first. `class Stack(list)` with a method `push` is finished in two lines, and `pop` is there already. But so are `insert`, `sort`, `reverse`, `__setitem__` and `+`, over 40 methods in all. Somebody will use them, and then the boat at the bottom is suddenly on top. The class promises something, and its parent gives everybody the tool to break it.",
          "With a list **inside** the class shows exactly `push`, `pop`, `peek` and `len`. Its rule can no longer be bypassed by mistake, and you can change to `collections.deque` tomorrow without anybody noticing. The question is always the same: should a caller be able to do **everything** with my object that he can do with the parent? If not, it is no “is a”. Inheriting to save typing is the most frequent misuse of inheritance, and the standard library has such cases too: in Java, `Stack` extends `Vector` to this day."],
      c: ["warn","A parent gives **all** its methods to the outside. If that is too much, put it inside."], bad: ["repo"], o: {"mem":{"l":"Too much inherited","c":["class Stack(list)","insert(0, x) is allowed","the order, the only promise of a stack, is gone"],"hl":[2]}},
      f: [["repo","mem","bad","insert(0, x) is allowed"]], note: "class Stack: def __init__(self): self._items = []", m: ["class Stack(list)","insert(0, x) is allowed","the order, the only promise of a stack, is gone"] },
    { tag: "THEORY", n: "S", h: "One reason to change?", 
      p: ["The first version of `Rental` computed prices, wrote SQL, formatted a receipt and sent an SMS. In one month four people wanted to change it: accounting a new tariff, the administrator a new table, marketing a nicer receipt, and purchasing another SMS provider. Each of them had to open the same file and could break the work of the others. The **single responsibility principle** says: a class should have *one reason to change*, and better still: it answers to **one group of people**.",
          "So it is not about “does only one thing” or about few lines. A tariff may have ten methods if all of them are about the price. Cut where the **reasons** differ. You recognise a violation by an “and” in the description, by imports that have nothing to do with each other, such as `sqlite3` and `smtplib`, and by tests that need a database in order to check a multiplication. In Python the part is often simply a function or a module."],
      c: ["key","Cut by who wants the change, not by length. An “and” in the description is the hint."], on: ["comp"], o: {"mem":{"l":"S","c":["accounting, administrator, marketing, purchasing","four reasons in one class","four parts: tariff, logbook, receipt, messenger"],"hl":[2]}},
      f: [["comp","mem","good","four reasons in one class"]], note: "def receipt(rental) -> str: …        # a part may be a function", m: ["accounting, administrator, marketing, purchasing","four reasons in one class","four parts: tariff, logbook, receipt, messenger"], hub: [["sys","solid-principles"]] },
    { tag: "THEORY", n: "O", h: "How does a new tariff come in without an edit?", 
      p: ["In `price` stands `if kind == \"hour\": … elif kind == \"day\": …`. For a weekly tariff you open code that works and may damage it. The same chain stands in the receipt and in the statistics, and one of them gets forgotten. The **open/closed principle**: open for extension, closed for modification. What is new is written *next to* the old. With a tariff object the rental says `self.tariff.price(minutes)`, and `Weekly` is a new class that nobody has to touch the rental for.",
          "There are several tools in Python. A dict from a name to a function, filled by a decorator. `functools.singledispatch`, when the type decides. Or simply a function as an argument, as `sorted` does with `key`. But one place has to know all kinds, the table, and that is fine. And do not open everything in advance: a chain with two branches that has not changed for three years is good code. Open at the point where the **second** change of the same sort arrives."],
      c: ["key","A new case is a new piece of code, not one more `elif`. But only where new cases really come."], on: ["tariff"], o: {"mem":{"l":"O","c":["weekly tariff wanted","an elif in three files, or one new class","Rental is not touched"],"hl":[2]}},
      f: [["tariff","mem","good","an elif in three files, or one new class"]], note: "TARIFFS = {\"hour\": Hourly(12), \"day\": Daily(60)}", m: ["weekly tariff wanted","an elif in three files, or one new class","Rental is not touched"] },
    { tag: "THEORY", n: "L", h: "Can every tariff step in?", 
      p: ["Only if each of them keeps the same **contract**. A tariff promises: `price(minutes)` takes a whole number from 0 up and returns cents, never negative. If a new one returns euros as a `float`, or `None` for “on request”, then it has the right method and nevertheless breaks the cash desk. The **Liskov principle** from the last lesson applies to every exchangeable part, whether there is a common parent or not. Python and the type checker look at names and types, not at the meaning.",
          "What helps is a **contract test**: one test function that checks the promises, run with *every* implementation, in pytest by `parametrize`. Whoever writes a new tariff adds it to the list and sees at once whether it fits. The fake that you use in tests belongs in this list as well. Otherwise your tests run against something that behaves differently from the real thing, and they are green for nothing."],
      c: ["key","Same method is not enough, the promise has to be the same. One contract test for all implementations."], on: ["tariff"], o: {"mem":{"l":"L","c":["OnRequest.price(60) → None","has the method, breaks the promise","the contract test finds it, not the customer"],"hl":[2]}},
      f: [["tariff","mem","good","has the method, breaks the promise"]], note: "@pytest.mark.parametrize(\"tariff\", [Hourly(12), Daily(60), FakeTariff()])", m: ["OnRequest.price(60) → None","has the method, breaks the promise","the contract test finds it, not the customer"] },
    { tag: "THEORY", n: "I", h: "How much may a part demand?", 
      p: ["The logbook can store, find, delete, export and count. The receipt needs just one thing of it: `find`. If it is declared with `logbook: Logbook`, every test of the receipt has to build a whole logbook, and every change to it concerns the receipt as well. The **interface segregation principle**: nobody should depend on methods he does not use. Ask for as little as possible.",
          "In Python the **user** writes down what he needs: `class Finds(Protocol): def find(self, number: int) -> dict: ...`. The `Logbook` fits without knowing anything about it, without inheriting and without an import. Many small interfaces cost nothing, since no class has to list them. Often the built-in ones are enough: take `Iterable` and not `list`, `Mapping` and not `dict`, `Callable[[int], int]` and not `Tariff`. An object that raises `NotImplementedError` in half of its methods is the sure sign of an interface that is too wide."],
      c: ["key","The user describes what he needs, as small as possible. Every object that has it fits."], on: ["send"], o: {"mem":{"l":"I","c":["receipt needs find() only","Protocol with one method","a test object with three lines is enough"],"hl":[2]}},
      f: [["send","mem","good","Protocol with one method"]], note: "class Finds(Protocol): · def find(self, number: int) -> dict: ...", m: ["receipt needs find() only","Protocol with one method","a test object with three lines is enough"] },
    { tag: "THEORY", n: "D", h: "Who depends on whom?", 
      p: ["In the first version there was `from smsprovider import Client` at the top of `rental.py`, and `self.sms = Client(KEY)` in `__init__`. So the important part, the rules of the rental, depended on a detail, the provider. Without a key there was no import, without a network no test. The **dependency inversion principle** turns the arrow round: the rental says what it needs, “somebody with `send(to, text)`”, and the provider’s part is made to fit **that**.",
          "So the interface belongs to the one who **uses** it, not to the one who fulfils it. Concretely: in `rental.py` stands a `Protocol`, in `sms.py` a small class that translates for the provider. `sms.py` knows the rental’s interface, the rental does not know `sms.py`. If the provider changes, one file changes. Do not turn everything round, though: `json`, `datetime` or `math` do not change, and nobody needs an interface for them. It is worth it for what is slow, costs money, or belongs to others."],
      c: ["key","The rules define the interface, the details fit themselves to it. Not the other way round."], on: ["send"], o: {"mem":{"l":"D","c":["rental.py imports the SMS provider","arrow from the rules to the detail","turned: sms.py fits Messenger in rental.py"],"hl":[2]}},
      f: [["send","mem","good","arrow from the rules to the detail"]], note: "rental.py: Messenger(Protocol)   ←   sms.py: class Sms", m: ["rental.py imports the SMS provider","arrow from the rules to the detail","turned: sms.py fits Messenger in rental.py"] },
    { tag: "SOLUTION", n: "Hand it in", h: "Where does the messenger come from?", 
      p: ["From outside, as an argument: `Rental(tariff, messenger, logbook)`. That is all there is behind the name **dependency injection**. Who creates an object in `__init__` has decided; who is given one leaves the decision to others. But somebody has to create them. This is done in **one** place at the very start, `main()` or `create_app()`, called the *composition root*. Only there do you find the names of the real classes, keys and addresses.",
          "A framework is not needed for this. It begins to pay when there are many parts with different lifetimes, a connection per request, a pool per program. FastAPI brings `Depends` for it. What you should not do: fetch parts from a global container in the middle of the code, `container.get(\"sms\")`. Then the signature no longer says what is needed, and a missing part shows up only at the call, perhaps in the night. With arguments it is missing at the start, and with a clear error."],
      c: ["key","Parts come in as arguments. One place at the start creates and connects them."], on: ["root"], o: {"mem":{"l":"Hand it in","c":["main()","creates Sms, Hourly, Logbook","Rental(…) gets them finished"],"hl":[2]}},
      f: [["root","mem","good","creates Sms, Hourly, Logbook"]], note: "def main(): rental = Rental(Hourly(12), Sms(key), Logbook(path))", m: ["main()","creates Sms, Hourly, Logbook","Rental(…) gets them finished"], hub: [["fast","class-dependencies"]] },
    { tag: "PROBLEM", n: "False defaults", h: "What is wrong with logbook=Logbook()?", 
      p: ["A default value makes creation convenient: `def __init__(self, tariff, logbook=Logbook())`. But default values are computed **once**, when the `def` line is executed. All rentals without an argument of their own share one logbook, and the rentals of the harbour turn up in the book of the lake. In tests it is worse: one test sees the entries of another, and only when run in a certain order. In addition the file is opened as soon as somebody imports the module.",
          "The cure is the one you know from lists: `logbook=None` and then `self.logbook = Logbook() if logbook is None else logbook`. Do not write `logbook or Logbook()`: a logbook with `__len__` is *false* when it is empty, and would be replaced without a word. A default that holds no state is harmless: `clock=time.time` hands over the function itself. That is also the smallest form of injection, and the most useful one: a test passes `clock=lambda: 1000` and the time stands still."],
      c: ["warn","`part=Part()` in the signature is **one** object for all. `None` and create inside, tested with `is None`."], bad: ["root"], o: {"mem":{"l":"False defaults","c":["Rental(t), Rental(t)","the default was created once at def","both write into the same logbook"],"hl":[2]}},
      f: [["root","mem","bad","the default was created once at def"]], note: "def __init__(self, tariff, logbook=None, clock=time.time): …", m: ["Rental(t), Rental(t)","the default was created once at def","both write into the same logbook"] },
    { tag: "TRADE-OFF", n: "Too much", h: "When is a function enough?", 
      p: ["SOLID comes from a world of large programs in languages in which everything has to be a class. In Python a good part of it is there for nothing. A function that takes another one **is** dependency injection. A dict of functions **is** open for extension. Every object with the right method fits, without having to say so. A script of 80 lines with five protocols is worse than the same script without them: the reader jumps through six files to find one multiplication.",
          "A rule that works: build the simple version, and cut when one of these three things happens. A **test** is hard to write, because something slow is attached. The **second** variant arrives, really and not “perhaps one day”. Or **two people** constantly change the same file for different reasons. In interviews name the principle, then the price, then say what would make you do it. The module “Low-Level Design Case Studies” practises this on whole tasks."],
      c: ["key","Cut at a hard test, at the second variant, or where two people collide. Not in advance."], on: ["tariff"], o: {"mem":{"l":"Too much","c":["80-line script, one tariff","a function price(minutes)","a class only when there is a second tariff"],"hl":[2]}},
      f: [["tariff","mem","good","a function price(minutes)"]], note: "rental = partial(rent, price=hourly, send=sms)        # functions do as well", m: ["80-line script, one tariff","a function price(minutes)","a class only when there is a second tariff"] },
    { tag: "RECAP", n: "Recap", h: "What do you take along?", 
      p: ["Instead of inheriting, an object holds others and passes calls on. Variants then add up instead of multiplying, and only what you write is visible from outside. Each part has one reason to change (S), new cases come as new code (O), every implementation keeps the same promise (L), nobody demands more than he needs (I), and the rules do not depend on the details (D). The parts are created in one place and handed in.",
          "The rental now consists of a tariff, a messenger, a logbook and a clock. In a test all four are small objects without a network, and it takes milliseconds. Do not recite the five letters in an interview, tell what went wrong before: “accounting and purchasing changed the same class”. And remember the limit: where nothing changes, nothing has to be exchangeable. The next module shows the tools behind all this: descriptors, slots, dataclasses, protocols and operators."],
      c: ["key","Small parts with clear promises, handed in from outside, as soon as there is a reason for it."], on: ["comp"], o: {"mem":{"l":"Recap","c":["Rental(tariff, messenger, logbook, clock)","four parts, each exchangeable","test without a network, in milliseconds"],"hl":[2]}},
      f: [["comp","mem","good","four parts, each exchangeable"]], note: "has a > is a        ·        add, do not multiply", m: ["Rental(tariff, messenger, logbook, clock)","four parts, each exchangeable","test without a network, in milliseconds"],
      table: [["Letter","The question","In Python"],["S","who wants the change?","functions, modules, small classes"],["O","does a new case need an edit?","dict of functions, singledispatch, objects"],["L","does each one keep the promise?","one contract test for all"],["I","who needs how much?","small Protocol, Iterable instead of list"],["D","who knows whom?","the interface belongs to the user"],["Injection","where does the part come from?","argument; created in main()"]] },
  ],
  code: { title: 'PYTHON', name: "rental.py", src: `import time
from typing import Protocol

class Tariff(Protocol):
    def price(self, minutes: int) -> int: ...
class Messenger(Protocol):
    def send(self, to: str, text: str) -> None: ...

class Hourly:
    def __init__(self, euros): self.cents = euros * 100
    def price(self, minutes): return -(-minutes // 60) * self.cents          # each hour begun
class Daily:
    def __init__(self, euros): self.cents = euros * 100
    def price(self, minutes): return max(1, -(-minutes // 1440)) * self.cents

class Rental:
    def __init__(self, tariff: Tariff, messenger: Messenger, logbook=None, clock=time.time):
        self.tariff, self.messenger, self.clock = tariff, messenger, clock
        self.logbook = [] if logbook is None else logbook
    def rent(self, boat, customer):
        self.logbook.append({"boat": boat, "who": customer, "from": self.clock()})
    def give_back(self, boat):
        entry = next(e for e in self.logbook if e["boat"] == boat and "cents" not in e)
        entry["cents"] = self.tariff.price(int(self.clock() - entry["from"]) // 60)
        self.messenger.send(entry["who"], f"{boat}: {entry['cents'] / 100:.2f} euros")

class Recorder:                                         # a messenger for the test
    def __init__(self): self.sent = []
    def send(self, to, text): self.sent.append((to, text))

now = 1000
for tariff in Hourly(12), Daily(60):
    now, phone = 1000, Recorder()
    rental = Rental(tariff, phone, clock=lambda: now)   # the time stands still
    rental.rent("Ida", "Eva")
    now += 90 * 60                                      # 90 minutes, without waiting
    rental.give_back("Ida")
    print(type(tariff).__name__, phone.sent)`, out: `Hourly [('Eva', 'Ida: 24.00 euros')]
Daily [('Eva', 'Ida: 60.00 euros')]
` },
  codes: [{ title: 'PYTHON', name: "covers.py", src: `import copy

class Cover:
    def __init__(self, inner): self._inner = inner
    def __getattr__(self, name): return getattr(self._inner, name)
c = Cover([3, 1, 2])
print(c.count(3), c.__len__())
try: len(c)
except TypeError as e: print("TypeError:", e)
try: copy.copy(c)
except RecursionError: print("copy: RecursionError, _inner does not exist yet")

class Safe(Cover):
    def __getattr__(self, name):
        if name.startswith("_"): raise AttributeError(name)
        return getattr(self._inner, name)
    def __len__(self): return len(self._inner)          # special methods: one by one
print(len(Safe([3, 1, 2])), copy.copy(Safe([3, 1, 2]))._inner)

class Crate:
    def __init__(self): self.items = []
    def add(self, x): self.items.append(x)
    def add_all(self, xs):
        for x in xs: self.add(x)
class Child(Crate):
    n = 0
    def add(self, x): self.n += 1; super().add(x)
class Holder:
    def __init__(self, crate): self.crate, self.n = crate, 0
    def add(self, x): self.n += 1; self.crate.add(x)
    def add_all(self, xs): self.crate.add_all(xs)
for box in Child(), Holder(Crate()):
    box.add("a"); box.add_all("bc")
    print(f"{type(box).__name__:7} counted {box.n}")

class ListStack(list):
    def push(self, x): self.append(x)
s = ListStack(); s.push("Ida"); s.push("Max"); s.insert(0, "sneaked in"); s.reverse()
print(s.pop(), "| public methods:", len([m for m in dir(s) if not m.startswith("_")]))`, out: `1 3
TypeError: object of type 'Cover' has no len()
copy: RecursionError, _inner does not exist yet
3 [3, 1, 2]
Child   counted 3
Holder  counted 1
sneaked in | public methods: 12
` }, { title: 'PYTHON', name: "contract.py", src: `class Hourly:
    def price(self, minutes): return -(-minutes // 60) * 1200
class OnRequest:
    def price(self, minutes): return None if minutes > 600 else 5000
class Euros:
    def price(self, minutes): return minutes * 0.2
class Fake:
    def price(self, minutes): return 100

def contract(tariff):
    """What every tariff promises, no matter how it computes."""
    for minutes in 0, 1, 60, 61, 1500:
        p = tariff.price(minutes)
        if type(p) is not int: return f"price({minutes}) is {p!r}, whole cents expected"
        if p < 0: return f"price({minutes}) is negative"
    return "ok"
for tariff in Hourly(), OnRequest(), Euros(), Fake():
    print(f"{type(tariff).__name__:10} {contract(tariff)}")

class Logbook(list): pass
class Shared:
    def __init__(self, logbook=Logbook()): self.logbook = logbook       # one for all
class Or:
    def __init__(self, logbook=None): self.logbook = logbook or Logbook()
class Right:
    def __init__(self, logbook=None): self.logbook = Logbook() if logbook is None else logbook
lake, harbour = Shared(), Shared()
lake.logbook.append("Ida")
print("harbour:", harbour.logbook)
mine = Logbook()
print("or keeps my empty book:", Or(mine).logbook is mine, "| is None:", Right(mine).logbook is mine)`, out: `Hourly     ok
OnRequest  price(1500) is None, whole cents expected
Euros      price(0) is 0.0, whole cents expected
Fake       ok
harbour: ['Ida']
or keeps my empty book: False | is None: True
` }],
  quiz: [["class Cover passes everything on with __getattr__. What does len(cover) do?",["Returns the length of the inner object","Raises a TypeError","Calls __getattr__('__len__')"],1,"Special methods are looked up on the class, past __getattr__."],["Three questions with two answers each. How many classes with inheritance, how many with parts?",["6 and 8","8 and 8","8 and 6"],2,"Subclasses multiply, parts add up."],["Who owns the interface in dependency inversion?",["The one who uses it","The one who implements it","The framework"],0,"The rules say what they need, the details fit themselves to it."]],
  cheat: ["Composition: hold the part, pass on calls. Exchangeable per object, even at run time.","Variants: subclasses multiply, parts add up.","`__getattr__` passes on ordinary methods only: `len`, `iter`, `with` need their own. Let `_names` fail.","S: cut by who wants the change. O: a new case is new code (dict, `singledispatch`, object).","L: same promise, not just the same method: one contract test for all, fakes included.","I: the user writes a small `Protocol`. D: the interface belongs to the one who uses it.","Injection = argument. Create and connect in one place, `main()`. No global container.","`part=Part()` is shared by all: `None`, then `is None`, not `or`. `clock=time.time` is fine."],
}),
/* == end composition-solid == */
};
