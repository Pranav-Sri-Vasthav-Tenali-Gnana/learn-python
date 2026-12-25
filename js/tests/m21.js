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
/* == code-smells == */
'code-smells': [
  ["m", "What is a code smell?", ["A program error that only sometimes occurs","A visible sign that the code may be expensive to change","A warning of the interpreter","Code without type annotations"], 1, "The code runs. The sign tells you where to ask about the cost."],
  ["m", "Why is `price(parcel, True)` a smell?", ["bool is slower than int","True cannot be a positional argument","The call explains nothing, and the function contains two behaviours","The function cannot be tested"], 2, "Name the flag, or make two functions of it."],
  ["m", "A function has three boolean flags. How many behaviours does its signature allow?", ["3","6","9","8"], 3, "Two to the power of three. Hardly anybody tests all of them."],
  ["m", "What does “stringly typed” mean?", ["Texts stand for things that have a fixed set of values or a structure","All variables are annotated with str","Strings are compared with `is`","The code uses many f-strings"], 0, "A typing error in such a text is found by nobody."],
  ["m", "What is the gain of `Status.SENT` over `\"sent\"`?", ["Less memory","A misspelt name raises an AttributeError at once, and tools know all values","It is sorted automatically","It can be translated"], 1, "`\"snet\"` would simply never be equal."],
  ["m", "Why `StrEnum` rather than a plain `Enum` for a status in JSON?", ["Enum cannot be compared","StrEnum is immutable, Enum is not","StrEnum allows new values at run time","Its members are also strings, so they work with JSON and databases"], 3, "Available since 3.11."],
  ["m", "What is a guard clause?", ["A check at the top that deals with a special case and leaves the function","An `else` at the end of a loop","A lock around shared data","A type check in the annotation"], 0, "After it the main path stands at the left edge."],
  ["m", "An `elif` chain with ten branches only maps a size to a price. What is it in truth?", ["A state machine","A god class","Data, so a dict","A recursion"], 2, "A table can be read, tested and extended without touching logic."],
  ["m", "Why do tests with a mutable global pass alone and fail together?", ["Because globals are slower","Because one test leaves its change behind for the next","Because pytest deletes globals","Because each test has its own module"], 1, "The order of the tests then decides about the result."],
  ["m", "What does `MappingProxyType(d)` give you?", ["A deep copy of d","A dict that is safe for threads","A dict with typed values","A read-only view: writing through it raises a TypeError"], 3, "The original can still be changed by whoever holds it."],
  ["m", "How do you find the classes hidden in a god class?", ["See which methods use the same attributes","Split it after every ten methods","Sort the methods by name","Make one class for each method"], 0, "Groups in the table “method × attribute” belong together."],
  ["m", "What does “feature envy” mean?", ["A class wants to inherit from two others","A team copies features of another product","A method works mostly with the data of another object","A function has too many options"], 2, "Move the work to where the data is."],
  ["m", "One new status forces changes in eleven files. What is this smell called?", ["Divergent change","Shotgun surgery","Lazy class","Speculative generality"], 1, "The knowledge about the status has no home."],
  ["m", "Two functions have the same five lines, but for different business reasons. What do you do?", ["Always extract them (DRY)","Delete one of them","Merge them with a flag","Leave them separate, until it is clear that the knowledge is the same"], 3, "DRY is about knowledge. A common function would soon get a flag."],
  ["m", "Which comment is worth keeping?", ["`# 31.5 kg: limit in the contract with the carrier`","`# add one to i`","`# loop over the parcels`","`# old_price(x)`"], 0, "It explains the why, which no name can say."],
  ["m", "What do you do with commented-out code?", ["Move it to the end of the file","Add a date to it","Delete it, version control still has it","Put it into a docstring"], 2, "Otherwise every reader asks whether it was switched off by mistake."],
  ["m", "A dict with fixed keys travels through ten functions. What is it?", ["An efficient solution, dicts are fast","An undeclared class; a dataclass would name fields and types","A mutable global","A cache"], 1, "The keys are written down nowhere, and a typing error shows up late."],
  ["m", "Which code should be cleaned first?", ["The ugliest","The oldest","The longest","What is hard to understand and changed often"], 3, "Code that nobody touches costs nothing."],
  ["m", "Why should clean-up and new feature be in separate changes?", ["The reviewer can see that one keeps the behaviour and the other changes it","Git does not allow both","The tests can run only one of them","To get more commits"], 0, "In a mixture nobody sees what was meant."],
  ["m", "What do `from x import *` and passing on `**kwargs` through five levels have in common?", ["Both are syntax errors in functions","Both are slow","Nobody can see any more which names exist and where they come from","Both are recommended by PEP 8"], 2, "Explicit names help the reader and the tools."],
  ["o", `from enum import StrEnum
class Status(StrEnum):
    NEW = "new"
    SENT = "sent"
print(Status("sent") is Status.SENT, Status.NEW == "new", f"{Status.NEW}")`, ["True False Status.NEW","False True new","True True new","True True Status.NEW"], 2, "The members are strings too, and formatting gives the value."],
  ["o", `from enum import Enum
class Status(Enum):
    SENT = "sent"
Status("snet")`, ["None","ValueError: 'snet' is not a valid Status","AttributeError: snet","KeyError: 'snet'"], 1, "Converting at the edge reports a wrong text at once."],
  ["o", `from types import MappingProxyType
base = {"small": 4}
view = MappingProxyType(base)
base["small"] = 5
try:
    view["small"] = 3
except TypeError:
    print("TypeError", view["small"])`, ["TypeError 5","TypeError 4","TypeError 3","3"], 0, "Writing through the view is refused, but it shows changes of the original."],
  ["o", `def ship(p):
    if not p.get("to"):
        return "no address"
    if p["kg"] > 30:
        return "too heavy"
    return "ok"
print(ship({}), ship({"to": "Kiel", "kg": 31}), ship({"to": "Bonn", "kg": 3}), sep=", ")`, ["KeyError: 'kg'","no address, ok, ok","no address, too heavy, too heavy","no address, too heavy, ok"], 3, "After the first guard the function has already been left, so `kg` is not read."],
  ["o", `RATE = {"small": 4}
def campaign(rate=RATE):
    rate["small"] -= 1
    return rate["small"]
campaign()
print(campaign(), RATE)`, ["2 {'small': 2}","3 {'small': 4}","2 {'small': 4}","3 {'small': 3}"], 0, "The function changes the global dict through its parameter, twice."],
  ["o", `status = "deliverd"
for s in ("new", "delivered"):
    if s == status:
        print("found")
        break
else:
    print("nothing")`, ["found","nothing","SyntaxError","found nothing"], 1, "The misspelt text is valid Python, it is only never equal."],
  ["o", `import functools
@functools.singledispatch
def weigh(x): return "?"
@weigh.register
def _(x: int): return "int"
@weigh.register
def _(x: str): return "str"
print(weigh(3), weigh("a"), weigh(2.5), weigh(True))`, ["int str int int","int str ? ?","int str TypeError int","int str ? int"], 3, "It replaces an isinstance chain. bool is a subclass of int."],
  ["o", `class P:
    def __init__(self): self.kg = 3
    def pack(self): self.box = "M"
p = P()
try:
    print(p.kg, end=" ")
    print(p.box)
except AttributeError as e:
    print(e)`, ["3 M","3 None","3 'P' object has no attribute 'box'","'P' object has no attribute 'box'"], 2, "The field exists only after `pack()`. Set all fields in `__init__`."],
  ["o", `def f(size, **kw):
    return g(size, **kw)
def g(size, express=False, **kw):
    return size, express, sorted(kw)
print(f("S", exprss=True))`, ["('S', True, [])","('S', False, ['exprss'])","TypeError: f() got an unexpected keyword argument 'exprss'","('S', False, [])"], 1, "The typing error is swallowed by `**kw`, and nobody hears of it."],
  ["o", `PRICE = {"small": 4, "large": 9}
def price(size):
    try:
        return PRICE[size]
    except Exception:
        pass
print(price("large"), price("lagre"))`, ["9 None","9 0","9 KeyError","KeyError: 'lagre'"], 0, "The swallowed error becomes a None that hurts somewhere else."],
  ["o", `total = 0
def add(n):
    total += n
    return total
try:
    print(add(2))
except UnboundLocalError:
    print("local", total)`, ["2","2 0","local 2","local 0"], 3, "The assignment makes `total` local. The reflex `global total` cures the message and keeps the smell."],
  ["o", `rules = [(30, "heavy"), (10, "medium"), (0, "light")]
def kind(kg):
    return next(name for low, name in rules if kg >= low)
print(kind(30), kind(9.9), kind(12))`, ["heavy medium medium","medium light medium","heavy light medium","heavy light light"], 2, "A sorted table replaces an elif chain. The first row that fits counts."],
  ["t", "What is a code smell, and how do you deal with one?", "A smell is a visible sign that code may be expensive to understand or to change: long functions, flags, texts instead of types, global state, duplicates. It is not a bug and not a verdict. I ask what it costs at the next change, and how often the place is changed. If the cost is real, I take the smallest known step that removes it, secured by tests and separate from new features. If nobody has touched the code for years, I leave it alone, because cleaning it brings only risk."],
  ["t", "Why are boolean parameters often a problem? What are the alternatives?", "At the call `price(p, True)` says nothing, and inside, the flag switches between two behaviours that merely share some lines. With every further flag the number of combinations doubles, and most are neither tested nor meaningful. The first step is to make it keyword-only. If it switches the whole behaviour, I write two functions with a common helper. If more kinds may come, an Enum. A boolean that is only data, such as insured on a record, is fine."],
  ["t", "What does “stringly typed” code cost, and how do you get rid of it?", "Texts such as \"sent\" or \"12.50 EUR\" have rules that nobody checks. A misspelt status is simply never equal, each place parses the text anew, and nobody can list the valid values. I introduce a type: StrEnum for fixed sets, Decimal, date or a small frozen dataclass for structured values. The conversion happens at the edge, where the text comes in, and raises a clear error there. Inside the program there are only valid objects, and the editor and the type checker help."],
  ["t", "How do you reduce deep nesting?", "I turn the conditions round and leave early: guard clauses at the top deal with the special cases by `return` or `raise`, so the main path stands at the left edge. In loops `continue` or filtering in advance does the same. A deep block gets a name as a function; its `return` also replaces flags for leaving two loops. An `elif` chain that maps values to values becomes a dict, one that chooses behaviour a dict of functions, `match` or polymorphism."],
  ["t", "Why is mutable global state so harmful?", "It is an invisible parameter and an invisible result of every function that touches it. The signature does not show it, so nobody knows who changes it and when. Tests influence each other and depend on their order, threads need locks, and a second instance with other settings is impossible. Constants at module level are fine, best protected by MappingProxyType or a frozen dataclass. State gets an owner, an object created at the start of the program and passed to those who need it."],
  ["t", "How would you take a class with 40 methods apart?", "I look at which methods use which attributes. Mostly there are groups: some work with weight and size, others with the address, others with the database. Each group is a class that wants to come out. I begin with the smallest one with the fewest connections, move its data and methods into a new class and let the old methods pass the call on, so callers do not change. Then the callers are moved one by one, and the forwarding methods disappear. After each step the tests run."],
  ["t", "Explain DRY, and when a duplicate is acceptable.", "DRY says that every piece of knowledge should have one place, for example the formula for the volume weight. If it stands twice, one day only one copy gets corrected. But lines that look alike by chance are not the same knowledge: if they change for different reasons, a common function soon needs flags for the differences. So I often wait for the third occurrence, when it is clear what is really common. A wrong abstraction is dearer than a copy, and I may also copy it back."],
  ["t", "When are comments a smell?", "When they explain what the code does, although a better name or a small function would say it. Such comments are not executed, so they become wrong unnoticed. Commented-out code is a smell as well, since version control keeps it and readers wonder whether it is missing. Good comments give the reason: a limit from a contract, a bug in a library with a link, why the obvious solution did not work. No name can say that, and it saves the next person from repeating the mistake."],
  ["t", "How do you decide which smells to fix?", "By cost, not by beauty. I combine two questions: how often is this place changed, and how much does the smell hinder there? The history helps: `git log` shows the files with the most changes and those that are always changed together. What is often changed and hard to understand comes first. Small things I do on the way when I am working there anyway. Code that is stable and that nobody touches stays as it is. And clean-ups go into changes of their own."],
  ["t", "Name three smells that are typical of Python, with their cure.", "First a dict used as a record that passes through many functions; its keys are written nowhere, so I make a dataclass or a TypedDict of it. Second `except Exception: pass`, which hides every other mistake; I catch the narrow class that I expect, or let it through. Third `**kwargs` handed through several levels, where a misspelt option is silently swallowed; I name the parameters. A linter such as Ruff reports several of these, for example blind excepts and mutable defaults."],
  ["c", "From texts to types", "Write a `StrEnum` `Size` (SMALL \"small\", LARGE \"large\") and `price(size, *, express=False)`: small 4, large 9, express doubles. `size` may be a Size or its text, also with spaces and capital letters (`\" Large \"`). Anything else, also None or 5, raises a ValueError.", `def price(size, express):
    r = 0
    if size == "small":
        r = 4
    if size == "large":
        r = 9
    return r * 2 if express else r`, `assert price("small") == 4 and price("large", express=True) == 18
assert price(Size.LARGE) == 9 and Size.SMALL == "small"
assert price(" Large ") == 9
for bad in ("lagre", "", None, 5):
    try:
        price(bad)
    except ValueError:
        continue
    raise AssertionError(f"{bad!r} must raise ValueError")
try:
    price("small", True)
except TypeError:
    pass
else:
    raise AssertionError("express only by name")`, `from enum import StrEnum
class Size(StrEnum):
    SMALL = "small"
    LARGE = "large"

BASE = {Size.SMALL: 4, Size.LARGE: 9}

def price(size, *, express=False):
    size = Size(str(size).strip().lower())
    return BASE[size] * (2 if express else 1)`],
  ["c", "Flatten it", "Rewrite `check(parcels)` without changing its results: for each parcel in order a text. `None` → nothing at all; no \"to\" → `\"no address\"`; heavier than 30 → `\"too heavy\"`; \"size\" not small or large → `\"unknown size\"`; otherwise `\"ok: <to>\"`. The first problem counts. The nesting of `if`, `for`, `while`, `try`, `with` may be at most 2 deep in each function (a test measures it with `depth`, given `SOURCE`, so put your code into the text `SOURCE` as in the starter).", `SOURCE = '''
def check(parcels):
    out = []
    for p in parcels:
        if p is not None:
            if p.get("to"):
                if p["kg"] <= 30:
                    if p["size"] in ("small", "large"):
                        out.append("ok: " + p["to"])
                    else:
                        out.append("unknown size")
                else:
                    out.append("too heavy")
            else:
                out.append("no address")
    return out
'''
exec(SOURCE)`, `import ast
ns = {}
exec(SOURCE, ns)
ps = [None, {"kg": 50, "size": "x"}, {"to": "Bonn", "kg": 31, "size": "x"}, {"to": "Kiel", "kg": 30, "size": "x"}, {"to": "Ulm", "kg": 2, "size": "small"}]
assert ns["check"](ps) == ["no address", "too heavy", "unknown size", "ok: Ulm"]
assert ns["check"]([]) == []
def depth(n, d=0):
    d += isinstance(n, (ast.If, ast.For, ast.While, ast.Try, ast.With))
    return max([d] + [depth(c, d) for c in ast.iter_child_nodes(n)])
assert depth(ast.parse(SOURCE)) <= 2, "still too deep"`, `SOURCE = '''
def verdict(p):
    if not p.get("to"):
        return "no address"
    if p["kg"] > 30:
        return "too heavy"
    if p["size"] not in ("small", "large"):
        return "unknown size"
    return "ok: " + p["to"]

def check(parcels):
    return [verdict(p) for p in parcels if p is not None]
'''
exec(SOURCE)`],
  ["c", "An owner for the state", "The starter keeps the tariff in a changeable global. Write a class `Tariff(prices)`: it takes a copy of the dict; `price(size)` returns the price (KeyError if unknown); `with_discount(percent)` returns a new Tariff with all prices reduced, rounded to 2 places, and leaves the old one unchanged; `sizes` is a sorted tuple. Two tariffs never influence each other.", `PRICES = {}
class Tariff:
    def __init__(self, prices):
        PRICES.update(prices)
    def price(self, size):
        return PRICES[size]
    def with_discount(self, percent):
        for k in PRICES:
            PRICES[k] *= 1 - percent / 100
        return self
    @property
    def sizes(self):
        return tuple(PRICES)`, `src = {"small": 4, "large": 9.99}
a = Tariff(src)
src["small"] = 100
assert a.price("small") == 4, "take a copy"
b = a.with_discount(10)
assert b.price("small") == 3.6 and b.price("large") == 8.99
assert a.price("small") == 4, "the old tariff stays"
c = Tariff({"huge": 1})
assert c.sizes == ("huge",) and a.sizes == ("large", "small")
try:
    c.price("small")
except KeyError:
    pass
else:
    raise AssertionError("unknown size")`, `class Tariff:
    def __init__(self, prices):
        self._prices = dict(prices)
    def price(self, size):
        return self._prices[size]
    def with_discount(self, percent):
        return Tariff({k: round(v * (100 - percent) / 100, 2) for k, v in self._prices.items()})
    @property
    def sizes(self):
        return tuple(sorted(self._prices))`],
],
/* == end code-smells == */
/* == documentation == */
'documentation': [
  ["m", "What should a docstring contain before anything else?", ["What the signature cannot say: units, limits, special cases, exceptions","The names and types of all parameters","The author and the date","The algorithm line by line"], 0, "Types stand in the annotations, history in Git."],
  ["m", "What does PEP 257 ask of the first line of a docstring?", ["The function name in capitals","A list of the parameters","A short sentence that stands alone, as a command and with a full stop","The version number"], 2, "“Return the price of a ride in cents.” Then a blank line."],
  ["m", "Where does Python keep the docstring of a function?", ["Only in the source file","In the attribute `__doc__`","In the module `inspect`","In a `.pyi` file"], 1, "`help()` and editors read it from there. With `python -OO` it is removed."],
  ["m", "Why should types not be repeated in the docstring?", ["Docstrings may not contain types","It makes the module slower","mypy would report an error","Two places will contradict each other one day, and only the annotation is checked"], 3, "Say what the type cannot say."],
  ["m", "How do Google, NumPy and Sphinx style differ?", ["Only in the notation of the sections; what counts is one style per project","Only one of them works with Python 3","Google style cannot describe exceptions","NumPy style is only for arrays"], 0, "A linter such as Ruff can check the chosen convention."],
  ["m", "What does `python -m doctest shop.py` print if all examples are right?", ["`OK`","A list of the examples","Nothing","The docstrings"], 2, "With `-v` it shows every example."],
  ["m", "How is an expected exception written in a doctest?", ["With `raises ValueError`","With the line `Traceback (most recent call last):` and the last line of the error","It cannot be tested","With `# error`"], 1, "The lines in between are ignored."],
  ["m", "What is doctest not suited for?", ["Showing a typical call","Keeping an example up to date","Showing an error message","Forty special cases of a function"], 3, "They belong into pytest. The docstring is for the reader."],
  ["m", "Why is wrong documentation worse than missing documentation?", ["The reader believes it and no longer looks into the code","It takes more disk space","Python raises an error","It cannot be deleted"], 0, "Missing text at least sends you to the source."],
  ["m", "Which measure best prevents documentation from getting old?", ["A yearly review","A separate wiki","Keep it in the repository, change it in the same pull request, run the examples in CI","More detailed texts"], 2, "Whatever is not noticed when forgotten will be forgotten."],
  ["m", "“How do I give a discount?” Which kind of page answers this?", ["Tutorial","How-to guide","Reference","Explanation"], 1, "Somebody who knows the basics wants to get a task done."],
  ["m", "What spoils a tutorial most?", ["That it is short","That it contains code","That it has steps","Explaining every option on the way"], 3, "The beginner loses the thread. Options belong into the reference."],
  ["m", "What belongs on the first screen of a README?", ["One sentence on what it does, a small example, the command to install it","The full changelog","The reference of all functions","The list of all authors"], 0, "A visitor has thirty seconds."],
  ["m", "What does Sphinx’s `autodoc` do?", ["It writes missing docstrings","It checks the spelling","It imports the modules and builds the reference from the docstrings","It translates Markdown"], 2, "So the reference is as good as the docstrings."],
  ["m", "What is `intersphinx` for?", ["Several languages","Links to the documentation of other projects, for example to `pathlib.Path`","A search on the page","PDF output"], 1, "The names are resolved with an index file of the other project."],
  ["m", "Which parts does an ADR have at least?", ["Author, reviewer, budget","Tutorial, reference","Class diagram and tests","Context, decision, consequences, and a status"], 3, "One page is enough. The consequences are often forgotten, although they are the most useful part."],
  ["m", "Which part of an ADR is most valuable years later?", ["The consequences and the reasons, including the price that was accepted","The date","The file name","The list of participants"], 0, "The code shows what was decided, but not why."],
  ["m", "A decision is reversed. What do you do with the old ADR?", ["Delete it","Correct its text","Set its status to “superseded by …” and write a new one","Move it to the changelog"], 2, "The folder is a diary, not a description of today."],
  ["m", "Which entry is good for a changelog?", ["`refactor pricing`","`price() now raises ValueError for negative minutes; before it returned 0`","`fix stuff`","`merge branch develop`"], 1, "It tells users whether they have to do something."],
  ["m", "Why must a library document its exceptions?", ["PEP 8 demands it","So that they are faster","Otherwise they cannot be caught","Neither the signature nor a type checker shows which ones may come"], 3, "In Python they are an invisible part of the interface."],
  ["o", `def f():
    "First."
    "Second."
print(f.__doc__)`, ["First.","Second.","First. Second.","None"], 0, "Only the first statement is the docstring. The second is a string without effect."],
  ["o", `def f():
    x = 1
    """Return one."""
    return x
print(f.__doc__)`, ["Return one.","1","None","SyntaxError"], 2, "It must be the first statement of the body."],
  ["o", `def f():
    f"""Return {1 + 1}."""
print(f.__doc__)`, ["Return 2.","None","Return {1 + 1}.","SyntaxError"], 1, "An f-string is an expression that is evaluated, not a docstring."],
  ["o", `import doctest
src = """
>>> 1 + 1
2
>>> "a"
"a"
"""
t = doctest.DocTestParser().get_doctest(src, {}, "t", None, 0)
r = doctest.DocTestRunner(verbose=False).run(t, out=lambda s: None)
print(r.attempted, r.failed)`, ["2 0","1 1","2 2","2 1"], 3, "The REPL prints `'a'` with single quotes, and the comparison is literal."],
  ["o", `import doctest
src = """
>>> int("x")
Traceback (most recent call last):
    anything
ValueError: ...
"""
def run(flags):
    t = doctest.DocTestParser().get_doctest(src, {}, "t", None, 0)
    return doctest.DocTestRunner(verbose=False, optionflags=flags).run(t, out=lambda s: None).failed
print(run(0), run(doctest.ELLIPSIS))`, ["1 0","0 0","1 1","0 1"], 0, "The middle of the traceback is ignored in any case, but `...` in the last line needs the flag."],
  ["o", `class Ride:
    """A ride."""
class LongRide(Ride):
    pass
import inspect
print(LongRide.__doc__, inspect.getdoc(LongRide))`, ["A ride. A ride.","None None","None A ride.","A ride. None"], 2, "`__doc__` is not inherited, but `inspect.getdoc` searches the base classes."],
  ["o", `import functools
def log(f):
    def inner(*a):
        return f(*a)
    return inner
@log
def price():
    "Return cents."
print(price.__name__, price.__doc__)`, ["price Return cents.","inner None","price None","inner Return cents."], 1, "Without `functools.wraps` the decorator loses name and docstring."],
  ["o", `class P:
    @property
    def total(self):
        "Sum in cents."
        return 5
print(P.total.__doc__, P().total)`, ["None 5","Sum in cents. None","AttributeError","Sum in cents. 5"], 3, "A property takes over the docstring of its getter."],
  ["o", `import inspect
def price(minutes: int, *, night: bool = False) -> int:
    "x"
print(inspect.signature(price))`, ["(minutes: int, *, night: bool = False) -> int","(minutes, night)","(minutes: int, night: bool = False)","price(minutes, *, night=False)"], 0, "That is what `help()` shows. The docstring need not repeat it."],
  ["o", `import ast
tree = ast.parse('"""Prices."""\\nx = 1\\ndef f(): pass')
print(ast.get_docstring(tree), ast.get_docstring(tree.body[2]))`, ["None None","Prices. pass","Prices. None","\"\"\"Prices.\"\"\" None"], 2, "A module has a docstring as well. Tools read it without importing."],
  ["o", `import inspect
doc = "Return it.\\n\\n        Details.\\n          More.\\n    "
print(inspect.cleandoc(doc).splitlines())`, ["['Return it.', '', '        Details.', '          More.']","['Return it.', '', 'Details.', '  More.']","['Return it.', 'Details.', 'More.']","['Return it.', '', 'Details.', 'More.']"], 1, "The common indentation goes, the difference stays. The compiler does this itself since 3.13."],
  ["o", `adrs = {7: "accepted", 12: "accepted", 31: "accepted"}
replaces = {31: 7}
for new, old in replaces.items():
    adrs[old] = f"superseded by {new:04}"
print(adrs[7], len(adrs))`, ["superseded by 31 3","superseded by 0031 2","accepted 3","superseded by 0031 3"], 3, "Nothing is deleted. The old record only gets a new status."],
  ["t", "What do you write into a docstring, and what do you leave out?", "The first line says in one sentence what the function does. Then comes what a caller could get wrong if they saw only name and types: units, limits, how special cases are treated, side effects, which exceptions may come. If useful, a short example that doctest runs. I leave out types, since the annotations have them, lists of parameters that only repeat the names, and descriptions of the inside. A small private helper with a clear name needs no docstring at all."],
  ["t", "Is good code self-documenting?", "For the what mostly yes: names, types and small functions say it better than comments, and they are checked by tools. For the why never: the code does not tell that a competitor was tested, that a limit comes from a contract or that a strange line works around a bug in a library. And it does not answer how to start the project or solve a usual task with it. So I put effort into names first, then into short texts for exactly those questions that code cannot answer."],
  ["t", "How do you keep documentation up to date?", "I keep it in the same repository as the code and change it in the same pull request, so that the review sees both. I write as little as possible, and prefer things that are checked: a name, a type, a test. Examples run in CI with doctest, the pages are built with warnings as errors, links are checked. And I let new colleagues work by the README without help, since they find the wrong places at once. Everything that nobody notices when it is forgotten will get old."],
  ["t", "Explain the four kinds of documentation in the Diátaxis framework.", "They follow the situation of the reader. A tutorial is for learning: a safe path with visible results, without options. A how-to guide is for doing: the steps for a concrete task, for somebody who knows the basics. The reference is for looking up: complete, dry, in the structure of the code, best generated from docstrings. An explanation is for understanding: background, alternatives, reasons. Pages fail when they mix these, for example a tutorial that lists all parameters or a reference that tells stories."],
  ["t", "What is an ADR, and when do you write one?", "An Architecture Decision Record is a numbered page in the repository about one decision: status, context with the forces at work, the decision in one or two sentences, and the consequences including the disadvantages. I write it at the moment of the decision if it is expensive to take back or was disputed: database, framework, communication between services. It is reviewed like code. If the decision changes later, the old record is marked as superseded and a new one explains why, so that the history stays readable."],
  ["t", "How do you use doctest sensibly, and what are its limits?", "I put one to three examples into the docstring that show a typical call and perhaps an error, and run them in CI with `pytest --doctest-modules`. So the examples stay true. The comparison is textual: quotes, spaces and the order must fit, so sets, times and memory addresses are unsuitable; ELLIPSIS helps with varying parts. It does not replace tests, because many cases in a docstring bury the text and the failure messages are poor. Special cases belong into pytest."],
  ["t", "Sphinx or a Markdown tool: how do you choose?", "Sphinx if the reference is large: autodoc builds it from docstrings, intersphinx links to other projects, and there is PDF output; Python’s own documentation uses it. With MyST one can write Markdown there too. A Markdown tool such as MkDocs is quicker to set up and pleasant for guides; docstrings come in through a plugin. Before starting I check whether the tool and its theme are still developed, since this changes. For a small internal project a folder with Markdown files in the repository is enough."],
  ["t", "What makes a good README for an internal service?", "It answers the questions of a new colleague and of somebody on call at night. What does the service do, and for whom? How do I start it on my computer and run the tests, with commands that can be copied? How is it configured, where does it run, how is it deployed? Who is responsible, where are logs and dashboards, what do I do in the most frequent failures? The rest are links, such as to the ADRs. I test it by letting a new person follow it without help."],
  ["t", "What is the difference between a changelog and the commit history?", "The commit history is for developers of the project and says what was done to the code. The changelog is for users and says what it means for them: added, changed, deprecated, removed, fixed, security. An entry such as “price() raises ValueError for negative minutes, before it returned 0” tells them whether to act; “refactor pricing” does not belong there. I write the line in the pull request of the change. Generating it from commit titles works only if they are written with this reader in mind."],
  ["t", "An AI tool writes docstrings for all functions. What do you think of it?", "It can only describe what it sees, so it mostly repeats the signature and the code in words. This text has to be read, checked and kept up to date, though it answers no question. What is missing is just what it cannot know: that a limit comes from a contract, why the obvious solution was rejected, which unit an old partner system sends. I use it for a first draft or for the wording, check every statement, delete what the signature says anyway, and add the reasons myself."],
  ["c", "Run the examples", "Write `check_examples(function)`: it runs the examples in the docstring of the function with `doctest` and returns `(attempted, failed)`; without a docstring `(0, 0)`. The function itself must be available in the examples by its name. Nothing may be printed.", `import doctest
def check_examples(function):
    test = doctest.DocTestParser().get_doctest(function.__doc__, {}, "x", None, 0)
    return tuple(doctest.DocTestRunner().run(test))`, `import io, contextlib
def double(x):
    """Return it twice.

    >>> double(2)
    4
    >>> double("a")
    'aa'
    """
    return x * 2
def wrong(x):
    """
    >>> wrong(1)
    2
    >>> wrong(2)
    2
    """
    return x
def bare(): pass
buf = io.StringIO()
with contextlib.redirect_stdout(buf):
    results = [check_examples(f) for f in (double, wrong, bare)]
assert results == [(2, 0), (2, 1), (0, 0)], results
assert buf.getvalue() == "", "print nothing"`, `import doctest
def check_examples(function):
    test = doctest.DocTestParser().get_doctest(
        function.__doc__ or "", {function.__name__: function}, function.__name__, None, 0)
    result = doctest.DocTestRunner(verbose=False).run(test, out=lambda text: None)
    return result.attempted, result.failed`],
  ["c", "Undocumented parameters", "Write `undocumented(source)`: it takes Python source and returns a sorted list of `\"function.parameter\"` for all public functions (name without leading underscore, also methods and async functions) with a docstring that does not mention the parameter as a whole word. `self` and `cls` do not count, keyword-only parameters do. Functions without a docstring are listed as `\"function\"`.", `import ast
def undocumented(source):
    out = []
    for n in ast.parse(source).body:
        if isinstance(n, ast.FunctionDef):
            for a in n.args.args:
                if a.arg not in (ast.get_docstring(n) or ""):
                    out.append(f"{n.name}.{a.arg}")
    return out`, `src = '''
def price(minutes, *, night):
    """Return the price for minutes."""
def _help(x): pass
def bare(x): pass
class Ride:
    def end(self, when, at):
        """End the ride; atlas is no parameter. See when."""
async def load(url):
    """Load the url."""
'''
assert undocumented(src) == ["bare", "end.at", "price.night"], undocumented(src)
assert undocumented("x = 1") == []`, `import ast, re
def undocumented(source):
    out = []
    for node in ast.walk(ast.parse(source)):
        if not isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)) or node.name.startswith("_"):
            continue
        doc = ast.get_docstring(node)
        if doc is None:
            out.append(node.name)
            continue
        args = node.args
        for a in args.posonlyargs + args.args + args.kwonlyargs:
            if a.arg not in ("self", "cls") and not re.search(rf"\\b{re.escape(a.arg)}\\b", doc):
                out.append(f"{node.name}.{a.arg}")
    return sorted(out)`],
  ["c", "The folder of decisions", "Write a class `Decisions`: `add(title, *, supersedes=None)` gives the next number (from 1), returns it, and if `supersedes` is a number, sets the status of the old record to `\"superseded by 0002\"` (four digits). An unknown number is a KeyError, a record that has already been superseded a ValueError, and in both cases nothing is added. `status(n)` returns `\"accepted\"` or the text above. `filename(n)` returns `\"0001-sqlite-in-the-shops.md\"` (lower case, everything except letters a–z and digits becomes one hyphen, none at the ends). `current()` lists the numbers with status accepted.", `class Decisions:
    def __init__(self):
        self.titles = []
    def add(self, title, *, supersedes=None):
        if supersedes:
            del self.titles[supersedes - 1]
        self.titles.append(title)
        return len(self.titles)
    def status(self, n):
        return "accepted"
    def filename(self, n):
        return f"{n}-{self.titles[n - 1]}.md"
    def current(self):
        return list(range(1, len(self.titles) + 1))`, `d = Decisions()
assert d.add("SQLite in the shops!") == 1 and d.add("One repository") == 2
assert d.filename(1) == "0001-sqlite-in-the-shops.md"
assert d.add("Postgres -- (central)", supersedes=1) == 3
assert d.status(1) == "superseded by 0003" and d.status(3) == "accepted"
assert d.current() == [2, 3] and d.filename(3) == "0003-postgres-central.md"
for n, error in ((9, KeyError), (1, ValueError), (0, KeyError)):
    try:
        d.add("x", supersedes=n)
    except error:
        continue
    raise AssertionError(f"supersedes={n} must raise {error.__name__}")
assert d.add("Next") == 4, "refused records use up no number"`, `import re
class Decisions:
    def __init__(self):
        self._titles, self._status = {}, {}

    def add(self, title, *, supersedes=None):
        number = len(self._titles) + 1
        if supersedes is not None:
            if self._status[supersedes] != "accepted":
                raise ValueError(f"{supersedes:04} is already {self._status[supersedes]}")
            self._status[supersedes] = f"superseded by {number:04}"
        self._titles[number], self._status[number] = title, "accepted"
        return number

    def status(self, n):
        return self._status[n]

    def filename(self, n):
        slug = re.sub(r"[^a-z0-9]+", "-", self._titles[n].lower()).strip("-")
        return f"{n:04}-{slug}.md"

    def current(self):
        return [n for n, s in self._status.items() if s == "accepted"]`],
],
/* == end documentation == */
/* == error-design == */
'error-design': [
  ["m", "Which reaction fits a bug such as an exchanged index?", ["Return None","Repeat the call","Let the exception fly, log the trace, repair the code","Show the user the traceback"], 2, "Nobody can handle it sensibly at run time. It must be loud."],
  ["m", "A payment service times out. Which kind of error is it?", ["Trouble outside: repeating or postponing may help","A bug in the shop","An expected case that the customer must correct","No error at all"], 0, "Neither the program nor the customer did anything wrong."],
  ["m", "What does “fail fast” mean?", ["The program should end quickly","Exceptions should be cheap","Tests should stop at the first failure","Report a wrong value where it enters, not where it does damage later"], 3, "The nearer the message to the cause, the shorter the search."],
  ["m", "Why should user input not be checked with `assert`?", ["assert cannot take a message","`python -O` removes assert statements","AssertionError cannot be caught","assert is slow"], 1, "assert is for assumptions about your own code. For input raise ValueError."],
  ["m", "When is returning `None` a good way to report failure?", ["When absence is ordinary and there is only one possible reason","When several things may have failed","When the caller must not notice","Always, exceptions are expensive"], 0, "For example `find_voucher(code) -> Voucher | None`."],
  ["m", "Why is −1 as “not found” dangerous in Python?", ["Negative numbers are slow","−1 is false","−1 is a valid index, so the program goes on with the last element","−1 cannot be compared with `is`"], 2, "A failure that looks like a value will be calculated with."],
  ["m", "`return False, \"no seat\"`. What goes wrong with `if book():`?", ["SyntaxError","The tuple is not empty and therefore true: failure counts as success","The text is printed","The condition is always false"], 1, "Raise an exception, or return a proper result type."],
  ["m", "What is the purpose of a base class such as `TicketError`?", ["It makes raising faster","It logs by itself","Python demands it","Callers can catch everything from the library without catching bugs"], 3, "`except TicketError` lets a TypeError from a mistake through."],
  ["m", "When does an error deserve a class of its own?", ["When a caller would react to it differently","For each message","When it occurs more than once","When it is a bug"], 0, "Three to seven classes are enough for most libraries."],
  ["m", "Why inherit from `Exception` and not from `BaseException`?", ["BaseException is private","Exception is faster","`except Exception` would not catch it, as with KeyboardInterrupt and SystemExit","BaseException takes no message"], 2, "BaseException is meant for things that should end the program."],
  ["m", "Why put facts into attributes of an exception?", ["To save memory","So that programs need not take the message text apart","Because `str(e)` is slow","Because messages are limited in length"], 1, "Then the text can be changed or translated without breaking anybody."],
  ["m", "An exception with `__init__(self, code, on)` calls `super().__init__(\"finished text\")`. What can break?", ["Nothing","str(e) is empty","It cannot be raised","Pickling between processes: it is rebuilt with `e.args`, one argument instead of two"], 3, "Pass all arguments to super and build the text in `__str__`."],
  ["m", "What does `from e` in `raise A(x) from e` do?", ["It stores e in `__cause__`, and the traceback shows it as the direct cause","It raises e again afterwards","It copies the message of e","It hides e"], 0, "`from None` hides the context instead."],
  ["m", "Why translate a KeyError into an exception of your own at the layer border?", ["KeyError has no message","KeyError may not leave a module","Callers would otherwise depend on how the data is stored inside","To hide the error"], 2, "Tomorrow the dict is a database, and `except KeyError` would no longer work."],
  ["m", "You only want to add “while importing row 7” to an exception. What is simplest?", ["A new exception class","`e.add_note(\"while importing row 7\")` and `raise`","`raise Exception(str(e) + …)`","`print` before `raise`"], 1, "Since 3.11. Type and trace stay as they are."],
  ["m", "Which message helps most?", ["`Invalid input`","`Error 17`","`seats is wrong`","`seats must be between 1 and 8, got 12`"], 3, "Expected, received, and so also the way out."],
  ["m", "Why `{code!r}` in a message?", ["Quotation marks make spaces and empty texts visible","It is translated automatically","It hides secrets","It is faster"], 0, "`'X7 '` with a space at the end would otherwise look right."],
  ["m", "What is wrong with logging an error at each level and raising it again?", ["raise does not work after logging","The trace gets lost","One error appears many times in the log","The log level is changed"], 2, "Handle it or pass it on. Log once, at the border."],
  ["m", "Which operation may be repeated without further thought after a timeout?", ["Transfer money","Read a price","Send a mail","Reserve a seat"], 1, "After a timeout you do not know whether it happened. Others need an idempotency key."],
  ["m", "A form has five wrong fields. What is best?", ["Report the first one","Report the last one","Replace wrong values by defaults","Collect all mistakes and report them together"], 3, "Then the user corrects them in one go."],
  ["o", `class AppError(Exception): pass
class Missing(AppError, LookupError): pass
try:
    raise Missing("x")
except KeyError:
    print("key")
except LookupError:
    print("lookup")
except AppError:
    print("app")`, ["key","lookup","app","lookup app"], 1, "The first fitting clause wins. Missing is a LookupError, but no KeyError."],
  ["o", `class E(Exception):
    def __init__(self, code):
        self.code = code
e = E("X7")
print(repr(str(e)), e.args)`, ["'X7' ('X7',)","'' ()","'X7' ()","'' ('X7',)"], 0, "`BaseException.__new__` already stores the arguments, also without `super().__init__`."],
  ["o", `try:
    try:
        {}["a"]
    except KeyError as e:
        raise ValueError("bad") from e
except ValueError as v:
    print(repr(v.__cause__), v.__suppress_context__)`, ["None False","KeyError('a') False","ValueError('bad') True","KeyError('a') True"], 3, "`from` sets `__cause__` and suppresses the automatic context in the output."],
  ["o", `try:
    try:
        1 / 0
    except ZeroDivisionError:
        raise ValueError("bad")
except ValueError as v:
    print(v.__cause__, type(v.__context__).__name__)`, ["ZeroDivisionError ZeroDivisionError","None NoneType","None ZeroDivisionError","division by zero ZeroDivisionError"], 2, "Without `from` there is no cause, but the context is kept automatically."],
  ["o", `e = ValueError("seats")
e.add_note("row 7")
print(e, e.__notes__)`, ["seats row 7 ['row 7']","seats ['row 7']","seats ('row 7',)","row 7 ['seats']"], 1, "Notes appear in the traceback, not in `str(e)`."],
  ["o", `def f():
    try:
        return int("x")
    except ValueError:
        return -1
seats = ["Ann", "Bob", "Cem"]
print(seats[f()])`, ["IndexError: list index out of range","Ann","ValueError","Cem"], 3, "−1 is a valid index. The failure looks like a value."],
  ["o", `def book():
    return False, "sold out"
print("ok" if book() else "failed")`, ["ok","failed","False","sold out"], 0, "A tuple with two entries is true."],
  ["o", `def f(xs):
    done = []
    for x in xs:
        try:
            done.append(10 // x)
        except ZeroDivisionError:
            continue
        finally:
            done.append("|")
    return done
print(f([5, 0]))`, ["[2, '|']","[2, '|', 0, '|']","[2, '|', '|']","ZeroDivisionError"], 2, "`finally` runs in every case, also before `continue`."],
  ["o", `try:
    raise ExceptionGroup("g", [ValueError(1), KeyError("a"), ValueError(2)])
except* ValueError as g:
    print(len(g.exceptions), end=" ")
except* KeyError as g:
    print(type(g).__name__)`, ["1 KeyError","2 ExceptionGroup","3 ExceptionGroup","2 KeyError"], 1, "Several `except*` clauses may run, and each gets a group."],
  ["o", `class E(Exception):
    def __init__(self, a, b):
        super().__init__(f"{a}/{b}")
e = E(1, 2)
try:
    E(*e.args)            # this is what pickle does
except TypeError as e:
    print("TypeError")
else:
    print("fine")`, ["TypeError","fine","E: 1/2","AttributeError"], 0, "It is rebuilt as `E(\"1/2\")`: one argument is missing."],
  ["o", `from dataclasses import dataclass
@dataclass
class Order:
    seats: int
    def __post_init__(self):
        if self.seats < 1:
            raise ValueError(f"at least 1, got {self.seats}")
o = Order(2)
o.seats = -5
print(o)`, ["ValueError: at least 1, got -5","Order(seats=2)","FrozenInstanceError","Order(seats=-5)"], 3, "`__post_init__` checks only at creation. Use `frozen=True` so that it stays valid."],
  ["o", `code = "X7 "
print(f"unknown {code}!", f"unknown {code!r}!")`, ["unknown X7! unknown 'X7'!","unknown X7 ! unknown X7 !","unknown X7 ! unknown 'X7 '!","unknown 'X7 '! unknown 'X7 '!"], 2, "With `!r` the space at the end can be seen."],
  ["t", "How do you classify errors, and why does it matter?", "I separate three kinds by who can do something about it. Bugs are wrong code: nobody can repair them at run time, so they fly to the border, are logged with the trace, and a programmer acts. Expected cases, such as an expired voucher, belong to the business: the caller gets a clear type and the user a clear answer. Trouble outside, such as a timeout, can be cured by time: repeat, use a substitute, postpone. If all three are caught the same way, bugs stay hidden and users get useless messages."],
  ["t", "Exception, None or result object: how do you choose?", "If a function cannot do what its name promises, it raises: that cannot be overlooked and travels to the place that can act. If absence is ordinary and has only one reason, None is fine, with a name like `find_…` and the type `X | None`, so that the checker demands the test. A result type `Ok | Err` suits places where failures are as normal as successes and are to be collected, such as the import of many rows. I never use values such as −1 or an empty string, since they are calculated with."],
  ["t", "Design the exceptions of a library for voucher codes.", "One base class `VoucherError(Exception)`, so callers can catch everything of mine without catching bugs. Below it only the cases with different reactions: `UnknownVoucher`, which also inherits from LookupError, `VoucherExpired` with the attributes code and date, `VoucherStoreUnavailable` for trouble with the storage. Foreign errors are translated with `raise … from e`. Texts are for people, attributes for programs. The classes are documented, since they belong to the public interface as much as the functions."],
  ["t", "What does `raise A from e` do, and when do you use `from None`?", "It sets `__cause__` of the new exception to e, and the traceback shows both with the sentence that the first was the direct cause of the second. So the caller gets an exception in my vocabulary, while the original evidence remains. Without `from` Python still keeps the context, but the text sounds as if the handler had failed. `from None` suppresses the display; I use it when the inner error is a pure implementation detail that would only confuse, for example a KeyError behind a clear “unknown option”."],
  ["t", "What makes a good error message?", "It says what was expected, what came instead and, if possible, what to do: “seats must be between 1 and 8, got 12”. The value is shown with `!r`, so that spaces and empty strings are visible. It names the thing, such as the file and line or the order number. It contains no secrets. For users there is a separate friendly text with a reference number, while the log gets the class, the trace and the context under the same number. “Invalid input” fails all of these points."],
  ["t", "Where should exceptions be caught in a program?", "Where somebody can do something about them. Most functions let them pass and use `with` or `finally` only for cleaning up. Expected cases are caught by the caller who has an answer. Trouble such as timeouts is handled where it is known whether a repetition is safe. At the outermost border, the web handler, the command line, the worker loop, stands one `except Exception` that logs with the trace and answers politely, so that one bad request does not end the process. Catching in the middle to calm things down hides bugs."],
  ["t", "When may an operation be repeated after an error?", "Only when the error is temporary, a timeout or “too busy”, never for bugs or expected cases, which fail again in the same way. And only if the repetition is harmless: reading always, writing if it is idempotent. After a timeout I do not know whether the payment happened, so I need an idempotency key by which the service recognises the second attempt. The pauses grow, get some randomness so that not all clients come back at the same moment, and there is an upper limit, after which the error is reported."],
  ["t", "Why is `except Exception: pass` so harmful? What do you write instead?", "It removes every trace: the expected case, the bug and the trouble all look like success. The program goes on with half-finished data, and the damage shows up later somewhere else. Instead I catch the narrow class that I expect and say what then holds. If it can really be ignored, `contextlib.suppress(FileNotFoundError)` shows the intention. At the border, where a broad `except` is needed, there is always a `log.exception` with the trace, and the result says that it failed."],
  ["t", "What is fail fast, and how do you do it in Python?", "Wrong values are refused where they enter. For objects I check in `__post_init__` of a frozen dataclass, so that no invalid object can exist and the code behind needs no checks. For the program I read and check all settings at the start and end with one message that names everything missing. For assumptions about my own code I use `assert`, knowing that `-O` removes it, so never for input. The gain is that the message appears near the cause and not three modules later."],
  ["t", "Compare exceptions in Python with error values in Go or Rust.", "In Go and Rust an error is part of the return type: you see in the signature that a call can fail, and the compiler or a habit makes you deal with it at once. The price is much handling code on every level. Python’s exceptions travel up by themselves, so the normal path stays readable, and ignoring one is loud. But the signature does not show them, therefore docstrings have to name them and tests have to cover them. A result type in Python makes sense locally, for collecting failures, not as a general style."],
  ["c", "An error with data", "Write `SeatError(Exception)` and below it `SeatTaken(seat, by)` with the attributes `seat` and `by`; `str(e)` is `\"seat 'A1' is taken by 'Ann'\"`. It must survive pickle with its attributes. `book(plan, seat, name)`: writes the name into the dict `plan`; a seat already taken raises SeatTaken and changes nothing; a seat that is not in the plan raises `UnknownSeat(SeatError, LookupError)` with the KeyError as its cause. Free seats have the value None.", `class SeatError(Exception):
    pass
class SeatTaken(SeatError):
    def __init__(self, seat, by):
        super().__init__(f"seat {seat!r} is taken by {by!r}")
class UnknownSeat(SeatError):
    pass
def book(plan, seat, name):
    plan[seat] = name`, `import pickle
plan = {"A1": None, "A2": "Ann"}
book(plan, "A1", "Bob")
assert plan == {"A1": "Bob", "A2": "Ann"}
try:
    book(plan, "A2", "Cem")
except SeatTaken as e:
    assert (e.seat, e.by, str(e)) == ("A2", "Ann", "seat 'A2' is taken by 'Ann'")
    c = SeatTaken.__reduce__(e)
    again = c[0](*c[1])
    assert (again.seat, again.by, str(again)) == ("A2", "Ann", str(e)), "must survive pickle"
else:
    raise AssertionError("A2 is taken")
assert plan["A2"] == "Ann"
try:
    book(plan, "Z9", "Cem")
except SeatError as e:
    assert isinstance(e, LookupError) and isinstance(e.__cause__, KeyError) and "Z9" in str(e)
else:
    raise AssertionError("unknown seat")
assert "Z9" not in plan`, `class SeatError(Exception):
    pass

class SeatTaken(SeatError):
    def __init__(self, seat, by):
        super().__init__(seat, by)
        self.seat, self.by = seat, by
    def __str__(self):
        return f"seat {self.seat!r} is taken by {self.by!r}"

class UnknownSeat(SeatError, LookupError):
    pass

def book(plan, seat, name):
    try:
        owner = plan[seat]
    except KeyError as e:
        raise UnknownSeat(f"no seat {seat!r}") from e
    if owner is not None:
        raise SeatTaken(seat, owner)
    plan[seat] = name`],
  ["c", "Repeat only what may help", "Write `retry(f, *, times, on, sleep)`: call `f()` up to `times` times. Only exceptions of the class (or tuple) `on` are repeated, all others fly at once. Before attempt 2, 3, 4 … call `sleep(1)`, `sleep(2)`, `sleep(4)` …, but not after the last failure. If the last attempt fails, its exception flies, with the note `\"after 3 attempts\"` (the number of attempts). `times < 1` is a ValueError.", `def retry(f, *, times, on, sleep):
    for i in range(times):
        try:
            return f()
        except Exception:
            sleep(1)`, `def failing(*errors):
    todo = list(errors)
    def f():
        if todo:
            raise todo.pop(0)
        return "ok"
    return f
naps = []
assert retry(failing(TimeoutError(), TimeoutError()), times=3, on=TimeoutError, sleep=naps.append) == "ok"
assert naps == [1, 2]
naps.clear()
try:
    retry(failing(*[TimeoutError("t") for _ in range(9)]), times=3, on=(TimeoutError, ConnectionError), sleep=naps.append)
except TimeoutError as e:
    assert e.__notes__ == ["after 3 attempts"] and naps == [1, 2], "no sleep after the last one"
else:
    raise AssertionError("must raise")
naps.clear()
try:
    retry(failing(KeyError("bug")), times=3, on=TimeoutError, sleep=naps.append)
except KeyError as e:
    assert naps == [] and not hasattr(e, "__notes__")
else:
    raise AssertionError("a bug is not repeated")
try:
    retry(failing(), times=0, on=OSError, sleep=naps.append)
except ValueError:
    pass
else:
    raise AssertionError("times < 1")`, `def retry(f, *, times, on, sleep):
    if times < 1:
        raise ValueError(f"times must be at least 1, got {times}")
    for attempt in range(1, times + 1):
        try:
            return f()
        except on as e:
            if attempt == times:
                e.add_note(f"after {times} attempts")
                raise
        sleep(2 ** (attempt - 1))`],
  ["c", "All mistakes at once", "Write `Invalid(Exception)` with the attribute `errors` (a list of pairs field, text) and `check(form)`: `name` must be a text that is not blank (`\"required\"`), `seats` an int, not a bool, (`\"must be a number\"`) from 1 to 8 (`\"must be 1 to 8, got 12\"`), `mail` contains an `@` (`\"no @\"`). Missing fields count as None. All mistakes are collected in the order name, seats, mail. If all is well, return a dict with exactly these three fields, the name stripped.", `class Invalid(Exception):
    pass
def check(form):
    if not form["name"]:
        raise Invalid("required")
    if form["seats"] > 8:
        raise Invalid("seats")
    return form`, `assert check({"name": " Ann ", "seats": 2, "mail": "a@b", "x": 1}) == {"name": "Ann", "seats": 2, "mail": "a@b"}
def errors(**form):
    try:
        check(form)
    except Invalid as e:
        return e.errors
    raise AssertionError(f"should be refused: {form}")
assert errors() == [("name", "required"), ("seats", "must be a number"), ("mail", "no @")]
assert errors(name="  ", seats=12, mail="ab") == [("name", "required"), ("seats", "must be 1 to 8, got 12"), ("mail", "no @")]
assert errors(name="A", seats=True, mail="a@b") == [("seats", "must be a number")]
assert errors(name="A", seats=0, mail=5) == [("seats", "must be 1 to 8, got 0"), ("mail", "no @")]
assert errors(name=3, seats=1, mail="a@b") == [("name", "required")]`, `class Invalid(Exception):
    def __init__(self, errors):
        super().__init__(errors)
        self.errors = errors

def check(form):
    name, seats, mail = form.get("name"), form.get("seats"), form.get("mail")
    errors = []
    if not isinstance(name, str) or not name.strip():
        errors.append(("name", "required"))
    if not isinstance(seats, int) or isinstance(seats, bool):
        errors.append(("seats", "must be a number"))
    elif not 1 <= seats <= 8:
        errors.append(("seats", f"must be 1 to 8, got {seats}"))
    if not isinstance(mail, str) or "@" not in mail:
        errors.append(("mail", "no @"))
    if errors:
        raise Invalid(errors)
    return {"name": name.strip(), "seats": seats, "mail": mail}`],
],
/* == end error-design == */
/* == refactoring-legacy == */
'refactoring-legacy': [
  ["m", "What is refactoring in the strict sense?", ["A change of the structure that keeps the observable behaviour","Any change that makes code shorter","Correcting mistakes in old code","A rewrite with modern syntax"], 0, "Corrections and new functions change behaviour. They belong into other commits."],
  ["m", "How does Michael Feathers define legacy code?", ["Code older than ten years","Code in an old language version","Code without tests","Code whose author has left"], 2, "Without a net nobody can say whether a change broke something."],
  ["m", "You write `assert fare(3.2) == -1` for old code. Why such a nonsense value?", ["To document a mistake","The failure shows the real value, which you then put into the test","Because negative values are allowed","So that the test is skipped"], 1, "That is how a characterisation test is born."],
  ["m", "What does a characterisation test say about correctness?", ["The code is right","The code is wrong","The code meets the specification","Nothing, it only records what happens today"], 3, "It tells you when something changes, not whether it was good."],
  ["m", "Which inputs belong into a golden master?", ["Typical ones and the edges: 0, limits, just beside them, negative, None","Only random ones","Only the ones that work","One is enough"], 0, "Special cases live at the edges."],
  ["m", "What does branch coverage tell you before a refactoring?", ["That the code is free of errors","Which branches your recorded inputs have never reached","How many tests are too many","Which code is slow"], 1, "There the net has a hole."],
  ["m", "You notice an obvious mistake during a refactoring. What is the right order?", ["Correct it at once and go on","Delete the test that shows it","Record it, ask about it, correct it in a commit of its own","Start again from zero"], 2, "Others may have built on it, and the change must be visible in the history."],
  ["m", "What is a seam?", ["A gap in the test coverage","The border between two commits","An interface that is deprecated","A place where behaviour can be exchanged without changing the code there"], 3, "For example a name that can be patched, or a parameter with a default."],
  ["m", "What speaks against keeping `mock.patch(\"fare.get_price\")` for ever?", ["The test knows the inside, module and name, and breaks when the code is restructured","It is slow","It works only with classes","It changes the production code"], 0, "It is a first foothold. A parameter is the lasting seam."],
  ["m", "What does “sprout” mean?", ["To delete unused code","To split a class","To write new logic as a separate, tested function and call it from the old code","To create a branch in Git"], 2, "The old block does not grow, and the new part is clean from the start."],
  ["m", "How does “wrap” work?", ["The code is put into a try block","The old function gets another name, and a new one with the old name calls it and adds something","All lines are wrapped at 79 characters","The old module becomes a package"], 1, "The callers notice nothing."],
  ["m", "The tests are red after a step. What do you do first?", ["Look for the mistake with the debugger","Adapt the tests","Go on, it will be fine","Go back to the last green state and take a smaller step"], 3, "The step was a minute of work. Searching often costs more."],
  ["m", "In which order do you take a long block apart?", ["Improve names, separate phases, then extract pure parts","Extract everything at once, then the names","First make classes, then tests","Begin with the new feature"], 0, "Names give understanding and hardly any risk."],
  ["m", "You extract five lines into a function. What becomes its parameters?", ["All variables of the old function","Only the global ones","What the lines read and what was created before them","What is used after them"], 2, "What they create and what is needed later becomes the result."],
  ["m", "What happens in the “expand” phase of a parallel change?", ["All callers are changed","The new form is added, and the old one still works","The old form is deleted","The tests are extended"], 1, "Migrate and contract follow."],
  ["m", "What is `stacklevel=2` in `warnings.warn` for?", ["The warning is shown twice","The warning becomes an error","Only every second warning is shown","The warning names the line of the caller"], 3, "There the change has to be made."],
  ["m", "What does the strangler pattern do?", ["It replaces an old system piece by piece behind a facade","It stops the old system on a fixed day","It limits the memory of a process","It copies the old code into a new language"], 0, "At the end the old part can be deleted."],
  ["m", "What is a shadow run?", ["A test without output","A run at night","Old and new code both calculate, the old result counts, and differences are logged","A rehearsal with invented data"], 2, "So you find the unwritten rules before customers do."],
  ["m", "Which reason speaks most for a complete rewrite?", ["The code is ugly","The platform it runs on is no longer supported","A new framework is popular","The author has left"], 1, "Even then the piecewise way should be examined first."],
  ["m", "How much should be refactored before a new feature?", ["The whole module","Nothing at all","As much as time allows","What is in the way of this change"], 3, "That can be explained and pays off at once."],
  ["o", `def old(n):
    if n > 10:
        return n * 2
    return n + 10
def new(n):
    return n * 2 if n >= 10 else n + 10
print([n for n in range(8, 13) if old(n) != new(n)])`, ["[10]","[]","[11]","[10, 11]"], 1, "At 10 both give 20. The comparison shows it, looking at the code does not."],
  ["o", `def fare(km):
    return round(5.5 + km * 2.1 - (1.8 if km >= 30 else 0), 2)
golden = {km: fare(km) for km in (0, 29, 30)}
print(golden[30] > golden[29], golden[0])`, ["False 0","False 5.5","True 5.5","True 0"], 2, "66.7 against 66.4: here the strange line does not yet make it cheaper."],
  ["o", `from unittest.mock import patch
import time
def stamp():
    return time.time()
with patch("time.time", return_value=5):
    print(stamp(), end=" ")
print(stamp() == 5)`, ["5 False","5 True","5.0 True","AttributeError"], 0, "The name is exchanged only inside the with block."],
  ["o", `import warnings
def old():
    warnings.warn("use new()", DeprecationWarning, stacklevel=2)
    return 1
with warnings.catch_warnings():
    warnings.simplefilter("error")
    try:
        print(old())
    except DeprecationWarning as e:
        print("stop:", e)`, ["1","stop: 1","use new() 1","stop: use new()"], 3, "As an error the warning finds the remaining callers."],
  ["o", `def _core(km):
    return km * 2
def fare(km, night=False):
    return _core(km) + (3 if night else 0)
print(fare(5), fare(5, night=True), _core(5))`, ["10 10 10","10 13 10","13 13 10","10 13 13"], 1, "Wrap: the new function has the old name and adds something."],
  ["o", `from itertools import product
cases = list(product([0, 1, 10], ["", "k"], [False, True]))
print(len(cases), cases[0], cases[-1])`, ["7 (0, '', False) (10, 'k', True)","12 (0, 0, 0) (10, 'k', True)","12 (0, '', False) (10, 'k', True)","12 (0, '', False) (1, 'k', True)"], 2, "3 × 2 × 2 combinations, the last position changes fastest."],
  ["o", `def price(x, now=lambda: 12):
    return x + (1 if now() >= 22 else 0)
print(price(5), price(5, now=lambda: 23), price(5, lambda: 22))`, ["5 6 6","5 6 5","6 6 6","TypeError"], 0, "The default keeps the old behaviour, the test passes its own clock."],
  ["o", `log = []
def old(n): return n // 2
def new(n): return round(n / 2)
def both(n):
    a, b = old(n), new(n)
    if a != b:
        log.append((n, a, b))
    return a
print([both(n) for n in (1, 2, 3, 5)], log)`, ["[0, 1, 2, 2] [(3, 1, 2)]","[0, 1, 1, 2] []","[0, 1, 1, 2] [(1, 0, 1), (3, 1, 2), (5, 2, 3)]","[0, 1, 1, 2] [(3, 1, 2)]"], 3, "round goes to the even number: 0.5 → 0, 1.5 → 2, 2.5 → 2. The shadow run finds it."],
  ["o", `class Bill:
    def today(self):
        return 31
    def text(self):
        return f"day {self.today()}"
class TestBill(Bill):
    def today(self):
        return 1
print(Bill().text(), TestBill().text())`, ["day 31 day 31","day 1 day 1","day 31 day 1","AttributeError"], 2, "An extracted method is a seam: a subclass for the test overwrites it."],
  ["o", `def total(xs):
    s = 0
    for x in xs:
        s += x
        if s > 10:
            s = 10
    return s
print(total([8, 5, -4]), min(sum([8, 5, -4]), 10))`, ["9 9","6 9","10 9","6 6"], 1, "“Simplified” is not the same: the limit is applied after every step."],
  ["o", `def f(a, b):
    return a or b
def g(a, b):
    return a if a is not None else b
cases = [(0, 1), (None, 1), (2, 1), ("", 1)]
print([c for c in cases if f(*c) != g(*c)])`, ["[(0, 1), ('', 1)]","[]","[(None, 1)]","[(0, 1), (None, 1), ('', 1)]"], 0, "0 and \"\" are false but not None. Such a step changes the behaviour."],
  ["o", `def rename(d):
    if "km" not in d and "dist" in d:
        d = {**d, "km": d["dist"]}
    return d["km"]
print(rename({"dist": 3}), rename({"km": 4, "dist": 9}))`, ["3 9","KeyError: 'km'","9 4","3 4"], 3, "Expand phase for data: both names are accepted, the new one wins."],
  ["t", "What is refactoring, and why should it be separated from other changes?", "Refactoring changes the structure of code while its observable behaviour stays the same: results, side effects, exceptions, often also formats that others read. If I fix a bug or add a feature in the same commit, nobody can tell whether a changed result is intended. Separate commits can be reviewed quickly, since the promise of one is “nothing changes”, and each can be undone alone. Kent Beck’s picture is two hats: I may change them often, but I never wear both at once."],
  ["t", "How do you write characterisation tests for a function nobody understands?", "I call it with an input and an expectation that is surely wrong, and read the real result from the failure; this goes into the test. For many inputs I make a table with typical values and the edges, run the old code over it and store the results as a golden master. Branch coverage shows which parts no input has reached. Hidden inputs such as clock or network are fixed by patching. I do not judge the results: strange ones are recorded with a comment and clarified later."],
  ["t", "What is a seam, and which ones does Python offer?", "A place where I can alter behaviour without editing the code at that place. Python looks names up at run time, so `unittest.mock.patch` can replace a function in a module without touching a line; that gives the first tests. More lasting is a parameter whose default is the old behaviour, such as `now=datetime.now`. Others are a method extracted so that a test subclass can override it, or a setting for the address of a service. I begin with patching and replace it by parameters."],
  ["t", "You find a bug while cleaning up. What do you do and why?", "I do not fix it in passing. I record the present result in a test with a remark, and ask somebody who knows the business, because others may rely on it: accounting may correct it by hand, or another program expects it. Then I fix it in a commit of its own, which also changes the expected value in the test. So the history shows when and why the behaviour changed. If I hid the fix in a refactoring, a later search for the cause would skip that commit."],
  ["t", "Explain sprout and wrap. When do you use them?", "Both add behaviour to code that I cannot bring under test in time. Sprout: the new logic becomes a function of its own with tests, and the old code calls it in one line. Wrap: the old function is renamed, and a new function with the old name calls it and does something before or after, in Python also as a decorator. The old block does not improve, but it stops growing, and the new part is clean. They are for real time pressure, not a substitute for later clean-up."],
  ["t", "How do you change a function signature that is used in many places?", "With a parallel change in three phases. Expand: I add the new function or parameter, and the old form calls the new one and issues a DeprecationWarning with `stacklevel=2`, or uses `warnings.deprecated` from 3.13. Migrate: the callers are moved one after the other in small commits; in the tests the warning is turned into an error so that I find them. Contract: when no one uses it any more, the old form is removed. At every moment the program works and can be released."],
  ["t", "Describe the strangler pattern with an example.", "The old billing of a taxi company is to be replaced. In front of it I put a facade through which all calls go, at first unchanged. Then I rebuild one whole slice, for example the airport rides, and let old and new calculate side by side: the old result counts, differences are logged. When there are none for some time, the facade sends this slice to the new code, with a switch to go back. Slice by slice the old system loses its work, and finally it is deleted. There is no big switch-over day."],
  ["t", "Why do complete rewrites often fail?", "The old code contains the corrections and special cases of many years, mostly written down nowhere else. The rewrite leaves them out and has to learn them again from angry customers. Meanwhile the old system keeps changing, so the target moves, and for months there is nothing to deliver and nothing to learn from. I would consider it if the platform is dead, the requirements are truly new, or the code is small. Otherwise I replace piece by piece, with comparison runs."],
  ["t", "How do you convince a manager of refactoring?", "Not with words like clean or debt, but with the next change. For example: “With one day of preparation the night surcharge takes two days, without it five, and the change after that is cheaper too.” I refactor what is in the way of the feature that was ordered, as part of its estimate, not as a project of its own. I can also show numbers from the history: which files cause most of the changes and bugs. And I say honestly which ugly code I would leave alone, because nobody touches it."],
  ["t", "What does working in small steps look like, and why is it faster?", "Rename, run the tests, commit. Extract five lines, run the tests, commit. Each step takes a minute or two, and I am always at most one step from a working state. If a test turns red I do not search but restore the last commit and take a smaller step. That is faster because I never face a broken state with forty open changes in which the error could be anywhere. It requires quick tests, so I first make sure that the relevant ones run in seconds."],
  ["c", "Golden master", "Write `record(f, cases)`: a dict from each case (a tuple of arguments) to `(\"ok\", result)` or, if f raises an Exception, `(\"error\", name of the class)`. And `compare(golden, g)`: a list of `(case, old, new)` for all differing cases, in the order of golden. `1` and `True` count as different results, and so do `1` and `1.0` (compare the type too).", `def record(f, cases):
    return {c: f(*c) for c in cases}

def compare(golden, g):
    return [(c, golden[c], g(*c)) for c in golden if golden[c] != g(*c)]`, `def old(a, b):
    return a // b
cases = [(4, 2), (1, 0), (7, 2)]
gold = record(old, cases)
assert gold == {(4, 2): ("ok", 2), (1, 0): ("error", "ZeroDivisionError"), (7, 2): ("ok", 3)}
assert compare(gold, old) == []
assert compare(gold, lambda a, b: a // b if b else 0) == [((1, 0), ("error", "ZeroDivisionError"), ("ok", 0))]
assert compare(gold, lambda a, b: a / b if a == 4 else a // b) == [((4, 2), ("ok", 2), ("ok", 2.0))], "2 and 2.0 differ in type"
assert compare(record(lambda x: 1, [(0,)]), lambda x: True) == [((0,), ("ok", 1), ("ok", True))]`, `def outcome(f, case):
    try:
        return "ok", f(*case)
    except Exception as e:
        return "error", type(e).__name__

def record(f, cases):
    return {c: outcome(f, c) for c in cases}

def compare(golden, g):
    found = []
    for case, old in golden.items():
        new = outcome(g, case)
        if new != old or type(new[1]) is not type(old[1]):
            found.append((case, old, new))
    return found`],
  ["c", "Take it apart, change nothing", "`old_bill` must stay as it is. Write `bill(rides, member)` with the same results for every input, but without its nesting: put the price of one ride into a function `ride_price(km)`. The strange parts are behaviour too.", `def old_bill(rides, member):
    t = 0
    for r in rides:
        if r is not None:
            if r > 0:
                t = t + 5 + r * 2
            else:
                t = t + 5
        if member:
            if t > 100:
                t = 100
    return t

def ride_price(km):
    return 5 + km * 2

def bill(rides, member):
    t = sum(ride_price(r) for r in rides if r)
    return min(t, 100) if member else t`, `from itertools import product
for n in range(4):
    for rides in product([None, 0, -2, 1, 30, 60], repeat=n):
        for m in (True, False):
            assert bill(list(rides), m) == old_bill(list(rides), m), (rides, m)
assert ride_price(1) == 7 and ride_price(0) == 5 and ride_price(-2) == 5`, `def old_bill(rides, member):
    t = 0
    for r in rides:
        if r is not None:
            if r > 0:
                t = t + 5 + r * 2
            else:
                t = t + 5
        if member:
            if t > 100:
                t = 100
    return t

def ride_price(km):
    return 5 + max(km, 0) * 2

def bill(rides, member):
    total = sum(ride_price(km) for km in rides if km is not None)
    return min(total, 100) if member else total`],
  ["c", "The strangler facade", "Write a class `Facade(old, new)`. Calling `facade(kind, x)`: if `kind` has been switched over, only `new(kind, x)` runs and counts. Otherwise `old(kind, x)` counts, and `new` is run for comparison: differences are appended to `facade.differences` as `(kind, x, old, new)`; if new raises an exception, the class name stands in place of the new result, and the caller notices nothing. `switch(kind)` switches over, but raises a RuntimeError if there are differences for this kind. `back(kind)` switches back.", `class Facade:
    def __init__(self, old, new):
        self.old, self.new, self.switched, self.differences = old, new, set(), []
    def __call__(self, kind, x):
        return self.new(kind, x)
    def switch(self, kind):
        self.switched.add(kind)
    def back(self, kind):
        self.switched.remove(kind)`, `calls = []
def old(k, x):
    calls.append("old")
    return x * 2
def new(k, x):
    calls.append("new")
    if k == "air" and x == 0:
        raise ZeroDivisionError
    return x * 2 + (k == "city" and x > 9)
f = Facade(old, new)
assert f("air", 3) == 6 and f("city", 10) == 20 and f.differences == [("city", 10, 20, 21)]
f.switch("air")
calls.clear()
assert f("air", 4) == 8 and calls == ["new"], "after the switch only new runs"
try:
    f.switch("city")
except RuntimeError:
    pass
else:
    raise AssertionError("city still has differences")
f.back("air")
f.back("air")
assert f("air", 0) == 0, "an error in new must not reach the caller"
assert f.differences[-1] == ("air", 0, 0, "ZeroDivisionError")`, `class Facade:
    def __init__(self, old, new):
        self.old, self.new, self.switched, self.differences = old, new, set(), []

    def __call__(self, kind, x):
        if kind in self.switched:
            return self.new(kind, x)
        result = self.old(kind, x)
        try:
            other = self.new(kind, x)
        except Exception as e:
            other = type(e).__name__
        if other != result:
            self.differences.append((kind, x, result, other))
        return result

    def switch(self, kind):
        if any(d[0] == kind for d in self.differences):
            raise RuntimeError(f"{kind} still has differences")
        self.switched.add(kind)

    def back(self, kind):
        self.switched.discard(kind)`],
],
/* == end refactoring-legacy == */
/* == code-review == */
'code-review': [
  ["m", "Which question should a reviewer answer first?", ["Does the change solve the right problem in a sensible way?","Are the names well chosen?","Is the code formatted according to PEP 8?","Could it be shorter?"], 0, "If the approach is wrong, all remarks on details are wasted."],
  ["m", "What should no person have to comment on?", ["Missing edge cases","A gap between checking and saving","Layout, import order and unused variables","An unclear description"], 2, "Formatter and linter do that before the review begins."],
  ["m", "What is the standard for approving a change, according to Google’s guide?", ["It is perfect","It definitely improves the health of the code, even if it is not perfect","The reviewer would have written it the same way","It has no more than 100 lines"], 1, "Waiting for perfection stops progress."],
  ["m", "Why do you read the tests early in a review?", ["They are the shortest files","They contain most mistakes","CI does not run them","They show what the author expects, and which cases are missing"], 3, "Then you read the heart of the change with these cases in mind."],
  ["m", "What is hardest to see in a diff?", ["What is missing: a case, a test, a place that should have been changed too","Renamed variables","New files","Deleted lines"], 0, "So search the project for other uses."],
  ["m", "Which comment helps the author most?", ["“This is wrong.”","“I would do that differently.”","“If the list is empty, `max` raises here. Could we return None?”","“Have you thought about this?”"], 2, "Observation, consequence, proposal."],
  ["m", "What does the prefix `nit:` mean?", ["The change may not be merged","A trifle; the author may ignore it","A question that must be answered","A security problem"], 1, "So nobody has to guess the weight."],
  ["m", "What is the best way to get good reviews as an author?", ["Ask as many reviewers as possible","Send it on Friday","Write long comments in the code","Keep pull requests small, with one purpose"], 3, "Attention falls sharply after a few hundred lines."],
  ["m", "You send clean-up and a new feature. How?", ["As two separate pull requests, or at least commits","As one, to save time","Only the feature, without telling of the clean-up","The clean-up without review"], 0, "In a mixture the reviewer cannot tell what is meant to change behaviour."],
  ["m", "What belongs into the description of a pull request?", ["A list of all changed lines","The names of the reviewers","Why, what, how it was checked, and where you are unsure","Only the ticket number"], 2, "“Please look at the lock” directs the attention."],
  ["m", "`checks = [lambda r: r[f] for f in fields]`. What do you say in the review?", ["Nothing, it is fine","All lambdas look at the last field, since they share the variable f","Lambdas may not stand in lists","f should be called field"], 1, "Late binding. Fix it with `lambda r, f=f: r[f]`."],
  ["m", "A function reads the free seats, checks, and then saves. Which question matters most?", ["Is the list sorted?","Could the function be shorter?","Are there type annotations?","What if two requests do this at the same moment?"], 3, "Both can pass the check. A unique constraint in the database decides safely."],
  ["m", "You write the same comment for the third time. What is sensible?", ["Turn it into a linter rule, a test or a line in the team guide","Block the pull request","Write it in capitals","Stop writing it"], 0, "People should not repeat what a machine can check."],
  ["m", "Both solutions are fine, the reviewer prefers another one. Who decides?", ["The reviewer","The manager","The author","The first who approves"], 2, "A no needs a reason: facts or a rule of the team."],
  ["m", "After two rounds of written comments there is no agreement. What now?", ["A third round","Talk briefly and write the result into the pull request","Merge without approval","Close the pull request"], 1, "Ten minutes of talking save days, and the result stays readable."],
  ["m", "The author explains an unclear line in the reply to the comment. What is missing?", ["A thank you","An emoji","A second reviewer","The explanation in the code, by a better name or a comment there"], 3, "The next reader does not see the review."],
  ["m", "Why are two reviewers not automatically better than one?", ["Each relies on the other","They cannot see each other’s comments","Git allows only one approval","It is forbidden for small changes"], 0, "For risky places name one responsible person, for example with CODEOWNERS."],
  ["m", "Which reaction time is a good rule for a review?", ["One hour, whatever you are doing","A week","A first reaction within one working day","At the end of the sprint"], 2, "Waiting changes get conflicts, and the author loses the context."],
  ["m", "How do you review code that an AI tool has written?", ["Not at all, it is tested","Like any other, and whoever submits it must be able to explain it","Only the formatting","Only by another AI tool"], 1, "It looks convincing, which makes mistakes harder to see."],
  ["m", "A bug is found in the review. What makes the finding twice as valuable?", ["Naming who made it","A long discussion","A ticket for later","A test that fails without the correction"], 3, "Then the mistake cannot come back unnoticed."],
  ["o", `fs = [lambda: n for n in range(3)]
gs = [lambda n=n: n for n in range(3)]
print([f() for f in fs], [g() for g in gs])`, ["[2, 2, 2] [0, 1, 2]","[0, 1, 2] [0, 1, 2]","[2, 2, 2] [2, 2, 2]","[0, 1, 2] [2, 2, 2]"], 0, "Without the default all lambdas share n, which is 2 at the end."],
  ["o", `xs = [1, 2, 2, 3]
for x in xs:
    if x == 2:
        xs.remove(x)
print(xs)`, ["[1, 3]","[1, 2, 2, 3]","[1, 2, 3]","RuntimeError"], 2, "After the removal the next element moves up and is skipped."],
  ["o", `d = {"a": 1, "b": 0}
try:
    for k in d:
        if not d[k]:
            del d[k]
except RuntimeError:
    print("RuntimeError", end=" ")
print(d)`, ["{'a': 1}","RuntimeError {'a': 1}","RuntimeError {'a': 1, 'b': 0}","{'a': 1, 'b': 0}"], 1, "The deletion itself works. The loop notices the changed size at its next step and raises."],
  ["o", `rows = (x for x in [1, 2, 3])
print(max(rows), list(rows))`, ["3 [1, 2, 3]","3 [3]","1 [2, 3]","3 []"], 3, "The generator is used up after `max`."],
  ["o", `def total(price, discount=None):
    return price - (discount or 5)
print(total(100), total(100, 10), total(100, 0))`, ["95 90 95","95 90 100","100 90 100","95 90 0"], 0, "0 is false, so the agreed 0 becomes the standard discount."],
  ["o", `from datetime import datetime, timezone
a = datetime(2026, 1, 1)
b = datetime(2026, 1, 1, tzinfo=timezone.utc)
try:
    print(a == b, a < b)
except TypeError:
    print("TypeError")`, ["False False","TypeError","True False","False True"], 1, "Comparing for equality gives False, but `<` between naive and aware raises, before print runs."],
  ["o", `print(0.1 * 3 == 0.3, round(0.5), round(1.5), int(0.29 * 100))`, ["True 1 2 29","False 1 2 29","False 0 2 28","False 0 1 28"], 2, "Reasons to use cents as int, or Decimal, for money."],
  ["o", `def tag(items, prefix="x"):
    for i, item in enumerate(items):
        items[i] = prefix + item
    return items
a = ["1", "2"]
b = tag(a)
print(a is b, a)`, ["False ['1', '2']","False ['x1', 'x2']","True ['1', '2']","True ['x1', 'x2']"], 3, "The function changes the list of the caller. In the review ask whether that is intended."],
  ["o", `import asyncio
async def save():
    return "saved"
r = save()
print(type(r).__name__)
r.close()`, ["coroutine","str","Task","saved"], 0, "A forgotten `await`: nothing has been saved, there is only a coroutine object."],
  ["o", `x = "SELECT * FROM t WHERE name = '{}'"
name = "a' OR '1'='1"
print(x.format(name).count("'"), "OR" in x.format(name))`, ["2 True","6 True","4 False","6 False"], 1, "The value has become part of the command. Use parameters instead."],
  ["o", `def f(n):
    check = (n > 0, "n must be positive")
    assert check
    return n
print(f(-1))`, ["AssertionError: n must be positive","AssertionError","-1","SyntaxError"], 2, "A tuple with two entries is always true, so this assert can never fail. No brackets around the pair."],
  ["o", `tests = {"a": 1}
def check(result):
    try:
        assert result == 2
    except Exception:
        return "passed"
    return "ok"
print(check(1), check(2))`, ["AssertionError","ok ok","passed passed","passed ok"], 3, "AssertionError is an Exception. This test can never fail, a point for every review."],
  ["t", "What is the purpose of code review?", "It finds mistakes, above all in the thinking: forgotten cases, wrong assumptions. It keeps the code understandable, since the reviewer is the first reader without the author’s knowledge. It spreads knowledge, so that at least two people know each place, and it protects the structure. Studies show that finding bugs is only part of the gain. It is not an examination of the author and not a replacement for tests. The standard is whether the code base is better with the change than without it."],
  ["t", "In which order do you review a pull request, and why?", "From the expensive to the cheap questions. First the description and the approach: is the right problem solved? If not, I say so at once. Then the tests, since they show the expectations and the missing cases. Then the heart of the change, slowly, with the cases none, one, many, twice, at the same time, and failures from outside. Then the rest: structure, names, wiring. Style last or not at all, because tools do it. So even a short review has dealt with the most important points."],
  ["t", "What do you look for especially in Python code?", "Mutable defaults, late binding of loop variables in lambdas, `if x:` where 0 or an empty string is allowed, broad `except` that hides bugs, collections changed during iteration, generators used twice, arguments that are changed although they belong to the caller. Then money as float, datetimes without a zone, SQL built by f-strings, queries inside loops, and in asyncio missing `await` or blocking calls. A linter finds some of these; the meaning, for example whether 0 is allowed, only a person can judge."],
  ["t", "How do you write review comments that are accepted?", "I describe the observation in the code, its consequence and, if I have one, a proposal: “If two requests come at once, both pass this check, and the second overwrites the first; could a unique constraint decide?” I speak about the code, not the person, and ask honest questions where I do not know something. I mark the weight, blocking, question, nit, so that the author does not have to guess, and I also say what I find good. For many remarks of the same kind one comment is enough."],
  ["t", "What does a good author do before asking for a review?", "They keep the change small, with one purpose, and separate clean-up from new behaviour. Tools and tests are green. The description says why, what, how it was checked, and where they are unsure, which directs the attention. They have read their own diff from top to bottom and removed forgotten prints. Moved or generated code has its own commit so that it can be skipped. This saves at least one round, and small changes get much more careful reviews than large ones."],
  ["t", "A pull request has 1,500 lines. What do you do?", "I do not pretend that I can review it. I ask the author for the idea, perhaps in a ten-minute talk, and check first whether the approach is right. Then I propose a cut: preparation without a change of behaviour, the core, the connections, each mergeable alone, if necessary behind a switch. If it really cannot be split, for example a mechanical renaming, I ask for separate commits and review the interesting one carefully. Above all I would talk about how the next feature can be sliced earlier."],
  ["t", "How do you find mistakes that are not in the diff?", "The diff shows only changed lines, so I ask who else depends on them. I search the project for the changed name, the status or the field in the database. I go through a list: the empty case, very many, twice, at the same time, timeouts, wrong answers, old and new version running side by side during deployment, the way back. I look at whether there is a test that could fail, and how we would notice a failure in operation. Often a missing place or a missing time limit shows up."],
  ["t", "How do you handle disagreement in a review?", "I find out what kind it is. Facts can be measured, for example the speed. Rules of the team decide questions of convention. If both solutions are fine, the author decides, and I approve with a remark. A no needs a reason with a consequence. After two rounds in writing I suggest a short talk and write the result into the pull request. If it is about the architecture, it goes into a decision record, and this review does not wait for it. As the author I first assume that my code was unclear."],
  ["t", "What belongs to tools, and what to people?", "Tools: layout, import order, unused names, known traps such as mutable defaults, types, and all cases for which there are tests. They run before the commit and in CI, so a reviewer sees only green changes. People: is it the right problem, does the approach fit, what is missing, what happens at the same time or when a service fails, will the next person understand it? If a comment repeats itself, I turn it into a rule. But a tool with many false alarms trains people to ignore it."],
  ["t", "A colleague always approves within a minute with “LGTM”. What do you do?", "I do not accuse, I change the conditions. I send smaller changes and ask for something specific: “Please check the lock in reserve(), I am unsure about two parallel requests.” I ask a question in person now and then, and show with my own reviews what helps. If it is a pattern of the team, I raise it there: perhaps there is no time planned for reviews, or nobody knows what is expected. For risky parts a responsible reviewer can be named. The aim is that approval means something again."],
  ["c", "A linter rule", "Turn a repeated comment into a rule: `mutable_defaults(source)` returns a sorted list of `(line of the default, function name, parameter)` for each default that is a list, dict or set display, a comprehension of these, or a call to `list`, `dict` or `set`. Also for keyword-only parameters, methods and async functions. For lambdas the name is `\"<lambda>\"`.", `import ast
def mutable_defaults(source):
    out = []
    for n in ast.walk(ast.parse(source)):
        if isinstance(n, ast.FunctionDef):
            for a, d in zip(n.args.args, n.args.defaults):
                if isinstance(d, ast.List):
                    out.append((d.lineno, n.name, a.arg))
    return out`, `src = '''def a(x, y=[], *, z={}, ok=None):
    pass
class C:
    async def b(self, s=set(), t=(), u=frozenset()):
        return lambda q=[i for i in t]: q
def c(p, q=1, r=dict(a=1)): pass
'''
assert mutable_defaults(src) == [(1, "a", "y"), (1, "a", "z"), (4, "b", "s"), (5, "<lambda>", "q"), (6, "c", "r")], mutable_defaults(src)
assert mutable_defaults("def f(a, b='[]'): pass") == []`, `import ast
BAD = (ast.List, ast.Dict, ast.Set, ast.ListComp, ast.DictComp, ast.SetComp)

def is_mutable(d):
    return isinstance(d, BAD) or (
        isinstance(d, ast.Call) and isinstance(d.func, ast.Name) and d.func.id in ("list", "dict", "set"))

def mutable_defaults(source):
    out = []
    for node in ast.walk(ast.parse(source)):
        if not isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.Lambda)):
            continue
        a, name = node.args, getattr(node, "name", "<lambda>")
        positional = a.posonlyargs + a.args
        pairs = list(zip(positional[len(positional) - len(a.defaults):], a.defaults)) + list(zip(a.kwonlyargs, a.kw_defaults))
        out += [(d.lineno, name, p.arg) for p, d in pairs if d is not None and is_mutable(d)]
    return sorted(out)`],
  ["c", "Three findings", "The starter passes at first sight, but a review found three mistakes: a changed argument, a discount of 0 that is ignored, and a generator that is used twice. Repair `invoice(lines, discount=None)`: `lines` is any iterable of `(name, cents)`; the result is a dict with `count`, `total` (integer cents after the discount in percent, rounded down) and `names` (sorted). Without a discount 5 percent apply. The input stays unchanged.", `def invoice(lines, discount=None):
    if isinstance(lines, list):
        lines.sort()
    total = sum(c for _, c in lines)
    names = [n for n, _ in lines]
    return {"count": len(names), "total": total * (100 - (discount or 5)) // 100, "names": names}`, `mine = [("cup", 200), ("bag", 99)]
assert invoice(mine, 10) == {"count": 2, "total": 269, "names": ["bag", "cup"]}
assert mine == [("cup", 200), ("bag", 99)], "do not change the argument"
assert invoice(mine, 0)["total"] == 299, "0 percent is a value"
assert invoice(mine)["total"] == 284
assert invoice(iter(mine), 0) == {"count": 2, "total": 299, "names": ["bag", "cup"]}, "a generator can be read only once"
assert invoice([]) == {"count": 0, "total": 0, "names": []}`, `def invoice(lines, discount=None):
    if discount is None:
        discount = 5
    lines = list(lines)
    total = sum(cents for _, cents in lines)
    return {"count": len(lines), "total": total * (100 - discount) // 100, "names": sorted(name for name, _ in lines)}`],
  ["c", "Sort the comments", "A review tool gets comments as texts such as `\"nit: rename n\"` or `\"Blocking : two at once\"`. Write `summary(comments)`: the part before the first colon is the weight, if it is (without spaces, in any case) one of blocking, suggestion, question, nit, praise; otherwise the whole text is a question. Result: a dict with `merge` (True if nothing blocks) and `comments`, a list of `(weight, text)` sorted by weight in the order given above, with the original order inside each weight.", `ORDER = ["blocking", "suggestion", "question", "nit", "praise"]
def summary(comments):
    out = []
    for c in comments:
        weight, text = c.split(":")
        out.append((weight, text.strip()))
    return {"merge": "blocking" not in out, "comments": sorted(out)}`, `r = summary(["nit: rename n", "Blocking : two at once: seat 7", "Why 31.5?", "praise: nice test", "see http://x", "nit: a typo", "question: empty list?"])
assert r["merge"] is False
assert r["comments"] == [("blocking", "two at once: seat 7"), ("question", "Why 31.5?"), ("question", "see http://x"),
    ("question", "empty list?"), ("nit", "rename n"), ("nit", "a typo"), ("praise", "nice test")], r["comments"]
assert summary([]) == {"merge": True, "comments": []}
assert summary(["nit: blocking"])["merge"] is True`, `ORDER = ["blocking", "suggestion", "question", "nit", "praise"]

def parse(comment):
    head, colon, rest = comment.partition(":")
    weight = head.strip().lower()
    if colon and weight in ORDER:
        return weight, rest.strip()
    return "question", comment.strip()

def summary(comments):
    parsed = sorted(map(parse, comments), key=lambda c: ORDER.index(c[0]))
    return {"merge": all(weight != "blocking" for weight, _ in parsed), "comments": parsed}`],
],
/* == end code-review == */
};
