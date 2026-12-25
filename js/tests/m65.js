export default {
/* == interview-core-python == */
'interview-core-python': [
  ["m", "How does Python pass arguments?", ["By value: the function gets a copy","By reference: assigning in the function changes the name of the caller","The parameter becomes a new name for the same object","It depends on the type of the argument"], 2, "Changes of the object are seen outside, a new assignment is not. That is the same for ints and lists."],
  ["m", "Which comparison belongs to `is`?", ["Two strings from a file","A value with `None`","Two prices","The length of a list with 0"], 1, "There is only one None. For contents use `==`."],
  ["m", "What does `del x` do?", ["It removes the name x","It frees the object at once in any case","It sets x to None","It calls the garbage collector"], 0, "The object goes when nothing refers to it any more. Another name keeps it alive."],
  ["m", "Why is `s += part` in a long loop doubtful?", ["`+=` is not allowed for strings","It changes the string of the caller","It needs a lock","Strings are immutable, so in principle each step copies everything so far"], 3, "CPython often avoids the copy, but one should not count on it. `join` is always linear."],
  ["m", "Which of these can be a key in a dict?", ["`[1, 2]`","`(1, \"a\")`","`(1, [2])`","`{1, 2}`"], 1, "A tuple is hashable only if all its elements are. The third one contains a list."],
  ["m", "You define `__eq__` in a class but not `__hash__`. What follows?", ["The hash is made from all fields","Nothing changes","Objects of the class are no longer hashable","`==` compares by identity"], 2, "Python sets `__hash__` to None, since the old hash by identity would no longer fit."],
  ["m", "When are the default values of a function calculated?", ["At each call","At the first call","On import of `functools`","Once, when the `def` statement is executed"], 3, "They then lie in `__defaults__`, and a list there is shared by all calls."],
  ["m", "Why does a function raise UnboundLocalError although a global `x` exists?", ["There is an assignment to `x` somewhere in the function, so it is local everywhere in it","Globals can never be read in functions","The global was deleted","Because `x` is a mutable object"], 0, "That is decided at compile time. The assignment may even stand behind the reading."],
  ["m", "What does a closure store?", ["The values at the time of its creation","The variables of the surrounding function, which are read when it is called","A copy of all globals","Only its default values"], 1, "That is why all lambdas of a loop see the last value."],
  ["m", "`@a` stands above `@b` above `def f`. What is f afterwards?", ["`b(a(f))`","`a(f) + b(f)`","`a(b(f))`","Two functions with one name"], 2, "Applied from the bottom up. When f is called, the code of a runs first."],
  ["m", "When does the code before the first `yield` run?", ["When the module is imported","When the function is called","When the generator is created","At the first `next()`"], 3, "Calling only creates the generator. So an error in it appears late as well."],
  ["m", "What is an iterator, but not every iterable?", ["It has `__next__` and is used up after one pass","It has a length","It can be indexed","It is always a list"], 0, "A list is iterable and gives a new iterator with each `iter()`."],
  ["m", "`else` of a `try` statement runs …", ["after each except block","if the try block ended without an exception","always","only together with finally"], 1, "Put there what should run only in the good case but whose errors should not be caught."],
  ["m", "What happens with `return` in a `finally` block while an exception is running?", ["A second exception is raised","The return is ignored","The exception is swallowed","The program ends"], 2, "That is why there is a SyntaxWarning since 3.14."],
  ["m", "How does a context manager swallow an exception?", ["By calling `sys.exc_clear()`","By a `pass` in `__enter__`","It is not possible","`__exit__` returns a true value"], 3, "`contextlib.suppress` works like that. Without a return value the error goes on."],
  ["m", "A module is imported by three others. How often does its body run?", ["Once","Three times","Never, only the bytecode is read","Twice: compiling and running"], 0, "After the first time it lies in `sys.modules`."],
  ["m", "What does the type hint `x: int | None` say?", ["x may be left out in the call","None is an allowed value for x","x is None by default","Python checks x at the call"], 1, "For leaving it out a default is needed: `x: int | None = None`."],
  ["m", "`case STATUS_OK:` in a match statement. What is the trap?", ["Constants are not allowed in Python","It is compared with `is`","A plain name matches everything and is bound anew","It works only with strings"], 2, "Write `case Status.OK:` with a dot, or a literal."],
  ["m", "Which statement about threads is right for 3.14 and later?", ["The GIL was removed from all builds","Threads were never able to run at the same time","asyncio uses all cores","There is an officially supported free-threaded build beside the normal one"], 3, "The normal build still has the GIL. One has to install the other one on purpose."],
  ["m", "You do not know the answer in a rapid-fire round. What is best?", ["Change the topic","Say what you know about it and how you would check it","Say the most probable answer with confidence","Say nothing for a long time"], 1, "Three lines in the REPL as a plan show a way of working. A guess said firmly costs trust."],
  ["o", `def f(x):
    x.append(1)
    x = x + [2]
    x.append(3)
a = [0]
f(a)
print(a)`, ["[0]","[0, 1]","[0, 1, 2, 3]","[0, 1, 3]"], 1, "`x + [2]` makes a new list. From then on x is another object."],
  ["o", `a = [1, 2]
b = a
a += [3]
c = a
a = a + [4]
print(b, c, a)`, ["[1, 2] [1, 2, 3] [1, 2, 3, 4]","[1, 2, 3, 4] [1, 2, 3, 4] [1, 2, 3, 4]","[1, 2] [1, 2] [1, 2, 3, 4]","[1, 2, 3] [1, 2, 3] [1, 2, 3, 4]"], 3, "`+=` changes the list in place, `a = a + …` makes a new one."],
  ["o", `t = ([1], 2)
try:
    t[0] += [3]
except TypeError:
    print("TypeError", t)`, ["TypeError ([1, 3], 2)","TypeError ([1], 2)","TypeError ([3], 2)","nothing is printed"], 0, "First the list is extended in place, then storing it back into the tuple fails. Both happen."],
  ["o", `print(round(0.5), round(1.5), round(2.5), -7 // 2, int(-3.5))`, ["1 2 3 -4 -3","0 2 2 -3 -4","0 2 2 -4 -3","0 1 2 -4 -4"], 2, "Ties go to the even number, `//` rounds down, `int` cuts off towards zero."],
  ["o", `d = {1: "a", True: "b", 1.0: "c"}
print(d, len({0, False, 0.0}))`, ["{1: 'a', True: 'b', 1.0: 'c'} 3","{1: 'c'} 1","{1.0: 'c'} 1","{True: 'b'} 1"], 1, "All are equal with the same hash. The first key stays, the last value wins."],
  ["o", `def add(x, to=[]):
    to.append(x)
    return to
a = add(1)
b = add(2)
c = add(3, [])
print(a, b, c, a is b)`, ["[1] [2] [3] False","[1] [1, 2] [3] False","[1, 2] [1, 2] [1, 2, 3] True","[1, 2] [1, 2] [3] True"], 3, "a and b are the same default list."],
  ["o", `x = 1
def f():
    try:
        print(x)
        x = 2
    except UnboundLocalError as e:
        print(type(e).__name__)
f()`, ["UnboundLocalError","1","2","NameError"], 0, "The assignment makes x local in the whole function, also in the line before."],
  ["o", `def deco(tag):
    print("make", tag, end=" ")
    def wrap(f):
        print("wrap", tag, end=" ")
        return f
    return wrap
@deco("a")
@deco("b")
def f():
    pass
print("done")`, ["make a wrap a make b wrap b done","make b make a wrap b wrap a done","make a make b wrap b wrap a done","done"], 2, "The expressions after @ are evaluated from the top, the decorators applied from the bottom."],
  ["o", `def gen():
    print("start", end=" ")
    yield 1
    print("end", end=" ")
g = gen()
print("made", end=" ")
print(next(g), end=" ")
print(list(g))`, ["start made 1 end []","made start 1 end []","made start 1 end [1]","made 1 start end []"], 1, "Nothing runs at the call. list() runs the rest and finds no more value."],
  ["o", `def f():
    try:
        return "try"
    finally:
        print("finally", end=" ")
def g():
    for i in range(3):
        try:
            continue
        finally:
            print(i, end=" ")
print(f(), end=" ")
g()`, ["try finally 0 1 2","finally 0 1 2 try","finally try 2","finally try 0 1 2"], 3, "finally runs before the function really returns, and with each `continue` too."],
  ["o", `class M:
    def __enter__(self):
        return "value"
    def __exit__(self, t, e, tb):
        print("exit", t.__name__ if t else None, end=" ")
        return t is KeyError
with M() as m:
    print(m, end=" ")
    raise KeyError("x")
print("after")`, ["value exit KeyError after","value exit KeyError KeyError: 'x'","value after exit None","M exit KeyError after"], 0, "`as` binds the result of `__enter__`. Because `__exit__` returns True, the program goes on."],
  ["o", `fs = []
for i in range(3):
    fs.append(lambda: i)
gs = [lambda i=i: i for i in range(3)]
i = 10
print([f() for f in fs], [g() for g in gs])`, ["[0, 1, 2] [0, 1, 2]","[2, 2, 2] [0, 1, 2]","[10, 10, 10] [0, 1, 2]","[10, 10, 10] [2, 2, 2]"], 2, "The loop stands in the module, so the lambdas read the global i, and that is 10 now."],
  ["t", "“Is Python pass by value or pass by reference?”", "Neither of the two fits exactly. The parameter becomes a new name for the same object, called pass by object reference or call by sharing. If the function changes the object, for example with `append`, the caller sees it. If it assigns something new to the parameter, only its own name moves, and the caller notices nothing. It is the same for all types: with ints it only looks like by value, since they cannot be changed. An example with a list and one with an assignment shows both."],
  ["t", "“Why can’t a list be a dictionary key?”", "A dict finds a key by its hash and then compares with `==`. The hash must stay the same as long as the key lies in the dict, and equal objects must have the same hash. A list can change its content, so its hash would have to change too, and the entry could not be found any more. Therefore lists have no hash, and Python raises a TypeError. A tuple works if all its elements are hashable. For your own class: whoever defines `__eq__` must also think about `__hash__`, best with a frozen dataclass."],
  ["t", "“Explain the problem with mutable default arguments.”", "Defaults are calculated once, when the `def` is executed, and stored in the function object, in `__defaults__`. If it is a list, all calls without this argument share the same one, and what one call appends is still there in the next. The usual cure is `items=None` and creating the list inside. The reason is the same with `now=datetime.now()`: the time of the definition stays for ever. Sometimes the effect is used on purpose, as a simple cache, but then it should be commented."],
  ["t", "“What is a closure, and where do you use one?”", "A function that uses variables of the surrounding function and keeps them alive after that has ended. They are stored in cells, visible in `__closure__`. It holds the variable, not the value, so it is read at the call. That explains why all lambdas of a loop return the last value, and the cure is a default `i=i` or a factory function. I use closures in decorators, for callbacks with settings and in factories such as `per_day(price)`. With `nonlocal` it can also change the variable, for example as a counter."],
  ["t", "“What is the difference between an iterable, an iterator and a generator?”", "An iterable has `__iter__` and can give an iterator, for example a list, as often as you like. An iterator has `__next__`, gives one value after the other, raises StopIteration at the end and is then used up. Its `__iter__` returns itself. A generator is an iterator that Python makes from a function with `yield` or from a generator expression. It runs only when a value is wanted, so it needs little memory and can be endless. The usual mistake is to loop over a generator twice and to wonder about the empty second run."],
  ["t", "“How does a decorator with arguments work?”", "`@retry(3)` above `def load()` means `load = retry(3)(load)`. So there are three levels: `retry` takes the settings and returns the decorator, this takes the function and returns the wrapper, and the wrapper runs at each call. The first two run once at the definition, usually on import. The wrapper takes `*args, **kwargs`, returns the result and is marked with `functools.wraps(f)`, so that name, docstring and signature remain. Forgetting to return the result is the most frequent mistake."],
  ["t", "“What happens when you write `import shop`?”", "Python first looks into `sys.modules`. If the module is there, only the name is bound and no code runs. Otherwise the finders search, for normal modules along `sys.path`. Then the file is compiled, the bytecode is kept in `__pycache__`, a module object is created, entered into `sys.modules` and only then the body is executed from top to bottom. Because the entry comes before the execution, circular imports do not run for ever, but one side sees a half finished module. In 3.15 a `lazy import` postpones all of this to the first use."],
  ["t", "“What do try, except, else and finally do, and what belongs where?”", "Into `try` goes only the line that may fail. `except` names the exact class and treats the case. `else` runs if nothing was raised; there stands what follows in the good case, without its errors being caught by accident. `finally` runs always, also with return or a new error, and cleans up, though `with` is often nicer for that. No `return` in finally, because it swallows a running exception, and no bare `except:`, since it also catches Ctrl+C. If I translate an error, I use `raise … from e`."],
  ["t", "“Do type hints make Python statically typed?”", "No. Python stays dynamic, hints are stored as annotations and not checked at run time, and `def f(x: int)` accepts a string. A tool such as mypy or Pyright checks them beforehand, in the editor and in CI. The use is there: errors are found early, the signatures explain themselves, the editor can complete. Some libraries read them at run time, such as Pydantic, FastAPI and dataclasses. At the borders of the program, where data come in, real validation is still necessary."],
  ["t", "“Which newer features of Python do you use, and why?”", "I name few, with reasons. `asyncio.TaskGroup` from 3.11: if one task fails, the others are cancelled and awaited, and no error gets lost. Structural pattern matching from 3.10 for events with different shapes, because checking and taking apart are one step. `X | None` and `class Box[T]` make hints readable. From 3.13 and 3.14 I know the free-threaded build and would measure before using it, since single-threaded code is somewhat slower there. It is also good to name something that I deliberately do not use yet."],
  ["c", "A function that explains itself", "Write `call_twice(f, *args, **kwargs)`: it calls `f` twice with the same arguments and returns `True` if the second call gives an equal result to the first AND the arguments were not changed by the calls (compare with a deep copy made before). So it finds mutable defaults and functions that change their arguments. Exceptions go through.", `def call_twice(f, *args, **kwargs):
    return f(*args, **kwargs) == f(*args, **kwargs)`, `def pure(x, y=1):
    return x + y
def trap(x, to=[]):
    to.append(x)
    return to
def changes(xs):
    xs.sort()
    return len(xs)
def nested(d):
    d["a"].append(1)
    return 0
def sneaky(xs):
    return xs
assert call_twice(pure, 2) and call_twice(pure, 2, y=5)
assert not call_twice(trap, 1), "the default list grows"
assert not call_twice(changes, [3, 1]), "the argument was sorted"
assert call_twice(changes, [1, 3]), "nothing to sort: unchanged"
assert not call_twice(nested, {"a": []}), "deep inside"
assert not call_twice(nested, d={"a": []}), "named arguments too"
assert call_twice(sneaky, [1])
try:
    call_twice(pure, "a")
    raise SystemExit("must go through")
except TypeError:
    pass`, `from copy import deepcopy

def call_twice(f, *args, **kwargs):
    before = deepcopy((args, kwargs))
    first = deepcopy(f(*args, **kwargs))        # a copy: the second call could change it
    second = f(*args, **kwargs)
    return first == second and (args, kwargs) == before`],
  ["c", "First, last and how many", "Write `summary(iterable)`: it returns `(first, last, count)` and goes through the iterable only once, without storing all values. For an empty one `(None, None, 0)`. It must work with generators, with files and with endless use of memory in mind.", `def summary(iterable):
    return iterable[0], iterable[-1], len(iterable)`, `assert summary([5, 6, 7]) == (5, 7, 3)
assert summary(x * x for x in range(4)) == (0, 9, 4)
assert summary([]) == (None, None, 0)
assert summary("a") == ("a", "a", 1)
assert summary([None]) == (None, None, 1)
class Once:
    def __init__(self):
        self.passes = 0
    def __iter__(self):
        self.passes += 1
        return iter(range(3))
o = Once()
assert summary(o) == (0, 2, 3) and o.passes == 1, "one pass"
import weakref
class Big: ...
alive, most = weakref.WeakSet(), 0
def many():
    global most
    for _ in range(50):
        b = Big()
        alive.add(b)
        most = max(most, len(alive))
        yield b
        del b
summary(many())
assert most < 6, f"{most} objects at the same time"`, `def summary(iterable):
    first = last = None
    count = 0
    for last in iterable:
        if count == 0:
            first = last
        count += 1
    return first, last, count`],
  ["c", "A decorator with an option", "Write `remember(size)` as a decorator with an argument: it stores the results of the last `size` different calls (positional, hashable arguments), least recently used ones are dropped first. `f.hits` counts the answers from memory, `f.clear()` empties memory and counter. Name and docstring stay. Do not use lru_cache.", `def remember(size):
    def deco(f):
        store = {}
        def wrapper(*args):
            if args not in store:
                store[args] = f(*args)
            return store[args]
        return wrapper
    return deco`, `calls = []
@remember(2)
def square(x):
    "x times x"
    calls.append(x)
    return x * x
assert square.__name__ == "square" and square.__doc__ == "x times x"
assert [square(n) for n in (1, 2, 1, 1)] == [1, 4, 1, 1]
assert calls == [1, 2] and square.hits == 2
square(3)
square(1)
assert calls == [1, 2, 3], "1 was used more recently than 2"
square(2)
assert calls == [1, 2, 3, 2]
square.clear()
assert square.hits == 0
square(2)
assert calls[-1] == 2 and len(calls) == 5
@remember(1)
def nothing(x):
    calls.append("n")
    return None
nothing(1); nothing(1)
assert calls.count("n") == 1, "None is a result too"`, `from collections import OrderedDict
from functools import wraps

def remember(size):
    def deco(f):
        store = OrderedDict()

        @wraps(f)
        def wrapper(*args):
            if args in store:
                store.move_to_end(args)
                wrapper.hits += 1
                return store[args]
            result = store[args] = f(*args)
            if len(store) > size:
                store.popitem(last=False)
            return result

        def clear():
            store.clear()
            wrapper.hits = 0

        wrapper.hits = 0
        wrapper.clear = clear
        return wrapper
    return deco`],
],
/* == end interview-core-python == */
};
