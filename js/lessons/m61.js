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
};
