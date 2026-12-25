export default {
/* == modern-type-syntax == */
'modern-type-syntax': [
  ["m", "What does the `[T]` in `def first[T](items: list[T]) -> T` tell the checker?", ["That the function must be called as `first[int](…)`","That both places have the same type, which is found anew at each call","That T is any type, so nothing is checked","That the items are converted to T"], 1, "T is a blank. For `first([1])` it is filled in with int, so the result is an int."],
  ["m", "Which signature has a useless type parameter?", ["`def last[T](x: list[T]) -> T`","`def swap[A, B](p: tuple[A, B]) -> tuple[B, A]`","`def show[T](x: T) -> None`","`def same[T](a: T, b: list[T]) -> bool`"], 2, "T occurs once and connects nothing. `x: object` says the same."],
  ["m", "What is the difference between `[T: Animal]` and `[T: (Dog, Cat)]`?", ["None, both are bounds","The first accepts Animal and all subclasses and keeps them, the second is exactly Dog or exactly Cat","The first is checked at run time","The second needs Python 3.13"], 1, "One type is a bound, a tuple of types are constraints."],
  ["m", "`def join[S: (str, bytes)](a: S, b: S) -> S`. What does a checker say to `join(\"a\", b\"b\")`?", ["Nothing, S becomes `str | bytes`","Nothing, S becomes `object`","An error, since S must be the same single type for both","It is a SyntaxError"], 2, "With constraints there is no mixture. That is their purpose."],
  ["m", "What happens with `class Box[T](Generic[T]): …`?", ["TypeError: Python adds Generic itself, so it would be there twice","Nothing, it is only longer","The checker needs it for old versions","SyntaxError"], 0, "The message is “Cannot inherit from Generic[...] multiple times.”"],
  ["m", "What does the checker think of `class Sub[V](Cache): …`, if `Cache` has the parameters K and V?", ["V is passed on by its name","It is an error in every checker","K and V stay open","The base is `Cache[Any, Any]`, so the types are lost"], 3, "Missing brackets mean Any. In strict mode mypy reports the missing parameters."],
  ["m", "Where can T of `def f[T](x: T) -> T` be used?", ["In the whole module","In the signature and in the body of f","Only in the signature","In all functions that also write `[T]`, as the same object"], 1, "An invisible scope lies around the definition. Every function has a T of its own."],
  ["m", "Why does `def f[T](x=T): …` raise a NameError?", ["Default values of arguments are calculated outside the scope of T","T is deleted after the first call","T needs a bound first","Default values must be constants"], 0, "Defaults and decorators run in the surrounding scope, where there is no T."],
  ["m", "What does `type Json = dict[str, Json] | list[Json] | str` need so that it works?", ["`from __future__ import annotations`","Quotes around `Json`","Nothing: the right side is calculated lazily","A class `Json` further down"], 2, "It runs only when `Json.__value__` is asked for, and then the name exists."],
  ["m", "A module contains `type A = Mising | int`, with a slip in the name. What happens on import?", ["NameError","SyntaxError","A warning","Nothing"], 3, "The error comes only with `A.__value__`. A checker finds it at once."],
  ["m", "Which of these works with `type Price = int | float`?", ["`isinstance(3, Price)`","`def pay(x: Price) -> None`","`Price(3)`","`class Cost(Price)`"], 1, "The alias is an object of the class TypeAliasType, made for annotations."],
  ["m", "What is the advantage of a default such as `class Response[B, E = Exception]`?", ["E is checked at run time","The class gets faster","Existing annotations `Response[bytes]` stay complete when E is added","E can be left out in the class body"], 2, "So a generic class can grow. Needs Python 3.13."],
  ["m", "Which definition is a SyntaxError?", ["`class A[T, U = int]: …`","`class A[T = str, U = int]: …`","`class A[T = str, U]: …`","`class A[T: str = str]: …`"], 2, "After a parameter with a default none without one may follow, as in function arguments."],
  ["m", "What does `Cache[str, float]()` check at run time?", ["Nothing, it only remembers the types in `__orig_class__`","The type of every key","The type of every value","Both, but only in debug mode"], 0, "Type parameters are for the checker. Data from outside needs real validation."],
  ["m", "What does `*Ts` stand for in `def run[*Ts](*args: *Ts)`?", ["Any number of values of one type","A row of types, one for each argument","A tuple type with two entries","Keyword arguments"], 1, "With `run(1, \"a\")` it is Ts = (int, str)."],
  ["m", "Which kind of parameter does `[**P]` declare?", ["A dict type","A TypeVarTuple","A TypedDict","A ParamSpec: a whole parameter list"], 3, "It is used in decorators, so that the wrapped function keeps its signature."],
  ["m", "You maintain a library for Python 3.10 and newer. May you write `class Box[T]`?", ["Yes, with `from __future__ import annotations`","Yes, checkers translate it","No, it is a SyntaxError before 3.12","Yes, but only in functions"], 2, "The parser of the old version does not know the brackets. Stay with TypeVar until then."],
  ["m", "What becomes of `covariant=True` when you move to the new syntax?", ["You write `[+T]`","It disappears: the checker finds the variance from the use of T","You write `[T: covariant]`","The class must stay as it is"], 1, "Automatic variance is one of the real differences of the new syntax."],
  ["m", "Why should an alias that is used in `isinstance` not be rewritten to the `type` statement?", ["It would be slower","Ruff cannot do it","It would then be private","`isinstance` raises a TypeError for a TypeAliasType"], 3, "Keep the plain assignment or use `__value__`."],
  ["m", "A function returns `Any`. What is the effect for the callers?", ["Their results are Any too, so the checker is blind there as well","They must check the type before use","The checker reports each use","The value is converted to object"], 0, "Any spreads. With `object` the caller would have to check first."],
  ["o", `def first[T](items: list[T]) -> T:
    return items[0]
print(first.__type_params__, len(first.__annotations__))`, ["(T,) 2","(~T,) 2","[T] 1","() 2"], 0, "The parameter is stored in a tuple. The annotations are items and return."],
  ["o", `type Price = int | float
print(isinstance(3, Price))`, ["True","False","TypeError: isinstance() arg 2 must be a type, a tuple of types, or a union","NameError: name 'Price' is not defined"], 2, "The alias is an object that only refers to the union."],
  ["o", `type Price = int | float
print(Price, Price.__value__, sep=" / ")`, ["int | float / int | float","Price / int | float","Price / Price","type / int | float"], 1, "The alias has a name of its own. The type is behind `__value__`."],
  ["o", `class Stack[T]:
    def __init__(self):
        self.items = []
    def push(self, x: T):
        self.items.append(x)
s = Stack[int]()
s.push("a")
print(s.items)`, ["TypeError","[]","[97]","['a']"], 3, "`[int]` is a note for the checker. Python does not look at it."],
  ["o", `class Box[T]:
    pass
a, b = Box[int](), Box[str]()
print(type(a) is type(b), type(a) is Box)`, ["True True","False True","False False","True False"], 0, "There is only one class. The types in brackets make no new one."],
  ["o", `type A = Missing
print("ok", end=" ")
try:
    A.__value__
except NameError:
    print("late")`, ["NameError: name 'Missing' is not defined","ok late","ok","late"], 1, "The right side runs only when somebody asks for it."],
  ["o", `def f[T](x: T) -> T:
    return x
print(T)`, ["T","~T","NameError: name 'T' is not defined","typing.TypeVar"], 2, "T is valid only within the definition of f."],
  ["o", `def f[T](x: T): ...
def g[T](x: T): ...
a, b = f.__type_params__[0], g.__type_params__[0]
print(a.__name__ == b.__name__, a is b)`, ["True True","False False","False True","True False"], 3, "Same name, but each definition has its own type parameter."],
  ["o", `class Response[B, E = ValueError]:
    pass
print([t.__name__ for t in Response[bytes].__args__])`, ["['bytes']","['bytes', 'ValueError']","['bytes', 'E']","TypeError: Too few arguments for Response"], 1, "The default fills the missing place."],
  ["o", `type = 5
type X = int
print(type, X.__name__)`, ["SyntaxError: invalid syntax","5 int","5 X","X X"], 2, "`type` is a soft keyword. It stays usable as a normal name."],
  ["o", `class P[T: (int, str)]:
    pass
t = P.__type_params__[0]
print(t.__bound__, len(t.__constraints__))`, ["None 2","(int, str) 0","int 1","None 0"], 0, "A tuple means constraints. A single type would be the bound."],
  ["o", `class Row[*Ts]:
    pass
print(len(Row[int, str, int].__args__), len(Row.__type_params__))`, ["1 1","3 1","3 3","TypeError: Too many arguments"], 1, "One parameter with a star takes any number of types."],
  ["t", "What is a generic, and why is it better than `Any`?", "A generic function or class has type parameters, blanks that the checker fills in at each use. They connect places: `def first[T](items: list[T]) -> T` says that the result has the type of the items. With `Any` the function would also accept everything, but the caller would get Any back, and from there on nothing is checked any more, since Any spreads through every expression. A type parameter keeps the information. At run time neither of the two checks anything."],
  ["t", "Explain bound and constraints with an example for each.", "A bound sets an upper limit: `def cheapest[P: Priced](items: list[P]) -> P` accepts Priced and all subclasses, allows `item.price` inside, and gives back the subclass, so a list of lamps yields a Lamp. Constraints are a closed list: `def join[S: (str, bytes)](a: S, b: S) -> S` takes two strings or two bytes, no mixture, and a subclass of str is treated as str. I use bounds nearly always, constraints when an operation works within each type but not between them."],
  ["t", "What really changed with PEP 695, apart from shorter code?", "Three things. First the scope: T lives only in its definition, it is no global object that every function shares and that a module exports. Second, laziness: the right side of `type X = …`, bounds and defaults run only when somebody asks for them, so recursive aliases work without quotes. Third, variance: nobody writes `covariant=True`, the checker finds it from the use. Also `type` creates a real alias object, which therefore cannot be used in `isinstance`."],
  ["t", "How does `type X = …` differ from `X = …`?", "The assignment gives the type a second name, X is the very same object, so `isinstance`, calls and inheritance work. The statement makes a `TypeAliasType` with a name, own type parameters and a lazy `__value__`. So it can refer to itself and to later names, it appears by name in messages, and the checker need not guess. But it is no class: `isinstance(x, X)` raises a TypeError. For annotations I take the statement, for names used in running code the assignment."],
  ["t", "How would you move a code base from TypeVar to the new syntax?", "First I check the oldest supported version: below 3.12 it is a SyntaxError, and no future import helps. An application can move at once, a library waits. Then I let Ruff do the work, UP046 and UP047 for classes and functions, UP040 for aliases, in small commits and with the type checker after each. By hand I look at aliases used in `isinstance`, at explicit `covariant=True`, and at classes that would mix old and new parameters, since that is a TypeError."],
  ["t", "What is left of type parameters at run time, and who uses it?", "Python remembers them but does not check them. `Cache.__type_params__` holds the parameters, `Cache[str, float]` is a small alias object with `__origin__` and `__args__`, and an instance made from it keeps this in `__orig_class__`, though only after `__init__` has run. Libraries such as Pydantic read this information and build validators from it. The class itself accepts any value, so `Cache[str, float]().put(\"a\", \"x\")` is no error in Python."],
  ["t", "What are defaults for type parameters good for?", "They let a generic type grow. If `Response[B]` gets a second parameter E, every annotation of the users would be incomplete; with `E = Exception` the old ones stay valid and mean the default. They also shorten common cases: since 3.13 `Generator[int]` is enough, because send and return type default to None. The order rule is that of function arguments, defaults at the end. For older versions `typing_extensions.TypeVar(default=…)` gives the same to checkers."],
  ["t", "Your function has the signature `def log[T](x: T) -> None`. What do you say in the review?", "The parameter does nothing. A type parameter is useful if it connects at least two places, two arguments or an argument and the result. Here T occurs once, so every value fits, and nobody learns which one it was. `x: object` means the same and is easier to read, and inside the function both allow equally little. If the function needs a property, for example `x.name`, then the type of the argument should be a Protocol or a base class, still without T."],
  ["t", "What is a TypeVarTuple, and where have you seen a use for it?", "`*Ts` stands for a row of any number of types in order, while a normal T is one type. With `def run[*Ts](f: Callable[[*Ts], None], *args: *Ts)` the checker compares the arguments with the parameters of f, one by one. In the typeshed `loop.call_soon`, `Thread`-like helpers and `asyncio.to_thread`-like functions need this kind of link, the latter with a ParamSpec since it also takes keywords. Other uses are typed rows of a database query and shapes of arrays."],
  ["t", "A colleague says: “We use `Cache[str, float]`, so only floats can be in there.” What do you answer?", "Only as far as the checker sees everything. Python itself checks nothing: a string goes in without an error if it comes from untyped code, from a function that returns Any, from a `cast`, or from JSON. So the types protect against mistakes in our own code, if all of it is checked strictly. At the border, where data enters the program, we need validation at run time, with Pydantic or our own checks. After that border the annotation can be trusted."],
  ["c", "A generic result", "Write the generic classes `Ok[T]` and `Err[E]` with the attribute `value` (or `error`), both with a method `map(f)`: `Ok(3).map(f)` returns `Ok(f(3))`, an `Err` returns itself. Write `def parse(text: str) -> Ok[int] | Err[str]`: digits become `Ok`, everything else `Err(\"not a number: …\")`. Use the new syntax: `Ok.__type_params__` must have one entry.", `class Ok:
    def __init__(self, value):
        self.value = value

class Err:
    def __init__(self, error):
        self.error = error

def parse(text):
    return Ok(int(text))`, `assert len(Ok.__type_params__) == 1 and len(Err.__type_params__) == 1, "class Ok[T]"
a = parse("41")
assert isinstance(a, Ok) and a.value == 41
b = a.map(lambda x: x + 1)
assert isinstance(b, Ok) and b.value == 42 and a.value == 41, "map makes a new Ok"
e = parse("x1")
assert isinstance(e, Err) and e.error == "not a number: x1", e.error
assert e.map(lambda x: 1 / 0) is e, "an Err stays as it is"`, `class Ok[T]:
    def __init__(self, value: T):
        self.value = value

    def map[U](self, f) -> "Ok[U]":
        return Ok(f(self.value))

class Err[E]:
    def __init__(self, error: E):
        self.error = error

    def map(self, f) -> "Err[E]":
        return self

def parse(text: str) -> Ok[int] | Err[str]:
    return Ok(int(text)) if text.isdigit() else Err(f"not a number: {text}")`],
  ["c", "Resolve an alias", "Write `resolve(tp)`. It returns the type behind an alias made with `type`, also through several aliases in a row, and for a generic one with its arguments: with `type Pair[T] = tuple[T, T]`, `resolve(Pair[int])` is `tuple[int, int]`. Everything that is no alias comes back unchanged.", `def resolve(tp):
    return tp.__value__`, `type Id = int
type UserId = Id
type Pair[T] = tuple[T, T]
type IdPair = Pair[int]
type Table[K, V] = dict[K, list[V]]
assert resolve(int) is int, "no alias: unchanged"
assert resolve(list[int]) == list[int]
assert resolve(UserId) is int, "through two aliases"
assert resolve(Pair[int]) == tuple[int, int], resolve(Pair[int])
assert resolve(IdPair) == tuple[int, int]
assert resolve(Table[str, float]) == dict[str, list[float]]`, `from typing import TypeAliasType, get_origin, get_args

def resolve(tp):
    while True:
        if isinstance(tp, TypeAliasType):
            tp = tp.__value__
        elif isinstance(get_origin(tp), TypeAliasType):
            tp = get_origin(tp).__value__[get_args(tp)]
        else:
            return tp`],
  ["c", "A list that checks", "Generic classes check nothing by themselves. Write `class Checked[T]`, used as `Checked[int]([1, 2])`: `append(x)` and the start values are checked against the type in brackets, a wrong one raises a TypeError. `items` returns a copy of the values as a list. `Checked([…])` without brackets accepts everything. Hint: `__class_getitem__` can return a subclass that remembers the type.", `class Checked[T]:
    def __init__(self, items=()):
        self._items = list(items)

    def append(self, x: T):
        self._items.append(x)

    @property
    def items(self):
        return list(self._items)`, `a = Checked[int]([1, 2])
a.append(3)
assert a.items == [1, 2, 3]
for bad in (lambda: a.append("x"), lambda: Checked[int]([1, "2"])):
    try:
        bad()
    except TypeError:
        pass
    else:
        raise AssertionError("a str among ints must raise a TypeError")
assert a.items == [1, 2, 3], "nothing was added"
s = Checked[str](["a"]); s.append("b")
assert s.items == ["a", "b"] and isinstance(s, Checked)
c = Checked([1, "x"]); c.append(None)
assert c.items == [1, "x", None], "without brackets everything is allowed"
c.items.append(5)
assert len(c.items) == 3, "items is a copy"`, `class Checked:
    _type = object

    def __class_getitem__(cls, tp):
        return type(f"Checked[{tp.__name__}]", (cls,), {"_type": tp})

    def __init__(self, items=()):
        self._items = []
        for x in items:
            self.append(x)

    def append(self, x):
        if not isinstance(x, self._type):
            raise TypeError(f"expected {self._type.__name__}, got {type(x).__name__}")
        self._items.append(x)

    @property
    def items(self):
        return list(self._items)`],
],
/* == end modern-type-syntax == */
/* == narrowing == */
'narrowing': [
  ["m", "What does “narrowing” mean?", ["Python converts a value to a smaller type","The checker knows after a condition that fewer types are possible","An annotation is changed at run time","A union is stored in less memory"], 1, "It follows your `if`, `match` and `return` and keeps for each line what is still possible."],
  ["m", "`x: int | str | None`. What is x after `if x is None: return`?", ["`int | str`","`int | str | None`","`object`","`Any`"], 0, "The branch with None has left the function. Only the rest comes to the next line."],
  ["m", "`discount: int | None`. Why is `if discount:` risky?", ["It raises a TypeError for None","The checker does not understand it","0 is treated like None","It is slower than `is None`"], 2, "0 is false. The checker shows it in the else branch as `Literal[0] | None`."],
  ["m", "Which condition does a checker NOT understand by itself?", ["`isinstance(x, int)`","`x is not None`","`callable(x)`","`if looks_like_number(x):`, a function returning bool"], 3, "It reads only the signature. `bool` says nothing about the type; `TypeIs` would."],
  ["m", "What makes a union “discriminated”?", ["Every variant has a field with a Literal value of its own","The variants have no common fields","It contains None","It is written in alphabetical order"], 0, "`if p.kind == \"card\"` is then enough to know the class."],
  ["m", "Why is one class with `number: str | None, iban: str | None` worse than two classes?", ["It needs more memory","Dataclasses do not allow it","It allows impossible states, and every use must check again","`match` does not work with it"], 2, "A card without a number should not be possible at all."],
  ["m", "What does a checker know below `case Card(number=n) if n.startswith(\"4\"):`?", ["That p is no Card","Card is still possible, since the guard may be false","That n is a digit","Nothing about p at all"], 1, "Only cases without a guard take a variant away."],
  ["m", "What does `case RED:` do if `RED` is a constant of the module?", ["It compares with the constant","SyntaxError","It compares the names","It fits everything and binds the name RED anew"], 3, "A plain name is a capture. With a dot, `Color.RED`, it is a comparison."],
  ["m", "Which argument type does `assert_never` accept?", ["`None`","`Any` only","`Never`, the type without values","Every type, it only raises"], 2, "So the call is right for the checker only if no variant is left."],
  ["m", "Union with four variants, `match` with three of them, `case _: raise ValueError()`. What does the checker say?", ["It names the missing variant","Nothing, since the default case catches everything","It demands a return type","“unreachable code”"], 1, "That is why `assert_never(p)` belongs there. It makes the hole visible."],
  ["m", "What happens at run time if `assert_never(x)` is reached?", ["An AssertionError, also with `python -O`","Nothing","An AssertionError, but not with `-O`","A TypeError"], 0, "It is a normal function that raises, not an `assert` statement."],
  ["m", "What does a function with the result `TypeIs[Card]` return at run time?", ["A Card or None","The class Card","A normal bool","A TypeIs object"], 2, "The promise is only in the annotation. The body returns True or False."],
  ["m", "`def is_valid_card(p: Pay) -> TypeIs[Card]` returns False for expired cards. What is wrong?", ["Nothing","It must raise an error","TypeIs may not be used with unions","In the else branch the checker believes that no Card is possible, which is false"], 3, "False must mean “not this type”. For more than the type take `TypeGuard` or return bool."],
  ["m", "Where do `TypeGuard` and `TypeIs` differ?", ["TypeGuard checks at run time","With TypeGuard the else branch learns nothing, and X replaces the old type","TypeIs works only for classes","TypeGuard is newer"], 1, "TypeIs narrows on both sides and combines the new knowledge with the old."],
  ["m", "Why can `list[object]` → `list[str]` not be checked with `TypeIs`?", ["Lists cannot be checked","`TypeIs` needs a class without brackets","`list[str]` is no subtype of `list[object]`","It can, and it should"], 2, "TypeIs demands a type that fits the parameter. TypeGuard does not."],
  ["m", "`if user.name is not None: user.reload(); user.name.upper()`. What do mypy and Pyright say?", ["An error, since reload may change the name","An error, since attributes are never narrowed","A warning that names reload","Nothing: they keep the narrowed type, although it may be wrong"], 3, "They are deliberately optimistic. A local variable makes it really safe."],
  ["m", "What does `cast(int, x)` do at run time?", ["Nothing, it returns x","It calls `int(x)`","It checks with isinstance","It raises an error if x is no int"], 0, "It is only a claim to the checker."],
  ["m", "Which of these narrows AND checks at run time?", ["`cast(str, x)`","`x: str = f()`","`assert isinstance(x, str)`","`reveal_type(x)`"], 2, "The others say or ask something, but they do not look at the value."],
  ["m", "Why should you write `raw: object = json.loads(body)`?", ["It is quicker than Any","Because with `object` the checker demands a check before each use","Because json returns only objects","So that errors in the JSON are ignored"], 1, "`json.loads` returns Any, and with Any everything would be allowed."],
  ["m", "What is `assert_type(x, str)` for?", ["Checking data from users","Converting x to str","Narrowing x to str","Testing which type the checker sees, for example in a library"], 3, "At run time it does nothing and returns x."],
  ["o", `def f(x: int | None) -> str:
    if x:
        return "value"
    return "nothing"
print(f(5), f(0), f(None))`, ["value value nothing","value nothing nothing","value nothing TypeError","value value value"], 1, "0 is false and lands in the branch meant for None."],
  ["o", `from typing import cast
x = cast(int, "7")
print(type(x).__name__, x * 2)`, ["int 14","TypeError","str 77","int 77"], 2, "cast converts nothing. The string stays a string."],
  ["o", `from typing import assert_never
def f(x):
    if x == 1:
        return "one"
    assert_never(x)
f(2)`, ["AssertionError: Expected code to be unreachable, but got: 2","TypeError: assert_never() accepts only Never","AssertionError","one"], 0, "At run time it is an emergency brake that shows the value."],
  ["o", `from typing import TypeIs
def is_int(x) -> TypeIs[int]:
    return isinstance(x, int)
print(is_int(True), is_int("1"), type(is_int(3)).__name__)`, ["True False TypeIs","False False bool","True False bool","True True bool"], 2, "bool is a subclass of int, and the function returns a plain bool."],
  ["o", `RED = "red"
match "blue":
    case RED:
        print("match", RED)`, ["match red","match blue","nothing is printed","SyntaxError: name capture 'RED' makes remaining patterns unreachable"], 1, "A plain name fits everything and is bound to the value."],
  ["o", `from typing import get_args, Literal
Kind = Literal["card", "bank"]
print("cash" in get_args(Kind), get_args(Kind))`, ["False ('card', 'bank')","True ('card', 'bank')","False Literal['card', 'bank']","TypeError: Literal cannot be inspected"], 0, "`get_args` gives the allowed values, useful for a check at run time."],
  ["o", `data = {"kind": "card", "number": 4111, "x": 1}
match data:
    case {"kind": "card", "number": str(n)}:
        print("A", n)
    case {"kind": "card", **rest}:
        print("B", sorted(rest))
    case _:
        print("C")`, ["A 4111","C","B ['kind', 'number', 'x']","B ['number', 'x']"], 3, "The number is an int, so the first pattern fails. `rest` has the keys that were not named."],
  ["o", `def f(x):
    match x:
        case bool():
            return "bool"
        case int() | float():
            return "number"
        case str() if x:
            return "text"
        case _:
            return "other"
print(f(1), f(True), f(""), f(2.5))`, ["number number text number","number bool other number","number bool text number","bool bool other number"], 1, "bool must stand before int. The empty string fails the guard."],
  ["o", `from typing import assert_type
print(assert_type(5, str))`, ["TypeError","AssertionError","5","None"], 2, "Only the checker reports it. At run time the value comes back."],
  ["o", `class User:
    name = "Ann"
    def reload(self):
        self.name = None
u = User()
if u.name is not None:
    u.reload()
    print(u.name.upper())`, ["AttributeError: 'NoneType' object has no attribute 'upper'","ANN","None","TypeError: 'NoneType' object is not callable"], 0, "The check was right when it ran, but the call changed the attribute."],
  ["o", `values = [0, "", None, [], "a", 3]
print([x for x in values if x], [x for x in values if x is not None])`, ["['a', 3] ['a', 3]","[0, 'a', 3] [0, '', [], 'a', 3]","['a', 3] [None]","['a', 3] [0, '', [], 'a', 3]"], 3, "Truth removes much more than None."],
  ["o", `from dataclasses import dataclass
@dataclass
class Card:
    number: str
def f(p):
    match p:
        case Card(number="4111"):
            return 1
        case Card(n):
            return n
print(f(Card("4111")), f(Card("5")))`, ["1 1","4111 5","1 5","TypeError: Card() accepts 0 positional sub-patterns (1 given)"], 2, "A dataclass has `__match_args__`, so the position works. The string is compared, n is bound."],
  ["t", "How does a type checker know that a value is no longer None?", "It follows the control flow. For each variable it keeps the set of possible types. A condition such as `x is None` splits this set: one branch gets None, the other the rest. If a branch ends with return, raise, continue or break, it does not flow back, so after an early return only the rest remains. Where branches meet, the types are united. It understands `isinstance`, `is None`, comparisons with literals, `match`, `callable` and plain truth, but not what a function with result bool does inside."],
  ["t", "Why do you prefer `if x is None` to `if not x`?", "Because `not x` is true for 0, \"\", empty containers and Decimal(0) as well. For a discount of 0 or an empty comment that is a different case from “not given”, and the program silently takes the wrong branch. The checker does not complain, since the types are right; at most `reveal_type` shows `Literal[0] | None` in the branch. I use plain truth where empty and missing really mean the same, for example for a list of errors."],
  ["t", "What is a discriminated union, and how do you use it?", "A union of types in which each has a field with a Literal value of its own, for example `kind: Literal[\"card\"]`. Comparing this field tells the checker which variant it is, so `p.number` is allowed only for a card. It is ideal for JSON, since the label is in the data, and Pydantic uses it to choose the model directly. The alternative, one class with many optional fields, allows states that cannot exist and needs a None check at every use."],
  ["t", "How does `assert_never` help when a union grows?", "At the end of a `match` or an `if` chain I call `assert_never(p)`. Its parameter has the type Never. If every variant was handled before, nothing is left of p, and the call is correct. When somebody adds a variant, it is left over, and the checker reports an error at each such place, with the name of the variant. So I get a list of places to change. At run time it raises an AssertionError, which stops data that no checker has seen. A default with ValueError would hide the hole."],
  ["t", "Compare TypeIs and TypeGuard.", "Both mark a function that returns bool as a check of a type. `TypeIs[X]` promises that True means X and False means not X. The checker narrows in both branches and combines X with what it knew. X has to fit the parameter type. `TypeGuard[X]` promises only the True side: the if branch gets exactly X, the else branch nothing. In return X may be something else, such as `list[str]` for a `list[object]`. I take TypeIs for pure type questions, TypeGuard for the rest."],
  ["t", "What can go wrong with a user-defined TypeIs function?", "The checker believes it without proof. If the body is wrong, all types after it are wrong, without a word. The subtle mistake is the No: a function `is_card` that returns False for expired cards says that such a value is no Card, so in the else branch the checker excludes Card, and a later `assert_never` seems to be satisfied. So the body should be a pure type question, one line with `isinstance`, and it deserves a test of its own."],
  ["t", "Why does narrowing of `self.x` sometimes lie?", "Because the check and the use are two reads of an attribute, and something may change it in between: a method call, another thread, or a property that returns something new each time. mypy and Pyright keep the narrowed type across calls anyway, otherwise nearly every program would be full of errors. The cure is a local variable: `if (name := self.name) is not None:` and then only `name`. It cannot be changed from outside, and the checker’s knowledge is really true."],
  ["t", "Which is better: `cast`, `assert isinstance` or an `if`?", "An `if` with a proper reaction is best, since the other case is handled. `assert isinstance(x, str)` is right when the other case would be a bug in our own code: it narrows and really checks, though `-O` removes it. `cast` only tells the checker to believe me. Nothing happens at run time, and a wrong cast moves the error to a far place. I use it when I know something that the checker cannot express, with a comment that gives the reason."],
  ["t", "How do you get type safety for JSON from another service?", "At the border I treat it as unknown. `json.loads` returns Any, which would switch the checks off, so I put the result into a variable of type `object`. Then one function parses it: a `match` with patterns for each kind, or a Pydantic model with a discriminated union. It returns objects of my own classes or raises a clear error that names the problem. Behind this function the types are right, and nobody checks again. An annotation such as `data: Payment = json.loads(…)` would only be a hidden cast."],
  ["t", "Union with `match`, or a base class with an abstract method: how do you decide?", "It depends on what grows. With a base class each variant brings its behaviour along; a new variant is one new class, and the abstract method cannot be forgotten. But a new operation touches all classes. With a union and `match` a new operation is one new function, and a new variant touches all functions, where `assert_never` lists the places. So I use a closed union for stable sets such as payment kinds or syntax trees, and a base class or Protocol if others should add variants."],
  ["c", "The fourth kind", "Write `fee(p)` for the union below with `match`: a `Card` costs 1.5 % of the amount, at least 0.30; a `Bank` nothing (0); a `Voucher` 0.10; a `Wallet` 1 %. Results are rounded to 2 places. Anything else must end in `assert_never`, so in an AssertionError.", `from dataclasses import dataclass
from typing import assert_never
@dataclass
class Card: amount: float
@dataclass
class Bank: amount: float
@dataclass
class Voucher: amount: float
@dataclass
class Wallet: amount: float
type Pay = Card | Bank | Voucher | Wallet

def fee(p: Pay) -> float:
    match p:
        case Card(amount=a):
            return round(a * 0.015, 2)
        case _:
            return 0`, `assert fee(Card(100)) == 1.5
assert fee(Card(10)) == 0.3, "at least 0.30"
assert fee(Bank(1000)) == 0 and fee(Voucher(50)) == 0.1
assert fee(Wallet(250)) == 2.5
try:
    fee("cash")
except AssertionError as e:
    assert "cash" in str(e), "use assert_never"
else:
    raise SystemExit("an unknown kind must raise")`, `from dataclasses import dataclass
from typing import assert_never
@dataclass
class Card: amount: float
@dataclass
class Bank: amount: float
@dataclass
class Voucher: amount: float
@dataclass
class Wallet: amount: float
type Pay = Card | Bank | Voucher | Wallet

def fee(p: Pay) -> float:
    match p:
        case Card(amount=a):
            return max(0.3, round(a * 0.015, 2))
        case Bank():
            return 0
        case Voucher():
            return 0.1
        case Wallet(amount=a):
            return round(a * 0.01, 2)
        case _:
            assert_never(p)`],
  ["c", "Parse at the border", "Write `parse_event(raw: object)`. It returns `(\"login\", user)` for `{\"type\": \"login\", \"user\": <str>}` and `(\"order\", id, items)` for `{\"type\": \"order\", \"id\": <int>, \"items\": [<str>, …]}`, items as a tuple. More keys are allowed. An id of `True` is not an int here. Everything else raises a ValueError.", `def parse_event(raw: object):
    if raw["type"] == "login":
        return "login", raw["user"]
    return "order", raw["id"], tuple(raw["items"])`, `assert parse_event({"type": "login", "user": "ann", "ip": "::1"}) == ("login", "ann")
assert parse_event({"type": "order", "id": 7, "items": ["a", "b"]}) == ("order", 7, ("a", "b"))
assert parse_event({"type": "order", "id": 8, "items": []}) == ("order", 8, ())
bad = [None, [], "login", {}, {"type": "login"}, {"type": "login", "user": 3}, {"type": "order", "id": "7", "items": []},
       {"type": "order", "id": True, "items": []}, {"type": "order", "id": 1, "items": "ab"}, {"type": "order", "id": 1, "items": ["a", 2]}]
for x in bad:
    try:
        parse_event(x)
    except ValueError:
        continue
    raise AssertionError(f"should be refused: {x}")`, `def parse_event(raw: object):
    match raw:
        case {"type": "login", "user": str(user)}:
            return "login", user
        case {"type": "order", "id": int(id_), "items": [*items]} if (
                not isinstance(id_, bool) and all(isinstance(i, str) for i in items)):
            return "order", id_, tuple(items)
        case _:
            raise ValueError(f"unknown event: {raw!r}")`],
  ["c", "First value that is there", "Write `coalesce(*values)`: it returns the first value that is not None, or None if there is none. And write `settings(user, team, default)`: three dicts with the same keys; for each key of `default` take the first value that is not None, in the order user, team, default. Values such as 0, \"\" and False are real values.", `def coalesce(*values):
    for v in values:
        if v:
            return v

def settings(user, team, default):
    return {k: user.get(k) or team.get(k) or v for k, v in default.items()}`, `assert coalesce(None, 0, 5) == 0, "0 is a value"
assert coalesce(None, None) is None and coalesce() is None
assert coalesce("", "x") == ""
d = {"discount": 5, "note": "none", "mail": True, "limit": None}
assert settings({"discount": 0}, {"note": "", "mail": None}, d) == {"discount": 0, "note": "", "mail": True, "limit": None}
assert settings({"mail": None}, {"mail": False, "extra": 1}, d)["mail"] is False
assert "extra" not in settings({}, {"extra": 1}, d)`, `def coalesce(*values):
    return next((v for v in values if v is not None), None)

def settings(user, team, default):
    return {k: coalesce(user.get(k), team.get(k), v) for k, v in default.items()}`],
],
/* == end narrowing == */
/* == variance-deep == */
'variance-deep': [
  ["m", "Why is `list[Dog]` not accepted for `list[Animal]`?", ["Dog has more methods than Animal","The function may append any Animal, and the caller’s list would then hold a Cat","Python copies the list, and the copy loses the type","Because lists are generic only since 3.9"], 1, "The danger is writing through a second name for the same list."],
  ["m", "A function only loops over its argument once. Which parameter type accepts the most?", ["`list[Animal]`","`Sequence[Animal]`","`Iterable[Animal]`","`tuple[Animal, ...]`"], 2, "Lists, tuples, sets and generators all fit."],
  ["m", "What does “covariant” mean for `X[T]`?", ["If Dog is below Animal, then `X[Dog]` is below `X[Animal]`","If Dog is below Animal, then `X[Animal]` is below `X[Dog]`","`X[Dog]` and `X[Animal]` are the same class","X accepts only one type"], 0, "The container goes along with its content. That is safe if T only comes out."],
  ["m", "Wanted: `Callable[[Dog], None]`. Which function may be handed over?", ["`def f(p: Poodle) -> None`","`def f(c: Cat) -> None`","Only `def f(d: Dog) -> None`","`def f(a: Animal) -> None`"], 3, "Arguments are contravariant. Whoever copes with all animals copes with dogs."],
  ["m", "Wanted: `Callable[[], Animal]`. Which function does NOT fit?", ["`def f() -> Dog`","`def f() -> Animal`","`def f() -> object`","`def f(x: int = 0) -> Cat`"], 2, "The result must be at least an Animal. Extra parameters with a default do no harm."],
  ["m", "Which of these types is covariant in its content?", ["`list`","`set`","`frozenset`","`dict` in its values"], 2, "It cannot be changed, so nobody can put anything wrong into it."],
  ["m", "`Mapping[K, V]`: what holds for the key K?", ["Covariant, like V","Invariant, since `keys()` gives it out and `m[key]` takes it in","Contravariant","It must be a str"], 1, "The value only comes out and is covariant."],
  ["m", "`def save(row: list[int | None])`, and `row: list[int]`. What is the best cure if you own `save`?", ["`cast` at each call","Make the list a tuple","Change the parameter to `Sequence[int | None]`","Change it to `list[Any]`"], 2, "If save only reads, the signature should say so."],
  ["m", "And if `save` belongs to somebody else?", ["`save(list(row))`, a fresh copy","`save(row[0])`","Nothing helps but `# type: ignore`","`save(tuple(row))`"], 0, "A new list takes the wished type, and your own cannot be changed by accident."],
  ["m", "Base: `def eat(self, food: Food) -> Animal`. Which override is wrong?", ["`def eat(self, food: Food) -> Dog`","`def eat(self, food: object) -> Dog`","`def eat(self, food: Meat) -> Animal`","`def eat(self, food: Food, slowly: bool = False) -> Animal`"], 2, "It demands more than the base promised. A caller with a variable of type Animal may pass any Food."],
  ["m", "How is the variance of `class Box[T]` determined?", ["It is always invariant","By the name of the type parameter","By a decorator","The checker reads it from the places where T is used"], 3, "Only out: covariant. Only in: contravariant. Both: invariant."],
  ["m", "`class Box[T]` stores `self.item: T` and has only `get()`. Why is it invariant?", ["Because of `__init__`","Because `item` can be written from outside","Because classes are always invariant","Because `get` is a method"], 1, "With `_item` it would be covariant. Private names do not count."],
  ["m", "Why does the parameter of `__init__` not count for the variance?", ["There is no object yet that somebody could misuse under a wider type","Because `__init__` returns None","Because it is private","It does count"], 0, "So a read-only box can take its content in `__init__` and is still covariant."],
  ["m", "What is the variance of `T = TypeVar(\"T\")` without further words?", ["Found by the checker","Covariant","Invariant","Contravariant"], 2, "With the old way you must say `covariant=True` yourself, or `infer_variance=True` since 3.12."],
  ["m", "What is the difference between `f(xs: Sequence[Animal]) -> Animal` and `f[A: Animal](xs: Sequence[A]) -> A`?", ["None","The second gives back the subclass that went in","The first refuses a list of dogs","The second is checked at run time"], 1, "Covariance lets the dogs in. The type parameter remembers that they were dogs."],
  ["m", "Which signature may safely append to a list of dogs?", ["`def add(items: list[Animal], x: Animal) -> None`","`def add(items: Sequence[Animal], x: Animal) -> None`","`def add(items: list[object], x: object) -> None`","`def add[A](items: list[A], x: A) -> None`"], 3, "List and new element are bound to the same type. With dogs A is Dog."],
  ["m", "What does Python do at run time with `check_in(dogs)`, although the checker complains?", ["TypeError","It copies the list","It runs, and the Cat ends up in the list","A warning is shown"], 2, "Variance is a matter of the checker. Python knows only `list`."],
  ["m", "What did Java do with arrays, as a famous counter-example?", ["Arrays are invariant","Arrays are covariant, and a wrong write fails at run time with an ArrayStoreException","Arrays are contravariant","Arrays cannot hold objects"], 1, "So every write must be checked at run time. Java generics avoid it and are invariant."],
  ["m", "What does Pyright say to `pet: Animal` in the base class and `pet: Dog` in the subclass?", ["An error, since the attribute can be written through the base type","Nothing, a result may become more precise","It demands `Final` in the base class only","It changes the base class to Dog"], 0, "Attributes are invariant. mypy lets it pass by default."],
  ["m", "An event system: `on(event: type[Event], handler: Callable[[Event], None])` refuses a handler for `ClickEvent`. What helps?", ["`handler: Callable[[Any], Any]` is the only way","`handler: Callable[[object], None]`","A cast in each handler","A type parameter: `on[E: Event](event: type[E], handler: Callable[[E], None])`"], 3, "It connects event and handler, so both are ClickEvent."],
  ["o", `class Animal: ...
class Dog(Animal): ...
dogs = [Dog()]
def add(animals: list[Animal]) -> None:
    animals.append(Animal())
add(dogs)
print([type(d).__name__ for d in dogs])`, ["['Dog']","['Dog', 'Animal']","TypeError: list[Dog] is not list[Animal]","['Dog', 'Dog']"], 1, "No check and no copy at run time."],
  ["o", `from typing import TypeVar
print(TypeVar("T"), TypeVar("A", covariant=True), TypeVar("B", contravariant=True))`, ["T A B","~T -A +B","~T +A -B","~T ~A ~B"], 2, "Plus is covariant, minus is contravariant, the tilde is invariant."],
  ["o", `print(issubclass(bool, int), list[bool] == list[int], isinstance([True], list))`, ["True False True","True True True","False False True","TypeError: issubclass() arg 1 must be a class"], 0, "bool is a subclass of int, but `list[bool]` is a type of its own, for the checker as well."],
  ["o", `from collections.abc import Sequence, MutableSequence
print(hasattr(Sequence, "append"), hasattr(MutableSequence, "append"), issubclass(list, Sequence))`, ["True True True","False False True","False True False","False True True"], 3, "Sequence has no method to write. That is why it can be covariant."],
  ["o", `class Base:
    def feed(self, food: str) -> str:
        return "ate " + food
class Strict(Base):
    def feed(self, food: str) -> str:
        if food != "meat":
            raise ValueError("only meat")
        return "ate meat"
def lunch(a: Base):
    return a.feed("hay")
print(lunch(Base()), end=" | ")
try:
    print(lunch(Strict()))
except ValueError as e:
    print("refused:", e)`, ["ate hay | ate hay","ate hay | ate meat","ate hay | refused: only meat","TypeError: Strict must accept every food"], 2, "The subclass demands more than its base. The types match, but the rule is broken all the same."],
  ["o", `class Box[T]:
    def __init__(self, x: T):
        self._x = x
    def get(self) -> T:
        return self._x
t = Box.__type_params__[0]
print(t.__covariant__, t.__contravariant__, t.__infer_variance__)`, ["True False True","False False False","True False False","False False True"], 3, "Python does not work out the variance. It only notes that a checker shall infer it."],
  ["o", `def apply(f, dogs):
    return [f(d) for d in dogs]
def name(a: object) -> str:
    return str(a).title()
print(apply(name, ("rex", "ida")))`, ["['Rex', 'Ida']","('Rex', 'Ida')","TypeError: name() expects object, got str","['rex', 'ida']"], 0, "A function for all objects fits where one for strings is wanted."],
  ["o", `from typing import TypeVar
try:
    TypeVar("X", covariant=True, contravariant=True)
except ValueError as e:
    print("ValueError")
else:
    print("fine")`, ["fine","ValueError","TypeError: keyword argument repeated","nothing is printed"], 1, "“Bivariant types are not supported.”"],
  ["o", `row = [1, 2, 3]
def save(r):
    r.append(None)
    return len(r)
print(save(list(row)), len(row), save(row), len(row))`, ["4 4 5 5","4 3 4 3","4 3 4 4","3 3 3 3"], 2, "With a copy your own list stays as it was. Without it None lands in it."],
  ["o", `a = (1, "x")
b = a + (None,)
print(len(a), len(b), a is b)`, ["3 3 True","2 2 False","2 3 False","TypeError: can only concatenate tuple"], 2, "A tuple is never changed, a new one is made. That is why tuples are covariant."],
  ["o", `from types import MappingProxyType
d = {"rex": 1}
m = MappingProxyType(d)
d["ida"] = 2
print(len(m), end=" ")
try:
    m["tom"] = 3
except TypeError:
    print("read-only")`, ["1 read-only","2 read-only","2 3","1 3"], 1, "A read-only view, but not a copy: it sees changes of the dict."],
  ["o", `class Animal: ...
class Dog(Animal): ...
def f(x: "Animal") -> "Dog": ...
def g(x: "Dog") -> "Animal": ...
def replaces(new, old):
    a, b = new.__annotations__, old.__annotations__
    ns = globals()
    return issubclass(ns[b["x"]], ns[a["x"]]) and issubclass(ns[a["return"]], ns[b["return"]])
print(replaces(f, g), replaces(g, f))`, ["True False","False True","True True","False False"], 0, "f accepts more and gives more precisely, so it can stand in for g."],
  ["t", "Explain to a colleague why `list[Dog]` is not a `list[Animal]`.", "Assume it were allowed. A function with the parameter `list[Animal]` may append a Cat, that is correct for a list of animals. But the argument is not copied, it is the same list that I call `dogs`. After the call there is a cat in it, and `d.bark()` fails far away. The checker sees only the signature, so it must refuse. If the function only reads, the signature should be `Sequence[Animal]`, which has no append, and then a list of dogs is welcome."],
  ["t", "What do covariant, contravariant and invariant mean? Give an example for each.", "It is about whether `X[Dog]` can replace `X[Animal]`. If X only gives T out, as `Sequence`, `tuple` or the result of a function, it goes along: covariant. If X only takes T in, as the argument of a callable, the direction turns: a handler for Animal can replace one for Dog, contravariant. If it does both, as list, set or dict values, only the same type is safe: invariant. It follows from the methods and is no matter of taste."],
  ["t", "Which types do you choose for parameters and which for results?", "For parameters the most general one that is enough: `Iterable` for one loop, `Sequence` for index and length, `Mapping` for lookups. This accepts more, tuples and generators for example, it is covariant, and it promises not to change the argument. For results the concrete one: `list[Dog]` or `dict[str, Dog]`, since the caller may do anything with a fresh object. If I want to protect a result that I keep, I return a tuple or type it as `Sequence`."],
  ["t", "How does the Liskov substitution principle relate to variance?", "It is the same thought. A subclass must be usable wherever the base is expected. For methods this means: parameters may be the same or wider, contravariant, the result the same or narrower, covariant, and no new required parameters. A Dog whose `eat` takes only Meat breaks callers who hold an Animal and pass Food. mypy names the principle in its message. If each subclass really needs its own type, I make the base generic: `class Animal[F: Food]`."],
  ["t", "How does a checker find the variance of your own generic class?", "With the new syntax it examines the class body: does T appear as a result, as a parameter, or in an attribute that can be written? Only out gives covariant, only in contravariant, both invariant. `__init__` and names with a leading underscore do not count, because outside code cannot use them on an existing object under a wider type. So a public attribute `item: T` makes the class invariant. A private attribute with a property keeps it covariant."],
  ["t", "A class was covariant, and after your harmless change the checker reports errors in other modules. What happened?", "I added a place where T goes in, for example a method `put(self, x: T)` or a public attribute. The checker then infers invariant, and all places that pass a `Box[Dog]` for a `Box[Animal]` are no longer accepted. This is a real change of the interface, also for users of a library. Either I split it, a reading base class or Protocol that others take as a parameter and a writing subclass, or I keep the attribute private. A test with `assert_type` or a small typed file would have shown it."],
  ["t", "`dict[str, int]` is refused for `dict[str, object]`. What is the reason, and what do you do?", "`dict` is invariant in its values: a function with `dict[str, object]` may put a string into it, and my dict would no longer hold only ints. If I own the function and it only reads, I change the parameter to `Mapping[str, object]`, which is covariant in the value. If it belongs to somebody else, I pass a copy, `dict(d)`, or give my variable the wide type when I create it. A cast would silence the message but leave the risk."],
  ["t", "Why are the arguments of a callable contravariant? Use a real example.", "Because the caller decides what goes in. A function `retry(on_error: Callable[[HTTPError], None])` calls my callback with HTTPErrors. A logger that accepts any Exception is fine, since every HTTPError is one. A callback that wants only a TimeoutError is not, because it would sooner or later get something else. So the replacement must accept at least as much. The result behaves the other way round: what comes out must be at least what was promised."],
  ["t", "When do you need a type parameter although `Sequence[Animal]` accepts the dogs?", "When something of the type comes back or goes in. `def oldest(xs: Sequence[Animal]) -> Animal` lets the dogs in, but the caller gets only an Animal and cannot call `bark`. With `def oldest[A: Animal](xs: Sequence[A]) -> A` the subclass is kept. The same for writing: `def add[A](items: list[A], x: A)` binds list and element, so a list of dogs accepts only dogs. If the function returns a number or nothing, the parameter would only be noise."],
  ["t", "Does variance matter at run time in Python? Compare with Java.", "No. Python has one class `list`, annotations are not checked, so a wrong element shows only when something is done with it. In Java arrays carry their element type and are covariant, so a wrong write is noticed at run time as an ArrayStoreException. Java generics are invariant, and the user widens them where needed with `? extends` and `? super`. In Python, as in Kotlin with `out` and `in`, the variance belongs to the definition of the class, and with the new syntax the checker even finds it."],
  ["c", "A shelf that only shows", "Write `class Shelf[T]`: made with `Shelf(iterable)`, it can be read (`len`, index, loop, `in`) but not changed, so a checker finds it covariant. `shelf[1:3]` returns a Shelf. `items` must not be reachable as a public attribute that can be written. `shelf.map(f)` returns a new Shelf with the results.", `class Shelf[T]:
    def __init__(self, items):
        self.items = list(items)
    def __len__(self):
        return len(self.items)
    def __getitem__(self, i):
        return self.items[i]`, `source = ["a", "b", "c"]
s = Shelf(source)
source.append("x")
assert len(s) == 3 and s[0] == "a" and s[-1] == "c", "a copy, not the list of the caller"
assert list(s) == ["a", "b", "c"] and "b" in s and "z" not in s
part = s[1:3]
assert isinstance(part, Shelf) and list(part) == ["b", "c"], "a slice is a Shelf"
assert list(s.map(str.upper)) == ["A", "B", "C"] and isinstance(s.map(len), Shelf)
assert not [n for n in vars(s) if not n.startswith("_")], "no public attribute"
for bad in ("append", "__setitem__", "__delitem__", "extend"):
    assert not hasattr(s, bad), bad
assert not isinstance(getattr(s, "items", ()), list)`, `class Shelf[T]:
    def __init__(self, items):
        self._items: tuple[T, ...] = tuple(items)

    def __len__(self) -> int:
        return len(self._items)

    def __getitem__(self, i):
        got = self._items[i]
        return Shelf(got) if isinstance(i, slice) else got

    def __iter__(self):
        return iter(self._items)

    def map(self, f):
        return Shelf(f(x) for x in self._items)`],
  ["c", "Which handler fits?", "Write `class Bus` with `on(event_type, handler)` and `emit(event)`. A handler for a base class also gets the events of the subclasses (a function for all events fits everywhere), a handler for `Click` gets only Clicks and their subclasses. `emit` calls the matching handlers in the order of their registration and returns their results as a list.", `class Bus:
    def __init__(self):
        self.handlers = {}
    def on(self, event_type, handler):
        self.handlers[event_type] = handler
    def emit(self, event):
        return [self.handlers[type(event)](event)]`, `class Event: ...
class Click(Event): ...
class DoubleClick(Click): ...
class Key(Event): ...
b = Bus()
b.on(Event, lambda e: "log")
b.on(Click, lambda e: "click")
b.on(Key, lambda e: "key")
b.on(Click, lambda e: "click2")
assert b.emit(Click()) == ["log", "click", "click2"], b.emit(Click())
assert b.emit(DoubleClick()) == ["log", "click", "click2"], "a DoubleClick is a Click"
assert b.emit(Key()) == ["log", "key"]
assert b.emit(Event()) == ["log"]
assert Bus().emit(Key()) == []`, `class Bus:
    def __init__(self):
        self.handlers = []

    def on(self, event_type, handler):
        self.handlers.append((event_type, handler))

    def emit(self, event):
        return [h(event) for t, h in self.handlers if isinstance(event, t)]`],
  ["c", "May this override that?", "Write `can_replace(new, old)` for two functions with annotated positional parameters (plain classes): True if `new` can stand in for `old`. That means: every parameter of `old` is accepted (same position, same or wider type), additional parameters of `new` have a default, and the result is the same class or a subclass.", `def can_replace(new, old):
    return new.__annotations__ == old.__annotations__`, `class Animal: ...
class Dog(Animal): ...
def base(x: Dog) -> Animal: ...
def wide(x: Animal) -> Dog: ...
def anyobj(x: object) -> Animal: ...
def vague(x: Dog) -> object: ...
def more(x: Dog, y: int = 0) -> Animal: ...
def needs(x: Dog, y: int) -> Animal: ...
def less() -> Animal: ...
assert can_replace(base, base) and can_replace(wide, base) and can_replace(anyobj, base)
assert not can_replace(base, wide), "wants a Dog, but any Animal may come"
assert not can_replace(vague, base), "gives less than promised"
assert can_replace(more, base), "an optional parameter does no harm"
assert not can_replace(needs, base), "nobody would pass y"
assert not can_replace(less, base), "cannot take the argument"`, `import inspect

def can_replace(new, old):
    a, b = inspect.signature(new), inspect.signature(old)
    pa, pb = list(a.parameters.values()), list(b.parameters.values())
    if len(pa) < len(pb) or any(p.default is p.empty for p in pa[len(pb):]):
        return False
    return (all(issubclass(o.annotation, n.annotation) for n, o in zip(pa, pb))
            and issubclass(a.return_annotation, b.return_annotation))`],
],
/* == end variance-deep == */
/* == overload-paramspec == */
'overload-paramspec': [
  ["m", "What is `@overload` for?", ["To select a function by argument types at run time","To tell the checker that the result type depends on the arguments","To make a function faster","To allow several implementations"], 1, "There is one implementation. The signatures above it are for the checker."],
  ["m", "Which body do the functions with `@overload` have?", ["The code for this variant","`raise NotImplementedError`","`...`, since they never run","`return None`"], 2, "Only the last definition without the decorator is executed."],
  ["m", "What happens if the implementation is missing and you call the function?", ["NotImplementedError: “You should not call an overloaded function”","The first overload runs","None comes back","NameError"], 0, "`@overload` returns a dummy that raises exactly this."],
  ["m", "In which order do you write overloads?", ["In any order, the checker finds the best one","The general one first","In alphabetical order","The special ones first, the general one last"], 3, "The first that fits wins. A general one on top hides all below it."],
  ["m", "`load` has overloads for `Literal[True]` and `Literal[False]`. A caller passes `flag: bool`. What does mypy say?", ["Nothing, both are tried and united","No overload variant matches","It takes the first one","It takes the implementation"], 1, "The signature of the implementation is not visible. Add one for `bool`."],
  ["m", "What does the checker NOT verify in an overloaded function?", ["That the implementation accepts all variants","That the calls fit one of the signatures","That the body really returns bytes for `raw=True`","That two overloads do not hide each other"], 2, "`str | bytes` is allowed in the body. The connection is a promise, so test it."],
  ["m", "Which relation needs no overload?", ["The result has the type of the first argument","Result bytes with `raw=True`, otherwise str","Without a default the result can be None, with one it cannot","With one argument an int, with two a tuple"], 0, "A type parameter says it: `def f[T](x: T) -> T`."],
  ["m", "A flag changes the result type. What is often better than two overloads?", ["Return Any","A cast at each call","`singledispatch`","Two functions, such as `read_text` and `read_bytes`"], 3, "Nothing to explain for people and checkers."],
  ["m", "What does `P` stand for in `def deco[**P, R](f: Callable[P, R])`?", ["A dict of keyword arguments","The whole parameter list of f, with names and defaults","The types of the positional arguments only","Any number of functions"], 1, "That is why the decorated function keeps its complete signature."],
  ["m", "How is the wrapper annotated?", ["`def wrapper(*args: P, **kwargs: P) -> R`","`def wrapper(*args: Any, **kwargs: Any) -> P`","`def wrapper(*args: P.args, **kwargs: P.kwargs) -> R`","`def wrapper(args: P.args) -> R`"], 2, "Both belong together. One of them alone is an error."],
  ["m", "Why do you need `functools.wraps` in addition to ParamSpec?", ["ParamSpec works for the checker, wraps keeps name, docstring and `__wrapped__` at run time","wraps makes the types visible to mypy","Without wraps ParamSpec raises an error","You do not need it any more"], 0, "Two worlds, two tools."],
  ["m", "A decorator only registers the function and returns it unchanged. Which signature is best?", ["`Callable[..., Any] -> Callable[..., Any]`","`[**P, R](f: Callable[P, R]) -> R`","`(f: object) -> object`","`[F: Callable[..., Any]](f: F) -> F`"], 3, "The same object comes out, so the same type does."],
  ["m", "`with_db` supplies the first argument. What is its signature?", ["`Callable[P, R] -> Callable[Concatenate[DB, P], R]`","`Callable[Concatenate[DB, P], R] -> Callable[P, R]`","`Callable[[DB], R] -> Callable[[], R]`","`Callable[..., R] -> Callable[P, R]`"], 1, "In goes a function that begins with a DB, out comes one without it."],
  ["m", "What can `Concatenate` NOT do?", ["Remove a first parameter","Add a first parameter","Work together with methods","Add a keyword parameter such as `timeout`"], 3, "It works only at the front and by position. For keywords take a Protocol or an argument of the decorator."],
  ["m", "What does `retry(3)` in `@retry(3)` return?", ["The decorated function","The result of the function","A decorator: a callable that takes a function and returns one","A ParamSpec"], 2, "Hence `-> Callable[[Callable[P, R]], Callable[P, R]]`."],
  ["m", "A normal `timed` decorator stands over an `async def`. What does it measure?", ["The whole time including the waits","Only the creation of the coroutine, nearly nothing","It raises a TypeError","The time of the event loop"], 1, "The wrapper gets the coroutine at once and returns it. It must be `async` and `await` it."],
  ["m", "Why does a decorator with `Callable[P, R]` also work for methods?", ["`self` is simply the first parameter in P","Checkers ignore `self`","`wraps` binds the method","It does not work"], 0, "And the wrapper is a function, so it is bound to the object like any method."],
  ["m", "A callback must be called as `f(done=3, total=10)`. How do you type it?", ["`Callable[[int, int], None]`","`Callable[..., None]`","A Protocol with `def __call__(self, *, done: int, total: int) -> None`","`Callable[{\"done\": int, \"total\": int}, None]`"], 2, "`Callable` has no names of parameters."],
  ["m", "What is the difference between `@overload` and `functools.singledispatch`?", ["None, one is the new name","`overload` is for methods only","`singledispatch` is checked by mypy only","`singledispatch` selects a function at run time by the class of the first argument"], 3, "`overload` exists only for the checker."],
  ["m", "A decorator returns None if the function raises an error. Which result type is right?", ["`Callable[P, R]`","`Callable[P, R | None]`","`Callable[P, None]`","`Callable[..., R]`"], 1, "Parameters stay, only the result changes. Now callers are reminded to check for None."],
  ["o", `from typing import overload
@overload
def f(x: int) -> str: ...
@overload
def f(x: str) -> int: ...
def f(x):
    return x
print(f(3), f("a"))`, ["3 0","TypeError","3 a","None None"], 2, "The overloads promise something else, but Python runs only the last definition."],
  ["o", `from typing import overload
@overload
def f(x: int) -> int: ...
@overload
def f(x: str) -> str: ...
try:
    f(1)
except NotImplementedError:
    print("no implementation")`, ["1","no implementation","None","TypeError: f() got an int"], 1, "A dummy is left over, and it raises."],
  ["o", `from typing import overload, get_overloads
@overload
def f(x: int) -> int: ...
@overload
def f(x: str) -> str: ...
def f(x):
    return x
print(len(get_overloads(f)), f.__annotations__)`, ["2 {}","3 {'x': int}","0 {}","2 {'x': str, 'return': str}"], 0, "The function itself is the implementation without annotations. The two others are kept in a registry."],
  ["o", `def shout(f):
    def wrapper(*args, **kwargs):
        return f(*args, **kwargs).upper()
    return wrapper
@shout
def greet(name):
    "Says hello."
    return "hi " + name
print(greet("ann"), greet.__name__, greet.__doc__)`, ["HI ANN greet Says hello.","hi ann wrapper None","HI ANN greet None","HI ANN wrapper None"], 3, "Without `functools.wraps` name and docstring are those of the wrapper."],
  ["o", `import functools, inspect
def deco(f):
    @functools.wraps(f)
    def wrapper(*args, **kwargs):
        return f(*args, **kwargs)
    return wrapper
@deco
def area(w, *, h=1):
    return w * h
print(inspect.signature(area), area(2, h=3))`, ["(*args, **kwargs) 6","(w, *, h=1) 6","(f) 6","(w, h) 6"], 1, "`signature` follows `__wrapped__`, which `wraps` has set."],
  ["o", `def with_db(f):
    def wrapper(*args):
        return f("DB", *args)
    return wrapper
@with_db
def find(db, name):
    return db + ":" + name
try:
    find("DB", "lamp")
except TypeError as e:
    print("TypeError", end=" ")
print(find("lamp"))`, ["DB:lamp DB:lamp","TypeError","TypeError DB:lamp","DB:DB"], 2, "The caller must no longer pass the connection."],
  ["o", `import asyncio, time
def timed(f):
    def wrapper(*a):
        t = time.perf_counter()
        r = f(*a)
        wrapper.took = time.perf_counter() - t
        return r
    return wrapper
@timed
async def slow():
    await asyncio.sleep(0.1)
    return "done"
r = await slow()
print(r, slow.took < 0.05)`, ["done True","done False","<coroutine> True","TypeError: object str can't be used in 'await' expression"], 0, "The wrapper measures only the creation of the coroutine."],
  ["o", `from functools import singledispatch
@singledispatch
def show(x):
    return "object"
@show.register
def _(x: int):
    return "int"
@show.register
def _(x: list):
    return "list"
print(show(True), show([1]), show("a"))`, ["object list object","int list str","bool list object","int list object"], 3, "This does select at run time, by the class of the first argument. bool is a subclass of int."],
  ["o", `def retry(times):
    print("a", end=" ")
    def decorate(f):
        print("b", end=" ")
        def wrapper():
            print("c", end=" ")
            return f()
        return wrapper
    return decorate
@retry(3)
def g():
    print("d", end=" ")
g(); g()`, ["a b c d a b c d","a b c d c d","c d c d","a b c d"], 1, "The two outer levels run once, at the definition. Only the wrapper runs at each call."],
  ["o", `class Count:
    def __init__(self, f):
        self.f = f
    def __call__(self, *args):
        return self.f(*args)
class Shop:
    @Count
    def name(self):
        return "shop"
try:
    print(Shop().name())
except TypeError:
    print("self is missing")`, ["shop","None","self is missing","AttributeError"], 2, "An object of a class without `__get__` is not bound. A wrapper function would be."],
  ["o", `def f(*args, **kwargs):
    return args, kwargs
def pass_on(*args, **kwargs):
    return f(args, kwargs)
print(pass_on(1, a=2))`, ["((1,), {'a': 2})","(((1,), {'a': 2}), {})","((1, 2), {})","TypeError"], 1, "The stars are missing in the call, so f gets a tuple and a dict as two arguments."],
  ["o", `from typing import Protocol
class OnProgress(Protocol):
    def __call__(self, *, done: int, total: int) -> None: ...
def run(cb: OnProgress):
    cb(done=1, total=2)
def bar(*, done, total):
    print(f"{done}/{total}")
run(bar)`, ["TypeError: bar does not inherit from OnProgress","1, 2","nothing is printed","1/2"], 3, "A Protocol asks for the form, not for the family. And Python checks nothing."],
  ["t", "When do you use `@overload`, and when not?", "When the type of the result depends on the value, the type or the presence of an argument, and no type parameter can say it: bytes with `raw=True`, `V | None` without a default but `V | D` with one. Not if the result simply has the type of an argument, that is a type parameter, and not if all variants have the same result, there a union in the parameter is enough. If a flag switches the result, I first think about two functions. Overloads are great for interfaces that must not change any more."],
  ["t", "What happens at run time with overloaded functions? Compare with Java.", "In Java the compiler selects one of several methods with their own bodies. In Python every `def` binds the same name, so only the last one is left, the implementation. The decorated ones are replaced by a dummy that raises NotImplementedError. The body must look at the arguments itself. If I want a selection at run time, I take `functools.singledispatch`, which looks at the class of the first argument. For tools, `typing.get_overloads` returns the upper signatures since 3.11."],
  ["t", "Type a decorator `timed` completely and explain each part.", "`def timed[**P, R](f: Callable[P, R]) -> Callable[P, R]:` P is the whole parameter list of the decorated function, R its result. The same pair in the result says: the signature stays. Inside stands `@functools.wraps(f)` and `def wrapper(*args: P.args, **kwargs: P.kwargs) -> R:`, which passes both on with `f(*args, **kwargs)`. So the checker reports wrong arguments again, and at run time name and docstring stay. For coroutines a second version with `async def wrapper` is needed."],
  ["t", "Why is `Callable[..., Any]` at a decorator dangerous in a large project?", "Because it works in silence. Every function below the decorator loses its signature: any arguments are accepted, and the result is Any. Any spreads into everything that is calculated from it, so the checker stops finding errors in whole areas, while the report still says “no issues”. With a popular decorator for logging or tracing that is half of the program. `disallow_any_decorated` in mypy shows such places. The cure is a ParamSpec, or `F -> F` if the function itself comes back."],
  ["t", "Explain `Concatenate` with an example from practice.", "It describes a parameter list with additional parameters at the front. A decorator that supplies a database session takes `Callable[Concatenate[Session, P], R]`, so a function whose first parameter is a Session, and returns `Callable[P, R]`. The checker then reports a function without the session parameter as well as a caller who still passes one. Pytest-like tools and web frameworks use such injections. The limit is that it works only by position and only at the front, not for keywords."],
  ["t", "How do you type a decorator that takes arguments?", "There are three levels. `retry(3)` returns the decorator, this takes the function and returns the wrapper. The signature is `def retry[**P, R](times: int) -> Callable[[Callable[P, R]], Callable[P, R]]`. P and R are declared at the outermost level because the return type mentions them. They remain open until the function comes. An alias `type Same[**P, R] = …` makes it readable. If it should work with and without brackets, `@retry` and `@retry(3)`, I need two overloads."],
  ["t", "Your decorator should work for sync and async functions. What do you do?", "The behaviour differs: for a coroutine function the wrapper must be `async` and `await` the call, otherwise it measures or catches nothing, since the call only creates a coroutine. So I check with `inspect.iscoroutinefunction(f)` and return one of two wrappers. For the types I write two overloads, first `Callable[P, Coroutine[Any, Any, R]]`, then `Callable[P, R]`; the async one is more special and must come first. Often two decorators with clear names are simpler to read and to test."],
  ["t", "When is a Protocol with `__call__` better than `Callable`?", "`Callable` knows only the types by position. A Protocol can say names, keyword-only parameters, defaults, overloads and attributes. So I use it for callbacks that are called with keywords, `on_progress(done=…, total=…)`, for functions with an additional parameter, and for objects that can be called and do more, such as the result of `lru_cache` with `cache_clear`. The function need not inherit from it, the form is enough. For simple callbacks with one argument `Callable` stays shorter and clearer."],
  ["t", "What does a checker verify in an overloaded function, and what do you test yourself?", "It verifies that the calls fit one of the signatures, that the implementation accepts all variants and its result covers theirs, that no signature hides another and that overlapping ones do not contradict each other. It does not verify that the body gives the promised type for each variant, because inside only the wide union is known. So I write a test per overload that checks the class of the result, and in libraries a typed file with `assert_type` that is run through the checker."],
  ["t", "How would you have typed a decorator before ParamSpec, and what was wrong with it?", "With `F = TypeVar(\"F\", bound=Callable[..., Any])`, `def deco(f: F) -> F` and `return cast(F, wrapper)`. For the caller this looks right, since the signature stays. But the cast hides errors in the wrapper, for example a forgotten argument or a missing return. And it cannot express a change: neither a parameter that is supplied nor another result. With `Callable[P, R]` the wrapper is really checked, and `Concatenate` or `R | None` describe the changes."],
  ["c", "A quiet decorator", "Write the decorator factory `quiet(*errors, default=None)`: the decorated function returns `default` if one of the given exceptions is raised, all others fly on. Name and docstring are kept, arguments are passed on completely. Without errors given, `quiet()` catches nothing.", `def quiet(*errors, default=None):
    def decorate(f):
        def wrapper(*args):
            try:
                return f(*args)
            except Exception:
                return default
        return wrapper
    return decorate`, `@quiet(ValueError, KeyError, default=-1)
def read(d, key, *, base=10):
    "Reads a number."
    return int(d[key], base)
assert read({"a": "11"}, "a") == 11 and read({"a": "11"}, "a", base=2) == 3
assert read({"a": "x"}, "a") == -1 and read({}, "a") == -1
assert (read.__name__, read.__doc__) == ("read", "Reads a number.")
try:
    read(None, "a")
except TypeError:
    pass
else:
    raise AssertionError("a TypeError was not named, it must fly on")
@quiet()
def boom():
    raise ValueError
try:
    boom()
except ValueError:
    pass
else:
    raise AssertionError("quiet() catches nothing")`, `import functools

def quiet(*errors, default=None):
    def decorate(f):
        @functools.wraps(f)
        def wrapper(*args, **kwargs):
            try:
                return f(*args, **kwargs)
            except errors:
                return default
        return wrapper
    return decorate`],
  ["c", "One decorator for both", "Write `counted(f)` for normal and for async functions. The decorated function has the attribute `calls` with the number of finished calls; a call that raised an error does not count. An async function stays a coroutine function (`inspect.iscoroutinefunction`) and is counted only when it has ended.", `import functools

def counted(f):
    @functools.wraps(f)
    def wrapper(*args, **kwargs):
        wrapper.calls += 1
        return f(*args, **kwargs)
    wrapper.calls = 0
    return wrapper`, `import asyncio, inspect
@counted
def half(x):
    return x // 2 if x % 2 == 0 else 1 / 0
assert half(4) == 2 and half.calls == 1 and half.__name__ == "half"
try:
    half(3)
except ZeroDivisionError:
    pass
assert half.calls == 1, "a failed call does not count"
@counted
async def fetch(x):
    await asyncio.sleep(0)
    return x
assert inspect.iscoroutinefunction(fetch), "must stay async"
c = fetch(5)
assert fetch.calls == 0, "not finished yet"
assert await c == 5 and fetch.calls == 1
assert await asyncio.gather(fetch(1), fetch(2)) == [1, 2] and fetch.calls == 3`, `import functools, inspect

def counted(f):
    if inspect.iscoroutinefunction(f):
        @functools.wraps(f)
        async def wrapper(*args, **kwargs):
            result = await f(*args, **kwargs)
            wrapper.calls += 1
            return result
    else:
        @functools.wraps(f)
        def wrapper(*args, **kwargs):
            result = f(*args, **kwargs)
            wrapper.calls += 1
            return result
    wrapper.calls = 0
    return wrapper`],
  ["c", "Supplied by name", "Write `inject(**services)`: a decorator that fills in parameters with the names given, if the caller has not passed them, by position or by name. A service is a function without arguments and is called only when needed. Names that the function does not have raise a TypeError already at decoration.", `def inject(**services):
    def decorate(f):
        def wrapper(*args, **kwargs):
            return f(*args, **kwargs, **services)
        return wrapper
    return decorate`, `made = []
def make_db():
    made.append(1)
    return "DB"
@inject(db=make_db, lang=lambda: "en")
def find(name, db, *, lang):
    return name, db, lang
assert find("lamp") == ("lamp", "DB", "en") and made == [1]
assert find("lamp", "mine") == ("lamp", "mine", "en") and made == [1], "passed by position: do not call the service"
assert find("lamp", lang="de") == ("lamp", "DB", "de")
assert find(db="x", name="n") == ("n", "x", "en")
try:
    inject(cache=dict)(lambda db: db)
except TypeError:
    pass
else:
    raise AssertionError("unknown name: TypeError at decoration")`, `import functools, inspect

def inject(**services):
    def decorate(f):
        sig = inspect.signature(f)
        if unknown := services.keys() - sig.parameters.keys():
            raise TypeError(f"{f.__name__} has no parameter {sorted(unknown)}")

        @functools.wraps(f)
        def wrapper(*args, **kwargs):
            given = sig.bind_partial(*args, **kwargs).arguments
            for name, make in services.items():
                if name not in given:
                    kwargs[name] = make()
            return f(*args, **kwargs)
        return wrapper
    return decorate`],
],
/* == end overload-paramspec == */
/* == typeddict-advanced == */
'typeddict-advanced': [
  ["m", "What is an object of a TypedDict at run time?", ["An instance of a new class with attributes","A frozen dict","A plain dict","A named tuple"], 2, "The class is only a description. `type(user) is dict`."],
  ["m", "What does `mail: NotRequired[str]` mean?", ["The key may be missing; if it is there, it holds a str","The value may be None","The key has the default \"\"","The checker ignores the key"], 0, "For None you write `str | None`. Both can be combined."],
  ["m", "PATCH request: `{\"mail\": null}` shall delete the address, a missing key shall change nothing. Which type?", ["`mail: str`","`mail: str | None`","`mail: NotRequired[str]`","`mail: NotRequired[str | None]`"], 3, "Both cases occur, so both must be in the type."],
  ["m", "What does `total=False` do?", ["All keys, also inherited ones, become optional","The keys of this class body become optional","The class accepts further keys","The checker stops checking this class"], 1, "Inherited keys keep what they were. Single keys are marked with `Required`."],
  ["m", "How do you type keyword arguments of different types?", ["`**kwargs: dict[str, Any]`","`**kwargs: Options`","`**kwargs: Unpack[Options]`","`*kwargs: Options`"], 2, "`**kwargs: Options` would say that each single value is an Options dict."],
  ["m", "What does `def f(**kwargs: float)` mean?", ["f gets a dict with one float","The keywords are converted to float","Only one keyword is allowed","Every keyword argument is a float"], 3, "The annotation describes the values, not the dict."],
  ["m", "Why is a `User` (TypedDict) no `dict[str, Any]` for the checker?", ["A function with this parameter could delete keys or write wrong values","It has too few keys","TypedDict does not inherit from dict","Any does not accept str"], 0, "For functions that only read, `Mapping[str, object]` is right."],
  ["m", "Which parameter type accepts every TypedDict for reading?", ["`dict[str, object]`","`Mapping[str, object]`","`dict`","`TypedDict`"], 1, "A Mapping cannot be written to, so nothing can be damaged."],
  ["m", "`key: str`, `user: User`. What does the checker say to `user[key]`?", ["It gives the union of all value types","It gives Any","An error, the key must be a literal","Nothing"], 2, "It cannot know which key is meant. A TypedDict is not made for loops."],
  ["m", "What does `id: ReadOnly[int]` do at run time?", ["Writing raises a TypeError","The dict becomes a mappingproxy","The value is copied on access","Nothing, only the checker refuses writing"], 3, "`ReadOnly` is a note, like all annotations."],
  ["m", "Why does `owner: ReadOnly[str | None]` in a parameter accept more dicts than `owner: str | None`?", ["Since nobody writes None into it, a dict whose owner is always a str is fine as well","Because ReadOnly means Any","Because the key may then be missing","It does not accept more"], 0, "Reading only is covariant, the same as with `Sequence`."],
  ["m", "Can a variable of type `User` contain keys that `User` does not know?", ["No, the checker excludes it","Yes, for example if it is an `Admin(User)` with further keys","Only with `total=False`","Only at run time through a bug"], 1, "What counts is that the demanded keys exist. In 3.15 `closed=True` excludes others."],
  ["m", "What does `class Headers(TypedDict, extra_items=str)` say?", ["All values are str","At most one further key","Further keys are allowed if their values are str","Further keys are converted to str"], 2, "New in 3.15. The known keys keep their own types."],
  ["m", "What happens with `class P(TypedDict, closed=True, extra_items=int)` in Python 3.15?", ["extra_items wins","closed wins","A SyntaxError","A TypeError, both contradict each other"], 3, "“No others” and “others with int” cannot both be true."],
  ["m", "When is a dataclass better than a TypedDict?", ["The data has methods, defaults or rules of its own","The data is sent as JSON right away","A library demands a dict","The keys are not known beforehand"], 0, "As soon as functions belong to the data, it deserves a class."],
  ["m", "And when is a plain `dict[str, int]` right?", ["For a user with id and age","Never in typed code","When the keys are data, for example words and their counts","When there are more than ten keys"], 2, "Fixed keys in the code are a record, keys that come from data are a dict."],
  ["m", "How do you describe a dict with the key `\"user-agent\"`?", ["`class H(TypedDict): user-agent: str`","`H = TypedDict(\"H\", {\"user-agent\": str})`","`class H(TypedDict): user_agent: str`","It is not possible"], 1, "The function form accepts any text as a key."],
  ["m", "What do you get from `User.__required_keys__`?", ["A dict with the types","A list in the order of the class","An error, it is private","A frozenset with the names of the required keys"], 3, "Together with `get_type_hints` it is enough for a small check at run time."],
  ["m", "What does `isinstance(data, User)` do for a TypedDict?", ["It checks the keys","It checks keys and types","It raises a TypeError","It returns `isinstance(data, dict)`"], 2, "“TypedDict does not support instance and class checks”."],
  ["m", "Which tool validates a TypedDict at run time in one line?", ["Pydantic: `TypeAdapter(User).validate_python(data)`","`typing.cast(User, data)`","`User(**data)`","`typing.assert_type(data, User)`"], 0, "cast and assert_type check nothing, `User(**data)` only makes a dict."],
  ["o", `from typing import TypedDict
class User(TypedDict):
    id: int
    name: str
u = User(id=7, name="Ann")
print(type(u).__name__, u == {"name": "Ann", "id": 7})`, ["User True","User False","dict True","dict False"], 2, "The call only builds a dict."],
  ["o", `from typing import TypedDict
class User(TypedDict):
    id: int
print(User(id="x", foo=1))`, ["TypeError: User() got an unexpected keyword argument 'foo'","{'id': 'x', 'foo': 1}","{'id': 'x'}","ValueError"], 1, "Neither keys nor types are checked at run time."],
  ["o", `from typing import TypedDict, NotRequired
class User(TypedDict):
    id: int
    mail: NotRequired[str]
print(User.__required_keys__, User.__optional_keys__)`, ["frozenset({'id'}) frozenset({'mail'})","('id',) ('mail',)","frozenset({'id', 'mail'}) frozenset()","['id'] ['mail']"], 0, "The class sorts its keys when it is made."],
  ["o", `from typing import TypedDict
class Base(TypedDict):
    a: int
class More(Base, total=False):
    b: int
print(sorted(More.__required_keys__), sorted(More.__optional_keys__))`, ["[] ['a', 'b']","['a', 'b'] []","['b'] ['a']","['a'] ['b']"], 3, "`total` applies only to the body of the class where it stands."],
  ["o", `from typing import TypedDict
class User(TypedDict):
    id: int
try:
    print(isinstance({"id": 1}, User))
except TypeError:
    print("not possible")`, ["True","False","not possible","None"], 2, "There is no User object that could be recognised."],
  ["o", `from typing import TypedDict, Unpack
class Options(TypedDict, total=False):
    timeout: float
def get(url, **options: Unpack[Options]):
    return sorted(options)
print(get("/", timeot=3))`, ["TypeError: get() got an unexpected keyword argument 'timeot'","['timeot']","[]","['timeout']"], 1, "The slip is found by the checker, not by Python."],
  ["o", `from typing import TypedDict, ReadOnly
class User(TypedDict):
    id: ReadOnly[int]
u: User = {"id": 1}
u["id"] = 2
print(u, User.__readonly_keys__)`, ["TypeError: 'User' object does not support item assignment","{'id': 1} frozenset({'id'})","{'id': 2} frozenset()","{'id': 2} frozenset({'id'})"], 3, "The class remembers the note, the dict does not know it."],
  ["o", `from typing import TypedDict, NotRequired, get_type_hints
class A(TypedDict):
    x: NotRequired[int]
print(get_type_hints(A)["x"].__name__, "NotRequired" in str(A.__annotations__["x"]))`, ["int True","int False","NotRequired True","NotRequired[int] False"], 0, "`get_type_hints` removes the words around it, unless you pass `include_extras=True`."],
  ["o", `old = {"name": "Ann", "mail": "a@x"}
for change in ({"mail": None}, {}):
    new = {**old, **change}
    print(new["mail"], end=" ")
print("mail" in change)`, ["None None False","a@x a@x True","None a@x False","None a@x True"], 2, "null overwrites, a missing key leaves the old value."],
  ["o", `from typing import TypedDict
H = TypedDict("H", {"user-agent": str, "class": int})
h: H = {"user-agent": "x", "class": 3}
print(list(H.__annotations__), h["class"])`, ["SyntaxError","['user-agent', 'class'] 3","['user_agent', 'class_'] 3","[] 3"], 1, "With the function form keys need not be valid names."],
  ["o", `def f(**kwargs):
    kwargs["a"] = 0
    return kwargs
d = {"a": 1}
print(f(**d), d)`, ["{'a': 0} {'a': 0}","{'a': 1} {'a': 1}","TypeError: f() got multiple values for 'a'","{'a': 0} {'a': 1}"], 3, "`**d` is unpacked into a new dict, so the caller’s dict stays as it was."],
  ["o", `from typing import TypedDict
class P(TypedDict, closed=True):
    x: int
class H(TypedDict, extra_items=str):
    host: str
print(P.__closed__, H.__extra_items__.__name__, P(x=1, y=2))`, ["True str TypeError","False NoExtraItems {'x': 1}","True str {'x': 1, 'y': 2}","True str {'x': 1}"], 2, "closed is a note as well. The dict with the additional key is made without an error.", {"py":"3.15"}],
  ["t", "When do you use a TypedDict, when a dataclass, when Pydantic?", "It depends on where the data lives. If it is a dict and stays one, a JSON body for a library, keyword options or rows of a driver, a TypedDict describes it without any cost. If it belongs to my program and has methods, defaults or rules, I take a dataclass. If it comes from outside and nobody has checked it, I need a validation at run time, and that is Pydantic. Often all three stand in one program: Pydantic at the border, dataclasses inside, a TypedDict where a dict is demanded."],
  ["t", "Explain `NotRequired[X]`, `X | None` and both together with a PATCH endpoint.", "`NotRequired[str]` allows that the key is missing, but if it is there, the value is a str. `str | None` demands the key and allows null. In a PATCH request missing means “leave it as it is”, and null means “delete the value”. A nickname that can be deleted is therefore `NotRequired[str | None]`, a name that can be changed but not deleted `NotRequired[str]`. In the code I must check `\"mail\" in change` and not `change.get(\"mail\")`, since get makes both cases equal."],
  ["t", "How do you type a wrapper that only passes options on to `requests.request`?", "I write a TypedDict `Options` with `total=False` and the options I allow: timeout as float, headers as `dict[str, str]`, and so on. Then `def get(url: str, **options: Unpack[Options])` calls `request(\"GET\", url, **options)`. All functions share this one description. The checker finds slips such as `timeot` and wrong types, and the editor suggests the names. With `**kwargs: Any` nothing of that would happen, and errors would show only at run time, deep inside the library."],
  ["t", "Why is a TypedDict not accepted as `dict[str, Any]`, and what do you change?", "`dict` can be changed. A function with this parameter may delete a required key or store a string under `id`, and the caller, who holds the same object as a User, would have a broken one. So the checker refuses, just as with `list[Dog]` for `list[Animal]`. If the function only reads, I annotate `Mapping[str, object]`, which accepts every TypedDict. If it really wants to change the dict, I pass a copy, `dict(user)`, and lose the precise type there on purpose."],
  ["t", "What does “a TypedDict is open” mean, and what follows from it?", "That a value of the type may have more keys than the class names, because subtypes with additional keys are accepted. So `items()` can give only object as value type, a union cannot be told apart with `in` for sure, and it is not accepted as `Mapping[str, int]` even if all known values are ints. Python 3.15 brings `closed=True` for “no other keys” and `extra_items=T` for “others only with this type”. Without it I tell unions apart with a Literal label."],
  ["t", "What is `ReadOnly` good for, beyond protection against writing?", "It makes the key covariant. A parameter whose key is only read may accept dicts with a more special value: `owner: ReadOnly[str | None]` takes a dict with `owner: str`, or `items: ReadOnly[Sequence[int]]` one with a list. Without it this would be refused, because the function could store something wider. Subclasses may narrow such keys, for example to a Literal. So in parameters that only read I mark the keys, as I would take Sequence instead of list. At run time nothing is protected."],
  ["t", "How do you check at run time whether a dict from JSON fits a TypedDict?", "Python does not do it; `isinstance` even raises a TypeError. The class knows its form, though: `__required_keys__` minus the keys of the dict gives the missing ones, `get_type_hints` the types without NotRequired and ReadOnly. For flat records with simple types that is a function of ten lines. For nested ones I use Pydantic: a `TypeAdapter(User)`, created once at module level, and `validate_python(data)` or `validate_json(body)`. The check stands at the border, so that everything behind it can rely on the type."],
  ["t", "A codebase passes `dict[str, Any]` through twenty functions. How do you bring order into it?", "First I look at which keys are used and write them into a TypedDict. That changes nothing at run time and can be done function by function; the checker finds slips at once. Keys that are not always there become NotRequired, and so I see who relies on them without a check. At the entrance I add a validation. If it then turns out that functions belong to the data or keys are added on the way, I turn it into a dataclass and convert only at the edges."],
  ["t", "What are the limits of a TypedDict class compared with a normal class?", "No methods, no default values, no `isinstance`, no checks and no private fields, since there is no object of its own, only a dict. Access works with literal keys only, so loops and `user[key]` lose the type. It can inherit only from other TypedDicts (and Generic), and a key that can be written may not change its type in a subclass. In exchange it costs nothing, serialises directly to JSON and fits every interface that wants a dict."],
  ["t", "How do defaults work with `Unpack` options, and what is a clean solution?", "A TypedDict has no defaults, it only says which keys may be missing. So the function decides: `timeout = options.get(\"timeout\", 5.0)`. If several functions share the options, the defaults should stand in one place, for example `settings = DEFAULTS | options` with a constant dict in the innermost function, so that they do not differ. If defaults and rules grow, a frozen dataclass `Options` as a normal parameter is better; it has defaults, a repr and can be tested, at the price that callers must create it."],
  ["c", "Validate a TypedDict", "Write `check(cls, data)` for TypedDict classes whose types are plain classes such as int or str (also inside `NotRequired` or `ReadOnly`). It returns `data`, if all is right, otherwise it raises a ValueError with the problems, sorted and joined with “; ”: `missing: name`, `unknown: x`, `wrong type: id`. A bool is not accepted for int.", `def check(cls, data):
    for key in cls.__annotations__:
        if key not in data:
            raise ValueError(f"missing: {key}")
    return data`, `from typing import TypedDict, NotRequired, ReadOnly
class User(TypedDict):
    id: ReadOnly[int]
    name: str
    mail: NotRequired[str]
good = {"id": 1, "name": "a"}
assert check(User, good) is good and check(User, {**good, "mail": "m"})["mail"] == "m"
def msg(data):
    try:
        check(User, data)
    except ValueError as e:
        return str(e)
assert msg({"id": 1}) == "missing: name", msg({"id": 1})
assert msg({"id": "1", "name": "a", "x": 0}) == "unknown: x; wrong type: id"
assert msg({"mail": None}) == "missing: id; missing: name; wrong type: mail"
assert msg({"id": True, "name": "a"}) == "wrong type: id"`, `from typing import get_type_hints

def check(cls, data):
    hints = get_type_hints(cls)
    found = [f"missing: {k}" for k in cls.__required_keys__ - data.keys()]
    for key, value in data.items():
        if key not in hints:
            found.append(f"unknown: {key}")
        elif not isinstance(value, hints[key]) or (isinstance(value, bool) and hints[key] is not bool):
            found.append(f"wrong type: {key}")
    if found:
        raise ValueError("; ".join(sorted(found)))
    return data`],
  ["c", "Apply a patch", "Write `apply_patch(cls, old, change)` and return a new dict. A missing key in `change` keeps the value, None deletes the key, but only if it is optional in the TypedDict `cls`; for a required key None raises a ValueError. Keys in `cls.__readonly_keys__` must not change (the same value is allowed), and unknown keys raise a ValueError. `old` stays as it was.", `def apply_patch(cls, old, change):
    old.update({k: v for k, v in change.items() if v is not None})
    return old`, `from typing import TypedDict, NotRequired, ReadOnly
class User(TypedDict):
    id: ReadOnly[int]
    name: str
    mail: NotRequired[str]
old = {"id": 1, "name": "Ann", "mail": "a@x"}
assert apply_patch(User, old, {"name": "Anna"}) == {"id": 1, "name": "Anna", "mail": "a@x"}
assert apply_patch(User, old, {"mail": None}) == {"id": 1, "name": "Ann"}, "None deletes"
assert old == {"id": 1, "name": "Ann", "mail": "a@x"}, "old must not change"
assert apply_patch(User, {"id": 1, "name": "B"}, {"mail": None}) == {"id": 1, "name": "B"}
assert apply_patch(User, old, {"id": 1}) == old and apply_patch(User, old, {}) is not old
for bad in ({"id": 2}, {"name": None}, {"nmae": "x"}):
    try:
        apply_patch(User, old, bad)
    except ValueError:
        continue
    raise AssertionError(f"must be refused: {bad}")`, `def apply_patch(cls, old, change):
    new = dict(old)
    for key, value in change.items():
        if key not in cls.__required_keys__ | cls.__optional_keys__:
            raise ValueError(f"unknown key {key}")
        if key in cls.__readonly_keys__ and value != old.get(key):
            raise ValueError(f"{key} cannot be changed")
        if value is not None:
            new[key] = value
        elif key in cls.__optional_keys__:
            new.pop(key, None)
        else:
            raise ValueError(f"{key} cannot be deleted")
    return new`],
  ["c", "Options with real protection", "Write the decorator `strict_options`. It reads the TypedDict from the annotation `**options: Unpack[Opts]` of the function and checks at each call: unknown keywords raise a TypeError whose message contains the wrong name and, if there is a similar key, `did you mean '…'` (use `difflib.get_close_matches`); a missing required key raises a TypeError too. Everything else is passed on. Hint: `get_args(f.__annotations__[\"options\"])`.", `def strict_options(f):
    return f`, `from typing import TypedDict, Unpack, Required
class Opts(TypedDict, total=False):
    timeout: float
    retries: int
    key: Required[str]
@strict_options
def get(url, **options: Unpack[Opts]):
    return url, options
assert get("/", key="k", retries=2) == ("/", {"key": "k", "retries": 2})
assert get.__name__ == "get"
def msg(**kw):
    try:
        get("/", **kw)
    except TypeError as e:
        return str(e)
    raise AssertionError(f"must raise: {kw}")
m = msg(key="k", timeot=3)
assert "timeot" in m and "did you mean 'timeout'" in m, m
assert "zzz" in msg(key="k", zzz=1) and "did you mean" not in msg(key="k", zzz=1)
assert "key" in msg(timeout=1), "a required key is missing"`, `import functools
from difflib import get_close_matches
from typing import get_args

def strict_options(f):
    cls, = get_args(f.__annotations__["options"])
    known = cls.__required_keys__ | cls.__optional_keys__

    @functools.wraps(f)
    def wrapper(*args, **options):
        for name in options:
            if name not in known:
                near = get_close_matches(name, known, n=1)
                hint = f", did you mean {near[0]!r}?" if near else ""
                raise TypeError(f"unknown option {name!r}{hint}")
        if missing := cls.__required_keys__ - options.keys():
            raise TypeError(f"missing options: {sorted(missing)}")
        return f(*args, **options)
    return wrapper`],
],
/* == end typeddict-advanced == */
/* == annotations-runtime == */
'annotations-runtime': [
  ["m", "What does Python itself do with the annotation in `def f(x: int)` when f is called?", ["It checks x and raises a TypeError","It converts x to int","Nothing","It checks only in debug mode"], 2, "Annotations are stored. Only checkers and libraries use them."],
  ["m", "When are annotations calculated in Python 3.14?", ["When they are read for the first time","When the function is defined","At each call of the function","Never, they are strings"], 0, "PEP 649: a hidden function `__annotate__` runs on demand, and the result is kept."],
  ["m", "Why does `class Node: left: Node | None` raise a NameError in Python 3.13?", ["A class may not refer to itself","`|` is not allowed for classes","The annotation runs in the class body, when the name Node does not exist yet","`left` has no value"], 2, "In 3.14 it is calculated later, when the class exists."],
  ["m", "What does `from __future__ import annotations` do?", ["It switches on the way of Python 3.14","It stores each annotation as a string","It removes all annotations","It checks types at run time"], 1, "PEP 563. Libraries must turn the text back into a type, which fails for local names."],
  ["m", "What is the status of the future import in Python 3.14?", ["It is a SyntaxError","It has become the default","It does nothing any more","It works as before, but is deprecated and will be removed some time after 2029"], 3, "It stays at least until Python 3.13 has reached its end."],
  ["m", "`x: Missing`, where the name does not exist. What does `get_annotations(C, format=Format.FORWARDREF)` give?", ["`{'x': ForwardRef('Missing', …)}`","NameError","`{}`","`{'x': None}`"], 0, "A place holder that can be evaluated later."],
  ["m", "Which format is right for a tool that prints signatures in documentation?", ["`Format.VALUE`","`Format.FORWARDREF`","`Format.STRING`","There is none"], 2, "It gives the source text without calculating anything."],
  ["m", "What does `typing.get_type_hints(cls)` do in addition to `get_annotations(cls)`?", ["It checks the values of an instance","It includes the base classes, resolves strings and removes `Annotated`","It sorts the names","It works for modules only"], 1, "With `include_extras=True` the metadata stay."],
  ["m", "What is `Annotated[int, Gt(0)]` for a type checker?", ["int","A subclass of int","`Any`","An error, if it does not know `Gt`"], 0, "The metadata are only for whoever reads them at run time."],
  ["m", "How does a library get at the metadata of an `Annotated` hint?", ["`hint.metadata()`","`hint.__args__[0]`","`typing.get_origin(hint)`","`hint.__metadata__`"], 3, "`__origin__` is the type, `__metadata__` the tuple with the rest."],
  ["m", "Why does FastAPI recommend `Annotated[User, Depends(f)]` instead of `user: User = Depends(f)`?", ["It is faster","The default value is free, and a direct call in a test does not get a Depends object","Defaults are deprecated in Python","The old form no longer works"], 1, "And the annotated type can be given a name and used again."],
  ["m", "Which import may stand under `if TYPE_CHECKING:`?", ["The model that a FastAPI endpoint receives","The type of a Pydantic field","A class that is used only in annotations that no library reads","The base class of your class"], 2, "What is read at run time must be imported at run time."],
  ["m", "What makes a name in a class body a field of a dataclass?", ["A value","An uppercase first letter","An entry in `__init__`","An annotation"], 3, "`y = 0` without one is a plain class attribute."],
  ["m", "A decorator without `functools.wraps` sits between FastAPI and your function. What happens?", ["The framework sees `(*args, **kwargs)` without types","Nothing, FastAPI looks through it","The function is called twice","A SyntaxError"], 0, "`wraps` copies the annotations and sets `__wrapped__`, which `inspect.signature` follows."],
  ["m", "Why should a Pydantic `TypeAdapter` not be created inside a request function?", ["It is not thread-safe","Building it from the annotations is expensive, using it is cheap","It keeps the data of the last request","It is forbidden in async functions"], 1, "Read once, build the plan, check often: a constant at module level."],
  ["m", "A metaclass reads `ns[\"__annotations__\"]`. What happens in Python 3.14?", ["It works as before","It gets strings","KeyError: the namespace has a function for the annotations instead","It gets ForwardRefs"], 2, "Use `annotationlib.get_annotate_from_class_namespace(ns)`."],
  ["m", "What is the advantage of 3.14’s way over storing strings?", ["It uses no memory","Errors are found earlier","It works without a compiler","The hidden function sees its surroundings, so local classes are found"], 3, "A string knows only its text. The function keeps the scope."],
  ["m", "What is a disadvantage of lazy annotations?", ["A slip in an annotation shows only when something reads it","Programs start more slowly","Forward references need quotes","Checkers can no longer read them"], 0, "So a checker in CI matters even more."],
  ["m", "How does our `validated` decorator match arguments with names?", ["It looks at the values","It reads the source text of the call","`inspect.signature(f).bind(*args, **kwargs)`","It allows keyword arguments only"], 2, "`bind` follows the rules of a real call and gives a dict from name to value."],
  ["m", "Which statement about `cls.__annotations__` for a class without own annotations is right (3.10+)?", ["It returns those of the base class","It returns an empty dict","It raises an AttributeError","It returns None"], 1, "Since 3.10 it belongs to the class itself. `get_type_hints` collects the bases."],
  ["o", `def f(a: print("x", end=" ")): ...
print("defined", end=" ")
f.__annotations__
f.__annotations__
print("end")`, ["x defined end","defined x x end","defined x end","defined end"], 2, "`end=\" \"` joins the lines: nothing at the definition, once at the first reading, then the kept result.", {"py":"3.14"}],
  ["o", `class Node:
    left: Node | None
print(sorted(Node.__annotations__), "Node" in str(Node.__annotations__["left"]))`, ["['left'] True","NameError: name 'Node' is not defined","['left'] False","[] False"], 0, "It is calculated when the class already exists.", {"py":"3.14"}],
  ["o", `def f(x: int, y: "str" = 1) -> bool: ...
print(list(f.__annotations__), type(f.__annotations__["y"]).__name__)`, ["['x', 'y'] type","['x', 'y', 'return'] type","['x'] str","['x', 'y', 'return'] str"], 3, "The result stands under “return”. Quotes give a string also in 3.14."],
  ["o", `def f(x: int):
    return x * 2
print(f("ab"))`, ["TypeError","abab","4","ab"], 1, "Python does not check annotations."],
  ["o", `from typing import Annotated, get_type_hints
def f(a: Annotated[int, "gt 0"]): ...
print(get_type_hints(f)["a"].__name__, get_type_hints(f, include_extras=True)["a"].__metadata__)`, ["Annotated ('gt 0',)","int gt 0","int ('gt 0',)","int (int, 'gt 0')"], 2, "Without `include_extras` only the type is left."],
  ["o", `from typing import Annotated
A = Annotated[Annotated[int, 1], 2]
print(A.__metadata__, A.__origin__.__name__)`, ["(1, 2) int","(2,) Annotated","(2, 1) int","(1,) int"], 0, "Nested ones are flattened, the inner metadata come first."],
  ["o", `from dataclasses import dataclass, fields
@dataclass
class P:
    x: int = 0
    y = 5
print([f.name for f in fields(P)], P(1).y)`, ["['x', 'y'] 5","['x'] 5","['x'] AttributeError","['y'] 5"], 1, "y has no annotation, so it is no field."],
  ["o", `class A:
    x: int
class B(A):
    y: str
from typing import get_type_hints
print(list(B.__annotations__), list(get_type_hints(B)))`, ["['x', 'y'] ['x', 'y']","['y'] ['y']","['x', 'y'] ['y']","['y'] ['x', 'y']"], 3, "`__annotations__` belongs to the class itself. get_type_hints collects from the bases."],
  ["o", `def deco(f):
    def wrapper(*args, **kwargs):
        return f(*args, **kwargs)
    return wrapper
@deco
def pay(amount: int) -> str: ...
print(pay.__annotations__)`, ["{'amount': <class 'int'>, 'return': <class 'str'>}","{}","{'args': 'P.args'}","AttributeError: 'function' object has no attribute '__annotations__'"], 1, "Without `functools.wraps` the wrapper has annotations of its own: none."],
  ["o", `import inspect
def f(a, b=2, *, c=3): ...
b = inspect.signature(f).bind(1, c=5)
before = dict(b.arguments)
b.apply_defaults()
print(before, len(b.arguments))`, ["{'a': 1, 'c': 5} 3","{'a': 1, 'b': 2, 'c': 5} 3","{'a': 1} 3","(1, 5) 2"], 0, "`bind` gives only what was passed. `apply_defaults` adds the rest."],
  ["o", `from annotationlib import get_annotations, Format
def f(a: Missing, b: int): ...
print(get_annotations(f, format=Format.STRING))`, ["NameError: name 'Missing' is not defined","{'a': None, 'b': 'int'}","{'a': 'Missing', 'b': 'int'}","{'b': 'int'}"], 2, "The text is produced without looking up the names.", {"py":"3.14"}],
  ["o", `from annotationlib import get_annotations, Format
class C:
    x: Later
ref = get_annotations(C, format=Format.FORWARDREF)["x"]
Later = float
print(type(ref).__name__, ref.evaluate().__name__)`, ["float float","str float","ForwardRef Later","ForwardRef float"], 3, "The place holder finds the name later, when it exists.", {"py":"3.14"}],
  ["t", "How does FastAPI turn `def pay(amount: int)` into validation?", "When the decorator runs, it reads the signature with `inspect.signature` and the types with something like `get_type_hints`. For each parameter it decides where the value comes from: path, query, body, or a dependency found in `Annotated[..., Depends()]`. From the type it lets Pydantic build a validator. This happens once at the start. At each request it takes the raw strings, runs the validators, answers with 422 if something does not fit, and otherwise calls my function with finished values. Python itself checks nothing."],
  ["t", "What changed for annotations in Python 3.14, and why?", "Before, they were calculated when the function or class was defined. That raised NameErrors for names defined later, and it cost time and memory for something that is rarely read. Now the compiler creates a function `__annotate__`, and only the first access to `__annotations__` runs it. Forward references work without quotes, imports are cheaper, and since it is a function with its scope, local classes are found too. With `annotationlib` a tool can choose real values, place holders for unknown names, or the text."],
  ["t", "Why did PEP 563, annotations as strings, not become the default?", "For checkers it was fine, but libraries that read types at run time got only text. To get the type back they have to evaluate it in the right namespace, and a string does not know in which function it was written. Classes defined locally or names imported only for the checker could not be found, and Pydantic and FastAPI broke in such cases. PEP 649 keeps the laziness but stores a function instead of text, so the surroundings are kept. The future import still works in 3.14 but is deprecated."],
  ["t", "What is `Annotated` for? Give two examples from frameworks.", "It attaches information to a type without changing it: the checker sees `Annotated[int, x]` as int, and a library finds x in `__metadata__` at run time. FastAPI uses `Annotated[User, Depends(current_user)]` to say where a value comes from, Pydantic `Annotated[int, Field(gt=0)]` for rules. Several libraries can share one annotation, each takes the objects it knows. Compared with a default value as a carrier, the default stays free, and the combination can be given a name and used in many places."],
  ["t", "When is `if TYPE_CHECKING:` right, and when does it cause errors?", "It is right for imports that are needed only in annotations which nobody reads at run time: it avoids circular imports and saves loading time. It causes errors as soon as a library reads the annotation, for example in Pydantic models, FastAPI endpoints or with `singledispatch`. Then the name is missing, and a NameError comes, since 3.14 perhaps only at the first request. Linters such as Ruff propose the move automatically, so I tell them which base classes and decorators are evaluated at run time."],
  ["t", "Compare `cls.__annotations__`, `annotationlib.get_annotations` and `typing.get_type_hints`.", "`cls.__annotations__` gives the values of this one class and raises a NameError if a name is unknown. `get_annotations` gives the same but with a choice of format, so unknown names can become ForwardRefs or text. `get_type_hints` goes through the base classes as well, evaluates strings, and strips `Annotated`, `Required` and similar words unless `include_extras=True` is passed. For a validator of classes I take the last one, for a documentation tool the second with STRING. I never read from `__dict__`."],
  ["t", "How would you build a decorator that validates arguments from annotations?", "At decoration I read `inspect.signature(f)` and `get_type_hints(f, include_extras=True)` once and build a plan: for every name the type and the rules from `Annotated`. The wrapper, made with `functools.wraps`, binds the arguments with `sig.bind`, converts or checks each value, collects all errors and raises one exception, otherwise it calls the function. Important are the separation of the expensive reading from the cheap checking, and the handling of unions and generics, where I would rather use Pydantic’s `validate_call`."],
  ["t", "What do you look at in annotations when you move a project to Python 3.14?", "First update the libraries that read annotations: Pydantic, SQLAlchemy, attrs, FastAPI. Then I search for `__dict__[\"__annotations__\"]` and for metaclasses that read the namespace, because there is now an annotate function there. Annotations with side effects run later. The future import can stay as long as 3.13 is supported; after that I remove it together with the quotes, by Ruff. A test that imports all modules is no longer enough to find bad annotations, so a type checker runs in CI."],
  ["t", "What does a dataclass read from the annotations, and what not?", "It needs the names and their order, since every annotated name in the class body becomes a field; a name without an annotation stays a class attribute. The type is not checked, and it is stored only for information in `field.type`. Two types matter to it: `ClassVar` is no field, and `InitVar` is passed to `__post_init__` but not stored. In 3.14 it reads with place holders, so a type that is not yet defined does no harm. Checks at run time must be written in `__post_init__`."],
  ["t", "Is it good style to change behaviour through annotations? Name pros and cons.", "In its favour: one line describes the type, the validation and the documentation, and they cannot drift apart. That is why FastAPI and Pydantic are so popular. Against it: an annotation is normally without effect, so readers do not expect that a change of a type changes the behaviour; errors come from deep inside the framework; imports for types have to be real. So I use it at the borders of the program with well-known libraries, and avoid inventing such magic for a single project, where a normal function call would say the same."],
  ["c", "Commands from functions", "Write `run(f, argv)`. `argv` is a list of strings: first the positional values, then options such as `--loud` (for a parameter annotated with bool, sets True) or `--times 3`. Convert every value with the annotated type (int, float, str; without an annotation it stays a str) and call `f`. An unknown option raises a ValueError. Parameters with underscores are written with a dash.", `def run(f, argv):
    return f(*argv)`, `def greet(name: str, age: int = 0, *, loud: bool = False, max_len: int = 99):
    text = f"{name}/{age + 1}"[:max_len]
    return text.upper() if loud else text
assert run(greet, ["ann"]) == "ann/1"
assert run(greet, ["ann", "4"]) == "ann/5", "4 must become an int"
assert run(greet, ["ann", "4", "--loud"]) == "ANN/5"
assert run(greet, ["ann", "--max-len", "3", "--loud"]) == "ANN"
def plain(a, b: float): return a, b
assert run(plain, ["1", "2"]) == ("1", 2.0)
for bad in (["ann", "--nope"], ["ann", "x"]):
    try:
        run(greet, bad)
    except ValueError:
        continue
    raise AssertionError(bad)`, `import inspect
from typing import get_type_hints

def run(f, argv):
    names, hints = list(inspect.signature(f).parameters), get_type_hints(f)
    args, options, words = [], {}, iter(argv)
    for word in words:
        if word.startswith("--"):
            name = word[2:].replace("-", "_")
            if name not in names:
                raise ValueError(f"unknown option {word}")
            tp = hints.get(name, str)
            options[name] = True if tp is bool else tp(next(words))
        else:
            args.append(hints.get(names[len(args)], str)(word))
    return f(*args, **options)`],
  ["c", "Fields with rules", "Write the class decorator `checked`. For all annotated fields (also inherited ones) it creates `__init__` with keyword arguments; missing ones raise a TypeError. Rules from `Annotated` are functions that return True or False; if one says False, a ValueError with the field name is raised. The rules also apply when an attribute is set later.", `def checked(cls):
    def __init__(self, **values):
        for k, v in values.items():
            setattr(self, k, v)
    cls.__init__ = __init__
    return cls`, `from typing import Annotated
positive = lambda x: x > 0
class Base:
    id: Annotated[int, positive]
@checked
class Item(Base):
    name: Annotated[str, str.islower, lambda s: len(s) < 6]
    price: float
i = Item(id=1, name="lamp", price=2.5)
assert (i.id, i.name, i.price) == (1, "lamp", 2.5)
def fails(err, f, word):
    try:
        f()
    except err as e:
        assert word in str(e), e
    else:
        raise AssertionError(f"{word}: {err.__name__} expected")
fails(ValueError, lambda: Item(id=0, name="lamp", price=1), "id")
fails(ValueError, lambda: Item(id=1, name="Lamp", price=1), "name")
fails(ValueError, lambda: Item(id=1, name="lampshade", price=1), "name")
fails(TypeError, lambda: Item(id=1, name="lamp"), "price")
fails(ValueError, lambda: setattr(i, "id", -1), "id")
assert i.id == 1
i.price = -3; i.other = 1`, `from typing import get_type_hints

def checked(cls):
    rules = {name: getattr(hint, "__metadata__", ())
             for name, hint in get_type_hints(cls, include_extras=True).items()}

    def __init__(self, **values):
        if missing := rules.keys() - values.keys():
            raise TypeError(f"missing: {sorted(missing)}")
        for name, value in values.items():
            setattr(self, name, value)

    def __setattr__(self, name, value):
        if not all(rule(value) for rule in rules.get(name, ())):
            raise ValueError(f"{name}: {value!r} is not allowed")
        object.__setattr__(self, name, value)

    cls.__init__, cls.__setattr__ = __init__, __setattr__
    return cls`],
  ["c", "Inject by type", "Write `class Container` with `provide(cls, factory=None)` and `get(cls)`. `get` creates one object per class and keeps it. Without a factory it calls the class and passes, for every parameter of `__init__` with an annotation, the object of that type, also over several levels. An unknown class raises a LookupError, a circle a RuntimeError.", `class Container:
    def __init__(self):
        self.factories = {}
    def provide(self, cls, factory=None):
        self.factories[cls] = factory or cls
    def get(self, cls):
        return self.factories[cls]()`, `class Config:
    def __init__(self): self.url = "db://"
class DB:
    def __init__(self, config: Config): self.config = config
class Repo:
    def __init__(self, db: DB, config: Config): self.db, self.config = db, config
class A:
    def __init__(self, b: "B"): ...
class B:
    def __init__(self, a: A): ...
c = Container()
for k in (Repo, DB, A, B): c.provide(k)
try:
    c.get(Repo)
except LookupError:
    pass
else:
    raise AssertionError("Config is unknown: LookupError")
c.provide(Config)
r = c.get(Repo)
assert isinstance(r.db, DB) and r.db.config is r.config and c.get(Repo) is r, "one object per class"
d = Container(); d.provide(DB, lambda: "fake")
assert d.get(DB) == "fake"
try:
    c.get(A)
except RecursionError:
    raise AssertionError("find the circle before Python does")
except RuntimeError:
    pass
else:
    raise AssertionError("a circle must raise")`, `from typing import get_type_hints

class Container:
    def __init__(self):
        self._factories, self._made, self._open = {}, {}, set()

    def provide(self, cls, factory=None):
        self._factories[cls] = factory or (lambda: self._build(cls))

    def _build(self, cls):
        hints = get_type_hints(cls.__init__) if "__init__" in vars(cls) else {}
        hints.pop("return", None)
        return cls(**{name: self.get(tp) for name, tp in hints.items()})

    def get(self, cls):
        if cls in self._made:
            return self._made[cls]
        if cls not in self._factories:
            raise LookupError(f"nobody provides {cls.__name__}")
        if cls in self._open:
            raise RuntimeError(f"circle at {cls.__name__}")
        self._open.add(cls)
        try:
            self._made[cls] = self._factories[cls]()
        finally:
            self._open.discard(cls)
        return self._made[cls]`],
],
/* == end annotations-runtime == */
/* == type-checkers == */
'type-checkers': [
  ["m", "What does mypy do by default with the body of `def f(x): …` without annotations?", ["It infers the types of x","It does not check it","It reports the missing annotations","It treats x as object"], 1, "`check_untyped_defs` switches the check on, `disallow_untyped_defs` demands annotations."],
  ["m", "A typed function calls `y = old(x)`, and `old` has no annotations. Which type does y have for mypy?", ["object","The type of the return statement","None","Any"], 3, "So everything made from y is unchecked as well. Pyright would infer the result."],
  ["m", "What is the difference between a parameter of type `Any` and of type `object`?", ["With Any everything may be done with it, with object nothing without a check","None","object accepts fewer values","Any is checked at run time"], 0, "Both accept every value. Any switches the checker off, object forces you to look."],
  ["m", "Which annotation lets Any in, although it looks complete?", ["`items: list[int]`","`items: Sequence[str]`","`items: list`","`items: object`"], 2, "A bare container is `list[Any]`. `disallow_any_generics` reports it."],
  ["m", "Which option reports `return json.loads(text)` in a function with `-> dict[str, int]`?", ["`check_untyped_defs`","`warn_return_any`","`strict_equality`","`warn_unused_ignores`"], 1, "json.loads returns Any, and Any would leave the function under a precise type."],
  ["m", "What does the file `py.typed` mean?", ["The library is written in typed Python 3.12 or newer","It contains the types","mypy created it as a cache","The library asks checkers to use its annotations"], 3, "PEP 561. The file is empty, only its presence counts."],
  ["m", "What is in a package such as `types-requests`?", ["Only `.pyi` files with signatures","A typed copy of requests","A mypy plugin","Tests for the types"], 0, "Stubs from the typeshed project. At run time they do nothing."],
  ["m", "Why is `ignore_missing_imports = true` for the whole project bad?", ["It makes mypy slower","It is not allowed together with strict","A misspelt or missing package silently becomes Any","It ignores all errors in imports of your own modules only"], 2, "Set it in an override for the one module that has no types."],
  ["m", "What is wrong with a bare `# type: ignore`?", ["Pyright does not know it","It is deprecated","It hides every error on this line, also future ones","It works only at the top of a file"], 2, "Write the error code in brackets and the reason after it."],
  ["m", "Which option helps to get rid of old ignores?", ["`warn_unused_ignores`","`disallow_any_expr`","`ignore_errors`","`no_implicit_reexport`"], 0, "It reports each ignore that hides nothing any more."],
  ["m", "What is a strength of mypy over Pyright?", ["It checks untyped functions by default","It is written in Rust","It runs in the browser","Plugins, for example for Django and SQLAlchemy models"], 3, "Pyright has no plugins on principle."],
  ["m", "What does Pyright do with a function without a return annotation?", ["It takes the result as Any","It infers the result from the return statements","It reports an error","It skips the function"], 1, "That is why it finds more in untyped code, and why the two sometimes disagree."],
  ["m", "Which statement about ty and Pyrefly is right?", ["Both are plugins for mypy","Both are written in TypeScript","Both are written in Rust and reached version 1.0 in 2026","Both check types at run time"], 2, "Pyrefly comes from Meta, ty from Astral. Both are also language servers."],
  ["m", "An old project gets a type checker. What do you do first?", ["Annotate all modules in alphabetical order","Switch on strict and repair everything","Write stubs for all libraries","Run it with gentle rules, fix the findings and put it into CI at once"], 3, "From this day on it cannot get worse. Everything else follows in steps."],
  ["m", "Which modules do you annotate first?", ["Those that many others import and that import little themselves","The tests","The newest ones","The longest ones"], 0, "Models and helpers: their types take effect in all places of use."],
  ["m", "What is a baseline (ratchet)?", ["The minimum version of the checker","A speed measurement","A list of the old errors: only new ones fail, and the list may only get shorter","A strict configuration for new modules"], 2, "So a strict rule can be switched on without repairing 900 places first."],
  ["m", "Why does a baseline not compare line numbers?", ["mypy does not print them","They shift with every edit above","They differ between systems","The file would get too large"], 1, "File, error code, message and their number are stable enough."],
  ["m", "A pre-commit hook runs mypy in an environment of its own. What is the danger?", ["It does not see the installed libraries, so everything from them is Any or missing","It checks too strictly","It changes the files","It cannot be switched off"], 0, "Run it in the project environment: `uv run mypy src`."],
  ["m", "Why should the version of the checker be fixed in the lock file?", ["Older versions are faster","Otherwise the cache does not work","A new release may report new errors and turn CI red without a change of the code","Licences change"], 2, "Updating it is a change of its own, with the repairs in the same pull request."],
  ["m", "What will a strict type checker never find?", ["A wrong argument type","A missing check for None","A misspelt attribute","Wrong logic with right types, such as plus instead of minus"], 3, "Types do not replace tests. They make some of them superfluous."],
  ["o", `def total(items):
    return 1 + "a"
print("module is loaded")`, ["TypeError: unsupported operand type(s) for +: 'int' and 'str'","module is loaded","1a","SyntaxError"], 1, "Python notices the error only when the function is called, and mypy skips it by default."],
  ["o", `from typing import Any
x: Any = "5"
y: int = x
print(y * 2)`, ["55","10","TypeError","5"], 0, "Any fits every annotation, so no checker complains. At run time it is still a string."],
  ["o", `import json
data: dict[str, int] = json.loads('{"price": "9"}')
try:
    print(data["price"] + 1)
except TypeError:
    print("TypeError")`, ["10","91","TypeError","9"], 2, "The annotation is only a claim. json.loads returned Any."],
  ["o", `x: int = "a"  # type: ignore
print(type(x).__name__)`, ["int","TypeError","NoneType","str"], 3, "The comment is for the checker. For Python it is nothing but a comment."],
  ["o", `from typing import TYPE_CHECKING
if TYPE_CHECKING:
    import does_not_exist
print(TYPE_CHECKING)`, ["True","False","ModuleNotFoundError: No module named 'does_not_exist'","None"], 1, "Checkers take it as True, at run time it is False and the block is skipped."],
  ["o", `from collections import Counter
old = Counter({"a": 2, "b": 1})
now = Counter({"a": 3, "c": 1})
print(sorted((now - old).elements()), dict(old & now))`, ["['a', 'c'] {'a': 2}","['a', 'a', 'a', 'c'] {'a': 3}","['c'] {'a': 2, 'b': 1}","['b'] {'a': 2}"], 0, "The difference holds the new errors, the intersection is the new baseline."],
  ["o", `import ast
tree = ast.parse("def f(a: int, b): ...")
args = tree.body[0].args.args
print([a.arg for a in args if a.annotation is None], tree.body[0].returns)`, ["['a'] None","['b'] ...","['b'] None","[] None"], 2, "A small tool can count missing annotations without running the code."],
  ["o", `def f(a: int, b) -> str: ...
def g(a, b): ...
def share(*fs):
    have = sum(len(x.__annotations__) for x in fs)
    want = sum(x.__code__.co_argcount + 1 for x in fs)
    return f"{have}/{want}"
print(share(f, g))`, ["3/6","2/6","2/4","1/2"], 1, "f has annotations for a and the result, g none. Two parameters plus the result each."],
  ["o", `import re
line = 'shop/tax.py:7: error: Missing type parameters  [type-arg]'
m = re.match(r"([^:]+):(\\d+): error: .*\\[(.+)\\]$", line)
print(m[1], m[3])`, ["shop/tax.py 7","7 type-arg","shop/tax.py [type-arg]","shop/tax.py type-arg"], 3, "File and error code are the parts worth comparing. The line number is group 2."],
  ["o", `print(1 == "1", [] == (), "a" in ["b", 3])`, ["False False False","True True False","TypeError","False True False"], 0, "Legal, but never true. `strict_equality` reports such comparisons."],
  ["o", `def price(x) -> int:
    return x * 2
r = price("ab")
print(r, price.__annotations__)`, ["TypeError","abab {'x': 'Any', 'return': <class 'int'>}","abab {'return': <class 'int'>}","0 {'return': <class 'int'>}"], 2, "x has no annotation and counts as Any. Python does not check the result either."],
  ["o", `from typing import cast
def names(rows):
    return [r["name"] for r in rows]
result = cast(list[str], names([{"name": 1}, {"name": "b"}]))
print([type(n).__name__ for n in result])`, ["['str', 'str']","TypeError","['int']","['int', 'str']"], 3, "The cast silences the checker and changes nothing. The 1 is still an int."],
  ["t", "CI says “Success: no issues found”, but a TypeError occurs in production. What do you look at?", "First at the function with the error: does it have annotations? mypy skips bodies without them, unless `check_untyped_defs` is set. Then I follow the value: does it come from an untyped function, `json.loads`, a library without `py.typed` or a bare `dict`? Then it was Any and unchecked. I look at the configuration too: a global `ignore_missing_imports`, excluded folders, an environment without the libraries. `--any-exprs-report` shows how much of the module was really checked. The repair belongs at the source of the Any."],
  ["t", "Explain gradual typing and the role of `Any`.", "Python lets typed and untyped code live together, so that types can be added step by step. The link is Any: a function without annotations takes and returns Any, and Any is compatible with everything in both directions. So old code raises no errors. The price is that Any spreads: every expression made from it is Any, and inside typed functions the checks disappear without a message. That is why strict options mostly hunt places where Any enters: untyped functions, bare generics, untyped imports, returned Any."],
  ["t", "Which parts of `--strict` would you switch on first, and why?", "`check_untyped_defs` first, since it needs no new annotations and finds real errors in old code. Then `warn_unused_ignores` and `strict_equality`, cheap and tidy. Then `disallow_untyped_defs` and `disallow_any_generics` for each package that is finished, because they need work. `warn_return_any` shows where JSON or untyped libraries leak in. In new packages I set strict from the start. For the old rest I keep a baseline, so that no rule must wait until everything is repaired."],
  ["t", "How do you deal with a library that has no types?", "First I look whether a newer version contains `py.typed`, or whether stubs exist, `types-…` or `…-stubs`. If not, I write a small `.pyi` file with the few functions I use and put the folder into `mypy_path`; that takes minutes and gives precise types. Another good way is a thin module of our own that wraps the library, with annotated functions, so that Any ends there. Only if it does not matter do I set `ignore_missing_imports`, and then only in an override for this one module."],
  ["t", "mypy or Pyright: what are the real differences?", "mypy checks only annotated functions by default and treats the result of the others as Any. Pyright checks everything and infers results. mypy has plugins, which Django and older SQLAlchemy code need, Pyright has none. Pyright is faster, gives answers while typing in VS Code through Pylance and follows the typing standard quickly. They infer some types differently, for example the join of two branches or an empty list. I choose by framework and editor, and let one of them decide in CI in a fixed version."],
  ["t", "Would you switch a large project to ty or Pyrefly? How do you decide?", "Speed is the obvious gain: seconds instead of minutes, and answers in the editor at once. I would test three things on our own code: does it understand our frameworks, Pydantic, Django, SQLAlchemy; how many findings differ from the present checker, and who is right; how good are the messages. The published conformance results help. I would let developers use it in the editor first, while the old one stays the judge in CI, compare for some weeks and switch when the difference is small and explained."],
  ["t", "Describe a plan for adding types to 80 untyped modules.", "Step one: gentle settings, repair the few findings, into CI the same day. Step two: `check_untyped_defs`, and a baseline for what cannot be repaired at once, so new errors fail and old ones may only get fewer. Step three: annotate the modules that many others import, models and helpers, since their types spread. Finished packages are set to strict by an override, new ones begin strict. Tools add the simple annotations, people review. Types and behaviour never change in the same commit, and small pull requests keep it readable."],
  ["t", "How do you treat `# type: ignore` in a team?", "It is allowed, but it needs an error code and a reason: `# type: ignore[arg-type]  # stub is wrong, issue 512`. The code keeps it from hiding other errors on the line; `ignore-without-code` in mypy enforces it. `warn_unused_ignores` reports it once it is superfluous, for example after an update of the stubs. Before an ignore I try to narrow with an `assert isinstance` or to correct the annotation. If one kind of ignore appears again and again, then one source is wrong, and that is what should be repaired."],
  ["t", "What do types find, what do tests find? Do you need both?", "Types find mistakes in the connections for all paths, also those no test runs: wrong arguments, a forgotten None, a misspelt attribute, a union with a missing case. Tests find wrong behaviour for concrete examples: a plus instead of a minus, a wrong order, a misunderstood requirement. Types need no examples but know nothing about meaning, and they end where Any or outside data begins. So I need both. With good types I save the tests that only check that a wrong type is refused."],
  ["t", "Which configuration mistakes make a type check in CI worthless?", "An exit code that is swallowed, `|| true`. An environment without the project’s libraries, so that all imports are Any. A global `ignore_missing_imports`, which hides that. Large `exclude` patterns that somebody once added in a hurry. A checker version that is not fixed, so that people learn to ignore red builds. A `python_version` newer than the oldest supported one. And measuring only the share of annotated functions, although one untyped central module lets Any into all others. I check it with a deliberate mistake now and then."],
  ["c", "How typed is it?", "Write `coverage(source)`: for the functions in a piece of source code (also methods and nested ones, sync and async) it returns `(annotated, total)`, counted in places: every parameter except `self` and `cls` as the first parameter of a method, `*args` and `**kwargs` too, plus the result. For `__init__` the result is not counted.", `import ast

def coverage(source):
    have = total = 0
    for node in ast.walk(ast.parse(source)):
        if isinstance(node, ast.FunctionDef):
            for a in node.args.args:
                total += 1
                have += a.annotation is not None
    return have, total`, `assert coverage("x = 1") == (0, 0)
assert coverage("def f(a: int, b): ...") == (1, 3)
assert coverage("def f(a: int) -> str: ...") == (2, 2)
assert coverage("async def f(*args: int, **kw): ...") == (1, 3), "*args and **kw count"
assert coverage("def f(a, /, b, *, c: int): ...") == (1, 4)
src = """
class A:
    def __init__(self, x: int): ...
    @classmethod
    def make(cls, y) -> "A": ...
    def run(self):
        def inner(self): ...
"""
assert coverage(src) == (2, 6), coverage(src)`, `import ast

def coverage(source):
    have = total = 0
    methods = set()
    tree = ast.parse(source)
    for node in ast.walk(tree):
        if isinstance(node, ast.ClassDef):
            methods.update(id(n) for n in node.body)
    for node in ast.walk(tree):
        if not isinstance(node, ast.FunctionDef | ast.AsyncFunctionDef):
            continue
        a = node.args
        args = a.posonlyargs + a.args
        if id(node) in methods and args and args[0].arg in ("self", "cls"):
            args = args[1:]
        places = [x.annotation for x in args + a.kwonlyargs + [a.vararg, a.kwarg] if x is not None]
        if not (node.name == "__init__" and id(node) in methods):
            places.append(node.returns)
        total += len(places)
        have += sum(p is not None for p in places)
    return have, total`],
  ["c", "The ratchet", "Write `check(baseline, report)`. `baseline` is a dict from `\"file [code]\"` to a number, `report` the output of mypy. Return `(new, baseline)`: `new` is a sorted list of the keys whose number has grown or that are new, and the second value is the new baseline, in which no number is larger than before and keys with 0 are missing. Lines without `error:` are ignored. The given dict must not change.", `def check(baseline, report):
    for line in report.splitlines():
        file = line.split(":")[0]
        baseline[file] = baseline.get(file, 0) + 1
    return [], baseline`, `base = {"a.py [arg-type]": 2, "b.py [return]": 1}
copy = dict(base)
r1 = """a.py:3: error: Bad: thing  [arg-type]
a.py:3: note: see [docs]
a.py:9: error: Bad  [arg-type]
Found 2 errors in 1 file (checked 4 source files)"""
assert check(base, r1) == ([], {"a.py [arg-type]": 2}), check(base, r1)
assert base == copy, "do not change the argument"
r2 = r1 + """
a.py:20: error: Again  [arg-type]
c.py:1: error: Item "None" of "X | None" [really] is bad  [union-attr]
b.py:1: error: x  [return]"""
new, b2 = check(base, r2)
assert new == ["a.py [arg-type]", "c.py [union-attr]"], new
assert b2 == copy, "new errors never get into the baseline"
assert check({}, "") == ([], {})`, `import re
from collections import Counter

def check(baseline, report):
    now = Counter()
    for line in report.splitlines():
        if m := re.match(r"([^:]+):\\d+: error: .*\\[([\\w-]+)\\]$", line):
            now[f"{m[1]} [{m[2]}]"] += 1
    old = Counter(baseline)
    return sorted((now - old).keys()), dict(old & now)`],
  ["c", "Which module first?", "Write `order(imports, typed)`. `imports` maps each module to the set of project modules it imports, `typed` is the set of modules that are already annotated. Return the others in the order in which you should annotate them: a module comes only after all untyped modules it imports; among those possible take the one that the most modules import directly, then by name. If a circle blocks everything, choose among all that are left by the same rule.", `def order(imports, typed):
    return sorted(imports.keys() - typed)`, `imports = {"models": set(), "utils": set(), "db": {"models"}, "api": {"db", "models", "utils"}, "cli": {"db", "utils"}, "tax": {"models"}}
assert order(imports, set()) == ["models", "db", "utils", "api", "cli", "tax"], order(imports, set())
assert order(imports, {"models", "db"}) == ["utils", "api", "cli", "tax"]
assert order(imports, set(imports)) == []
circle = {"a": {"b"}, "b": {"a"}, "c": {"a"}, "d": set()}
assert order(circle, set()) == ["d", "a", "b", "c"], order(circle, set())`, `def order(imports, typed):
    left, result = set(imports) - set(typed), []
    used = {m: sum(m in other for other in imports.values()) for m in imports}
    while left:
        ready = [m for m in left if not (imports[m] & left - {m})] or left
        best = min(ready, key=lambda m: (-used[m], m))
        result.append(best)
        left.discard(best)
    return result`],
],
/* == end type-checkers == */
};
