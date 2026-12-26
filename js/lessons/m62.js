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
/* == py-lld-splitwise == */
'py-lld-splitwise': lesson({
  min: 34,
  learn: ["Reduce who owes whom to one number per person","Split amounts so that no cent is lost","Write the kinds of splitting as functions","Keep a journal in place of changing balances","Settle debts with few payments, and know why fewest is hard","Answer the changes: currencies, deleting, several phones"],
  met: ["Input", "Operation", "Result"],
  boxes: [["exp","Expense","layers","who paid, who shares"],["split","Split","chart","amount to shares"],["bal","Balances","db","sum is zero"],["pay","Settling","check","few payments"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "After the holiday", h: "Who owes whom how much?", 
      p: ["Ann, Ben and Cem were away together. Ann paid the hotel, 90 euros for all three. Ben paid the dinner, 30 euros, but only for himself and Cem. In the car they argue about who gives how much to whom. “Design Splitwise” means exactly this: enter expenses, show who owes how much, and settle it at the end with as few payments as possible. No time, no threads, no device, only numbers that have to be right.",
          "This sounds simple, and that is the trap. Ten euros divided by three gives cents that are missing. A deleted expense must change the debts again. Whoever stores debts for each pair of people soon has a table that nobody understands. The lesson shows a design in which one sentence protects everything: *the sum of all balances is always zero*. Whoever says this sentence in the first five minutes has half of the round behind them."],
      c: ["key","Money that somebody gets is money that others owe. The sum of all balances is always zero."], on: ["exp"], o: {"mem":{"l":"After the holiday","c":["hotel 90 for three, dinner 30 for two","paid minus used","Ann +60, Ben −15, Cem −45"],"hl":[2]}},
      f: [["exp","mem","good","paid minus used"]], note: "assert sum(balances.values()) == 0", m: ["hotel 90 for three, dinner 30 for two","paid minus used","Ann +60, Ben −15, Cem −45"] },
    { tag: "CONCEPT", n: "Clarify", h: "Which questions belong at the beginning?", 
      p: ["How may an amount be divided: equally, by exact amounts, by percentages, by shares such as 2 : 1? Is there always one payer or can several pay together? Are there groups, and does each have accounts of its own? One currency? Do debts have to be settled between the two who caused them, or may the app rearrange: Cem pays Ann directly although he owes Ben? This last question decides about the algorithm, and most people forget it.",
          "We agree: a group with fixed members, one payer per expense, four kinds of splitting, one currency, whole cents. Rearranging is allowed, only the balance of each person counts. Not included: accounts, invitations, real payments. The app says “Cem gives Ann 30 euros”, and somebody enters that it has happened. That entry is called a settlement, and you will see that it needs no new class."],
      c: ["key","Ask how to split, for groups and currency, and whether debts may be rearranged."], on: ["exp"], o: {"mem":{"l":"Clarify","c":["Cem owes Ben, Ben owes Ann","rearranging allowed","Cem pays Ann, Ben is out"],"hl":[2]}},
      f: [["exp","mem","good","rearranging allowed"]], note: "# group · 1 payer · equal, exact, percent, weights · cents · rearranging allowed", m: ["Cem owes Ben, Ben owes Ann","rearranging allowed","Cem pays Ann, Ben is out"] },
    { tag: "CONCEPT", n: "One number per person", h: "Do I store who owes whom?", 
      p: ["The first idea is a table of pairs: `debts[\"Cem\"][\"Ben\"] = 15`. With each expense several entries change, opposite debts have to be set off against each other, and “How much do I owe altogether?” is a loop. It is simpler with one number for each person: paid minus used. Ann has paid 90 and used 30: +60. Whoever is above zero gets money, whoever is below owes money. For settling, no more information is needed.",
          "A `Counter` or `defaultdict(int)` is enough. An expense changes it in two steps: the payer gets the whole amount added, everybody in the split gets their share taken off. Whether the payer is also among the sharers does not matter, both are simply added. That is the test of a good model: special cases disappear. And because exactly as much is added as taken off, the sum stays zero, provided that the shares together give the amount."],
      c: ["key","Balance = paid − used. One number per person, no table of pairs."], on: ["bal"], o: {"mem":{"l":"One number per person","c":["Ann pays 90 for three","Ann +90 −30, Ben −30, Cem −30","sum 0"],"hl":[2]}},
      f: [["bal","mem","good","Ann +90 −30, Ben −30, Cem −30"]], note: "balance[payer] += total; balance[person] -= share      # for each person", m: ["Ann pays 90 for three","Ann +90 −30, Ben −30, Cem −30","sum 0"] },
    { tag: "PROBLEM", n: "The lost cent", h: "What is 10.00 divided by three?", 
      p: ["3.33 each makes 9.99. A cent is missing, the sum of the balances is no longer zero, and after a hundred expenses nobody knows why the app shows one euro too little. With float it gets worse: `0.1 + 0.2` is not 0.3, and `balance == 0` is never true. Rounding at the end does not help either, because then each person has a fair number, but together they are wrong. This error is what the interviewer is looking for in this task.",
          "The rule: calculate in whole cents, and *the shares must give the sum exactly*. `divmod(1000, 3)` gives 333 and a rest of 1. The rest is given out cent by cent: the first person gets 334, the others 333. Who gets the additional cent does not matter much, but it must be decided, otherwise two phones calculate differently. If you want it to be fair in the long run, begin with a different person each time, for example by the number of the expense."],
      c: ["warn","Never float, never round each share on its own. Give out the rest cent by cent, so that the sum is right."], bad: ["split"], o: {"mem":{"l":"The lost cent","c":["1000 cents, 3 people","divmod: 333, rest 1","334 + 333 + 333"],"hl":[2]}},
      f: [["split","mem","bad","divmod: 333, rest 1"]], note: "base, rest = divmod(total, len(people))      # rest people pay 1 cent more", m: ["1000 cents, 3 people","divmod: 333, rest 1","334 + 333 + 333"] },
    { tag: "SOLUTION", n: "Four kinds of splitting", h: "Four classes or four functions?", 
      p: ["Equal, exact, percent, weights. The textbook has a base class `Split` with four subclasses, plus `EqualExpense`, `ExactExpense` and so on. But look at what a split does: from an amount it makes a dict of person to cents. That is a function. And three of the four are the same: equal is weights with 1 for everybody, percentages are weights that together give 100. So one function that can deal with weights, and two small ones that call it.",
          "With weights there is again a rest to be given out, and more than one cent may be left. The fair rule: first everybody gets the rounded down value, then those with the largest cut-off part get one cent more each. This is the way parliaments allocate seats, the largest remainder. In Python: `sorted(people, key=lambda p: -(total * weights[p] % whole))`. All with whole numbers, no float anywhere. `exact` only checks that the amounts add up, and otherwise raises an error."],
      c: ["key","A split is a function from amount to `{person: cents}`. Equal and percent are special weights."], on: ["split"], o: {"mem":{"l":"Four kinds of splitting","c":["1000 cents, weights 2 : 1","666.67 and 333.33","667 and 333"],"hl":[2]}},
      f: [["split","mem","good","666.67 and 333.33"]], note: "extra = sorted(people, key=lambda p: -(total * weights[p] % whole))[:rest]", m: ["1000 cents, weights 2 : 1","666.67 and 333.33","667 and 333"] },
    { tag: "CONCEPT", n: "The expense", h: "What does an entry have to know?", 
      p: ["`Expense(payer, total, shares, note)`, frozen, and the check sits in `__post_init__`: `sum(shares.values()) == total`, otherwise ValueError. So it is impossible to create an expense that breaks the zero, no matter which function has calculated the shares. The rule stands where the data is. Note that the *finished shares* are stored and not “equally, 3 people”. If the rule for the rest changes next year, old expenses keep their numbers.",
          "And the settlement? Cem gives Ann 30 euros in cash. That is an expense in which Cem pays 3000 and the only one who “uses” it is Ann: `Expense(\"Cem\", 3000, {\"Ann\": 3000}, \"settled\")`. Cem rises by 30, Ann falls by 30. No second class, no special branch in the calculation. Offer this observation in the round, it shows that you have understood the model and not only written it down."],
      c: ["key","Store the finished shares and check the sum when creating. A settlement is an expense for one person."], on: ["exp"], o: {"mem":{"l":"The expense","c":["Cem pays Ann back 30.00","payer Cem, shares {Ann: 3000}","Cem +30, Ann −30"],"hl":[2]}},
      f: [["exp","mem","good","payer Cem, shares {Ann: 3000}"]], note: "if sum(self.shares.values()) != self.total: raise ValueError(\"shares do not add up\")", m: ["Cem pays Ann back 30.00","payer Cem, shares {Ann: 3000}","Cem +30, Ann −30"] },
    { tag: "THEORY", n: "A journal", h: "What happens when an expense is deleted?", 
      p: ["You can add up balances with each expense and forget the expense. Then “Why do I owe 47 euros?” cannot be answered, and deleting is guesswork. So keep a list of all entries, the journal, and calculate the balances from it. With a few hundred entries per group this takes less than a millisecond. If it becomes too slow, keep the balances as well, but as a copy that can be calculated anew at any time, and never as the only truth.",
          "Bookkeepers do not rub anything out. Deleting is then a counter-entry: the same expense with the opposite sign, or a flag `cancelled`. Changing is cancelling and entering anew. In this way it stays visible who changed what, which is worth a lot among friends with money. An append-only list also has a technical advantage: two phones that were offline can join their lists, since nothing contradicts anything. More about this in the case a little later."],
      c: ["key","The journal is the truth, the balances are calculated from it. Deleting is a counter-entry."], on: ["bal"], o: {"mem":{"l":"A journal","c":["wrong expense deleted","counter-entry in the list","balances right, history visible"],"hl":[2]}},
      f: [["bal","mem","good","counter-entry in the list"]], note: "balances = Counter(); for e in self._journal: ...", m: ["wrong expense deleted","counter-entry in the list","balances right, history visible"] },
    { tag: "SOLUTION", n: "Settle with few payments", h: "Who gives whom how much?", 
      p: ["Now everybody has one number. Take the person who owes the most and the one who gets the most. The first pays the second as much as possible, the smaller of the two amounts. After that at least one of them is at zero and is finished. Repeat until nobody is left. As each payment finishes at least one person and the last one finishes two, there are at most n − 1 payments for n people. With eleven people in a house ten payments, not a hundred.",
          "Two heaps make it O(n log n), but in a group of ten people `max` and `min` over a dict are quite enough, and that fits on four lines. What matters more is a fixed order for equal amounts, so that all phones propose the same. Be careful with the termination: loop as long as somebody has a balance above zero. Because the sum is zero, there is then always somebody below. With floats this loop would possibly never end, which is one more reason for cents."],
      c: ["key","The largest debtor pays the largest creditor. Each payment finishes at least one: at most n − 1."], on: ["pay"], o: {"mem":{"l":"Settle with few payments","c":["Ann +60, Ben −20, Cem −40","Cem → Ann 40, Ben → Ann 20","2 payments for 3 people"],"hl":[2]}},
      f: [["pay","mem","good","Cem → Ann 40, Ben → Ann 20"]], note: "cents = min(credit, debt)      # one of the two is then at zero", m: ["Ann +60, Ben −20, Cem −40","Cem → Ann 40, Ben → Ann 20","2 payments for 3 people"] },
    { tag: "THEORY", n: "Fewest is hard", h: "Is that the smallest number of payments?", 
      p: ["Not always. Ann +4, Ben +3, Cem −3, Dan −2, Eve −2. The simple method needs four payments. But three are enough: Cem gives Ben 3, and Dan and Eve give Ann 2 each. The trick: the people fall into groups in which the sum is already zero. Each such group of k people needs k − 1 payments, so every additional group saves one. The fewest payments are n minus the largest possible number of groups.",
          "Finding these groups is NP-hard, it is the subset sum problem from the algorithms module in another dress. For up to about fifteen people it still works, with a bit mask for each subset. For large groups the simple method is good enough, and that is the answer to give: “At most n − 1, not always minimal, but quick and easy to understand. If you want the minimum for small groups, I calculate it over subsets.” Many candidates claim that the simple method is optimal. It is not."],
      c: ["key","Fewest payments = n − number of groups with sum zero. NP-hard, only for small groups exactly."], on: ["pay"], o: {"mem":{"l":"Fewest is hard","c":["+4 +3 −3 −2 −2","groups {+3, −3} and {+4, −2, −2}","5 − 2 = 3 payments"],"hl":[2]}},
      f: [["pay","mem","good","groups {+3, −3} and {+4, −2, −2}"]], note: "best[mask] = max(best[mask ^ bit] for bit in mask) + (total[mask] == 0)", m: ["+4 +3 −3 −2 −2","groups {+3, −3} and {+4, −2, −2}","5 − 2 = 3 payments"] },
    { tag: "TRADE-OFF", n: "Many entries", h: "When do I store the balances as well?", 
      p: ["Calculating from the journal costs one pass. For a group with 300 entries that is nothing. A flat share after five years has perhaps 5,000, still only a few milliseconds. Yet the start page shows the balance of all groups of a person, and with a server for a million people this becomes too much. Then store a snapshot: the balances *and* the number of the last entry that is contained in them. The next reading begins there and only adds what is new.",
          "The snapshot is a copy, not a second truth. If it is lost or an error is found, it is calculated anew. In a database you write the entry and the new balance in the same transaction, otherwise they drift apart after the first crash. And a nightly job may compare both and report differences. Say in the round that you begin without it: “First from the journal, always right. If measuring shows that it is too slow, a snapshot.” That is the order in which such decisions should be made."],
      c: ["key","First calculate from the journal. If measured as too slow: a snapshot with the number of the last entry."], on: ["bal"], o: {"mem":{"l":"Many entries","c":["5,000 entries, snapshot up to 4,980","add only 20","the same result, less work"],"hl":[2]}},
      f: [["bal","mem","good","add only 20"]], note: "snapshot = (last_entry, balances)      # can be thrown away at any time", m: ["5,000 entries, snapshot up to 4,980","add only 20","the same result, less work"] },
    { tag: "CASE", n: "“Now add …”", h: "What changes for currencies, groups and offline phones?", 
      p: ["Currencies: never add yen to euros. The balances then have the key person *and* currency, and the zero holds for each currency on its own. Converting only at settling, with a rate that is stored in the entry. Several payers: turn `payer, total` into a dict `paid`, just like `shares`. A single payer is the special case. Who may delete? That is a rule of the group, not of the expense. Recurring expenses such as rent are created by a job that writes ordinary entries.",
          "Two phones offline: both enter a dinner. When they are online again, each sends its new entries. With an id made by the phone itself, a UUID, joining is simple: the union of both lists, and whoever sends twice does no harm. The balances are calculated from it, and addition does not care about the order. If balances were sent instead of entries, one phone would overwrite the other. That is why the journal was a good decision, and here you can show it."],
      c: ["key","Currency belongs to the key. Entries with ids of their own can be joined, balances cannot."], on: ["bal"], o: {"mem":{"l":"“Now add …”","c":["two phones offline","union of the entries by id","the same balances everywhere"],"hl":[2]}},
      f: [["bal","mem","good","union of the entries by id"]], note: "journal = {e.id: e for e in mine} | {e.id: e for e in theirs}", m: ["two phones offline","union of the entries by id","the same balances everywhere"] },
    { tag: "INTERVIEW", n: "What is judged", h: "Which test shows that the design is right?", 
      p: ["Five small tests are enough. An expense where the payer is not among the sharers. Ten euros by three. A split that does not add up must be refused. A settlement brings a balance to zero. And above all a random test: a hundred expenses with random amounts and kinds of splitting, and after each one the sum of all balances is zero, and after carrying out the proposed payments everybody is at zero. This one test finds more than all the others together.",
          "Points are lost with float, with a class for each kind of splitting, with a table of pairs that has to be set off in both directions, and with the claim that the simple method gives the fewest payments. And with a `User` class that carries its own debts: then each expense changes several objects, and the rule “sum is zero” belongs to nobody. Here it belongs to the group, which has the journal."],
      c: ["key","Random expenses: the sum is always zero, and after the proposed payments all are at zero."], on: ["split"], o: {"mem":{"l":"What is judged","c":["100 random expenses","sum(balances) == 0 each time","carry out the payments: all 0"],"hl":[2]}},
      f: [["split","mem","good","sum(balances) == 0 each time"]], note: "for debtor, creditor, cents in group.settle(): ...", m: ["100 random expenses","sum(balances) == 0 each time","carry out the payments: all 0"] },
    { tag: "RECAP", n: "Everything at zero", h: "What do you keep?", 
      p: ["Balance is paid minus used, one number per person, and the sum of all is zero. Amounts are whole cents, and the rest after dividing is given out cent by cent. A split is a function from amount to shares, and equal and percent are only special weights. An expense checks its own sum. A settlement is an expense for one person. The journal is the truth, balances are calculated. And settling: the largest pays the largest, at most n − 1 payments.",
          "The idea of a sum that must always be zero is five hundred years old and is called double-entry bookkeeping. You need it for wallets, points, stock in a warehouse and every kind of payment system. Whoever finds such a sentence in a task, one that is true after every operation, has a check for free. In the next lesson the sentence is: no seat belongs to two people. It is harder to keep, because two of them click at the same time."],
      c: ["key","Look for the sentence that is always true. Here: the sum of all balances is zero."], on: ["pay"], o: {"mem":{"l":"Everything at zero","c":["wallets, points, stock","every plus has a minus","one check finds every error"],"hl":[2]}},
      f: [["pay","mem","good","every plus has a minus"]], note: "Expense · shares · journal · balances · settle", m: ["wallets, points, stock","every plus has a minus","one check finds every error"],
      table: [["Question","Answer"],["how is money stored?","whole cents"],["where does the rest go?","one cent each, largest remainder"],["what is stored?","the journal with finished shares"],["how many payments?","at most n − 1"],["the fewest?","NP-hard, subsets for small groups"]] },
  ],
  code: { title: 'PYTHON', name: "splitwise.py", src: `from collections import Counter
from dataclasses import dataclass

def by_weights(total, weights):
    """Whole cents, the sum is exact: the largest remainders get the cents that are left."""
    whole = sum(weights.values())
    if whole <= 0 or min(weights.values()) < 0:
        raise ValueError("weights must be positive")
    shares = {p: total * w // whole for p, w in weights.items()}
    left = total - sum(shares.values())
    for p in sorted(weights, key=lambda p: (-(total * weights[p] % whole), p))[:left]:
        shares[p] += 1
    return shares

def equally(total, people):
    return by_weights(total, dict.fromkeys(people, 1))

def by_percent(total, percent):
    if sum(percent.values()) != 100:
        raise ValueError("percentages must give 100")
    return by_weights(total, percent)

@dataclass(frozen=True)
class Expense:
    payer: str
    total: int                                     # cents
    shares: dict
    note: str = ""

    def __post_init__(self):
        if self.total <= 0 or sum(self.shares.values()) != self.total:
            raise ValueError(f"shares {sum(self.shares.values())} do not give {self.total}")

class Group:
    def __init__(self, *members):
        self.members, self._journal = members, []

    def add(self, expense):
        unknown = {expense.payer, *expense.shares} - set(self.members)
        if unknown:
            raise ValueError(f"not in the group: {sorted(unknown)}")
        self._journal.append(expense)

    def pay_back(self, debtor, creditor, cents):   # an expense for one person
        self.add(Expense(debtor, cents, {creditor: cents}, "settled"))

    def balances(self):
        result = Counter(dict.fromkeys(self.members, 0))
        for e in self._journal:
            result[e.payer] += e.total
            result.subtract(e.shares)
        return dict(result)

    def settle(self):
        """Proposed payments: the largest debtor pays the largest creditor."""
        open_, payments = self.balances(), []
        while max(open_.values()) > 0:
            creditor = max(sorted(open_), key=open_.get)
            debtor = min(sorted(open_), key=open_.get)
            cents = min(open_[creditor], -open_[debtor])
            open_[creditor] -= cents
            open_[debtor] += cents
            payments.append((debtor, creditor, cents))
        return payments

print(equally(1000, ["Ann", "Ben", "Cem"]), by_weights(1000, {"Ann": 2, "Ben": 1}))
print(by_percent(999, {"Ann": 50, "Ben": 25, "Cem": 25}))

trip = Group("Ann", "Ben", "Cem")
trip.add(Expense("Ann", 9000, equally(9000, trip.members), "hotel"))
trip.add(Expense("Ben", 3000, equally(3000, ["Ben", "Cem"]), "dinner"))
print(trip.balances(), "sum", sum(trip.balances().values()))
print(trip.settle())
for payment in trip.settle():
    trip.pay_back(*payment)
print(trip.balances(), trip.settle())

for wrong in (lambda: Expense("Ann", 100, {"Ann": 50, "Ben": 49}),
              lambda: by_percent(100, {"Ann": 50, "Ben": 40}),
              lambda: trip.add(Expense("Zoe", 100, {"Ann": 100}))):
    try:
        wrong()
    except ValueError as e:
        print("refused:", e)`, out: `{'Ann': 334, 'Ben': 333, 'Cem': 333} {'Ann': 667, 'Ben': 333}
{'Ann': 499, 'Ben': 250, 'Cem': 250}
{'Ann': 6000, 'Ben': -1500, 'Cem': -4500} sum 0
[('Cem', 'Ann', 4500), ('Ben', 'Ann', 1500)]
{'Ann': 0, 'Ben': 0, 'Cem': 0} []
refused: shares 99 do not give 100
refused: percentages must give 100
refused: not in the group: ['Zoe']
` },
  codes: [{ title: 'PYTHON', name: "fewest.py", src: `import random

def simple(balances):
    """At most n - 1 payments, not always the fewest."""
    open_, payments = dict(balances), []
    while max(open_.values()) > 0:
        creditor, debtor = max(open_, key=open_.get), min(open_, key=open_.get)
        cents = min(open_[creditor], -open_[debtor])
        open_[creditor] -= cents
        open_[debtor] += cents
        payments.append((debtor, creditor, cents))
    return payments

def zero_groups(balances):
    """Splits the people into as many groups with sum 0 as possible. 2 ** n subsets."""
    people = [p for p, cents in balances.items() if cents]
    n = len(people)
    total, best, last = [0] * (1 << n), [0] * (1 << n), [0] * (1 << n)
    for mask in range(1, 1 << n):
        low = mask & -mask
        total[mask] = total[mask ^ low] + balances[people[low.bit_length() - 1]]
        last[mask] = max((1 << i for i in range(n) if mask >> i & 1), key=lambda bit: best[mask ^ bit])
        best[mask] = best[mask ^ last[mask]] + (total[mask] == 0)
    groups, group, mask = [], [], (1 << n) - 1
    while mask:                                     # walk back: a new group at each sum 0
        if total[mask] == 0:
            group = []
            groups.append(group)
        group.append(people[last[mask].bit_length() - 1])
        mask ^= last[mask]
    return groups

def fewest(balances):
    return [pay for g in zero_groups(balances) for pay in simple({p: balances[p] for p in g})]

b = {"Ann": 4, "Ben": 3, "Cem": -3, "Dan": -2, "Eve": -2}
print("simple:", len(simple(b)), simple(b))
print("groups:", sorted(sorted(g) for g in zero_groups(b)))
print("fewest:", len(fewest(b)), sorted(fewest(b)))

def carried_out(balances, payments):
    after = dict(balances)
    for debtor, creditor, cents in payments:
        after[debtor] += cents
        after[creditor] -= cents
    return set(after.values()) == {0}

rng, saved, rounds = random.Random(4), 0, 200
for _ in range(rounds):
    values = [rng.randint(-9, 9) for _ in range(8)]
    b = dict(enumerate([*values, -sum(values)]))
    if not any(b.values()):
        continue
    s, f = simple(b), fewest(b)
    assert carried_out(b, s) and carried_out(b, f) and len(f) <= len(s) <= len(b) - 1
    saved += len(f) < len(s)
print(f"9 people, {rounds} random groups: the simple way was not minimal in {saved}")`, out: `simple: 4 [('Cem', 'Ann', 3), ('Dan', 'Ben', 2), ('Eve', 'Ann', 1), ('Eve', 'Ben', 1)]
groups: [['Ann', 'Dan', 'Eve'], ['Ben', 'Cem']]
fewest: 3 [('Cem', 'Ben', 3), ('Dan', 'Ann', 2), ('Eve', 'Ann', 2)]
9 people, 200 random groups: the simple way was not minimal in 45
` }],
  quiz: [["What is always true for the balances of a group?",["They are all positive","Their sum is zero","The payer has the largest one"],1,"What one person gets, others owe."],["10.00 euros for three people. Which shares are right?",["3.33, 3.33, 3.33","3.34, 3.34, 3.34","3.34, 3.33, 3.33"],2,"The shares must give the amount exactly. One person takes the cent that is left."],["Does the simple method (largest pays largest) give the fewest payments?",["Not always, but never more than n − 1","Yes, always","No, it needs n² payments"],0,"The minimum needs groups with sum zero, and finding them is NP-hard."]],
  cheat: ["Balance = paid − used; one number per person; the sum is always 0.","Whole cents; `divmod(total, n)`; the rest cent by cent (largest remainder).","Split = function: amount → `{person: cents}`; equal and percent are weights.","`Expense` checks in `__post_init__` that the shares give the total.","Settlement: an expense whose only sharer is the receiver.","The journal is the truth; deleting is a counter-entry; entries carry an id.","Settle: largest debtor pays largest creditor; at most n − 1 payments.","Fewest: n − number of groups with sum 0; NP-hard, bit mask for small n."],
}),
/* == end py-lld-splitwise == */
/* == py-lld-movie-booking == */
'py-lld-movie-booking': lesson({
  min: 36,
  learn: ["See why a seat needs three states and not two","Hold several seats, all or nothing","Let holds expire without a timer","Connect payment and booking without selling twice","Move the same rule into one SQL statement","Answer the changes: seat gaps, prices, sold-out rush"],
  met: ["Input", "Operation", "Result"],
  boxes: [["seat","Seat map","layers","free, held, sold"],["hold","Hold","lock","five minutes"],["pay","Payment","bolt","slow, outside"],["db","Database","db","the last word"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Friday, 20:00", h: "What is difficult about selling a cinema seat?", 
      p: ["“Design BookMyShow.” Friday evening, a new film, 200 seats, and at noon thousands of people press “book” at the same moment. Two of them click on F7. Both see it as free, both enter their card, both pay. On Friday two people stand in front of one chair. That is the worst error such a system can make, and the whole design is there to prevent it. Films, cinemas, actors and posters are lists that anybody can build.",
          "The difficulty is time. Paying takes minutes, and during these minutes the seat is neither free nor sold. Whoever locks it for good loses it to people who close the browser. Whoever does not lock it sells it twice. The answer is a third state: *held*, for five minutes. From this one word follow all the questions of this lesson: who may hold, when does it end, what if the money comes too late, and what if it all runs on twenty servers."],
      c: ["key","Between free and sold lies “held”, with an end. No seat ever belongs to two people."], on: ["seat"], o: {"mem":{"l":"Friday, 20:00","c":["two people click F7","both pay","two people, one chair"],"hl":[2]}},
      f: [["seat","mem","good","both pay"]], note: "# free → held (5 minutes) → sold", m: ["two people click F7","both pay","two people, one chair"] },
    { tag: "CONCEPT", n: "Draw the border", h: "Which part do you design?", 
      p: ["The task is huge if you do not limit it: search, cities, trailers, ratings, food, invoices. Say what you take: “I design one show with its seats: choose, hold, pay, book. Films and cinemas are data that I read. Is that all right?” Then ask: does the customer choose the seats or does the system? How many at most in one booking? How long does the hold last? Can one cancel afterwards? Are there different prices for the rows? What happens when the payment fails?",
          "We agree: the customer chooses up to ten seats. All or nothing, nobody wants three of four seats. The hold lasts five minutes. The payment is a service from outside, slow and sometimes without an answer. A booking can be cancelled, then the seats are free again. The unit that everything turns on is the *show*: one film, one hall, one time. Two shows never disturb each other, so each gets its own object, its own lock and later its own rows in the table."],
      c: ["key","One show is the unit. Hold, pay, book, up to ten seats, all or nothing."], on: ["seat"], o: {"mem":{"l":"Draw the border","c":["“design BookMyShow”","limit it to one show","four methods in place of forty classes"],"hl":[2]}},
      f: [["seat","mem","good","limit it to one show"]], note: "show.hold(user, [\"F7\", \"F8\"])      # -> Hold with an id and an end", m: ["“design BookMyShow”","limit it to one show","four methods in place of forty classes"] },
    { tag: "CONCEPT", n: "Three states", h: "Where is the state of a seat recorded?", 
      p: ["The obvious way: a class `Seat` with a field `status`, three values. But “held” is not enough, one has to know by whom and until when. And if the time runs out, somebody would have to change the field. It is better to record facts: a dict `sold` from seat to booking, and a dict `held` from seat to hold. A seat is free if it stands in neither of them, or if its hold has expired. This is calculated when somebody asks, and it cannot become out of date.",
          "`Hold` is a frozen dataclass: id, user, seats, end. The id is the ticket that is needed for paying, not the name of the user: the same person may have two browser windows open. It should not be easy to guess, `secrets.token_urlsafe()`, or strangers can confirm or cancel the holds of others. The seat map for the display is then a query over both dicts. It may be a few seconds old, because the decision is not made there but in `hold`."],
      c: ["key","Record facts, `sold` and `held` with an end, in place of a status field. Free is calculated."], on: ["seat"], o: {"mem":{"l":"Three states","c":["F7 held until 12:05, now 12:06","not sold, hold expired","free, without anybody changing anything"],"hl":[2]}},
      f: [["seat","mem","good","not sold, hold expired"]], note: "free = seat not in sold and (hold is None or hold.until <= now)", m: ["F7 held until 12:05, now 12:06","not sold, hold expired","free, without anybody changing anything"] },
    { tag: "SOLUTION", n: "All or nothing", h: "How do you hold four seats at once?", 
      p: ["First check all, then take all, both under the lock of the show. If one of the four is taken, nothing is held, and the error says which seats are missing, so the seat map can mark them. A loop that checks and takes seat by seat leaves two held seats behind when the third is taken. These block other people for five minutes, though nobody wants them. The same rule as in the parking lot: everything that can fail comes before the first change.",
          "Then the small checks: at least one seat, at most ten, no seat twice in the list, only seats that exist. And one thing that shows experience: what if somebody holds hundreds of seats with a script? A limit per user, one hold at a time, a new one replaces the old one. Ask whether this belongs to the task. In an interview the sentence is enough, in reality scalpers are the most frequent users of such an interface."],
      c: ["key","Check all, then take all, under one lock. If one is missing, nothing is held."], on: ["hold"], o: {"mem":{"l":"All or nothing","c":["F7 F8 F9, F9 is taken","nothing is held","SeatsTaken: F9"],"hl":[2]}},
      f: [["hold","mem","good","nothing is held"]], note: "taken = [s for s in seats if not self._is_free(s, now)]; if taken: raise SeatsTaken(taken)", m: ["F7 F8 F9, F9 is taken","nothing is held","SeatsTaken: F9"] },
    { tag: "SOLUTION", n: "Expiry without a timer", h: "Who frees the seats after five minutes?", 
      p: ["The first thought is a thread or a timer per hold, which wakes up after five minutes. With a thousand holds that is a thousand timers, and after a restart all of them are gone and the seats blocked for ever. The better thought: nobody has to do anything. The hold contains its end, and each time somebody asks for the seat the end is compared with now. If it has passed, the hold does not count. This is called lazy expiry, caches and Redis do it in the same way.",
          "The old entry remains in the dict until somebody overwrites it. That does no harm, for memory a small sweep from time to time is enough, and it may come late, since correctness does not depend on it. That is the important difference: a cleaning job that *decides* must be punctual, one that only tidies up need not. Use `<=` at the end, once and everywhere the same, so that a hold is never valid and expired at the same moment. And take the time from an outside clock, as always."],
      c: ["key","The hold carries its end, whoever asks compares. Tidying up may come late, it decides nothing."], on: ["hold"], o: {"mem":{"l":"Expiry without a timer","c":["hold until 12:05, restart at 12:03","question at 12:06","expired, no timer necessary"],"hl":[2]}},
      f: [["hold","mem","good","question at 12:06"]], note: "if hold.until <= clock(): ...      # does not count any more", m: ["hold until 12:05, restart at 12:03","question at 12:06","expired, no timer necessary"] },
    { tag: "CODE", n: "From hold to booking", h: "What does confirm check?", 
      p: ["`confirm(hold_id, payment)` looks up the hold. Unknown: error. Expired: error, even if the seats happen to be free still? One could be generous here and allow it, if nobody else has taken them. We are strict, that is easier to explain. If it is valid, the seats are entered in `sold`, the hold is removed, and a `Booking` is returned. All of it under the lock and in a few microseconds, because the payment took place before.",
          "What if `confirm` arrives twice, since the network was bad and the client tried again? The second time the hold is gone, and the customer would see an error although the booking was successful. So remember the bookings by the hold id: if there is already one for this id, return the same one. Then calling twice has the same effect as calling once. The word for this is idempotent, and with everything that has to do with money you should say it without being asked."],
      c: ["key","`confirm` twice gives the same booking. Valid hold: from `held` to `sold`, in one step."], on: ["hold"], o: {"mem":{"l":"From hold to booking","c":["confirm(h1), answer lost, confirm(h1) again","bookings[h1] exists","the same booking"],"hl":[2]}},
      f: [["hold","mem","good","bookings[h1] exists"]], note: "if hold_id in self._bookings: return self._bookings[hold_id]", m: ["confirm(h1), answer lost, confirm(h1) again","bookings[h1] exists","the same booking"] },
    { tag: "PROBLEM", n: "Pay in between", h: "What if the money comes after the hold has ended?", 
      p: ["Under the lock nobody may pay: the bank needs seconds, and meanwhile no other person could book. So the order is hold, pay without a lock, confirm. Between these steps anything can happen. Case one: the payment is refused, then `release` and the seats are free at once. Case two, the nasty one: the payment succeeds at 12:05:02, two seconds too late, and somebody else already has the seats. The money is taken, and there is no seat.",
          "This gap cannot be removed completely, only made small and treated properly. Make it small: when the payment begins, lengthen the hold once by some minutes, longer than the bank allows for paying. Or better, reserve the money first and collect it only after `confirm`, card payments can do this in two steps. Treat it: if `confirm` fails, cancel or refund the payment, automatically and with a record. Whoever describes both has solved the hardest part of the task."],
      c: ["warn","Never pay under the lock. If the money comes too late: refund automatically. Better: authorise, confirm, then capture."], bad: ["pay"], o: {"mem":{"l":"Pay in between","c":["authorise 24.00, confirm fails","cancel the authorisation","no money taken, no seat sold twice"],"hl":[2]}},
      f: [["pay","mem","bad","cancel the authorisation"]], note: "auth = bank.authorise(...); booking = show.confirm(hold.id); bank.capture(auth)", m: ["authorise 24.00, confirm fails","cancel the authorisation","no money taken, no seat sold twice"] },
    { tag: "CONCEPT", n: "The old seat map", h: "What if the display is no longer true?", 
      p: ["As soon as the seat map leaves the server, it is out of date. Somebody holds a seat, and on a thousand screens it is still green. Many try to prevent this with locks when reading, and make everything slow without gaining anything. The better sentence is: the map *informs*, `hold` *decides*. Whoever clicks on a seat that has been taken in the meantime gets `SeatsTaken` with the names of the seats and a fresh map. That is unpleasant, but nobody has paid, and nothing is wrong.",
          "So that it rarely happens, the page gets a new map every few seconds, or the server sends changes through a WebSocket. For the display a cache of one or two seconds is allowed, which takes nearly all the load off during a rush: ten thousand people look, and a few hundred click. In the round this shows that you can separate reading from deciding. The same idea is behind the stock in an online shop: “only 3 left” may be old, the order may not."],
      c: ["key","The map informs, `hold` decides. Reading may be a few seconds old, deciding may not."], on: ["seat"], o: {"mem":{"l":"The old seat map","c":["green on the screen, taken in the show","click","SeatsTaken and a fresh map"],"hl":[2]}},
      f: [["seat","mem","good","click"]], note: "except SeatsTaken as e: return {\"taken\": e.seats, \"map\": show.map()}", m: ["green on the screen, taken in the show","click","SeatsTaken and a fresh map"] },
    { tag: "SOLUTION", n: "Twenty servers", h: "What is a lock in Python worth now?", 
      p: ["Nothing between two servers. The state belongs in the database, and there one statement has to do what the lock did before: check and change together. A table with one row per show and seat, with `hold_id`, `hold_until` and `booking_id`. Then: `UPDATE seat SET hold_id = ?, hold_until = ? WHERE show_id = ? AND seat IN (…) AND booking_id IS NULL AND (hold_until IS NULL OR hold_until <= ?)`. The condition is the function “is free”, written in SQL.",
          "Now compare the number of changed rows with the number of seats you wanted. If it is equal, everything is yours, `COMMIT`. If it is smaller, somebody was faster: `ROLLBACK`, and nothing is held. No `SELECT` before it that could be out of date, no lock of your own. The database lets the second one wait until the first is finished, and then the condition no longer holds. Take the seats in a fixed order in larger systems, so that two transactions do not block each other."],
      c: ["key","One `UPDATE` with the condition “is free”. Fewer rows changed than seats: roll back."], on: ["db"], o: {"mem":{"l":"Twenty servers","c":["UPDATE for F7 F8 F9","2 of 3 rows changed","ROLLBACK, nothing held"],"hl":[2]}},
      f: [["db","mem","good","2 of 3 rows changed"]], note: "if cursor.rowcount != len(seats): connection.rollback()", m: ["UPDATE for F7 F8 F9","2 of 3 rows changed","ROLLBACK, nothing held"] },
    { tag: "TRADE-OFF", n: "Where does the hold live?", h: "Database, Redis or memory?", 
      p: ["In the database the holds are safe and in the same transaction as the booking. In exchange each click on a seat is a write. For most cinemas that is not a problem, a few hundred per second are easy. Redis is faster: `SET show:7:F7 h1 NX EX 300` holds a seat for 300 seconds and expires by itself. But several seats at once need a Lua script, and if Redis fails or forgets, the truth about the *sale* must be elsewhere.",
          "Therefore a division has proved itself: the holds in Redis as a quick doorman, the sale in the database with a unique index on show and seat. Even if the doorman lets two through, only one booking gets in. This gives a good rule for any such design: a fast lock may be wrong as long as a slow, reliable check stands behind it. In the round begin with the database alone and mention Redis only when somebody asks about the rush."],
      c: ["key","A quick hold may be wrong if a unique index on (show, seat) stands behind it."], on: ["db"], o: {"mem":{"l":"Where does the hold live?","c":["Redis lets two people through","INSERT into sold","the unique index refuses the second one"],"hl":[2]}},
      f: [["db","mem","good","INSERT into sold"]], note: "CREATE UNIQUE INDEX one_seat ON sold (show_id, seat)", m: ["Redis lets two people through","INSERT into sold","the unique index refuses the second one"] },
    { tag: "CASE", n: "“Now add …”", h: "Which changes are asked for?", 
      p: ["No single gap: if somebody takes F2 and F3 and leaves F1 empty, nobody will buy F1. That is a check before holding, a function `(row, seats) -> bool` that can be passed in, like the tariff in the parking lot. Prices per row and discounts: a function from seats to cents, calculated in the hold, so that the price does not change while somebody is paying. Waiting list: whoever releases seats triggers an event, more about that in the lesson on the event bus.",
          "The rush at noon: ten thousand people and 200 seats. No lock in the world makes more seats of it. Put a waiting room in front, which lets in a few hundred at a time, and show the others their place in the queue. Cancelling: `cancel(booking_id)` removes the seats from `sold`, they are free at once, since free is calculated. Notice how often the answer is “a function in front” or “nothing to do, that already follows”. It shows that the core is right."],
      c: ["key","Rules for choosing: a function in front. Fix the price in the hold. Rush: a waiting room."], on: ["seat"], o: {"mem":{"l":"“Now add …”","c":["cancel a booking","remove the seats from sold","free by itself"],"hl":[2]}},
      f: [["seat","mem","good","remove the seats from sold"]], note: "def leaves_gap(row, wanted): ...      # checked before the hold", m: ["cancel a booking","remove the seats from sold","free by itself"] },
    { tag: "INTERVIEW", n: "What is judged", h: "How do you prove that no seat is sold twice?", 
      p: ["With a sentence and a test. The sentence: “A seat gets into `sold` only in `confirm`, under the lock, and only from a valid hold, and there is only one valid hold for a seat.” The test: twenty people want overlapping groups of seats at the same time, with a clock that jumps forward, so that holds expire in between. At the end: no seat in two bookings. If you have ten minutes left, write exactly this one.",
          "Points are lost with a class `Seat` that locks itself, because then four seats need four locks and a deadlock is near. With a timer per hold. With payment under the lock. With “I check again before paying”, which only makes the gap smaller. And with twelve classes for cities, cinemas and halls before a single seat has been held. The time is short, begin with `hold` and `confirm`, and show the seat map before and after."],
      c: ["key","One sentence, one test: many threads, overlapping groups, no seat in two bookings."], on: ["db"], o: {"mem":{"l":"What is judged","c":["20 people, overlapping seats","hold, sometimes too late, confirm","each seat at most once"],"hl":[2]}},
      f: [["db","mem","good","hold, sometimes too late, confirm"]], note: "seats = [s for b in bookings for s in b.seats]; assert len(seats) == len(set(seats))", m: ["20 people, overlapping seats","hold, sometimes too late, confirm","each seat at most once"] },
    { tag: "RECAP", n: "Row F, seat 7", h: "What do you keep?", 
      p: ["A seat is free, held or sold. Facts are recorded, not states: who has bought, who holds until when. Free is calculated. Hold all or nothing under the lock of one show. The end stands in the hold, no timer is needed. Paying happens outside, between hold and confirm, and the late payment is refunded. `confirm` twice gives the same booking. With several servers one `UPDATE` with a condition does the work, and a unique index has the last word.",
          "This pattern is called a reservation with an expiry, and you meet it everywhere: tickets for trains, hotel rooms, the shopping cart of an online shop, a delivery slot. Whenever somebody needs time to decide and the thing exists only once. The next lesson goes back to a device, the vending machine. There too money comes in, a choice is made, something is handed out, but each step is only allowed in certain states, and that is what it is about."],
      c: ["key","Reservation with an end: for everything that exists once and needs time to be paid."], on: ["hold"], o: {"mem":{"l":"Row F, seat 7","c":["train, hotel, cart, delivery slot","hold → pay → confirm","never twice, never blocked for ever"],"hl":[2]}},
      f: [["hold","mem","good","hold → pay → confirm"]], note: "hold → authorise → confirm → capture", m: ["train, hotel, cart, delivery slot","hold → pay → confirm","never twice, never blocked for ever"],
      table: [["Question","Answer"],["how many states?","free, held, sold"],["who ends a hold?","nobody, the end is compared"],["where to pay?","outside the lock, before `confirm`"],["money too late?","refund, or authorise first"],["several servers?","one `UPDATE` with the condition"]] },
  ],
  code: { title: 'PYTHON', name: "booking.py", src: `from dataclasses import dataclass
from itertools import count
from threading import RLock

class BookingError(Exception): ...
class SeatsTaken(BookingError):
    def __init__(self, seats):
        super().__init__(", ".join(seats))
        self.seats = seats
class HoldInvalid(BookingError): ...

@dataclass(frozen=True)
class Hold:
    id: str
    user: str
    seats: tuple
    until: float

@dataclass(frozen=True)
class Booking:
    user: str
    seats: tuple
    payment: str

class Show:
    def __init__(self, seats, clock, hold_seconds=300, new_id=None):
        numbers = count(1)
        self._seats, self._clock, self._seconds = list(seats), clock, hold_seconds
        self._new_id = new_id or (lambda: f"h{next(numbers)}")      # in reality: secrets.token_urlsafe
        self._held, self._sold, self._bookings, self._lock = {}, {}, {}, RLock()

    def _is_free(self, seat, now):
        hold = self._held.get(seat)
        return seat not in self._sold and (hold is None or hold.until <= now)

    def hold(self, user, seats):
        seats = tuple(dict.fromkeys(seats))
        if not 1 <= len(seats) <= 10 or not set(seats) <= set(self._seats):
            raise ValueError(f"cannot hold {seats}")
        with self._lock:
            now = self._clock()
            taken = [s for s in seats if not self._is_free(s, now)]
            if taken:                                              # all or nothing
                raise SeatsTaken(taken)
            hold = Hold(self._new_id(), user, seats, now + self._seconds)
            self._held.update(dict.fromkeys(seats, hold))
            return hold

    def confirm(self, hold, payment):
        with self._lock:
            if hold.id in self._bookings:                          # asked twice: the same answer
                return self._bookings[hold.id]
            if hold.until <= self._clock() or any(self._held.get(s) != hold for s in hold.seats):
                raise HoldInvalid(hold.id)
            booking = self._bookings[hold.id] = Booking(hold.user, hold.seats, payment)
            self._sold.update(dict.fromkeys(hold.seats, booking))
            self.release(hold)
            return booking

    def release(self, hold):
        with self._lock:
            for seat in hold.seats:
                if self._held.get(seat) == hold:                   # never the hold of somebody else
                    del self._held[seat]

    def map(self):
        with self._lock:
            now = self._clock()
            return "".join("#" if s in self._sold else "." if self._is_free(s, now) else "h" for s in self._seats)

now = [0]
show = Show([f"F{i}" for i in range(1, 9)], clock=lambda: now[0])
ann = show.hold("Ann", ["F3", "F4"])
print(show.map(), "Ann holds two seats")
try:
    show.hold("Ben", ["F4", "F5", "F6"])
except SeatsTaken as e:
    print(show.map(), "Ben gets nothing at all, taken:", e)
booking = show.confirm(ann, "pay-1")
print(show.map(), "booked;", "asked twice:", show.confirm(ann, "pay-1") is booking)

ben = show.hold("Ben", ["F5", "F6"])
now[0] = 300
print(show.map(), "after five minutes, nobody did anything")
cem = show.hold("Cem", ["F6"])
show.release(ben)                                                  # Ben is too late: Cem keeps the seat
try:
    show.confirm(ben, "pay-2")
except HoldInvalid as e:
    print(show.map(), "Ben's money came too late:", e, "-> refund")

def buy(show, bank, user, seats, cents):
    """authorise -> confirm -> capture: money is only taken for a seat."""
    hold = show.hold(user, seats)
    try:
        auth = bank.authorise(user, cents)                         # slow, without a lock
        result = show.confirm(hold, auth)
    except HoldInvalid:
        bank.cancel(auth)
        raise
    except Exception:
        show.release(hold)
        raise
    bank.capture(auth)
    return result

class Bank:
    def __init__(self, seconds): self.seconds, self.log = seconds, []
    def authorise(self, user, cents):
        now[0] += self.seconds
        self.log.append("authorised")
        return "a1"
    def cancel(self, auth): self.log.append("cancelled")
    def capture(self, auth): self.log.append("captured")

for seconds in (20, 400):
    bank = Bank(seconds)
    try:
        buy(show, bank, "Dan", [f"F{1 if seconds == 20 else 2}"], 1200)
    except HoldInvalid:
        pass
    print(f"bank needs {seconds} s:", bank.log, show.map())`, out: `..hh.... Ann holds two seats
..hh.... Ben gets nothing at all, taken: F4
..##.... booked; asked twice: True
..##.... after five minutes, nobody did anything
..##.h.. Ben's money came too late: h2 -> refund
bank needs 20 s: ['authorised', 'captured'] #.##.h..
bank needs 400 s: ['authorised', 'cancelled'] #.##....
` },
  codes: [{ title: 'PYTHON', name: "one_update.py", src: `import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE seat (show_id INT, seat TEXT, hold_id TEXT, hold_until INT, booking_id TEXT,
                   PRIMARY KEY (show_id, seat));
""")
db.executemany("INSERT INTO seat (show_id, seat) VALUES (7, ?)", [(f"F{i}",) for i in range(1, 7)])
db.commit()

def hold(hold_id, seats, now, seconds=300):
    """Check and change in one statement. The number of rows says whether all seats were free."""
    marks = ", ".join("?" * len(seats))
    changed = db.execute(f"""
        UPDATE seat SET hold_id = ?, hold_until = ?
        WHERE show_id = 7 AND seat IN ({marks})
          AND booking_id IS NULL AND (hold_until IS NULL OR hold_until <= ?)""",
        (hold_id, now + seconds, *seats, now)).rowcount
    if changed == len(seats):
        db.commit()
        return True
    db.rollback()                                  # all or nothing
    return False

def confirm(hold_id, booking_id, now):
    changed = db.execute("""UPDATE seat SET booking_id = ?, hold_until = NULL
                            WHERE hold_id = ? AND booking_id IS NULL AND hold_until > ?""",
                         (booking_id, hold_id, now)).rowcount
    db.commit()
    return changed

def show_map(now):
    rows = db.execute("""SELECT CASE WHEN booking_id IS NOT NULL THEN '#'
                                     WHEN hold_until > ? THEN 'h' ELSE '.' END FROM seat ORDER BY seat""", (now,))
    return "".join(r[0] for r in rows)

print("Ann:", hold("h1", ["F2", "F3"], now=0), show_map(0))
print("Ben:", hold("h2", ["F3", "F4", "F5"], now=10), show_map(10), "(F4 and F5 are not left behind)")
print("Ann pays:", confirm("h1", "b1", now=200), "seats", show_map(200))
print("Cem:", hold("h3", ["F4"], now=200), show_map(200), "| 300 s later:", show_map(500))
print("Dan:", hold("h4", ["F4", "F5"], now=500), "| Cem pays too late:", confirm("h3", "b3", now=501), "seats")
print("Dan pays:", confirm("h4", "b4", now=600), "seats", show_map(600))`, out: `Ann: True .hh...
Ben: False .hh... (F4 and F5 are not left behind)
Ann pays: 2 seats .##...
Cem: True .##h.. | 300 s later: .##...
Dan: True | Cem pays too late: 0 seats
Dan pays: 2 seats .####.
` }],
  quiz: [["Why does a seat need a third state “held”?",["For the colours in the seat map","Paying takes minutes, and meanwhile nobody else may buy the seat","Because databases need it"],1,"And it needs an end, or closed browsers block seats for ever."],["Who frees the seats when a hold ends?",["A timer for each hold","A nightly job","Nobody: whoever asks compares the end with the time"],2,"Lazy expiry. It also survives a restart."],["The payment succeeds, but the hold has expired and the seat is gone. What now?",["Cancel or refund the payment automatically","Sell the seat twice","Lengthen the film"],0,"Better still: authorise first and capture only after confirm."]],
  cheat: ["The unit is one show: its own lock, its own rows.","Facts, no status: `sold[seat]`, `held[seat]` with `until`; free is calculated.","Hold: check all, then take all, under the lock; otherwise `SeatsTaken`.","Expiry: `hold.until <= now` at each question, no timer.","Order: hold → authorise → confirm → capture; never pay under the lock.","`confirm` twice returns the same booking (idempotent).","SQL: `UPDATE … WHERE seat is free`; `rowcount` smaller than wanted → `ROLLBACK`.","Last word: unique index on (show, seat); Redis only as a quick doorman."],
}),
/* == end py-lld-movie-booking == */
/* == py-lld-vending-machine == */
'py-lld-vending-machine': lesson({
  min: 34,
  learn: ["Draw the states and events before writing code","Decide between a table, a match statement and state classes","Give change with the coins that are really there","Keep money and goods consistent when something jams","Refuse a sale before the money is gone","Answer the changes: cards, service, several products"],
  met: ["Input", "Operation", "Result"],
  boxes: [["user","Buyer","bolt","coin, choice, cancel"],["mach","Machine","gear","one state at a time"],["cash","Coin box","db","coins with numbers"],["stock","Slots","layers","product, price, count"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Hungry at the station", h: "What is there to design in a vending machine?", 
      p: ["You put in two euros, press 14, the spiral turns, and the chocolate falls. You get 80 cents back. “Design a vending machine” sounds like the simplest task in this module, and that is why the interviewer looks at the edges. What if you press before paying? What if somebody presses cancel while the spiral is turning? What if the machine has no 20-cent coin for the change? Each of these moments has an answer, and it depends on where the machine is just now.",
          "So the core is: the same event means something different in different states. “Cancel” in the resting state does nothing, after paying in it gives the coins back, while handing out it is refused. Whoever writes this as nested `if`s with five flags has a machine that works in the demonstration and gives away chocolate on Friday. In this lesson you draw the states first, choose the simplest form for them, and solve the only real algorithm of the task: change from the coins that are there."],
      c: ["key","The same event has a different meaning in each state. First draw states and events, then code."], on: ["user"], o: {"mem":{"l":"Hungry at the station","c":["cancel","idle, has money, handing out","nothing, coins back, refused"],"hl":[2]}},
      f: [["user","mem","good","idle, has money, handing out"]], note: "machine.insert(200); machine.choose(\"14\")      # -> Product, change", m: ["cancel","idle, has money, handing out","nothing, coins back, refused"] },
    { tag: "CONCEPT", n: "States and events", h: "How do you find all cases?", 
      p: ["Write two lists. Events, what can happen from outside: a coin, a choice, cancel, the sensor reports “fallen”, the sensor reports “jammed”. States, in which the machine waits for something: `IDLE`, nobody has paid in, `HAS_MONEY`, coins lie in it, `DISPENSING`, the spiral is turning, `OUT_OF_ORDER`. Then make a table from it, states down, events across, and fill in each cell. Four times five is twenty, and nobody can forget one of them, since an empty cell can be seen.",
          "This table is the best thing you can put on the board in this round. The interviewer can discuss each cell with you: “A coin while dispensing? It falls through, straight into the return tray.” Most cells say “refuse”, and that is a good thing: what is not expressly allowed is forbidden. Leave out states that make no difference. “Price reached” is no state of its own, as the amount says it already. A state is needed only if an event is answered differently there."],
      c: ["key","Table: states × events. An empty cell is an open question. Not listed means refused."], on: ["mach"], o: {"mem":{"l":"States and events","c":["4 states, 5 events","20 cells","about 8 allowed, the rest refused"],"hl":[2]}},
      f: [["mach","mem","good","20 cells"]], note: "class State(Enum): IDLE = 1; HAS_MONEY = 2; DISPENSING = 3; OUT_OF_ORDER = 4", m: ["4 states, 5 events","20 cells","about 8 allowed, the rest refused"],
      table: [["State","coin","choose","cancel"],["IDLE","take","“pay first”","nothing"],["HAS_MONEY","take","hand out","coins back"],["DISPENSING","falls through","refuse","refuse"],["OUT_OF_ORDER","falls through","refuse","nothing"]] },
    { tag: "PROBLEM", n: "One flag too many", h: "Why not simply `has_paid = True`?", 
      p: ["The first version of many programs has flags: `has_paid`, `is_dispensing`, `is_broken`. Each one is sensible on its own. Together they allow eight combinations, and only four of them exist in reality. “Broken and dispensing and not paid” should never happen, but nothing prevents it, and sooner or later some method forgets to reset one of the three. Then the machine hands out a chocolate on every press of the button, and in the code each single line looks right.",
          "One field `state` with an enum makes this impossible. The machine is always in exactly one state, a change is one assignment, and the display or the log can simply write it out. The general rule is called: *make impossible states impossible*. You find the place where it helps by looking for flags that exclude each other. If `a` and `b` can never be true at the same time, they are not two pieces of information but one, with several values."],
      c: ["warn","Flags that exclude each other are one enum. Three flags allow eight combinations, one field exactly four states."], bad: ["mach"], o: {"mem":{"l":"One flag too many","c":["has_paid, is_dispensing, is_broken","8 combinations, 4 make sense","one enum with 4 values"],"hl":[2]}},
      f: [["mach","mem","bad","8 combinations, 4 make sense"]], note: "self.state = State.DISPENSING      # one assignment, no flag forgotten", m: ["has_paid, is_dispensing, is_broken","8 combinations, 4 make sense","one enum with 4 values"] },
    { tag: "TRADE-OFF", n: "Table, match or classes?", h: "Which form do the states take in Python?", 
      p: ["Three ways. One: each method asks for the state at the beginning, `if self.state is not State.HAS_MONEY: raise NotNow`. That is short and clear as long as there are few states. Two: `match (state, event)` in one method, all transitions stand below each other like the table on the board. Three: the state pattern, one class per state with a method per event, the machine passes everything on to the current state object. Each state then holds only what is allowed in it.",
          "For four states and simple reactions the first or the second way is right. Classes pay off when each state has data and behaviour of its own, or when new states are added often. In the lift they were superfluous, here they are defensible, in a payment process with fifteen states perhaps necessary. Interviewers often want to hear the name “state pattern” here. Name it, sketch it in three lines, and say why you begin with the simple version. That is a better answer than either of them alone."],
      c: ["key","Few states: ask at the beginning of each method. Many with data of their own: state classes."], on: ["mach"], o: {"mem":{"l":"Table, match or classes?","c":["4 states, 5 events","check at the start of each method","60 lines, no class tree"],"hl":[2]}},
      f: [["mach","mem","good","check at the start of each method"]], note: "def _only_in(self, *states): if self.state not in states: raise NotNow(self.state.name)", m: ["4 states, 5 events","check at the start of each method","60 lines, no class tree"] },
    { tag: "CONCEPT", n: "Slots and products", h: "What is a slot?", 
      p: ["Slot “14” has a product, a price and a number. It is the slot that has the price, not the product: the same chocolate may lie in two slots, and the machine in the station takes more than the one at school. So `Slot(name, price, count)`, changeable, since the count falls, and the machine has a dict from code to slot. A class `Product` with nutritional values may exist somewhere in the office, the machine only needs a name.",
          "What is asked before a sale? The code exists, the slot is not empty, the money is enough, *and the change can be given*. Four checks, all before the first change. Each has its own error, as the display has to say something different: “sold out” is not “80 cents missing”. The buyer may choose something else after such an error, the money remains in. So an error in choosing leaves the state `HAS_MONEY`, and does not throw the buyer back to the beginning."],
      c: ["key","The slot has price and count. Four checks before the sale: code, stock, money, change."], on: ["stock"], o: {"mem":{"l":"Slots and products","c":["slot 14 is empty","SoldOut, the money stays","the buyer presses 15"],"hl":[2]}},
      f: [["stock","mem","good","SoldOut, the money stays"]], note: "if paid < slot.price: raise NotEnough(slot.price - paid)", m: ["slot 14 is empty","SoldOut, the money stays","the buyer presses 15"] },
    { tag: "SOLUTION", n: "Change from real coins", h: "Why does the simple method fail?", 
      p: ["Change is usually given like this: again and again the largest coin that still fits. With euro coins and an endless supply this gives the fewest coins. But the box is not endless. 60 cents are to be given back, and there are one 50 and three 20 cent coins in it, no 10. The simple method takes the 50, needs 10 more and has none: “no change possible”. But three times 20 would have been right. The machine loses a sale, although it could have paid.",
          "What you need is a search that knows the numbers. The way: go through the kinds of coin from large to small. For each one try as many as possible, then one fewer, and so on, and solve the rest with the smaller coins. The first solution that works out is taken. This is backtracking, the machine has at most eight kinds of coin, so it is quick, especially with a memory for hopeless combinations. In the interview begin with the simple one and show the example with 60 cents yourself."],
      c: ["key","“Always the largest” fails with a limited supply. Try the numbers from large to small, and go back."], on: ["cash"], o: {"mem":{"l":"Change from real coins","c":["60 cents from one 50 and three 20","the largest first: 50 + ?","20 + 20 + 20"],"hl":[2]}},
      f: [["cash","mem","good","the largest first: 50 + ?"]], note: "for n in range(min(amount // coin, have), -1, -1): ...      # as many as possible first", m: ["60 cents from one 50 and three 20","the largest first: 50 + ?","20 + 20 + 20"] },
    { tag: "PROBLEM", n: "Money and goods", h: "What if the chocolate gets stuck?", 
      p: ["In code the sale looks like one step: lower the count, take the coins, give change, hand out. In reality the spiral takes three seconds and may jam. If the money has already been taken and the change given, the buyer has paid for nothing. If you lower the count only at the end, and the power fails in between, one chocolate too many is in the books. The order decides who bears the loss, and that must be a decision, not an accident.",
          "Good order: check everything, go to `DISPENSING`, turn the spiral, and only when the sensor reports “fallen”, count it off and give change. When “jammed” is reported, give back all the money and lock the slot. The inserted coins remain a separate amount until then, they are not yet in the box. That is the same pattern as in the cinema: hold, do, confirm. And that is why `DISPENSING` is a real state: something from outside is awaited, and in the meantime cancel must not have any effect."],
      c: ["warn","Take the money only when the product has fallen. Until then the coins belong to the buyer."], bad: ["mach"], o: {"mem":{"l":"Money and goods","c":["jammed while dispensing","the coins are still separate","all back, slot locked"],"hl":[2]}},
      f: [["mach","mem","bad","the coins are still separate"]], note: "# check → DISPENSING → fallen: book it · jammed: coins back", m: ["jammed while dispensing","the coins are still separate","all back, slot locked"] },
    { tag: "CODE", n: "The machine", h: "How does it all come together?", 
      p: ["The machine has four public methods for the events: `insert(coin)`, `choose(code)`, `cancel()` and `delivered(ok)`, the last one for the sensor. Inside stand the state, the slots, the box as a `Counter` from coin to number, and the inserted coins, also a `Counter`. `insert` accepts only known coins, a button or a foreign coin comes out again. Each method begins with the question of the state, does its checks, and changes something only at the end.",
          "The amount is not stored, it is `sum(coin * n for coin, n in self._paid.items())`. Here, too: only one truth. For the change calculate with the box *plus* the inserted coins, for somebody who pays 80 cents with four 50-cent coins can get one of their own back. This is easy to overlook and makes the difference on a morning when the box is still empty. `cancel` gives back exactly the coins that were inserted, not just the same amount in others."],
      c: ["key","Four events, four methods. The amount is calculated. Change also from the coins just inserted."], on: ["mach"], o: {"mem":{"l":"The machine","c":["box empty, 50 + 50 inserted, price 50","box plus inserted","one 50 back"],"hl":[2]}},
      f: [["mach","mem","good","box plus inserted"]], note: "change = make_change(paid - slot.price, self._box + self._paid)", m: ["box empty, 50 + 50 inserted, price 50","box plus inserted","one 50 back"] },
    { tag: "CONCEPT", n: "Refuse early", h: "When does the buyer learn that there is no change?", 
      p: ["After choosing it is late: the buyer has thrown in a two-euro coin and hears that the machine cannot give change. Real machines therefore light up “please pay exact amount” while they are still resting. This can be calculated: is there a price and a usual coin for which the change is impossible? If so, the lamp goes on. It is a query without side effects, and the display asks it after each sale. Nobody has asked for this in the task, but it shows that you think of the person in front.",
          "If it does happen, the sale is refused and the money stays in, so the buyer can throw in smaller coins or cancel. What one must never do is silently keep the difference. And the opposite case: does the box become full? Then coins fall through, the state is `OUT_OF_ORDER`, or only cards are taken. Such limits are found by asking for each number: “What if it is zero, and what if it is as large as possible?”"],
      c: ["key","Lamp “exact amount only”: a query before the money is in. Never keep the difference silently."], on: ["cash"], o: {"mem":{"l":"Refuse early","c":["box has no coins, price 120, coin 200","80 cannot be given","the lamp is on"],"hl":[2]}},
      f: [["cash","mem","good","80 cannot be given"]], note: "exact_only = any(make_change(c - p, box) is None for c in coins for p in prices if c > p)", m: ["box has no coins, price 120, coin 200","80 cannot be given","the lamp is on"] },
    { tag: "CASE", n: "“Now add …”", h: "Which changes come next?", 
      p: ["Cards: the machine does not take coins but authorises an amount, and collects it only after “fallen”. So “payment” becomes a role with three methods: `amount()`, `take(price)`, `give_back()`. Coins and card are two versions of it, and here a Protocol is worthwhile, since there really are two. Several products in one purchase: after a sale the rest of the money stays in `HAS_MONEY` in place of being paid out, and the change comes with `cancel`. That is one line of difference.",
          "Service: filling up and emptying the box need a key, so a mode of their own, in which buyers cannot do anything. In the table this is one more row, and that is the moment when you are glad about it. Reports to the office: the machine calls a function after each sale, `on_sale(event)`. Several machines in one app: the machine does not change, somebody holds a dict of machines. As always, first say what stays: the table grows by a row, the old cells remain."],
      c: ["key","Card and coins are two versions of one role. A new mode is a new row in the table."], on: ["user"], o: {"mem":{"l":"“Now add …”","c":["pay by card","authorise, dispense, capture","the states stay the same"],"hl":[2]}},
      f: [["user","mem","good","authorise, dispense, capture"]], note: "class Payment(Protocol): def take(self, cents: int) -> None: ...", m: ["pay by card","authorise, dispense, capture","the states stay the same"] },
    { tag: "INTERVIEW", n: "What is judged", h: "Which tests show that nothing gets lost?", 
      p: ["One sentence covers nearly everything: the value of all coins in the box plus the ones inserted plus what was paid out is equal to what was put in. And the second: number of products handed out plus the rest in the slots is constant. Let random events rain on the machine, coins, choices, cancel, jammed, a few thousand of them, and check both sentences after each. In doing so all cells of the table are visited, including the ones you did not think of.",
          "Single tests for the edges: exact amount, one cent too little, last piece, 60 cents from one 50 and three 20, change from the inserted coins, cancel while dispensing. Points are lost with `float` for money, with a flag for each situation (`has_paid`, `is_dispensing`, `is_selected`), which together allow eight combinations of which only three make sense, and with messages printed in the middle of the class. The display is the business of whoever calls the machine."],
      c: ["key","Money in = box + paid out. Goods in = slots + handed out. Check both after random events."], on: ["cash"], o: {"mem":{"l":"What is judged","c":["3,000 random events","both sums after each one","no coin and no chocolate is lost"],"hl":[2]}},
      f: [["cash","mem","good","both sums after each one"]], note: "assert box + inserted + returned == thrown_in", m: ["3,000 random events","both sums after each one","no coin and no chocolate is lost"] },
    { tag: "VERSION", n: "match for the table", h: "What does the table look like in modern Python?", v: "Python 3.10+", 
      p: ["Since Python 3.10 `match` can compare pairs, and then the table from the board stands in the code nearly unchanged: `match self.state, event:` and below it `case State.IDLE, Coin(value):`. The events are small frozen dataclasses, `Coin(200)`, `Choose(\"14\")`, `Cancel()`, and `case` takes the values out of them at the same time. The last line `case _:` is the rule “everything else is refused”. Whoever reads the method sees all allowed transitions on one page.",
          "The advantage over single methods: events are objects. They can be stored, sent, repeated, and a test is a list: `[Coin(200), Choose(\"14\"), Delivered(True)]`. The disadvantage: one method grows, so each branch should only call a small helper. Note one trap: `case IDLE:` with a simple name does not compare but *binds* the value to a new name. Only names with a dot such as `State.IDLE` are compared. Python reports this as a SyntaxError only if further cases follow."],
      c: ["key","`match (state, event)` is the table as code. Compare only with names with a dot, `State.IDLE`."], on: ["mach"], o: {"mem":{"l":"match for the table","c":["(HAS_MONEY, Cancel())","case State.HAS_MONEY, Cancel()","coins back, IDLE"],"hl":[2]}},
      f: [["mach","mem","good","case State.HAS_MONEY, Cancel()"]], note: "case State.HAS_MONEY, Choose(code): return self._sell(code)", m: ["(HAS_MONEY, Cancel())","case State.HAS_MONEY, Cancel()","coins back, IDLE"] },
    { tag: "RECAP", n: "It falls", h: "What do you keep?", 
      p: ["First the table of states and events, in which each cell has an answer. Then the simplest form that carries it: a check at the start of each method, or `match`, and state classes only if the states have much of their own. Slots have price and count. Four checks before the sale, the change is one of them. Change from a limited supply needs a search, “always the largest” is not enough. And money is taken only when the product has fallen.",
          "A device, a payment process, an order, a support ticket: everywhere something is in one of few states, and only certain events are allowed. If you hear “status” in a task, draw the table. The next lesson has no states and no goods, only a number and a clock: how many requests per second may somebody make? There are four well-known answers to this, and each one is wrong in another place."],
      c: ["key","If you hear “status”, draw the table. Not listed means refused."], on: ["mach"], o: {"mem":{"l":"It falls","c":["order, payment, ticket","states × events","no impossible combinations"],"hl":[2]}},
      f: [["mach","mem","good","states × events"]], note: "IDLE → HAS_MONEY → DISPENSING → IDLE", m: ["order, payment, ticket","states × events","no impossible combinations"],
      table: [["Question","Answer"],["which form?","check per method, `match`, classes for many"],["when is it sold?","when the sensor reports “fallen”"],["how is change given?","search with the real numbers"],["what is always true?","money in = box + paid out"]] },
  ],
  code: { title: 'PYTHON', name: "vending.py", src: `from collections import Counter
from dataclasses import dataclass
from enum import Enum
from functools import lru_cache

def make_change(amount, coins):
    """The coins for this amount from a limited supply, as few large ones as needed, or None."""
    kinds = sorted(((c, n) for c, n in coins.items() if n > 0), reverse=True)

    @lru_cache(maxsize=None)
    def solve(rest, i):
        if rest == 0:
            return ()
        if i == len(kinds):
            return None
        coin, have = kinds[i]
        for n in range(min(rest // coin, have), -1, -1):          # as many as possible, then fewer
            smaller = solve(rest - n * coin, i + 1)
            if smaller is not None:
                return ((coin, n), *smaller) if n else smaller
        return None

    found = solve(amount, 0)
    return None if found is None else Counter(dict(found))

class State(Enum):
    IDLE = "idle"
    HAS_MONEY = "has money"
    DISPENSING = "dispensing"

class Refused(Exception): ...

@dataclass
class Slot:
    name: str
    price: int
    count: int
    jammed: bool = False

def value(coins):
    return sum(coin * n for coin, n in coins.items())

class Machine:
    COINS = {10, 20, 50, 100, 200}

    def __init__(self, slots, box):
        self.slots, self._box, self._paid = slots, Counter(box), Counter()
        self.state, self._chosen, self._change = State.IDLE, None, None

    def _only_in(self, *states):
        if self.state not in states:
            raise Refused(f"not while {self.state.value}")

    def insert(self, coin):
        self._only_in(State.IDLE, State.HAS_MONEY)
        if coin not in self.COINS:
            raise Refused("unknown coin")
        self._paid[coin] += 1
        self.state = State.HAS_MONEY
        return value(self._paid)

    def choose(self, code):
        self._only_in(State.HAS_MONEY)
        slot, paid = self.slots.get(code), value(self._paid)
        if slot is None or slot.jammed or slot.count == 0:
            raise Refused("sold out")
        if paid < slot.price:
            raise Refused(f"{slot.price - paid} missing")
        change = make_change(paid - slot.price, self._box + self._paid)   # own coins count too
        if change is None:
            raise Refused("no change possible")
        self.state, self._chosen, self._change = State.DISPENSING, slot, change

    def delivered(self, ok):
        """The sensor: only now does the money belong to the machine."""
        self._only_in(State.DISPENSING)
        slot, back = self._chosen, self._paid
        if ok:
            slot.count -= 1
            self._box = self._box + self._paid - self._change
            back = self._change
        else:
            slot.jammed = True
        self.state, self._paid, self._chosen, self._change = State.IDLE, Counter(), None, None
        return (slot.name if ok else None), dict(back)

    def cancel(self):
        self._only_in(State.IDLE, State.HAS_MONEY)
        back, self._paid, self.state = dict(self._paid), Counter(), State.IDLE
        return back

print("60 from one 50 and three 20:", dict(make_change(60, {50: 1, 20: 3})), make_change(60, {50: 1}))

m = Machine({"14": Slot("chocolate", 140, 2), "15": Slot("nuts", 50, 1)}, {50: 1, 20: 3})
def attempt(f, *args):
    try:
        return f(*args)
    except Refused as e:
        return f"refused: {e}"

print(attempt(m.choose, "14"), "|", m.insert(100), "|", attempt(m.choose, "14"))
print(m.insert(100), attempt(m.choose, "14"), m.state.value, "|", attempt(m.cancel))
print(m.delivered(True))
m.insert(50); m.insert(50)
m.choose("15")
print("change from the inserted coins:", m.delivered(True))
m.insert(200)
print(attempt(m.choose, "15"), "|", attempt(m.choose, "14"), "| cancel:", m.cancel())
m.insert(100); m.insert(20); m.insert(20)
m.choose("14")
print("jammed:", m.delivered(False), m.state.value)`, out: `60 from one 50 and three 20: {20: 3} None
refused: not while idle | 100 | refused: 40 missing
200 None dispensing | refused: not while dispensing
('chocolate', {20: 3})
change from the inserted coins: ('nuts', {50: 1})
refused: sold out | refused: no change possible | cancel: {200: 1}
jammed: (None, {100: 1, 20: 2}) idle
` },
  codes: [{ title: 'PYTHON', name: "table.py", src: `import random
from collections import Counter
from dataclasses import dataclass
from enum import Enum, auto

class State(Enum):
    IDLE = auto()
    HAS_MONEY = auto()
    DISPENSING = auto()

@dataclass(frozen=True)
class Coin:
    value: int
@dataclass(frozen=True)
class Choose:
    code: str
@dataclass(frozen=True)
class Delivered:
    ok: bool
@dataclass(frozen=True)
class Cancel:
    pass

class Machine:
    """One product for 50, takes 10 and 50: the table from the board as a match statement."""
    PRICE = 50

    def __init__(self, count, tens):
        self.state, self.count = State.IDLE, count
        self.box, self.paid = Counter({10: tens, 50: 0}), Counter()

    def amount(self):
        return sum(c * n for c, n in self.paid.items())

    def _give_back(self):
        back, self.paid, self.state = self.paid, Counter(), State.IDLE
        return ("returned", sum(c * n for c, n in back.items()))

    def handle(self, event):
        match self.state, event:
            case (State.IDLE | State.HAS_MONEY), Coin(10 | 50 as value):
                self.paid[value] += 1
                self.state = State.HAS_MONEY
                return "ok", 0
            case _, Coin(value):                                     # falls through
                return "returned", value
            case State.HAS_MONEY, Choose("14") if self.amount() == self.PRICE and self.count:
                self.state = State.DISPENSING
                return "ok", 0
            case State.HAS_MONEY, Cancel():
                return self._give_back()
            case State.DISPENSING, Delivered(True):
                self.count -= 1
                self.box += self.paid
                self.paid, self.state = Counter(), State.IDLE
                return "product", 0
            case State.DISPENSING, Delivered(False):
                return self._give_back()
            case _:                                                  # not listed: refused
                return "refused", 0

m = Machine(count=1, tens=0)
for event in (Choose("14"), Coin(50), Coin(5), Choose("14"), Cancel(), Coin(10), Delivered(True), Coin(50), Choose("14"), Cancel()):
    print(event, "->", *m.handle(event), "|", m.state.name)

rng, m = random.Random(3), Machine(count=400, tens=5)
thrown_in = returned = products = 0
start, seen = m.box[10] * 10, Counter()
for _ in range(5000):
    event = rng.choice([Coin(10), Coin(10), Coin(50), Coin(7), Choose("14"), Cancel(), Delivered(True), Delivered(False)])
    seen[m.state, type(event).__name__] += 1
    what, money = m.handle(event)
    thrown_in += event.value if isinstance(event, Coin) else 0
    returned += money
    products += what == "product"
    box = sum(c * n for c, n in m.box.items())
    assert start + thrown_in == box + m.amount() + returned           # no coin is lost
    assert m.count + products == 400                                  # no product is lost
print("5000 random events, sold:", products > 0, "| cells of the table visited:", len(seen), "of", 3 * 4)`, out: `Choose(code='14') -> refused 0 | IDLE
Coin(value=50) -> ok 0 | HAS_MONEY
Coin(value=5) -> returned 5 | HAS_MONEY
Choose(code='14') -> ok 0 | DISPENSING
Cancel() -> refused 0 | DISPENSING
Coin(value=10) -> returned 10 | DISPENSING
Delivered(ok=True) -> product 0 | IDLE
Coin(value=50) -> ok 0 | HAS_MONEY
Choose(code='14') -> refused 0 | HAS_MONEY
Cancel() -> returned 50 | IDLE
5000 random events, sold: True | cells of the table visited: 12 of 12
` }],
  quiz: [["What should you put on the board first?",["The class Machine with all attributes","A table of states and events","The coins"],1,"Each cell needs an answer. An empty one is an open question."],["60 cents change, in the box one 50 and three 20. What does “always the largest coin first” do?",["It gives 20 + 20 + 20","It gives 50 + 10","It fails, although it would be possible"],2,"After the 50 a 10 is missing. A search that goes back finds three 20s."],["When does the inserted money belong to the machine?",["When the product has fallen","When the coin is inserted","When the button is pressed"],0,"Until then it can still jam, and all the money must go back."]],
  cheat: ["First the table: states × events; not listed = refused.","Few states: check at the start of each method; as a table: `match (state, event)`; many with data: state classes.","In `match` only names with a dot are compared: `State.IDLE`.","Slot: price and count; four checks: code, stock, money, change.","Change with a limited supply: backtracking, not “always the largest”.","Change from the box plus the inserted coins.","Check → DISPENSING → fallen: book it; jammed: all coins back.","Test: money in = box + inserted + paid out, after random events."],
}),
/* == end py-lld-vending-machine == */
/* == py-lld-rate-limiter == */
'py-lld-rate-limiter': lesson({
  min: 36,
  learn: ["Compare four algorithms by what they let through","Build a token bucket without a timer","Give all of them one small interface","Use the limiter as a decorator, sync and async","Share one limit between many servers with Redis","Say how long to wait, and what happens when Redis fails"],
  met: ["Input", "Operation", "Result"],
  boxes: [["call","Caller","bolt","one key each"],["lim","Limiter","gear","yes, or wait n seconds"],["store","Store","db","memory or Redis"],["clock","Clock","clock","passed in"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "100 per minute", h: "What does a limiter decide?", 
      p: ["Your weather service allows each customer 100 requests per minute. One of them has a loop without a pause and sends 5,000. Without a limit the others wait too, or the database gives up. A limiter stands at the entrance and answers one question for each request: may this one come in now? It says yes, or it says “no, try again in 12 seconds”. In HTTP that is the status 429 with the header `Retry-After`.",
          "“Write a rate limiter library” is a popular task because it is small and still has everything: an algorithm to choose, a clean interface, time that must be testable, several threads, and the step from one process to many servers. Ask first: a limit per what, user, address or key? What happens with too many, refuse or wait? One process or several? Are short bursts allowed? The last question decides the algorithm, and most people forget it."],
      c: ["key","The answer is not only yes or no. A good limiter also says how long to wait."], on: ["call"], o: {"mem":{"l":"100 per minute","c":["5,000 requests from one customer","limiter: 100 per minute","4,900 times 429 with Retry-After"],"hl":[2]}},
      f: [["call","mem","good","limiter: 100 per minute"]], note: "decision = limiter.check(\"ann\")      # -> allowed, retry_after", m: ["5,000 requests from one customer","limiter: 100 per minute","4,900 times 429 with Retry-After"] },
    { tag: "CONCEPT", n: "Fixed window", h: "What is the simplest way?", 
      p: ["Count per minute. The key is the customer plus the number of the minute, `int(now // 60)`, the value is a counter. For each request: add one, and allow it if the counter is at most 100. When the next minute begins, there is a new key and the count begins at zero. Two numbers per customer, one addition per request. With Redis it is two commands. For many internal purposes this is quite enough.",
          "The weakness lies at the border between two windows. Somebody sends 100 requests at 11:59:59 and another 100 at 12:00:00. Both minutes are within the limit, but within two seconds 200 have come in, twice as many as planned. If the limit protects a database that can take just 100 per minute, that hurts. If it is only there to prevent abuse, it does not matter. Name this weakness on your own accord when you present the fixed window."],
      c: ["key","One counter per key and window. Cheap, but at the border twice the limit gets through."], on: ["lim"], o: {"mem":{"l":"Fixed window","c":["100 at 11:59:59, 100 at 12:00:00","two windows, each full","200 in two seconds"],"hl":[2]}},
      f: [["lim","mem","good","two windows, each full"]], note: "count[key, int(now // 60)] += 1", m: ["100 at 11:59:59, 100 at 12:00:00","two windows, each full","200 in two seconds"] },
    { tag: "CONCEPT", n: "Sliding log", h: "How does it become exact?", 
      p: ["Write down the time of each allowed request, per customer in a `deque`. With a new request first throw away on the left everything older than 60 seconds. If fewer than 100 are left, allow it and append the time. Now the window slides along: at any moment the last 60 seconds count, and there is no border at which one can cheat. And the waiting time is exact: the oldest entry plus 60 minus now.",
          "The price is memory: up to 100 numbers per customer in place of two. With a million customers that is a hundred million numbers. For “5 logins per 15 minutes” it is perfect, since five numbers are nothing and exactness matters there. For “10,000 per hour” take something else. A small question that shows care: do refused requests count as well? If you write them down too, somebody who never pauses never gets in again. Usually only allowed ones are counted."],
      c: ["key","A deque with the times of the last window. Exact, but one number for each request."], on: ["lim"], o: {"mem":{"l":"Sliding log","c":["5 logins in 15 minutes","deque with 5 times","exact, small enough"],"hl":[2]}},
      f: [["lim","mem","good","deque with 5 times"]], note: "while log and log[0] <= now - window: log.popleft()", m: ["5 logins in 15 minutes","deque with 5 times","exact, small enough"] },
    { tag: "CONCEPT", n: "Sliding counter", h: "Is there something in between?", 
      p: ["Yes, an estimate from two counters: that of the current minute and that of the minute before. At 12:00:15 a quarter of the new minute has passed, so three quarters of the old one still lie in the last 60 seconds. The estimate is `previous * 0.75 + current`. With 80 in the old minute and 30 in the new one that makes 60 + 30 = 90, so there is still room. Two numbers per customer, and the double load at the border disappears almost entirely.",
          "It is an estimate because it acts as if the requests of the old minute had been spread evenly. If they all came at the end, it is a little too generous, if at the beginning, a little too strict. For large limits this hardly matters, and so it is used by large services at the edge of their network. In an interview it is a strong answer to “the log needs too much memory”: you give up a little exactness and get constant memory."],
      c: ["key","Previous window times the share that still counts, plus the current one. Two numbers, nearly exact."], on: ["lim"], o: {"mem":{"l":"Sliding counter","c":["80 before, 30 now, a quarter of the minute gone","80 × 0.75 + 30","90 of 100"],"hl":[2]}},
      f: [["lim","mem","good","80 × 0.75 + 30"]], note: "estimate = previous * (1 - elapsed / window) + current", m: ["80 before, 30 now, a quarter of the minute gone","80 × 0.75 + 30","90 of 100"] },
    { tag: "SOLUTION", n: "Token bucket", h: "How do you allow short bursts?", 
      p: ["Think of a bucket with room for 10 tokens, into which 2 new ones fall per second. Each request takes one out. If the bucket is empty, it must wait. Whoever has been quiet for a while has a full bucket and may send 10 at once, after that 2 per second. So there are two numbers with a clear meaning: `rate`, the average in the long run, and `capacity`, the burst. This suits people and apps, which load much on opening and then hardly anything.",
          "Nobody has to drop tokens into it. The bucket remembers how many there were and when that was. With the next request it calculates what has been added since: `min(capacity, tokens + (now - last) * rate)`. No thread, no timer, two numbers per customer, just like the expired hold in the cinema. The waiting time is `(1 - tokens) / rate`. That makes the token bucket the usual choice for libraries, and it is the one to write out in full in the interview."],
      c: ["key","Refill by calculation: `min(capacity, tokens + elapsed * rate)`. Rate = average, capacity = burst."], on: ["lim"], o: {"mem":{"l":"Token bucket","c":["quiet for 5 s, 2 per second, room for 10","bucket is full","10 at once, then 2 per second"],"hl":[2]}},
      f: [["lim","mem","good","bucket is full"]], note: "tokens = min(capacity, tokens + (now - last) * rate)", m: ["quiet for 5 s, 2 per second, room for 10","bucket is full","10 at once, then 2 per second"] },
    { tag: "TRADE-OFF", n: "Which one when?", h: "How do you choose between the four?", 
      p: ["Look at three things: is a burst welcome, how exact must it be, how much memory is there. Fixed window: simplest, twice the limit at the border. Sliding log: exact, memory per request. Sliding counter: nearly exact, two numbers. Token bucket: bursts on purpose, two numbers. A relative of the last is the *leaky bucket*, which lets requests out at an even pace, one every half second. It is for the other side, when *you* are calling a service that cannot stand bursts.",
          "If somebody asks for one answer without more information, say: token bucket, because its two numbers can be explained, memory is constant and the waiting time falls out for free. Then name the case in which you would decide differently: logins, there the log. In the example program of this lesson all four get the same requests. You will see that they let different numbers through, and that none of them is “wrong”."],
      c: ["key","Without further information: token bucket. For few and important events: the log."], on: ["lim"], o: {"mem":{"l":"Which one when?","c":["5 logins per 15 min · 100 API calls per min · calling a weak service","what matters?","log · token bucket · leaky bucket"],"hl":[2]}},
      f: [["lim","mem","good","what matters?"]], note: "# memory: 2 numbers, n numbers, 2 numbers, 2 numbers", m: ["5 logins per 15 min · 100 API calls per min · calling a weak service","what matters?","log · token bucket · leaky bucket"],
      table: [["Algorithm","Memory per key","Burst","Weakness"],["fixed window","1 counter","at the border","twice the limit"],["sliding log","n times","up to the limit","memory"],["sliding counter","2 counters","up to the limit","an estimate"],["token bucket","2 numbers","capacity","two numbers to choose"]] },
    { tag: "CODE", n: "One interface", h: "What does the caller see?", 
      p: ["All four have the same method: `check(key) -> Decision`, and `Decision` is a small frozen dataclass with `allowed` and `retry_after`. A plain `bool` would be too little, because the web layer needs the waiting time for its header. An exception for each refusal would be too much, since being refused is a normal answer here. The decorator, on the other hand, may raise `RateLimited`, because a function that was not called has no result to return.",
          "Inside is a dict from key to state and a lock. Reading, calculating and writing belong together, otherwise two threads take the last token. One lock for all keys is enough, the calculation takes a microsecond. The clock comes from outside, `time.monotonic` by default: `time.time()` can jump backwards when the clock of the computer is set. And one more thing that is often forgotten: the dict grows with each new customer. Full buckets can be thrown away, because a new one is full as well."],
      c: ["key","`check(key) -> Decision(allowed, retry_after)`. Clock from outside, one lock, tidy up full buckets."], on: ["call"], o: {"mem":{"l":"One interface","c":["1 million customers, each came once","full buckets are thrown away","the dict stays small"],"hl":[2]}},
      f: [["call","mem","good","full buckets are thrown away"]], note: "class Limiter(Protocol): def check(self, key: str) -> Decision: ...", m: ["1 million customers, each came once","full buckets are thrown away","the dict stays small"] },
    { tag: "CODE", n: "As a decorator", h: "How do you put it on a function?", 
      p: ["`@limited(limiter, key=lambda user, *_: user)` is convenient: the function stays clean, the rule stands above it. The decorator has three layers, one for the parameters, one for the function, one for the call. `functools.wraps` keeps name and documentation. The `key` function takes the same arguments as the function itself and says whose limit counts. Without it all share one limit, which is right if the limit protects a service and wrong if it is per customer.",
          "The limiter is passed in and not created inside, so two functions can share one limit and a test can use a small one with a false clock. What happens when it is refused? Two kinds: raise `RateLimited(retry_after)`, for a server that has to answer at once, or wait and then call, for a script that is calling a foreign service. Do not hide this choice. A function that suddenly sleeps for 40 seconds is a nasty surprise in a web server."],
      c: ["key","Pass the limiter in, take the key from the arguments, and say clearly: raise or wait."], on: ["call"], o: {"mem":{"l":"As a decorator","c":["forecast(\"ann\") for the third time, limit 2","key = \"ann\"","RateLimited, retry_after 30"],"hl":[2]}},
      f: [["call","mem","good","key = \"ann\""]], note: "@limited(limiter, key=lambda user: user)", m: ["forecast(\"ann\") for the third time, limit 2","key = \"ann\"","RateLimited, retry_after 30"] },
    { tag: "CODE", n: "With async", h: "What changes with asyncio?", 
      p: ["Two things. First, a normal `with lock:` around the calculation is allowed as long as no `await` stands in it: the calculation is so short that nobody notices. In pure asyncio code without threads no lock is needed at all, because nobody can interrupt between two `await`s. Second, waiting must be `await asyncio.sleep(seconds)`, never `time.sleep`, or the whole event loop stands still, with all other customers in it.",
          "There is a trap in waiting: after the sleep the token may be gone, because others were waiting too. So a loop, `while not (d := limiter.check(key)).allowed: await asyncio.sleep(d.retry_after)`. If a hundred are waiting, all of them wake up for one token. It is better to *reserve*: the bucket may become negative, each one gets its own time and sleeps exactly once. That is fair as well, whoever comes first is served first. The example shows this with virtual time."],
      c: ["key","`await asyncio.sleep`, never `time.sleep`. Reserve a place in place of asking again and again."], on: ["lim"], o: {"mem":{"l":"With async","c":["five tasks, 2 per second","tokens become 0, −1, −2, …","each sleeps once, in order"],"hl":[2]}},
      f: [["lim","mem","good","tokens become 0, −1, −2, …"]], note: "self.tokens -= 1; wait = max(0, -self.tokens / self.rate)", m: ["five tasks, 2 per second","tokens become 0, −1, −2, …","each sleeps once, in order"] },
    { tag: "PROBLEM", n: "Ten servers", h: "Why is the limit suddenly 1,000?", 
      p: ["Each server has its own dict. The balancer distributes the requests over ten servers, each allows 100, so a customer gets up to 1,000 per minute. Dividing by ten does not work well, because the requests are not spread evenly and servers come and go. The state must be in one place that all can reach, and for this Redis is usual: fast, in memory, and entries expire by themselves.",
          "Now the old problem comes back in a new place. Read the tokens, calculate in Python, write back: between reading and writing another server does the same, and both take the last token. A lock over the network would be slow. The solution is to take the calculation to the data: a Lua script that Redis executes as one step, nobody gets in between. For the fixed window `INCR` is enough, one command that adds and answers with the new number at once, plus `EXPIRE` for tidying up."],
      c: ["warn","Read, calculate, write over the network: two servers take the same token. The calculation belongs in Redis, `INCR` or a Lua script."], bad: ["store"], o: {"mem":{"l":"Ten servers","c":["10 servers, each with its own dict","10 × 100","1,000 instead of 100"],"hl":[2]}},
      f: [["store","mem","bad","10 × 100"]], note: "count = redis.incr(f\"rl:{key}:{int(now // 60)}\")      # adds and answers in one step", m: ["10 servers, each with its own dict","10 × 100","1,000 instead of 100"] },
    { tag: "CASE", n: "Redis is gone", h: "Open or closed?", 
      p: ["Redis does not answer. Do you let all requests through (fail open) or none (fail closed)? With a limit that only guards against too much load, open: a protection must not itself be the reason for a failure. With logins or codes sent by SMS, closed, or at least a small limit in memory of each server, because there an attacker is waiting for just this moment. Say it aloud, it is a question about the business and not about Python. And give the call to Redis a short time limit, 50 milliseconds, or the limiter slows everything down.",
          "More changes that are asked for: several limits at once, 10 per second *and* 1,000 per hour. Then all must agree, and you may take tokens only if all have some, otherwise a refused request uses up the others. Costs: a large export takes 20 tokens, so `check(key, cost=20)`. Different customers: a function `limit_for(key)`. And tell the good ones in time: headers with the number that is left, so a client can slow down by itself."],
      c: ["key","Protection against load: open when Redis fails. Protection against attackers: closed, or a small limit in memory."], on: ["store"], o: {"mem":{"l":"Redis is gone","c":["10 per second and 1,000 per hour","ask both, take only if both agree","a refusal costs nothing"],"hl":[2]}},
      f: [["store","mem","good","ask both, take only if both agree"]], note: "except RedisError: return Decision(allowed=self.fail_open, retry_after=0)", m: ["10 per second and 1,000 per hour","ask both, take only if both agree","a refusal costs nothing"] },
    { tag: "INTERVIEW", n: "What is judged", h: "Which tests belong to it?", 
      p: ["Tests without a single `sleep`. The clock is a function that returns a variable, and the test turns it forward. Exactly the limit gets through, the next one does not. After `retry_after` seconds it does, and just before it does not. That last pair finds nearly all errors with `<` and `<=`. The border of the window: two bursts around it. Two keys do not disturb each other. After a long rest the bucket is full and not over-full, that is the `min`. Twenty threads, one bucket with 100 tokens, a clock that stands still: exactly 100 get through.",
          "What costs points: a thread that fills in tokens. `time.time()` deep inside. Only `True` and `False` with no waiting time. No word about several servers. What earns points is the order: choose an algorithm with a reason, write the interface, one algorithm completely, then threads, then Redis in two sentences with Lua or `INCR`. For 45 minutes that is a full plan, and it can be stopped at any point with something that works."],
      c: ["key","False clock, no sleep. Test exactly at `retry_after` and just before it."], on: ["clock"], o: {"mem":{"l":"What is judged","c":["retry_after = 0.5","at 0.49 no, at 0.5 yes","`<` or `<=` is right"],"hl":[2]}},
      f: [["clock","mem","good","at 0.49 no, at 0.5 yes"]], note: "now[0] += decision.retry_after; assert limiter.check(\"ann\").allowed", m: ["retry_after = 0.5","at 0.49 no, at 0.5 yes","`<` or `<=` is right"] },
    { tag: "RECAP", n: "The doorman", h: "What do you keep?", 
      p: ["A limiter answers with yes or with a waiting time. Fixed window: one counter, twice the limit at the border. Log: exact and hungry. Sliding counter: a good estimate from two numbers. Token bucket: rate and burst, refilled by calculation. All of them have the same method `check(key)`, a clock from outside and a lock around read, calculate, write. In a decorator you pass in the limiter and the key function. In asyncio you wait with `asyncio.sleep` and reserve a place.",
          "With several servers the state moves to Redis, together with the calculation. And you decide beforehand what happens if Redis fails. You have seen the idea behind the refill for the second time: nobody does anything on time, it is calculated when somebody asks. In the next lesson this trick is no longer enough. A task scheduler must really wake up at 07:00, even if nobody asks, and that needs a heap, a thread and a clock that one can wait for."],
      c: ["key","Refill by calculation, one interface, the state where all servers can see it."], on: ["lim"], o: {"mem":{"l":"The doorman","c":["may this one come in?","bucket, clock, key","yes, or “in 12 seconds”"],"hl":[2]}},
      f: [["lim","mem","good","bucket, clock, key"]], note: "limiter.check(key) → Decision(allowed, retry_after)", m: ["may this one come in?","bucket, clock, key","yes, or “in 12 seconds”"],
      table: [["Question","Answer"],["burst allowed?","token bucket"],["few, important events?","sliding log"],["who refills?","nobody, it is calculated"],["several servers?","`INCR` or a Lua script in Redis"],["Redis fails?","open for load, closed for logins"]] },
  ],
  code: { title: 'PYTHON', name: "limiters.py", src: `import functools
import math
import time
from collections import defaultdict, deque
from dataclasses import dataclass
from threading import Lock

@dataclass(frozen=True)
class Decision:
    allowed: bool
    retry_after: float = 0.0

class FixedWindow:
    def __init__(self, limit, window, clock=time.monotonic):
        self.limit, self.window, self.clock = limit, window, clock
        self._state, self._lock = {}, Lock()

    def check(self, key):
        now = self.clock()
        number = now // self.window
        with self._lock:
            old, count = self._state.get(key, (number, 0))
            if old != number:
                count = 0
            if count >= self.limit:
                return Decision(False, (number + 1) * self.window - now)
            self._state[key] = number, count + 1
            return Decision(True)

class SlidingLog:
    def __init__(self, limit, window, clock=time.monotonic):
        self.limit, self.window, self.clock = limit, window, clock
        self._state, self._lock = defaultdict(deque), Lock()

    def check(self, key):
        now = self.clock()
        with self._lock:
            log = self._state[key]
            while log and log[0] <= now - self.window:
                log.popleft()
            if len(log) >= self.limit:
                return Decision(False, log[0] + self.window - now)
            log.append(now)
            return Decision(True)

class SlidingCounter:
    def __init__(self, limit, window, clock=time.monotonic):
        self.limit, self.window, self.clock = limit, window, clock
        self._state, self._lock = {}, Lock()

    def check(self, key):
        now = self.clock()
        number, elapsed = divmod(now, self.window)
        with self._lock:
            old, before, count = self._state.get(key, (number, 0, 0))
            if old != number:
                before, count = (count if old == number - 1 else 0), 0
            estimate = before * (1 - elapsed / self.window) + count
            if estimate + 1 > self.limit:
                return Decision(False, self.window / self.limit)       # rough: one share of the window
            self._state[key] = number, before, count + 1
            return Decision(True)

class TokenBucket:
    def __init__(self, rate, capacity, clock=time.monotonic):
        self.rate, self.capacity, self.clock = rate, capacity, clock
        self._state, self._lock = {}, Lock()

    def check(self, key, cost=1):
        now = self.clock()
        with self._lock:
            tokens, last = self._state.get(key, (self.capacity, now))
            tokens = min(self.capacity, tokens + (now - last) * self.rate)   # refill by calculation
            allowed = tokens >= cost
            self._state[key] = (tokens - cost if allowed else tokens), now
            return Decision(allowed, 0.0 if allowed else (cost - tokens) / self.rate)

    def tidy(self):
        """A full bucket is the same as none."""
        now = self.clock()
        with self._lock:
            self._state = {k: (t, last) for k, (t, last) in self._state.items()
                           if t + (now - last) * self.rate < self.capacity}
            return len(self._state)

class RateLimited(Exception):
    def __init__(self, retry_after):
        super().__init__(f"try again in {math.ceil(retry_after)} s")
        self.retry_after = retry_after

def limited(limiter, key=lambda *args, **kwargs: "all"):
    def decorate(function):
        @functools.wraps(function)
        def call(*args, **kwargs):
            decision = limiter.check(key(*args, **kwargs))
            if not decision.allowed:
                raise RateLimited(decision.retry_after)
            return function(*args, **kwargs)
        return call
    return decorate

now = [0.0]
clock = lambda: now[0]
# 100 at second 59, 100 at second 60, then 5 per second for half a minute
times = [59.0] * 100 + [60.0] * 100 + [61 + i / 5 for i in range(150)]
for limiter in (FixedWindow(100, 60, clock), SlidingLog(100, 60, clock),
                SlidingCounter(100, 60, clock), TokenBucket(100 / 60, 100, clock)):
    got = []
    for t in times:
        now[0] = t
        got.append(limiter.check("ann").allowed)
    print(f"{type(limiter).__name__:15} at 59 s: {sum(got[:100]):3}  at 60 s: {sum(got[100:200]):3}  then: {sum(got[200:]):3}")

now[0] = 0.0
bucket = TokenBucket(rate=2, capacity=3, clock=clock)

@limited(bucket, key=lambda user, city: user)
def forecast(user, city):
    """The weather."""
    return f"{city}: sunny"

for user in ("ann", "ann", "ann", "ann", "ben"):
    try:
        print(user, forecast(user, "Rome"), end=" | ")
    except RateLimited as e:
        print(user, "429, Retry-After", e.retry_after, end=" | ")
print()
now[0] = 0.49
print("at 0.49:", bucket.check("ann").allowed, end=", ")
now[0] = 0.5
print("at 0.5:", bucket.check("ann").allowed, "|", forecast.__name__, "-", forecast.__doc__)
print("buckets kept:", bucket.tidy(), end=" ")
now[0] = 60.0
print("a minute later:", bucket.tidy())`, out: `FixedWindow     at 59 s: 100  at 60 s: 100  then:   0
SlidingLog      at 59 s: 100  at 60 s:   0  then:   0
SlidingCounter  at 59 s: 100  at 60 s:   0  then:  51
TokenBucket     at 59 s: 100  at 60 s:   1  then:  52
ann Rome: sunny | ann Rome: sunny | ann Rome: sunny | ann 429, Retry-After 0.5 | ben Rome: sunny | 
at 0.49: False, at 0.5: True | forecast - The weather.
buckets kept: 1 a minute later: 0
` },
  codes: [{ title: 'PYTHON', name: "async_and_shared.py", local: "needs its own event loop", src: `import asyncio

class AsyncBucket:
    """Waits in place of refusing. Each one reserves a place, so everybody sleeps once."""
    def __init__(self, rate, capacity, clock, sleep=asyncio.sleep):
        self.rate, self.capacity, self.clock, self.sleep = rate, capacity, clock, sleep
        self.tokens, self.last = float(capacity), clock()

    async def acquire(self):
        now = self.clock()                                   # no await until the token is taken: no lock
        self.tokens = min(self.capacity, self.tokens + (now - self.last) * self.rate) - 1
        self.last = now
        wait = max(0.0, -self.tokens / self.rate)
        if wait:
            await self.sleep(wait)
        return wait

async def waiting():
    bucket = AsyncBucket(rate=20, capacity=2, clock=lambda: 0.0)      # the clock stands still: easy to check
    order = []
    async def job(name):
        wait = await bucket.acquire()
        order.append((name, wait))
    await asyncio.gather(*(job(i) for i in range(6)))
    print("each waits once, in order:", order)

asyncio.run(waiting())

class FakeRedis:
    """A shared store. Each single command is one step, but between two commands others can get in."""
    def __init__(self):
        self.data = {}
    async def get(self, key):
        await asyncio.sleep(0)                               # the way over the network
        return self.data.get(key, 0)
    async def set(self, key, value):
        await asyncio.sleep(0)
        self.data[key] = value
    async def incr(self, key):
        await asyncio.sleep(0)
        self.data[key] = self.data.get(key, 0) + 1
        return self.data[key]

async def read_then_write(redis, key, limit):
    count = await redis.get(key)
    if count >= limit:
        return False
    await redis.set(key, count + 1)
    return True

async def one_command(redis, key, limit):
    return await redis.incr(key) <= limit

class Down(FakeRedis):
    async def incr(self, key):
        raise ConnectionError("no answer")

async def with_fallback(redis, key, limit, fail_open):
    try:
        return await one_command(redis, key, limit)
    except ConnectionError:
        return fail_open

async def shared():
    for check in (read_then_write, one_command):
        redis = FakeRedis()
        servers = [check(redis, "rl:ann:42", 5) for _ in range(20)]
        print(f"{check.__name__:15} limit 5, 20 requests at once, let in:", sum(await asyncio.gather(*servers)))
    print("own dict on each of 10 servers, limit 5:", sum(min(5, 50 // 10) for _ in range(10)), "of 50 let in")
    print("Redis gone: weather", await with_fallback(Down(), "w", 5, True), "| login", await with_fallback(Down(), "l", 5, False))

asyncio.run(shared())`, out: `each waits once, in order: [(0, 0.0), (1, 0.0), (2, 0.05), (3, 0.1), (4, 0.15), (5, 0.2)]
read_then_write limit 5, 20 requests at once, let in: 20
one_command     limit 5, 20 requests at once, let in: 5
own dict on each of 10 servers, limit 5: 50 of 50 let in
Redis gone: weather True | login False
` }, { title: 'PYTHON', name: "bucket.lua", norun: true, src: `-- The whole calculation runs inside Redis as one step.
-- KEYS[1] the bucket, ARGV: rate, capacity, cost
local t = redis.call('TIME')
local now = tonumber(t[1]) + tonumber(t[2]) / 1000000
local rate, capacity, cost = tonumber(ARGV[1]), tonumber(ARGV[2]), tonumber(ARGV[3])
local old = redis.call('HMGET', KEYS[1], 'tokens', 'last')
local tokens = tonumber(old[1]) or capacity
local last = tonumber(old[2]) or now
tokens = math.min(capacity, tokens + math.max(0, now - last) * rate)
local allowed = tokens >= cost
if allowed then tokens = tokens - cost end
redis.call('HSET', KEYS[1], 'tokens', tostring(tokens), 'last', tostring(now))
redis.call('EXPIRE', KEYS[1], math.ceil(capacity / rate) + 1)
return { allowed and 1 or 0, tostring(allowed and 0 or (cost - tokens) / rate) }` }],
  quiz: [["Limit 100 per minute with a fixed window. How many can get through within two seconds?",["100","200","As many as you like"],1,"100 at the end of one window and 100 at the beginning of the next."],["Who drops new tokens into a token bucket?",["A thread, once per second","Redis","Nobody: with each request it is calculated what has been added"],2,"min(capacity, tokens + elapsed * rate). No timer is needed."],["Ten servers share a limit in Redis: GET, calculate, SET. What is the problem?",["Two servers read the same value and both take the last token","Redis cannot store numbers","SET is too slow"],0,"The calculation must be one step: INCR or a Lua script."]],
  cheat: ["`check(key) -> Decision(allowed, retry_after)`; HTTP: 429 with `Retry-After`.","Fixed window: one counter; twice the limit at the border.","Sliding log: deque of times; exact, memory per request.","Sliding counter: `previous * (1 - elapsed/window) + current`.","Token bucket: `min(capacity, tokens + elapsed * rate)`; rate = average, capacity = burst.","Clock from outside (`time.monotonic`), a lock around read-calculate-write, throw away full buckets.","asyncio: `await asyncio.sleep`; reserve a place, so each one sleeps once.","Several servers: `INCR` + `EXPIRE` or a Lua script; decide between fail open and fail closed."],
}),
/* == end py-lld-rate-limiter == */
/* == py-lld-task-scheduler == */
'py-lld-task-scheduler': lesson({
  min: 38,
  learn: ["Keep the next due job on top with a heap","Sleep exactly as long as needed, and wake up early","Repeat jobs without drifting and without piling up","Calculate the next time of a cron line","Retry with growing pauses, and give up properly","Separate the clock thread from the workers"],
  met: ["Input", "Operation", "Result"],
  boxes: [["api","Your program","bolt","at, every, cancel"],["heap","Heap","layers","the next one on top"],["loop","Clock thread","clock","sleeps until it is due"],["pool","Workers","gear","run the jobs"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Every morning at seven", h: "What does a scheduler promise?", 
      p: ["A shop wants a report every morning at 07:00, a reminder one hour after an order, and every 30 seconds a look at the supplier’s stock. All of this is “do this later”, and `time.sleep` in a loop does not get you far with it: while it sleeps for one job it cannot see the others. A scheduler takes jobs with a time, sleeps until the next one is due, starts it, and sleeps again. It is what stands behind cron, Celery beat and APScheduler.",
          "The interviewer looks for three things here. Do you find the next job quickly, even with a hundred thousand of them? Does the scheduler wake up in time if, while it sleeps until 07:00, somebody adds a job for 06:15? And does one slow or broken job hold up all the others? Each of the three has a clear answer: a heap, a condition variable, a pool of workers. Ask beforehand whether jobs must survive a restart, since that changes a great deal."],
      c: ["key","Three questions: what is next, who wakes me earlier, and what does a slow job hold up?"], on: ["api"], o: {"mem":{"l":"Every morning at seven","c":["sleeping until 07:00, new job for 06:15","wake up, look again","sleep until 06:15"],"hl":[2]}},
      f: [["api","mem","good","wake up, look again"]], note: "scheduler.at(when, job); scheduler.every(30, job); scheduler.cancel(id)", m: ["sleeping until 07:00, new job for 06:15","wake up, look again","sleep until 06:15"] },
    { tag: "CONCEPT", n: "The next one on top", h: "Why a heap and not a sorted list?", 
      p: ["The scheduler has just one question, again and again: which job is due first? A heap answers it with `heap[0]` at once, and adding and removing cost about log n steps, 17 for a hundred thousand jobs. Sorting the list anew after each new job would be far more work, and searching through it for the smallest each time as well. `heapq` works on a normal list, so nothing needs to be installed.",
          "An entry is a tuple `(when, number, job)`. The number counts upwards and has two purposes. If two jobs are due at the same time, Python would go on comparing with the job, and functions cannot be compared: `TypeError`. And with the number, jobs of the same time run in the order in which they were added, which is what everybody expects. The times are seconds on a clock that never jumps, `time.monotonic()`, and only cron jobs need the clock on the wall."],
      c: ["key","Tuples `(when, number, job)` in `heapq`. The number prevents comparing jobs and keeps the order."], on: ["heap"], o: {"mem":{"l":"The next one on top","c":["two jobs at 07:00 without a number","Python compares the functions","TypeError"],"hl":[2]}},
      f: [["heap","mem","good","Python compares the functions"]], note: "heapq.heappush(heap, (when, next(numbers), job))", m: ["two jobs at 07:00 without a number","Python compares the functions","TypeError"] },
    { tag: "SOLUTION", n: "Cancelling", h: "How do you remove from the middle of a heap?", 
      p: ["The customer cancels the order, so the reminder has to go. It is somewhere in the middle of the heap. Searching for it costs n steps, and after removing it the heap has to be repaired. The usual way is not to remove it at all: mark the job as cancelled, and when it comes to the top, throw it away. This is called *lazy deletion*. Cancelling costs one step then, and the scheduler has one more `if`.",
          "The disadvantage: cancelled jobs remain in memory until their time comes. With reminders for next year, of which 90 % are cancelled, that adds up. Then count them, and if more than half of the heap is dead, build it anew: a list of the living ones and `heapify`, which takes n steps. The dict from id to job is needed in any case for `cancel(id)`. Take the job out of the dict when it is done, or that dict grows without end in place of the heap."],
      c: ["key","Cancel means mark. Throw it away when it reaches the top. Rebuild if half are dead."], on: ["heap"], o: {"mem":{"l":"Cancelling","c":["100,000 jobs, cancel one","set a mark","one step, the heap stays as it is"],"hl":[2]}},
      f: [["heap","mem","good","set a mark"]], note: "while heap and heap[0][2].cancelled: heapq.heappop(heap)", m: ["100,000 jobs, cancel one","set a mark","one step, the heap stays as it is"] },
    { tag: "SOLUTION", n: "Sleep and be woken", h: "How long does the clock thread sleep?", 
      p: ["Until the first job is due: `heap[0][0] - now`. If there is none, without an end. But not with `time.sleep`, because nobody can interrupt that. `Condition.wait(timeout)` does both, it sleeps at most so long, and wakes up at once when somebody calls `notify`. So `at()` puts the job into the heap under the lock and calls `notify`, and the clock thread wakes up, looks at the heap again and calculates a new time to sleep. The same call wakes it up for `stop()`.",
          "After waking up it may not assume anything. Perhaps the time is up, perhaps there is a new first job, perhaps it woke up for no reason, which is allowed. So a loop that begins each time from the top: throw away cancelled ones, look at the first one, due or not. This is the pattern from the concurrency module, wait in a loop with a condition. Whoever writes a loop with `sleep(0.1)` here has a scheduler that wakes up ten times a second for nothing, and is late nevertheless."],
      c: ["key","`condition.wait(timeout=until the next one)`, and `notify` with each new job. Then look anew."], on: ["loop"], o: {"mem":{"l":"Sleep and be woken","c":["wait(until 07:00)","at(06:15) calls notify","wait(until 06:15)"],"hl":[2]}},
      f: [["loop","mem","good","at(06:15) calls notify"]], note: "self._wake.wait(timeout=heap[0][0] - now if heap else None)", m: ["wait(until 07:00)","at(06:15) calls notify","wait(until 06:15)"] },
    { tag: "CONCEPT", n: "Every 30 seconds", h: "From when are 30 seconds counted?", 
      p: ["There are two meanings, and you must ask. *Fixed rate*: at 0, 30, 60, 90, whatever the job takes. The next time is the *planned* time plus 30. *Fixed delay*: 30 seconds of rest after the end of each run. The next time is the *end* plus 30. If you calculate the first one with “now plus 30”, a little is added each time, 20 milliseconds perhaps, and after a day the job runs a minute late. That is called drift, and it comes from the wrong starting point.",
          "The fixed rate has a trap of its own. If the job takes 45 seconds but should run every 30, runs pile up. And if the computer was asleep for an hour, 120 runs are due at once. Nobody wants that. The usual rule: at most one run of the same job at a time, and missed ones are combined into one. So skip ahead to the next planned time in the future: 0, 30, 60 are missed, now it is 70, so one run now and then at 90."],
      c: ["key","Rate: planned time + 30. Delay: end + 30. Combine missed runs, never two at the same time."], on: ["loop"], o: {"mem":{"l":"Every 30 seconds","c":["planned 0, 30, 60, the computer slept until 70","one run in place of three","next at 90"],"hl":[2]}},
      f: [["loop","mem","good","one run in place of three"]], note: "when += interval * max(1, math.ceil((now - when) / interval))", m: ["planned 0, 30, 60, the computer slept until 70","one run in place of three","next at 90"] },
    { tag: "CODE", n: "Cron lines", h: "When is “0 7 * * 1-5” next?", 
      p: ["Five fields: minute, hour, day, month, weekday. `*` means each, `1-5` a range, `*/15` every fifteenth, `8,12` a list. Turn each field into a set of numbers, `0 7 * * 1-5` becomes `{0}`, `{7}`, all, all, `{1,2,3,4,5}`. Then a time matches if each of its parts is in the set. And the next time? The simplest way: go forward minute by minute until it matches. A year has 525,600 minutes, that is less than a second, and most lines match within a day.",
          "Quicker is jumping: if the month does not match, go to the first of the next month, if the day does not match, to the next midnight, if the hour does not match, to the next full hour. Two traps for the discussion. In cron Sunday is 0 *and* 7, and in Python Monday is 0. And if both day and weekday are given, one of them is enough, not both. Also: what is 02:30 on the night when the clocks go forward? This time does not exist. Calculate in UTC or say what you do."],
      c: ["key","Each field becomes a set. Move forward until all match: next month, next day, next hour, next minute."], on: ["loop"], o: {"mem":{"l":"Cron lines","c":["Friday 07:01, line 0 7 * * 1-5","Saturday and Sunday do not match","Monday 07:00"],"hl":[2]}},
      f: [["loop","mem","good","Saturday and Sunday do not match"]], note: "ok = t.minute in minutes and t.hour in hours and day_ok(t)", m: ["Friday 07:01, line 0 7 * * 1-5","Saturday and Sunday do not match","Monday 07:00"] },
    { tag: "PROBLEM", n: "The slow job", h: "What does one job hold up?", 
      p: ["If the clock thread runs the jobs itself, a report of ten minutes blocks everything: the reminders of these ten minutes come too late, all of them. So the clock thread should only do one thing, watch the time and hand out. The jobs are run by workers, a `ThreadPoolExecutor` with, say, eight threads. The clock thread calls `submit` and is ready for the next one at once. In asyncio it is a task per job, and for heavy calculation it is processes.",
          "Now there is a new question: what if all eight are busy? The queue in front of them grows, and the jobs start late, but the clock is still right. Measure this: the time between “due” and “started” is the most important number of a scheduler. If it grows, there are too few workers or one kind of job takes them all. Then give slow jobs a pool of their own, so that a hundred reports do not keep a single reminder waiting."],
      c: ["warn","The clock thread must never run a job itself. It only watches the time and hands out."], bad: ["pool"], o: {"mem":{"l":"The slow job","c":["a report of 10 minutes in the clock thread","everything else waits","10 minutes late"],"hl":[2]}},
      f: [["pool","mem","bad","everything else waits"]], note: "pool.submit(self._run, job)      # back at once, the clock goes on", m: ["a report of 10 minutes in the clock thread","everything else waits","10 minutes late"] },
    { tag: "CODE", n: "Try again", h: "What happens if a job fails?", 
      p: ["A job raises an exception. In a thread nobody sees it, the pool puts it into the future, and if nobody asks for the result, it is gone. So `_run` catches it, records it and decides. Try again after a pause, and the pause grows: 1, 2, 4, 8 seconds, with an upper limit. A server that is just restarting is not helped if you knock every second. A bit of chance on top, *jitter*, prevents a thousand jobs that failed together from coming back together.",
          "The retry is nothing special: put the same job into the heap once more, with a later time and a higher number of attempts. The heap already does everything else. After, say, five attempts it is over. Then the job must not simply disappear: put it into a list of failed ones, that is called *dead letter*, and report it. And say one sentence about it: whoever repeats jobs may run one twice, so a job must be written so that twice does no harm. You know the word for this from the cinema: idempotent."],
      c: ["key","A retry is the same job again with a later time: base × 2ⁿ, a limit, some chance. After that the list of failed ones."], on: ["pool"], o: {"mem":{"l":"Try again","c":["attempt 3 fails","now + 4 s ± chance","back into the heap, attempts = 3"],"hl":[2]}},
      f: [["pool","mem","good","now + 4 s ± chance"]], note: "delay = min(cap, base * 2 ** (attempt - 1)) * random.uniform(0.5, 1.5)", m: ["attempt 3 fails","now + 4 s ± chance","back into the heap, attempts = 3"] },
    { tag: "PROBLEM", n: "Closing time", h: "What happens to jobs when you stop?", 
      p: ["A new version is to be installed, and the scheduler must stop. Three kinds of job are in it now: those that are running, those that are due and waiting for a worker, and those that are due later. For the running ones one waits, up to a limit, since half a report is worse than none. The waiting ones may still be done or given back. The later ones stay where they are, in the table, or are lost if there is only the heap. Decide this for each kind, and write it into the documentation of `stop()`.",
          "The order matters: first take nothing new, then wake up and end the clock thread, then let the workers finish. In the other order the clock thread hands jobs to a pool that is already closed, and that gives a `RuntimeError`. Daemon threads look like a quick way out, because the program simply ends. But they are cut off in the middle of a line, with a file half written. For a scheduler that is hardly ever right."],
      c: ["warn","Stop in this order: accept nothing new, wake and join the clock thread, let the workers finish."], bad: ["loop"], o: {"mem":{"l":"Closing time","c":["running · waiting · later","finish · finish or give back · keep in the table","no half-finished work"],"hl":[2]}},
      f: [["loop","mem","bad","finish · finish or give back · keep in the table"]], note: "self._thread.join(); self._pool.shutdown(wait=True)", m: ["running · waiting · later","finish · finish or give back · keep in the table","no half-finished work"] },
    { tag: "CASE", n: "After the restart", h: "Which jobs survive?", 
      p: ["The heap is in memory. If the program ends, all reminders are gone. For regular jobs from the configuration that does not matter, they are calculated anew at the start. For “one hour after the order” it matters. Then the jobs go into a table: id, when, name of the function, arguments as JSON, attempts, state. A function cannot be stored, only its name, so there is a dict from name to function. The heap becomes `SELECT … WHERE run_at <= now ORDER BY run_at LIMIT 10` with an index on `run_at`.",
          "And with that the next question is answered too: several schedulers side by side. Two of them see the same due job. As with the cinema seat, one `UPDATE` with a condition decides who gets it, or `SELECT … FOR UPDATE SKIP LOCKED` in PostgreSQL. The worker enters “mine until 07:05”, and if it dies, the job is free again after this time. So a job runs *at least* once. “Exactly once” does not exist here, and saying so is worth more than any promise."],
      c: ["key","To survive a restart: a table with an index on `run_at`. Several schedulers: claim with a lease. At least once."], on: ["heap"], o: {"mem":{"l":"After the restart","c":["worker dies in the middle","the lease runs out at 07:05","another one takes the job"],"hl":[2]}},
      f: [["heap","mem","good","the lease runs out at 07:05"]], note: "UPDATE job SET owner = ?, lease = ? WHERE id = ? AND (owner IS NULL OR lease < ?)", m: ["worker dies in the middle","the lease runs out at 07:05","another one takes the job"] },
    { tag: "TRADE-OFF", n: "Own or ready-made", h: "What does Python already have?", 
      p: ["In the standard library there is `sched`, a small scheduler with a heap: `enter(delay, priority, action)` and `run()`. It has no workers, and one job at a time runs in the calling thread. `threading.Timer` is one thread per job, good for a handful. In asyncio the event loop itself is a scheduler: `loop.call_later(30, f)`, and inside there is a heap of times, just like yours. For a program that already uses asyncio, a small task with a loop and `asyncio.sleep` is often enough.",
          "For more there are finished programs: APScheduler inside your process, with cron lines and storage in a database, Celery beat, which puts jobs into a queue for many workers, and cron or the timers of the platform, which start a whole program. In the interview you build it yourself, but one sentence at the end is good: “In a real project I would first check whether cron or a queue is enough.” Your own scheduler is one more thing that somebody has to look after at three in the morning."],
      c: ["key","Standard library: `sched`, `Timer`, `loop.call_later`. Real projects: cron, APScheduler, Celery beat."], on: ["api"], o: {"mem":{"l":"Own or ready-made","c":["one report per night","does it need a library?","cron and a script are enough"],"hl":[2]}},
      f: [["api","mem","good","does it need a library?"]], note: "loop.call_later(30, check_stock)      # the event loop has a heap inside", m: ["one report per night","does it need a library?","cron and a script are enough"] },
    { tag: "INTERVIEW", n: "What is judged", h: "How do you test a scheduler?", 
      p: ["Again without waiting. Separate the thinking from the sleeping: `run_due(now)` runs everything that is due and returns when the next one is due. This part has no thread and no clock, and nearly all tests go there: order, same time, cancelling, repeating without drift, missed runs, retry pauses. The thread around it has only five lines, and one test is enough for it: a job far away, then a near one, and the near one must run soon.",
          "Points are lost with one thread per job (`threading.Timer` for a hundred thousand jobs), with a loop that sleeps for a second each time, with jobs that run under the lock, so that `cancel` has to wait, and with exceptions that end the clock thread. The last one is the nastiest: one broken job, and from then on nothing runs any more, without a message. Say what happens at the end, too: `stop()` wakes the thread up, lets running jobs finish and joins."],
      c: ["key","`run_due(now)` without a thread can be tested. The thread around it only sleeps and calls it."], on: ["loop"], o: {"mem":{"l":"What is judged","c":["run_due(100)","runs all that are due up to 100","returns 130, the next time"],"hl":[2]}},
      f: [["loop","mem","good","runs all that are due up to 100"]], note: "assert s.run_due(100) == 130; assert log == [\"a\", \"b\"]", m: ["run_due(100)","runs all that are due up to 100","returns 130, the next time"] },
    { tag: "RECAP", n: "07:00:00", h: "What do you keep?", 
      p: ["A heap with `(when, number, job)` knows what is next. A condition variable sleeps until then and wakes up earlier when something new comes. Cancelling only marks. Repeating is calculated from the planned time, and missed runs are combined. Workers run the jobs, the clock thread never does. A failed job goes back into the heap with a growing pause, and in the end into the list of failed ones. For a restart there is a table, and then the promise is: at least once.",
          "Not everything that should happen later has a time, though. “When an order is paid, send the email, book the stock and inform the warehouse” has an event in place of a clock. Then nobody asks when, but who is interested. That is the next lesson: an event bus, where the one who reports something does not know who is listening. And there too you will meet the question what happens if one of the listeners fails."],
      c: ["key","Heap, condition, workers. Planned time as the base, growing pauses, at least once."], on: ["loop"], o: {"mem":{"l":"07:00:00","c":["when is something due?","heap[0]","sleep until then, or be woken"],"hl":[2]}},
      f: [["loop","mem","good","heap[0]"]], note: "pop → submit → (error?) push again later", m: ["when is something due?","heap[0]","sleep until then, or be woken"],
      table: [["Question","Answer"],["what is next?","`heap[0]`"],["something earlier comes in?","`notify` wakes the clock thread"],["cancel?","mark, throw away at the top"],["slow job?","workers, never in the clock thread"],["job fails?","same job, later time, a limit"],["restart?","table and lease, at least once"]] },
  ],
  code: { title: 'PYTHON', name: "scheduler.py", src: `import heapq
import math
from dataclasses import dataclass, field
from itertools import count
from typing import Callable

@dataclass
class Job:
    name: str
    run: Callable
    interval: float | None = None
    attempt: int = 1
    planned: float = 0.0
    cancelled: bool = field(default=False, repr=False)

class Scheduler:
    """Only the thinking: no thread, no clock. run_due(now) returns the time of the next job."""
    def __init__(self, base=1, cap=60, attempts=3):
        self._heap, self._numbers = [], count()
        self.base, self.cap, self.attempts = base, cap, attempts
        self.failed, self.log = [], []

    def _push(self, when, job):
        heapq.heappush(self._heap, (when, next(self._numbers), job))     # the number: no comparing of jobs
        return job

    def at(self, when, name, run):
        return self._push(when, Job(name, run, planned=when))

    def every(self, interval, name, run, start=0):
        return self._push(start, Job(name, run, interval, planned=start))

    def cancel(self, job):
        job.cancelled = True                                             # thrown away when it is on top

    def run_due(self, now):
        while self._heap:
            when, _, job = self._heap[0]
            if job.cancelled:
                heapq.heappop(self._heap)
            elif when > now:
                return when
            else:
                heapq.heappop(self._heap)
                self._run(job, now)
        return None

    def _run(self, job, now):
        try:
            job.run()
            self.log.append(f"{now}:{job.name}")
        except Exception as error:                                       # one broken job must not stop the others
            self.log.append(f"{now}:{job.name}!")
            if job.attempt < self.attempts:
                pause = min(self.cap, self.base * 2 ** (job.attempt - 1))
                job.attempt += 1
                self._push(now + pause, job)
                return
            self.failed.append((job.name, repr(error)))
        if job.interval is not None:
            missed = max(1, math.floor((now - job.planned) / job.interval) + 1)
            job.planned += missed * job.interval                         # from the planned time: no drift
            job.attempt = 1
            self._push(job.planned, job)

nothing = lambda: None
s = Scheduler()
s.at(70, "report", nothing)
s.at(10, "a", nothing)
s.at(10, "b", nothing)
reminder = s.at(40, "reminder", nothing)
s.cancel(reminder)
print("next at", s.run_due(0), "| then", s.run_due(10), "| log", s.log)
print("the end:", s.run_due(100), s.log)

s = Scheduler()
s.every(30, "stock", nothing)
for now in (0, 30.2, 60.1, 90.4):
    print("next", s.run_due(now), end=", ")
print("asleep until 310:", s.run_due(310), "|", len(s.log), "runs")

calls = []
def shaky():
    calls.append(1)
    if len(calls) < 3:
        raise ConnectionError("no answer")
def broken():
    raise ValueError("wrong address")
s = Scheduler()
s.at(0, "shaky", shaky)
s.at(0, "broken", broken)
now = 0
while now is not None:
    now = s.run_due(now)
print(s.log)
print("failed for good:", s.failed)`, out: `next at 10 | then 70 | log ['10:a', '10:b']
the end: None ['10:a', '10:b', '100:report']
next 30, next 60, next 90, next 120, asleep until 310: 330 | 5 runs
['0:shaky!', '0:broken!', '1:shaky!', '1:broken!', '3:shaky', '3:broken!']
failed for good: [('broken', "ValueError('wrong address')")]
` },
  codes: [{ title: 'PYTHON', name: "cron.py", src: `from datetime import datetime, timedelta

LIMITS = (0, 59), (0, 23), (1, 31), (1, 12), (0, 7)

def parse(line):
    fields = line.split()
    if len(fields) != 5:
        raise ValueError(f"5 fields expected: {line!r}")
    sets = []
    for text, (low, high) in zip(fields, LIMITS):
        numbers = set()
        for part in text.split(","):
            span, _, step = part.partition("/")
            if span == "*":
                a, b = low, high
            else:
                a, _, b = span.partition("-")
                a, b = int(a), int(b or (high if step else a))
            if not low <= a <= b <= high:
                raise ValueError(f"{part!r} is not within {low}-{high}")
            numbers.update(range(a, b + 1, int(step or 1)))
        sets.append(numbers)
    if 7 in sets[4]:
        sets[4].add(0)                                   # Sunday is 0 and 7
    return sets, fields[2] != "*" and fields[4] != "*"   # both given: one of them is enough

def next_time(line, after):
    (minutes, hours, days, months, weekdays), either = parse(line)
    t = after.replace(second=0, microsecond=0) + timedelta(minutes=1)
    for _ in range(10_000):
        day, weekday = t.day in days, t.isoweekday() % 7 in weekdays
        midnight = t.replace(hour=0, minute=0)
        if t.month not in months:
            t = (midnight.replace(day=1) + timedelta(days=32)).replace(day=1)
        elif not ((day or weekday) if either else (day and weekday)):
            t = midnight + timedelta(days=1)
        elif t.hour not in hours:
            t = t.replace(minute=0) + timedelta(hours=1)
        elif t.minute not in minutes:
            t += timedelta(minutes=1)
        else:
            return t
    raise ValueError(f"never: {line!r}")

friday = datetime(2026, 12, 25, 7, 1)
for line in ("0 7 * * 1-5", "*/15 * * * *", "30 8,18 * * *", "0 0 1 */3 *", "0 12 13 * 5", "0 0 29 2 *"):
    t = next_time(line, friday)
    print(f"{line:15} {t:%a %Y-%m-%d %H:%M}")
for wrong in ("0 0 31 2 *", "61 * * * *", "* * *"):
    try:
        next_time(wrong, friday)
    except ValueError as e:
        print("error:", e)`, out: `0 7 * * 1-5     Mon 2026-12-28 07:00
*/15 * * * *    Fri 2026-12-25 07:15
30 8,18 * * *   Fri 2026-12-25 08:30
0 0 1 */3 *     Fri 2027-01-01 00:00
0 12 13 * 5     Fri 2026-12-25 12:00
0 0 29 2 *      Tue 2028-02-29 00:00
error: never: '0 0 31 2 *'
error: '61' is not within 0-59
error: 5 fields expected: '* * *'
` }, { title: 'PYTHON', name: "clock_and_workers.py", local: "starts threads", src: `import heapq
import time
from concurrent.futures import ThreadPoolExecutor
from itertools import count
from threading import Condition, Event, Thread

class Clock:
    """The thread sleeps until the next job is due. Workers run it."""
    def __init__(self, workers=4):
        self._heap, self._numbers, self._wake = [], count(), Condition()
        self._pool, self._stopped = ThreadPoolExecutor(workers), False
        self.errors = []
        self._thread = Thread(target=self._loop)
        self._thread.start()

    def after(self, seconds, job, *args):
        with self._wake:
            heapq.heappush(self._heap, (time.monotonic() + seconds, next(self._numbers), job, args))
            self._wake.notify()                                  # perhaps this one is earlier

    def _loop(self):
        with self._wake:
            while not self._stopped:
                now = time.monotonic()
                if self._heap and self._heap[0][0] <= now:
                    _, _, job, args = heapq.heappop(self._heap)
                    self._pool.submit(self._run, job, args)      # hand out, never run it here
                else:
                    self._wake.wait(self._heap[0][0] - now if self._heap else None)

    def _run(self, job, args):
        try:
            job(*args)
        except Exception as e:
            self.errors.append(repr(e))

    def stop(self):
        with self._wake:
            self._stopped = True
            self._wake.notify()
        self._thread.join()
        self._pool.shutdown()                                    # running jobs may finish

clock, log, done = Clock(), [], Event()
start = time.monotonic()
clock.after(3600, log.append, "in an hour")                      # the thread now sleeps for an hour
clock.after(0.02, lambda: 1 / 0)                                 # a broken job
clock.after(0.03, lambda: (time.sleep(0.4), log.append("slow report")))
clock.after(0.06, log.append, "reminder")
clock.after(0.09, done.set)
print("woken early:", done.wait(5) and time.monotonic() - start < 5)
clock.stop()
print(log, clock.errors)`, out: `woken early: True
['reminder', 'slow report'] ["ZeroDivisionError('division by zero')"]
` }],
  quiz: [["Why does an entry in the heap contain a counting number between time and job?",["For statistics","With equal times Python would otherwise compare the jobs, and the order would be lost","heapq needs three values"],1,"Functions cannot be compared: TypeError. And the first one added should run first."],["The clock thread sleeps until 07:00. A job for 06:15 comes in. What wakes it up?",["notify on the condition it is waiting for","Nothing, it comes too late","A second thread that checks each second"],0,"That is why it uses Condition.wait(timeout) and not time.sleep."],["A job should run every 30 seconds without drifting. What is the next time?",["now + 30","end of the run + 30","planned time + 30"],2,"With “now” a small delay is added each time."]],
  cheat: ["Heap of `(when, number, job)`; the next one is `heap[0]`, push and pop take log n steps.","Cancel: mark it, throw it away at the top; rebuild with `heapify` when half are dead.","Clock thread: `condition.wait(timeout)`; `notify` with each new job and on stop.","Fixed rate: planned + interval; fixed delay: end + interval; combine missed runs.","cron: each field is a set; Sunday 0 and 7; day and weekday given: one is enough.","Workers run jobs, the clock thread never does; catch every exception.","Retry: `min(cap, base * 2**(n-1))` plus chance, back into the heap; in the end dead letter.","Restart: table with an index on `run_at`, claim with a lease; at least once → idempotent jobs."],
}),
/* == end py-lld-task-scheduler == */
/* == py-lld-event-bus == */
'py-lld-event-bus': lesson({
  min: 35,
  learn: ["Let parts of a program react without knowing each other","Choose topics: classes, names, patterns","Keep one broken listener from stopping the others","Unsubscribe without leaks and without skipping anybody","Publish to sync and async listeners","Send events only after the commit, with an outbox"],
  met: ["Input", "Operation", "Result"],
  boxes: [["pub","Publisher","bolt","says what happened"],["bus","Bus","layers","topic → listeners"],["sub","Listeners","gear","email, stock, statistics"],["out","Outbox","db","survives a crash"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "An order is paid", h: "Who has to know about it?", 
      p: ["An order is paid. Now the email has to go out, the stock has to be booked, the warehouse informed, the statistics counted. In the first version all of that stands in `pay()`, four calls below each other. Then come loyalty points, then a message to the sales team, and each time somebody changes the function that handles the money. When the email server is down, the payment fails, although the money has already been taken. The function knows too much.",
          "An event bus turns the direction around. `pay()` only says what has happened, `publish(OrderPaid(17, 2400))`, and does not know who is listening. Each part registers itself: `subscribe(OrderPaid, send_receipt)`. New wishes are new listeners, `pay()` stays as it is. In the interview this is “design a pub-sub library”. The first ten lines are quickly written. Points are made with the questions after them: errors, order, unsubscribing, async, and what happens in a crash."],
      c: ["key","The publisher says what happened. Who does something with it is not its business."], on: ["pub"], o: {"mem":{"l":"An order is paid","c":["loyalty points are added","one new listener","`pay()` stays as it is"],"hl":[2]}},
      f: [["pub","mem","good","one new listener"]], note: "bus.publish(OrderPaid(order_id=17, cents=2400))", m: ["loyalty points are added","one new listener","`pay()` stays as it is"] },
    { tag: "CONCEPT", n: "Event or command", h: "What is the event called?", 
      p: ["Events are in the past tense: `OrderPaid`, `UserRegistered`, `StockEmpty`. They are facts, nobody can refuse them, and there may be zero, one or ten listeners. A command is something else: `SendEmail` wants one thing from one receiver, and if nobody is there, that is an error. For commands you do not need a bus, you call the function. Whoever publishes `SendEmail` on a bus has only hidden a function call.",
          "As a type take a frozen dataclass. It cannot be changed, which matters here, since ten listeners get the same object, and if one of them changed it, the others would see something else. It contains what the listeners need, at least the id, better also the amount and the time. An event with nothing but an id forces each listener to ask the database again, and there the order may look different by then. An event with the whole order object couples everybody to its structure. Few facts, chosen on purpose, is the middle way."],
      c: ["key","Past tense and frozen. A fact with id and the few values that listeners need."], on: ["pub"], o: {"mem":{"l":"Event or command","c":["OrderPaid(17, 2400) · SendEmail(\"ann\")","a fact · a wish","bus · function call"],"hl":[2]}},
      f: [["pub","mem","good","a fact · a wish"]], note: "@dataclass(frozen=True) class OrderPaid: order_id: int; cents: int", m: ["OrderPaid(17, 2400) · SendEmail(\"ann\")","a fact · a wish","bus · function call"] },
    { tag: "CODE", n: "The smallest bus", h: "What is inside?", 
      p: ["A dict from topic to a list of functions. `subscribe` appends, `publish` goes through the list and calls each one with the event. That really is all, about ten lines with a `defaultdict(list)`. Written as a decorator, `@bus.on(OrderPaid)`, the registration stands right above the listener, which is pleasant to read. The decorator must return the function unchanged, so that it can still be called and tested directly.",
          "Three questions begin here. In which order are they called? In the order of registration, which is simple and predictable, but nobody should rely on it. If B needs the result of A, then they are not independent, and B should listen for an event of A. What does `publish` return? Nothing, or the number of listeners, but no results, because otherwise the publisher depends on them again. And when does it return? With this version, only when all are done. That will come up again."],
      c: ["key","`dict[topic, list[function]]`. The order is that of registration, but nobody should rely on it."], on: ["bus"], o: {"mem":{"l":"The smallest bus","c":["publish(OrderPaid)","listeners[OrderPaid] = [receipt, stock]","receipt(e), stock(e)"],"hl":[2]}},
      f: [["bus","mem","good","listeners[OrderPaid] = [receipt, stock]"]], note: "for listener in list(self._listeners[type(event)]): listener(event)", m: ["publish(OrderPaid)","listeners[OrderPaid] = [receipt, stock]","receipt(e), stock(e)"] },
    { tag: "TRADE-OFF", n: "Which topic?", h: "Class, name or pattern?", 
      p: ["With *classes* as topics, the type checker helps: `subscribe(OrderPaid, f)` can check that `f` takes an `OrderPaid`. Typing errors are noticed at once, since `OrderPayed` does not exist. With inheritance there is a gift: whoever listens to `OrderEvent` also gets `OrderPaid` and `OrderShipped`, you go through `type(event).__mro__`. For everything within one program this is the best choice.",
          "With *names* such as `\"order.paid\"` the sender and the receiver need not share any code. That is right when the events leave the program, for example to Redis, Kafka or a browser. Patterns belong to it: `\"order.*\"` for everything about orders. The price: a typing error is silent, `\"order.payed\"` has no listeners, and nobody reports it. A compromise: classes inside, and only at the edge a name for each class. Say which case you are designing for, before somebody asks."],
      c: ["key","In one program: classes, checked by the type checker, `__mro__` for groups. Between programs: names with patterns."], on: ["bus"], o: {"mem":{"l":"Which topic?","c":["subscribe(\"order.payed\")","no error, no event","the listener never runs"],"hl":[2]}},
      f: [["bus","mem","good","no error, no event"]], note: "for topic in type(event).__mro__: listeners += self._listeners.get(topic, ())", m: ["subscribe(\"order.payed\")","no error, no event","the listener never runs"] },
    { tag: "PROBLEM", n: "One of them fails", h: "What does one broken listener do to the others?", 
      p: ["In the simple loop: a lot. The first one, the email, raises `ConnectionError`. The loop ends, stock and warehouse never hear of it, and the exception flies up into `pay()`, which now looks as if the payment had failed. So exactly what the bus was meant to prevent. Whether stock is booked depends on the order of registration. That is why each call is in its own `try`, and all the others are served.",
          "But do not simply swallow the error. Three possibilities. Record it with the traceback and go on, the usual choice for side effects. Collect all of them and raise an `ExceptionGroup` at the end, good for tests and when the publisher wants to know. Or give them to an error function that is passed in, `on_error(event, listener, error)`, which decides itself. Catch only `Exception`, never `BaseException`, or `Ctrl+C` is lost in the bus. And whatever *must* succeed does not belong on this bus at all: that is a function call within the transaction."],
      c: ["warn","Each listener gets its own `try`. Report the error, serve the others. What must succeed is not a listener."], bad: ["sub"], o: {"mem":{"l":"One of them fails","c":["email fails, stock, warehouse","try around each one","two served, one error reported"],"hl":[2]}},
      f: [["sub","mem","bad","try around each one"]], note: "except Exception as e: self._on_error(event, listener, e)", m: ["email fails, stock, warehouse","try around each one","two served, one error reported"] },
    { tag: "SOLUTION", n: "Unsubscribing", h: "How does one get out again?", 
      p: ["`subscribe` returns a function that removes exactly this registration: `stop = bus.subscribe(OrderPaid, f)`, later `stop()`. That is more pleasant than `unsubscribe(topic, f)`, for which one has to keep both. And it works with a lambda, which you could never name again. Calling it twice should do no harm. For tests and short listening there is a context manager on top: `with bus.listening(OrderPaid, seen.append):`.",
          "Whoever does not unsubscribe has a leak. The bus lives as long as the program and holds the function, and a bound method holds its object. A window that was closed long ago stays in memory and still reacts to each event. Weak references solve that, with a trap: `weakref.ref(window.update)` is dead at once, because a bound method is created anew at each access. `weakref.WeakMethod` is made for this. In the interview say that you know it, and choose the simple `stop()`."],
      c: ["key","`subscribe` returns its own `stop()`. The bus holds the function, the bound method holds the object."], on: ["sub"], o: {"mem":{"l":"Unsubscribing","c":["a closed window is still registered","the bus holds window.update","it is never freed"],"hl":[2]}},
      f: [["sub","mem","good","the bus holds window.update"]], note: "stop = bus.subscribe(OrderPaid, window.update); ...; stop()", m: ["a closed window is still registered","the bus holds window.update","it is never freed"] },
    { tag: "PROBLEM", n: "Changes while calling", h: "What if a listener unsubscribes itself?", 
      p: ["“Tell me once” is a common wish: the listener runs and unsubscribes itself, in the middle of the loop. If you remove something from a list while going through it, everything after it moves up, and the next listener is skipped. No error, no message, only sometimes one is missing. The opposite is a listener that registers a new one for the same event, which could go on for ever. The remedy is small: go through a copy, `list(...)`, that is the state at the moment of `publish`.",
          "A second kind of nesting: a listener publishes an event itself. `OrderPaid` leads to `PointsAdded`, this leads to `LevelReached`. With direct calls the second event is finished before the third listener of the first one has even begun. So listeners see events in different orders. If that matters, put new events into a queue and process them one after the other, only the outermost `publish` empties it. This also ends the danger that A triggers B and B triggers A until the stack is full, though the endless loop remains."],
      c: ["warn","Go through a copy of the list. Nested events into a queue, so all see the same order."], bad: ["bus"], o: {"mem":{"l":"Changes while calling","c":["once() removes itself from [once, stock, mail]","stock moves to place 0","stock is skipped"],"hl":[2]}},
      f: [["bus","mem","bad","stock moves to place 0"]], note: "for listener in tuple(self._listeners[topic]): ...", m: ["once() removes itself from [once, stock, mail]","stock moves to place 0","stock is skipped"] },
    { tag: "CODE", n: "Async listeners", h: "How do you call `async def` functions?", 
      p: ["A bus for asyncio calls all listeners at the same time: `await asyncio.gather(*(l(event) for l in listeners), return_exceptions=True)`. Three listeners that each need a second are finished after one second. With `return_exceptions=True` one error does not disturb the others, the errors come back as values in the list, and you have to look at them, otherwise they are swallowed. `TaskGroup` would be wrong here, since it cancels all others at the first error.",
          "If there are normal functions too, call them and look at whether the result can be awaited: `inspect.isawaitable(result)`. A slow normal function blocks the event loop, for that there is `asyncio.to_thread`. And if the publisher should not wait at all, start tasks and keep them in a set, or the garbage collector may take them away in the middle of the work. But then nobody notices how many are open. A queue with a limit is better, and that is the next step."],
      c: ["key","`gather(..., return_exceptions=True)`, and look at the results. No `TaskGroup`, it cancels the others."], on: ["bus"], o: {"mem":{"l":"Async listeners","c":["three listeners, 1 s each, one fails","gather","after 1 s: two done, one error"],"hl":[2]}},
      f: [["bus","mem","good","gather"]], note: "results = await asyncio.gather(*calls, return_exceptions=True)", m: ["three listeners, 1 s each, one fails","gather","after 1 s: two done, one error"] },
    { tag: "TRADE-OFF", n: "At once or later", h: "Does the publisher wait?", 
      p: ["Direct calls: `publish` returns when all are done. Simple, easy to find errors, the traceback shows the whole way. In exchange the slowest listener decides how long the customer waits. With a queue: `publish` puts the event down and returns, a worker calls the listeners. The customer is served at once. In exchange there are new questions: how full may the queue get, what happens to events at the end of the program, and who sees the errors?",
          "A queue without a limit is a promise that memory never runs out. With a limit you must decide what happens when it is full: wait, throw away the oldest, or refuse. For statistics throwing away is fine, for bookings never. One queue per listener is better than one for all, because a slow one then only slows itself down. My recommendation: begin with direct calls, and give a queue only to those listeners that are slow. That can be decided listener by listener, without the publisher noticing anything."],
      c: ["key","Begin directly. Queue only for slow listeners, one each, with a limit and a rule for “full”."], on: ["bus"], o: {"mem":{"l":"At once or later","c":["receipt needs 2 s","queue for this listener","`pay()` returns at once"],"hl":[2]}},
      f: [["bus","mem","good","queue for this listener"]], note: "queue = asyncio.Queue(maxsize=1000)", m: ["receipt needs 2 s","queue for this listener","`pay()` returns at once"] },
    { tag: "PROBLEM", n: "Crash after paying", h: "What if the program ends between commit and publish?", 
      p: ["`db.commit()`, then `bus.publish(...)`. Between the two lines the power fails. The order is paid, nobody ever hears about it, no email, no parcel. The other way round, first `publish`, then `commit`, and the commit fails: the customer has a receipt for an order that does not exist. Two systems, database and bus, cannot be changed in one step. No order of the two lines solves this.",
          "The solution is called *outbox*. In the *same* transaction as the order write the event into a table `outbox`. Either both are there or neither. Then a small program reads the table, publishes and marks the row as sent. If it crashes between publishing and marking, it publishes again, so at least once, and listeners have to be able to cope with a double event: remember the id of the event. This is one of the most frequent follow-up questions, and whoever knows the word has an advantage."],
      c: ["warn","Never publish before the commit. What must not be lost goes into an outbox, in the same transaction."], bad: ["out"], o: {"mem":{"l":"Crash after paying","c":["commit, crash, publish missing","order and outbox row in one transaction","sent after the restart"],"hl":[2]}},
      f: [["out","mem","bad","order and outbox row in one transaction"]], note: "INSERT INTO outbox (id, topic, body, sent) VALUES (?, ?, ?, 0)", m: ["commit, crash, publish missing","order and outbox row in one transaction","sent after the restart"] },
    { tag: "CASE", n: "Leaving the program", h: "When is your own bus no longer enough?", 
      p: ["Your bus lives in one process. If the warehouse is a program of its own, the events need a messenger. Redis Pub/Sub is the simplest, and it forgets: whoever is not listening at this moment has missed it. A queue such as RabbitMQ or SQS keeps the message until somebody confirms it, each one goes to one worker. A log such as Kafka or Redis Streams keeps all events for days, each group of listeners remembers how far it has read and can also start again from the beginning.",
          "Then the same words turn up again: at least once, idempotent, dead letter, order only within one key. And there is something new, the events are now a contract. Other teams depend on the fields. Adding a field is allowed, renaming or removing one breaks others. So the event gets a version number or a schema. The interface of your bus can remain: inside, one listener passes the events on. This makes the step possible without changing a publisher."],
      c: ["key","Pub/Sub forgets, a queue keeps until confirmed, a log keeps everything. Events become a contract."], on: ["out"], o: {"mem":{"l":"Leaving the program","c":["the warehouse was off for an hour","Pub/Sub · queue · log","lost · waits · can be read later"],"hl":[2]}},
      f: [["out","mem","good","Pub/Sub · queue · log"]], note: "bus.subscribe(OrderPaid, lambda e: redis.xadd(\"orders\", asdict(e)))", m: ["the warehouse was off for an hour","Pub/Sub · queue · log","lost · waits · can be read later"] },
    { tag: "INTERVIEW", n: "What is judged", h: "What does a good answer look like?", 
      p: ["First the ten lines, quickly. Then, unasked, the sentence: “Now three things can go wrong”, a listener fails, a listener changes the list, a listener is slow. Show for each one the small change. Say what you do not promise: no order between listeners, no results, nothing after a crash without an outbox. Tests are pleasant, since a listener can be `seen.append`: one event, two listeners, one of them broken, and the other one has still seen it.",
          "And criticism of the pattern belongs to it. With a bus the way through the program is no longer visible: whoever reads `pay()` does not see that an email goes out. A search for `OrderPaid` must therefore find all listeners, one more reason for classes in place of names. Whoever builds everything out of events gets a program in which nobody knows what happens next. The rule: if exactly one place has to react and it has to succeed, call it. If several may react, publish."],
      c: ["key","One must react: function call. Several may react: event. Name the price, the flow becomes invisible."], on: ["sub"], o: {"mem":{"l":"What is judged","c":["book the stock (must) · statistics (may)","call · event","clear and extendable"],"hl":[2]}},
      f: [["sub","mem","good","call · event"]], note: "seen = []; bus.subscribe(OrderPaid, seen.append); assert seen == [event]", m: ["book the stock (must) · statistics (may)","call · event","clear and extendable"] },
    { tag: "RECAP", n: "It has happened", h: "What do you keep?", 
      p: ["An event is a fact in the past tense, frozen, with a few values. The bus is a dict from topic to listeners. Within a program classes are the topics. Each listener has its own `try`, errors are reported, the others are served. Go through a copy. `subscribe` returns `stop`. For async take `gather` with `return_exceptions`. Slow listeners get a queue with a limit. And what must not get lost stands in the outbox, in the same transaction as the change itself.",
          "You have now designed four building blocks that are in nearly every backend: limiter, scheduler, bus, and in the cinema the reservation. The last four lessons are different. They have no clocks and hardly any threads, but many rules and many kinds of thing. It begins with the best-known one: chess. Six pieces, each moves differently, and one question that turns the simple design upside down: is my own king in check after this move?"],
      c: ["key","Facts, a dict, a `try` for each, a copy, `stop()`, an outbox."], on: ["bus"], o: {"mem":{"l":"It has happened","c":["something has happened","publish(fact)","whoever is interested reacts"],"hl":[2]}},
      f: [["bus","mem","good","publish(fact)"]], note: "pay() → OrderPaid → receipt, stock, points", m: ["something has happened","publish(fact)","whoever is interested reacts"],
      table: [["Question","Answer"],["one listener fails?","report it, serve the others"],["one unsubscribes meanwhile?","go through a copy"],["one is slow?","its own queue with a limit"],["crash after the commit?","outbox"],["exactly one must react?","no event, a function call"]] },
  ],
  code: { title: 'PYTHON', name: "bus.py", src: `import traceback
from collections import defaultdict
from contextlib import contextmanager
from dataclasses import dataclass

@dataclass(frozen=True)
class OrderEvent:
    order_id: int

@dataclass(frozen=True)
class OrderPaid(OrderEvent):
    cents: int

@dataclass(frozen=True)
class OrderShipped(OrderEvent):
    pass

class Bus:
    def __init__(self, on_error=None):
        self._listeners = defaultdict(list)
        self._on_error = on_error or (lambda event, listener, error: traceback.print_exception(error))

    def subscribe(self, topic, listener):
        entry = [listener]                                  # its own object: the same function may come twice
        self._listeners[topic].append(entry)
        def stop():
            if entry in self._listeners[topic]:
                self._listeners[topic] = [e for e in self._listeners[topic] if e is not entry]
        return stop

    def on(self, topic):
        def register(function):
            self.subscribe(topic, function)
            return function                                 # unchanged: can still be called directly
        return register

    @contextmanager
    def listening(self, topic, listener):
        stop = self.subscribe(topic, listener)
        try:
            yield
        finally:
            stop()

    def publish(self, event):
        # a fixed list: nobody is skipped if somebody unsubscribes meanwhile
        found = [e for topic in type(event).__mro__ for e in self._listeners.get(topic, ())]
        for (listener,) in found:
            try:
                listener(event)
            except Exception as error:                      # one broken listener must not stop the others
                self._on_error(event, listener, error)
        return len(found)

errors = []
bus = Bus(on_error=lambda event, listener, error: errors.append(f"{listener.__name__}: {error!r}"))

@bus.on(OrderPaid)
def receipt(e):
    raise ConnectionError("mail server is down")

@bus.on(OrderPaid)
def stock(e):
    print("  stock booked for order", e.order_id)

@bus.on(OrderEvent)
def journal(e):
    print("  journal:", e)

for event in (OrderPaid(17, 2400), OrderShipped(17)):
    print(type(event).__name__)
    print("  listeners:", bus.publish(event))
print("errors:", errors)

def once(e):
    print("  once:", e.order_id)
    stop()
stop = bus.subscribe(OrderShipped, once)
bus.subscribe(OrderShipped, lambda e: print("  after it, not skipped"))
for i in (18, 19):
    print("shipped", i)
    bus.publish(OrderShipped(i))

seen = []
with bus.listening(OrderPaid, seen.append):
    bus.publish(OrderPaid(20, 100))
bus.publish(OrderPaid(21, 100))
print("seen while listening:", seen)`, out: `OrderPaid
  stock booked for order 17
  journal: OrderPaid(order_id=17, cents=2400)
  listeners: 3
OrderShipped
  journal: OrderShipped(order_id=17)
  listeners: 1
errors: ["receipt: ConnectionError('mail server is down')"]
shipped 18
  once: 18
  after it, not skipped
  journal: OrderShipped(order_id=18)
shipped 19
  after it, not skipped
  journal: OrderShipped(order_id=19)
  stock booked for order 20
  journal: OrderPaid(order_id=20, cents=100)
  stock booked for order 21
  journal: OrderPaid(order_id=21, cents=100)
seen while listening: [OrderPaid(order_id=20, cents=100)]
` },
  codes: [{ title: 'PYTHON', name: "async_and_outbox.py", local: "needs its own event loop", src: `import asyncio
import inspect
import json
import sqlite3

class AsyncBus:
    def __init__(self):
        self.listeners = {}

    def subscribe(self, topic, listener):
        self.listeners.setdefault(topic, []).append(listener)

    async def _call(self, listener, body):
        result = listener(body)
        return await result if inspect.isawaitable(result) else result

    async def publish(self, topic, body):
        found = tuple(self.listeners.get(topic, ()))
        results = await asyncio.gather(*(self._call(l, body) for l in found), return_exceptions=True)
        return [f"{l.__name__}: {r!r}" for l, r in zip(found, results) if isinstance(r, Exception)]

async def at_the_same_time():
    bus, log = AsyncBus(), []
    async def receipt(body):
        await asyncio.sleep(0.02)
        log.append("receipt")
    async def points(body):
        raise ValueError("no account")
    def statistics(body):                                    # a normal function is allowed too
        log.append("statistics")
    for listener in (receipt, points, statistics):
        bus.subscribe("order.paid", listener)
    print("errors:", await bus.publish("order.paid", {"id": 17}), "| done:", log)

asyncio.run(at_the_same_time())

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE orders (id INTEGER PRIMARY KEY, state TEXT);
CREATE TABLE outbox (id INTEGER PRIMARY KEY, topic TEXT, body TEXT, sent INT DEFAULT 0);
""")

def pay(order_id, fail=False):
    with db:                                                 # one transaction: both or neither
        db.execute("INSERT INTO orders VALUES (?, 'paid')", (order_id,))
        db.execute("INSERT INTO outbox (topic, body) VALUES (?, ?)", ("order.paid", json.dumps({"id": order_id})))
        if fail:
            raise RuntimeError("crash before the commit")

def relay(publish, crash_after=None):
    """Reads what has not been sent. Published first, marked afterwards: at least once."""
    for n, (id, topic, body) in enumerate(db.execute("SELECT id, topic, body FROM outbox WHERE sent = 0 ORDER BY id").fetchall(), 1):
        publish(id, topic, json.loads(body))
        if n == crash_after:
            return "crashed before marking"
        with db:
            db.execute("UPDATE outbox SET sent = 1 WHERE id = ?", (id,))
    return "all sent"

pay(1)
pay(2)
try:
    pay(3, fail=True)
except RuntimeError:
    pass
print("orders", [r[0] for r in db.execute("SELECT id FROM orders")], "outbox", [r[0] for r in db.execute("SELECT body FROM outbox")])

arrived, handled, mails = [], set(), []
def warehouse(event_id, topic, body):
    arrived.append(event_id)
    if event_id not in handled:                              # idempotent: the second time nothing happens
        handled.add(event_id)
        mails.append(body["id"])
print(relay(warehouse, crash_after=2), "->", relay(warehouse))
print("arrived", arrived, "| handled", mails)`, out: `errors: ["points: ValueError('no account')"] | done: ['statistics', 'receipt']
orders [1, 2] outbox ['{"id": 1}', '{"id": 2}']
crashed before marking -> all sent
arrived [1, 2, 2] | handled [1, 2]
` }],
  quiz: [["The first of three listeners raises an exception. What should happen?",["The other two still run, the error is reported","publish stops and pay() fails","The error is swallowed without a message"],0,"One try per listener, and an on_error or a log entry."],["A listener unsubscribes itself while the bus goes through the list. What happens without a copy?",["An endless loop","The next listener is skipped, without an error","RuntimeError"],1,"The rest of the list moves up. A list gives no warning, unlike a dict."],["Why is the event written into an outbox table?",["Tables are faster than a bus","So that nobody has to listen","The change and the event are then in one transaction: both or neither"],2,"A program then publishes the rows, at least once."]],
  cheat: ["Event = a fact in the past tense, frozen dataclass, id plus a few values; a wish is a function call.","Bus = `dict[topic, list[listener]]`; topic within a program: the class, groups through `type(e).__mro__`.","`try` around each listener, `except Exception`, report through `on_error`.","Go through a copy; nested events into a queue if the order matters.","`subscribe` returns `stop()`; otherwise the bus holds the object for ever (`WeakMethod`).","asyncio: `gather(*calls, return_exceptions=True)` and look at the results.","Slow listener: its own queue with a limit; decide what happens when it is full.","Outbox: event in the same transaction, sent afterwards, at least once → idempotent listeners."],
}),
/* == end py-lld-event-bus == */
/* == py-lld-chess == */
'py-lld-chess': lesson({
  min: 38,
  learn: ["Choose a board that makes the questions easy","Describe six pieces as data and not as six classes full of code","Separate possible moves from legal ones","Find out about check by trying and undoing","Undo any move, even castling, with one mechanism","Test the rules with counting numbers that are known"],
  met: ["Input", "Operation", "Result"],
  boxes: [["board","Board","layers","square → piece"],["piece","Pieces","gear","directions and reach"],["rules","Rules","check","legal, check, mate"],["hist","History","clock","undo, repetition"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "White to move", h: "What makes chess difficult to design?", 
      p: ["“Design a chess game for two people.” Everybody knows the rules, and that is exactly why the task is popular: nothing has to be explained, and still there is enough to go wrong. The first idea is nearly always inheritance, a base class `Piece`, six subclasses, each with `can_move(from, to)`. That is not bad, and you can go quite far with it. But then comes the sentence that turns the design upside down: a move is forbidden if one’s own king is in check afterwards.",
          "No piece can answer that by itself. A bishop does not know that behind it stands its king and in front of it an enemy rook. The question concerns the whole board *after* the move. So there are two levels: how does a piece move, and is this move allowed in this position? Limit the task first: two people at one board, all rules for moving, check, mate and undo. No computer opponent, no clock, no network. Ask whether castling and *en passant* are wanted at the start."],
      c: ["key","A piece knows how it moves. Whether the move is legal only the position after it can say."], on: ["board"], o: {"mem":{"l":"White to move","c":["bishop moves away, rook behind it sees the king","the bishop may move so","the move is illegal all the same"],"hl":[2]}},
      f: [["board","mem","good","the bishop may move so"]], note: "legal = [m for m in possible_moves if not in_check_after(m)]", m: ["bishop moves away, rook behind it sees the king","the bishop may move so","the move is illegal all the same"] },
    { tag: "TRADE-OFF", n: "The board", h: "List, dict or bits?", 
      p: ["Which questions are asked most often? “What stands on this square?”, “which pieces does White have?”, “what lies on this line?”. A nested list 8 × 8 answers the first at once, for the second one goes through 64 fields, mostly empty ones. A dict from square to piece answers both: `board.get(square)` and `board.items()`, at most 32 entries. An empty square is simply missing, and moving is `board[to] = board.pop(frm)`.",
          "A square is a pair `(row, column)` with numbers from 0 to 7. That can be added up, which is all you need for directions. The names such as `\"e4\"` belong to the edge, two small functions translate. Chess programs that calculate millions of positions use twelve 64-bit numbers, one per kind of piece, called bitboards. Mention it and leave it: here clarity counts, not speed. With a dict all legal moves of the starting position take about half a millisecond, and no human player notices that."],
      c: ["key","`dict[(row, column), piece]`. Empty means missing. Names such as `e4` only at the edge."], on: ["board"], o: {"mem":{"l":"The board","c":["what is on e4? · all white pieces · move","get · items · pop","three questions, one dict"],"hl":[2]}},
      f: [["board","mem","good","get · items · pop"]], note: "board[to] = board.pop(frm)", m: ["what is on e4? · all white pieces · move","get · items · pop","three questions, one dict"] },
    { tag: "CONCEPT", n: "Pieces as data", h: "Do you need six classes?", 
      p: ["Look at the difference between rook and bishop: only the directions. Queen: both together. The king has the directions of the queen, but goes only one step. The knight has eight jumps, one step each. So five of the six pieces are described by two facts: a list of directions, and whether they *slide* on until something is in the way. That is a table with five rows and one function that goes through it. Six classes with six loops would say the same thing six times.",
          "Only the pawn is special: forwards without capturing, two steps from the starting row, capturing diagonally, and at the end it becomes something else. It gets a function of its own. That is honest: the special thing stands out, the rest is a table. If the interviewer invents a new piece, “an archbishop, bishop and knight in one”, that is one more row for you. With this example you show that inheritance is one way to deal with differences, and data is often the shorter one."],
      c: ["key","Five pieces are a table: directions and “slides or not”. Only the pawn needs its own function."], on: ["piece"], o: {"mem":{"l":"Pieces as data","c":["rook, bishop, queen, king, knight","directions + slides","one function for five pieces"],"hl":[2]}},
      f: [["piece","mem","good","directions + slides"]], note: "\"R\": (STRAIGHT, True), \"B\": (DIAGONAL, True), \"N\": (JUMPS, False)", m: ["rook, bishop, queen, king, knight","directions + slides","one function for five pieces"] },
    { tag: "CODE", n: "Going along a line", h: "Where can a rook go?", 
      p: ["For each direction: take a step, check whether the square is still on the board, look at what stands there. Empty: possible, go on. A piece of the other colour: possible, it is captured, but stop. One’s own piece: not possible, stop. If the piece does not slide, stop after the first step in any case. These are eight lines, they are a generator, `yield`, since many questions need only the first result and not the whole list.",
          "What comes out are *possible* moves, chess programs say pseudo-legal. Keep the word in mind, it shows that you know the next step is still missing. And one trap: “which squares does a piece attack?” is not the same as “where can it go?”. For five pieces it is the same, not for the pawn: it attacks diagonally, even if nobody stands there, and goes straight ahead without attacking. Whoever mixes this up lets the king walk next to a pawn."],
      c: ["key","Empty: go on. Enemy: capture and stop. Own piece: stop. A pawn attacks other squares than it goes to."], on: ["piece"], o: {"mem":{"l":"Going along a line","c":["rook a1, own pawn a4, enemy knight d1","up: a2 a3 · right: b1 c1 d1×","five moves"],"hl":[2]}},
      f: [["piece","mem","good","up: a2 a3 · right: b1 c1 d1×"]], note: "while on_board(square): ...; if not slides: break", m: ["rook a1, own pawn a4, enemy knight d1","up: a2 a3 · right: b1 c1 d1×","five moves"] },
    { tag: "SOLUTION", n: "Is the king in check?", h: "How do you ask this cheaply?", 
      p: ["The obvious way: collect all moves of all enemy pieces and see whether one of them hits the king. That works, but goes through the whole position each time. The better way turns the question around: stand on the king’s square and look out. Go in the four straight directions until something is there: is it an enemy rook or queen? The same diagonally for bishop and queen. The eight jumps: an enemy knight? One step around: the enemy king? And the two squares from which a pawn could capture.",
          "This uses the same table of directions, in reverse, because the way from A to B is the same as from B to A, except for the pawn. So `attacked(square, by)` is one function, and it is needed in three places: for check, for the king’s own moves, and for castling, where the king may not cross an attacked square. Whoever writes this function as a general question about *any* square has done the difficult part of the game with it."],
      c: ["key","`attacked(square, by)`: look out from the square, in all directions. The same function for check, king moves, castling."], on: ["rules"], o: {"mem":{"l":"Is the king in check?","c":["king on e1, look up along the e-file","first piece: enemy rook on e8","check"],"hl":[2]}},
      f: [["rules","mem","good","first piece: enemy rook on e8"]], note: "def in_check(color): return attacked(king_of(color), other(color))", m: ["king on e1, look up along the e-file","first piece: enemy rook on e8","check"] },
    { tag: "SOLUTION", n: "Try and take back", h: "How does possible become legal?", 
      p: ["Make the move, ask whether your own king is attacked, take the move back. If yes, the move is not legal. This one rule covers everything that otherwise needs a long list of cases: the king may not walk into check, a pinned piece may not leave, in check one has to capture the attacker, put something in between, or run away. You write none of that down. It follows by itself, because only the *result* is judged.",
          "Mate and stalemate are then two lines. No legal move and in check: mate. No legal move and not in check: stalemate, a draw. Many forget the second one. For trying there are two ways: copy the board, which is simple and safe, or change and undo it, which is faster but must restore everything exactly. In the interview begin with the copy, `dict(board)` with 32 entries is cheap. For undo you need the second way anyway, and then the copy can go."],
      c: ["key","Make the move, is my king attacked?, undo. Pins, blocks and escapes follow by themselves."], on: ["rules"], o: {"mem":{"l":"Try and take back","c":["pinned knight moves away","the king is now attacked","not legal, without a rule for “pinned”"],"hl":[2]}},
      f: [["rules","mem","good","the king is now attacked"]], note: "over = not any(legal_moves()); mate = over and in_check(turn)", m: ["pinned knight moves away","the king is now attacked","not legal, without a rule for “pinned”"] },
    { tag: "CODE", n: "Undo", h: "What does a move have to remember?", 
      p: ["A simple move: from, to, who was captured. To undo it: put it back, set the captured piece up again. With the special moves this gets longer. Castling moves two pieces. *En passant* captures on a square to which nobody goes. When a pawn is promoted, a pawn has to come back and not a queen. If you write `undo` with a case for each, you have every rule twice, once forwards and once backwards, and the second one is never quite right.",
          "The better idea: a move is a list of *changes* `(square, before, after)`. Forwards: write `after` everywhere. Backwards: write `before` everywhere, in reverse order. Castling is four changes, en passant three, a promotion two. `undo` does not know any rule of chess and is always correct. That is the command pattern in its shortest form, and the same thing that databases do with their log. In addition the state is stored that cannot be seen on the board: who may still castle, which square is open for en passant."],
      c: ["key","A move = list of (square, before, after) plus the invisible state. Undo writes `before` back, without any chess rule."], on: ["hist"], o: {"mem":{"l":"Undo","c":["castling: e1 g1 h1 f1","4 changes","undo writes 4 times “before”"],"hl":[2]}},
      f: [["hist","mem","good","4 changes"]], note: "for square, before, _ in reversed(changes): put(square, before)", m: ["castling: e1 g1 h1 f1","4 changes","undo writes 4 times “before”"] },
    { tag: "CONCEPT", n: "What cannot be seen", h: "Is the board all there is?", 
      p: ["No. Two positions can look the same and be different. May White still castle? Only if king and rook have never moved. Is en passant possible? Only straight after the double step. How many moves since the last capture, for the 50-move rule? Has this position been there twice before? And who is to move? All of this together with the board is the *position*. Whoever stores only the board cannot load a game correctly.",
          "There is a text form for this that all chess programs understand, FEN: board, turn, castling rights, en passant square, two counters. It is a present for tests, since any position can be written down in one line. For the threefold repetition use a `Counter` with positions as keys, so the position has to be hashable: a tuple or this very text. The history of moves is kept as well, as a list. From it everything else can be calculated anew, just like the balances from the journal in the lesson on Splitwise."],
      c: ["key","Position = board + turn + castling rights + en passant square + counters. FEN is its text form."], on: ["hist"], o: {"mem":{"l":"What cannot be seen","c":["the king went to e2 and back to e1","the board looks the same","castling is no longer allowed"],"hl":[2]}},
      f: [["hist","mem","good","the board looks the same"]], note: "\"rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1\"", m: ["the king went to e2 and back to e1","the board looks the same","castling is no longer allowed"] },
    { tag: "PROBLEM", n: "Too many classes", h: "Where does the beautiful class tree break?", 
      p: ["A frequent solution: `Pawn`, `Rook`, … each with a position, a colour and `move()`. The board has a list 8 × 8 with these objects. Now the position of a piece is stored twice, in the object and in the list, and after an undo they do not agree. Copying the board needs `deepcopy`, because the objects are changeable. And the promotion wants to turn an object of the class `Pawn` into a `Queen`, which objects cannot do. Each of these can be repaired. Together they are a sign.",
          "A piece without a place and without changeable state solves all three: it is only colour and kind, two letters `\"wN\"` or a frozen dataclass. The place is the key in the dict. Promotion means writing a different value. A copy is `dict(board)`. The rule behind it: whatever belongs to the *relation* between two things, here piece and board, does not belong in one of them. As with the parking lot: the ticket knows the spot, not the car."],
      c: ["warn","A piece that knows its own square is a second truth. Piece = colour and kind, the place is the key."], bad: ["piece"], o: {"mem":{"l":"Too many classes","c":["piece.position and board[4][4]","undo changes only one","they contradict each other"],"hl":[2]}},
      f: [["piece","mem","bad","undo changes only one"]], note: "board = {(0, 4): \"wK\", (7, 4): \"bK\"}", m: ["piece.position and board[4][4]","undo changes only one","they contradict each other"] },
    { tag: "CASE", n: "“Now add …”", h: "What are the likely changes?", 
      p: ["A chess clock: a class of its own with two times, which is told “move made”. The game does not know it. Two players over the network: moves are sent as text, `e2e4`, and the server checks each one with the same rules, never trust the client. Spectators and notation: events, `MoveMade(...)`, exactly the bus from the last lesson. A computer opponent: a function `(position) -> move`, at first `random.choice(legal_moves())`, later a search. It uses `make` and `undo` and nothing else.",
          "Other games, draughts or a larger board: here you see what is general. Board, history, turns and undo remain, the table and the special moves change. Be careful with a “framework for all board games”, though. Nobody has asked for it, and with one example you cannot know what is common to all. Say: “With the second game I would pull out what both really share.” That is an answer that sounds of experience."],
      c: ["key","Clock, network, display and opponent are outside. They need only legal moves, make and undo."], on: ["hist"], o: {"mem":{"l":"“Now add …”","c":["a computer opponent","a function from position to move","the core stays as it is"],"hl":[2]}},
      f: [["hist","mem","good","a function from position to move"]], note: "def choose(game): return random.choice(list(game.legal()))", m: ["a computer opponent","a function from position to move","the core stays as it is"] },
    { tag: "CASE", n: "8,902 positions", h: "How do you test all these rules?", 
      p: ["With counting. From the starting position White has 20 moves. After each of them Black has 20, that is 400 positions. After three half moves there are 8,902, after four 197,281. These numbers have been known for decades, the procedure is called *perft*. Your program goes through all moves with `make` and `undo` and counts. If it gets 8,902, moving, capturing, check and undoing are very probably right. If a single rule is wrong, the number is wrong too. A test in one line, and hardly anybody in an interview knows it.",
          "Add single positions for what the count does not reach so early: the shortest mate in four half moves, a stalemate, a pinned piece, castling through check, en passant. With the FEN text each of them is one line. If the count is wrong, do not search in the code at once. Compare the numbers per first move with those of another program, make that move, and compare again. After three rounds you stand in the one position where a rule is missing."],
      c: ["key","perft: 20, 400, 8,902 positions. If the number is right, moves, captures, check and undo are right."], on: ["rules"], o: {"mem":{"l":"8,902 positions","c":["count all positions after 3 half moves","make, count, undo","8,902"],"hl":[2]}},
      f: [["rules","mem","good","make, count, undo"]], note: "assert [perft(game, n) for n in (1, 2, 3)] == [20, 400, 8902]", m: ["count all positions after 3 half moves","make, count, undo","8,902"] },
    { tag: "INTERVIEW", n: "What is judged", h: "What do you manage in 45 minutes?", 
      p: ["Not everything, and nobody expects that. A good order: first the board as a dict and the table of directions, then the possible moves of the five pieces, then `attacked`, then legal moves by trying. After about 25 minutes that is a game in which check works. Then the pawn, mate and undo. Castling and en passant come last, and if there is no time, say in one sentence that they are four and three changes, and that undo needs nothing new for them.",
          "What is judged is less the chess than the way there. Did you see early that check judges the result of a move? Is the special thing separated from the table? Is a truth stored only once? Can one play after half an hour? Points are lost with six classes before the first move, with a square inside the piece, with check as an afterthought, and with a long talk about the computer opponent. If you do not know a rule exactly, ask. That is allowed and looks better than a wrong assumption."],
      c: ["key","Order: board, table, attacked, legal by trying, pawn, undo. Special moves last, in one sentence if necessary."], on: ["board"], o: {"mem":{"l":"What is judged","c":["45 minutes","attacked and legal after 25","check works, castling is explained"],"hl":[2]}},
      f: [["board","mem","good","attacked and legal after 25"]], note: "# 5 min questions · 20 min moves and attacked · 10 min pawn, undo · rest: tests", m: ["45 minutes","attacked and legal after 25","check works, castling is explained"] },
    { tag: "RECAP", n: "Mate in one lesson", h: "What do you keep?", 
      p: ["The board is a dict from square to piece. A piece is colour and kind, without a place. Five pieces are a table of directions, the pawn has its own function. Possible moves come from the table, legal ones from trying: make, look whether your own king is attacked, undo. No legal move means mate or stalemate. A move is a list of changes, so undo needs no rules. What cannot be seen on the board belongs to the position as well. And perft counts whether it is all right.",
          "The pattern goes further than chess. Whenever a rule judges the *result* of a change, it is easier to try and look than to list all cases beforehand: a booking that must not overlap, a stock that must not go below zero, a transaction that breaks a rule at the end and is rolled back. Next comes a tree. In a file system a folder contains files and folders, and the folder should be used in the same way as a file, whenever that makes sense."],
      c: ["key","Data in place of classes, try in place of cases, changes in place of undo rules."], on: ["rules"], o: {"mem":{"l":"Mate in one lesson","c":["a rule about the result","try, check, take back","no list of special cases"],"hl":[2]}},
      f: [["rules","mem","good","try, check, take back"]], note: "make(move); ok = not in_check(me); undo()", m: ["a rule about the result","try, check, take back","no list of special cases"],
      table: [["Question","Answer"],["what is a piece?","colour and kind, no place"],["which moves are legal?","those after which my king is safe"],["how to undo castling?","write four “before” values back"],["mate or stalemate?","no legal move, in check or not"],["how to test?","perft: 20, 400, 8,902"]] },
  ],
  code: { title: 'PYTHON', name: "chess.py", src: `STRAIGHT = [(0, 1), (0, -1), (1, 0), (-1, 0)]
DIAGONAL = [(1, 1), (1, -1), (-1, 1), (-1, -1)]
JUMPS = [(1, 2), (2, 1), (-1, 2), (-2, 1), (1, -2), (2, -1), (-1, -2), (-2, -1)]
PIECES = {"R": (STRAIGHT, True), "B": (DIAGONAL, True), "Q": (STRAIGHT + DIAGONAL, True),
          "K": (STRAIGHT + DIAGONAL, False), "N": (JUMPS, False)}            # directions, slides?

def square(name):
    return int(name[1]) - 1, "abcdefgh".index(name[0])

def name(sq):
    return "abcdefgh"[sq[1]] + str(sq[0] + 1)

class Game:
    """Everything except castling and en passant (they are in the second program)."""
    def __init__(self, fen="rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w"):
        rows, self.turn = fen.split()[:2]
        self.board, self.history = {}, []
        for r, row in enumerate(rows.split("/")):
            c = 0
            for sign in row:
                if sign.isdigit():
                    c += int(sign)
                else:
                    self.board[7 - r, c] = ("w" if sign.isupper() else "b") + sign.upper()
                    c += 1

    def _look(self, frm, directions, slides):
        """The squares seen from here, up to and including the first piece."""
        for dr, dc in directions:
            r, c = frm[0] + dr, frm[1] + dc
            while 0 <= r < 8 and 0 <= c < 8:
                yield r, c
                if not slides or (r, c) in self.board:
                    break
                r, c = r + dr, c + dc

    def attacked(self, sq, by):
        for kind, (directions, slides) in PIECES.items():
            if any(self.board.get(s) == by + kind for s in self._look(sq, directions, slides)):
                return True
        back = -1 if by == "w" else 1                                        # where an attacking pawn stands
        return any(self.board.get((sq[0] + back, sq[1] + dc)) == by + "P" for dc in (-1, 1))

    def in_check(self, color):
        king = next(s for s, p in self.board.items() if p == color + "K")
        return self.attacked(king, "b" if color == "w" else "w")

    def possible(self):
        for frm, (color, kind) in list(self.board.items()):
            if color != self.turn:
                continue
            if kind != "P":
                for to in self._look(frm, *PIECES[kind]):
                    if self.board.get(to, "-")[0] != color:
                        yield frm, to
                continue
            step, start = (1, 1) if color == "w" else (-1, 6)
            one, two = (frm[0] + step, frm[1]), (frm[0] + 2 * step, frm[1])
            if one not in self.board:
                yield frm, one
                if frm[0] == start and two not in self.board:
                    yield frm, two
            for dc in (-1, 1):
                to = one[0], frm[1] + dc
                if self.board.get(to, color)[0] != color:
                    yield frm, to

    def make(self, frm, to):
        piece = self.board.pop(frm)
        self.history.append((frm, to, piece, self.board.get(to)))
        self.board[to] = piece[0] + "Q" if piece[1] == "P" and to[0] in (0, 7) else piece
        self.turn = "b" if self.turn == "w" else "w"

    def undo(self):
        frm, to, piece, captured = self.history.pop()
        self.board[frm] = piece
        if captured:
            self.board[to] = captured
        else:
            del self.board[to]
        self.turn = piece[0]

    def legal(self):
        me = self.turn
        for frm, to in list(self.possible()):
            self.make(frm, to)
            safe = not self.in_check(me)
            self.undo()
            if safe:
                yield frm, to

    def play(self, text):
        move = square(text[:2]), square(text[2:4])
        if move not in self.legal():
            raise ValueError(f"{text} is not a legal move")
        self.make(*move)

    def state(self):
        if any(self.legal()):
            return "check" if self.in_check(self.turn) else "goes on"
        return "mate" if self.in_check(self.turn) else "stalemate"

def perft(game, depth):
    if depth == 0:
        return 1
    total = 0
    for move in list(game.legal()):
        game.make(*move)
        total += perft(game, depth - 1)
        game.undo()
    return total

print("perft:", [perft(Game(), n) for n in (1, 2, 3)])
g = Game()
for move in "f2f3 e7e5 g2g4 d8h4".split():
    g.play(move)
print("after", len(g.history), "half moves:", g.state(), "| after undo:", (g.undo(), g.state())[1])
pinned = Game("4r2k/8/8/8/8/8/4N3/4K3 w")
print("pinned knight, possible:", sum(f == square("e2") for f, _ in pinned.possible()), "legal:", sum(f == square("e2") for f, _ in pinned.legal()))
print("stalemate:", Game("7k/5Q2/6K1/8/8/8/8/8 b").state(), "| mate:", Game("7k/6Q1/6K1/8/8/8/8/8 b").state())
try:
    Game().play("e2e5")
except ValueError as e:
    print(e)`, out: `perft: [20, 400, 8902]
after 4 half moves: mate | after undo: goes on
pinned knight, possible: 6 legal: 0
stalemate: stalemate | mate: mate
e2e5 is not a legal move
` },
  codes: [{ title: 'PYTHON', name: "changes.py", src: `class Board:
    """A move is a list of changes (square, before, after). Undo knows no rule of chess."""
    def __init__(self, pieces, castling="KQkq", en_passant=None):
        self.at, self.castling, self.en_passant, self.history = dict(pieces), castling, en_passant, []

    def _put(self, square, piece):
        if piece is None:
            self.at.pop(square, None)
        else:
            self.at[square] = piece

    def make(self, writes):
        changes = [(sq, self.at.get(sq), new) for sq, new in writes.items()]
        self.history.append((changes, self.castling, self.en_passant))       # also what cannot be seen
        for sq, _, new in changes:
            self._put(sq, new)
        for sq, right in {"e1": "KQ", "a1": "Q", "h1": "K", "e8": "kq", "a8": "q", "h8": "k"}.items():
            if sq in writes:
                self.castling = "".join(c for c in self.castling if c not in right)
        self.en_passant = None

    def undo(self):
        changes, self.castling, self.en_passant = self.history.pop()
        for sq, before, _ in reversed(changes):
            self._put(sq, before)

    # The rules only say which squares are written.
    def move(self, frm, to, becomes=None):
        self.make({frm: None, to: becomes or self.at[frm]})

    def double_step(self, frm, over, to):
        self.move(frm, to)
        self.en_passant = over

    def capture_en_passant(self, frm):
        to = self.en_passant
        self.make({frm: None, to: self.at[frm], to[0] + frm[1]: None})       # the captured pawn stands beside

    def castle_short(self, row, attacked=lambda sq: False):
        king, over, goal, rook = (c + row for c in "efgh")
        if ("K" if row == "1" else "k") not in self.castling:
            raise ValueError("king or rook has moved")
        if over in self.at or goal in self.at:
            raise ValueError("something is in between")
        if any(map(attacked, (king, over, goal))):
            raise ValueError("the king may not pass through check")
        self.make({king: None, goal: self.at[king], rook: None, over: self.at[rook]})

    def __str__(self):
        return " ".join(f"{p}{s}" for s, p in sorted(self.at.items())) + f" [{self.castling or '-'} {self.en_passant or '-'}]"

b = Board({"e1": "K", "h1": "R", "e5": "P", "d7": "p", "b7": "P", "a8": "r"}, castling="K")
start = str(b)
print("start:     ", start)
b.double_step("d7", "d6", "d5")
print("double:    ", b)
b.capture_en_passant("e5")
print("en passant:", b)
b.castle_short("1")
print("castled:   ", b)
b.move("b7", "a8", becomes="Q")
print("promoted:  ", b)
print("changes per move:", [len(changes) for changes, _, _ in b.history])
while b.history:
    b.undo()
print("all undone:", str(b) == start)

b.move("h1", "h2"); b.move("h2", "h1")
for board, attacked in ((b, lambda sq: False), (Board({"e1": "K", "h1": "R"}), {"f1"}.__contains__)):
    try:
        board.castle_short("1", attacked)
    except ValueError as e:
        print("not allowed:", e)`, out: `start:      ra8 Pb7 pd7 Ke1 Pe5 Rh1 [K -]
double:     ra8 Pb7 pd5 Ke1 Pe5 Rh1 [K d6]
en passant: ra8 Pb7 Pd6 Ke1 Rh1 [K -]
castled:    ra8 Pb7 Pd6 Rf1 Kg1 [- -]
promoted:   Qa8 Pd6 Rf1 Kg1 [- -]
changes per move: [2, 3, 4, 2]
all undone: True
not allowed: king or rook has moved
not allowed: the king may not pass through check
` }],
  quiz: [["Why can a piece not decide by itself whether its move is legal?",["It does not know its colour","The move is illegal if its own king is attacked afterwards, and that depends on the whole position","Pieces are frozen"],1,"So: make the move, look at the king, undo."],["No legal move, and the king is not attacked. What is that?",["Stalemate, a draw","Mate","An error in the program"],0,"Mate needs both: no legal move and check."],["How does one undo castling without a special case?",["That is not possible","With a class Castling","Each move is stored as a list of changes with the value before"],2,"Undo writes the old values back in reverse order."]],
  cheat: ["Board: `dict[(row, col), piece]`; piece = colour and kind, never with its own place.","Five pieces = table of directions + slides; the pawn gets its own function.","Slide: empty → go on, enemy → capture and stop, own piece → stop.","`attacked(square, by)`: look out from the square; for check, king moves and castling.","Legal = possible, make, own king not attacked, undo.","No legal move: check → mate, otherwise stalemate.","Move = `[(square, before, after)]` + castling rights + en passant square; undo writes `before`.","perft from the start: 20, 400, 8,902, 197,281."],
}),
/* == end py-lld-chess == */
/* == py-lld-file-system == */
'py-lld-file-system': lesson({
  min: 36,
  learn: ["Model files and folders as one tree","Treat a path as a list of names, with . and ..","Write one function that finds the place, and build all others on it","Move a folder without moving it into itself","Check permissions like Unix does, along the whole way","Add size, search, links and quotas without a rebuild"],
  met: ["Input", "Operation", "Result"],
  boxes: [["api","Commands","bolt","mkdir, write, ls, mv, rm"],["path","Path","search","a list of names"],["tree","Tree","layers","folders hold nodes"],["perm","Rights","lock","read, write, enter"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "mkdir -p", h: "What does a file system have to do?", 
      p: ["“Design a file system in memory.” The interviewer usually gives the commands at once: `mkdir(\"/a/b\")`, `write(\"/a/b/notes.txt\", \"…\")`, `read`, `ls`, then `mv` and `rm`. It feels like something known, since everybody uses folders every day. That is why the round is about the details nobody ever thinks about: what is `/a/../b`? What happens if `/a` is a file? May one move a folder into itself? What does `ls` of a file show?",
          "The questions at the beginning: Only one user or several with rights? Text or bytes? Does it have to be saved? Should `write` create missing folders? How large do the files get, may we keep everything as one string? We assume: text, in memory, missing folders are an error unless the caller asks for them. Rights come as a second step. Reply to each command either with a result or with one of Python’s own errors, `FileNotFoundError`, `IsADirectoryError`, they fit perfectly and everybody knows them."],
      c: ["key","Not the commands are difficult but their edges. Python’s own errors already have the right names."], on: ["api"], o: {"mem":{"l":"mkdir -p","c":["read(\"/a\") and /a is a folder","not None, not \"\"","IsADirectoryError"],"hl":[2]}},
      f: [["api","mem","good","not None, not \"\""]], note: "fs.mkdir(\"/home/ann\", parents=True); fs.write(\"/home/ann/todo.txt\", \"milk\")", m: ["read(\"/a\") and /a is a folder","not None, not \"\"","IsADirectoryError"] },
    { tag: "CONCEPT", n: "A tree of nodes", h: "How do you model a folder?", 
      p: ["There are two kinds of node. A `File` has content. A `Folder` has a dict from name to node, and such a node may again be a folder. That is the *composite* pattern: something that consists of parts of the same kind. Everything that makes sense for both has the same name in both, for example `size()`: for the file the length of the content, for the folder the sum of its children. Whoever calls `node.size()` need not know what it is.",
          "Where does the name stand? In the folder, as the key, not in the node. You already know the reason: the name belongs to the relation between folder and child. Then renaming is one step in the dict of the folder, and the same file can stand in two folders under different names, which Unix calls a hard link. Does a node need a reference to its parent? For the basic commands no, because one always comes from above. Leave it out as long as nobody needs it, since it is a second truth that `mv` would have to keep right."],
      c: ["key","File: content. Folder: `dict[name, node]`. The name stands in the folder, the parent nowhere."], on: ["tree"], o: {"mem":{"l":"A tree of nodes","c":["rename todo.txt to done.txt","children[\"done.txt\"] = children.pop(\"todo.txt\")","the file notices nothing"],"hl":[2]}},
      f: [["tree","mem","good","children[\"done.txt\"] = children.pop(\"todo.txt\")"]], note: "@dataclass class Folder: children: dict[str, \"File | Folder\"]", m: ["rename todo.txt to done.txt","children[\"done.txt\"] = children.pop(\"todo.txt\")","the file notices nothing"] },
    { tag: "CONCEPT", n: "Paths", h: "What is “/a//b/./../c”?", 
      p: ["A path is not a string but a list of names. Turn it into one at the entrance, once, and then work only with the list. Rules: split at `/`, throw away empty parts and `.`, and with `..` remove the last name, if there is one. In the root `..` stays in the root. So `/a//b/./../c` becomes `[\"a\", \"c\"]`, and `/` becomes the empty list. A path that does not begin with `/` is relative, then the current folder is put in front.",
          "One subtle point you may mention: with symbolic links this calculation on the text is wrong. If `/a/b` is a link to `/x/y`, then `/a/b/..` really is `/x` and not `/a`. Unix walks through the tree and goes up there. Without links both ways give the same result, so the simple one is right here, and `posixpath.normpath` does it for you. And what is a valid name? Not empty, no `/` in it, neither `.` nor `..`. Everything else is allowed, even spaces."],
      c: ["key","At the entrance the path becomes a list of names. Empty parts and `.` go, `..` removes one."], on: ["path"], o: {"mem":{"l":"Paths","c":["/a//b/./../c","a, b, then b removed, c","[\"a\", \"c\"]"],"hl":[2]}},
      f: [["path","mem","good","a, b, then b removed, c"]], note: "posixpath.normpath(\"/a//b/./../c\")      # '/a/c'", m: ["/a//b/./../c","a, b, then b removed, c","[\"a\", \"c\"]"] },
    { tag: "CODE", n: "One function finds the place", h: "How do you avoid writing the same loop ten times?", 
      p: ["Every command begins with the same walk: start at the root, take one name after the other, look in the dict, go down. On the way two errors are possible: the name does not exist, `FileNotFoundError`, or something is a file but the path goes on, `NotADirectoryError`. Write this loop *once*, as `_find(path)`. Then `read`, `ls`, `size` and `find` are nearly one-liners. Whoever writes the loop in each command has five slightly different versions after half an hour.",
          "Commands that change something do not need the node but the folder *above* it and the last name: `_place(path)` returns `(folder, name)`. With this `mkdir`, `write`, `rm` and `mv` are two or three lines each. It works even if the last name does not exist yet, and that is exactly the case when creating something. The root has no folder above it, so `rm(\"/\")` is caught in this one place and not in each command. These two helpers are the real design of this task."],
      c: ["key","`_find(path)` → node. `_place(path)` → (folder, name). All commands stand on these two."], on: ["path"], o: {"mem":{"l":"One function finds the place","c":["write(\"/a/b.txt\")","_place → folder a, name b.txt","folder.children[\"b.txt\"] = File(…)"],"hl":[2]}},
      f: [["path","mem","good","_place → folder a, name b.txt"]], note: "folder, name = self._place(path); folder.children[name] = File(text)", m: ["write(\"/a/b.txt\")","_place → folder a, name b.txt","folder.children[\"b.txt\"] = File(…)"] },
    { tag: "CODE", n: "Create, write, list", h: "Which edge cases do the simple commands have?", 
      p: ["`mkdir`: if the name exists already, `FileExistsError`. With `parents=True` missing folders in between are created, and an existing one is not an error, just like `mkdir -p`. `write`: if there is a folder with this name, `IsADirectoryError`. Otherwise replace the content, and with `append=True` add to it. Is the content kept as one string, or as a list of pieces? Appending to a string copies everything each time. For a log with many small lines a list is better, joined when reading.",
          "`ls`: for a folder the sorted names, for a file its own name, as in the shell. A dict keeps the order of insertion, so sort when reading. That costs n log n per call. If the folder is enormous and `ls` is asked all the time, one could keep a sorted list next to it, but do not begin with that. `read` returns the content, for a folder an error. For each command say what it returns. `None` for “not found” is a bad answer, because an empty file also exists."],
      c: ["key","Say for each command: what if it exists, what if not, what if it is the other kind?"], on: ["api"], o: {"mem":{"l":"Create, write, list","c":["ls of a file","its own name","[\"todo.txt\"]"],"hl":[2]}},
      f: [["api","mem","good","its own name"]], note: "return sorted(node.children) if isinstance(node, Folder) else [name]", m: ["ls of a file","its own name","[\"todo.txt\"]"] },
    { tag: "PROBLEM", n: "Moving", h: "How can a folder disappear with mv?", 
      p: ["Moving is wonderfully cheap in a tree: take the node out of the old dict, put it into the new one. A folder with a million files moves in one step, because only one entry changes. But `mv(\"/a\", \"/a/b\")`: take `/a` out of the root, put it into `/a/b`. Now `a` contains `b`, and `b` contains `a`, both cannot be reached from the root any more. No error, just gone, a ring that floats in memory. So check before changing anything: is the target inside the source?",
          "With paths as lists this is a comparison: `target[:len(source)] == source`. Not with strings and `startswith`, because `/ab` begins with `/a` and still lies elsewhere. Other questions when moving: the target is an existing folder, then the thing goes *into* it, `mv x /tmp` makes `/tmp/x`. The target is an existing file: overwrite or error? The source is the root: error. And the order: first find and check everything, then change two dicts."],
      c: ["warn","Never move a folder into itself. Compare lists of names, not strings with `startswith`."], bad: ["tree"], o: {"mem":{"l":"Moving","c":["mv /a /a/b","a hangs in b, b hangs in a","both cannot be reached any more"],"hl":[2]}},
      f: [["tree","mem","bad","a hangs in b, b hangs in a"]], note: "if target[:len(source)] == source: raise ValueError(\"into itself\")", m: ["mv /a /a/b","a hangs in b, b hangs in a","both cannot be reached any more"] },
    { tag: "CONCEPT", n: "Deleting", h: "What is different about rm?", 
      p: ["A file: `del folder.children[name]`, done. Python frees the memory when nobody holds the node any more. A folder: only if it is empty, or with `recursive=True`. This is not pettiness. A command that deletes a thousand files without asking has to be asked for in plain words. Because the folder is one entry, the recursive case is one `del` as well, and you do not need to go through the tree at all. Unless something has to be counted or closed for each file.",
          "With a hard link the picture becomes clearer still: the same `File` stands in two folders. `rm` removes one *name*, the content remains as long as another name exists. Unix therefore calls its function `unlink`. Undo comes up often too: do not delete, but move into a hidden folder `/.trash`, together with the old path. That is the cheap `mv` again, and restoring is `mv` back. So an extension is made of parts that already exist."],
      c: ["key","`rm` removes a name. The content goes when the last name is gone. A trash folder is just `mv`."], on: ["tree"], o: {"mem":{"l":"Deleting","c":["todo.txt in /a and /b, rm /a/todo.txt","one name less","/b/todo.txt is still there"],"hl":[2]}},
      f: [["tree","mem","good","one name less"]], note: "if node.children and not recursive: raise OSError(\"directory not empty\")", m: ["todo.txt in /a and /b, rm /a/todo.txt","one name less","/b/todo.txt is still there"] },
    { tag: "SOLUTION", n: "Rights", h: "Who may read what?", 
      p: ["Unix has three rights for three groups: read, write and execute, for the owner, for the group, for all others. Written as three digits, `750`: the owner 7 = 4 + 2 + 1, the group 5 = 4 + 1, others 0. For a file the meaning is clear. For a folder it is not, and that is a popular question: *read* means see the names, *write* means create and delete names in it, *execute* means go through it. So whether you may delete a file does not depend on the file but on its folder.",
          "In the design each node gets an owner and a mode, and there is one function `allowed(user, node, right)`. Where is it called? In `_find`, for each folder on the way: whoever may not enter `/home/ann` may not read `/home/ann/open.txt`, whatever the file itself allows. And in `_place`, write for the last folder. Because all commands stand on these two helpers, that is enough: two places and not ten. If you had written the loop in each command, you would forget one now, and that would be a security hole."],
      c: ["key","Right to enter for each folder on the way, right to write for the folder when creating and deleting."], on: ["perm"], o: {"mem":{"l":"Rights","c":["Ben reads /home/ann/open.txt (644), folder 700","may not go through /home/ann","PermissionError"],"hl":[2]}},
      f: [["perm","mem","good","may not go through /home/ann"]], note: "allowed = mode >> shift & right      # shift 6 owner, 3 group, 0 others", m: ["Ben reads /home/ann/open.txt (644), folder 700","may not go through /home/ann","PermissionError"] },
    { tag: "CODE", n: "Search and size", h: "How do you go through the whole tree?", 
      p: ["`find(\"*.txt\")` and `size(\"/home\")` need all nodes below a point. Write one generator, `walk(node, path)`, which yields each node with its path, and everything else goes through it: `sum`, `max`, filters, all in one line each. Recursion is natural here, `yield from walk(child, …)`. With very deep trees, about a thousand levels, Python reaches its limit, then a list as a stack does the same. Say it, but take the recursion.",
          "The size of a folder is calculated anew at each call, by going through everything below it. With a million files that takes a second. If it is asked all the time, each folder could store its sum, and each `write` would have to correct all folders up to the root. That is the usual exchange: reading quickly in return for writing more. It needs a way up, so either a parent reference or the list of folders passed on the way down, which `_find` has anyway. Begin without it."],
      c: ["key","One generator `walk`, and search, size and counting are one line each."], on: ["tree"], o: {"mem":{"l":"Search and size","c":["all .txt files over 1 KB","walk + filter","no second loop through the tree"],"hl":[2]}},
      f: [["tree","mem","good","walk + filter"]], note: "total = sum(len(n.text) for _, n in walk(root) if isinstance(n, File))", m: ["all .txt files over 1 KB","walk + filter","no second loop through the tree"] },
    { tag: "TRADE-OFF", n: "One dict of paths", h: "Do you need a tree at all?", 
      p: ["There is a much shorter solution: one dict from the full path to the content, `{\"/a/b.txt\": \"…\"}`. `read` and `write` are one step each and need no walk. Many begin like this, and for a task that only asks for `read` and `write` it is even the better answer. But then `ls(\"/a\")` comes: all paths have to be looked at, whether they begin with `/a/` and have no further slash. An empty folder does not exist at all, unless it gets an entry of its own.",
          "And `mv(\"/a\", \"/z\")` changes the key of every file below it, a million files, a million steps, and in the middle of it the state is half and half. Object stores such as S3 are built exactly like this, because keys can be spread over thousands of machines without looking at a tree. That is why “renaming a folder” there means copying and deleting everything. So ask which commands are frequent. With `ls`, `mv` and rights, the tree wins clearly."],
      c: ["key","Flat dict: quick to read, slow to list and move. The tree is the better choice as soon as folders matter."], on: ["tree"], o: {"mem":{"l":"One dict of paths","c":["1,000 files, mv /a /b","flat dict: 1,000 keys","tree: 1 entry"],"hl":[2]}},
      f: [["tree","mem","good","flat dict: 1,000 keys"]], note: "{p for p in files if p.startswith(\"/a/\") and \"/\" not in p[3:]}      # ls in the flat dict", m: ["1,000 files, mv /a /b","flat dict: 1,000 keys","tree: 1 entry"] },
    { tag: "CASE", n: "“Now add …”", h: "Which extensions come?", 
      p: ["Limits: a user may have at most 10 MB. Then `write` needs the difference between new and old *before* it changes anything, and a sum per owner. Versions: each file keeps a list of contents instead of one, `read(path, version=2)`. Watching: “tell me when something in /inbox changes” is the event bus with paths as topics. Several users at once: one lock around the whole tree is a good beginning. One lock per folder is quicker and leads straight into deadlocks with `mv`, which needs two of them.",
          "Symbolic links: a third kind of node that contains a path. `_find` then continues with this path, and needs a counter, because a link can point to itself. Unix gives up after 40. Saving: the tree as JSON, or better a journal of the commands that is replayed at the start, you know this from Splitwise. A cache for paths, `dict[path, node]`, looks tempting: finding in one step. But one `mv` makes a thousand entries wrong. So prefer to leave it."],
      c: ["key","Limit: check the difference first. Link: a third kind of node and a counter. One lock is enough to begin with."], on: ["api"], o: {"mem":{"l":"“Now add …”","c":["link a → b, link b → a","_find follows and follows","after 40 steps: OSError"],"hl":[2]}},
      f: [["api","mem","good","_find follows and follows"]], note: "if isinstance(node, Link): return self._find(node.target, hops + 1)", m: ["link a → b, link b → a","_find follows and follows","after 40 steps: OSError"] },
    { tag: "INTERVIEW", n: "What is judged", h: "What is different in a good solution?", 
      p: ["You can see it in the length of the commands. In a good solution `read`, `ls`, `mkdir`, `rm` have two to four lines each, because the walking and the errors stand in the helpers. In a weak one each has fifteen. Then the edges: root, trailing slash, `..` above the root, file in the middle of the path, moving into itself, an empty file that is not “missing”. Write them down as a list at the beginning and tick them off as tests.",
          "A mean comparison helps: Python has a real file system, and `pathlib` in a temporary folder is a model that knows all the answers. Let random commands run on both and compare the results and the kind of error. That finds in a second what you would not think of in an hour. Which error the system raises may differ between Windows and Linux, so compare only whether there was one. And run the comparison with a fixed seed, or you will never see the same mistake twice."],
      c: ["key","Short commands on two helpers. Test random commands against `pathlib` in a temporary folder."], on: ["path"], o: {"mem":{"l":"What is judged","c":["400 random commands","on your tree and on pathlib","both trees are equal at the end"],"hl":[2]}},
      f: [["path","mem","good","on your tree and on pathlib"]], note: "assert ours == theirs, command      # the same random commands on both", m: ["400 random commands","on your tree and on pathlib","both trees are equal at the end"] },
    { tag: "RECAP", n: "/home/ann", h: "What do you keep?", 
      p: ["Two kinds of node, the folder holds a dict from name to node. The name belongs to the folder. A path becomes a list of names at the entrance. Two helpers, one finds a node, one finds the folder above it, and all commands are short. Moving changes two entries and checks beforehand that the target is not inside the source. Rights are checked in the helpers, along the whole way. `walk` goes through everything, and search and size are one line.",
          "Such trees are everywhere: menus, categories in a shop, comments with replies, organisation charts, JSON itself. The questions remain the same, what is the way to a node, what happens when something is moved, is something calculated over the whole subtree. The next lesson is about money again: a shopping cart in which three discounts apply at the same time, and the order in which you calculate them decides how much the customer pays."],
      c: ["key","Composite tree, path as a list, two helpers, one `walk`."], on: ["tree"], o: {"mem":{"l":"/home/ann","c":["folder, category, comment, JSON","nodes with nodes inside","the same four tools"],"hl":[2]}},
      f: [["tree","mem","good","nodes with nodes inside"]], note: "_find(path) · _place(path) · walk(node)", m: ["folder, category, comment, JSON","nodes with nodes inside","the same four tools"],
      table: [["Question","Answer"],["where is the name?","key in the folder"],["`/a/../b`?","list of names, `..` removes one"],["mv into itself?","compare the lists before changing"],["delete a file: which right?","write on the folder"],["flat dict instead?","quick to find, expensive to move"]] },
  ],
  code: { title: 'PYTHON', name: "memory_fs.py", src: `import posixpath
from dataclasses import dataclass, field
from fnmatch import fnmatch

@dataclass
class File:
    text: str = ""
    owner: str = "root"
    mode: int = 0o644

@dataclass
class Folder:
    children: dict = field(default_factory=dict)
    owner: str = "root"
    mode: int = 0o755

READ, WRITE, ENTER = 4, 2, 1

class FileSystem:
    def __init__(self):
        self._root, self.user, self.cwd = Folder(mode=0o777), "root", "/"

    # --- the two helpers that everything stands on
    def _names(self, path):
        whole = posixpath.normpath(posixpath.join(self.cwd, path))
        return [name for name in whole.split("/") if name]

    def _check(self, node, right, path):
        shift = 6 if self.user == node.owner else 0                 # no groups here
        if self.user != "root" and not node.mode >> shift & right:
            raise PermissionError(path)

    def _find(self, names):
        node = self._root
        for i, name in enumerate(names):
            here = "/" + "/".join(names[:i])
            if not isinstance(node, Folder):
                raise NotADirectoryError(here)
            self._check(node, ENTER, here)                          # each folder on the way
            if name not in node.children:
                raise FileNotFoundError("/" + "/".join(names[:i + 1]))
            node = node.children[name]
        return node

    def _place(self, path, right=WRITE):
        names = self._names(path)
        if not names:
            raise PermissionError("not with the root")
        folder = self._find(names[:-1])
        if not isinstance(folder, Folder):
            raise NotADirectoryError("/" + "/".join(names[:-1]))
        self._check(folder, right, path)
        self._check(folder, ENTER, path)
        return folder, names[-1]

    # --- the commands are short
    def mkdir(self, path, parents=False):
        names = self._names(path)
        for i in range(1 if parents else len(names), len(names) + 1):
            part = "/" + "/".join(names[:i])
            if parents and names[:i] and self._exists(names[:i]):
                continue
            folder, name = self._place(part)
            if name in folder.children:
                raise FileExistsError(part)
            folder.children[name] = Folder(owner=self.user)

    def _exists(self, names):
        try:
            return self._find(names) is not None
        except FileNotFoundError:
            return False

    def write(self, path, text, append=False):
        names = self._names(path)
        if self._exists(names):
            node = self._find(names)
            if isinstance(node, Folder):
                raise IsADirectoryError(path)
            self._check(node, WRITE, path)
            node.text = node.text + text if append else text
        else:
            folder, name = self._place(path)
            folder.children[name] = File(text, self.user)

    def read(self, path):
        node = self._find(self._names(path))
        if isinstance(node, Folder):
            raise IsADirectoryError(path)
        self._check(node, READ, path)
        return node.text

    def ls(self, path="."):
        names = self._names(path)
        node = self._find(names)
        if isinstance(node, File):
            return [names[-1]]
        self._check(node, READ, path)
        return sorted(name + "/" * isinstance(child, Folder) for name, child in node.children.items())

    def rm(self, path, recursive=False):
        folder, name = self._place(path)
        node = self._find(self._names(path))
        if isinstance(node, Folder) and node.children and not recursive:
            raise OSError(f"directory not empty: {path}")
        del folder.children[name]

    def mv(self, source, target):
        old = self._names(source)
        from_folder, from_name = self._place(source)
        node = self._find(old)
        new = self._names(target)
        if self._exists(new) and isinstance(self._find(new), Folder):
            new = new + [from_name]                                 # into an existing folder
        if new[:len(old)] == old:
            raise ValueError(f"cannot move {source} into itself")
        to_folder, to_name = self._place("/" + "/".join(new))
        if to_name in to_folder.children:
            raise FileExistsError("/" + "/".join(new))
        to_folder.children[to_name] = from_folder.children.pop(from_name)   # one step, however large it is

    def chmod(self, path, mode):
        self._find(self._names(path)).mode = mode

    def walk(self, path="/"):
        names = self._names(path)
        todo = [("/" + "/".join(names), self._find(names))]
        while todo:
            here, node = todo.pop()
            yield here, node
            if isinstance(node, Folder):
                todo += [(posixpath.join(here, n), c) for n, c in sorted(node.children.items(), reverse=True)]

    def size(self, path="/"):
        return sum(len(n.text) for _, n in self.walk(path) if isinstance(n, File))

    def find(self, pattern, path="/"):
        return [p for p, n in self.walk(path) if isinstance(n, File) and fnmatch(posixpath.basename(p), pattern)]

fs = FileSystem()
def attempt(f, *args, **kwargs):
    try:
        return f(*args, **kwargs)
    except (OSError, ValueError) as e:
        return f"{type(e).__name__}: {e}"

fs.mkdir("/home/ann/work", parents=True)
fs.write("/home/ann/todo.txt", "milk")
fs.write("/home/ann/work/../todo.txt", ", tea", append=True)
fs.write("/home/ann/work/plan.txt", "sleep")
print(fs.ls("/home/ann"), fs.read("/home//ann/./todo.txt"), fs.size("/home"))
fs.cwd = "/home/ann"
print(fs.ls(), fs.ls("todo.txt"), fs.find("*.txt"))
for call in ((fs.read, "/home"), (fs.read, "todo.txt/x"), (fs.read, "none/x"), (fs.mkdir, "work"), (fs.rm, "work"), (fs.rm, "/"),
             (fs.mv, "/home", "/home/ann/work")):
    print(" ", call[0].__name__, *call[1:], "->", attempt(*call))
fs.mkdir("/home/annex")
fs.mv("/home/ann", "/home/annex")                                   # /home/annex begins with /home/ann, still allowed
print([p for p, _ in fs.walk("/home")])

fs = FileSystem()
fs.mkdir("/home")
fs.mkdir("/tmp"); fs.chmod("/tmp", 0o777)
fs.chmod("/home", 0o777)
fs.user = "ann"
fs.mkdir("/home/ann"); fs.write("/home/ann/open.txt", "for all")
fs.write("/tmp/note", "by Ann")
fs.chmod("/home/ann", 0o700)
fs.user = "ben"
print(attempt(fs.read, "/home/ann/open.txt"), "| the file itself is", oct(0o644))
print(attempt(fs.write, "/tmp/note", "x"), "| but rm:", attempt(fs.rm, "/tmp/note"), fs.ls("/tmp"))`, out: `['todo.txt', 'work/'] milk, tea 14
['todo.txt', 'work/'] ['todo.txt'] ['/home/ann/todo.txt', '/home/ann/work/plan.txt']
  read /home -> IsADirectoryError: /home
  read todo.txt/x -> NotADirectoryError: /home/ann/todo.txt
  read none/x -> FileNotFoundError: /home/ann/none
  mkdir work -> FileExistsError: /home/ann/work
  rm work -> OSError: directory not empty: work
  rm / -> PermissionError: not with the root
  mv /home /home/ann/work -> ValueError: cannot move /home into itself
['/home', '/home/annex', '/home/annex/ann', '/home/annex/ann/todo.txt', '/home/annex/ann/work', '/home/annex/ann/work/plan.txt']
PermissionError: /home/ann | the file itself is 0o644
PermissionError: /tmp/note | but rm: None []
` },
  codes: [{ title: 'PYTHON', name: "against_the_real_one.py", src: `import random
import tempfile
from pathlib import Path

class Tiny:
    """A tree of dicts: folder = dict, file = str. Checked against the real file system."""
    def __init__(self):
        self.root = {}

    def _find(self, names):
        node = self.root
        for name in names:
            if not isinstance(node, dict):
                raise NotADirectoryError
            node = node[name] if name in node else self._missing()
        return node

    def _missing(self):
        raise FileNotFoundError

    def _folder(self, names):
        folder = self._find(names[:-1])
        if not isinstance(folder, dict):
            raise NotADirectoryError
        return folder, names[-1]

    def mkdir(self, names):
        folder, name = self._folder(names)
        if name in folder:
            raise FileExistsError
        folder[name] = {}

    def write(self, names, text):
        folder, name = self._folder(names)
        if isinstance(folder.get(name), dict):
            raise IsADirectoryError
        folder[name] = text

    def rmdir(self, names):
        folder, name = self._folder(names)
        node = self._find(names)
        if not isinstance(node, dict):
            raise NotADirectoryError
        if node:
            raise OSError
        del folder[name]

    def tree(self, node=None, path=()):
        node = self.root if node is None else node
        for name, child in node.items():
            yield (*path, name), None if isinstance(child, dict) else child
            if isinstance(child, dict):
                yield from self.tree(child, (*path, name))

def outcome(f, *args):
    try:
        f(*args)
        return True
    except OSError:                                    # which error it is differs between systems
        return False

rng = random.Random(4)
with tempfile.TemporaryDirectory() as folder:
    root, tiny, done = Path(folder), Tiny(), {True: 0, False: 0}
    for step in range(400):
        names = [rng.choice("abc") for _ in range(rng.randint(1, 3))]
        real = root.joinpath(*names)
        command = rng.choice(["mkdir", "mkdir", "write", "rmdir"])
        if command == "write":
            text = str(step)
            ours, theirs = outcome(tiny.write, names, text), outcome(real.write_text, text)
        else:
            ours, theirs = outcome(getattr(tiny, command), names), outcome(getattr(real, command))
        assert ours == theirs, (step, command, names)
        done[ours] += 1
    real_tree = {p.relative_to(root).parts: None if p.is_dir() else p.read_text() for p in root.rglob("*")}
    print("the same tree at the end:", real_tree == dict(tiny.tree()), "| worked:", done[True], "refused:", done[False])

flat = {f"/a/{i}/x.txt": i for i in range(1000)}       # the alternative: one dict of full paths
moved = {("/b" + p[2:] if p.startswith("/a/") else p): v for p, v in flat.items()}
print("flat dict: entries touched by mv /a /b:", sum(p not in flat for p in moved), "| in the tree: 1")`, out: `the same tree at the end: True | worked: 43 refused: 357
flat dict: entries touched by mv /a /b: 1000 | in the tree: 1
` }],
  quiz: [["Where does the name of a file stand in a good design?",["In the file and in the folder","In the file","As a key in the dict of the folder"],2,"So renaming and moving are changes in folders, and one file may have two names."],["mv /a /a/b without a check. What happens?",["Both can no longer be reached from the root","An endless loop","Nothing"],0,"a hangs in b and b in a. So compare the lists of names first."],["Which right do you need to delete a file in Unix?",["Write on the file","Write and enter on its folder","Execute on the file"],1,"Deleting removes a name from the folder. The file itself is not asked."]],
  cheat: ["Composite: `File(text)`, `Folder(children: dict[name, node])`; name = key, no parent reference.","Path → list of names: drop empty and `.`, `..` removes one (`posixpath.normpath`).","Helpers: `_find(names)` → node, `_place(path)` → (folder, name); all commands stand on them.","Errors: `FileNotFoundError`, `NotADirectoryError`, `IsADirectoryError`, `FileExistsError`.","`mv`: check `target[:len(source)] == source` first, then change two dicts.","Rights: enter for each folder on the way; create and delete need write on the folder.","`walk` as a generator; size, search and counting on top of it.","Flat dict of paths: finding quick, `ls` and `mv` slow (like S3)."],
}),
/* == end py-lld-file-system == */
/* == py-lld-shopping-cart == */
'py-lld-shopping-cart': lesson({
  min: 36,
  learn: ["Keep prices out of the cart and calculate them when asked","Write each discount as a small rule of the same form","Decide the order, because it changes the price","Let some discounts exclude each other and find the best choice","Spread a discount over the items, to the cent","Handle refunds, coupons and price changes"],
  met: ["Input", "Operation", "Result"],
  boxes: [["cart","Cart","layers","product → quantity"],["rules","Rules","gear","who gets how much off"],["price","Price","chart","lines, discounts, total"],["order","Order","db","frozen at checkout"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Three discounts at once", h: "What makes a cart difficult?", 
      p: ["Two T-shirts at 20 euros, a book at 15. Today there are 10 % off clothing, 5 euros off from 50 euros, and the customer has a coupon for 20 %. What does it cost? The answer is not in the task. 10 % first and then 5 euros, or the other way round? Does the coupon count on top of the reduced clothing? With 51 euros after the first discount the limit of 50 is reached, with another order perhaps not. Each shop answers this differently, and that is the task.",
          "“Design a shopping cart with discounts” checks three things. Is money calculated properly, to the cent? Can the marketing department think up a new discount next week without somebody rewriting the function that calculates prices? And can the customer see *why* it costs this much? Ask at the beginning: which kinds of discount are there, may they be combined, in which order, and what happens when something is returned? For the last one you will be glad to have asked."],
      c: ["key","The order of the discounts changes the price. Ask who decides it, before writing code."], on: ["cart"], o: {"mem":{"l":"Three discounts at once","c":["55.00, minus 10 % clothing, minus 5.00, minus 20 %","another order","another price"],"hl":[2]}},
      f: [["cart","mem","good","another order"]], note: "price = calculate(cart, rules)      # lines, discounts with a reason, total", m: ["55.00, minus 10 % clothing, minus 5.00, minus 20 %","another order","another price"] },
    { tag: "CONCEPT", n: "What is in the cart", h: "Does a cart know prices?", 
      p: ["The cart is small: a dict from product number to quantity. `add`, `set_quantity`, `remove`. A quantity of zero removes the entry, a negative one is an error. The price is *not* in it. Prices belong to the catalogue, and between putting something in and paying, days may pass. If the cart stored the price, there would be two, and one of them old. So look the price up whenever the cart is displayed, and tell the customer if it has changed since the last time.",
          "At checkout it is exactly the other way round. The order must keep everything: name, price, discounts, taxes, as they were at this moment. If the shirt costs 25 tomorrow, yesterday’s invoice must still say 20. So there are two things, a *living* cart that only refers, and a *frozen* order that contains copies. Mixing them up is one of the most common errors in shops. In between stands a pure function that makes one out of the other: `calculate(cart, catalogue, rules)`."],
      c: ["key","The cart refers (product, quantity), the order copies (name, price, discount). In between a pure function."], on: ["cart"], o: {"mem":{"l":"What is in the cart","c":["the shirt costs 25 since yesterday","cart: 25 · old invoice: 20","both are right"],"hl":[2]}},
      f: [["cart","mem","good","cart: 25 · old invoice: 20"]], note: "cart = {\"shirt\": 2, \"book\": 1}", m: ["the shirt costs 25 since yesterday","cart: 25 · old invoice: 20","both are right"] },
    { tag: "CONCEPT", n: "Money", h: "Why not float, and what instead?", 
      p: ["`0.1 + 0.2` is not `0.3`, you know that. So calculate in whole cents, `int`, or with `Decimal`. In a shop cents are pleasant: exact, fast, no surprise in JSON. The moment that needs care is always the same, a percentage: 10 % of 19.99 is 199.9 cents. Somebody has to round, and it must be one place in the program, with one rule. The usual one in trade: from half a cent upwards. Python’s `round()` does something else, `round(0.5)` is 0 and `round(2.5)` is 2.",
          "With whole numbers rounding half up is `(cents * percent + 50) // 100`. Then the question of *where* to round: per piece, per line or on the total? Three shirts at 9.99 with 10 % off give different sums, depending on this. Neither is wrong, but the invoice must be able to explain it, and the tax office wants it to be always the same. Fix it once: round per line, for example. And in more than one currency an amount without its currency is only a number."],
      c: ["key","Whole cents, one function for rounding, one fixed place where rounding happens."], on: ["price"], o: {"mem":{"l":"Money","c":["10 % off 3 × 9.99","per piece: 3 × 1.00 · per line: 29.97","3.00 in both, but with 9.95: 3.00 and 2.99"],"hl":[2]}},
      f: [["price","mem","good","per piece: 3 × 1.00 · per line: 29.97"]], note: "def percent(cents, p): return (cents * p + 50) // 100", m: ["10 % off 3 × 9.99","per piece: 3 × 1.00 · per line: 29.97","3.00 in both, but with 9.95: 3.00 and 2.99"] },
    { tag: "SOLUTION", n: "A rule", h: "What do all discounts have in common?", 
      p: ["“10 % off clothing”, “3 for 2”, “5 euros off from 50”, “free shipping”: they look different. But each one looks at the cart and says for each line how much is taken off. That is the common form: a function `(lines, left) -> dict[line, cents]`. `lines` is what is in the cart, `left` is what the line still costs after the earlier discounts. An empty dict means “does not apply”. With this the calculation is a loop over a list of rules and knows none of them.",
          "The settings, percent, category, limit, are parameters of a function that builds the rule: `percent_off(10, category=\"clothing\")` returns the finished function, a closure. Or a frozen dataclass with `__call__`, if the rules come from a database and are to be displayed. You do not need a base class. New discount next week: one more function of eight lines, one more entry in the list. That is the sentence that this round is about, and you should be able to show it."],
      c: ["key","Rule = function `(lines, left) → {line: cents off}`. The calculation is a loop and knows no rule by name."], on: ["rules"], o: {"mem":{"l":"A rule","c":["3 for 2 on socks","{\"socks\": 499}","the loop takes it off"],"hl":[2]}},
      f: [["rules","mem","good","{\"socks\": 499}"]], note: "rules = [percent_off(10, \"clothing\"), three_for_two(\"socks\"), amount_off(500, minimum=5000)]", m: ["3 for 2 on socks","{\"socks\": 499}","the loop takes it off"] },
    { tag: "PROBLEM", n: "The order", h: "Why is 10 % and then 5 € not the same?", 
      p: ["100 euros. First 10 %, then 5 euros off: 90, then 85. First 5 euros, then 10 %: 95, then 85.50. A difference of 50 cents, and with a limit it becomes larger: “5 off from 100” applies in the second order and no longer in the first. Two percentages one after the other are also not added up, 10 % and 20 % make 28 % and not 30 %, because the second is calculated from what is left. Customers do the sum themselves, and write emails.",
          "So the order must not depend on how the rules happen to stand in a list or come out of the database. Usual are fixed stages: first discounts on single products, then on groups such as “3 for 2”, then on the whole cart, then shipping. Within a stage a number, the priority, decides. And say from what a limit is calculated, from the price before or after the earlier discounts. Write this down as a sentence, have it confirmed, and then turn it into a test."],
      c: ["warn","The order is a business rule. Fixed stages: product → group → cart → shipping, never the accident of a list."], bad: ["rules"], o: {"mem":{"l":"The order","c":["100.00: 10 % then 5.00 · 5.00 then 10 %","85.00 · 85.50","the same discounts, two prices"],"hl":[2]}},
      f: [["rules","mem","bad","85.00 · 85.50"]], note: "for rule in sorted(rules, key=lambda r: (r.stage, r.priority)): ...", m: ["100.00: 10 % then 5.00 · 5.00 then 10 %","85.00 · 85.50","the same discounts, two prices"] },
    { tag: "CODE", n: "The calculation", h: "What does the loop look like?", 
      p: ["Start with what each line costs, `left = {line: price * quantity}`. For each rule in its order: call it, get amounts, cut each one off at what is left, so nothing becomes negative, take it off, and note a `Discount(rule, line, cents)`. At the end the total is the sum of `left`. The result contains lines, discounts and total, and can be printed as an invoice: every cent has a name.",
          "Three properties follow from the form, and they are your tests. The total is never negative. Sum of the lines minus sum of the discounts is the total, exactly. And the same input gives the same result, since the function changes nothing and asks no clock; if a rule depends on the date, the date is passed in. The cutting off belongs into the loop and not into each rule: one forgetful rule must not be able to pay the customer money. That is the same thought as in the file system, one place that all go through."],
      c: ["key","The loop cuts off at what is left and notes each discount with its reason. Sum of lines − discounts = total."], on: ["price"], o: {"mem":{"l":"The calculation","c":["rule wants 600 off a line of 500","min(600, 500)","0 left, never negative"],"hl":[2]}},
      f: [["price","mem","good","min(600, 500)"]], note: "off = min(off, left[line]); left[line] -= off; discounts.append(...)", m: ["rule wants 600 off a line of 500","min(600, 500)","0 left, never negative"] },
    { tag: "PROBLEM", n: "Not together", h: "What if discounts exclude each other?", 
      p: ["“Cannot be combined with other offers.” Now not all rules apply but a choice, and the customer expects the best one. The simple way, always take the largest discount first, can miss it: one rule with 12 euros excludes two others of 7 euros each, and 14 would have been better. So the correct answer is trying out: calculate the price for each permitted combination and take the lowest. For five rules that is 32 calculations, nobody notices that.",
          "For thirty rules it would be a billion, and then the structure has to help. Mostly the rules come in groups, “at most one coupon”, “at most one season offer”. Then try one from each group, that is 4 × 3 × 2 instead of 2 to the power of 9. Ask how many offers are active at the same time, the answer is nearly always below ten. And decide on ties: same price, then the combination with fewer discounts, so that no coupon is used up for nothing."],
      c: ["warn","“Largest first” can miss the best choice. Few rules: try all permitted combinations."], on: ["rules"], o: {"mem":{"l":"Not together","c":["A 12.00 excludes B 7.00 and C 7.00","largest first: 12.00","best: B + C = 14.00"],"hl":[2]}},
      f: [["rules","mem","good","largest first: 12.00"]], note: "best = min(allowed_sets, key=lambda s: (total(cart, s), len(s)))", m: ["A 12.00 excludes B 7.00 and C 7.00","largest first: 12.00","best: B + C = 14.00"] },
    { tag: "SOLUTION", n: "To the cent", h: "Who gets which part of the 5 euros?", 
      p: ["“5 euros off the cart” belongs to no line. But if the customer returns the book later, you need to know what they really paid for it. So the 5 euros are spread over the lines, in proportion to their price. 500 cents over 3 lines at 1000 each gives 166.67 each. Rounded that is 167 three times, 501, one cent too many. You know this problem from Splitwise: round down everywhere, then give the remaining cents to those with the largest remainders.",
          "With this the discount of the cart is no longer a special case. It returns a dict with amounts for lines, like every other rule, and the loop stays as it is. The tax benefits as well, because books and clothing may have different rates, and each needs its own share. A cent that is missing on an invoice looks harmless. But with a hundred thousand orders a month it is a thousand euros that the accounts cannot explain."],
      c: ["key","Spread the cart discount over the lines, by largest remainder. Refund and tax need the share of each line."], on: ["price"], o: {"mem":{"l":"To the cent","c":["500 over 1000, 1000, 1000","166 + 166 + 166 = 498, two left over","167, 167, 166"],"hl":[2]}},
      f: [["price","mem","good","166 + 166 + 166 = 498, two left over"]], note: "shares = spread(500, [1000, 1000, 1000])      # [167, 167, 166]", m: ["500 over 1000, 1000, 1000","166 + 166 + 166 = 498, two left over","167, 167, 166"] },
    { tag: "CASE", n: "Something comes back", h: "How much do you refund?", 
      p: ["The customer returns one of two shirts. Refund the list price? Then the shop pays the discount too. The right amount is what was paid for this piece, and it stands in the order, because each line contains its share of the discounts. If a line has two pieces and cost 35.99, one is 18.00 and the other 17.99, again by spreading. The sum of all refunds must never be more than what was paid.",
          "Then the unpleasant question: the customer bought for 52 euros, got “5 off from 50”, and returns an item for 20. Now the condition is no longer fulfilled. Do you demand the 5 euros back? Many shops do not, since it annoys people, some calculate the price anew without the item and refund the difference. Both can be defended, it is not a question of code. But you have to raise it, and your order must contain enough for either. For this it stores the rules that were applied by name."],
      c: ["key","Refund what was paid for this piece, from the frozen order. Whether the limit is checked again is for the shop to decide."], on: ["order"], o: {"mem":{"l":"Something comes back","c":["line with 2 shirts, paid 35.99","spread over the pieces","18.00 and 17.99"],"hl":[2]}},
      f: [["order","mem","good","spread over the pieces"]], note: "refund = spread(line.paid, [1] * line.quantity)[0]", m: ["line with 2 shirts, paid 35.99","spread over the pieces","18.00 and 17.99"] },
    { tag: "CASE", n: "“Now add …”", h: "Which changes will come?", 
      p: ["Coupons: a code with a rule, a last day and a number of uses. Checking is easy, *using up* is the problem: two people take the last one at the same moment. So reserve it at checkout and use it up with the payment, one `UPDATE … WHERE used < limit`, just as with the cinema seat. Stock: putting something into the cart does not reserve it, otherwise carts that nobody pays for block everything. Check the stock at checkout and hold it for a few minutes.",
          "Taxes: a rate per line, calculated from the reduced price, rounded per rate. Several devices: the cart belongs to the user, and when logging in the guest cart is merged, usually by the larger quantity and not the sum, or two shirts become four. Rules from a database: then they need a kind and parameters as JSON, and a dict from kind to function. Do not let anybody store Python code in it. That is a door for attackers and cannot be tested."],
      c: ["key","Coupons and stock are reserved only at checkout. Rules from the database: kind + parameters, never code."], on: ["rules"], o: {"mem":{"l":"“Now add …”","c":["guest cart 2 shirts, account cart 2 shirts","merge with max","2 shirts, not 4"],"hl":[2]}},
      f: [["rules","mem","good","merge with max"]], note: "RULES = {\"percent\": percent_off, \"amount\": amount_off}; rule = RULES[row.kind](**row.params)", m: ["guest cart 2 shirts, account cart 2 shirts","merge with max","2 shirts, not 4"] },
    { tag: "TRADE-OFF", n: "Functions or classes", h: "When does a rule become an object?", 
      p: ["A function is enough as long as the program only calls it. As soon as somebody wants to know something *about* the rule, its name for the invoice, its stage, whether it can be combined, its last day, the function needs companions. Then a frozen dataclass is the natural form: `Rule(name, stage, exclusive, apply)` with the function as one of the fields. You get both, data that can be displayed, sorted and stored, and behaviour that is only a function.",
          "The third way is the class hierarchy from the textbook: `class Discount(ABC)` with `applies()` and `amount()`, and a subclass for each kind. It is known, and nobody will object to it. In Python it is longer without gaining anything, and `applies()` next to `amount()` is a trap: both look at the same conditions, and one day they contradict each other. A rule that returns an empty dict says both with one answer. If you draw the hierarchy, give a reason for it."],
      c: ["key","One dataclass `Rule` with data and a function in it. An empty result means “does not apply”."], on: ["rules"], o: {"mem":{"l":"Functions or classes","c":["invoice needs the name, sorting the stage","Rule(name, stage, apply)","data and behaviour together"],"hl":[2]}},
      f: [["rules","mem","good","Rule(name, stage, apply)"]], note: "Rule(\"10 % clothing\", stage=1, apply=percent_off(10, \"clothing\"))", m: ["invoice needs the name, sorting the stage","Rule(name, stage, apply)","data and behaviour together"] },
    { tag: "INTERVIEW", n: "What is judged", h: "What do you show at the end?", 
      p: ["A new discount, added live. “Every second book half price”: write the function, put it into the list, run the program, nothing else changed. That proves the design better than any diagram. Before that, one printed price with all the lines, so that everybody sees the reasons. And the tests: a table of examples that somebody from the business can read, plus the three properties with random carts, never negative, sums fit, no order of the *lines* changes the total.",
          "Points are lost with `float`, and with `if discount.type == \"percent\"` in the middle of the calculation, because each new kind then changes this function. With prices in the cart that are never updated. With rounding in several places. And with silence about the order of the discounts, for the interviewer has put this trap there on purpose. If you name it in the first five minutes, the round is half won."],
      c: ["key","Add a new discount live, without touching the loop. Name the question of the order early."], on: ["price"], o: {"mem":{"l":"What is judged","c":["“every second book half price”","one function, one entry","the loop is unchanged"],"hl":[2]}},
      f: [["price","mem","good","one function, one entry"]], note: "assert sum(p.lines) - sum(p.discounts) == p.total >= 0", m: ["“every second book half price”","one function, one entry","the loop is unchanged"] },
    { tag: "RECAP", n: "At the till", h: "What do you keep?", 
      p: ["The cart contains only products and quantities. A pure function makes a price out of it, with lines, discounts and a total. A rule says for each line how much comes off, and an empty answer means no. Stages fix the order. Excluding rules are solved by trying the permitted combinations. Cart discounts are spread over the lines to the cent, so that refund and tax are right. And the order is a frozen copy that no later price change can touch.",
          "What you have built here is a small *rules engine*: data in, a list of small functions, a loop that knows none of them, and a result that gives its reasons. In the same way one calculates shipping costs, salaries, credit decisions, and the tariffs of the parking lot at the beginning of this module. The last lesson looks under the hood of a tool that you use every day. How does `User.name == \"Ann\"` become a piece of SQL? You build a small ORM yourself."],
      c: ["key","Rules as data and functions, fixed stages, every cent with a reason, a frozen order."], on: ["price"], o: {"mem":{"l":"At the till","c":["products + quantities","rules in stages","total with reasons"],"hl":[2]}},
      f: [["price","mem","good","rules in stages"]], note: "calculate(cart, catalogue, rules) → Price(lines, discounts, total)", m: ["products + quantities","rules in stages","total with reasons"],
      table: [["Question","Answer"],["where is the price?","in the catalogue, at checkout copied into the order"],["which order?","stages: product, group, cart, shipping"],["rules exclude each other?","try the combinations, few rules"],["5 € off the cart?","spread, largest remainder"],["refund?","what was paid for this piece"]] },
  ],
  code: { title: 'PYTHON', name: "cart.py", src: `from dataclasses import dataclass
from itertools import combinations
from typing import Callable

@dataclass(frozen=True)
class Product:
    name: str
    cents: int
    category: str

@dataclass(frozen=True)
class Rule:
    name: str
    stage: int                       # 1 product, 2 group, 3 whole cart
    apply: Callable                  # (lines, left) -> {sku: cents off}; {} = does not apply
    group: str | None = None         # at most one rule of each group

@dataclass(frozen=True)
class Price:
    lines: dict
    discounts: tuple                 # (rule name, sku, cents)
    total: int

def percent(cents, p):
    return (cents * p + 50) // 100   # half a cent goes up: the only place where percentages are rounded

def spread(cents, weights):
    """Whole cents in proportion to the weights. The sum is exact: largest remainders first."""
    whole = sum(weights)
    if whole == 0:
        return [0] * len(weights)
    shares = [cents * w // whole for w in weights]
    order = sorted(range(len(weights)), key=lambda i: -(cents * weights[i] % whole))
    for i in order[:cents - sum(shares)]:
        shares[i] += 1
    return shares

# --- rules: each one only says how much comes off which line
def percent_off(p, category=None):
    def apply(lines, left):
        return {sku: percent(left[sku], p) for sku, (product, _) in lines.items() if category in (None, product.category)}
    return apply

def three_for_two(sku):
    def apply(lines, left):
        product, quantity = lines.get(sku, (None, 0))
        return {sku: quantity // 3 * product.cents} if quantity >= 3 else {}
    return apply

def amount_off(cents, minimum):
    def apply(lines, left):
        if sum(left.values()) < minimum:            # what is left after the earlier stages counts
            return {}
        return dict(zip(left, spread(cents, list(left.values()))))
    return apply

def calculate(cart, catalogue, rules):
    lines = {sku: (catalogue[sku], n) for sku, n in cart.items()}
    left = {sku: product.cents * n for sku, (product, n) in lines.items()}
    full, discounts = dict(left), []
    for rule in sorted(rules, key=lambda r: r.stage):
        for sku, off in rule.apply(lines, dict(left)).items():
            off = min(off, left[sku])               # here, once: never below zero
            if off:
                left[sku] -= off
                discounts.append((rule.name, sku, off))
    return Price(full, tuple(discounts), sum(left.values()))

def best(cart, catalogue, rules):
    """Tries every combination with at most one rule of each group."""
    def allowed(chosen):
        groups = [r.group for r in chosen if r.group]
        return len(groups) == len(set(groups))
    sets = (c for n in range(len(rules) + 1) for c in combinations(rules, n) if allowed(c))
    return min((calculate(cart, catalogue, c) for c in sets), key=lambda p: (p.total, len(p.discounts)))

def euro(cents):
    return f"{cents // 100}.{cents % 100:02}"

catalogue = {"shirt": Product("T-shirt", 2000, "clothing"), "socks": Product("socks", 499, "clothing"), "book": Product("book", 1500, "books")}
clothing = Rule("10 % clothing", 1, percent_off(10, "clothing"))
socks = Rule("socks: 3 for 2", 2, three_for_two("socks"))
five = Rule("5.00 off from 50.00", 3, amount_off(500, 5000))

price = calculate({"shirt": 2, "socks": 3, "book": 1}, catalogue, [five, socks, clothing])
for sku, cents in price.lines.items():
    print(f"{catalogue[sku].name:22}{euro(cents):>8}")
for name, sku, cents in price.discounts:
    print(f"  {name:20}{'-' + euro(cents):>8}  ({sku})")
print(f"{'total':22}{euro(price.total):>8}")

# a new idea next week: one function, one entry, the loop stays
def every_second_half_price(sku):
    return lambda lines, left: {sku: lines[sku][1] // 2 * percent(lines[sku][0].cents, 50)} if sku in lines else {}
print("three books:", euro(calculate({"book": 3}, catalogue, [Rule("2nd book 50 %", 2, every_second_half_price("book"))]).total))

big = Rule("coupon 12.00", 3, amount_off(1200, 0), group="offer")
small = [Rule("coupon 7.00", 3, amount_off(700, 0), group="coupon"), Rule("season 7.00", 3, amount_off(700, 0), group="season")]
cart = {"shirt": 2, "book": 1}
print("largest first:", euro(calculate(cart, catalogue, [big]).total), "| both small ones:", euro(calculate(cart, catalogue, small).total))
one_of = [Rule("20 % coupon", 3, percent_off(20), "one"), Rule("9.00 coupon", 3, amount_off(900, 0), "one"), clothing]
found = best(cart, catalogue, one_of)
print("best choice:", euro(found.total), sorted({name for name, *_ in found.discounts}))`, out: `T-shirt                  40.00
socks                    14.97
book                     15.00
  10 % clothing          -4.00  (shirt)
  10 % clothing          -1.50  (socks)
  socks: 3 for 2         -4.99  (socks)
  5.00 off from 50.00    -3.03  (shirt)
  5.00 off from 50.00    -0.71  (socks)
  5.00 off from 50.00    -1.26  (book)
total                    54.48
three books: 37.50
largest first: 43.00 | both small ones: 41.00
best choice: 40.80 ['10 % clothing', '20 % coupon']
` },
  codes: [{ title: 'PYTHON', name: "to_the_cent.py", src: `import random
from decimal import ROUND_HALF_UP, Decimal

def half_up(cents, p):
    return (cents * p + 50) // 100

print("float: ", 0.1 + 0.2, "| round(0.5), round(2.5):", round(0.5), round(2.5))
print("10 % of 995, per piece x 3:", 3 * half_up(995, 10), "| per line:", half_up(3 * 995, 10))
print("with Decimal:", (Decimal("9.95") * Decimal("0.10")).quantize(Decimal("0.01"), ROUND_HALF_UP))

ten, five = (lambda c: c - half_up(c, 10)), (lambda c: c - 500)
print("100.00: 10 % then 5.00 =", five(ten(10000)), "| 5.00 then 10 % =", ten(five(10000)))
print("10 % and then 20 %:", 100 - 100 * 0.9 * 0.8 // 1, "% in all, not 30 %")

def spread(cents, weights):
    whole = sum(weights)
    shares = [cents * w // whole for w in weights]
    order = sorted(range(len(weights)), key=lambda i: -(cents * weights[i] % whole))
    for i in order[:cents - sum(shares)]:
        shares[i] += 1
    return shares

print("500 over three equal lines:", spread(500, [1000] * 3), "| simply rounded:", 3 * round(500 / 3))
paid = 3599
print("two shirts for 35.99, refund per piece:", spread(paid, [1, 1]))

rng = random.Random(8)
for _ in range(2000):
    weights = [rng.randrange(1, 9999) for _ in range(rng.randrange(1, 8))]
    cents = rng.randrange(0, sum(weights) + 1)
    shares = spread(cents, weights)
    assert sum(shares) == cents                                       # not a cent too many or too few
    assert all(0 <= s <= w for s, w in zip(shares, weights))          # no line below zero
print("2000 random discounts spread exactly")

def merge(account, guest):
    return {sku: max(account.get(sku, 0), guest.get(sku, 0)) for sku in account | guest}
print("carts merged:", merge({"shirt": 2}, {"shirt": 2, "book": 1}))`, out: `float:  0.30000000000000004 | round(0.5), round(2.5): 0 2
10 % of 995, per piece x 3: 300 | per line: 299
with Decimal: 1.00
100.00: 10 % then 5.00 = 8500 | 5.00 then 10 % = 8550
10 % and then 20 %: 28.0 % in all, not 30 %
500 over three equal lines: [167, 167, 166] | simply rounded: 501
two shirts for 35.99, refund per piece: [1800, 1799]
2000 random discounts spread exactly
carts merged: {'shirt': 2, 'book': 1}
` }],
  quiz: [["100.00 with “10 %” and “5.00 off”. What does it cost?",["85.00","85.50","That depends on the order of the discounts"],2,"85.00 or 85.50. The order is a rule of the business, so ask."],["Why does the cart not store the price?",["Prices belong to the catalogue and may change. Only the order copies them","To save memory","Because of rounding"],0,"Living cart, frozen order."],["Why is “5 euros off the cart” spread over the lines?",["It looks nicer","Refunds and tax need what was really paid for each line","Otherwise the total would be wrong"],1,"By largest remainder, so that the sum is exact."]],
  cheat: ["Cart = `{sku: quantity}` (refers); order = frozen copy with prices and discounts.","Whole cents; round in one place: `(cents * p + 50) // 100`; `round()` rounds halves to even.","Rule: `(lines, left) -> {sku: cents off}`, `{}` = does not apply; the loop knows no rule by name.","Order: stages product → group → cart → shipping; 10 % and 20 % make 28 %.","The loop cuts off with `min(off, left)` and notes each discount with its name.","Excluding rules: try the permitted combinations; “largest first” can be wrong.","Spread cart discounts by largest remainder; refund = what was paid for this piece.","Test: total ≥ 0, lines − discounts = total; new discount = one new function."],
}),
/* == end py-lld-shopping-cart == */
/* == py-lld-mini-orm == */
'py-lld-mini-orm': lesson({
  min: 38,
  learn: ["Use descriptors so that a column is a value and an expression","Collect the columns of a class with a class hook","Turn User.age > 30 into SQL with parameters","Build queries that never change and run late","Save only what has changed, one object per row","See the N+1 problem arise and remove it"],
  met: ["Input", "Operation", "Result"],
  boxes: [["model","Model","layers","class = table"],["field","Field","gear","descriptor"],["query","Query","search","where, order_by, limit"],["db","Database","db","SQL and parameters"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "User.name == \"Ann\"", h: "How does Python become SQL?", 
      p: ["In SQLAlchemy or Django you write `select(User).where(User.name == \"Ann\")`, and out comes `SELECT … WHERE name = ?`. For most people that is magic. In reality these are three features of Python that you already know: descriptors, a hook when a class is created, and operators that can be overloaded. In this lesson you build a small ORM of about a hundred lines that can really store something. As an interview task it is popular for exactly this reason: it shows whether somebody has understood the language or only uses it.",
          "Limit it at once, since the real ones have hundreds of thousands of lines. We take: one class is one table, columns with a type, create, save, load, delete, conditions with and and or, sort, limit. SQLite is enough. Not included: relations at first, migrations, several databases. Ask what is to be shown, the language features or the design of the queries. And one thing is not up for discussion, values never go into the SQL text but always in as parameters."],
      c: ["key","Descriptor, class hook, overloaded operators: that is the whole magic of an ORM."], on: ["model"], o: {"mem":{"l":"User.name == \"Ann\"","c":["User.age > 30","an object with column, operator, value","\"age > ?\" and [30]"],"hl":[2]}},
      f: [["model","mem","good","an object with column, operator, value"]], note: "for user in User.where(User.age > 30).order_by(User.name): ...", m: ["User.age > 30","an object with column, operator, value","\"age > ?\" and [30]"] },
    { tag: "CONCEPT", n: "The column", h: "What is `name` in `user.name` and in `User.name`?", 
      p: ["`user.name` should be `\"Ann\"`, the value of this one row. `User.name` should be the column itself, so that one can build conditions with it. A *descriptor* can do both: an object in the class with `__get__(self, instance, owner)`. If `instance` is `None`, somebody asked the class, then return yourself. Otherwise return the value from `instance.__dict__`. This little `if` is the heart of the whole ORM.",
          "With `__set__` it becomes a data descriptor, which takes priority over the `__dict__` of the object. So every assignment goes through your code: check the type, convert, note the change. How does the column learn its own name, since `name = Field(str)` does not mention it? Python calls `__set_name__(owner, \"name\")` as soon as the class is created. Before 3.6 one needed a metaclass for this, and today it is one method with one line."],
      c: ["key","`__get__` with `instance is None`: the column itself. Otherwise the value. `__set_name__` brings the name."], on: ["field"], o: {"mem":{"l":"The column","c":["User.name · user.name · user.name = 5","__get__(None) · __get__(user) · __set__","Field · \"Ann\" · TypeError"],"hl":[2]}},
      f: [["field","mem","good","__get__(None) · __get__(user) · __set__"]], note: "def __get__(self, obj, owner): return self if obj is None else obj.__dict__[self.name]", m: ["User.name · user.name · user.name = 5","__get__(None) · __get__(user) · __set__","Field · \"Ann\" · TypeError"] },
    { tag: "CONCEPT", n: "Collecting the columns", h: "How does the class know its table?", 
      p: ["For `CREATE TABLE` and `INSERT` the class needs a list of its columns. It has to be made when the class is created, without the user calling anything. Python has a hook for this: `__init_subclass__`, a method of the base class that runs for each new subclass. In it you go through `vars(cls)`, take everything that is a `Field`, and store it as `cls._fields`. The dict of a class keeps the order in which things were written, so the columns are in order too.",
          "The older and stronger way is a metaclass, `class ModelMeta(type)` with `__new__`. It can do more: change the body of the class before it exists, or react to `User[1]` and `len(User)`. Django and older versions of SQLAlchemy use one. But two metaclasses do not get along in one class, and hardly anybody likes to read them. The rule: `__init_subclass__` as long as it is enough, and here it is enough. Say that you know both."],
      c: ["key","`__init_subclass__` runs for each new model and collects its fields. A metaclass only if that is not enough."], on: ["model"], o: {"mem":{"l":"Collecting the columns","c":["class User(Model): name = Field(str)","__set_name__, then __init_subclass__","User._fields = {\"name\": …}"],"hl":[2]}},
      f: [["model","mem","good","__set_name__, then __init_subclass__"]], note: "def __init_subclass__(cls): cls._fields = {k: v for k, v in vars(cls).items() if isinstance(v, Field)}", m: ["class User(Model): name = Field(str)","__set_name__, then __init_subclass__","User._fields = {\"name\": …}"] },
    { tag: "SOLUTION", n: "Conditions as objects", h: "What does `User.age > 30` return?", 
      p: ["Not `True` or `False` but an object that remembers the comparison. `Field.__gt__` returns `Condition(\"age > ?\", [30])`. The same for `==`, `<`, `!=` and the others. `&` connects two conditions, `|` too, each with brackets around them, and `~` negates. So a tree arises of small objects, and each one knows its piece of SQL and its values. Nothing runs yet, it is only a description.",
          "Three traps belong here. `and` and `or` cannot be overloaded, Python asks for the truth value of the left side, and every object is true by default, so `a and b` would silently drop the first condition. Therefore `__bool__` raises an error with a helpful text. `&` binds more strongly than `>`, so brackets are needed: `(User.age > 30) & (User.name == \"Ann\")`. And `== None` has to become `IS NULL`, because in SQL nothing is equal to NULL. Whoever defines `__eq__` loses `__hash__`, too, so put it back."],
      c: ["key","An operator returns a `Condition(sql, values)`. `&` and `|` with brackets, `__bool__` raises an error."], on: ["field"], o: {"mem":{"l":"Conditions as objects","c":["(User.age > 30) & (User.name == \"Ann\")","two conditions, one AND","\"(age > ?) AND (name = ?)\", [30, \"Ann\"]"],"hl":[2]}},
      f: [["field","mem","good","two conditions, one AND"]], note: "def __gt__(self, value): return Condition(f\"{self.name} > ?\", [value])", m: ["(User.age > 30) & (User.name == \"Ann\")","two conditions, one AND","\"(age > ?) AND (name = ?)\", [30, \"Ann\"]"] },
    { tag: "PROBLEM", n: "Values in the text", h: "What does one f-string too many cost?", 
      p: ["`f\"WHERE name = '{name}'\"` works in the demonstration. Then somebody is called O’Brien, and the statement breaks. Then somebody calls themselves `x' OR '1'='1`, and the query returns all users. That is SQL injection, for more than twenty years among the most frequent holes in web programs. In an ORM it would be especially bad, because all users of the library would have it without knowing. So a value travels separately: the text has a `?`, the value is in the list.",
          "But a parameter can only be a *value*. Names of tables and columns cannot be passed like that, and they stand in your f-strings. Where do they come from? From the class, written by the programmer, that is all right. But as soon as somebody does `order_by(request[\"sort\"])`, a foreign text would get into the statement. So `order_by` only accepts `Field` objects, or looks a name up in `_fields`. What is not a known column is an error. This is a second reason for objects in place of strings."],
      c: ["warn","Values always as parameters. Names only from the class, never from outside, therefore `Field` objects."], bad: ["query"], o: {"mem":{"l":"Values in the text","c":["name = \"x' OR '1'='1\"","WHERE name = ?, [the text]","no user has this name"],"hl":[2]}},
      f: [["query","mem","bad","WHERE name = ?, [the text]"]], note: "db.execute(\"SELECT * FROM user WHERE name = ?\", [name])", m: ["name = \"x' OR '1'='1\"","WHERE name = ?, [the text]","no user has this name"] },
    { tag: "CODE", n: "The query", h: "Why does each call return a new query?", 
      p: ["`User.where(…).order_by(…).limit(10)`: each method returns a query. The simple way changes `self` and returns `self`. Then this happens: `adults = User.where(User.age > 17)`, then `old = adults.where(User.age > 65)`, and now `adults` has both conditions. So each method returns a *copy* with one change, a frozen dataclass with `replace` makes this one line. A query can then be shared, stored and extended without anybody getting in the way of anybody else.",
          "And when does it run? As late as possible. Only `__iter__` creates the SQL and asks the database, before that it is a description. So one can add conditions step by step, depending on what a form contains, and only one statement goes to the database. The other side: whoever goes through the same query twice asks twice. Django remembers the result in the query, SQLAlchemy makes you call `execute` in plain sight. Both are possible, but say what yours does."],
      c: ["key","Each method returns a new query (`replace`). It runs only when somebody goes through it."], on: ["query"], o: {"mem":{"l":"The query","c":["adults, then old = adults.where(…)","adults has 1 condition, old has 2","nobody disturbs anybody"],"hl":[2]}},
      f: [["query","mem","good","adults has 1 condition, old has 2"]], note: "def where(self, c): return replace(self, conditions=self.conditions + (c,))", m: ["adults, then old = adults.where(…)","adults has 1 condition, old has 2","nobody disturbs anybody"] },
    { tag: "CODE", n: "Save", h: "How does save know whether to insert or update?", 
      p: ["A new object has no `id`: `INSERT`, and the database gives the number, `cursor.lastrowid`. An object with an `id` was loaded: `UPDATE … WHERE id = ?`. Now it pays off that each assignment goes through `__set__`: the names of the changed columns are put into a set `_dirty`. The update writes only these. That is not just quicker. If two people change different columns of the same row, neither overwrites the other’s change with an old value.",
          "Check `rowcount` afterwards. If it is 0, somebody has deleted the row in the meantime, and silence would be a lie. For two people who change the *same* column there is a version number in the row, `WHERE id = ? AND version = ?`, known as optimistic locking. And who does the commit? Not `save`. Several saves often belong together, so the transaction belongs to the caller, `with db:`, or to a session. An ORM that commits by itself makes it impossible to do two things together."],
      c: ["key","No id: INSERT. Otherwise UPDATE with the changed columns only. `save` never commits by itself."], on: ["db"], o: {"mem":{"l":"Save","c":["user.age = 31; user.save()","_dirty = {\"age\"}","UPDATE user SET age = ? WHERE id = ?"],"hl":[2]}},
      f: [["db","mem","good","_dirty = {\"age\"}"]], note: "columns = [f for f in self._fields if f in self._dirty]", m: ["user.age = 31; user.save()","_dirty = {\"age\"}","UPDATE user SET age = ? WHERE id = ?"] },
    { tag: "CONCEPT", n: "One row, one object", h: "What if you load the same user twice?", 
      p: ["`a = User.get(1)`, `b = User.get(1)`. Two objects for the same row. You change `a.age`, somebody reads `b.age` in another function and sees the old value. Then both save. The answer of the large ORMs is an *identity map*: a dict from `(class, id)` to object. When a row is loaded, first look there. If it already exists, you get the same object, `a is b`. The database may be asked again, but there is only one truth in the program.",
          "How long does this dict live? Not for ever, or it becomes a cache that knows nothing of the changes of other programs. It belongs to one piece of work, usually one web request, and that is exactly what a *session* is: a connection, a transaction, an identity map, and a list of changed objects. At the end `commit()` writes all changes together. This pattern is called unit of work. The two words, identity map and unit of work, explain SQLAlchemy’s session better than its documentation does."],
      c: ["key","Session = transaction + identity map + changed objects, for one piece of work."], on: ["db"], o: {"mem":{"l":"One row, one object","c":["get(1), get(1)","the map has (User, 1)","a is b"],"hl":[2]}},
      f: [["db","mem","good","the map has (User, 1)"]], note: "obj = self._seen.setdefault((cls, row[\"id\"]), new)", m: ["get(1), get(1)","the map has (User, 1)","a is b"] },
    { tag: "PROBLEM", n: "Relations", h: "Where do 101 queries come from?", 
      p: ["A post has an author. `post.author` can be a descriptor too: on access it takes `author_id` and loads the user. That reads beautifully and hides what is happening. A page shows 100 posts with the names of their authors: one query for the posts, then one for each author, 101 in all. This is the *N+1 problem*, and each is quick, so nobody notices it with five test rows. With 100 rows and a network in between it is half a second.",
          "The remedy: load the authors for all posts at once. Collect the ids, `SELECT … WHERE id IN (?, ?, …)`, one query, and distribute them. In SQLAlchemy this is `selectinload`, in Django `prefetch_related`. Or a `JOIN`. In your ORM it is a method `with_(Post.author)` on the query, which does this after loading. To notice it in time, count the queries: in a test, “this page needs at most three”. The descriptor is convenient, but every convenient access can cost a query."],
      c: ["warn","Access in a loop = one query per row. Load the related rows together with `IN`, and count queries in tests."], bad: ["query"], o: {"mem":{"l":"Relations","c":["100 posts, post.author each","1 + 100 queries","with IN: 2"],"hl":[2]}},
      f: [["query","mem","bad","1 + 100 queries"]], note: "SELECT * FROM user WHERE id IN (?, ?, ?)", m: ["100 posts, post.author each","1 + 100 queries","with IN: 2"] },
    { tag: "TRADE-OFF", n: "Two schools", h: "Does the object save itself?", 
      p: ["`user.save()`: the object knows its table and saves itself. That is *active record*, as in Django and in our example. Little code, easy to learn, but each class carries the database with it, and a test of the pure logic needs one too. The other school separates: `User` is an ordinary class, and a session takes care of storing, `session.add(user)`. That is *data mapper*, as in SQLAlchemy. More concepts, but the classes stay free, and complicated tables need not look like classes.",
          "And the third answer is no ORM at all: SQL by hand and rows into dataclasses, ten lines, all under control. For reports and large updates this is often the best, even in projects that otherwise use an ORM. There is no winner. An ORM saves work when storing and loading single objects, and it costs when it hides what the database is doing. In the interview the question is less which you prefer than whether you know both prices."],
      c: ["key","Active record: the object saves itself. Data mapper: a session does. Plain SQL remains allowed."], on: ["model"], o: {"mem":{"l":"Two schools","c":["Django · SQLAlchemy · sqlite3 with dataclasses","user.save() · session.add(user) · execute","three prices"],"hl":[2]}},
      f: [["model","mem","good","user.save() · session.add(user) · execute"]], note: "session.add(user); session.commit()      # data mapper, unit of work", m: ["Django · SQLAlchemy · sqlite3 with dataclasses","user.save() · session.add(user) · execute","three prices"] },
    { tag: "CASE", n: "“Now add …”", h: "Which extensions fit in easily?", 
      p: ["Types: `Field(datetime)` needs two functions, one there and one back, `to_db` and `from_db`. So put them into a dict by type, not into an `if` in `save`. `in_`: `User.id.in_([1, 2])` becomes `id IN (?, ?)`, and with an empty list `IN ()`, which is an error in many databases, so return “never true”, `0 = 1`. Unique and index: arguments of the field that only `CREATE TABLE` reads. Defaults: a value or a function, called for each new object, or all share the same list.",
          "Another database: PostgreSQL wants `%s` in place of `?` and `RETURNING id`. So the pieces of SQL must not come into being all over the code but in one place, a *dialect*. That is the point at which the conditions should no longer produce text immediately but remain a tree, which is only translated at the end. It is the honest limit of our hundred lines, and it is good to name it: “For a second database I would separate the tree from the text.”"],
      c: ["key","Types as pairs of functions in a dict. For a second database: conditions as a tree, a dialect translates."], on: ["field"], o: {"mem":{"l":"“Now add …”","c":["User.id.in_([])","\"IN ()\" is an error","\"0 = 1\""],"hl":[2]}},
      f: [["field","mem","good","\"IN ()\" is an error"]], note: "CONVERT = {bool: (int, bool), date: (date.isoformat, date.fromisoformat)}", m: ["User.id.in_([])","\"IN ()\" is an error","\"0 = 1\""] },
    { tag: "INTERVIEW", n: "What is judged", h: "In which order do you build it?", 
      p: ["First show how it is to be used, five lines that do not exist yet: class, create, save, query. Then the field with `__get__` and `__set_name__`, then `__init_subclass__` and `CREATE TABLE`, then `save` and `get`. After 20 minutes something is stored and comes back. Then conditions, then the query with `replace`. At the end say what is missing: relations, sessions, migrations, several databases. Each of these with one sentence about how, that shows more than half-finished code.",
          "What is judged: parameters from the first line. The difference between `User.name` and `user.name`. An immutable query. Do you know why `__bool__` raises an error, and why `__set_name__` makes the metaclass unnecessary? Tests are easy here: a query has a method `sql()` that returns text and values, without any database, and a round trip with `:memory:`. Points are lost with values in f-strings, whatever else is right. After that nobody listens any more."],
      c: ["key","Begin with how it is used. Field, class hook, save and get, then conditions, then the query."], on: ["query"], o: {"mem":{"l":"What is judged","c":["query.sql()","text and values, no database","tested in one line"],"hl":[2]}},
      f: [["query","mem","good","text and values, no database"]], note: "assert User.where(User.age > 30).sql() == (\"SELECT … WHERE (age > ?)\", [30])", m: ["query.sql()","text and values, no database","tested in one line"] },
    { tag: "RECAP", n: "A hundred lines", h: "What do you keep?", 
      p: ["A column is a descriptor: on the class it is itself, on the object it is the value. `__set_name__` gives it its name, `__init_subclass__` collects all columns. Operators return conditions with text and values. A query is a frozen description that runs only when somebody goes through it. `save` inserts or updates only what has changed, and the caller commits. The identity map makes sure that there is one object per row. And convenient access in a loop costs one query per row.",
          "With this you have come through twelve case studies, and the same sentences kept returning. One truth, everything else is calculated. Check everything, then change. Time and chance are passed in. The special thing gets its own function, the rest is a table. One place that all go through. And one sentence that is always true, tested with random actions. You do not need to remember twelve solutions. With these six sentences you find the thirteenth one yourself."],
      c: ["key","Six sentences carry all twelve designs: one truth, check then change, time from outside, tables, one place, an invariant."], on: ["model"], o: {"mem":{"l":"A hundred lines","c":["a new task","the six questions","a design that can be explained"],"hl":[2]}},
      f: [["model","mem","good","the six questions"]], note: "User.where(User.age > 30) → Condition → SQL + values → objects", m: ["a new task","the six questions","a design that can be explained"],
      table: [["Question","Answer"],["`User.name` or `user.name`?","`__get__` with `instance is None`"],["who collects the columns?","`__init_subclass__`"],["when does a query run?","when somebody goes through it"],["what does save write?","only the changed columns"],["101 queries?","N+1, load with `IN`"]] },
  ],
  code: { title: 'PYTHON', name: "orm.py", src: `import sqlite3
from dataclasses import dataclass, replace

db = sqlite3.connect(":memory:")
db.row_factory = sqlite3.Row
TYPES = {int: "INTEGER", str: "TEXT", float: "REAL"}

class Condition:
    """A piece of SQL and its values. Nothing runs yet."""
    def __init__(self, sql, values=()):
        self.sql, self.values = sql, list(values)
    def __and__(self, other):
        return Condition(f"({self.sql}) AND ({other.sql})", self.values + other.values)
    def __or__(self, other):
        return Condition(f"({self.sql}) OR ({other.sql})", self.values + other.values)
    def __invert__(self):
        return Condition(f"NOT ({self.sql})", self.values)
    def __bool__(self):
        raise TypeError("use & and | with brackets, not 'and' / 'or'")

class Field:
    def __init__(self, type, default=None):
        self.type, self.default = type, default
    def __set_name__(self, owner, name):                 # Python calls this when the class is created
        self.name = name
    def __get__(self, obj, owner):
        return self if obj is None else obj.__dict__[self.name]
    def __set__(self, obj, value):
        if value is not None and type(value) is not self.type:
            raise TypeError(f"{self.name} must be {self.type.__name__}, not {type(value).__name__}")
        obj.__dict__[self.name] = value
        obj.__dict__.setdefault("_dirty", set()).add(self.name)

    def _compare(self, sign, value):
        return Condition(f"{self.name} {sign} ?", [value])
    def __eq__(self, value):
        return Condition(f"{self.name} IS NULL") if value is None else self._compare("=", value)
    def __ne__(self, value):
        return Condition(f"{self.name} IS NOT NULL") if value is None else self._compare("<>", value)
    def __gt__(self, value): return self._compare(">", value)
    def __lt__(self, value): return self._compare("<", value)
    __hash__ = object.__hash__                           # __eq__ would take it away
    def in_(self, values):
        values = list(values)
        return Condition(f"{self.name} IN ({', '.join('?' * len(values))})", values) if values else Condition("0 = 1")

@dataclass(frozen=True)
class Query:
    model: type
    conditions: tuple = ()
    order: str = ""
    count: int | None = None

    def where(self, condition):
        return replace(self, conditions=self.conditions + (condition,))     # a new query, self stays
    def order_by(self, field, desc=False):
        if not isinstance(field, Field):
            raise TypeError("order_by needs a field, not text")             # no foreign text gets into the SQL
        return replace(self, order=f" ORDER BY {field.name}" + " DESC" * desc)
    def limit(self, n):
        return replace(self, count=int(n))

    def sql(self):
        text, values = f"SELECT * FROM {self.model._table}", []
        if self.conditions:
            text += " WHERE " + " AND ".join(f"({c.sql})" for c in self.conditions)
            values = [v for c in self.conditions for v in c.values]
        text += self.order
        if self.count is not None:
            text += " LIMIT ?"
            values.append(self.count)
        return text, values

    def __iter__(self):                                  # only now does the database hear about it
        for row in db.execute(*self.sql()):
            yield self.model._load(row)

class Model:
    def __init_subclass__(cls):
        cls._table = cls.__name__.lower()
        cls._fields = {name: f for name, f in vars(cls).items() if isinstance(f, Field)}
        columns = "".join(f", {name} {TYPES[f.type]}" for name, f in cls._fields.items())
        db.execute(f"CREATE TABLE {cls._table} (id INTEGER PRIMARY KEY{columns})")

    def __init__(self, **values):
        if unknown := values.keys() - self._fields.keys():
            raise TypeError(f"unknown: {sorted(unknown)}")
        self.id = None
        for name, field in self._fields.items():
            setattr(self, name, values.get(name, field.default))

    @classmethod
    def _load(cls, row):
        obj = cls.__new__(cls)
        obj.__dict__.update(dict(row), _dirty=set())     # past __set__: nothing has changed
        return obj

    @classmethod
    def where(cls, condition):
        return Query(cls).where(condition)

    def save(self):
        """INSERT or UPDATE. Does not commit: that is up to the caller."""
        names = [n for n in self._fields if n in self._dirty]
        values = [getattr(self, n) for n in names]
        if self.id is None:
            text = f"INSERT INTO {self._table} ({', '.join(names)}) VALUES ({', '.join('?' * len(names))})"
            self.id = db.execute(text, values).lastrowid
        elif names:
            text = f"UPDATE {self._table} SET {', '.join(n + ' = ?' for n in names)} WHERE id = ?"
            if db.execute(text, [*values, self.id]).rowcount == 0:
                raise LookupError(f"{self._table} {self.id} no longer exists")
        self._dirty.clear()
        return names

class User(Model):
    name = Field(str)
    age = Field(int, default=18)

print("User.name:", type(User.name).__name__, "| columns:", list(User._fields))
with db:
    for name, age in (("Ann", 34), ("Ben", 28), ("Cem", 71), ("O'Brien", 45)):
        User(name=name, age=age).save()

adults = User.where(User.age > 30)
old = adults.where((User.age > 65) | (User.name == "O'Brien")).order_by(User.name, desc=True)
print(adults.sql())
print(old.sql())
print([u.name for u in adults], [u.name for u in old])
print("injection:", list(User.where(User.name == "x' OR '1'='1")), "| none:", User.name.in_([]).sql)

ann = next(iter(User.where(User.name == "Ann")))
ann.age = 35
print("written:", ann.save(), "| again:", ann.save())
for wrong in (lambda: setattr(ann, "age", "35"), lambda: User.age > 1 and User.age < 9, lambda: adults.order_by("age; DROP TABLE user")):
    try:
        wrong()
    except TypeError as e:
        print("TypeError:", e)`, out: `User.name: Field | columns: ['name', 'age']
('SELECT * FROM user WHERE (age > ?)', [30])
('SELECT * FROM user WHERE (age > ?) AND ((age > ?) OR (name = ?)) ORDER BY name DESC', [30, 65, "O'Brien"])
['Ann', 'Cem', "O'Brien"] ["O'Brien", 'Cem']
injection: [] | none: 0 = 1
written: ['age'] | again: []
TypeError: age must be int, not str
TypeError: use & and | with brackets, not 'and' / 'or'
TypeError: order_by needs a field, not text
` },
  codes: [{ title: 'PYTHON', name: "session.py", src: `import sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE user (id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE post (id INTEGER PRIMARY KEY, title TEXT, author_id INT);
INSERT INTO user VALUES (1, 'Ann'), (2, 'Ben'), (3, 'Cem');
INSERT INTO post SELECT value, 'post ' || value, value % 3 + 1 FROM json_each('[1,2,3,4,5,6,7,8,9]');
""")
queries = []
db.set_trace_callback(lambda text: queries.append(text) if text.startswith("SELECT") else None)

class Relation:
    """post.author: a descriptor that loads on access."""
    def __init__(self, target, key):
        self.target, self.key = target, key
    def __get__(self, obj, owner):
        return self if obj is None else obj._session.get(self.target, getattr(obj, self.key))

class User:
    columns = ("id", "name")

class Post:
    columns = ("id", "title", "author_id")
    author = Relation(User, "author_id")

class Session:
    """Identity map and unit of work for one piece of work."""
    def __init__(self, db):
        self._db, self._seen, self._loaded = db, {}, {}

    def _object(self, cls, row):
        key = cls, row[0]
        if key not in self._seen:                        # one row, one object
            obj = self._seen[key] = cls()
            obj.__dict__.update(zip(cls.columns, row), _session=self)
            self._loaded[key] = row
        return self._seen[key]

    def select(self, cls, where="1 = 1", values=()):
        text = f"SELECT {', '.join(cls.columns)} FROM {cls.__name__.lower()} WHERE {where}"
        return [self._object(cls, row) for row in self._db.execute(text, values).fetchall()]

    def get(self, cls, id):
        if (cls, id) not in self._seen:
            self.select(cls, "id = ?", [id])
        return self._seen[cls, id]

    def prefetch(self, objects, relation):
        ids = sorted({getattr(o, relation.key) for o in objects} - {i for c, i in self._seen if c is relation.target})
        if ids:
            self.select(relation.target, f"id IN ({', '.join('?' * len(ids))})", ids)

    def commit(self):
        """Compares with what was loaded and writes only the differences, all in one transaction."""
        written = []
        with self._db:
            for (cls, id), obj in self._seen.items():
                before = self._loaded[cls, id]
                now = tuple(getattr(obj, c) for c in cls.columns)
                for column, a, b in zip(cls.columns, before, now):
                    if a != b:
                        self._db.execute(f"UPDATE {cls.__name__.lower()} SET {column} = ? WHERE id = ?", (b, id))
                        written.append(f"{cls.__name__} {id}.{column}")
                self._loaded[cls, id] = now
        return written

def counted(work):
    queries.clear()
    result = work()
    return result, len(queries)

class Forgetful(Session):
    """Without an identity map: each access asks again."""
    def get(self, cls, id):
        self._seen.pop((cls, id), None)
        return super().get(cls, id)

def names(session, prefetch=False):
    posts = session.select(Post)
    if prefetch:
        session.prefetch(posts, Post.author)
    return [p.author.name for p in posts]

print("9 posts, without a map:   ", counted(lambda: names(Forgetful(db)))[1], "queries")
print("with an identity map:     ", counted(lambda: names(Session(db)))[1], "queries")
print("with prefetch:            ", counted(lambda: names(Session(db), prefetch=True))[1], "queries")

s = Session(db)
a, b = s.get(User, 1), s.get(User, 1)
print("same object:", a is b, "| another session:", a is Session(db).get(User, 1))
a.name = "Anna"
s.get(Post, 4).title = "new title"
s.get(User, 2)
print("commit writes:", s.commit(), "| again:", s.commit())
print(db.execute("SELECT name FROM user ORDER BY id").fetchall())`, out: `9 posts, without a map:    10 queries
with an identity map:      4 queries
with prefetch:             2 queries
same object: True | another session: False
commit writes: ['User 1.name', 'Post 4.title'] | again: []
[('Anna',), ('Ben',), ('Cem',)]
` }],
  quiz: [["`User.name` gives the column, `user.name` the value. How?",["Two attributes with the same name","`__get__` of the descriptor returns itself when `instance` is None","A metaclass changes it at runtime"],1,"On the class no instance is passed."],["`User.age > 30 and User.age < 60` in a where. What is the problem?",["`and` cannot be overloaded, so one of the conditions would be lost","It is slow","Nothing"],0,"Use & with brackets. __bool__ raises an error so that it is noticed."],["100 posts, `post.author.name` for each. How many queries without precautions?",["1","2","101"],2,"The N+1 problem. Loading with IN needs two."]],
  cheat: ["`Field` = descriptor: `__get__(None, cls)` → itself, otherwise the value; `__set__` checks and notes the change.","`__set_name__` gives the name, `__init_subclass__` collects the fields; a metaclass is rarely needed.","Operators return `Condition(sql, values)`; `&` `|` `~` with brackets; `__bool__` → TypeError; restore `__hash__`.","`== None` → `IS NULL`; `in_([])` → `0 = 1`.","Values only as `?`; names only from `Field` objects, never from outside.","Query: frozen, each method `replace(...)`, runs in `__iter__`.","`save`: no id → INSERT, otherwise UPDATE of the changed columns; the caller commits.","Session = transaction + identity map + changes; N+1 → load with `IN`, count queries in tests."],
}),
/* == end py-lld-mini-orm == */
};
