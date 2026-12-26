import { lesson } from '../mk.js';

export default {
/* == py-lld-parking-lot == */
'py-lld-parking-lot': lesson({
  min: 36,
  learn: ["Clarify a parking lot in six questions","Choose classes that guard a rule, and leave out the rest","Find a free spot without searching the whole lot","Write prices as functions that can be exchanged","Make entry and exit safe with several gates","Answer the usual changes: charging, several floors, day rate"],
  met: ["Input", "Operation", "Result"],
  boxes: [["gate","Gate","bolt","car comes, car goes"],["lot","ParkingLot","layers","guards the spots"],["ticket","Ticket","check","who, where, since when"],["price","Pricing","chart","a function"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The barrier", h: "What does the interviewer want to see in this classic?", 
      p: ["“Design a parking lot.” A car stands at the barrier, gets a ticket and a spot, comes back after two hours, pays and leaves. Everybody has been in one, so nobody has to explain the task, and that is why it is asked so often. For the same reason most candidates write down everything at once: Vehicle, Car, Truck, Motorcycle, Floor, Gate, Display, PaymentProcessor. After thirty minutes there are twelve classes and no car has parked.",
          "You already have the method from the last module: clarify, model, signatures, code, extend. In this lesson you use it on the real thing. What is to be seen at the end is small: one class that guards the spots, a ticket, and a function for the price. It can do entry, exit and “full”, it calculates in cents, it can stand several gates at the same time, and it takes the usual follow-ups without being rebuilt."],
      c: ["key","The task is well known, so the way counts. A car that can park beats twelve empty classes."], on: ["gate"], o: {"mem":{"l":"The barrier","c":["a car at the barrier","park, then leave","a ticket, then a price"],"hl":[2]}},
      f: [["gate","mem","good","park, then leave"]], note: "lot.park(\"KA-01\", Size.CAR)      # -> Ticket", m: ["a car at the barrier","park, then leave","a ticket, then a price"] },
    { tag: "CONCEPT", n: "Six questions", h: "Which answers change the code?", 
      p: ["Which sizes of vehicles are there, and may a small one take a large spot? How many gates work at the same time? How is the price calculated, by the started hour? Does the driver choose the spot or does the system? What if it is full: refuse or wait? Is payment part of it, or only the amount? Say an assumption with each question, so the conversation does not stand still: “I assume three sizes, and a motorcycle may use a car spot if necessary.”",
          "For this lesson we agree: three sizes, a smaller vehicle may take a larger spot, but the smallest one that fits is preferred. Several gates. The system assigns the spot, the one nearest to the entrance. Prices per started hour, the first ten minutes are free. When full, entry is refused. Payment itself is out, `leave` returns the amount in cents. Write these six lines on the board. Later you will point at them when somebody asks why something is missing."],
      c: ["key","Sizes, gates, price, who chooses, full, payment. An assumption with each question."], on: ["gate"], o: {"mem":{"l":"Six questions","c":["“A motorcycle, only car spots free?”","assumption: allowed","smallest spot that fits"],"hl":[2]}},
      f: [["gate","mem","good","assumption: allowed"]], note: "# 3 sizes · nearest spot · per started hour · 10 min free · full = refuse", m: ["“A motorcycle, only car spots free?”","assumption: allowed","smallest spot that fits"],
      table: [["Question","Agreed"],["sizes","small, car, large; upwards allowed"],["spot","the nearest one that fits"],["price","started hours, 10 minutes free"],["full","refuse with an exception"],["payment","outside, we return cents"]] },
    { tag: "CONCEPT", n: "What remains", h: "Which nouns become classes?", 
      p: ["Go through the nouns and ask each one: “Which rule do you guard?” Car and truck: no behaviour of their own here, only a size. So an `IntEnum` and no inheritance. The floor: only a part of the name of a spot. The gate: calls methods, but does not know anything. The display: a query, `lot.free(Size.CAR)`. What is left is `Spot`, a value with id and size, `Ticket`, a value with plate, spot and time, and `ParkingLot`, the only one that changes.",
          "That is the point that separates good answers from the usual ones. `class Truck(Vehicle): pass` looks object-oriented but says nothing that `Size.LARGE` does not say as well. If the interviewer asks “Why no Vehicle class?”, the answer is ready: “As soon as a truck does something different, not only is something different, it gets one.” An `IntEnum` has the additional advantage that sizes can be compared, `spot.size >= size` is the whole question whether a vehicle fits."],
      c: ["key","A class for whoever guards a rule. A mere difference in a value is an enum, no subclass."], on: ["lot"], o: {"mem":{"l":"What remains","c":["Truck, Car, Motorcycle","differ only in size","class Size(IntEnum)"],"hl":[2]}},
      f: [["lot","mem","good","differ only in size"]], note: "class Size(IntEnum): SMALL = 1; CAR = 2; LARGE = 3", m: ["Truck, Car, Motorcycle","differ only in size","class Size(IntEnum)"] },
    { tag: "CONCEPT", n: "The ticket", h: "Who remembers when the car came?", 
      p: ["The ticket is a frozen dataclass: number, plate, spot and time of entry. Nobody changes it afterwards, so gates can pass it round without danger. The lot keeps the open tickets in a dict by number. When leaving, the ticket is taken out of the dict with `pop`. That one step answers three questions: does the ticket exist, has it already been used, and it is now closed. A second attempt with the same ticket finds nothing and raises an error.",
          "Two details show care. The time is a `datetime` with a time zone, and it comes from outside, from a function `clock` that the lot is given. Otherwise a test has to wait two hours for the price of two hours. And in the hour when the clocks change a local time without a zone would calculate one hour too much. And the driver only gives the number of the ticket, not the object. What is known about it stands in the lot, not on the paper."],
      c: ["key","Ticket: frozen, with the time from an outside clock. `pop` checks and closes in one step."], on: ["ticket"], o: {"mem":{"l":"The ticket","c":["leave(17)","open.pop(17)","second time: unknown ticket"],"hl":[2]}},
      f: [["ticket","mem","good","open.pop(17)"]], note: "ticket = self._open.pop(ticket_id, None)", m: ["leave(17)","open.pop(17)","second time: unknown ticket"] },
    { tag: "SOLUTION", n: "The nearest free spot", h: "How do you find it without searching?", 
      p: ["The simple version is a list and a loop: `next(s for s in spots if s.free and s.size >= size)`. With 200 spots nobody will notice, and it is right to begin with it if time is short. But the question “And with 10,000 spots?” is certain to come. Then keep the *free* spots sorted by size: one heap for each size, ordered by the distance. The nearest free one is at the top, taking it and putting it back costs O(log n).",
          "Entry goes through the sizes from the smallest that fits upwards: car first, then large. The first heap that is not empty gives the spot. If all are empty, the lot is full for this size. And here it pays off that “free” does not stand as a flag in the spot: whoever is in a heap is free, whoever stands in a ticket is taken. Each fact is recorded in exactly one place, so nothing can contradict itself."],
      c: ["key","A heap of free spots per size. Look from the smallest size that fits upwards. No second flag for “free”."], on: ["lot"], o: {"mem":{"l":"The nearest free spot","c":["car, CAR heap empty, LARGE heap [30]","takes 30","O(log n)"],"hl":[2]}},
      f: [["lot","mem","good","takes 30"]], note: "for s in Size: if s >= size and self._free[s]: return heappop(self._free[s])", m: ["car, CAR heap empty, LARGE heap [30]","takes 30","O(log n)"] },
    { tag: "SOLUTION", n: "The price as a function", h: "How does another tariff get in?", 
      p: ["A price is a calculation from size and duration to cents. In Python this is a function, no class hierarchy: `Pricing = Callable[[Size, timedelta], int]`. The lot gets it when it is created and calls it when a car leaves. An hourly tariff is made by a small factory function, `hourly({Size.CAR: 200}, free=timedelta(minutes=10))`, which remembers the rates in its closure. The textbook calls this the strategy pattern, you may say the name, but you need no abstract base class for it.",
          "Calculate with whole cents, never with float. “Started hour” means rounding up, and with timedeltas this works exactly: `-(-stay // hour)` or `ceil(stay / hour)`. Watch the edges: exactly 60 minutes is one hour, not two. Exactly 10 minutes is still free. And do the ten minutes count if somebody stays 70? Ask that, it is a real ambiguity. We say: whoever stays longer pays from the first minute."],
      c: ["key","`Pricing = Callable[[Size, timedelta], int]`. Whole cents, round up, ask about the edges."], on: ["price"], o: {"mem":{"l":"The price as a function","c":["car, 61 minutes, 2.00 per hour","2 started hours","400 cents"],"hl":[2]}},
      f: [["price","mem","good","2 started hours"]], note: "hours = -(-stay // timedelta(hours=1))      # rounds up, exactly", m: ["car, 61 minutes, 2.00 per hour","2 started hours","400 cents"] },
    { tag: "CODE", n: "The main path", h: "Which methods does the lot have?", 
      p: ["Three: `park(plate, size) -> Ticket`, `leave(ticket_id) -> int` and `free(size) -> int`. In `park`: is this plate already inside? Then take a spot, create the ticket, remember it. In `leave`: take out the ticket, calculate the price, give the spot back. More is not needed, and you can show it running after fifteen minutes. The errors have names of their own, `LotFull` and `UnknownTicket`, with one common base class, so a gate can catch all of them with one line.",
          "Pay attention to the order in `leave`. If the price function raises an error after the ticket has been taken out, the car is gone from the books and the spot is lost for ever. So first look and calculate, then change: `ticket = self._open[...]`, `cents = self._pricing(...)`, and only then `del` and `heappush`. This rule from the method lesson, first everything that can fail and then the changes, is the one that interviewers check most often in this task."],
      c: ["key","`park`, `leave`, `free`. First calculate everything that can fail, then change the state."], on: ["lot"], o: {"mem":{"l":"The main path","c":["leave: price raises an error","ticket and spot are unchanged","try again"],"hl":[2]}},
      f: [["lot","mem","good","ticket and spot are unchanged"]], note: "cents = self._pricing(size, stay); del self._open[id]; heappush(...)", m: ["leave: price raises an error","ticket and spot are unchanged","try again"] },
    { tag: "PROBLEM", n: "Two gates, one spot", h: "What happens if two cars come at the same moment?", 
      p: ["Gate A sees that spot 30 is free. Before it takes it, gate B looks as well and sees the same. Both hand out a ticket for 30. With `heappop` alone it would even go well in today’s CPython, as it is a single call into C, but `if heap: heappop(heap)` are two steps, and between them the last spot can disappear. Then an `IndexError` comes instead of “full”. The check for the double plate has the same gap.",
          "The solution is one lock in the lot, taken in `park`, `leave` and `free`. The gates know nothing about it. The locked part takes microseconds, as nothing slow happens in it: no payment, no printing of a ticket, no network. Then one lock is enough for any car park in the world, and a lock for each floor would only be more work. Say that aloud with a number: “Two hundred cars per minute, each a few microseconds, that is nothing.”"],
      c: ["warn","`if free: take` are two steps. Check and change belong together under the lock of the lot."], bad: ["gate"], o: {"mem":{"l":"Two gates, one spot","c":["gate A and gate B, one spot","lock around check and take","one ticket, one LotFull"],"hl":[2]}},
      f: [["gate","mem","bad","lock around check and take"]], note: "with self._lock: ...      # park, leave and free", m: ["gate A and gate B, one spot","lock around check and take","one ticket, one LotFull"] },
    { tag: "CASE", n: "“Now add …”", h: "Which changes come next?", 
      p: ["Electric cars with a charger: a spot gets a set of features, `frozenset({\"charger\"})`, and `park` a parameter `needs`. The heaps are then kept per pair of size and features. Several floors: the id becomes “2-017” and the distance contains the floor, nothing else changes. A daily maximum: a function around the function, `capped(hourly(...), 2000)`, which takes the smaller value per day. Monthly passes: a tariff that knows the plate, so the price function gets the ticket instead of only size and duration.",
          "In each case begin with what stays. “The lot stays as it is, it is only another price function.” That sentence is worth more than the code. The last example shows an honest limit: if the tariff needs more than size and time, the signature changes, and all functions with it. You could have passed the ticket from the start. Admit such things calmly and say what the change costs: one line in the lot and one in each tariff."],
      c: ["key","First say what stays. Day rate: a function around the function. Floors: only another id."], on: ["price"], o: {"mem":{"l":"“Now add …”","c":["14 hours at 2.00, cap 20.00","min(2800, 2000)","2000 cents"],"hl":[2]}},
      f: [["price","mem","good","min(2800, 2000)"]], note: "pricing = daily_cap(hourly(RATES), 2000)", m: ["14 hours at 2.00, cap 20.00","min(2800, 2000)","2000 cents"] },
    { tag: "CASE", n: "Book in advance", h: "What changes if people reserve a spot for tomorrow?", 
      p: ["Now a spot is no longer simply free or taken, but free *from when to when*. The heap no longer helps, since the same spot can be booked from 8 to 10 and from 12 to 14. So each spot gets a sorted list of its bookings. The question is: does the new time overlap with one of them? Two half-open intervals overlap exactly if `a.start < b.end and b.start < a.end`. Half-open means that the end does not count, so 10–12 and 12–14 only touch.",
          "In a sorted list only the two neighbours need to be checked: `bisect` finds the place, the one before must have ended, the one after must not have begun yet. This is the same task as meeting rooms or hotel rooms. And it brings new rules that you should ask about: how long is a spot kept if nobody comes, and what if the car before leaves late? A real car park therefore books a *size* and not a certain spot, and chooses the spot on arrival. This makes both problems much smaller."],
      c: ["key","Reservations: intervals per spot, half-open. Overlap: `a.start < b.end and b.start < a.end`."], on: ["ticket"], o: {"mem":{"l":"Book in advance","c":["booked 8–10 and 12–14, wish 10–12","touches both, overlaps none","free"],"hl":[2]}},
      f: [["ticket","mem","good","touches both, overlaps none"]], note: "i = bisect_left(taken, (start, end))      # only the two neighbours matter", m: ["booked 8–10 and 12–14, wish 10–12","touches both, overlaps none","free"] },
    { tag: "TRADE-OFF", n: "Database or memory?", h: "What if the computer restarts?", 
      p: ["Our lot lives in memory. After a restart it knows neither tickets nor free spots, and the cars are still inside. For the round this is fine if you say it. In reality the tickets belong in a table: plate, spot, entered_at, left_at. “Free” is then a query for spots without an open ticket, and the last word has the database: a unique index on `spot_id` where `left_at` is null. Then even two servers cannot hand out the same spot twice.",
          "The class stays useful all the same. Its rules, smallest spot, no plate twice, price at the end, are the same, only the storage is exchanged. If you want to show it, name a Protocol `Tickets` with `add`, `close` and `open_for(plate)`, but do not write it as long as there is only one version. And the lock changes its role: within one process it still orders the gates, between several processes the transaction does."],
      c: ["key","In memory for the round, say so. In reality a table with a unique index on open tickets per spot."], on: ["lot"], o: {"mem":{"l":"Database or memory?","c":["two servers, one spot","unique index on spot_id where left_at is null","the second insert fails"],"hl":[2]}},
      f: [["lot","mem","good","unique index on spot_id where left_at is null"]], note: "CREATE UNIQUE INDEX one_car ON ticket(spot_id) WHERE left_at IS NULL", m: ["two servers, one spot","unique index on spot_id where left_at is null","the second insert fails"] },
    { tag: "INTERVIEW", n: "What is judged", h: "Which mistakes cost the most points?", 
      p: ["The most frequent ones: a tree of vehicle classes without behaviour. `datetime.now()` in the middle of the class, so that nothing can be tested. Prices as float. A flag `is_free` in the spot *and* a list of free spots, which contradict each other after the first error. A singleton for the lot, because “there is only one”, which makes every test depend on the one before. And no word about two gates until the interviewer asks.",
          "Good signs are just as concrete: a small example at the beginning that runs at the end. Errors with names. The question about the edge at ten minutes. A test that parks three cars in two spots. And the sentence “I leave out payment and printing, the gate does that”. If ten minutes are left, do not add another class. Write the test with twenty threads instead, it shows more than any diagram that you know what can go wrong."],
      c: ["key","No empty subclasses, no `now()` in the class, no float, no second truth, no singleton."], on: ["ticket"], o: {"mem":{"l":"What is judged","c":["20 threads, 5 spots","exactly 5 tickets, 15 times LotFull","the design holds"],"hl":[2]}},
      f: [["ticket","mem","good","exactly 5 tickets, 15 times LotFull"]], note: "assert len({t.spot.id for t in tickets}) == len(tickets)", m: ["20 threads, 5 spots","exactly 5 tickets, 15 times LotFull","the design holds"] },
    { tag: "RECAP", n: "Out through the barrier", h: "What do you keep?", 
      p: ["Six questions with assumptions. `Size` as an `IntEnum`, `Spot` and `Ticket` as frozen values, `ParkingLot` as the only thing that changes. A heap of free spots per size, from the smallest that fits upwards. The price as a function from size and duration to cents. In `leave` first calculate, then change. One lock around the short methods. And a clock from outside, so that two hours pass in a microsecond.",
          "The plan can be used for a surprising number of tasks: a hotel, a library, a cloakroom, a bike rental. There is always something limited that is handed out, a slip that remembers it, and a price at the end. Say this if the interviewer changes the task: “That is the parking lot again.” The next lesson is different. In the lift there is nothing to hand out, there the difficulty is what the car does next, so state and planning."],
      c: ["key","Limited things, a slip, a price: the same design for hotel, library and bike rental."], on: ["lot"], o: {"mem":{"l":"Out through the barrier","c":["parking lot, hotel, cloakroom","take, remember, give back, pay","one class guards, the rest are values"],"hl":[2]}},
      f: [["lot","mem","good","take, remember, give back, pay"]], note: "Size · Spot · Ticket · Pricing · ParkingLot", m: ["parking lot, hotel, cloakroom","take, remember, give back, pay","one class guards, the rest are values"],
      table: [["Piece","In Python","Why"],["vehicle","`IntEnum`","only the size differs"],["spot, ticket","frozen dataclass","nobody changes them"],["free spots","heap per size","nearest first, O(log n)"],["tariff","function","exchangeable without classes"],["gates","one lock in the lot","check and take together"]] },
  ],
  code: { title: 'PYTHON', name: "parking.py", src: `from dataclasses import dataclass
from datetime import UTC, datetime, timedelta
from enum import IntEnum
from heapq import heapify, heappop, heappush
from itertools import count
from threading import Lock
from typing import Callable

class Size(IntEnum):
    SMALL = 1
    CAR = 2
    LARGE = 3

@dataclass(frozen=True, order=True)
class Spot:
    distance: int                                  # the nearest one is the smallest
    id: str
    size: Size

@dataclass(frozen=True)
class Ticket:
    id: int
    plate: str
    size: Size
    spot: Spot
    entered: datetime

class ParkingError(Exception): ...
class LotFull(ParkingError): ...
class UnknownTicket(ParkingError): ...
class AlreadyInside(ParkingError): ...

Pricing = Callable[[Size, timedelta], int]         # cents

def hourly(rates, free=timedelta(minutes=10)) -> Pricing:
    def price(size, stay):
        return 0 if stay <= free else rates[size] * -(-stay // timedelta(hours=1))
    return price

def daily_cap(pricing, cents) -> Pricing:          # a tariff around a tariff
    def price(size, stay):
        days, rest = divmod(stay, timedelta(days=1))
        return days * cents + min(cents, pricing(size, rest))
    return price

class ParkingLot:
    def __init__(self, spots, pricing, clock=lambda: datetime.now(UTC)):
        self._free = {s: [] for s in Size}
        for spot in spots:
            self._free[spot.size].append(spot)
        for heap in self._free.values():
            heapify(heap)
        self._open, self._inside, self._ids = {}, set(), count(1)
        self._pricing, self._clock, self._lock = pricing, clock, Lock()

    def park(self, plate, size):
        with self._lock:
            if plate in self._inside:
                raise AlreadyInside(plate)
            heap = next((self._free[s] for s in Size if s >= size and self._free[s]), None)
            if heap is None:
                raise LotFull(size.name)
            ticket = Ticket(next(self._ids), plate, size, heappop(heap), self._clock())
            self._open[ticket.id] = ticket
            self._inside.add(plate)
            return ticket

    def leave(self, ticket_id):
        with self._lock:
            ticket = self._open.get(ticket_id)
            if ticket is None:
                raise UnknownTicket(ticket_id)
            cents = self._pricing(ticket.size, self._clock() - ticket.entered)   # may fail: so first
            del self._open[ticket_id]
            self._inside.discard(ticket.plate)
            heappush(self._free[ticket.spot.size], ticket.spot)
            return cents

    def free(self, size):
        with self._lock:
            return sum(len(h) for s, h in self._free.items() if s >= size)

now = [datetime(2026, 12, 26, 8, 0, tzinfo=UTC)]
def later(**time):
    now[0] += timedelta(**time)

spots = [Spot(2, "A2", Size.CAR), Spot(1, "A1", Size.CAR), Spot(5, "B1", Size.LARGE)]
rates = {Size.SMALL: 100, Size.CAR: 200, Size.LARGE: 500}
lot = ParkingLot(spots, daily_cap(hourly(rates), 2000), clock=lambda: now[0])

a, b, c = (lot.park(p, Size.CAR) for p in ("AAA", "BBB", "CCC"))
print([t.spot.id for t in (a, b, c)], "free:", lot.free(Size.CAR))
for wrong in (lambda: lot.park("DDD", Size.SMALL), lambda: lot.park("AAA", Size.CAR), lambda: lot.leave(99)):
    try:
        wrong()
    except ParkingError as e:
        print(type(e).__name__, e, end=" | ")
print()
later(minutes=10)
print("10 min:", lot.leave(a.id), end="  ")
later(minutes=51)
print("61 min:", lot.leave(b.id), end="  ")
later(days=1, hours=13)
print("1 day 14 h 1 min:", lot.leave(c.id), " free:", lot.free(Size.CAR))
print("next car goes to", lot.park("EEE", Size.CAR).spot.id)`, out: `['A1', 'A2', 'B1'] free: 0
LotFull SMALL | AlreadyInside AAA | UnknownTicket 99 | 
10 min: 0  61 min: 400  1 day 14 h 1 min: 4000  free: 3
next car goes to A1
` },
  codes: [{ title: 'PYTHON', name: "gates.py", local: "starts threads", src: `from heapq import heapify, heappop, heappush
from threading import Barrier, Lock, Thread

class LotFull(Exception): ...

class Lot:
    def __init__(self, spots):
        self._free, self._taken, self._lock = list(spots), {}, Lock()
        heapify(self._free)

    def park(self, plate):
        with self._lock:                           # check and take together
            if not self._free:
                raise LotFull(plate)
            spot = self._taken[plate] = heappop(self._free)
            return spot

    def leave(self, plate):
        with self._lock:
            heappush(self._free, self._taken.pop(plate))

lot, start, got, refused = Lot(range(5)), Barrier(20), [], []

def gate(plate):
    start.wait()                                   # all twenty at the same moment
    try:
        got.append(lot.park(plate))
    except LotFull:
        refused.append(plate)

def run(work, names):
    threads = [Thread(target=work, args=(n,), daemon=True) for n in names]
    [t.start() for t in threads]
    [t.join(timeout=10) for t in threads]
    assert not any(t.is_alive() for t in threads)

run(gate, [f"car {i}" for i in range(20)])
print("spots handed out:", sorted(got), "refused:", len(refused))

class Careless(Lot):                               # the same without a lock, with the worst order forced
    def __init__(self, spots, meet):
        super().__init__(spots)
        self._meet = meet

    def park(self, plate):
        nearest = min(self._free)                  # look ...
        self._meet.wait()                          # ... the other gate looks as well ...
        self._taken[plate] = nearest               # ... and both take the same one
        return nearest

careless, twice = Careless([30, 31], Barrier(2)), []
run(lambda plate: twice.append(careless.park(plate)), ["A", "B"])
print("without a lock:", twice)

def busy(name):
    for _ in range(200):
        try:
            lot2.park(name)
        except LotFull:
            continue
        lot2.leave(name)

lot2 = Lot(range(3))
run(busy, [f"car {i}" for i in range(8)])
print("after 8 threads and many rounds free:", sorted(lot2._free), "taken:", lot2._taken)`, out: `spots handed out: [0, 1, 2, 3, 4] refused: 15
without a lock: [30, 30]
after 8 threads and many rounds free: [0, 1, 2] taken: {}
` }],
  quiz: [["Why is there no class Truck(Vehicle)?",["Trucks may not park","A truck differs only in its size, and an enum is enough for that","Inheritance is slow"],1,"As soon as a truck behaves differently, it gets a class."],["What comes first in `leave`?",["Give back the spot","Delete the ticket","Look up the ticket and calculate the price"],2,"Both can fail. After an error nothing may be half changed."],["A new tariff with a daily maximum. What changes in ParkingLot?",["Nothing, another function is passed in","A new if in leave","A subclass of ParkingLot is needed"],0,"The price is a function from size and duration to cents, and one can wrap another."]],
  cheat: ["Ask: sizes, gates, tariff, who chooses the spot, full, payment.","`Size(IntEnum)`: `spot.size >= size` is the whole question whether it fits.","`Spot`, `Ticket`: frozen dataclasses. Only `ParkingLot` changes.","Free spots: one heap per size, nearest first; no extra flag `is_free`.","Price: `Callable[[Size, timedelta], int]`, whole cents, `-(-stay // hour)` rounds up.","`leave`: look up, calculate, only then change.","One lock around `park`, `leave`, `free`; the clock comes from outside.","In reality: a table and a unique index on the open ticket per spot."],
}),
/* == end py-lld-parking-lot == */
/* == py-lld-elevator == */
'py-lld-elevator': lesson({
  min: 36,
  learn: ["Tell apart the two kinds of button","Model the car as a small state machine","Order the stops as real lifts do","Move time forward in steps, so that everything can be tested","Choose between several cars with one function","Answer the changes: weight, fire alarm, peak hours"],
  met: ["Input", "Operation", "Result"],
  boxes: [["btn","Buttons","bolt","outside and inside"],["car","Car","layers","floor, direction, doors"],["plan","Plan","chart","which stop is next"],["ctrl","Building","gear","which car comes"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Waiting on the fifth floor", h: "What is difficult about a lift?", 
      p: ["“Design a lift system.” You press the button on floor 5 and wait. The car is on floor 2, going up, with a person inside who wants to go to 8. Does it stop for you? That depends on where *you* want to go. In the parking lot something was handed out, and the question was who gets it. Here nothing is handed out. The difficulty is the next decision: up, down, open the doors or stay, and it must be right at every moment.",
          "That is why two things decide this task. The first is a clear state: floor, direction, doors, open requests, and nothing else. The second is a rule that turns the state into the next step. Whoever draws `ElevatorButton`, `FloorButton`, `Display` and `Door` as classes first has spent the time on what is easy. In this lesson you build a car that works in forty lines, and a building with several of them in ten more."],
      c: ["key","The core is one decision: from the state to the next step. Buttons and doors are decoration."], on: ["btn"], o: {"mem":{"l":"Waiting on the fifth floor","c":["floor 2, going up, 8 is wanted","call from floor 5","stop there only if that person goes up"],"hl":[2]}},
      f: [["btn","mem","good","call from floor 5"]], note: "car.step()      # one decision, one step", m: ["floor 2, going up, 8 is wanted","call from floor 5","stop there only if that person goes up"] },
    { tag: "CONCEPT", n: "Ask first", h: "Which questions belong at the beginning?", 
      p: ["How many floors and how many cars? Are there two buttons on each floor, up and down, or only one? Does a person choose the floor outside, as in new office towers, or inside? Is there a limit for the weight? What matters more, short waiting or few journeys? Which special cases belong to it: fire alarm, maintenance, a locked floor? And should it be a simulation, or control real motors? The last one is important, because it decides how time gets into the program.",
          "Our assumptions: any number of floors, first one car, later several. Two buttons outside, one per floor inside. No weight at first. A simulation with steps: in one step the car moves by one floor, opens the doors or closes them. So a test can count steps and no thread and no `sleep` is needed. If somebody asks for real motors: the same class, only somebody else calls `step`, namely the signal from the floor sensor."],
      c: ["key","Buttons, number of cars, goal, special cases. And: time runs in steps that somebody calls from outside."], on: ["btn"], o: {"mem":{"l":"Ask first","c":["“simulation or motors?”","step() is called from outside","test, clock or sensor"],"hl":[2]}},
      f: [["btn","mem","good","step() is called from outside"]], note: "# 1 step = one floor, or open, or close", m: ["“simulation or motors?”","step() is called from outside","test, clock or sensor"] },
    { tag: "CONCEPT", n: "Two kinds of request", h: "Why is one list of floors not enough?", 
      p: ["Inside the car somebody presses 8: “stop at 8”, no matter in which direction the car passes. Outside on floor 5 somebody presses “up”: “stop at 5, but only when you are going up.” If you put both as a 5 into the same list, the car stops for a person who wants to go down while it is going up. They get in, travel to the top and back again, or stay outside and press again. Both have been experienced by everybody in a bad lift.",
          "So the car has two sets: `inside`, a set of floors, and `calls`, a set of pairs of floor and direction. Sets, because pressing three times is the same as pressing once. This small distinction is what the interviewer is waiting for, and many overlook it. As the direction an `IntEnum` with +1 and −1 fits: `floor += direction` is then the whole movement, and `-direction` turns round."],
      c: ["key","Inside: a floor. Outside: a floor *and* a direction. Two sets, pressing again changes nothing."], on: ["btn"], o: {"mem":{"l":"Two kinds of request","c":["car going up passes 5","(5, DOWN) is in calls","do not stop, come back later"],"hl":[2]}},
      f: [["btn","mem","good","(5, DOWN) is in calls"]], note: "class Direction(IntEnum): UP = 1; DOWN = -1", m: ["car going up passes 5","(5, DOWN) is in calls","do not stop, come back later"] },
    { tag: "THEORY", n: "The state", h: "Which values describe a car completely?", 
      p: ["Floor, direction or None, doors open or not, and the two sets. From these five everything can be calculated: “standing” is direction None, “moving” is a direction with closed doors. No separate field `state` that could contradict the others. The most important sentence about this state is: with open doors the car does not move. In the code this holds because `step` looks at the doors first and does nothing in that step except closing them.",
          "The textbook suggests the state pattern: classes `Idle`, `MovingUp`, `DoorsOpen`, each with its own methods. For a car with three simple transitions this is four times as much code, and the decisive rule lies spread over several files. One method with clear `if`s in the right order is better here. Classes for states pay off when the states react differently to many events, as in the vending machine that comes later in this module."],
      c: ["key","Five values, no additional field “state”. First rule: with open doors the car does not move."], on: ["car"], o: {"mem":{"l":"The state","c":["floor 5, UP, doors open","step()","doors closed, still floor 5"],"hl":[2]}},
      f: [["car","mem","good","step()"]], note: "if self.doors_open: self.doors_open = False; return \"close\"", m: ["floor 5, UP, doors open","step()","doors closed, still floor 5"] },
    { tag: "SOLUTION", n: "Go on, then turn", h: "In which order does the car serve its stops?", 
      p: ["First come, first served sounds fair but makes the car run up and down: 2, 9, 3, 8 costs 7 + 6 + 5 floors. Always the nearest one is short, but somebody at the very top may wait for ever, since something nearer keeps coming. Real lifts do it like this: go on in the same direction as long as there is a wish ahead, and take along everything that fits on the way. Only then turn. This rule is called LOOK, hard disks used it for their arm as well.",
          "It is fair, because the car passes every floor at the latest after one round. And it needs no sorted list and no heap, only one question: “Is there a wish ahead of me?” That is one line with `any`. A heap for each direction, the usual textbook answer, works too, but a call that comes in while the car is moving must then be sorted into the right heap, and this is where the errors arise. Look anew at each step, with fifty floors that costs nothing."],
      c: ["key","LOOK: go on as long as something lies ahead, then turn. Nobody waits longer than one round."], on: ["plan"], o: {"mem":{"l":"Go on, then turn","c":["floor 5, going up, wishes 3 7 9 6","6, 7, 9, then turn","3"],"hl":[2]}},
      f: [["plan","mem","good","6, 7, 9, then turn"]], note: "any((f - self.floor) * d > 0 for f in wishes)", m: ["floor 5, going up, wishes 3 7 9 6","6, 7, 9, then turn","3"] },
    { tag: "CODE", n: "One step", h: "How does the decision look as code?", 
      p: ["Four questions in a fixed order. Are the doors open? Close them. Does somebody want to get in or out *here*? Remove the wish and open the doors. Is there no wish at all? Stand still, direction None. Otherwise: if nothing lies ahead any more, turn, and then move by one floor. Each call of `step` does exactly one of these things and says which one it was. That makes the test readable: `[\"up\", \"up\", \"open\", \"close\"]`.",
          "The second question is the finest. Here means: the floor is in `inside`, or the call fits the direction. There is one more case: the car is at the top, nothing lies ahead, and somebody here wants to go *down*. The direction does not fit, but it is about to turn anyway. So the car turns now and takes them in. Whoever forgets this case has a car that stands on floor 9, does not open, and goes away. Say it aloud before it is found."],
      c: ["key","Doors, stop here, nothing to do, move. In this order, one thing per step."], on: ["car"], o: {"mem":{"l":"One step","c":["at the top, nothing ahead, call (9, DOWN)","turn now, then open","the person can get in"],"hl":[2]}},
      f: [["car","mem","good","turn now, then open"]], note: "here = (floor, d) in calls or not self._beyond(d) and (floor, -d) in calls", m: ["at the top, nothing ahead, call (9, DOWN)","turn now, then open","the person can get in"] },
    { tag: "PROBLEM", n: "The forgotten calls", h: "Which errors do a list and a thread bring?", 
      p: ["The most frequent error: when stopping, all wishes for this floor are deleted. The car goes up and stops at 5 because somebody gets off there. On 5 somebody is waiting who wants to go down. If the program deletes `(5, DOWN)` too, the light goes out, the person does not get in, and nobody will ever come. So delete only what has really been served. A test for this is one line: press both buttons on 5 and count how often the doors open there. It must be twice.",
          "The second is a thread per car with `time.sleep(1)` in a loop. This looks lifelike, but every test takes seconds, the buttons change the sets from another thread, and suddenly you need locks. None of it helps the task. Say: “The car knows no clock. Somebody outside calls `step`.” If you really want to let it run, a single loop calls `step` for all cars, and there is still only one thread that changes anything."],
      c: ["warn","Delete only the wish that has been served: `(5, UP)` is not `(5, DOWN)`. And no `sleep` in the car."], bad: ["plan"], o: {"mem":{"l":"The forgotten calls","c":["floor 5, both buttons pressed","first UP, later DOWN","doors open twice"],"hl":[2]}},
      f: [["plan","mem","bad","first UP, later DOWN"]], note: "self.calls.discard((self.floor, self.direction))", m: ["floor 5, both buttons pressed","first UP, later DOWN","doors open twice"] },
    { tag: "SOLUTION", n: "Several cars", h: "Which one should come?", 
      p: ["The building gets the call and passes it to one car, for good. Which one? The simplest rule is the nearest. But the nearest may be driving away: it is on floor 6, going up to 20, and you stand on 5. So the measure is not the distance but the time until it stops for you. You could calculate this with a formula of three cases, and it would be wrong in the fourth. There is a more reliable way, and in Python it is three lines.",
          "Make a copy of the car, give the copy the call, and let it run until it serves it. The number of steps is the estimate, exactly by the same rules as the real one. That is possible only because the car knows no clock and no motor: whoever can be moved forward step by step can also be asked about the future. For 8 cars and 50 floors these are a few thousand small steps. The choice itself is `min(cars, key=lambda car: eta(car, call))`."],
      c: ["key","Not the nearest car, but the one that stops first. Ask a copy: simulate until it has served the call."], on: ["ctrl"], o: {"mem":{"l":"Several cars","c":["call (5, DOWN), car A on 6 going up, car B standing on 0","A 32 steps, B 6","B comes"],"hl":[2]}},
      f: [["ctrl","mem","good","A 32 steps, B 6"]], note: "best = min(self.cars, key=lambda car: eta(car, floor, direction))", m: ["call (5, DOWN), car A on 6 going up, car B standing on 0","A 32 steps, B 6","B comes"] },
    { tag: "CONCEPT", n: "People in the test", h: "Who presses 8 after getting in?", 
      p: ["Up to now somebody presses buttons, but in a simulation people are needed who wait, get in and get off. Do not put them into the car. The car knows wishes, no persons, just like a real one. The people belong to the simulation around it: a dict from call to those who are waiting there, with the time since when. If after a `step` a call is gone from `car.calls`, then the doors have opened for it. These people get in and press their floors: `car.inside.update(ends)`.",
          "This is worth a closer look, as it is a pattern: the simulation compares the state before and after a step and needs no message from the car. It is just as possible to give the car a function `on_open(floor, direction)` which it calls. That is better if a display and a statistic want to know about it as well. For the round the comparison is enough. In both cases the car remains free of people, tickets and statistics, and can be used for motors without a change."],
      c: ["key","The car knows wishes, not people. The simulation sees by the vanished call who gets in."], on: ["btn"], o: {"mem":{"l":"People in the test","c":["before {(5, UP)}, after {}","the people waiting on 5 get in","they press 8 and 9"],"hl":[2]}},
      f: [["btn","mem","good","the people waiting on 5 get in"]], note: "for call in before - car.calls: car.inside.update(waiting.pop(call))", m: ["before {(5, UP)}, after {}","the people waiting on 5 get in","they press 8 and 9"] },
    { tag: "CASE", n: "“Now add …”", h: "Which changes are asked for?", 
      p: ["Weight: a full car does not take calls, `if self.full: ignore calls`, only wishes from inside. The call must go back to the building and be given to another car. Fire alarm: delete all wishes, go to floor 0, open the doors, stay there. That is one field `mode` that is asked before everything else. In the morning everybody goes up from the entrance: standing cars return to floor 0. That is a rule in the building, `where_to_wait`, and the car does not know about it.",
          "New towers have the choice of the floor outside: you type in 17 and get told “car C”. Then the call contains the destination, and the building can send people with the same destination together. For the car this even becomes simpler: after getting in, the wish is already known. Begin again with what stays: “`step` stays as it is. The dispatching changes.” The clean separation of the car, *how* do I travel, and the building, *who* travels, pays off exactly here."],
      c: ["key","Special modes are asked first in `step`. Who travels is decided by the building, how by the car."], on: ["ctrl"], o: {"mem":{"l":"“Now add …”","c":["fire alarm","wishes gone, floor 0, doors open","no other question is asked"],"hl":[2]}},
      f: [["ctrl","mem","good","wishes gone, floor 0, doors open"]], note: "if self.mode is Mode.FIRE: return self._go_down_and_stay()", m: ["fire alarm","wishes gone, floor 0, doors open","no other question is asked"] },
    { tag: "TRADE-OFF", n: "Which rule is the best?", h: "How do I decide between two rules for choosing?", 
      p: ["“Is the estimate better than simply the nearest?” Nobody can answer this by thinking. But you have a simulation. Create 300 random calls with a fixed seed, let both rules run, and compare the average waiting time and the longest one. In the second program below the estimate wins on average, 5.2 steps against 7.6, but its unluckiest person waits 40 steps and not 37. Without the second number nobody would have noticed. So an opinion becomes a measurement, in twenty lines.",
          "Then talk about the goals, for they contradict each other. Short waiting wants many moving cars, little energy wants few. Nobody waiting longer than a minute wants something else again than a low average. The building should therefore get its rule from outside, as a function that evaluates a car. And give a call away once and for all or choose anew each second? Choosing anew is better on average, but in many countries the display shows at once which car is coming, and then it must keep its word."],
      c: ["key","Measure two rules with the same calls: average *and* longest waiting. The rule is a function from outside."], on: ["plan"], o: {"mem":{"l":"Which rule is the best?","c":["300 calls, the same seed","nearest car or soonest car","compare average and maximum"],"hl":[2]}},
      f: [["plan","mem","good","nearest car or soonest car"]], note: "random.Random(7)      # the same calls for both rules", m: ["300 calls, the same seed","nearest car or soonest car","compare average and maximum"] },
    { tag: "INTERVIEW", n: "In 45 minutes", h: "What do you write, and in which order?", 
      p: ["Ten minutes for questions and the state on the board: the five values, the two sets, the sentence about the doors. Then the car with `step`, about fifteen minutes. Show it with one journey: standing on 0, call from 5 downwards, inside 1. Read out the list of steps. Then a second car and the choice, ten minutes. What remains is for the changes. If time gets short, take the nearest car and say aloud why that is not quite right.",
          "You gain points by naming cases before they are asked: both buttons on the same floor. A call on the floor where the car is standing. A call from the top floor when nothing lies ahead. A wish that comes while the doors are just closing. And you gain them with a sentence that must always hold: “After enough steps no wish is left.” This can be tested with random calls, and exactly that is what you offer at the end."],
      c: ["key","State, `step`, one journey, second car, changes. Name the four special cases yourself."], on: ["car"], o: {"mem":{"l":"In 45 minutes","c":["random calls","step until idle","no wish is left, each floor was served"],"hl":[2]}},
      f: [["car","mem","good","step until idle"]], note: "while car.step() != \"idle\": ...", m: ["random calls","step until idle","no wish is left, each floor was served"] },
    { tag: "RECAP", n: "Fifth floor, please", h: "What do you keep?", 
      p: ["A car is five values: floor, direction, doors, wishes from inside, calls from outside with a direction. One method `step` decides in a fixed order: doors, stop, idle, move. The order of the stops is LOOK: go on as long as something lies ahead, then turn. Only the served wish is deleted. The building chooses the car that stops first, and finds out by letting a copy run. Time comes from outside, so everything can be tested without waiting.",
          "You can use this pattern wherever something moves in time by rules: a traffic light, a washing machine, a robot in a warehouse, a game. State, a function for the next step, and a loop outside. The state pattern with classes was not necessary here. The next lesson has neither time nor movement, but people who owe each other money. There the art lies in a number that must always be zero."],
      c: ["key","State + `step` + loop outside. Then a test, a copy and a real clock can all drive the same car."], on: ["plan"], o: {"mem":{"l":"Fifth floor, please","c":["traffic light, robot, game","state → step → state","testable without a clock"],"hl":[2]}},
      f: [["plan","mem","good","state → step → state"]], note: "floor · direction · doors_open · inside · calls", m: ["traffic light, robot, game","state → step → state","testable without a clock"],
      table: [["Question","Answer"],["which state?","five values, no field “state”"],["which order?","LOOK"],["what is deleted?","only what was served"],["which car?","the one that stops first"],["which time?","steps, called from outside"]] },
  ],
  code: { title: 'PYTHON', name: "elevator.py", src: `from enum import IntEnum

class Direction(IntEnum):
    UP = 1
    DOWN = -1

UP, DOWN = Direction

class Car:
    def __init__(self, floor=0):
        self.floor, self.direction, self.doors_open = floor, None, False
        self.inside: set[int] = set()                       # "stop at 8"
        self.calls: set[tuple[int, Direction]] = set()      # "stop at 5, if you go up"

    def _beyond(self, direction):
        wishes = self.inside | {f for f, _ in self.calls}
        return any((f - self.floor) * direction > 0 for f in wishes)

    def _call_here(self):
        """The direction of the call that can be served now, or None."""
        d = self.direction
        here = [way for f, way in sorted(self.calls) if f == self.floor]
        if d in here:
            return d
        return here[0] if here and (d is None or not self._beyond(d)) else None

    def step(self):
        if self.doors_open:                                 # 1. never move with open doors
            self.doors_open = False
            return "close"
        way = self._call_here()
        if way is not None or self.floor in self.inside:    # 2. somebody gets in or out here
            if way is not None:
                self.direction = way
                self.calls.discard((self.floor, way))       # only what is really served
            self.inside.discard(self.floor)
            self.doors_open = True
            return "open"
        if not (self.inside or self.calls):                 # 3. nothing to do
            self.direction = None
            return "idle"
        if self.direction is None or not self._beyond(self.direction):
            self.direction = UP if self._beyond(UP) else DOWN
        self.floor += self.direction                        # 4. one floor on
        return self.direction.name.lower()

car = Car()
car.calls.add((5, DOWN))                                    # somebody on 5 wants to go down
steps = [car.step() for _ in range(6)]
print(steps, car.floor)
car.inside.add(1)
print([car.step() for _ in range(7)], car.floor)

def stops(car):
    """Where the doors open until nothing is left to do."""
    result = []
    while (what := car.step()) != "idle":
        if what == "open":
            result.append(car.floor)
    return result

car = Car(5)
car.direction, car.inside = UP, {3, 7, 9, 6}
print("LOOK:", stops(car))

car = Car(2)
car.inside, car.calls = {5}, {(5, DOWN), (5, UP), (9, DOWN)}
print("both buttons on 5, down on 9:", stops(car))

car = Car(4)
car.calls = {(4, UP)}
print("call on the same floor:", car.step(), car.floor)`, out: `['up', 'up', 'up', 'up', 'up', 'open'] 5
['close', 'down', 'down', 'down', 'down', 'open', 'close'] 1
LOOK: [6, 7, 9, 3]
both buttons on 5, down on 9: [5, 9, 5]
call on the same floor: open 4
` },
  codes: [{ title: 'PYTHON', name: "building.py", src: `import random
from copy import deepcopy
from enum import IntEnum

class Direction(IntEnum):
    UP = 1
    DOWN = -1

UP, DOWN = Direction

class Car:                                                  # the same car as before, shorter
    def __init__(self, floor=0):
        self.floor, self.direction, self.doors_open = floor, None, False
        self.inside, self.calls = set(), set()

    def _beyond(self, d):
        return any((f - self.floor) * d > 0 for f in self.inside | {f for f, _ in self.calls})

    def step(self):
        if self.doors_open:
            self.doors_open = False
            return "close"
        d, here = self.direction, [w for f, w in sorted(self.calls) if f == self.floor]
        way = d if d in here else here[0] if here and (d is None or not self._beyond(d)) else None
        if way is not None or self.floor in self.inside:
            if way is not None:
                self.direction = way
                self.calls.discard((self.floor, way))
            self.inside.discard(self.floor)
            self.doors_open = True
            return "open"
        if not (self.inside or self.calls):
            self.direction = None
            return "idle"
        if d is None or not self._beyond(d):
            self.direction = UP if self._beyond(UP) else DOWN
        self.floor += self.direction
        return "move"

def eta(car, call):
    """Steps until this car serves the call: a copy tries it out."""
    probe, steps = deepcopy(car), 0
    probe.calls.add(call)
    while call in probe.calls:
        probe.step()
        steps += 1
    return steps

def soonest(car, call):
    return eta(car, call)

def nearest(car, call):
    return abs(car.floor - call[0])

class Building:
    def __init__(self, cars, cost=soonest):
        self.cars, self._cost = cars, cost                  # the rule comes from outside

    def call(self, floor, direction):
        best = min(self.cars, key=lambda car: self._cost(car, (floor, direction)))
        best.calls.add((floor, direction))
        return self.cars.index(best)

a, b = Car(6), Car(0)
a.direction, a.inside = UP, {20}
print("steps until car A, car B:", eta(a, (5, DOWN)), eta(b, (5, DOWN)))
print("nearest takes car", Building([a, b], nearest).call(5, DOWN), end=", ")
a.calls.clear()
print("soonest takes car", Building([a, b]).call(5, DOWN))

def measure(cost, calls=300, floors=20):
    rng = random.Random(7)                                  # the same people for both rules
    building, waiting, times, clock = Building([Car(), Car(10), Car(19)], cost), {}, [], 0
    while calls or waiting:
        if calls and rng.random() < 0.12:
            calls -= 1
            start, end = rng.sample(range(floors), 2)
            call = (start, UP if end > start else DOWN)
            if call not in waiting:
                building.call(*call)
                waiting[call] = (clock, [])
            waiting[call][1].append(end)
        for car in building.cars:
            before = set(car.calls)
            car.step()
            for call in before - car.calls:                 # the doors are open for this call
                since, ends = waiting.pop(call)
                times.append(clock - since)
                car.inside.update(ends)
        clock += 1
    return round(sum(times) / len(times), 1), max(times)

n, s = measure(nearest), measure(soonest)
print("average and longest waiting, nearest:", n, "soonest:", s)
print("soonest is better on average:", s[0] < n[0])`, out: `steps until car A, car B: 32 6
nearest takes car 0, soonest takes car 1
average and longest waiting, nearest: (7.6, 37) soonest: (5.2, 40)
soonest is better on average: True
` }],
  quiz: [["Why does a call from outside need a direction?",["For the display","The car should stop only if it is going the way the person wants","To count the floors"],1,"Otherwise people get in and travel the wrong way first."],["The car goes up and stops on 5 for somebody getting off. (5, DOWN) is also open. What is deleted?",["Only the wish from inside","Everything for floor 5","Nothing"],0,"The person going down is not served yet. Their call must stay."],["How does the building find the car that will stop first?",["It takes the nearest one","It asks each car in turn","It lets a copy of each car run and counts the steps"],2,"This works because the car knows no clock and no motor."]],
  cheat: ["State: floor, direction or None, doors open, `inside` (floors), `calls` (floor, direction).","`Direction(IntEnum)`: UP = 1, DOWN = −1; `floor += direction`.","`step`: doors open → close; stop here → open; nothing → idle; otherwise turn if necessary and move.","LOOK: go on as long as something lies ahead, then turn.","Delete only the served call: `(5, UP)` is not `(5, DOWN)`.","No thread, no `sleep`: somebody outside calls `step`.","Choice: `min(cars, key=eta)`; `eta` lets a copy run.","Compare rules with the same random calls: average and maximum."],
}),
/* == end py-lld-elevator == */
};
