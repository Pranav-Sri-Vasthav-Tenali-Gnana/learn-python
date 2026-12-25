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
};
