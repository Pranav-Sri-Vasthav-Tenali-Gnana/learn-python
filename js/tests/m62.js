export default {
/* == py-lld-parking-lot == */
'py-lld-parking-lot': [
  ["m", "Which question about a parking lot has the greatest influence on the code?", ["May a small vehicle take a large spot?","Which colour do the tickets have?","What is the car park called?","Which printer is used?"], 0, "The search for a spot depends on it."],
  ["m", "Cars and trucks differ only in the spot they need. What fits best?", ["A base class with one subclass for each kind","An enum with the sizes","A metaclass","A string in capital letters"], 1, "A difference in a value needs no inheritance."],
  ["m", "Why an `IntEnum` and not an `Enum` for the size?", ["An Enum cannot be used in a dict","An IntEnum saves memory","Members can be compared with `>=`","Only IntEnum has names"], 2, "“Does it fit” is then one comparison."],
  ["m", "Where does the information “spot 17 is free” belong?", ["In a flag in the spot and in a list as well","In the ticket","In the gate","In exactly one place, for example in the heap of free spots"], 3, "Two places contradict each other sooner or later."],
  ["m", "Why is the ticket a frozen dataclass?", ["Nobody may change plate, spot or time afterwards","It is faster than a dict","Only frozen classes may stand in a dict","Otherwise it has no `__init__`"], 0, "So it can be passed round without danger."],
  ["m", "The free spots are in a heap for each size. What does taking the nearest one cost?", ["O(1)","O(log n)","O(n)","O(n log n)"], 1, "Looking is O(1), taking out with heappop is O(log n)."],
  ["m", "In which order does `park` go through the sizes?", ["From the largest downwards","In random order","From the smallest that fits upwards","Only exactly the same size"], 2, "So large spots stay free for those who need them."],
  ["m", "What is the simplest form of an exchangeable tariff in Python?", ["An abstract base class with a registry","An if chain in `leave`","A subclass of ParkingLot for each tariff","A function that is passed to the lot"], 3, "That is the strategy pattern without additional classes."],
  ["m", "Why are prices kept in whole cents?", ["Floats cannot represent most cent amounts exactly","Integers print more nicely","Because of the database","timedelta demands it"], 0, "`0.1 + 0.2` is not `0.3`."],
  ["m", "How do you calculate started hours exactly?", ["`round(stay.seconds / 3600)`","`-(-stay // timedelta(hours=1))`","`stay.hours + 1`","`int(stay / timedelta(hours=1))`"], 1, "Rounds up, and exactly 60 minutes stays one hour."],
  ["m", "`stay.seconds` for a stay of one day and two hours gives:", ["93600","26","7200","an error"], 2, "`.seconds` is only the part below a day. Take `total_seconds()` or divide timedeltas."],
  ["m", "Why does the lot get a `clock`?", ["`datetime.now` is not thread-safe","To save the time zone","Because gates have different clocks","So a test can let two hours pass without waiting"], 3, "And it always knows exactly what the price must be."],
  ["m", "The price function raises an error in `leave`. What must be true afterwards?", ["The ticket is still open and the spot still taken","The ticket is deleted","The spot is free","The lot is closed"], 0, "Calculate first, change later."],
  ["m", "Two gates call `park` at the same moment, one spot is free. What protects against giving it away twice?", ["A second heap","A lock around checking and taking","A frozen ticket","A queue at each gate"], 1, "Check and change must not be separated."],
  ["m", "Why does payment not belong inside the locked part of `leave`?", ["It needs another lock","Payments are not thread-safe","It can take seconds, and meanwhile no gate could work","It must come after the car"], 2, "Only short work in memory under the lock."],
  ["m", "“There is only one parking lot, so I make it a singleton.” What is the objection?", ["Singletons do not exist in Python","It needs more memory","A singleton cannot have a lock","Tests influence each other, and a second lot becomes impossible"], 3, "Create one object and pass it on."],
  ["m", "Several floors are to be added. What changes with this design?", ["The ids and distances of the spots","A class Floor with a heap and a lock of its own is needed","Each method gets a parameter `floor`","The tariff"], 0, "The lot does not have to know what a floor is."],
  ["m", "How is a daily maximum best added?", ["As an if in `park`","As a function around the existing tariff","As a new attribute of the ticket","By changing all rates"], 1, "`daily_cap(hourly(rates), 2000)`."],
  ["m", "Two servers share the tickets in one database. What prevents a spot from being given away twice?", ["The lock in the Python class","A longer timeout","A unique index on the spot for open tickets","`frozen=True`"], 2, "A lock only acts within one process."],
  ["m", "Which test shows best that the gates do not get in each other’s way?", ["One car after the other","A test with an empty lot","A longer sleep in `park`","20 threads and 5 spots: exactly 5 tickets with different spots"], 3, "With a barrier they all start at the same moment."],
  ["o", `from enum import IntEnum
class Size(IntEnum):
    SMALL = 1
    CAR = 2
    LARGE = 3
print([s.name for s in Size if s >= Size.CAR], max(Size).name)`, ["['CAR', 'LARGE'] LARGE","['LARGE'] LARGE","['CAR', 'LARGE'] SMALL","TypeError"], 0, "You can loop over an enum, and IntEnum members can be compared."],
  ["o", `from datetime import timedelta
h = timedelta(hours=1)
print([-(-timedelta(minutes=m) // h) for m in (0, 1, 60, 61)])`, ["[1, 1, 1, 2]","[0, 1, 1, 2]","[0, 0, 1, 1]","[0, 1, 2, 2]"], 1, "Division with // rounds down, with two minus signs it rounds up."],
  ["o", `from datetime import timedelta
t = timedelta(days=1, hours=2)
print(t.seconds, t.total_seconds(), t // timedelta(hours=1))`, ["93600 93600.0 26","7200 93600.0 2","7200 93600.0 26","7200 7200.0 26"], 2, "`.seconds` leaves out the days."],
  ["o", `from datetime import timedelta
print(divmod(timedelta(hours=50), timedelta(days=1)))`, ["(2.08, datetime.timedelta(0))","(2, 2)","(50, 0)","(2, datetime.timedelta(seconds=7200))"], 3, "Whole days and the rest as a timedelta."],
  ["o", `from heapq import heapify, heappop, heappush
h = [(5, "B"), (2, "A2"), (1, "A1")]
heapify(h)
a = heappop(h)
heappush(h, (0, "Z"))
print(a[1], h[0][1], len(h))`, ["A1 Z 3","B Z 3","A1 A2 3","A1 Z 2"], 0, "The smallest tuple first. The new one is even nearer."],
  ["o", `from dataclasses import dataclass
@dataclass(frozen=True, order=True)
class Spot:
    distance: int
    id: str
print(min(Spot(2, "a"), Spot(1, "z")).id, Spot(1, "z") == Spot(1, "z"))`, ["a True","z True","z False","a False"], 1, "Compared like a tuple, in the order of the fields."],
  ["o", `from dataclasses import dataclass
@dataclass(frozen=True)
class Ticket:
    id: int
t = Ticket(1)
try:
    t.id = 2
except Exception as e:
    print(type(e).__name__, t.id)`, ["AttributeError 2","TypeError 1","FrozenInstanceError 1","FrozenInstanceError 2"], 2, "It is a subclass of AttributeError. The value stays as it was."],
  ["o", `tickets = {1: "a"}
print(tickets.pop(1, None), tickets.pop(1, None), tickets)`, ["a a {}","a KeyError {}","a None {1: 'a'}","a None {}"], 3, "pop looks and removes in one step. The second time there is nothing left."],
  ["o", `def hourly(rate): return lambda h: rate * h
def cap(price, most): return lambda h: min(most, price(h))
p = cap(hourly(200), 1000)
print(p(3), p(9), hourly(200)(9))`, ["600 1000 1800","600 1800 1800","600 1000 1000","1000 1000 1800"], 0, "The outer function limits what the inner one gives. The inner one stays unchanged."],
  ["o", `free = {1: [], 2: [], 3: [30]}
print(next((free[s] for s in free if s >= 2 and free[s]), None), next((s for s in free if s >= 4), None))`, ["[] None","[30] None","[30] 3","StopIteration"], 1, "An empty list is false and is passed over. next with a default raises no error."],
  ["o", `class ParkingError(Exception): ...
class LotFull(ParkingError): ...
try:
    raise LotFull("CAR")
except ParkingError as e:
    print(type(e).__name__, e, isinstance(e, LotFull))`, ["ParkingError CAR False","LotFull  True","LotFull CAR True","ParkingError CAR True"], 2, "The base class catches it, the object keeps its real type."],
  ["o", `from datetime import datetime, UTC
a = datetime(2026, 1, 1, tzinfo=UTC)
b = datetime(2026, 1, 1)
try:
    print(a - b)
except TypeError as e:
    print("TypeError", a.tzinfo, b.tzinfo)`, ["0:00:00","TypeError UTC UTC","TypeError None None","TypeError UTC None"], 3, "Times with and without a zone cannot be calculated with each other."],
  ["t", "Which questions do you ask at the beginning of “Design a parking lot”, and what do you assume?", "I ask about the sizes of vehicles and whether a smaller one may take a larger spot, how many gates work at the same time, how the price is calculated and rounded, who chooses the spot, what happens when it is full, and whether payment belongs to it. With each question I say an assumption so that we get on: three sizes, upwards allowed, the nearest spot, started hours, refuse when full, only the amount and no payment. I write this on the board and can point at it later."],
  ["t", "Why do you not create a class for each kind of vehicle?", "Because here they differ only in one value, the size. A subclass without behaviour of its own says nothing that an enum member does not say as well, and it makes every new kind a change to the code. With an IntEnum the question whether a vehicle fits is a comparison. If a truck later really does something different, for example occupies two spots or pays by axle, I look again. Then I would put this difference where the rule is, in the search or in the tariff, and not automatically into a hierarchy."],
  ["t", "How do you find the nearest free spot, and what does it cost?", "I keep the free spots of each size in a heap that is ordered by the distance to the entrance. When a car comes, I go through the sizes from the smallest that fits upwards and take the top of the first heap that is not empty. That costs O(log n), giving it back too. There are only three sizes, so this loop is constant. A linear search through a list would be all right for a few hundred spots and simpler, so I would begin with it and say when I would change it."],
  ["t", "How do you design the prices so that new tariffs can be added?", "The tariff is a function from size and duration to an amount in cents, which the lot gets when it is created. A factory function builds an hourly tariff with rates and free minutes, another one wraps a tariff and adds a daily maximum. The lot does not change for this. If a tariff needs more information, for example the plate for monthly passes, I pass the ticket and the time of leaving. I calculate in whole cents and round up the time with timedelta division, so there are no rounding errors."],
  ["t", "What can go wrong with two gates, and how do you prevent it?", "Checking whether something is free and taking it are two steps. If two gates look at the same time, both see the last spot, and either it is given away twice or the second gets an odd IndexError. The same is true for the check whether a plate is already inside. I put a lock into the lot and take it in park, leave and free, so the gates know nothing about it. Under the lock there is only work in memory, a few microseconds. Payment and printing are outside."],
  ["t", "Why is the order of the steps in `leave` important?", "Looking up the ticket and calculating the price can fail, changing the containers cannot. If I first remove the ticket and then the tariff raises an error, the car is unknown, the spot never becomes free, and the driver cannot leave. So first everything that can fail, then the changes directly one after the other. After an error everything is as before, and one can try again. In a database a transaction would do the same: either both changes are kept or none of them."],
  ["t", "How do you test a parking lot without waiting and without luck?", "The lot gets the clock as a function. In the test it returns a variable that I move forward, so two hours pass at once and I can check the edges: exactly ten minutes, exactly one hour, one minute more. I check that the nearest spot is taken, that a small vehicle moves up to a larger spot, that a full lot refuses and that a ticket works only once. For the gates I start twenty threads with a barrier at five spots and check that there are exactly five different spots."],
  ["t", "The program is to survive a restart and run on two servers. What changes?", "The state moves into a database: a table with the spots and one with the tickets, with time of entry and leaving. Free are the spots without an open ticket. That two servers do not hand out the same spot is ensured by a unique index on the spot for open tickets; the one who comes too late gets an error and takes the next one. In PostgreSQL, SELECT … FOR UPDATE SKIP LOCKED helps here. The rules of the class stay, the lock in Python only orders the threads of one process."],
  ["t", "Which typical mistakes do you avoid in this task?", "No hierarchy of vehicles without behaviour, no singleton, no datetime.now in the middle of the class. No float for money. No double bookkeeping with a flag in the spot and a list of free ones. No printing in the methods, they return values or raise named errors. I do not begin with payment, displays and printers but with one car that parks and leaves. And I bring up several gates myself, before I am asked, because that is the only really difficult part of the task."],
  ["t", "To which other tasks can the design of the parking lot be transferred?", "To all in which something limited is handed out for a time and given back: hotel rooms, library books, lockers, bikes, meeting rooms, connections in a pool. There is always a class that guards the free things, a frozen slip that remembers who has what since when, a rule for choosing and perhaps a price at the end. What differs is the choice, for example by date in a hotel, where intervals must not overlap, and what happens when nothing is free: refuse, wait or a waiting list."],
  ["c", "The lot", "Write `class Lot(spots, clock)`: `spots` is a list of `(id, size)` with size 1 to 3, the front ones are nearer to the entrance. `park(plate, size)` returns the id of the spot (the smallest size that fits, among these the nearest); full or plate already inside: `ValueError`. `leave(plate)` returns the seconds since entry (`clock()` gives seconds) and frees the spot; unknown plate: `KeyError`. `free()` returns the number of free spots.", `class Lot:
    def __init__(self, spots, clock):
        self.spots, self.clock, self.taken = spots, clock, {}
    def park(self, plate, size):
        for id, s in self.spots:
            if s >= size and id not in self.taken.values():
                self.taken[plate] = id
                return id
    def leave(self, plate):
        del self.taken[plate]
    def free(self):
        return len(self.spots) - len(self.taken)`, `now = [100]
lot = Lot([("L1", 3), ("C1", 2), ("C2", 2), ("S1", 1)], lambda: now[0])
def wrong(kind, f):
    try:
        f()
    except kind:
        return True
    return False
assert lot.park("a", 2) == "C1", "the smallest size that fits, not the first spot"
assert lot.park("b", 1) == "S1" and lot.park("c", 1) == "C2" and lot.free() == 1
assert wrong(ValueError, lambda: lot.park("a", 1)), "a is already inside"
assert lot.free() == 1 and lot.park("d", 2) == "L1"
assert wrong(ValueError, lambda: lot.park("e", 1)), "full"
now[0] = 160
assert lot.leave("a") == 60 and lot.free() == 1
assert wrong(KeyError, lambda: lot.leave("a")) and wrong(KeyError, lambda: lot.leave("zz"))
assert wrong(ValueError, lambda: lot.park("e", 3)), "a large one does not fit into C1"
assert lot.leave("c") == 60 and lot.park("a", 1) == "C1", "the nearer one of two car spots"`, `from heapq import heapify, heappop, heappush

class Lot:
    def __init__(self, spots, clock):
        self._free = {1: [], 2: [], 3: []}
        for distance, (id, size) in enumerate(spots):
            self._free[size].append((distance, id))
        for heap in self._free.values():
            heapify(heap)
        self._clock, self._inside = clock, {}

    def park(self, plate, size):
        if plate in self._inside:
            raise ValueError(f"{plate} is already inside")
        for s in range(size, 4):
            if self._free[s]:
                spot = heappop(self._free[s])
                self._inside[plate] = (s, spot, self._clock())
                return spot[1]
        raise ValueError("full")

    def leave(self, plate):
        size, spot, since = self._inside.pop(plate)
        heappush(self._free[size], spot)
        return self._clock() - since

    def free(self):
        return sum(map(len, self._free.values()))`],
  ["c", "Tariffs as functions", "Write three factory functions. `hourly(cents, free_minutes=0)` → function of minutes: up to and including `free_minutes` 0, otherwise `cents` per started hour from the first minute. `capped(price, per_day)` → at most `per_day` for each day of 1440 minutes: whole days cost `per_day` each, plus the price of the rest, at most `per_day`. `cheapest(*prices)` → the smallest price of all.", `def hourly(cents, free_minutes=0):
    return lambda minutes: cents * round(minutes / 60)

def capped(price, per_day):
    return lambda minutes: min(price(minutes), per_day)

def cheapest(*prices):
    return min(prices)`, `h = hourly(200, 10)
assert [h(m) for m in (0, 10, 11, 60, 61, 120, 121)] == [0, 0, 200, 200, 400, 400, 600]
assert hourly(150)(1) == 150 and hourly(150)(0) == 0
c = capped(h, 1000)
assert [c(m) for m in (60, 240, 300, 301, 1440)] == [200, 800, 1000, 1000, 1000]
assert c(1440 + 61) == 1400 and c(3 * 1440) == 3000 and c(1440 + 700) == 2000
b = cheapest(h, hourly(50), lambda m: 120)
assert [b(m) for m in (5, 60, 180, 600)] == [0, 50, 120, 120]
assert h(61) == 400, "the inner tariff stays as it is"`, `def hourly(cents, free_minutes=0):
    def price(minutes):
        return 0 if minutes <= free_minutes else cents * -(-minutes // 60)
    return price

def capped(price, per_day):
    def limited(minutes):
        days, rest = divmod(minutes, 1440)
        return days * per_day + min(per_day, price(rest))
    return limited

def cheapest(*prices):
    return lambda minutes: min(price(minutes) for price in prices)`],
  ["c", "Bookings by time", "A car park also takes reservations. Write `class Reservations(n)` for `n` equal spots: `book(start, end)` returns the smallest spot number (0 to n − 1) that is free in the whole half-open interval `[start, end)`, or None if there is none; `start >= end` is a `ValueError`. `cancel(spot, start)` removes a booking (unknown: `KeyError`). Bookings that only touch, 10–12 and 12–14, do not overlap.", `class Reservations:
    def __init__(self, n):
        self.spots = [None] * n
    def book(self, start, end):
        for i, taken in enumerate(self.spots):
            if taken is None:
                self.spots[i] = (start, end)
                return i
    def cancel(self, spot, start):
        self.spots[spot] = None`, `r = Reservations(2)
assert r.book(10, 12) == 0 and r.book(12, 14) == 0, "touching is no overlap"
assert r.book(11, 13) == 1 and r.book(11, 12) is None
assert r.book(8, 10) == 0 and r.book(13, 20) == 1
assert r.book(9, 11) == 1 and r.book(5, 30) is None, "a long one overlaps with the inner ones"
for a, b in ((5, 5), (6, 5)):
    try:
        r.book(a, b)
    except ValueError:
        pass
    else:
        raise AssertionError("empty or negative interval")
r.cancel(0, 12)
assert r.book(12, 13) == 0 and r.book(13, 14) == 0
for spot, start in ((0, 99), (1, 10)):
    try:
        r.cancel(spot, start)
    except KeyError:
        pass
    else:
        raise AssertionError("unknown booking")`, `from bisect import bisect_left, insort

class Reservations:
    def __init__(self, n):
        self._spots = [[] for _ in range(n)]              # sorted (start, end) per spot

    def book(self, start, end):
        if start >= end:
            raise ValueError("empty interval")
        for number, taken in enumerate(self._spots):
            i = bisect_left(taken, (start, end))
            before_ok = i == 0 or taken[i - 1][1] <= start
            after_ok = i == len(taken) or end <= taken[i][0]
            if before_ok and after_ok:
                insort(taken, (start, end))
                return number
        return None

    def cancel(self, spot, start):
        for booking in self._spots[spot]:
            if booking[0] == start:
                self._spots[spot].remove(booking)
                return
        raise KeyError((spot, start))`],
],
/* == end py-lld-parking-lot == */
};
