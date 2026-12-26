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
};
