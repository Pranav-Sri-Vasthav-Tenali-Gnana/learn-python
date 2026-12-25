export default {
/* == pythonic-code == */
'pythonic-code': [
  ["m", "A function uses `for i in range(len(xs))` and only reads `xs[i]`. What does it demand without need?", ["That xs has a length and access by number","That xs is sorted","That xs is a tuple","That xs contains no None"], 0, "`for x in xs` needs only an iterable, so sets, files and generators work too."],
  ["m", "`zip(names, prices)` with 5 names and 4 prices: what happens?", ["ValueError","The last price is used twice","The fifth name is silently dropped","The fifth price is None"], 2, "zip stops at the shortest. `strict=True` (3.10) turns this into an error."],
  ["m", "What does EAFP mean?", ["Every function returns an error code","Do it, and catch the exception if it fails","Check all conditions before you act","Never raise exceptions"], 1, "“Easier to ask forgiveness than permission.” The opposite is LBYL."],
  ["m", "Why is `if os.path.exists(p): f = open(p)` not safe?", ["`exists` raises for missing files","`open` ignores the check","The file is opened twice","The file may be deleted between the check and the opening"], 3, "Time of check to time of use. You need the `except` anyway."],
  ["m", "How do you create a file only if it does not exist yet, without a race?", ["`open(path, \"x\")`","`if not exists(path): open(path, \"w\")`","`open(path, \"a\")`","`Path(path).touch()`"], 0, "Mode \"x\" does both in one step and raises FileExistsError."],
  ["m", "What belongs into the `else` of a `try` statement?", ["The handling of all other errors","Code that always runs","Code that needs the result, and whose errors should not be caught","Nothing, it is deprecated"], 2, "So the `try` holds only the line that was meant."],
  ["m", "`except KeyError: return 0` around `prices[item] * factor(customer)`. What is the danger?", ["KeyError cannot be caught there","A KeyError from inside `factor` is hidden as well","The multiplication is skipped","0 is no valid return value"], 1, "The try is too wide. An unknown customer gets everything for free."],
  ["m", "When is a `try` cheap and when expensive (CPython 3.11 and later)?", ["Always expensive","Cheap only in functions","Expensive to enter, cheap to raise","Nearly free without an exception, expensive when one is raised"], 3, "The jump targets stand in a table that is read only if something is raised."],
  ["m", "A key is missing in every second row of a very long loop. What is the best choice?", ["`d.get(key, default)`","`try` with `except KeyError`","`if key in d.keys() == True`","`d.setdefault(key)` for each row"], 0, "Raising is expensive, and `get` has the case built in."],
  ["m", "What is wrong with `[send(o) for o in orders]`?", ["It sends in the wrong order","It is a syntax error","It is used for its effect and builds a list of results that nobody needs","`send` is never called"], 2, "For effects write a plain `for` loop."],
  ["m", "Why `sum(o.total for o in orders)` without square brackets?", ["With brackets sum does not work","No list has to be built first","The result is more exact","It runs in parallel"], 1, "A generator expression gives one value after the other."],
  ["m", "What does a comprehension promise the reader?", ["That it is faster than any loop","That it is lazy","That the source is a list","That a value is built and nothing else happens"], 3, "That is why a loop with `append` takes longer to read: it could do anything."],
  ["m", "Which form is the usual one for grouping rows by city?", ["`defaultdict(list)` and `append`","A sorted list with binary search","One variable for each city","`reduce` with a merged dict"], 0, "It is known, short and linear in time."],
  ["m", "A class has only static methods and no state. What fits Python better?", ["A singleton","A metaclass","Plain functions in a module","An abstract base class"], 2, "The module is already a namespace."],
  ["m", "Why does Python code rarely have getters and setters?", ["Attributes cannot be changed","An attribute can become a property later without changing the callers","Methods are not allowed to return attributes","They are forbidden by PEP 8"], 1, "So there is no need to protect yourself in advance."],
  ["m", "`\"²\".isdigit()` is True, but `int(\"²\")` raises. What does this show?", ["isdigit is broken","int cannot read Unicode digits","You should always use regular expressions","The check in advance may know something different from the action"], 3, "Only `int` itself knows what `int` accepts."],
  ["m", "When is LBYL the better choice?", ["When No is an ordinary case and the check is cheap and exact","With files shared with other processes","When a check would be a race","Never in Python"], 0, "For example `if not items: return 0`."],
  ["m", "What does `contextlib.suppress(FileNotFoundError)` say to a reader?", ["All errors are ignored","The error is logged","This one error is ignored on purpose","The block is repeated"], 2, "It is the open form of `try … except FileNotFoundError: pass`."],
  ["m", "Which is the best sign that a line is too clever?", ["It has more than 60 characters","You need several “and” and “but only if” to read it aloud","It uses a function from the standard library","It contains a comprehension"], 1, "Then split it and give the parts names."],
  ["m", "The existing file uses an older idiom everywhere. You change one function in it. What is sensible?", ["Rewrite the whole file in the same change","Use the newest idiom in your lines only","Mix both, so that others learn","Follow the style of the file, and modernise it in a change of its own if at all"], 3, "Consistency helps the reader, and a mixed change is hard to review."],
  ["o", `names = ["pen", "cup", "bag"]
prices = [2, 7]
print(list(zip(names, prices)))`, ["[('pen', 2), ('cup', 7)]","[('pen', 2), ('cup', 7), ('bag', None)]","ValueError: zip() argument 2 is shorter than argument 1","[('pen', 'cup', 'bag'), (2, 7)]"], 0, "Without `strict=True` the rest is dropped silently."],
  ["o", `list(zip([1, 2], [3], strict=True))`, ["[(1, 3)]","ValueError: zip() argument 2 is shorter than argument 1","[(1, 3), (2, None)]","TypeError: zip() takes no keyword arguments"], 1, "strict demands equal lengths, since 3.10."],
  ["o", `def f(d):
    try:
        v = d["a"]
    except KeyError:
        return "missing"
    else:
        return v["b"]
try:
    print(f({}), f({"a": {}}))
except KeyError as e:
    print("KeyError", e)`, ["missing missing","missing None","KeyError 'b'","KeyError 'a'"], 2, "The error in `else` is not caught by the `except` of the same statement, and nothing was printed before."],
  ["o", `first, *rest = "a,b,c".split(",")
print(first, rest)`, ["a b c","a ('b', 'c')","['a'] ['b', 'c']","a ['b', 'c']"], 3, "The starred name always gets a list."],
  ["o", `for i, x in enumerate("ab", start=1):
    print(i, x, end=" ")`, ["1 a 2 b","0 a 1 b","1 b 2 end","a 1 b 2"], 0, "`start` changes only the counter."],
  ["o", `class Basket:
    def __init__(self, items): self.items = items
    def __len__(self): return len(self.items)
print(bool(Basket([])), bool(Basket([0])))`, ["True True","False True","False False","TypeError: Basket has no __bool__"], 1, "Without `__bool__` Python takes `__len__`: 0 is false."],
  ["o", `def gen():
    yield from (3, 4)
xs = gen()
try:
    print(len(xs))
except TypeError as e:
    print("TypeError", sum(xs))`, ["2","TypeError 0","TypeError 7","7"], 2, "A generator has no length, but it can be iterated."],
  ["o", `r = [print(x, end=" ") for x in (1, 2)]
print(r)`, ["1 2 []","[1, 2]","1 2 [1, 2]","1 2 [None, None]"], 3, "`print` returns None, and the comprehension collects it."],
  ["o", `def f(x):
    try:
        return int(x)
    except ValueError:
        return None
print(f("-3"), "-3".isdigit(), f(" 7 "))`, ["-3 False 7","None False None","-3 True 7","-3 False None"], 0, "int accepts sign and spaces, isdigit does not."],
  ["o", `from collections import Counter
c = Counter("banana")
print(c.most_common(2), c["x"])`, ["[('b', 1), ('a', 3)] 0","[('a', 3), ('n', 2)] 0","KeyError: 'x'","[('a', 3), ('n', 2)] None"], 1, "A Counter answers 0 for what it has never seen."],
  ["o", `a, b, c = 1, 2, 3
a, b = b, a
print(a, b, c, a if a > c else c)`, ["1 2 3 3","2 2 3 3","2 1 3 3","2 1 3 2"], 2, "The right side is evaluated completely before the assignment."],
  ["o", `from contextlib import suppress
with suppress(KeyError):
    {}["a"]
    print("inside")
print("after")`, ["inside after","KeyError: 'a'","inside","after"], 3, "The block ends at the exception, and the program goes on behind it."],
  ["t", "What does “Pythonic” mean, beyond taste?", "Code that uses the forms the language was designed for, so that other Python developers recognise them at sight. Behind most idioms stands a reason: `for x in xs` uses the iterator protocol and therefore accepts any iterable, `with` guarantees the clean-up, unpacking gives names instead of index numbers. So the gain is less demand on the objects, fewer places for errors and faster reading. It does not mean short: a clever one-liner that needs a minute of thought is not Pythonic."],
  ["t", "Compare EAFP and LBYL. When do you use which?", "LBYL checks first and then acts, EAFP acts and catches the exception. I use EAFP when the check would be a race, for example with files, or when only the action knows whether it works, for example `int(text)`. I use LBYL when No is an ordinary case and the check is cheap and exact, such as an empty list. Often there is a third way with the case built in, `dict.get` or `open(path, \"x\")`. With EAFP I keep one line in the `try` and catch a narrow class."],
  ["t", "Why should a `try` block be as small as possible?", "Every line in it is under suspicion. If I wrap a whole calculation in `except KeyError`, then a KeyError from a function deep inside, which is a real bug, is treated like the case that I expected, and a wrong value goes on without a trace. So only the line that may fail goes into `try`. What needs the result goes into `else`, whose errors are not caught by this statement. The same thought demands a narrow exception class instead of `Exception`."],
  ["t", "Explain the problem “time of check to time of use” with an example.", "A program checks `os.path.exists(path)` and then opens the file. Between the two calls another process may delete it, so the opening fails although the check said yes. If an attacker can replace the file by a link in this gap, it is a security problem. The remedy is one operation that checks and acts together: just open and handle FileNotFoundError, create with mode \"x\", use `mkdir(exist_ok=True)`, or in a database a unique constraint with ON CONFLICT."],
  ["t", "When do you prefer a loop to a comprehension?", "As soon as something is done rather than built: sending, writing, logging. A comprehension for its effect builds a useless list and hides the effect. Also when it would need two loops with several conditions, when I need a `try` inside, when I want to stop early, or when intermediate values deserve a name. A comprehension is right for building one list, set or dict from one source with at most one simple condition. Then it promises the reader that nothing else happens."],
  ["t", "Is `try/except` slow in Python?", "Entering a `try` costs practically nothing since 3.11: the compiler stores the handler positions in a table, which is consulted only when an exception is raised. Raising is what costs: an exception object and a traceback are created and the stack is searched for a handler, many times the price of a dict lookup. So it depends on how often it fails. For rare failures it is ideal, for a key missing in half of the rows I take `get`. In a hot path I measure with realistic data."],
  ["t", "A colleague writes Java in Python: getters, static utility classes, interfaces with one implementation. What do you say?", "I ask which problem each form solves here. Getters protect against a later change of a field, but in Python an attribute can become a property without touching a caller. A class with only static methods is a namespace, and a module is one already. An interface with a single implementation can wait until there is a second, and then a Protocol does it without inheritance. I say it with the reason and an example, not with “not Pythonic”, since the forms are right in Java."],
  ["t", "How do you keep idioms and style out of code review discussions?", "Tools decide what tools can decide: a formatter for the layout and a linter such as Ruff with rule groups for modern syntax, simplifications and comprehensions, run before the commit and in CI. The configuration lies in the repository and is changed by a separate pull request. Then people look at what no tool sees: whether the names are true, whether the structure fits, whether a case is missing. For the rest the rule is that the style of the existing file counts more than personal taste."],
  ["t", "Which protocols stand behind common idioms, and why should your own classes support them?", "`for` uses `__iter__`, `in` uses `__contains__` or iterates, `if x` uses `__bool__` or `__len__`, `with` uses `__enter__` and `__exit__`, brackets use `__getitem__`. If my class Basket offers `__iter__` and `__len__`, it works with `for`, `sum`, `sorted`, `list` and `if basket:` without any documentation, and nobody has to guess whether the method is called size or count. I implement only what makes sense: an object without an order should not pretend to be a sequence."],
  ["t", "Tell how you recognise over-clever code and what you do about it.", "I read it aloud. If I have to say “and”, “but only if” or “where that is the result of” more than once, it holds too many ideas. Other signs are `reduce` with a lambda that merges dicts, `and`/`or` instead of an if, nested comprehensions with conditions, and that a debugger has no line to stop at. I split it into steps with names or a plain loop, and the tests stay green. Often it also becomes faster, because the clever version copied something in every round."],
  ["c", "Pythonic report", "Write `report(names, prices)`: it returns a list of lines `\"1. pen: 2.00\"`, numbered from 1, price with two decimals. If the two iterables have different lengths, a ValueError is raised. Both arguments may be any iterable, also generators.", `def report(names, prices):
    lines = []
    for i in range(len(names)):
        lines.append(f"{i}. {names[i]}: {prices[i]}")
    return lines`, `assert report(["pen", "cup"], [2, 7.5]) == ["1. pen: 2.00", "2. cup: 7.50"]
assert report((n for n in "ab"), iter([1, 2])) == ["1. a: 1.00", "2. b: 2.00"], "any iterable"
assert report([], []) == []
for a, b in ((["x"], []), ([], [1]), (["x", "y"], [1])):
    try:
        report(a, b)
    except ValueError:
        continue
    raise AssertionError("different lengths must raise ValueError")`, `def report(names, prices):
    return [f"{n}. {name}: {price:.2f}"
            for n, (name, price) in enumerate(zip(names, prices, strict=True), start=1)]`],
  ["c", "The narrow try", "Write `total(order, prices, rate)`: `order` is a list of item names. Items that are not in `prices` count 0. Then the sum is multiplied by `rate(sum)` and rounded to 2 places. Errors that `rate` raises, also a KeyError, must reach the caller. An item whose price is None is a TypeError and must reach the caller too.", `def total(order, prices, rate):
    try:
        s = sum(prices[i] for i in order)
        return round(s * rate(s), 2)
    except Exception:
        return 0`, `p = {"pen": 2, "cup": 7.5, "bad": None}
assert total(["pen", "cup"], p, lambda s: 1) == 9.5
assert total(["pen", "unknown", "cup"], p, lambda s: 2) == 19, "only the unknown item counts 0"
assert total([], p, lambda s: 1) == 0
def broken(s):
    return {}["rate"]
try:
    total(["pen"], p, broken)
except KeyError:
    pass
else:
    raise AssertionError("the KeyError of rate was hidden")
try:
    total(["bad"], p, lambda s: 1)
except TypeError:
    pass
else:
    raise AssertionError("a price of None is a bug and must be seen")`, `def total(order, prices, rate):
    s = sum(prices.get(item, 0) for item in order)
    return round(s * rate(s), 2)`],
  ["c", "Undo the clever line", "`by_city(orders)` gets pairs `(city, amount)` from any iterable and returns a dict city → sum. The starter copies the dict for every order and cannot take negative amounts. Write it plainly: linear time, a normal `dict` as the result, the order of the first appearance, refunds (negative amounts) count.", `from functools import reduce
def by_city(orders):
    return reduce(lambda a, o: {**a, o[0]: a.get(o[0], 0) + (o[1] > 0 and o[1] or 0)}, orders, {})`, `assert by_city([("Bonn", 3), ("Kiel", 2), ("Bonn", 5)]) == {"Bonn": 8, "Kiel": 2}
assert by_city([("Bonn", 3), ("Bonn", -1)]) == {"Bonn": 2}, "refunds count"
r = by_city((c, 1) for c in ("b", "a", "b"))
assert type(r) is dict and list(r) == ["b", "a"]
import time
t = time.perf_counter()
assert len(by_city((i, 1) for i in range(30_000))) == 30_000
assert time.perf_counter() - t < 2, "do not copy the dict each time"`, `from collections import defaultdict
def by_city(orders):
    totals = defaultdict(int)
    for city, amount in orders:
        totals[city] += amount
    return dict(totals)`],
],
/* == end pythonic-code == */
/* == function-design == */
'function-design': [
  ["m", "What is the best sign that a function has more than one task?", ["It has more than 20 lines","An honest name for it needs the word “and”","It has a return statement","It calls other functions"], 1, "The number of lines is only a hint. The name shows how many tasks there are."],
  ["m", "What does “one level of detail” mean?", ["No nested blocks","Only one parameter","The lines speak about the same kind of things, not about business and commas in turn","Every function is called from one place"], 2, "Details get a name, and the upper function reads like a table of contents."],
  ["m", "What does the `*` in `def book(member, *, minutes, seats=1)` do?", ["It collects more arguments in a tuple","It makes minutes optional","It copies member","Everything after it must be passed by name"], 3, "So calls explain themselves, and options may be reordered later."],
  ["m", "When is the default in `def f(when=datetime.now())` evaluated?", ["Once, when the function is defined","At every call","At the first call","When `when` is read"], 0, "All calls then use the time at which the module was loaded."],
  ["m", "Where does Python keep the default values?", ["In the frame of each call","On the function object, in `__defaults__` and `__kwdefaults__`","In the bytecode constants of the caller","In the module’s `__dict__`"], 1, "That is why a mutable default lives as long as the function."],
  ["m", "Which function is pure?", ["One that prints its result","One that sorts the list it was given and returns the sum","One that computes the fee from member and date, both parameters","One that reads a global rate which may be changed"], 2, "Same input, same result, and nothing outside is changed."],
  ["m", "Why is `today` a parameter in `fee(member, today)`?", ["To save the call of `date.today()`","Because date.today() is not thread-safe","Because dates cannot be imported in the core","So that the result depends only on the arguments and a test can choose the day"], 3, "A hidden input makes the signature lie."],
  ["m", "What does “functional core, imperative shell” mean?", ["Decisions in pure functions, reading and writing in a thin layer around them","Classes in the middle, functions outside","The code uses only map and filter","The shell script starts Python"], 0, "The core returns what should happen, the shell carries it out."],
  ["m", "How do you get a dry run almost for free?", ["The core returns a list of actions, and you print them instead of doing them","With a flag `dry` in every function","By catching all exceptions","With a second program"], 0, "Deciding and doing are separate, so “doing” can be exchanged."],
  ["m", "What does command-query separation demand?", ["Commands run in their own process","Queries are cached","A function answers a question or changes something, and the name shows which","Every function returns None"], 2, "`sorted` and `list.sort` are the best-known pair."],
  ["m", "What should a search that returns a list give when nothing was found?", ["None","False","It should raise","An empty list"], 3, "Then every caller can simply loop over the result."],
  ["m", "Which form of dependency injection is the simplest in Python?", ["A container with a configuration file","A singleton","Patching the module in the test","Pass a function as a parameter"], 3, "The test passes `sent.append`, the program the real sender."],
  ["m", "What should NOT be passed in as a dependency?", ["`math` and other fast, predictable helpers","The clock","The mail service","The random generator"], 0, "Inject what is slow, random or has effects. The rest is imported."],
  ["m", "`fees` imports `mail`, `mail` imports `fees`. What is the lasting solution?", ["`import *` in both","Let the core return reminders, so that `fees` no longer needs `mail`","Import inside the function","Rename one module"], 1, "The direction is then decided: technology knows the core, not the reverse."],
  ["m", "What is wrong with a module that connects to the database when it is imported?", ["Every import, also in tests and tools, triggers slow work and may fail","Nothing, it saves time later","Connections are not allowed at module level","It can be imported only once"], 0, "Definitions at the top, actions in functions."],
  ["m", "Why is `utils.py` a poor module name?", ["It collides with the standard library","It cannot be tested","Names must be singular","It names no subject, so everything lands in it"], 3, "It grows, everybody imports it, and it imports everybody."],
  ["m", "The same four values street, zip, city and country go through eight functions. What do you do?", ["Pass them as *args","Make them global","Combine them into a small (frozen) dataclass","Put them into one string"], 2, "They are one thing that has no name yet."],
  ["m", "A function returns `total, tax, n, True, None`. Why is this fragile?", ["Tuples are slow","A new field breaks every caller that unpacks, and nobody knows what True means","None cannot stand in a tuple","It is not thread-safe"], 1, "A dataclass gives names and can grow."],
  ["m", "What does an early `return` give you?", ["Speed, since the rest is not compiled","It avoids exceptions","Special cases are done at the top, and the main path is not indented","It makes the function pure"], 2, "The reader can forget the special cases after that."],
  ["m", "`age(member)` reads only `member.birthday` and today’s date. Which signature is most honest?", ["`age(member)`","`age(birthday, today)`","`age(member, database)`","`age(*args)`"], 1, "It shows exactly what the result depends on, and it is easy to call."],
  ["o", `def add(x, xs=[]):
    xs.append(x)
    return xs
add(1)
print(add(2), add(3, [0]), add(4))`, ["[2] [0, 3] [4]","[1, 2, 4] [0, 3] [1, 2, 4]","[1, 2] [0, 3] [1, 2, 4]","[1, 2] [0, 3] [4]"], 1, "The first and the last result are the same list object, and it is printed after all three calls."],
  ["o", `xs = [2, 3, 1]
ys = xs.sort()
print(xs, ys)`, ["[2, 3, 1] [1, 2, 3]","[1, 2, 3] [1, 2, 3]","[1, 2, 3] None","[2, 3, 1] None"], 2, "sort is a command: it changes the list and returns nothing."],
  ["o", `def f(a, *, b=1):
    return a + b
f(1, 2)`, ["3","2","TypeError: f() got an unexpected keyword argument 'b'","TypeError: f() takes 1 positional argument but 2 were given"], 3, "Everything after the `*` must be named."],
  ["o", `rate = 2
def price(x, r=rate):
    return x * r, x * rate
rate = 5
print(price(10))`, ["(20, 20)","(50, 50)","(50, 20)","(20, 50)"], 3, "The default was fixed at the def line, the global is read at the call."],
  ["o", `def total(cart):
    cart.sort()
    return sum(cart)
mine = [3, 1, 2]
print(total(mine), mine)`, ["6 [1, 2, 3]","6 [3, 1, 2]","6 None","TypeError"], 0, "The question has changed the list of the caller. `sorted` or no sorting would be right."],
  ["o", `def f(x=None):
    x = [] if x is None else list(x)
    x.append(9)
    return x
a = [1]
print(f(a), f(), f(), a)`, ["[1, 9] [9] [9, 9] [1]","[1, 9] [9] [9] [1]","[1, 9] [9] [9] [1, 9]","[1, 9] [9, 9] [9, 9] [1]"], 1, "A new list for each call, and a copy of the caller’s list."],
  ["o", `MISSING = object()
def get(d, k, default=MISSING):
    if k in d:
        return d[k]
    if default is MISSING:
        raise KeyError(k)
    return default
print(get({}, "a", None), get({"a": 0}, "a"))`, ["KeyError: 'a'","0 0","None 0","None None"], 2, "The sentinel tells “nothing passed” apart from “None passed”."],
  ["o", `def run(items, send):
    for i in items:
        send(i * 2)
out = []
run([1, 2], out.append)
print(out)`, ["[]","[1, 2]","[2, 4]","TypeError"], 2, "A method of a list is a fine stand-in for the real sender."],
  ["o", `def f(a, b, /, c):
    return a, b, c
try:
    print(f(1, 2, c=3), end=" ")
    f(1, b=2, c=3)
except TypeError:
    print("TypeError")`, ["(1, 2, 3) TypeError","(1, 2, 3) (1, 2, 3)","TypeError","(1, 2, 3)"], 0, "Names before the `/` are positional-only, so `b=2` is refused. c may be passed either way."],
  ["o", `def counter():
    counter.n += 1
    return counter.n
counter.n = 0
print(counter() == counter())`, ["True","False","AttributeError","NameError"], 1, "The function has a hidden state, so the same call gives another result each time."],
  ["o", `def grade(p):
    if p < 0:
        return "invalid"
    if p < 50:
        return "failed"
    return "passed"
print(grade(-1), grade(49.9), grade(50))`, ["invalid failed failed","failed failed passed","invalid failed passed","None failed passed"], 2, "Early returns: each line only has to deal with what is left."],
  ["o", `def f(x, acc=()):
    acc += (x,)
    return acc
print(f(1), f(2), f.__defaults__)`, ["(1,) (1, 2) ((1, 2),)","(1,) (2,) ((2,),)","TypeError","(1,) (2,) ((),)"], 3, "A tuple cannot be changed, `+=` makes a new one and binds only the local name."],
  ["t", "How do you decide when a function should be split?", "I do not count lines. I ask whether I can name it without “and”, and whether all its lines are on the same level of detail. If one line speaks about members with debts and the next one about replacing commas, the detail gets a function with a name. I also split when I want to test a rule alone. I do not split a clear sequence of steps only because it has 40 lines: many tiny functions that are called once force the reader to jump around."],
  ["t", "What is a pure function, and what is the practical gain?", "It gives the same result for the same arguments and changes nothing outside itself: no files, no globals, no mutation of arguments. The gain is that a test is one line without preparation or mocks, that it can be called in any order and in parallel, that its results can be cached, and that a reader understands it without knowing the rest of the program. Hidden inputs such as `date.today()`, `random()` or `os.environ` destroy this, so I turn them into parameters."],
  ["t", "Explain “functional core, imperative shell” with an example.", "For reminders in a gym: the shell loads the members from a file and takes the date from the clock. The core, a pure function `plan(members, today)`, decides who gets which text and returns a list of Reminder objects. The shell then sends them. All rules with their many cases are in the core and are tested by comparing lists; the shell has nearly no branches and needs one or two integration tests. A dry run is free: print the list instead of sending it."],
  ["t", "Why are mutable default arguments dangerous, and what do you do instead?", "Defaults are evaluated once, when the `def` statement runs, and are kept on the function object in `__defaults__`. A list as a default is therefore shared by all calls that do not pass one, and an `append` in one call is visible in the next. The same happens with `datetime.now()` as a default: the time is frozen at import. I write `None` and create the list inside, or a sentinel object if None is a valid value. Immutable defaults such as numbers and tuples are harmless."],
  ["t", "What is command-query separation? Give examples and exceptions.", "A function should either answer a question without changing anything, or change something, but not both. Queries can then be repeated freely, also in a debugger or a log line. `sorted(xs)` is a query, `xs.sort()` a command that returns None on purpose. Exceptions make sense if two steps would be a race or a nuisance: `pop`, `setdefault`, or an insert that returns the new id. In each case the name must announce the change; a `get_user` that creates one is a trap."],
  ["t", "How do you design a function with many options?", "The one or two obvious arguments are positional, all options follow after a `*` and are keyword-only, with immutable defaults. So calls explain themselves, `book(ann, minutes=60, seats=2)`, and I can add or reorder options later. Boolean flags that switch between two behaviours become two functions. If several parameters always travel together, they become a frozen dataclass. And if there are still many, the function probably has too many tasks, and I look for the cut."],
  ["t", "How do you do dependency injection in Python without a framework?", "With parameters. A function that has to send something takes `send` as an argument, and the program passes the real function, the test a list’s `append`. For a class the services go into `__init__`. Defaults keep it comfortable. I inject only what is slow, random or has effects: network, clock, random generator, database. Fast pure helpers are imported. Before I inject anything I check whether the core could return a value instead, because then it needs no service at all."],
  ["t", "What does a circular import tell you, and how do you resolve it?", "It tells me that two modules each need the other, so the direction of the dependency has not been decided. Python then finds a half initialised module and raises an ImportError. Moving the import into a function works around it but keeps the circle. Better: the rules must not know the technology, so the core returns data and the outer module uses it. Or both need a common type, which moves into a third module. If only annotations need the name, `if TYPE_CHECKING:` is enough."],
  ["t", "How do you decide which functions belong into the same module?", "By subject and by what changes together. If a change of the discount rule touches one file, the cut is good; if it touches five, it is not. A module gets a name that also excludes things, `fees` or `dates`, not `utils`. Its public part is small, internal names start with an underscore. It does no work when it is imported, so that tests and tools can load it cheaply. And the imports between modules go in one direction, towards the core with the rules."],
  ["t", "You get a long function that reads a file, calculates and sends mail. How do you go about it?", "First I say what it reads, what it changes and what it decides. Then I secure the present behaviour with a test of the whole function, as far as possible. I extract the rule as a pure function, with date and data as parameters, and test its cases. Next I separate parsing from the file, so that it works on any iterable of lines. The mail sending becomes a parameter or the caller’s job. What remains is a thin function of a few lines. Each step is small, and the tests run after every one."],
  ["c", "Pull out the rule", "The gym: write `fee(student, birthday, today)` (pure: students 24; from the 65th birthday on 25; everybody else 30; student counts first) and `reminders(members, today)`: members are dicts with name, student, birthday, paid_until; for each with `paid_until < today` a tuple `(name, fee)`, in the order of the input. Do not change the input.", `from datetime import date
def fee(student, birthday, today):
    return 24 if student else 30

def reminders(members, today):
    members.sort(key=lambda m: m["name"])
    return [(m["name"], fee(m["student"], m["birthday"], date.today())) for m in members]`, `from datetime import date as d
assert fee(True, d(1940, 1, 1), d(2026, 3, 1)) == 24
assert fee(False, d(1961, 3, 1), d(2026, 3, 1)) == 25, "the 65th birthday counts"
assert fee(False, d(1961, 3, 2), d(2026, 3, 1)) == 30, "one day too young"
ms = [dict(name=n, student=False, birthday=d(1961, 6, 1), paid_until=p) for n, p in (("Zoe", d(2026, 1, 31)), ("Ann", d(2026, 3, 1)), ("Bob", d(2025, 1, 1)))]
assert reminders(ms, d(2026, 3, 1)) == [("Zoe", 30), ("Bob", 30)]
assert reminders(ms, d(2026, 7, 1)) == [("Zoe", 25), ("Ann", 25), ("Bob", 25)]
assert [m["name"] for m in ms] == ["Zoe", "Ann", "Bob"], "do not sort the list of the caller"`, `def fee(student, birthday, today):
    if student:
        return 24
    age = today.year - birthday.year - ((today.month, today.day) < (birthday.month, birthday.day))
    return 25 if age >= 65 else 30

def reminders(members, today):
    return [(m["name"], fee(m["student"], m["birthday"], today))
            for m in members if m["paid_until"] < today]`],
  ["c", "An honest signature", "Write `make_ticket(title, *, tags=None, now, new_id)`: it returns a dict with `id` (from calling `new_id()`), `title` without spaces at the ends, `tags` as a new sorted list without duplicates, `created` (from calling `now()`). `now` and `new_id` are required and keyword-only. An empty title raises a ValueError, and then `new_id` must not have been called.", `import time
def make_ticket(title, tags=[], now=time.time, new_id=lambda: 1):
    tags.sort()
    return {"id": new_id(), "title": title, "tags": tags, "created": now()}`, `ids = iter(range(100))
nid = lambda: next(ids)
mine = ["b", "a", "b"]
t = make_ticket(" Lamp ", tags=mine, now=lambda: 5, new_id=nid)
assert t == {"id": 0, "title": "Lamp", "tags": ["a", "b"], "created": 5}
assert mine == ["b", "a", "b"], "the list of the caller stays"
t["tags"].append("x")
assert make_ticket("B", now=lambda: 6, new_id=nid) == {"id": 1, "title": "B", "tags": [], "created": 6}
try:
    make_ticket("  ", now=lambda: 7, new_id=nid)
except ValueError:
    pass
else:
    raise AssertionError("empty title")
assert next(ids) == 2, "no id may be used up for a refused ticket"
for bad in (lambda: make_ticket("A"), lambda: make_ticket("A", [], lambda: 1, nid)):
    try:
        bad()
    except TypeError:
        continue
    raise AssertionError("now and new_id: required, by name")`, `def make_ticket(title, *, tags=None, now, new_id):
    title = title.strip()
    if not title:
        raise ValueError("a ticket needs a title")
    return {"id": new_id(), "title": title, "tags": sorted(set(tags or ())), "created": now()}`],
  ["c", "Read, decide, act", "Three functions for stock orders. `decide(stock, minimum)`: pure, dicts item → number; returns a list `(item, amount)` for all items of `minimum` that lie below it, filled up to twice the minimum, sorted by item; an item missing in stock counts 0. `run(read, order, *, dry=False)`: `read()` returns `(stock, minimum)`, for each decision `order(item, amount)` is called, unless `dry`; it returns the list of decisions in both cases.", `def decide(stock, minimum):
    return [(i, m - stock[i]) for i, m in minimum.items() if stock[i] < m]

def run(read, order, *, dry=False):
    for item, amount in decide(*read()):
        order(item, amount)`, `assert decide({"a": 1, "b": 9}, {"b": 5, "a": 4}) == [("a", 7)]
assert decide({}, {"z": 1, "k": 2}) == [("k", 4), ("z", 2)]
assert decide({"a": 4}, {"a": 4}) == [], "exactly the minimum is enough"
calls = []
read = lambda: ({"a": 0}, {"a": 3, "b": 1})
assert run(read, lambda i, n: calls.append((i, n))) == [("a", 6), ("b", 2)]
assert calls == [("a", 6), ("b", 2)]
calls.clear()
assert run(read, lambda i, n: calls.append((i, n)), dry=True) == [("a", 6), ("b", 2)] and calls == []`, `def decide(stock, minimum):
    return [(item, 2 * low - stock.get(item, 0))
            for item, low in sorted(minimum.items()) if stock.get(item, 0) < low]

def run(read, order, *, dry=False):
    decisions = decide(*read())
    if not dry:
        for item, amount in decisions:
            order(item, amount)
    return decisions`],
],
/* == end function-design == */
};
