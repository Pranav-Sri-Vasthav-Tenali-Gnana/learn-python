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
/* == interview-oop-patterns == */
'interview-oop-patterns': [
  ["m", "In which order does Python look for `obj.x`?", ["Instance, class, data descriptor, `__getattr__`","Class, instance, `__getattr__`, data descriptor","Data descriptor in the class, instance, other values of the class, `__getattr__`","`__getattr__`, instance, class"], 2, "That is why a property cannot be covered by an entry in the instance dict."],
  ["m", "`class Cart: items = []` and `self.items.append(x)`. What goes wrong?", ["All carts share the one list of the class","AttributeError at the append","The list is copied at each access","Nothing, each object gets its own list"], 0, "Reading finds the list in the class, and append changes it. Create it in `__init__`."],
  ["m", "`count = 0` stands in the class. What does `self.count += 1` do?", ["It changes the class for all objects","It reads from the class and writes 1 into the instance","It raises an AttributeError","It changes both"], 1, "An assignment by `self.` always goes into the object."],
  ["m", "What is the difference between `__getattr__` and `__getattribute__`?", ["None, they are two names for the same","The first is for classes, the second for modules","The first is called always","The first runs only if the normal search finds nothing, the second at each access"], 3, "In `__getattribute__` a careless `self.x` leads to endless recursion."],
  ["m", "What does `super()` in a method refer to?", ["To the next class after this one in the MRO of the object","Always to the parent in the brackets","To `object`","To all parents, one after the other"], 0, "In a diamond this can be a sibling class."],
  ["m", "`class D(B, C)`, B and C inherit from A. What is the MRO?", ["D, B, A, C, object","D, A, B, C, object","D, B, C, A, object","D, C, B, A, object"], 2, "A comes only after all its children. The order in the brackets is kept."],
  ["m", "Your `__add__` meets a type that it does not know. What do you return?", ["None","`NotImplemented`","False","An object of NotImplementedError"], 1, "Then Python tries `__radd__` of the other side. Only afterwards is there a TypeError."],
  ["m", "You write `__eq__` but no `__hash__`. What is the effect?", ["`==` does not work","Python makes a hash from all attributes","The old hash stays","Objects cannot be keys or members of a set any more"], 3, "Python sets `__hash__` to None. A frozen dataclass provides both."],
  ["m", "What makes a descriptor a data descriptor?", ["It has `__set__` or `__delete__`","It stores data in a file","It has `__get__`","It inherits from `dict`"], 0, "Data descriptors are asked before the instance dict."],
  ["m", "A descriptor stores the value in `self.value`. What is the mistake?", ["`self` does not exist in descriptors","The value must be a string","The descriptor exists once per class, so all objects share the value","Descriptors must not store anything anywhere"], 2, "Store it in the object, for example in `obj.__dict__[self.name]`."],
  ["m", "How does `functools.cached_property` avoid being asked again?", ["With a lock","With a global dict","It replaces the class","It has no `__set__`, so the value in the instance dict covers it"], 3, "It writes the result under its own name into the instance."],
  ["m", "When does an ABC with a missing method raise a TypeError?", ["At the `class` statement of the subclass","When an object of the subclass is created","When the method is called","When the module is imported"], 1, "The incomplete subclass itself is allowed, it may be abstract too."],
  ["m", "What does `isinstance(x, P)` check with a `@runtime_checkable` Protocol?", ["Signatures and types","Whether the class inherits from P","Only whether the names exist","Nothing, it raises"], 2, "A method with other parameters passes too. The full check is done by the type checker."],
  ["m", "Which statement about `@dataclass` is wrong?", ["It checks at run time that the values have the annotated types","It generates `__init__` and `__repr__`","It refuses a list as a default","With `frozen=True` it is hashable if the fields are"], 0, "`Point(\"a\", None)` works without an error. For input from outside take Pydantic."],
  ["m", "What is a metaclass?", ["The first parent of a class","The class of a class; it controls how classes are created","A class with only class methods","An abstract base class"], 1, "`type` is the usual one. ABCMeta and EnumType are others."],
  ["m", "Plugins should register themselves when their class is defined. What is the simplest way?", ["A metaclass with `__new__`","A global list that each file changes by hand","`gc.get_objects()`","`__init_subclass__` in the base class"], 3, "It runs for each new subclass and may even take arguments from the class line."],
  ["m", "What is usually the best singleton in Python?", ["A class with `__new__` and a lock","A metaclass","A module, or a function with `@functools.cache`","A class with only static methods"], 2, "A module is loaded once. And it is easier to replace in tests."],
  ["m", "Which built-in feature is a strategy pattern?", ["`len(x)`","`sorted(xs, key=f)`","`with open(p)`","`import x as y`"], 1, "The behaviour is passed in as a function."],
  ["m", "Adapter, decorator, proxy: what does the adapter do?", ["Adds behaviour with the same interface","Controls the access","Combines many classes behind a simple one","Changes an interface into the one that is expected"], 3, "The one that combines many is the facade."],
  ["m", "Why is `class Stack(list)` a bad idea?", ["It inherits `insert`, `sort` and slices, which a stack must not offer","list cannot be a base class","It is slower than composition","`append` does not work in subclasses"], 0, "With a field `_items` only push and pop are visible."],
  ["o", `class A:
    n = 0
    def up(self):
        self.n += 1
a, b = A(), A()
a.up(); a.up()
print(a.n, b.n, A.n, "n" in a.__dict__, "n" in b.__dict__)`, ["2 2 2 False False","2 0 2 True False","2 0 0 True False","1 0 0 True True"], 2, "The first `+=` reads 0 from the class and writes 1 into a."],
  ["o", `class A:
    def hi(self): return "A"
class B(A):
    def hi(self): return "B" + super().hi()
class C(A):
    def hi(self): return "C" + super().hi()
class D(B, C):
    def hi(self): return "D" + super().hi()
print(D().hi(), B().hi())`, ["DBCA BA","DBA BA","DBACA BA","DBCA BCA"], 0, "In a D the super() in B leads to C. In a plain B it leads to A."],
  ["o", `class P:
    @property
    def x(self):
        return "property"
    def y(self):
        return "method"
p = P()
p.__dict__["x"] = "dict"
p.__dict__["y"] = "dict"
print(p.x, p.y)`, ["dict dict","property method","dict method","property dict"], 3, "property is a data descriptor and wins. A function is not, so the instance wins."],
  ["o", `class Cached:
    def __init__(self, f):
        self.f, self.name = f, f.__name__
    def __get__(self, obj, owner):
        print("calc", end=" ")
        v = obj.__dict__[self.name] = self.f(obj)
        return v
class C:
    @Cached
    def x(self):
        return 5
c = C()
print(c.x, c.x, C().x)`, ["calc 5 5 calc 5","calc calc 5 5 5","calc 5 5 5","calc calc calc 5 5 5"], 1, "The arguments are calculated before print writes. The second c.x comes from the instance dict."],
  ["o", `class M:
    def __init__(self, v):
        self.v = v
    def __add__(self, o):
        if isinstance(o, M):
            return M(self.v + o.v)
        return NotImplemented
    def __radd__(self, o):
        return M(o + self.v)
print((1 + M(2)).v, sum([M(1), M(2)]).v, end=" ")
try:
    M(1) + 1
except TypeError:
    print("TypeError")`, ["3 3 TypeError","3 TypeError 2","TypeError TypeError TypeError","3 3 2"], 0, "`sum` begins with 0 + M(1), so it needs `__radd__`. M(1) + 1 gets no answer from either side."],
  ["o", `class E:
    def __eq__(self, o):
        return True
try:
    print(E() == 5, 5 == E(), E() != 5, end=" ")
    {E()}
except TypeError:
    print("unhashable")`, ["True False False unhashable","True True True unhashable","True True False unhashable","True True False"], 2, "int answers NotImplemented, so E is asked. `!=` is the opposite of `==` by default."],
  ["o", `class Meta(type):
    def __call__(cls, *a):
        print("call", end=" ")
        return super().__call__(*a)
class X(metaclass=Meta):
    def __new__(cls, *a):
        print("new", end=" ")
        return super().__new__(cls)
    def __init__(self, n):
        print("init", n)
X(7)`, ["new init 7","call init 7","new call init 7","call new init 7"], 3, "`X(7)` calls `__call__` of the metaclass, and that calls new and init."],
  ["o", `class S:
    one = None
    def __new__(cls, v):
        if cls.one is None:
            cls.one = super().__new__(cls)
        return cls.one
    def __init__(self, v):
        self.v = v
a, b = S(1), S(2)
print(a is b, a.v, b.v)`, ["True 1 1","True 2 2","False 1 2","True 1 2"], 1, "The trap of this singleton: `__init__` runs at each call and overwrites."],
  ["o", `class Base:
    kinds = []
    def __init_subclass__(cls, **kw):
        super().__init_subclass__(**kw)
        Base.kinds.append(cls.__name__)
class A(Base): ...
class B(A): ...
print(Base.kinds, type(A).__name__)`, ["['A', 'B'] type","['Base', 'A', 'B'] type","['A'] type","['A', 'B'] Base"], 0, "It runs for subclasses of subclasses too, but not for Base itself. No metaclass is needed."],
  ["o", `class A:
    def __init__(self):
        self.__x = 1
class B(A):
    def __init__(self):
        super().__init__()
        self.__x = 2
print(sorted(B().__dict__.items()))`, ["[('__x', 2)]","[('_A__x', 2)]","[('_A__x', 1), ('_B__x', 2)]","[('_B__x', 1), ('_B__x', 2)]"], 2, "Two leading underscores add the name of the class, so the two do not collide."],
  ["o", `class Box:
    def __init__(self, xs):
        self.xs = xs
    def __len__(self):
        return len(self.xs)
b = Box([])
b.__len__ = lambda: 5
print(bool(b), len(b), b.__len__())`, ["True 5 5","False 0 0","True 0 5","False 0 5"], 3, "`len` and `bool` look only in the class. The direct call finds the instance attribute."],
  ["o", `from dataclasses import dataclass, field
@dataclass(frozen=True)
class T:
    a: int
    xs: list = field(default_factory=list, compare=False)
t, u = T(1), T(1)
t.xs.append(9)
print(t == u, hash(t) == hash(u), t)`, ["False False T(a=1, xs=[9])","True True T(a=1, xs=[9])","True True T(a=1, xs=[])","TypeError: unhashable type: 'list'"], 1, "compare=False takes the list out of `==` and hash. Frozen does not protect the inside of the list."],
  ["t", "“Explain the path of an attribute access in Python.”", "For `obj.x` Python first searches the classes of the MRO. If it finds a data descriptor there, for example a property, this decides at once. Otherwise it looks into `obj.__dict__`. If the name is not there, it takes what was found in the class: a function is bound to the object by its `__get__`, other values are returned as they are. If nothing was found at all, `__getattr__` is called, if there is one, otherwise AttributeError. Special methods such as `__len__` are looked up only in the type."],
  ["t", "“What does super() do, and why is it not simply the parent?”", "It returns a proxy that goes on searching from the next class after the present one in the MRO of the object. With single inheritance this is the parent. With `class D(B, C)` the `super()` in B leads to C if the object is a D, although B does not know C. So each class of a diamond runs exactly once, provided that all call `super()`. For `__init__` in mixins one passes on unknown keywords with `**kwargs`. Whoever calls `A.__init__(self)` by name breaks this chain."],
  ["t", "“What is a descriptor? Where do you meet one every day?”", "An object that lies in a class and has `__get__`, `__set__` or `__delete__`. When the attribute is accessed, Python calls these instead of giving out the object. Functions are descriptors, that is why `obj.method` gives a bound method. `property`, `classmethod`, `cached_property` and the fields of ORMs work in the same way. I write one if the same rule holds for several attributes, for example `Positive`. The value must be stored in the object, because the descriptor exists only once per class."],
  ["t", "“ABC or Protocol: when do you use which?”", "An ABC fits a family that I own: subclasses inherit, share finished methods, and Python refuses to create an object if an abstract method is missing. A Protocol describes only what a parameter must be able to do. The class need not know it, so it fits foreign classes and small roles with one or two methods, and the type checker does the check. At run time it is not there, except with `runtime_checkable`, and then only names are compared. In application code I use Protocols more often."],
  ["t", "“What is a metaclass, and did you ever need one?”", "The class of a class. The class statement collects the body and calls the metaclass, normally `type`, with name, parents and namespace. With one of my own I can check, change or register classes when they are created. ABCMeta, EnumType and the ORM of Django use this. In application code I have practically never needed one: `__init_subclass__` covers registration and checks, `__set_name__` tells descriptors their name, and a class decorator changes a finished class. Metaclasses also cause conflicts with several parents."],
  ["t", "“How do you implement a singleton in Python?”", "First I ask what for. Mostly one shared object is wanted, and a module does that: it is loaded once, so `settings = Settings()` in it is unique. If it should be created only at the first use, I write a function with `@functools.cache`. The version with `__new__` works, but `__init__` runs again at each call and overwrites, and with threads two objects can arise without a lock. In any case it is global state, so I prefer to pass the object in as a parameter; then tests can use another one."],
  ["t", "“Which design patterns do you use in Python, and what do they look like?”", "Strategy as a function that is passed in, like `key` in sorted. Factory as a dict from name to class or as a classmethod such as `from_json`. Decorator as the syntax with @, for logging, caching and permissions. Observer as a list of functions, with weak references if listeners live shorter. Adapter as a thin class around a foreign client, so that my code does not know its interface. I describe the problem first. Many patterns shrink in Python, because functions and classes are objects."],
  ["t", "“Inheritance or composition?”", "Composition first. The class holds another object, uses only its public methods and can exchange it, also in a test. Inheritance binds tightly: the subclass depends on the inside of the base and takes over all its methods, even unsuitable ones. `class Stack(list)` suddenly has `insert`. I inherit if the subclass is a kind of the base in every respect and can replace it, or if a framework demands it, and I keep the tree flat. For shared small abilities there are mixins, for shared roles Protocols."],
  ["t", "“What do `__eq__` and `__hash__` have to do with each other?”", "Dicts and sets first look for the place by the hash and then compare with `==`. So equal objects must have equal hashes, otherwise the same key lies there twice or is not found. If I define only `__eq__`, Python sets `__hash__` to None, and the objects are not hashable. The hash must be calculated from fields that never change and that are part of the comparison. The simplest way is `@dataclass(frozen=True)`. In `__eq__` I return `NotImplemented` for foreign types."],
  ["t", "“What does `@dataclass` do, and when do you not use it?”", "It reads the annotated fields and generates `__init__`, `__repr__` and `__eq__`, on request also order, slots and frozen. It checks no types. I use it for values and simple data, mostly frozen. I do not use it if the class protects rules, since a generated constructor and public fields let everything through; if data come from outside and must be checked and converted, then Pydantic; or if identity counts, then at least `eq=False`. Lists as defaults need `field(default_factory=list)`."],
  ["c", "A checking descriptor", "Write the descriptor `Between(low, high)` for class attributes: assignments outside `low … high` raise `ValueError` with the text `\"<name> must be between <low> and <high>\"`, the old value stays. Each object has its own value. Reading before the first assignment raises `AttributeError`. Access through the class returns the descriptor itself.", `class Between:
    def __init__(self, low, high):
        self.low, self.high = low, high
    def __get__(self, obj, owner):
        return self.value
    def __set__(self, obj, value):
        self.value = value`, `class Player:
    level = Between(1, 10)
    age = Between(0, 120)
    def __init__(self, level):
        self.level = level
a, b = Player(3), Player(7)
assert (a.level, b.level) == (3, 7), "one value per object"
try:
    a.level = 11
    raise SystemExit("must raise")
except ValueError as e:
    assert str(e) == "level must be between 1 and 10", e
assert a.level == 3
a.level = 10
assert a.level == 10
try:
    a.age
    raise SystemExit("never assigned")
except AttributeError:
    pass
a.age = 0
assert a.age == 0
assert Player.level is Player.__dict__["level"]
try:
    Player(0)
    raise SystemExit("in __init__ too")
except ValueError:
    pass`, `class Between:
    def __init__(self, low, high):
        self.low, self.high = low, high

    def __set_name__(self, owner, name):
        self.name = name

    def __get__(self, obj, owner=None):
        if obj is None:
            return self
        try:
            return obj.__dict__[self.name]
        except KeyError:
            raise AttributeError(self.name) from None

    def __set__(self, obj, value):
        if not self.low <= value <= self.high:
            raise ValueError(f"{self.name} must be between {self.low} and {self.high}")
        obj.__dict__[self.name] = value`],
  ["c", "Work out the MRO", "Write `mro(cls, parents)` without using Python’s own: `parents` is a dict name → list of parent names in order. Return the C3 order as a list of names, `cls` first. If there is no consistent order, raise `TypeError`.", `def mro(cls, parents):
    out = [cls]
    for p in parents[cls]:
        out += mro(p, parents)
    return out`, `d = {"O": [], "A": ["O"], "B": ["A"], "C": ["A"], "D": ["B", "C"]}
assert mro("O", d) == ["O"]
assert mro("D", d) == ["D", "B", "C", "A", "O"], mro("D", d)
big = {"O": [], "A": ["O"], "B": ["O"], "C": ["O"], "D": ["O"], "E": ["O"],
       "K1": ["A", "B", "C"], "K2": ["D", "B", "E"], "K3": ["D", "A"], "Z": ["K1", "K2", "K3"]}
assert mro("Z", big) == ["Z", "K1", "K2", "K3", "D", "A", "B", "C", "E", "O"], mro("Z", big)
bad = {"O": [], "A": ["O"], "B": ["A"], "X": ["A", "B"]}
try:
    mro("X", bad)
    raise SystemExit("must raise TypeError")
except TypeError:
    pass`, `def mro(cls, parents):
    lists = [mro(p, parents) for p in parents[cls]] + [list(parents[cls])]
    out = [cls]
    while lists := [x for x in lists if x]:
        for head in (x[0] for x in lists):
            if not any(head in x[1:] for x in lists):
                break
        else:
            raise TypeError(f"no consistent order for {cls}")
        out.append(head)
        lists = [x[1:] if x[0] == head else x for x in lists]
    return out`],
  ["c", "Events with weak listeners", "Write `class Signal` with `connect(f)` (also usable as a decorator, so it returns f), `disconnect(f)` and `emit(*args)`, which calls the listeners in the order of connecting and returns the list of their results. Bound methods are held weakly: when their object is gone, the listener disappears by itself. Normal functions (also lambdas) are held strongly. A listener may disconnect itself while `emit` runs.", `class Signal:
    def __init__(self):
        self.listeners = []
    def connect(self, f):
        self.listeners.append(f)
    def disconnect(self, f):
        self.listeners.remove(f)
    def emit(self, *args):
        return [f(*args) for f in self.listeners]`, `import gc
s = Signal()
@s.connect
def one(x):
    return x + 1
assert one(1) == 2, "connect returns the function"
class View:
    def show(self, x):
        return f"view {x}"
v = View()
s.connect(v.show)
s.connect(lambda x: "lambda")
gc.collect()
assert s.emit(1) == [2, "view 1", "lambda"]
del v
gc.collect()
assert s.emit(1) == [2, "lambda"], "the view is gone"
w = View()
s.connect(w.show)
s.disconnect(w.show)
assert s.emit(1) == [2, "lambda"]
def once(x):
    s.disconnect(once)
    return "once"
s.connect(once)
s.connect(one)
assert s.emit(5) == [6, "lambda", "once", 6]
assert s.emit(5) == [6, "lambda", 6]`, `import inspect
import weakref

class Signal:
    def __init__(self):
        self._refs = []

    @staticmethod
    def _ref(f):
        return weakref.WeakMethod(f) if inspect.ismethod(f) else (lambda: f)

    def connect(self, f):
        self._refs.append(self._ref(f))
        return f

    def disconnect(self, f):
        for i, ref in enumerate(self._refs):
            if ref() == f:
                self._refs = self._refs[:i] + self._refs[i + 1:]
                return

    def emit(self, *args):
        out = []
        for ref in list(self._refs):
            f = ref()
            if f is None:
                self._refs = [r for r in self._refs if r is not ref]
            else:
                out.append(f(*args))
        return out`],
],
/* == end interview-oop-patterns == */
/* == interview-concurrency-internals == */
'interview-concurrency-internals': [
  ["m", "What does the GIL guarantee?", ["That `n += 1` is safe in threads","That only one thread at a time executes Python bytecode","That only one thread can exist","That objects are never shared"], 1, "It guards the inside of the interpreter. A thread switch between reading and writing is still possible."],
  ["m", "500 slow web requests with the synchronous library requests. What fits best?", ["A process pool with 500 processes","A plain loop with `async def` in front","A thread pool with a limited number of threads","NumPy"], 2, "Waiting threads give up the GIL. The library need not be changed."],
  ["m", "Pure Python calculates for 40 seconds on one core. What makes use of eight cores?", ["ThreadPoolExecutor in the usual build","asyncio.gather","A larger switch interval","ProcessPoolExecutor"], 3, "Each process has its own interpreter and its own GIL."],
  ["m", "Where must a lock stand for `if stock > 0: stock -= 1`?", ["Around the check and the change together","Around the change only","Around the check only","Nowhere, the GIL is enough"], 0, "Otherwise two threads both see stock 1, and it falls to −1."],
  ["m", "What is the usual rule against deadlocks?", ["Use as many locks as possible","Always use RLock","All take the locks in the same order","Never use `with`"], 2, "Then no circle of waiting can arise. Short holding and timeouts help as well."],
  ["m", "A task in a ThreadPoolExecutor raises an exception. Nobody calls `result()`. What do you see?", ["The program ends","Nothing, the exception stays in the Future","A warning on the screen","The pool repeats the task"], 1, "Always ask for the result, or use `map` and go through its results."],
  ["m", "Why can a lambda not be given to a process pool?", ["Lambdas are slower","Lambdas hold the GIL","Lambdas are not callable in children","pickle stores functions by their importable name"], 3, "The child imports the module and looks for the name. `<lambda>` cannot be found."],
  ["m", "What does calling `fetch()` do if it is an `async def`?", ["It gives a coroutine object, nothing runs yet","It starts the function in the background","It blocks until the result is there","It creates a thread"], 0, "It runs only when it is awaited or put into a task."],
  ["m", "When does asyncio switch to another task?", ["Every five milliseconds","After each line","At an `await` that really has to wait","When the processor is busy"], 2, "That is why long calculations without await stop everybody."],
  ["m", "One task in a `TaskGroup` fails. What happens to the others?", ["They go on running unnoticed","They are cancelled and waited for, then an ExceptionGroup is raised","They are started again","Their errors are ignored and None is returned"], 1, "With `gather` they would go on running."],
  ["m", "An old synchronous library must be used in an async service. What do you write?", ["`await old(x)`","`asyncio.run(old(x))`","`async old(x)`","`await asyncio.to_thread(old, x)`"], 3, "The call runs in a thread, and the loop stays free."],
  ["m", "What is wrong with `except BaseException: pass` in a coroutine?", ["It swallows CancelledError, so cancelling and timeouts do not work any more","It is a SyntaxError","Nothing, that is robust","It catches too few errors"], 0, "Clean up in `finally` and pass the exception on."],
  ["m", "Which statement about free threading in 3.14 is right?", ["It is the standard, the GIL is gone","It makes locks unnecessary","It is supported officially, but as a separate build","It works only on Linux"], 2, "Races even become more frequent, since threads really run at the same time."],
  ["m", "When does CPython free an object without cycles?", ["At the next run of the collector","At once, when its reference count reaches zero","At the end of the program","When memory gets short"], 1, "The collector is needed only for cycles."],
  ["m", "What does the module `gc` take care of?", ["All objects","Only large lists","Objects of C libraries","Groups of objects that hold each other alive and are not reachable from outside"], 3, "Reference counting alone never sees them."],
  ["m", "A method has `@functools.cache`. What is the danger?", ["The cache keeps every `self` alive","The method can no longer be called","The result is calculated twice","Other classes get the same result"], 0, "`self` is part of the key. `cached_property` stores in the object instead."],
  ["m", "Which tool shows the line whose allocations grow?", ["`sys.getsizeof`","`dis`","`tracemalloc` with two compared snapshots","`timeit`"], 2, "`compare_to` sorts by the difference and names file and line."],
  ["m", "What does a `.pyc` file contain?", ["Machine code","Bytecode for the virtual machine","The compressed source text","The results of the last run"], 1, "It saves the translation at the next import. The program does not run faster by it."],
  ["m", "90 % of a program can run in parallel. What is the limit with endless cores?", ["90 times faster","9 times faster","There is no limit","10 times faster"], 3, "Amdahl: 1 / (1 − 0.9) = 10. The remaining tenth stays."],
  ["m", "“Make this service faster.” What is the best first step?", ["Ask for the target and measure where the time is spent","Rewrite it with asyncio","Add more processes","Replace loops by comprehensions"], 0, "Often one place takes most of the time, and in web services it is mostly the database."],
  ["o", `import asyncio
async def w(name):
    print(name + "1", end=" ")
    await asyncio.sleep(0)
    print(name + "2", end=" ")
async def main():
    await w("a")
    await asyncio.gather(w("b"), w("c"))
    print("end")
await main()`, ["a1 b1 c1 a2 b2 c2 end","a1 a2 b1 c1 b2 c2 end","a1 a2 b1 b2 c1 c2 end","a1 b1 a2 c1 b2 c2 end"], 1, "A plain await runs one after the other. Only the two in gather alternate."],
  ["o", `import asyncio
async def job():
    print("job", end=" ")
    return 7
async def main():
    t = asyncio.create_task(job())
    print("main", end=" ")
    print(await t)
await main()`, ["job main 7","main 7 job","job 7 main","main job 7"], 3, "create_task only puts the task on the list. It starts at the next await of main."],
  ["o", `import asyncio
n = 0
async def add():
    global n
    seen = n
    await asyncio.sleep(0)
    n = seen + 1
async def main():
    await asyncio.gather(*(add() for _ in range(10)))
    print(n)
await main()`, ["10","0","1","9"], 2, "All ten read 0 before the first one writes. A race without any thread."],
  ["o", `import asyncio
async def job(n, delay):
    await asyncio.sleep(delay)
    done.append(n)
    return n
done = []
async def main():
    r = await asyncio.gather(job(1, 0.05), job(2, 0.01))
    print(r, done)
await main()`, ["[1, 2] [2, 1]","[2, 1] [2, 1]","[1, 2] [1, 2]","[2, 1] [1, 2]"], 0, "gather returns in the order of the arguments, whoever is finished first."],
  ["o", `import asyncio
async def bad():
    raise ValueError("x")
async def good():
    return 1
async def main():
    r = await asyncio.gather(good(), bad(), return_exceptions=True)
    print([type(x).__name__ for x in r])
await main()`, ["['int']","['int', 'ValueError']","['int', 'NoneType']","['ValueError']"], 1, "The error stands among the results as an object. Whoever does not check it overlooks it."],
  ["o", `import asyncio
async def main():
    try:
        async with asyncio.timeout(0.01):
            try:
                await asyncio.sleep(5)
            except asyncio.CancelledError:
                print("cancelled", end=" ")
                raise
            finally:
                print("clean", end=" ")
    except TimeoutError:
        print("timeout")
await main()`, ["timeout","clean timeout","cancelled timeout clean","cancelled clean timeout"], 3, "Inside a timeout is a cancelling. At the edge of the block it becomes TimeoutError."],
  ["o", `import asyncio
now = peak = 0
async def job(sem):
    global now, peak
    async with sem:
        now += 1
        peak = max(peak, now)
        await asyncio.sleep(0.001)
        now -= 1
async def main():
    sem = asyncio.Semaphore(3)
    await asyncio.gather(*(job(sem) for _ in range(9)))
    print(peak, now)
await main()`, ["3 0","9 0","1 0","3 3"], 0, "The semaphore lets in three at a time. Without it, it would be nine."],
  ["o", `import gc, weakref
class N: pass
gc.disable()
a, b = N(), N()
a.o, b.o = b, a
c = N()
ra, rc = weakref.ref(a), weakref.ref(c)
del a, b, c
print(ra() is None, rc() is None, end=" ")
gc.collect()
print(ra() is None)`, ["True True True","False False True","False True True","False True False"], 2, "c goes at once by counting. The cycle a ↔ b needs the collector."],
  ["o", `g = (print(i, end=" ") or i * i for i in range(3))
print("made", end=" ")
print(next(g), sum(g))`, ["0 1 2 made 0 5","made 0 1 2 0 5","made 0 0 1 2 5","made 0 1 2 0 6"], 1, "A generator starts at next. Both arguments are calculated before the last print writes."],
  ["o", `from functools import lru_cache
calls = []
@lru_cache(maxsize=2)
def f(n):
    calls.append(n)
    return n
for n in [1, 2, 1, 3, 2]:
    f(n)
print(calls)`, ["[1, 2, 3]","[1, 2, 1, 3, 2]","[1, 2, 3, 3]","[1, 2, 3, 2]"], 3, "With room for two, 3 pushes out the 2, since 1 was used more recently."],
  ["o", `import asyncio
async def w():
    try:
        await asyncio.sleep(9)
    finally:
        print("bye", end=" ")
async def main():
    t = asyncio.create_task(w())
    await asyncio.sleep(0)
    print(t.cancel(), end=" ")
    try:
        await t
    except asyncio.CancelledError:
        print(t.cancelled())
await main()`, ["bye True True","True bye True","True True bye","True bye False"], 1, "cancel only registers the wish. The task cleans up when it gets its turn."],
  ["o", `import asyncio
async def f():
    return 1
c = f()
t = type(c).__name__
c.close()
print(t, callable(f), callable(c))`, ["coroutine True False","int True False","function True True","coroutine True True"], 0, "The call gives a coroutine. It can be awaited, but not called."],
  ["t", "“Explain the GIL. What does it mean for your programs?”", "It is a lock in CPython: only the thread that holds it executes bytecode. It protects above all the reference counts. While waiting for network, file or sleep it is given up, and many native libraries release it while calculating. So threads help with waiting, but not with calculations in pure Python; for these I take processes. It does not protect my data: between reading and writing of `n += 1` a switch is possible, so I still need a lock. Since 3.13 there has been a build without it, supported officially since 3.14."],
  ["t", "“Threads, processes or asyncio: how do you choose?”", "I ask first whether the program waits or calculates. For calculations I take processes, or first a better algorithm or NumPy. With few waiting tasks or synchronous libraries a thread pool fits, since hardly any code changes. With very many connections and async libraries I take asyncio, because a waiting task is cheap. If the work must survive a restart, I use a job queue such as Celery. I also name the price: races, transport by pickle, or an async style that spreads through the code."],
  ["t", "“What is a race condition? Show an example and repair it.”", "The result depends on the order in which things run. Two threads read the balance 100, both add 10, both write 110: one deposit is lost. The repair is one lock around reading, calculating and writing together. A lock only around the writing does not help. In a database `UPDATE … SET balance = balance + 10` or `SELECT … FOR UPDATE` does the same, since a lock in my process does not help with several servers. Even in asyncio it happens if an `await` stands between reading and writing."],
  ["t", "“How does the event loop work?”", "It runs in one thread and holds a list of ready tasks. It takes one and lets it run until an `await` that must wait. Then the task is parked, for example until a socket has data, and the next has its turn. If none is ready, the loop asks the operating system by epoll or something similar and sleeps until there is news or a timer is due. Nobody is interrupted by force, so one blocking call or a long calculation stops all. Such things belong into a thread, a process or a job queue."],
  ["t", "“An async API becomes slow under load. What do you check?”", "First whether something blocks the loop: requests, a synchronous database driver, time.sleep, large JSON or a calculation. The debug mode of asyncio reports steps over 100 milliseconds, and I can measure how late a short sleep wakes up. Then the pools: if all database connections are taken, the requests wait in a queue. Then the services behind it and whether there are timeouts. I repair with an async library, `to_thread`, a process pool or a job queue, and limit the number of tasks at the same time by a semaphore."],
  ["t", "“What is the difference between gather and TaskGroup?”", "Both run several coroutines at the same time. If one fails, `gather` passes on this first exception at once, but the others go on running, and nobody looks after them. With `return_exceptions=True` the errors stand among the results. A TaskGroup, since 3.11, cancels the remaining tasks, waits for their end, and raises all errors as an ExceptionGroup, which I catch with `except*`. So when the block is left no task is running any more. For new code I use it, and gather only if errors of single tasks are allowed."],
  ["t", "“How does Python manage memory?”", "CPython counts the references of each object. When the count reaches zero, it is freed at once. That does not work with cycles, so there is in addition a garbage collector which searches now and then for groups that are reachable only from inside, young objects more often than old ones. Small objects come from the allocator of Python’s own, which keeps blocks for reuse, so that the process does not always shrink. With weakref I can point at objects without keeping them alive, for example in caches or from child to parent."],
  ["t", "“The memory of a worker grows for days. How do you go about it?”", "I first look whether it grows with the number of tasks and with which kind. Then I take a snapshot with `tracemalloc`, let some hundred tasks run, take a second one and compare: that shows the lines with the growth. Usual causes are dicts as caches without a limit, `lru_cache` on methods, listeners, stored exceptions and lists of whole tables. `gc.get_referrers` shows who holds an object. If it is a foreign library, I let workers restart after a number of tasks until it is repaired."],
  ["t", "“Is Python interpreted or compiled?”", "Both. CPython translates the source into bytecode and stores it for imported modules as `.pyc` in `__pycache__`. A virtual machine then executes the bytecode, step by step. Since 3.11 it adapts: instructions that see the same types again and again are replaced by special faster ones. A JIT that produces machine code has been included as an experiment since 3.13. PyPy is another implementation with a mature JIT. The language itself does not lay down how it is executed."],
  ["t", "“A script takes two hours. How do you make it faster?”", "I ask what is needed: ten minutes, or only finished by the morning? Then I measure with cProfile or py-spy on a smaller piece of data. If it waits for the database or an API, I gather requests, ask in blocks and overlap the waiting. If it calculates, I look for double work, a list that should be a set, a bad algorithm, and then for NumPy or Polars. Only after that come several processes, since Amdahl’s law limits them. At the end I measure again and check that the result is still the same."],
  ["c", "At most n at the same time", "Write `async def run_limited(jobs, n)`: `jobs` is a list of functions without parameters, each returns a coroutine. At most `n` run at the same time. Return the results in the order of the jobs. A coroutine may be created only when its turn has come. If one fails, the exception itself comes out (no group), the running ones are cancelled, and the remaining ones are not started.", `import asyncio

async def run_limited(jobs, n):
    return await asyncio.gather(*(job() for job in jobs))`, `import asyncio
now = peak = 0
started, cancelled = [], []
def make(i, fail=False, delay=0.01):
    async def job():
        global now, peak
        started.append(i)
        now += 1
        peak = max(peak, now)
        try:
            await asyncio.sleep(delay)
            if fail:
                raise ValueError(i)
            return i * i
        except asyncio.CancelledError:
            cancelled.append(i)
            raise
        finally:
            now -= 1
    return job
async def main():
    global peak
    r = await run_limited([make(i, delay=0.02 - i * 0.002) for i in range(8)], 3)
    assert r == [i * i for i in range(8)], r
    assert peak == 3, f"{peak} at the same time"
    assert await run_limited([], 3) == []
    started.clear()
    jobs = [make(0, delay=5), make(1, fail=True), make(2), make(3), make(4)]
    try:
        await run_limited(jobs, 2)
        raise SystemExit("the error must come out")
    except ValueError as e:
        assert e.args == (1,)
    assert started == [0, 1], started
    assert cancelled == [0], "the running one is cancelled"
    assert now == 0
await asyncio.wait_for(main(), 4)`, `import asyncio

async def run_limited(jobs, n):
    results = [None] * len(jobs)
    todo = iter(enumerate(jobs))

    async def worker():
        for i, job in todo:
            results[i] = await job()

    try:
        async with asyncio.TaskGroup() as tg:
            for _ in range(min(n, len(jobs))):
                tg.create_task(worker())
    except* Exception as group:
        first = group.exceptions[0]
    else:
        return results
    raise first`],
  ["c", "A cache that answers all together", "Write `class Once` for async code with `await once.get(key, load)`: `load(key)` is an async function. If several tasks ask for the same key at the same time, `load` runs only once and all get its result. Results are kept. Errors are not kept: all who are waiting get the exception, the next call tries again. Different keys do not wait for each other.", `class Once:
    def __init__(self):
        self.data = {}
    async def get(self, key, load):
        if key not in self.data:
            self.data[key] = await load(key)
        return self.data[key]`, `import asyncio
calls = []
async def load(key):
    calls.append(key)
    await asyncio.sleep(0.01)
    if key == "bad" and calls.count("bad") == 1:
        raise OSError("down")
    return key.upper()
async def main():
    once = Once()
    r = await asyncio.gather(*(once.get("a", load) for _ in range(5)))
    assert r == ["A"] * 5 and calls == ["a"], calls
    assert await once.get("a", load) == "A" and calls == ["a"], "kept"
    calls.clear()
    r = await asyncio.gather(*(once.get("bad", load) for _ in range(3)), return_exceptions=True)
    assert [type(x) for x in r] == [OSError] * 3, r
    assert calls == ["bad"], "one attempt for all three"
    assert await once.get("bad", load) == "BAD", "errors are not kept"
    order = []
    async def slow(key):
        await asyncio.sleep(0.05 if key == "s" else 0)
        order.append(key)
    await asyncio.gather(once.get("s", slow), once.get("q", slow))
    assert order == ["q", "s"], "other keys do not wait"
    n = []
    async def none(key):
        n.append(key)
    await once.get("n", none)
    assert await once.get("n", none) is None and n == ["n"], "None is a result too"
await asyncio.wait_for(main(), 4)`, `import asyncio

class Once:
    def __init__(self):
        self.tasks = {}

    async def get(self, key, load):
        task = self.tasks.get(key)
        if task is None:
            task = self.tasks[key] = asyncio.create_task(load(key))
        try:
            return await asyncio.shield(task)
        except Exception:
            if self.tasks.get(key) is task:
                del self.tasks[key]
            raise`],
  ["c", "Find the cycle", "A deadlock is a circle of waiting. Write `find_deadlock(holds, waits)`: `holds` maps a lock to the thread that holds it, `waits` maps a thread to the lock it waits for. Return the threads of a circle as a list that begins with the alphabetically smallest and follows the direction of waiting, or `None` if there is no circle. A thread that waits for a lock it holds itself is a circle of one.", `def find_deadlock(holds, waits):
    for thread, lock in waits.items():
        if holds.get(lock) in waits:
            return [thread, holds[lock]]
    return None`, `assert find_deadlock({"L1": "A", "L2": "B"}, {"A": "L2", "B": "L1"}) == ["A", "B"]
assert find_deadlock({"L1": "A", "L2": "B"}, {"A": "L2"}) is None
assert find_deadlock({}, {"A": "L1", "B": "L1"}) is None, "a free lock"
assert find_deadlock({"L1": "B", "L2": "C"}, {"A": "L1", "B": "L2"}) is None, "a chain is no circle"
assert find_deadlock({"L": "T"}, {"T": "L"}) == ["T"]
r = find_deadlock({"1": "C", "2": "A", "3": "B"}, {"A": "1", "C": "3", "B": "2"})
assert r == ["A", "C", "B"], r
r = find_deadlock({"x": "M", "y": "N", "z": "M"}, {"A": "x", "N": "z", "M": "y"})
assert r == ["M", "N"], "A waits too, but is not part of the circle"
holds = {f"L{i}": f"T{i:05}" for i in range(20000)}
waits = {f"T{i:05}": f"L{i + 1}" for i in range(20000)}
assert find_deadlock(holds, waits) is None`, `def find_deadlock(holds, waits):
    done = set()
    for start in sorted(waits):
        path, place = [], {}
        thread = start
        while thread in waits and thread not in done and thread not in place:
            place[thread] = len(path)
            path.append(thread)
            thread = holds.get(waits[thread])
        if thread in place:
            circle = path[place[thread]:]
            i = circle.index(min(circle))
            return circle[i:] + circle[:i]
        done.update(path)
    return None`],
],
/* == end interview-concurrency-internals == */
/* == interview-web-python == */
'interview-web-python': [
  ["m", "What is the main difference between WSGI and ASGI?", ["WSGI is faster","WSGI is one synchronous call per request, ASGI works with async messages","ASGI works only with FastAPI","WSGI cannot send JSON"], 1, "That is why ASGI can do WebSockets and hold many waiting requests in one worker."],
  ["m", "In which order do the middlewares of Django see the answer?", ["In the opposite order of the list","In the order of the list","Only the first one sees it","In the order of the alphabet"], 0, "Like an onion: on the way in from top to bottom, on the way back from bottom to top."],
  ["m", "When does `qs = User.objects.filter(active=True)` send a query?", ["At once","At the import of the model","Only when the result is needed, for example in a loop","When the transaction ends"], 2, "QuerySets are lazy. So you can go on filtering without a query."],
  ["m", "A page shows 50 authors, each with a list of books. What fits in Django?", ["`select_related(\"books\")`","`only(\"books\")`","`defer(\"books\")`","`prefetch_related(\"books\")`"], 3, "For many children a second query with IN. select_related can only follow single objects."],
  ["m", "Two requests decrease the stock at the same time. What is safe?", ["`p.stock -= 1; p.save()`","`filter(id=7, stock__gt=0).update(stock=F(\"stock\") - 1)` and checking the number of rows","The first line within `atomic()`","`time.sleep` between them"], 1, "The database checks and calculates in one statement. The second request changes 0 rows."],
  ["m", "Why `transaction.on_commit(…)` when starting a job?", ["The job becomes faster","It makes the job idempotent","Otherwise the worker could look for the order before it is visible","Celery demands it"], 2, "And if the transaction is taken back, no job is started for something that does not exist."],
  ["m", "A normal `def` route in FastAPI: where does it run?", ["In a thread pool","In the event loop","In a new process","It is not allowed"], 0, "That is why blocking code is harmless there. The pool is limited, however."],
  ["m", "What does `response_model=UserOut` do?", ["It checks the input","It creates a table","It makes the route faster","It limits the output to the declared fields and documents them"], 3, "So a password hash does not get out, even if the function returns the whole object."],
  ["m", "`Depends(get_db)` occurs three times in the dependencies of one request. How often does get_db run?", ["Three times","Once, the result is kept for the request","Once per process","Not at all"], 1, "With `use_cache=False` it would run each time."],
  ["m", "What does `request` in Flask really refer to?", ["A global variable that is overwritten at each request","The last request of the process","A proxy that finds the request of the current context","A copy of the environment"], 2, "That is why two requests at the same time do not get mixed up."],
  ["m", "The content of the Flask session cookie: what is true?", ["It is encrypted","It lies on the server","The user can change it without being noticed","It is signed: readable for the user, but not changeable"], 3, "So put no secrets into it."],
  ["m", "What does `session.flush()` do in SQLAlchemy?", ["It sends the pending SQL, the transaction stays open","It makes the changes permanent","It empties the Session","It closes the connection"], 0, "Only commit makes permanent. After a flush you already know the new id, for example."],
  ["m", "“DetachedInstanceError” when reading `user.orders`. What is the cause?", ["The table is missing","The user has no orders","Lazy loading was wanted after the Session was closed","The pool is too big"], 2, "Load what you need while the Session is open, for example with selectinload."],
  ["m", "What does Celery do with `acks_late=True` if the worker dies in the middle of a task?", ["The task is lost","The message is delivered again, so the task can run twice","The task goes on at the same line","The broker finishes it"], 1, "At least once. Hence the demand that tasks are idempotent."],
  ["m", "Why does one pass `order.id` and not the order to a task?", ["Celery only knows numbers","Ids are secret","It saves a database query","The message stays small, and the worker reads the present state"], 3, "An object sent along could be out of date and would have to be serialized."],
  ["m", "What does CSRF protection prevent?", ["That a foreign page sends requests with the user’s cookie","That JavaScript reads answers of other origins","That SQL is injected","That passwords are guessed"], 0, "The foreign page does not know the secret token in the form."],
  ["m", "What does CORS do?", ["It protects the server from attacks","It encrypts the connection","It lets the browser allow scripts of certain other origins to read answers","It replaces the login"], 2, "It loosens a rule of the browser. curl does not care about it."],
  ["m", "A logged-in user opens an order of somebody else. Which status fits?", ["401","400","500","403, or 404 if its existence shall stay hidden"], 3, "401 means: not logged in."],
  ["m", "3 servers, 8 workers each, pool of up to 15 per process. How many connections at most?", ["24","45","360","120"], 2, "3 × 8 × 15. PostgreSQL allows 100 by default."],
  ["m", "Why is `OFFSET 100000 LIMIT 20` slow?", ["OFFSET locks the table","The database reads 100,000 rows and throws them away","LIMIT is not allowed with OFFSET","It sends 100,020 rows to the client"], 1, "Better: `WHERE id > last ORDER BY id LIMIT 20`."],
  ["o", `import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE p(id INT, stock INT)")
db.execute("INSERT INTO p VALUES (1, 2)")
out = []
for _ in range(3):
    c = db.execute("UPDATE p SET stock = stock - 1 WHERE id = 1 AND stock > 0")
    out.append(c.rowcount)
print(out, db.execute("SELECT stock FROM p").fetchone())`, ["[1, 1, 1] (-1,)","[1, 1, 0] 0","[1, 1, 0] (0,)","[2, 1, 0] (0,)"], 2, "The third finds no row that fits. fetchone returns a tuple."],
  ["o", `import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE t(x INT)")
db.commit()
try:
    with db:
        db.execute("INSERT INTO t VALUES (1)")
        raise ValueError
except ValueError:
    pass
with db:
    db.execute("INSERT INTO t VALUES (2)")
print(db.execute("SELECT x FROM t").fetchall())`, ["[(2,)]","[(1,), (2,)]","[]","[2]"], 0, "The with block takes back the first insert because of the exception and confirms the second."],
  ["o", `import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE u(name TEXT)")
db.executemany("INSERT INTO u VALUES (?)", [("ada",), ("bob",)])
n = "x' OR '1'='1"
a = db.execute(f"SELECT * FROM u WHERE name = '{n}'").fetchall()
b = db.execute("SELECT * FROM u WHERE name = ?", (n,)).fetchall()
print(len(a), len(b))`, ["0 0","2 2","0 2","2 0"], 3, "Formatted into the text, the input becomes SQL. As a parameter it stays a value."],
  ["o", `def mw(name, app):
    def layer(x):
        return f"{name}({app(x)})"
    return layer
app = lambda x: x.upper()
for n in ["gzip", "auth", "log"]:
    app = mw(n, app)
print(app("hi"))`, ["gzip(auth(log(HI)))","log(auth(gzip(HI)))","LOG(AUTH(GZIP(HI)))","log(auth(gzip(hi)))"], 1, "The one wrapped last is on the outside and sees the request first."],
  ["o", `def get_db():
    print("open", end=" ")
    try:
        yield "db"
    finally:
        print("close")
gen = get_db()
db = next(gen)
print("route uses", db, end=" ")
gen.close()`, ["open close route uses db","route uses db open close","open route uses db close","open route uses db"], 2, "A dependency with yield: the part before, the route, then finally."],
  ["o", `import json
class User:
    def __init__(self):
        self.name, self.password_hash = "ada", "x9"
def out(u, fields=("name",)):
    return json.dumps({k: v for k, v in vars(u).items() if k in fields})
u = User()
u.is_admin = True
print(out(u))`, ["{\"name\": \"ada\"}","{\"name\": \"ada\", \"is_admin\": true}","{\"name\": \"ada\", \"password_hash\": \"x9\"}","{'name': 'ada'}"], 0, "A list of allowed fields lets nothing new slip through. JSON has double quotes."],
  ["o", `from contextvars import ContextVar, copy_context
request = ContextVar("request", default=None)
def handle(path):
    request.set(path)
    return view()
def view():
    return request.get()
a = copy_context().run(handle, "/a")
b = copy_context().run(handle, "/b")
print(a, b, request.get())`, ["/a /b /b","/b /b None","None None None","/a /b None"], 3, "This is how `flask.request` works: one value per context, and nothing remains outside."],
  ["o", `done = set()
sent = []
def mail(order):
    if order in done:
        return "skip"
    sent.append(order)
    done.add(order)
    return "sent"
print([mail(o) for o in (1, 2, 1, 1)], sent)`, ["['sent', 'sent', 'sent', 'sent'] [1, 2, 1, 1]","['sent', 'sent', 'skip', 'skip'] [1, 2]","['sent', 'sent', 'skip', 'skip'] [1, 2, 1]","['skip', 'skip', 'sent', 'sent'] [1, 1]"], 1, "Idempotent: repeated deliveries do no harm."],
  ["o", `import base64, json
payload = base64.urlsafe_b64encode(json.dumps({"sub": 7}).encode()).rstrip(b"=")
token = b"header." + payload + b".signature"
part = token.split(b".")[1]
print(json.loads(base64.urlsafe_b64decode(part + b"=" * (-len(part) % 4))))`, ["an error, the key is missing","b'{\"sub\": 7}'","{'sub': 7}","{\"sub\": 7}"], 2, "A JWT is signed, not encrypted. Everybody can read the content without a key."],
  ["o", `queries = []
class Order:
    def __init__(self, i): self.i = i
    @property
    def customer(self):
        queries.append(self.i)
        return f"c{self.i}"
orders = [Order(i) for i in range(3)]
names = [o.customer for o in orders if o.customer != "c1"]
print(len(queries), names)`, ["3 ['c0', 'c2']","2 ['c0', 'c2']","6 ['c0', 'c2']","5 ['c0', 'c2']"], 3, "Three times for the condition and twice for the result. Lazy access hides queries."],
  ["o", `from urllib.parse import urlencode, parse_qs
q = urlencode({"q": "a&b", "tag": ["x", "y"]}, doseq=True)
print(q, parse_qs(q)["tag"])`, ["q=a%26b&tag=x&tag=y ['x', 'y']","q=a&b&tag=x&tag=y ['x', 'y']","q=a%26b&tag=x,y ['x,y']","q=a%26b&tag=x&tag=y y"], 0, "The & in the value is encoded. A name may occur several times, so parse_qs gives lists."],
  ["o", `from http import HTTPStatus as H
def status(user, owner):
    if user is None:
        return H.UNAUTHORIZED
    return H.OK if user == owner else H.FORBIDDEN
print(status(None, 1).value, status(2, 1).value, status(1, 1) == 200)`, ["403 401 True","401 403 False","401 403 True","401 404 True"], 2, "HTTPStatus is an IntEnum, so it is equal to the number."],
  ["t", "“What happens from the click on Buy until the answer?”", "The browser sends a POST over HTTPS. A reverse proxy ends TLS and passes it to an application server such as uvicorn, which calls my application by ASGI. Middlewares give it an id, look at the login and measure the time. The router finds the function, the body is validated. A service opens a transaction, decreases the stock with a condition and stores the order. After the commit a job for the e-mail is put into the queue. The answer 201 with the new address goes back through the middlewares."],
  ["t", "“What is the N+1 problem, how do you find it, how do you repair it?”", "One query fetches a list, and then each row sends one more because a related object is loaded only at the access. With 100 rows it is 101. I find it by counting queries: Debug Toolbar, `echo=True`, the tracing, or a test with `assertNumQueries`. In Django I use `select_related` for single objects, that is a JOIN, and `prefetch_related` for lists, that is a second query with IN. In SQLAlchemy `joinedload` and `selectinload`. A test then guards the number."],
  ["t", "“When do you write async def in FastAPI and when def?”", "async def if everything that waits is awaited: httpx, an async database driver. The function then runs in the event loop, and a blocking call would stop all requests of the worker. With synchronous libraries I write def, FastAPI then runs the function in a thread pool of limited size. Mixing is the usual mistake: async def with a synchronous Session. If I need one synchronous call in an async route, I use `run_in_threadpool` or `asyncio.to_thread`. Calculations belong into a worker."],
  ["t", "“How do you prevent the last piece from being sold twice?”", "Not by reading, checking and writing in Python, since two requests can read the same stock, even inside a transaction at read committed. The simplest way is one statement: UPDATE stock minus 1 WHERE stock is greater than 0, then I look at the number of changed rows. If more logic is needed, I lock the row with SELECT FOR UPDATE, `select_for_update()` in Django. With rare conflicts a version column works, and the loser tries again. In addition a CHECK constraint stands in the table."],
  ["t", "“Explain the Session of SQLAlchemy.”", "It is the workplace for one task, in the web for one request. It holds objects in the identity map, so each row exists once as an object. It collects changes and sends them at flush, sorted by their dependencies. flush happens by itself before queries and at commit. commit makes permanent and marks the objects as expired, so the next access loads again. It is not made for several threads. The Engine with the pool, on the other hand, exists once per process and is shared."],
  ["t", "“Django, FastAPI or Flask?”", "It depends on the project and the team. With users, admin, forms and one relational database I take Django, since all this is ready and fits together. For an API with much waiting for other services or with WebSockets I take FastAPI, where validation and documentation come from the types; but ORM, login and admin I must choose myself. Flask for small services with an unusual structure. Speed of the framework is hardly ever decisive, the database takes much longer. What the team knows weighs heavily."],
  ["t", "“What does a job queue guarantee? How do you write good tasks?”", "Depending on the time of the confirmation: at most once, if the message is confirmed before the work, or at least once, if after it. Exactly once does not exist for effects outside. So I write idempotent tasks: check whether it is done, or a UNIQUE key. I pass ids, not objects, start the job only after the commit, set time limits and repeat only temporary errors with growing pauses and some chance in them. What fails finally goes to a dead letter queue, and I watch the length of the queue."],
  ["t", "“Session cookie or JWT?”", "With a session the state lies on the server, the browser has only a random key. I can end it at once, and that is why I take it for a normal website, with HttpOnly, Secure and SameSite, plus CSRF protection. A JWT carries signed data and can be checked by several services without a shared store. In return it stays valid until it expires, so it lives for a few minutes and is renewed with a refresh token that can be blocked. It is readable by everybody, so no secrets in it. For APIs between services it fits."],
  ["t", "“How do you change a table in a running system?”", "In steps that fit the old and the new code, since both run at the same time during a deployment. For renaming a column: add the new one, allowed to be empty; deploy code that writes both; copy the old rows in small blocks; deploy code that reads the new one; then remove the old. An index in PostgreSQL I create with CONCURRENTLY, so that writing is not blocked. Migrations are files in git and are tested with a copy of realistic size. A lock timeout protects against long waiting."],
  ["t", "“The database reports too many connections. How do you go about it?”", "I calculate: servers times workers times pool size including overflow. That is quickly several hundred, and PostgreSQL allows 100 by default. Then I look at `pg_stat_activity`: how many are active, how many are “idle in transaction”? The latter are a mistake in the code, for example a call to another service while a transaction is open. I make the pools smaller, since a synchronous worker needs hardly more than one, and put PgBouncer in front. Raising the limit costs memory and only postpones the problem."],
  ["c", "A small router", "Write `class Router` with `add(method, path, handler)` and `handle(method, path)`. Paths may contain `<name>` and `<int:name>`. `handle` returns `(200, result)`, the handler gets the parts as keyword arguments. Unknown path: `(404, None)`. Known path with another method: `(405, sorted list of allowed methods)`. Fixed parts win against placeholders, regardless of the order of adding.", `class Router:
    def __init__(self):
        self.routes = {}
    def add(self, method, path, handler):
        self.routes[method, path] = handler
    def handle(self, method, path):
        if (method, path) in self.routes:
            return 200, self.routes[method, path]()
        return 404, None`, `r = Router()
r.add("GET", "/users/<int:id>", lambda id: ("user", id))
r.add("DELETE", "/users/<int:id>", lambda id: ("gone", id))
r.add("GET", "/users/me", lambda: "me")
r.add("GET", "/files/<name>/lines/<int:n>", lambda name, n: (name, n))
r.add("GET", "/files/<name>", lambda name: name)
r.add("GET", "/files/readme", lambda: "fixed")
r.add("GET", "/", lambda: "home")
assert r.handle("GET", "/") == (200, "home")
assert r.handle("GET", "/users/7") == (200, ("user", 7)), "int, not text"
assert r.handle("GET", "/users/me") == (200, "me")
assert r.handle("GET", "/users/abc") == (404, None), "no number"
assert r.handle("DELETE", "/users/7") == (200, ("gone", 7))
assert r.handle("POST", "/users/7") == (405, ["DELETE", "GET"])
assert r.handle("GET", "/files/a.txt/lines/3") == (200, ("a.txt", 3))
assert r.handle("GET", "/files/a.txt") == (200, "a.txt")
assert r.handle("GET", "/files/readme") == (200, "fixed"), "fixed parts win"
assert r.handle("GET", "/files") == (404, None)
assert r.handle("GET", "/files/a/b") == (404, None)`, `class Router:
    def __init__(self):
        self.routes = []

    def add(self, method, path, handler):
        parts = path.strip("/").split("/")
        self.routes.append((method, parts, handler))
        self.routes.sort(key=lambda r: [p.startswith("<") for p in r[1]])

    @staticmethod
    def _match(pattern, parts):
        if len(pattern) != len(parts):
            return None
        found = {}
        for want, got in zip(pattern, parts):
            if not want.startswith("<"):
                if want != got:
                    return None
            elif want.startswith("<int:"):
                if not (got.isascii() and got.isdigit()):
                    return None
                found[want[5:-1]] = int(got)
            elif not got:
                return None
            else:
                found[want[1:-1]] = got
        return found

    def handle(self, method, path):
        parts, allowed = path.strip("/").split("/"), set()
        for m, pattern, handler in self.routes:
            args = self._match(pattern, parts)
            if args is None:
                continue
            if m == method:
                return 200, handler(**args)
            allowed.add(m)
        return (405, sorted(allowed)) if allowed else (404, None)`],
  ["c", "Dependencies with an end", "Write `solve(handler, providers)`: the parameter names of `handler` are looked up in `providers` (name → function), whose own parameters are resolved in the same way. Each provider runs at most once per call. If a provider is a generator function, the yielded value counts, and after the handler it is finished, in the opposite order, even if the handler raises. An unknown name raises `LookupError(name)`.", `import inspect

def solve(handler, providers):
    args = {n: providers[n]() for n in inspect.signature(handler).parameters}
    return handler(**args)`, `log = []
def config():
    log.append("config")
    return {"url": "db"}
def db(config):
    log.append("open")
    try:
        yield config["url"] + "!"
    finally:
        log.append("close")
def cache():
    log.append("cache on")
    yield {}
    log.append("cache off")
def user(db, config):
    return "ada@" + db
P = {"config": config, "db": db, "cache": cache, "user": user}
def handler(user, db, cache):
    log.append("handler")
    return user, db, cache
assert solve(handler, P) == ("ada@db!", "db!", {})
assert log == ["config", "open", "cache on", "handler", "cache off", "close"], log
log.clear()
def bad(db):
    raise ValueError("x")
try:
    solve(bad, P)
    raise SystemExit("the error must come out")
except ValueError:
    pass
assert log == ["config", "open", "close"], "closed despite the error"
log.clear()
def unknown(db, nothing): ...
try:
    solve(unknown, P)
    raise SystemExit("LookupError")
except LookupError as e:
    assert e.args == ("nothing",)
assert log[-1] == "close", "what was opened gets closed"
assert solve(lambda: 5, P) == 5`, `import inspect

def solve(handler, providers):
    values, open_ones = {}, []

    def args(f):
        return {n: value(n) for n in inspect.signature(f).parameters}

    def value(name):
        if name not in values:
            if name not in providers:
                raise LookupError(name)
            f = providers[name]
            result = f(**args(f))
            if inspect.isgeneratorfunction(f):
                open_ones.append(result)
                result = next(result)
            values[name] = result
        return values[name]

    try:
        return handler(**args(handler))
    finally:
        for gen in reversed(open_ones):
            next(gen, None)`],
  ["c", "Retry only what helps", "Write the decorator `retry(times, on, sleep, base=1, limit=30)`: the function is tried at most `times` times. Only exceptions of the types in `on` lead to a new attempt, all others come out at once. Before attempt 2, 3, 4 … call `sleep(min(limit, base * 2 ** k))` with k = 0, 1, 2 … After the last attempt the exception comes out, without sleeping again. An exception with an attribute `retry_after` uses this pause instead (without the limit). Name and docstring stay.", `import time

def retry(times, on, sleep, base=1, limit=30):
    def deco(f):
        def inner(*args):
            for _ in range(times):
                try:
                    return f(*args)
                except Exception:
                    sleep(base)
        return inner
    return deco`, `pauses, calls = [], []
def make(errors, **kw):
    pauses.clear(); calls.clear()
    it = iter(errors)
    @retry(4, (ConnectionError, TimeoutError), pauses.append, **kw)
    def fetch(x, *, y=0):
        "Fetches."
        calls.append((x, y))
        e = next(it, None)
        if e:
            raise e
        return x + y
    return fetch
f = make([])
assert f(1, y=2) == 3 and pauses == [] and f.__name__ == "fetch" and f.__doc__ == "Fetches."
f = make([ConnectionError(), TimeoutError()])
assert f(5) == 5 and pauses == [1, 2] and calls == [(5, 0)] * 3
f = make([ConnectionError(str(i)) for i in range(9)], base=10, limit=15)
try:
    f(1)
    raise SystemExit("must raise at the end")
except ConnectionError as e:
    assert str(e) == "3", "the last error"
assert len(calls) == 4 and pauses == [10, 15, 15], pauses
f = make([ValueError("bad input")])
try:
    f(1)
    raise SystemExit("must raise")
except ValueError:
    assert len(calls) == 1 and pauses == [], "no second attempt"
slow = TimeoutError(); slow.retry_after = 90
f = make([slow, TimeoutError()])
assert f(1) == 1 and pauses == [90, 2], pauses`, `import functools

def retry(times, on, sleep, base=1, limit=30):
    def deco(f):
        @functools.wraps(f)
        def inner(*args, **kw):
            for k in range(times):
                try:
                    return f(*args, **kw)
                except on as e:
                    if k == times - 1:
                        raise
                    pause = getattr(e, "retry_after", None)
                    sleep(min(limit, base * 2 ** k) if pause is None else pause)
        return inner
    return deco`],
],
/* == end interview-web-python == */
/* == interview-python-output == */
'interview-python-output': [
  ["m", "Why does `x = [3, 1].sort()` give None?", ["The list is too short","sort changes the list in place and returns None","sort needs a key","x is only filled later"], 1, "`sorted([3, 1])` returns a new list."],
  ["m", "What decides whether two values are the same key of a dict?", ["Their type","Their id","Equal hash and `==`","Their text"], 2, "So 1, 1.0 and True are one key."],
  ["m", "When is the default value in `def f(x=[])` made?", ["At each call","At the first call","When f is called without x","Once, when `def` is executed"], 3, "That is why the list grows from call to call."],
  ["m", "`fs = [lambda: i for i in range(3)]`. Why do all give 2?", ["They share the variable i, which is 2 at the end","Lambdas only keep the last call","range is lazy","i is a copy of 3"], 0, "The closure holds the variable, not the value. `lambda i=i: i` keeps the value."],
  ["m", "What does `a = b = []` make?", ["Two lists","One list with two names","A SyntaxError","A list and a copy of it"], 1, "An append by one name is visible by the other."],
  ["m", "A function contains `x = 2` in its last line. What is x in its first line?", ["The global x","None","Local, and without a value yet","2"], 2, "Reading it raises an UnboundLocalError. The scope holds for the whole function."],
  ["m", "What does `finally: x = 2` change after `return x`?", ["The return value becomes 2","A SyntaxError","finally does not run any more","Nothing in the return value, it was already fixed"], 3, "Only a change of the object itself, such as append, would be visible."],
  ["m", "When does the `else` of a for loop run?", ["If the loop ended without `break`","If the loop had no round","After each round","If there was an exception"], 0, "With an empty source it runs as well."],
  ["m", "Which statement about `\"abc\".strip(\"ca\")` is right?", ["It removes the word ca","It removes only spaces","It removes the characters c and a from both ends","It raises an error"], 2, "The result is \"b\". For words there are removeprefix and removesuffix."],
  ["m", "What does `print([obj])` use for obj?", ["`__str__`","`__repr__`","`__format__`","`__name__`"], 1, "Containers show the repr of their entries."],
  ["m", "`self.n += 1`, and n stands only in the class. What happens?", ["The class attribute grows for all","An AttributeError","Both grow","It is read from the class and written into the object"], 3, "An assignment by self. always goes into the object."],
  ["m", "What does `False == False in [False]` mean?", ["`(False == False) in [False]`","`False == (False in [False])`","`False == False and False in [False]`","It is a SyntaxError"], 2, "Comparisons are chained, `in` belongs to them. Both forms with brackets would give False."],
  ["m", "A generator is given to `sum` twice. What does the second give?", ["0, it is used up","The same sum","StopIteration","None"], 0, "A generator runs only once. Use a list if you need the values again."],
  ["m", "What does `or` return?", ["Always True or False","The last value","The first value that counts as true, otherwise the last one","The bigger value"], 2, "`0 or \"\" or 5` gives 5, `0 or \"\"` gives \"\"."],
  ["m", "What does the slice `\"abc\"[10:]` give?", ["IndexError","None","\"c\"","An empty string"], 3, "Slices are cut to the length. A single index would raise."],
  ["m", "In which order does `i = a[i] = 1` fill its targets?", ["From right to left","From left to right, after the right side was worked out","At the same time","It is not laid down"], 1, "i is already 1 when a[i] is filled."],
  ["m", "Why is `round(2.5)` equal to 2?", ["A bug","Because of the error of the float","Exactly in the middle Python rounds to the even number","round cuts off"], 2, "2.5 is exact in binary. So rounding errors do not add up in one direction."],
  ["m", "Which copy shares no inner list with the original?", ["`copy.deepcopy(a)`","`a[:]`","`list(a)`","`a.copy()`"], 0, "The other three copy only the outer level."],
  ["m", "What is wrong with `for x in a: if x < 3: a.remove(x)`?", ["remove needs an index","It runs for ever","Nothing","After each removal one entry is skipped"], 3, "The loop counts positions. Better: `a = [x for x in a if x >= 3]`."],
  ["m", "You are not sure about the output. What is best in an interview?", ["Give an answer quickly without a reason","Name the rule on which it depends, decide, and offer to run it","Say that such code is bad and not answer","Ask for another task"], 1, "The way counts more than the hit."],
  ["o", `def f(n, seen=[]):
    seen.append(n)
    return len(seen)
print(f(1), f(2, []), f(3), f.__defaults__)`, ["1 1 1 ([],)","1 1 2 ([1, 3],)","1 1 3 ([1, 2, 3],)","1 2 3 ([1, 2, 3],)"], 1, "The second call brings its own list. The other two share the default."],
  ["o", `a = [1, 2, 3]
b = a
a = a + [4]
b += [5]
a[0] = 9
print(a, b)`, ["[9, 2, 3, 4] [1, 2, 3, 5]","[9, 2, 3, 4, 5] [9, 2, 3, 4, 5]","[9, 2, 3, 4] [9, 2, 3, 5]","[1, 2, 3, 4] [1, 2, 3, 5]"], 0, "With + the name a moves to a new list. From then on the two are separate."],
  ["o", `def f():
    for i in range(3):
        try:
            if i == 1:
                return i
        finally:
            print("f", end=" ")
    return "end"
print(f())`, ["f 1","f f f end","f f end","f f 1"], 3, "Rounds 0 and 1 both run finally, then the return goes on."],
  ["o", `x = 1
def outer():
    x = 2
    def a():
        global x
        x = 3
    def b():
        nonlocal x
        x = 4
    a()
    print(x, end=" ")
    b()
    print(x, end=" ")
outer()
print(x)`, ["3 4 4","2 4 1","2 4 3","3 4 3"], 2, "global changes the x of the module, nonlocal the one of outer."],
  ["o", `print([] or {} or (), 1 and [] and 5, not "" and "x")`, ["() [] True","() [] x","[] [] x","() 5 x"], 1, "All three are false, so `or` gives the last. `not \"\"` is True, so `and` gives \"x\"."],
  ["o", `d = {}
for w in ["b", "a", "b", "c"]:
    d[w] = d.pop(w, 0) + 1
print(list(d), d["b"])`, ["['a', 'b', 'c'] 2","['b', 'a', 'c'] 2","['a', 'b', 'c'] 1","['b', 'a', 'b', 'c'] 2"], 0, "pop takes the key out, so the assignment puts it at the end."],
  ["o", `class A:
    def __init__(self, n):
        self.n = n
    def __repr__(self):
        return f"A{self.n}"
    def __lt__(self, o):
        return self.n > o.n
xs = [A(1), A(3), A(2)]
print(sorted(xs), max(xs), A(1) > A(2))`, ["[A1, A2, A3] A3 False","[A3, A2, A1] A3 False","[A3, A2, A1] A1 False","[A3, A2, A1] A1 True"], 3, "Here “smaller” means a bigger n. `>` is turned round and asks A(2) < A(1)."],
  ["o", `def g():
    x = yield 1
    print("got", x, end=" ")
    y = yield 2
    print("got", y, end=" ")
i = g()
print(next(i), i.send("a"), next(i, "end"))`, ["1 got a 2 got None end","1 2 end got a got None","got a got None 1 2 end","got None got a 1 2 end"], 2, "All arguments are worked out before the outer print writes. next sends None."],
  ["o", `a = [[]] * 3
a[0].append(1)
a[1] = [2]
a[2].append(3)
print(a)`, ["[[1], [2], [3]]","[[1, 3], [2], [1, 3]]","[[1, 3], [2, 3], [1, 3]]","[[1], [2], [1, 3]]"], 1, "Place 1 gets a list of its own. Places 0 and 2 still share theirs."],
  ["o", `try:
    try:
        raise KeyError("a")
    finally:
        print("one", end=" ")
        int("x")
except KeyError:
    print("key")
except ValueError as e:
    print("value", type(e.__context__).__name__)`, ["one value KeyError","one key","one value NoneType","value KeyError"], 0, "The error in finally replaces the first one, which hangs on it as __context__."],
  ["o", `s = "hello"
print(s[-3:-1], s[::2], s[3:1], s[3:1:-1] + "|")`, ["ll hlo l|","llo hlo  ll|","ll hlo l ll|","ll hlo  ll|"], 3, "From position 2 up to 4. s[3:1] is empty, backwards it gives positions 3 and 2."],
  ["o", `class A:
    x = 1
class B(A): pass
class C(A): pass
B.x = 2
A.x = 3
c = C()
c.x += 1
print(A.x, B.x, C.x, c.x)`, ["3 3 3 4","4 2 4 4","3 2 3 4","3 2 1 2"], 2, "B has its own x, C looks into A. The += reads 3 and writes 4 into the object."],
  ["t", "“How do you go about a question of the kind: what does this print?”", "I read slowly and in a fixed order. First I draw which name points at which object. Then I determine what runs when: defaults at def, the body at the call, the class body at once. For each operation I ask whether it changes the object or makes a new one. At the end I think of what print shows, str or repr. I speak while doing so, and if I am not sure, I name the rule on which it depends. Then I say how I would write the code more clearly."],
  ["t", "“Why is a list as a default value a problem? Is it ever useful?”", "The default is evaluated once, when `def` is executed, and lies in `f.__defaults__`. If the function changes the list, all later calls see it. The repair: default None and a new list in the body. A changeable default is harmless if it is never changed, but then a tuple is clearer. Some use it on purpose as a small cache, but `functools.cache` says that better. ruff finds it with the rule B006."],
  ["t", "“Explain why three lambdas from a loop all return the same.”", "Each lambda remembers the variable and not its value at the time of creation. The loop has only one variable i, and when the functions are called later, it holds the last value. I repair it by fixing the value: `lambda i=i: i`, since a default is evaluated at once, or `functools.partial(f, i)`, or a function that returns a function, because each call creates a scope of its own. The error is typical for buttons and callbacks. ruff finds it with B023."],
  ["t", "“What is the difference between `a += b` and `a = a + b`?”", "`a + b` always creates a new object, and the name a is moved to it. `a += b` calls `__iadd__`, if the type has it. A list extends itself in place, and all other names of this list see it. Numbers, strings and tuples have no `__iadd__`, so there it is the same as a = a + b. In addition list += takes every iterable, list + only a list. And with `t[0] += [1]` in a tuple the list grows although a TypeError comes."],
  ["t", "“When does finally run, and what happens with return?”", "It always runs when the try block is left: normally, by an exception, by return, break or continue. With `return x` the value is worked out first, then finally runs, then the function returns. An assignment to x in finally no longer changes the result, a change of the object does. If finally itself contains return, it replaces the value and even swallows an exception. That is why I never write it, and since 3.14 Python gives a warning."],
  ["t", "“Why is 0.1 + 0.2 not equal to 0.3? What do you do about it?”", "Floats store binary fractions with 53 bits. 0.1 has no finite binary form, like one third in decimal, so the nearest number is stored. The small errors add up and become visible in the last place. For comparing I use `math.isclose`, with an absolute tolerance near zero. For money I take Decimal, created from strings, or whole cents. That is no speciality of Python, Java and JavaScript have the same numbers by IEEE 754."],
  ["t", "“What is the difference between a shallow and a deep copy?”", "A shallow copy, for example `a[:]`, `list(a)`, `dict(d)` or `copy.copy`, makes a new outer container with references to the same inner objects. A change in an inner list is visible in both. `copy.deepcopy` copies everything below as well and remembers what it has already copied, so that cycles work. It is slow and also copies things that one would rather share. Often it is better to build new data on purpose, or to use objects that cannot be changed."],
  ["t", "“How do chained comparisons work, and where are they dangerous?”", "`a < b < c` means `a < b and b < c`, but b is evaluated only once, and c not at all if the first part is false. This holds for all comparisons, thus also for ==, !=, is and in. So `1 < x < 10` is good style. Dangerous are mixtures: `x == y in z` means x == y and y in z, and `a != b != c` does not say that a and c are different. In such cases I write brackets or the long form."],
  ["t", "“Where does Python look for an attribute, and what follows for class attributes?”", "In simple terms first in the object, then in the class and its parents; data descriptors such as property come before the object. An assignment by self, on the other hand, always writes into the object. So a number in the class works as a default value, since `self.n += 1` creates an entry in the object. A list in the class is shared, because append does not assign anything but changes it. So I create changeable things in `__init__`, or with `default_factory` in a dataclass."],
  ["t", "“What do you think of such puzzles in interviews?”", "They show whether somebody knows the model behind the language: names and objects, the time of evaluation, scopes. For this they are good, if one may explain the way. The result alone says little, since one can learn puzzles by heart and nobody writes such code. In the daily work a linter finds most of these traps. If I ask them myself, I choose cases that really cause errors, such as the default list or the closure in a loop, and I ask for the repair."],
  ["c", "The puzzle machine", "Write `run(src)`: executes the program text and returns what it prints, without blanks and line breaks at the end. If it raises an exception, its class name follows as a last line. Each run starts with empty names, and afterwards `print` works normally again. `exit()` in the text must not end your program either.", `def run(src):
    exec(src)`, `import sys
before = sys.stdout
assert run("print(1)\\nprint('a', end=' ')") == "1\\na"
assert run("x = 1") == ""
assert run("print('go')\\n1 / 0") == "go\\nZeroDivisionError"
assert run("[][1]") == "IndexError"
assert run("a = 5\\nprint(a)") == "5"
assert run("print(a)") == "NameError", "names must not remain"
assert run("if") == "SyntaxError"
assert run("raise SystemExit") == "SystemExit"
assert run("def f(): return g()\\ndef g(): return 7\\nprint(f())") == "7"
assert run("print([x for x in range(3)], __name__)") == "[0, 1, 2] __main__"
assert run("print('  x')") == "  x", "blanks at the beginning stay"
assert sys.stdout is before`, `import contextlib
import io

def run(src):
    out = io.StringIO()
    error = ""
    with contextlib.redirect_stdout(out):
        try:
            exec(src, {"__name__": "__main__"})
        except BaseException as e:
            error = type(e).__name__
    text = out.getvalue()
    if error:
        text += ("\\n" if text and not text.endswith("\\n") else "") + error
    return text.rstrip()`],
  ["c", "The fixed copies", "Repair four functions without changing their names and parameters by position. `add(x, xs)`: appends to a new list if none is given. `rows(n, m)`: n separate rows of m zeros. `makers(n)`: functions that return 0 … n−1. `without(xs, bad)`: a new list without the entries that are in `bad`; xs stays unchanged.", `def add(x, xs=[]):
    xs.append(x)
    return xs

def rows(n, m):
    return [[0] * m] * n

def makers(n):
    return [lambda: i for i in range(n)]

def without(xs, bad):
    for x in xs:
        if x in bad:
            xs.remove(x)
    return xs`, `assert add(1) == [1] and add(2) == [2]
mine = [0]
assert add(1, mine) is mine and mine == [0, 1], "a given list is changed"
empty = []
assert add(1, empty) is empty, "an empty list is a list too"
r = rows(3, 2)
r[0][0] = 1
assert r == [[1, 0], [0, 0], [0, 0]], r
fs = makers(4)
assert [f() for f in fs] == [0, 1, 2, 3]
assert makers(0) == []
xs = [1, 1, 2, 2, 3]
assert without(xs, {1, 2}) == [3], without(xs, {1, 2})
assert xs == [1, 1, 2, 2, 3], "the original stays"
assert without([1, 2], []) == [1, 2]`, `def add(x, xs=None):
    if xs is None:
        xs = []
    xs.append(x)
    return xs

def rows(n, m):
    return [[0] * m for _ in range(n)]

def makers(n):
    return [lambda i=i: i for i in range(n)]

def without(xs, bad):
    return [x for x in xs if x not in bad]`],
  ["c", "Who is shared?", "Write `shared(a, b)`: returns how many different changeable objects (lists, dicts, sets) can be reached from both values. Go through lists, tuples, sets and through keys and values of dicts. Cycles must not hang. So `shared(a, a[:])` is 0 for a flat list, and 1 for `[[1]]`.", `def shared(a, b):
    return sum(1 for x in a for y in b if x is y)`, `import copy
a = [1, 2, 3]
assert shared(a, a[:]) == 0, "numbers do not count"
assert shared(a, a) == 1
x = [[1], {"k": [2]}, (3, [4])]
assert shared(x, x[:]) == 4, shared(x, x[:])
assert shared(x, copy.deepcopy(x)) == 0
r = [[0]] * 3
assert shared(r, r[:]) == 1, "the same object counts once"
assert shared([[]], [[]]) == 0, "equal is not the same"
c = []
c.append(c)
assert shared(c, [c]) == 1, "a cycle"
s = {1}
assert shared({"a": s}, (s,)) == 1
deep = inner = []
for _ in range(5000):
    deep = [deep]
assert shared(deep, [inner]) == 1, "deep nesting"
assert shared(1, "x") == 0`, `def shared(a, b):
    def reach(root):
        seen, todo = {}, [root]
        while todo:
            x = todo.pop()
            if not isinstance(x, (list, tuple, set, frozenset, dict)) or id(x) in seen:
                continue
            seen[id(x)] = isinstance(x, (list, dict, set))
            todo.extend(x)
            if isinstance(x, dict):
                todo.extend(x.values())
        return {i for i, changeable in seen.items() if changeable}
    return len(reach(a) & reach(b))`],
],
/* == end interview-python-output == */
/* == interview-python-vs-java == */
'interview-python-vs-java': [
  ["m", "What is the counterpart of Java’s `a.equals(b)` in Python?", ["`a is b`","`a == b`","`a.equals(b)`","`id(a) == id(b)`"], 1, "`==` calls `__eq__`. Java’s `==` for objects corresponds to `is`."],
  ["m", "Why is a pure loop over numbers usually much faster in Java?", ["Java has no bytecode","Python has no loops in C","The JVM compiles hot code to machine code while running","Java does not check any types"], 2, "CPython interprets bytecode, each number is an object. PyPy with its JIT is closer to Java."],
  ["m", "What does `-7 % 3` give in Java and in Python?", ["−1 and 2","2 and 2","−1 and −1","1 and −2"], 0, "In Java the remainder has the sign of the left number, in Python that of the right one."],
  ["m", "What happens in Java with `int x = 2147483647; x++;`?", ["An exception","x becomes a long","x stays the same","x silently becomes −2147483648"], 3, "Python’s int has no upper limit."],
  ["m", "What is closest to a Java `record`?", ["A normal class with getters","`@dataclass(frozen=True)`","A dict","An ABC"], 1, "Both generate the constructor, comparison, hash and a readable text."],
  ["m", "How is overloading replaced in Python?", ["By several `def` with the same name","By checked types","By default values, keyword arguments or `singledispatch`","It is available in the same way"], 2, "A second def with the same name replaces the first one."],
  ["m", "What is the counterpart of `try (var in = …)`?", ["`with … as f:`","`try … else`","`del f`","`finally: gc.collect()`"], 0, "AutoCloseable corresponds to `__enter__` and `__exit__`."],
  ["m", "Which kind of exception exists in Java but not in Python?", ["Exceptions with a cause","Exceptions of one’s own","Several types in one catch","Checked exceptions that must be caught or declared"], 3, "In Python the docstring and tests say what a function raises."],
  ["m", "A class from a foreign package has a fitting method `pay`. Your function wants a `Payable`. What is needed in Python?", ["An adapter that implements the interface","Nothing; with a Protocol the checker accepts it as well","A subclass of both","A cast"], 1, "Structural typing: the ability counts, not the declaration."],
  ["m", "Which statement about the memory is right?", ["Both count references","Java frees at once, CPython later","CPython mostly frees at once by counting, Java sometime later by tracing","Python has no garbage collector"], 2, "CPython additionally has a collector for cycles."],
  ["m", "What does a HashMap not guarantee, but a dict does?", ["Quick lookup","Unique keys","Any key type","The order of insertion"], 3, "In Java LinkedHashMap does this."],
  ["m", "What replaces `TreeMap` in Python’s standard library?", ["Nothing directly; `bisect` on a sorted list, or a package","`dict`","`OrderedDict`","`heapq`"], 0, "OrderedDict keeps the insertion order, not the sorted one. sortedcontainers is the usual package."],
  ["m", "`stream().filter(p).map(f).toList()` is in good Python …", ["`map(f, filter(p, xs))`","a class with two methods","`[f(x) for x in xs if p(x)]`","`for i in range(len(xs))`"], 2, "map and filter exist too, but give lazy objects and read less well."],
  ["m", "What do virtual threads and asyncio have in common?", ["Both need `await`","Many waiting tasks share a few system threads","Both make calculations parallel","Both need the GIL"], 1, "With virtual threads one writes ordinary blocking code, in asyncio the switch is visible."],
  ["m", "How do you use eight cores for a calculation in ordinary CPython?", ["With eight threads","With eight virtual threads","With asyncio","With processes, or a library that calculates outside the interpreter"], 3, "In Java threads or a parallel stream would be enough."],
  ["m", "What does one write in Python instead of prepared getters and setters?", ["A public attribute, later a `property` if a rule is needed","`get_x` and `set_x`","`__x` with a method for each","Nothing can be read from outside"], 0, "The callers still write `obj.x`, so nothing has to be prepared."],
  ["m", "What corresponds most closely to `pom.xml`?", ["`requirements.txt` in the home directory","`__init__.py`","`pyproject.toml`","`setup.exe`"], 2, "uv or Poetry read it, and a lock file fixes the exact versions."],
  ["m", "`Integer a = 128, b = 128; a == b` gives in Java …", ["true","false, since they are two objects","an exception","it does not compile"], 1, "Only −128 to 127 are kept ready. Always use equals."],
  ["m", "A Java shop needs recommendations from a machine learning model. What is reasonable?", ["Rewrite the shop in Python","Train the model in Java at any price","Copy the Python code into Java","A small Python service with a clear border, for example HTTP"], 3, "Each language does what it is good at. The border is described by a contract."],
  ["m", "What typically betrays a Java habit in Python code?", ["Comprehensions","A class `StringUtils` with only static methods","Functions in a module","`with open(…)`"], 1, "A module with functions does the same without the class around it."],
  ["o", `def java_mod(a, b):
    r = abs(a) % abs(b)
    return -r if a < 0 else r
print(java_mod(-7, 3), -7 % 3, java_mod(7, -3), 7 % -3)`, ["-1 2 -1 -2","2 2 1 -2","-1 2 1 -2","-1 -1 1 1"], 2, "Java takes the sign of the left number, Python that of the right one."],
  ["o", `class P:
    def area(self, w):
        return w * w
    def area(self, w, h):
        return w * h
try:
    print(P().area(2, 3), end=" ")
    print(P().area(2))
except TypeError:
    print("TypeError")`, ["6 TypeError","6 4","TypeError","4 TypeError"], 0, "The second def replaces the first. There is no overloading."],
  ["o", `class A:
    def __init__(self):
        self.__pin = 7
a = A()
print(hasattr(a, "__pin"), a._A__pin)`, ["True 7","False AttributeError","True None","False 7"], 3, "Two underscores only rename. It is a protection against clashes, not against access."],
  ["o", `def i32(x):
    return (x + 2**31) % 2**32 - 2**31
low, high = 1_500_000_000, 1_600_000_000
print((low + high) // 2 == i32(low + high) // 2, i32(low + high) < 0)`, ["True False","False True","True True","False False"], 1, "In Java this sum overflows. That was a famous bug in the binary search."],
  ["o", `from functools import singledispatch
@singledispatch
def show(x):
    return "other"
@show.register
def _(x: int):
    return "int"
@show.register
def _(x: list):
    return "list"
print(show(1), show([]), show("a"), show(True))`, ["int list other other","other other other other","int list other int","int list str bool"], 2, "bool is a subclass of int. The choice is made by the first argument, at run time."],
  ["o", `from collections import defaultdict
words = ["ant", "bee", "ape", "cat", "bat"]
g = defaultdict(list)
for w in words:
    g[w[0]].append(w)
print({k: len(v) for k, v in g.items()}, "z" in g)`, ["{'a': 2, 'b': 2, 'c': 1} False","{'a': 2, 'b': 2, 'c': 1} True","{'b': 2, 'a': 2, 'c': 1} False","{'a': 3, 'b': 1, 'c': 1} False"], 0, "Like groupingBy with counting. `in` does not create an entry, only `g[\"z\"]` would."],
  ["o", `from dataclasses import dataclass, replace
@dataclass(frozen=True)
class P:
    x: int
    y: int = 0
p = P(1)
q = replace(p, y=5)
print(p == P(1, 0), p is P(1, 0), q, hash(p) == hash(P(1)))`, ["True True P(x=1, y=5) True","False False P(x=1, y=5) False","True False P(1, 5) True","True False P(x=1, y=5) True"], 3, "Like a record: compared by content, equal hash, and replace instead of a “wither”."],
  ["o", `def read(d, k):
    try:
        v = d[k]
    except KeyError:
        return "none"
    else:
        return v * 2
    finally:
        print("done", end=" ")
print(read({"a": 2}, "a"), read({}, "a"))`, ["4 none done done","done done 4 none","done 4 done none","done done 2 none"], 1, "finally runs in each call, and both calls are finished before the outer print writes."],
  ["o", `class Temp:
    def __init__(self, c):
        self.c = c
    @property
    def f(self):
        return self.c * 9 / 5 + 32
t = Temp(100)
t.c = 0
try:
    print(t.f, end=" ")
    t.f = 5
except AttributeError:
    print("read only")`, ["212.0 read only","32 read only","32.0 read only","32.0 5"], 2, "A property without a setter can only be read. `/` always gives a float."],
  ["o", `names = ["Bo", "al", "Cy"]
print(sorted(names), sorted(names, key=str.lower), max(names, key=len))`, ["['Bo', 'Cy', 'al'] ['al', 'Bo', 'Cy'] Bo","['al', 'Bo', 'Cy'] ['al', 'Bo', 'Cy'] Bo","['Bo', 'Cy', 'al'] ['al', 'Bo', 'Cy'] Cy","['Bo', 'Cy', 'al'] ['Bo', 'Cy', 'al'] al"], 0, "`key=` corresponds to Comparator.comparing. With equal keys max takes the first."],
  ["o", `class Money:
    def __init__(self, c): self.c = c
    def __eq__(self, o): return isinstance(o, Money) and self.c == o.c
a, b = Money(5), Money(5)
print(a == b, a in [b], end=" ")
try:
    print({a: 1}[b])
except TypeError:
    print("unhashable")`, ["True True 1","False False unhashable","True False unhashable","True True unhashable"], 3, "Java would silently lose the entry without hashCode. Python refuses the key."],
  ["o", `xs = [1, 2, 3, 4]
s = (x * x for x in xs if x % 2 == 0)
xs.append(6)
print(sum(s), list(s), len("😀"))`, ["20 [] 1","56 [] 1","56 [4, 16, 36] 1","20 [] 2"], 1, "Lazy like a stream: the 6 is still seen. And it can be used only once."],
  ["t", "“You know Java and Python. What is the most important difference?”", "I name three axes. Types: Java binds them to the variable and checks when compiling, Python binds them to the object, and a separate tool checks the hints. Running: the JVM turns hot code into machine code, CPython interprets and leaves heavy work to libraries in C or Rust. Concurrency: Java threads calculate in parallel, in Python the GIL prevents that, so processes for calculating and asyncio for waiting. In daily work this means: Python gets quicker to a first result, Java gives more safety when a big system is rebuilt."],
  ["t", "“Compare `==` in Java and in Python.”", "In Java `==` compares primitive values by content, but objects by identity; for the content there is `equals`. In Python `==` calls `__eq__`, that is, compares content, and `is` compares identity, which I use only for None and other unique objects. Both have a cache for small numbers which makes the wrong operator seem to work: Integer from −128 to 127 in Java, small ints in CPython. If I override equality, I need the fitting hash as well, in both languages."],
  ["t", "“How does memory management differ?”", "The JVM follows references from the roots and frees everything it does not reach, by generations and mostly beside the program. When this happens is open, and the heap has an upper limit, `-Xmx`. CPython counts references and frees at once at zero; only for cycles there is an additional collector. This is predictable, but costs something at each assignment and needs a lock, one reason for the GIL. In both I close files and connections explicitly, with `with` or try-with-resources, and leaks are mostly forgotten maps."],
  ["t", "“Virtual threads or asyncio: compare them.”", "Both solve the same problem: very many tasks that mostly wait, with few system threads. With virtual threads, since Java 21, I write ordinary blocking code, and the JVM takes the thread off its carrier while it waits. Old libraries work mostly without a change, but races are possible everywhere. In asyncio the switch is visible at each await, so between two awaits nobody interferes. In return all code on the way must be async, and a single blocking call stops the loop. Neither makes calculations faster."],
  ["t", "“How do you translate a Java interface into Python?”", "It depends on the purpose. If I only want to say what a parameter must be able to do, I take a Protocol: classes fit without declaring it, and the type checker tests it. If I own a family of classes and want to share code or make sure at run time that no method is missing, I take an ABC with abstractmethod; it corresponds more to an abstract class. If there is only one method, a function as a parameter is often enough, like a functional interface with a lambda. In small scripts I do without all of it."],
  ["t", "“What did you have to unlearn when changing from Java to Python?”", "Getters and setters: I begin with attributes and take a property when a rule appears. Classes around everything: functions in a module are normal. Overloading and builders: keyword arguments with defaults replace them. Loops with an index: enumerate, zip and comprehensions. Looking first: often I try and catch the exception. On the other hand I had to learn to replace what the compiler did for me: type hints with a checker in the CI, and tests also for simple paths, because a typing error is noticed only when the line runs."],
  ["t", "“Why is Python used for machine learning although it is slow?”", "Because the slow part does not run in Python. NumPy, PyTorch and Polars calculate in C, C++, Rust or on the graphics card; Python only describes what is to be done. One call works on millions of numbers, so the time of the interpreter hardly counts. In addition there is quick trying out in notebooks, a short syntax and a very large ecosystem that has grown over years. It becomes slow only when someone writes a Python loop over single elements. Trained models can be exported, for example as ONNX, and used from Java."],
  ["t", "“When would you advise against Python?”", "If much calculation of one’s own is needed that no library offers, with fixed limits below a millisecond, or on small devices with little memory. If a very large team works for many years on one system and is not ready to keep up type checking and tests strictly, I consider Java, Kotlin or Go safer. On mobile phones Python is not the usual choice. And if the company has a hundred services with Spring, with monitoring and knowledge for them, a single Python service must have a good reason. For most APIs and data tasks it is enough."],
  ["t", "“How do you deal with the missing compiler?”", "I put several nets one behind the other. Type hints on all public functions, and mypy or pyright in the strict mode in the CI, so that a rename is noticed. ruff for errors such as unused names or changeable defaults. Pydantic at the borders, where data come from outside. Tests that execute at least each important path, since an error in a line shows only when it runs. In the editor I see most of it at once. Existing projects I convert module by module, beginning with the most used ones."],
  ["t", "“Two teams, one with Java, one with Python, must work together. What do you suggest?”", "A clear border instead of shared code. A contract in a neutral form: OpenAPI for HTTP, protobuf for gRPC, or a schema for messages, kept in git and with versions. From it both sides generate clients or types. Details must be laid down where the languages differ: large numbers, money as text or in cents, times in UTC by ISO 8601, null or a missing field. Contract tests run in both pipelines. Fields are only added, never changed in their meaning, so that both can deploy independently of each other."],
  ["c", "Java integers", "Write `class Int32` for Java’s int: `Int32(n)` wraps around to 32 bits. Support `+`, `-`, `*`, `//` (Java’s `/`, cuts off towards zero) and `%` (Java’s remainder) between Int32 and with int, also with int on the left for `+` and `*`. `int(x)`, `==` (also with int) and hash work, and `repr` gives `Int32(5)`. Division by zero raises ZeroDivisionError.", `class Int32:
    def __init__(self, n):
        self.n = n
    def __add__(self, other):
        return Int32(self.n + other.n)
    def __floordiv__(self, other):
        return Int32(self.n // other.n)`, `M = Int32(2**31 - 1)
assert int(M + 1) == -2**31 and int(1 + M) == -2**31
assert repr(M + Int32(1)) == "Int32(-2147483648)"
assert Int32(-7) // 2 == -3 and Int32(-7) % 2 == -1
assert Int32(7) // Int32(-2) == -3 and Int32(7) % Int32(-2) == 1
assert Int32(50_000) * 50_000 == -1794967296
assert 3 * Int32(4) == 12 and Int32(4) - 5 == Int32(-1)
assert Int32(-2**31) // -1 == -2**31, "this one overflows in Java too"
assert Int32(2**32 + 5) == Int32(5)
assert len({Int32(1), Int32(1), 1}) == 1, "equal needs an equal hash"
assert Int32(1) != "1"
h = Int32(0)
for c in "hello":
    h = h * 31 + ord(c)
assert h == 99162322
try:
    Int32(1) // 0
    raise SystemExit("must raise")
except ZeroDivisionError:
    pass
try:
    Int32(1) + "a"
    raise SystemExit("must raise TypeError")
except TypeError:
    pass`, `class Int32:
    def __init__(self, n):
        self.n = (int(n) + 2**31) % 2**32 - 2**31

    def __int__(self):
        return self.n

    def __repr__(self):
        return f"Int32({self.n})"

    def __eq__(self, other):
        return self.n == int(other) if isinstance(other, (int, Int32)) else NotImplemented

    def __hash__(self):
        return hash(self.n)

    def _do(self, other, f):
        if not isinstance(other, (int, Int32)):
            return NotImplemented
        return Int32(f(self.n, Int32(other).n))

    @staticmethod
    def _div(a, b):
        q = abs(a) // abs(b)
        return q if (a < 0) == (b < 0) else -q

    def __add__(self, other):
        return self._do(other, lambda a, b: a + b)

    def __sub__(self, other):
        return self._do(other, lambda a, b: a - b)

    def __mul__(self, other):
        return self._do(other, lambda a, b: a * b)

    __radd__, __rmul__ = __add__, __mul__

    def __floordiv__(self, other):
        return self._do(other, self._div)

    def __mod__(self, other):
        return self._do(other, lambda a, b: a - b * self._div(a, b))`],
  ["c", "A stream for Python", "Write `class Stream` for an iterable: `filter(p)`, `map(f)`, `flat_map(f)`, `limit(n)` and `peek(f)` return streams and are lazy. `to_list()`, `count()`, `first(default=None)` and `grouping_by(f)` (dict of lists) end it. Nothing may run before the end is asked for, and `limit` must not take more elements than needed. A stream can be used only once: a second use, also of an earlier stage, raises `ValueError`.", `class Stream:
    def __init__(self, xs):
        self.xs = list(xs)
    def filter(self, p):
        return Stream(x for x in self.xs if p(x))
    def map(self, f):
        return Stream(f(x) for x in self.xs)
    def to_list(self):
        return self.xs`, `import itertools
assert Stream(range(6)).filter(lambda x: x % 2).map(lambda x: x * 10).to_list() == [10, 30, 50]
seen = []
s = Stream(itertools.count()).peek(seen.append).map(lambda x: x * x)
assert seen == [], "nothing runs before the end"
assert s.limit(3).to_list() == [0, 1, 4]
assert seen == [0, 1, 2], f"limit took {seen}"
assert Stream([[1, 2], [], [3]]).flat_map(lambda x: x).to_list() == [1, 2, 3]
assert Stream("abc").count() == 3
assert Stream([]).first() is None and Stream([]).first(9) == 9 and Stream([5, 6]).first() == 5
assert Stream(["ant", "bee", "ape"]).grouping_by(lambda w: w[0]) == {"a": ["ant", "ape"], "b": ["bee"]}
assert Stream([1, 2]).limit(0).to_list() == []
s = Stream([1, 2, 3])
t = s.map(str)
for again in (s.to_list, lambda: s.filter(bool)):
    try:
        again()
        raise SystemExit("s was already used")
    except ValueError:
        pass
assert t.to_list() == ["1", "2", "3"]
try:
    t.count()
    raise SystemExit("t is used up")
except ValueError:
    pass`, `import itertools

class Stream:
    def __init__(self, xs):
        self._xs, self._used = xs, False

    def _take(self):
        if self._used:
            raise ValueError("stream has already been used")
        self._used = True
        return self._xs

    def filter(self, p):
        return Stream(filter(p, self._take()))

    def map(self, f):
        return Stream(map(f, self._take()))

    def flat_map(self, f):
        return Stream(itertools.chain.from_iterable(map(f, self._take())))

    def limit(self, n):
        return Stream(itertools.islice(self._take(), n))

    def peek(self, f):
        def look(x):
            f(x)
            return x
        return self.map(look)

    def to_list(self):
        return list(self._take())

    def count(self):
        return sum(1 for _ in self._take())

    def first(self, default=None):
        return next(iter(self._take()), default)

    def grouping_by(self, f):
        groups = {}
        for x in self._take():
            groups.setdefault(f(x), []).append(x)
        return groups`],
  ["c", "From bean to dataclass", "A Java habit wrote this class. Write `Account` anew as good Python: keyword `owner` and `cents=0`, `==` by content, readable `repr` as `Account(owner='Ada', cents=5)`. `cents` may be set, but a negative or non-int value (also bool) raises ValueError, in the constructor too. `account.euros` gives a text such as `\"12.05\"`. `Account.parse(\"Ada:1205\")` creates an account, also for subclasses. Accounts are changeable, thus not hashable.", `class Account:
    def __init__(self, owner, cents):
        self.setOwner(owner)
        self.setCents(cents)
    def getOwner(self):
        return self.__owner
    def setOwner(self, owner):
        self.__owner = owner
    def getCents(self):
        return self.__cents
    def setCents(self, cents):
        self.__cents = cents`, `a = Account("Ada", 5)
assert repr(a) == "Account(owner='Ada', cents=5)", repr(a)
assert a == Account(owner="Ada", cents=5) and a != Account("Bob", 5)
assert Account("Bob").cents == 0
a.cents = 1205
assert a.cents == 1205 and a.euros == "12.05"
assert Account("x", 7).euros == "0.07"
for bad in (-1, "5", 1.5, True, None):
    try:
        a.cents = bad
        raise SystemExit(f"{bad!r} must raise")
    except ValueError:
        pass
    try:
        Account("x", bad)
        raise SystemExit(f"{bad!r} in the constructor")
    except ValueError:
        pass
assert a.cents == 1205, "the old value stays"
class Savings(Account): ...
s = Savings.parse("Ada:1205")
assert type(s) is Savings and s.cents == 1205 and s.owner == "Ada"
assert Account.parse("a:b:3").owner == "a:b", "the last colon separates"
try:
    hash(a)
    raise SystemExit("not hashable")
except TypeError:
    pass`, `from dataclasses import dataclass

@dataclass
class Account:
    owner: str
    cents: int = 0

    def __setattr__(self, name, value):
        if name == "cents" and (type(value) is not int or value < 0):
            raise ValueError(f"cents must be an int from 0 on, got {value!r}")
        super().__setattr__(name, value)

    @property
    def euros(self):
        return f"{self.cents // 100}.{self.cents % 100:02}"

    @classmethod
    def parse(cls, text):
        owner, _, cents = text.rpartition(":")
        return cls(owner, int(cents))`],
],
/* == end interview-python-vs-java == */
/* == interview-system-python == */
'interview-system-python': [
  ["m", "“The API is slow.” What is the best first answer?", ["“I would put Redis in front.”","“I would rewrite it with async.”","“All routes or one? Since when? What was changed?”","“Python is slow, that is normal.”"], 2, "Without these questions every measure is a guess."],
  ["m", "An hour after a deployment many errors appear. What do you do first?", ["Roll back, then look for the cause in peace","Search the logs for the cause until it is found","Wait whether it goes away","Start a new deployment with more logs"], 0, "Stopping the damage comes before understanding."],
  ["m", "The average is 100 ms, p99 is 5 s. What does that mean?", ["Everything is fine","99 % of requests take 5 s","The measurement is wrong","One request in a hundred takes 5 s or longer"], 3, "A page with 50 requests is therefore hit with a probability of about 40 %."],
  ["m", "A trace shows 300 short SQL queries in one request. What is it?", ["A missing index","N+1: rows load their relations one by one","A deadlock","A full pool"], 1, "Load together, and guard the number with a test."],
  ["m", "A worker hangs, CPU at 0 %. Which tool shows the line without a restart?", ["`timeit`","`cProfile`","`py-spy dump`","`dis`"], 2, "It looks into the running process from outside."],
  ["m", "What does `requests.get(url)` do by default if the server never answers?", ["It waits for ever","It gives up after 30 seconds","It tries three times","It returns None"], 0, "Always pass `timeout=(connect, read)`."],
  ["m", "A pod is ended every night with code 137. What does this mean?", ["The program called exit","A syntax error","The network was gone","It was killed, mostly because of the memory limit"], 3, "137 = 128 + 9, signal KILL. Then look at the memory curve."],
  ["m", "The memory jumps at one certain route and falls again afterwards. What is likely?", ["A leak in a global cache","This route loads too much at once","The collector is switched off","Too many workers"], 1, "Repair: generator, blocks, streamed answer."],
  ["m", "What makes repeating a payment harmless?", ["A longer time limit","A second server","An idempotency key with a UNIQUE constraint","Checking in Python whether it exists already"], 2, "Checking first is not enough: two attempts can arrive at the same time."],
  ["m", "Why does one add chance to the pauses between repetitions?", ["So that not all clients come back at the same moment","So that it cannot be guessed","Because clocks are inaccurate","It saves memory"], 0, "Otherwise the recovering service is knocked down again by the wave."],
  ["m", "What does a circuit breaker do after many failures?", ["It switches off the server","It repeats faster","It deletes the queue","It answers at once for a while without asking the service"], 3, "That spares the weak service, and the own workers do not wait."],
  ["m", "Three levels each repeat three times. How many calls can reach the last service?", ["9","27","3","6"], 1, "3 × 3 × 3. So repeat only on one level."],
  ["m", "5 million requests a day: how many per second on average, roughly?", ["5","500","50","5000"], 2, "A day has about 100,000 seconds."],
  ["m", "200 requests per second, 50 ms each. How many synchronous workers are busy on average?", ["10","200","4","50"], 0, "200 × 0.05. Add some reserve for the peak."],
  ["m", "Why 302 and not 301 for a short link with statistics?", ["301 is out of date","302 is faster","301 needs HTTPS","Browsers remember a 301 and then no longer ask you"], 3, "Then later calls would not be counted, and the target could not be changed."],
  ["m", "Where do the clicks of a short link go so that the redirect stays fast?", ["Into a synchronous call to the statistics","Into a queue, a worker adds them up","Into the cookie of the user","Nowhere"], 1, "The user does not wait for something that does not concern them."],
  ["m", "A nightly job creates 5000 reports. How do you notice that it did not run at all?", ["By the error message","By the logs of the job","By an alarm that expects a result at a certain time","By the customers"], 2, "Something that does not run reports no error either."],
  ["m", "What does a cache cost?", ["Data may be out of date, and one needs a plan for deleting","Nothing","Only money","It makes the database slower"], 0, "That is why one names the maximum age that is acceptable."],
  ["m", "Three people build a new product. Which structure do you suggest at first?", ["Twelve microservices","A service for each table","Two languages, for safety","One application with clear modules and one database"], 3, "With a named moment when the first part would be cut out."],
  ["m", "How do you speak about a breakdown in an interview?", ["“That never happened to me.”","Effect, noticed, stopped, cause, what is different since then","With the name of the colleague who was to blame","With all internal details"], 1, "Without blame, with numbers, without secrets of the company."],
  ["o", `import math
xs = sorted([10] * 90 + [500] * 9 + [9000])
def p(q):
    return xs[math.ceil(q / 100 * len(xs)) - 1]
print(sum(xs) / len(xs), p(50), p(95), p(99))`, ["144.0 10 10 500","144.0 10 500 9000","144.0 10 500 500","10.0 10 500 9000"], 2, "The average suits nobody. p99 is the 99th value, the single 9000 lies above it."],
  ["o", `pauses = [min(20, 2 ** n) for n in range(6)]
print(pauses, sum(pauses))`, ["[1, 2, 4, 8, 16, 20] 51","[2, 4, 8, 16, 20, 20] 70","[1, 2, 4, 8, 16, 32] 63","[0, 2, 4, 8, 16, 20] 50"], 0, "Growing pauses with a limit. Before each a random part would be added."],
  ["o", `B = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ"
def code(n):
    s = ""
    while n:
        n, r = divmod(n, 62)
        s = B[r] + s
    return s or "0"
print(code(61), code(62), code(3844), 62 ** 7 > 10 ** 12)`, ["Z 10 100 False","61 62 3844 True","Z 01 001 True","Z 10 100 True"], 3, "Like writing numbers with 62 digits. 3844 is 62²."],
  ["o", `seen, paid = {}, []
def pay(key, amount):
    if key in seen:
        return seen[key]
    paid.append(amount)
    seen[key] = f"ok {amount}"
    return seen[key]
print(pay("a", 5), pay("a", 5), pay("b", 5), len(paid))`, ["ok 5 ok 5 ok 5 3","ok 5 ok 5 ok 5 2","ok 5 None ok 5 2","ok 5 ok 5 ok 5 1"], 1, "The second attempt with key a gets the stored answer. Key b is another payment."],
  ["o", `state, fails, log = "closed", 0, []
for ok in [0, 0, 0, 1, 1]:
    if state == "open":
        log.append("skip")
        state = "half"
        continue
    if ok:
        fails, state = 0, "closed"
        log.append("ok")
    else:
        fails += 1
        log.append("err")
        if fails >= 2:
            state = "open"
print(log, state)`, ["['err', 'err', 'err', 'ok', 'ok'] closed","['err', 'err', 'skip', 'skip', 'ok'] half","['err', 'err', 'skip', 'ok', 'ok'] closed","['err', 'err', 'skip', 'ok', 'ok'] half"], 2, "After two failures it opens and skips one call. The next is a trial, and it succeeds."],
  ["o", `from collections import OrderedDict
class LRU(OrderedDict):
    def __init__(self, n):
        super().__init__(); self.n = n
    def put(self, k, v):
        self[k] = v
        self.move_to_end(k)
        if len(self) > self.n:
            self.popitem(last=False)
c = LRU(2)
for k in "abac":
    c.put(k, 1)
print(list(c))`, ["['a', 'c']","['b', 'c']","['a', 'b']","['a', 'b', 'c']"], 0, "The second a moves to the end, so b is the oldest when c comes."],
  ["o", `def busy(per_day, ms, peak=1):
    return per_day / 100_000 * peak * ms / 1000
print(busy(2_000_000, 100), busy(2_000_000, 100, peak=5), busy(100_000, 50))`, ["20.0 100.0 0.5","2.0 5.0 0.05","0.2 1.0 0.05","2.0 10.0 0.05"], 3, "20 per second times 0.1 seconds are two busy workers, ten at the peak."],
  ["o", `rows = range(10)
def blocks(xs, n):
    block = []
    for x in xs:
        block.append(x)
        if len(block) == n:
            yield block
            block = []
    if block:
        yield block
print([len(b) for b in blocks(rows, 4)], len(list(blocks([], 4))))`, ["[4, 4] 0","[4, 4, 2] 0","[4, 4, 2] 1","[4, 4, 4] 0"], 1, "The last block is smaller. In this way a million rows need little memory."],
  ["o", `def limit(times, now, n=3, window=10):
    times[:] = [t for t in times if t > now - window]
    if len(times) >= n:
        return False
    times.append(now)
    return True
t = []
print([limit(t, now) for now in (0, 1, 2, 3, 10, 11, 12)])`, ["[True, True, True, False, False, False, False]","[True, True, True, False, False, True, True]","[True, True, True, False, True, True, True]","[True, True, True, True, True, True, True]"], 2, "At 10 the call from second 0 leaves the window, at 11 the one from 1, and so on."],
  ["o", `import heapq
free = [0, 0]
ends = []
for job in [6, 1, 1, 1]:
    start = heapq.heappop(free)
    heapq.heappush(free, start + job)
    ends.append(start + job)
print(ends, max(ends))`, ["[6, 1, 2, 3] 6","[6, 1, 7, 2] 7","[6, 7, 8, 9] 9","[6, 1, 2, 9] 9"], 0, "Two workers. While one does the long job, the other does the three short ones."],
  ["o", `p = 0.99
print(f"{p ** 2:.4f} {1 - (1 - p) ** 2:.4f} {1 - p ** 50:.0%}")`, ["0.9801 0.9801 39%","0.9999 0.9801 61%","0.9801 0.9999 39%","0.9801 0.9999 50%"], 2, "Two services one behind the other get less reliable, two side by side more reliable."],
  ["o", `cache = {}
def get(k, now, load, ttl=10):
    v, end = cache.get(k, (None, -1))
    if now < end:
        return v
    v = load()
    cache[k] = v, now + ttl
    return v
price = 5
a = get("x", 0, lambda: price)
price = 7
print(a, get("x", 9, lambda: price), get("x", 10, lambda: price))`, ["5 7 7","5 5 5","7 7 7","5 5 7"], 3, "Until second 9 the cache shows the old price. That is the price of a cache."],
  ["t", "“The API is slow since yesterday. How do you go about it?”", "I ask first: all routes or one, all customers or some, how slow, and what was deployed yesterday. If it hurts badly and there was a deployment, I roll it back. Then I open the trace of a slow request and look in which of four places the time lies: database, foreign service, own code, or waiting for a free worker or connection. Accordingly I repair: load together, index, time limit and cache, better algorithm. Then I measure again, say the number, and add a test or alarm so that it is noticed earlier next time."],
  ["t", "“A Celery worker hangs. What do you do?”", "First I start another worker beside it, so that the queue is worked off. I do not restart the hanging one yet, but look into it with `py-spy dump`, that shows the line of each thread. If it stands in a socket, a time limit is missing. If it stands at a lock, I look for the second thread. If it waits for the database, `pg_stat_activity` shows who blocks. After that I repair the cause and add time limits for tasks, and an alarm on the age of the oldest message, since that shows a standstill earlier than the length."],
  ["t", "“How do you prevent double payments?”", "I assume that every request can come twice, since after a lost answer the client cannot know whether it worked. The client creates an idempotency key per order and sends it with every attempt. I store it with a UNIQUE constraint in the same transaction as the payment, together with the answer. A second attempt finds the key and gets the same answer. The provider gets a key too. Jobs in the queue follow the same rule. In addition a nightly comparison with the provider finds whatever got through nevertheless."],
  ["t", "“A foreign service is unreliable. How do you protect your system?”", "Every call gets a time limit, a short one for connecting and a longer one for reading. I repeat only errors that pass and only harmless calls, at most two or three times, with growing pauses and chance, and only on one level. A circuit breaker stops asking for a while after several failures. For the user there is a plan B: the last known value or an answer without this part. What need not happen at once goes into a queue. And I limit how many workers may wait for this service at the same time."],
  ["t", "“Design a link shortener.”", "I ask for numbers: say ten million new links per year and a thousand calls per second. Two routes: POST creates, GET redirects with 302. One table with a code as the primary key, target, owner, expiry. The code: seven random characters of 62, UNIQUE, a new attempt at a collision. Since reading outweighs writing by far, Redis stands in front of PostgreSQL. Clicks go into a queue and are added up. Weak points: harmful targets, so a check and a limit per user; a single very popular link; and a failure of Redis, which the database must be able to bear."],
  ["t", "“How many servers do you need for ten million requests per day?”", "A day has about 100,000 seconds, so that is 100 per second on average, and with a factor of five for the peak 500. If a request takes 100 milliseconds, 50 synchronous workers are busy at the peak. With reserve I plan for about 80, that is, two to three servers with sixteen cores, and at least two anyway because of failures. Then I check the bottleneck: 500 requests with four queries each are 2000 queries per second, which one PostgreSQL can manage with good indexes. Finally I would measure with a load test instead of believing."],
  ["t", "“When do you take a cache, and what is difficult about it?”", "If the same thing is read much more often than changed, and calculating or fetching it is expensive. First I look whether an index or a better query is enough, since a cache adds a second truth. Difficult is the deleting: either an expiry, then I must say how old data may be, or deleting at each change, then I must know all places. In addition many requests can calculate the same value at the moment of expiry; a lock per key helps. And the system must bear it when the cache is empty."],
  ["t", "“Monolith or microservices?”", "With a small team I begin with one application, one database and clear modules. One deployment, one transaction, simple debugging. Services pay off when several teams get in each other’s way, or when a part has completely different needs, for example much CPU. The price is high: network errors, no common transaction, versions of interfaces, tracing across services. So I would cut out single parts, first those with a clear border, such as reports or sending e-mails. The mistake I want to avoid is a distributed monolith, in which everything still has to be deployed together."],
  ["t", "“Tell me about a breakdown that you caused.”", "I choose a real one and tell it in this order: effect, discovery, immediate measure, cause, change. For example: a migration locked a big table, orders failed for twenty minutes. An alarm reported it after two, I rolled back. The cause was an index without CONCURRENTLY. Since then every migration runs with a lock timeout and is tried first on a copy of realistic size. I speak of the missing net and not of guilty people, name numbers, and leave out internal details and names of customers."],
  ["t", "“Every night the memory limit is exceeded. How do you find the cause?”", "I look at the shape of the curve. If it climbs evenly with the requests, something is kept, such as a cache without a limit. If it jumps, I look for what runs at this time: at night perhaps an export that loads all rows. Then I reproduce it in a test environment, take two snapshots with tracemalloc, and compare them by line. The export becomes a generator with blocks, the cache gets an upper limit. As a bandage workers restart after a number of requests. I do not just raise the limit, since a leak fills that as well."],
  ["c", "Percentiles and guilty routes", "Write `slow_routes(records, limit)`: `records` are pairs `(route, milliseconds)`. Return a list of `(route, p95, count)` for all routes whose p95 is greater than `limit`, the slowest first, with equal p95 by name. p95 is the value at place ⌈0.95 · n⌉ of the sorted times (counted from 1), calculated without floats, since 0.95 is not exact.", `def slow_routes(records, limit):
    times = {}
    for route, ms in records:
        times[route] = ms
    return [(r, t, 1) for r, t in times.items() if t > limit]`, `R = [("/a", 100)] * 95 + [("/a", 9000)] * 5 + [("/b", 700)] * 3 + [("/c", 50)] * 18 + [("/c", 800)] * 2
assert slow_routes(R, 500) == [("/c", 800, 20), ("/b", 700, 3)], slow_routes(R, 500)
assert slow_routes(R + [("/a", 9000)], 500)[0] == ("/a", 9000, 101), "now the 96th value is slow"
assert slow_routes([], 1) == []
assert slow_routes([("/x", 5)], 5) == [], "greater, not equal"
assert slow_routes([("/b", 9), ("/a", 9)], 1) == [("/a", 9, 1), ("/b", 9, 1)]
assert slow_routes(iter([("/z", 3), ("/z", 1)]), 2) == [("/z", 3, 2)]
assert slow_routes([("/n", i) for i in range(1, 201)], 0) == [("/n", 190, 200)]`, `from collections import defaultdict

def slow_routes(records, limit):
    times = defaultdict(list)
    for route, ms in records:
        times[route].append(ms)
    out = []
    for route, xs in times.items():
        xs.sort()
        place = -(-95 * len(xs) // 100)
        p95 = xs[place - 1]
        if p95 > limit:
            out.append((route, p95, len(xs)))
    return sorted(out, key=lambda r: (-r[1], r[0]))`],
  ["c", "The circuit breaker", "Write `class Breaker(limit, pause, clock)` with `call(f)`. Closed: calls run; after `limit` failures one after the other it opens. Open: `call` raises `OpenError` without running f. When `pause` seconds have passed since opening, one trial is let through: if it succeeds, it closes, if it fails, it opens again for a whole pause. A success resets the count. Exceptions of f come out unchanged. The attribute `state` is `\"closed\"`, `\"open\"` or `\"half-open\"`.", `class OpenError(Exception): ...

class Breaker:
    def __init__(self, limit, pause, clock):
        self.limit, self.pause, self.clock = limit, pause, clock
        self.state = "closed"
    def call(self, f):
        return f()`, `now = 0
b = Breaker(2, 10, lambda: now)
runs = []
def bad():
    runs.append("bad")
    raise ValueError("down")
def good():
    runs.append("good")
    return 7
def fails(f, kind):
    try:
        b.call(f)
    except kind:
        return True
    return False
assert b.state == "closed" and b.call(good) == 7
assert fails(bad, ValueError) and b.call(good) == 7 and fails(bad, ValueError)
assert b.state == "closed", "a success resets the count"
assert fails(bad, ValueError) and b.state == "open"
runs.clear()
now = 9
assert fails(good, OpenError) and runs == [], "f must not run"
now = 10
assert b.state == "half-open", "the pause is over"
assert fails(bad, ValueError) and b.state == "open", "one failed trial is enough"
now = 19
assert fails(good, OpenError)
now = 20
assert b.call(good) == 7 and b.state == "closed"
assert fails(bad, ValueError) and b.state == "closed", "the count begins anew"`, `class OpenError(Exception): ...

class Breaker:
    def __init__(self, limit, pause, clock):
        self.limit, self.pause, self.clock = limit, pause, clock
        self.failures, self.opened = 0, None

    @property
    def state(self):
        if self.opened is None:
            return "closed"
        return "half-open" if self.clock() - self.opened >= self.pause else "open"

    def call(self, f):
        state = self.state
        if state == "open":
            raise OpenError
        try:
            result = f()
        except Exception:
            self.failures += 1
            if state == "half-open" or self.failures >= self.limit:
                self.opened = self.clock()
            raise
        self.failures, self.opened = 0, None
        return result`],
  ["c", "How long does the night take?", "Write `plan(jobs, workers)`: `jobs` is a list of durations, each free worker takes the next job in this order. Return `(end, idle)`: when the last job is finished, and how long all workers together stood idle until then. Then write `needed(jobs, end)`: the smallest number of workers with which `plan` is finished by `end`, or `None` if it is impossible.", `def plan(jobs, workers):
    return sum(jobs) / workers, 0

def needed(jobs, end):
    return sum(jobs) // end`, `assert plan([6, 1, 1, 1], 2) == (6, 3), plan([6, 1, 1, 1], 2)
assert plan([1, 1, 1, 6], 2) == (7, 5), "the order counts"
assert plan([5], 3) == (5, 10)
assert plan([], 4) == (0, 0)
assert plan([2, 2, 2], 1) == (6, 0)
assert needed([6] * 5000, 3600) == 9
assert needed([6, 1, 1, 1], 6) == 2 and needed([6, 1, 1, 1], 9) == 1
assert needed([6, 1], 5) is None, "one job alone is too long"
assert needed([], 5) == 1
import time
t = time.perf_counter()
assert needed(list(range(1, 3001)), 3000) >= 1501
assert time.perf_counter() - t < 6`, `import heapq

def plan(jobs, workers):
    free, end = [0] * workers, 0
    for job in jobs:
        done = heapq.heappop(free) + job
        heapq.heappush(free, done)
        end = max(end, done)
    return end, end * workers - sum(jobs)

def needed(jobs, end):
    if not jobs:
        return 1
    if max(jobs) > end:
        return None
    n = max(1, -(-sum(jobs) // end))             # fewer cannot be enough
    while plan(jobs, n)[0] > end:
        n += 1
    return n`],
],
/* == end interview-system-python == */
/* == career-portfolio-python == */
'career-portfolio-python': [
  ["m", "A stranger opens your profile for thirty seconds. What helps most?", ["As many repositories as possible","Two pinned projects with a clear first sentence","A long list of technologies","A daily commit"], 1, "What is finished must be found at once. The rest can be hidden."],
  ["m", "Which project idea is the best for a portfolio?", ["A to-do list from a tutorial","A social network for everybody","A small tool that somebody near you really uses","A framework of your own"], 2, "A real need brings real questions, and it can be finished."],
  ["m", "What stands at the very top of a good README?", ["One sentence that says what it is for","The licence text","The list of all dependencies","The history of the project"], 0, "Then a picture or an example, then how to start it."],
  ["m", "Which README section shows judgement and is mostly missing?", ["“Technologies”","“Contact”","“Thanks”","“Decisions”, with the reasons"], 3, "Why SQLite, why no login yet? Interviewers like to read exactly that."],
  ["m", "An API key was committed and pushed. What is necessary?", ["Delete it in the next commit","Make the key invalid and create a new one","Set the repository to private","Rename the file"], 1, "It stays in the history and may have been read already."],
  ["m", "What is seen at once as bad in a five-minute check?", ["Few dependencies","Short functions","A small project","`except Exception: pass` and a single commit “final”"], 3, "Both raise doubts about how you work."],
  ["m", "Which CV line follows the form verb, what, means, effect?", ["“Responsible for the import”","“Very good knowledge of SQL”","“Cut the import from 3 h to 12 min by loading in blocks”","“Worked on various projects”"], 2, "And you must be able to explain how you measured it."],
  ["m", "You have no number for the effect of your work. What do you do?", ["Take a size that you know: users, rows, team, how often","Invent a plausible one","Leave out the line","Write “considerably”"], 0, "The next question is always how it was measured."],
  ["m", "What does “Python 85 %” in a CV say?", ["That you are an expert","That 15 % are still missing","Nothing, since nobody knows 85 % of what","That you passed a test"], 2, "A link to something that runs says more."],
  ["m", "What do you do first in a foreign project before changing anything?", ["Format the code anew","Read CONTRIBUTING and let the tests run","Open a pull request as a draft","Update all dependencies"], 1, "So you know whether the setup works and what was red before."],
  ["m", "Which first contribution is welcome?", ["40 files with new line breaks","A new architecture","A comma in ten projects each","A corrected example in the documentation that you stumbled over"], 3, "Small, useful and easy to check."],
  ["m", "Your pull request has had no answer for a week. What is right?", ["Wait, then ask once politely","Write daily","Open it a second time","Complain on social media"], 0, "Maintainers mostly work unpaid in their free time."],
  ["m", "A reviewer criticises your code. How do you react?", ["Defend it at any price","Close the request at once","Answer each remark: change it or give a reason","Do not answer, but change it"], 2, "The criticism concerns the code. The talk is public evidence of how you cooperate."],
  ["m", "What belongs into a good bug report?", ["A photo of the screen","A short program to copy, expected and real result, versions","The sentence “urgent”","Your whole project as a ZIP"], 1, "While shortening one often finds the error oneself."],
  ["m", "A public repository has no licence. What is true?", ["Everybody may do everything","It counts as MIT automatically","It may be used only privately","In principle nobody may use, change or pass on the code"], 3, "Without a licence all rights stay with the author. MIT or Apache 2.0 are usual."],
  ["m", "Version 2.3.1 gets a new optional parameter. What is the next version?", ["3.0.0","2.3.2","2.4.0","2.3.1b"], 2, "Compatible and a new feature: the middle place."],
  ["m", "“What is the weakest place of your project?” What is a good answer?", ["Name it at once, with an idea how to improve it","“There is none.”","“I would rather not say.”","Change the subject"], 0, "Whoever knows the weak place has understood the system."],
  ["m", "You used an AI tool for a part of the project. What counts?", ["Hide it","Nothing, the code works","Delete the part","You can explain and defend every line"], 3, "In the talk somebody will point at one of them."],
  ["m", "How do you follow new Python versions with little effort?", ["Read all mailing lists","Read “What’s New” once a year in peace","Install every alpha version","Not at all"], 1, "One version comes per year, in October."],
  ["m", "“Do you have any questions for us?” Which one is good?", ["“No, everything is clear.”","“When do I get a rise?”","“How does a change get from the idea to the customer?”","“What does your company do?”"], 2, "It shows interest and tells you a lot about the daily work."],
  ["o", `def bump(v, kind):
    a, b, c = map(int, v.split("."))
    return {"fix": (a, b, c + 1), "feature": (a, b + 1, 0), "break": (a + 1, 0, 0)}[kind]
print(*bump("1.9.9", "feature"), *bump("1.9.9", "break"))`, ["2 0 0 2 0 0","1 10 9 2 9 9","1 10 0 2 0 0","1 9 10 2 0 0"], 2, "The places are numbers, not digits: 10 follows 9. The places behind go to 0."],
  ["o", `vs = ["1.10.0", "1.9.2", "1.2.0"]
print(max(vs), max(vs, key=lambda v: tuple(map(int, v.split(".")))))`, ["1.9.2 1.10.0","1.10.0 1.10.0","1.9.2 1.9.2","1.10.0 1.9.2"], 0, "As text 9 is greater than 1. So always compare versions as numbers."],
  ["o", `import re
log = ["Fix #12: leap year", "Add export (fixes #7)", "Docs", "fixes #7 again"]
print(sorted({int(n) for m in log for n in re.findall(r"fix(?:es)? #(\\d+)", m, re.I)}))`, ["[12]","[7, 7, 12]","['12', '7']","[7, 12]"], 3, "The set removes the double 7, and as numbers 7 comes before 12."],
  ["o", `msg = "Add reminder\\n\\nMembers forgot dates.\\nFixes #3"
head, _, body = msg.partition("\\n\\n")
print(len(head) <= 50, body.count("\\n"), body.splitlines()[-1])`, ["True 3 Fixes #3","True 1 Fixes #3","False 1 Fixes #3","True 2 Members forgot dates."], 1, "Subject, empty line, text. This is how git and GitHub expect it."],
  ["o", `import textwrap
code = """
    def f():
        return 1
"""
s = textwrap.dedent(code).strip()
print(s.splitlines()[0], s.count("    "))`, ["def f(): 1","    def f(): 2","def f(): 2","def f(): 0"], 0, "dedent removes the common indentation. That of the body stays."],
  ["o", `import re
readme = "# Lib\\nText\\n## Start\\nrun\\n## Decisions\\nSQLite\\n# Licence\\nMIT"
print(re.findall(r"^#+ (\\w+)", readme, re.M), len(re.findall(r"^## ", readme, re.M)))`, ["['Lib'] 2","['# Lib', '## Start'] 2","['Lib', 'Start', 'Decisions', 'Licence'] 2","['Lib', 'Start', 'Decisions', 'Licence'] 4"], 2, "With re.M the ^ stands for the beginning of each line."],
  ["o", `import ast
src = "try:\\n    f()\\nexcept Exception:\\n    pass\\ntry:\\n    g()\\nexcept ValueError:\\n    x = 0"
bad = [n.lineno for n in ast.walk(ast.parse(src)) if isinstance(n, ast.ExceptHandler) and isinstance(n.body[0], ast.Pass)]
print(bad)`, ["[1]","[3, 7]","[4]","[3]"], 3, "Only the first handler swallows. Its line is the one with except."],
  ["o", `days = ["mon", "tue", "thu", "fri", "sat"]
order = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"]
best = run = 0
for d in order:
    run = run + 1 if d in days else 0
    best = max(best, run)
print(best, run)`, ["5 0","3 0","3 3","2 0"], 1, "On Wednesday the series breaks. thu, fri, sat are three in a row."],
  ["o", `before, after = 14400, 720
print(f"{before / after:.0f}x, {1 - after / before:.0%} less, {before // 3600} h -> {after // 60} min")`, ["20x, 95% less, 4 h -> 12 min","20x, 5% less, 4 h -> 12 min","0x, 95% less, 4 h -> 12 min","20x, 95% less, 4.0 h -> 12.0 min"], 0, "Three ways to say the same. For a CV the last is the clearest."],
  ["o", `skills = {"python", "sql", "docker"}
job = {"python", "sql", "celery", "redis"}
print(len(skills & job) / len(job), sorted(job - skills), sorted(skills - job))`, ["0.66 ['celery', 'redis'] ['docker']","0.5 ['docker'] ['celery', 'redis']","0.5 ['celery', 'redis'] ['docker']","0.4 ['celery', 'redis'] ['docker']"], 2, "Half of the wishes are fulfilled. The list of what is missing is a plan for learning."],
  ["o", `import doctest
def due(day, today):
    """
    >>> due(10, 7)
    3
    >>> due(1, 5)
    0
    """
    return max(0, day - today)
r = doctest.run_docstring_examples(due, {"due": due})
print(r, due(1, 5), due.__doc__.count(">>>"))`, ["0 0 2","True 0 2","None -4 2","None 0 2"], 3, "If all examples are right, doctest is silent. So the documentation is tested."],
  ["o", `from datetime import date
start = date(2026, 1, 5)
notes = {date(2026, 1, 6), date(2026, 1, 14), date(2026, 2, 1)}
weeks = sorted({(d - start).days // 7 + 1 for d in notes})
print(weeks, len(weeks))`, ["[1, 2, 5] 3","[1, 2, 4] 3","[0, 1, 3] 3","[1, 2, 4] 2"], 1, "The first of February is day 27, thus 27 // 7 + 1 = 4."],
  ["t", "“Tell me about a project of yours.”", "I say in one sentence for whom it is, for example: it reminds members of a club library when a book is due. Then I tell the most difficult part: reminders came twice, because two workers took the same task. I describe how I found it and what I decided, a UNIQUE constraint on member and day. Then what I would do differently today, such as beginning with a table for the status. I name technologies only where they explain a decision. After two minutes I stop and let questions come."],
  ["t", "“Do I need a GitHub portfolio to get a job?”", "No. Many good developers show nothing in public, since their work belongs to the employer. Then the evidence comes from the CV and from well-told examples, without any secrets. A portfolio helps most if work experience is missing, when changing the field, or if one wants to go in a new direction. Then one finished project with tests and a clear README is worth more than many small ones. It is no measure of passion: whoever has a family or other hobbies is not a worse developer because of it."],
  ["t", "“How do you turn a task from your job into a good CV line?”", "I ask four things: what did I do, for what, by which means, and what was different afterwards? From “responsible for the import” this becomes “Cut the nightly import from three hours to twelve minutes by loading in blocks with COPY”. It begins with a verb and ends with an effect. If I have no measured value, I name a size, such as the number of rows or colleagues. I invent nothing, since I will be asked. And I choose the lines that fit the advertisement."],
  ["t", "“How do you make a first contribution to an open source project?”", "I take a library that I use and look whether it is alive. I read CONTRIBUTING, look for a small open issue, or report what I stumbled over, and ask whether a repair is wanted. Then fork, clone, set up, run the tests. In a branch I first write a test that shows the error, then the smallest repair. In the pull request I say what, why and how tested, with the number of the issue. I wait patiently, answer every remark, and take a refusal in a friendly way."],
  ["t", "“What makes a good bug report?”", "It saves the other person questions. It contains a program as short as possible that one can copy and start, what I expected, what happened instead with the complete traceback as text, and the versions of Python, the package and the operating system. Before that I search the existing issues, the closed ones too. I write what I have already tried. While shortening the program I often find that the error was in my own code. The tone is friendly, since nobody owes me an answer."],
  ["t", "“What do you look at when you judge a foreign repository?”", "First the README: do I understand what it is for, and can I start it? Then pyproject and the lock file, whether the dependencies are few and fixed. Then tests and CI: do they check behaviour, are they green? I open one central file and look at names, length of functions, types and error handling. The history shows whether small, explained steps were made. For a dependency I also look at the licence, the last release, open security reports, and whether more than one person looks after it."],
  ["t", "“How do you keep your knowledge up to date?”", "With little, but regularly. Once a year I read “What’s New in Python” and try out two or three things. I have one weekly newsletter and a few talks from conferences; everything else I leave out deliberately. I have one fixed time per week in which I build something small or read the code of a library that I use. What I need at work goes deeper than what I only read. And I write short notes about surprises, since after half a year I am glad of them."],
  ["t", "“How do you deal with a technology in the advertisement that you do not know?”", "I say it openly and name the nearest thing I know: “I have not used Celery, but I built a small queue with retries and know why tasks must be idempotent.” Before the interview I spend an evening with it, so that I know the basic terms and one typical problem. I do not claim any experience, since the second question would show it. An advertisement is a list of wishes; if I fulfil about two thirds, I apply. How quickly I learned something similar is a good example then."],
  ["t", "“What do you ask at the end of an interview?”", "What I really want to know: how does a change get from the idea to the customer and how long does it take, how are reviews done, what happens in a breakdown at night, what would I do in the first month, and what annoys the team most at present? From the answers I recognise how people work there and how openly they speak about problems. I ask about money and working time too, but mostly in the talk that is meant for it. I prepare three or four questions, since some are answered on the way."],
  ["t", "“When do you publish something as a package on PyPI?”", "If others really need it, or if I use it in several projects. Then belong to it: a clear name, a licence, a README with an example, tests, a changelog and version numbers by meaning. I build with uv, try it on TestPyPI and publish from the CI with trusted publishing, without a stored password. I think beforehand about whether I want to look after it, since users come with questions. For a tool that only I need, the repository is enough. A package only for the CV I would not make."],
  ["c", "Changelog from commits", "Write `changelog(commits)`: a list of subjects by the convention `type: text`, `type(scope): text`, with `!` before the colon for a break. Return a text with the sections `Breaking`, `Added` (feat), `Fixed` (fix) in this order, only those that have entries. Each entry is `- text` or `- scope: text`, in the order given, first letter of the text as a capital. A break appears only under Breaking. Other types and unfitting subjects are left out, unless they have a `!`. Sections are separated by an empty line.", `def changelog(commits):
    out = ["Added"]
    for c in commits:
        if c.startswith("feat"):
            out.append("- " + c.split(":")[1])
    return "\\n".join(out)`, `C = ["feat: export as CSV", "fix(api): wrong code: 500", "docs: typo", "feat(cli)!: new names",
     "stuff", "fix: leap year", "chore!: drop Python 3.9"]
assert changelog(C) == """Breaking
- cli: New names
- Drop Python 3.9

Added
- Export as CSV

Fixed
- api: Wrong code: 500
- Leap year""", changelog(C)
assert changelog(["docs: x", "hello"]) == ""
assert changelog(["fix: a"]) == "Fixed\\n- A"
assert changelog(["feature: no"]) == "", "only feat"
assert changelog(["feat: uses URL"]) == "Added\\n- Uses URL", "the rest stays as it is"`, `import re

FORM = re.compile(r"(\\w+)(?:\\(([^)]+)\\))?(!)?: *(\\S.*)")

def changelog(commits):
    parts = {"Breaking": [], "Added": [], "Fixed": []}
    for subject in commits:
        m = FORM.fullmatch(subject)
        if not m:
            continue
        kind, scope, breaking, text = m.groups()
        name = "Breaking" if breaking else {"feat": "Added", "fix": "Fixed"}.get(kind)
        if name:
            text = text[0].upper() + text[1:]
            parts[name].append(f"- {scope}: {text}" if scope else f"- {text}")
    return "\\n\\n".join("\\n".join([name, *lines]) for name, lines in parts.items() if lines)`],
  ["c", "Is the README enough?", "Write `review(readme)`: returns a list of hints in this order. `\"no title\"`, if the first non-empty line is not a heading with one `#`. `\"no first sentence\"`, if there is no normal text between the title and the next heading. `\"no start\"`, if no heading contains one of the words start, install, usage (any case). `\"no command\"`, if there is no code: neither a line between ``` fences nor one with an indentation of four blanks. `#` lines within fences are no headings.", `def review(readme):
    hints = []
    if not readme.startswith("#"):
        hints.append("no title")
    if "install" not in readme:
        hints.append("no start")
    return hints`, `F = "\`" * 3
good = f"\\n# Lib\\n\\nReminds members.\\n\\n## Quick Start\\n{F}bash\\n# comment\\nuv run lib\\n{F}\\n"
assert review(good) == [], review(good)
assert review("") == ["no title", "no first sentence", "no start", "no command"]
assert review("# Lib\\n## Usage\\n    lib --demo\\n") == ["no first sentence"]
assert review("## Lib\\nText\\n## Install\\n    x") == ["no title"]
assert review(f"# Lib\\nText\\n{F}\\n# install\\n{F}\\n") == ["no start"], "in a fence it is a comment"
assert review("# Lib\\nText. Install it somehow.") == ["no start", "no command"], "only headings count"
assert review(f"# Lib\\nText\\n## INSTALLATION\\n{F}\\n{F}") == ["no command"], "an empty fence"`, `def review(readme):
    first, sentence, start, command, title_open, fence = None, False, False, False, True, False
    seen_heading = False
    for line in readme.splitlines():
        if line.startswith("\`\`\`"):
            fence = not fence
            first = first if first is not None else line
            continue
        if not line.strip():
            continue
        if first is None:
            first = line
        if fence or line.startswith("    "):
            command = True
        elif line.startswith("#"):
            if seen_heading:
                title_open = False
            seen_heading = True
            start = start or any(w in line.lower() for w in ("start", "install", "usage"))
        elif title_open:
            sentence = True
    checks = [("no title", (first or "").startswith("# ")), ("no first sentence", sentence),
              ("no start", start), ("no command", command)]
    return [hint for hint, ok in checks if not ok]`],
  ["c", "What do I learn next?", "Write `plan(skills, jobs, n)`: `skills` is a set, `jobs` a list of sets of demanded skills. A job counts as reachable if at least two thirds of its demands are fulfilled. Choose step by step up to `n` new skills: each time the one that makes most additional jobs reachable; with a tie the one demanded in more jobs, then by the alphabet. Stop when nothing demanded is missing any more. Return `(list of the new skills, number of reachable jobs at the end)`. `skills` stays unchanged.", `def plan(skills, jobs, n):
    missing = set().union(*jobs) - skills
    return sorted(missing)[:n], len(jobs)`, `me = {"python"}
jobs = [{"python", "sql", "docker"}, {"python", "sql", "redis"}, {"python", "aws"}, {"java", "spring", "sql"}]
assert plan(me, jobs, 0) == ([], 0)
assert plan(me, jobs, 1) == (["sql"], 2), plan(me, jobs, 1)
assert plan(me, jobs, 2) == (["sql", "aws"], 3), plan(me, jobs, 2)
assert me == {"python"}, "skills stays unchanged"
assert plan(set(), [{"b"}, {"a"}], 1) == (["a"], 1), "the alphabet decides"
assert plan(set(), [{"a", "b", "c", "d"}, {"b", "x", "y", "z"}], 1) == (["b"], 0), "demanded more often"
assert plan({"a"}, [{"a"}], 5) == ([], 1)
assert plan({"a", "b"}, [{"a", "b", "c"}], 0) == ([], 1), "exactly two thirds"
assert plan(set(), [], 3) == ([], 0)`, `def plan(skills, jobs, n):
    have, learnt = set(skills), []

    def reachable(known):
        return sum(3 * len(job & known) >= 2 * len(job) for job in jobs)

    for _ in range(n):
        missing = set().union(*jobs) - have
        if not missing:
            break
        best = min(missing, key=lambda s: (-reachable(have | {s}), -sum(s in j for j in jobs), s))
        have.add(best)
        learnt.append(best)
    return learnt, reachable(have)`],
],
/* == end career-portfolio-python == */
};
