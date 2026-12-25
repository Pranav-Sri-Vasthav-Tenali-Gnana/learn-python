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
};
