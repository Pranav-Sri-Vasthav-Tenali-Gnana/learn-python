import { lesson } from '../mk.js';

export default {
/* == lld-method-python == */
'lld-method-python': lesson({
  min: 35,
  learn: ["Split a 45-minute design round into five phases and keep the time","Ask the few questions whose answers change your code","Find entities, values and rules, and put each rule where its data is","Write signatures first and use a `Protocol` only at a real seam","Pass in the clock and the random source, so that the design can be tested","Answer “now add …” by adding a piece instead of rewriting"],
  met: ["Input", "Operation", "Result"],
  boxes: [["ask","Clarify","chat","what is in, what is out"],["model","Model","layers","entities, values, rules"],["code","Code","code","one path that runs"],["extend","Extend","tool","the change request"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The blank page", h: "“Design a parcel locker.” What do you do in the first minute?", 
      p: ["The interviewer says one sentence: “Design the software for a parcel locker, the kind that stands at a petrol station.” You have 45 minutes and an empty editor. Many candidates with years of practice start with `class Locker:` at once. After ten minutes they have six classes, no method that works, and they learn that parcels may stay for only three days. Now half of the code is wrong.",
          "A low-level design round does not test whether you know a locker. It tests whether you can turn an unclear sentence into small pieces of code that work and can grow. For this there is a method, and it is always the same: clarify, model, interfaces, code, extend. This lesson plays it through with the locker, from the first question to running code. The case studies of the next module use the same five phases."],
      c: ["key","The task is unclear on purpose. The first thing that is judged is what you ask."], on: ["ask"], o: {"mem":{"l":"The blank page","c":["“Design a parcel locker”","class Locker: in the first minute","half of it is wrong after ten"],"hl":[2]}},
      f: [["ask","mem","good","class Locker: in the first minute"]], note: "class Locker: ...   # too early", m: ["“Design a parcel locker”","class Locker: in the first minute","half of it is wrong after ten"] },
    { tag: "THEORY", n: "Five phases", h: "How do 45 minutes divide up?", 
      p: ["Take about five minutes for questions, five to eight for the model, five for the signatures, fifteen for the code and ten for the change that will certainly come. The numbers are not a law. But whoever has no plan spends thirty minutes on the model and never shows a line that runs. Say your plan aloud at the start: “I will ask a few questions, sketch the classes, then code the main path.” The interviewer now knows where you are.",
          "Each phase has one product that can be seen. After the questions there is a list of requirements as a comment at the top of the file. After the model there are class names with fields. After the interfaces there are method heads with types. After the code there is a small run with output. If time gets short, you can stop after each phase and still have shown something complete. That is the real value of the order."],
      c: ["key","Every phase ends with something visible. Never leave a phase with only talk."], on: ["ask"], o: {"mem":{"l":"Five phases","c":["45 minutes","five phases with a product each","always something to show"],"hl":[2]}},
      f: [["ask","mem","good","five phases with a product each"]], note: "# 5 questions · 7 model · 5 signatures · 15 code · 10 change", m: ["45 minutes","five phases with a product each","always something to show"],
      table: [["Phase","Time","What is on the screen afterwards"],["Clarify","5 min","requirements as a comment, and what is left out"],["Model","5–8 min","classes with fields, no bodies"],["Interfaces","5 min","method heads with types and errors"],["Code","15 min","one path that runs, with output"],["Extend","10 min","one new class or function, the old code nearly unchanged"]] },
    { tag: "CONCEPT", n: "Good questions", h: "Which questions change the code?", 
      p: ["Ask only what leads to different code. “Do compartments have sizes?” decides whether you need a search. “How long may a parcel stay?” decides whether you need a time. “Who opens the door, a code or an app?” decides what identifies a parcel. “One locker or many?” decides whether there is a class above it. Four such questions are worth more than fifteen about colours, languages and the number of users.",
          "Then set limits yourself: “I leave out payment and the screen, and I keep everything in memory. Is that all right?” That is not weakness but the most senior sentence in the first five minutes. Offer an assumption with each question, so that the interviewer needs only to nod: “I assume three sizes and three days, correct?” Write the answers down as a comment. Later you can point to it, and nobody can say that you forgot something."],
      c: ["key","A question is good if a yes and a no lead to different classes or methods."], on: ["ask"], o: {"mem":{"l":"Good questions","c":["“How long may it stay?”","three days","Ticket needs a field `until`"],"hl":[2]}},
      f: [["ask","mem","good","three days"]], note: "# in: sizes S/M/L, 3 days, pickup code   out: payment, screen, database", m: ["“How long may it stay?”","three days","Ticket needs a field `until`"] },
    { tag: "PROBLEM", n: "Every noun a class", h: "Why does the old trick with the nouns fail?", 
      p: ["The classic advice says: underline the nouns, they are your classes. For the locker this gives Locker, Compartment, Parcel, Size, Code, Courier, Customer, Door, Station, Day. In Python this ends in ten files with an `__init__` each and no behaviour. `class Code: def __init__(self, value)` only wraps a string. `Courier` and `Customer` never appear in any method. They use the system but are not part of it.",
          "Use the nouns as a list of candidates and then ask two questions of each. Does it have data of its own that changes, or a rule that it guards? And does any operation need it? If both are no, it is a string, a number, an enum or simply nothing. A size is an enum. A code is a `str`. The courier is whoever calls `deposit`. Four things remain: Compartment, Parcel, Ticket and Locker. That is enough for 45 minutes."],
      c: ["warn","A class without a rule and without behaviour is a dictionary with extra work."], bad: ["model"], o: {"mem":{"l":"Every noun a class","c":["10 nouns","who guards a rule?","4 classes, 1 enum, some strings"],"hl":[2]}},
      f: [["model","mem","bad","who guards a rule?"]], note: "class Code:   # no: just use str", m: ["10 nouns","who guards a rule?","4 classes, 1 enum, some strings"] },
    { tag: "CONCEPT", n: "Entity or value", h: "Which `@dataclass` do I take for what?", 
      p: ["An entity has an identity: compartment 7 stays compartment 7, whether there is something in it or not. A value is only its content: two parcels sizes `M` are the same size. In Python you say that directly. For values take `@dataclass(frozen=True)`: comparison by content, hashable, nobody can change it behind your back. For fixed sets take `Enum`, or `IntEnum` if the order counts, as with sizes. For entities take a normal class or `@dataclass(eq=False)`, which compares by identity.",
          "This small decision is noticed at once, because it shows that you think about who may change what. The ticket is a value: code, compartment number, valid until. It never changes after it was given out. The compartment is an entity, since its state goes from free to taken and back. If you type `@dataclass` everywhere without thinking, two empty compartments of the same size and number are suddenly equal, and none of them can go into a set."],
      c: ["key","Changes over time: entity. Only content: frozen dataclass or enum."], on: ["model"], o: {"mem":{"l":"Entity or value","c":["Ticket(\"4711\", 2, until)","frozen=True","safe to hand out and to store"],"hl":[2]}},
      f: [["model","mem","good","frozen=True"]], note: "@dataclass(frozen=True)  class Ticket: code: str; number: int; until: datetime", m: ["Ticket(\"4711\", 2, until)","frozen=True","safe to hand out and to store"] },
    { tag: "THEORY", n: "Where the rule lives", h: "Who checks that a compartment is free?", 
      p: ["Take each rule from the first phase and look for the object that has the data for it. “A parcel must fit” and “only one parcel at a time” need the size and the content of one compartment. So `Compartment.put()` checks them. “Take the smallest that fits” needs all compartments, so it belongs to the Locker. “The code must be valid and not expired” needs the open tickets, so it is the Locker again. This is called Tell, don’t ask: you tell the object what to do and it guards itself.",
          "The opposite looks like this: `if locker.compartments[2].parcel is None: locker.compartments[2].parcel = p`. It stands in the caller, and tomorrow in three callers, and one of them forgets the size. Interviewers look for exactly this place. A good sentence is: “No method outside Compartment sets `parcel`. So there is only one place where a double booking could come from.”"],
      c: ["key","The rule belongs to the object that has the data. The others only call it."], on: ["model"], o: {"mem":{"l":"Where the rule lives","c":["c.put(parcel)","size and free are checked inside","no caller can forget it"],"hl":[2]}},
      f: [["model","mem","good","size and free are checked inside"]], note: "compartment.put(parcel)   # not: compartment.parcel = parcel", m: ["c.put(parcel)","size and free are checked inside","no caller can forget it"],
      table: [["Rule","Data it needs","Place"],["the parcel fits, only one at a time","one compartment","`Compartment.put`"],["smallest free one","all compartments","a function that the Locker calls"],["code valid, not expired","the open tickets","`Locker.pick_up`"]] },
    { tag: "SOLUTION", n: "Signatures first", h: "How do I show the design before there is code?", 
      p: ["Write the public methods with types and `...` as the body: `deposit(self, parcel: Parcel) -> Ticket` and `pick_up(self, code: str) -> Parcel`. Two lines, and the whole use of the system is on the table. Say what each raises: `NoSpace`, `WrongCode`, `Expired`. The interviewer can now object while it costs nothing: “And the courier who collects expired parcels?” Then there is a third line, `collect_expired(self) -> list[Parcel]`.",
          "Type hints pay off here twice. They replace explanations, and they force you to decide. Does `pick_up` return None for a wrong code, or does it raise? If you write `-> Parcel`, an exception is the only way. Read the heads aloud once like a story: “The courier deposits a parcel and gets a ticket. The customer picks up with the code and gets the parcel.” If the story sounds right, start to code. If it stumbles, a class is missing."],
      c: ["key","Two or three method heads with types explain the design better than a diagram of ten boxes."], on: ["code"], o: {"mem":{"l":"Signatures first","c":["deposit(parcel) -> Ticket","typed head, body `...`","can be discussed before it is built"],"hl":[2]}},
      f: [["code","mem","good","typed head, body `...`"]], note: "def pick_up(self, code: str) -> Parcel: ...   # raises WrongCode, Expired", m: ["deposit(parcel) -> Ticket","typed head, body `...`","can be discussed before it is built"] },
    { tag: "CONCEPT", n: "A seam, not a tower", h: "When do I need a Protocol?", 
      p: ["A seam is a place where you can exchange something without touching the rest. In the locker there is one that you can expect: how a compartment is chosen. Today the smallest that fits, tomorrow perhaps one at a comfortable height. So make the choice a parameter. In Python a function is enough: `pick: Callable[[Sequence[Compartment], Size], Compartment | None] = smallest_fit`. No interface, no factory, no registry.",
          "A `Protocol` pays off when the exchangeable thing has several methods or a state, such as `Notifier` with `send(ticket)`. An `ABC` pays off when the variants share code. For one method a function is the Python way, and saying so aloud earns points: “In Java this would be a Strategy interface, here I pass in a function.” Do not build a seam for everything. Each one costs a reader a jump. One or two at the places that were mentioned in the questions are enough."],
      c: ["key","One method: pass a function. Several methods: a Protocol. Shared code: an ABC."], on: ["code"], o: {"mem":{"l":"A seam, not a tower","c":["Locker(boxes, pick=smallest_fit)","the choice is a parameter","new rule without a change in Locker"],"hl":[2]}},
      f: [["code","mem","good","the choice is a parameter"]], note: "def smallest_fit(free, size): return min(..., key=lambda c: c.size, default=None)", m: ["Locker(boxes, pick=smallest_fit)","the choice is a parameter","new rule without a change in Locker"] },
    { tag: "CODE", n: "The main path first", h: "In which order do I write the bodies?", 
      p: ["Write the path that always has to work: deposit, then pick up. Leave out expiry, collection and nice messages, and mark them with `# TODO` lines. After ten minutes you can run something: `ticket = locker.deposit(Parcel(\"A1\", Size.S))`, then `locker.pick_up(ticket.code)`. Run it. A program that prints “A1” is worth more than three classes that you only believe in. Then add the errors one after the other, and run again each time.",
          "Within the path go from the inside to the outside: first `Compartment.put` and `take`, since they need nothing, then `smallest_fit`, then the Locker, which only puts the pieces together. So each piece can be tried at once. Speak in short sentences while you type: what you do, not what each character means. If you get stuck, say what you are trying. Silence for three minutes is the most frequent reason for a bad score with good code."],
      c: ["key","First one path from start to end, then the breadth. Run it as early as you can."], on: ["code"], o: {"mem":{"l":"The main path first","c":["deposit → pick_up","runs after ten minutes","everything else can be added"],"hl":[2]}},
      f: [["code","mem","good","runs after ten minutes"]], note: "assert locker.pick_up(ticket.code).id == \"A1\"", m: ["deposit → pick_up","runs after ten minutes","everything else can be added"] },
    { tag: "THEORY", n: "Never half done", h: "What may never be true, not even after an error?", 
      p: ["An invariant is a sentence that holds after every public method. For the locker: “Each open code belongs to exactly one taken compartment.” Look at the order in `deposit`. If you store the ticket first and then `put` raises, there is a code for an empty compartment. So first do everything that can fail, then change the state: find a compartment, put the parcel in, and only then store the ticket. In `pick_up` the same: check code and time first, then remove.",
          "Use exceptions of your own with a common base: `class LockerError(Exception)`, below it `NoSpace`, `WrongCode`, `Expired`. The caller can catch one or all. Do not return `None` or `False` for a refusal, since the caller forgets to check it, and the parcel is gone. Do not use `assert` for the input of users either: it disappears with `python -O`. Naming the invariant aloud is a strong sign. It leads straight to the question of threads."],
      c: ["warn","Check first, change afterwards. An exception in the middle must not leave half a state."], on: ["model"], o: {"mem":{"l":"Never half done","c":["no compartment is free","NoSpace before anything was changed","the locker is as before"],"hl":[2]}},
      f: [["model","mem","good","NoSpace before anything was changed"]], note: "class NoSpace(LockerError): ...   # raise it before the first change", m: ["no compartment is free","NoSpace before anything was changed","the locker is as before"] },
    { tag: "CONCEPT", n: "The clock from outside", h: "How do I test three days in a millisecond?", 
      p: ["`datetime.now()` in the middle of `pick_up` makes the class untestable: you would have to wait three days or patch a module. So pass the clock in: `def __init__(self, boxes, *, clock=datetime.now, new_code=random_code)`. In production nobody notices, since the default does the work. In the test you pass a function that returns a time you control. The same goes for random codes: with `new_code=lambda: \"4711\"` the output is the same each time.",
          "This is dependency injection, and in Python it needs no framework, only parameters with defaults. Note that `clock=datetime.now` passes the function, and `clock=datetime.now()` would freeze the time of the import. This mistake is so frequent that interviewers wait for it. For the code itself take `secrets`, not `random`: whoever knows a few numbers of `random` can calculate the next ones, and here a number opens a door."],
      c: ["key","Time, randomness and the outside world come in as parameters with sensible defaults."], on: ["code"], o: {"mem":{"l":"The clock from outside","c":["Locker(boxes, clock=lambda: now)","the test moves `now`","three days pass at once"],"hl":[2]}},
      f: [["code","mem","good","the test moves `now`"]], note: "def __init__(self, boxes, *, clock=datetime.now): ...   # without ()", m: ["Locker(boxes, clock=lambda: now)","the test moves `now`","three days pass at once"] },
    { tag: "CASE", n: "“Now add …”", h: "The interviewer wants a fee for late pickup. Where does it go?", 
      p: ["After thirty minutes comes the sentence that the round is made for: “Parcels may now stay longer, but each day costs one euro.” Do not start to type. First say what changes and what stays: “The expiry is a rule about time. I make it a policy that answers one question: what does it cost to pick up now?” Then `Expired` is only one of its possible answers, and `Locker` calls `self.policy(ticket, now)`. One new function, one changed line.",
          "If the change hurts, that is no catastrophe. Say it: “My ticket does not know the time of deposit, so I must add a field.” Interviewers want to see how you react, not a design that foresaw everything. The good sign is a small diff. The bad sign is a new `if type == …` in four methods. For practice, do this with each design of your own: invent three wishes and count the lines that you have to touch."],
      c: ["key","First name what changes and what stays. Then add one piece and change one line."], on: ["extend"], o: {"mem":{"l":"“Now add …”","c":["“each late day costs 1 €”","fee(ticket, now) as a parameter","one new function, one changed line"],"hl":[2]}},
      f: [["extend","mem","good","fee(ticket, now) as a parameter"]], note: "Locker(boxes, fee=per_day(1.00))", m: ["“each late day costs 1 €”","fee(ticket, now) as a parameter","one new function, one changed line"] },
    { tag: "TRADE-OFF", n: "How much design?", h: "Simple or prepared for everything?", 
      p: ["Two mistakes face each other. One candidate writes a class with 200 lines and everything in it. The other one writes `AbstractCompartmentFactoryProvider` and has no line that opens a door. For Python there is a good measure: start with functions and dataclasses, and add an abstraction when there are two cases that you can name. One case is a guess, two are a pattern. Say the third step aloud instead of building it: “If there were many stations, I would put a class Network above it.”",
          "The questions of the start help with the decision. If the interviewer asked about other rules for the choice, then a seam there is well founded. If nobody mentioned other databases, then no repository is needed, and a dict is right. A useful sentence is: “I keep this a dict. If it has to survive a restart, I would hide it behind a small class with get and save.” So you show that you see the way, without walking it."],
      c: ["key","Two real cases justify an abstraction. For the third, one sentence is enough."], on: ["extend"], o: {"mem":{"l":"How much design?","c":["“What if there are many stations?”","say it, do not build it","time stays for running code"],"hl":[2]}},
      f: [["extend","mem","good","say it, do not build it"]], note: "self._open: dict[str, Ticket] = {}   # a repository only when it must survive", m: ["“What if there are many stations?”","say it, do not build it","time stays for running code"] },
    { tag: "INTERVIEW", n: "What is judged", h: "What does the interviewer write down?", 
      p: ["Usually there are four columns. Did they clarify, or did they guess? Are the responsibilities clear, or does one class do it all? Does the code run, with names one understands? How did they react to the change? Knowledge of patterns is not a column of its own. A pattern helps if it solves a problem that you named before. “I use Strategy here” without a reason is worth less than “this rule will change, so I pass it in”.",
          "Two things cost points without need. The first is defending: if the interviewer asks “what if two couriers come at the same time?”, that is a hint and no attack. Say “good point, `deposit` reads and then writes, so it needs a lock”, and go on. The second is a missing end. Keep the last two minutes for a summary: what works, what is missing, what you would do next. Hardly anybody does it, and it remains in the memory."],
      c: ["key","Reasons count more than pattern names. End with a summary of your own."], on: ["extend"], o: {"mem":{"l":"What is judged","c":["“Two couriers at once?”","take it as a hint","“it needs a lock around find and put”"],"hl":[2]}},
      f: [["extend","mem","good","take it as a hint"]], note: "# works: deposit, pick_up, expiry   missing: threads, database", m: ["“Two couriers at once?”","take it as a hint","“it needs a lock around find and put”"] },
    { tag: "RECAP", n: "The method", h: "What do you keep in mind for every round?", 
      p: ["Clarify until you know what is in and what is out. Turn nouns into candidates and keep only what guards a rule. Give each rule to the object that has the data. Show signatures before bodies. Let one path run, then add errors. Pass in time, randomness and the one rule that will change. At the change request say first what stays.",
          "Practise with a clock. Take a small system of daily life, a coffee machine, a cloakroom, a car wash, and do the five phases in 45 minutes, aloud. Afterwards read your code as a stranger would, and make the change request yourself. After five such rounds the method runs by itself, and your head is free for the task. The next lesson takes phase two apart: how classes and their relations become a drawing, and the drawing becomes Python with types."],
      c: ["key","Clarify, model, signatures, code, extend: with something visible after each phase."], on: ["ask"], o: {"mem":{"l":"The method","c":["any vague sentence","five phases","small running code that can grow"],"hl":[2]}},
      f: [["ask","mem","good","five phases"]], note: "# questions → nouns → rules → heads → main path → change", m: ["any vague sentence","five phases","small running code that can grow"],
      table: [["If you hear …","do this"],["an unclear sentence","four questions, each with an assumption"],["a rule","look for the object with the data"],["“there could be another way”","a parameter with a default"],["“at the same time”","find the read and the write, put a lock around both"],["“now add …”","say what stays, then add one piece"]] },
  ],
  code: { title: 'PYTHON', name: "locker.py", src: `import secrets
from collections.abc import Callable, Sequence
from dataclasses import dataclass
from datetime import datetime, timedelta
from enum import IntEnum

# in: sizes S/M/L, pickup code, 3 days     out: payment, screen, database

class Size(IntEnum):
    S = 1
    M = 2
    L = 3

class LockerError(Exception): ...
class NoSpace(LockerError): ...
class WrongCode(LockerError): ...
class Expired(LockerError): ...

@dataclass(frozen=True)
class Parcel:                                    # a value
    id: str
    size: Size

@dataclass(frozen=True)
class Ticket:                                    # a value: never changes
    code: str
    number: int
    until: datetime

@dataclass(eq=False)
class Compartment:                               # an entity: compared by identity
    number: int
    size: Size
    parcel: Parcel | None = None

    def put(self, parcel: Parcel) -> None:       # guards its own rules
        if self.parcel is not None or parcel.size > self.size:
            raise ValueError(f"compartment {self.number} cannot take {parcel.id}")
        self.parcel = parcel

    def take(self) -> Parcel:
        parcel, self.parcel = self.parcel, None
        if parcel is None:
            raise ValueError(f"compartment {self.number} is empty")
        return parcel

def smallest_fit(free: Sequence[Compartment], size: Size) -> Compartment | None:
    return min((c for c in free if c.size >= size), key=lambda c: (c.size, c.number), default=None)

class Locker:
    def __init__(self, compartments: Sequence[Compartment], *, pick=smallest_fit,
                 clock: Callable[[], datetime] = datetime.now,
                 new_code: Callable[[], str] = lambda: f"{secrets.randbelow(10**6):06}",
                 keep: timedelta = timedelta(days=3)) -> None:
        self._boxes = {c.number: c for c in compartments}
        self._open: dict[str, Ticket] = {}
        self._pick, self._clock, self._new_code, self._keep = pick, clock, new_code, keep

    def deposit(self, parcel: Parcel) -> Ticket:
        free = [c for c in self._boxes.values() if c.parcel is None]
        box = self._pick(free, parcel.size)
        if box is None:
            raise NoSpace(f"no free compartment for size {parcel.size.name}")
        while (code := self._new_code()) in self._open:
            pass
        box.put(parcel)                          # may fail: so it comes before the ticket
        ticket = self._open[code] = Ticket(code, box.number, self._clock() + self._keep)
        return ticket

    def pick_up(self, code: str) -> Parcel:
        ticket = self._open.get(code)
        if ticket is None:
            raise WrongCode(code)
        if self._clock() > ticket.until:
            raise Expired(f"valid until {ticket.until:%d %b}")
        del self._open[code]
        return self._boxes[ticket.number].take()

now = datetime(2026, 5, 4, 12)
codes = iter(["4711", "0815", "2222"])
locker = Locker([Compartment(1, Size.L), Compartment(2, Size.S)], clock=lambda: now, new_code=lambda: next(codes))

a = locker.deposit(Parcel("A1", Size.S))
b = locker.deposit(Parcel("B2", Size.S))         # the small one is taken: the large one fits too
print(a.number, b.number, locker.pick_up("4711").id)
now += timedelta(days=4)
for action in (lambda: locker.pick_up("4711"), lambda: locker.pick_up("0815"),
               lambda: locker.deposit(Parcel("C3", Size.L))):
    try:
        action()
    except LockerError as e:
        print(type(e).__name__, "|", e)`, out: `2 1 A1
WrongCode | 4711
Expired | valid until 07 May
NoSpace | no free compartment for size L
` },
  codes: [{ title: 'PYTHON', name: "change.py", src: `from collections.abc import Callable
from dataclasses import dataclass
from datetime import datetime, timedelta

# The change request: “late parcels may be picked up, but each day costs 1 €.”

@dataclass(frozen=True)
class Ticket:
    code: str
    until: datetime

class Expired(Exception): ...

Fee = Callable[[Ticket, datetime], float]        # the seam: one question, one number

def strict(ticket: Ticket, now: datetime) -> float:          # the old behaviour
    if now > ticket.until:
        raise Expired(ticket.code)
    return 0.0

def per_day(price: float, limit: int = 14) -> Fee:           # the new one
    def fee(ticket: Ticket, now: datetime) -> float:
        late = max(0, (now - ticket.until).days + (now > ticket.until))
        if late > limit:
            raise Expired(ticket.code)
        return late * price
    return fee

def pick_up(ticket: Ticket, now: datetime, fee: Fee = strict) -> str:
    return f"door opens, {fee(ticket, now):.2f} €"           # the only line that changed

t = Ticket("4711", datetime(2026, 5, 7, 12))
for days in (0, 2, 30):
    moment = t.until + timedelta(days=days, hours=-1)
    for rule in (strict, per_day(1.0)):
        try:
            print(days, rule.__qualname__.split(".")[0], "→", pick_up(t, moment, rule))
        except Expired:
            print(days, rule.__qualname__.split(".")[0], "→ expired")`, out: `0 strict → door opens, 0.00 €
0 per_day → door opens, 0.00 €
2 strict → expired
2 per_day → door opens, 2.00 €
30 strict → expired
30 per_day → expired
` }],
  quiz: [["What do you do first when you hear “Design a parcel locker”?",["Write class Locker","Ask what changes the code, and set limits","Draw all design patterns that could fit"],1,"Four questions with assumptions, and a comment with what is in and what is out."],["Who should check that a compartment is still free?",["Each caller of the locker","A class CompartmentValidator","Compartment.put itself"],2,"It has the data for the rule. So no caller can forget it."],["Why does Locker take `clock=datetime.now` as a parameter?",["It is faster","A test can pass its own time","datetime.now does not work in classes"],1,"With a clock of its own the test moves three days ahead without waiting."]],
  cheat: ["Five phases: clarify (5), model (5–8), signatures (5), code (15), change (10).","Good question: yes and no lead to different code. Offer an assumption with it.","Nouns are candidates. Keep what guards a rule, the rest is str, Enum or nothing.","Value: `@dataclass(frozen=True)`. Entity: `@dataclass(eq=False)`. Fixed set: `Enum` / `IntEnum`.","The rule goes to the object that has the data: `compartment.put(parcel)`.","First everything that can fail, then change the state.","Seam: a function as a parameter with a default; several methods: `Protocol`.","`clock=datetime.now` (without brackets), codes from `secrets`."],
}),
/* == end lld-method-python == */
/* == uml-modelling-python == */
'uml-modelling-python': lesson({
  min: 32,
  learn: ["Read and draw a class diagram with five kinds of lines","Turn multiplicities into type hints: `Room`, `Room | None`, `list[Room]`","Tell composition, aggregation and plain use apart by the question who deletes","Decide which side of a relation knows the other","Use a sequence diagram to find missing methods","Write states as an enum with a table of allowed changes"],
  met: ["Input", "Operation", "Result"],
  boxes: [["draw","Drawing","graph","boxes and lines"],["types","Types","code","dataclass, Protocol"],["flow","Sequence","route","who calls whom"],["state","States","gear","enum and table"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Three lines on the board", h: "What does the drawing say in Python?", 
      p: ["Somebody draws three boxes on the board: `Room`, `Booking`, `Person`. Between Room and Booking there is a line with a black diamond and a star, between Booking and Person a simple arrow with a 1. It took twenty seconds, and an experienced colleague nods. A newcomer sees boxes. Yet the lines say exactly who holds what, how many of them, and what disappears together. This is UML, the Unified Modeling Language, or rather the small part of it that people really use.",
          "In a design round you need this part twice. You draw to think, since a wrong relation is wiped away faster than code. And you draw to talk, because the interviewer can point at a line. In this lesson a system for booking meeting rooms goes from the drawing to Python with types. For each line there is one form in Python, so at the end you can read a class diagram like a header file."],
      c: ["key","A diagram is not decoration. Each line answers who holds whom and how many."], on: ["draw"], o: {"mem":{"l":"Three lines on the board","c":["Room ◆── * Booking → 1 Person","read the lines","fields with types"],"hl":[2]}},
      f: [["draw","mem","good","read the lines"]], note: "bookings: list[Booking]      person: Person", m: ["Room ◆── * Booking → 1 Person","read the lines","fields with types"] },
    { tag: "CONCEPT", n: "One box", h: "What stands in a class box?", 
      p: ["A box has three parts: the name, the fields, the methods. Before each member there can be a sign: `+` is public, `-` private, `#` protected. In Python there are no locks, only a custom, so `+` becomes a normal name and both others become a leading underscore. `- bookings: list[Booking]` is therefore `self._bookings: list[Booking]`. A type stands after the colon in both worlds, which makes the way from the drawing to a dataclass very short.",
          "Do not write everything into the box. Three fields and three methods that matter for the discussion are enough. `__init__`, getters and `__repr__` never belong there. For the room the name, the number of seats and `book(slot, person)` are interesting, the date of purchase is not. A box with fifteen lines says that you did not decide. An empty box with only a name is perfectly fine at the start, and you fill it while you talk."],
      c: ["key","Name, important fields, important methods. `-` and `#` become a leading underscore."], on: ["draw"], o: {"mem":{"l":"One box","c":["- bookings: list[Booking]","the sign minus","self._bookings"],"hl":[2]}},
      f: [["draw","mem","good","the sign minus"]], note: "+ name: str   - _bookings: list[Booking]   + book(slot, person) -> Booking", m: ["- bookings: list[Booking]","the sign minus","self._bookings"] },
    { tag: "THEORY", n: "How many?", h: "What do 1, 0..1 and * become?", 
      p: ["The small numbers at the end of a line are called multiplicity. They say how many objects of this side belong to one of the other side. `1` means exactly one, `0..1` none or one, `*` any number, `1..*` at least one. In Python the type hint says the same: `person: Person`, `projector: Projector | None`, `bookings: list[Booking]`. Only “at least one” has no type of its own. It needs a check in the constructor.",
          "Every number is a question to the interviewer, and that is what makes it valuable. “Can a booking have several rooms?” If yes, the line changes from 1 to *, the field from `Room` to `list[Room]`, and suddenly there is a new problem, since two rooms must be free at the same time. It is cheap to notice this on the board. So never draw a line without numbers. A line without numbers only says “these two have something to do with each other”."],
      c: ["key","`1` → `X`, `0..1` → `X | None`, `*` → `list[X]` or `dict[key, X]`."], on: ["types"], o: {"mem":{"l":"How many?","c":["Booking ── 0..1 Projector","none or one","projector: Projector or None"],"hl":[2]}},
      f: [["types","mem","good","none or one"]], note: "bookings: list[Booking] = field(default_factory=list)", m: ["Booking ── 0..1 Projector","none or one","projector: Projector or None"],
      table: [["On the line","In Python","Question to ask"],["`1`","`person: Person`","really always?"],["`0..1`","`projector: Projector or None`","what does None mean?"],["`*`","`list`, `set`, or `dict` by key","order? search by what?"],["`1..*`","a list, checked in `__post_init__`","who removes the last one?"]] },
    { tag: "CONCEPT", n: "Black and white diamonds", h: "Who disappears together with whom?", 
      p: ["A black diamond stands for composition: the part lives only inside the whole. If the room is deleted, its bookings are gone too, and nobody else holds them. In Python you see this in the constructor or a method: the whole creates its parts itself, `self._bookings.append(Booking(slot, person))`. A white diamond stands for aggregation: the whole collects things that also exist without it. A `Team` has members, but if the team is dissolved, the people remain. There the parts come in from outside.",
          "In CPython an object goes when nobody holds it any more, so the diamond has no keyword. It is a statement about your design: may a reference to the part leave the whole? If `room.bookings` returns the real list, then everyone can change the inside, and the black diamond is only paint. Return a copy or a tuple. In a discussion one question settles it: “If I delete A, does B still make sense?”"],
      c: ["key","Composition: the whole creates the part and does not give it away. Aggregation: the part comes from outside."], on: ["draw"], o: {"mem":{"l":"Black and white diamonds","c":["delete the room","its bookings make no sense alone","black diamond: composition"],"hl":[2]}},
      f: [["draw","mem","good","its bookings make no sense alone"]], note: "def book(self, slot, person): b = Booking(slot, person); self._bookings.append(b)", m: ["delete the room","its bookings make no sense alone","black diamond: composition"] },
    { tag: "THEORY", n: "Two arrows with a triangle", h: "Inherits or fulfils?", 
      p: ["A solid line with a hollow triangle is inheritance: `class VideoRoom(Room)`. A dashed line with the same triangle is realisation: the class fulfils an interface. In Python there are two ways for the second. With an `ABC` the class names its parent, and Python refuses to create an object if a method is missing. With a `Protocol` the class need not know anything, the checker compares the methods. So with a Protocol the dashed line exists only on the board and for the checker.",
          "Before you draw the solid line, read it aloud: “A VideoRoom is a Room, everywhere and always.” If you hesitate, it is not inheritance. A room with a projector is not a new kind of room, it has a projector: a field with `0..1`. The difference shows at the second property. Projector, video, whiteboard: by inheritance that would be eight classes, by fields three. Interviewers like this trap, since the word “special” in a task leads straight into it."],
      c: ["key","Solid with triangle: is a. Dashed with triangle: can do. Everything else is a field."], on: ["types"], o: {"mem":{"l":"Two arrows with a triangle","c":["room with projector, video, whiteboard","inheritance: 8 classes","fields: 1 class"],"hl":[2]}},
      f: [["types","mem","good","inheritance: 8 classes"]], note: "class Room: equipment: frozenset[Equipment] = frozenset()", m: ["room with projector, video, whiteboard","inheritance: 8 classes","fields: 1 class"] },
    { tag: "PROBLEM", n: "Both know each other", h: "What goes wrong with an arrow in both directions?", 
      p: ["The room has bookings, and each booking has a room. It is tempting to store both: `room.bookings` and `booking.room`. Now the same fact stands in two places. Whoever moves a booking to another room must change three things: remove here, add there, turn the reference round. If one is forgotten, the two sides contradict each other, and which one is right? In Python there is a second surprise: the comparison of two dataclasses that point at each other ends in a RecursionError.",
          "So decide on one direction. Ask which question the program puts more often. “Which bookings does this room have?” is needed for every booking, so the room knows its bookings. “Which room does this booking belong to?” is needed on the confirmation, and there the caller already has the room. If you really need both, one side is the boss: only `room.book()` sets the reference back, and that field gets `field(repr=False, compare=False)`."],
      c: ["warn","Two arrows are one fact in two places. Choose one direction and let the other be calculated."], bad: ["draw"], o: {"mem":{"l":"Both know each other","c":["room.bookings and booking.room","a == b for dataclasses","RecursionError"],"hl":[2]}},
      f: [["draw","mem","bad","a == b for dataclasses"]], note: "room: Room = field(repr=False, compare=False)   # if it must be", m: ["room.bookings and booking.room","a == b for dataclasses","RecursionError"] },
    { tag: "CONCEPT", n: "Object or id", h: "Do I hold the person or only the number?", 
      p: ["An arrow to `Person` can be two things in Python: `person: Person`, a reference to the object, or `person_id: int`, a key with which one can fetch it. The reference is comfortable, `booking.person.name` works at once. The id is loose: the booking can be stored, sent and compared without dragging the person along, and it stays valid if the person is loaded anew. There is no better one, but there is a rule of thumb.",
          "Inside one aggregate, a group of objects that is changed and saved together, use references. Across the border use ids. Room and its bookings belong together, so references. A person exists in another part of the system, perhaps in another service, so `person_id`. If you give ids a type of their own, `PersonId = NewType(\"PersonId\", int)`, the checker finds the swapped argument in `book(room_id, person_id)`. On the board you write the id as a field and draw no line, or a dashed one."],
      c: ["key","Inside the group: reference. Across the border: id, best with `NewType`."], on: ["types"], o: {"mem":{"l":"Object or id","c":["Booking → Person in another service","hold person_id","storable and never stale"],"hl":[2]}},
      f: [["types","mem","good","hold person_id"]], note: "PersonId = NewType(\"PersonId\", int)", m: ["Booking → Person in another service","hold person_id","storable and never stale"] },
    { tag: "SOLUTION", n: "Values with rules", h: "Where does “from is before to” belong?", 
      p: ["In the first drawing the booking has two fields, `start` and `end`. Then the check “start before end” and the question “do these two overlap?” appear in Room, in the search and in the report. Two fields that always go together are a missing class: `TimeSlot`. As a frozen dataclass it checks itself in `__post_init__`, and `overlaps(other)` stands exactly once. After that no wrong slot can exist, and nobody downstream needs to check again.",
          "For half-open intervals, start included and end not, the test is short: `self.start < other.end and other.start < self.end`. So 9–10 and 10–11 do not collide. Learn this line by heart, it comes in every second design round: calendars, hotels, cinema. In the diagram value classes often appear only as a type in the field, `slot: TimeSlot`, without a box and a line. That keeps the picture small and is quite usual."],
      c: ["key","Fields that always travel together are a value class. It checks itself and is always valid."], on: ["types"], o: {"mem":{"l":"Values with rules","c":["9–10 and 10–11","9 < 11 and 10 < 10","no overlap"],"hl":[2]}},
      f: [["types","mem","good","9 < 11 and 10 < 10"]], note: "return self.start < other.end and other.start < self.end", m: ["9–10 and 10–11","9 < 11 and 10 < 10","no overlap"] },
    { tag: "CONCEPT", n: "Who calls whom", h: "What does a sequence diagram show?", 
      p: ["The class diagram shows what exists. It does not show what happens. For that there is the sequence diagram: the objects stand side by side at the top, time runs downwards, and each arrow is a call with its name. For `calendar.book(\"Blue\", slot, person)` there are four arrows: Calendar finds the room, the room asks its bookings whether they overlap, creates a Booking, and the Calendar tells the Notifier. Dashed arrows back are results.",
          "In Python each arrow is a method on the object at its tip. This is the real use: the drawing checks the class diagram. If an arrow ends at Room and Room has no such method, then something is missing. If one object sends all arrows and the others only answer with their data, then it does everything alone, and the rules lie in the wrong place. Draw it only for the one path that matters, never for all of them."],
      c: ["key","An arrow in the sequence is a method on the class at its tip. Use it to check the class diagram."], on: ["flow"], o: {"mem":{"l":"Who calls whom","c":["Calendar → Room: book(slot, person)","arrow with a name","Room needs the method book"],"hl":[2]}},
      f: [["flow","mem","good","arrow with a name"]], note: "calendar.book(\"Blue\", slot, person) → room.book(…) → notifier.send(…)", m: ["Calendar → Room: book(slot, person)","arrow with a name","Room needs the method book"] },
    { tag: "CASE", n: "The arrow into nothing", h: "What does the sequence find that the boxes hide?", 
      p: ["The new wish: “If the room is taken, suggest another one of the same size.” In the class diagram nothing seems to be missing. Now draw the arrows. Calendar asks Blue: `is_free(slot)`, answer no. Then it must ask all other rooms, and that arrow has a name that no class has yet: `find_free(slot, seats)`. It needs all rooms, so it belongs to the Calendar. And the room needs `is_free` as a method of its own, not hidden inside `book`.",
          "There is a second find. Between `is_free` and `book` another person can book the same room. In the picture this is a gap between two arrows, and one can put a finger on it. So `book` must check again itself, and with threads both need one lock. That is the point where a sequence diagram beats any class diagram: gaps in time have a place there. If you see such a gap, name it before the interviewer does."],
      c: ["key","Draw the arrows of a new wish. Arrows without a method and gaps in time are the finds."], on: ["flow"], o: {"mem":{"l":"The arrow into nothing","c":["is_free → … → book","somebody else in between","book must check again"],"hl":[2]}},
      f: [["flow","mem","good","somebody else in between"]], note: "def find_free(self, slot: TimeSlot, seats: int) -> list[Room]: ...", m: ["is_free → … → book","somebody else in between","book must check again"] },
    { tag: "CONCEPT", n: "States", h: "How does a state diagram become Python?", 
      p: ["A booking is requested, then confirmed or refused, a confirmed one can be cancelled or used. Whoever stores this as three booleans, `confirmed`, `cancelled`, `used`, has eight combinations, and five of them make no sense. The state diagram has circles for the states and arrows for the allowed changes. In Python the circles become an `Enum`, and the arrows become a dict: `ALLOWED = {State.REQUESTED: {State.CONFIRMED, State.REFUSED}, …}`.",
          "Then one method makes all changes: `def to(self, new)` looks into the table and raises if the arrow does not exist. A new state is one line in the enum and one in the table. If each state also behaves differently, with methods that do other things, then the State pattern with one class per state pays off. For pure changes the table is shorter and can be read by anybody. States without an arrow leading out are end states: an empty set in the table."],
      c: ["key","Circles are an `Enum`, arrows are a dict from state to allowed next states."], on: ["state"], o: {"mem":{"l":"States","c":["CANCELLED → CONFIRMED","not in the table","ValueError instead of a strange booking"],"hl":[2]}},
      f: [["state","mem","good","not in the table"]], note: "ALLOWED = {State.CONFIRMED: {State.CANCELLED, State.USED}, State.CANCELLED: set()}", m: ["CANCELLED → CONFIRMED","not in the table","ValueError instead of a strange booking"] },
    { tag: "VERSION", n: "One of these", h: "How do I draw “either card or invoice”?", v: "Python 3.12", 
      p: ["A payment is either a card with a number or an invoice with an address. In classic UML you draw a parent `Payment` and two children. In Python the parent has no content, so it is not necessary: two frozen dataclasses and `type Payment = Card | Invoice`. Such a type is called a union or sum type. The `match` statement then takes it apart, and `assert_never` in the last branch lets the checker complain if somebody adds a third kind and forgets a place.",
          "When is the parent better? If new kinds come often, and also from other people, take a Protocol with a method `pay()`: a new class, and nothing else changes. If the kinds are fixed but new operations come often, take the union: a new function with `match`, and the classes stay. This is the old question whether you extend along the kinds or along the operations. Saying it like this is a very good answer in an interview."],
      c: ["key","Fixed kinds, many operations: union and `match`. Many kinds, few operations: Protocol."], on: ["types"], o: {"mem":{"l":"One of these","c":["Payment is Card or Invoice","a third kind is added","the checker shows each forgotten match"],"hl":[2]}},
      f: [["types","mem","good","a third kind is added"]], note: "case _: assert_never(payment)", m: ["Payment is Card or Invoice","a third kind is added","the checker shows each forgotten match"] },
    { tag: "TRADE-OFF", n: "How much drawing?", h: "When does a diagram do harm?", 
      p: ["A diagram that shows everything shows nothing. Six boxes are a good limit for a conversation, with only the relations that are being discussed. For documentation the same holds, plus one danger: pictures get old. A PNG from 2023 in the wiki lies today, and nobody dares to delete it. So write diagrams as text next to the code, for example in Mermaid, which GitHub shows directly. Then they are in the same pull request and are reviewed along with it.",
          "Some can even be produced from the code. With dataclasses and type hints a script of twenty lines finds the boxes and lines, as the second program of this lesson shows, and `pyreverse` from the pylint package does it for whole packages. Such pictures are always right but show too much. They help you to find your way in strange code. To explain a decision, take a small one drawn by hand with a sentence below it that says why."],
      c: ["key","At most six boxes, as text next to the code. Generated pictures are for finding your way."], on: ["draw"], o: {"mem":{"l":"How much drawing?","c":["classes with type hints","get_type_hints","Mermaid text that is always right"],"hl":[2]}},
      f: [["draw","mem","good","get_type_hints"]], note: "classDiagram: Room \"1\" *-- \"*\" Booking", m: ["classes with type hints","get_type_hints","Mermaid text that is always right"] },
    { tag: "INTERVIEW", n: "Drawing in three minutes", h: "How do I use it in a round?", 
      p: ["Without a board you use the shared editor, and there a comment is enough: `# Room 1 ◆─ * Booking → 1 PersonId`. Start with the two boxes that stand at the centre of the task, draw one line, say the numbers aloud: “One room has many bookings, a booking has exactly one room.” Then the next box. After three minutes there are five boxes, and each line was a sentence that the interviewer could contradict.",
          "Typical questions follow. “Is this composition or aggregation?” Answer with the deletion test, not with the colour. “Why does Booking not know the room?” Answer with the double fact. “What happens if two people book?” Draw the four arrows and point at the gap. Nobody deducts points for a wrong arrowhead. But a line that you cannot explain costs a lot, so do not draw what you do not need. If the interviewer wants code, go on: from this picture the dataclasses write themselves."],
      c: ["key","One line, one sentence with numbers. If you cannot say the sentence, leave the line out."], on: ["flow"], o: {"mem":{"l":"Drawing in three minutes","c":["5 boxes in 3 minutes","each line said aloud","the dataclasses follow by themselves"],"hl":[2]}},
      f: [["flow","mem","good","each line said aloud"]], note: "# Calendar 1 ◆─ * Room 1 ◆─ * Booking → 1 PersonId", m: ["5 boxes in 3 minutes","each line said aloud","the dataclasses follow by themselves"] },
    { tag: "RECAP", n: "From line to code", h: "What do you take along?", 
      p: ["Read each line of a class diagram as a field with a type, and each number as a question. The black diamond means that the whole creates the part and keeps it to itself. The triangle means “is a” or “can do”. Go in one direction only. Hold objects inside a group and ids across the border. Put fields that travel together into a value class that checks itself.",
          "For time and change there are two more pictures. The sequence diagram shows calls and gaps between them, and each arrow is a method on the class at its tip. The state diagram becomes an enum with a table. All of them should be small and stand next to the code as text. The next lesson looks at the classes themselves: SOLID, five principles that everybody can recite, and the question where they really help in a design round."],
      c: ["key","Draw as much as you can explain in one sentence each. The rest is code."], on: ["types"], o: {"mem":{"l":"From line to code","c":["a drawing","lines, numbers, arrows","fields, type hints, methods"],"hl":[2]}},
      f: [["types","mem","good","lines, numbers, arrows"]], note: "◆ creates and keeps   ◇ collects   △ is a   ⇢△ can do   → knows", m: ["a drawing","lines, numbers, arrows","fields, type hints, methods"],
      table: [["Drawing","Python"],["`1`, `0..1`, `*`","`X`, `X or None`, `list[X]`"],["black diamond","created inside, never handed out"],["solid triangle, dashed triangle","subclass, `Protocol` or `ABC`"],["arrow in the sequence","method on the class at the tip"],["circles and arrows of a state diagram","`Enum` and a dict of allowed changes"]] },
  ],
  code: { title: 'PYTHON', name: "rooms.py", src: `from collections.abc import Iterable
from dataclasses import dataclass, field
from enum import Enum
from typing import NewType, Protocol

# Calendar 1 ◆─ * Room 1 ◆─ * Booking → 1 PersonId          Calendar → Notifier
PersonId = NewType("PersonId", int)              # another aggregate: only the id

@dataclass(frozen=True, order=True)
class TimeSlot:                                  # a value that checks itself
    start: int
    end: int

    def __post_init__(self) -> None:
        if not self.start < self.end:
            raise ValueError(f"{self.start}–{self.end} is no time slot")

    def overlaps(self, other: "TimeSlot") -> bool:
        return self.start < other.end and other.start < self.end

class State(Enum):
    REQUESTED, CONFIRMED, CANCELLED, USED = "requested", "confirmed", "cancelled", "used"

ALLOWED = {State.REQUESTED: {State.CONFIRMED, State.CANCELLED},
           State.CONFIRMED: {State.CANCELLED, State.USED},
           State.CANCELLED: set(), State.USED: set()}

@dataclass(eq=False)
class Booking:
    slot: TimeSlot
    person: PersonId
    state: State = State.REQUESTED

    def to(self, new: State) -> None:
        if new not in ALLOWED[self.state]:
            raise ValueError(f"{self.state.value} → {new.value} is not allowed")
        self.state = new

@dataclass(eq=False)
class Room:
    name: str
    seats: int
    _bookings: list[Booking] = field(default_factory=list, repr=False)

    def is_free(self, slot: TimeSlot) -> bool:
        return not any(b.slot.overlaps(slot) for b in self._bookings if b.state is not State.CANCELLED)

    def book(self, slot: TimeSlot, person: PersonId) -> Booking:
        if not self.is_free(slot):               # checks again itself
            raise ValueError(f"{self.name} is taken")
        booking = Booking(slot, person)          # composition: created here
        self._bookings.append(booking)
        return booking

class Notifier(Protocol):
    def send(self, person: PersonId, text: str) -> None: ...

class Calendar:
    def __init__(self, rooms: Iterable[Room], notifier: Notifier) -> None:
        self._rooms, self._notifier = {r.name: r for r in rooms}, notifier

    def find_free(self, slot: TimeSlot, seats: int) -> list[str]:
        return [r.name for r in self._rooms.values() if r.seats >= seats and r.is_free(slot)]

    def book(self, name: str, slot: TimeSlot, person: PersonId) -> Booking:
        booking = self._rooms[name].book(slot, person)
        booking.to(State.CONFIRMED)
        self._notifier.send(person, f"{name} {slot.start}–{slot.end} {booking.state.value}")
        return booking

class Console:                                   # knows nothing of Notifier
    def send(self, person, text):
        print(f"to {person}: {text}")

cal = Calendar([Room("Blue", 6), Room("Green", 8), Room("Attic", 3)], Console())
ida = PersonId(7)
first = cal.book("Blue", TimeSlot(9, 10), ida)
cal.book("Blue", TimeSlot(10, 11), ida)          # touches, but does not overlap
print(cal.find_free(TimeSlot(9, 11), seats=5))
for action in (lambda: cal.book("Blue", TimeSlot(9, 11), ida), lambda: TimeSlot(12, 12),
               lambda: (first.to(State.CANCELLED), first.to(State.CONFIRMED))):
    try:
        action()
    except ValueError as e:
        print("ValueError:", e)
print(cal.find_free(TimeSlot(9, 10), seats=5))`, out: `to 7: Blue 9–10 confirmed
to 7: Blue 10–11 confirmed
['Green']
ValueError: Blue is taken
ValueError: 12–12 is no time slot
ValueError: cancelled → confirmed is not allowed
['Blue', 'Green']
` },
  codes: [{ title: 'PYTHON', name: "picture.py", src: `from collections.abc import Mapping
from dataclasses import dataclass, fields
from types import NoneType, UnionType
from typing import get_args, get_origin, get_type_hints

@dataclass(frozen=True)
class TimeSlot:
    start: int
    end: int

@dataclass
class Projector:
    model: str

@dataclass
class Booking:
    slot: TimeSlot
    person_id: int

@dataclass
class Room:
    name: str
    bookings: list[Booking]
    projector: Projector | None

@dataclass
class VideoRoom(Room):
    camera: str

def ends(hint):
    """Which class is at the other end of the line, and how many of them?"""
    if isinstance(hint, UnionType) and NoneType in get_args(hint):
        return next(a for a in get_args(hint) if a is not NoneType), "0..1"
    if get_origin(hint) in (list, set, tuple, frozenset):
        return get_args(hint)[0], "*"
    if isinstance(get_origin(hint), type) and issubclass(get_origin(hint), Mapping):
        return get_args(hint)[1], "*"
    return hint, "1"

def mermaid(*classes) -> str:
    lines = ["classDiagram"]
    for c in classes:
        for base in c.__bases__:
            if base in classes:
                lines.append(f"  {base.__name__} <|-- {c.__name__}")
        hints, own = get_type_hints(c), c.__annotations__
        for f in fields(c):
            if f.name not in own:
                continue                         # inherited: drawn at the parent
            other, many = ends(hints[f.name])
            if other in classes:
                lines.append(f'  {c.__name__} --> "{many}" {other.__name__} : {f.name}')
            else:
                lines.append(f"  {c.__name__} : {f.name} {other.__name__}")
    return "\\n".join(lines)

print(mermaid(Room, VideoRoom, Booking, TimeSlot, Projector))

@dataclass
class A:                                         # two arrows: each knows the other
    other: "A | None" = None

x, y = A(), A()
x.other, y.other = y, x
print(x)
try:
    print(x == y)
except RecursionError:
    print("RecursionError when comparing")`, out: `classDiagram
  Room : name str
  Room --> "*" Booking : bookings
  Room --> "0..1" Projector : projector
  Room <|-- VideoRoom
  VideoRoom : camera str
  Booking --> "1" TimeSlot : slot
  Booking : person_id int
  TimeSlot : start int
  TimeSlot : end int
  Projector : model str
A(other=A(other=...))
RecursionError when comparing
` }],
  quiz: [["A line from Booking to Projector has `0..1` at the projector. What is the field?",["`projector: Projector`","`projector: Projector | None`","`projector: list[Projector]`"],1,"None or one. The star would be a list."],["How do you find out whether a relation is composition?",["By the number of fields","If the whole is deleted: does the part still make sense?","By whether the classes inherit"],1,"If it makes no sense alone, the whole creates it and keeps it to itself."],["An arrow in the sequence diagram goes from Calendar to Room and is called is_free. What follows?",["Calendar needs a method is_free","Room needs a method is_free","Room inherits from Calendar"],1,"The method belongs to the class at the tip of the arrow."]],
  cheat: ["`1` → `X`   ·   `0..1` → `X | None`   ·   `*` → `list[X]` or `dict[key, X]`.","`+` public, `-` and `#` → leading underscore.","Black diamond: created inside, never handed out. White: comes from outside.","Solid triangle: subclass. Dashed triangle: `Protocol` or `ABC`.","One direction per relation; back reference only with `field(repr=False, compare=False)`.","Inside the aggregate a reference, across the border an id (`NewType`).","Overlap: `a.start < b.end and b.start < a.end`.","States: `Enum` + dict of allowed changes. Sequence arrow = method at the tip."],
}),
/* == end uml-modelling-python == */
/* == solid-lld == */
'solid-lld': lesson({
  min: 32,
  learn: ["Explain each of the five principles by the problem that it prevents","Find reasons for change by asking who wants the change","Make code open at one place, with a function or a small Protocol","Notice broken substitution before a caller does","Write narrow Protocols where they are used","Say in a design round when a principle would be too much"],
  met: ["Input", "Operation", "Result"],
  boxes: [["shop","Checkout","layers","the class that grows"],["parts","Parts","grid","one reason each"],["seam","Seam","bolt","Protocol or function"],["judge","Judgement","scale","worth it or not?"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Five letters", h: "Everybody can recite SOLID. Why does it seldom help in an interview?", 
      p: ["“What does SOLID stand for?” Single responsibility, open/closed, Liskov substitution, interface segregation, dependency inversion. Almost every candidate can say this. Then comes the task, a checkout for a bookshop, and the same candidate either forgets the five letters or builds an interface for everything. Both show the same thing: the words are known, but not the problems for which they were made. A medicine without an illness does not help.",
          "So this lesson turns the order round. We take a checkout that works and let wishes arrive, one after the other: a new discount, a new way to pay, a gift card. With each wish something hurts, and only then does the principle come that would have prevented it. Afterwards we ask the question that is missing in most books: when is it too much? In a design round, both halves together make a senior answer."],
      c: ["key","A principle is an answer to a pain. First name the pain, then the letter."], on: ["judge"], o: {"mem":{"l":"Five letters","c":["a wish arrives","what hurts?","the principle has a reason"],"hl":[2]}},
      f: [["judge","mem","good","what hurts?"]], note: "# S O L I D: five answers, but to which questions?", m: ["a wish arrives","what hurts?","the principle has a reason"] },
    { tag: "PROBLEM", n: "One class does it all", h: "What is wrong with a checkout that works?", 
      p: ["`Checkout.buy(cart, card)` adds up the prices, applies the discount for students, calls the bank with `requests`, writes the order into the database and sends a mail. Sixty lines, and it works. Then marketing wants a Christmas discount. You change the class, and by accident the mail is now sent before the payment. To test the discount you need a bank and a database. And two colleagues who work on discount and mail get a merge conflict in the same method.",
          "None of this is an error today. It is a price that every change pays. Remember the three signs, since they come back in all five principles: a change at A breaks B, a small rule cannot be tested alone, and people who have nothing to do with each other work in the same place. If none of these signs is there, the class may stay as it is, even with sixty lines. Length alone is no illness."],
      c: ["warn","Three signs: a change breaks something else, a rule cannot be tested alone, conflicts between people."], bad: ["shop"], o: {"mem":{"l":"One class does it all","c":["a new discount","change in the big method","the mail goes out before the payment"],"hl":[2]}},
      f: [["shop","mem","bad","change in the big method"]], note: "def buy(self, cart, card): ...   # price, discount, bank, database, mail", m: ["a new discount","change in the big method","the mail goes out before the payment"] },
    { tag: "CONCEPT", n: "S: one reason to change", h: "How do you find the responsibilities?", 
      p: ["Single responsibility does not mean “one method” or “does one thing”, since what is one thing? The useful form is: a class should have one reason to change. And a reason is always a person or a group. Marketing changes discounts. The bank changes its interface. The operations team wants another database. The editor wants another text in the mail. Four groups, four reasons, so four parts: `price(cart)`, a `Payment`, an `Orders` store, a `Mailer`.",
          "What remains of the checkout? The order of the steps: calculate, pay, store, send. This is a responsibility of its own and changes for one reason, when the process changes. In Python a part need not be a class. `price(cart, discounts)` has no state, so a function is right. If you split by reasons, the tests become small by themselves: the discount is tested with numbers, without a bank. That is the best sign that the cut is in the right place."],
      c: ["key","Ask of each line: who would want to change it? Different people, different parts."], on: ["parts"], o: {"mem":{"l":"S: one reason to change","c":["60 lines in buy()","who wants the change?","4 parts and one order of steps"],"hl":[2]}},
      f: [["parts","mem","good","who wants the change?"]], note: "total = price(cart, discounts); payment.charge(total); orders.add(…); mailer.send(…)", m: ["60 lines in buy()","who wants the change?","4 parts and one order of steps"],
      table: [["Who wants a change","What","Part"],["marketing","discounts","function `price`"],["the bank","its interface","class `CardPayment`"],["operations","storage","class `SqlOrders`"],["the shop","order of the steps","`Checkout`"]] },
    { tag: "TRADE-OFF", n: "S: too fine", h: "When does splitting do harm?", 
      p: ["Whoever cuts too much gets `PriceCalculator`, `PriceCalculatorHelper`, `DiscountApplier`, `DiscountValidator` and `TotalRounder`. To understand one sum you open five files. And if a new field comes, all five change. This is the other side of the same principle, called cohesion: what changes together belongs together. Cutting it apart is as wrong as putting strange things together. A class with 200 lines about one topic is better than ten classes that only make sense together.",
          "A simple test: take the last three changes, or in an interview the three that you can imagine, and count the files that each one touches. If one change touches many files, you have cut too finely. If many different changes touch the same file, too coarsely. In a round with 45 minutes three to five classes are normal. If you have ten, you have probably turned verbs into classes, and in Python verbs are functions."],
      c: ["warn","What changes together belongs together. Five files for one sum are no improvement."], on: ["judge"], o: {"mem":{"l":"S: too fine","c":["one new field","5 files change","cut too finely"],"hl":[2]}},
      f: [["judge","mem","good","5 files change"]], note: "class DiscountApplier: def apply(self, …)   # a verb: make it a function", m: ["one new field","5 files change","cut too finely"] },
    { tag: "CONCEPT", n: "O: open at one place", h: "How does a new discount arrive without a change?", 
      p: ["In `price` there is `if kind == \"student\": … elif kind == \"christmas\": …`. Each new discount is a change in a function that already works, with the danger of breaking an old one. Open/closed says: open for additions, closed for changes. In Python the smallest solution is a list of functions: `Discount = Callable[[Cart, Decimal], Decimal]` and `price(cart, discounts)`. A new discount is a new function and one entry in the list. The old lines stay untouched.",
          "Look at the standard library and you find this everywhere. `sorted(xs, key=f)` has been open for every order since Python 2.4 in 2004, without anybody having to touch `sorted`. `json.dumps(x, default=f)` is open for your types, and `logging` accepts new handlers. In each case one place is open, and exactly this place was chosen. For kinds with a name, for example from a configuration, a dict does the same: `DISCOUNTS = {\"student\": student, …}`."],
      c: ["key","Closed for changes, open at one chosen place: a function parameter, a list, a dict."], on: ["seam"], o: {"mem":{"l":"O: open at one place","c":["a new discount","one function, one entry","price() stays untouched"],"hl":[2]}},
      f: [["seam","mem","good","one function, one entry"]], note: "def price(cart, discounts=()): ...   # each: (cart, sum) -> sum", m: ["a new discount","one function, one entry","price() stays untouched"] },
    { tag: "TRADE-OFF", n: "O: the `if` that may stay", h: "Is every if/elif an error?", 
      p: ["No. An `if` with three branches that has not changed for two years is the simplest and most readable form there is. The principle pays off if new branches come again and again, or if other people should be able to add some without changing your file. There is a well-known rule: with the first case write it directly, with the second accept a bit of repetition, with the third build the opening. Then you also know what the cases really have in common.",
          "A wrongly guessed opening is worse than none. Suppose you made discounts open as functions from the sum to a new sum. Now marketing wants “three for the price of two”, and that needs the cart, not the sum. All existing discounts have to change after all. So ask in the interview: “What kinds of discount can I expect?” One question replaces three guesses. And say it when you leave an `if` on purpose: “Two cases, I keep the if. With the third I make a list.”"],
      c: ["key","One case: write it. Two: repeat it. Three: open the place, now you know its shape."], on: ["judge"], o: {"mem":{"l":"O: the `if` that may stay","c":["2 branches, unchanged for years","an opening would be a guess","the if stays"],"hl":[2]}},
      f: [["judge","mem","good","an opening would be a guess"]], note: "# two cases: keep the if. third case: a list of functions", m: ["2 branches, unchanged for years","an opening would be a guess","the if stays"] },
    { tag: "CONCEPT", n: "L: keep the promise", h: "Why does the gift card break the checkout?", 
      p: ["All ways to pay have `charge(amount)` and `refund(amount)`. Now a gift card is added, and it cannot give money back. So somebody writes `def refund(self, amount): raise NotImplementedError`. The types fit, all tests of the class are green. A week later a customer cancels an order, and the return process, which has worked with every payment for years, crashes. Liskov’s principle says it like this: whoever works with the base must be able to work with each variant without knowing it.",
          "So a promise is more than names and types. It also covers which exceptions may come, what holds after the call, and what the caller need not check. A variant may demand less and give more, never the opposite. Typical breaks in Python are: raising NotImplementedError, returning None where others return a value, doing nothing in silence, or needing an additional call such as `connect()` before. You notice them by an `isinstance` in the caller: it is the plaster on such a wound."],
      c: ["warn","The types can fit while the promise is broken. An `isinstance` in the caller is the plaster."], on: ["seam"], o: {"mem":{"l":"L: keep the promise","c":["GiftCard.refund → NotImplementedError","the return process trusts every payment","crash far away"],"hl":[2]}},
      f: [["seam","mem","good","the return process trusts every payment"]], note: "if not isinstance(payment, GiftCard): payment.refund(total)   # the plaster", m: ["GiftCard.refund → NotImplementedError","the return process trusts every payment","crash far away"] },
    { tag: "SOLUTION", n: "L: one test for all", h: "How do I prove that a variant fits?", 
      p: ["Write the promise as a test and let it run for every variant. In pytest that is a fixture with `params=[CardPayment, Invoice, GiftCard]`, and each test function is executed three times: after `charge(10)` and `refund(10)` the balance is as before, an amount of zero is refused with ValueError, and so on. These are called contract tests. Whoever adds a variant adds it to the list and learns in a second whether it keeps the promise. The base class alone can never check that.",
          "And what about the gift card? There are two honest ways. Either it can really refund, in its own manner, by putting the amount back on the card. Then the promise is kept. Or refunding is not part of what every payment can do. Then it does not belong into the common base but into a second, smaller role. This leads directly to the next letter. The dishonest way, promising something and then raising, is the only one that is wrong."],
      c: ["key","Contract tests run the same promise for all variants. New variant: one more entry in the list."], on: ["seam"], o: {"mem":{"l":"L: one test for all","c":["params=[Card, Invoice, GiftCard]","same tests for all","the gift card fails today, not in a week"],"hl":[2]}},
      f: [["seam","mem","good","same tests for all"]], note: "@pytest.fixture(params=[CardPayment, Invoice, GiftCard])", m: ["params=[Card, Invoice, GiftCard]","same tests for all","the gift card fails today, not in a week"] },
    { tag: "CONCEPT", n: "I: narrow roles", h: "What does the caller really need?", 
      p: ["Interface segregation: nobody should depend on methods that they do not use. The checkout needs only `charge`. The return process needs `refund`. A report needs `history`. If there is one interface with all three, then each variant must have all of them, and each fake in a test too. Cut it: `class Charges(Protocol): def charge(self, amount) -> str` and `class Refunds(Protocol): def refund(self, receipt) -> None`. `CardPayment` has both, `GiftCard` only the first, and nobody has to lie.",
          "Python makes this especially cheap, because a Protocol is fulfilled without naming it. So it need not stand next to the implementation. Write it next to the function that uses it: “I need something that can `charge`.” The standard library does the same with `SupportsAbs` or `SupportsIndex`, and `collections.abc` cuts into `Iterable`, `Sized`, `Container`. A function that wants only `Iterable` takes a list, a file and a generator. Narrow parameters make a function useful for more things."],
      c: ["key","The Protocol belongs to the caller and contains only what it calls. One or two methods are normal."], on: ["seam"], o: {"mem":{"l":"I: narrow roles","c":["Checkout needs charge","class Charges(Protocol)","the gift card fits without a lie"],"hl":[2]}},
      f: [["seam","mem","good","class Charges(Protocol)"]], note: "def checkout(cart: Cart, payment: Charges) -> Order: ...", m: ["Checkout needs charge","class Charges(Protocol)","the gift card fits without a lie"] },
    { tag: "CONCEPT", n: "D: pass in what is outside", h: "Who creates the bank client?", 
      p: ["In the first version `Checkout.__init__` says `self.bank = BankClient(\"https://…\")`. So the important part, the process of buying, hangs on an unimportant detail, this one bank. Without the network the class cannot even be created. Dependency inversion turns it round: the checkout says what it needs, a `Charges`, and gets it from outside. The detail depends on the rule and not the rule on the detail. In code this is one line: `def __init__(self, payment: Charges, orders: Orders)`.",
          "Somebody has to create the real objects, of course. This happens in one place at the edge, in `main()` or in the factory of the web application. It is called the composition root, and only there do the names of bank and database appear. In the test you pass a class of five lines that notes the calls. No patching, no strings with module paths. If you need `mock.patch(\"shop.checkout.BankClient\")`, then a parameter is missing somewhere."],
      c: ["key","The class says what it needs, `main()` gives it. Only one place knows the real names."], on: ["parts"], o: {"mem":{"l":"D: pass in what is outside","c":["Checkout(payment=FakePayment())","no network, no patch","tested in a millisecond"],"hl":[2]}},
      f: [["parts","mem","good","no network, no patch"]], note: "checkout = Checkout(CardPayment(client), SqlOrders(engine))   # only in main()", m: ["Checkout(payment=FakePayment())","no network, no patch","tested in a millisecond"] },
    { tag: "TRADE-OFF", n: "D: the tower of layers", h: "When do I create the object directly?", 
      p: ["Not everything is a dependency that has to come from outside. A `Decimal`, a `dict`, a `TimeSlot`, your own function `price`: create and call them directly. They are fast, always give the same result and have no effect outside. Pass in what leaves the process or changes from call to call: network, database, files, clock, random numbers. This short list decides nearly all cases, and it keeps your constructors at two or three parameters.",
          "Too much looks like this: an interface with exactly one implementation for each class, `IOrderService` and `OrderServiceImpl`, a container that puts everything together by magic, and tests in which five mocks talk to each other and check nothing. In Python you need no container for this. Parameters with a default are enough, FastAPI has `Depends`, and a Protocol can be added later without changing the class, since it needs no parent. That is a real reason to wait."],
      c: ["key","From outside comes what leaves the process: network, database, file, clock, chance. The rest is created directly."], on: ["judge"], o: {"mem":{"l":"D: the tower of layers","c":["price(), Decimal, TimeSlot","pure and fast","no interface, no parameter"],"hl":[2]}},
      f: [["judge","mem","good","pure and fast"]], note: "class IOrderService(ABC): ...   class OrderServiceImpl(IOrderService): ...   # no", m: ["price(), Decimal, TimeSlot","pure and fast","no interface, no parameter"] },
    { tag: "CASE", n: "In the round", h: "At which moment does which letter help?", 
      p: ["Imagine the 45 minutes with the checkout. While you list the classes you use S: “Prices change because of marketing, payments because of the bank, so these are two parts.” When the interviewer says “there will be more ways to pay”, you use O and D together: the payment is a parameter with a narrow Protocol. When the gift card is added, you use L: “It cannot refund. So I do not put refund into the common role.” That is I at the same moment.",
          "Notice that no sentence contains the name of a principle. The reason comes first, and if you like, the name afterwards: “that would be interface segregation”. It sounds natural and proves more than a definition. Also notice what is not there. No factory, no base class for the order, no interface for the price function. If the interviewer asks why not, you have your answer ready: “There is one kind, and I know no second.”"],
      c: ["key","First the reason from the task, then perhaps the name. Never the other way round."], on: ["shop"], o: {"mem":{"l":"In the round","c":["“there will be more ways to pay”","payment is a parameter: Charges","O and D without naming them"],"hl":[2]}},
      f: [["shop","mem","good","payment is a parameter: Charges"]], note: "“It cannot refund, so refund is not part of the common role.”", m: ["“there will be more ways to pay”","payment is a parameter: Charges","O and D without naming them"],
      table: [["What you hear","What you do","Letter"],["“marketing changes this every week”","a part of its own","S"],["“more kinds will come”","list, dict or parameter","O"],["“this one cannot do that”","smaller promise","L, I"],["“how do you test it?”","pass it in","D"]] },
    { tag: "INTERVIEW", n: "“Which principle did you break?”", h: "How do I talk about it honestly?", 
      p: ["A favourite question in senior rounds: “Tell me about a time when you broke SOLID on purpose.” Whoever answers “never” has failed. A good answer has a reason and a limit. “We had an export with an if for two formats. I left it, since one customer uses it and nothing has changed for a year. When the third format came, we made a dict of functions in half an hour.” This shows that you know the price on both sides.",
          "Other questions of this kind: “Does Python need SOLID at all?” Yes, since the pain is the same, but the solutions are smaller: functions in place of strategy classes, Protocols in place of base classes, modules in place of singletons, parameters in place of containers. “Which one is the most important?” There is no right answer, but S and D pay off most often in daily work, and L is the one that causes the nastiest errors, because no tool reports it. Give an example of your own with each."],
      c: ["key","A good answer names the pain, the decision and the point at which you would decide otherwise."], on: ["judge"], o: {"mem":{"l":"“Which principle did you break?”","c":["“Does Python need SOLID?”","same pain, smaller tools","functions, Protocols, parameters"],"hl":[2]}},
      f: [["judge","mem","good","same pain, smaller tools"]], note: "# broke O on purpose: 2 formats, 1 customer, no change for a year", m: ["“Does Python need SOLID?”","same pain, smaller tools","functions, Protocols, parameters"] },
    { tag: "RECAP", n: "Five pains", h: "What do you keep in mind?", 
      p: ["S: different people change the same place, so separate by reasons. O: the same function is changed again and again for a new kind, so open one place. L: a variant breaks the promise of the others, so test them all with the same tests. I: a variant has to have methods that it cannot have, so make the role smaller. D: the rule hangs on a detail and cannot be tested, so pass the detail in.",
          "And for each there is a limit. What changes together stays together. Two cases may stay an `if`. A role with one implementation needs no Protocol yet. Pure code is called directly. If you can name a pain, use the principle, otherwise leave the code simple. The next lesson takes a pain that no letter covers: two threads in the same object, and the question of how a design stays right even then."],
      c: ["key","No pain, no principle. With pain: the smallest tool that Python has."], on: ["parts"], o: {"mem":{"l":"Five pains","c":["a pain with a name","the smallest cure","function, Protocol, parameter"],"hl":[2]}},
      f: [["parts","mem","good","the smallest cure"]], note: "S: who changes it?  O: again?  L: promise kept?  I: needed?  D: testable?", m: ["a pain with a name","the smallest cure","function, Protocol, parameter"],
      table: [["Letter","Pain","Small cure in Python","Too much"],["S","many people, one place","a function or class per reason","a class for each verb"],["O","a new `elif` every month","list or dict of functions","openings on suspicion"],["L","crash with one variant","contract tests","—"],["I","methods that only raise","Protocol at the caller","one Protocol per method everywhere"],["D","no test without network","parameter, `main()` builds","container, 1:1 interfaces"]] },
  ],
  code: { title: 'PYTHON', name: "checkout.py", src: `from collections.abc import Callable, Iterable
from dataclasses import dataclass
from decimal import Decimal
from typing import Protocol

@dataclass(frozen=True)
class Item:
    title: str
    price: Decimal
    count: int = 1

Cart = tuple[Item, ...]
Discount = Callable[[Cart, Decimal], Decimal]            # O: open at exactly this place

def student(cart: Cart, total: Decimal) -> Decimal:
    return total * Decimal("0.90")

def three_for_two(cart: Cart, total: Decimal) -> Decimal:
    return total - sum((i.price * (i.count // 3) for i in cart), Decimal())

def price(cart: Cart, discounts: Iterable[Discount] = ()) -> Decimal:   # S: only prices
    total = sum((i.price * i.count for i in cart), Decimal())
    for discount in discounts:
        total = discount(cart, total)
    return total.quantize(Decimal("0.01"))

class Charges(Protocol):                                 # I: only what the checkout calls
    def charge(self, amount: Decimal) -> str: ...

class Refunds(Protocol):
    def refund(self, receipt: str) -> Decimal: ...

class Checkout:                                          # only the order of the steps
    def __init__(self, payment: Charges, orders: list, tell: Callable[[str], None]) -> None:
        self._payment, self._orders, self._tell = payment, orders, tell      # D

    def buy(self, cart: Cart, discounts: Iterable[Discount] = ()) -> str:
        total = price(cart, discounts)
        receipt = self._payment.charge(total)
        self._orders.append((receipt, total))
        self._tell(f"paid {total}, receipt {receipt}")
        return receipt

class CardPayment:                                       # has both roles
    def __init__(self) -> None:
        self.booked: dict[str, Decimal] = {}

    def charge(self, amount):
        receipt = f"card-{len(self.booked) + 1}"
        self.booked[receipt] = amount
        return receipt

    def refund(self, receipt):
        return self.booked.pop(receipt)

class GiftCard:                                          # L: promises only what it can do
    def __init__(self, credit: str) -> None:
        self.credit = Decimal(credit)

    def charge(self, amount):
        if amount > self.credit:
            raise ValueError(f"only {self.credit} left")
        self.credit -= amount
        return "gift"

cart = (Item("Python", Decimal("30.00"), 3), Item("SQL", Decimal("25.50")))
print(price(cart), price(cart, [student]), price(cart, [three_for_two, student]))

orders: list = []
card = CardPayment()
receipt = Checkout(card, orders, print).buy(cart, [three_for_two])
print("refund:", card.refund(receipt))
gift = GiftCard("100")
Checkout(gift, orders, print).buy(cart, [three_for_two])
try:
    Checkout(gift, orders, print).buy(cart)
except ValueError as e:
    print("refused:", e, "| orders:", len(orders))       # nothing half done`, out: `115.50 103.95 76.95
paid 85.50, receipt card-1
refund: 85.50
paid 85.50, receipt gift
refused: only 14.50 left | orders: 2
` },
  codes: [{ title: 'PYTHON', name: "promise.py", src: `from decimal import Decimal

# The promise of a payment as a test that runs for every variant.

class Card:
    def __init__(self):
        self.balance = Decimal(100)
    def charge(self, amount):
        if amount <= 0:
            raise ValueError("amount must be positive")
        self.balance -= amount
    def refund(self, amount):
        self.balance += amount

class Silent(Card):                              # wrong amounts are swallowed
    def charge(self, amount):
        if amount > 0:
            self.balance -= amount

class Gift(Card):                                # the types fit, the promise does not
    def refund(self, amount):
        raise NotImplementedError

def charge_and_refund(make):
    p = make()
    p.charge(Decimal(10))
    p.refund(Decimal(10))
    assert p.balance == 100, "balance differs"

def refuses_zero(make):
    try:
        make().charge(Decimal(0))
    except ValueError:
        return
    raise AssertionError("zero was accepted")

for variant in (Card, Silent, Gift):             # pytest: @pytest.fixture(params=[...])
    for test in (charge_and_refund, refuses_zero):
        try:
            test(variant)
            result = "ok"
        except (AssertionError, NotImplementedError) as e:
            result = f"BROKEN {type(e).__name__} {e}".strip()
        print(f"{variant.__name__:7}{test.__name__:18}{result}")`, out: `Card   charge_and_refund ok
Card   refuses_zero      ok
Silent charge_and_refund ok
Silent refuses_zero      BROKEN AssertionError zero was accepted
Gift   charge_and_refund BROKEN NotImplementedError
Gift   refuses_zero      ok
` }],
  quiz: [["What is a good question to find separate responsibilities?",["How many lines does it have?","Who would want to change this, and why?","How many methods are public?"],1,"Different people with different reasons: different parts."],["`GiftCard.refund` raises NotImplementedError. Which principle is hurt first?",["Open/closed","Liskov substitution","Single responsibility"],1,"Callers trust each payment. The cure is a smaller role without refund."],["Which of these should be passed in from outside?",["A Decimal for the sum","The client of the bank","The function price"],1,"It leaves the process. Pure code may be called directly."]],
  cheat: ["S: one reason to change = one group of people that wants the change.","O: open one place: parameter, list or dict of functions. With the third case, not on suspicion.","L: a variant keeps the whole promise: exceptions, results, no additional calls.","Contract tests: `@pytest.fixture(params=[Card, Invoice, GiftCard])`.","I: a narrow Protocol next to the function that uses it.","D: pass in network, database, files, clock, chance. `main()` builds the real ones.","Too much: `IService` + `ServiceImpl`, a class per verb, five mocks in one test.","In the round: first the reason from the task, then perhaps the letter."],
}),
/* == end solid-lld == */
/* == api-of-a-library == */
'api-of-a-library': lesson({
  min: 33,
  learn: ["Design an interface from the call of the user, not from the inside","Choose names, parameters and defaults that make wrong use difficult","Decide which exceptions and results are part of the promise","Separate public from private and keep the public part small","Offer extension points as functions, Protocols and hooks","Know which changes break users, and deprecate in an orderly way"],
  met: ["Input", "Operation", "Result"],
  boxes: [["user","User","user","writes one line"],["api","Interface","code","names, defaults, errors"],["inside","Inside","gear","may change at any time"],["future","In two years","clock","compatible changes"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Others will use it", h: "What changes when strangers import your code?", 
      p: ["In your team there is a function that repeats a failed network call. It is good, and three other teams want it. So it becomes a library called `again`. From this day everything is different. The users cannot ask you, they read an example and guess the rest. They put your function into places you do not know. And whatever you change, somebody’s program breaks on a Monday morning, without you being there.",
          "Code for your own team you can improve at any time. An interface for others is a promise: names, parameters, order, defaults, exceptions, even the text that `repr` gives. That is why experienced people think longer about the ten lines that are seen than about the two hundred behind them. In this lesson `again` gets its interface, step by step, and at the end version 2 comes out without hurting anybody. The same thoughts help in any design round: public methods are an interface too."],
      c: ["key","You can change the inside every day. What others see is a promise."], on: ["user"], o: {"mem":{"l":"Others will use it","c":["retry() for your team","three teams import it","every name is now a promise"],"hl":[2]}},
      f: [["user","mem","good","three teams import it"]], note: "from again import retry", m: ["retry() for your team","three teams import it","every name is now a promise"] },
    { tag: "CONCEPT", n: "The call first", h: "Where does one begin?", 
      p: ["Do not start with the class but with the README. Write the three calls that a user will write most often, as if everything already existed: `data = retry(fetch)`, then `retry(fetch, attempts=5)`, then the decorator `@retrying(on=TimeoutError)`. Read them aloud. Is it clear what happens, without a comment? Is there something you have to look up? Only when these lines please you do you write the inside that makes them possible.",
          "The opposite happens by itself if you start inside. Then the user must first create a `BackoffPolicy`, put it into a `RetryConfiguration` and give this to a `RetryExecutor`, because these are the classes that you happen to have. The measure is simple: the most frequent case must be one line and work without reading. Unusual cases may take more effort. This is called progressive disclosure, and `requests.get(url)` became famous for it, while the same with `urllib` needed several objects."],
      c: ["key","Write the three most frequent calls before the first class. The inside follows them."], on: ["user"], o: {"mem":{"l":"The call first","c":["data = retry(fetch)","one line, no object before it","works without reading"],"hl":[2]}},
      f: [["user","mem","good","one line, no object before it"]], note: "retry(fetch)   retry(fetch, attempts=5)   @retrying(on=TimeoutError)", m: ["data = retry(fetch)","one line, no object before it","works without reading"] },
    { tag: "CONCEPT", n: "Names", h: "How does a name save a page of documentation?", 
      p: ["A function that does something is a verb: `retry`, `connect`, `parse`. A thing is a noun: `Policy`, `Session`. A question begins with `is_` or `has_`. Then the same word for the same idea everywhere. If it is called `timeout` in one function, it must not be `max_wait` in the next and `ttl` in the third. And take over the words that people know from the standard library: `encoding`, `key`, `default`, `timeout`, `maxsize`. Then they guess right.",
          "Two traps. Do not name anything after its implementation: `ThreadedHttp2Retry` can never do without threads again. And do not repeat the module: `again.AgainRetryError` reads badly, `again.GaveUp` is fine, since the user sees the module name anyway. Say units in the name if the type does not: `timeout` in seconds is the custom in Python, but `wait_ms` says what a bare number hides. A test for a name: could a colleague guess it before looking it up?"],
      c: ["key","Verbs for functions, one word per idea, words from the standard library, no implementation in the name."], on: ["api"], o: {"mem":{"l":"Names","c":["timeout, max_wait, ttl","three words for one idea","everybody has to look it up"],"hl":[2]}},
      f: [["api","mem","good","three words for one idea"]], note: "again.GaveUp   # not: again.AgainRetryFailedException", m: ["timeout, max_wait, ttl","three words for one idea","everybody has to look it up"] },
    { tag: "CONCEPT", n: "Parameters", h: "Why the star in the signature?", 
      p: ["`retry(fetch, 5, 0.5, True)`: nobody can read this, and you can never change the order again. Put a star after the obvious parameter: `def retry(func, /, *, attempts=3, wait=0.5)`. Everything behind `*` has to be named at the call. So the calls can be read, and you can add, sort and rename without fear of positions. The slash before it makes `func` positional only, so its name is not part of the promise either, and a keyword called `func` stays free.",
          "Look twice at booleans. `retry(fetch, jitter=True)` is fine by name, but as soon as there are three kinds, True and False are not enough, and a second flag is added that contradicts the first. Better a value that can grow: `wait=\"fixed\"` with `Literal`, or an object such as `wait=backoff(0.5)`. And take general types: `Iterable[str]` rather than `list[str]`, `str | PathLike[str]` for paths. A user who has a tuple should not have to convert it."],
      c: ["key","One or two positional parameters, everything else after `*`. No flags that will need a third value."], on: ["api"], o: {"mem":{"l":"Parameters","c":["retry(fetch, 5, 0.5, True)","what is True?","with * the call must say it"],"hl":[2]}},
      f: [["api","mem","good","what is True?"]], note: "def retry(func, /, *, attempts=3, on=(OSError,), wait=backoff(0.5)): ...", m: ["retry(fetch, 5, 0.5, True)","what is True?","with * the call must say it"] },
    { tag: "CONCEPT", n: "Defaults", h: "What should happen if the user says nothing?", 
      p: ["Most users never change a default. So it is the most important decision of all: it must be safe, not impressive. Three attempts, not endless ones. A pause between them that grows, otherwise a weak server gets the final blow. Only network errors are repeated, not `Exception`, or a typing error in `fetch` is repeated three times and hidden. `requests` waits for ever without a timeout, a default that cannot be changed today without breaking programs. It is a warning to all others.",
          "Distinguish “not given” from “None”. If `None` means “without a limit”, then it cannot at the same time mean “take the default”. Use a sentinel for this: `_MISSING = object()` as the default, and since 3.15 the built-in `sentinel(\"MISSING\")`. And never a changeable default such as `on=[]`: it exists once for all calls. A tuple does the job. Defaults are evaluated once at the definition, this holds for `time.time()` too."],
      c: ["warn","The default is what nearly everybody will use. Safe is better than fast, and a limit better than none."], on: ["api"], o: {"mem":{"l":"Defaults","c":["retry(fetch)","3 attempts, growing pause, only network errors","does no harm without reading"],"hl":[2]}},
      f: [["api","mem","good","3 attempts, growing pause, only network errors"]], note: "_MISSING = object()   # “not given” is something other than None", m: ["retry(fetch)","3 attempts, growing pause, only network errors","does no harm without reading"] },
    { tag: "THEORY", n: "Results and errors", h: "What can the user rely on?", 
      p: ["A function should always return the same kind of thing. `retry` returns the result of the function or raises, never “the result, or False if it did not work”. Whoever has to look at the type of a result will forget it. The library raises exceptions of its own with one common base: `class AgainError(Exception)`, below it `GaveUp`. So the user can catch everything of the library with one line, and you can add more precise classes later without breaking that line.",
          "Keep the real cause: `raise GaveUp(attempts) from last_error`. Then the traceback shows both, and `e.__cause__` is available. Let programming mistakes of the user pass through as they are: `TypeError` or `ValueError` for a wrong argument, at once and with a sentence that says what is expected: “attempts must be at least 1, got 0”. Internal errors such as a `KeyError` from your cache should never come out, since they tell the user nothing and change with each rewrite."],
      c: ["key","Always the same type or an exception. One base class, the cause behind `from`, clear texts."], on: ["api"], o: {"mem":{"l":"Results and errors","c":["3 attempts failed","raise GaveUp(3) from last","the user sees both errors"],"hl":[2]}},
      f: [["api","mem","good","raise GaveUp(3) from last"]], note: "except AgainError as e: log(e, e.__cause__)", m: ["3 attempts failed","raise GaveUp(3) from last","the user sees both errors"] },
    { tag: "PROBLEM", n: "What is public?", h: "A user imports a helper of yours. Whose fault is it?", 
      p: ["In version 1.0 there is a module `again/utils.py` with `clamp()`. In 1.1 you rename it, and a program of a stranger breaks. “That was internal!” Was it? It had no underscore, was not in a list and was found by the completion of the editor. There is an observation about this, called Hyrum’s Law: with enough users somebody depends on everything that can be seen, no matter what you promised. So make the visible part small.",
          "The means are simple. Private modules and names get an underscore: `again/_backoff.py`, `_clamp`. Everything public is imported in `again/__init__.py` and listed in `__all__`: this is the front door, and only it is documented. So you can move files around inside as you like. When in doubt, leave something private. Making it public later takes a minute, taking it back takes a year. Also the order of a result, a text or a `repr` is relied on by somebody, so document what may change."],
      c: ["warn","Everything that can be seen will be used by somebody. Underscore first, public only on purpose."], bad: ["inside"], o: {"mem":{"l":"What is public?","c":["again.utils.clamp renamed","no underscore, so somebody used it","breaks a strange program"],"hl":[2]}},
      f: [["inside","mem","bad","no underscore, so somebody used it"]], note: "__all__ = [\"retry\", \"retrying\", \"Policy\", \"backoff\", \"AgainError\", \"GaveUp\"]", m: ["again.utils.clamp renamed","no underscore, so somebody used it","breaks a strange program"] },
    { tag: "CONCEPT", n: "Extension points", h: "How do users add what you did not foresee?", 
      p: ["One user wants to log each failed attempt, another one waits exactly as long as the header `Retry-After` says, a third repeats only for status 503. Three more parameters? Better offer three places at which a function can be passed in: `on` takes exception classes or a function that decides, `wait` is any function from the number of the attempt to seconds, `before_sleep` is called with an event object before each pause. So you never have to know what the users do with it.",
          "The event should be one object and not five parameters: `before_sleep(event)` with `event.attempt`, `event.error`, `event.pause`. A new field later breaks nobody, a sixth parameter would break all. Three sizes of extension are usual: a function for one question, a Protocol for a part with several methods, and entry points for plugins that are found when they are installed, as pytest does. Take the smallest that is enough. Inheriting from your class is the worst extension point, since then its inside becomes public."],
      c: ["key","Functions as parameters, one event object as their argument. Inheritance makes your inside public."], on: ["api"], o: {"mem":{"l":"Extension points","c":["before_sleep(event)","a new field in 1.2","no user has to change anything"],"hl":[2]}},
      f: [["api","mem","good","a new field in 1.2"]], note: "retry(fetch, before_sleep=lambda e: log.warning(\"attempt %s: %r\", e.attempt, e.error))", m: ["before_sleep(event)","a new field in 1.2","no user has to change anything"] },
    { tag: "SOLUTION", n: "Two layers", h: "One function or a class with settings?", 
      p: ["Both, and one on top of the other. The lower layer is an object that holds the settings: `Policy(attempts=5, on=TimeoutError)`, a frozen dataclass with `call(func)`. One can create it once, name it, pass it on and test it. The upper layer is comfortable: `retry(func, **settings)` creates a Policy and calls it, `retrying(…)` gives a decorator. Both are three lines long. In the standard library `subprocess.run` stands like that on `Popen`, and `json.dumps` on `JSONEncoder`.",
          "The simple layer carries 90 percent of the users, the lower one the rest, and nobody has to leave the library because it is “too simple”. The condition is that the upper one uses only the public part of the lower one. Then you know at the same time that the lower one is sufficient for others. And a user who outgrows the function finds the same names again in the class: `attempts` stays `attempts`. This is a small thing and saves many questions."],
      c: ["key","Comfortable functions on top, an object with settings below, the same names in both."], on: ["api"], o: {"mem":{"l":"Two layers","c":["retry(f, attempts=5)","builds Policy(attempts=5).call(f)","two entrances, one logic"],"hl":[2]}},
      f: [["api","mem","good","builds Policy(attempts=5).call(f)"]], note: "def retry(func, /, **settings): return Policy(**settings).call(func)", m: ["retry(f, attempts=5)","builds Policy(attempts=5).call(f)","two entrances, one logic"] },
    { tag: "CONCEPT", n: "A good guest", h: "What must a library never do?", 
      p: ["A library lives in a strange house. It must not do anything on import: no connection, no file, no thread, since an import should be fast and have no consequences. It does not configure logging, it only writes to `logging.getLogger(\"again\")` with a `NullHandler`, and the application decides what happens with it. It does not call `sys.exit`, does not print, does not set a locale or a global timeout for sockets. Every global thing belongs to the application.",
          "The same goes for state of your own. A global `again.settings.attempts = 5` looks comfortable until two parts of one program want different values, or two tests influence each other. Put settings into objects. If you open something, offer `with` and `close()`. If you wait, accept a function for sleeping or offer an async version: `retry` with `time.sleep` in an event loop stops everything. And say in the documentation whether an object may be used by several threads. A frozen Policy may, for free."],
      c: ["warn","Nothing on import, no global settings, no print, no logging setup: that is all the business of the application."], on: ["inside"], o: {"mem":{"l":"A good guest","c":["import again","opens a connection","every test and every tool pays for it"],"hl":[2]}},
      f: [["inside","mem","good","opens a connection"]], note: "logging.getLogger(\"again\").addHandler(logging.NullHandler())", m: ["import again","opens a connection","every test and every tool pays for it"] },
    { tag: "THEORY", n: "What breaks users?", h: "Which changes may I make in a small version?", 
      p: ["A rule for functions: you may accept more and promise more, never less. A new parameter with a default at the end or after the star is harmless. A new function is harmless. A parameter without a default breaks everyone. Renaming a parameter breaks everyone who names it. A new default changes behaviour without a word, and this is the worst kind, since no error appears. Removing something is of course a break, and raising an exception of another class is one too, even if hardly anybody thinks of it.",
          "With classes there is one more trap. If you publish a Protocol or an ABC that users implement, then each new method in it breaks all their classes. For objects that you give out, a new field is harmless; for those that users build, only with a default. A good means against accidents is a test that compares the signatures of the public names with a stored list. Tools such as griffe do that against the last version on their own."],
      c: ["key","Accept more, promise more: compatible. Demand more, promise less, or change silently: a break."], on: ["future"], o: {"mem":{"l":"What breaks users?","c":["default attempts from 3 to 5","no error, other behaviour","the most dangerous kind of change"],"hl":[2]}},
      f: [["future","mem","good","no error, other behaviour"]], note: "def retry(func, /, *, attempts=3, on=…, wait=…, budget=None): ...   # 1.2: harmless", m: ["default attempts from 3 to 5","no error, other behaviour","the most dangerous kind of change"],
      table: [["Change","For users who call","For users who implement"],["new parameter with a default","fine","they must accept it: a break"],["new method in a Protocol","fine","a break"],["rename a keyword parameter","a break","a break"],["other default","silent change","silent change"],["new subclass of an exception","fine","fine"]] },
    { tag: "VERSION", n: "An orderly farewell", h: "How do I get rid of a name?", v: "Python 3.13", 
      p: ["In 1.0 the parameter was called `tries`, and now it should be `attempts`. Never do that in one step. In 1.3 both work, and the old one gives a `DeprecationWarning` that says what to write instead and when the old one goes. In 2.0 it disappears. For whole functions and classes there is a decorator since 3.13: `@warnings.deprecated(\"use retry()\")`. It warns at run time, and type checkers cross out the name in the editor as well. For older versions it is in `typing_extensions`.",
          "Two details decide whether the warning is of any use. `stacklevel=2` makes it point to the line of the user and not to yours. And Python shows a DeprecationWarning by default only if it arises in `__main__`, otherwise it is silent, while pytest shows it always. So write it into the changelog as well. The version number carries the rest: in Semantic Versioning the first number says “something breaks”, the second “something new”, the third “only corrections”. And 0.x says “everything may still change”."],
      c: ["key","Old and new side by side, a warning with the replacement and a date, only then remove it."], on: ["future"], o: {"mem":{"l":"An orderly farewell","c":["retry(f, tries=5) in 1.3","works and warns","the user has a year"],"hl":[2]}},
      f: [["future","mem","good","works and warns"]], note: "warnings.warn(\"tries is now attempts, removed in 2.0\", DeprecationWarning, stacklevel=2)", m: ["retry(f, tries=5) in 1.3","works and warns","the user has a year"] },
    { tag: "TRADE-OFF", n: "Small or complete?", h: "What do I leave out on purpose?", 
      p: ["Each wish on its own is reasonable: a metric, a statistics page, a cache, a circuit breaker. After two years the library has forty parameters and nobody understands it any more. Every feature costs three times: when building, when explaining and when changing. A good answer to a wish is often an extension point: “You can do this with `before_sleep` in four lines, I put an example into the documentation.” Saying no is part of the design.",
          "The same with dependencies. Each package that you require can cause conflicts in strange projects, so a small library should have as few as possible and set only lower limits, not `==`. What only some need goes into an extra: `pip install again[prometheus]`. What always belongs to it: type hints with a file `py.typed` in the package, so that checkers use them, examples that are run as tests, and the statement of which Python versions are supported. These help more users than the next feature."],
      c: ["key","Every feature costs for ever. An extension point plus an example is often the better yes."], on: ["inside"], o: {"mem":{"l":"Small or complete?","c":["“please add metrics”","before_sleep and 4 lines in the docs","no new parameter, no new dependency"],"hl":[2]}},
      f: [["inside","mem","good","before_sleep and 4 lines in the docs"]], note: "dependencies = []   optional: again[prometheus]   py.typed", m: ["“please add metrics”","before_sleep and 4 lines in the docs","no new parameter, no new dependency"] },
    { tag: "INTERVIEW", n: "A review", h: "“What would you change in this signature?”", 
      p: ["A popular short task. On the screen stands `def fetch(url, retry, t=0, cache=[], verify=False, raw=None): …`. Go through it from left to right and give a reason each time. `retry` has no default, so the simplest call is not possible. `t` says neither what it is nor in which unit, and does 0 mean at once or never? `cache=[]` is shared by all calls. `verify=False` is unsafe by default. `raw` is a flag that changes the type of the result, so there should be two functions.",
          "Then offer a version of your own: `def fetch(url, /, *, timeout=10.0, retry=Policy(), cache=None, verify=True) -> Response` and `fetch_bytes(url, …) -> bytes`. End with the question that is easily forgotten: “Is this already published?” If it is, then I may not simply change it. I add the new names, warn about the old ones and remove them in the next large version. With this sentence you show that you have already maintained something that others use."],
      c: ["key","From left to right, with a reason each time: missing default, unclear unit, shared state, unsafe default, changing type."], on: ["api"], o: {"mem":{"l":"A review","c":["cache=[]","one list for all calls","cache=None and a new one inside"],"hl":[2]}},
      f: [["api","mem","good","one list for all calls"]], note: "def fetch(url, /, *, timeout=10.0, retry=Policy(), verify=True) -> Response: ...", m: ["cache=[]","one list for all calls","cache=None and a new one inside"] },
    { tag: "RECAP", n: "The checklist", h: "What do you check before publishing?", 
      p: ["Write the call first. One line for the most frequent case, safe defaults, everything else by name. One word per idea, verbs for functions, words from the standard library. Always the same type as a result, exceptions of your own with one base and the real cause. The public part in `__init__` with `__all__`, everything else with an underscore. Functions as extension points, called with one event object.",
          "Then think two years ahead. Accept more and promise more, never the opposite. Never change a default silently. Rename in two steps with a warning that names the replacement. Say no to features that an extension point can cover. This also closes the module: a method for the round, a drawing, principles, threads and an interface. In the next module, the case studies, you use all five at once, beginning with the parking lot that everybody is asked about."],
      c: ["key","The best interface is one that a user guesses right and that you can still extend in two years."], on: ["future"], o: {"mem":{"l":"The checklist","c":["a function for others","call, names, defaults, errors, future","a promise you can keep"],"hl":[2]}},
      f: [["future","mem","good","call, names, defaults, errors, future"]], note: "__all__ · * · safe defaults · one base error · DeprecationWarning", m: ["a function for others","call, names, defaults, errors, future","a promise you can keep"],
      table: [["Question","Good sign"],["Can the first call be one line?","`retry(fetch)`"],["Can one read the call without the docs?","names after `*`"],["What if one says nothing?","safe, with a limit"],["What can go wrong?","one base class, `__cause__` set"],["Can I add something?","a field in the event, a parameter with a default"]] },
  ],
  code: { title: 'PYTHON', name: "again.py", src: `"""again: repeat a call that fails for a moment."""
import logging
import time
from collections.abc import Callable
from dataclasses import dataclass
from functools import wraps

__all__ = ["retry", "retrying", "Policy", "Event", "backoff", "AgainError", "GaveUp"]
_log = logging.getLogger("again")
_log.addHandler(logging.NullHandler())           # the application decides about output

class AgainError(Exception):
    """Base of all errors of this library."""

class GaveUp(AgainError):
    def __init__(self, attempts: int) -> None:
        super().__init__(f"gave up after {attempts} attempts")
        self.attempts = attempts

@dataclass(frozen=True)
class Event:                                     # one object: new fields break nobody
    attempt: int
    error: Exception
    pause: float

def backoff(first: float = 0.5, factor: float = 2, limit: float = 30) -> Callable[[int], float]:
    return lambda attempt: min(limit, first * factor ** (attempt - 1))

@dataclass(frozen=True, kw_only=True)
class Policy:                                    # the lower layer: settings as an object
    attempts: int = 3
    on: type[Exception] | tuple[type[Exception], ...] = (ConnectionError, TimeoutError)
    wait: Callable[[int], float] = backoff()
    before_sleep: Callable[[Event], None] | None = None
    sleep: Callable[[float], None] = time.sleep

    def __post_init__(self) -> None:
        if self.attempts < 1:
            raise ValueError(f"attempts must be at least 1, got {self.attempts}")

    def call[T](self, func: Callable[[], T], /) -> T:
        for attempt in range(1, self.attempts + 1):
            try:
                return func()
            except self.on as error:
                if attempt == self.attempts:
                    raise GaveUp(attempt) from error           # keep the real cause
                event = Event(attempt, error, self.wait(attempt))
                _log.info("attempt %s failed", attempt)
                if self.before_sleep:
                    self.before_sleep(event)
                self.sleep(event.pause)
        raise AssertionError("not reachable")

def retry[T](func: Callable[[], T], /, **settings) -> T:       # the comfortable layer
    return Policy(**settings).call(func)

def retrying(**settings):
    policy = Policy(**settings)                  # wrong settings are noticed at once
    def decorate(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            return policy.call(lambda: func(*args, **kwargs))
        return wrapper
    return decorate

if __name__ == "__main__":
    answers = iter([ConnectionError("no route"), TimeoutError("too slow"), "data"])

    def fetch():
        answer = next(answers)
        if isinstance(answer, Exception):
            raise answer
        return answer

    quick = {"sleep": lambda s: None}            # an example must not wait
    print(retry(fetch, before_sleep=lambda e: print(f"  {e.attempt}: {e.error!r}, pause {e.pause}"), **quick))

    @retrying(attempts=2, on=KeyError, **quick)
    def broken(key):
        """Always fails."""
        return {}[key]

    try:
        broken("ida")
    except AgainError as e:
        print(e, "| cause:", repr(e.__cause__), "|", broken.__name__, broken.__doc__)
    for call in (lambda: retry(fetch, attempts=0), lambda: retry(fetch, 5), lambda: retry(lambda: 1 / 0)):
        try:
            call()
        except Exception as e:
            print(f"{type(e).__name__}: {e}")`, out: `  1: ConnectionError('no route'), pause 0.5
  2: TimeoutError('too slow'), pause 1.0
data
gave up after 2 attempts | cause: KeyError('ida') | broken Always fails.
ValueError: attempts must be at least 1, got 0
TypeError: retry() takes 1 positional argument but 2 were given
ZeroDivisionError: division by zero
` },
  codes: [{ title: 'PYTHON', name: "farewell.py", py: "3.13", src: `import inspect
import warnings

_MISSING = object()                              # “not given” is not None

def retry(func, /, *, attempts=3, tries=_MISSING):
    """1.3: \`tries\` still works, but warns."""
    if tries is not _MISSING:
        warnings.warn("tries is now called attempts and goes away in 2.0", DeprecationWarning, stacklevel=2)
        attempts = tries
    return f"{func()} with {attempts}"

@warnings.deprecated("use retry() instead")      # new in 3.13, checkers know it too
def run_again(func):
    return retry(func)

with warnings.catch_warnings(record=True) as seen:
    warnings.simplefilter("always")
    print(retry(lambda: "ok"), "|", retry(lambda: "ok", tries=5), "|", run_again(lambda: "ok"))
for w in seen:
    print(w.category.__name__, "->", w.message)

def breaks(old, new):
    """What does a new signature break for people who call the function?"""
    a, b = inspect.signature(old).parameters, inspect.signature(new).parameters
    found = [f"{n}: gone" for n in a if n not in b]
    for n, p in b.items():
        if n not in a and p.default is p.empty and p.kind not in (p.VAR_POSITIONAL, p.VAR_KEYWORD):
            found.append(f"{n}: new and required")
        elif n in a and p.default != a[n].default:
            found.append(f"{n}: other default ({a[n].default} -> {p.default})")
    return found or ["nothing"]

def v1(func, /, *, attempts=3, wait=1): ...
def v1_1(func, /, *, attempts=3, wait=1, budget=None): ...
def v1_2(func, /, *, attempts=5, pause=1): ...
def v1_3(func, name, /, *, attempts=3, wait=1): ...
for new in (v1_1, v1_2, v1_3):
    print(f"{new.__name__:5}", breaks(v1, new))`, out: `ok with 3 | ok with 5 | ok with 3
DeprecationWarning -> tries is now called attempts and goes away in 2.0
DeprecationWarning -> use retry() instead
v1_1  ['nothing']
v1_2  ['wait: gone', 'attempts: other default (3 -> 5)']
v1_3  ['name: new and required']
` }],
  quiz: [["What do you write first when you design a library?",["The class with the settings","The calls that users will write most often","The exceptions"],1,"The most frequent case must be one line. The inside follows."],["Which change is harmless in a small version?",["A new keyword parameter with a default","Another default for an old parameter","A parameter renamed for more clarity"],0,"Accepting more is compatible. The other two break callers, one of them silently."],["Why `raise GaveUp(3) from error`?",["It is faster","The user sees and can read the real cause","Otherwise it is a syntax error"],1,"The traceback shows both, and `e.__cause__` holds the original."]],
  cheat: ["First write the three most frequent calls, then the inside.","`def f(main, /, *, option=safe_default)`: one or two positional, the rest by name.","Defaults: safe, with a limit, never changeable; “not given” needs a sentinel.","Always the same result type or an exception; one base class; `raise … from error`.","Public: `__init__.py` + `__all__`. Everything else gets an underscore.","Extension: a function as a parameter, called with one event object.","Compatible: accept more, promise more. Never change a default silently.","Rename: old + new, `DeprecationWarning` with `stacklevel=2` or `@warnings.deprecated` (3.13), remove in the next large version."],
}),
/* == end api-of-a-library == */
/* == thread-safe-design == */
'thread-safe-design': lesson({
  min: 35,
  learn: ["Say what thread-safe means with an invariant instead of a feeling","Put one private lock into each aggregate and choose its size","Return snapshots, and call foreign code only outside the lock","Change two aggregates without a deadlock","Avoid locks with immutable data, a version number or a single owner","Decide in async code where a lock is needed and where not"],
  met: ["Input", "Operation", "Result"],
  boxes: [["buyers","Buyers","user","many threads"],["sale","Sale","layers","seats and sold"],["lock","Lock","lock","one per aggregate"],["free","No lock","sparkle","immutable, owner, version"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The last seat", h: "Two people buy the same seat. Which line is to blame?", 
      p: ["A concert has one seat left. Ida and Ben press “buy” in the same second. The server has a thread for each of them, and both run the same method: `if self.free > 0: self.free -= 1; return Ticket()`. Both get a ticket, and `free` is now −1. If you read the method line by line, each line is right. The error is between the lines, in the time that nobody wrote down.",
          "“What happens if two come at the same time?” is the most frequent additional question in design rounds. Many answer “I put a lock around it”, and then come the real questions: which lock, where does it live, what else must be inside, and what if two objects are concerned? This lesson does not explain how a lock works, the module “Threads in Depth” does that. It shows how one designs classes so that the answer stays short."],
      c: ["key","The error is not in a line but between two lines. So it is a matter of design."], on: ["buyers"], o: {"mem":{"l":"The last seat","c":["free = 1, two buyers","both check, then both take","free = −1 and two tickets"],"hl":[2]}},
      f: [["buyers","mem","good","both check, then both take"]], note: "if self.free > 0: self.free -= 1   # two steps with a gap", m: ["free = 1, two buyers","both check, then both take","free = −1 and two tickets"] },
    { tag: "THEORY", n: "What thread-safe means", h: "How do you say it precisely?", 
      p: ["“Thread-safe” alone says nothing. Say it with an invariant: for the sale, “sold plus free is always the number of seats, and no seat is sold twice”. A class is thread-safe if this sentence is true after every public method, no matter how the calls of several threads are mixed. So the first step is not a lock but the sentence. Whoever cannot say it does not know what has to be protected, and puts the lock around the wrong lines.",
          "Two conditions must come together for there to be danger: several threads can reach the same object, and at least one changes it. If one of them is missing, there is nothing to do. This gives the plan of this lesson: remove the sharing, remove the changing, or, if both must stay, let only one in at a time. The GIL is no answer to this. It protects the inside of the interpreter, but it can hand over between any two of your steps."],
      c: ["key","Shared and changeable: only both together are dangerous. Remove one, or lock."], on: ["sale"], o: {"mem":{"l":"What thread-safe means","c":["sold + free = seats","true after each method, with any mixture","thread-safe"],"hl":[2]}},
      f: [["sale","mem","good","true after each method, with any mixture"]], note: "# invariant: len(sold) + free == seats, no seat twice", m: ["sold + free = seats","true after each method, with any mixture","thread-safe"] },
    { tag: "PROBLEM", n: "Check, then act", h: "Which places in a design are suspicious?", 
      p: ["There are three shapes that you should recognise in code in seconds. Check, then act: `if seat not in sold: sold.add(seat)`. Read, change, write: `self.count += 1`, or `balance = get(); set(balance - 10)`. And several fields that belong together: `self.total` and `self.items`, of which one is already new and the other still old. In all three another thread can look or write in the gap. A dict or a list with atomic single operations does not help, since the gap is between two operations.",
          "The gap also exists across method borders, and there it is harder to see: `if sale.is_free(5): sale.buy(5)`. Even if both methods have a lock inside, the caller has none between them. So thread safety influences the interface. Offer one method that does the whole step: `buy(seat)` returns a ticket or raises `Sold`. `is_free` may exist for the display, but its answer is already old when it arrives. This is a thought that interviewers like to hear."],
      c: ["warn","Two safe calls one after the other are not one safe step. The interface must offer the whole step."], bad: ["sale"], o: {"mem":{"l":"Check, then act","c":["is_free(5), then buy(5)","somebody else in between","the caller cannot repair it"],"hl":[2]}},
      f: [["sale","mem","bad","somebody else in between"]], note: "ticket = sale.buy(5)   # one step: works or raises Sold", m: ["is_free(5), then buy(5)","somebody else in between","the caller cannot repair it"] },
    { tag: "SOLUTION", n: "The lock lives in the object", h: "Who takes the lock, the caller or the class?", 
      p: ["The lock is a private field: `self._lock = threading.Lock()` in `__init__`, and each public method that touches the state begins with `with self._lock:`. So no caller can forget it, and nobody outside can hold it for long. The state and the lock that protects it stand next to each other, and a comment says which fields belong to it. A lock as a global variable or as a parameter of each call is a sign that the responsibility is not clear.",
          "A small habit helps with methods that call each other. `threading.Lock` is not reentrant: if `buy` holds it and calls the public `is_free`, which wants it too, the thread waits for itself for ever. An `RLock` would allow it but often hides an unclear structure. Better have two layers: public methods take the lock and then call private ones such as `_is_free`, which expect that it is held. The name with the underscore says: only with the lock."],
      c: ["key","Private lock next to the state. Public methods take it, private helpers expect it."], on: ["lock"], o: {"mem":{"l":"The lock lives in the object","c":["buy() holds the lock and calls is_free()","Lock is not reentrant","waits for itself for ever"],"hl":[2]}},
      f: [["lock","mem","good","Lock is not reentrant"]], note: "with self._lock:  return self._buy(seat)      # _buy expects the lock", m: ["buy() holds the lock and calls is_free()","Lock is not reentrant","waits for itself for ever"] },
    { tag: "CONCEPT", n: "One lock per aggregate", h: "How large should the locked area be?", 
      p: ["One lock for the whole shop is right but slow: a buyer for Rome waits for a buyer for Oslo. A lock for each seat is fast but complicated: “three seats side by side” needs three locks, and the number of free ones concerns all of them. The right size lies in the invariant. It speaks of one concert, of its seats and its counter. So one lock per concert. In the language of design this group is called an aggregate: what must be right together is changed together.",
          "So the rule is short: one aggregate, one lock. Different concerts then run side by side without a thought. The shop itself has only a dict from name to concert, and it needs a small lock of its own for adding concerts. If one concert is so popular that its lock becomes the bottleneck, measure first. Usually the locked part takes a few microseconds, and the slow part, the payment, never belongs inside it anyway."],
      c: ["key","The invariant tells the size of the lock: what must be right together has one lock."], on: ["lock"], o: {"mem":{"l":"One lock per aggregate","c":["“sold + free = seats” of one concert","one lock per concert","Rome does not wait for Oslo"],"hl":[2]}},
      f: [["lock","mem","good","one lock per concert"]], note: "class Sale: def __init__(self, seats): self._lock = Lock(); self._sold = {}", m: ["“sold + free = seats” of one concert","one lock per concert","Rome does not wait for Oslo"],
      table: [["Size","Good","Bad"],["one for everything","simple","all wait for all"],["one per aggregate","the invariant is safe, others run on","the usual choice"],["one per field or seat","hardly any waiting","steps over several need several locks"]] },
    { tag: "CONCEPT", n: "Reading counts too", h: "Why does the report show numbers that never existed?", 
      p: ["A report reads `sale.free` and then `sale.sold`. Between the two somebody buys, and the sum is wrong by one. Nothing is destroyed, but a number was shown that was never true at any time. So methods that read take the lock too, and they return everything that belongs together at once: `def snapshot(self) -> Snapshot` with free and sold in a frozen dataclass. The caller can look at it for as long as it likes, it does not change any more.",
          "The second mistake with reading is giving away the inside. `return self._sold` hands out the real dict, and the caller loops over it without a lock while another thread sells: “dictionary changed size during iteration”. Return a copy, `dict(self._sold)` or `tuple(…)`, made while the lock is held. That costs a little time, but it draws a clean border: what leaves the object belongs to the caller, what stays inside is protected."],
      c: ["warn","Never hand out the changeable inside. Copy it under the lock, and return what belongs together at once."], on: ["sale"], o: {"mem":{"l":"Reading counts too","c":["return self._sold","the caller loops, others sell","RuntimeError in the caller"],"hl":[2]}},
      f: [["sale","mem","good","the caller loops, others sell"]], note: "with self._lock: return Snapshot(self._free, tuple(self._sold))", m: ["return self._sold","the caller loops, others sell","RuntimeError in the caller"] },
    { tag: "PROBLEM", n: "Foreign code in the lock", h: "Why does the whole sale stand still?", 
      p: ["After each purchase a mail should go out, so somebody writes `self._on_sold(ticket)` inside the locked block. The mail server needs three seconds, and for three seconds nobody can buy. Worse: the callback itself asks `sale.free` for the text of the mail, and that wants the same lock. Now everything stands still for ever. You do not know what foreign code does, how long it takes or which locks it needs. So it must not run while you hold yours.",
          "The cure has a fixed form. Inside the lock you change the state and collect what has happened in a local variable. After the block, without the lock, you tell the others. The same goes for payments, database calls and logging to slow targets. As a rule: inside the lock only memory, no waiting. If you have to wait for something in the middle, such as the payment, split it: reserve the seat, release the lock, pay, then confirm or give it back."],
      c: ["warn","Inside the lock only quick work in memory. No callback, no network, no waiting."], bad: ["lock"], o: {"mem":{"l":"Foreign code in the lock","c":["on_sold(ticket) in the lock","3 s mail server","nobody can buy for 3 s"],"hl":[2]}},
      f: [["lock","mem","bad","3 s mail server"]], note: "with self._lock: ticket = self._take(seat)   # then, outside: self._on_sold(ticket)", m: ["on_sold(ticket) in the lock","3 s mail server","nobody can buy for 3 s"] },
    { tag: "CONCEPT", n: "Two aggregates", h: "How do I move money without a deadlock?", 
      p: ["A customer wants to swap a ticket for Rome for one for Oslo. Now two sales are concerned, with two locks. Thread one locks Rome and then wants Oslo, thread two the other way round, and both wait for ever. The well-known cure is a fixed order: always lock the one with the smaller key first, for example `for s in sorted({a, b}, key=lambda s: s.id)`. Then no circle can arise. Do not forget the case that both are the same, otherwise a normal Lock blocks itself.",
          "Before you do that, ask whether it has to be one step at all. Often two small ones with an intermediate state are enough: buy Oslo, and if that worked, give Rome back. If the second fails, you give Oslo back. In between somebody can see that the customer has two tickets, and for most shops that is fine. This idea also works when the two sales live on two servers, where no lock can help. It is called a saga there."],
      c: ["key","Several locks: always in the same order. Often two steps with a way back are better."], on: ["lock"], o: {"mem":{"l":"Two aggregates","c":["swap(Rome, Oslo) and swap(Oslo, Rome)","sorted by id","no circle, no deadlock"],"hl":[2]}},
      f: [["lock","mem","good","sorted by id"]], note: "first, second = sorted((a, b), key=lambda s: s.id)", m: ["swap(Rome, Oslo) and swap(Oslo, Rome)","sorted by id","no circle, no deadlock"] },
    { tag: "SOLUTION", n: "Nothing changes", h: "How do I do without locks for reading?", 
      p: ["Prices are read ten thousand times a second and changed twice a day. A lock for each reading would be a waste. Make the price list immutable: a frozen dataclass or a `MappingProxyType` around a dict that nobody touches. To change it you build a completely new one and then replace the reference: `self._prices = new`. This assignment is one step. A reader sees either the old list or the new one as a whole, and never a mixture.",
          "The reader must only take the reference once: `prices = self._prices` at the start, and then use only the local name. Whoever reads `self._prices` twice may get two versions. Writers still need a lock among themselves, otherwise one overwrites the change of the other, because each starts from its old copy. This pattern is called copy on write. It fits for configuration, routing tables and feature flags: everything that is small, read a lot and changed seldom."],
      c: ["key","Read often, change seldom: an immutable object and one new reference."], on: ["free"], o: {"mem":{"l":"Nothing changes","c":["self._prices = new","one assignment","readers see old or new, never half"],"hl":[2]}},
      f: [["free","mem","good","one assignment"]], note: "prices = self._prices   # take it once, then use only this name", m: ["self._prices = new","one assignment","readers see old or new, never half"] },
    { tag: "CONCEPT", n: "Try and check", h: "What is optimistic locking?", 
      p: ["Sometimes a long time lies between reading and writing: a person looks at a form for two minutes. You cannot hold a lock for that long. So give the state a number, `version`. Whoever reads gets data and version 7. Whoever writes says: “change this, but only if it is still version 7”. In the class this is a short method under the lock that compares, writes and adds one. If the number no longer fits, it raises `Conflict`, and the caller reads again and decides.",
          "This is called optimistic, because it hopes that conflicts are rare. If they are, almost nobody ever waits. If ten people constantly change the same thing, most of them start again and again, and a normal lock is better. The great advantage is that the idea works beyond one process: in SQL it is `UPDATE … WHERE id = ? AND version = ?`, in HTTP the header `If-Match`. Mentioning that shows that you do not think only about threads."],
      c: ["key","Long time between reading and writing: a version number instead of a lock."], on: ["free"], o: {"mem":{"l":"Try and check","c":["save(data, version=7)","in the meantime it is 8","Conflict: read again"],"hl":[2]}},
      f: [["free","mem","good","in the meantime it is 8"]], note: "def save(self, data, version): …  if version != self._version: raise Conflict", m: ["save(data, version=7)","in the meantime it is 8","Conflict: read again"] },
    { tag: "CONCEPT", n: "One owner", h: "What if only one thread may touch the state?", 
      p: ["The third way to remove the danger is to stop sharing. One worker thread owns the sale, all others put wishes into a `queue.Queue`, and the worker handles them one after the other. Inside the worker the code is as simple as without threads: no lock, no gap. The answer travels back in a `Future` that the buyer waits for. This is the idea behind the actor model, and Redis works in the same way: one thread carries out the commands.",
          "It fits if the state is complicated and the work on it short, or if the order matters, for example with the lines of a log file. The price is that everything goes through one place, and that a buyer has to wait for the answer in a queue. Set a limit for the queue, `Queue(maxsize=1000)`, otherwise it grows without end under load. Similar in spirit is `threading.local`: each thread has its own object, and nobody shares anything."],
      c: ["key","One owner, one queue: no lock in the state, and the order is clear."], on: ["free"], o: {"mem":{"l":"One owner","c":["100 buyers → Queue → 1 worker","wishes one after the other","logic without any lock"],"hl":[2]}},
      f: [["free","mem","good","wishes one after the other"]], note: "wishes.put((seat, future));  ticket = future.result()", m: ["100 buyers → Queue → 1 worker","wishes one after the other","logic without any lock"] },
    { tag: "CONCEPT", n: "The async variant", h: "Do I need a lock with asyncio?", 
      p: ["In asyncio one thread runs all tasks, and it changes only at an `await`. So `if seat not in self._sold: self._sold[seat] = buyer` is safe without a lock, since there is no await between the two halves. As soon as one is there, for example `await pay()`, the gap is back, and other tasks run in it. The best cure is again the design: first take the seat in memory, then `await` the payment, and give it back on failure.",
          "If the await has to be in the middle, take an `asyncio.Lock` per aggregate with `async with self._lock:`. Never use a `threading.Lock` around an await: it would block the whole loop as soon as a second task wants it, and then the first can never go on. And an `asyncio.Lock` does not protect against threads. If your class should serve both worlds, write the logic without any waiting and put a thin sync and a thin async shell around it."],
      c: ["key","No await between check and change: no lock. An await in between: reserve first, or `asyncio.Lock`."], on: ["sale"], o: {"mem":{"l":"The async variant","c":["check, await pay(), take","others run at the await","two buyers, one seat"],"hl":[2]}},
      f: [["sale","mem","good","others run at the await"]], note: "self._sold[seat] = buyer;  try: await pay()  except: del self._sold[seat]; raise", m: ["check, await pay(), take","others run at the await","two buyers, one seat"] },
    { tag: "TRADE-OFF", n: "Several processes", h: "What is a lock worth with four servers?", 
      p: ["A `threading.Lock` lives in the memory of one process. With gunicorn and four workers, or with three pods, there are several copies of the sale, and each has a lock of its own. So the last seat is sold four times, although the class is perfect. The truth must then lie where all can see it, mostly in the database: a unique key on `(concert, seat)`, a `SELECT … FOR UPDATE`, or the version number from before. The database is the lock.",
          "Say this in a design round before you are asked: “In one process I take a lock per sale. If there are several servers, this decision moves into the database, with a unique key.” And one more point belongs here. Whoever clicks twice or whose network breaks sends the same wish again. So each purchase carries a key of its own, and a second call with the same key returns the first ticket. This is called idempotent, and no lock in the world replaces it."],
      c: ["warn","A lock in memory protects one process. With several, a unique key in the database decides."], on: ["lock"], o: {"mem":{"l":"Several processes","c":["4 workers, 4 locks","each sells the last seat","UNIQUE (concert, seat)"],"hl":[2]}},
      f: [["lock","mem","good","each sells the last seat"]], note: "UNIQUE (concert_id, seat)   -- the database is the lock", m: ["4 workers, 4 locks","each sells the last seat","UNIQUE (concert, seat)"] },
    { tag: "CASE", n: "How do I test it?", h: "Can one prove that a class is thread-safe?", 
      p: ["No, a test can only show that it is not. But you can greatly raise the chance of finding an error. Start twenty threads, let them wait at a `threading.Barrier` so that all begin at the same time, and then check the invariant: exactly as many tickets as seats, no seat twice. Checking single results is of no use, since the order differs each time. To make a gap visible for certain, put a `Barrier` or an `Event` into the suspicious place, by means of a parameter or a subclass.",
          "More important than the test is the talk about the code. Go through each method and ask: which fields does it touch, and is the lock held? Which foreign code runs inside? What leaves the object? With these three questions you find more than with a thousand runs. In an interview do this aloud with your own class. It takes one minute and shows exactly what is wanted: that you do not hope but know why it holds."],
      c: ["key","Test the invariant with many threads at once. And go through the code with three questions."], on: ["buyers"], o: {"mem":{"l":"How do I test it?","c":["20 threads at a Barrier, 5 seats","count the tickets","5, each seat once"],"hl":[2]}},
      f: [["buyers","mem","good","count the tickets"]], note: "assert len(sold) == 5 and len(set(sold)) == 5", m: ["20 threads at a Barrier, 5 seats","count the tickets","5, each seat once"] },
    { tag: "RECAP", n: "The order of the questions", h: "What do you ask of each class?", 
      p: ["Which sentence must always be true? Who can reach the object at the same time, and who changes it? Can the sharing go, with one owner and a queue, or the changing, with immutable data? If both must stay: one private lock per aggregate, each public method takes it, reading included. Inside only quick work in memory. Whole steps as methods, copies for the outside, foreign code after the block.",
          "With two aggregates a fixed order, or better two steps with a way back. With a long time in between a version number. In asyncio look at each `await` between checking and changing. With several processes the decision moves into the database, and each wish gets a key against sending it twice. The next lesson changes the point of view: your class is good and safe, and now strangers are to use it. How do you design an interface that others like and that you can still change in two years?"],
      c: ["key","Sentence, sharing, changing, lock: in this order. The lock is the last means, not the first."], on: ["lock"], o: {"mem":{"l":"The order of the questions","c":["“two at the same time?”","invariant first","then the smallest cure that keeps it"],"hl":[2]}},
      f: [["lock","mem","good","invariant first"]], note: "with self._lock:   # quick, in memory, one aggregate", m: ["“two at the same time?”","invariant first","then the smallest cure that keeps it"],
      table: [["Situation","Means"],["read often, change seldom","immutable object, new reference"],["complicated state, short work","one owner with a queue"],["one aggregate, many writers","one private lock"],["long time between reading and writing","version number"],["await in the middle","reserve first, `asyncio.Lock`"],["several processes","unique key or row lock in the database"]] },
  ],
  code: { title: 'PYTHON', name: "sale.py", local: "threads", src: `import threading
from collections.abc import Callable
from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass

class Sold(Exception): ...

@dataclass(frozen=True)
class Snapshot:                                  # belongs to the caller, never changes
    free: int
    sold: tuple[int, ...]

class Sale:
    """Invariant: free + len(sold) == seats, and no seat is sold twice."""

    def __init__(self, seats: int, on_sold: Callable[[int, str], None] = lambda seat, who: None) -> None:
        self._seats, self._on_sold = seats, on_sold
        self._lock = threading.Lock()            # protects _sold
        self._sold: dict[int, str] = {}

    def buy(self, seat: int, who: str) -> int:   # the whole step in one method
        with self._lock:
            self._take(seat, who)
        self._on_sold(seat, who)                 # foreign code: after the lock
        return seat

    def buy_any(self, who: str) -> int:
        with self._lock:
            seat = next((s for s in range(1, self._seats + 1) if s not in self._sold), None)
            if seat is None:
                raise Sold("no seat left")
            self._take(seat, who)
        self._on_sold(seat, who)
        return seat

    def snapshot(self) -> Snapshot:
        with self._lock:                         # reading takes the lock too
            return Snapshot(self._seats - len(self._sold), tuple(sorted(self._sold)))

    def _take(self, seat: int, who: str) -> None:   # only with the lock held
        if seat in self._sold:
            raise Sold(f"seat {seat}")
        self._sold[seat] = who

class Careless(Sale):
    """Check and act without a lock. The barrier makes the gap visible every time."""
    gap = threading.Barrier(2)

    def buy(self, seat, who):
        if seat not in self._sold:
            self.gap.wait()                      # both have checked, nobody has acted
            self._sold[seat] = who
            return seat
        raise Sold(f"seat {seat}")

def rush(sale, buyers, call):
    start = threading.Barrier(buyers)
    def one(n):
        start.wait()                             # all at the same time
        try:
            return call(sale, f"buyer {n}")
        except Sold:
            return None
    with ThreadPoolExecutor(buyers) as pool:
        return [s for s in pool.map(one, range(buyers)) if s is not None]

print("careless:", rush(Careless(1), 2, lambda s, who: s.buy(1, who)), "tickets for one seat")

mails = []
sale = Sale(5, on_sold=lambda seat, who: mails.append((seat, sale.snapshot().free)))
tickets = rush(sale, 20, lambda s, who: s.buy_any(who))
print("safe:", sorted(tickets), "|", sale.snapshot(), "| mails:", len(mails))`, out: `careless: [1, 1] tickets for one seat
safe: [1, 2, 3, 4, 5] | Snapshot(free=0, sold=(1, 2, 3, 4, 5)) | mails: 5
` },
  codes: [{ title: 'PYTHON', name: "async_sale.py", src: `import asyncio

class Sold(Exception): ...

class Sale:
    def __init__(self, seats):
        self._seats, self._sold = seats, {}

    async def careless(self, seat, who, pay):
        if seat in self._sold:
            raise Sold(seat)
        await pay(who)                           # here other tasks run
        self._sold[seat] = who

    async def buy(self, seat, who, pay):
        if seat in self._sold:                   # no await between these two:
            raise Sold(seat)
        self._sold[seat] = who                   # no lock needed
        try:
            await pay(who)
        except BaseException:                    # also when the task is cancelled
            del self._sold[seat]                 # give the seat back
            raise

paid = []

async def pay(who):
    await asyncio.sleep(0.01)
    if who == "Eve":
        raise ValueError("card refused")
    paid.append(who)

async def rush(method, *people):
    results = await asyncio.gather(*(method(1, p, pay) for p in people), return_exceptions=True)
    return [type(r).__name__ if r else "ok" for r in results]

async def main():
    sale = Sale(1)
    print("careless:", await rush(sale.careless, "Ida", "Ben"), "paid:", paid)
    paid.clear()
    sale = Sale(1)
    print("reserved first:", await rush(sale.buy, "Ida", "Ben"), "paid:", paid)
    sale = Sale(1)
    print("payment fails:", await rush(sale.buy, "Eve"), "sold:", sale._sold)

await main()`, out: `careless: ['ok', 'ok'] paid: ['Ida', 'Ben']
reserved first: ['ok', 'Sold'] paid: ['Ida']
payment fails: ['ValueError'] sold: {}
` }],
  quiz: [["`if sale.is_free(5): sale.buy(5)`. Both methods have a lock inside. Is that safe?",["Yes, each call is locked","No, somebody can buy between the two calls","Only with an RLock"],1,"The interface must offer the whole step: buy(5) works or raises."],["Where do you call the callback that sends a mail?",["Inside the lock, so that nothing gets lost","After the locked block","In __init__"],1,"You do not know how long foreign code takes and which locks it wants."],["When does an asyncio class need no lock?",["Never","If no await lies between check and change","If it has only one method"],1,"Tasks change only at an await. Without one the two lines are one step."]],
  cheat: ["Thread-safe = the invariant holds after each public method, with any mixture of calls.","Danger only if shared AND changeable: remove one of the two, otherwise lock.","One private lock per aggregate; public methods take it, `_helpers` expect it.","Whole steps as methods: `buy(seat)` instead of `is_free` + `buy`.","Reading takes the lock too; return copies or a frozen snapshot.","In the lock only quick work in memory: no callback, no network, no waiting.","Two locks: always in the same order. Long gap: version number.","asyncio: reserve before the `await`, otherwise `asyncio.Lock`. Several processes: unique key in the database."],
}),
/* == end thread-safe-design == */
};
