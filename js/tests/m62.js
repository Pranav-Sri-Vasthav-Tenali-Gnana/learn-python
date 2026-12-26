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
/* == py-lld-elevator == */
'py-lld-elevator': [
  ["m", "What is the difference between a button inside the car and one on the floor?", ["The one on the floor also says in which direction","The one inside is more important","The one on the floor may be pressed only once","There is none"], 0, "Inside: a floor. Outside: a floor and a direction."],
  ["m", "Why are the open wishes kept in a set?", ["Sets are sorted","Pressing several times means the same as pressing once","A list cannot hold pairs","Sets are thread-safe"], 1, "And looking up and removing are O(1)."],
  ["m", "What does the LOOK rule say?", ["Always to the nearest floor","In the order of pressing","Go on in the same direction as long as there is a wish ahead, then turn","Always to the end of the shaft, then turn"], 2, "The last one is SCAN. LOOK turns earlier if nothing lies ahead."],
  ["m", "What is the danger of “always the nearest wish first”?", ["The car needs more memory","It is slower on average than first come, first served","It never turns","Somebody far away may wait for ever"], 3, "As long as nearer wishes keep coming in."],
  ["m", "Which rule must always hold for the state of a car?", ["With open doors the car does not move","The direction is never None","There is always a wish","Floor 0 is always served first"], 0, "In `step` the doors are therefore asked first."],
  ["m", "The car goes up and stops at 5 because somebody gets off. What happens to the call (5, DOWN)?", ["It is deleted","It stays open","It becomes (5, UP)","The car turns at once"], 1, "This person has not been served. Exception: nothing lies ahead any more."],
  ["m", "The car is at the top, nothing lies ahead, and here is a call downwards. What does `step` do?", ["Nothing, the direction does not fit","It goes down one floor first","It turns now and opens the doors","It deletes the call"], 2, "It would turn anyway. Forgetting this case leaves a person standing."],
  ["m", "Why does the car have no thread with `sleep`?", ["Threads cannot count floors","Python has no threads for this","`sleep` is not exact enough","Tests would be slow and the state would need locks"], 3, "Somebody outside calls `step`: a test, a loop or a sensor."],
  ["m", "Why is an additional field `state = \"MOVING\"` a risk here?", ["It can contradict direction and doors","Strings are slow","It needs too much memory","An enum is not possible"], 0, "It can be calculated from the other values."],
  ["m", "When does the state pattern with one class per state pay off?", ["Always when there are states","When many events have different effects in each state","With more than ten floors","When threads are used"], 1, "With three simple transitions one method is clearer."],
  ["m", "Car A is on 6 and going up to 20, car B stands on 0. Call from 5 downwards. Which one should come?", ["A, because it is nearer","Both","B, because it stops there first","None, until A is empty"], 2, "A goes to 20 first and then all the way back."],
  ["m", "How does `eta` find out how long a car needs?", ["With the distance","With a table","It asks the car how long it needed last time","It lets a copy of the car run until the call has been served"], 3, "So the estimate follows exactly the same rules as the real car."],
  ["m", "Why `deepcopy` and not `copy` for this trial run?", ["The sets inside would otherwise be shared, and the real car would lose its wishes","copy does not work with classes","deepcopy is faster","Because of the enum"], 0, "copy creates a new object with the same sets."],
  ["m", "A car is overloaded. What makes sense?", ["It deletes all wishes","It ignores calls from outside, and they go to another car","It opens the doors on every floor","It goes to floor 0"], 1, "Wishes from inside stay, of course, for they make it lighter."],
  ["m", "Fire alarm. Where does this rule belong?", ["At the end of `step`","In every button","As the first question in `step`","In the display"], 2, "It comes before everything else: go down, open the doors, stay."],
  ["m", "In the morning standing cars should wait on the ground floor. Who decides this?", ["The car","The button","The person","The building, which knows all cars"], 3, "The car knows how to travel, the building who travels."],
  ["m", "How do you compare two rules for choosing the car?", ["With the same random calls for both, by average and longest waiting","By the number of lines","With one example","By asking users"], 0, "A fixed seed makes the comparison fair."],
  ["m", "Why is the average waiting time alone not enough?", ["It is always the same","It can hide that single people wait very long","It is hard to calculate","It depends on the seed"], 1, "So also look at the maximum or the 95th percentile."],
  ["m", "Which property is well suited for a test with random calls?", ["The car stops first on the lowest floor","The number of steps is even","After enough steps no wish is left","The car ends on floor 0"], 2, "It holds for every input, and it finds forgotten calls."],
  ["m", "`UP, DOWN = Direction` with an enum of two members. What happens?", ["SyntaxError","UP is the class","Both are integers without a name","UP and DOWN are the two members, in the order of definition"], 3, "You can loop over an enum, so you can also unpack it."],
  ["o", `from enum import IntEnum
class D(IntEnum):
    UP = 1
    DOWN = -1
floor = 5
floor += D.DOWN
print(floor, D(-D.UP).name, type(-D.UP).__name__)`, ["4 DOWN int","4 UP D","4 DOWN D","6 DOWN int"], 0, "Calculating gives a plain int, `D(...)` turns it back into a member."],
  ["o", `def beyond(floor, d, wishes):
    return any((f - floor) * d > 0 for f in wishes)
print(beyond(5, 1, {3, 5}), beyond(5, -1, {3, 5}), beyond(5, 1, set()))`, ["True True False","False True False","False False False","True False True"], 1, "The own floor gives 0 and does not count. any of nothing is False."],
  ["o", `def look(floor, stops):
    up = sorted(s for s in stops if s >= floor)
    down = sorted((s for s in stops if s < floor), reverse=True)
    return up + down
print(look(5, [3, 7, 9, 6, 1]))`, ["[1, 3, 6, 7, 9]","[6, 7, 9, 1, 3]","[6, 7, 9, 3, 1]","[9, 7, 6, 3, 1]"], 2, "First upwards, then downwards from the top."],
  ["o", `def way(order, start):
    return sum(abs(a - b) for a, b in zip([start, *order], order))
print(way([2, 9, 3, 8], 1), way([2, 3, 8, 9], 1))`, ["18 8","20 9","19 7","19 8"], 3, "1 + 7 + 6 + 5 against 1 + 1 + 5 + 1. The order makes the difference."],
  ["o", `calls = {(5, 1), (5, -1)}
calls.add((5, 1))
calls.discard((5, 1))
calls.discard((7, 1))
print(calls)`, ["{(5, -1)}","{(5, 1), (5, -1)}","set()","KeyError"], 0, "Added twice is there once. discard is silent if nothing is there."],
  ["o", `from copy import copy, deepcopy
class Car:
    def __init__(self): self.floor, self.inside = 0, {3}
a = Car()
b, c = copy(a), deepcopy(a)
b.inside.add(7); c.inside.add(9); b.floor = 4
print(a.inside == {3, 7}, a.floor)`, ["False 0","True 0","True 4","False 4"], 1, "copy shares the set, deepcopy does not. The number is replaced only in b."],
  ["o", `cars = [("A", 6), ("B", 0), ("C", 4)]
print(min(cars, key=lambda c: abs(c[1] - 5)), min(cars, key=lambda c: c[1]))`, ["('A', 6) ('A', 6)","('C', 4) ('B', 0)","('A', 6) ('B', 0)","1 0"], 2, "A and C are equally far away. min takes the first one."],
  ["o", `steps = iter(["up", "open", "close", "idle", "up"])
seen = []
while (s := next(steps)) != "idle":
    seen.append(s)
print(seen, next(steps))`, ["['up', 'open', 'close', 'idle'] up","['up', 'open', 'close'] idle","['open', 'close'] up","['up', 'open', 'close'] up"], 3, "The idle is taken but not stored."],
  ["o", `import random
a = random.Random(7)
b = random.Random(7)
x = [a.randrange(20) for _ in range(5)]
random.seed(1); random.random()
print(x == [b.randrange(20) for _ in range(5)], a is b)`, ["True False","False False","True True","False True"], 0, "Two generators with the same seed give the same numbers, independent of the global one."],
  ["o", `direction = None
floor, calls = 4, {(4, 1)}
print((floor, direction) in calls, direction is None and any(f == floor for f, _ in calls))`, ["True True","False True","False False","TypeError"], 1, "A standing car has no direction and must take any call on its floor."],
  ["o", `class Car:
    doors_open = True
    floor = 5
    def step(self):
        if self.doors_open:
            self.doors_open = False
            return "close"
        self.floor += 1
        return "up"
c = Car()
print(c.step(), c.step(), c.floor, Car.doors_open)`, ["up up 7 True","close up 6 False","close up 6 True","close close 5 True"], 2, "The assignment creates an attribute of the object, the class keeps its own."],
  ["o", `waiting = [3, 4, 5, 48]
fair = [14, 15, 15, 16]
print(sum(waiting) / 4, sum(fair) / 4, max(waiting), max(fair))`, ["15.0 15.0 16 48","12.0 15.0 48 16","15 15 48 16","15.0 15.0 48 16"], 3, "The same average, but one person waits three times as long."],
  ["t", "Which questions do you ask at the beginning of “Design a lift system”?", "How many floors and cars there are, whether there are two buttons on each floor or the destination is chosen outside, whether there is a limit for the weight, and what matters more, short waiting or little energy. In addition special cases such as fire alarm or maintenance. And whether it is a simulation or controls real devices, because this decides how time gets in. My assumptions: first one car, two buttons outside, no weight, and time in steps that are triggered from outside. Several cars come after that."],
  ["t", "Which state does a car have, and why no additional field for “moving” or “standing”?", "The floor, the direction or None, whether the doors are open, the floors chosen inside and the calls from outside as pairs of floor and direction. Whether it stands or moves follows from this: without a direction it stands. An additional field would have to be changed at every place together with the others, and once it is forgotten, the state contradicts itself. The most important rule is that the car never moves with open doors. It holds because step asks about the doors first."],
  ["t", "Explain the LOOK rule and why it is better than the two obvious ones.", "The car goes on in its direction as long as there is a wish ahead, and serves everything suitable on the way. Then it turns. First come, first served makes long useless journeys between top and bottom. Always the nearest one has short journeys, but a far floor may wait for ever if there are always nearer wishes. With LOOK each wish is served at the latest after one round up and down. It needs no sorted structure, only the question whether any wish lies ahead."],
  ["t", "Describe the order of the decisions in `step`.", "First: if the doors are open, close them, nothing else happens in this step. Second: if somebody wants to get off here or a call fits the direction, delete exactly this wish and open the doors. If nothing lies ahead any more, a call in the opposite direction also fits, and the car turns. Third: if there is no wish at all, set the direction to None and stand. Fourth: if nothing lies ahead, turn, and then move by one floor. One step does exactly one thing and returns its name."],
  ["t", "Which special cases do you test in a lift, and what is the general property?", "Both buttons on the same floor: the doors must open there twice if the car has to go on in between. A call on the floor where the car stands: open without moving. A call downwards on the top floor. A wish that comes in while the doors are open. No wish at all: nothing happens. The general property is that after enough steps no wish is left and the car never moves with open doors. I check this with many random calls and a fixed seed."],
  ["t", "How do you choose the right one of several cars?", "Not by distance, since the nearest may be moving away. I want the car that serves the call first. For this I make a deep copy of each car, give it the call and let it run until the call is gone. The number of steps is the estimate. This works because the car depends on no clock and no device. The smallest number wins. The rule is passed to the building as a function, so it can be exchanged, for example for one that also counts how full the car is."],
  ["t", "Why does the car not run in a thread of its own?", "Because time is not part of the task. A thread with sleep makes each test slow and dependent on luck, and since buttons change the state from other threads, I would need locks. Instead somebody outside calls step: in the test a loop, in a simulation a clock, in reality the signal of a sensor. Then everything runs in one thread, can be repeated exactly, and I can even let a copy run ahead to look into the future. If necessary, one loop drives all the cars."],
  ["t", "How would you add a fire alarm and overload?", "For the fire alarm the car gets a mode that is checked first in step. In this mode all wishes are deleted, new ones are ignored, the car goes to the ground floor, opens the doors and stays there until somebody ends the mode with a key. For overload the car knows its weight. If it is full, it does not stop for calls from outside but only for wishes from inside, and the building gives the calls to another car. In both cases the normal rule in step remains unchanged."],
  ["t", "When would you use the state pattern with classes, and why not here?", "It pays off if there are many events and each state reacts differently to them, for example a vending machine with coin, choice, cancel and maintenance. Then each class collects what holds in one state, and forbidden transitions are obvious. The lift has only one event, the next step, and three simple cases. Classes would spread the order of the decisions over several places, although precisely this order is the core. One method with four questions can be read at a glance."],
  ["t", "How do you decide whether a new rule for choosing the car is really better?", "By measuring in the simulation. I create many random calls with a fixed seed, so that both rules get the same people, and let both run. I compare the average waiting time and the longest one or the 95th percentile, perhaps also the floors travelled as a measure of energy. I look at different situations, for example in the morning, when everybody comes from the ground floor. One seed can be luck, so I repeat it with several. Then the decision depends on which goal the customer finds most important."],
  ["c", "The order of the stops", "Write `look(floor, direction, stops)`: `direction` is 1 or −1. Return the list of floors in the order in which a car with the LOOK rule serves them. A wish for the current floor is served at once. Each floor comes once.", `def look(floor, direction, stops):
    return sorted(set(stops), key=lambda s: abs(s - floor))`, `assert look(5, 1, [3, 7, 9, 6]) == [6, 7, 9, 3]
assert look(5, -1, [3, 7, 9, 6]) == [3, 6, 7, 9]
assert look(5, 1, [5, 4, 4, 6]) == [5, 6, 4] and look(5, -1, [5, 4, 6]) == [5, 4, 6]
assert look(5, 1, [1, 2, 3]) == [3, 2, 1], "nothing ahead: turn at once"
assert look(0, 1, []) == []
import random
rng = random.Random(3)
for _ in range(200):
    stops = [rng.randrange(12) for _ in range(rng.randrange(8))]
    f, d = rng.randrange(12), rng.choice([1, -1])
    r = look(f, d, stops)
    assert sorted(r) == sorted(set(stops))
    signs = [x - y > 0 for y, x in zip([f, *r], r) if x != y]
    assert sum(a != b for a, b in zip(signs, signs[1:])) <= 1, "turns at most once"`, `def look(floor, direction, stops):
    stops = set(stops)
    ahead = [s for s in stops if (s - floor) * direction >= 0]
    behind = [s for s in stops if (s - floor) * direction < 0]
    return sorted(ahead, reverse=direction < 0) + sorted(behind, reverse=direction > 0)`],
  ["c", "The car", "Write `class Car(floor=0)` with `press(floor)` (inside), `call(floor, direction)` (outside, 1 or −1) and `step()`, which does exactly one thing and returns it: `\"close\"`, `\"open\"`, `\"idle\"`, `\"up\"` or `\"down\"`. Rules as in the lesson: with open doors only close; stop for wishes from inside and for calls in the direction of travel; if nothing lies ahead, also for a call in the opposite direction; delete only what was served; otherwise LOOK. A standing car prefers going up if there are wishes on both sides. `floor` is an attribute.", `class Car:
    def __init__(self, floor=0):
        self.floor, self.wishes = floor, []
    def press(self, floor):
        self.wishes.append(floor)
    def call(self, floor, direction):
        self.wishes.append(floor)
    def step(self):
        if not self.wishes:
            return "idle"
        if self.wishes[0] == self.floor:
            self.wishes.pop(0)
            return "open"
        up = self.wishes[0] > self.floor
        self.floor += 1 if up else -1
        return "up" if up else "down"`, `def stops(car, limit=500):
    out = []
    for _ in range(limit):
        before, what = car.floor, car.step()
        assert (car.floor != before) == (what in ("up", "down"))
        if what == "idle":
            return out
        if what == "open":
            out.append(car.floor)
            assert car.step() == "close", "after open comes close"
    raise AssertionError("does not come to an end")
c = Car()
assert c.step() == "idle"
c.call(2, -1)
assert [c.step() for _ in range(5)] == ["up", "up", "open", "close", "idle"]
c = Car(2)
c.press(8); c.step(); c.call(5, -1); c.call(6, 1)
assert stops(c) == [6, 8, 5], "do not stop at 5 on the way up"
c = Car(2)
c.press(5); c.call(5, -1); c.call(5, 1); c.call(9, -1)
assert stops(c) == [5, 9, 5], "both buttons on 5: two stops"
c = Car(4)
c.call(4, 1)
assert c.step() == "open" and c.floor == 4
c = Car(5)
for f in (3, 7, 7, 9): c.press(f)
assert stops(c) == [7, 9, 3]
import random
rng = random.Random(5)
for _ in range(150):
    c, want = Car(rng.randrange(10)), set()
    for _ in range(rng.randrange(1, 9)):
        f = rng.randrange(10)
        want.add(f)
        c.press(f) if rng.random() < .5 else c.call(f, rng.choice([1, -1]))
    assert set(stops(c)) == want`, `class Car:
    def __init__(self, floor=0):
        self.floor, self._way, self._open = floor, 0, False
        self._inside, self._calls = set(), set()

    def press(self, floor):
        self._inside.add(floor)

    def call(self, floor, direction):
        self._calls.add((floor, direction))

    def _ahead(self, way):
        wishes = self._inside | {f for f, _ in self._calls}
        return any((f - self.floor) * way > 0 for f in wishes)

    def step(self):
        if self._open:
            self._open = False
            return "close"
        served = None
        if (self.floor, self._way) in self._calls:
            served = self._way
        elif self._way == 0 or not self._ahead(self._way):
            served = next((d for d in (1, -1) if (self.floor, d) in self._calls), None)
        if served is not None or self.floor in self._inside:
            if served is not None:
                self._way = served
                self._calls.discard((self.floor, served))
            self._inside.discard(self.floor)
            self._open = True
            return "open"
        if not (self._inside or self._calls):
            self._way = 0
            return "idle"
        if self._way == 0 or not self._ahead(self._way):
            self._way = 1 if self._ahead(1) else -1
        self.floor += self._way
        return "up" if self._way == 1 else "down"`],
  ["c", "Traffic light", "The same pattern, another device. Write `class Light(green=3, yellow=1, red=2)`: `tick()` lets one second pass and returns the colour that is shown in **this** second. It begins with red. The order is red, green, yellow, red … `press()` (pedestrian): if it is green, it changes to yellow with the next `tick`; pressed at yellow or red, nothing happens. No `sleep`, no clock.", `import time

class Light:
    def __init__(self, green=3, yellow=1, red=2):
        self.times = {"red": red, "green": green, "yellow": yellow}
    def press(self):
        pass
    def tick(self):
        time.sleep(0.01)
        return "red"`, `def run(light, n):
    return "".join(light.tick()[0] for _ in range(n))
assert run(Light(), 14) == "rrgggyrrgggyrr"
assert run(Light(green=1, yellow=2, red=1), 9) == "rgyyrgyyr"
l = Light(green=5)
assert run(l, 3) == "rrg"
l.press()
assert run(l, 4) == "yrrg", "green ends early"
l = Light()
l.press()
assert run(l, 6) == "rrgggy", "pressed at the start: nothing happens"
l = Light(green=2)
run(l, 5)
l.press()
assert run(l, 5) == "rrggy", "pressed at yellow: nothing is remembered"
l = Light(green=9)
run(l, 3); l.press(); l.press()
assert run(l, 5) == "yrrgg"`, `class Light:
    NEXT = {"red": "green", "green": "yellow", "yellow": "red"}

    def __init__(self, green=3, yellow=1, red=2):
        self._times = {"red": red, "green": green, "yellow": yellow}
        self._colour, self._left = "red", red

    def press(self):
        if self._colour == "green":
            self._left = 0

    def tick(self):
        if self._left == 0:
            self._colour = self.NEXT[self._colour]
            self._left = self._times[self._colour]
        self._left -= 1
        return self._colour`],
],
/* == end py-lld-elevator == */
/* == py-lld-splitwise == */
'py-lld-splitwise': [
  ["m", "How is the balance of a person calculated?", ["Paid minus used","Used minus paid by others","The number of expenses","The largest open debt"], 0, "Above zero gets money, below zero owes it."],
  ["m", "Which sentence is true after every correct expense?", ["All balances are positive","The sum of all balances is zero","The payer has the largest balance","Each person has the same balance"], 1, "Exactly as much is added as is taken off."],
  ["m", "Why is one number per person better than a table of who owes whom?", ["It needs a database","It shows the history","Opposite debts cancel by themselves, and nothing has to be set off","It is more exact"], 2, "For settling nothing else is needed, if debts may be rearranged."],
  ["m", "How should amounts of money be stored here?", ["As float with two digits","As text","As a pair of floats","As whole numbers of cents"], 3, "`Decimal` would be possible as well. Float is not."],
  ["m", "100 cents are divided equally among 3 people. What is a right result?", ["34, 33, 33","33, 33, 33","34, 34, 34","33.33 each"], 0, "The shares must add up to 100."],
  ["m", "What is the largest remainder method?", ["The largest share is rounded down","Everybody gets the rounded down value, then those with the largest cut-off part get one cent more","The person who paid takes the rest","The rest is thrown away"], 1, "So no share is more than one cent away from the exact value."],
  ["m", "How are the kinds of splitting best written in Python?", ["As four subclasses of Expense","As an if chain in Group","As functions that make shares from an amount","As a metaclass"], 2, "`equally`, `by_weights`, `by_percent`, and exact amounts are given directly."],
  ["m", "What do “equally” and “by percent” have in common?", ["Both need float","Both have no rest","Nothing","Both are splitting by weights"], 3, "Weights 1, 1, 1 or weights that together give 100."],
  ["m", "Where does the check “the shares give the amount” belong?", ["In the expense itself, when it is created","In the user interface","In the settling","In a nightly job"], 0, "Then a wrong expense cannot exist at all."],
  ["m", "Why are the finished shares stored and not only “equally”?", ["It needs less memory","Old expenses keep their numbers, even if the rule for the rest changes","Otherwise it cannot be displayed","Functions cannot be stored"], 1, "And a member who joins later changes nothing in old expenses."],
  ["m", "Cem gives Ann 30 euros in cash. How is this entered?", ["By deleting the old expenses","With a class of its own and special rules","As an expense: Cem pays, Ann is the only one who shares","By setting both balances to zero"], 2, "Cem rises by 30, Ann falls by 30."],
  ["m", "An expense was wrong. What is the best way to remove it?", ["Delete it from the list","Correct the balances by hand","Begin a new group","Write a counter-entry"], 3, "So the history stays visible, and the sum stays zero."],
  ["m", "What is the truth in this design, and what is calculated?", ["The journal is the truth, the balances are calculated","The balances are the truth","Both are kept independently","The payments are the truth"], 0, "Kept balances are at most a copy for speed."],
  ["m", "How many payments does the simple method need at most for n people?", ["n²","n − 1","n / 2","2n"], 1, "Each payment brings at least one person to zero, the last one brings two."],
  ["m", "Is “the largest debtor pays the largest creditor” always minimal?", ["Yes","Yes, if the amounts are whole numbers","No, sometimes groups with sum zero save further payments","Only with two people"], 2, "+4 +3 −3 −2 −2: four instead of three."],
  ["m", "How is the smallest number of payments calculated?", ["With a heap","By sorting","With a depth-first search through the friends","n minus the largest number of groups whose sum is zero"], 3, "Finding these groups is NP-hard. With a bit mask it works for about 15 people."],
  ["m", "An additional currency is introduced. What is right?", ["The key of the balances is person and currency","Everything is converted to euros at once","The amounts are simply added","A float for the rate in the balance"], 0, "The sum is zero for each currency on its own."],
  ["m", "Two phones were offline. Why can their journals be joined easily?", ["They have the same clock","Entries with ids of their own are only added, and the order does not matter for the sum","Balances can be averaged","The last phone wins"], 1, "Sending twice does no harm either, because of the id."],
  ["m", "Why do debts not belong into a class `User`?", ["Users have no attributes","It would be too slow","Each expense would change several objects, and nobody would guard the sum","Dataclasses forbid it"], 2, "The rule belongs to the group, which knows all entries."],
  ["m", "Which test finds most errors here?", ["One expense with an even amount","A test of the display","A test with one person","Random expenses, after each one the sum is zero, and after the payments all are at zero"], 3, "It covers rests, special cases and settling at the same time."],
  ["o", `print(divmod(1000, 3), [333 + (i < 1) for i in range(3)], sum([333] * 3))`, ["(333, 1) [334, 333, 333] 999","(333, 1) [333, 333, 334] 1000","(333.3, 0) [334, 333, 333] 999","(3, 333) [334, 334, 333] 999"], 0, "The comparison counts as 1 for the first person only."],
  ["o", `print(0.1 + 0.2 == 0.3, 10 + 20 == 30, round(10 / 3, 2) * 3)`, ["True True 9.99","False True 9.99","False True 10.0","True True 10.0"], 1, "Cents are exact. Rounding each share loses a cent."],
  ["o", `from collections import Counter
b = Counter(ann=0, ben=0)
b["ann"] += 90
b.subtract({"ann": 30, "ben": 30, "cem": 30})
print(dict(b), sum(b.values()))`, ["{'ann': 60} 60","{'ann': 60, 'ben': 30, 'cem': 30} 120","{'ann': 60, 'ben': -30, 'cem': -30} 0","KeyError"], 2, "subtract also creates missing keys and keeps negative values."],
  ["o", `total, weights = 1000, {"a": 2, "b": 1}
whole = sum(weights.values())
print({p: total * w // whole for p, w in weights.items()}, {p: total * w % whole for p, w in weights.items()})`, ["{'a': 667, 'b': 333} {'a': 0, 'b': 0}","{'a': 666, 'b': 333} {'a': 1, 'b': 2}","{'a': 666.67, 'b': 333.33} {'a': 2, 'b': 1}","{'a': 666, 'b': 333} {'a': 2, 'b': 1}"], 3, "2000 = 3 · 666 + 2 and 1000 = 3 · 333 + 1. The larger remainder, a, gets the cent."],
  ["o", `b = {"ann": 60, "ben": -20, "cem": -40}
print(max(b, key=b.get), min(b, key=b.get), min(b["ann"], -b["cem"]))`, ["ann cem 40","ann ben 20","cem ann 60","60 -40 40"], 0, "With key=b.get the names are compared by their value."],
  ["o", `from dataclasses import dataclass
@dataclass(frozen=True)
class E:
    total: int
    shares: dict
    def __post_init__(self):
        if sum(self.shares.values()) != self.total:
            raise ValueError("sum")
e = E(10, {"a": 4, "b": 6})
e.shares["a"] = 99
print(e.shares["a"], e.total)`, ["4 10","99 10","FrozenInstanceError","ValueError: sum"], 1, "frozen protects only the attributes, not the dict inside. Store a copy or a `MappingProxyType`."],
  ["o", `mine, theirs = {1: "hotel", 2: "tea"}, {2: "tea", 3: "taxi"}
print(sorted(mine | theirs), len(mine) + len(theirs))`, ["[1, 2, 2, 3] 4","[1, 3] 4","[1, 2, 3] 4","TypeError"], 2, "The same id is there only once, sending twice does no harm."],
  ["o", `a = [("x", 5), ("y", -3), ("x", -2)]
def balances(entries):
    d = {}
    for k, v in entries:
        d[k] = d.get(k, 0) + v
    return d
print(balances(a) == balances(a[::-1]), balances(a))`, ["False {'x': 3, 'y': -3}","True {'x': -2, 'y': -3}","True {'x': 5, 'y': -3}","True {'x': 3, 'y': -3}"], 3, "Addition does not depend on the order, and dicts are compared without order."],
  ["o", `mask = 0b1011
print([i for i in range(4) if mask >> i & 1], mask & -mask, (mask ^ 0b0010) == 0b1001)`, ["[0, 1, 3] 1 True","[0, 2, 3] 1 True","[0, 1, 3] 8 False","[3, 1, 0] 1 True"], 0, "Bits are counted from the right. `mask & -mask` is the lowest one that is set."],
  ["o", `print(-1000 // 3, -1000 % 3, 1000 // 3)`, ["-333 -1 333","-334 2 333","-333 1 333","-334 -2 333"], 1, "// rounds down, also for negative numbers. Careful with counter-entries."],
  ["o", `from collections import Counter
x = Counter(a=5, b=-5)
print(+x, x["a"] + x["b"], x + Counter())`, ["Counter({'a': 5, 'b': -5}) 0 Counter({'a': 5, 'b': -5})","Counter({'a': 5}) 0 Counter({'a': 5, 'b': -5})","Counter({'a': 5}) 0 Counter({'a': 5})","Counter() 0 Counter()"], 2, "`+` on Counters drops debts. For balances use subtract or a loop."],
  ["o", `open_ = {"ann": 4, "ben": 3, "cem": -3, "dan": -2, "eve": -2}
n = 0
while max(open_.values()) > 0:
    c, d = max(open_, key=open_.get), min(open_, key=open_.get)
    x = min(open_[c], -open_[d])
    open_[c] -= x
    open_[d] += x
    n += 1
print(n, set(open_.values()))`, ["3 {0}","5 {0}","4 {0, 1}","4 {0}"], 3, "Not minimal: cem → ben, dan → ann, eve → ann would be three."],
  ["t", "Which questions do you ask at the beginning of “Design Splitwise”?", "How amounts can be divided, equally, exactly, by percent or weights. Whether there is one payer or several. Whether there are groups, one or more currencies, and whether expenses can be changed. And above all whether the app may rearrange the debts, so that somebody pays a person from whom he has borrowed nothing, because this decides whether one number per person is enough. I assume a group, one payer, one currency in whole cents, and rearranging is allowed. Real payments and user accounts are outside."],
  ["t", "Why does the design store one balance per person and not a table of pairs?", "If debts may be rearranged, only the balance matters: paid minus used. A table of pairs must set off opposite debts with each expense, needs n² entries, and the total is a loop. With one number an expense is two simple steps: the payer gets the amount added, each person has their share taken off. Whether the payer shares too makes no difference. The sum of all balances is then always zero, and this is a free check. If the pairs are needed for display, they can be calculated from the journal."],
  ["t", "How do you divide 100 euros by weights without losing a cent?", "I calculate in whole cents. First everybody gets the exact share rounded down, with whole-number division. Then I count how many cents are left, always fewer than there are people. These I give out one by one to the people with the largest cut-off remainder, and with equal remainders in a fixed order, for example by name, so that all devices calculate the same. The sum is then exact, and nobody is more than one cent away from the exact value. Float does not occur at all."],
  ["t", "Why functions and not subclasses for the kinds of splitting?", "A split is a calculation: from amount and people it makes a dict of person to cents. It has no state and only one operation, so a function is the natural form in Python. In addition equal and percent are only special cases of weights, so there is one real function and two short wrappers. With classes there would be a base class, four subclasses and perhaps a factory for the same thing. The expense then stores only the finished shares and does not know how they were calculated."],
  ["t", "Explain why a settlement does not need a class of its own.", "If Cem gives Ann 30 euros, Cem has paid 30, and the benefit goes to Ann alone. That is an expense with Cem as the payer and Ann as the only sharer. The usual calculation adds 30 to Cem and takes 30 from Ann, so the debt disappears and the sum stays zero. There is no additional branch in the balances. For the display a note or a kind is enough. It is a sign of a good model when a new case fits in without a special rule."],
  ["t", "Why do you keep a journal, and how do you delete an expense?", "From the journal I can calculate the balances at any time and explain where a number comes from. If I kept only balances, an error could never be found. I do not delete anything but write a counter-entry or mark the entry as cancelled with name and time, so changes stay visible to all. Changing is cancelling and entering anew. If calculating becomes too slow with very many entries, I store balances as a snapshot with the number of the last entry included, and continue from there."],
  ["t", "Describe the simple method for settling and give a bound for it.", "I take the person with the largest debt and the one with the largest credit. The debtor pays the smaller of the two amounts. Then at least one of them is at zero and is finished. I repeat this until nobody has a credit. As each payment finishes at least one person and the last one two, there are at most n minus one payments. With heaps it takes O(n log n), for small groups max and min in a loop are enough. For equal amounts I choose by name so that the proposal is always the same."],
  ["t", "Why is the smallest number of payments hard to find, and what do you do about it?", "If a group of people has the sum zero, it can settle internally and needs one payment fewer than it has people. So the minimum is n minus the largest possible number of such groups. Finding these is a form of the subset sum problem and NP-hard. For up to about fifteen people I can go through all subsets with a bit mask and dynamic programming. For larger groups I take the simple method, which never needs more than n minus one. I say clearly that it is not always minimal."],
  ["t", "Several phones work offline. How do you keep the group consistent?", "Phones send entries, no balances. Each entry gets a unique id from the phone, for example a UUID, so sending twice changes nothing. Joining is the union of the journals. As addition does not depend on the order, all phones calculate the same balances from the same entries. Changes are new entries too, counter-entry and new expense. A conflict remains only if two people change the same expense at the same time. Then both changes are visible, and the group decides, or the later one counts."],
  ["t", "Which tests do you write for this design?", "Single cases first: the payer does not share, an amount that cannot be divided evenly, percentages that do not give 100, shares with a wrong sum, an unknown person. Then a settlement that leads to zero. The most valuable one is a random test with a fixed seed: a hundred expenses with different amounts and splits, after each one the sum of the balances is zero. At the end I carry out the proposed payments and check that everybody is at zero and that there were at most n minus one payments."],
  ["c", "Split by weights", "Write `split(total, weights)`: `total` in whole cents (≥ 0), `weights` a dict person → whole number ≥ 0. Return a dict with **all** people and whole cents whose sum is exactly `total`. Rounded down first, then one cent more for the largest remainders; with equal remainders the one who comes first in the dict. All weights 0 or a negative one: `ValueError`.", `def split(total, weights):
    whole = sum(weights.values())
    return {p: round(total * w / whole) for p, w in weights.items()}`, `assert split(1000, {"a": 1, "b": 1, "c": 1}) == {"a": 334, "b": 333, "c": 333}
assert split(1000, {"a": 1, "b": 2}) == {"a": 333, "b": 667}, "b has the larger remainder"
assert split(5, {"a": 1, "b": 1}) == {"a": 3, "b": 2} and split(3, {"a": 1, "b": 1}) == {"a": 2, "b": 1}
assert split(100, {"a": 0, "b": 3}) == {"a": 0, "b": 100}
assert split(0, {"a": 1, "b": 1}) == {"a": 0, "b": 0}
assert split(10**18 + 1, {"a": 1, "b": 1}) == {"a": 5 * 10**17 + 1, "b": 5 * 10**17}, "no float"
for bad in ({"a": 0}, {"a": 2, "b": -1}, {}):
    try:
        split(10, bad)
    except ValueError:
        pass
    else:
        raise AssertionError(bad)
import random
rng = random.Random(1)
for _ in range(300):
    w = {i: rng.randrange(9) for i in range(rng.randrange(1, 7))}
    if sum(w.values()):
        t = rng.randrange(5000)
        r = split(t, w)
        assert sum(r.values()) == t and all(abs(r[p] * sum(w.values()) - t * w[p]) < sum(w.values()) for p in w)`, `def split(total, weights):
    whole = sum(weights.values())
    if whole <= 0 or min(weights.values()) < 0:
        raise ValueError("weights must be positive")
    shares = {p: total * w // whole for p, w in weights.items()}
    left = total - sum(shares.values())
    for p in sorted(weights, key=lambda p: -(total * weights[p] % whole))[:left]:
        shares[p] += 1
    return shares`],
  ["c", "The group", "Write `class Group(members)`. `expense(payer, shares)`: the payer has paid the sum of `shares` (dict person → cents); returns a number (0, 1, 2 …). `cancel(number)`: takes it back; a second time or unknown: `KeyError`. `balances()`: dict of all members. `settle()`: list of `(debtor, creditor, cents)`, at most n − 1, after which all are at zero; changes nothing itself. Unknown people: `ValueError`, and nothing is changed.", `class Group:
    def __init__(self, members):
        self.balance = {}
        self.entries = []
    def expense(self, payer, shares):
        self.entries.append((payer, shares))
        for person, cents in shares.items():
            self.balance[person] = self.balance.get(person, 0) - cents
            self.balance[payer] = self.balance.get(payer, 0) + cents
        return len(self.entries)
    def cancel(self, number):
        del self.entries[number]
    def balances(self):
        return self.balance
    def settle(self):
        return [(a, b, -x) for a, x in self.balance.items() for b in self.balance if x < 0 and a != b]`, `g = Group(["ann", "ben", "cem"])
assert g.balances() == {"ann": 0, "ben": 0, "cem": 0} and g.settle() == []
shares = {"ann": 3000, "ben": 3000, "cem": 3000}
assert g.expense("ann", shares) == 0
shares["cem"] = 1
assert g.expense("ben", {"ben": 1500, "cem": 1500}) == 1
assert g.balances() == {"ann": 6000, "ben": -1500, "cem": -4500}, "a changed dict outside must not matter"
g.balances()["ann"] = 7
assert g.balances()["ann"] == 6000
assert sorted(g.settle()) == [("ben", "ann", 1500), ("cem", "ann", 4500)] and g.balances()["ann"] == 6000
for payer, s in (("zoe", {"ann": 1}), ("ann", {"ann": 1, "zoe": 1})):
    try:
        g.expense(payer, s)
    except ValueError:
        pass
    else:
        raise AssertionError("unknown person")
g.cancel(1)
assert g.balances() == {"ann": 6000, "ben": -3000, "cem": -3000}
for n in (1, 9):
    try:
        g.cancel(n)
    except KeyError:
        pass
    else:
        raise AssertionError("cancelled twice or unknown")
assert g.expense("cem", {"ann": 3000}) == 2 and g.balances()["cem"] == 0
import random
rng, names = random.Random(2), list("abcdefg")
g = Group(names)
for _ in range(80):
    g.expense(rng.choice(names), {p: rng.randrange(1, 900) for p in rng.sample(names, rng.randrange(1, 7))})
    b = g.balances()
    assert sum(b.values()) == 0
    pays = g.settle()
    assert len(pays) <= 6 and all(x > 0 for _, _, x in pays)
    for d, c, x in pays:
        b[d] += x; b[c] -= x
    assert not any(b.values())`, `class Group:
    def __init__(self, members):
        self._members, self._journal, self._next = list(members), {}, 0

    def expense(self, payer, shares):
        if not {payer, *shares} <= set(self._members):
            raise ValueError("unknown person")
        number = self._next
        self._journal[number] = (payer, dict(shares))
        self._next += 1
        return number

    def cancel(self, number):
        del self._journal[number]

    def balances(self):
        result = dict.fromkeys(self._members, 0)
        for payer, shares in self._journal.values():
            result[payer] += sum(shares.values())
            for person, cents in shares.items():
                result[person] -= cents
        return result

    def settle(self):
        open_, payments = self.balances(), []
        while any(open_.values()):
            creditor, debtor = max(open_, key=open_.get), min(open_, key=open_.get)
            cents = min(open_[creditor], -open_[debtor])
            open_[creditor] -= cents
            open_[debtor] += cents
            payments.append((debtor, creditor, cents))
        return payments`],
  ["c", "The fewest payments", "Write `fewest(balances)`: `balances` is a list of whole numbers with sum 0 (at most 12 people). Return the smallest **number** of payments with which all come to zero. Idea: people with 0 do not count; n minus the largest number of groups with sum 0.", `def fewest(balances):
    open_, n = sorted(balances), 0
    while open_ and open_[-1] > 0:
        x = min(open_[-1], -open_[0])
        open_[-1] -= x
        open_[0] += x
        open_.sort()
        n += 1
    return n`, `assert fewest([]) == 0 and fewest([0, 0]) == 0 and fewest([5, -5]) == 1
assert fewest([4, 3, -3, -2, -2]) == 3, "groups {3, -3} and {4, -2, -2}"
assert fewest([6, -1, -2, -3]) == 3
assert fewest([1, 1, 1, -1, -1, -1]) == 3
assert fewest([10, 5, -7, -8]) == 3 and fewest([10, 5, -10, -5, 0]) == 2
assert fewest([8, 7, 3, -4, -5, -9]) == 5
import time
t = time.perf_counter()
assert fewest([9, 9, 9, 1, 1, 1, -5, -5, -5, -5, -5, -5]) == 9
assert time.perf_counter() - t < 5, "2 ** 12 subsets, not 12! orders"`, `def fewest(balances):
    b = [x for x in balances if x]
    n = len(b)
    total, best = [0] * (1 << n), [0] * (1 << n)
    for mask in range(1, 1 << n):
        low = mask & -mask
        total[mask] = total[mask ^ low] + b[low.bit_length() - 1]
        best[mask] = max(best[mask ^ (1 << i)] for i in range(n) if mask >> i & 1) + (total[mask] == 0)
    return n - best[-1]`],
],
/* == end py-lld-splitwise == */
/* == py-lld-movie-booking == */
'py-lld-movie-booking': [
  ["m", "What is the core of a design for booking cinema seats?", ["No seat may ever be sold twice, although paying takes time","A fast search for films","The class hierarchy of cinemas","The display of the seat map"], 0, "Everything else consists of lists that are easy to add."],
  ["m", "Why is a seat held for a limited time?", ["To save memory","It must not be sold to others while somebody pays, but not be blocked for ever either","Because the bank demands it","So that the seat map becomes more colourful"], 1, "Five to ten minutes are usual."],
  ["m", "What is the best unit for a lock here?", ["The whole system","One lock for each seat","One show","One lock for each user"], 2, "Different shows do not disturb each other, and several seats of one show need only one lock."],
  ["m", "Somebody wants F7, F8, F9, and F9 is taken. What should happen?", ["F7 and F8 are held","The nearest free seat is taken in place of F9","The request waits until F9 is free","Nothing is held, and the answer names F9"], 3, "All or nothing. The person then chooses anew."],
  ["m", "Why are `sold` and `held` with an end better than a field `status`?", ["Nobody has to change anything when a hold expires","Dicts are faster than objects","Strings cannot be compared","A field needs a lock"], 0, "Free is calculated from the facts and is never out of date."],
  ["m", "What is “lazy expiry”?", ["The hold is lengthened again and again","An expired entry is recognised only when somebody asks for it","A timer deletes it a little later","Holds never end"], 1, "Caches and Redis work like this too."],
  ["m", "What is the disadvantage of one timer per hold?", ["It ends too early","Timers do not work in Python","After a restart all timers are gone, and the seats stay blocked","Only one is allowed"], 2, "In addition there are thousands of them during a rush."],
  ["m", "Where does the payment take place?", ["Inside the lock of the show","Before the hold","After the film","Between hold and confirm, without a lock"], 3, "It takes seconds. Under the lock everybody would wait for the bank."],
  ["m", "What does “authorise first, capture later” achieve?", ["Money is taken only when the booking is certain","The payment becomes faster","The hold becomes unnecessary","The card is not checked"], 0, "If confirm fails, the authorisation is cancelled, and nothing has to be refunded."],
  ["m", "The client sends `confirm` twice because the first answer was lost. What should happen?", ["The second one raises an error","It gets the same booking again","A second booking is created","The seats are released"], 1, "Idempotent: calling twice acts like calling once."],
  ["m", "Why should the id of a hold be hard to guess?", ["So it is shorter","For sorting","Otherwise strangers could confirm or release the holds of others","Because databases demand it"], 2, "For example `secrets.token_urlsafe()`."],
  ["m", "Several servers. What replaces the lock in the class?", ["A longer hold","`threading.RLock`","A second table without an index","One UPDATE statement that checks and changes together"], 3, "The database puts competing changes to the same row one after the other."],
  ["m", "`UPDATE … WHERE seat IN ('F7','F8') AND free` changes one row. What do you do?", ["Roll back, since not all seats were free","Commit, one seat is better than none","Repeat until it is two","Delete the row"], 0, "Compare the number of changed rows with the number wanted."],
  ["m", "What is wrong with first `SELECT` and then `UPDATE … WHERE seat = 'F7'` without a condition?", ["SELECT is too slow","Between the two somebody else may have taken the seat","UPDATE needs an index","Nothing"], 1, "The check must be part of the change, or the row must be locked with SELECT … FOR UPDATE."],
  ["m", "Holds are in Redis, sales in the database. What protects the sale if Redis loses a hold?", ["A second Redis","A longer expiry","A unique index on show and seat in the table of sales","Nothing"], 2, "A quick lock may be wrong if a reliable check stands behind it."],
  ["m", "`release(hold)` is called after the hold has expired, and somebody else holds the seat now. What must be checked?", ["Whether the show is sold out","Whether the user is the same","Nothing","Whether the seat is still held by exactly this hold"], 3, "Otherwise you release the hold of another person."],
  ["m", "When is the price fixed?", ["When the hold is made","When the film begins","When the seat map is displayed","After the payment"], 0, "So it cannot change while somebody is paying."],
  ["m", "Ten thousand people want 200 seats at noon. What helps?", ["One lock per seat","A waiting room that lets in only a few at a time","Longer holds","More servers alone"], 1, "No technique makes more seats. The crowd must be kept away from the core."],
  ["m", "Why not a class `Seat` that has its own lock?", ["Classes cannot have locks","It needs too many lines","Several seats would need several locks, and deadlocks threaten","The seat map would be wrong"], 2, "One lock per show is simpler and quick enough."],
  ["m", "Which test proves most?", ["One person buys one seat","The seat map is drawn","The film has a title","Many threads want overlapping seats, and at the end no seat is in two bookings"], 3, "With a clock that jumps, holds expire in between as well."],
  ["o", `held, sold = {"F7": 300}, {"F8"}
def free(seat, now):
    return seat not in sold and held.get(seat, 0) <= now
print([free(s, 299) for s in ("F7", "F8", "F9")], free("F7", 300))`, ["[False, False, True] True","[False, False, True] False","[True, False, True] True","[False, True, True] True"], 0, "At the end itself the hold no longer counts, because of `<=`."],
  ["o", `seats = ["F7", "F8", "F7"]
print(tuple(dict.fromkeys(seats)), len(set(seats)))`, ["('F7', 'F8', 'F7') 2","('F7', 'F8') 2","{'F7': None, 'F8': None} 2","('F8', 'F7') 3"], 1, "The keys of a dict are unique and keep their order."],
  ["o", `taken = {"F8"}
def hold(seats):
    done = []
    for s in seats:
        if s in taken:
            return done
        taken.add(s); done.append(s)
    return done
print(hold(["F6", "F7", "F8"]), sorted(taken))`, ["[] ['F8']","['F6', 'F7', 'F8'] ['F6', 'F7', 'F8']","['F6', 'F7'] ['F6', 'F7', 'F8']","[] ['F6', 'F7', 'F8']"], 2, "Two seats stay behind although the group did not get what it wanted. First check all."],
  ["o", `bookings = {}
def confirm(id):
    if id not in bookings:
        bookings[id] = len(bookings) + 1
    return bookings[id]
print(confirm("h1"), confirm("h2"), confirm("h1"), len(bookings))`, ["1 2 3 3","1 2 2 2","1 1 1 1","1 2 1 2"], 3, "Asked twice, the same answer. That is idempotent."],
  ["o", `import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE seat (name TEXT, hold TEXT)")
db.executemany("INSERT INTO seat VALUES (?, ?)", [("F1", None), ("F2", "h1"), ("F3", None)])
c = db.execute("UPDATE seat SET hold = 'h2' WHERE name IN ('F1', 'F2') AND hold IS NULL")
print(c.rowcount, db.execute("SELECT count(*) FROM seat WHERE hold = 'h2'").fetchone())`, ["1 (1,)","2 (2,)","1 1","0 (0,)"], 0, "Only F1 was free. rowcount tells it."],
  ["o", `import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE sold (show INT, seat TEXT, UNIQUE (show, seat))")
db.execute("INSERT INTO sold VALUES (7, 'F7')")
for row in ((8, "F7"), (7, "F7")):
    try:
        db.execute("INSERT INTO sold VALUES (?, ?)", row)
        print("ok", end=" ")
    except sqlite3.IntegrityError:
        print("refused", end=" ")`, ["ok ok","ok refused","refused refused","refused ok"], 1, "Another show is another pair. The same pair is refused."],
  ["o", `from dataclasses import dataclass
@dataclass(frozen=True)
class Hold:
    id: str
    seats: tuple
a, b = Hold("h1", ("F7",)), Hold("h1", ("F7",))
print(a == b, a is b, len({a, b}))`, ["True True 1","False False 2","True False 1","True False 2"], 2, "A frozen dataclass is compared by its values and can be hashed."],
  ["o", `held = dict.fromkeys(("F7", "F8"), "h1")
held["F8"] = "h2"
for s in ("F7", "F8"):
    if held.get(s) == "h1":
        del held[s]
print(held)`, ["{}","{'F7': 'h1'}","{'F7': 'h1', 'F8': 'h2'}","{'F8': 'h2'}"], 3, "Only the own hold is released. F8 already belongs to somebody else."],
  ["o", `def buy(ok):
    log = ["hold"]
    try:
        log.append("authorise")
        if not ok:
            raise ValueError
        log.append("confirm")
    except ValueError:
        log.append("cancel")
    else:
        log.append("capture")
    return log
print(buy(True)[-1], buy(False)[-1], len(buy(False)))`, ["capture cancel 3","capture cancel 4","confirm cancel 3","capture confirm 3"], 0, "else runs only without an error. Without a booking no money is taken."],
  ["o", `from threading import Lock, RLock
def inner(lock):
    ok = lock.acquire(blocking=False)
    if ok: lock.release()
    return ok
a, b = Lock(), RLock()
with a, b:
    print(inner(a), inner(b))`, ["True True","False True","False False","True False"], 1, "In an RLock the same thread may enter again, so `confirm` can call `release`."],
  ["o", `row = "..h##..."
print(row.count("."), [i for i in range(len(row)) if row[i:i + 2] == ".."], row.replace("h", ".").index("#"))`, ["5 [0, 5] 3","5 [0, 5, 6, 7] 3","5 [0, 5, 6] 3","4 [0, 5, 6] 2"], 2, "Two free seats side by side begin at 0, 5 and 6."],
  ["o", `marks = ", ".join("?" * 3)
seats = ["F1", "F2", "F3"]
print(f"seat IN ({marks})", ("h1", 300, *seats, 0))`, ["seat IN (?, ?, ?) ('h1', 300, ['F1', 'F2', 'F3'], 0)","seat IN (???) ('h1', 300, 'F1', 'F2', 'F3', 0)","seat IN (F1, F2, F3) ('h1', 300, 0)","seat IN (?, ?, ?) ('h1', 300, 'F1', 'F2', 'F3', 0)"], 3, "One question mark for each value. Values never get into the SQL text themselves."],
  ["t", "How do you limit the task “Design BookMyShow”, and which questions do you ask?", "I say that I design the booking of one show: choose seats, hold, pay, book, cancel. Films, cinemas and search are data that I only read. Then I ask whether the customer chooses the seats, how many at most, how long a hold lasts, whether prices depend on the row, what happens with a failed payment and whether it must run on several servers. I assume ten seats, all or nothing, five minutes, and a payment service from outside that is slow. That leaves a small core which contains the difficult part."],
  ["t", "Why are three states necessary, and how do you store them?", "Free and sold are not enough, since minutes pass between choosing and paying. In this time nobody else may take the seat, but if the customer disappears, it must become free again. So there is held, with an owner and an end. I do not store a status field but the facts: a dict of sold seats with the booking and a dict of held seats with the hold. A seat is free if it is not sold and has no hold that is still valid. This is calculated and is therefore never out of date."],
  ["t", "How do holds expire in your design, and why not with timers?", "Each hold contains the time when it ends. Whoever asks whether a seat is free compares this time with now. After that the hold simply does not count, without anybody having done anything. Timers would be one per hold, would run in threads of their own and would be gone after a restart, so that seats stay blocked. Old entries are overwritten by the next hold or removed by a small job. This job may be late, because it only frees memory and decides nothing."],
  ["t", "Describe the way from choosing to the finished booking, with the payment.", "First hold checks under the lock whether all seats are free and gives a hold with an id and an end. Then the payment is authorised without a lock, which can take seconds. Then confirm checks under the lock whether the hold is still valid and turns it into a booking. Only now is the money captured. If the payment is refused, the hold is released. If confirm fails because the time is up, the authorisation is cancelled. So money is never taken without a seat, and no seat is sold twice."],
  ["t", "What does idempotent mean for `confirm`, and how do you achieve it?", "Calling it several times with the same hold has the same effect as calling it once. This is needed because a client does not know after a lost connection whether the booking worked, and tries again. I store the booking under the id of the hold. If confirm comes with an id that already has a booking, I return this booking and do nothing else. Without this the customer would see an error although they have the seats, or in a bad design would be booked twice. The same id is passed to the payment service."],
  ["t", "How does the rule “no seat twice” work with several servers?", "The state is in the database, one row per show and seat. Holding is a single UPDATE that contains the condition in its WHERE part: not booked, and no valid hold. The database runs competing changes to the same rows one after the other, so the second one no longer finds the condition fulfilled. I compare the number of changed rows with the number of seats and roll back if some are missing. In addition a unique index on show and seat in the table of sales protects against errors in my own code."],
  ["t", "What speaks for and against keeping holds in Redis?", "For it: it is very fast, takes load off the database, and entries expire by themselves with SET NX EX. Against it: several seats at once need a script so that it is all or nothing, there is one more system that can fail, and after a failure holds may be lost. So Redis must not have the last word. The sale goes into the database with a unique index. Then an error costs at most a disappointed customer, whose payment is cancelled, and never two people on one seat. For normal load the database alone is enough."],
  ["t", "Why does the payment not belong under the lock, and what follows from this?", "The bank needs seconds, sometimes it does not answer at all. As long as the lock is held, nobody else could book this show or even see the seat map. So holding and confirming are two short steps, with the payment in between. From this it follows that the hold may expire during the payment. I make this rare by lengthening the hold once when the payment begins, longer than the time limit of the bank. And I treat it when it does happen: the authorisation is cancelled or the amount refunded, automatically and with a record."],
  ["t", "How do you add the rule that no single seat may be left empty?", "That is a rule for choosing and does not concern holding itself. I write a function that gets the row with the state of the seats and the wanted seats, and says whether a gap of exactly one seat would arise that was not there before. The show gets a list of such functions and calls them before the hold, under the lock, since the row must not change in between. Special cases have to be discussed: when hardly any seats are left, the rule must not make buying impossible."],
  ["t", "Which test do you write to show that no seat is sold twice?", "I create a show with few seats and twenty threads that try to hold random overlapping groups, some confirm, some release, some let the hold expire. The clock is a function that I move forward in the test, so holds end in between without waiting. At the end I collect the seats of all bookings and check that none occurs twice and that the seat map fits. With a barrier all begin at the same time. I run it with several fixed seeds. In addition single tests for the exact moment of the end."],
  ["c", "The show", "Write `class Show(seats, clock, seconds=300)`. `hold(seats)` → id (any hashable value, never used twice); if one of them is not free: `ValueError`, and **nothing** is held; unknown seat: `KeyError`. `confirm(id)` → list of the seats, sells them; asked again with the same id: the same answer; expired, released or unknown: `ValueError`. `release(id)`: gives up a hold; does nothing if it has expired or is sold. `free()` → sorted list of the free seats. A hold ends exactly when `clock() >= start + seconds`.", `class Show:
    def __init__(self, seats, clock, seconds=300):
        self.status = dict.fromkeys(seats, "free")
        self.holds = {}
    def hold(self, seats):
        for s in seats:
            if self.status[s] != "free":
                raise ValueError(s)
            self.status[s] = "held"
        self.holds[len(self.holds)] = seats
        return len(self.holds) - 1
    def confirm(self, id):
        for s in self.holds[id]:
            self.status[s] = "sold"
        return self.holds[id]
    def release(self, id):
        for s in self.holds[id]:
            self.status[s] = "free"
    def free(self):
        return sorted(s for s in self.status if self.status[s] == "free")`, `now = [0]
def bad(kind, f, *a):
    try:
        f(*a)
    except kind:
        return True
    return False
s = Show(["a", "b", "c", "d"], lambda: now[0])
h1 = s.hold(["b", "c"])
assert s.free() == ["a", "d"]
assert bad(ValueError, s.hold, ["a", "b"]) and s.free() == ["a", "d"], "all or nothing"
assert bad(KeyError, s.hold, ["a", "z"]) and s.free() == ["a", "d"]
now[0] = 299
assert s.free() == ["a", "d"]
now[0] = 300
assert s.free() == ["a", "b", "c", "d"], "expired without a timer"
assert bad(ValueError, s.confirm, h1), "too late"
h2 = s.hold(["c"])
s.release(h1)
assert s.free() == ["a", "b", "d"], "do not release the hold of somebody else"
assert h2 != h1 and list(s.confirm(h2)) == ["c"] and list(s.confirm(h2)) == ["c"]
now[0] = 9000
assert s.free() == ["a", "b", "d"] and list(s.confirm(h2)) == ["c"], "sold stays sold"
s.release(h2)
assert s.free() == ["a", "b", "d"]
h3 = s.hold(["a"])
s.release(h3)
assert s.free() == ["a", "b", "d"] and bad(ValueError, s.confirm, h3) and bad(ValueError, s.confirm, "nonsense")`, `from itertools import count

class Show:
    def __init__(self, seats, clock, seconds=300):
        self._seats, self._clock, self._seconds = set(seats), clock, seconds
        self._ids, self._holds, self._held, self._sold = count(1), {}, {}, {}

    def _valid(self, id):
        return id in self._holds and self._clock() < self._holds[id][1]

    def _is_free(self, seat):
        if seat not in self._seats:
            raise KeyError(seat)
        return seat not in self._sold and not self._valid(self._held.get(seat))

    def hold(self, seats):
        seats = list(dict.fromkeys(seats))
        if not all([self._is_free(s) for s in seats]):
            raise ValueError("not all seats are free")
        id = next(self._ids)
        self._holds[id] = seats, self._clock() + self._seconds
        self._held.update(dict.fromkeys(seats, id))
        return id

    def confirm(self, id):
        done = [s for s, owner in self._sold.items() if owner == id]
        if done:
            return done
        if not self._valid(id):
            raise ValueError("no valid hold")
        seats, _ = self._holds.pop(id)
        self._sold.update(dict.fromkeys(seats, id))
        return seats

    def release(self, id):
        self._holds.pop(id, None)

    def free(self):
        return sorted(s for s in self._seats if self._is_free(s))`],
  ["c", "Seats side by side", "Write `best(row, n)`: `row` is a string, `.` free, anything else taken. Return the start index of `n` free seats side by side whose middle is nearest to the middle of the row; equally near: the left one; none: None. `n < 1`: `ValueError`.", `def best(row, n):
    i = row.find("." * n)
    return i if i >= 0 else None`, `assert best("........", 2) == 3 and best(".........", 1) == 4 and best("........", 8) == 0
assert best("...##...", 2) == 1, "0 and 6 are farther away, 1 and 5 equally near"
assert best("..#.#...", 2) == 5 and best("#.#.#", 2) is None and best("", 1) is None
assert best("....#", 2) == 1 and best("x..h....", 2) in (4,), "h is held, x is sold"
assert best("........", 3) == 2
for n in (0, -1):
    try:
        best("...", n)
    except ValueError:
        pass
    else:
        raise AssertionError("n < 1")`, `def best(row, n):
    if n < 1:
        raise ValueError("at least one seat")
    starts = [i for i in range(len(row) - n + 1) if row[i:i + n] == "." * n]
    return min(starts, key=lambda i: abs(2 * i + n - len(row)), default=None)`],
  ["c", "One statement", "The table is `seat(name TEXT PRIMARY KEY, hold TEXT, until INT, sold INT DEFAULT 0)`. Write `hold(db, id, names, now, seconds)` → True if **all** seats could be held (not sold, and no hold or one with `until <= now`), otherwise False without any change; and `sell(db, id, now)` → number of seats sold, which are held by `id` with `until > now`. No `SELECT` in front: check and change in one `UPDATE`, compare `rowcount`. Finish with commit or rollback.", `def hold(db, id, names, now, seconds):
    for name in names:
        row = db.execute("SELECT hold FROM seat WHERE name = ?", (name,)).fetchone()
        if row[0] is not None:
            return False
        db.execute("UPDATE seat SET hold = ?, until = ? WHERE name = ?", (id, now + seconds, name))
    return True

def sell(db, id, now):
    return db.execute("UPDATE seat SET sold = 1 WHERE hold = ?", (id,)).rowcount`, `import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE seat (name TEXT PRIMARY KEY, hold TEXT, until INT, sold INT DEFAULT 0)")
db.executemany("INSERT INTO seat (name) VALUES (?)", [(c,) for c in "abcde"])
db.commit()
seen = []
db.set_trace_callback(lambda q: seen.append(q.strip().upper()))
def state():
    return db.execute("SELECT name, hold, sold FROM seat ORDER BY name").fetchall()
assert hold(db, "h1", ["b", "c"], 0, 300) is True and not db.in_transaction
assert not any(q.startswith("SELECT") for q in seen), "check inside the UPDATE"
before = state()
assert hold(db, "h2", ["a", "b"], 10, 300) is False and state() == before and not db.in_transaction
assert sell(db, "h1", 300) == 0, "too late: until is 300"
assert hold(db, "h3", ["c", "d"], 300, 300) is True
assert sell(db, "h1", 100) == 1, "only b still belongs to h1"
assert sell(db, "h3", 599) == 2 and sell(db, "nobody", 0) == 0
assert hold(db, "h4", ["b"], 99999, 10) is False, "sold stays sold"
assert hold(db, "h5", ["a", "e"], 99999, 10) is True and not db.in_transaction
assert hold(db, "x'; DROP TABLE seat; --", ["a"], 999999, 10) is True and len(state()) == 5`, `def hold(db, id, names, now, seconds):
    marks = ", ".join("?" * len(names))
    changed = db.execute(
        f"""UPDATE seat SET hold = ?, until = ?
            WHERE name IN ({marks}) AND sold = 0 AND (hold IS NULL OR until <= ?)""",
        (id, now + seconds, *names, now)).rowcount
    if changed == len(names):
        db.commit()
        return True
    db.rollback()
    return False

def sell(db, id, now):
    changed = db.execute("UPDATE seat SET sold = 1 WHERE hold = ? AND until > ? AND sold = 0", (id, now)).rowcount
    db.commit()
    return changed`],
],
/* == end py-lld-movie-booking == */
/* == py-lld-vending-machine == */
'py-lld-vending-machine': [
  ["m", "What is the best first step in “Design a vending machine”?", ["A table of states and events","A class for each coin","The user interface","The database"], 0, "Each cell is a question that must be answered."],
  ["m", "When does a situation deserve a state of its own?", ["Whenever the amount changes","When an event is answered differently there","For each product","When a method is long"], 1, "“Price reached” follows from the amount and needs no state."],
  ["m", "Three flags `has_paid`, `is_dispensing`, `is_broken`. What is the problem?", ["Booleans are slow","Flags cannot be tested","Eight combinations are possible, and only a few make sense","They need a lock"], 2, "One field with an enum makes impossible combinations impossible."],
  ["m", "When do state classes pay off?", ["Always","With more than one product","When there is a sensor","When there are many states, each with behaviour and data of its own"], 3, "With four simple states a check at the beginning of each method is clearer."],
  ["m", "Which event ends the state `DISPENSING`?", ["The report of the sensor: fallen or jammed","The next coin","A cancel","A timer in the display"], 0, "Something from outside is awaited, that is why it is a state."],
  ["m", "Why does the slot have the price and not the product?", ["Products are frozen","The same product may cost different amounts in different slots or machines","To save memory","Because of the change"], 1, "The machine only needs a name from the product."],
  ["m", "Which four checks come before a sale?", ["Coin, cable, display, light","Name, colour, weight, price","Code, stock, money, change","User, card, limit, code"], 2, "All before the first change."],
  ["m", "Why does “always the largest coin” fail for 60 cents with one 50 and three 20?", ["60 is not a multiple of 50","The coins are not sorted","There are too few coins","After the 50 there is no 10, though 20 + 20 + 20 would work"], 3, "With a limited supply you have to be able to go back."],
  ["m", "With an unlimited supply of euro coins, what does the simple method give?", ["The fewest coins","Sometimes nothing","Always 1-cent coins","The most coins"], 0, "It works for this set of coins, but not for every one: 6 with the coins 4, 3 and 1 gives 4 + 1 + 1 in place of 3 + 3."],
  ["m", "When may the inserted money be booked into the box?", ["When it is inserted","When the product has fallen","When the button is pressed","At the end of the day"], 1, "Until then the sale can still fail."],
  ["m", "The product is jammed. What is the right reaction?", ["Keep the money and call the service","Turn again until it works","Give all the coins back and lock the slot","Hand out another product"], 2, "The coins were kept separately until then, so this is easy."],
  ["m", "Why does `make_change` also get the inserted coins?", ["For the statistics","Because they are sorted","So the box becomes empty","Otherwise change could fail although the buyer has just inserted suitable coins"], 3, "Price 50, paid 50 + 50: one 50 goes back, even with an empty box."],
  ["m", "What should happen if no change is possible?", ["Refuse the sale, the money stays in and can be cancelled","Keep the difference silently","Hand out the product for free","Switch the machine off"], 0, "And show the lamp “exact amount only” beforehand."],
  ["m", "What does a coin do while the machine is dispensing?", ["It is added to the box","It falls through and is returned","It ends the dispensing","It is an error in the program"], 1, "A cell of the table that is often forgotten."],
  ["m", "`match state:` with `case IDLE:`, where IDLE is a simple variable. What happens?", ["It compares with IDLE","NameError","The value is bound to the name IDLE, the case always matches","It compares only the type"], 2, "Write `State.IDLE`. Only names with a dot are compared."],
  ["m", "What does `case _:` at the end mean in the table?", ["An error in Python","The state after the next one","A break","Everything that is not listed is refused"], 3, "What is not expressly allowed is forbidden."],
  ["m", "Cards are to be accepted as well. What is a good step?", ["A role `Payment` with two versions, coins and card","A second machine","A flag `is_card` in each method","Coins for each card amount"], 0, "Now there really are two versions, so a Protocol is worthwhile."],
  ["m", "Which sentence must be true after every event?", ["The box is not empty","Money put in = box + inserted + paid out","The state is IDLE","The number of products falls"], 1, "It finds nearly every error in the money, even in cases nobody has thought of."],
  ["m", "Why do the methods return values and print nothing?", ["print is too slow","print is not thread-safe","The caller decides about the display, and tests can check the values","Because of the enum"], 2, "A class for the machine should not know the display."],
  ["m", "Events as small dataclasses: what do you gain?", ["Less memory","No states are needed","They are faster than methods","They can be stored and repeated, and a test is a list of events"], 3, "For this a bit more code is needed than for single methods."],
  ["o", `from enum import Enum
class State(Enum):
    IDLE = "idle"
    PAID = "paid"
print(State("paid").name, State.IDLE == "idle", State.IDLE is State["IDLE"])`, ["PAID False True","paid True True","PAID True True","PAID False False"], 0, "A normal Enum is not equal to its value. By name it is the same object."],
  ["o", `def greedy(amount, coins):
    out = []
    for c in sorted(coins, reverse=True):
        while amount >= c and coins[c]:
            coins[c] -= 1
            amount -= c
            out.append(c)
    return out, amount
print(greedy(60, {50: 1, 20: 3}))`, ["([20, 20, 20], 0)","([50], 10)","([50, 20], 0)","([], 60)"], 1, "10 remain, although three 20s would have worked."],
  ["o", `from collections import Counter
box, paid = Counter({50: 1}), Counter({50: 2})
rest = box + paid - Counter({50: 1})
print(rest, sum(c * n for c, n in rest.items()))`, ["Counter({50: 3}) 150","Counter({50: 1}) 50","Counter({50: 2}) 100","Counter({100: 1}) 100"], 2, "One coin was in the box, two were inserted, one goes back: two of 50 remain, 100 in all."],
  ["o", `from collections import Counter
c = Counter({20: 1}) - Counter({20: 3, 50: 1})
print(c, c[20])`, ["Counter({20: -2, 50: -1}) -2","Counter({20: 0}) 0","ValueError","Counter() 0"], 3, "Minus on Counters drops everything that is not positive. So check before you take coins."],
  ["o", `def f(x):
    match x:
        case 10 | 50 as v:
            return v
        case int():
            return "other"
        case _:
            return "no coin"
print(f(50), f(7), f("50"))`, ["50 other no coin","50 7 50","50 other 50","True other no coin"], 0, "The text \"50\" is not equal to the number 50 and is no int."],
  ["o", `from dataclasses import dataclass
@dataclass(frozen=True)
class Coin:
    value: int
def f(state, event):
    match state, event:
        case "idle", Coin(v) if v > 10:
            return f"take {v}"
        case _, Coin(v):
            return f"return {v}"
        case _:
            return "refused"
print(f("idle", Coin(20)), f("idle", Coin(5)), f("busy", None), sep=", ")`, ["take 20, take 5, refused","take 20, return 5, refused","take 20, refused, refused","return 20, return 5, refused"], 1, "If the guard is false, the next case is tried."],
  ["o", `calls = []
def solve(rest, coins):
    calls.append(rest)
    if rest == 0: return []
    for c in coins:
        if c <= rest:
            r = solve(rest - c, [x for x in coins if x <= c])
            if r is not None: return [c] + r
    return None
print(solve(6, [4, 3]), calls)`, ["[4] [6, 2]","None [6, 2, 3, 0]","[3, 3] [6, 2, 3, 0]","[3, 3] [6, 3, 0]"], 2, "First 4, a dead end with 2 left. Then back, and 3 + 3."],
  ["o", `class Refused(Exception): ...
state = "idle"
def choose():
    if state != "paid":
        raise Refused(f"not while {state}")
    return "ok"
try:
    choose()
except Refused as e:
    state = "paid"
    print(e, choose())`, ["not while paid ok","not while idle not while idle","ok ok","not while idle ok"], 3, "The message was made before the state changed."],
  ["o", `from dataclasses import dataclass
@dataclass
class Slot:
    name: str
    count: int
a = Slot("nuts", 1)
slots = {"14": a, "15": a}
slots["14"].count -= 1
print(slots["15"].count, slots["14"] == Slot("nuts", 0))`, ["0 True","1 True","0 False","1 False"], 0, "Both codes point to the same slot. Dataclasses are compared by their values."],
  ["o", `def change_steps(amount, coin, have):
    return list(range(min(amount // coin, have), -1, -1))
print(change_steps(60, 50, 1), change_steps(60, 20, 2), change_steps(10, 50, 3))`, ["[1] [2, 1] []","[1, 0] [2, 1, 0] [0]","[1, 0] [3, 2, 1, 0] [0]","[0, 1] [0, 1, 2] [0]"], 1, "From as many as possible down to 0, limited by the supply."],
  ["o", `from enum import Enum, auto
class S(Enum):
    IDLE = auto()
    PAID = auto()
table = {(S.IDLE, "coin"): S.PAID, (S.PAID, "cancel"): S.IDLE}
s = S.IDLE
for e in ("cancel", "coin", "coin", "cancel"):
    s = table.get((s, e), s)
    print(s.name, end=" ")`, ["IDLE PAID IDLE IDLE","KeyError","IDLE PAID PAID IDLE","PAID PAID PAID IDLE"], 2, "A pair that is not listed leaves the state as it is."],
  ["o", `paid = {50: 2, 100: 1}
back = dict(paid)
paid.clear()
print(back, sum(c * n for c, n in back.items()), bool(paid))`, ["{} 0 False","{50: 2, 100: 1} 150 False","{50: 2, 100: 1} 200 True","{50: 2, 100: 1} 200 False"], 3, "The copy was made before. Without `dict(...)` both names would be the same object."],
  ["t", "How do you begin the task “Design a vending machine”?", "I collect the events from outside, coin, choice, cancel, and the reports of the sensor, and the states in which the machine waits for something. From this I make a table and answer each cell, for example what a coin does while a product is being handed out. Most cells say refuse. So all special cases are on the board before there is code, and the interviewer can correct my assumptions. Only then do I decide on the form in Python and write the way from paying in to handing out."],
  ["t", "Compare three ways of writing the states in Python.", "First, each method checks at the beginning whether the state is allowed. That is short and suits few states. Second, one method with match on the pair of state and event, then the whole table can be read in one place, and everything not listed is refused. Third, the state pattern, a class per state with one method per event, to which the machine passes on. That is worth it when the states have much behaviour or data of their own or new ones are added often. For four simple states I would choose the first or the second."],
  ["t", "Why is giving change difficult here, and how do you solve it?", "The supply of coins is limited. Always taking the largest coin can end in a dead end, for example 60 cents with one 50 and three 20: after the 50 a 10 is missing. I go through the kinds of coin from large to small and try for each the largest possible number first, then one fewer, and solve the rest recursively. If a way does not work out, I go back. With at most eight kinds of coin this is quick, and I can remember hopeless combinations. If there is no solution, the sale is refused beforehand."],
  ["t", "In which order does a sale proceed, and why?", "First check everything: slot exists, not empty, money is enough, change is possible. Then change to the state dispensing and turn the spiral. Only when the sensor reports that the product has fallen do I lower the number, put the inserted coins into the box and give change. If it is jammed, all the inserted coins go back and the slot is locked. The coins are kept separately until then. So the buyer never pays for something that has not come, and the machine never hands out without money."],
  ["t", "What advantages does an enum for the state have over several flags?", "With three flags there are eight combinations, but the machine knows only three or four sensible situations. Each method would have to set several flags correctly, and if one is forgotten, something impossible arises, for example paid and resting at the same time. With one field there is exactly one state at any time, and a change is one assignment. It can be displayed and written into a log. In addition match and the type checker can point out states that have not been handled."],
  ["t", "What do you test in a vending machine?", "The edges: exact amount, one cent too little, the last piece, sold out, change that needs going back, change from the coins just inserted, cancel in each state, jammed. And two sentences that always hold: the money put in equals box plus inserted plus paid out, and the number of products in the slots plus the number handed out is constant. I check these after each of several thousand random events with a fixed seed. In this way all cells of the table are visited, even those I did not think of."],
  ["t", "How do you add payment by card?", "I introduce a role for payment that the machine uses: how much is available, collect the price, give everything back. Coins and card are two versions. For the card the amount is authorised, and only when the product has fallen is it collected; if it jams, the authorisation is cancelled. The states remain the same, because the order of check, dispense, book also holds for cards. I introduce the Protocol only now, because now there really are two versions. Before that it would have been preparation for something uncertain."],
  ["t", "How do you deal with a machine that cannot give change?", "Before the buyer pays, the machine should show that it only takes the exact amount. I calculate this from the box, the prices and the usual coins, as a query that changes nothing. If somebody pays too much nevertheless and no change is possible, I refuse the sale with a clear error, and the money stays in. The buyer can insert smaller coins, choose something else or cancel, and then gets exactly their own coins back. Keeping the difference silently is not an option."],
  ["t", "What are the advantages and disadvantages of events as objects with `match`?", "The transitions stand in one place like the table on the board, and the case takes values out of the events. Everything that is not listed ends in the last case and is refused. Events can be logged, repeated and sent over a network, and a test is simply a list of them. On the other hand one method grows with each transition, so the branches should only call small helpers. And one must know the trap that a simple name in a case binds the value instead of comparing with it."],
  ["t", "To which other tasks can this design be transferred?", "To all in which a thing has a status and only certain events are allowed: orders, payments, parcels, support tickets, doors with a badge, a phone call. There I also draw states and events, forbid everything that is not listed, and look for sentences that always hold. In web applications the state then stands in a database, and the change is an UPDATE with the old state in the condition, so two requests cannot carry out the same transition twice. The history of transitions is often stored as well."],
  ["c", "Change from a limited supply", "Write `make_change(amount, coins)`: `coins` is a dict coin → number. Return a dict coin → number (only numbers > 0) with the exact sum that takes no more than is there, or None. Try many large coins first and go back if it does not work out. `coins` is not changed. It must also be quick for hopeless cases.", `def make_change(amount, coins):
    out = {}
    for c in sorted(coins, reverse=True):
        n = min(amount // c, coins[c])
        if n:
            out[c] = n
            amount -= n * c
    return out if amount == 0 else None`, `box = {50: 1, 20: 3}
assert make_change(60, box) == {20: 3} and box == {50: 1, 20: 3}
assert make_change(70, {50: 1, 20: 3}) == {50: 1, 20: 1} and make_change(0, {}) == {}
assert make_change(30, {50: 5, 20: 5}) is None and make_change(10, {}) is None
assert make_change(6, {4: 1, 3: 2, 1: 0}) == {3: 2}
assert make_change(130, {100: 1, 50: 2, 20: 4, 10: 0}) == {50: 1, 20: 4}
import random, time
rng = random.Random(6)
for _ in range(200):
    coins = {c: rng.randrange(4) for c in (2, 5, 10, 20)}
    pick = {c: rng.randrange(n + 1) for c, n in coins.items()}
    amount = sum(c * n for c, n in pick.items())
    r = make_change(amount, coins)
    assert r is not None and sum(c * n for c, n in r.items()) == amount
    assert all(0 < n <= coins[c] for c, n in r.items())
t = time.perf_counter()
assert make_change(9999, {c: 40 for c in (2, 4, 6, 8, 10, 12, 14, 16)}) is None
assert time.perf_counter() - t < 5, "remember hopeless combinations"`, `from functools import cache

def make_change(amount, coins):
    kinds = sorted((c for c, n in coins.items() if n > 0), reverse=True)

    @cache
    def solve(rest, i):
        if rest == 0:
            return ()
        if i == len(kinds):
            return None
        coin = kinds[i]
        for n in range(min(rest // coin, coins[coin]), -1, -1):
            smaller = solve(rest - n * coin, i + 1)
            if smaller is not None:
                return ((coin, n), *smaller)
        return None

    found = solve(amount, 0)
    return None if found is None else {c: n for c, n in found if n}`],
  ["c", "A table of transitions", "Write `class Process(table, start)`: `table` is a dict `(state, event) → new state`. `send(event)` carries out the transition and returns the new state; not listed: `ValueError`, and the state stays. `state` is an attribute; `history` is a list of all states so far, beginning with `start`. `allowed()` returns the sorted list of events allowed now. A function `unreachable(table, start)` returns the set of states in the table that can never be reached from `start`.", `class Process:
    def __init__(self, table, start):
        self.table, self.state = table, start
    def send(self, event):
        self.state = self.table[self.state, event]

def unreachable(table, start):
    return set()`, `T = {("new", "pay"): "paid", ("paid", "send"): "sent", ("new", "cancel"): "cancelled",
     ("paid", "cancel"): "cancelled", ("sent", "arrive"): "done", ("lost", "find"): "sent"}
p = Process(T, "new")
assert p.state == "new" and p.allowed() == ["cancel", "pay"]
assert p.send("pay") == "paid" and p.allowed() == ["cancel", "send"]
for wrong in ("pay", "arrive", "nonsense"):
    try:
        p.send(wrong)
    except ValueError:
        assert p.state == "paid"
    else:
        raise AssertionError(wrong)
p.send("send"); p.send("arrive")
assert p.history == ["new", "paid", "sent", "done"] and p.allowed() == []
q = Process(T, "new")
assert q.history == ["new"], "each process has its own history"
assert unreachable(T, "new") == {"lost"} and unreachable(T, "lost") == {"new", "paid", "cancelled"}
assert unreachable({("a", "x"): "b", ("b", "x"): "a", ("c", "x"): "d", ("d", "x"): "c"}, "a") == {"c", "d"}`, `class Process:
    def __init__(self, table, start):
        self._table, self.state, self.history = table, start, [start]

    def send(self, event):
        try:
            self.state = self._table[self.state, event]
        except KeyError:
            raise ValueError(f"{event!r} is not allowed while {self.state!r}") from None
        self.history.append(self.state)
        return self.state

    def allowed(self):
        return sorted(event for state, event in self._table if state == self.state)

def unreachable(table, start):
    seen, todo = {start}, [start]
    while todo:
        state = todo.pop()
        for (old, _), new in table.items():
            if old == state and new not in seen:
                seen.add(new)
                todo.append(new)
    return ({s for s, _ in table} | set(table.values())) - seen`],
  ["c", "The machine", "Write `class Machine(price, count)` for one product. `insert(coin)`: takes 10, 20, 50, 100, returns the amount paid in so far; other coins: `ValueError`. `buy()`: starts dispensing; `ValueError` if it is sold out or the money is not exactly the price or more. `delivered(ok)`: when it has fallen, returns the money that is too much; when jammed, returns the whole amount, and the count stays. `cancel()` returns the amount. While dispensing, `insert`, `buy` and `cancel` are refused with `RuntimeError`; `delivered` is refused when nothing is being dispensed. `count` and `earned` are attributes. (Amounts are enough, no single coins.)", `class Machine:
    def __init__(self, price, count):
        self.price, self.count, self.earned, self.paid = price, count, 0, 0
    def insert(self, coin):
        self.paid += coin
        return self.paid
    def buy(self):
        self.count -= 1
        self.earned += self.price
    def delivered(self, ok):
        return self.paid - self.price
    def cancel(self):
        return self.paid`, `def refuses(kind, f, *a):
    try:
        f(*a)
    except kind:
        return True
    return False
m = Machine(70, 2)
assert refuses(ValueError, m.buy) and refuses(ValueError, m.insert, 5) and refuses(RuntimeError, m.delivered, True)
assert m.insert(50) == 50 and refuses(ValueError, m.buy) and m.insert(50) == 100
m.buy()
assert all(refuses(RuntimeError, f, *a) for f, a in ((m.insert, (10,)), (m.buy, ()), (m.cancel, ())))
assert m.count == 2 and m.earned == 0, "nothing is booked before it has fallen"
assert m.delivered(True) == 30 and m.count == 1 and m.earned == 70
assert m.cancel() == 0 and m.insert(100) == 100
m.buy()
assert m.delivered(False) == 100 and m.count == 1 and m.earned == 70, "jammed: everything back"
assert m.insert(20) == 20 and m.cancel() == 20 and m.cancel() == 0
m.insert(50); m.insert(20); m.buy()
assert m.delivered(True) == 0 and m.count == 0
m.insert(100)
assert refuses(ValueError, m.buy) and m.cancel() == 100, "sold out, the money is still there"`, `class Machine:
    def __init__(self, price, count):
        self.price, self.count, self.earned = price, count, 0
        self._paid, self._dispensing = 0, False

    def _resting(self):
        if self._dispensing:
            raise RuntimeError("not while dispensing")

    def insert(self, coin):
        self._resting()
        if coin not in (10, 20, 50, 100):
            raise ValueError("unknown coin")
        self._paid += coin
        return self._paid

    def buy(self):
        self._resting()
        if self.count == 0:
            raise ValueError("sold out")
        if self._paid < self.price:
            raise ValueError(f"{self.price - self._paid} missing")
        self._dispensing = True

    def delivered(self, ok):
        if not self._dispensing:
            raise RuntimeError("nothing is being dispensed")
        back, self._paid, self._dispensing = self._paid, 0, False
        if ok:
            self.count -= 1
            self.earned += self.price
            back -= self.price
        return back

    def cancel(self):
        self._resting()
        back, self._paid = self._paid, 0
        return back`],
],
/* == end py-lld-vending-machine == */
/* == py-lld-rate-limiter == */
'py-lld-rate-limiter': [
  ["m", "What should a rate limiter return besides yes or no?", ["The number of servers","How long the caller should wait","The name of the algorithm","The last request"], 1, "In HTTP this becomes the header `Retry-After` with status 429."],
  ["m", "What is the weakness of the fixed window?", ["Around the border of two windows up to twice the limit gets through","It needs memory for each request","It cannot be used with Redis","It needs a thread"], 0, "100 at the end of one minute and 100 at the beginning of the next."],
  ["m", "For which case is the sliding log a good choice?", ["10,000 requests per hour for a million customers","Even pace when calling a weak service","5 login attempts per 15 minutes","When memory is very tight"], 2, "It is exact, and five times per key are nothing."],
  ["m", "What does the capacity of a token bucket mean?", ["The average per second","The number of customers","The waiting time","How many requests may come at once after a pause"], 3, "The rate determines the average, the capacity the burst."],
  ["m", "How is a token bucket refilled in a good implementation?", ["By calculation with the next request, from the time that has passed","By a thread that runs each second","By a job at midnight","By the caller"], 0, "Two numbers are enough: tokens and the last time."],
  ["m", "Why `min(capacity, …)` when refilling?", ["Because of rounding","Otherwise somebody could save up tokens for hours and then send thousands at once","So that it does not become negative","It is faster"], 1, "The bucket has an edge. What falls over it is lost."],
  ["m", "Why `time.monotonic` and not `time.time`?", ["It is more exact by a factor of 1,000","`time.time` needs a lock","It never jumps backwards when the clock of the computer is set","It gives the date as well"], 2, "A jump backwards would give a negative elapsed time."],
  ["m", "What does the sliding counter need per key?", ["All times of the last window","Nothing","One token","Two counters: the previous window and the current one"], 3, "From them it estimates the number in the last 60 seconds."],
  ["m", "When is the estimate of the sliding counter too generous?", ["When the requests of the previous window came mostly at its end","When there were none","Always","When the clock stands still"], 0, "It assumes they were spread evenly."],
  ["m", "What is the leaky bucket good for?", ["Allowing large bursts","Sending requests out at an even pace","Saving log files","Counting users"], 1, "For example when you call a service that cannot stand bursts."],
  ["m", "Why is the limiter passed into the decorator and not created in it?", ["Decorators cannot create objects","To save a line","Several functions can share a limit, and tests can use a false clock","Because of `functools.wraps`"], 2, "Passing in what you depend on also helps here."],
  ["m", "What is the `key` function of the decorator for?", ["It encrypts the call","It sorts the requests","It checks the password","It says from the arguments whose limit counts"], 3, "Without it all callers share one limit."],
  ["m", "What must you not use for waiting inside `async def`?", ["`time.sleep`","`asyncio.sleep`","`await`","A loop"], 0, "It stops the whole event loop and with it all other tasks."],
  ["m", "A hundred tasks wait for one token and ask again after waking up. What is better?", ["They ask more often","Each reserves a place and sleeps exactly once","A thread for each","A larger bucket"], 1, "The number of tokens may become negative. From this follows each one's own waiting time."],
  ["m", "Ten servers, each with a limiter in memory with a limit of 100. How much can a customer get?", ["100","10","Up to 1,000","110"], 2, "Each server only counts what it sees itself."],
  ["m", "Why does the calculation belong in a Lua script in Redis?", ["Lua is easier than Python","Redis cannot subtract","To save memory","Redis executes it as one step, so no other server can get in between"], 3, "Reading and writing separately would let two servers take the same token."],
  ["m", "Which single Redis command is enough for the fixed window?", ["INCR","GET","LPUSH","TIME"], 0, "It adds one and returns the new number at once. EXPIRE is only for tidying up."],
  ["m", "Redis fails. What suits a limit on login attempts?", ["Let everything through","Refuse, or use a small limit in the memory of each server","Wait until it is back","Restart the server"], 1, "Attackers would be waiting for just this gap. For a limit against load, open would be right."],
  ["m", "Two limits: 10 per second and 1,000 per hour. What must you watch?", ["That the larger one is asked first","That both have the same key","That tokens are only taken if both agree","Nothing, two decorators are enough"], 2, "Otherwise a refused request uses up the budget of the other limit."],
  ["m", "How do you keep the dict of buckets from growing without end?", ["With a larger computer","By limiting the number of customers","With a lock","Throw away buckets that would be full again by now"], 3, "A new bucket is full too, so nothing is lost."],
  ["o", `def tokens(t, last, now, rate=2, cap=10):
    return min(cap, t + (now - last) * rate)
print(tokens(0, 0, 3), tokens(9, 0, 3), tokens(1, 5, 5))`, ["6 10 1","6 15 1","3 10 1","6 10 0"], 0, "0 + 6, then 9 + 6 cut off at 10, then no time passed."],
  ["o", `count = {}
def check(key, now, limit=2, window=60):
    k = key, now // window
    count[k] = count.get(k, 0) + 1
    return count[k] <= limit
print([check("a", t) for t in (58, 59, 59, 60, 61)], len(count))`, ["[True, True, False, False, False] 1","[True, True, False, True, True] 2","[True, True, True, True, True] 2","[True, True, False, True, False] 2"], 1, "At second 60 a new window begins. Four got through within four seconds."],
  ["o", `from collections import deque
log = deque([1, 5, 9])
now, window = 11, 6
while log and log[0] <= now - window:
    log.popleft()
print(list(log), log[0] + window - now)`, ["[5, 9] 0","[1, 5, 9] -4","[9] 4","[9] 9"], 2, "5 <= 5 goes as well. The remaining one falls out in 4 seconds."],
  ["o", `previous, current, elapsed, window = 80, 30, 15, 60
print(previous * (1 - elapsed / window) + current)`, ["110","50.0","90","90.0"], 3, "Three quarters of the old window still count: 60 + 30."],
  ["o", `def wait(tokens, rate, cost=1):
    return max(0, (cost - tokens) / rate)
print(wait(0.5, 2), wait(3, 2), wait(0, 4, cost=2))`, ["0.25 0 0.5","0.25 -1.0 0.5","1.0 0 8","0.5 0 0.25"], 0, "max returns the int 0 when the other value is negative."],
  ["o", `import functools
def limited(n):
    def deco(f):
        left = [n]
        @functools.wraps(f)
        def call(*a):
            left[0] -= 1
            return f(*a) if left[0] >= 0 else "429"
        return call
    return deco
@limited(2)
def hi(): return "hi"
@limited(1)
def ho(): return "ho"
print(hi(), ho(), hi(), hi(), ho(), hi.__name__)`, ["hi ho hi 429 ho hi","hi ho hi 429 429 hi","hi ho 429 429 429 call","hi ho hi 429 429 call"], 1, "Each decorated function has its own counter, and wraps keeps the name."],
  ["o", `tokens, rate, waits = 2.0, 4, []
for _ in range(5):
    tokens -= 1
    waits.append(max(0.0, -tokens / rate))
print(waits)`, ["[0.0, 0.0, 0.0, 0.25, 0.5]","[0.0, 0.25, 0.5, 0.75, 1.0]","[0.0, 0.0, 0.25, 0.5, 0.75]","[0.0, 0.0, 0.25, 0.25, 0.25]"], 2, "Two are free. After that each one gets its own time slot."],
  ["o", `import math
for seconds in (0.2, 12.0, 12.01):
    print(math.ceil(seconds), round(seconds), end="; ")`, ["0 0; 12 12; 12 12;","1 1; 12 12; 13 13;","1 0; 12 12; 12 12;","1 0; 12 12; 13 12;"], 3, "For `Retry-After` round up. With round() the client would come back too early."],
  ["o", `now = [0]
clock = lambda: now[0]
start = clock()
now[0] += 5
print(clock() - start, clock is clock, now)`, ["5 True [5]","0 True [5]","5 False [5]","0 True [0]"], 0, "The function reads the list each time, so a test can turn the clock."],
  ["o", `def check_all(limits):
    for l in limits:
        if l["left"] < 1:
            return False
        l["left"] -= 1
    return True
second, hour = {"left": 5}, {"left": 0}
print(check_all([second, hour]), second, hour)`, ["False {'left': 5} {'left': 0}","False {'left': 4} {'left': 0}","True {'left': 4} {'left': -1}","False {'left': 4} {'left': -1}"], 1, "It was refused and still cost a token. Ask all of them first, then take."],
  ["o", `import asyncio
data = {"n": 0}
async def add():
    n = data["n"]
    await asyncio.sleep(0)
    data["n"] = n + 1
async def main():
    await asyncio.gather(*(add() for _ in range(5)))
    print(data["n"])
asyncio.run(main())`, ["5","0","1","4"], 2, "All read 0 before the first one writes. That is GET and SET over the network.", {"local":"needs its own event loop"}],
  ["o", `from dataclasses import dataclass
@dataclass(frozen=True)
class Decision:
    allowed: bool
    retry_after: float = 0.0
d = Decision(False, 1.5)
print(bool(d), d.allowed, d == Decision(False, 1.5))`, ["False False True","True False False","False False False","True False True"], 3, "An object without `__bool__` is always true. `if limiter.check(key):` would let everything through."],
  ["t", "Compare the four usual algorithms for rate limiting.", "The fixed window counts per key and minute, needs one counter, but lets twice the limit through at the border. The sliding log stores the time of each request, is exact, but needs memory for each one. The sliding counter estimates from the previous and the current window, needs two numbers and is nearly exact. The token bucket refills evenly up to a capacity, needs two numbers and allows bursts on purpose. Without further information I take the token bucket, for few important events such as logins the log."],
  ["t", "How does a token bucket work, and why does it need no thread?", "For each key it stores the number of tokens and the time of the last request. With a new request I calculate how much has been added since, that is elapsed time times rate, and cut it off at the capacity. If there is at least one token, I take it and allow the request. Otherwise the missing part divided by the rate gives the waiting time. Since the state is only interesting when somebody asks, nobody has to refill anything in between. A thread would be needless work for customers who do not come."],
  ["t", "What interface would you give a library for rate limiting?", "One method check with a key, optionally with a cost, which returns a small object: allowed and retry_after. A bool alone is too little, because the web layer has to say how long to wait. An exception is too much, since being refused is a normal answer. All algorithms have the same method, so they can be exchanged. The clock is a parameter with time.monotonic as default. On top of this comes a decorator that gets the limiter and a key function and raises an exception when refused."],
  ["t", "How do you write the decorator for a limiter, and what do you have to decide?", "It has three layers: parameters, function, call. The limiter is passed in so several functions can share it and tests can use a false clock. A key function gets the arguments of the call and returns whose limit counts. functools.wraps keeps the name and documentation. I have to decide whether the call raises an exception or waits when it is refused. In a web server it must raise at once, in a script that calls a foreign service waiting is practical. For async functions there is a version of its own with await asyncio.sleep."],
  ["t", "What must you watch with a limiter in asyncio?", "Between two awaits nobody can interrupt, so the calculation needs no lock if there are no threads. Waiting must be done with await asyncio.sleep, because time.sleep would stop the whole event loop. After waking up the token may already be gone, so either ask again in a loop, or better reserve: the number of tokens may become negative, and each task calculates its own waiting time from it. Then each one sleeps exactly once, and they are served in the order in which they came."],
  ["t", "How does a limit work across several servers?", "The state must be in a place that all of them reach, usually Redis. Reading, calculating and writing back must not be separate commands, since two servers would read the same value and both take the last token. For the fixed window INCR is enough, because it adds and returns the new value in one step, and EXPIRE tidies up. For the token bucket I write the calculation as a Lua script that Redis executes without interruption. The time then best comes from Redis too, because the clocks of the servers differ slightly."],
  ["t", "What happens when the store of the limiter fails?", "That must be decided beforehand, and it depends on the purpose. If the limit protects against too much load, I let the requests through, because a protection must not itself become the reason for a failure. If it protects against attacks, for example on logins, I refuse, or fall back to a small limit in the memory of each server. In both cases the call to the store has a short time limit, so that a slow Redis does not slow all requests down, and the failure is recorded and reported."],
  ["t", "How do you test a rate limiter without waiting?", "The clock is a function that is passed in, and in the test it returns a variable that I move forward. I check that exactly the limit gets through and the next one does not, that a request is refused just before retry_after and allowed exactly at it, that two keys do not influence each other, that the bucket is full after a long rest and not over-full, and what happens at the border of a window. For threads I let the clock stand still and start twenty of them: exactly as many as there are tokens must get through."],
  ["t", "A customer complains that they are refused although they stay under the limit. What could be the reasons?", "Perhaps the limit is per address and several people sit behind the same one, so the key is wrong. Perhaps refused requests count as well, so somebody who tries again at once never gets out. The limit per minute may be implemented as a bucket with a small capacity, so that bursts are refused although the average is fine. With several limits a refused request may use up tokens of another. I would record the key, the rule and the state for each refusal and return the remaining number in the headers."],
  ["t", "How do you combine several limits, for example per second and per hour?", "I ask all limits first and take tokens only if all of them agree. Otherwise a request refused by the hourly limit costs tokens of the limit per second. In one process this needs one lock around both, in Redis one script that gets both keys. The waiting time is the largest of those reported. In the interface I wrap this in a class with the same method check that holds a list of limiters. So the caller does not notice whether there is one limit or three."],
  ["c", "Token bucket", "Write `class TokenBucket(rate, capacity, clock)` with `check(key, cost=1)` → `(allowed, retry_after)`. A new key begins full. If refused, nothing is taken, and `retry_after` is the time until `cost` tokens are there; if allowed it is 0. `cost > capacity`: `ValueError`, it would never work. `left(key)` returns the number of tokens now, without changing anything and without creating an entry for unknown keys (`len(bucket)` = number of stored keys).", `class TokenBucket:
    def __init__(self, rate, capacity, clock):
        self.rate, self.capacity, self.clock = rate, capacity, clock
        self.tokens, self.last = capacity, clock()
    def check(self, key, cost=1):
        now = self.clock()
        self.tokens += (now - self.last) * self.rate
        self.last = now
        self.tokens -= cost
        return self.tokens >= 0, 0`, `now = [0.0]
b = TokenBucket(2, 4, lambda: now[0])
assert len(b) == 0 and b.left("a") == 4 and len(b) == 0
assert [b.check("a") for _ in range(4)] == [(True, 0)] * 4
assert b.check("a") == (False, 0.5) and b.check("a") == (False, 0.5), "a refusal takes nothing"
assert b.check("b") == (True, 0) and len(b) == 2, "each key has its own bucket"
now[0] = 0.25
assert b.check("a") == (False, 0.25)
now[0] = 0.5
assert b.check("a") == (True, 0) and b.left("a") == 0
now[0] = 1000.0
assert b.left("a") == 4, "never more than the capacity"
assert b.check("a", 3) == (True, 0) and b.check("a", 3) == (False, 1.0) and b.left("a") == 1
try:
    b.check("a", 5)
except ValueError:
    pass
else:
    raise AssertionError("more than the bucket can ever hold")`, `class TokenBucket:
    def __init__(self, rate, capacity, clock):
        self.rate, self.capacity, self.clock = rate, capacity, clock
        self._state = {}

    def __len__(self):
        return len(self._state)

    def left(self, key):
        now = self.clock()
        tokens, last = self._state.get(key, (self.capacity, now))
        return min(self.capacity, tokens + (now - last) * self.rate)

    def check(self, key, cost=1):
        if cost > self.capacity:
            raise ValueError("costs more than the bucket can hold")
        tokens = self.left(key)
        allowed = tokens >= cost
        self._state[key] = (tokens - cost if allowed else tokens), self.clock()
        return allowed, (0 if allowed else (cost - tokens) / self.rate)`],
  ["c", "All or none", "Write `class Several(*rules, clock)`: each rule is `(limit, window)`, as a sliding log. `check(key)` → 0 if **all** rules agree (only then is the request noted), otherwise the seconds until all of them would agree. A time counts as long as it is newer than `now - window`. Store each time only once per key, and throw away what is older than the longest window.", `from collections import defaultdict, deque

class Several:
    def __init__(self, *rules, clock):
        self.rules, self.clock = rules, clock
        self.logs = [defaultdict(deque) for _ in rules]
    def check(self, key):
        now = self.clock()
        for (limit, window), logs in zip(self.rules, self.logs):
            log = logs[key]
            while log and log[0] <= now - window:
                log.popleft()
            if len(log) >= limit:
                return log[0] + window - now
            log.append(now)
        return 0`, `now = [0]
s = Several((2, 1), (5, 60), clock=lambda: now[0])
assert [s.check("a"), s.check("a"), s.check("a")] == [0, 0, 1] and s.check("b") == 0
now[0] = 1
assert [s.check("a"), s.check("a"), s.check("a")] == [0, 0, 1]
now[0] = 2
assert s.check("a") == 0
assert s.check("a") == 58, "the fifth is in: the first falls out at 60"
now[0] = 59
assert s.check("a") == 1 and s.check("a") == 1
now[0] = 60
assert s.check("a") == 0 and s.check("a") == 0 and s.check("a") == 1, "two fell out at 60"
now[0] = 500
assert [s.check("a"), s.check("a"), s.check("a")] == [0, 0, 1]
t = Several((1, 10), (2, 100), clock=lambda: now[0])
assert t.check("x") == 0 and [t.check("x") for _ in range(5)] == [10] * 5
now[0] = 510
assert t.check("x") == 0, "refused requests must not use up the longer limit"
assert t.check("x") == 90`, `from collections import defaultdict, deque

class Several:
    def __init__(self, *rules, clock):
        self._rules, self._clock = rules, clock
        self._longest = max(window for _, window in rules)
        self._logs = defaultdict(deque)

    def check(self, key):
        now, log = self._clock(), self._logs[key]
        while log and log[0] <= now - self._longest:
            log.popleft()
        wait = 0
        for limit, window in self._rules:
            if len(log) >= limit:
                nth = log[-limit]                      # must have fallen out of this window
                wait = max(wait, nth + window - now)
        if wait <= 0:
            log.append(now)
            return 0
        return wait`],
  ["c", "A limiter for async functions", "Write the decorator `paced(rate, capacity, clock, sleep)` for `async def` functions: up to `capacity` calls start at once, after that one every `1 / rate` seconds, in the order of the calls. Each call waits at most once, with `await sleep(seconds)`; no sleep if there is no need to wait. Tokens refill up to `capacity`. Name and documentation of the function are kept. (`rate` and `capacity` are numbers, `clock()` gives the time.)", `import time

def paced(rate, capacity, clock, sleep):
    def decorate(f):
        async def call(*args, **kwargs):
            time.sleep(0.001)
            return await f(*args, **kwargs)
        return call
    return decorate`, `import asyncio
now, slept = [0.0], []
async def sleep(s):
    slept.append(s)
@paced(rate=4, capacity=2, clock=lambda: now[0], sleep=sleep)
async def get(x, *, plus=0):
    """Gets it."""
    return x + plus
def run(coro):
    try:
        while True:
            coro.send(None)
    except StopIteration as e:
        return e.value
assert get.__name__ == "get" and get.__doc__ == "Gets it."
assert [run(get(i, plus=1)) for i in range(5)] == [1, 2, 3, 4, 5]
assert slept == [0.25, 0.5, 0.75], slept
now[0] = 0.75
slept.clear()
run(get(0))
assert slept == [0.25], "the three reserved places are used up exactly now"
now[0] = 100.0
slept.clear()
[run(get(0)) for _ in range(3)]
assert slept == [0.25], "never more than the capacity saved up"
@paced(1, 1, lambda: now[0], sleep)
async def other():
    raise KeyError("own error")
try:
    run(other())
except KeyError:
    pass
slept.clear()
try:
    run(other())
except KeyError:
    pass
assert slept == [1.0], "each function has its own bucket, errors count as well"`, `import functools

def paced(rate, capacity, clock, sleep):
    def decorate(function):
        tokens, last = capacity, clock()

        @functools.wraps(function)
        async def call(*args, **kwargs):
            nonlocal tokens, last
            now = clock()
            tokens = min(capacity, tokens + (now - last) * rate) - 1
            last = now
            if tokens < 0:
                await sleep(-tokens / rate)
            return await function(*args, **kwargs)
        return call
    return decorate`],
],
/* == end py-lld-rate-limiter == */
/* == py-lld-task-scheduler == */
'py-lld-task-scheduler': [
  ["m", "Which data structure answers “which job is due first?” best, when jobs are added all the time?", ["A heap","A list that is sorted anew each time","A dict","A set"], 0, "The smallest is on top, adding and removing cost about log n steps."],
  ["m", "What is the counting number in `(when, number, job)` for?", ["It is the priority","For equal times it decides, so that jobs are never compared and the order is kept","It counts the attempts","It is the id of the thread"], 1, "Without it two functions with the same time lead to a TypeError."],
  ["m", "How do you cancel a job cheaply that is somewhere in the heap?", ["Search for it and remove it","Sort the heap","Mark it, and throw it away when it reaches the top","Set its time to zero"], 2, "Lazy deletion. Setting the time to zero in place would destroy the order of the heap."],
  ["m", "What is the disadvantage of lazy deletion?", ["The order is lost","Cancelling becomes slow","Jobs run twice","Cancelled jobs stay in memory until their time comes"], 3, "If more than half are dead, build the heap anew with the living ones."],
  ["m", "Why `Condition.wait(timeout)` and not `time.sleep`?", ["A new job can wake the thread up early","It is more exact","It needs no lock","It uses less memory"], 0, "time.sleep cannot be interrupted from outside."],
  ["m", "What should the clock thread do after waking up?", ["Run the first job in any case","Look at the heap again from the beginning","End itself","Sleep once more for the same time"], 1, "There may be a new first job, or it may have woken up without a reason."],
  ["m", "A job every 30 s, next time = `now + 30`. What happens over the course of a day?", ["Nothing special","It runs twice","It drifts: each small delay is added","It becomes faster"], 2, "Take the planned time as the base, not the current one."],
  ["m", "What is the difference between fixed rate and fixed delay?", ["One uses threads, the other does not","None","Fixed delay is for cron","Rate counts from the planned start, delay from the end of the run"], 3, "With fixed delay there is always a rest between two runs."],
  ["m", "The computer was asleep for an hour, a job is planned every 30 s. What is usually sensible?", ["One run now, then the next planned time in the future","120 runs one after the other","120 runs at the same time","No run ever again"], 0, "Combine missed runs. For some jobs, such as bookings, every single one counts, so ask."],
  ["m", "What does `0 7 * * 1-5` mean?", ["Every seven minutes from Monday to Friday","07:00 from Monday to Friday","00:07 on the first to fifth of the month","07:00 in the months 1 to 5"], 1, "Minute, hour, day, month, weekday."],
  ["m", "In a cron line day and weekday are both given: `0 12 13 * 5`. When does it run?", ["Only on Friday the 13th","Never","On each 13th and on each Friday","Only on the 13th"], 2, "If both are given, one of them is enough. That surprises many people."],
  ["m", "Why should the clock thread not run jobs itself?", ["It is not allowed to","Jobs need a lock","It has too little memory","A slow job would delay all others"], 3, "It hands them to workers with submit and is free again at once."],
  ["m", "Which number shows best that a scheduler has too few workers?", ["The time between “due” and “started”","The number of jobs in the heap","The load of the processor","The number of threads"], 0, "If it grows, jobs are waiting for a free worker."],
  ["m", "A job in a thread pool raises an exception, and nobody asks the future. What happens?", ["The program ends","Nothing visible, the error is lost","The pool stops","The job is repeated"], 1, "So catch and record it in the function that runs the job."],
  ["m", "Why does the pause between attempts grow?", ["So that the heap stays small","Because of cron","A service that is just recovering should not be hit all the time","So that the job runs only once"], 2, "1, 2, 4, 8 seconds with an upper limit."],
  ["m", "What is jitter for?", ["It makes the clock exact","It sorts the jobs","It prevents retries","Jobs that failed together should not all come back at the same moment"], 3, "A bit of chance in the pause spreads them."],
  ["m", "What is a dead letter list?", ["The place for jobs that have failed for good, so somebody can look at them","The list of cancelled jobs","A log of all runs","The heap after stopping"], 0, "A job must not disappear in silence."],
  ["m", "Jobs must survive a restart. What can you not simply store in a table?", ["The time","The function itself","The number of attempts","The arguments as JSON"], 1, "Store the name and look the function up in a dict."],
  ["m", "Two schedulers see the same due job in the table. What prevents both from running it?", ["Both have a lock in Python","They run at different times","An UPDATE with a condition: only one can claim it","The index on `run_at`"], 2, "Or SELECT … FOR UPDATE SKIP LOCKED in PostgreSQL."],
  ["m", "A worker dies in the middle of a job, the lease runs out. What promise can the scheduler give?", ["Exactly once","At most once","None at all","At least once"], 3, "The job may have been half done. So it must be written in such a way that twice does no harm."],
  ["o", `import heapq
h = []
for when, name in ((30, "c"), (10, "a"), (20, "b"), (10, "z")):
    heapq.heappush(h, (when, name))
print(h[0], [heapq.heappop(h)[1] for _ in range(4)])`, ["(10, 'a') ['a', 'z', 'b', 'c']","(30, 'c') ['c', 'a', 'b', 'z']","(10, 'z') ['z', 'a', 'b', 'c']","(10, 'a') ['a', 'b', 'c', 'z']"], 0, "With equal times the second value of the tuple decides."],
  ["o", `import heapq
h = []
heapq.heappush(h, (10, print))
try:
    heapq.heappush(h, (20, len))
    print("one", end=" ")
    heapq.heappush(h, (10, len))
    print("two")
except TypeError:
    print("TypeError")`, ["one two","one TypeError","TypeError","two"], 1, "With 20 and 10 the first value decides. With 10 and 10 the functions are compared."],
  ["o", `import math
def nxt(planned, interval, now):
    return planned + interval * (math.floor((now - planned) / interval) + 1)
print(nxt(0, 30, 0.2), nxt(30, 30, 100), nxt(60, 30, 90))`, ["30 60 90","30.2 130 120","30 120 120","30 120 90"], 2, "The next planned time that is later than now."],
  ["o", `def pause(attempt, base=1, cap=10):
    return min(cap, base * 2 ** (attempt - 1))
print([pause(n) for n in range(1, 7)])`, ["[2, 4, 8, 10, 10, 10]","[1, 2, 4, 8, 16, 32]","[0, 1, 2, 4, 8, 10]","[1, 2, 4, 8, 10, 10]"], 3, "It doubles up to the limit."],
  ["o", `import heapq
h = [(1, 0, "a"), (2, 1, "b"), (3, 2, "c")]
gone = {"a", "b"}
steps = 0
while h and h[0][2] in gone:
    heapq.heappop(h)
    steps += 1
print(steps, h)`, ["2 [(3, 2, 'c')]","1 [(2, 1, 'b'), (3, 2, 'c')]","2 []","0 [(1, 0, 'a'), (2, 1, 'b'), (3, 2, 'c')]"], 0, "Throw away until a living one is on top."],
  ["o", `def field(text, low, high):
    if text == "*": return set(range(low, high + 1))
    if text.startswith("*/"): return set(range(low, high + 1, int(text[2:])))
    a, _, b = text.partition("-")
    return set(range(int(a), int(b or a) + 1))
print(sorted(field("*/20", 0, 59)), field("7", 0, 23), len(field("*", 1, 12)))`, ["[20, 40] {7} 12","[0, 20, 40] {7} 12","[0, 20, 40, 60] {7} 11","[0, 20, 40] {0, 7} 12"], 1, "Beginning at the lowest value in steps of 20."],
  ["o", `from datetime import date
d = date(2026, 12, 27)
print(d.strftime("%a"), d.weekday(), d.isoweekday(), d.isoweekday() % 7)`, ["Sun 0 1 1","Sun 7 0 0","Sun 6 7 0","Sun 6 0 0"], 2, "cron counts from Sunday = 0, Python’s weekday() from Monday = 0."],
  ["o", `from concurrent.futures import ThreadPoolExecutor
def job(x):
    return 10 // x
with ThreadPoolExecutor(2) as pool:
    fs = [pool.submit(job, x) for x in (5, 0, 2)]
print([type(f.exception()).__name__ if f.exception() else f.result() for f in fs])`, ["[2, 'ZeroDivisionError']","ZeroDivisionError","[2, None, 5]","[2, 'ZeroDivisionError', 5]"], 3, "The exception waits in the future until somebody asks.", {"local":"starts threads"}],
  ["o", `from threading import Condition, Thread
c, log = Condition(), []
ready = False
def waiter():
    with c:
        ok = c.wait_for(lambda: ready, timeout=5)
        log.append(ok)
t = Thread(target=waiter)
t.start()
with c:
    ready = True
    c.notify()
t.join()
with c:
    print(log, c.wait(timeout=0.01))`, ["[True] False","[False] False","[True] True","[None] None"], 0, "wait returns False when the time ran out without a notify.", {"local":"starts threads"}],
  ["o", `jobs = {"mail": lambda to: f"mail to {to}", "stock": lambda: "stock"}
table = [{"name": "stock", "args": []}, {"name": "mail", "args": ["ann"]}, {"name": "old", "args": []}]
for row in table:
    f = jobs.get(row["name"])
    print(f(*row["args"]) if f else "unknown", end=" | ")`, ["stock | mail to ann | KeyError","stock | mail to ann | unknown |","stock | mail to ['ann'] | unknown |","unknown | unknown | unknown |"], 1, "Only names stand in the table. A name may no longer exist after an update."],
  ["o", `import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE job (id INT, owner TEXT, lease INT)")
db.execute("INSERT INTO job VALUES (1, NULL, NULL)")
def claim(who, now):
    return db.execute("UPDATE job SET owner = ?, lease = ? WHERE id = 1 AND (owner IS NULL OR lease < ?)", (who, now + 5, now)).rowcount
print(claim("a", 0), claim("b", 1), claim("b", 5), claim("b", 6))`, ["1 1 1 1","1 0 1 1","1 0 0 1","1 0 0 0"], 2, "At 5 the lease (5 < 5) is not yet over, at 6 it is."],
  ["o", `runs = []
def every(interval, took, until):
    t = 0
    while t < until:
        runs.append(t)
        t = t + took + interval
every(10, 3, 40)
rate = list(range(0, 40, 10))
print(runs, rate)`, ["[0, 10, 20, 30] [0, 10, 20, 30]","[0, 13, 26, 39] [0, 13, 26, 39]","[3, 16, 29] [0, 10, 20, 30]","[0, 13, 26, 39] [0, 10, 20, 30]"], 3, "First fixed delay, 10 seconds after the end, then fixed rate."],
  ["t", "Sketch the design of a task scheduler in one process.", "There is a heap of entries with time, counting number and job, so the next job is always on top. A clock thread waits on a condition until this job is due. Whoever adds a job puts it into the heap under the lock and calls notify, so an earlier job is not missed. When a job is due, the thread takes it out and gives it to a pool of workers. These run it, catch exceptions and put it back with a later time if it is to be repeated. Cancelling only sets a mark."],
  ["t", "Why is a thread or timer per job not a good idea?", "A thread needs memory and has to be managed by the operating system, so a hundred thousand waiting threads are not possible in practice. threading.Timer is such a thread. They do nothing but wait, and only the next one is interesting. With a heap a single thread waits for the earliest of all jobs. In addition everything is in one place: jobs can be counted, listed, cancelled and stopped together, which is hard with thousands of independent timers."],
  ["t", "Explain the difference between fixed rate and fixed delay, and how drift arises.", "With a fixed rate the starts are planned at equal distances, for example at 0, 30, 60 seconds, however long the job takes. With a fixed delay there is a pause of 30 seconds after each end. Drift arises when a fixed rate is calculated from the current time: each run starts a little late, and this lateness is added to all following ones. So I add the interval to the planned time. If runs were missed, I skip to the next planned time in the future, unless every single run counts."],
  ["t", "How do you cancel jobs in a heap?", "I keep a dict from id to job and set a mark on the job. In the heap it remains where it is. When it reaches the top, the scheduler sees the mark and throws it away without running it. So cancelling takes one step, and the order of the heap is untouched. The disadvantage is memory for jobs far in the future. If there are many, I count the marked ones and build the heap anew from the living ones when they make up more than half. A job that is already running cannot be cancelled in this way."],
  ["t", "How do you calculate the next time of a cron line?", "I turn each of the five fields into a set of allowed numbers, with stars, ranges, lists and steps. Then I begin one minute after the given time and move forward: if the month does not fit, to the first of the next month, if the day does not fit, to the next midnight, then the next full hour, and then minute by minute. If everything fits, that is the answer. I have to watch that Sunday is 0 and 7, that day or weekday is enough if both are given, and that there are lines that never match, so there must be a limit."],
  ["t", "What happens in your scheduler when a job fails?", "The function that runs jobs catches every exception and records it. Then it puts the same job into the heap once more, with one attempt more and a pause that doubles each time up to a limit. Some chance is added so that many failed jobs do not come back together. After a fixed number of attempts the job goes into a list of failed ones, and somebody is told. Errors that will not get better, such as a wrong address, can go there at once. The clock thread never notices any of this."],
  ["t", "How do jobs survive a restart, and what does that change?", "They go into a table with the time, the name of the function, the arguments as JSON, the attempts and the state. The heap is replaced by a query for due jobs with an index on the time. Functions are found through a dict from name to function. Several schedulers may run now, and each claims a job with an UPDATE that has a condition, with a time until which the claim is valid. If the worker dies, the job becomes free again afterwards. So it runs at least once, and jobs must be idempotent."],
  ["t", "How do you test a scheduler without waiting?", "I separate the thinking from the sleeping. A method run_due gets the time, runs all due jobs and returns the time of the next one. It has no thread and no clock. With it I test the order, equal times, cancelling, repeating without drift, missed runs, growing pauses and jobs that fail for good, all with invented times. Around it there is a small thread that only sleeps and calls this method. For that I need one real test: a distant job, then a near one, and the near one must run soon. In addition stopping must work."],
  ["t", "One kind of job is slow and blocks all the workers. What do you do?", "First I measure the time between due and started for each kind of job, so I can see it at all. Then I separate them: slow jobs get a pool of their own with a few workers, and quick ones keep theirs. So a hundred reports can no longer delay a reminder. In addition I limit how many runs of the same job may be active, usually one, so that a repeated job does not overtake itself. Time limits help against jobs that never end. More workers alone only postpone the problem."],
  ["t", "What does it mean that a scheduler promises “at least once”?", "A job runs once in the normal case, but may run twice, for example if a worker has done the work and dies before it can record this. Then the claim runs out and another one takes the job. “Exactly once” cannot be promised in general, because doing the work and recording it are two steps, between which something can happen. So the job must be idempotent: it checks by a key whether the work has already been done, or it is by nature harmless twice, such as setting a value. For emails one accepts a rare double or stores the id of the message."],
  ["c", "The heart of the scheduler", "Write `class Scheduler` with `at(when, name)` → id, `every(interval, name, start)` → id, `cancel(id)` → True if it was still to come, otherwise False, and `run_due(now)` → list of the names that ran, in the order of their planned times (equal: first added first; a repetition counts as added when it is put back). A repeated job runs at most once per call and is then planned for the next `start + k * interval` later than `now`. `next_at()` → time of the next living job or None.", `import heapq

class Scheduler:
    def __init__(self):
        self.heap = []
    def at(self, when, name):
        heapq.heappush(self.heap, (when, name, None))
        return name
    def every(self, interval, name, start):
        heapq.heappush(self.heap, (start, name, interval))
        return name
    def cancel(self, id):
        self.heap = [e for e in self.heap if e[1] != id]
    def run_due(self, now):
        ran = []
        while self.heap and self.heap[0][0] <= now:
            when, name, interval = heapq.heappop(self.heap)
            ran.append(name)
            if interval:
                heapq.heappush(self.heap, (when + interval, name, interval))
        return ran
    def next_at(self):
        return self.heap[0][0] if self.heap else None`, `s = Scheduler()
assert s.next_at() is None and s.run_due(5) == []
z, a, late = s.at(10, "z"), s.at(10, "a"), s.at(50, "late")
assert s.next_at() == 10 and s.run_due(9) == [] and s.run_due(10) == ["z", "a"], "first added first"
assert s.cancel(z) is False and s.cancel(late) is True and s.cancel(late) is False
assert s.next_at() is None and s.run_due(99) == []
e = s.every(30, "stock", 100)
assert s.run_due(100) == ["stock"] and s.next_at() == 130
assert s.run_due(131) == ["stock"] and s.next_at() == 160, "no drift"
assert s.run_due(395) == ["stock"] and s.next_at() == 400, "missed runs are combined"
s.at(400, "one"); s.at(399, "two"); two = s.at(400, "one")
assert s.cancel(two) is True
assert s.run_due(400) == ["two", "stock", "one"] and s.next_at() == 430
assert s.cancel(e) is True and s.next_at() is None and s.run_due(1000) == []
f, g = s.at(1, "same"), s.at(1, "same")
assert f != g and s.cancel(f) and s.run_due(2) == ["same"]`, `import heapq
from itertools import count

class Scheduler:
    def __init__(self):
        self._heap, self._numbers, self._ids, self._alive = [], count(), count(1), {}

    def _add(self, when, name, interval):
        id = next(self._ids)
        self._alive[id] = name, interval
        heapq.heappush(self._heap, (when, next(self._numbers), id))
        return id

    def at(self, when, name):
        return self._add(when, name, None)

    def every(self, interval, name, start):
        return self._add(start, name, interval)

    def cancel(self, id):
        return self._alive.pop(id, None) is not None

    def next_at(self):
        while self._heap and self._heap[0][2] not in self._alive:
            heapq.heappop(self._heap)
        return self._heap[0][0] if self._heap else None

    def run_due(self, now):
        ran = []
        while (when := self.next_at()) is not None and when <= now:
            _, _, id = heapq.heappop(self._heap)
            name, interval = self._alive[id]
            ran.append(name)
            if interval is None:
                del self._alive[id]
            else:
                when += interval * ((now - when) // interval + 1)
                heapq.heappush(self._heap, (when, next(self._numbers), id))
        return ran`],
  ["c", "The next cron time", "Write `next_time(line, after)` for `\"minute hour weekday\"` (three fields; weekday 0 or 7 = Sunday, 1 = Monday). Each field: `*`, a number, a range `a-b`, steps `*/n`, or several of these separated by commas. Return the first `datetime` with full minutes that is **later** than `after`. A line without a match, with wrong numbers or a wrong number of fields: `ValueError`. (minute 0–59, hour 0–23)", `from datetime import datetime, timedelta

def next_time(line, after):
    minute, hour, weekday = line.split()
    t = after
    while not (minute in ("*", str(t.minute)) and hour in ("*", str(t.hour))
               and weekday in ("*", str(t.weekday()))):
        t += timedelta(minutes=1)
    return t`, `from datetime import datetime
fri = datetime(2026, 12, 25, 7, 0, 30)
def n(line, after=fri):
    return next_time(line, after).strftime("%d %H:%M:%S")
assert n("0 7 *") == "26 07:00:00", "later than after"
assert n("0 7 1-5") == "28 07:00:00" and n("* * *") == "25 07:01:00"
assert n("*/15 * *") == "25 07:15:00" and n("5,50 * *") == "25 07:05:00"
assert n("0 0 0") == n("0 0 7") == "27 00:00:00", "Sunday"
assert n("0 7 5") == "01 07:00:00", "a week later, in the new year"
assert n("0-10,59 6-7 *") == "25 07:01:00" and n("59 */12 6,1") == "26 00:59:00"
assert next_time("0 7 *", datetime(2026, 12, 25, 6, 59, 59)) == datetime(2026, 12, 25, 7)
for wrong in ("60 * *", "* 24 *", "* * 8", "* *", "* * * *", "x * *", "9-5 * *"):
    try:
        next_time(wrong, fri)
    except ValueError:
        pass
    else:
        raise AssertionError(wrong)`, `from datetime import datetime, timedelta

def _field(text, low, high):
    numbers = set()
    for part in text.split(","):
        if part == "*" or part.startswith("*/"):
            found = range(low, high + 1, int(part[2:] or 1))
        else:
            a, _, b = part.partition("-")
            found = range(int(a), int(b or a) + 1)
        if not found or found[0] < low or found[-1] > high:
            raise ValueError(f"{part!r} is not within {low}-{high}")
        numbers.update(found)
    return numbers

def next_time(line, after):
    fields = line.split()
    if len(fields) != 3:
        raise ValueError("three fields expected")
    minutes, hours = _field(fields[0], 0, 59), _field(fields[1], 0, 23)
    weekdays = {d % 7 for d in _field(fields[2], 0, 7)}
    t = after.replace(second=0, microsecond=0) + timedelta(minutes=1)
    for _ in range(8 * 24 * 60):
        if t.minute in minutes and t.hour in hours and t.isoweekday() % 7 in weekdays:
            return t
        t += timedelta(minutes=1)
    raise ValueError(f"never: {line!r}")`],
  ["c", "Run with retries", "Write `run(jobs, attempts=3, base=1, cap=8)`: `jobs` is a list of `(name, function)`, all due at time 0. Simulate: the due job with the smallest time runs (equal: first put in first). An exception puts it back after `min(cap, base * 2 ** (n - 1))` seconds, where `n` is the number of failed attempts. After `attempts` failures, or at once with a `ValueError` (will not get better), it has failed for good. Return `(log, failed)`: `log` = list of `(time, name, \"ok\" or \"error\")`, `failed` = dict name → text of the last error. Running takes no time.", `def run(jobs, attempts=3, base=1, cap=8):
    log, failed = [], {}
    for name, f in jobs:
        for n in range(attempts):
            try:
                f()
                log.append((0, name, "ok"))
                break
            except Exception as e:
                log.append((n, name, "error"))
                failed[name] = str(e)
    return log, failed`, `def flaky(times, kind=ConnectionError):
    left = [times]
    def f():
        if left[0]:
            left[0] -= 1
            raise kind(f"{left[0]} left")
    return f
assert run([]) == ([], {})
log, failed = run([("a", flaky(2)), ("b", flaky(0)), ("c", flaky(1))])
assert log == [(0, "a", "error"), (0, "b", "ok"), (0, "c", "error"), (1, "a", "error"), (1, "c", "ok"), (3, "a", "ok")], log
assert failed == {}
log, failed = run([("x", flaky(9)), ("bad", flaky(9, ValueError))])
assert [t for t, n, _ in log if n == "x"] == [0, 1, 3] and failed == {"x": "6 left", "bad": "8 left"}
assert sum(n == "bad" for _, n, _ in log) == 1, "a ValueError is not repeated"
log, failed = run([("x", flaky(6))], attempts=7, base=2, cap=10)
assert [t for t, *_ in log] == [0, 2, 6, 14, 24, 34, 44] and log[-1][2] == "ok" and failed == {}
assert run([("x", flaky(1))], attempts=1)[1] == {"x": "0 left"}
def fatal():
    raise KeyboardInterrupt
try:
    run([("stop", fatal)])
except KeyboardInterrupt:
    pass
else:
    raise AssertionError("do not swallow KeyboardInterrupt")`, `import heapq
from itertools import count

def run(jobs, attempts=3, base=1, cap=8):
    numbers, log, failed = count(), [], {}
    heap = [(0, next(numbers), name, f, 1) for name, f in jobs]
    heapq.heapify(heap)
    while heap:
        now, _, name, f, n = heapq.heappop(heap)
        try:
            f()
        except Exception as e:
            log.append((now, name, "error"))
            if n >= attempts or isinstance(e, ValueError):
                failed[name] = str(e)
            else:
                pause = min(cap, base * 2 ** (n - 1))
                heapq.heappush(heap, (now + pause, next(numbers), name, f, n + 1))
        else:
            log.append((now, name, "ok"))
    return log, failed`],
],
/* == end py-lld-task-scheduler == */
/* == py-lld-event-bus == */
'py-lld-event-bus': [
  ["m", "What does an event bus gain you?", ["The publisher does not have to know who reacts","Functions run faster","Exceptions no longer occur","The program needs less memory"], 0, "New reactions are new listeners, the publisher stays unchanged."],
  ["m", "Which name suits an event best?", ["SendReceipt","OrderPaid","PayOrder","OrderManager"], 1, "A fact in the past tense. The others are wishes or a class name."],
  ["m", "Why should an event be a frozen dataclass?", ["Only then can it be printed","The bus demands it","Several listeners get the same object, and none should change it for the others","It is sent faster"], 2, "In addition it can be compared, which is pleasant in tests."],
  ["m", "What is inside a simple bus?", ["A thread per listener","A database","A list of all events","A dict from topic to a list of functions"], 3, "subscribe appends, publish goes through the list."],
  ["m", "What is an advantage of classes as topics over names such as \"order.paid\"?", ["A typing error is noticed at once, and the type checker can help","They can be sent over the network","They need no import","Patterns with a star are possible"], 0, "With names a typing error is silent: nobody is listening."],
  ["m", "Somebody listens to `OrderEvent` and should also get `OrderPaid(OrderEvent)`. How does the bus find it?", ["With `dir(event)`","It goes through `type(event).__mro__`","With `event.__dict__`","That is not possible"], 1, "The mro contains the class itself and all its base classes."],
  ["m", "The first listener raises an exception, the loop has no `try`. What happens?", ["Only the first one is repeated","The error is written to a log","The remaining listeners get nothing, and the publisher gets the exception","Nothing"], 2, "Then a broken mail server lets a payment fail."],
  ["m", "Why `except Exception` and not `except BaseException` in the bus?", ["BaseException does not exist","It is slower","Exception contains more","Otherwise KeyboardInterrupt and SystemExit would be swallowed too"], 3, "The program could no longer be ended with Ctrl+C."],
  ["m", "What is a good return value for `subscribe`?", ["A function that ends exactly this registration","The number of listeners","The event","The bus"], 0, "It also works with lambdas and when the same function is registered twice."],
  ["m", "A window has registered `window.update` and has been closed. Why is it not freed?", ["Windows are never freed","The bus holds the bound method, and that holds the window","The event holds it","Because of the mro"], 1, "Unsubscribe, or use weakref.WeakMethod."],
  ["m", "Why does `weakref.ref(window.update)` not help?", ["Methods cannot be referenced weakly","It holds the window strongly","The bound method is created anew at each access and is gone at once","It needs a lock"], 2, "WeakMethod remembers object and function separately."],
  ["m", "A listener removes itself from the list while the loop goes through it. What is the result?", ["An IndexError","A RuntimeError","It runs twice","The next listener is skipped without a message"], 3, "So go through a copy: `for l in tuple(listeners)`."],
  ["m", "Which call lets async listeners run together without one error disturbing the others?", ["`asyncio.gather(*calls, return_exceptions=True)`","`asyncio.TaskGroup`","`await` in a loop","`asyncio.run` for each"], 0, "A TaskGroup cancels all others at the first error."],
  ["m", "What must you do after `gather(..., return_exceptions=True)`?", ["Nothing","Look through the results for exceptions, or they are lost","Call it again","Cancel all tasks"], 1, "The errors are in the list as ordinary values."],
  ["m", "`publish` should return at once, slow listeners come later. What do you need?", ["More listeners","A frozen dataclass","A queue with a limit, and a rule for when it is full","An outbox in any case"], 2, "Wait, throw away or refuse. That depends on what the events are for."],
  ["m", "Why is one queue per listener better than one for all?", ["It needs less memory","The order becomes random","Errors disappear","A slow listener then only slows itself down"], 3, "With a common queue all wait behind the slowest one."],
  ["m", "`commit()` and then `publish()`. The program crashes in between. What is the result?", ["The change is saved, but nobody hears about it","Both are undone","The event is sent after the restart","The database is broken"], 0, "That is what the outbox is for."],
  ["m", "What makes the outbox pattern safe?", ["The event is sent twice","Event and change are written in the same transaction","The table is fast","It needs no database"], 1, "Either both are there or neither."],
  ["m", "The relay publishes an event and crashes before it marks the row. What follows?", ["The event is lost","The row is deleted","The event is published again, so listeners must be idempotent","The order is undone"], 2, "At least once. Listeners remember the id of the event."],
  ["m", "Booking the stock must succeed, otherwise the order must not be saved. Which form is right?", ["An event","An event with a queue","Redis Pub/Sub","A function call in the same transaction"], 3, "Listeners are for reactions that may happen, not for steps that must."],
  ["o", `from collections import defaultdict
bus, log = defaultdict(list), []
bus["paid"].append(lambda e: log.append(e))
bus["paid"].append(lambda e: log.append(e * 2))
for topic, e in (("paid", 3), ("payed", 5)):
    for f in bus[topic]:
        f(e)
print(log, len(bus))`, ["[3, 6] 2","[3, 6] 1","[3, 6, 5, 10] 2","[3, 6, 5] 1"], 0, "Nobody listens to \"payed\", and nobody notices. The defaultdict even creates an entry when reading."],
  ["o", `listeners, log = [], []
def once(): log.append("once"); listeners.remove(once)
def b(): log.append("b")
def c(): log.append("c")
listeners += [once, b, c]
for f in listeners:
    f()
print(log)`, ["['once', 'b', 'c']","['once', 'c']","['once', 'b']","['once']"], 1, "After removing, b stands at place 0, and the loop goes on with place 1."],
  ["o", `class A: pass
class B(A): pass
topics = {A: "a", object: "all"}
print([topics[c] for c in B.__mro__ if c in topics])`, ["['a']","['all', 'a']","['a', 'all']","[]"], 2, "The mro goes from the class up to object. Whoever listens to object gets everything."],
  ["o", `from dataclasses import dataclass, FrozenInstanceError
@dataclass(frozen=True)
class Paid:
    id: int
    lines: list
e = Paid(1, ["tea"])
try:
    e.id = 2
except FrozenInstanceError:
    e.lines.append("cake")
print(e)`, ["Paid(id=2, lines=['tea'])","Paid(id=1, lines=['tea'])","FrozenInstanceError","Paid(id=1, lines=['tea', 'cake'])"], 3, "frozen protects the fields, not a list inside. Use a tuple in events."],
  ["o", `def publish(listeners, e):
    errors = []
    for l in listeners:
        try:
            l(e)
        except Exception as x:
            errors.append(type(x).__name__)
    return errors
print(publish([lambda e: 1 / e, lambda e: e + "x", lambda e: e], 0))`, ["['ZeroDivisionError', 'TypeError']","['ZeroDivisionError']","[]","['TypeError', 'ZeroDivisionError']"], 0, "Each has its own try, so all three run."],
  ["o", `def on(topic, bus={}):
    def deco(f):
        bus.setdefault(topic, []).append(f)
        return f
    return deco
@on("a")
@on("b")
def f(): return "called"
print(f(), {k: len(v) for k, v in on.__defaults__[0].items()})`, ["None {'b': 1, 'a': 1}","called {'b': 1, 'a': 1}","called {'a': 1, 'b': 1}","called {'a': 2}"], 1, "The lower decorator runs first. Since it returns f, both register the same function."],
  ["o", `import weakref
class Window:
    def update(self): return "ok"
w = Window()
a, b = weakref.ref(w.update), weakref.WeakMethod(w.update)
print(a() is None, b()(), end=" ")
del w
print(b())`, ["False ok None","True ok <bound method>","True ok None","False ok ok"], 2, "The bound method in a is gone at once. In CPython the window is freed with del, then b is dead too."],
  ["o", `import asyncio
async def ok(): return 1
async def bad(): raise ValueError("x")
async def main():
    r = await asyncio.gather(ok(), bad(), ok(), return_exceptions=True)
    print([x if isinstance(x, int) else repr(x) for x in r])
asyncio.run(main())`, ["[1, 1]","ValueError: x","[1, None, 1]","[1, \"ValueError('x')\", 1]"], 3, "The error is an ordinary value in the list, at its own place.", {"local":"needs its own event loop"}],
  ["o", `from collections import deque
queue, log, busy = deque(), [], False
def publish(e):
    global busy
    queue.append(e)
    if busy: return
    busy = True
    while queue:
        x = queue.popleft()
        for name in "AB":
            log.append(name + x)
            if name + x == "A1": publish("2")
    busy = False
publish("1")
print(log)`, ["['A1', 'B1', 'A2', 'B2']","['A1', 'A2', 'B2', 'B1']","['A1', 'B1']","['A1', 'A2', 'B1', 'B2']"], 0, "The nested event waits until the first is finished. So A and B see the same order."],
  ["o", `import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE o (x)"); db.execute("CREATE TABLE outbox (x)")
for n in (1, 2):
    try:
        with db:
            db.execute("INSERT INTO o VALUES (?)", (n,))
            if n == 2: raise RuntimeError
            db.execute("INSERT INTO outbox VALUES (?)", (n,))
    except RuntimeError:
        pass
print([db.execute(f"SELECT count(*) FROM {t}").fetchone()[0] for t in ("o", "outbox")])`, ["[2, 1]","[1, 1]","[2, 2]","[1, 0]"], 1, "`with db` rolls back on an error. Both tables fit together."],
  ["o", `from collections import deque
q = deque(maxlen=3)
for e in range(5):
    q.append(e)
print(list(q), len(q) == q.maxlen)`, ["[0, 1, 2] True","[0, 1, 2, 3, 4] False","[2, 3, 4] True","[4] False"], 2, "A deque with maxlen throws the oldest away without a word. Good for statistics, bad for bookings."],
  ["o", `from fnmatch import fnmatchcase
patterns = ["order.*", "*.paid", "order.paid", "Order.*"]
print([p for p in patterns if fnmatchcase("order.paid", p)], fnmatchcase("order.item.paid", "order.*"))`, ["['order.*', '*.paid', 'order.paid'] False","['order.paid'] False","['order.*', '*.paid', 'order.paid', 'Order.*'] True","['order.*', '*.paid', 'order.paid'] True"], 3, "The star of fnmatch also covers further dots. Say whether you want this."],
  ["t", "What is an event bus, and when do you use one?", "It is an intermediary between parts of a program. One part publishes a fact, for example that an order has been paid, and the bus calls all functions that have registered for it. The publisher does not know them. I use it when several places may react to something and more are likely to be added, such as email, statistics and points. If exactly one place has to react, or the reaction must succeed for the whole to be valid, a normal function call is better. It can be read and followed more easily."],
  ["t", "What is the difference between an event and a command?", "An event describes something that has happened, and has a name in the past tense, such as OrderPaid. It cannot be refused, and there may be no listener or many. A command is a request to do something, such as SendReceipt, has exactly one receiver, and can fail or be refused. If nobody receives it, that is an error. For commands I simply call a function or put a job into a queue. Putting commands on a bus hides who is responsible, without making the parts really independent."],
  ["t", "How do you treat errors of listeners?", "Each listener is called in its own try block, so the others are served in any case and the publisher does not fail because of a side effect. I catch Exception, not BaseException, so that the program can be ended. The error goes with event and listener to a function that is passed in, which by default writes it into the log with the traceback. In tests this function can raise the error. If a listener must not lose anything, it gets a queue with retries and a list of failed events in place of a direct call."],
  ["t", "Which problems arise when the list of listeners changes during `publish`?", "If a listener unsubscribes itself while the loop goes through the list, the following ones move up and one is skipped, without any error. If one registers a new listener, the loop may reach it too and in a bad case never end. So I go through a copy made at the beginning of publish. Then everybody who was registered at this moment gets the event. With several threads there is also a lock around changing and copying, but not around calling, because listeners may take a long time or use the bus themselves."],
  ["t", "How can an event bus cause a memory leak?", "The bus usually lives as long as the program and holds a strong reference to each registered function. A bound method holds its object. So an object that has registered itself is never freed, even if nobody else needs it, and still reacts to events. The remedy is to unsubscribe when the object is closed, for example with the function that subscribe returns, or with a context manager. As an alternative the bus can use weak references, for bound methods with WeakMethod, since a normal weak reference to them is dead immediately."],
  ["t", "How would you design `publish` for asyncio?", "It collects the listeners for the topic and starts all of them together with asyncio.gather and return_exceptions=True. One error then does not cancel the others, and I go through the results and report the exceptions. Normal functions are also allowed: I call them and only await if the result can be awaited. If the publisher should not wait, each slow listener gets its own queue with a limit and a task that works through it. Tasks that are started without a queue must be kept in a set, or they may be collected."],
  ["t", "Explain the outbox pattern and the problem it solves.", "A change in the database and publishing an event are two systems and cannot be done in one step. If I commit first and the program crashes, the event is missing. If I publish first and the commit fails, there is an event for something that never happened. With the outbox I write the event as a row into a table in the same transaction as the change. A separate program reads unsent rows, publishes them and marks them. It may send one twice after a crash, so listeners remember the ids they have already handled."],
  ["t", "Compare Redis Pub/Sub, a message queue and a log such as Kafka.", "Redis Pub/Sub passes a message on to all who are listening at this moment and then forgets it. Whoever was offline has missed it. A message queue keeps each message until a worker confirms it, and each message goes to one worker, so it is good for distributing work. A log keeps all events in order for a longer time. Each group of readers remembers its position, so several groups can read the same events, and one can start again from the beginning. In exchange running it is the most work."],
  ["t", "What are the disadvantages of an event bus in a program?", "The flow becomes invisible: whoever reads the function that pays does not see what happens afterwards. Debugging becomes harder, because cause and effect are in different places. The order of listeners is easily relied upon although nobody promises it. Chains of events can form loops. Typing errors in names remain unnoticed. I limit this by using classes as topics, so all places can be found by searching, by keeping events few and well named, and by calling functions directly wherever exactly one part has to react."],
  ["t", "What belongs in an event, only the id or the whole object?", "Only the id is small and never out of date, but each listener has to ask again, which causes load, and by then the object may have changed, so the listener no longer sees the state at the time of the event. The whole object saves asking but couples all listeners to its structure and may contain data that not everybody should see. I choose the id, the time and the few values that are typically needed, for example the amount. When events leave the program, they are a contract, then I add a version and only extend the fields."],
  ["c", "The bus", "Write `class Bus(on_error)`: `subscribe(topic, listener)` → a function that ends exactly this registration (calling it twice does no harm; the same listener may be registered twice). Topics are classes; `publish(event)` calls all listeners of the class **and its base classes** in the order of their registration, over all classes. Exceptions (`Exception`) go to `on_error(event, listener, error)`, the others are served. Whoever is registered when `publish` begins gets the event, nobody else. Return: the number of listeners called.", `class Bus:
    def __init__(self, on_error):
        self.listeners = {}
    def subscribe(self, topic, listener):
        self.listeners.setdefault(topic, []).append(listener)
        return lambda: self.listeners[topic].remove(listener)
    def publish(self, event):
        for listener in self.listeners.get(type(event), []):
            listener(event)`, `class Base: pass
class Paid(Base): pass
class Other(Base): pass
log, errors = [], []
bus = Bus(lambda e, l, x: errors.append((type(e).__name__, l, type(x).__name__)))
def bad(e): raise KeyError("x")
stop1 = bus.subscribe(Paid, lambda e: log.append("1"))
bus.subscribe(Base, lambda e: log.append("2"))
bus.subscribe(Paid, bad)
three = lambda e: log.append("3")
stop3, again = bus.subscribe(Paid, three), bus.subscribe(Paid, three)
assert bus.publish(Paid()) == 5 and log == ["1", "2", "3", "3"], log
assert errors == [("Paid", bad, "KeyError")]
log.clear()
assert bus.publish(Other()) == 1 and log == ["2"] and bus.publish("text") == 0
stop3(); stop3()
log.clear()
assert bus.publish(Paid()) == 4 and log == ["1", "2", "3"], "only one of the two registrations"
def once(e):
    log.append("once"); stop()
    bus.subscribe(Paid, lambda e: log.append("new"))
stop = bus.subscribe(Paid, once)
bus.subscribe(Paid, lambda e: log.append("last"))
log.clear(); bus.publish(Paid())
assert log == ["1", "2", "3", "once", "last"], log
log.clear(); bus.publish(Paid())
assert log == ["1", "2", "3", "last", "new"], log
def quit(e): raise SystemExit
bus.subscribe(Other, quit)
try:
    bus.publish(Other())
except SystemExit:
    pass
else:
    raise AssertionError("SystemExit must get through")`, `class Bus:
    def __init__(self, on_error):
        self._entries, self._on_error = [], on_error

    def subscribe(self, topic, listener):
        entry = object()
        self._entries.append((entry, topic, listener))
        def stop():
            self._entries = [e for e in self._entries if e[0] is not entry]
        return stop

    def publish(self, event):
        found = [listener for _, topic, listener in self._entries if isinstance(event, topic)]
        for listener in found:
            try:
                listener(event)
            except Exception as error:
                self._on_error(event, listener, error)
        return len(found)`],
  ["c", "One after the other", "Write `class OrderedBus`: `subscribe(topic, listener)`, `publish(topic, value)`. If a listener publishes something itself, this event waits until **all** listeners of the current one are finished. Only the outermost `publish` works through the waiting events. An exception of a listener ends the outermost `publish` and is raised; the waiting events are thrown away, and the bus can be used again afterwards. More than `limit` events in one go (default 100): `RuntimeError`, probably a loop.", `class OrderedBus:
    def __init__(self, limit=100):
        self.listeners = {}
    def subscribe(self, topic, listener):
        self.listeners.setdefault(topic, []).append(listener)
    def publish(self, topic, value):
        for listener in self.listeners.get(topic, []):
            listener(value)`, `bus, log = OrderedBus(), []
bus.subscribe("paid", lambda v: (log.append(f"a{v}"), bus.publish("points", v), bus.publish("level", v)))
bus.subscribe("paid", lambda v: log.append(f"b{v}"))
bus.subscribe("points", lambda v: (log.append(f"p{v}"), bus.publish("end", v)))
bus.subscribe("level", lambda v: log.append(f"l{v}"))
bus.subscribe("end", lambda v: log.append(f"e{v}"))
bus.publish("paid", 1)
assert log == ["a1", "b1", "p1", "l1", "e1"], log
bus.publish("nobody", 1)
def broken(v):
    bus.publish("end", 9)
    raise ValueError(v)
bus.subscribe("bad", broken)
try:
    bus.publish("bad", 7)
except ValueError as e:
    assert e.args == (7,)
else:
    raise AssertionError("the error must be raised")
log.clear()
bus.publish("end", 2)
assert log == ["e2"], "the waiting events were thrown away, the bus works again"
loop, n = OrderedBus(limit=10), []
loop.subscribe("x", lambda v: (n.append(v), loop.publish("x", v + 1)))
try:
    loop.publish("x", 0)
except RuntimeError:
    assert n == list(range(10)), n
else:
    raise AssertionError("endless")`, `from collections import defaultdict, deque

class OrderedBus:
    def __init__(self, limit=100):
        self._listeners, self._waiting = defaultdict(list), deque()
        self._busy, self._limit = False, limit

    def subscribe(self, topic, listener):
        self._listeners[topic].append(listener)

    def publish(self, topic, value):
        self._waiting.append((topic, value))
        if self._busy:
            return
        self._busy, done = True, 0
        try:
            while self._waiting:
                if done == self._limit:
                    raise RuntimeError("too many events in one go, probably a loop")
                done += 1
                topic, value = self._waiting.popleft()
                for listener in tuple(self._listeners.get(topic, ())):
                    listener(value)
        finally:
            self._waiting.clear()
            self._busy = False`],
  ["c", "The outbox", "Tables: `orders(id INTEGER PRIMARY KEY, cents INT)` and `outbox(id INTEGER PRIMARY KEY, topic TEXT, body TEXT, sent INT DEFAULT 0)`. Write `pay(db, id, cents)`: order and event (`\"order.paid\"`, body as JSON `{\"id\": …, \"cents\": …}`) in one transaction; errors of the database are passed on, and then neither is there. And `relay(db, publish)`: sends unsent rows in the order of their ids with `publish(event_id, topic, dict)`, marks each one at once after publishing, and returns the number. If `publish` raises an exception, it stops there and passes the error on; what has been sent stays marked.", `import json

def pay(db, id, cents):
    db.execute("INSERT INTO outbox (topic, body) VALUES ('order.paid', ?)", (json.dumps({"id": id, "cents": cents}),))
    db.commit()
    db.execute("INSERT INTO orders VALUES (?, ?)", (id, cents))
    db.commit()

def relay(db, publish):
    rows = db.execute("SELECT id, topic, body FROM outbox").fetchall()
    for id, topic, body in rows:
        publish(id, topic, body)
    db.execute("UPDATE outbox SET sent = 1")
    return len(rows)`, `import json, sqlite3
db = sqlite3.connect(":memory:")
db.executescript("CREATE TABLE orders (id INTEGER PRIMARY KEY, cents INT); CREATE TABLE outbox (id INTEGER PRIMARY KEY, topic TEXT, body TEXT, sent INT DEFAULT 0);")
pay(db, 5, 100); pay(db, 6, 200)
assert not db.in_transaction
try:
    pay(db, 5, 999)
except sqlite3.IntegrityError:
    pass
else:
    raise AssertionError("order 5 exists already")
assert not db.in_transaction and db.execute("SELECT count(*) FROM outbox").fetchone() == (2,), "no event without an order"
got = []
def flaky(id, topic, body):
    if body["id"] == 6 and not any(g[0] == "down" for g in got):
        got.append(("down",))
        raise ConnectionError
    got.append((id, topic, body))
try:
    relay(db, flaky)
except ConnectionError:
    pass
else:
    raise AssertionError("pass the error on")
db.rollback()
assert db.execute("SELECT sent FROM outbox ORDER BY id").fetchall() == [(1,), (0,)], "the first one stays marked"
pay(db, 7, 300)
assert relay(db, flaky) == 2 and relay(db, flaky) == 0
assert got == [(1, "order.paid", {"id": 5, "cents": 100}), ("down",), (2, "order.paid", {"id": 6, "cents": 200}), (3, "order.paid", {"id": 7, "cents": 300})]`, `import json

def pay(db, id, cents):
    with db:
        db.execute("INSERT INTO orders VALUES (?, ?)", (id, cents))
        db.execute("INSERT INTO outbox (topic, body) VALUES (?, ?)",
                   ("order.paid", json.dumps({"id": id, "cents": cents})))

def relay(db, publish):
    rows = db.execute("SELECT id, topic, body FROM outbox WHERE sent = 0 ORDER BY id").fetchall()
    for id, topic, body in rows:
        publish(id, topic, json.loads(body))
        with db:
            db.execute("UPDATE outbox SET sent = 1 WHERE id = ?", (id,))
    return len(rows)`],
],
/* == end py-lld-event-bus == */
/* == py-lld-chess == */
'py-lld-chess': [
  ["m", "What makes `piece.can_move(from, to)` insufficient as the only rule?", ["After the move one’s own king may be attacked, and the piece cannot know that","Pieces have no colour","The board is too large","Methods are too slow"], 0, "Legality is a property of the position after the move."],
  ["m", "Which board structure answers “what stands here?” and “which pieces are there?” both directly?", ["A list of moves","A dict from square to piece","A set of squares","A text"], 1, "get for one square, items for at most 32 pieces."],
  ["m", "What describes rook, bishop, queen, king and knight completely?", ["Five classes with five loops","Their value in points","A list of directions and whether they slide on","Their starting square"], 2, "A table with five rows and one function."],
  ["m", "Why does the pawn get its own function?", ["There are eight of them","It is the weakest piece","It has no colour","It captures differently from how it moves, has a double step and is promoted"], 3, "The special thing stands out, the rest is data."],
  ["m", "A sliding piece meets an enemy piece. What happens?", ["The square is possible, but the way ends there","It may jump over it","The square is not possible","It goes on to the edge"], 0, "With one’s own piece the square before it is the last one."],
  ["m", "What does “pseudo-legal” mean?", ["A move of the opponent","The piece can move like this, but it has not been checked whether the king is safe","A forbidden move","A move that ends the game"], 1, "Legal moves are filtered out of these."],
  ["m", "Which piece attacks other squares than those it can move to?", ["The knight","The queen","The pawn","The king"], 2, "It attacks diagonally, also when the squares are empty."],
  ["m", "How do you find out most cleverly whether a square is attacked?", ["List all moves of the opponent","Ask each piece object","With a random game","Look out from the square in all directions and see which piece is met first"], 3, "The same table of directions, only from the other end."],
  ["m", "Where is `attacked(square, by)` needed, besides check?", ["For castling: the king may not pass over an attacked square","For the promotion","For the display","For the notation"], 0, "And for the king’s own moves, if you do not filter these by trying."],
  ["m", "A pinned knight. Which rule do you have to write for it?", ["One that finds pinned pieces","None: trying the move shows that the king is attacked","One in the class Knight","One for each direction"], 1, "Only the result is judged. Pins, blocks and escapes follow from this."],
  ["m", "No legal move, king not attacked. How does the game end?", ["White wins","Mate","Stalemate, a draw","It goes on"], 2, "Mate means no legal move and in check."],
  ["m", "Why does a piece not store its own square?", ["To save memory","Because it is a string","Squares cannot be stored","The place would be stored twice and could contradict itself"], 3, "The key in the dict is the only place where it stands."],
  ["m", "A move is stored as a list of `(square, before, after)`. What does `undo` have to know?", ["Nothing about chess, it writes the old values back","All the special moves","The colour","The next move"], 0, "That is why it is right for castling and en passant too."],
  ["m", "How many changes does castling have in this form?", ["One","Four","Two","Three"], 1, "e1 empty, g1 king, h1 empty, f1 rook."],
  ["m", "What must an undo restore besides the pieces?", ["The display","The number of players","The castling rights and the en passant square","Nothing"], 2, "They cannot be seen on the board but belong to the position."],
  ["m", "King to e2 and back to e1. Why is the position a different one from before?", ["The board looks different","White has lost a move","It is not","The right to castle is lost"], 3, "Two boards can look the same and still allow different moves."],
  ["m", "What is perft?", ["Counting all positions after n half moves and comparing with known numbers","A program for playing","The evaluation of a position","A chess clock"], 0, "20, 400, 8,902 from the starting position."],
  ["m", "How do you add a computer opponent without changing the core?", ["As a subclass of the board","As a function that gets the position and returns one of the legal moves","As a new kind of piece","In `undo`"], 1, "It uses legal, make and undo, nothing else."],
  ["m", "Moves come over the network from a client. What must the server do?", ["Take them over","Ask the opponent","Check each move with its own rules","Only store them"], 2, "Never trust the client, even if it checks as well."],
  ["m", "“Make it a framework for all board games.” What is a sensible answer?", ["Yes, with an abstract class for everything","That is impossible","Write six subclasses first","With the second game I pull out what both really share"], 3, "With one example you cannot know what is common."],
  ["o", `def square(name): return int(name[1]) - 1, "abcdefgh".index(name[0])
def name(s): return "abcdefgh"[s[1]] + str(s[0] + 1)
print(square("e4"), name((0, 7)), name(square("c3")))`, ["(3, 4) h1 c3","(4, 3) h1 c3","(3, 4) a8 c3","(4, 5) h1 c3"], 0, "Row first, both beginning with 0."],
  ["o", `board = {(0, 0): "wR", (1, 0): "wP", (0, 3): "bN"}
def ray(frm, d):
    r, c = frm[0] + d[0], frm[1] + d[1]
    while 0 <= r < 8 and 0 <= c < 8:
        yield r, c
        if (r, c) in board: return
        r, c = r + d[0], c + d[1]
print(len(list(ray((0, 0), (1, 0)))), list(ray((0, 0), (0, 1))))`, ["0 [(0, 1), (0, 2)]","1 [(0, 1), (0, 2), (0, 3)]","1 [(0, 1), (0, 2)]","7 [(0, 1), (0, 2), (0, 3)]"], 1, "The ray includes the first piece. Whether it may be captured is decided by the colour."],
  ["o", `J = [(a, b) for a in (-2, -1, 1, 2) for b in (-2, -1, 1, 2) if abs(a) != abs(b)]
def n(r, c): return sum(0 <= r + a < 8 and 0 <= c + b < 8 for a, b in J)
print(len(J), n(0, 0), n(0, 1), n(4, 4))`, ["8 1 2 8","16 2 3 8","8 2 3 8","8 2 4 8"], 2, "In the corner a knight has two moves, in the middle eight."],
  ["o", `board = {"e1": "K", "h1": "R"}
writes = {"e1": None, "g1": "K", "h1": None, "f1": "R"}
changes = [(s, board.get(s), new) for s, new in writes.items()]
for s, _, new in changes:
    if new: board[s] = new
    else: board.pop(s)
after = sorted(board)
for s, old, _ in reversed(changes):
    if old: board[s] = old
    else: board.pop(s)
print(after, board == {"e1": "K", "h1": "R"})`, ["['e1', 'h1'] True","['f1', 'g1'] False","['e1', 'f1', 'g1', 'h1'] True","['f1', 'g1'] True"], 3, "The old values are written back. The order of the keys does not matter when comparing dicts."],
  ["o", `row = "r1bq2k1"
out = []
for x in row:
    out += [None] * int(x) if x.isdigit() else [x]
print(len(out), out.index("k"), out.count(None))`, ["8 6 4","7 6 3","8 5 4","8 6 3"], 0, "A digit stands for that many empty squares: 1 + 2 + 1."],
  ["o", `from collections import Counter
seen = Counter()
for position in ["a", "b", "a", "b", "a"]:
    seen[position] += 1
    if seen[position] == 3:
        print("draw at", sum(seen.values()), seen["b"])`, ["draw at 3 1","draw at 5 2","draw at 5 3","draw at 6 2"], 1, "With hashable positions, repetition is a Counter."],
  ["o", `def state(moves, check):
    if moves: return "check" if check else "goes on"
    return "mate" if check else "stalemate"
print(state([1], True), state([], False), state([], True), sep=", ")`, ["mate, stalemate, mate","check, mate, stalemate","check, stalemate, mate","check, goes on, mate"], 2, "First whether there are legal moves, then whether the king is attacked."],
  ["o", `import copy
class Piece:
    def __init__(self, at): self.at = at
board = {"e2": Piece("e2")}
trial = dict(board)
trial["e2"].at = "e4"
print(board["e2"].at, copy.deepcopy(board)["e2"] is board["e2"], len(trial))`, ["e2 False 1","e2 True 1","e4 True 1","e4 False 1"], 3, "dict() copies only the outer level. With changeable pieces the trial changes the real board."],
  ["o", `def pawn(color, r):
    step, start = (1, 1) if color == "w" else (-1, 6)
    return [r + step] + ([r + 2 * step] if r == start else [])
print(pawn("w", 1), pawn("b", 6), pawn("w", 6), pawn("b", 1))`, ["[2, 3] [5, 4] [7] [0]","[2, 3] [7, 8] [7] [0]","[2, 3] [5, 4] [7, 8] [0]","[2] [5] [7] [0]"], 0, "Only from its own starting row does it go two steps."],
  ["o", `def legal(moves, unsafe):
    for m in moves:
        print("try", m, end=" ")
        if m not in unsafe:
            yield m
print("any:", any(legal(["a", "b", "c"], {"a"})))`, ["try a try b try c any: True","try a try b any: True","any: True","try a any: False"], 1, "A generator stops at the first legal move. For mate that is enough."],
  ["o", `rights = "KQkq"
for sq in ("h1", "e8"):
    lost = {"e1": "KQ", "h1": "K", "a1": "Q", "e8": "kq"}[sq]
    rights = "".join(c for c in rights if c not in lost)
print(rights or "-", len(rights))`, ["KQ 2","- 0","Q 1","Qkq 3"], 2, "White loses the short side, Black both."],
  ["o", `def perft(n):
    return 1 if n == 0 else sum(perft(n - 1) for _ in range(3))
print(perft(1), perft(3), perft(0))`, ["3 9 1","1 27 0","3 27 0","3 27 1"], 3, "With three moves in each position there are 3 × 3 × 3 ways. Depth 0 is one position."],
  ["t", "How do you begin the design of a chess game?", "I first limit the task: two people at one board, all moves, check, mate, stalemate and undo, no computer opponent and no network. I ask about castling and en passant. Then I choose the board as a dict from square to piece and describe the pieces as data. The core is the function that says whether a square is attacked, because legal moves follow from it by trying. Only then come the pawn, undo and the special moves. In this order there is always something that works."],
  ["t", "Would you use inheritance for the pieces? Give reasons.", "Not at first. Rook, bishop, queen, king and knight differ only in their directions and in whether they slide on, so a table with one common function is shorter than five classes. Only the pawn has rules of its own and gets a function. Inheritance would be defensible if each piece really had behaviour of its own. A disadvantage of objects is that they tempt one to store the square inside, which makes copying and undoing harder. A new piece is one row in the table."],
  ["t", "How do you find out whether a move is legal?", "I first generate all possible moves according to the table. For each one I make the move on the board, check whether my own king is attacked, and undo it. Only moves after which the king is safe are legal. So I need no rules for pinned pieces, for blocking or for escaping, because they all follow from the result. For the check itself I look out from the king’s square in all directions and see whether the first piece I meet could attack along this line."],
  ["t", "How would you implement undo so that it works for all special moves?", "Each move is stored as a list of changes with square, old content and new content, plus the castling rights, the en passant square and the counters from before. When making the move the new contents are written, when undoing the old ones, in reverse order. Castling has four changes, en passant three, a promotion two, but undo treats them all alike and knows no rule of chess. It is the command pattern. Redo is possible too by keeping the undone moves on a second stack until a new move is made."],
  ["t", "Why is the board alone not enough to describe a position?", "Because some rules depend on what happened before. Castling is allowed only if king and rook have never moved, en passant only straight after the double step. In addition there are the player whose turn it is, the number of half moves since the last capture or pawn move, and how often the position has occurred. The text form FEN contains nearly all of that in one line. When a game is saved or a repetition is searched for, this whole position must be compared, not only the pieces."],
  ["t", "Explain perft and what it is good for.", "Perft counts how many positions can be reached from a position after n half moves. For the starting position the numbers are known: 20, 400, 8,902, 197,281. My program goes through all legal moves recursively with make and undo and counts. If a rule is missing or undo does not restore something, the number differs. So one short test checks moving, capturing, check and undoing together. If it is wrong, I compare the counts per first move with another program and narrow down the position in which the rule fails."],
  ["t", "What are the advantages and disadvantages of copying the board for trying a move?", "Copying is simple and safe: the original remains untouched, and nothing has to be restored. With a dict and immutable pieces it is one line and at most 32 entries. The disadvantage is the time if very many positions are searched, as in a computer opponent. Making and undoing changes only a few squares, but must restore everything exactly, including the invisible state. In an interview I would begin with the copy, and change over when undo is needed anyway for the player."],
  ["t", "How do you treat castling in your design?", "The conditions are: the right to castle still exists, that is king and rook have never moved, the squares in between are empty, and the king does not stand on an attacked square, does not cross one and does not end on one. For the last three I use the function attacked. The move itself is four changes, two for the king and two for the rook. The right is part of the position, is lost with the first move of king or rook, also when the rook is captured, and comes back with undo."],
  ["t", "Name typical mistakes in a chess design in an interview.", "Beginning with six classes and no working move. Storing the square both in the piece and on the board, so they contradict each other after undo. Thinking of check only at the end, though it decides how legal moves are made. Mixing up mate and stalemate. Assuming that a pawn attacks the squares it can go to. Copying the board only on the outside, while the pieces are changeable. And writing about a computer opponent or a user interface before two people can play a game to its end."],
  ["t", "How would you extend the game to two players over the network?", "The server has the only valid game. The clients send moves as short text, for example e2e4, together with the number of the half move, so that a repeated or late message is recognised. The server checks whether it is this player’s turn and whether the move is legal, makes it and sends the new move to both and to spectators. The client may check as well to be pleasant, but that does not count. After a lost connection a client gets the position or the whole list of moves. The core with rules and undo is not changed for this."],
  ["c", "Moves without a pawn", "Write `moves(board, frm)`: `board` is a dict `(row, column) → \"wR\"` etc. (kinds R, B, Q, K, N). Return the sorted list of target squares of the piece on `frm`: slide until something is in the way, capture the other colour, never go onto one’s own piece, never leave the board. No check needed. An empty `frm`: `KeyError`.", `def moves(board, frm):
    piece = board[frm]
    out = []
    for r in range(8):
        for c in range(8):
            same = r == frm[0] or c == frm[1]
            if piece[1] in "RQ" and same and (r, c) != frm:
                out.append((r, c))
    return out`, `b = {(0, 0): "wR", (3, 0): "wP", (0, 3): "bN", (7, 7): "bK"}
assert moves(b, (0, 0)) == [(0, 1), (0, 2), (0, 3), (1, 0), (2, 0)]
assert moves(b, (0, 3)) == [(1, 1), (1, 5), (2, 2), (2, 4)]
assert moves(b, (7, 7)) == [(6, 6), (6, 7), (7, 6)]
assert len(moves({(3, 3): "wQ"}, (3, 3))) == 27 and len(moves({(0, 0): "bB"}, (0, 0))) == 7
assert len(moves({(4, 4): "wN"}, (4, 4))) == 8 and len(moves({(4, 4): "wK"}, (4, 4))) == 8
c = {(2, 2): "bB", (3, 3): "wQ", (1, 1): "bK", (4, 4): "wP"}
assert moves(c, (2, 2)) == [(0, 4), (1, 3), (3, 1), (3, 3), (4, 0)], "nothing behind the queen, nothing onto the own king"
before = dict(b); moves(b, (0, 0)); assert b == before
try:
    moves(b, (5, 5))
except KeyError:
    pass
else:
    raise AssertionError("empty square")`, `STRAIGHT = [(0, 1), (0, -1), (1, 0), (-1, 0)]
DIAGONAL = [(1, 1), (1, -1), (-1, 1), (-1, -1)]
JUMPS = [(a, b) for a in (-2, -1, 1, 2) for b in (-2, -1, 1, 2) if abs(a) != abs(b)]
PIECES = {"R": (STRAIGHT, True), "B": (DIAGONAL, True), "Q": (STRAIGHT + DIAGONAL, True),
          "K": (STRAIGHT + DIAGONAL, False), "N": (JUMPS, False)}

def moves(board, frm):
    color, kind = board[frm]
    directions, slides = PIECES[kind]
    found = []
    for dr, dc in directions:
        r, c = frm[0] + dr, frm[1] + dc
        while 0 <= r < 8 and 0 <= c < 8:
            other = board.get((r, c))
            if other is None or other[0] != color:
                found.append((r, c))
            if other is not None or not slides:
                break
            r, c = r + dr, c + dc
    return sorted(found)`],
  ["c", "Undo and redo", "Write `class Editor(cells)`: `cells` is a dict (a copy of it is kept). `apply(writes)`: writes several entries at once, value `None` removes the key. `undo()` and `redo()` take back or repeat one such step and return True, or False if there is nothing. After a new `apply`, redo is no longer possible. `state()` returns a copy. No complete copies in the history: `size()` returns the number of stored changes (key, before, after) in undo and redo together; entries that change nothing are not stored, and a step without changes is not a step.", `class Editor:
    def __init__(self, cells):
        self.cells, self.old = cells, []
    def apply(self, writes):
        self.old.append(dict(self.cells))
        self.cells.update(writes)
    def undo(self):
        self.cells = self.old.pop()
        return True
    def redo(self):
        return False
    def state(self):
        return self.cells
    def size(self):
        return sum(map(len, self.old))`, `source = {"e1": "K", "h1": "R"}
e = Editor(source)
assert e.undo() is False and e.redo() is False
e.apply({"e1": None, "g1": "K", "h1": None, "f1": "R"})
assert e.state() == {"g1": "K", "f1": "R"} and source == {"e1": "K", "h1": "R"} and e.size() == 4
e.apply({"g1": None, "g2": "K"})
assert e.undo() is True and e.state() == {"g1": "K", "f1": "R"} and e.size() == 6
assert e.undo() is True and e.state() == source and e.undo() is False
assert e.redo() is True and e.redo() is True and e.redo() is False and e.state() == {"g2": "K", "f1": "R"}
e.undo()
e.apply({"f1": "Q", "g1": "K"})
assert e.redo() is False and e.size() == 5, "g1 stays the same: not stored; the old redo is gone"
e.undo(); assert e.state() == {"g1": "K", "f1": "R"}
e.apply({"g1": "K", "zz": None})
assert e.redo() is True, "a step that changes nothing does not count and does not destroy the redo"
s = e.state(); s.clear(); assert e.state() == {"g1": "K", "f1": "Q"}`, `class Editor:
    def __init__(self, cells):
        self._cells, self._undo, self._redo = dict(cells), [], []

    def _write(self, key, value):
        if value is None:
            self._cells.pop(key, None)
        else:
            self._cells[key] = value

    def apply(self, writes):
        changes = [(k, self._cells.get(k), v) for k, v in writes.items() if self._cells.get(k) != v]
        if not changes:
            return
        for key, _, after in changes:
            self._write(key, after)
        self._undo.append(changes)
        self._redo.clear()

    def undo(self):
        if not self._undo:
            return False
        changes = self._undo.pop()
        for key, before, _ in reversed(changes):
            self._write(key, before)
        self._redo.append(changes)
        return True

    def redo(self):
        if not self._redo:
            return False
        changes = self._redo.pop()
        for key, _, after in changes:
            self._write(key, after)
        self._undo.append(changes)
        return True

    def state(self):
        return dict(self._cells)

    def size(self):
        return sum(map(len, self._undo + self._redo))`],
  ["c", "Tic-tac-toe on any board", "Write `class Game(n=3, k=3)`: X begins. `play(row, col)` returns `\"X\"` or `\"O\"` if this move wins (`k` in a row: horizontal, vertical, both diagonals), `\"draw\"` if the board is full, otherwise None. Occupied, outside the board or after the end of the game: `ValueError`, and nothing changes. `undo()` takes the last move back, also after the end; without a move: `ValueError`. `turn` says who is next. After a move only look at the lines through this square.", `class Game:
    def __init__(self, n=3, k=3):
        self.n, self.board, self.turn = n, [["" for _ in range(n)] for _ in range(n)], "X"
    def play(self, row, col):
        self.board[row][col] = self.turn
        won = all(self.board[row][c] == self.turn for c in range(self.n))
        self.turn = "O" if self.turn == "X" else "X"
        return "X" if won else None
    def undo(self):
        pass`, `def bad(f, *a):
    try:
        f(*a)
    except ValueError:
        return True
    return False
g = Game()
assert bad(g.undo) and g.turn == "X"
assert [g.play(*m) for m in ((0, 0), (1, 1), (0, 1), (2, 2))] == [None] * 4
assert bad(g.play, 0, 0) and bad(g.play, -1, 0) and bad(g.play, 0, 3) and g.turn == "X"
assert g.play(0, 2) == "X" and bad(g.play, 1, 0)
g.undo()
assert g.turn == "X" and g.play(1, 0) is None and g.play(0, 2) is None
assert g.play(2, 0) == "X", "column"
g = Game()
for m in ((0, 0), (0, 2), (0, 1), (1, 1), (2, 2)):
    assert g.play(*m) is None
assert g.play(2, 0) == "O", "the other diagonal"
g = Game()
r = [g.play(*m) for m in ((0, 0), (0, 1), (0, 2), (1, 1), (1, 0), (1, 2), (2, 1), (2, 0), (2, 2))]
assert r == [None] * 8 + ["draw"] and bad(g.play, 0, 0)
g = Game(10, 5)
for c in (3, 4, 6, 7):
    assert g.play(5, c) is None and g.play(9, c) is None
assert g.play(5, 5) == "X", "the gap in the middle closes the line"
g = Game(1000, 5)
assert g.play(999, 999) is None`, `class Game:
    def __init__(self, n=3, k=3):
        self._n, self._k, self._board, self._moves = n, k, {}, []
        self._over = False

    @property
    def turn(self):
        return "XO"[len(self._moves) % 2]

    def _line(self, row, col, dr, dc, who):
        count = 0
        while self._board.get((row + dr, col + dc)) == who:
            row, col, count = row + dr, col + dc, count + 1
        return count

    def play(self, row, col):
        if self._over or not (0 <= row < self._n and 0 <= col < self._n) or (row, col) in self._board:
            raise ValueError("not possible")
        who = self.turn
        self._board[row, col] = who
        self._moves.append((row, col))
        for dr, dc in ((0, 1), (1, 0), (1, 1), (1, -1)):
            if 1 + self._line(row, col, dr, dc, who) + self._line(row, col, -dr, -dc, who) >= self._k:
                self._over = True
                return who
        if len(self._moves) == self._n ** 2:
            self._over = True
            return "draw"
        return None

    def undo(self):
        if not self._moves:
            raise ValueError("no move yet")
        del self._board[self._moves.pop()]
        self._over = False`],
],
/* == end py-lld-chess == */
/* == py-lld-file-system == */
'py-lld-file-system': [
  ["m", "Which pattern is behind files and folders in one tree?", ["Composite","Singleton","Observer","Factory"], 0, "A folder consists of nodes, which may again be folders."],
  ["m", "What does a `Folder` contain in a good design?", ["Its full path","A dict from name to node","A list of all files below it","The content of its files"], 1, "Finding a child by name is one step then."],
  ["m", "Why does a node not know its own name?", ["To save memory","Names are not strings","The name belongs to the entry in the folder, so renaming changes only one place","Because of the rights"], 2, "And the same file can have two names in two folders."],
  ["m", "What is the first step with each path that comes in?", ["Look it up in a cache","Check its length","Convert it to upper case","Turn it into a list of names"], 3, "After that nobody has to think about slashes any more."],
  ["m", "What becomes of `/a/./b//../c`?", ["[\"a\", \"c\"]","[\"a\", \"b\", \"c\"]","[\"c\"]","[\"a\", \".\", \"b\", \"..\", \"c\"]"], 0, "Empty parts and the dot are dropped, .. removes b."],
  ["m", "What is `/../..` ?", ["An error","The root","The folder above the root","An empty file"], 1, "In the root .. stays in the root."],
  ["m", "Which helper do commands such as mkdir, write, rm and mv need?", ["One that returns the full path","One that sorts the children","One that returns the folder above and the last name","One that returns the size"], 2, "It also works when the last name does not exist yet."],
  ["m", "`read(\"/a/b\")`, but `/a` is a file. Which error fits?", ["FileNotFoundError","IsADirectoryError","PermissionError","NotADirectoryError"], 3, "The path goes on although a is not a folder."],
  ["m", "Why is `None` a bad answer from `read` for a missing file?", ["It is easily confused with an empty file, and the mistake is noticed late","None cannot be returned","It is slow","Because of the type of the path"], 0, "An error says at once what is wrong."],
  ["m", "How many steps does moving a folder with a million files take in the tree?", ["A million","One: only an entry changes from one dict to another","As many as it has levels","log n"], 1, "That is the great advantage over a flat dict with full paths."],
  ["m", "How do you check that a folder is not moved into itself?", ["`target.startswith(source)` on the strings","It cannot happen","`target[:len(source)] == source` on the lists of names","By counting the files"], 2, "/annex begins with /ann as a string, but lies elsewhere."],
  ["m", "What does the right “execute” mean for a folder?", ["Its programs may be started","It may be deleted","Its names may be listed","One may go through it to something inside"], 3, "Listing the names is “read”."],
  ["m", "Whether you may delete a file in Unix depends on …", ["… the right to write on its folder","… the right to write on the file","… its size","… its owner alone"], 0, "Deleting changes the list of names in the folder."],
  ["m", "Where do you check the right to enter?", ["In each command","In the helper that walks the path, for each folder on the way","Only at the last folder","When logging in"], 1, "One place that all commands go through. So none is forgotten."],
  ["m", "A file has two hard links. What does `rm` of one of them do?", ["It deletes the content","It is forbidden","It removes one name, the other one still works","Both names disappear"], 2, "The content goes only with the last name."],
  ["m", "What is a symbolic link in this design?", ["A second reference to the same file","A folder without children","A copy","A node of its own that contains a path"], 3, "When walking one goes on with this path, with a limit against rings."],
  ["m", "Why does following links need a counter?", ["Links can point to each other in a ring","To count the files","For the rights","Because of the recursion depth of folders"], 0, "Unix gives up after 40 steps with an error."],
  ["m", "What is the disadvantage of storing the size in each folder?", ["`size` becomes slower","Each write has to correct all folders up to the root","The size is then wrong in principle","It needs a database"], 1, "Reading quickly in exchange for writing more. Only if it is asked very often."],
  ["m", "A single dict `{\"/a/b.txt\": \"…\"}` for everything. What is expensive?", ["Reading a file","Writing a file","Moving a folder and listing it","Nothing"], 2, "All entries have to be looked at. Object stores such as S3 have this property."],
  ["m", "Which test finds the most errors with little effort?", ["Create a folder and list it","Compare the size with a table","Test only the root","Random commands on the design and on a real temporary folder, and compare"], 3, "The real file system is the model that knows all the answers."],
  ["o", `import posixpath
for p in ("/a//b/../c/", "/../x", "a/./b", "/"):
    print(posixpath.normpath(p), end=" ")`, ["/a/c /x a/b /","/a/b/c /../x a/b /","/a/c/ /x a/b /","/a/c /x /a/b /"], 0, "A relative path remains relative, and the trailing slash goes."],
  ["o", `print("/a/b".split("/"), [n for n in "/".split("/") if n])`, ["['a', 'b'] []","['', 'a', 'b'] []","['', 'a', 'b'] ['']","['a', 'b'] ['/']"], 1, "Before the first slash there is an empty part. The root becomes the empty list."],
  ["o", `def parts(p):
    out = []
    for n in p.split("/"):
        if n == "..":
            out = out[:-1]
        elif n not in ("", "."):
            out.append(n)
    return out
print(parts("/a/b/../../../c"), parts("..."))`, ["['a', 'c'] []","['c'] []","['c'] ['...']","[] ['...']"], 2, "Going up in the root changes nothing. Three dots are an ordinary name."],
  ["o", `root = {"a": {"b": {"x": "1"}}}
node = root.pop("a")
node["b"]["a"] = node
print(root, node["b"]["a"] is node, len(node["b"]))`, ["{'a': {...}} True 2","{} False 1","RecursionError","{} True 2"], 3, "mv /a /a/b: root is empty, and a and b hold each other."],
  ["o", `def size(node):
    return len(node) if isinstance(node, str) else sum(map(size, node.values()))
print(size({"a": "abc", "b": {"c": "", "d": {"e": "xy"}}, "f": {}}))`, ["5","3","6","TypeError"], 0, "3 + 0 + 2, and an empty folder gives 0."],
  ["o", `def walk(node, path=""):
    yield path or "/"
    if isinstance(node, dict):
        for name in sorted(node):
            yield from walk(node[name], f"{path}/{name}")
print(list(walk({"b": "", "a": {"c": ""}})))`, ["['/', '/b', '/a', '/a/c']","['/', '/a', '/a/c', '/b']","['/', '/a', '/b', '/a/c']","['/a', '/a/c', '/b']"], 1, "First the folder itself, then child by child, each one with everything below it."],
  ["o", `mode = 0o754
print([mode >> s & 7 for s in (6, 3, 0)], bool(mode >> 3 & 2), oct(mode & ~0o050))`, ["[7, 5, 4] True 0o704","[4, 5, 7] False 0o704","[7, 5, 4] False 0o704","[7, 5, 4] False 0o754"], 2, "The group has 5 = read + enter, so no 2. Then the group loses both."],
  ["o", `a, b = ["home", "ann"], ["home", "annex"]
s, t = "/home/ann", "/home/annex"
print(t.startswith(s), b[:len(a)] == a, (a + ["x"])[:2] == a)`, ["True True True","False False True","True False False","True False True"], 3, "With strings annex would be “inside” ann. With lists it is right."],
  ["o", `folder = {"b": 1, "a": 2, "B": 3, "10": 4, "9": 5}
print(sorted(folder), list(folder)[0])`, ["['10', '9', 'B', 'a', 'b'] b","['9', '10', 'a', 'B', 'b'] b","['10', '9', 'a', 'b', 'B'] b","['10', '9', 'B', 'a', 'b'] 10"], 0, "Sorted by characters: digits, capitals, small letters. The dict itself keeps the order of insertion."],
  ["o", `from dataclasses import dataclass
@dataclass
class File:
    text: str
f = File("one")
a, b = {"x": f}, {"y": f}
b["y"].text += " two"
del b["y"]
print(a["x"].text, b)`, ["one {}","one two {}","KeyError","one two {'y': None}"], 1, "Two names for one file. Changing through one is visible through the other, deleting one name is not."],
  ["o", `for e in (NotADirectoryError("a"), IsADirectoryError("b"), FileExistsError("c"), KeyError("d")):
    print(isinstance(e, OSError), end=" ")`, ["True True False False","False False False False","True True True False","True True True True"], 2, "They all belong to OSError, so one except is enough for the caller."],
  ["o", `links = {"a": "b", "b": "c", "c": "a", "d": "file"}
def follow(name, hops=0):
    if hops > 5: return "too many"
    return follow(links[name], hops + 1) if name in links else (name, hops)
print(follow("d"), follow("a"))`, ["('file', 0) too many","('file', 1) RecursionError","file too many","('file', 1) too many"], 3, "a, b and c form a ring. Without the counter it would only end at the recursion limit."],
  ["t", "How do you design the data structure of a file system in memory?", "I use two kinds of node. A file has content, a folder has a dict from name to node, and a node can again be a folder. This is the composite pattern. The name stands only as a key in the folder, so renaming and moving change only entries of folders. The root is a folder without a name. I leave out a reference to the parent, because all commands come from above with a path, and mv would have to keep it right. Common properties such as owner, mode and time stand in both."],
  ["t", "Which two helper functions carry the whole design, and why?", "The first one walks from the root along a list of names and returns the node, or raises an error if a name is missing or a file stands in the middle of the path. The second one returns the folder above and the last name, which is needed for creating, writing, deleting and moving, also if the last name does not exist yet. All commands then consist of a few lines. Errors, special cases of the root and later the rights are treated in one place, so that no command can forget them."],
  ["t", "How do you treat paths with `.`, `..` and double slashes?", "At the entrance each path is turned into a list of names. If it is relative, the current folder is put in front. Then I split at the slash, drop empty parts and single dots, and with two dots I remove the last name, if there is one, because above the root there is nothing. posixpath.normpath does this on the text. With symbolic links this calculation would not be exact, since the parent of the target is meant there, then one has to go up in the tree and not in the text."],
  ["t", "What must you watch when moving a folder?", "Before changing anything I check whether the source exists and is not the root, whether the folder of the target exists, whether something with this name is already there, and above all whether the target lies inside the source. Otherwise the subtree would hang in itself and could not be reached from the root any more. I make this check with lists of names, since with strings /annex would count as inside /ann. If the target is an existing folder, the source goes into it. The move itself is then only one entry from one dict to another."],
  ["t", "Explain the three Unix rights for folders and where you check them.", "Read on a folder means seeing the names in it. Write means creating, renaming and deleting entries, so deleting a file depends on its folder and not on the file. Execute means going through the folder to something inside. I check the right to go through in the helper that walks the path, for each folder on the way, and the right to write in the helper that returns the folder above. Then read and write on the file itself are checked in the commands. For each node the owner, the group and others are distinguished."],
  ["t", "Compare a tree of nodes with a flat dict from full path to content.", "In the flat dict finding a file is a single step, and the code is very short. But listing a folder means going through all paths, empty folders need an entry of their own, and moving a folder changes the key of every file below it. In the tree finding costs one step per level, which is hardly noticeable, but listing and moving are cheap. For a file system I take the tree. Object stores use the flat form, because they have to distribute the keys over many machines and hardly ever rename."],
  ["t", "How would you implement `find` and the size of a folder?", "I write a generator that goes through the tree from a given node and yields each path with its node. The search filters this by a pattern on the last name, for example with fnmatch, and the size adds up the lengths of all files. Both are then one line. The size costs as many steps as there are nodes below. If it is asked very often, each folder can store its sum, but then each write has to correct all folders on the way to the root. I would do that only after measuring."],
  ["t", "How do you add symbolic links?", "They are a third kind of node that contains only a path. In the helper that walks the path I check whether the next node is a link. If so, the walk goes on with the path of the link, relative to the folder in which it stands, and the remaining names are attached. A counter limits the number of links followed, because two links may point to each other, and after for example 40 steps an error is raised. When deleting, only the link itself is removed. The target may be missing, then reading gives FileNotFoundError."],
  ["t", "Which edge cases do you test in a file system?", "The root: list it, delete it, move it. Paths with double slashes, a slash at the end, with dots and with .. above the root. A file in the middle of a path. Creating something that exists, as the same and as the other kind. An empty file, which must not count as missing. Deleting a folder that is not empty. Moving into itself, into an existing folder, onto an existing name, and to a name that only begins the same way. In addition I let random commands run on my design and on a real temporary folder and compare the results."],
  ["t", "How do you make the file system safe for several threads?", "I begin with a single lock around each public command, since they are all short, and nobody then sees a half-finished change, for example in mv between taking out and putting in. If measurements show that reading has to wait too often, a lock that allows many readers or one writer is the next step. A lock per folder allows more at once, but mv needs two of them, and with a fixed order of the locks one has to prevent two moves from waiting for each other. I would only do that with a real reason."],
  ["c", "Clean paths", "Write `names(path, cwd=\"/\")` → list of names (absolute; relative paths begin at `cwd`; `.`, `..`, `//` and a slash at the end are resolved, `..` in the root stays there) and `inside(path, folder)` → True if `path` is the same as `folder` or lies below it (both absolute). An empty path: `ValueError`. Without `posixpath`.", `def names(path, cwd="/"):
    return path.strip("/").split("/")

def inside(path, folder):
    return path.startswith(folder)`, `assert names("/") == [] and names("/a/b") == ["a", "b"] and names("/a//b/") == ["a", "b"]
assert names("/a/./b/../c") == ["a", "c"] and names("/../../x") == ["x"]
assert names("b", "/a") == ["a", "b"] and names("../b", "/a/c") == ["a", "b"] and names("..", "/") == []
assert names("/b", "/a") == ["b"] and names(".", "/a/x/") == ["a", "x"]
assert names("/...") == ["..."] and names("/a b/.c") == ["a b", ".c"]
assert inside("/a/b", "/a") and inside("/a", "/a/") and inside("/x", "/") and inside("/", "/")
assert not inside("/ab", "/a") and not inside("/a", "/a/b") and not inside("/a/../b", "/a")
try:
    names("")
except ValueError:
    pass
else:
    raise AssertionError("empty path")`, `def names(path, cwd="/"):
    if not path:
        raise ValueError("empty path")
    whole = path if path.startswith("/") else cwd + "/" + path
    found = []
    for name in whole.split("/"):
        if name == "..":
            del found[-1:]
        elif name not in ("", "."):
            found.append(name)
    return found

def inside(path, folder):
    path, folder = names(path), names(folder)
    return path[:len(folder)] == folder`],
  ["c", "The file system", "Write `class FS` with absolute paths without special cases (`\"/a/b\"`, root `\"/\"`): `mkdir(path)` creates missing folders as well, an existing folder is fine; `write(path, text)` creates or replaces (the folder must exist); `read(path)`; `ls(path)` → sorted names, for a file its own name; `rm(path)` deletes anything, except the root (`ValueError`). Errors: missing → `FileNotFoundError`; a file in the middle of the path, or in place of a folder for `mkdir` → `NotADirectoryError`; `read` or `write` on a folder → `IsADirectoryError`. After an error nothing has changed.", `class FS:
    def __init__(self):
        self.files = {}
    def mkdir(self, path):
        self.files[path] = None
    def write(self, path, text):
        self.files[path] = text
    def read(self, path):
        return self.files[path]
    def ls(self, path):
        return sorted(p.split("/")[-1] for p in self.files if p.startswith(path))
    def rm(self, path):
        del self.files[path]`, `def err(kind, f, *a):
    try:
        f(*a)
    except Exception as e:
        return type(e) is kind
    return False
fs = FS()
assert fs.ls("/") == []
fs.mkdir("/a/b/c"); fs.mkdir("/a/b"); fs.mkdir("/")
fs.write("/a/z.txt", "one"); fs.write("/a/z.txt", ""); fs.write("/a/ab", "two")
assert fs.ls("/") == ["a"] and fs.ls("/a") == ["ab", "b", "z.txt"] and fs.ls("/a/b/c") == [] and fs.ls("/a/ab") == ["ab"]
assert fs.read("/a/z.txt") == "" and fs.read("/a/ab") == "two"
assert err(FileNotFoundError, fs.read, "/x") and err(FileNotFoundError, fs.write, "/x/y", "") and err(FileNotFoundError, fs.ls, "/a/q")
assert err(NotADirectoryError, fs.read, "/a/ab/x") and err(NotADirectoryError, fs.write, "/a/ab/x", "") and err(NotADirectoryError, fs.mkdir, "/a/ab")
assert err(NotADirectoryError, fs.mkdir, "/a/ab/new/x") and fs.ls("/a") == ["ab", "b", "z.txt"]
assert err(IsADirectoryError, fs.read, "/a") and err(IsADirectoryError, fs.write, "/a/b", "x") and err(IsADirectoryError, fs.write, "/", "x")
assert err(ValueError, fs.rm, "/") and err(FileNotFoundError, fs.rm, "/a/none") and err(NotADirectoryError, fs.rm, "/a/ab/x")
fs.rm("/a/b"); fs.rm("/a/z.txt")
assert fs.ls("/a") == ["ab"] and err(FileNotFoundError, fs.ls, "/a/b/c")
fs.rm("/a"); assert fs.ls("/") == []`, `class FS:
    def __init__(self):
        self._root = {}                      # folder: dict, file: str

    def _names(self, path):
        return [n for n in path.split("/") if n]

    def _find(self, names):
        node = self._root
        for name in names:
            if not isinstance(node, dict):
                raise NotADirectoryError(name)
            if name not in node:
                raise FileNotFoundError(name)
            node = node[name]
        return node

    def _folder(self, names):
        folder = self._find(names)
        if not isinstance(folder, dict):
            raise NotADirectoryError("/".join(names))
        return folder

    def mkdir(self, path):
        node = self._root
        names = self._names(path)
        for name in names:                   # a file on the way is met before anything is created
            node = node.setdefault(name, {})
            if not isinstance(node, dict):
                raise NotADirectoryError(path)

    def write(self, path, text):
        *above, name = self._names(path) or [""]
        folder = self._folder(above)
        if not name or isinstance(folder.get(name), dict):
            raise IsADirectoryError(path)
        folder[name] = text

    def read(self, path):
        node = self._find(self._names(path))
        if isinstance(node, dict):
            raise IsADirectoryError(path)
        return node

    def ls(self, path):
        names = self._names(path)
        node = self._find(names)
        return sorted(node) if isinstance(node, dict) else [names[-1]]

    def rm(self, path):
        names = self._names(path)
        if not names:
            raise ValueError("not the root")
        folder = self._folder(names[:-1])
        self._find(names)
        del folder[names[-1]]`],
  ["c", "Move and measure", "The tree consists of dicts (folder) and strings (file). Write `move(root, source, target)` with lists of names: if `target` is an existing folder, `source` goes into it under its own name; otherwise it gets the new name. Errors before any change: source missing or folder of the target missing → `KeyError`; name taken by a file, or by anything inside the target folder → `FileExistsError`; the target lies in the source (or is the same), or the source is the root → `ValueError`. And `largest(root, n)` → the `n` largest files as `(size, \"/path\")`, larger first, equal size by path.", `def move(root, source, target):
    node = root
    for name in source[:-1]:
        node = node[name]
    thing = node.pop(source[-1])
    node = root
    for name in target[:-1]:
        node = node[name]
    node[target[-1]] = thing

def largest(root, n):
    return []`, `import copy
def err(kind, root, *a):
    before = copy.deepcopy(root)
    try:
        move(root, *a)
    except Exception as e:
        return type(e) is kind and root == before
    return False
r = {"a": {"b": {"x": "123"}, "y": "12345"}, "ab": {}, "z": "123"}
assert err(ValueError, r, ["a"], ["a", "b"]) and err(ValueError, r, ["a"], ["a", "b", "new"]) and err(ValueError, r, ["a"], ["a"])
assert err(ValueError, r, [], ["ab"]) and err(KeyError, r, ["q"], ["ab"]) and err(KeyError, r, ["z"], ["q", "z"])
assert err(FileExistsError, r, ["a", "y"], ["z"])
assert largest(r, 2) == [(5, "/a/y"), (3, "/a/b/x")] and largest(r, 9)[-1] == (3, "/z") and largest({}, 3) == []
b = r["a"]["b"]
move(r, ["a", "b"], ["ab"])
assert r["ab"]["b"] is b and "b" not in r["a"], "the same object, not a copy"
move(r, ["z"], ["a", "new"])
assert r["a"] == {"y": "12345", "new": "123"} and "z" not in r
move(r, ["a"], ["ab"])
assert list(r) == ["ab"] and sorted(r["ab"]) == ["a", "b"]
r = {"d": {"f": "1"}, "f": "2"}
assert err(FileExistsError, r, ["f"], ["d"]), "there is an f in d already"
move(r, ["d", "f"], ["g"]); assert r == {"d": {}, "f": "2", "g": "1"}
move(r, ["f"], []); assert r["f"] == "2"`, `def _find(root, names):
    node = root
    for name in names:
        if not isinstance(node, dict):
            raise KeyError(name)
        node = node[name]
    return node

def move(root, source, target):
    if not source:
        raise ValueError("not the root")
    thing = _find(root, source)
    if source[:-1] == target:
        return                                      # it is there already
    try:
        if isinstance(_find(root, target), dict):
            target = target + [source[-1]]
    except KeyError:
        pass
    if target[:len(source)] == source:
        raise ValueError("into itself")
    folder = _find(root, target[:-1])
    if not isinstance(folder, dict):
        raise KeyError(target[-2])
    if target[-1] in folder:
        raise FileExistsError("/".join(target))
    del _find(root, source[:-1])[source[-1]]
    folder[target[-1]] = thing

def _files(node, path):
    for name, child in node.items():
        if isinstance(child, dict):
            yield from _files(child, f"{path}/{name}")
        else:
            yield len(child), f"{path}/{name}"

def largest(root, n):
    return sorted(_files(root, ""), key=lambda f: (-f[0], f[1]))[:n]`],
],
/* == end py-lld-file-system == */
/* == py-lld-shopping-cart == */
'py-lld-shopping-cart': [
  ["m", "What should a cart store?", ["Product numbers and quantities","Names and prices","The total","The discounts used"], 0, "Everything else is looked up and calculated when it is displayed."],
  ["m", "What should an order store, unlike the cart?", ["Only the product numbers","Copies of name, price and discounts at the moment of buying","The rules as Python code","Nothing but the total"], 1, "A later price change must not alter an old invoice."],
  ["m", "Why whole cents and not `float`?", ["They need less memory","JSON has no float","Amounts such as 0.1 cannot be represented exactly as a float","Because of the euro sign"], 2, "Decimal would be right as well."],
  ["m", "What does `round(2.5)` give in Python?", ["3","2.5","An error","2"], 3, "It rounds halves to the even number. In trade halves usually go up."],
  ["m", "What common form can all discounts have?", ["A function that says for each line how many cents come off","A percentage","A subclass with an own total","An SQL statement"], 0, "“3 for 2” and “5 off from 50” both fit into it."],
  ["m", "What does an empty dict from a rule mean?", ["An error","The rule does not apply to this cart","Everything is free","The rule has expired and must be deleted"], 1, "So `applies()` and `amount()` cannot contradict each other."],
  ["m", "10 % and then 20 % off. How much is that in all?", ["30 %","32 %","28 %","15 %"], 2, "0.9 × 0.8 = 0.72. The second percentage is taken from what is left."],
  ["m", "What determines the order in which discounts are applied?", ["The order in the database","The alphabet","The size of the discount","A rule of the business, for example fixed stages"], 3, "It changes the price, so it must not be an accident."],
  ["m", "Where do you make sure that no line becomes negative?", ["Once, in the loop that takes the discounts off","In each rule","In the display","In the database"], 0, "A forgetful rule can then do no harm."],
  ["m", "One discount of 12 excludes two of 7 each. What does “always the largest first” give?", ["14, the best","12, although 14 would be possible","26","7"], 1, "For few rules calculate all permitted combinations."],
  ["m", "Nine offers, in groups of 4, 3 and 2, at most one from each group. How do you find the best choice?", ["Sort by size","Try 2 to the power of 9 combinations","Try one or none from each group: (4+1) × (3+1) × (2+1)","Take the first that applies"], 2, "60 calculations. The structure reduces the work."],
  ["m", "Why is a discount on the whole cart spread over the lines?", ["So the customer sees more discounts","Because there are no other discounts","To round more often","So it is known what was paid for each item, for refunds and tax"], 3, "And it then has the same form as every other rule."],
  ["m", "500 cents over three equal lines. What is a correct result?", ["167, 167, 166","167, 167, 167","166, 166, 166","166.67 each"], 0, "Round down, then give out the missing cents."],
  ["m", "A customer returns one of two shirts. How much is refunded?", ["The list price","What was paid for this piece after all discounts","Half the cart","Nothing"], 1, "That stands in the frozen order."],
  ["m", "When is the last use of a coupon really used up?", ["When it is typed in","When the cart is displayed","At checkout, with an UPDATE that has the limit in its condition","At night"], 2, "Otherwise two people take the last one."],
  ["m", "Does putting something into the cart reserve the stock?", ["Yes, always","Yes, for a day","Only for expensive items","Usually not, it is checked and held at checkout"], 3, "Otherwise carts that nobody pays for block the stock."],
  ["m", "Rules come from a database. What do you store there?", ["Kind and parameters, for example \"percent\" and {\"p\": 10}","Python code for eval","A pickled function","Only the name"], 0, "A dict from kind to function builds the rule. Code in a database is a door for attackers."],
  ["m", "What speaks against `if discount.type == \"percent\"` in the calculation?", ["Comparing strings is slow","Each new kind of discount changes this central function","Percentages are rare","It cannot be tested"], 1, "With rules as functions, one adds something without changing anything."],
  ["m", "What does a good result of the calculation contain?", ["Only the total","The catalogue","Lines, each discount with its reason, and the total","The time of the calculation"], 2, "So the invoice can explain every cent."],
  ["m", "Guest cart: 2 shirts. Account cart: 2 shirts. The guest logs in. What is usual?", ["4 shirts","An empty cart","An error","2 shirts, the larger quantity for each product"], 3, "It is probably the same wish on two devices."],
  ["o", `def percent(cents, p): return (cents * p + 50) // 100
print(percent(1999, 10), percent(995, 10), percent(994, 10))`, ["200 100 99","199 99 99","200 99 99","199.9 99.5 99.4"], 0, "199.9 → 200, 99.5 → 100, 99.4 → 99."],
  ["o", `print([round(x) for x in (0.5, 1.5, 2.5)], 0.1 * 3 == 0.3)`, ["[1, 2, 3] True","[0, 2, 2] False","[0, 1, 2] False","[1, 2, 3] False"], 1, "Halves go to the even number, and 0.1 * 3 is a little more than 0.3."],
  ["o", `a = lambda c: c - c // 10
b = lambda c: c - 500
print(b(a(10000)), a(b(10000)))`, ["8500 8500","8550 8500","8500 8550","8000 8550"], 2, "First 10 %: 9000 − 500. First 5.00: 9500 − 950."],
  ["o", `rules = [("cart", 3), ("clothing", 1), ("socks", 2), ("books", 1)]
print([n for n, s in sorted(rules, key=lambda r: r[1])])`, ["['books', 'clothing', 'socks', 'cart']","['cart', 'clothing', 'socks', 'books']","['cart', 'socks', 'books', 'clothing']","['clothing', 'books', 'socks', 'cart']"], 3, "sorted is stable: with equal stages the order of the list remains. For a fixed order add the name or a priority."],
  ["o", `def off(p):
    return lambda left: {k: v * p // 100 for k, v in left.items()}
left = {"a": 1000, "b": 300}
for rule in (off(10), off(50)):
    for k, x in rule(dict(left)).items():
        left[k] -= x
print(left, sum(left.values()))`, ["{'a': 450, 'b': 135} 585","{'a': 400, 'b': 120} 520","{'a': 500, 'b': 150} 650","{'a': 900, 'b': 270} 1170"], 0, "1000 → 900 → 450 and 300 → 270 → 135."],
  ["o", `cents, weights = 100, [1, 1, 1]
shares = [cents * w // sum(weights) for w in weights]
missing = cents - sum(shares)
for i in range(missing):
    shares[i] += 1
print(shares, missing)`, ["[33, 33, 33] 1","[34, 33, 33] 1","[34, 34, 34] 2","[33, 33, 34] 1"], 1, "Three times 33 is 99, one cent is given out."],
  ["o", `from itertools import combinations
rules = {"A": (12, {"B", "C"}), "B": (7, {"A"}), "C": (7, {"A"})}
ok = [c for n in range(4) for c in combinations(rules, n) if not any(y in rules[x][1] for x in c for y in c)]
print(len(ok), max(ok, key=lambda c: sum(rules[x][0] for x in c)))`, ["8 ('A', 'B', 'C')","4 ('A',)","5 ('B', 'C')","5 ('A',)"], 2, "Allowed are none, A, B, C and B with C. Of these the last one is worth 14."],
  ["o", `cart = {"tea": 2}
def set_quantity(sku, n):
    if n < 0: raise ValueError
    if n: cart[sku] = n
    else: cart.pop(sku, None)
set_quantity("tea", 0); set_quantity("milk", 1); set_quantity("milk", 1); set_quantity("rice", 0)
print(cart)`, ["{'tea': 0, 'milk': 1}","{'milk': 2}","{'milk': 1, 'rice': 0}","{'milk': 1}"], 3, "Setting twice gives the same, unlike adding. Zero removes the entry."],
  ["o", `rules = []
for p in (10, 20):
    rules.append(lambda c: c * p // 100)
print([r(100) for r in rules], [(lambda c, p=p: c * p // 100)(100) for p in (10, 20)])`, ["[20, 20] [10, 20]","[10, 20] [10, 20]","[10, 10] [10, 20]","[20, 20] [20, 20]"], 0, "The lambdas in the loop share the one variable p. A function that builds the rule avoids this."],
  ["o", `from dataclasses import dataclass, replace
@dataclass(frozen=True)
class Product:
    name: str
    cents: int
catalogue = {"s": Product("shirt", 2000)}
order = (catalogue["s"], 2)
catalogue["s"] = replace(catalogue["s"], cents=2500)
print(order[0].cents * order[1], catalogue["s"].cents)`, ["5000 2500","4000 2500","4000 2000","FrozenInstanceError"], 1, "replace makes a new product. The order still holds the old one."],
  ["o", `a, b = {"shirt": 2, "book": 1}, {"shirt": 3}
print({k: max(a.get(k, 0), b.get(k, 0)) for k in a | b}, a | b)`, ["{'shirt': 5, 'book': 1} {'shirt': 3, 'book': 1}","{'shirt': 3, 'book': 1} {'shirt': 2, 'book': 1}","{'shirt': 3, 'book': 1} {'shirt': 3, 'book': 1}","{'shirt': 3} {'shirt': 3}"], 2, "With | the right one wins, here it happens to be the larger one."],
  ["o", `def three_for_two(n, cents): return n // 3 * cents
print([n * 100 - three_for_two(n, 100) for n in (2, 3, 5, 6)])`, ["[200, 200, 300, 400]","[200, 300, 400, 400]","[100, 200, 400, 400]","[200, 200, 400, 400]"], 3, "One free for each full three. With five only one is free."],
  ["t", "Which questions do you ask before designing a cart with discounts?", "I ask which kinds of discount exist: percentage, fixed amount, x for y, free shipping, coupons. Then whether they may be combined, in which order they are calculated, and whether limits such as “from 50 euros” refer to the price before or after other discounts. I ask where and how amounts are rounded, whether there are several currencies and tax rates, and what is refunded when something is returned. Finally I ask how many offers are active at the same time, because this decides whether trying all combinations is possible."],
  ["t", "Why do you separate the cart from the order?", "The cart is alive: it contains product numbers and quantities, and prices are looked up when it is displayed, because they may change in the meantime. The order is a document: it has to keep what was agreed at the moment of buying, that is names, prices, discounts, taxes and amounts paid as copies. Otherwise a price change would alter old invoices, and refunds would be calculated wrongly. Between the two stands a pure function that calculates the price from cart, catalogue and rules, and its result is frozen at checkout."],
  ["t", "How do you design discounts so that new ones can be added easily?", "Each rule is a function with the same form: it gets the lines and what is still left to pay, and returns how many cents come off which line. An empty result means that it does not apply. The settings are bound when the rule is built, for example percent_off(10, \"clothing\"). The calculation goes through a sorted list of rules, limits and records the amounts, and knows none of the rules by name. A new discount is a new function and an entry in the list. Name, stage and group stand together with the function in a small dataclass."],
  ["t", "Why does the order of discounts matter, and how do you fix it?", "A percentage depends on the amount it is taken from. 100 euros with 10 percent and then 5 euros off cost 85, the other way round 85.50. Limits make it stronger, because an earlier discount can push the cart below the limit. So the order is a decision of the business. I use fixed stages, first single products, then groups such as three for two, then the whole cart, then shipping, and within a stage a priority. I write this as an example with numbers, have it confirmed and keep it as a test."],
  ["t", "How do you find the best combination when discounts exclude each other?", "With few rules I calculate the price for each permitted combination and take the lowest, for a tie the one with fewer discounts. Taking the largest discount first is quick but can be wrong, because it may exclude two smaller ones that together are worth more. If the rules are in groups with at most one from each, I only try the choices per group, which is far fewer. With many rules that overlap in an irregular way one would need a limit or an approximation, but I would first ask whether so many are ever active."],
  ["t", "How do you spread a cart discount over the lines, and what is it needed for?", "In proportion to the amounts of the lines. I calculate each share in whole cents rounded down, and give the cents that are missing to the lines with the largest remainders. The sum is then exact, and no line gets more off than it costs. It is needed because a return must refund exactly what was paid for this item, and because lines can have different tax rates. In addition the cart discount then has the same form as all the others, so the calculation needs no special case."],
  ["t", "What do you have to watch with rounding in a shop?", "There should be one function that rounds, with one rule, usually half a cent upwards, since Python’s round rounds halves to the even number. The place must be fixed too: per piece, per line or on the total give different results, and the invoice has to explain them. I calculate in whole cents, or with Decimal and quantize, never with float. When an amount is divided, I do not round each part but spread it, so the sum is right. And with several currencies the number of decimal places belongs to the currency."],
  ["t", "How do refunds work in your design?", "The order contains for each line the quantity, the price and the share of all discounts, so what was paid for the line. If one of several pieces is returned, the paid amount is spread over the pieces to the cent, and the next share is refunded. All refunds together can never exceed the amount paid. Whether a discount with a minimum is taken back when the remaining order is below it is a decision of the shop. For this the order also stores which rules were applied. Refunds are entries of their own and do not change the order."],
  ["t", "How do you treat coupons with a limited number of uses?", "Typing in the code only checks whether it exists, is valid today and has uses left, and shows the discount. Nothing is used up by this. At checkout I reserve one use with a single UPDATE that has the condition used < limit, and look at whether a row was changed. If not, the customer gets a message and a new price before paying. If the payment fails or takes too long, the use is given back. A unique index on coupon and customer prevents somebody from using it twice."],
  ["t", "Which tests do you write for the price calculation?", "First a table of examples that the business can read and confirm: a cart, the active discounts, the expected lines and total. It contains the cases with two orders, a limit that is just reached and just missed, a discount larger than the line, and the empty cart. Then properties with random carts and rules: the total is never negative, lines minus discounts equals the total, spreading is exact, and changing the order of the lines does not change the total. For each rule there are small tests of its own, because it is a plain function."],
  ["c", "The calculation", "Write `calculate(lines, rules)`: `lines` = dict sku → `(cents, quantity)`, `rules` = list of `(stage, name, function)`; `function(lines, left)` returns `{sku: cents off}`. Apply by stage, with equal stages by name. `left` is what each line still costs; each function gets a copy, so it can break nothing. Never take off more than is left; ignore amounts ≤ 0 and unknown skus. Return `(total, discounts)` with `discounts` = list of `(name, sku, cents)`.", `def calculate(lines, rules):
    left = {sku: cents * n for sku, (cents, n) in lines.items()}
    discounts = []
    for stage, name, f in rules:
        for sku, off in f(lines, left).items():
            left[sku] -= off
            discounts.append((name, sku, off))
    return sum(left.values()), discounts`, `L = {"shirt": (2000, 2), "book": (1500, 1)}
ten = lambda lines, left: {k: v // 10 for k, v in left.items()}
five = lambda lines, left: {"book": 500} if sum(left.values()) >= 5000 else {}
assert calculate(L, []) == (5500, []) and calculate({}, [(1, "x", ten)]) == (0, [])
assert calculate(L, [(3, "five", five), (1, "ten", ten)]) == (4950, [("ten", "shirt", 400), ("ten", "book", 150)]), "stage 1 first, then 4950 < 5000"
assert calculate(L, [(3, "ten", ten), (1, "five", five)]) == (4500, [("five", "book", 500), ("ten", "shirt", 400), ("ten", "book", 100)])
assert calculate(L, [(1, "b", ten), (1, "a", five)])[1][0][0] == "a", "equal stage: by name"
much = lambda lines, left: {"book": 9999, "shirt": -5, "ghost": 3}
assert calculate(L, [(1, "much", much)]) == (4000, [("much", "book", 1500)])
assert calculate(L, [(1, "much", much), (2, "again", much)]) == (4000, [("much", "book", 1500)]), "nothing left: no entry"
def rude(lines, left):
    left.clear()
    return {}
assert calculate(L, [(1, "rude", rude)]) == (5500, []) and L == {"shirt": (2000, 2), "book": (1500, 1)}`, `def calculate(lines, rules):
    left = {sku: cents * n for sku, (cents, n) in lines.items()}
    discounts = []
    for _, name, function in sorted(rules, key=lambda r: r[:2]):
        for sku, off in function(dict(lines), dict(left)).items():
            off = min(off, left.get(sku, 0))
            if off > 0:
                left[sku] -= off
                discounts.append((name, sku, off))
    return sum(left.values()), discounts`],
  ["c", "The best choice", "Write `best(price, offers, excludes)`: `price` in cents; `offers` = dict name → function `cents → cents` (new price), applied one after the other in the order of the dict; `excludes` = set of pairs `(a, b)` that may not be used together (valid in both directions). Return `(lowest price, tuple of the names used)`; for a tie the choice with fewer offers, then the first one in the order of the dict. A price never falls below 0.", `def best(price, offers, excludes):
    used = []
    for name in sorted(offers, key=lambda n: offers[n](price)):
        if not any((name, u) in excludes for u in used):
            used.append(name)
            price = offers[name](price)
    return price, tuple(used)`, `off = lambda x: lambda c: c - x
pct = lambda p: lambda c: c - (c * p + 50) // 100
assert best(1000, {}, set()) == (1000, ())
assert best(5000, {"A": off(1200), "B": off(700), "C": off(700)}, {("A", "B"), ("C", "A")}) == (3600, ("B", "C"))
assert best(10000, {"ten": pct(10), "five": off(500)}, set()) == (8500, ("ten", "five")), "the order of the dict"
assert best(10000, {"five": off(500), "ten": pct(10)}, set()) == (8550, ("five", "ten"))
assert best(300, {"x": off(500), "y": off(400)}, set()) == (0, ("x",)), "never below 0, and as few as possible"
assert best(1000, {"none": off(0), "dear": off(-50)}, set()) == (1000, ()), "do not use what gains nothing"
assert best(1000, {"a": off(100), "b": off(100)}, {("b", "a")}) == (900, ("a",))
assert best(1000, {"a": off(1), "b": off(2), "c": off(4), "d": off(8)}, {("a", "d"), ("b", "d")}) == (988, ("c", "d"))`, `from itertools import combinations

def best(price, offers, excludes):
    def total(names):
        cents = price
        for name in names:
            cents = max(0, offers[name](cents))
        return cents
    found = price, ()
    for n in range(1, len(offers) + 1):
        for names in combinations(offers, n):
            if any((a, b) in excludes or (b, a) in excludes for a, b in combinations(names, 2)):
                continue
            cents = total(names)
            if cents < found[0]:
                found = cents, names
    return found`],
  ["c", "Refund to the cent", "`spread(cents, weights)` → list of whole cents in proportion to the weights, with the exact sum: round down, then one cent each to the largest remainders (equal: the front one); all weights 0 → all 0. `class Order(lines, discount)`: `lines` = dict sku → `(cents per piece, quantity)`; `discount` in cents is spread over the lines (weight = amount of the line). `paid(sku)` = what was paid for the line. `refund(sku)` returns the amount for the next returned piece (the paid amount of the line spread over its pieces); no more pieces or unknown: `ValueError`.", `def spread(cents, weights):
    return [round(cents * w / sum(weights)) for w in weights]

class Order:
    def __init__(self, lines, discount):
        self.lines = lines
    def paid(self, sku):
        cents, n = self.lines[sku]
        return cents * n
    def refund(self, sku):
        return self.lines[sku][0]`, `assert spread(500, [1000, 1000, 1000]) == [167, 167, 166] and spread(100, [1, 1, 1]) == [34, 33, 33]
assert spread(10, [0, 5]) == [0, 10] and spread(7, [0, 0]) == [0, 0] and spread(0, [3, 4]) == [0, 0]
assert spread(10, [1, 5, 1]) == [2, 7, 1] and sum(spread(9999, [7, 13, 1, 999])) == 9999
o = Order({"shirt": (2000, 2), "book": (1500, 1)}, 500)
assert o.paid("shirt") == 3636 and o.paid("book") == 1364, "500 over 4000 : 1500"
assert o.refund("shirt") == 1818 and o.refund("shirt") == 1818 and o.refund("book") == 1364
for sku in ("shirt", "ghost"):
    try:
        o.refund(sku)
    except ValueError:
        pass
    else:
        raise AssertionError(sku)
o = Order({"pen": (100, 3)}, 1)
assert [o.refund("pen") for _ in range(3)] == [100, 100, 99]
import random
rng = random.Random(1)
for _ in range(100):
    lines = {i: (rng.randrange(1, 3000), rng.randrange(1, 5)) for i in range(rng.randrange(1, 5))}
    whole = sum(c * n for c, n in lines.values())
    d = rng.randrange(whole + 1)
    o = Order(lines, d)
    assert sum(o.refund(i) for i, (_, n) in lines.items() for _ in range(n)) == whole - d`, `def spread(cents, weights):
    whole = sum(weights)
    if not whole:
        return [0] * len(weights)
    shares = [cents * w // whole for w in weights]
    order = sorted(range(len(weights)), key=lambda i: -(cents * weights[i] % whole))
    for i in order[:cents - sum(shares)]:
        shares[i] += 1
    return shares

class Order:
    def __init__(self, lines, discount):
        full = {sku: cents * n for sku, (cents, n) in lines.items()}
        off = spread(discount, list(full.values()))
        self._paid = {sku: amount - o for (sku, amount), o in zip(full.items(), off)}
        self._pieces = {sku: spread(self._paid[sku], [1] * n) for sku, (_, n) in lines.items()}

    def paid(self, sku):
        return self._paid[sku]

    def refund(self, sku):
        if not self._pieces.get(sku):
            raise ValueError(f"nothing left to return: {sku}")
        return self._pieces[sku].pop(0)`],
],
/* == end py-lld-shopping-cart == */
/* == py-lld-mini-orm == */
'py-lld-mini-orm': [
  ["m", "Which three features of Python carry a small ORM?", ["Descriptors, a hook when classes are created, overloaded operators","Threads, queues, locks","Generators, slices, sets","Pickle, eval, globals"], 0, "With them columns, tables and conditions are described."],
  ["m", "When is `instance` None in `__get__(self, instance, owner)`?", ["When the value is missing","When the attribute is asked for on the class","When the class has no table","Never"], 1, "`User.name` returns the field itself then."],
  ["m", "What does Python call so that a field learns its own name?", ["`__init__`","`__name__`","`__set_name__`","`__getattr__`"], 2, "It is called for each attribute with this method when the class is created."],
  ["m", "What makes a descriptor a data descriptor, which has priority over the `__dict__` of the object?", ["`__get__` alone","`__slots__`","A default value","`__set__` (or `__delete__`)"], 3, "So every assignment goes through your code."],
  ["m", "What is `__init_subclass__` used for in the ORM?", ["To collect the fields of each new model class","To create a new object","To delete the table","To call the parent class"], 0, "It runs once for each subclass, right after its creation."],
  ["m", "When do you need a metaclass in place of `__init_subclass__`?", ["For each ORM","When something about the class itself is to be changed, for example `User[1]` or the body before it is created","To collect fields","For type hints"], 1, "Otherwise the simpler hook is enough and does not clash with others."],
  ["m", "What should `User.age > 30` return?", ["True or False","A list of users","An object with a piece of SQL and its values","A string with the number in it"], 2, "It only describes the condition. Nothing runs yet."],
  ["m", "Why does `Condition.__bool__` raise an error?", ["Conditions are always false","For speed","Python demands it","So that `and`, `or` and `not` do not silently lose a condition"], 3, "These three cannot be overloaded."],
  ["m", "Why are brackets needed in `(User.age > 30) & (User.name == \"Ann\")`?", ["`&` binds more strongly than `>` and `==`","For readability only","Because of the tuple","SQL demands it"], 0, "Without them Python would first calculate `30 & User.name`."],
  ["m", "`User.email == None` should become …", ["`email = NULL`","`email IS NULL`","`email = 'None'`","`email = ?` with None"], 1, "In SQL nothing is equal to NULL, not even NULL."],
  ["m", "How do values get into the statement?", ["With an f-string and quotes","With `repr()`","As parameters, the text only contains `?`","With `str.replace`"], 2, "Otherwise a name such as O’Brien breaks it, and an attacker takes it over."],
  ["m", "Why does `order_by` only accept `Field` objects?", ["Strings are too slow","Because of sorting in Python","Fields are shorter","Column names cannot be parameters, and foreign text must not get into the SQL"], 3, "`order_by(request[\"sort\"])` would otherwise be a hole."],
  ["m", "Why does each method of the query return a new query?", ["A query can be shared and extended without changing the original","It saves memory","The database demands it","So that it runs faster"], 0, "`old = adults.where(…)` must not change `adults`."],
  ["m", "When does the query go to the database?", ["At `where`","When somebody goes through it","When the program starts","At `order_by`"], 1, "Before that conditions can be added step by step."],
  ["m", "How does `save` decide between INSERT and UPDATE?", ["By the type","By asking the user","By whether the object already has an id","By the number of columns"], 2, "The database gives the id at the first saving."],
  ["m", "Why does the UPDATE write only the changed columns?", ["UPDATE allows only one column","To save quotes","The order would be lost","So it does not overwrite with old values what others have changed in the same row"], 3, "`__set__` notes which ones have changed."],
  ["m", "Why should `save` not commit by itself?", ["Several changes often belong together in one transaction","Commit is slow in SQLite","It is not allowed in Python","Then the id is lost"], 0, "The caller, or the session, decides about the end."],
  ["m", "What is an identity map?", ["A map of all columns","A dict from (class, id) to object, so there is only one object per row","A unique index","A list of users"], 1, "`get(User, 1) is get(User, 1)` within a session."],
  ["m", "50 posts, `post.author.name` in a loop without precautions. How many queries?", ["1","2","51","50"], 2, "One for the posts and one for each author: N+1."],
  ["m", "What is the difference between active record and data mapper?", ["One needs SQL, the other does not","They are the same","Active record is always faster","In the first the object saves itself, in the second a session does it"], 3, "Django and SQLAlchemy are the known examples."],
  ["o", `class F:
    def __set_name__(self, owner, name): self.name = name
    def __get__(self, obj, owner):
        return f"column {self.name}" if obj is None else obj.__dict__.get(self.name, "empty")
class U:
    age = F()
u = U()
u.__dict__["age"] = 5
print(U.age, u.age, U().age, sep=", ")`, ["column age, 5, empty","column age, 5, column age","F, 5, None","column age, column age, empty"], 0, "Without __set__ the entry in __dict__ wins for u anyway, and the result is the same here."],
  ["o", `class Base:
    found = []
    def __init_subclass__(cls):
        cls.names = [k for k, v in vars(cls).items() if isinstance(v, int) and k[0] != "_"]
        Base.found.append(cls.__name__)
class A(Base): x = 1; y = "a"; z = 3
class B(A): w = 4
print(A.names, B.names, Base.found)`, ["['x', 'y', 'z'] ['w'] ['A', 'B']","['x', 'z'] ['w'] ['A', 'B']","['x', 'z'] ['x', 'z', 'w'] ['A', 'B']","['x', 'z'] ['w'] ['Base', 'A', 'B']"], 1, "vars(cls) contains only what stands in the class itself. It does not run for Base."],
  ["o", `class C:
    def __init__(self, s): self.s = s
    def __and__(self, o): return C(f"({self.s} AND {o.s})")
    def __or__(self, o): return C(f"({self.s} OR {o.s})")
a, b, c = C("a"), C("b"), C("c")
print((a | b & c).s, (a and b).s)`, ["((a OR b) AND c) (a AND b)","(a OR (b AND c)) (a AND b)","(a OR (b AND c)) b","(a OR (b AND c)) a"], 2, "& binds more strongly than |. And `a and b` returns b, since a counts as true. Condition a is lost."],
  ["o", `class Field:
    def __eq__(self, other): return "condition"
f = Field()
try:
    print(f == 1, f != 1, end=" ")
    {f: 1}
except TypeError:
    print("TypeError")`, ["condition True TypeError","condition condition","False True TypeError","condition False TypeError"], 3, "!= inverts the true result of ==. And a class with __eq__ but without __hash__ cannot be a key."],
  ["o", `from dataclasses import dataclass, replace
@dataclass(frozen=True)
class Q:
    where: tuple = ()
    limit: int | None = None
a = Q(("x > 1",))
b = replace(a, where=a.where + ("y < 2",))
c = replace(a, limit=5)
print(len(a.where), len(b.where), c)`, ["1 2 Q(where=('x > 1',), limit=5)","2 2 Q(where=('x > 1', 'y < 2'), limit=5)","1 2 Q(where=(), limit=5)","1 1 Q(where=('x > 1',), limit=5)"], 0, "a stays as it was, both others are copies with one change."],
  ["o", `import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE u (name TEXT)")
db.executemany("INSERT INTO u VALUES (?)", [("Ann",), ("Ben",)])
evil = "x' OR '1'='1"
print(len(db.execute(f"SELECT * FROM u WHERE name = '{evil}'").fetchall()), len(db.execute("SELECT * FROM u WHERE name = ?", [evil]).fetchall()))`, ["0 0","2 0","2 2","0 2"], 1, "In the text it becomes part of the statement, as a parameter it is just a strange name."],
  ["o", `import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE u (id INTEGER PRIMARY KEY, mail TEXT)")
db.executemany("INSERT INTO u (mail) VALUES (?)", [("a@x",), (None,)])
def n(where, *v): return db.execute(f"SELECT count(*) FROM u WHERE {where}", v).fetchone()[0]
print(n("mail = ?", None), n("mail IS NULL"), n("mail <> ?", "b"))`, ["1 1 2","0 1 2","0 1 1","1 1 1"], 2, "Comparisons with NULL are never true, not even “not equal”."],
  ["o", `class Tracked:
    def __init__(self): self.__dict__["dirty"] = []
    def __setattr__(self, k, v):
        if self.__dict__.get(k) != v:
            self.dirty.append(k)
        self.__dict__[k] = v
t = Tracked()
t.a = 1; t.a = 1; t.b = None; t.a = 2
print(t.dirty)`, ["['a', 'a', 'b', 'a']","['a', 'b', 'a', 'b']","['a', 'b']","['a', 'a']"], 3, "The second t.a = 1 changes nothing. And b = None equals the None of .get for “missing”, a small trap."],
  ["o", `seen, loads = {}, []
def get(cls, id):
    if (cls, id) not in seen:
        loads.append(id)
        seen[cls, id] = {"id": id}
    return seen[cls, id]
a, b = get("User", 1), get("User", 1)
get("Post", 1); get("User", 2)
a["name"] = "Ann"
print(b, loads)`, ["{'id': 1, 'name': 'Ann'} [1, 1, 2]","{'id': 1} [1, 1, 2]","{'id': 1, 'name': 'Ann'} [1, 2]","{'id': 1, 'name': 'Ann'} [1, 1, 1, 2]"], 0, "One object per class and id. User 1 and Post 1 are different keys."],
  ["o", `names, values = ["name", "age"], ["Ann", 34]
print(f"INSERT INTO user ({', '.join(names)}) VALUES ({', '.join('?' * len(names))})")`, ["INSERT INTO user (name, age) VALUES ('Ann', 34)","INSERT INTO user (name, age) VALUES (?, ?)","INSERT INTO user (name, age) VALUES (??)","INSERT INTO user (?, ?) VALUES (?, ?)"], 1, "The values never appear in the text."],
  ["o", `class Q:
    def __init__(self): self.runs = 0
    def __iter__(self):
        self.runs += 1
        yield from (3, 1, 2)
q = Q()
x = iter(q)
first = q.runs
next(x)
print(first, sorted(q), max(q), q.runs)`, ["1 [1, 2, 3] 3 3","0 [1, 2, 3] 3 2","0 [1, 2, 3] 3 3","0 [1, 2, 3] 3 1"], 2, "A generator runs only at the first next. Then sorted and max each go through it anew."],
  ["o", `class Meta(type):
    def __getitem__(cls, id): return f"{cls.__name__} {id}"
    def __len__(cls): return 3
class User(metaclass=Meta): pass
print(User[1], len(User), type(User).__name__)`, ["User 1 3 type","User 1 3 Meta","TypeError","User 1 1 Meta"], 1, "Methods of the metaclass work on the class itself. __init_subclass__ cannot do that."],
  ["t", "Explain how `User.name` and `user.name` can give different things.", "name is an object of the class Field in the class User and has the method __get__. If the attribute is asked for on the class, Python passes None as the instance, and the method returns the field itself, so that conditions can be built with it. If it is asked for on an object, the method gets this object and returns the value from its __dict__. Because the field also has __set__, it is a data descriptor and has priority, so every assignment goes through a type check and is noted as a change."],
  ["t", "What does `__init_subclass__` do, and when is a metaclass better?", "__init_subclass__ is a method of the base class that Python calls for each new subclass after it has been created. In the ORM it goes through the attributes, collects the fields and determines the name of the table. A metaclass is the class of the class. It can intervene earlier, for example change the body or give the class itself operators such as User[1]. In exchange it is harder to understand, and two different metaclasses cannot be combined in one class. So I take the hook as long as it is enough."],
  ["t", "How does `(User.age > 30) & (User.name == \"Ann\")` become SQL?", "The comparison operators of the field are overloaded and return a condition object that contains a piece of SQL with a question mark and a list of values. The & of two conditions returns a new condition that joins both texts with AND in brackets and puts the lists together. The query puts this after WHERE and passes the values separately to execute. and and or cannot be overloaded, therefore __bool__ raises an error that points to & and |. The brackets are needed because & binds more strongly than the comparisons."],
  ["t", "How do you prevent SQL injection in your own ORM?", "Values never appear in the text of the statement. Each condition produces a question mark and keeps the value in a list, which goes to the driver as parameters. Names of tables and columns cannot be parameters, so they may only come from the classes that the programmer has written. For this reason order_by and similar methods accept only field objects, or look a name up in the dict of the fields and raise an error for unknown ones. For raw SQL there is, if at all, a method with a clear name that also takes parameters."],
  ["t", "Why are queries immutable and lazy?", "Immutable means that each method returns a new query with one addition. So a query can be shared, for example a basic filter for all active users, and be extended in different places without influencing each other. Lazy means that the SQL is only created and sent when somebody goes through the result. So conditions can be added depending on the input, and in the end one statement is sent. The disadvantage is that the moment of the query is less visible, and that going through it twice asks the database twice."],
  ["t", "What is a session in an ORM made of?", "It bundles what belongs to one piece of work, for example one web request. It has a connection with a transaction, an identity map that ensures one object per row, and knowledge of which objects are new, changed or deleted. On commit it writes all changes in a sensible order in one transaction, which is called unit of work. After that it is closed. It must not be shared between threads or live for the whole running time, otherwise it becomes an outdated cache and holds a connection."],
  ["t", "Explain the N+1 problem and how you find it.", "One query loads N objects, and in the loop afterwards each access to a relation triggers one more query, N+1 in all. It arises because the relation is loaded on access and looks like an ordinary attribute. With few test rows nobody notices it. I find it by counting the statements, in the log or in a test that allows at most a fixed number per page. The remedy is to load the related rows together, with a second query with IN over all ids, or with a JOIN. The libraries have options for this such as selectinload."],
  ["t", "What happens in `save`, and what do you have to watch?", "If the object has no id, the filled columns are inserted and the id given by the database is taken over. Otherwise an UPDATE is made with only the columns that were changed since loading, so that changes of others in the same row are not overwritten. If the number of changed rows is 0, the row no longer exists, and that must be an error. After that the notes about changes are cleared. save does not commit, since several objects are often saved together. Against simultaneous changes of the same column a version number in the condition helps."],
  ["t", "Compare active record and data mapper.", "With active record the object knows its table and has methods such as save and delete, as in Django. That is short and quick to learn, but domain logic and database are tied together, and tests need a database more often. With a data mapper the classes know nothing about storing, a session or a repository loads and saves them, as in SQLAlchemy. That costs more concepts and code, but the logic stays free, and the tables may look different from the classes. For simple applications the first is enough, for complex logic the second pays off."],
  ["t", "When would you use plain SQL despite having an ORM?", "For reports with grouping and window functions, for changes to many rows at once, and wherever the generated statement is slow and I need full control. An ORM is good at loading single objects, changing and saving them. If a million rows are to be changed, one UPDATE is far better than loading all the objects. SQL is also clearer if the result does not correspond to any class. Then I put the rows into a dataclass. Parameters are used here as well, and these queries stand in one known place."],
  ["c", "Conditions", "Write `class Column(name)` with `==`, `!=`, `<`, `>`, `<=`, `>=`, `in_(values)` and `class Condition` with `&`, `|`, `~`. Each condition has `sql` (text) and `values` (list). Form: `age > ?`; `a & b` → `(a) AND (b)`; `a | b` → `(a) OR (b)`; `~a` → `NOT (a)`; `!=` → `<>`; `== None` → `name IS NULL`, `!= None` → `name IS NOT NULL`; `in_([1, 2])` → `id IN (?, ?)`, empty → `0 = 1`. `bool(condition)`: `TypeError`. Columns can be keys of a dict.", `class Condition:
    def __init__(self, sql, values):
        self.sql, self.values = sql, values

class Column:
    def __init__(self, name):
        self.name = name
    def __eq__(self, value):
        return Condition(f"{self.name} = '{value}'", [])
    def __gt__(self, value):
        return Condition(f"{self.name} > {value}", [])`, `age, name = Column("age"), Column("name")
def t(c): return c.sql, list(c.values)
assert t(age > 30) == ("age > ?", [30]) and t(age <= 5) == ("age <= ?", [5]) and t(age >= 5) == ("age >= ?", [5]) and t(age < 5) == ("age < ?", [5])
assert t(name == "O'Brien") == ("name = ?", ["O'Brien"]) and t(name != "x") == ("name <> ?", ["x"])
assert t(name == None) == ("name IS NULL", []) and t(name != None) == ("name IS NOT NULL", [])
both = (age > 30) & (name == "Ann")
assert t(both) == ("(age > ?) AND (name = ?)", [30, "Ann"])
assert t(both | ~(age < 5)) == ("((age > ?) AND (name = ?)) OR (NOT (age < ?))", [30, "Ann", 5])
assert t(both) == ("(age > ?) AND (name = ?)", [30, "Ann"]), "a condition is not changed by using it"
assert t(age.in_([1, 2])) == ("age IN (?, ?)", [1, 2]) and t(age.in_([])) == ("0 = 1", []) and t(age.in_(range(1))) == ("age IN (?)", [0])
for wrong in (lambda: (age > 1) and (age < 3), lambda: not (age > 1), lambda: 1 < age < 3):
    try:
        wrong()
    except TypeError:
        pass
    else:
        raise AssertionError("a condition has no truth value")
assert {age: 1, name: 2}[name] == 2`, `class Condition:
    def __init__(self, sql, values=()):
        self.sql, self.values = sql, list(values)

    def __and__(self, other):
        return Condition(f"({self.sql}) AND ({other.sql})", self.values + other.values)

    def __or__(self, other):
        return Condition(f"({self.sql}) OR ({other.sql})", self.values + other.values)

    def __invert__(self):
        return Condition(f"NOT ({self.sql})", self.values)

    def __bool__(self):
        raise TypeError("use &, | and ~ with brackets")

class Column:
    def __init__(self, name):
        self.name = name

    __hash__ = object.__hash__

    def _compare(self, sign, value):
        return Condition(f"{self.name} {sign} ?", [value])

    def __eq__(self, value):
        return Condition(f"{self.name} IS NULL") if value is None else self._compare("=", value)

    def __ne__(self, value):
        return Condition(f"{self.name} IS NOT NULL") if value is None else self._compare("<>", value)

    def __lt__(self, value):
        return self._compare("<", value)

    def __le__(self, value):
        return self._compare("<=", value)

    def __gt__(self, value):
        return self._compare(">", value)

    def __ge__(self, value):
        return self._compare(">=", value)

    def in_(self, values):
        values = list(values)
        if not values:
            return Condition("0 = 1")
        return Condition(f"{self.name} IN ({', '.join('?' * len(values))})", values)`],
  ["c", "Fields and models", "Write `class Field(type, default=None)` and `class Model`. A model collects its fields in `_fields` (dict name → Field, in the order of the class, those of base models first). `User.name` is the field, `user.name` the value. `User(name=\"Ann\")`: missing ones get the default, unknown ones: `TypeError`. A value of the wrong type (`isinstance`; None is always allowed): `TypeError`, the old value stays. `user.changed()` → sorted list of the fields **set** since the creation or the last `user.clean()`.", `class Field:
    def __init__(self, type, default=None):
        self.type, self.default = type, default

class Model:
    _fields = {}
    def __init__(self, **values):
        self.__dict__.update(values)
    def changed(self):
        return []
    def clean(self):
        pass`, `class Base(Model):
    id = Field(int)
class User(Base):
    name = Field(str)
    age = Field(int, default=18)
    note = "no field"
class Post(Base):
    title = Field(str, "untitled")
assert list(User._fields) == ["id", "name", "age"] and list(Post._fields) == ["id", "title"] and list(Base._fields) == ["id"]
assert User.name is User._fields["name"] and isinstance(User.age, Field)
u, v = User(name="Ann"), User(name="Ben", age=3)
assert (u.id, u.name, u.age, v.name, v.age) == (None, "Ann", 18, "Ben", 3) and u.changed() == []
u.name = "Anna"; u.age = None
assert u.changed() == ["age", "name"] and v.changed() == [] and v.name == "Ben"
for wrong in (lambda: setattr(u, "name", 5), lambda: User(nmae="x"), lambda: User(age="3")):
    try:
        wrong()
    except TypeError:
        pass
    else:
        raise AssertionError("TypeError expected")
assert u.name == "Anna"
u.clean(); assert u.changed() == []
u.id = 7; assert u.changed() == ["id"] and Post().title == "untitled"`, `class Field:
    def __init__(self, type, default=None):
        self.type, self.default = type, default

    def __set_name__(self, owner, name):
        self.name = name

    def __get__(self, obj, owner):
        return self if obj is None else obj.__dict__[self.name]

    def __set__(self, obj, value):
        if value is not None and not isinstance(value, self.type):
            raise TypeError(f"{self.name} must be {self.type.__name__}")
        obj.__dict__[self.name] = value
        obj._changed.add(self.name)

class Model:
    _fields = {}

    def __init_subclass__(cls):
        own = {name: f for name, f in vars(cls).items() if isinstance(f, Field)}
        cls._fields = {**cls._fields, **own}

    def __init__(self, **values):
        if unknown := values.keys() - self._fields.keys():
            raise TypeError(f"unknown fields: {sorted(unknown)}")
        self._changed = set()
        for name, field in self._fields.items():
            setattr(self, name, values.get(name, field.default))
        self.clean()

    def changed(self):
        return sorted(self._changed)

    def clean(self):
        self._changed.clear()`],
  ["c", "The query", "Write `class Query(db, table, columns)`: `where(column, value)`, `order_by(column, desc=False)`, `limit(n)` each return a **new** query. Several `where` are joined with AND, several `order_by` one after the other. A column that is not in `columns`: `ValueError` at once. The SQL runs only when somebody goes through the query, and yields a dict per row. `count()` counts with `SELECT count(*)`, respects `where` and ignores order and limit. Values as parameters.", `class Query:
    def __init__(self, db, table, columns):
        self.db, self.table, self.columns = db, table, columns
        self.conditions, self.rest = [], ""
    def where(self, column, value):
        self.conditions.append(f"{column} = '{value}'")
        return self
    def order_by(self, column, desc=False):
        self.rest += f" ORDER BY {column}"
        return self
    def limit(self, n):
        return self
    def __iter__(self):
        return iter(self.db.execute(f"SELECT * FROM {self.table}{self.rest}").fetchall())
    def count(self):
        return len(list(self))`, `import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE user (name TEXT, city TEXT, age INT)")
db.executemany("INSERT INTO user VALUES (?, ?, ?)", [("Ann", "Rome", 30), ("Ben", "Rome", 20), ("O'Brien", "Cork", 30), ("Dan", "Rome", 30)])
seen = []
db.set_trace_callback(seen.append)
users = Query(db, "user", ("name", "city", "age"))
rome = users.where("city", "Rome")
thirty = rome.where("age", 30).order_by("name", desc=True)
first = users.order_by("age").order_by("name").limit(2)
assert seen == [], "nothing runs before somebody goes through it"
assert [u["name"] for u in thirty] == ["Dan", "Ann"] and len(seen) == 1
assert [u["name"] for u in rome] == ["Ann", "Ben", "Dan"], "rome was not changed"
assert list(first) == [{"name": "Ben", "city": "Rome", "age": 20}, {"name": "Ann", "city": "Rome", "age": 30}]
assert len(list(users)) == 4 and [u["age"] for u in users.where("name", "O'Brien")] == [30]
seen.clear()
assert rome.order_by("name").limit(1).count() == 3 and users.count() == 4
assert all("count(*)" in q.lower() for q in seen) and len(seen) == 2
assert list(users.where("name", "x' OR '1'='1")) == [] and list(users.limit(0)) == []
for bad in (lambda: users.where("1=1 OR name", 1), lambda: users.order_by("age; DROP TABLE user")):
    try:
        bad()
    except ValueError:
        pass
    else:
        raise AssertionError("unknown column")`, `from dataclasses import dataclass, replace

@dataclass(frozen=True)
class Query:
    db: object
    table: str
    columns: tuple
    conditions: tuple = ()
    order: tuple = ()
    n: int | None = None

    def _known(self, column):
        if column not in self.columns:
            raise ValueError(f"unknown column: {column!r}")
        return column

    def where(self, column, value):
        return replace(self, conditions=self.conditions + ((self._known(column), value),))

    def order_by(self, column, desc=False):
        return replace(self, order=self.order + (self._known(column) + " DESC" * desc,))

    def limit(self, n):
        return replace(self, n=n)

    def _where(self):
        if not self.conditions:
            return "", []
        return " WHERE " + " AND ".join(f"{c} = ?" for c, _ in self.conditions), [v for _, v in self.conditions]

    def __iter__(self):
        where, values = self._where()
        text = f"SELECT {', '.join(self.columns)} FROM {self.table}{where}"
        if self.order:
            text += " ORDER BY " + ", ".join(self.order)
        if self.n is not None:
            text += " LIMIT ?"
            values.append(self.n)
        for row in self.db.execute(text, values):
            yield dict(zip(self.columns, row))

    def count(self):
        where, values = self._where()
        return self.db.execute(f"SELECT count(*) FROM {self.table}{where}", values).fetchone()[0]`],
],
/* == end py-lld-mini-orm == */
};
