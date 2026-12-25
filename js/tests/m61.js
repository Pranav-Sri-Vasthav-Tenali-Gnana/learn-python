export default {
/* == lld-method-python == */
'lld-method-python': [
  ["m", "You hear “Design a parcel locker”. Which first step is best?", ["Ask a few questions whose answers change the code","Write the class Locker, details can follow","Choose the design patterns","Draw the database tables"], 0, "Without the limits you build the wrong thing. The sentence is unclear on purpose."],
  ["m", "Which question changes your code the most?", ["What colour are the doors?","How many users does the company have?","Which editor may I use?","How long may a parcel stay?"], 3, "It decides whether you need a time, an expiry and a method for old parcels."],
  ["m", "How do you ask in a way that saves time?", ["Ask everything at the end","Offer an assumption: “three sizes and three days, correct?”","Send a list of twenty questions","Do not ask, only assume silently"], 1, "The interviewer needs only to nod, and you show that you have thought about it."],
  ["m", "Why do you write down what is left out?", ["To have more lines","Because the interviewer forgets it","It keeps the task small, and you can point to it later","Python needs it for the types"], 2, "A clear limit is a decision, not a gap."],
  ["m", "Which noun of the task should NOT become a class?", ["Compartment","Locker","Ticket","The pickup code"], 3, "It has no rule and no behaviour of its own. A `str` is enough."],
  ["m", "“The courier puts in a parcel.” Do you need a class Courier?", ["No, the courier is whoever calls `deposit`","Yes, each noun is a class","Yes, because of the Single Responsibility Principle","Only with a Protocol"], 0, "Actors who only use the system do not appear in the model unless a rule needs their data."],
  ["m", "Which Python tool fits the sizes S, M and L, if larger ones can take smaller parcels?", ["Three classes","Strings","`IntEnum`","A dict with True and False"], 2, "IntEnum values can be compared with `<` and `>=`, and there are only three of them."],
  ["m", "A ticket is given out and never changes. What do you take?", ["`@dataclass(eq=False)`","`@dataclass(frozen=True)`","A dict","A class with setters"], 1, "It is a value: compared by content, hashable, and nobody can change it."],
  ["m", "Why `@dataclass(eq=False)` for the compartment?", ["It is faster to create","It makes the class frozen","It forbids `==`","It is an entity: two compartments with equal fields are still two"], 3, "With eq=False the comparison goes by identity, and the object stays hashable."],
  ["m", "Where does the rule “only one parcel per compartment” belong?", ["In each caller","In `Compartment.put`","In a class RuleManager","In the test"], 1, "The compartment has the data for it, so nobody can go around it."],
  ["m", "Where does “take the smallest compartment that fits” belong?", ["In `Compartment`","In `Parcel`","In the Locker, or in a function that it calls","In `Size`"], 2, "The rule needs all compartments, and only the locker knows them."],
  ["m", "What does “Tell, don’t ask” mean?", ["Tell the object what to do instead of reading its state and deciding outside","Do not ask the interviewer","Methods must not return anything","Use print instead of input"], 0, "`box.put(p)` instead of `if box.parcel is None: box.parcel = p`."],
  ["m", "One rule should be exchangeable. It consists of one method. What is the lightest way in Python?", ["An ABC with a factory","Inheritance from Locker","A registry with decorators","A function as a parameter with a default"], 3, "Functions are objects. A Protocol pays off with several methods."],
  ["m", "When does a `Protocol` pay off?", ["For each class","Only with inheritance","When the exchangeable thing has several methods","When there is only one variant and never a second"], 2, "For example a Notifier with `send` and `close`. The classes need not inherit from it."],
  ["m", "In which order do you write the bodies?", ["All classes completely, one after the other","One path from start to end, then the errors and special cases","First the special cases","First the tests of all errors, then the classes"], 1, "After ten minutes something runs. Everything else can be added and shown."],
  ["m", "`deposit` stores the ticket first and then calls `box.put`, which raises. What is the result?", ["Nothing, Python takes everything back","The parcel is lost","The program ends","A code for a compartment that is empty"], 3, "There is no automatic rollback. First do what can fail, then change the state."],
  ["m", "Why do you pass `clock=datetime.now` without brackets?", ["With brackets it is a syntax error","The function is passed; with brackets the time would be fixed at the definition","It is only a matter of style","Because datetime is a class"], 1, "Defaults are evaluated once. `datetime.now()` would be the time of the import."],
  ["m", "Which module do you take for the pickup code?", ["`secrets`","`random`","`math`","`uuid.uuid1`"], 0, "Numbers from `random` can be predicted after enough outputs. A code opens a door."],
  ["m", "“Now add a fee for late pickup.” What do you do first?", ["Type the new method","Explain why that was not agreed","Say what changes and what stays","Start again with a new design"], 2, "The reaction is what is judged. A small diff is the goal."],
  ["m", "When is an abstraction justified?", ["Always, one never knows","Never in Python","When a pattern has a name for it","When you can name two real cases"], 3, "One case is a guess. For the third step one spoken sentence is enough."],
  ["o", `from enum import IntEnum
class Size(IntEnum):
    S = 1
    M = 2
    L = 3
free = [Size.L, Size.M]
print(min((s for s in free if s >= Size.S), default=None).name, min((s for s in [] if s >= 1), default=None))`, ["L None","M None","S None","ValueError: min() iterable argument is empty"], 1, "The smallest that fits is M. With `default` an empty search gives None instead of an error."],
  ["o", `from dataclasses import dataclass
@dataclass(eq=False)
class Box:
    number: int
@dataclass(frozen=True)
class Ticket:
    code: str
print(Box(1) == Box(1), Ticket("a") == Ticket("a"), len({Ticket("a"), Ticket("a")}))`, ["True True 1","False True 2","False True 1","TypeError: unhashable type: 'Ticket'"], 2, "Entities compare by identity, values by content. Equal frozen values are one element in a set."],
  ["o", `from dataclasses import dataclass
@dataclass
class Box:
    number: int
try:
    print(hash(Box(1)) == hash(Box(1)))
except TypeError as e:
    print(e)`, ["True","False","AttributeError: __hash__","unhashable type: 'Box'"], 3, "A normal dataclass gets `__eq__` and loses its hash, so it cannot go into a set or be a dict key."],
  ["o", `from dataclasses import dataclass, FrozenInstanceError
@dataclass(frozen=True)
class Ticket:
    code: str
t = Ticket("4711")
try:
    t.code = "0000"
except FrozenInstanceError as e:
    print("refused:", e)`, ["refused: cannot assign to field 'code'","refused: 0000","TypeError: 'Ticket' object does not support item assignment","nothing is printed"], 0, "FrozenInstanceError is a subclass of AttributeError."],
  ["o", `import itertools
tick = itertools.count(1)
def now():
    return next(tick)
class A:
    def __init__(self, clock=now):
        self.clock = clock
class B:
    def __init__(self, clock=now()):
        self.clock = clock
a, b = A(), B()
print(a.clock(), a.clock(), b.clock)`, ["1 2 3","1 2 1","2 3 1","1 1 1"], 2, "`now()` as a default ran once when class B was defined, and took the 1."],
  ["o", `class NoSpace(Exception): ...
class Box:
    def put(self, p):
        raise NoSpace(p)
open_codes = {}
def deposit(p):
    open_codes["4711"] = p
    Box().put(p)
try:
    deposit("A1")
except NoSpace:
    print(open_codes)`, ["{}","{'4711': 'A1'}","NoSpace: A1","KeyError: '4711'"], 1, "The change before the error stays. So put first, store afterwards."],
  ["o", `class LockerError(Exception): ...
class NoSpace(LockerError): ...
class WrongCode(LockerError): ...
for e in (NoSpace("full"), WrongCode("12"), ValueError("x")):
    try:
        raise e
    except LockerError as err:
        print(type(err).__name__, end=" ")
    except Exception:
        print("other", end=" ")`, ["LockerError LockerError other","NoSpace WrongCode ValueError","other other other","NoSpace WrongCode other"], 3, "One base class for all errors of the design: the caller catches one or all."],
  ["o", `def smallest(free, size):
    return min((c for c in free if c >= size), default=None)
def largest(free, size):
    return max((c for c in free if c >= size), default=None)
def deposit(size, pick=smallest):
    return pick([3, 1, 2], size)
print(deposit(2), deposit(1, largest), deposit(4))`, ["2 3 None","3 1 None","1 3 4","TypeError: 'function' object is not iterable"], 0, "The rule is a parameter. deposit does not change when a new one comes."],
  ["o", `from typing import Protocol
class Notifier(Protocol):
    def send(self, text: str) -> None: ...
class Sms:
    def send(self, text):
        print("sms", text, end=" | ")
def tell(n: Notifier):
    n.send("4711")
tell(Sms())
print(issubclass(Sms, object), Notifier in Sms.__mro__)`, ["TypeError: Sms does not inherit from Notifier","sms 4711 | True True","sms 4711 | True False","sms 4711 | False False"], 2, "A Protocol asks only for the methods. The class need not know it."],
  ["o", `class Compartment:
    def __init__(self):
        self.parcel = "A1"
    def take(self):
        parcel, self.parcel = self.parcel, None
        return parcel
c = Compartment()
print(c.take(), c.take())`, ["A1 A1","A1 None","None None","ValueError: compartment is empty"], 1, "The second call gives None silently. The locker in the lesson raises here, so that the mistake is seen."],
  ["o", `class Locker:
    def __init__(self, boxes=[]):
        self.boxes = boxes
a, b = Locker(), Locker()
a.boxes.append(1)
print(b.boxes)`, ["[]","None","AttributeError: 'Locker' object has no attribute 'boxes'","[1]"], 3, "The default list exists once for all lockers. In a design round this costs points: copy the argument or use None."],
  ["o", `def per_day(price):
    def fee(days):
        return days * price
    return fee
cheap, dear = per_day(1), per_day(5)
print(cheap(3), dear(3), cheap is dear)`, ["3 15 False","15 15 True","3 15 True","TypeError: fee() missing 1 required positional argument"], 0, "A function that builds a rule with its own setting: a Strategy with parameters, without a class."],
  ["t", "How do you divide up a 45-minute low-level design round?", "About five minutes for questions with assumptions, five to eight for the model, five for the public signatures, fifteen for the main path in code and ten for the change that the interviewer brings. Two minutes at the end are for a summary. Each phase ends with something on the screen: requirements as a comment, classes with fields, method heads, output of a run. So I can stop at any time and have shown something complete."],
  ["t", "How do you decide what becomes a class?", "I take the nouns as candidates and ask two things: does it have state of its own or a rule that it guards, and does an operation need it? A compartment has both, so it is a class. A pickup code is only a string, a size an enum, and the courier only calls the system. For values I take a frozen dataclass, for things with an identity a normal class or `eq=False`. A class without behaviour is often just a dict with more work."],
  ["t", "Where do you put a business rule? Give an example.", "To the object that owns the data the rule needs. “The parcel must fit and the compartment must be free” needs one compartment, so `Compartment.put` checks it and raises. “Smallest free compartment” needs all of them, so it is a function called by the Locker. Then there is only one place where the state changes, and no caller can forget the check. The opposite, callers who read `box.parcel` and set it, spreads the rule and also makes locking hard."],
  ["t", "How do you use exceptions in a design round?", "I define a base class for the system, such as `LockerError`, and below it one class for each reason that a caller could treat differently: NoSpace, WrongCode, Expired. Methods raise them instead of returning None or False, because a forgotten check would go unnoticed. I check everything that can fail before I change the state, so the object is as before after an error. I do not use `assert` for user input, since it disappears with `python -O`."],
  ["t", "What is a seam, and how do you build one in Python without much code?", "A place where behaviour can be exchanged without changing the code around it. In Python the lightest form is a parameter with a default: `pick=smallest_fit` or `clock=datetime.now`. A function is enough if there is one method. With several methods I write a Protocol, and with shared code an ABC. I create a seam only where a change was mentioned or where a test needs it, because each one costs the reader a jump."],
  ["t", "Why do you pass in the clock and the random source?", "Because otherwise the result depends on when and how often the code runs. With `clock=datetime.now` as a parameter the test passes its own function and moves the time by four days at once, so expiry is tested in a millisecond. With `new_code=lambda: \"4711\"` the output is always the same. Production code notices nothing because of the defaults. I pass the function without brackets, otherwise the time of the import would be frozen. For real codes I use `secrets`."],
  ["t", "The interviewer brings a change that your design cannot take. How do you react?", "Calmly and aloud. I say which assumption no longer holds, which parts stay, and what the smallest step is: “The ticket does not know when it was given out, so I add a field and make the fee a function.” Then I change it and run the example again. Nobody expects a design that foresaw everything. What is judged is whether I see the effect, keep the diff small and do not push a new `if` into four methods."],
  ["t", "What is an invariant? Name one for the parcel locker and show how you keep it.", "A sentence that is true after every public method. For the locker: each open code belongs to exactly one taken compartment, and each taken one has exactly one open code. I keep it by doing in `deposit` first everything that can fail, search and put, and storing the ticket last. In `pick_up` I check code and time first and then remove ticket and parcel together. With several threads both steps need the same lock, since another thread could look in between."],
  ["t", "How do you avoid over-engineering without seeming too simple?", "I build the simplest thing that fulfils the agreed requirements, functions, dataclasses, a dict, and say aloud where it could grow. “This is a dict. If it must survive a restart, I hide it behind a class with get and save.” So the interviewer sees that I know the next step and why it is not needed now. I add an abstraction when I can name two real cases. A pattern gets a name only after I named the problem that it solves."],
  ["t", "What do you do in the last two minutes?", "I give a summary without being asked: what works, shown by a run, what I left out on purpose, such as payment and persistence, and what I would do next: a lock around find and put, a repository, tests for expiry. If I know a weak point, I name it myself, since it sounds like experience and not like an excuse. This closes the talk with a clear picture and often leads to the questions that I am prepared for."],
  ["c", "A cloakroom", "Write `class Cloakroom` made with `Cloakroom(hooks: int)`. `hand_in(coat)` returns the lowest free hook number (from 1) and raises `Full` if there is none. `fetch(number)` returns the coat and frees the hook, and raises `UnknownNumber` if nothing hangs there. Both errors inherit from `CloakroomError`. `free` is a property with the number of free hooks.", `class CloakroomError(Exception): ...
class Full(CloakroomError): ...
class UnknownNumber(CloakroomError): ...

class Cloakroom:
    def __init__(self, hooks):
        self.coats = []
    def hand_in(self, coat):
        self.coats.append(coat)
        return len(self.coats)
    def fetch(self, number):
        return self.coats[number]`, `c = Cloakroom(2)
assert c.free == 2
assert c.hand_in("red") == 1 and c.hand_in("blue") == 2 and c.free == 0
try:
    c.hand_in("green")
    raise SystemExit("must raise Full")
except Full:
    pass
assert c.fetch(1) == "red" and c.free == 1
assert c.hand_in("green") == 1, "the lowest free hook"
for bad in (0, 3, 99):
    try:
        c.fetch(bad)
        raise SystemExit("must raise UnknownNumber")
    except CloakroomError as e:
        assert type(e) is UnknownNumber
c.fetch(2)
try:
    c.fetch(2)
    raise SystemExit("already fetched")
except UnknownNumber:
    pass`, `class CloakroomError(Exception): ...
class Full(CloakroomError): ...
class UnknownNumber(CloakroomError): ...

class Cloakroom:
    def __init__(self, hooks: int) -> None:
        self._hooks = hooks
        self._coats: dict[int, str] = {}

    @property
    def free(self) -> int:
        return self._hooks - len(self._coats)

    def hand_in(self, coat: str) -> int:
        number = next((n for n in range(1, self._hooks + 1) if n not in self._coats), None)
        if number is None:
            raise Full
        self._coats[number] = coat
        return number

    def fetch(self, number: int) -> str:
        if number not in self._coats:
            raise UnknownNumber(number)
        return self._coats.pop(number)`],
  ["c", "Vouchers with a clock", "Write `class Vouchers` with `__init__(self, *, clock, new_code, days=30)`. `clock()` returns the day as an int, `new_code()` a string. `issue(amount)` returns a code that is not in use (ask again if it is taken). `redeem(code)` returns the amount once. It raises `Invalid` for unknown or used codes and `TooOld` if more than `days` days have passed. A refused redeem changes nothing.", `class Invalid(Exception): ...
class TooOld(Exception): ...

class Vouchers:
    def __init__(self, *, clock, new_code, days=30):
        self.day = clock()
        self.new_code = new_code
        self.known = {}
    def issue(self, amount):
        code = self.new_code()
        self.known[code] = amount
        return code
    def redeem(self, code):
        return self.known.pop(code)`, `day = 100
codes = iter(["a", "a", "b", "c"])
v = Vouchers(clock=lambda: day, new_code=lambda: next(codes))
assert v.issue(10) == "a"
assert v.issue(20) == "b", "a is in use: ask again"
assert v.redeem("a") == 10
for bad in ("a", "zzz"):
    try:
        v.redeem(bad)
        raise SystemExit("must raise Invalid")
    except Invalid:
        pass
day = 130
assert v.issue(5) == "c"
day = 131
for _ in range(2):
    try:
        v.redeem("b")
        raise SystemExit("must raise TooOld")
    except TooOld:
        pass
day = 160
assert v.redeem("c") == 5, "exactly 30 days are allowed"`, `class Invalid(Exception): ...
class TooOld(Exception): ...

class Vouchers:
    def __init__(self, *, clock, new_code, days=30):
        self._clock, self._new_code, self._days = clock, new_code, days
        self._open = {}

    def issue(self, amount):
        while (code := self._new_code()) in self._open:
            pass
        self._open[code] = (amount, self._clock())
        return code

    def redeem(self, code):
        if code not in self._open:
            raise Invalid(code)
        amount, start = self._open[code]
        if self._clock() - start > self._days:
            raise TooOld(code)
        del self._open[code]
        return amount`],
  ["c", "A seam for the choice", "Write `class TableFinder` for a restaurant: `TableFinder(tables, pick=best_fit)` with `tables` as a dict name → seats. `seat(people)` marks a table as taken and returns its name, or None. `leave(name)` frees it. `pick(free, people)` gets a dict of the free tables that are large enough and returns a name. Also write `best_fit` (fewest seats, then the name) and `largest` (most seats, then the name).", `def best_fit(free, people):
    return next(iter(free))

def largest(free, people):
    return max(free)

class TableFinder:
    def __init__(self, tables, pick=best_fit):
        self.tables = tables
    def seat(self, people):
        return best_fit(self.tables, people)
    def leave(self, name):
        pass`, `tables = {"window": 6, "bar": 2, "door": 4, "wall": 4}
t = TableFinder(tables)
assert t.seat(3) == "door", "4 seats, and d comes before w"
assert t.seat(3) == "wall"
assert t.seat(3) == "window"
assert t.seat(3) is None
t.leave("wall")
assert t.seat(4) == "wall"
assert t.seat(1) == "bar"
assert tables == {"window": 6, "bar": 2, "door": 4, "wall": 4}, "do not change the dict of the caller"
g = TableFinder(tables, pick=largest)
assert [g.seat(2) for _ in range(5)] == ["window", "door", "wall", "bar", None]
seen = []
h = TableFinder(tables, pick=lambda free, n: seen.append(dict(free)) or "door")
h.seat(4)
assert seen == [{"window": 6, "door": 4, "wall": 4}], "only free tables that are large enough"`, `def best_fit(free, people):
    return min(free, key=lambda name: (free[name], name))

def largest(free, people):
    return min(free, key=lambda name: (-free[name], name))

class TableFinder:
    def __init__(self, tables, pick=best_fit):
        self._tables = dict(tables)
        self._taken = set()
        self._pick = pick

    def seat(self, people):
        free = {n: s for n, s in self._tables.items() if n not in self._taken and s >= people}
        if not free:
            return None
        name = self._pick(free, people)
        self._taken.add(name)
        return name

    def leave(self, name):
        self._taken.discard(name)`],
],
/* == end lld-method-python == */
/* == uml-modelling-python == */
'uml-modelling-python': [
  ["m", "What do the three parts of a class box contain, from top to bottom?", ["Fields, name, methods","Name, fields, methods","Name, parent, tests","Imports, fields, methods"], 1, "Only the members that matter for the discussion. `__init__` and `__repr__` never belong there."],
  ["m", "The box says `- bookings: list[Booking]`. What is this in Python?", ["`self.bookings`, since Python has no private","`self.__bookings` is the only right way","A class attribute","`self._bookings`, by custom not for others"], 3, "The minus means private. Python has no lock, only the custom of the underscore."],
  ["m", "`0..1` stands at the end of the line to Projector. Which type hint fits?", ["`projector: Projector | None`","`projector: list[Projector]`","`projector: Projector`","`projector: bool`"], 0, "None or one. And you should ask what None means here."],
  ["m", "Which multiplicity cannot be said by a type hint alone?", ["`1`","`0..1`","`1..*`","`*`"], 2, "`list[X]` may be empty. At least one needs a check, for example in `__post_init__`."],
  ["m", "What is the best test for composition (black diamond)?", ["The part has fewer fields","The part is in the same file","Both have the same parent","If the whole is deleted, the part makes no sense any more"], 3, "Then the whole creates its parts and does not give them away."],
  ["m", "A Team has members. If the team is dissolved, the people remain. What do you draw?", ["A black diamond","A white diamond","A solid line with a triangle","A dashed line with a triangle"], 1, "Aggregation: the parts come from outside and live on without the whole."],
  ["m", "What does a dashed line with a hollow triangle mean?", ["The class inherits all fields","The class is used in a test","The class fulfils an interface","The class is deprecated"], 2, "In Python a Protocol or an ABC. The solid line with the triangle is inheritance."],
  ["m", "What is the difference between ABC and Protocol for this dashed line?", ["With an ABC the class names its parent, with a Protocol only the methods must fit","An ABC is only for the checker","A Protocol cannot have methods","There is none"], 0, "An ABC refuses at run time to create an object with missing methods. A Protocol is compared by the checker."],
  ["m", "Rooms can have a projector, a video system and a whiteboard. What is the best model?", ["A subclass for each combination","Three booleans in the parent of all classes","Multiple inheritance with three mixins","A field with a set of equipment"], 3, "With inheritance three properties give eight classes. Having something is a field, not a kind."],
  ["m", "Room knows its bookings, and each Booking knows its room. What is the main danger?", ["Python cannot create such objects","The same fact stands in two places and can contradict itself","The garbage collector never frees them","Type hints do not allow it"], 1, "Whoever moves a booking must change three things. Choose one direction."],
  ["m", "When is `person_id` better than `person: Person`?", ["Always, objects are slow","If the person has few fields","If the person belongs to another aggregate or service","If the id is a string"], 2, "The booking can then be stored and sent alone and does not hold a stale copy."],
  ["m", "What does `NewType(\"PersonId\", int)` give you?", ["A new class with its own methods","A check at run time that the value is positive","Automatic numbering","The checker reports a RoomId where a PersonId is wanted; at run time it is an int"], 3, "It costs nothing at run time and finds swapped arguments."],
  ["m", "`start` and `end` always appear together, and the check “start before end” stands in three places. What is missing?", ["A value class such as `TimeSlot`","A decorator for the check","A second parent class","A database constraint"], 0, "A frozen dataclass checks itself in `__post_init__`. Then no wrong slot can exist."],
  ["m", "Two half-open slots a and b: when do they overlap?", ["`a.start <= b.end and b.start <= a.end`","`a.start < b.end and b.start < a.end`","`a.start < b.start < a.end`","`a.end == b.start`"], 1, "With `<=` 9–10 and 10–11 would collide. The third one misses the case where b surrounds a."],
  ["m", "What does an arrow in a sequence diagram mean in Python?", ["An import","A field with a type","A call of a method on the object at the tip","Inheritance"], 2, "If the class at the tip has no such method, you have found a gap in the class diagram."],
  ["m", "In the sequence one object sends all arrows, and the others only return data. What does that show?", ["A good central control","A missing database","Too many Protocols","The rules lie in one class, the others are only containers"], 3, "Tell, don’t ask: let the object with the data decide."],
  ["m", "Between `is_free(slot)` and `book(slot)` there is a gap in the sequence. What follows?", ["`book` must check again itself, and with threads both need one lock","`is_free` must be removed","The two must be in different classes","Nothing, Python runs one thing at a time"], 0, "Somebody else can book in between. This is the classic check-then-act problem."],
  ["m", "A booking has `confirmed`, `cancelled` and `used` as booleans. What is the problem?", ["Booleans need too much memory","Eight combinations, most of them without sense","Booleans cannot be stored","`match` does not work with them"], 1, "One enum has exactly the states that exist, and a table says which changes are allowed."],
  ["m", "The kinds of payment are fixed, but new operations come often. What fits best?", ["A deep class tree","A dict of dicts","`type Payment = Card | Invoice` and functions with `match`","One class with all fields, unused ones None"], 2, "A new operation is a new function. With `assert_never` the checker shows forgotten kinds."],
  ["m", "Why should diagrams be text, for example Mermaid, next to the code?", ["Text is prettier","Only text can show inheritance","Python can run Mermaid","They change in the same pull request and are reviewed with it"], 3, "A picture in a wiki gets old, and nobody notices."],
  ["o", `from dataclasses import dataclass
@dataclass(frozen=True)
class Slot:
    start: int
    end: int
    def overlaps(self, o):
        return self.start < o.end and o.start < self.end
print(Slot(9, 10).overlaps(Slot(10, 11)), Slot(9, 12).overlaps(Slot(10, 11)), Slot(10, 11).overlaps(Slot(9, 12)))`, ["False True True","True True True","False True False","False False True"], 0, "Touching is no overlap. The test is symmetric, so the order does not matter."],
  ["o", `from dataclasses import dataclass, field
@dataclass
class Room:
    name: str
    bookings: list[str] = field(default_factory=list)
a, b = Room("Blue"), Room("Green")
a.bookings.append("Ida")
print(b.bookings, a)`, ["['Ida'] Room(name='Blue', bookings=['Ida'])","[] Room(name='Blue')","[] Room(name='Blue', bookings=['Ida'])","[] Room('Blue', ['Ida'])"], 2, "default_factory makes a new list for each room."],
  ["o", `try:
    from dataclasses import dataclass
    @dataclass
    class Room:
        bookings: list[str] = []
except ValueError as e:
    print(str(e).split(":")[0])`, ["nothing is printed","mutable default <class 'list'> for field bookings is not allowed","list is not iterable","field bookings has no type"], 1, "dataclass refuses it at the definition. In a normal class it would pass silently."],
  ["o", `from typing import NewType
RoomId = NewType("RoomId", int)
r = RoomId(5)
print(type(r).__name__, r + 1, isinstance(r, int))`, ["RoomId 6 True","RoomId 6 False","TypeError: unsupported operand type(s) for +","int 6 True"], 3, "Only the checker sees a difference. At run time NewType returns its argument."],
  ["o", `class Room:
    def __init__(self):
        self._bookings = ["a"]
    @property
    def bookings(self):
        return tuple(self._bookings)
r = Room()
x = r.bookings
r._bookings.append("b")
print(x, r.bookings, hasattr(x, "append"))`, ["('a',) ('a', 'b') False","('a', 'b') ('a', 'b') False","('a',) ('a',) False","['a'] ['a', 'b'] True"], 0, "Each access gives a new tuple. Nobody outside can change the inside."],
  ["o", `from enum import Enum
class State(Enum):
    NEW = 1
    DONE = 2
ALLOWED = {State.NEW: {State.DONE}, State.DONE: set()}
print(State.DONE in ALLOWED[State.NEW], State.NEW in ALLOWED[State.DONE], [s.name for s in State if not ALLOWED[s]])`, ["True True []","True False ['NEW']","True False ['DONE']","KeyError: <State.DONE: 2>"], 2, "A state with an empty set has no arrow out: it is an end state."],
  ["o", `from abc import ABC, abstractmethod
class Notifier(ABC):
    @abstractmethod
    def send(self, text): ...
class Sms(Notifier):
    def sned(self, text):
        return text
try:
    Sms()
except TypeError as e:
    print("TypeError")
else:
    print("created")`, ["created","AttributeError","nothing is printed","TypeError"], 3, "The typing error leaves `send` abstract, so no object can be made. A Protocol would leave this to the checker."],
  ["o", `from dataclasses import dataclass
@dataclass
class Node:
    other: "Node | None" = None
a = Node()
a.other = a
print(a)`, ["RecursionError","Node(other=...)","Node(other=Node(other=None))","Node(other=None)"], 1, "The repr of dataclasses is protected against circles. The comparison with `==` is not."],
  ["o", `from dataclasses import dataclass, field
@dataclass
class Booking:
    slot: str
    room: object = field(repr=False, compare=False)
print(Booking("9-10", "Blue") == Booking("9-10", "Green"), Booking("9-10", "Blue"))`, ["False Booking(slot='9-10', room='Blue')","True Booking(slot='9-10', room='Blue')","True Booking(slot='9-10')","False Booking(slot='9-10')"], 2, "With compare=False and repr=False the back reference is left out, so circles do no harm."],
  ["o", `from dataclasses import dataclass
@dataclass(frozen=True)
class Slot:
    start: int
    end: int
    def __post_init__(self):
        if self.start >= self.end:
            raise ValueError("no slot")
out = []
for a, b in [(9, 10), (10, 9), (5, 5)]:
    try:
        out.append(Slot(a, b).end)
    except ValueError as e:
        out.append(str(e))
print(out)`, ["[10, 'no slot', 'no slot']","[10, 9, 5]","[10, 'no slot', 5]","ValueError: no slot"], 0, "`__post_init__` runs after the generated `__init__`. A wrong slot never reaches the caller."],
  ["o", `from dataclasses import dataclass
@dataclass(frozen=True)
class Card:
    number: str
@dataclass(frozen=True)
class Invoice:
    address: str
def label(p):
    match p:
        case Card(number=n):
            return "*" + n[-4:]
        case Invoice(address):
            return address.upper()
        case _:
            return "unknown"
print(label(Card("12345678")), label(Invoice("Rome")), label("cash"))`, ["*12345678 ROME unknown","*5678 ROME unknown","*5678 ROME CASH","TypeError: Invoice() accepts 0 positional sub-patterns"], 1, "A dataclass brings `__match_args__`, so the positional pattern works."],
  ["o", `from dataclasses import dataclass, fields
@dataclass
class Room:
    name: str
    seats: int = 4
@dataclass
class VideoRoom(Room):
    camera: str = "none"
print([f.name for f in fields(VideoRoom)], list(VideoRoom.__annotations__))`, ["['camera'] ['camera']","['name', 'seats', 'camera'] ['name', 'seats', 'camera']","['camera', 'name', 'seats'] ['camera']","['name', 'seats', 'camera'] ['camera']"], 3, "fields() includes the inherited ones, parents first. The annotations of the class are only its own."],
  ["t", "Explain the lines of a class diagram and what they become in Python.", "A plain arrow means knows: a field with a type. The black diamond, composition, means that the whole creates the part and does not give it away. The white one, aggregation, means that parts come from outside and live on. A solid line with a hollow triangle is a subclass, a dashed one fulfils an interface, in Python a Protocol or an ABC. The numbers become `X`, `X | None` or `list[X]`. In CPython there is no keyword for the diamonds. They are statements about who may hold a reference."],
  ["t", "How do you decide between composition, aggregation and inheritance?", "First I read “A is a B, everywhere and always”. If that is true and A can stand in for B without surprises, inheritance is possible. Otherwise A has a B, a field. Then the deletion test: if the whole goes, does the part still make sense? Bookings without a room do not, so composition: the room creates them and returns only copies. Members of a team do, so aggregation: they are handed in. Properties like “with projector” are always fields, otherwise the number of classes explodes."],
  ["t", "Why should a relation go in only one direction, and what do you do if you need both?", "Because two references are the same fact twice. Whoever changes one must not forget the other, and nothing in Python helps. I choose the direction that the program asks most often, room to bookings, and calculate the other by a search or an index. If both must exist, one side is the boss: only `room.book()` creates the booking and sets the reference. The back reference gets `field(repr=False, compare=False)`, since comparing dataclasses in a circle ends in a RecursionError."],
  ["t", "When do you hold an object and when only its id?", "Inside an aggregate, a group that is loaded, changed and saved together, I hold references: Room and its Bookings. Across the border I hold an id, for example `person_id`, because the person belongs to another part of the system, can change there, and should not be saved along with each booking. An id is easy to store and to send and never holds a stale copy. With `NewType` each id gets a type of its own, so the checker finds swapped arguments, at no cost at run time."],
  ["t", "What do you use a sequence diagram for in a design round?", "For the one path that matters, to check the class diagram. Each arrow is a call and must exist as a method on the class at its tip. So I find missing methods. If one object sends all arrows, the rules are in the wrong place. And I see gaps in time: between `is_free` and `book` somebody else can come, so `book` must check itself, under a lock if there are threads. A class diagram cannot show such a gap at all."],
  ["t", "How do you turn a state diagram into Python code?", "The circles become an Enum, the arrows a dict from each state to the set of allowed next states. One method `to(new)` looks into the table, raises if the arrow is missing and otherwise sets the state. End states have an empty set. This replaces several booleans whose combinations mostly make no sense. If each state has behaviour of its own, not only allowed changes, I take the State pattern with a class per state. For pure transitions the table is shorter and easier to test."],
  ["t", "What is a value object, and what does it improve? Use a time slot.", "An object that is only its content and never changes: a frozen dataclass. Start and end always travel together, so `TimeSlot(start, end)` holds them, checks in `__post_init__` that start is before end, and has the method `overlaps`. After that no wrong slot can exist, and nobody has to check again in Room, search or report. It is hashable, can be a key, and can be shared without fear. The signatures get shorter, and swapped arguments become less likely."],
  ["t", "Union type with `match`, or Protocol with a method: how do you choose?", "I ask what will grow. If the kinds are fixed, card and invoice, but new operations come, I take `type Payment = Card | Invoice` and one function with `match` per operation. With `assert_never` the checker reports each place where a new kind is missing. If new kinds come often, perhaps from plugins, I take a Protocol: a new class brings all methods, and no old code changes. The first makes new operations cheap, the second new kinds. One cannot have both for free."],
  ["t", "How do you keep diagrams in a project from getting old?", "I keep few of them and store them as text, for example Mermaid in the README or next to the module. Then they are changed in the same pull request, and the reviewer sees both. Each shows at most about six boxes and has a sentence that gives the reason. For an overview of foreign code I generate them, with pyreverse or a small script that reads dataclasses and type hints. Those are always right but show too much to explain a decision."],
  ["t", "An interviewer asks: “Is this composition or aggregation?” How do you answer well?", "With the consequence, not with the symbol. “If I delete the room, its bookings make no sense, so it is composition. In the code this means that only `room.book()` creates a Booking, the list is private, and outside one gets a tuple. The equipment is different: a projector can be carried to another room, so it is handed in from outside, aggregation.” So I show that the difference has an effect on the interface: who creates, who may hold a reference and who changes the state."],
  ["c", "A time slot that is always right", "Write `TimeSlot(start, end)` as a frozen dataclass with ints. `start >= end` raises `ValueError`. `overlaps(other)` for half-open slots, `duration` as a property, `merge(other)` returns the common slot if they overlap or touch, otherwise it raises `ValueError`. Slots can be sorted by start.", `from dataclasses import dataclass

@dataclass
class TimeSlot:
    start: int
    end: int
    def overlaps(self, other):
        return self.start <= other.end`, `a, b, c = TimeSlot(9, 10), TimeSlot(10, 12), TimeSlot(13, 14)
assert not a.overlaps(b) and not b.overlaps(a), "touching is no overlap"
big = TimeSlot(8, 20)
assert big.overlaps(a) and a.overlaps(big), "one inside the other"
assert not a.overlaps(c) and not c.overlaps(a)
assert b.duration == 2
assert a.merge(b) == b.merge(a) == TimeSlot(9, 12)
assert big.merge(a) == big
for bad in (lambda: TimeSlot(5, 5), lambda: TimeSlot(6, 5), lambda: a.merge(c), lambda: c.merge(a)):
    try:
        bad()
    except ValueError:
        continue
    raise SystemExit("must raise ValueError")
assert len({a, TimeSlot(9, 10)}) == 1, "a value: hashable"
assert sorted([c, a, b]) == [a, b, c]`, `from dataclasses import dataclass

@dataclass(frozen=True, order=True)
class TimeSlot:
    start: int
    end: int

    def __post_init__(self):
        if self.start >= self.end:
            raise ValueError(f"{self.start}-{self.end}")

    @property
    def duration(self):
        return self.end - self.start

    def overlaps(self, other):
        return self.start < other.end and other.start < self.end

    def merge(self, other):
        if self.start > other.end or other.start > self.end:
            raise ValueError("a gap lies between them")
        return TimeSlot(min(self.start, other.start), max(self.end, other.end))`],
  ["c", "From the state diagram to code", "Write `class Machine` with `Machine(start, table)`. `table` is a dict state → iterable of allowed next states. `to(new)` changes the state or raises `ValueError` and leaves everything as it was. `history` is a tuple of all states so far, the start included. `ends` is a set of the states without a way out (also those that appear only as a target). `can_reach(state)` tells whether the state can still be reached from the present one with at least one step.", `class Machine:
    def __init__(self, start, table):
        self.state = start
        self.table = table
        self.history = (start,)
        self.ends = set()
    def to(self, new):
        self.state = new
    def can_reach(self, state):
        return state in self.table[self.state]`, `table = {"requested": ["confirmed", "refused"], "confirmed": ["cancelled", "used"], "cancelled": ["requested"]}
m = Machine("requested", table)
assert m.ends == {"refused", "used"}
assert m.can_reach("used") and m.can_reach("requested"), "over cancelled one gets back"
m.to("confirmed")
try:
    m.to("requested")
    raise SystemExit("not allowed")
except ValueError:
    pass
assert m.state == "confirmed" and m.history == ("requested", "confirmed")
m.to("used")
assert m.history[-1] == "used" and not m.can_reach("used") and not m.can_reach("confirmed")
try:
    m.to("confirmed")
    raise SystemExit("used is an end")
except ValueError:
    pass`, `class Machine:
    def __init__(self, start, table):
        self.state = start
        self._table = {s: set(n) for s, n in table.items()}
        self._history = [start]
        targets = set().union(*self._table.values()) if self._table else set()
        self.ends = {s for s in targets | set(self._table) if not self._table.get(s)}

    @property
    def history(self):
        return tuple(self._history)

    def to(self, new):
        if new not in self._table.get(self.state, ()):
            raise ValueError(f"{self.state} -> {new}")
        self.state = new
        self._history.append(new)

    def can_reach(self, state):
        seen, todo = set(), [self.state]
        while todo:
            for n in self._table.get(todo.pop(), ()):
                if n not in seen:
                    seen.add(n)
                    todo.append(n)
        return state in seen`],
  ["c", "The whole keeps its parts", "Write `Order(number)` with composition. `add(product, price, quantity=1)` creates an `OrderLine` (frozen dataclass with these three fields) and returns it. A second `add` of the same product with the same price replaces the line by one with the added quantity, at the same position. Another price for the same product raises `ValueError`. `lines` gives a tuple, `total` the sum. Orders are compared by identity, lines by content.", `from dataclasses import dataclass, field

@dataclass
class OrderLine:
    product: str
    price: int
    quantity: int = 1

@dataclass
class Order:
    number: int
    lines: list = field(default_factory=list)
    total = 0
    def add(self, product, price, quantity=1):
        self.lines.append(OrderLine(product, price, quantity))`, `o = Order(1)
first = o.add("pen", 2)
o.add("book", 10, 2)
again = o.add("pen", 2, 3)
assert first == OrderLine("pen", 2, 1), "the old line did not change"
assert again == OrderLine("pen", 2, 4)
assert o.lines == (OrderLine("pen", 2, 4), OrderLine("book", 10, 2)), o.lines
assert o.total == 28
try:
    o.add("pen", 3)
    raise SystemExit("another price")
except ValueError:
    pass
assert o.total == 28
assert Order(1) != Order(1) and o == o, "an entity"
assert len({OrderLine("a", 1), OrderLine("a", 1)}) == 1
try:
    o.lines[0].quantity = 5
    raise SystemExit("a line is a value")
except AttributeError:
    pass`, `from dataclasses import dataclass, replace

@dataclass(frozen=True)
class OrderLine:
    product: str
    price: int
    quantity: int = 1

class Order:
    def __init__(self, number):
        self.number = number
        self._lines = {}

    def add(self, product, price, quantity=1):
        old = self._lines.get(product)
        if old is None:
            line = OrderLine(product, price, quantity)
        elif old.price != price:
            raise ValueError(f"{product} already has the price {old.price}")
        else:
            line = replace(old, quantity=old.quantity + quantity)
        self._lines[product] = line
        return line

    @property
    def lines(self):
        return tuple(self._lines.values())

    @property
    def total(self):
        return sum(x.price * x.quantity for x in self._lines.values())`],
],
/* == end uml-modelling-python == */
/* == solid-lld == */
'solid-lld': [
  ["m", "What is the most useful reading of “single responsibility”?", ["A class has exactly one method","A file has at most 100 lines","A class has one reason to change, so one group of people that wants changes","A class uses only one other class"], 2, "“Does one thing” does not help, since nobody knows what one thing is."],
  ["m", "A method calculates the price, calls the bank and sends a mail. Which sign shows that this hurts?", ["To test the discount you need a bank","The method has sixty lines","It has two parameters","It returns a value"], 0, "Length alone is no illness. That a small rule cannot be tested alone is a real price."],
  ["m", "A new field in the order forces changes in five small classes. What does that say?", ["The principle S is fulfilled perfectly","An interface is missing","The classes need a common parent","The cut is too fine: what changes together belongs together"], 3, "This is cohesion, the other side of single responsibility."],
  ["m", "`price()` gets a new `elif` for a discount every month. What is the smallest good cure?", ["An abstract factory","A list of discount functions as a parameter","A subclass of Price for each discount","A comment above the elif"], 1, "New discount: a new function and one entry. The tested lines stay."],
  ["m", "Which part of the standard library is a model for “open for additions”?", ["`math.sqrt`","`len`","`sorted(xs, key=f)`","`str.upper`"], 2, "Any order can be added from outside, without touching `sorted`."],
  ["m", "An `if` with two branches has not changed for two years. What do you do?", ["Leave it","Replace it by a Strategy pattern","Put each branch into a file of its own","Replace it by inheritance"], 0, "An opening pays off with repeated additions. Here it would only be a guess."],
  ["m", "Why wait for the third case before you open a place?", ["Python needs three functions for a list","Because of the rule of the type checker","Two cases cannot be tested","Only then do you know what the cases have in common"], 3, "A wrongly guessed opening has to be changed together with all its users."],
  ["m", "What does the Liskov principle demand of a variant?", ["It must inherit from the base class","Code that works with the base works with the variant without knowing it","It must override all methods","It must have the same attributes"], 1, "It is about the promise: results, exceptions, conditions, not only names and types."],
  ["m", "Which change of a method in a subclass is allowed?", ["It raises a new kind of exception for normal input","It needs a call of `connect()` before","It accepts more kinds of input","It returns None where the base returns a number"], 2, "Demand less and give more is fine. The others surprise the caller."],
  ["m", "In the code of the caller stands `if isinstance(payment, GiftCard): …`. What does this often point to?", ["A missing cast","A missing abstract method","Good use of types","A variant that does not keep the promise of the others"], 3, "The check is a plaster on the wound. The cure is a smaller or an honest role."],
  ["m", "What are contract tests?", ["The same tests, run for each variant of a role","Tests written by lawyers","Tests of the network connection","Tests that check only types"], 0, "In pytest a fixture with `params`. A new variant is one more entry."],
  ["m", "Interface segregation in Python: where does a small Protocol best stand?", ["In the file of each implementation","Next to the function that uses it","In a file interfaces.py with all Protocols","In the parent class"], 1, "The caller says what it needs. The implementation need not know the Protocol."],
  ["m", "A fake for a test must define eight methods although the tested function calls one. Which letter helps?", ["S","O","I","L"], 2, "The role is too wide. A Protocol with the one method makes the fake three lines long."],
  ["m", "What does “dependency inversion” mean in code?", ["The import order is turned round","The base class imports the subclass","Everything is created in `__init__`","The class says what it needs and gets it from outside"], 3, "The rule no longer hangs on the detail, for example on one bank."],
  ["m", "What is the composition root?", ["The parent of all classes","The one place, for example `main()`, that creates the real objects and connects them","The first field of a dataclass","A folder for Protocols"], 1, "Only there do the names of bank and database appear."],
  ["m", "Which of these should be created directly and NOT be passed in?", ["A `Decimal` or a `TimeSlot`","The clock","The connection to the database","The random generator for codes"], 0, "Pure, fast and without effects outside. Passing it in would only make the constructor longer."],
  ["m", "A test contains `mock.patch(\"shop.checkout.BankClient\")`. What does this suggest?", ["The test is particularly good","Python needs a container","BankClient needs a parent class","A parameter is missing: Checkout creates its client itself"], 3, "With the client as a parameter the test passes a small fake and needs no path as a string."],
  ["m", "What do you think of `IOrderService` with the only implementation `OrderServiceImpl`?", ["It is the standard in Python","It is needed for tests","Mostly noise: a Protocol can be added later without changing the class","It is faster"], 2, "In Python a role needs no parent, so there is no reason to prepare it."],
  ["m", "How do you mention a principle well in a design round?", ["“SOLID stands for …”","First the reason from the task, then perhaps the name","Name all five at the beginning","Never, since interviewers do not know them"], 1, "“It cannot refund, so refund is not part of the common role” says more than a definition."],
  ["m", "“Does Python need SOLID?” What is a good short answer?", ["No, that is only for Java","Yes, with an ABC for each class","Only with type hints","The pains are the same, the cures are smaller: functions, Protocols, parameters"], 3, "Strategy classes become functions, containers become parameters."],
  ["o", `def student(total):
    return total * 90 // 100
def voucher(total):
    return total - 500
def price(total, discounts=()):
    for d in discounts:
        total = d(total)
    return total
print(price(10000), price(10000, [student, voucher]), price(10000, [voucher, student]))`, ["10000 8500 8550","10000 8500 8500","10000 8550 8500","10000 9000 9500"], 0, "The order of the discounts matters. That is a question for the interviewer."],
  ["o", `class Bird:
    def fly(self):
        return "up"
class Penguin(Bird):
    def fly(self):
        raise NotImplementedError("cannot fly")
out = []
for b in (Bird(), Penguin()):
    try:
        out.append(b.fly())
    except NotImplementedError as e:
        out.append(str(e))
print(out, isinstance(Penguin(), Bird))`, ["['up', 'up'] True","['up', 'cannot fly'] False","['up', 'cannot fly'] True","TypeError: Can't instantiate abstract class Penguin"], 2, "For Python it is a Bird. The promise is broken all the same, and only the caller notices."],
  ["o", `from typing import Protocol, runtime_checkable
@runtime_checkable
class Refunds(Protocol):
    def refund(self, receipt): ...
class Card:
    def charge(self, a): ...
    def refund(self, r): ...
class Gift:
    def charge(self, a): ...
print([isinstance(x, Refunds) for x in (Card(), Gift())], Refunds in Card.__mro__)`, ["[True, True] False","[True, False] False","[True, False] True","TypeError: Protocols cannot be used with isinstance()"], 1, "A narrow role: the gift card does not have it and does not pretend."],
  ["o", `class Mail:
    def send(self, t):
        print("mail", t, end=" ")
class Shop:
    def __init__(self, mailer=None):
        self.mailer = mailer or Mail()
class Quiet(list):
    def send(self, t):
        self.append(t)
q = Quiet()
Shop(q).mailer.send("hi")
print(q)`, ["['hi']","[]","mail hi ['hi']","mail hi []"], 3, "An empty list is false, so `mailer or Mail()` takes the real one. Write `if mailer is None`."],
  ["o", `HANDLERS = {}
def handles(kind):
    def register(f):
        HANDLERS[kind] = f
        return f
    return register
@handles("csv")
def to_csv(rows):
    return ",".join(rows)
@handles("txt")
def to_txt(rows):
    return " ".join(rows)
print(HANDLERS["csv"](["a", "b"]), sorted(HANDLERS), HANDLERS.get("pdf"))`, ["a,b ['csv', 'txt'] None","a b ['csv', 'txt'] None","a,b ['to_csv', 'to_txt'] None","KeyError: 'pdf'"], 0, "A registry: open for new formats, the code that looks up stays closed."],
  ["o", `class Rect:
    def __init__(self, w, h):
        self.w, self.h = w, h
    def area(self):
        return self.w * self.h
class Square(Rect):
    def __init__(self, s):
        super().__init__(s, s)
    def __setattr__(self, k, v):
        super().__setattr__("w", v)
        super().__setattr__("h", v)
def widen(r):
    r.w = 10
    return r.area()
print(widen(Rect(2, 3)), widen(Square(3)))`, ["30 30","60 100","30 100","30 9"], 2, "The famous example. Whoever sets the width does not expect the height to change."],
  ["o", `from collections.abc import Iterable, Sized
def total(xs):
    return sum(xs)
gen = (n for n in range(4))
print(isinstance(gen, Iterable), isinstance(gen, Sized), total(gen), total(gen))`, ["True True 6 6","True False 6 0","True False 6 6","False False 6 0"], 1, "A function that needs only Iterable takes generators too. But they can be run through only once."],
  ["o", `class Repo:
    def __init__(self):
        self.data = {}
    def save(self, k, v):
        self.data[k] = v
class ReadOnly(Repo):
    def save(self, k, v):
        pass
def register(repo, name):
    repo.save(name, 1)
    return repo.data[name]
try:
    print(register(Repo(), "ida"), register(ReadOnly(), "ida"))
except KeyError as e:
    print("KeyError:", e)`, ["1 None","1 1","AttributeError: read only","KeyError: 'ida'"], 3, "Doing nothing in silence breaks the promise too. The error appears one line later."],
  ["o", `class Checkout:
    def __init__(self, pay, log):
        self.pay, self.log = pay, log
    def buy(self, total):
        receipt = self.pay(total)
        self.log.append(receipt)
        return receipt
calls = []
c = Checkout(lambda t: f"r{t}", calls)
c.buy(5)
c.buy(7)
print(calls)`, ["['r5', 'r7']","[5, 7]","['r7']","TypeError: 'function' object has no method pay"], 0, "Fakes made of a lambda and a list. That is all a test needs when the parts are passed in."],
  ["o", `import abc
class Export(abc.ABC):
    @abc.abstractmethod
    def write(self, rows): ...
    def run(self, rows):
        return self.write(sorted(rows))
class Csv(Export):
    def write(self, rows):
        return ";".join(rows)
print(Csv().run(["b", "a"]), Export.__abstractmethods__)`, ["b;a frozenset({'write'})","a;b frozenset()","a;b frozenset({'write'})","a;b {'write', 'run'}"], 2, "An ABC pays off because it brings a shared part, `run`. For the role alone a Protocol would do."],
  ["o", `from functools import singledispatch
@singledispatch
def show(x):
    return "?"
@show.register
def _(x: int):
    return "int"
@show.register
def _(x: list):
    return "list"
print(show(1), show([]), show(True), show("a"))`, ["int list ? ?","int list int ?","int list bool str","TypeError: show() got an unexpected type"], 1, "Open for new types without a change in `show`. True is an int, so the entry for int is taken."],
  ["o", `class A:
    def cost(self):
        return 10
class Wrapped:
    def __init__(self, inner, extra):
        self.inner, self.extra = inner, extra
    def cost(self):
        return self.inner.cost() + self.extra
x = Wrapped(Wrapped(A(), 2), 3)
print(x.cost(), isinstance(x, A), hasattr(x, "cost"))`, ["15 True True","13 False True","12 False True","15 False True"], 3, "Extended by wrapping, without a change in A. It fits where only `cost` is needed."],
  ["t", "Explain single responsibility without the words “one thing”.", "I ask who would want to change the code. Marketing changes discounts, the bank changes its interface, operations changes the storage. If all three have to change the same class, a wish of one can break something of the other, tests need everything at once, and people get merge conflicts. So I separate along these reasons. The other side is cohesion: what changes for the same reason stays together. A class for each verb would be the opposite mistake, one new field would then touch five files."],
  ["t", "How do you apply the open/closed principle in Python? When do you not?", "I look for the place that is changed again and again for a new kind and make only this one open: a function as a parameter, a list or dict of functions, a registry with a decorator, `singledispatch`. The model is `sorted(key=…)`. I do not do it for the first or second case, because I do not know yet what the cases have in common, and a wrong opening is more expensive than an `if`. Two stable branches may stay. In an interview I ask what kinds are to be expected."],
  ["t", "Give an example of a broken Liskov principle that no type checker finds.", "`ReadOnlyRepo(Repo)` overrides `save` with `pass`. Names and types fit, the class can be created, its own tests are green. But a function that saves and then reads gets a KeyError in the next line. Or a gift card whose `refund` raises NotImplementedError. The promise includes what holds after the call and which exceptions may come, and a checker does not know that. I find it with contract tests: the same tests run for each variant, in pytest with a fixture that has `params`."],
  ["t", "What do you do with a variant that cannot do a part of the interface?", "I do not let it lie. Either it can fulfil the promise in its own way: the gift card refunds by putting the money back on the card. Or the method was never part of what all have in common. Then I cut the role: `Charges` with `charge`, `Refunds` with `refund`. The checkout asks for the first, the return process for the second, and the checker reports if somebody passes a gift card to the return process. Raising NotImplementedError only moves the error to a customer."],
  ["t", "Why do small Protocols fit so well with Python?", "Because a class fulfils them without naming them. So the role can stand next to the function that uses it and contain only what this function calls, mostly one or two methods. The implementation does not change, not even if it comes from a library. Fakes for tests become tiny. The standard library has the same idea in `Iterable`, `Sized` or `SupportsIndex`. A wide interface with eight methods, however, forces each fake and each variant to have things that nobody needs there."],
  ["t", "What does dependency inversion give you, and how do you do it without a framework?", "The important code, the process, no longer depends on a detail such as one bank or one database. The class takes what it needs as parameters of the constructor, typed with a narrow Protocol. One place, `main()` or the application factory, creates the real objects. Tests pass small fakes and need neither network nor patches. I pass in only what leaves the process or changes: network, database, files, clock, random. Pure functions and values I use directly."],
  ["t", "How do you recognise that SOLID was overdone in a code base?", "There is an interface for each class with exactly one implementation, names such as Manager, Helper and Impl, and to follow one request I open ten files. Tests consist of mocks that check calls instead of results, so they break with each restructuring and find no errors. A new field touches six files. Then I put things together again: inline one-line classes, turn verbs into functions, delete interfaces with one implementation. In Python this is cheap, because a Protocol can be added later at any time."],
  ["t", "Tell about a time when you broke one of the principles on purpose.", "For example: an export function had an `if` for CSV and Excel in one place, clearly not open for new formats. I left it, because one customer used it, both formats had been stable for a year and I did not know what a third would look like. I wrote the condition down: with the third format we change it. When JSON came, we made a dict of functions in half an hour, and by then we knew that all need the rows and a file object. The reason, the limit and the result belong into the answer."],
  ["t", "At which moments of a design round do the five letters appear?", "S while cutting: “prices change because of marketing, payments because of the bank”. O when the interviewer says that more kinds will come: a parameter or a list of functions at this one place. L and I when a special case cannot do something: I make the common role smaller instead of raising. D when we talk about tests or about time and network: these come in as parameters. I name the reason first and the letter at most afterwards, since the reason is what is judged."],
  ["t", "Compare the square–rectangle example with a real case from practice.", "A Square that inherits from Rectangle must change the height when the width is set, so code that sets the width and expects the old height is surprised. The mathematical “is a” does not help, the behaviour decides. In practice it is the cached repository that returns old data after a save, or the queue that sometimes delivers a message twice while the others do not. The types are the same, the promise is not. The cure is similar: immutable values, or a role that says honestly what is guaranteed."],
  ["c", "Discounts without elif", "Write `price(items, discounts=())`: `items` is a list of `(amount_in_cents, count)`, each discount a function `(items, total) -> total`, applied in order; the total never falls below 0. Also write the two makers `percent(p)` (rounds the discount down to whole cents: `total * p // 100` is taken off) and `every_nth_free(n)` (for each item `count // n` pieces are free).", `def price(items, discounts=()):
    total = sum(a for a, _ in items)
    for d in discounts:
        if d == "percent":
            total = total * 0.9
    return total

def percent(p):
    return "percent"

def every_nth_free(n):
    return "free"`, `items = [(1000, 3), (333, 1)]
assert price(items) == 3333
assert price(items, [percent(10)]) == 3000, "333 cents are taken off"
assert price(items, [every_nth_free(3)]) == 2333
assert price(items, [every_nth_free(3), percent(10)]) == 2100
assert price(items, [lambda i, t: t - 10_000]) == 0, "never below 0"
assert price(items, [lambda i, t: t - 10_000, lambda i, t: t + 5]) == 5, "0 after each step"
assert price([], [percent(50)]) == 0
assert price([(10, 7)], [every_nth_free(2)]) == 40
seen = []
price(items, [lambda i, t: seen.append((i, t)) or t])
assert seen == [(items, 3333)]`, `def price(items, discounts=()):
    total = sum(a * n for a, n in items)
    for discount in discounts:
        total = max(0, discount(items, total))
    return total

def percent(p):
    return lambda items, total: total - total * p // 100

def every_nth_free(n):
    return lambda items, total: total - sum(a * (count // n) for a, count in items)`],
  ["c", "One promise, many variants", "Write `check_contract(make, tests)`. `make()` creates a new object, `tests` is a dict name → function that takes the object. Each test gets a fresh object. Return a dict with the names of the broken tests → `\"ExceptionName: text\"` (only the name if the text is empty). AssertionError and all other normal exceptions count, KeyboardInterrupt goes through.", `def check_contract(make, tests):
    obj = make()
    broken = {}
    for name, test in tests.items():
        try:
            test(obj)
        except AssertionError as e:
            broken[name] = str(e)
    return broken`, `def adds(s):
    s.append(1)
    assert len(s) == 1, "must have one"
def refuses(s):
    s.remove(99)
def clean(s):
    assert not s
def raises_plain(s):
    raise NotImplementedError
tests = {"adds": adds, "clean": clean}
assert check_contract(list, tests) == {}, "a fresh object for each test"
bad = check_contract(list, {"refuses": refuses, "plain": raises_plain, "adds": adds})
assert bad == {"refuses": "ValueError: list.remove(x): x not in list", "plain": "NotImplementedError"}, bad
class Lazy(list):
    def append(self, x):
        pass
assert check_contract(Lazy, tests) == {"adds": "AssertionError: must have one"}
def stop(s):
    raise KeyboardInterrupt
try:
    check_contract(list, {"x": stop})
    raise SystemExit("must go through")
except KeyboardInterrupt:
    pass`, `def check_contract(make, tests):
    broken = {}
    for name, test in tests.items():
        try:
            test(make())
        except Exception as e:
            text = str(e)
            broken[name] = f"{type(e).__name__}: {text}" if text else type(e).__name__
    return broken`],
  ["c", "The order of the steps", "Write `class Checkout` with `Checkout(payment, orders, tell)`: `payment.charge(total)` returns a receipt, `orders` has `add(receipt, total)`, `tell(text)` is a function. `buy(total)` refuses `total <= 0` with ValueError before anything happens, then pays, stores, tells `\"paid <total>\"` and returns the receipt. If storing fails, the payment is given back with `payment.refund(receipt)` and the error goes on. An error in `tell` must not harm the purchase.", `class Checkout:
    def __init__(self, payment, orders, tell):
        self.payment, self.orders, self.tell = payment, orders, tell
    def buy(self, total):
        self.tell(f"paid {total}")
        self.orders.add("r", total)
        return self.payment.charge(total)`, `log = []
class Pay:
    def charge(self, total):
        log.append(("charge", total))
        return "r1"
    def refund(self, receipt):
        log.append(("refund", receipt))
class Orders:
    def __init__(self, broken=False):
        self.broken = broken
    def add(self, receipt, total):
        if self.broken:
            raise OSError("disk full")
        log.append(("add", receipt, total))
tell = lambda t: log.append(("tell", t))
assert Checkout(Pay(), Orders(), tell).buy(50) == "r1"
assert log == [("charge", 50), ("add", "r1", 50), ("tell", "paid 50")], log
log.clear()
try:
    Checkout(Pay(), Orders(), tell).buy(0)
    raise SystemExit("must refuse 0")
except ValueError:
    assert log == []
try:
    Checkout(Pay(), Orders(broken=True), tell).buy(5)
    raise SystemExit("the error must go on")
except OSError:
    assert log == [("charge", 5), ("refund", "r1")], log
log.clear()
def broken_tell(t):
    raise ConnectionError
assert Checkout(Pay(), Orders(), broken_tell).buy(7) == "r1", "the mail is not important enough"
assert log == [("charge", 7), ("add", "r1", 7)]`, `class Checkout:
    def __init__(self, payment, orders, tell):
        self._payment, self._orders, self._tell = payment, orders, tell

    def buy(self, total):
        if total <= 0:
            raise ValueError("total must be positive")
        receipt = self._payment.charge(total)
        try:
            self._orders.add(receipt, total)
        except Exception:
            self._payment.refund(receipt)
            raise
        try:
            self._tell(f"paid {total}")
        except Exception:
            pass                       # in real code: log it
        return receipt`],
],
/* == end solid-lld == */
/* == thread-safe-design == */
'thread-safe-design': [
  ["m", "How do you say precisely that a class is thread-safe?", ["It uses a lock","It is used by only one thread","Its invariant is true after each public method, however the calls are mixed","It has no global variables"], 2, "First the sentence, then the lock. Without the sentence you do not know what to protect."],
  ["m", "Which two conditions together make an object dangerous?", ["It is shared by threads, and at least one changes it","It is large, and it has many methods","It is global, and it has a `__del__`","It is slow, and it uses files"], 0, "Remove one of them, and no lock is needed."],
  ["m", "`if seat not in sold: sold.add(seat)`. What is this pattern called?", ["Double dispatch","Copy on write","Read-only access","Check, then act"], 3, "In the gap between the two steps another thread can do the same."],
  ["m", "Why does the GIL not make `if self.free > 0: self.free -= 1` safe?", ["The GIL exists only on Windows","The thread can be changed between the check and the change","The GIL protects only lists","It does make it safe"], 1, "The GIL protects the inside of the interpreter, not a step that consists of several."],
  ["m", "Both `is_free` and `buy` take the lock. Why is `if s.is_free(5): s.buy(5)` still a problem?", ["The lock is taken twice, which is forbidden","`is_free` returns a copy","Between the two calls nobody holds the lock","It is no problem"], 2, "So `buy` must check itself and raise. The answer of `is_free` is only good for a display."],
  ["m", "Where does the lock belong?", ["As a private field in the object whose state it protects","As a global variable for the whole program","As a parameter of each method","In the class that calls"], 0, "Then no caller can forget it, and nobody outside can hold it."],
  ["m", "`buy` holds a `threading.Lock` and calls the public `is_free`, which takes the same lock. What happens?", ["Nothing, the same thread may enter again","RuntimeError at once","The second `with` is skipped","The thread waits for itself for ever"], 3, "Lock is not reentrant. Better a private `_is_free` that expects the lock."],
  ["m", "How do you find the right size of a lock?", ["As small as possible, one per field","It covers what the invariant speaks of: one per aggregate","One for the whole program","By the number of CPU cores"], 1, "What must be right together is changed together. Other aggregates run on side by side."],
  ["m", "Why should a method that only reads take the lock as well?", ["Otherwise Python raises an error","So that it gets slower","Otherwise it can see fields that do not belong to the same moment","Reading destroys data"], 2, "`free` from before and `sold` from after a purchase: a sum that never existed."],
  ["m", "What is wrong with `return self._sold` in a locked class?", ["The dict is copied","The type is not clear","The lock is not released","The caller gets the real dict and uses it without the lock"], 3, "Return a copy made under the lock, or a frozen snapshot."],
  ["m", "Why must a callback not run inside the lock?", ["You do not know how long it takes and which locks it wants","Callbacks cannot raise exceptions","Python forbids calls in a `with` block","It would run twice"], 0, "Collect what has happened, leave the lock, then tell the others."],
  ["m", "A payment takes two seconds and lies between checking and selling. What is the best design?", ["Hold the lock for two seconds","Reserve the seat, release the lock, pay, then confirm or give back","Pay first, then look whether a seat is free","Use one lock per customer"], 1, "A state in between, reserved, replaces the long lock."],
  ["m", "Two threads swap tickets between two sales, in opposite directions. How do you avoid a deadlock?", ["With an RLock per sale","With a `time.sleep` between the locks","Take the locks always in the same order, for example by id","With two callbacks"], 2, "Without a circle nobody waits for ever. The case of twice the same sale needs a thought too."],
  ["m", "A price list is read 10,000 times a second and changed twice a day. What fits best?", ["A lock around each reading","A queue with a worker","One list per customer","An immutable object; for a change a new one is built and the reference replaced"], 3, "Readers need no lock and see either the old or the new list as a whole."],
  ["m", "Copy on write: why should a reader store `prices = self._prices` in a local name first?", ["Otherwise two readings can get two different versions","Local names are immutable","To copy the list","Because attributes cannot be read twice"], 0, "The reference can be replaced at any time. One name, one version."],
  ["m", "What is optimistic locking?", ["A lock with a timeout","Writing with a version number: it only works if nobody has changed the data since reading","A lock that is always free","Two locks at the same time"], 1, "It fits if a long time lies between reading and writing and conflicts are rare."],
  ["m", "One worker owns the state, all others put wishes into a queue. What is the advantage?", ["Everything runs in parallel","The queue can never get full","The logic needs no lock, and the order is clear","No thread is needed"], 2, "It is the idea of actors. Give the queue a maximum size, or it grows without end."],
  ["m", "In asyncio: when is check-then-act safe without a lock?", ["Always, since there is only one thread","Never","Only with `gather`","If there is no `await` between the check and the change"], 3, "Tasks change only at an await. With one in the middle the gap is back."],
  ["m", "What happens with `with threading.Lock():` around an `await`, if a second task wants the same lock?", ["The whole event loop blocks, and the first task can never go on","The second task waits politely","Python changes it into an asyncio.Lock","The await is skipped"], 0, "The thread that should wake up the first task is waiting itself. Use `asyncio.Lock`."],
  ["m", "Your class has a perfect lock. The application runs with four worker processes. What about the last seat?", ["It is sold exactly once","It can be sold once per process","The second process gets an error","The lock is shared automatically"], 1, "The decision must move to where all can see it, for example a unique key in the database."],
  ["o", `class Sale:
    def __init__(self):
        self.free = 1
    def check(self):
        return self.free > 0
    def take(self):
        self.free -= 1
s = Sale()
ida, ben = s.check(), s.check()
if ida:
    s.take()
if ben:
    s.take()
print(s.free)`, ["0","1","-1","ValueError"], 2, "Played by hand: both check first, then both act. That is exactly what two threads can do."],
  ["o", `import threading
lock = threading.Lock()
with lock:
    print(lock.locked(), lock.acquire(blocking=False), end=" ")
print(lock.locked())`, ["True False False","True True False","False True True","RuntimeError"], 0, "The second acquire does not get it, not even in the same thread. With blocking it would wait for ever."],
  ["o", `import threading
lock = threading.RLock()
with lock:
    with lock:
        print("inner", end=" ")
    print("outer", end=" ")
print("done")`, ["inner done","outer done","nothing, it blocks","inner outer done"], 3, "An RLock may be taken several times by the same thread. It counts and is free after the last release."],
  ["o", `class Sale:
    def __init__(self):
        self._sold = {}
    def sold(self):
        return self._sold
s = Sale()
view = s.sold()
s._sold[1] = "Ida"
try:
    for seat in view:
        s._sold[seat + 1] = "Ben"
except RuntimeError as e:
    print(e)`, ["nothing is printed","dictionary changed size during iteration","maximum recursion depth exceeded","list changed size during iteration"], 1, "The caller loops over the real inside. A copy would have saved it."],
  ["o", `import threading
lock = threading.Lock()
def work():
    with lock:
        raise ValueError("broken")
try:
    work()
except ValueError:
    print(lock.locked())`, ["True","ValueError: broken","False","it blocks"], 2, "`with` releases the lock on an exception too. With acquire and release by hand you would need `finally`."],
  ["o", `from types import MappingProxyType
class Prices:
    def __init__(self, d):
        self._now = MappingProxyType(dict(d))
    def change(self, **new):
        self._now = MappingProxyType({**self._now, **new})
p = Prices({"rome": 50})
old = p._now
p.change(rome=60, oslo=40)
print(dict(old), len(p._now), old is p._now)`, ["{'rome': 50} 2 False","{'rome': 60, 'oslo': 40} 2 True","{'rome': 60} 2 False","{'rome': 50} 1 False"], 0, "Whoever holds the old version keeps it whole. The new one is another object."],
  ["o", `class Conflict(Exception): ...
class Doc:
    def __init__(self):
        self.text, self.version = "a", 1
    def save(self, text, version):
        if version != self.version:
            raise Conflict
        self.text, self.version = text, version + 1
d = Doc()
v1 = v2 = d.version
d.save("ida", v1)
try:
    d.save("ben", v2)
except Conflict:
    print(d.text, d.version)`, ["ben 3","ben 2","a 1","ida 2"], 3, "Ben read version 1, but it is 2 now. His change does not silently overwrite Ida’s."],
  ["o", `import asyncio
sold = []
async def buy(who):
    if not sold:
        await asyncio.sleep(0)
        sold.append(who)
async def main():
    await asyncio.gather(buy("Ida"), buy("Ben"))
    print(sold)
await main()`, ["['Ida']","['Ida', 'Ben']","['Ben']","[]"], 1, "Even `sleep(0)` gives the others a turn. Both checked before one acted."],
  ["o", `import asyncio
sold = []
async def buy(who):
    if not sold:
        sold.append(who)
        await asyncio.sleep(0)
async def main():
    await asyncio.gather(buy("Ida"), buy("Ben"))
    print(sold)
await main()`, ["['Ida']","['Ida', 'Ben']","['Ben']","[]"], 0, "Check and change without an await in between are one step for the event loop."],
  ["o", `import asyncio
order = []
async def step(lock, who):
    async with lock:
        order.append(who + "1")
        await asyncio.sleep(0)
        order.append(who + "2")
async def main():
    lock = asyncio.Lock()
    await asyncio.gather(step(lock, "a"), step(lock, "b"))
    print(" ".join(order))
await main()`, ["a1 b1 a2 b2","a1 b1 b2 a2","a1 a2 b1 b2","b1 b2 a1 a2"], 2, "The asyncio.Lock keeps the second task out, although the first one waits inside."],
  ["o", `import threading
free = 1
got = []
gap = threading.Barrier(2)
def buy(who):
    global free
    if free > 0:
        gap.wait()
        free = 0
        got.append(who)
ts = [threading.Thread(target=buy, args=(w,)) for w in ("ida", "ben")]
for t in ts: t.start()
for t in ts: t.join()
print(sorted(got), free)`, ["['ida'] 0","['ben'] 0","['ben', 'ida'] -1","['ben', 'ida'] 0"], 3, "The barrier forces both through the check. In the end `free` even looks right, which hides the error.", {"local":"starts threads"}],
  ["o", `from concurrent.futures import ThreadPoolExecutor
import threading
class Counter:
    def __init__(self):
        self._lock, self.n = threading.Lock(), 0
    def add(self, _):
        with self._lock:
            n = self.n
            self.n = n + 1
c = Counter()
with ThreadPoolExecutor(8) as pool:
    list(pool.map(c.add, range(5000)))
print(c.n)`, ["5000","5001","625","somewhere below 5000, different each time"], 0, "Reading and writing are one step under the lock, so nothing is lost.", {"local":"starts threads"}],
  ["t", "How do you answer “What happens if two users do that at the same time?”", "I first name the invariant, for example “no seat is sold twice, and sold plus free is the number of seats”. Then I show the gap: `buy` checks and then changes. In one process I put a private lock into the Sale and hold it around both steps. I add what stays outside: payment and mails. Then I say what changes with several servers: the decision moves into the database with a unique key on concert and seat, and each wish gets a key so that sending it twice does no harm."],
  ["t", "Why does thread safety influence the public interface of a class?", "Because the caller cannot close gaps between two calls. `if sale.is_free(5): sale.buy(5)` is unsafe even if both methods lock inside. So the class must offer whole steps: `buy(seat)` that works or raises, `get_or_create(key)`, `transfer(a, b)`. It must also not give away its changeable inside but a copy or a frozen snapshot, and return at once what belongs together. The same thought lies behind `dict.setdefault` and `queue.get_nowait`."],
  ["t", "One lock for everything, one per aggregate or one per field? Explain the choice.", "The invariant decides. It says which data must be right together, and these get one lock. For a sale that is the seats and the counter of one concert, so one lock per concert. One for the whole shop would be right but let Rome wait for Oslo. One per seat would make “three seats side by side” or the counter need several locks, with the danger of a deadlock. If one lock really becomes the bottleneck, I first measure and shorten the locked part."],
  ["t", "Which rules do you have for the code inside a lock?", "Only quick work in memory. No network, no database, no waiting for another thread, no callback and no method of a foreign object, since I do not know how long it takes and which locks it wants. I collect what has happened in local variables and tell the others after the block. If something slow lies in the middle, I split the step: reserve, release, pay, confirm or give back. And always `with`, so that the lock is free again after an exception."],
  ["t", "How do you change two locked objects in one step?", "I take both locks, always in the same order, for example sorted by id. So no two threads can wait for each other in a circle. If both are the same object, I take it only once. Before that I ask whether it has to be one step at all. Often two steps with a way back are enough: buy the new ticket, then give back the old one, and undo the first if the second fails. This also works across servers, where a shared lock does not exist."],
  ["t", "Name three ways to do without a lock, with an example for each.", "First immutability: a price list is a frozen object, a change builds a new one and replaces the reference, so readers never see half a change. Second a single owner: one worker thread holds the state, the others send wishes through a queue, as with actors or a log writer. Third optimistic writing: the data carry a version number, and saving works only if it is unchanged; this fits forms that stay open for minutes. In all three I have removed sharing, changing or waiting."],
  ["t", "What is different about thread-safe design in asyncio?", "There is only one thread, and tasks change only at an `await`. So check and change without an await between them are one step, and most small classes need no lock at all. If an await lies between them, I turn the order round: reserve first, then await the payment, and give back in `except BaseException`, since the task can also be cancelled. Otherwise I take an `asyncio.Lock` per aggregate. A `threading.Lock` around an await can block the loop for ever."],
  ["t", "How do you test whether a class is thread-safe?", "A test can only find errors, not prove that there are none. I start many threads, let them wait at a Barrier so that they begin together, and then check the invariant, for example that five seats give exactly five different tickets. To show a certain gap, I put a Barrier or an Event at this place, so that the error happens each time and not by luck. In addition I go through each method: which fields does it touch, is the lock held, which foreign code runs inside, what leaves the object?"],
  ["t", "Why is a lock not enough with several worker processes, and what do you do?", "Each process has its own memory, so its own object and its own lock. Four workers can sell the last seat four times. The decision has to be made where all can see it: in the database with a unique key on concert and seat, with `SELECT … FOR UPDATE`, or with a version number in the WHERE clause. Redis with an atomic command is possible too. In addition each wish gets an idempotency key, so that a repeated request returns the first result and does not buy twice."],
  ["t", "When do you choose a queue with one worker instead of a lock?", "If the state is complicated, the work on it is short and the order matters: writing a log file, a matching engine, a game. The worker’s code is then as simple as without threads, and there can be no deadlock by locks. The price is that everything goes through one place, answers have to come back in a Future, and errors must be handed over there too. I set a maximum size for the queue, so that the callers feel the pressure instead of the memory filling up."],
  ["c", "A safe wallet", "Write `class Wallet` with `Wallet(balance)`, `withdraw(amount)` (raises `Empty` if there is not enough and changes nothing), `deposit(amount)`, `balance` as a property, and the function `transfer(a, b, amount)`, which moves money in one step, without a deadlock when two threads transfer in opposite directions, and also for `a is b`. While a wallet is being changed, reading waits.", `import threading

class Empty(Exception): ...

class Wallet:
    def __init__(self, balance):
        self.balance = balance
        self.lock = threading.Lock()
    def withdraw(self, amount):
        self.balance -= amount
    def deposit(self, amount):
        self.balance += amount

def transfer(a, b, amount):
    with a.lock:
        with b.lock:
            a.balance -= amount
            b.balance += amount`, `import threading
w = Wallet(10)
w.deposit(5)
w.withdraw(12)
assert w.balance == 3
try:
    w.withdraw(4)
    raise SystemExit("must raise Empty")
except Empty:
    assert w.balance == 3
a, b = Wallet(1000), Wallet(1000)
try:
    transfer(a, b, 5000)
    raise SystemExit("must raise Empty")
except Empty:
    assert (a.balance, b.balance) == (1000, 1000)
def run(x, y):
    for _ in range(3000):
        transfer(x, y, 1)
        transfer(y, x, 1)
ts = [threading.Thread(target=run, args=p, daemon=True) for p in ((a, b), (b, a), (a, b), (b, a))]
for t in ts: t.start()
for t in ts: t.join(20)
assert not any(t.is_alive() for t in ts), "deadlock"
assert a.balance + b.balance == 2000
t = threading.Thread(target=transfer, args=(a, a, 1), daemon=True)
t.start()
t.join(3)
assert not t.is_alive(), "a wallet to itself"
assert a.balance + b.balance == 2000`, `import itertools
import threading

class Empty(Exception): ...

class Wallet:
    _ids = itertools.count()

    def __init__(self, balance):
        self._id = next(self._ids)
        self._lock = threading.Lock()
        self._balance = balance

    @property
    def balance(self):
        with self._lock:
            return self._balance

    def deposit(self, amount):
        with self._lock:
            self._balance += amount

    def withdraw(self, amount):
        with self._lock:
            self._take(amount)

    def _take(self, amount):
        if amount > self._balance:
            raise Empty(amount)
        self._balance -= amount

def transfer(a, b, amount):
    if a is b:
        return
    first, second = sorted((a, b), key=lambda w: w._id)
    with first._lock, second._lock:
        a._take(amount)
        b._balance += amount`, {"local":"starts threads"}],
  ["c", "Reserve before the await", "Write `class Sale(seats)` for asyncio. `await buy(seat, who, pay)` raises `Sold` if the seat is taken or does not exist (1 … seats). Otherwise it first reserves the seat, then awaits `pay(who)` and returns the seat. If paying fails or the task is cancelled, the seat is free again and the error goes on. `sold` is a dict copy seat → who with paid seats only; `free` is the number of seats that are neither sold nor reserved.", `class Sold(Exception): ...

class Sale:
    def __init__(self, seats):
        self.seats = seats
        self.sold = {}
    @property
    def free(self):
        return self.seats - len(self.sold)
    async def buy(self, seat, who, pay):
        if seat in self.sold:
            raise Sold
        await pay(who)
        self.sold[seat] = who
        return seat`, `import asyncio
paid = []
async def pay(who):
    await asyncio.sleep(0.01)
    if who == "eve":
        raise ValueError("refused")
    paid.append(who)
async def main():
    s = Sale(2)
    r = await asyncio.gather(s.buy(1, "ida", pay), s.buy(1, "ben", pay), return_exceptions=True)
    assert r[0] == 1 and isinstance(r[1], Sold), r
    assert paid == ["ida"], "nobody pays for a taken seat"
    t = asyncio.create_task(s.buy(2, "eve", pay))
    await asyncio.sleep(0)
    assert s.free == 0 and s.sold == {1: "ida"}, "reserved, but not sold"
    try:
        await t
        raise SystemExit("must go on")
    except ValueError:
        pass
    assert s.free == 1
    t = asyncio.create_task(s.buy(2, "kim", pay))
    await asyncio.sleep(0)
    t.cancel()
    try:
        await t
    except asyncio.CancelledError:
        pass
    assert s.free == 1, "cancelled: the seat is free again"
    for bad in (0, 3):
        try:
            await s.buy(bad, "x", pay)
            raise SystemExit("no such seat")
        except Sold:
            pass
    s.sold.clear()
    assert s.sold == {1: "ida"}, "only a copy"
await main()`, `class Sold(Exception): ...

class Sale:
    def __init__(self, seats):
        self._seats = seats
        self._sold = {}
        self._reserved = set()

    @property
    def sold(self):
        return dict(self._sold)

    @property
    def free(self):
        return self._seats - len(self._sold) - len(self._reserved)

    async def buy(self, seat, who, pay):
        if not 1 <= seat <= self._seats or seat in self._sold or seat in self._reserved:
            raise Sold(seat)
        self._reserved.add(seat)
        try:
            await pay(who)
            self._sold[seat] = who
        finally:
            self._reserved.discard(seat)
        return seat`],
  ["c", "Settings that never show half a change", "Write `class Settings(**start)`. `current` returns an immutable mapping (writing raises TypeError). `update(**changes)` replaces the mapping by a new one and returns its version number (the start is version 1). `update_if(version, **changes)` does so only if `version` is the present one, otherwise it raises `Conflict`. A mapping that somebody holds never changes. `version` is a property.", `class Conflict(Exception): ...

class Settings:
    def __init__(self, **start):
        self.current = start
        self.version = 1
    def update(self, **changes):
        self.current.update(changes)
        self.version += 1
        return self.version
    def update_if(self, version, **changes):
        return self.update(**changes)`, `s = Settings(color="red", size=1)
old = s.current
assert dict(old) == {"color": "red", "size": 1} and s.version == 1
try:
    old["color"] = "blue"
    raise SystemExit("must be immutable")
except TypeError:
    pass
assert s.update(size=2, new=True) == 2
assert dict(old) == {"color": "red", "size": 1}, "the old one stays whole"
assert dict(s.current) == {"color": "red", "size": 2, "new": True}
assert s.update_if(2, color="green") == 3
try:
    s.update_if(2, color="black")
    raise SystemExit("must raise Conflict")
except Conflict:
    pass
assert s.current["color"] == "green" and s.version == 3
assert s.current is s.current, "no copy for each reading"`, `import threading
from types import MappingProxyType

class Conflict(Exception): ...

class Settings:
    def __init__(self, **start):
        self._lock = threading.Lock()                     # only for writers
        self._state = (1, MappingProxyType(start))        # one reference for both

    @property
    def current(self):
        return self._state[1]

    @property
    def version(self):
        return self._state[0]

    def update(self, **changes):
        with self._lock:
            return self._replace(changes)

    def update_if(self, version, **changes):
        with self._lock:
            if version != self._state[0]:
                raise Conflict(version)
            return self._replace(changes)

    def _replace(self, changes):
        version, now = self._state
        self._state = (version + 1, MappingProxyType({**now, **changes}))
        return version + 1`],
],
/* == end thread-safe-design == */
/* == api-of-a-library == */
'api-of-a-library': [
  ["m", "Where do you begin when you design a library for others?", ["With the class diagram of the inside","With the list of all options","With the lines that a user will write most often","With the exceptions"], 2, "The most frequent case should be one line. The inside follows from it."],
  ["m", "What does the `*` in `def retry(func, /, *, attempts=3)` do?", ["Everything behind it has to be named at the call","It collects all arguments in a tuple","It makes `attempts` required","It unpacks `func`"], 0, "Calls become readable, and you can add and sort parameters later."],
  ["m", "And what does the `/` do?", ["It divides the parameters into two groups for the documentation only","It makes `func` optional","It forbids lambdas","What stands before it can only be passed by position, so its name is not part of the promise"], 3, "You can rename `func` later without breaking anybody."],
  ["m", "Which parameter is the most likely to cause trouble in two years?", ["`timeout: float = 10.0`","`fast: bool = False`","`attempts: int = 3`","`on: tuple[type[Exception], ...]`"], 1, "As soon as there is a third kind, True and False are not enough. A Literal or an object can grow."],
  ["m", "What makes a good default?", ["It shows the strongest feature","It is always None","It is safe and has a limit, since most people never change it","It raises an error"], 2, "Three attempts, a growing pause, only network errors. No surprise without reading."],
  ["m", "`None` means “no limit”. How do you recognise “not given”?", ["With `if not timeout`","With `timeout == None`","With a second boolean parameter","With a sentinel as the default, compared with `is`"], 3, "`_MISSING = object()`, or `sentinel(\"MISSING\")` since 3.15."],
  ["m", "What is wrong with a function that returns the data or `False`?", ["The caller has to look at the type of the result and will forget it","False needs more memory","Python does not allow two types","Nothing, it is the usual way"], 0, "Always the same kind of result, otherwise an exception."],
  ["m", "Why one base class for all exceptions of the library?", ["Python demands it","Users can catch everything of the library with one line, and you can add finer classes later","It makes the traceback shorter","Then `except Exception` no longer catches them"], 1, "`except AgainError` stays right, even if version 1.4 brings new errors."],
  ["m", "What does `raise GaveUp(3) from error` give the user?", ["The first error is deleted","Both errors are raised one after the other","The traceback shows both, and `e.__cause__` holds the original","Only the text of the first error"], 2, "With `from None` you would hide the cause. That is rarely a favour."],
  ["m", "What does Hyrum’s Law say?", ["Every library gets slower","Two libraries never fit together","Every function needs a test","With enough users somebody depends on everything that can be seen"], 3, "Also on the order of a result or on a text. So keep the visible part small."],
  ["m", "What is `__all__` in `again/__init__.py` good for?", ["It lists the public names; `from again import *` and documentation tools follow it","It makes all other names invisible","It speeds up the import","It loads all submodules"], 0, "It is a statement, no lock. Together with underscores it says what is promised."],
  ["m", "Why should a hook get one event object instead of five parameters?", ["Objects are faster","A new field later breaks no hook that already exists","Functions can have at most four parameters","For the type checker"], 1, "A sixth parameter would break each function that users have written."],
  ["m", "Which extension point ties your hands the most?", ["A function as a parameter","A Protocol with one method","Users inherit from your class and override methods","An event object"], 2, "Then even the order in which you call your own methods becomes a promise."],
  ["m", "What may a library do on `import`?", ["Configure logging","Open the connection to save time later","Start a worker thread","Define names, and as little else as possible"], 3, "An import should be fast and without consequences. All else belongs to the application."],
  ["m", "How does a library log correctly?", ["`getLogger(\"again\")` with a NullHandler; the application decides about output","`logging.basicConfig(level=DEBUG)`","With `print`","Into a file of its own in the home directory"], 0, "Whoever configures the root logger takes this decision away from the application."],
  ["m", "Which change is NOT compatible?", ["A new function","A new method in a Protocol that users implement","A new keyword parameter with a default","An exception class that inherits from the old one"], 1, "All classes of the users lack the method now. For callers alone it would be harmless."],
  ["m", "You change the default from 3 to 5 attempts in version 1.2. What is dangerous about it?", ["Nothing","Everybody gets a TypeError","The behaviour changes for all without any error or warning","Python keeps the old value"], 2, "Silent changes are the worst, since nobody looks for the reason in an update."],
  ["m", "How do you rename a parameter in a published function?", ["In one step, and mention it in the changelog","Never again","With a copy of the library","Accept both for a while, warn with the new name, remove the old one in the next large version"], 3, "The warning says what to write instead and when the old one goes."],
  ["m", "What does `stacklevel=2` do in `warnings.warn`?", ["The warning points to the line that called your function","The warning is shown twice","It turns the warning into an error","It is shown only in tests"], 0, "Without it the user sees a line of your library and does not know where to change something."],
  ["m", "What does the file `py.typed` in a package say?", ["That the package is written in C","That its type hints are meant for checkers of the users","That it was checked with mypy","That it needs Python 3.13"], 1, "Without it checkers ignore the hints of an installed package."],
  ["o", `def retry(func, /, *, attempts=3):
    return func, attempts
try:
    retry("f", 5)
except TypeError as e:
    print(e)`, ["('f', 5)","retry() takes 1 positional argument but 2 were given","retry() got an unexpected keyword argument '5'","attempts must be an int"], 1, "Everything after the star has to be named."],
  ["o", `def call(func, /, **kw):
    return kw
print(call(print, func=1, end=2))`, ["TypeError: call() got multiple values for argument 'func'","{'end': 2}","{'func': 1, 'end': 2}","{}"], 2, "Because of the slash the name `func` is free for the keywords. That matters for wrappers."],
  ["o", `_MISSING = object()
def get(d, key, default=_MISSING):
    if key in d:
        return d[key]
    if default is _MISSING:
        raise KeyError(key)
    return default
print(get({}, "a", None), end=" ")
try:
    get({}, "a")
except KeyError as e:
    print("KeyError", e)`, ["KeyError 'a'","None None","None KeyError a","None KeyError 'a'"], 3, "None is a real default here. The text of a KeyError is the repr of the key."],
  ["o", `class AgainError(Exception): ...
class GaveUp(AgainError): ...
def work():
    try:
        {}["x"]
    except KeyError as e:
        raise GaveUp("after 3") from e
try:
    work()
except AgainError as e:
    print(type(e).__name__, repr(e.__cause__))`, ["GaveUp KeyError('x')","AgainError KeyError('x')","GaveUp None","KeyError 'x'"], 0, "Caught by the base class, but the object is a GaveUp and carries its cause."],
  ["o", `def log(msg, tags=[]):
    tags.append(msg)
    return tags
log("a")
print(log("b"), log("c", []))`, ["['b'] ['c']","['a', 'b'] ['c']","['a', 'b'] ['a', 'b', 'c']","['b'] ['b', 'c']"], 1, "One list for all calls without tags. Use a tuple or None."],
  ["o", `import warnings
def old():
    warnings.warn("use new()", DeprecationWarning, stacklevel=2)
    return 1
with warnings.catch_warnings(record=True) as w:
    warnings.simplefilter("always")
    x = old() + old()
print(x, len(w), w[0].category.__name__)`, ["2 1 DeprecationWarning","2 2 UserWarning","2 2 DeprecationWarning","1 1 DeprecationWarning"], 2, "With “always” each call warns. By default the same place is reported only once."],
  ["o", `import warnings
@warnings.deprecated("use retry()")
def run_again():
    return "ok"
with warnings.catch_warnings():
    warnings.simplefilter("error")
    try:
        run_again()
    except DeprecationWarning as e:
        print("stopped:", e, "|", run_again.__deprecated__)`, ["ok","stopped: DeprecationWarning | True","AttributeError: 'function' object has no attribute '__deprecated__'","stopped: use retry() | use retry()"], 3, "In tests one can turn warnings into errors. The text also stands on the function, for tools.", {"py":"3.13"}],
  ["o", `from dataclasses import dataclass
@dataclass(frozen=True, kw_only=True)
class Policy:
    attempts: int = 3
    wait: float = 0.5
try:
    print(Policy(attempts=5), end=" ")
    Policy(5)
except TypeError:
    print("by name only")`, ["Policy(attempts=5, wait=0.5) by name only","Policy(5, 0.5) by name only","by name only","Policy(attempts=5, wait=0.5) Policy(attempts=5, wait=0.5)"], 0, "kw_only does for a dataclass what the star does for a function."],
  ["o", `import types
again = types.ModuleType("again")
exec('''
__all__ = ["retry"]
def retry(): return "public"
def clamp(): return "helper"
''', again.__dict__)
import sys
sys.modules["again_demo"] = again
ns = {}
exec("from again_demo import *", ns)
print("retry" in ns, "clamp" in ns, again.clamp())`, ["True True helper","True False helper","False False helper","True False None"], 1, "`__all__` limits the star import. Who asks by name still gets the helper."],
  ["o", `def backoff(first=0.5, factor=2, limit=5):
    return lambda n: min(limit, first * factor ** (n - 1))
w = backoff()
print([w(n) for n in range(1, 6)])`, ["[0.5, 1.0, 1.5, 2.0, 2.5]","[1.0, 2.0, 4.0, 5, 5]","[0.5, 1.0, 2.0, 4.0, 5]","[0.5, 1.0, 2.0, 4.0, 8.0]"], 2, "It doubles up to the limit. min returns the limit as it was given, an int."],
  ["o", `import types
mod = types.ModuleType("again")
def __getattr__(name):
    if name == "run_again":
        return "retry (old name)"
    raise AttributeError(f"module 'again' has no attribute {name!r}")
mod.__getattr__ = __getattr__
print(mod.run_again, end=" | ")
try:
    mod.foo
except AttributeError as e:
    print(e)`, ["retry (old name) | module 'again' has no attribute 'foo'","module 'again' has no attribute 'run_again'","retry (old name) | None","retry (old name) | retry (old name)"], 0, "Since 3.7 a module may have `__getattr__`. That is how old names can go on working and warn."],
  ["o", `from functools import wraps
def retrying(f):
    @wraps(f)
    def wrapper(*a, **k):
        return f(*a, **k)
    return wrapper
@retrying
def fetch(url: str) -> bytes:
    "Loads a page."
import inspect
print(fetch.__name__, fetch.__doc__, inspect.signature(fetch))`, ["wrapper None (*a, **k)","fetch Loads a page. (*a, **k)","wrapper Loads a page. (url: str) -> bytes","fetch Loads a page. (url: str) -> bytes"], 3, "`wraps` also sets `__wrapped__`, and signature follows it. Without it your decorator spoils the help of your users."],
  ["t", "How do you begin the design of a library that other teams will use?", "With the call, not with the inside. I write the three most frequent uses as an example, as if the library existed: one line for the normal case, one with an option, one as a decorator. I read them aloud and show them to somebody who does not know the project. Only then do I build what is needed for them. If I start with my classes, the user has to create a policy, a configuration and an executor first, because these happen to exist. The normal case must work without reading."],
  ["t", "Which rules do you have for the parameters of a public function?", "At most one or two by position, all others after a star, so that calls can be read and I can add or sort later. The first often with a slash, so that its name is no promise. No flags that will soon need a third value, rather a Literal or an object. General input types such as Iterable or PathLike. The same name for the same idea in all functions, and names from the standard library, `timeout`, `key`, `encoding`. Wrong values are refused at once with a clear ValueError."],
  ["t", "Why are defaults so important, and what is a bad one you know?", "Because nearly all users keep them. So the default has to be safe and must have a limit. A well-known bad example is that `requests` has no timeout: a server that does not answer blocks a worker for ever, and today it cannot be changed without breaking programs. Others are a changeable default list that all calls share, or a retry that repeats every `Exception` and so hides programming mistakes. Changing a default later is dangerous too, since it happens without an error."],
  ["t", "How do you design the errors of a library?", "There is one base class, `AgainError`, and below it a few classes that a caller would treat differently. So `except AgainError` catches everything, and new subclasses are compatible. I raise them with `from error`, so that the real cause stays visible. Wrong arguments give a ValueError or TypeError at once, with the value and the expectation in the text. Internal errors such as a KeyError from my cache never get out. Data that a program needs stand as attributes on the exception and not only in the text."],
  ["t", "How do you separate public from private in a Python package?", "Python has no lock, so I need clear signs. Internal modules and names begin with an underscore. The public names are imported in `__init__.py` and listed in `__all__`, and only these are documented. So I can move files inside without breaking anybody. When in doubt, a name stays private, since publishing later is easy and taking back takes a year. I also keep in mind that people rely on things nobody promised, such as the order of a list or the text of a repr."],
  ["t", "How can users extend your library without you knowing their case?", "Through places at which they pass in a function: which errors are repeated, how long to wait, what happens before each pause. The function gets one event object, so I can add fields later. If a part needs several methods, I publish a small Protocol. For plugins that are installed separately there are entry points, as in pytest. I avoid inheritance as an extension point, because then the inside of my class, even the order of its calls, becomes part of the promise."],
  ["t", "Which changes break users, and how do you prevent accidents?", "Compatible is what accepts more or promises more: a new function, a new keyword parameter with a default, a finer exception class. A break is a new required parameter, a renamed one, a removed name, another type of result, a new method in a Protocol that users implement. A changed default is a silent break. Against accidents I have a test that compares the public signatures with a stored list, or a tool such as griffe, and I run the examples of the documentation as tests."],
  ["t", "Describe an orderly deprecation from the first notice to the removal.", "In version 1.3 I introduce the new name and let the old one work. When it is used, a DeprecationWarning appears that names the replacement and the version of the removal, with `stacklevel=2`, so that it points to the user’s line. For functions and classes there is `@warnings.deprecated` since 3.13, which type checkers show as well. It stands in the changelog and in the docs too, because Python shows such warnings only in `__main__` by default. In 2.0 the old name goes. Between them there should be months, not days."],
  ["t", "What must a library not do because it is only a guest in a program?", "No work on import: no connections, threads or files. No `logging.basicConfig`, only a logger of its own with a NullHandler. No print, no `sys.exit`, no change of global things such as locale, warnings filters or socket timeouts. No global settings of its own either, since two parts of a program could need different ones, and tests would influence each other. Settings belong into objects. And few dependencies without upper limits, because each one can lead to a conflict in a strange project."],
  ["t", "A user asks for the tenth option in your function. How do you decide?", "I first ask what the user wants to achieve. Often an existing extension point is enough, and I put an example into the documentation: four lines with `before_sleep` for metrics. If many need it and it fits the purpose, I add it as a keyword parameter with a default. If it is a new topic, it belongs into a package of its own or an extra. Each option costs when building, explaining, testing and changing, and it can hardly be taken back. A friendly no with a way out is part of the design."],
  ["c", "Repeat a call", "Write `retry(func, /, *, attempts=3, on=(ConnectionError, TimeoutError), before_retry=None)`. It returns the result of `func()`. Errors in `on` lead to a new attempt; after the last one `GaveUp` (subclass of `AgainError`, attribute `attempts`) is raised with the last error as its cause. Other errors go through at once. `before_retry(attempt, error)` is called before each new attempt. `attempts < 1` raises `ValueError` before anything is called.", `class AgainError(Exception): ...
class GaveUp(AgainError): ...

def retry(func, attempts=3, on=Exception, before_retry=None):
    while True:
        try:
            return func()
        except on:
            pass`, `def script(*answers):
    it = iter(answers)
    calls = []
    def f():
        calls.append(1)
        a = next(it)
        if isinstance(a, BaseException):
            raise a
        return a
    f.calls = calls
    return f
import inspect
p = inspect.signature(retry).parameters
assert p["func"].kind is p["func"].POSITIONAL_ONLY and p["attempts"].kind is p["attempts"].KEYWORD_ONLY
f = script(1)
assert retry(f) == 1 and len(f.calls) == 1
seen = []
first = ConnectionError("a")
f = script(first, TimeoutError(), "ok")
assert retry(f, before_retry=lambda n, e: seen.append((n, type(e).__name__))) == "ok"
assert seen == [(1, "ConnectionError"), (2, "TimeoutError")]
last = TimeoutError("last")
f = script(ConnectionError(), last, "never")
try:
    retry(f, attempts=2)
    raise SystemExit("must give up")
except AgainError as e:
    assert type(e) is GaveUp and e.attempts == 2 and e.__cause__ is last
assert len(f.calls) == 2
f = script(KeyError("x"), 1)
try:
    retry(f)
    raise SystemExit("KeyError goes through")
except KeyError:
    assert len(f.calls) == 1
f = script(1)
try:
    retry(f, attempts=0)
    raise SystemExit("must refuse 0")
except ValueError:
    assert not f.calls`, `class AgainError(Exception):
    """Base of all errors of the library."""

class GaveUp(AgainError):
    def __init__(self, attempts):
        super().__init__(f"gave up after {attempts} attempts")
        self.attempts = attempts

def retry(func, /, *, attempts=3, on=(ConnectionError, TimeoutError), before_retry=None):
    if attempts < 1:
        raise ValueError(f"attempts must be at least 1, got {attempts}")
    for attempt in range(1, attempts + 1):
        try:
            return func()
        except on as error:
            if attempt == attempts:
                raise GaveUp(attempts) from error
            if before_retry:
                before_retry(attempt, error)`],
  ["c", "The old parameter still works", "Write a decorator `renamed(**names)`, for example `@renamed(tries=\"attempts\")`: whoever passes the old keyword gets the function called with the new one and a `DeprecationWarning` with the text `tries is now called attempts`, pointing to the line of the caller. Old and new together raise `TypeError`. Without old names there is no warning. Name and docstring of the function stay.", `import warnings

def renamed(**names):
    def decorate(f):
        def wrapper(*args, **kw):
            for old, new in names.items():
                kw[new] = kw.pop(old)
            return f(*args, **kw)
        return wrapper
    return decorate`, `import warnings
@renamed(tries="attempts", t="timeout")
def retry(x, *, attempts=3, timeout=1):
    "doc"
    return x, attempts, timeout
assert retry.__name__ == "retry" and retry.__doc__ == "doc"
def run(**kw):
    with warnings.catch_warnings(record=True) as w:
        warnings.simplefilter("always")
        return retry("a", **kw), [str(x.message) for x in w], [x.filename for x in w], [x.category for x in w]
assert run()[:2] == (("a", 3, 1), [])
assert run(attempts=4)[:2] == (("a", 4, 1), [])
r = run(tries=5, t=9)
assert r[0] == ("a", 5, 9) and sorted(r[1]) == ["t is now called timeout", "tries is now called attempts"]
assert r[3] == [DeprecationWarning] * 2
import inspect
assert set(r[2]) == {run.__code__.co_filename}
with warnings.catch_warnings(record=True) as w:
    warnings.simplefilter("always")
    retry("a", tries=1); line = inspect.currentframe().f_lineno
assert w[0].lineno == line, "stacklevel"
try:
    run(tries=1, attempts=2)
    raise SystemExit("both together")
except TypeError:
    pass`, `import warnings
from functools import wraps

def renamed(**names):
    def decorate(f):
        @wraps(f)
        def wrapper(*args, **kw):
            for old, new in names.items():
                if old not in kw:
                    continue
                if new in kw:
                    raise TypeError(f"{f.__name__}() got both {old} and {new}")
                warnings.warn(f"{old} is now called {new}", DeprecationWarning, stacklevel=2)
                kw[new] = kw.pop(old)
            return f(*args, **kw)
        return wrapper
    return decorate`],
  ["c", "Does the new version break callers?", "Write `breaking(old, new)` for two functions. Return a sorted list of texts: `\"x: gone\"` for a parameter that is missing now, `\"x: required\"` for a new one without a default or an old one that has lost its default, `\"x: default\"` if the default is another one, `\"x: by name only\"` if it could be passed by position and now cannot. `*args` and `**kw` of the new function are ignored.", `import inspect

def breaking(old, new):
    a, b = inspect.signature(old).parameters, inspect.signature(new).parameters
    return [f"{n}: gone" for n in a if n not in b]`, `def v1(a, b=1, *, c=2): ...
def same(a, b=1, *, c=2): ...
def more(a, b=1, *, c=2, d=None, **kw): ...
def star(a, b=1, *args, c=2): ...
def worse(a, *, b=1, c=3, e): ...
def lost(a, b, *, x=0): ...
assert breaking(v1, same) == []
assert breaking(v1, more) == [], "a new option is harmless"
assert breaking(v1, star) == []
assert breaking(v1, worse) == ["b: by name only", "c: default", "e: required"], breaking(v1, worse)
assert breaking(v1, lost) == ["b: required", "c: gone"], breaking(v1, lost)
def was(x=0): ...
def none(x=None): ...
def false(x=False): ...
assert breaking(was, none) == ["x: default"]
assert breaking(was, false) == ["x: default"], "False is not 0 here"`, `import inspect

def breaking(old, new):
    a, b = inspect.signature(old).parameters, inspect.signature(new).parameters
    found = [f"{n}: gone" for n in a if n not in b]
    for n, p in b.items():
        if p.kind in (p.VAR_POSITIONAL, p.VAR_KEYWORD):
            continue
        before = a.get(n)
        if p.default is p.empty:
            if before is None or before.default is not p.empty:
                found.append(f"{n}: required")
        elif before is not None and (p.default != before.default or type(p.default) is not type(before.default)):
            found.append(f"{n}: default")
        if before is not None and p.kind is p.KEYWORD_ONLY and before.kind is not p.KEYWORD_ONLY:
            found.append(f"{n}: by name only")
    return sorted(found)`],
],
/* == end api-of-a-library == */
};
