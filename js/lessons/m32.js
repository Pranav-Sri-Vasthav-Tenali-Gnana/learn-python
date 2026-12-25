import { lesson } from '../mk.js';

export default {
/* == modern-type-syntax == */
'modern-type-syntax': lesson({
  min: 30,
  learn: ["Write generic functions and classes with `def f[T]` and `class C[T]`","Limit a type parameter with a bound or with constraints","Name long types with the `type` statement, also recursive ones","Give type parameters a default (3.13)","Explain what is left of all this at run time","Move old code from `TypeVar` and `Generic` to the new syntax"],
  met: ["Input", "Operation", "Result"],
  boxes: [["call","Caller","user","Cache[str, float]()"],["param","Type parameter","code","T, K, V"],["checker","Type checker","search","fills in T"],["run","Python at run time","server","does not look at T"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "One cache, many types", h: "How do you say “the same type comes out that went in”?", 
      p: ["A web shop has a small class `Cache`. One part of the program stores prices in it, another one stores customers. If you write `def get(self, key: str) -> object`, everything is allowed, but the caller gets an `object` back and can do nothing with it. With `Any` the caller can do everything, and no mistake is found any more. What we want to say is a connection: whatever type you put in, this very type comes out.",
          "A type parameter expresses this connection. `class Cache[K, V]` says: there are two types that I do not know yet, call them K and V. Whoever writes `Cache[str, float]()` fills them in. From then on the checker knows that `get` returns a float or None, and it complains about `put(\"lamp\", \"9.99\")`. Before Python 3.12 you needed `TypeVar` and `Generic` for this. The new syntax is shorter, and it corrects two old traps on the way."],
      c: ["key","A type parameter connects places: what goes in here comes out there."], on: ["call"], o: {"mem":{"l":"One cache, many types","c":["Cache[str, float]()","put(\"lamp\", \"9.99\")","the checker reports the str"],"hl":[2]}},
      f: [["call","mem","good","put(\"lamp\", \"9.99\")"]], note: "class Cache[K, V]: ...", m: ["Cache[str, float]()","put(\"lamp\", \"9.99\")","the checker reports the str"] },
    { tag: "THEORY", n: "A generic function", h: "What does `def first[T]` mean?", v: "Python 3.12", 
      p: ["`def first[T](items: list[T]) -> T` declares T in square brackets behind the name. T is not a type, it is a blank. At each call the checker fills it in on its own: for `first([1, 2])` it finds T = int, and so the result is an int. For `first([\"a\"])` it is a str. You never write `first[int]([1, 2])`; that does not even work, because a function cannot be subscripted.",
          "A type parameter is useful only if it appears at least twice, for example in a parameter and in the result, or in two parameters. In `def show[T](x: T) -> None` it connects nothing, and `x: object` says the same with less noise. This is a good test when you read code: cover one of the two places with a finger. If nothing is lost, the parameter was only decoration."],
      c: ["key","A type parameter that occurs once connects nothing. Then write `object` or the bound."], on: ["param"], o: {"mem":{"l":"A generic function","c":["first([\"a\", \"b\"])","list[T] against list[str]","T = str, so the result is a str"],"hl":[2]}},
      f: [["param","mem","good","list[T] against list[str]"]], note: "def first[T](items: list[T]) -> T: return items[0]", m: ["first([\"a\", \"b\"])","list[T] against list[str]","T = str, so the result is a str"] },
    { tag: "CONCEPT", n: "A generic class", h: "Which T does a method see?", v: "Python 3.12", 
      p: ["In `class Cache[K, V]` both names are valid in the whole class: in the base classes, in all method signatures and in the bodies. A method can add blanks of its own, as in `def get_or[D](self, key: K, default: D) -> V | D`. K and V are fixed when the object is made, D anew at every call. So `cache.get_or(\"x\", None)` has the type `float | None`, and `cache.get_or(\"x\", 0)` has `float | int`.",
          "You no longer inherit from `Generic[K, V]`. Python adds this base class itself, which you can see in `__orig_bases__`. If you write both, you get a TypeError: “Cannot inherit from Generic[...] multiple times”. If you inherit from another generic class, you pass the blanks on: `class LimitedCache[K, V](Cache[K, V])`. If you write only `Cache` there, the checker fills in Any for both, and the subclass has lost its types without a word."],
      c: ["warn","`class Sub[V](Cache)` without brackets behind `Cache` silently means `Cache[Any, Any]`."], on: ["param"], o: {"mem":{"l":"A generic class","c":["cache.get_or(\"x\", None)","V = float from the object, D = None from the call","float|None"],"hl":[2]}},
      f: [["param","mem","good","V = float from the object, D = None from the call"]], note: "class LimitedCache[K, V](Cache[K, V]): ...", m: ["cache.get_or(\"x\", None)","V = float from the object, D = None from the call","float|None"] },
    { tag: "CONCEPT", n: "Bounds and constraints", h: "How do you say “T, but not just anything”?", v: "Python 3.12", 
      p: ["Inside `first` you may do nothing with a T except pass it on, since it could be anything. If you need a property, you give a bound: `def cheapest[P: Priced](items: list[P]) -> P`. Now P may be `Priced` or any subclass, in the function you may use `item.price`, and the caller gets back his own class, not the general `Priced`. That is the difference from `list[Priced] -> Priced`, which forgets the subclass.",
          "A tuple in the same place means something else: `def join[S: (str, bytes)](a: S, b: S) -> S`. These are constraints. S must be exactly one of them, so two strings or two bytes, but no mixture. A subclass of str is treated as str, and the result is a plain str. Bounds are the normal case. You need constraints when an operation such as `+` works within each type but not between them."],
      c: ["key","Bound: “this or a subclass”, the subclass is kept. Constraints: “exactly one of these”."], on: ["param"], o: {"mem":{"l":"Bounds and constraints","c":["join(\"a\", b\"b\")","S must be str or bytes for both","the checker reports an error"],"hl":[2]}},
      f: [["param","mem","good","S must be str or bytes for both"]], note: "def cheapest[P: Priced](items: list[P]) -> P: ...", m: ["join(\"a\", b\"b\")","S must be str or bytes for both","the checker reports an error"],
      table: [["Form","Meaning"],["`[T]`","anything"],["`[T: Priced]`","`Priced` or a subclass, and the result keeps it"],["`[T: (str, bytes)]`","exactly `str` or exactly `bytes`"],["`[T = str]`","`str`, if nobody fills it in (3.13)"]] },
    { tag: "THEORY", n: "The type statement", h: "How do you give a long type a name?", v: "Python 3.12", 
      p: ["`type Price = int | float` creates an alias. It is a statement of its own, with the soft keyword `type`; the function `type(x)` goes on working next to it. An alias can have blanks: `type Pair[T] = tuple[T, T]`, and then `Pair[int]` stands for `tuple[int, int]`. In error messages and in your editor you see the name, and a reader sees at once that an alias is meant and not an ordinary variable.",
          "The old form was `Price = int | float`, a plain assignment. The checker had to guess whether this is an alias or a variable, and `Price: TypeAlias = …` was the crutch for the unclear cases. The new form gives you a real object of the class `TypeAliasType`, with a name, with `__type_params__` and with `__value__`. That has a price, which the step about run time shows: this object is not the type itself."],
      c: ["key","`type X = …` makes an alias object with a name. `X = …` was only a second name for the type."], on: ["checker"], o: {"mem":{"l":"The type statement","c":["type Pair[T] = tuple[T, T]","Pair[int]","the checker reads tuple[int, int]"],"hl":[2]}},
      f: [["checker","mem","good","Pair[int]"]], note: "type Price = int | float", m: ["type Pair[T] = tuple[T, T]","Pair[int]","the checker reads tuple[int, int]"] },
    { tag: "SOLUTION", n: "Types that contain themselves", h: "How do you describe JSON?", v: "Python 3.12", 
      p: ["A JSON value is a string, a number, a bool, None, a list of JSON values, or a dict with JSON values. The description uses itself. With the old assignment this ended in a NameError, because the right side ran at once, when the name did not exist yet. So people wrote strings and hoped that the checker understood them. Today it is one line: `type Json = dict[str, Json] | list[Json] | str | float | bool | None`.",
          "This works because Python does not calculate the right side when it meets the statement. It puts it into a small hidden function, and runs that only when somebody asks for `Json.__value__`. So names may appear in it that are defined further down, or that do not exist at all. The second case is the catch: a typing error in an alias raises nothing on import. The checker finds it, or you do, much later. Bounds and defaults are lazy in the same way."],
      c: ["key","The right side of `type` runs only when somebody asks for `__value__`."], on: ["checker"], o: {"mem":{"l":"Types that contain themselves","c":["type A = Missing","import","no error; NameError only at A.__value__"],"hl":[2]}},
      f: [["checker","mem","good","import"]], note: "type Json = dict[str, Json] | list[Json] | str | float | bool | None", m: ["type A = Missing","import","no error; NameError only at A.__value__"] },
    { tag: "VERSION", n: "Defaults", h: "What is V if the caller says nothing?", v: "Python 3.13", 
      p: ["A `Response` in a library carries a body and an error type. Most users care only for the body. Since 3.13 a parameter can have a default: `class Response[B, E = Exception]`. Then `Response[bytes]` means `Response[bytes, Exception]`, and only the few who need it write the second one. The rule is the same as for function arguments: after a parameter with a default no parameter without one may follow. That is a SyntaxError.",
          "The main use is growth. If a class already has one parameter and a new version needs a second, then every annotation in the code of your users would be incomplete. With a default the old `Response[bytes]` stays right. The standard library did this itself: `Generator[int]` is enough since 3.13, where you had to write `Generator[int, None, None]` before. For versions before 3.13, `typing_extensions.TypeVar` offers the same as `default=`."],
      c: ["key","A default lets a generic class grow without breaking the annotations of its users."], on: ["param"], o: {"mem":{"l":"Defaults","c":["Response[bytes]","E has a default","Response[bytes, Exception]"],"hl":[2]}},
      f: [["param","mem","good","E has a default"]], note: "class Response[B, E = Exception]: ...", m: ["Response[bytes]","E has a default","Response[bytes, Exception]"] },
    { tag: "THEORY", n: "Where T is valid", h: "Why does the new syntax remove two old traps?", 
      p: ["With the old way T was a global object: `T = TypeVar(\"T\")` at the top of the module. Every function used the same T, although each meant its own blank. The name had to be written twice, and `T = TypeVar(\"K\")` was a mistake that Python accepted. And if you exported your module, T came along. Now T exists only between the brackets and the end of the function or class. Outside there is only a NameError.",
          "Technically Python puts an invisible scope around the definition. Signature, base classes and body lie in it. Two details follow from that. Default values of arguments and decorators are calculated outside, so `def f[T](x=T)` is a NameError. And each definition has a T of its own: the T of `first` and that of `last` have the same name but are two objects. You find them in `first.__type_params__`."],
      c: ["key","T lives from the brackets to the end of the definition, and each definition has its own."], on: ["param"], o: {"mem":{"l":"Where T is valid","c":["def first[T](…): …","T one line below","NameError: name 'T' is not defined"],"hl":[2]}},
      f: [["param","mem","good","T one line below"]], note: "first.__type_params__[0] is not last.__type_params__[0]", m: ["def first[T](…): …","T one line below","NameError: name 'T' is not defined"] },
    { tag: "PROBLEM", n: "What is left at run time", h: "Why does Python accept the wrong type?", 
      p: ["`prices = Cache[str, float]()` makes a normal object of the class `Cache`. The brackets are remembered in `prices.__orig_class__`, and nobody looks at them. `prices.put(\"lamp\", \"9.99\")` puts a string into it, without an error. Type parameters are notes for the checker. If data comes from outside, from JSON or a form, you must check it with code, for example with Pydantic. A generic class is not a border control.",
          "The second surprise concerns aliases. `isinstance(x, Price)` was possible with the old `Price = int | float`. With the `type` statement it is a TypeError, since `Price` is now an object that only refers to the type. The same applies to `Price()` and to `class Vip(Customer)` if `Customer` is such an alias. If you need the name in running code, write `Price.__value__` or keep the plain assignment. `isinstance(x, list[int])` was never possible."],
      c: ["warn","An alias made with `type` works in annotations, not in `isinstance`, not as a base class and not as a call."], bad: ["run"], o: {"mem":{"l":"What is left at run time","c":["isinstance(3, Price)","Price is a TypeAliasType","TypeError"],"hl":[2]}},
      f: [["run","mem","bad","Price is a TypeAliasType"]], note: "isinstance(3, Price.__value__)   # True", m: ["isinstance(3, Price)","Price is a TypeAliasType","TypeError"] },
    { tag: "CONCEPT", n: "*Ts and **P", h: "How do you catch a whole list of types?", v: "Python 3.12", 
      p: ["`def run[*Ts](f: Callable[[*Ts], None], *args: *Ts) -> None` has a star before Ts. Such a `TypeVarTuple` stands not for one type but for any number of them, in order. The checker can now compare: if `f` takes an int and a str, then `args` must be exactly an int and a str. `asyncio` uses this in its annotations for `loop.call_soon(f, *args)`, so a wrong argument is already found where you write it.",
          "Two stars mean a `ParamSpec`: `def timed[**P, R](f: Callable[P, R]) -> Callable[P, R]`. P stands for a complete parameter list, with names and defaults. You need it for decorators, and the lesson “overload, ParamSpec & Concatenate” is about it. Before 3.12 these were three imports with three different classes. Now they are the signs you know from function arguments: nothing for one, one star for many by position, two stars for a whole signature."],
      c: ["key","`T` is one type, `*Ts` a row of types, `**P` a whole parameter list."], on: ["param"], o: {"mem":{"l":"*Ts and **P","c":["run(greet, \"Ann\", 3)","Ts = (str, int) from greet","both arguments are checked"],"hl":[2]}},
      f: [["param","mem","good","Ts = (str, int) from greet"]], note: "def run[*Ts](f: Callable[[*Ts], None], *args: *Ts) -> None: f(*args)", m: ["run(greet, \"Ann\", 3)","Ts = (str, int) from greet","both arguments are checked"] },
    { tag: "TRADE-OFF", n: "Moving old code", h: "When is the new syntax worth it?", 
      p: ["The new syntax is a SyntaxError in Python 3.11 and older. `from __future__` does not help, since the parser does not know the brackets. So the first question is: which is the oldest version you support? An application decides that alone and can move at once. A library waits until 3.11 has left its list; that version gets security fixes until October 2027. Until then `TypeVar` works, and it is not deprecated.",
          "The move itself is mostly mechanical. Ruff has rules for it: UP046 and UP047 rewrite generic classes and functions, UP040 the aliases. Look at three places by hand. An alias that is used in `isinstance` must stay an assignment. A TypeVar with `covariant=True` loses the word, since the checker now finds the variance itself. And in one class you cannot mix both kinds: `class A[T](dict[K, T])` with an old K raises a TypeError."],
      c: ["key","Application: move with Ruff. Library: wait until Python 3.11 is no longer supported."], on: ["checker"], o: {"mem":{"l":"Moving old code","c":["class Box(Generic[T])","ruff check --select UP046 --fix","class Box[T]"],"hl":[2]}},
      f: [["checker","mem","good","ruff check --select UP046 --fix"]], note: "ruff check --select UP040,UP046,UP047 --fix   # some of these are unsafe fixes", m: ["class Box(Generic[T])","ruff check --select UP046 --fix","class Box[T]"] },
    { tag: "INTERVIEW", n: "The question about generics", h: "“What is a generic, and when do you write one?”", 
      p: ["Begin with the connection, not with the syntax: “A type parameter says that several places have the same, still unknown type. The checker fills it in at each use. At run time nothing is checked.” Then one example of your own, such as a repository: `class Repo[M: Model]` with `get(id) -> M`. The bound allows `m.id` inside, and the caller gets a `User` back instead of a `Model`. With that you have explained parameter, bound and benefit in three sentences.",
          "The usual follow-up is: “Why not simply Any?” Because Any switches the checker off in both directions, and it spreads: the result of a function with Any is Any as well. `object` is the honest “I do not know”, since you must check before you use it. A second follow-up concerns the new syntax. Name the scope of T, the lazy alias and the automatic variance. These are the three things that are really different, not only shorter."],
      c: ["key","Say “it connects types”, show a bound, and add that Python itself checks nothing."], on: ["call"], o: {"mem":{"l":"The question about generics","c":["“Why not Any?”","Any switches the check off, and it spreads","a type parameter keeps the information"],"hl":[2]}},
      f: [["call","mem","good","Any switches the check off, and it spreads"]], note: "class Repo[M: Model]: def get(self, id: int) -> M: ...", m: ["“Why not Any?”","Any switches the check off, and it spreads","a type parameter keeps the information"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["You write the blank where you need it: behind the name of the function, the class or the alias. If it occurs only once, leave it out. If the code needs a property of T, give it a bound; if it must be exactly one of a few types, give it constraints. A default helps generic classes to grow. For long or recursive types there is the `type` statement, which gives them a name in every error message.",
          "And keep the two worlds apart. The checker sees blanks and fills them in. Python only remembers them: in `__type_params__`, `__value__` and `__orig_class__`. So there is no protection against wrong data at run time, an alias is not a class, and errors in lazy parts stay hidden until somebody looks. The next lesson turns to the other direction: how the checker learns from your `if` which type a value has."],
      c: ["key","Checker: fills in. Python: remembers. Neither of them checks data from outside."], on: ["checker"], o: {"mem":{"l":"The rules","c":["def, class, type","[T], [T: Bound], [T = Default]","one syntax for all three"],"hl":[2]}},
      f: [["checker","mem","good","[T], [T: Bound], [T = Default]"]], note: "def f[T: Bound](x: T) -> T        class C[T = str]        type A[T] = list[T]", m: ["def, class, type","[T], [T: Bound], [T = Default]","one syntax for all three"],
      table: [["You want","You write"],["the same type in and out","`def f[T](x: T) -> T`"],["a property of T","`[T: Priced]`"],["a name for a long type","`type Json = …`"],["a second parameter later","`[B, E = Exception]`"],["`isinstance` with an alias","`Alias.__value__` or a plain assignment"]] },
  ],
  code: { title: 'PYTHON', name: "cache.py", src: `from dataclasses import dataclass

class Cache[K, V]:
    def __init__(self) -> None:
        self._data: dict[K, V] = {}

    def put(self, key: K, value: V) -> None:
        self._data[key] = value

    def get_or[D](self, key: K, default: D) -> V | D:       # D is new at every call
        return self._data.get(key, default)

@dataclass
class Priced:
    name: str
    price: float

@dataclass
class Lamp(Priced):
    watt: int = 5

def cheapest[P: Priced](items: list[P]) -> P:               # the bound allows .price
    return min(items, key=lambda item: item.price)

prices = Cache[str, float]()
prices.put("lamp", 9.99)
prices.put("chair", "forty")                                # the checker objects, Python does not
print(prices.get_or("lamp", None), prices.get_or("table", 0), prices.get_or("chair", 0))
print(type(prices) is Cache, prices.__orig_class__.__args__)

lamp = cheapest([Lamp("desk", 30), Lamp("night", 12, 3)])   # for the checker: a Lamp
print(lamp.name, lamp.watt)
print(Cache.__type_params__, Cache.__orig_bases__)`, out: `9.99 0 forty
True (<class 'str'>, <class 'float'>)
night 3
(K, V) (typing.Generic[K, V],)
` },
  codes: [{ title: 'PYTHON', name: "alias.py", src: `from typing import get_args

type Price = int | float
type Json = dict[str, Json] | list[Json] | str | float | bool | None    # contains itself
type Pair[T] = tuple[T, T]
type Broken = Mising | int                                  # a slip: nobody notices

print(type(Price).__name__, Price.__name__, Price.__value__)
print(get_args(Pair[int]), Pair.__value__)
print(isinstance(3, Price.__value__))
try:
    isinstance(3, Price)
except TypeError as e:
    print("TypeError:", e)
try:
    Broken.__value__                                        # only now the right side runs
except NameError as e:
    print("NameError:", e)

class Response[B, E = Exception]:
    pass

print(Response[bytes].__args__)                             # E filled in with its default

def first[T](items: list[T]) -> T:
    return items[0]

def last[T](items: list[T]) -> T:
    return items[-1]

print(first.__type_params__, first.__type_params__[0] is last.__type_params__[0])`, out: `TypeAliasType Price int | float
(<class 'int'>,) tuple[T, T]
True
TypeError: isinstance() arg 2 must be a type, a tuple of types, or a union
NameError: name 'Mising' is not defined
(<class 'bytes'>, <class 'Exception'>)
(T,) False
` }],
  quiz: [["What does `def cheapest[P: Priced](items: list[P]) -> P` offer over `list[Priced] -> Priced`?",["It is checked at run time","The caller gets back his own subclass","It is faster"],1,"P is filled in with Lamp, so the result is a Lamp with all its fields."],["`type Price = int | float`. What does `isinstance(3, Price)` do?",["It returns True","It returns False","It raises a TypeError"],2,"The alias is an object of its own. Take `Price.__value__`."],["When does Python calculate the right side of a `type` statement?",["Only when `__value__` is asked for","At once","Never"],0,"That is why an alias may refer to itself, and why a slip in it stays unnoticed on import."]],
  cheat: ["`def f[T](x: T) -> T` · `class C[K, V]:` · `type Pair[T] = tuple[T, T]` (3.12).","A type parameter connects places. If it occurs once, leave it out.","Bound `[T: Base]`: Base or a subclass. Constraints `[T: (str, bytes)]`: exactly one of them.","Default `[E = Exception]` (3.13): must stand at the end.","`type` is lazy: recursion works, slips show up only at `__value__`.","Alias from `type`: no `isinstance`, no base class, no call.","`*Ts`: any number of types · `**P`: a whole parameter list.","Old to new: Ruff UP040, UP046, UP047 · needs Python 3.12."],
}),
/* == end modern-type-syntax == */
/* == narrowing == */
'narrowing': lesson({
  min: 30,
  learn: ["Explain how a checker follows the type of a variable through `if`, `return` and `match`","Avoid the trap of `if x:` with 0 and empty strings","Model variants as a discriminated union with `Literal`","Let the checker prove with `assert_never` that no case is missing","Write your own checks with `TypeIs` and `TypeGuard`, and know the difference","Name the places where narrowing is lost"],
  met: ["Input", "Operation", "Result"],
  boxes: [["value","Value","doc","int or str or None"],["check","Check in the code","filter","if, match, isinstance"],["checker","Type checker","search","follows every path"],["result","Known type","check","only what is left"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The payment", h: "Why may I call `.upper()` here and not there?", 
      p: ["A function gets a discount code: `def label(code: str | None) -> str`. In the first line `code.upper()` is an error for the checker, since `code` could be None. After `if code is None: return \"none\"` the same expression is fine. The annotation of the parameter has not changed. What changed is what the checker knows at this line. It has read your `if` and has taken None away. This is called narrowing.",
          "You did this long before there were types: check first, then use. The checker follows the same thought and holds you to it. This lesson uses a shop that accepts three kinds of payment: card, bank transfer and voucher. We want the checker to know in each branch which kind it is. And, more important, it should shout when somebody adds a fourth kind and forgets one of the branches."],
      c: ["key","The annotation says what may come. Narrowing says what is still possible at this line."], on: ["value"], o: {"mem":{"l":"The payment","c":["code: str or None","if code is None: return","below it: str"],"hl":[2]}},
      f: [["value","mem","good","if code is None: return"]], note: "if code is None: return \"none\"", m: ["code: str or None","if code is None: return","below it: str"] },
    { tag: "THEORY", n: "Following the paths", h: "How does the checker know what is left?", 
      p: ["The checker walks through the function line by line and keeps a list: variable and its possible types. At an `if` it splits the list in two. In the branch where the condition is true it keeps what fits, in the other one the rest. If a branch ends with `return`, `raise`, `continue` or `break`, nothing comes back from it. So after the `if` only the other branch counts. Where two branches meet again, their types are put together.",
          "It understands a fixed set of conditions: `is None`, `isinstance`, `issubclass`, `callable`, comparisons with a Literal or an enum member, plain truth, `type(x) is int`, and combinations with `and`, `or` and `not`. It does not understand your own functions: after `if is_valid(code):` nothing is known, whatever `is_valid` does inside. It reads the signature, not the body. How you tell it anyway comes in step seven."],
      c: ["key","The checker reads conditions, not the inside of your functions."], on: ["checker"], o: {"mem":{"l":"Following the paths","c":["x: int or str or None","if x is None: return","int or str in the rest"],"hl":[2]}},
      f: [["checker","mem","good","if x is None: return"]], note: "if isinstance(x, int): ...   else: ...   # else: str or None", m: ["x: int or str or None","if x is None: return","int or str in the rest"],
      table: [["Condition","What remains when it is true"],["`x is None`","`None`"],["`isinstance(x, str)`","`str` and its subclasses"],["`x == \"card\"`","the Literal `\"card\"`"],["`callable(x)`","what can be called"],["`if x:`","everything that can be true"]] },
    { tag: "PROBLEM", n: "if x: is not `is not None`", h: "What happens to the discount 0?", 
      p: ["`def price(total: float, discount: int | None)` and inside `if discount: …`. The checker is content, since in the branch None has gone. But 0 has gone as well. And `else` now means “None, or 0”. If the `else` branch then says “no discount agreed, take the standard one of 5 percent”, the customer with the agreed 0 gets 5 percent. No error, no warning, only wrong invoices.",
          "The same holds for an empty string, an empty list, `Decimal(\"0\")` and `timedelta(0)`. If you ask the checker with `reveal_type(discount)` in the else branch, it shows this honestly: `Literal[0] | None`. So write what you mean: `if discount is None`. Plain truth is right where empty and missing are truly the same thing, for example `if errors:` for a list. The rule for reviews: with `X | None` always look for `is None`."],
      c: ["warn","`if x:` removes None, but also `0`, `\"\"`, `[]` and `Decimal(\"0\")`."], bad: ["check"], o: {"mem":{"l":"if x: is not `is not None`","c":["discount = 0","if discount:","the else branch: treated like None"],"hl":[2]}},
      f: [["check","mem","bad","if discount:"]], note: "if discount is None: discount = 5", m: ["discount = 0","if discount:","the else branch: treated like None"] },
    { tag: "CONCEPT", n: "Literal and variants", h: "How does the checker tell card from bank?", 
      p: ["`kind: Literal[\"card\"]` allows a single value: the text \"card\". If each class of a union has such a field with a value of its own, the field is a label that tells them apart. Then `if p.kind == \"card\":` is enough, and the checker knows that `p` is a `Card`, so that `p.number` exists. This is called a discriminated union, or tagged union. It works with dataclasses, with a TypedDict and with Pydantic models.",
          "The label is most useful for data that comes as JSON, because there the text is really in it. If you have plain Python objects, you do not need it: `isinstance(p, Card)` or `case Card():` do the same. What you should avoid is the third way, one class with everything optional: `number: str | None, iban: str | None, code: str | None`. There a card without a number is possible, and at each use you must check again."],
      c: ["key","One class for each variant, and a label with a Literal. Not one class with many `None`."], on: ["value"], o: {"mem":{"l":"Literal and variants","c":["p.kind == \"card\"","only Card has this label","p.number is allowed"],"hl":[2]}},
      f: [["value","mem","good","only Card has this label"]], note: "kind: Literal[\"card\"] = \"card\"", m: ["p.kind == \"card\"","only Card has this label","p.number is allowed"] },
    { tag: "CONCEPT", n: "match narrows as well", h: "How do I get check and values in one line?", v: "Python 3.10", 
      p: ["`match` is made for such unions. `case Card(number=n):` checks the class, takes the field out and narrows the variable, all in one. After each `case` the checker takes the handled variant away, so that further down only the rest remains. With a guard, `case Card(number=n) if n.startswith(\"4\"):`, nothing is taken away, because the guard can be false. This is easy to overlook, and the checker is right.",
          "With dicts it is similar: `case {\"kind\": \"card\", \"number\": str(n)}:` checks key and type. For a `TypedDict` the checker follows the label too. A detail of dict patterns: additional keys do not disturb. And with a plain name such as `case other:` everything fits. That is no check but a new variable. So `case RED:` does not compare with your constant RED. It overwrites it. Names with a dot, such as `Color.RED`, are compared."],
      c: ["warn","A `case` with a guard takes nothing away, since the guard may say no."], on: ["check"], o: {"mem":{"l":"match narrows as well","c":["match p","case Card(number=n)","n: str, and further down Card is gone"],"hl":[2]}},
      f: [["check","mem","good","case Card(number=n)"]], note: "case Card(number=n): return f\"card {n[-4:]}\"", m: ["match p","case Card(number=n)","n: str, and further down Card is gone"] },
    { tag: "SOLUTION", n: "No case forgotten", h: "How do you notice the fourth kind of payment?", v: "Python 3.11", 
      p: ["A colleague adds `Wallet` to the union. Twelve functions have a `match` over it. Which ones have to be changed? If each ends with `case _: assert_never(p)`, the checker tells you. `assert_never` accepts only the type `Never`, which has no values. As long as all variants are handled, exactly this is left of `p`. If one is missing, `Wallet` remains, and you get: “Argument 1 to \"assert_never\" has incompatible type \"Wallet\"; expected \"Never\"”.",
          "At run time the function is an ordinary emergency brake: it raises an AssertionError with the value in the message. So data that the checker never saw is stopped as well. It cannot be switched off with `-O`, unlike `assert`. The pattern works with `if` and `elif` too, in the last `else`. A `case _: raise ValueError(…)` would have the same effect at run time, but it hides the missing case from the checker. That is the whole difference."],
      c: ["key","`assert_never(p)` at the end turns a forgotten case into an error before the start."], on: ["checker"], o: {"mem":{"l":"No case forgotten","c":["Pay = Card or Bank or Wallet","Wallet not handled","the checker names it at assert_never"],"hl":[2]}},
      f: [["checker","mem","good","Wallet not handled"]], note: "case _: assert_never(p)", m: ["Pay = Card or Bank or Wallet","Wallet not handled","the checker names it at assert_never"] },
    { tag: "SOLUTION", n: "A check of your own", h: "How do I teach the checker my function?", v: "Python 3.13", 
      p: ["A check that you need often belongs in a function: `def is_card(p: Pay) -> bool`. But after `if is_card(p):` the checker knows nothing, because bool only says yes or no. With `-> TypeIs[Card]` you make a promise: I return True exactly when `p` is a Card. Then the checker narrows in both branches: Card in the `if`, everything else in the `else`. At run time it is still a plain bool.",
          "You must keep the promise yourself. `def is_card(p: Pay) -> TypeIs[Card]: return True` passes every checker, and from there on the types lie. “Exactly when” also covers the No: if your function says False for some cards, for example for expired ones, then the else branch wrongly believes that no card is left. For checks that say more than the type, `TypeIs` is wrong. Before 3.13 it comes from `typing_extensions`."],
      c: ["warn","The checker believes `TypeIs` without proof. True must mean yes, and False must mean no."], on: ["check"], o: {"mem":{"l":"A check of your own","c":["if is_card(p): … else: …","TypeIs[Card]","if: Card; else: Bank or Voucher"],"hl":[2]}},
      f: [["check","mem","good","TypeIs[Card]"]], note: "def is_card(p: Pay) -> TypeIs[Card]: return isinstance(p, Card)", m: ["if is_card(p): … else: …","TypeIs[Card]","if: Card; else: Bank or Voucher"] },
    { tag: "TRADE-OFF", n: "TypeGuard", h: "When is the weaker promise the right one?", v: "Python 3.10", 
      p: ["`TypeGuard[X]` is the older brother. It promises only one thing: if True, treat the value as X. The else branch learns nothing, there the old type stays. And X need not be a subtype of the original type. The well-known example is a list: `def all_str(xs: list[object]) -> TypeGuard[list[str]]`. A `list[str]` is no `list[object]`, as the next lesson shows, so `TypeIs` would be refused here.",
          "There is a second difference in the if branch. `TypeIs` combines: what was known stays, the new knowledge is added. `TypeGuard` replaces: only X counts, and what the checker knew before is gone. So the choice is simple. If your function answers “is it this type, yes or no”, take `TypeIs`. If it answers “I have checked it, you may treat it as such”, take `TypeGuard`. Both are only as good as your code inside."],
      c: ["key","`TypeIs`: yes and no are both exact. `TypeGuard`: only the yes counts."], on: ["check"], o: {"mem":{"l":"TypeGuard","c":["else after a TypeGuard[str]","x: int or str","still int or str"],"hl":[2]}},
      f: [["check","mem","good","x: int or str"]], note: "def all_str(xs: list[object]) -> TypeGuard[list[str]]: ...", m: ["else after a TypeGuard[str]","x: int or str","still int or str"],
      table: [["Question","`TypeIs[X]`","`TypeGuard[X]`"],["if branch","old type and X together","X alone"],["else branch","X is taken away","nothing changes"],["X must fit the parameter","yes","no"],["since","3.13","3.10"]] },
    { tag: "PROBLEM", n: "Where knowledge is lost", h: "Why is it None again after the check?", 
      p: ["You check `if user.name is not None:`, then call `user.reload()`, and then use `user.name`. Can it be None again? Yes, `reload` may set it. mypy and Pyright keep the narrowed type all the same, because with a strict rule nearly every program would be full of errors. So here the checker is deliberately too optimistic. A new assignment to `user` or `user.name` does reset it, and `user.name` as a property is not safe either.",
          "Inner functions are the opposite case. `def inner(): return x.upper()` runs at some time, and by then `x` may have changed. If `x` is assigned again further down, the check from outside does not count inside. Both cases have the same cure: take a local name. `name = user.name`, then check `name` and use `name`. Nobody else can change it, and the checker is right without guessing. That is also the reason why this small habit helps with threads."],
      c: ["warn","The checker does not see that a method call has changed an attribute. A local variable is safe."], bad: ["checker"], o: {"mem":{"l":"Where knowledge is lost","c":["if user.name is not None: user.reload()","reload sets None","the checker still says str"],"hl":[2]}},
      f: [["checker","mem","bad","reload sets None"]], note: "if (name := user.name) is not None: print(name.upper())", m: ["if user.name is not None: user.reload()","reload sets None","the checker still says str"] },
    { tag: "CONCEPT", n: "Looking and forcing", h: "How do I see what the checker thinks?", v: "Python 3.11", 
      p: ["`reveal_type(x)` is the most useful tool of this lesson. The checker prints which type it sees at this line. At run time the function of `typing` returns the value and prints the real class to stderr. So you can leave it in for a moment, but not for good. `assert_type(x, str)` is the version for tests: the checker reports an error if it sees another type. Library authors keep whole files of these to test their annotations.",
          "`cast(str, x)` goes the other way. It says to the checker: believe me. At run time nothing happens, `cast(int, \"a\")` returns \"a\". So a cast is a claim without proof, and it hides the mistake that you get later. An `assert isinstance(x, str)` narrows just as well, and it really checks. My order: write a condition, if that does not work an `assert`, and a cast only with a comment that says why."],
      c: ["key","`reveal_type` asks, `assert isinstance` proves, `cast` only claims."], on: ["checker"], o: {"mem":{"l":"Looking and forcing","c":["cast(int, \"a\")","nothing is checked or converted","\"a\", and the checker believes int"],"hl":[2]}},
      f: [["checker","mem","good","nothing is checked or converted"]], note: "reveal_type(x)   # note: Revealed type is \"str\"", m: ["cast(int, \"a\")","nothing is checked or converted","\"a\", and the checker believes int"] },
    { tag: "CASE", n: "The webhook", h: "How do you get from JSON to safe types?", 
      p: ["A payment service sends JSON to your program. `json.loads` returns Any, so every access is allowed, and no check takes place. The first idea is `data: Payment = json.loads(body)`. This is the hidden cast: it looks like a check, but nobody has looked. If the field `number` is missing, the KeyError comes three modules later, where nobody thinks of the webhook any more.",
          "The clean way: take `raw: object = json.loads(body)`. From `object` you can do nothing without checking, so the checker forces you to look. A `match raw` with `case {\"kind\": \"card\", \"number\": str(n)}: return Card(n)` checks keys and types and builds the object. A last `case _:` raises a clear error at the border. For large structures Pydantic does this work. The principle stays the same: outside unknown, one place that checks, inside only known types."],
      c: ["key","Parse at the border, once. Behind it there are only objects whose type is right."], on: ["result"], o: {"mem":{"l":"The webhook","c":["raw: object = json.loads(body)","match with a pattern for each kind","Card, Bank or a clear ValueError"],"hl":[2]}},
      f: [["result","mem","good","match with a pattern for each kind"]], note: "case {\"kind\": \"card\", \"number\": str(n)}: return Card(n)", m: ["raw: object = json.loads(body)","match with a pattern for each kind","Card, Bank or a clear ValueError"] },
    { tag: "INTERVIEW", n: "The question about the fourth case", h: "“How do you make sure that no case is forgotten?”", 
      p: ["Start with the model: “Each variant is a class of its own, together a union. The code uses match, and the last case is assert_never.” Then tell what happens on a change: somebody extends the union, the checker reports every place that does not know the new variant, before a test runs. That is the point the interviewer wants to hear: the type system turns “please remember all places” into a list of errors.",
          "Then name the limits, and the answer is a senior one. It works only where the checker runs, so in CI and strictly. Data from outside must first be parsed into these classes. And a base class with methods is the alternative: with an abstract `fee()` in each class a new variant cannot forget it. Unions are better if the operations grow, classes with methods if the variants grow. This is an old question, known as the expression problem."],
      c: ["key","Union, `match`, `assert_never`: a new variant yields a list of places to change."], on: ["checker"], o: {"mem":{"l":"The question about the fourth case","c":["“Why not raise ValueError in the default?”","it fails only when it runs","assert_never fails before"],"hl":[2]}},
      f: [["checker","mem","good","it fails only when it runs"]], note: "type Pay = Card | Bank | Voucher", m: ["“Why not raise ValueError in the default?”","it fails only when it runs","assert_never fails before"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["The checker follows your conditions and knows at every line what is still possible. Help it: check early and return, use `is None` instead of plain truth, keep what you checked in a local variable. Model variants as classes of their own with a label, and close each `match` with `assert_never`. If you need a check of your own, use `TypeIs`, when yes and no are both exact, otherwise `TypeGuard`.",
          "Remember what is only a promise. `TypeIs`, `TypeGuard`, `cast` and an annotation at `json.loads` are believed without proof. What really checks is code: `isinstance`, a pattern, an `assert`. When something puzzles you, ask with `reveal_type`. In the next lesson we answer the question that was left open here: why a `list[str]` is no `list[object]`, although every string is an object."],
      c: ["key","Conditions prove, casts claim. And at the end of each `match` stands `assert_never`."], on: ["result"], o: {"mem":{"l":"The rules","c":["a value with many possible types","check, return early, match","one type, known at each line"],"hl":[2]}},
      f: [["result","mem","good","check, return early, match"]], note: "match p: case Card(): ...  case Bank(): ...  case _: assert_never(p)", m: ["a value with many possible types","check, return early, match","one type, known at each line"],
      table: [["Situation","Take"],["may be missing","`if x is None: return`"],["several variants","`Literal` label or classes, `match`, `assert_never`"],["a check you reuse, exact","`-> TypeIs[X]`"],["a check that only says yes","`-> TypeGuard[X]`"],["attribute of another object","copy to a local variable first"]] },
  ],
  code: { title: 'PYTHON', name: "payment.py", src: `from dataclasses import dataclass
from typing import Literal, TypeIs, assert_never

@dataclass
class Card:
    number: str
    kind: Literal["card"] = "card"

@dataclass
class Bank:
    iban: str
    kind: Literal["bank"] = "bank"

@dataclass
class Voucher:
    code: str
    kind: Literal["voucher"] = "voucher"

type Pay = Card | Bank | Voucher

def label(p: Pay) -> str:
    match p:
        case Card(number=n):
            return f"card ending in {n[-4:]}"
        case Bank(iban=i):
            return f"transfer from {i[:2]}"
        case Voucher():
            return f"voucher {p.code}"
        case _:
            assert_never(p)                  # the checker proves: never reached

def is_card(p: Pay) -> TypeIs[Card]:         # a promise about yes AND no
    return isinstance(p, Card)

for p in (Card("4111222233334444"), Bank("DE02120300"), Voucher("SPRING")):
    print(label(p), "| card" if is_card(p) else "| no card")
try:
    label("cash")                            # data that no checker has seen
except AssertionError as e:
    print("AssertionError:", e)`, out: `card ending in 4444 | card
transfer from DE | no card
voucher SPRING | no card
AssertionError: Expected code to be unreachable, but got: 'cash'
` },
  codes: [{ title: 'PYTHON', name: "border.py", src: `import json

def price_wrong(total: float, discount: int | None) -> float:
    if discount:                             # 0 and None land in the same branch
        return total * (100 - discount) / 100
    return total * 0.95                      # the standard discount

def price(total: float, discount: int | None) -> float:
    if discount is None:
        discount = 5
    return total * (100 - discount) / 100

for d in (10, 0, None):
    print(d, price_wrong(100, d), price(100, d))

def parse(body: str) -> tuple[str, str]:
    raw: object = json.loads(body)           # object forces us to look
    match raw:
        case {"kind": "card", "number": str(n)}:
            return "card", n
        case {"kind": "bank", "iban": str(i)}:
            return "bank", i
        case _:
            raise ValueError(f"unknown payment: {raw}")

print(parse('{"kind": "card", "number": "4111", "extra": true}'))
for body in ('{"kind": "card", "number": 4111}', '{"kind": "cash"}'):
    try:
        parse(body)
    except ValueError as e:
        print("ValueError:", e)`, out: `10 90.0 90.0
0 95.0 100.0
None 95.0 95.0
('card', '4111')
ValueError: unknown payment: {'kind': 'card', 'number': 4111}
ValueError: unknown payment: {'kind': 'cash'}
` }],
  quiz: [["`discount: int | None`. Which value does `if discount:` treat like None by mistake?",["1","-1","0"],2,"0 is false. Write `if discount is None`."],["A new variant is added to the union. Who finds the `match` that lacks it?",["Python on import","The checker, if the last case is `assert_never(p)`","Nobody"],1,"The variant is left over, and `assert_never` accepts only Never."],["What does the else branch know after a function with `TypeGuard[str]`?",["Nothing new","That it is no str","That it is None"],0,"Only `TypeIs` promises something about the No as well."]],
  cheat: ["Narrowing: `is None`, `isinstance`, `==` with a Literal, `match`, `callable`, early `return`.","`if x:` also removes `0`, `\"\"` and `[]`: with `X | None` write `is None`.","Variants: one class each, a label `kind: Literal[\"card\"]`, a union.","Last case `assert_never(p)` (3.11): the checker reports forgotten variants.","`TypeIs[X]` (3.13): yes and no exact · `TypeGuard[X]` (3.10): only the yes, X replaces.","Attributes may change through a call: copy to a local variable.","`reveal_type(x)` asks · `assert isinstance` proves · `cast` only claims.","JSON: `raw: object`, then `match`, then own classes."],
}),
/* == end narrowing == */
/* == variance-deep == */
'variance-deep': lesson({
  min: 30,
  learn: ["Explain with one example why `list[Dog]` is no `list[Animal]`","Choose parameter types that accept more: `Sequence`, `Iterable`, `Mapping`","Say what covariant, contravariant and invariant mean, without memorising","Predict which callback fits which `Callable`","Understand how the checker finds the variance of your own classes","Override methods without breaking the base class"],
  met: ["Input", "Operation", "Result"],
  boxes: [["dogs","dogs","layers","list[Dog]"],["func","Function","code","wants list[Animal]"],["checker","Type checker","search","may this go in?"],["effect","What could happen","bolt","a cat among the dogs"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The animal home", h: "A dog is an animal. Is a list of dogs a list of animals?", 
      p: ["An animal home has the classes `Animal`, `Dog` and `Cat`. A function `def check_in(animals: list[Animal]) -> None` exists. A colleague has a `dogs: list[Dog]` and calls `check_in(dogs)`. The checker refuses: “incompatible type \"list[Dog]\"; expected \"list[Animal]\"”. This is one of the errors that let people doubt the tool. Every dog is an animal, so what could be wrong with a list of them?",
          "The answer is not in the word dog but in the word list. It depends on what one can do with a container, whether read only or write as well. This property is called variance. The three terms for it sound like mathematics, but behind them stands a question that you can always answer by thinking: “If I pass this in, can somebody do something with it that hurts me?” This lesson leads you to that question."],
      c: ["key","Whether `X[Dog]` counts as `X[Animal]` depends on what X allows: reading, writing or both."], on: ["dogs"], o: {"mem":{"l":"The animal home","c":["check_in(dogs)","list[Dog] for list[Animal]","the checker says no"],"hl":[2]}},
      f: [["dogs","mem","good","list[Dog] for list[Animal]"]], note: "def check_in(animals: list[Animal]) -> None: ...", m: ["check_in(dogs)","list[Dog] for list[Animal]","the checker says no"] },
    { tag: "PROBLEM", n: "The cat in the list of dogs", h: "What would go wrong if it were allowed?", 
      p: ["Look into the function: `animals.append(Cat())`. That is perfectly right there, since the parameter is a list of animals and a cat is an animal. But the list is the same object that the caller calls `dogs`. There is no copy. After the call a cat sits in the list of dogs, and `for d in dogs: d.bark()` ends with an AttributeError. Each function on its own was correct. The mistake lies in the handing over.",
          "The checker looks only at the signature, not into the body. It must assume that the function does everything a `list[Animal]` allows. Writing is part of that. So it refuses, even if your function only reads. The error message does not say “your function is wrong” but “your signature allows more than you want”. That is why the cure is nearly always in the signature and not at the place of the call."],
      c: ["warn","The list is not copied. What the function appends lands with the caller."], bad: ["effect"], o: {"mem":{"l":"The cat in the list of dogs","c":["animals.append(Cat())","the same list as dogs","dogs[1].bark() → AttributeError"],"hl":[2]}},
      f: [["effect","mem","bad","the same list as dogs"]], note: "animals.append(Cat())   # allowed: a Cat is an Animal", m: ["animals.append(Cat())","the same list as dogs","dogs[1].bark() → AttributeError"] },
    { tag: "SOLUTION", n: "Sequence instead of list", h: "How do I accept dogs and cats?", 
      p: ["If the function only reads, say so: `def count(animals: Sequence[Animal]) -> int`. A `Sequence` has length, index and loop, but no `append`. So nobody can put a cat into it, the danger is gone, and the checker lets `count(dogs)` through. The word for this is covariant: the container goes along with its content. Dog is below Animal, and so `Sequence[Dog]` is below `Sequence[Animal]`.",
          "At the same time you promise the caller something: I will not change your list. If you write `animals.append(…)` nevertheless, the checker reports it in your own function. And the function takes more: tuples as well as lists. If one loop is enough for you, `Iterable[Animal]` takes even generators and sets. The rule in reviews: parameters as general as possible, results as concrete as possible. `list[Animal]` as a parameter belongs only where you really change the list."],
      c: ["key","Reading parameters: `Sequence`, `Iterable`, `Mapping`. A list only if the function changes it."], on: ["func"], o: {"mem":{"l":"Sequence instead of list","c":["count(dogs)","Sequence has no append","allowed, and tuples work too"],"hl":[2]}},
      f: [["func","mem","good","Sequence has no append"]], note: "def count(animals: Sequence[Animal]) -> int: ...", m: ["count(dogs)","Sequence has no append","allowed, and tuples work too"] },
    { tag: "THEORY", n: "Three words", h: "What do covariant, contravariant and invariant mean?", 
      p: ["Take a container or a role `X[T]` and ask what it does with T. If it only gives T out, it is covariant: `X[Dog]` can stand where `X[Animal]` is wanted, since each dog that comes out is an animal. Examples are `Sequence`, `Iterable`, `tuple`, `frozenset` and the result of a function. If it only takes T in, it is contravariant, and the direction turns round: a clinic for all animals can stand where a clinic for dogs is wanted.",
          "If it does both, it is invariant: neither direction is safe, only exactly the same type fits. Examples are `list`, `dict` in its values and `set`. As a memory aid: out is co, in is contra, both is in. It is not a property of dogs or animals and not a choice of taste. It follows from the methods of X. If you know which methods it has, you can always work out the answer."],
      c: ["key","Gives T out: covariant. Takes T in: contravariant. Both: invariant."], on: ["checker"], o: {"mem":{"l":"Three words","c":["X only gives T","X[Dog] for X[Animal]","safe: covariant"],"hl":[2]}},
      f: [["checker","mem","good","X[Dog] for X[Animal]"]], note: "Sequence: out   |   Callable argument: in   |   list: both", m: ["X only gives T","X[Dog] for X[Animal]","safe: covariant"],
      table: [["X does with T","Name","Allowed for a wanted X[Animal]"],["only out","covariant","`X[Dog]`"],["only in","contravariant","`X[object]`"],["in and out","invariant","`X[Animal]` only"]] },
    { tag: "CONCEPT", n: "Callbacks turn round", h: "Which function may I hand over?", 
      p: ["`def for_each(dogs: list[Dog], do: Callable[[Dog], None])` calls `do` with dogs. May you pass `vaccinate(a: Animal)`? Yes: it copes with every animal, so with dogs too. May you pass a function for poodles only? No, since at some time a dachshund comes. So for the arguments of a function the wider type is the safe one. `Callable[[Animal], None]` counts as `Callable[[Dog], None]`. This is contravariance, and it is only common sense.",
          "For the result it is the other way round, it comes out. If `Callable[[], Animal]` is wanted, then a function that delivers dogs is welcome. Together: take at least as much as is asked, and give at least what is promised. The same thought leads to a common error with event handlers: `on(event: type[Event], handler: Callable[[Event], None])` refuses a handler for `ClickEvent`. The cure is a type parameter that connects event and handler."],
      c: ["key","A replacement may demand less and must give at least as much."], on: ["func"], o: {"mem":{"l":"Callbacks turn round","c":["wanted: Callable[[Dog], None]","vaccinate(a: Animal)","fits, since it can do more"],"hl":[2]}},
      f: [["func","mem","good","vaccinate(a: Animal)"]], note: "def on[E: Event](event: type[E], handler: Callable[[E], None]) -> None: ...", m: ["wanted: Callable[[Dog], None]","vaccinate(a: Animal)","fits, since it can do more"] },
    { tag: "THEORY", n: "Overriding is the same rule", h: "Why may eat() in Dog not be stricter?", 
      p: ["`class Animal` has `def eat(self, food: Food) -> Animal`. A subclass wants `def eat(self, food: Meat) -> Dog`. The result is fine: more precise is allowed. The parameter is not. Whoever has a variable of the type `Animal` may feed anything that is `Food`, and if a Dog is behind it, it gets hay. mypy says it clearly: “This violates the Liskov substitution principle”. The parameter may only become wider, for example `object`.",
          "So a method is a callback with a name, and the same rule holds: parameters contravariant, result covariant. For attributes both happen, reading and writing, so they are invariant: `pet: Animal` in the base and `pet: Dog` below is not safe. Pyright reports that, mypy lets it pass by default. If each subclass really has a food of its own, make the class generic: `class Animal[F: Food]` with `eat(self, food: F)`. Then nobody has to break the rule."],
      c: ["warn","A subclass may not demand more than its base class. Every caller of the base would fall over it."], on: ["checker"], o: {"mem":{"l":"Overriding is the same rule","c":["Dog.eat(food: Meat)","the base allows any Food","error: Liskov principle"],"hl":[2]}},
      f: [["checker","mem","good","the base allows any Food"]], note: "class Animal[F: Food]: def eat(self, food: F) -> None: ...", m: ["Dog.eat(food: Meat)","the base allows any Food","error: Liskov principle"] },
    { tag: "CONCEPT", n: "Your own classes", h: "Who decides the variance of my Box?", v: "Python 3.12", 
      p: ["With `class Box[T]` you decide nothing by hand. The checker looks at the places where T stands: as a result of methods, as a parameter, or as an attribute that can be written. Out of that follows the variance. A box with only `get(self) -> T` is covariant. As soon as you add `put(self, x: T)`, it becomes invariant, and `Box[Dog]` no longer goes as `Box[Animal]`. So a new method can cause errors at places you never touched.",
          "Two exceptions help. `__init__` does not count, since no object exists yet that somebody could misuse. And attributes with a leading underscore do not count, because nobody outside may write to them. But `self.item: T` without an underscore is readable and writable for everybody, so the class is invariant, even if you never use it like that. If you want covariance, write `_item` and offer it as a property."],
      c: ["key","The checker reads the variance off your methods. A public attribute makes a class invariant."], on: ["checker"], o: {"mem":{"l":"Your own classes","c":["class Box[T] with self.item","can be read and written","invariant"],"hl":[2]}},
      f: [["checker","mem","good","can be read and written"]], note: "class Box[T]: def __init__(self, item: T): self._item = item", m: ["class Box[T] with self.item","can be read and written","invariant"] },
    { tag: "VERSION", n: "The old way", h: "What did T_co mean?", 
      p: ["In older code you see `T_co = TypeVar(\"T_co\", covariant=True)` and `T_contra = TypeVar(\"T_contra\", contravariant=True)`. There the author had to give the variance himself, and the checker only checked it: “Cannot use a covariant type variable as a parameter”. Without these words a TypeVar is invariant. The ending `_co` is a mere custom. Python shows the variance when it prints: `+T_co`, `-T_contra` and `~T`.",
          "A frequent surprise was a class that could well have been covariant, but whose author had never heard of it. Its users then got errors with correct code. The automatic way removes this, and it is the best reason to move to the new syntax. With old syntax you get it too: `TypeVar(\"T\", infer_variance=True)`, since 3.12. When you read the stubs of the standard library, look for `_co`: it tells you at once what a type allows."],
      c: ["key","`class C[T]`: found by the checker. `TypeVar(\"T\")`: invariant unless you say otherwise."], on: ["checker"], o: {"mem":{"l":"The old way","c":["TypeVar(\"T_co\", covariant=True)","print(T_co)","+T_co"],"hl":[2]}},
      f: [["checker","mem","good","print(T_co)"]], note: "class Reader(Protocol[T_co]): def read(self) -> T_co: ...", m: ["TypeVar(\"T_co\", covariant=True)","print(T_co)","+T_co"] },
    { tag: "PROBLEM", n: "The union in the list", h: "Why does list[int] not fit a list that may hold None?", 
      p: ["The most frequent case in practice has no animals in it. `def save(row: list[int | None])`, and you have `row = [1, 2, 3]` from a function that returns `list[int]`. Error. The reason is the same: `save` could write None into your list. The same holds for `dict[str, int]` against `dict[str, object]`, a classic when somebody builds parameters for a request or a log. Here too `Sequence[int | None]` or `Mapping[str, object]` in the signature is the answer.",
          "If the signature belongs to somebody else, you have three ways. Give the variable a wide type at the start: `row: list[int | None] = [1, 2, 3]`. That works, since the list is made for this type. Or make a copy, `save(list(row))`: the new list is again made to measure, and your own is protected. Or, as a last way, a cast. By the way, a literal directly in the call never causes trouble, for the same reason."],
      c: ["key","A fresh list takes the wished type. Only an existing one with another name is a problem."], bad: ["dogs"], o: {"mem":{"l":"The union in the list","c":["save(row) with list[int]","save could write None","error; save(list(row)) is fine"],"hl":[2]}},
      f: [["dogs","mem","bad","save could write None"]], note: "def save(row: Sequence[int | None]) -> None: ...", m: ["save(row) with list[int]","save could write None","error; save(list(row)) is fine"] },
    { tag: "CONCEPT", n: "dict, Mapping and the key", h: "Is Mapping covariant in both?", 
      p: ["`Mapping[K, V]` gives out values, so it is covariant in V: a `dict[str, Dog]` goes as a `Mapping[str, Animal]`. For the key you would expect the same, but there it is invariant. The reason is that the key does both. `keys()` gives it out, and `m[key]` takes it in. So a `dict[str, Dog]` does not go as `Mapping[object, Animal]`. With `dict` itself both are invariant.",
          "Tuples are a friendly case. They cannot be changed, so `tuple[Dog, Cat]` goes as `tuple[Animal, Animal]` and as `tuple[Animal, ...]`. `frozenset` is covariant, `set` is not. This gives a simple habit. Constants and return values that nobody should change are better a tuple, a `Mapping` or a `frozenset`. Then the types become flexible, and at the same time an error by accidental change is no longer possible."],
      c: ["key","What cannot be changed is covariant: `tuple`, `frozenset`, `Sequence`, `Mapping` in its values."], on: ["func"], o: {"mem":{"l":"dict, Mapping and the key","c":["dict[str, Dog]","as Mapping[str, Animal]","allowed; as dict[str, Animal] it is not"],"hl":[2]}},
      f: [["func","mem","good","as Mapping[str, Animal]"]], note: "def names(animals: Mapping[str, Animal]) -> list[str]: ...", m: ["dict[str, Dog]","as Mapping[str, Animal]","allowed; as dict[str, Animal] it is not"] },
    { tag: "TRADE-OFF", n: "Bound or variance?", h: "When do I need T, when is Sequence enough?", 
      p: ["Two signatures look alike. `def oldest(animals: Sequence[Animal]) -> Animal` takes dogs but gives back only an Animal: the caller has lost the dog. `def oldest[A: Animal](animals: Sequence[A]) -> A` gives back a Dog. So covariance answers “what may go in”, and the type parameter answers “what is still known when it comes out”. If nothing comes out, for example with `count`, `Sequence[Animal]` is enough, and T would only be decoration.",
          "A type parameter can also save a function that writes. `def add_twice[A](items: list[A], x: A) -> None` accepts a `list[Dog]`, because A is then exactly Dog, and only dogs go in. With `list[Animal]` this would be refused. So if you have to change the list, bind list and new element to the same T. Then both are true: the checker is content, and no cat gets among the dogs."],
      c: ["key","Only reading: `Sequence[Animal]`. Something comes back or goes in: a type parameter."], on: ["func"], o: {"mem":{"l":"Bound or variance?","c":["oldest(dogs)","Sequence[A] → A","Dog, not only Animal"],"hl":[2]}},
      f: [["func","mem","good","Sequence[A] → A"]], note: "def add_twice[A](items: list[A], x: A) -> None: ...", m: ["oldest(dogs)","Sequence[A] → A","Dog, not only Animal"] },
    { tag: "INTERVIEW", n: "“Why is list invariant?”", h: "How do you explain it in one minute?", 
      p: ["Tell the story of the cat, not the definition. “Suppose `list[Dog]` were a `list[Animal]`. Then a function could append a Cat, since that is allowed for a list of animals. The caller has the same list and expects only dogs. So it is not safe, because a list can be written to. `Sequence` cannot be written to, so there it is allowed.” If you then add “with a callback it is the other way round, there a function for all animals is welcome”, you have explained all three.",
          "A good interviewer asks further: “Does Python itself check this?” No, at run time a list is a list, and `list[Dog]` exists only on paper. “How do other languages do it?” Java arrays are covariant, and the wrong write fails at run time with an ArrayStoreException. Java generics are invariant, and you write `? extends Animal` at the place of use. In Python the class decides, at the definition. That is a nice sign that you understood the idea and not only the rule."],
      c: ["key","Tell what would go wrong if it were allowed. The word invariant comes last."], on: ["effect"], o: {"mem":{"l":"“Why is list invariant?”","c":["“Why?”","append(Cat()) through the second name","the caller’s list is spoiled"],"hl":[2]}},
      f: [["effect","mem","good","append(Cat()) through the second name"]], note: "Java: Animal[] a = new Dog[1]; a[0] = new Cat();   // ArrayStoreException", m: ["“Why?”","append(Cat()) through the second name","the caller’s list is spoiled"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Ask at every container: what can be done with it? What only gives out goes along with its content. What only takes in turns the direction round. What does both has to fit exactly. For daily work this means: `Sequence`, `Iterable` and `Mapping` for parameters that you only read, a type parameter if something comes back or goes in, and `list` or `dict` for results that you have just built.",
          "In your own classes the methods decide. Keep attributes private, offer reading only, and the class becomes more flexible by itself. When overriding, a method may accept more and must give at least as much. And if the checker complains about a `list[int | None]`, then do not write a cast but think of the cat. The next lesson comes back to functions as values: how decorators keep the full signature."],
      c: ["key","Out: co. In: contra. Both: exact. And parameters that only read are never a `list`."], on: ["checker"], o: {"mem":{"l":"The rules","c":["list, dict, set","can be written","only the same type fits"],"hl":[2]}},
      f: [["checker","mem","good","can be written"]], note: "Sequence[Animal]   Mapping[str, Animal]   Callable[[Animal], Dog]", m: ["list, dict, set","can be written","only the same type fits"],
      table: [["Type","Variance"],["`Sequence`, `Iterable`, `tuple`, `frozenset`","covariant"],["`Mapping[K, V]`","K invariant, V covariant"],["`Callable[[A], R]`","A contravariant, R covariant"],["`list`, `set`, `dict`, a public attribute","invariant"]] },
  ],
  code: { title: 'PYTHON', name: "cat.py", src: `from collections.abc import Callable, Sequence

class Animal:
    def __init__(self, name: str) -> None:
        self.name = name

class Dog(Animal):
    def bark(self) -> str:
        return f"{self.name}: woof"

class Cat(Animal):
    pass

def check_in(animals: list[Animal]) -> None:      # may write
    animals.append(Cat("Tom"))

def count(animals: Sequence[Animal]) -> int:      # can only read
    return len(animals)

def for_each(dogs: Sequence[Dog], do: Callable[[Dog], str]) -> list[str]:
    return [do(d) for d in dogs]

def vaccinate(a: Animal) -> str:                  # copes with every animal
    return f"{a.name}: vaccinated"

dogs = [Dog("Rex"), Dog("Ida")]
print(count(dogs), for_each(dogs, vaccinate))     # both fine for the checker

check_in(dogs)                                    # the checker refuses, Python does not
print(len(dogs), type(dogs[-1]).__name__)
try:
    print(for_each(dogs, lambda d: d.bark()))
except AttributeError as e:
    print("AttributeError:", e)`, out: `2 ['Rex: vaccinated', 'Ida: vaccinated']
3 Cat
AttributeError: 'Cat' object has no attribute 'bark'
` },
  codes: [{ title: 'PYTHON', name: "rules.py", src: `from collections.abc import Callable, Mapping, Sequence
from typing import TypeVar, get_args, get_origin

class Animal: ...
class Dog(Animal): ...

def fits(have, want) -> bool:
    """May \`have\` stand where \`want\` is expected? A checker in small."""
    h, w = get_origin(have) or have, get_origin(want) or want
    if not issubclass(h, w):
        return False
    a, b = get_args(have), get_args(want)
    if not b:
        return True
    if w is Callable:
        (*pa, ra), (*pb, rb) = (*a[0], a[1]), (*b[0], b[1])
        return fits(ra, rb) and all(fits(y, x) for x, y in zip(pa, pb))   # turned round!
    if w is Sequence:
        return fits(a[0], b[0])                                           # goes along
    if w is Mapping:
        return a[0] == b[0] and fits(a[1], b[1])
    return a == b                                                         # exactly the same

for have, want in [(list[Dog], list[Animal]), (list[Dog], Sequence[Animal]),
                   (dict[str, Dog], Mapping[str, Animal]), (dict[str, Dog], Mapping[object, Animal]),
                   (Callable[[Animal], Dog], Callable[[Dog], Animal]),
                   (Callable[[Dog], Dog], Callable[[Animal], Animal])]:
    show = f"{have} for {want}".replace("__main__.", "").replace("collections.abc.", "")
    print("yes" if fits(have, want) else "no ", show.replace("typing.", ""))
print(TypeVar("T"), TypeVar("T_co", covariant=True), TypeVar("T_contra", contravariant=True))`, out: `no  list[Dog] for list[Animal]
yes list[Dog] for Sequence[Animal]
yes dict[str, Dog] for Mapping[str, Animal]
no  dict[str, Dog] for Mapping[object, Animal]
yes Callable[[Animal], Dog] for Callable[[Dog], Animal]
no  Callable[[Dog], Dog] for Callable[[Animal], Animal]
~T +T_co -T_contra
` }],
  quiz: [["Why does the checker refuse `list[Dog]` for a parameter `list[Animal]`?",["Because Dog is no Animal","Because the function could append a Cat","Because lists have no types at run time"],1,"The list is not copied. With `Sequence[Animal]` nobody can write, so it is allowed."],["Wanted is `Callable[[Dog], None]`. Which function fits?",["one for `Animal`","one for `Poodle` only","one for `Cat`"],0,"It must cope with every dog. A function for all animals does."],["What makes your class `Box[T]` invariant?",["A method `get(self) -> T`","The parameter of `__init__`","A public attribute `item: T`"],2,"It can be read and written from outside. With `_item` and a property the class is covariant."]],
  cheat: ["`list[Dog]` is no `list[Animal]`: somebody could append a Cat.","Parameters that only read: `Sequence`, `Iterable`, `Mapping`.","T only out: covariant. T only in: contravariant. Both: invariant.","`Callable`: arguments turned round, result goes along.","Overriding: accept at least as much, give at least as much (Liskov).","`class Box[T]`: the checker finds the variance; `__init__` and `_private` do not count.","Error with `list[int]` → `list[int | None]`: `Sequence` or a copy `list(row)`.","Result should keep the subclass: `def f[A: Animal](x: Sequence[A]) -> A`."],
}),
/* == end variance-deep == */
/* == overload-paramspec == */
'overload-paramspec': lesson({
  min: 30,
  learn: ["Describe with `@overload` that the result depends on the arguments","Order overloads correctly and know what they do at run time","Decide when a type parameter or two functions are better","Write decorators that keep the full signature, with `ParamSpec`","Add or remove a first parameter with `Concatenate`","Type decorators with arguments, for async functions and for methods"],
  met: ["Input", "Operation", "Result"],
  boxes: [["call","Caller","user","load(\"a.txt\", raw=True)"],["sig","Signature","doc","what the checker reads"],["deco","Decorator","layers","wraps a function"],["impl","Function body","code","what Python runs"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Two results, one function", h: "How do you say “bytes if raw, otherwise str”?", 
      p: ["An API client has the function `load(path, raw=False)`. With `raw=True` it returns bytes, otherwise a str. The honest annotation is `-> str | bytes`. It is correct and a burden: every caller must now check what he got, although he knows it. `load(\"a.json\").splitlines()` gives a str or bytes list, and at the next step there is an error. So people write casts, and soon nobody trusts the types.",
          "The second case are decorators. `@timed` in front of `def area(w: float, *, h: float) -> float` measures the time. If it is annotated with `Callable[..., Any]`, then `area(\"x\", hh=3)` is fine for the checker. One word above the function has switched off all its checks. Both problems have the same core: the signature knows less than the author. This lesson shows the tools that tell the checker the full truth."],
      c: ["key","A vague signature costs every caller. Write down what you know about the connection."], on: ["call"], o: {"mem":{"l":"Two results, one function","c":["load(\"a.json\")","-> str or bytes","every caller has to check"],"hl":[2]}},
      f: [["call","mem","good","-> str or bytes"]], note: "def load(path: str, raw: bool = False) -> str | bytes: ...", m: ["load(\"a.json\")","-> str or bytes","every caller has to check"] },
    { tag: "CONCEPT", n: "overload", h: "How do several signatures belong to one function?", 
      p: ["You write the signatures one below the other, each with `@overload` and with `...` as its body. Then follows the real function without the decorator. The checker reads only the upper ones and takes the first that fits the call. For `load` these are two: `raw: Literal[True]` gives bytes, `raw: Literal[False] = False` gives str. So `load(\"a\", raw=True)` is bytes, and a caller without `raw` gets a str. No check, no cast.",
          "The signature of the implementation is not visible to callers. It must be wide enough for all variants, and mypy compares it with them: “Overloaded function implementation does not accept all possible arguments”. What it does not prove is the body. If you return a str for `raw=True` by mistake, no checker complains, because `str | bytes` is allowed there. An overload is a promise to the outside, and your tests have to keep it."],
      c: ["key","The checker reads the overloads, Python runs the last definition. The connection is your promise."], on: ["sig"], o: {"mem":{"l":"overload","c":["load(\"a\", raw=True)","first overload fits: Literal[True]","bytes"],"hl":[2]}},
      f: [["sig","mem","good","first overload fits: Literal[True]"]], note: "@overload  def load(path: str, raw: Literal[True]) -> bytes: ...", m: ["load(\"a\", raw=True)","first overload fits: Literal[True]","bytes"] },
    { tag: "THEORY", n: "At run time", h: "What does Python do with the upper definitions?", v: "Python 3.11", 
      p: ["Nothing special. A `def` binds a name, and each following `def` with the same name overwrites it. At the end `load` is the last function, the implementation. `@overload` gives back a small dummy. If you forget the implementation and call the function, you get a NotImplementedError: “You should not call an overloaded function”. So there is no choice by types at run time, unlike in Java or C++. Your body must find out by itself with `if raw:`.",
          "If you want a real choice at run time, that is `functools.singledispatch`: it looks at the class of the first argument and calls one of several functions. Both can be combined, but they are two different things: one for the checker, the other for Python. Since 3.11 `typing.get_overloads(load)` gives you the upper definitions, for tools that produce documentation."],
      c: ["warn","`@overload` selects nothing at run time. Each `def` simply overwrites the one before."], on: ["impl"], o: {"mem":{"l":"At run time","c":["load(\"a\", raw=True)","Python knows only the last def","the body checks raw itself"],"hl":[2]}},
      f: [["impl","mem","good","Python knows only the last def"]], note: "typing.get_overloads(load)   # the two dummies, since 3.11", m: ["load(\"a\", raw=True)","Python knows only the last def","the body checks raw itself"] },
    { tag: "PROBLEM", n: "Order and gaps", h: "Why does load(path, flag) fail although flag is a bool?", 
      p: ["A caller has `flag: bool` and writes `load(path, flag)`. The checker reports: “No overload variant of \"load\" matches argument types \"str\", \"bool\"”. For us a bool is either True or False, but the two overloads want a value known beforehand. Checkers may try to split such a type and differ in how far they go. If callers have variables, add a third signature: `raw: bool` with `-> str | bytes`.",
          "The order matters too. The first that fits wins, so the special ones stand above, the general ones below. If `x: object` stands first, the second is never reached: “Overloaded function signature 2 will never be matched”. And if two overlap with different results, for example `bool -> int` before `int -> str`, mypy warns, because True is also an int and the answer would depend on what the checker knows about the variable. A `# type: ignore` there should have a reason next to it."],
      c: ["warn","Special signatures first, the general one last, and one for a plain `bool`."], bad: ["sig"], o: {"mem":{"l":"Order and gaps","c":["flag: bool","neither Literal[True] nor Literal[False]","error until a third overload exists"],"hl":[2]}},
      f: [["sig","mem","bad","neither Literal[True] nor Literal[False]"]], note: "@overload  def load(path: str, raw: bool) -> str | bytes: ...", m: ["flag: bool","neither Literal[True] nor Literal[False]","error until a third overload exists"] },
    { tag: "TRADE-OFF", n: "Do you need it at all?", h: "When is an overload the wrong tool?", 
      p: ["An overload is worth it if the relation cannot be said otherwise. Often it can. If the result has the type of the argument, a type parameter is enough: `def first[T](xs: list[T]) -> T`. If it depends only on whether a default is given, two overloads are right: `get(key) -> V | None` and `get[D](key, default: D) -> V | D`. Exactly like this the stubs describe `dict.get`. If every signature has the same result, then a union in the parameter is enough.",
          "And if a flag changes the type of the result, ask yourself whether these are not two functions: `load_text` and `load_bytes`. The standard library does it with `Path.read_text` and `Path.read_bytes`. Then there is nothing to explain, for the checker or for people. Overloads fit well for interfaces that already exist, `subprocess.run` or `open` for example, whose callers you cannot change any more."],
      c: ["key","First a type parameter, then two functions, and only then overloads."], on: ["sig"], o: {"mem":{"l":"Do you need it at all?","c":["a flag that changes the result","load(raw=True)","better: load_bytes()"],"hl":[2]}},
      f: [["sig","mem","good","load(raw=True)"]], note: "Path.read_text() -> str      Path.read_bytes() -> bytes", m: ["a flag that changes the result","load(raw=True)","better: load_bytes()"] },
    { tag: "PROBLEM", n: "The decorator that forgets", h: "What does Callable[..., Any] cost?", 
      p: ["A decorator takes a function and returns another one. `def timed(f: Callable[..., Any]) -> Callable[..., Any]` says: any arguments, any result. From there on `area` has no signature any more. `area(\"wide\")` passes the checker, the editor shows no parameters, and the result is Any, so the damage spreads through all that is calculated with it. In a program with one popular decorator, say for logging, soon half of the functions are blind.",
          "A plain type parameter helps only partly. `def timed[F: Callable[..., Any]](f: F) -> F` says: the same comes out that went in. For decorators that return the function itself, such as `register` for plugins, this is the right and simplest form. For a wrapper it is a lie, and inside you need a cast, since `wrapper` is not F. The wrapper is another function that happens to have the same parameters. How do you say exactly this?"],
      c: ["warn","`Callable[..., Any]` at a decorator removes the types of all functions below it."], bad: ["deco"], o: {"mem":{"l":"The decorator that forgets","c":["@timed def area(w: float)","Callable[..., Any]","area(\"wide\") is no error any more"],"hl":[2]}},
      f: [["deco","mem","bad","Callable[..., Any]"]], note: "def register[F: Callable[..., Any]](f: F) -> F: PLUGINS.append(f); return f", m: ["@timed def area(w: float)","Callable[..., Any]","area(\"wide\") is no error any more"] },
    { tag: "SOLUTION", n: "ParamSpec", h: "How does a wrapper take over all the parameters?", v: "Python 3.12", 
      p: ["`def timed[**P, R](f: Callable[P, R]) -> Callable[P, R]`. P stands for the complete parameter list of `f`, with names, defaults and the star. R is the result. The checker fills in both when it sees `@timed` over `area`. Inside, the wrapper is `def wrapper(*args: P.args, **kwargs: P.kwargs) -> R` and calls `f(*args, **kwargs)`. After that `area` has its old signature, and `area(1, hh=2)` is reported again: “Unexpected keyword argument \"hh\"”.",
          "`P.args` and `P.kwargs` belong together, one without the other is an error. The wrapper knows nothing about the content, it may only pass both on. That is honest: a decorator for any function does not know what is in `args[0]`. And do not forget `functools.wraps(f)`. ParamSpec keeps the signature for the checker, `wraps` keeps name, docstring and `__wrapped__` at run time. You need both. Before 3.12 you write `P = ParamSpec(\"P\")`."],
      c: ["key","`Callable[P, R]` in and out, `*args: P.args, **kwargs: P.kwargs` inside, `wraps` on top."], on: ["deco"], o: {"mem":{"l":"ParamSpec","c":["@timed over area(w, *, h)","P = (w: float, *, h: float), R = float","area(1, hh=2) is an error again"],"hl":[2]}},
      f: [["deco","mem","good","P = (w: float, *, h: float), R = float"]], note: "def timed[**P, R](f: Callable[P, R]) -> Callable[P, R]:", m: ["@timed over area(w, *, h)","P = (w: float, *, h: float), R = float","area(1, hh=2) is an error again"] },
    { tag: "CONCEPT", n: "Decorators with arguments", h: "Where do P and R belong in @retry(3)?", 
      p: ["`@retry(3)` is two calls: `retry(3)` returns the decorator, and this one gets the function. The signature says so from outside to inside: `def retry(times: int) -> Callable[[Callable[P, R]], Callable[P, R]]`. It looks frightening, but read it as “I return something that turns a function into one with the same signature”. An alias makes it readable: `type Same[**P, R] = Callable[[Callable[P, R]], Callable[P, R]]`.",
          "At the moment of `retry(3)` no function is known yet, so P and R are still open. Checkers handle this: the blanks travel with the returned function and are filled when it meets `fetch`. The new syntax has a stumbling block here. The parameters must be declared where they are used, and in `def retry[**P, R](times: int)` they stand in the outer function, because its signature mentions them. The inner `def decorate(f: Callable[P, R])` uses them without brackets of its own."],
      c: ["key","A decorator with arguments returns `Callable[[Callable[P, R]], Callable[P, R]]`."], on: ["deco"], o: {"mem":{"l":"Decorators with arguments","c":["retry(3)","returns a decorator, P and R still open","filled in at fetch"],"hl":[2]}},
      f: [["deco","mem","good","returns a decorator, P and R still open"]], note: "def retry[**P, R](times: int) -> Callable[[Callable[P, R]], Callable[P, R]]:", m: ["retry(3)","returns a decorator, P and R still open","filled in at fetch"] },
    { tag: "CONCEPT", n: "Concatenate", h: "How do I supply an argument that the caller no longer sees?", v: "Python 3.10", 
      p: ["Many functions need a database connection as their first argument. A decorator `with_db` opens one, puts it in front and closes it again. So the signature changes: `find(db: DB, name: str)` becomes `find(name: str)`. Exactly this says `Callable[Concatenate[DB, P], R]` as the parameter and `Callable[P, R]` as the result. In words: give me a function that begins with a DB, whatever follows, and I return one without it.",
          "The checker now sees both mistakes: a function without `db` in front of which `@with_db` stands, and a caller who still passes a connection. The other direction works too, adding a parameter at the front: `Callable[P, R]` in and `Callable[Concatenate[str, P], R]` out. The limit: `Concatenate` works only at the beginning and only by position. A new keyword such as `timeout=5` cannot be added to P. For that you need a Protocol with `__call__`, or you put the value into the arguments of the decorator."],
      c: ["key","`Concatenate[X, P]`: first an X, then everything else."], on: ["deco"], o: {"mem":{"l":"Concatenate","c":["find(db, name) under @with_db","Concatenate[DB, P] in, P out","callers write find(\"lamp\")"],"hl":[2]}},
      f: [["deco","mem","good","Concatenate[DB, P] in, P out"]], note: "def with_db[**P, R](f: Callable[Concatenate[DB, P], R]) -> Callable[P, R]:", m: ["find(db, name) under @with_db","Concatenate[DB, P] in, P out","callers write find(\"lamp\")"] },
    { tag: "CONCEPT", n: "async and methods", h: "Does the same decorator work for coroutines?", 
      p: ["For the types yes: with `async def fetch() -> str` the R is a coroutine, and `Callable[P, R]` stays right. For the content no: `timed` measures only how long it takes to create the coroutine, a few microseconds. A decorator for async functions must be `async` itself: `def atimed[**P, R](f: Callable[P, Awaitable[R]]) -> Callable[P, Coroutine[Any, Any, R]]` with `async def wrapper` and `await f(…)`. The type then also stops somebody who puts it over a normal function.",
          "Methods work without any addition, as `self` is simply the first parameter in P. The wrapper is a normal function, so it is bound to the object like every method. A decorator that is a class, by contrast, has no `__get__` and loses `self`, for the checker and at run time alike. If one decorator should do both, sync and async, write two overloads, the async one first, and check inside with `inspect.iscoroutinefunction`."],
      c: ["warn","The types fit although the time is wrong: over an `async def` a normal wrapper measures nothing."], on: ["deco"], o: {"mem":{"l":"async and methods","c":["@timed over async def fetch","wrapper returns the coroutine at once","0.00 s measured"],"hl":[2]}},
      f: [["deco","mem","good","wrapper returns the coroutine at once"]], note: "async def wrapper(*args: P.args, **kwargs: P.kwargs) -> R: return await f(*args, **kwargs)", m: ["@timed over async def fetch","wrapper returns the coroutine at once","0.00 s measured"] },
    { tag: "CASE", n: "Protocol with __call__", h: "What if Callable is not enough?", 
      p: ["`Callable[[str, int], None]` knows only positions and types. It cannot say that a parameter is called `retries`, that it has a default, or that it must be passed by name. For a callback such as `on_progress(done=3, total=10)` this matters. A Protocol says it: `class OnProgress(Protocol): def __call__(self, *, done: int, total: int) -> None: ...`. Every function with these keywords fits, without inheriting anything.",
          "The same tool helps if a decorator adds attributes to a function. `functools.lru_cache` returns something that can be called and has `cache_clear()` and `cache_info()`. With `Callable` these two would be lost. So you write `class Cached[**P, R](Protocol)` with `__call__(self, *args: P.args, **kwargs: P.kwargs) -> R` and with `clear(self) -> None`. That way all three building blocks come together: Protocol, ParamSpec and the result."],
      c: ["key","Names, defaults, attributes, overloads: then a Protocol with `__call__` instead of `Callable`."], on: ["sig"], o: {"mem":{"l":"Protocol with __call__","c":["on_progress(done=3, total=10)","Callable knows no names","Protocol with __call__(self, *, done, total)"],"hl":[2]}},
      f: [["sig","mem","good","Callable knows no names"]], note: "class OnProgress(Protocol): def __call__(self, *, done: int, total: int) -> None: ...", m: ["on_progress(done=3, total=10)","Callable knows no names","Protocol with __call__(self, *, done, total)"] },
    { tag: "INTERVIEW", n: "“Type this decorator”", h: "How do you develop it at the whiteboard?", 
      p: ["This is a popular task, and it can be solved in a fixed order. First write the decorator without types, with `functools.wraps`. Then ask: does it change the parameters? No: `Callable[P, R]` in and out. Does it put one in front: `Concatenate`. Does it change the result, for example to a list or to `R | None`? Then only the result is different: `Callable[P, R | None]`. At the end write `*args: P.args, **kwargs: P.kwargs`. Speak while you do it.",
          "Typical further questions: “What does wraps do that ParamSpec does not?” Run time against checker. “What would you lose with TypeVar F and a cast?” A change of the signature could not be expressed, and the cast hides mistakes in the wrapper. “When overload?” When the result depends on the value or on the presence of an argument. Whoever can say in one sentence when he would not use the tool leaves a better impression than somebody who lists all of them."],
      c: ["key","Three questions: Are the parameters changed? Is the result changed? Is one added in front?"], on: ["deco"], o: {"mem":{"l":"“Type this decorator”","c":["a decorator that returns None on errors","only the result changes","Callable[P, R] → Callable[P, R or None]"],"hl":[2]}},
      f: [["deco","mem","good","only the result changes"]], note: "def quiet[**P, R](f: Callable[P, R]) -> Callable[P, R | None]:", m: ["a decorator that returns None on errors","only the result changes","Callable[P, R] → Callable[P, R or None]"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["An overload tells the checker that the result depends on the arguments: signatures with `...` on top, one implementation below, special before general. It selects nothing at run time and is not proved. Look first whether a type parameter or two functions are simpler. For decorators take `[**P, R]`: then every decorated function keeps its names, defaults and result, and the editor shows them again.",
          "Three more tools stand next to it. `Concatenate` puts an argument in front or takes it away. `F -> F` is right if the function itself comes back. A Protocol with `__call__` describes everything that `Callable` cannot say. And always think of the second world: `functools.wraps` for the name and the docstring, a wrapper that is itself async for coroutines, and tests for what an overload promises."],
      c: ["key","Overload: result depends on the argument. ParamSpec: the signature stays. Concatenate: one more in front."], on: ["sig"], o: {"mem":{"l":"The rules","c":["decorator without types","[**P, R] and Callable[P, R]","every call below it is checked again"],"hl":[2]}},
      f: [["sig","mem","good","[**P, R] and Callable[P, R]"]], note: "def deco[**P, R](f: Callable[P, R]) -> Callable[P, R]: ...", m: ["decorator without types","[**P, R] and Callable[P, R]","every call below it is checked again"],
      table: [["The decorator","Signature"],["returns the function itself","`[F: Callable[..., Any]](f: F) -> F`"],["wraps it","`(f: Callable[P, R]) -> Callable[P, R]`"],["supplies the first argument","`Callable[Concatenate[DB, P], R]` → `Callable[P, R]`"],["takes arguments itself","`-> Callable[[Callable[P, R]], Callable[P, R]]`"],["wraps a coroutine","`Callable[P, Awaitable[R]]`, with `async def wrapper`"]] },
  ],
  code: { title: 'PYTHON', name: "decorators.py", src: `import functools
from collections.abc import Callable
from typing import Concatenate

def logged[**P, R](f: Callable[P, R]) -> Callable[P, R]:              # the signature stays
    @functools.wraps(f)
    def wrapper(*args: P.args, **kwargs: P.kwargs) -> R:
        result = f(*args, **kwargs)
        print(f"{f.__name__} {args} {kwargs} -> {result}")
        return result
    return wrapper

def retry[**P, R](times: int) -> Callable[[Callable[P, R]], Callable[P, R]]:
    def decorate(f: Callable[P, R]) -> Callable[P, R]:
        @functools.wraps(f)
        def wrapper(*args: P.args, **kwargs: P.kwargs) -> R:
            for _ in range(times - 1):
                try:
                    return f(*args, **kwargs)
                except ConnectionError:
                    pass
            return f(*args, **kwargs)                                 # the last error may fly
        return wrapper
    return decorate

class DB:
    rows = {"lamp": 9.99}

def with_db[**P, R](f: Callable[Concatenate[DB, P], R]) -> Callable[P, R]:
    @functools.wraps(f)
    def wrapper(*args: P.args, **kwargs: P.kwargs) -> R:
        return f(DB(), *args, **kwargs)                               # supplied here
    return wrapper

tries = iter([ConnectionError("1"), ConnectionError("2")])

@logged
@retry(3)
def fetch(path: str, *, lang: str = "en") -> str:
    if error := next(tries, None):
        raise error
    return f"{path}?{lang}"

@logged
@with_db
def price(db: DB, name: str) -> float:
    return db.rows[name]

fetch("/a", lang="de")
price("lamp")                                                         # for callers: price(name)
print(fetch.__name__, price.__wrapped__.__name__)`, out: `fetch ('/a',) {'lang': 'de'} -> /a?de
price ('lamp',) {} -> 9.99
fetch price
` },
  codes: [{ title: 'PYTHON', name: "overloads.py", src: `from typing import Literal, get_overloads, overload

@overload
def load(path: str, raw: Literal[True]) -> bytes: ...
@overload
def load(path: str, raw: Literal[False] = False) -> str: ...
@overload
def load(path: str, raw: bool) -> str | bytes: ...                    # for a plain variable
def load(path: str, raw: bool = False) -> str | bytes:                # this one runs
    data = f"content of {path}".encode()
    return data if raw else data.decode()

print(load("a.txt"), load("a.txt", True))
print(len(get_overloads(load)), load.__annotations__["return"])

@overload
def half(x: int) -> int: ...
@overload
def half(x: str) -> str: ...

try:
    half(4)                                                           # no implementation!
except NotImplementedError as e:
    print("NotImplementedError:", str(e)[:46])

_missing = object()

def get(data: dict, key: str, default: object = _missing) -> object:  # two overloads fit here
    if key in data:
        return data[key]
    if default is _missing:
        raise KeyError(key)
    return default

print(get({"a": 1}, "a"), get({}, "b", None))`, out: `content of a.txt b'content of a.txt'
3 str | bytes
NotImplementedError: You should not call an overloaded function. A 
1 None
` }],
  quiz: [["What does Python do at run time with two `@overload` definitions and the implementation?",["It selects by the types of the arguments","It runs only the last definition","It runs all of them"],1,"Each `def` overwrites the name. The selection exists only for the checker."],["`@timed` is typed with `Callable[..., Any]`. What is the consequence?",["The decorated function loses its signature for the checker","It becomes slower","mypy refuses it"],0,"Wrong arguments are no longer found. With `[**P, R]` everything stays."],["What does `Callable[Concatenate[DB, P], R]` describe?",["A function that returns a DB","A function with a DB as its last argument","A function whose first parameter is a DB, followed by any others"],2,"So the decorator can supply the DB and return `Callable[P, R]`."]],
  cheat: ["`@overload` + `...`, several times, then one implementation without it.","Special signatures first. For a variable of type `bool` one more overload.","At run time only the last `def` counts. Real selection: `functools.singledispatch`.","First check: type parameter? two functions? Only then overload.","Decorator: `def d[**P, R](f: Callable[P, R]) -> Callable[P, R]`.","Inside: `def wrapper(*args: P.args, **kwargs: P.kwargs) -> R` + `functools.wraps`.","Supplied first argument: `Callable[Concatenate[DB, P], R]` in, `Callable[P, R]` out.","Names, defaults, attributes: a Protocol with `__call__`."],
}),
/* == end overload-paramspec == */
/* == typeddict-advanced == */
'typeddict-advanced': lesson({
  min: 30,
  learn: ["Describe dicts with fixed keys, and say when a dataclass is better","Mark keys as optional or required, one by one","Type `**kwargs` precisely with `Unpack`","Protect keys with `ReadOnly` and understand why it makes types more flexible","Explain why a TypedDict is no `dict[str, Any]`, and what a closed one changes in 3.15","Check a TypedDict at run time, although Python does not do it"],
  met: ["Input", "Operation", "Result"],
  boxes: [["data","The dict","db","{\"id\": 7, \"name\": \"Ann\"}"],["shape","TypedDict","doc","keys and their types"],["checker","Type checker","search","knows every key"],["border","Border","gate","JSON, kwargs, database"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The settings nobody knows", h: "What is in this dict?", 
      p: ["A function `create_user(data: dict[str, Any])` gets a dict from a JSON request. Which keys must be in it? Is it `mail` or `email`? May `age` be missing? The signature says nothing, so people read the body, and then the bodies of all functions it calls. A slip in a key, `data[\"nmae\"]`, is noticed only as a KeyError in production. And with `data.get(\"nmae\")` it is not noticed at all, there you simply get None.",
          "A `TypedDict` describes the form: which keys exist, which types their values have, which may be missing. The checker then knows every key, the editor suggests them, and the slip is an error before the start. At run time the object stays a perfectly normal dict. That is the special thing about it. You need not convert anything, `json.dumps` works, and libraries that expect a dict are content."],
      c: ["key","A TypedDict gives the keys of a dict names and types. The object stays a plain dict."], on: ["data"], o: {"mem":{"l":"The settings nobody knows","c":["data[\"nmae\"]","the checker knows the keys","error with a suggestion: name"],"hl":[2]}},
      f: [["data","mem","good","the checker knows the keys"]], note: "class User(TypedDict): id: int; name: str", m: ["data[\"nmae\"]","the checker knows the keys","error with a suggestion: name"] },
    { tag: "CONCEPT", n: "The basic form", h: "What does the checker know about it?", 
      p: ["`class User(TypedDict)` followed by `id: int` and `name: str`. You make values in two ways, as a literal `user: User = {\"id\": 7, \"name\": \"Ann\"}` or as a call `User(id=7, name=\"Ann\")`. Both give the same dict. The checker reports a missing key, one too many and a wrong type. When reading it knows that `user[\"name\"]` is a str. The key must be visible for it: with `user[key]` and `key: str` it reports an error, since it cannot know which one is meant.",
          "Methods and default values are not possible in the class, and it has no `isinstance`. If keys are no valid names, such as `\"user-agent\"` or `\"class\"`, there is a second form: `Headers = TypedDict(\"Headers\", {\"user-agent\": str})`. A TypedDict can be generic, `class Page[T](TypedDict): items: list[T]`, and it can inherit from others and add keys. An `Admin` with one key more is accepted wherever a `User` is wanted."],
      c: ["key","Literal or call, the result is the same dict. Keys must stand in the code as text."], on: ["shape"], o: {"mem":{"l":"The basic form","c":["user: User = {\"id\": 7}","key name is missing","error: Missing key \"name\""],"hl":[2]}},
      f: [["shape","mem","good","key name is missing"]], note: "Headers = TypedDict(\"Headers\", {\"user-agent\": str})", m: ["user: User = {\"id\": 7}","key name is missing","error: Missing key \"name\""] },
    { tag: "TRADE-OFF", n: "TypedDict or dataclass?", h: "When do you leave the dict?", 
      p: ["A TypedDict fits where the data is a dict and stays one: JSON that comes in or goes out, keyword arguments, rows from a database driver, configuration for a library. You pay nothing at run time and convert nothing. A dataclass fits as soon as the data belongs to your program: it has methods, defaults, a readable `repr`, checks in `__post_init__`, and `user.name` is shorter than `user[\"name\"]`. It is also smaller in memory if you add `slots=True`.",
          "The third candidate is Pydantic. It checks at run time, which neither of the others does. A usual division: at the border Pydantic or your own check, inside dataclasses, and TypedDicts for the places where a dict is demanded. A frequent mistake is the TypedDict that wanders through ten functions and gets a few more keys in each. That is a class without a home. If functions exist that belong to the data, make it a class."],
      c: ["key","Data that stays a dict: TypedDict. Data of your own program: dataclass. Data that must be checked: Pydantic."], on: ["shape"], o: {"mem":{"l":"TypedDict or dataclass?","c":["JSON body for requests.post","wants a dict","TypedDict"],"hl":[2]}},
      f: [["shape","mem","good","wants a dict"]], note: "requests.post(url, json=user)   # User is a dict, no conversion", m: ["JSON body for requests.post","wants a dict","TypedDict"],
      table: [["Question","Take"],["the dict is demanded from outside","TypedDict"],["methods, defaults, own logic","dataclass"],["unknown input must be checked","Pydantic"],["any keys, one value type","`dict[str, float]`"]] },
    { tag: "CONCEPT", n: "Optional keys", h: "How do I say “may be missing”?", v: "Python 3.11", 
      p: ["`mail: NotRequired[str]` says: the key may be missing; if it is there, the value is a str. This is something else than `mail: str | None`: there the key must exist, and its value may be None. In JSON both occur, and they often mean different things. In a PATCH request a missing `mail` means “do not change” and `\"mail\": null` means “delete it”. If both are possible, write `NotRequired[str | None]`.",
          "If nearly everything is optional, `class Options(TypedDict, total=False)` turns the default round, and single keys become `Required[str]`. `total` applies only to the keys of this class body, not to those inherited or added later. When reading, use `\"mail\" in user` or `user.get(\"mail\")`. After the `in` check the checker allows `user[\"mail\"]`. Pyright reports direct access without a check; mypy does not by default. So do not rely on the tool here."],
      c: ["key","`NotRequired`: the key may be missing. `| None`: the value may be None. Two different things."], on: ["shape"], o: {"mem":{"l":"Optional keys","c":["{\"id\": 7}","mail: NotRequired[str]","valid; {\"id\": 7, \"mail\": None} is not"],"hl":[2]}},
      f: [["shape","mem","good","mail: NotRequired[str]"]], note: "class User(TypedDict): id: int; mail: NotRequired[str]", m: ["{\"id\": 7}","mail: NotRequired[str]","valid; {\"id\": 7, \"mail\": None} is not"] },
    { tag: "SOLUTION", n: "Precise **kwargs", h: "How do I pass options through without losing them?", v: "Python 3.12", 
      p: ["`def get(url: str, **kwargs: float)` says that all keywords are floats. For real options, `timeout` as float, `retries` as int, `headers` as dict, that is no use, and so nearly everybody writes `**kwargs: Any`. With `Unpack` you describe each one: `def get(url: str, **options: Unpack[Options])`, where `Options` is a TypedDict. Now `get(url, timeot=3)` is an error with a suggestion, and the editor shows the allowed names.",
          "The gain is greatest with functions that only pass options on. `get`, `post` and `delete` all take the same seven options and hand them to `request`. Without `Unpack` you write the list four times or give up the types. With it there is one definition. Keys that may be missing need `total=False` or `NotRequired`; the others are required keywords. A default value cannot be given here, that stays the task of the function: `options.get(\"timeout\", 5)`."],
      c: ["key","`**options: Unpack[Options]`: one TypedDict describes the keywords of many functions."], on: ["border"], o: {"mem":{"l":"Precise **kwargs","c":["get(url, timeot=3)","Options has no such key","error: did you mean \"timeout\"?"],"hl":[2]}},
      f: [["border","mem","good","Options has no such key"]], note: "def get(url: str, **options: Unpack[Options]) -> Response: return request(\"GET\", url, **options)", m: ["get(url, timeot=3)","Options has no such key","error: did you mean \"timeout\"?"] },
    { tag: "CONCEPT", n: "ReadOnly", h: "Why does “do not change” make a type more flexible?", v: "Python 3.13", 
      p: ["`id: ReadOnly[int]` forbids `user[\"id\"] = 8`. That protects a key that nobody should change. Only the checker does this, at run time the dict stays writable. The second effect is more interesting. You know from variance: what can only be read may be more special. So a function with a parameter `class HasOwner(TypedDict): owner: ReadOnly[str | None]` accepts a dict whose `owner` is a plain `str`. Without ReadOnly it would be refused, as the function could write None into it.",
          "So for parameters the same advice holds as with `Sequence`: a TypedDict that a function only reads should have ReadOnly keys. A subclass may even narrow such a key: `kind: ReadOnly[str]` in the base, `kind: Literal[\"card\"]` below it. For keys that can be written this is not allowed. If a library passes you a dict, for example a cached one, ReadOnly in the return type also says: please make a copy before you change something."],
      c: ["key","ReadOnly: nobody writes, therefore the value may be more special. The same rule as with Sequence."], on: ["shape"], o: {"mem":{"l":"ReadOnly","c":["owner: str in the data","parameter wants ReadOnly[str or None]","accepted"],"hl":[2]}},
      f: [["shape","mem","good","parameter wants ReadOnly[str or None]"]], note: "class User(TypedDict): id: ReadOnly[int]; name: str", m: ["owner: str in the data","parameter wants ReadOnly[str or None]","accepted"] },
    { tag: "PROBLEM", n: "No dict[str, Any]", h: "Why is my TypedDict refused by a function for dicts?", 
      p: ["`def log(data: dict[str, Any])` refuses a `User`: “expected \"dict[str, Any]\"”. How can that be, it is a dict? Think of what `log` may do with a `dict[str, Any]`: `data.clear()`, `del data[\"name\"]`, `data[\"id\"] = \"x\"`. After any of these it is no valid User any more. So the checker is right. If `log` only reads, `Mapping[str, object]` is the correct parameter, and there a User is accepted.",
          "The other direction is refused as well: a `dict[str, Any]` is no User, since nobody knows whether the keys are there. For data that comes from `json.loads` you therefore need a check, or a `cast` as an honest “I trust the source”. For the same reason loops are dull: `for key in user:` gives a plain str, and `user[key]` is then an error. With `.items()` you get values of the type object. A TypedDict is made for known keys, not for loops."],
      c: ["warn","`Mapping[str, object]` takes a TypedDict, `dict[str, Any]` does not, since it could be changed."], bad: ["checker"], o: {"mem":{"l":"No dict[str, Any]","c":["log(user)","dict[str, Any] could delete keys","refused; Mapping[str, object] is fine"],"hl":[2]}},
      f: [["checker","mem","bad","dict[str, Any] could delete keys"]], note: "def log(data: Mapping[str, object]) -> None: ...", m: ["log(user)","dict[str, Any] could delete keys","refused; Mapping[str, object] is fine"] },
    { tag: "CONCEPT", n: "Copies and merging", h: "How do I change a dict and keep its type?", 
      p: ["Often you want a new dict with one changed value and not a changed old one. `new: User = {**user, \"name\": \"Anna\"}` does this, and the checker looks at both halves: the keys of `user` are known, and `\"nmae\"` in the second half would be an error. With a description of the changes, `class Patch(TypedDict, total=False)`, even `{**user, **patch}` is checked. The operator `user | {\"name\": \"Anna\"}` gives a User as well, and `user.copy()` keeps the type.",
          "`dict(user)` looks similar but gives a different result for the checker: a plain `dict[str, object]`. The form is lost, and afterwards you would need a check to get it back. At run time all these ways do the same. Remember that they all copy only the outermost level. A list behind `tags` belongs to both dicts afterwards, and `new[\"tags\"].append(\"vip\")` changes the old one too. For that you write `{**user, \"tags\": [*user[\"tags\"], \"vip\"]}`."],
      c: ["key","`{**user, \"name\": \"Anna\"}` and `user.copy()` keep the type, `dict(user)` loses it."], on: ["data"], o: {"mem":{"l":"Copies and merging","c":["{**user, **patch}","both sides are TypedDicts","a new User, and slips in keys are found"],"hl":[2]}},
      f: [["data","mem","good","both sides are TypedDicts"]], note: "new: User = {**user, \"name\": \"Anna\"}", m: ["{**user, **patch}","both sides are TypedDicts","a new User, and slips in keys are found"] },
    { tag: "THEORY", n: "Open by default", h: "Which keys could be in there without my knowledge?", 
      p: ["A User has `id` and `name`. The checker refuses `{\"id\": 7, \"name\": \"Ann\", \"level\": 3}` as a literal, as this is probably a slip. But an `Admin(User)` with the key `level` is accepted as a User. So whoever has a User must reckon with additional keys. This is called structural subtyping: what counts is that all demanded keys are there, not that no others are. It is practical and has a price.",
          "Because of it, `user.items()` cannot say that all values are int or str. In an `Admin` there may be a list. That is why the values have the type object. A second consequence concerns unions: after `if \"level\" in x:` the checker cannot be sure that `x` is no plain User, since a User with an additional `level` is possible. So unions of TypedDicts are better told apart by a Literal label, as in the lesson about narrowing."],
      c: ["key","A TypedDict promises that its keys exist, not that there are no others."], on: ["shape"], o: {"mem":{"l":"Open by default","c":["x: User","could be an Admin with the key level","items() gives values of type object"],"hl":[2]}},
      f: [["shape","mem","good","could be an Admin with the key level"]], note: "def show(user: User) -> None: ...   # accepts an Admin too", m: ["x: User","could be an Admin with the key level","items() gives values of type object"] },
    { tag: "VERSION", n: "closed and extra_items", h: "How do I say “these keys and no others”?", v: "Python 3.15", 
      p: ["Python 3.15 closes the gap (PEP 728). `class Point(TypedDict, closed=True)` promises that there are no further keys. Now `items()` has precise values, `in` tells unions apart, and a closed TypedDict with only int values is accepted as `Mapping[str, int]`. The second form is `class Headers(TypedDict, extra_items=str)`: some known keys, and all others are allowed as well, but only with str as value. This describes many real JSON formats.",
          "Both together are not possible, that is a TypeError. As ever it is a matter for the checker: `Point(x=1, y=2, z=3)` gives a dict with three keys at run time too. Libraries can read the setting, in `__closed__` and `__extra_items__`. For older versions `typing_extensions.TypedDict` has both words. Look whether your checker already understands them. If not, you write them for nothing, but they do no harm."],
      c: ["key","`closed=True`: no other keys. `extra_items=str`: others are allowed, but only with this type."], on: ["shape"], o: {"mem":{"l":"closed and extra_items","c":["class Point(TypedDict, closed=True)","x and y as int","also fits Mapping[str, int]"],"hl":[2]}},
      f: [["shape","mem","good","x and y as int"]], note: "class Headers(TypedDict, extra_items=str): host: str", m: ["class Point(TypedDict, closed=True)","x and y as int","also fits Mapping[str, int]"] },
    { tag: "CASE", n: "Checking at run time", h: "How do I make sure that the JSON fits?", 
      p: ["`user: User = json.loads(body)` checks nothing, as you know. But the class knows its form, and you can ask for it. `User.__required_keys__` and `User.__optional_keys__` are frozensets with the names, and `get_type_hints(User)` gives you the types without the words Required and ReadOnly. With these two a small function can find missing, additional and wrong keys. For simple types it takes ten lines, as the second program shows.",
          "For nested structures, lists and unions this quickly becomes work of its own. Pydantic does it with one line: `TypeAdapter(User).validate_python(data)` checks a TypedDict and gives back a dict, and `with_config` changes the strictness. Such an adapter is made once per module, since building it is expensive. Whatever you use, the place is the same: exactly at the border, before the first function that relies on the type."],
      c: ["key","The class knows its keys: `__required_keys__`, `__optional_keys__`, `get_type_hints`."], on: ["border"], o: {"mem":{"l":"Checking at run time","c":["{\"id\": \"7\"} from the network","required: id, name; id: int","two errors: name is missing, id is no int"],"hl":[2]}},
      f: [["border","mem","good","required: id, name; id: int"]], note: "TypeAdapter(User).validate_python(json.loads(body))", m: ["{\"id\": \"7\"} from the network","required: id, name; id: int","two errors: name is missing, id is no int"] },
    { tag: "INTERVIEW", n: "“Dict, TypedDict, dataclass?”", h: "How do you answer the question of choice?", 
      p: ["Answer with the way of the data. “It comes in as JSON, there I check it with Pydantic. Inside I work with dataclasses, since they have methods and defaults. Where a library wants a dict, I describe it as a TypedDict. A plain dict I take if the keys are data themselves, for example a word count.” The last sentence is the most important. `dict[str, int]` is right if all values mean the same. If `d[\"name\"]` stands in the code with a fixed text, it is a record and deserves a type.",
          "Then usually comes: “What does a TypedDict cost at run time?” Nothing, but it also checks nothing. “What is NotRequired against Optional?” Key against value, with PATCH as an example. “How do you type **kwargs?” `Unpack` with a TypedDict. If you add that a User is not accepted as `dict[str, Any]` because it could be changed there, then the interviewer knows that you have really used it."],
      c: ["key","Keys that are fixed texts in the code: a record. Keys that are data: a dict."], on: ["data"], o: {"mem":{"l":"“Dict, TypedDict, dataclass?”","c":["counts[\"lamp\"] += 1","the key is data","dict[str, int], no TypedDict"],"hl":[2]}},
      f: [["data","mem","good","the key is data"]], note: "class Patch(TypedDict, total=False): name: str; mail: str | None", m: ["counts[\"lamp\"] += 1","the key is data","dict[str, int], no TypedDict"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Give a dict with fixed keys a TypedDict. Mark what may be missing with `NotRequired` and do not confuse this with None. Describe options that you pass through with `Unpack`. Take `ReadOnly` for keys that nobody should change, and in parameters that only read. For functions that take any such dict, `Mapping[str, object]` is the right type, not `dict[str, Any]`.",
          "Remember the limits as well. At run time it is a normal dict: nothing is checked, nothing protected, and `isinstance` does not work. There may be more keys than you know, unless the class is closed, and that is new in 3.15. As soon as the data gets behaviour, change to a dataclass. The next lesson shows how libraries read all these annotations at run time and what changed there in Python 3.14."],
      c: ["key","TypedDict: the description of a dict. It costs nothing and protects nothing at run time."], on: ["shape"], o: {"mem":{"l":"The rules","c":["a dict with fixed keys","TypedDict, NotRequired, ReadOnly","the checker knows every key"],"hl":[2]}},
      f: [["shape","mem","good","TypedDict, NotRequired, ReadOnly"]], note: "class Options(TypedDict, total=False): timeout: float; retries: int", m: ["a dict with fixed keys","TypedDict, NotRequired, ReadOnly","the checker knows every key"],
      table: [["You want","You write"],["the key may be missing","`NotRequired[str]` or `total=False`"],["one key required among optional ones","`Required[str]`"],["keywords of a function","`**options: Unpack[Options]` (3.12)"],["a key that nobody changes","`ReadOnly[int]` (3.13)"],["no other keys","`closed=True` (3.15)"]] },
  ],
  code: { title: 'PYTHON', name: "options.py", src: `from typing import NotRequired, ReadOnly, Required, TypedDict, Unpack

class Options(TypedDict, total=False):
    timeout: float
    retries: int
    headers: dict[str, str]

def request(method: str, url: str, **options: Unpack[Options]) -> str:
    timeout = options.get("timeout", 5.0)              # a default is the task of the function
    return f"{method} {url} timeout={timeout} retries={options.get('retries', 0)}"

def get(url: str, **options: Unpack[Options]) -> str:  # one description for all
    return request("GET", url, **options)

print(get("/users", retries=2))

class User(TypedDict):
    id: ReadOnly[int]
    name: str
    mail: NotRequired[str | None]

class Search(TypedDict, total=False):
    text: Required[str]
    page: int

def patch(user: User, change: dict) -> User:
    return {**user, **change}                          # missing: stays; None: is deleted

ann = User(id=7, name="Ann", mail="ann@example.org")
print(patch(ann, {"name": "Anna"}))
print(patch(ann, {"mail": None}))
print(type(ann) is dict, ann == {"id": 7, "name": "Ann", "mail": "ann@example.org"})
for cls in (User, Search):
    print(cls.__name__, sorted(cls.__required_keys__), sorted(cls.__optional_keys__))
print(User.__readonly_keys__)
ann["id"] = 8                                          # the checker objects, Python does not
print(ann["id"], User(nonsense=1))`, out: `GET /users timeout=5.0 retries=2
{'id': 7, 'name': 'Anna', 'mail': 'ann@example.org'}
{'id': 7, 'name': 'Ann', 'mail': None}
True True
User ['id', 'name'] ['mail']
Search ['text'] ['page']
frozenset({'id'})
8 {'nonsense': 1}
` },
  codes: [{ title: 'PYTHON', name: "check.py", src: `import json
from types import UnionType
from typing import NotRequired, TypedDict, get_origin, get_type_hints

class User(TypedDict):
    id: int
    name: str
    mail: NotRequired[str | None]
    tags: NotRequired[list[str]]

def problems(cls, data: object) -> list[str]:
    if not isinstance(data, dict):
        return [f"no object: {type(data).__name__}"]
    found = [f"{k} is missing" for k in sorted(cls.__required_keys__ - data.keys())]
    hints = get_type_hints(cls)                        # without NotRequired and ReadOnly
    for key, value in data.items():
        if key not in hints:
            found.append(f"{key} is unknown")
            continue
        tp = hints[key]
        plain = tp if isinstance(tp, UnionType) else get_origin(tp) or tp
        if not isinstance(value, plain):
            found.append(f"{key} is a {type(value).__name__}")
    return found

for body in ('{"id": 7, "name": "Ann", "mail": null}',
             '{"id": "7", "nmae": "Ann", "tags": "a,b"}',
             '[1, 2]'):
    print(problems(User, json.loads(body)) or "fine")

try:
    isinstance({}, User)
except TypeError as e:
    print("TypeError:", e)
print({k: getattr(t, "__name__", str(t)) for k, t in get_type_hints(User).items()})`, out: `fine
['name is missing', 'id is a str', 'nmae is unknown', 'tags is a str']
['no object: list']
TypeError: TypedDict does not support instance and class checks
{'id': 'int', 'name': 'str', 'mail': 'Union', 'tags': 'list'}
` }],
  quiz: [["What is the difference between `NotRequired[str]` and `str | None`?",["None","The key may be missing, against: the value may be None","NotRequired works only at run time"],1,"In a PATCH request the first means “do not change”, null means “delete”."],["Why does `def log(data: dict[str, Any])` refuse a TypedDict?",["log could delete keys or write wrong values","A TypedDict is no dict at run time","Any is not allowed there"],0,"If it only reads, take `Mapping[str, object]`."],["What happens at run time with `User(nonsense=1)`?",["TypeError","KeyError","You get the dict {\"nonsense\": 1}"],2,"The class checks nothing. It is a description for the checker."]],
  cheat: ["`class User(TypedDict): id: int; mail: NotRequired[str]` · at run time a plain dict.","`total=False` + `Required[…]`: turned round, only for this class body.","`NotRequired`: key may be missing · `| None`: value may be None.","`def f(**kw: Unpack[Options])` (3.12): typed keyword arguments.","`ReadOnly[int]` (3.13): no writing for the checker, and more special values fit.","Reading any TypedDict: `Mapping[str, object]`, not `dict[str, Any]`.","Further keys are possible, unless `closed=True` or `extra_items=str` (3.15).","Run time: `__required_keys__`, `get_type_hints`, Pydantic’s `TypeAdapter`."],
}),
/* == end typeddict-advanced == */
/* == annotations-runtime == */
'annotations-runtime': lesson({
  min: 30,
  learn: ["Explain when annotations are calculated in Python 3.14, and why","Read annotations in three formats with `annotationlib`","Know why `from __future__ import annotations` causes trouble for some libraries","Attach own information to a type with `Annotated`","Describe how Pydantic, FastAPI and dataclasses read annotations","Build a small validator from annotations"],
  met: ["Input", "Operation", "Result"],
  boxes: [["src","Source code","code","def pay(amount: Money)"],["ann","__annotate__","gear","a hidden function"],["lib","annotationlib","tool","three formats"],["user","Library","server","Pydantic, FastAPI"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Types that do something", h: "Who reads annotations while the program runs?", 
      p: ["Python itself ignores annotations. `def pay(amount: int)` accepts a string without a word. And yet in FastAPI the line `def pay(amount: int)` turns the text \"5\" from the URL into the number 5, and answers with an error if somebody sends \"abc\". Nobody wrote code for that. The framework has read the annotation, while the program runs, and has built a check from it. Pydantic, dataclasses, Typer and many test tools do the same.",
          "This works because Python stores annotations: every function, class and module has them in `__annotations__`. The interesting question is when they are calculated. This has changed twice. Until 3.13 it happened at the definition, with a future import they became strings, and since 3.14 they wait until somebody asks. Whoever writes a framework, or looks for an error in one, has to know all three. In this lesson we build a small validator with them."],
      c: ["key","Python stores annotations and does not use them. Libraries do."], on: ["user"], o: {"mem":{"l":"Types that do something","c":["def pay(amount: int)","FastAPI reads __annotations__","\"5\" becomes 5, \"abc\" becomes an error"],"hl":[2]}},
      f: [["user","mem","good","FastAPI reads __annotations__"]], note: "pay.__annotations__   # {'amount': <class 'int'>}", m: ["def pay(amount: int)","FastAPI reads __annotations__","\"5\" becomes 5, \"abc\" becomes an error"] },
    { tag: "PROBLEM", n: "The name that comes later", h: "Why did old code need quotes?", 
      p: ["`class Node:` with `left: Node | None`. In Python 3.13 this raises a NameError. The annotation was calculated while the class body ran, and the name Node exists only when the body is finished. The same happens with two classes that refer to each other and with imports only for types under `if TYPE_CHECKING:`. The remedy was quotes: `left: \"Node | None\"`. For the checker this is the same, for Python it is only a string.",
          "There was a second cost. Large programs have tens of thousands of annotations, and each one was calculated on import, `dict[str, list[tuple[int, str]]]` too, although hardly anybody ever read them. That took time and memory. So the annotations had two problems with one cause: they were calculated too early. The idea of calculating them later is obvious. The argument over how to do it took from 2017 to 2025."],
      c: ["key","Until 3.13 annotations were calculated at the definition. That was too early for names that come later."], bad: ["src"], o: {"mem":{"l":"The name that comes later","c":["class Node: left: Node or None","Node does not exist yet","NameError in 3.13, fine in 3.14"],"hl":[2]}},
      f: [["src","mem","bad","Node does not exist yet"]], note: "left: \"Node | None\"   # the old remedy", m: ["class Node: left: Node or None","Node does not exist yet","NameError in 3.13, fine in 3.14"] },
    { tag: "THEORY", n: "The first try: strings", h: "What does the future import do?", 
      p: ["`from __future__ import annotations` (PEP 563, Python 3.7) turns each annotation of the file into its source text. `amount: Money` is stored as `'Money'`. Nothing is calculated, so there are no NameErrors and no cost. For programs that only use a checker, this is ideal, and many files have the line at the top to this day. It was meant to become the default. It never did.",
          "The reason is the libraries. They get a string and need the type. `typing.get_type_hints` runs the text again, in the global names of the module. If a class was defined inside a function, or the name was imported only for the checker, this fails with a NameError. FastAPI and Pydantic have suffered from it for years. With 3.14 the import still works as before, but it is deprecated: it is to be removed some time after Python 3.13 reaches its end in 2029."],
      c: ["warn","With the future import libraries get strings. Local classes can no longer be found from them."], on: ["src"], o: {"mem":{"l":"The first try: strings","c":["amount: Money","future import","the string 'Money', and get_type_hints must guess"],"hl":[2]}},
      f: [["src","mem","good","future import"]], note: "from __future__ import annotations   # deprecated since 3.14", m: ["amount: Money","future import","the string 'Money', and get_type_hints must guess"] },
    { tag: "THEORY", n: "The solution: later", h: "What does Python 3.14 store instead?", v: "Python 3.14", 
      p: ["Since 3.14 the compiler packs all annotations of a function or class into a small hidden function, `__annotate__`. The definition only stores this function. When somebody reads `__annotations__`, it runs, and the result is kept for the next time. This is PEP 649 and 749. By that time all classes of the module exist, so `left: Node | None` works without quotes. And what nobody reads costs nearly nothing.",
          "Since it is a real function, it sees the names of its surroundings, local classes included. That is the great advantage over the strings. Look at the demonstration in the first program: `def f(a: print(\"now\"))` prints nothing at the definition, prints once at the first reading and nothing at the second. An error comes late as well: a slip in an annotation shows only when a library reads it. That is why a checker in CI is even more important than before."],
      c: ["key","The annotations are a function that runs when they are first read. Then the result is kept."], on: ["ann"], o: {"mem":{"l":"The solution: later","c":["def f(a: print(\"now\"))","define, read, read","nothing, now, nothing"],"hl":[2]}},
      f: [["ann","mem","good","define, read, read"]], note: "f.__annotate__   # <function f.__annotate__>", m: ["def f(a: print(\"now\"))","define, read, read","nothing, now, nothing"],
      table: [["Python","Annotations are"],["up to 3.13","calculated at the definition"],["with the future import","strings"],["from 3.14","calculated at the first reading"]] },
    { tag: "CONCEPT", n: "Three formats", h: "How do I read annotations that cannot be calculated?", v: "Python 3.14", 
      p: ["Suppose `User` was imported only under `TYPE_CHECKING`. Then `f.__annotations__` raises a NameError. The new module `annotationlib` lets you choose. `get_annotations(f, format=Format.VALUE)` is the normal way with real objects. `Format.FORWARDREF` gives real objects where possible and a `ForwardRef` for unknown names. `Format.STRING` gives the source text, for documentation for example. So nobody fails any more because of one missing name.",
          "A `ForwardRef` is a promissory note: it remembers the name and where it was looked up. Later, when the name exists, `ref.evaluate()` gives you the type. That is how Pydantic handles models that refer to a class defined further down. It leaves the model unfinished and completes it later. The strings are made without calculating: Python runs `__annotate__` with stand-ins that note down which operations are applied to them. Spaces and quotes may therefore differ from your source."],
      c: ["key","VALUE: real or NameError. FORWARDREF: real, with place holders. STRING: text."], on: ["lib"], o: {"mem":{"l":"Three formats","c":["x: list[Missing]","Format.FORWARDREF","list[ForwardRef('Missing')]"],"hl":[2]}},
      f: [["lib","mem","good","Format.FORWARDREF"]], note: "annotationlib.get_annotations(cls, format=Format.FORWARDREF)", m: ["x: list[Missing]","Format.FORWARDREF","list[ForwardRef('Missing')]"] },
    { tag: "CONCEPT", n: "get_type_hints or get_annotations?", h: "Which function should I use?", 
      p: ["`annotationlib.get_annotations(cls)` gives exactly what stands in this one class, unchanged. `typing.get_type_hints(cls)` does more: it goes through the base classes as well, resolves strings, and removes `Annotated`, `Required` and `ReadOnly`, unless you pass `include_extras=True`. For a validator of classes you usually want the second one, since inherited fields count too. For functions both are nearly the same.",
          "Never read `cls.__dict__[\"__annotations__\"]`. That was a well-known trick in old code, to get at the annotations without those of the base class. In 3.14 the entry is not there any more. `cls.__annotations__` itself is right: since 3.10 it belongs to the class itself and does not return that of a base. For libraries that have to support older versions, `typing_extensions.get_annotations` offers the same function with the formats."],
      c: ["key","`get_annotations`: this object, as written. `get_type_hints`: with base classes, resolved, cleaned."], on: ["lib"], o: {"mem":{"l":"get_type_hints or get_annotations?","c":["class C(B): y: str","get_type_hints(C)","x from B and y"],"hl":[2]}},
      f: [["lib","mem","good","get_type_hints(C)"]], note: "get_type_hints(C, include_extras=True)   # Annotated stays", m: ["class C(B): y: str","get_type_hints(C)","x from B and y"] },
    { tag: "CONCEPT", n: "Annotated", h: "How do I tell a library more than the type?", v: "Python 3.9", 
      p: ["A type says “int”, but not “greater than 0”. `Annotated[int, Gt(0)]` attaches any objects to a type. For the checker it remains an int, it ignores the rest. For run time the rest is kept: `hint.__metadata__` is the tuple `(Gt(0),)`, and `hint.__origin__` is `int`. What the objects mean is decided by whoever reads them. So several libraries can use the same annotation, and each picks out what it knows.",
          "You meet this everywhere. FastAPI: `user: Annotated[User, Depends(current_user)]`. Pydantic: `Annotated[int, Field(gt=0)]`. SQLAlchemy uses it for columns, Typer for options. The advantage over the older way, `user: User = Depends(…)`, is that the default value is free again and a direct call in a test does not get a strange object. With an alias it stays short: `type PositiveInt = Annotated[int, Gt(0)]`, or as a plain assignment if a library does not yet understand the statement."],
      c: ["key","`Annotated[T, x]`: for the checker T, for libraries T and x."], on: ["src"], o: {"mem":{"l":"Annotated","c":["Annotated[int, Gt(0)]","hint.__metadata__","(Gt(0),)"],"hl":[2]}},
      f: [["src","mem","good","hint.__metadata__"]], note: "Quantity = Annotated[int, Gt(0)]", m: ["Annotated[int, Gt(0)]","hint.__metadata__","(Gt(0),)"] },
    { tag: "SOLUTION", n: "Our own validator", h: "How does Pydantic work in twenty lines?", 
      p: ["Now all parts are there. Our decorator `validated` reads the hints of the function once, at decoration or at the first call. At every call it binds the arguments to the names, `inspect.signature(f).bind(…)`, and looks at the hint for each. If it is `Annotated`, it separates type and rules. Then it converts: if the value is not of this type, it tries `int(\"5\")`. Then it asks each rule, `rule.check(value)`. If something does not fit, it collects the message.",
          "The structure is the same in Pydantic. The differences are size and speed. Pydantic reads the annotations once, when the class is created, and builds a plan from them, the core schema. This plan is carried out by a core written in Rust, not by Python. So reading is expensive and happens once, and checking is cheap and happens often. That is why you should not create models or a `TypeAdapter` inside a function that is called for each request."],
      c: ["key","Read once, build a plan, check often. All validators work like this."], on: ["user"], o: {"mem":{"l":"Our own validator","c":["pay(amount=\"5\")","hint: Annotated[int, Gt(0)]","converted to 5, rule asked, passed on"],"hl":[2]}},
      f: [["user","mem","good","hint: Annotated[int, Gt(0)]"]], note: "@validated  def pay(amount: Annotated[int, Gt(0)], to: str): ...", m: ["pay(amount=\"5\")","hint: Annotated[int, Gt(0)]","converted to 5, rule asked, passed on"] },
    { tag: "CASE", n: "Dataclasses and friends", h: "What does @dataclass read?", 
      p: ["`@dataclass` wants to know which fields exist, in which order. For this it reads the annotations of the class, only the names. It does not calculate the types more than needed: since 3.14 it uses the format FORWARDREF, so a field with an unknown type does no harm. It only looks whether it is a `ClassVar` or an `InitVar`, as these are no fields. That is why `x = 5` without an annotation is no field but a class attribute, a favourite question in interviews.",
          "Others go further. `functools.singledispatch` reads the type of the first parameter with `@f.register`. FastAPI reads parameters, result type and `Annotated`. pytest, by contrast, looks only at the names of the parameters. When you decorate such a function, use `functools.wraps`. It copies `__annotate__` too, or the framework sees a function `(*args, **kwargs)` without any information, and your endpoint suddenly expects query parameters called args and kwargs."],
      c: ["warn","A decorator without `functools.wraps` hides the annotations from the framework."], on: ["user"], o: {"mem":{"l":"Dataclasses and friends","c":["x: int = 0 and y = 0","@dataclass reads the annotations","x is a field, y is not"],"hl":[2]}},
      f: [["user","mem","good","@dataclass reads the annotations"]], note: "dataclasses.fields(User)[0].type", m: ["x: int = 0 and y = 0","@dataclass reads the annotations","x is a field, y is not"] },
    { tag: "PROBLEM", n: "Import only for the checker", h: "Why does my endpoint fail with a NameError?", 
      p: ["`if TYPE_CHECKING: from models import User` avoids circular imports and saves time. In functions that only the checker reads, this is good. Then somebody puts it into a file with FastAPI endpoints or Pydantic models. Now the framework reads the annotation, and at run time the name does not exist: NameError, or a message like “not fully defined”. Ruff has rules that suggest exactly this move of imports, TC001 to TC003, and can cause it.",
          "The rule is simple. Who reads the annotation? If only the checker, the import may be hidden. If a library reads it, it must be a real import. Ruff can be told about it with `runtime-evaluated-base-classes` and `runtime-evaluated-decorators`. In 3.14 the same error comes only when something reads the annotation, so perhaps not at the start but at the first request. A test that builds the application once and opens `/openapi.json` finds it at once."],
      c: ["warn","What a framework reads at run time must really be imported."], bad: ["lib"], o: {"mem":{"l":"Import only for the checker","c":["if TYPE_CHECKING: from models import User","FastAPI reads user: User","NameError"],"hl":[2]}},
      f: [["lib","mem","bad","FastAPI reads user: User"]], note: "[tool.ruff.lint.flake8-type-checking]  runtime-evaluated-base-classes = [\"pydantic.BaseModel\"]", m: ["if TYPE_CHECKING: from models import User","FastAPI reads user: User","NameError"] },
    { tag: "VERSION", n: "Upgrading to 3.14", h: "What can break?", v: "Python 3.14", 
      p: ["Most programs notice nothing. Three groups should look. First: whoever reads `cls.__dict__[\"__annotations__\"]`, often metaclasses. In a metaclass the namespace no longer holds the annotations but the function `__annotate__`, and `annotationlib.get_annotate_from_class_namespace(ns)` finds it. Second: annotations with side effects, or those that rely on being calculated at once. Third: old versions of Pydantic, SQLAlchemy or attrs, which do not know the new way. Update these first.",
          "And the future import? If your code has to run on 3.13 too, you may leave it. As soon as 3.14 is the oldest version, remove it: without it the libraries get real objects, local classes included. Ruff’s rule UP037 also removes the quotes, which are no longer necessary. Do it in a commit of its own and run the tests afterwards, since some code may have relied on getting strings."],
      c: ["key","Update libraries first, then the version, and remove the future import when 3.13 is gone."], on: ["ann"], o: {"mem":{"l":"Upgrading to 3.14","c":["ns[\"__annotations__\"] in a metaclass","3.14 stores __annotate__ there","KeyError"],"hl":[2]}},
      f: [["ann","mem","good","3.14 stores __annotate__ there"]], note: "annotationlib.get_annotate_from_class_namespace(ns)", m: ["ns[\"__annotations__\"] in a metaclass","3.14 stores __annotate__ there","KeyError"] },
    { tag: "INTERVIEW", n: "“How does FastAPI know that this is an int?”", h: "How do you explain the magic?", 
      p: ["The answer in four steps: “The decorator gets the function. It reads the signature and the type hints. For each parameter it decides where the value comes from, path, query, body or `Depends`, and builds a validator from the type with Pydantic. At each request it runs these and calls my function with finished values.” So nothing is magic, all are normal functions of the standard library, `inspect.signature` and `get_type_hints`. You could build it in an afternoon, and you did so in this lesson.",
          "Then the version question: “What changed in 3.14?” Annotations are calculated lazily, in a function `__annotate__`. Forward references work without quotes, imports get quicker, and with `annotationlib` tools choose between value, place holder and text. Mention why the strings of PEP 563 did not become the default: they lose the surroundings. With this you show that you know the problem and not only the news."],
      c: ["key","Read signature and hints, build validators once, run them at each request."], on: ["user"], o: {"mem":{"l":"“How does FastAPI know that this is an int?”","c":["def pay(amount: int)","inspect.signature + get_type_hints","a validator for each parameter"],"hl":[2]}},
      f: [["user","mem","good","inspect.signature + get_type_hints"]], note: "inspect.signature(pay).parameters[\"amount\"].annotation", m: ["def pay(amount: int)","inspect.signature + get_type_hints","a validator for each parameter"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Annotations have two readers. The checker reads the source, libraries read them at run time. Since 3.14 Python calculates them at the first reading, by a hidden function. So you may use names that come later, quotes are superfluous, and unused annotations cost nearly nothing. In return errors show later, and imports that a framework needs have to be real ones.",
          "If you read annotations yourself, use the official ways: `get_type_hints` for classes with inheritance, `annotationlib.get_annotations` with a format for everything that may contain unknown names. Put additional information into `Annotated`. And separate reading from using: build a plan once, use it a thousand times. The last lesson of this module is about the other reader, the checker, and how to introduce it into an old project."],
      c: ["key","Two readers: the checker before the start, libraries at run time. Know which of them reads your line."], on: ["lib"], o: {"mem":{"l":"The rules","c":["a library needs the types","get_type_hints(f, include_extras=True)","real types plus the metadata"],"hl":[2]}},
      f: [["lib","mem","good","get_type_hints(f, include_extras=True)"]], note: "get_annotations(obj, format=Format.VALUE or FORWARDREF or STRING)", m: ["a library needs the types","get_type_hints(f, include_extras=True)","real types plus the metadata"],
      table: [["You want","You take"],["the types of a class with its bases","`typing.get_type_hints`"],["no NameError with unknown names","`Format.FORWARDREF`"],["text for documentation","`Format.STRING`"],["rules attached to a type","`Annotated[int, Gt(0)]`"],["an import only for the checker","`if TYPE_CHECKING:`, if no library reads it"]] },
  ],
  code: { title: 'PYTHON', name: "lazy.py", py: "3.14", src: `from annotationlib import Format, get_annotations
from typing import get_type_hints

class Node:
    value: int
    left: Node | None                       # no quotes: calculated later

print(Node.__annotations__["left"])

def f(a: print("calculated")): ...
print("defined")
f.__annotations__, f.__annotations__        # only the first reading runs it

class Order:
    id: int
    customer: Customer                      # does not exist yet
    items: list[Item]

try:
    Order.__annotations__
except NameError as e:
    print("NameError:", e)
print(get_annotations(Order, format=Format.STRING))
hints = get_annotations(Order, format=Format.FORWARDREF)
print(hints["id"], hints["customer"].__forward_arg__)

class Customer: ...
class Item: ...

print(hints["customer"].evaluate() is Customer, Order.__annotations__["items"].__args__ == (Item,))

class Vip(Order):
    level: int

print(list(get_annotations(Vip)), list(get_type_hints(Vip)))   # own ones / with the base class`, out: `__main__.Node | None
defined
calculated
NameError: name 'Customer' is not defined
{'id': 'int', 'customer': 'Customer', 'items': 'list[Item]'}
<class 'int'> Customer
True True
['level'] ['id', 'customer', 'items', 'level']
` },
  codes: [{ title: 'PYTHON', name: "validated.py", src: `import functools
import inspect
from dataclasses import dataclass
from typing import Annotated, get_type_hints

@dataclass(frozen=True)
class Gt:
    limit: float
    def check(self, value):
        return None if value > self.limit else f"must be greater than {self.limit}"

@dataclass(frozen=True)
class MaxLen:
    size: int
    def check(self, value):
        return None if len(value) <= self.size else f"longer than {self.size}"

def validated(f):
    sig, plan = inspect.signature(f), {}
    for name, hint in get_type_hints(f, include_extras=True).items():     # read once
        plan[name] = (getattr(hint, "__origin__", hint), getattr(hint, "__metadata__", ()))

    @functools.wraps(f)
    def wrapper(*args, **kwargs):                                         # use often
        bound, errors = sig.bind(*args, **kwargs), []
        for name, value in bound.arguments.items():
            tp, rules = plan.get(name, (object, ()))
            try:
                value = value if isinstance(value, tp) else tp(value)
            except (TypeError, ValueError):
                errors.append(f"{name}: no {tp.__name__}: {value!r}")
                continue
            errors += [f"{name}: {m}" for r in rules if (m := r.check(value))]
            bound.arguments[name] = value
        if errors:
            raise ValueError("; ".join(errors))
        return f(*bound.args, **bound.kwargs)
    return wrapper

@validated
def pay(amount: Annotated[int, Gt(0)], to: Annotated[str, MaxLen(5)], note: str = "") -> str:
    return f"{amount} to {to}"

print(pay("5", "Ann"), "|", pay(amount=7, to="Bob"))                      # "5" becomes 5
for args in (("abc", "Ann"), (0, "Annabella")):
    try:
        pay(*args)
    except ValueError as e:
        print("ValueError:", e)
print(get_type_hints(pay)["amount"], get_type_hints(pay, include_extras=True)["to"].__metadata__)`, out: `5 to Ann | 7 to Bob
ValueError: amount: no int: 'abc'
ValueError: amount: must be greater than 0; to: longer than 5
<class 'int'> (MaxLen(size=5),)
` }],
  quiz: [["When does Python 3.14 calculate the annotation in `def f(a: Money)`?",["At the definition","When `__annotations__` is read for the first time","At every call"],1,"The compiler puts it into `__annotate__`. The result is then kept."],["`Annotated[int, Gt(0)]`: what does the type checker see?",["An error, unless it knows Gt","int","Any"],1,"The rest is for libraries that read it at run time."],["A name was imported under `if TYPE_CHECKING:`. Where is that dangerous?",["In a FastAPI endpoint or a Pydantic model","In a function that only the checker reads","Nowhere"],0,"The framework reads the annotation at run time, and there the name is missing."]],
  cheat: ["Python stores annotations and does not use them. Libraries read them.","Up to 3.13: calculated at the definition · 3.14: at the first reading (`__annotate__`).","`from __future__ import annotations`: strings; deprecated since 3.14.","`annotationlib.get_annotations(x, format=Format.VALUE | FORWARDREF | STRING)`.","`typing.get_type_hints(cls, include_extras=True)`: with base classes, `Annotated` stays.","`Annotated[int, Gt(0)]`: `__origin__` is int, `__metadata__` the rest.","Imports under `TYPE_CHECKING` only if no library reads the annotation.","Validator: read once, build a plan, check often."],
}),
/* == end annotations-runtime == */
/* == type-checkers == */
'type-checkers': lesson({
  min: 30,
  learn: ["Explain what mypy checks by default, and what it silently skips","Say what `--strict` switches on, and which parts matter most","Find the places where `Any` leaks into typed code","Handle libraries without types: stubs, `py.typed`, overrides","Compare mypy, Pyright, Pyrefly and ty for a real decision","Introduce types into an old project step by step, with a ratchet"],
  met: ["Input", "Operation", "Result"],
  boxes: [["code","Old project","code","80 modules, few types"],["tool","Checker","search","mypy, Pyright, Pyrefly, ty"],["any","Any","bolt","switches checks off"],["ci","CI","gate","nothing new gets in"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "“Success: no issues found”", h: "Can you trust the green line?", 
      p: ["A team has introduced mypy. CI runs it, and it says “Success: no issues found in 80 source files”. In the same week the program falls over with `TypeError: unsupported operand type(s) for +: 'int' and 'str'`. How can that be? The function with the error had no annotations. mypy does not look into such functions by default. So the green line did not say “no errors”, it said “no errors in the part that I looked at”.",
          "This lesson is about the tool behind the types. What does it check, what does it skip, and how do you notice the difference? Which checker should a team choose, now that there are four good ones? And above all: how do you bring types into an old project with 80 modules without stopping work for a month? The answer to the last question is a plan in small steps, and a gate that lets nothing new get worse."],
      c: ["key","A green checker is only as good as the part of the code that it looks at."], on: ["tool"], o: {"mem":{"l":"“Success: no issues found”","c":["def total(items): return 1 + \"a\"","mypy without options","no error, the function is skipped"],"hl":[2]}},
      f: [["tool","mem","good","mypy without options"]], note: "mypy src/   →   Success: no issues found in 80 source files", m: ["def total(items): return 1 + \"a\"","mypy without options","no error, the function is skipped"] },
    { tag: "THEORY", n: "Gradual typing", h: "Why does the checker skip things?", 
      p: ["Python’s types are gradual. You can annotate one function today and the next one next year, and typed and untyped code must work together. The bridge between them is `Any`. A function without annotations takes Any and returns Any, a library without types is Any. With Any everything is allowed in both directions: it fits every parameter, and every method exists on it. So the checker does not complain about your old code. That was intended, otherwise nobody would have started.",
          "The price is that an untyped part spreads into the typed ones. `x = total(items)` is Any, `y = x * 2` as well, and passing `y` to a typed function is fine too. So a mistake can wander through half of the program without an error message. This is the difference from `object`, which also accepts everything but allows nothing. When you look at the quality of types in a project, the question is therefore not “how many annotations?” but “where does Any come in?”."],
      c: ["key","`Any` is the bridge to untyped code. Over this bridge the checks disappear."], on: ["tool"], o: {"mem":{"l":"Gradual typing","c":["x = total(items)","total has no annotation","x is Any, and everything made from it too"],"hl":[2]}},
      f: [["tool","mem","good","total has no annotation"]], note: "x = total(items); x.anything().at.all   # no error", m: ["x = total(items)","total has no annotation","x is Any, and everything made from it too"] },
    { tag: "CONCEPT", n: "What strict switches on", h: "Which options are worth the trouble?", 
      p: ["`mypy --strict` is a bundle of about a dozen options. The most important one for the start is `check_untyped_defs`: it also looks into functions without annotations. It costs nothing but a few findings, and these are often real errors. The second is `disallow_untyped_defs`: every function needs annotations. The third group closes the leaks: `disallow_any_generics` reports a bare `list`, `warn_return_any` reports `return json.loads(…)` from a function with a precise result.",
          "Two more keep things tidy: `warn_unused_ignores` finds `# type: ignore` comments that are no longer necessary, and `strict_equality` finds comparisons such as `1 == \"a\"`, which can never be true. The bundle may grow with new versions, so fix the version of the checker in your lock file. Some useful checks are not in strict and must be named: `enable_error_code = [\"possibly-undefined\", \"ignore-without-code\"]`."],
      c: ["key","Begin with `check_untyped_defs`. The goal is `strict = true`, module by module."], on: ["tool"], o: {"mem":{"l":"What strict switches on","c":["return json.loads(text) in -> dict[str, int]","warn_return_any","“Returning Any from function declared to return …”"],"hl":[2]}},
      f: [["tool","mem","good","warn_return_any"]], note: "[tool.mypy]   strict = true   enable_error_code = [\"ignore-without-code\"]", m: ["return json.loads(text) in -> dict[str, int]","warn_return_any","“Returning Any from function declared to return …”"],
      table: [["Option","Finds"],["`check_untyped_defs`","errors in functions without annotations"],["`disallow_untyped_defs`","functions without annotations"],["`disallow_any_generics`","`list` instead of `list[int]`"],["`warn_return_any`","Any that leaves a typed function"],["`warn_unused_ignores`","ignores that are superfluous"]] },
    { tag: "PROBLEM", n: "Where Any comes in", h: "Which five places leak?", 
      p: ["Any does not only come from the word `Any`. First: functions without annotations. Second: bare containers, `items: list` is a `list[Any]`. Third: the standard library where it cannot know better, `json.loads`, `pickle.load`, `getattr`, `re.Match.group`. Fourth: libraries without type information, whose import is Any as a whole. Fifth: decorators with `Callable[..., Any]`. In all cases the code looks typed, and the checker keeps silent.",
          "You find them with tools instead of reading. mypy writes a table with `--any-exprs-report`: per module, how many expressions are Any. `--disallow-any-expr` reports each one, too strict for daily use but good for a look at a single important module. In the editor it is enough to hover over a variable. The cure is always at the source: annotate the function, parse the JSON into an object, install stubs. One repaired source often gives fifty expressions their types back."],
      c: ["warn","`items: list` looks typed and is `list[Any]`. A bare container is a leak."], bad: ["any"], o: {"mem":{"l":"Where Any comes in","c":["data = json.loads(text)","Any","data[\"pirce\"] * 2 passes every checker"],"hl":[2]}},
      f: [["any","mem","bad","Any"]], note: "mypy src --any-exprs-report report/", m: ["data = json.loads(text)","Any","data[\"pirce\"] * 2 passes every checker"] },
    { tag: "CONCEPT", n: "Libraries without types", h: "What does “missing library stubs or py.typed marker” mean?", 
      p: ["A checker does not trust a library blindly. If its folder contains the empty file `py.typed`, it says: my annotations are complete, please use them (PEP 561). If the file is missing, mypy reports `import-untyped` and takes everything as Any. Then there are three ways. First, look for stubs: packages such as `types-requests` contain only `.pyi` files, signatures without bodies. They come from the typeshed project, in which the types of the standard library are kept as well.",
          "Second, write a small stub yourself, `stubs/oldlib/__init__.pyi`, only with the functions that you use, and set `mypy_path = \"stubs\"`. `stubgen` produces a first version. Third, allow the gap on purpose, for this one module: `[[tool.mypy.overrides]] module = \"oldlib.*\"` with `ignore_missing_imports = true`. Never write that option globally. Then a slip in an import name, or a package that is missing in CI, silently becomes Any. And if you publish a library with types yourself, do not forget the `py.typed` file."],
      c: ["warn","`ignore_missing_imports` for the whole project hides real errors. Name the module."], on: ["code"], o: {"mem":{"l":"Libraries without types","c":["import oldlib","no py.typed, no stubs","the whole module is Any"],"hl":[2]}},
      f: [["code","mem","good","no py.typed, no stubs"]], note: "[[tool.mypy.overrides]]  module = \"oldlib.*\"  ignore_missing_imports = true", m: ["import oldlib","no py.typed, no stubs","the whole module is Any"] },
    { tag: "CONCEPT", n: "ignore, cast and their traces", h: "How do I silence an error decently?", 
      p: ["Sometimes you know better than the tool. `# type: ignore` at the end of a line silences everything on it, also an error that somebody adds next year. Better is `# type: ignore[arg-type]  # stub is wrong, see issue 512`: only this kind of error, with a reason. The code `ignore-without-code` demands the brackets. With `warn_unused_ignores` the comment is reported as soon as it is no longer needed. That way ignores do not pile up.",
          "Pyright understands `# type: ignore` too and has its own form, `# pyright: ignore[reportArgumentType]`, with other names for the rules. If a project uses two checkers, both comments stand on one line, one more reason for a single one. Compared with this a `cast` is quieter but reaches further, because it changes the type of the value for all following lines. Before either of them, try an `assert isinstance`: it convinces every checker and is even right at run time."],
      c: ["key","An ignore needs an error code and a reason. And a tool that reports it when it is superfluous."], on: ["code"], o: {"mem":{"l":"ignore, cast and their traces","c":["# type: ignore","hides every error on the line","with [arg-type] only this one"],"hl":[2]}},
      f: [["code","mem","good","hides every error on the line"]], note: "send(user)  # type: ignore[arg-type]  # stub is wrong, see issue 512", m: ["# type: ignore","hides every error on the line","with [arg-type] only this one"] },
    { tag: "TRADE-OFF", n: "mypy or Pyright?", h: "How do the two established ones differ?", 
      p: ["mypy is the oldest one, from 2012, written in Python and compiled with mypyc. It can be extended with plugins, for example for Django and SQLAlchemy, whose models cannot be described with types alone. It has a cache and a daemon, `dmypy`, for quick repetition. Version 2.0 from May 2026 can check in parallel, `-n 8`, still marked as experimental. It leaves unannotated functions out, unless you tell it otherwise, and takes their result as Any.",
          "Pyright comes from Microsoft, is written in TypeScript and is the engine behind Pylance in VS Code. It checks all functions, also those without annotations, and infers their result from the `return` statements. So it finds more in untyped code. It is faster, follows the typing standard closely and gets new features early, but it has no plugins, on principle. So for the same line the two may disagree, mostly where a type is inferred and not written. An annotation on the variable usually settles the dispute."],
      c: ["key","mypy: plugins, skips untyped functions. Pyright: checks everything, infers results, no plugins."], on: ["tool"], o: {"mem":{"l":"mypy or Pyright?","c":["def total(items): return 1","the result of the call","mypy: Any; Pyright: int"],"hl":[2]}},
      f: [["tool","mem","good","the result of the call"]], note: "x: list[int | None] = []   # an annotation ends most disagreements", m: ["def total(items): return 1","the result of the call","mypy: Any; Pyright: int"] },
    { tag: "VERSION", n: "The fast ones", h: "What do ty and Pyrefly change?", 
      p: ["In 2026 two checkers written in Rust reached version 1.0. Pyrefly from Meta did so in May. It replaces the older Pyre and checks Instagram’s code. ty from Astral, the makers of uv and Ruff, followed on 1 December. Both are at the same time a language server for the editor. They calculate only what a change touches, and use all cores. For large projects it is a matter of seconds instead of minutes. The makers speak of ten times faster and more, measured by themselves.",
          "For a decision speed is only one point. Look at three others. How well does the tool follow the standard? The typing project publishes a table with test results for all checkers. Does it understand your frameworks? Pydantic and Django need special knowledge, built in or as a plugin. And how much would the results differ from what you have now? A sensible way: the new tool in the editor first, where speed counts most, and the old one stays the judge in CI until both agree."],
      c: ["key","Pyrefly (Meta) and ty (Astral): Rust, very fast, 1.0 since 2026. Test them in the editor first."], on: ["tool"], o: {"mem":{"l":"The fast ones","c":["80 modules, one changed","incremental and parallel","an answer while you type"],"hl":[2]}},
      f: [["tool","mem","good","incremental and parallel"]], note: "uvx ty check      uvx pyrefly check", m: ["80 modules, one changed","incremental and parallel","an answer while you type"],
      table: [["Tool","Strength"],["mypy","plugins, longest experience"],["Pyright","exact, infers untyped code, VS Code"],["Pyrefly","speed on huge projects, Pydantic knowledge built in"],["ty","speed, fits with uv and Ruff, kind to half-typed code"]] },
    { tag: "SOLUTION", n: "Types for an old project", h: "Where do you begin with 80 modules?", 
      p: ["Not at the first file in the alphabet. First: let the checker run with gentle settings and fix what it reports, usually a few dozen findings. Put this into CI on the same day. From now on it can only get better. Second: switch on `check_untyped_defs` and repair the real errors. Third: annotate from the inside out. Begin with modules that everybody imports and that import little themselves: models, helper functions, the database layer. Each of them removes Any in all places of use.",
          "Fourth: declare finished modules strict, with an override per package, so they stay that way. New modules begin strict. Let tools do the dull work: Ruff adds `-> None`, `pyrefly infer` or an assistant proposes annotations, and a person reads them. Do not change behaviour in the same commit. If you find an error on the way, it gets a commit of its own. Otherwise nobody can say later whether the types or the repair broke something."],
      c: ["key","Into CI on day one with gentle rules. Then the modules that all others import. Then strict, package by package."], on: ["ci"], o: {"mem":{"l":"Types for an old project","c":["models.py annotated","40 modules import it","types appear in all 40"],"hl":[2]}},
      f: [["ci","mem","good","40 modules import it"]], note: "[[tool.mypy.overrides]]  module = \"shop.models.*\"  strict settings", m: ["models.py annotated","40 modules import it","types appear in all 40"] },
    { tag: "SOLUTION", n: "The ratchet", h: "How do you prevent new errors when 900 old ones exist?", 
      p: ["If you switch on a strict rule, 900 errors appear. Nobody will repair them this week, and with a red CI nobody can work. The answer is a baseline: you write the present errors into a file, and CI only fails if something is added. When somebody repairs one, the file gets shorter, and this new state is the limit from then on. It works like a ratchet: it turns in one direction only.",
          "Tools such as `mypy-baseline` and basedpyright have this built in, Pyrefly too. The principle is so simple that our second program does it in thirty lines. There is one catch: line numbers change with every edit. So a good baseline compares file, error code and message, and counts how often each occurs. Read it now and then, sorted by file. It is the honest list of your technical debt, and it shows where a repair pays off most."],
      c: ["key","Old errors are listed, new ones fail. The list may only get shorter."], on: ["ci"], o: {"mem":{"l":"The ratchet","c":["900 old errors, 1 new","compare with the baseline","CI reports only the new one"],"hl":[2]}},
      f: [["ci","mem","good","compare with the baseline"]], note: "mypy src | mypy-baseline filter", m: ["900 old errors, 1 new","compare with the baseline","CI reports only the new one"] },
    { tag: "CASE", n: "Checking in CI", h: "Which mistakes make the check worthless?", 
      p: ["The checker needs the installed packages. If you run it in an environment of its own, as the usual pre-commit hook does, it does not see your libraries, and everything from them is Any or an error. So let it run in the project environment: `uv run mypy src`. Second: fix the version in the lock file, or a new release turns CI red overnight. Third: check for the oldest Python that you support, `python_version = \"3.12\"`, or you will use something that is missing there.",
          "Fourth: check your tests as well, at least gently. Tests call your functions in many ways and so test the annotations too. Fifth: the exit code must count. `mypy src || true` was meant for one week and has been standing there for two years. And do not measure the wrong thing: “95 percent annotated” says little if the rest is the database layer. The report of the Any expressions is the better number, and its trend matters more than its value."],
      c: ["warn","A checker without the installed libraries sees nothing but Any and is content."], on: ["ci"], o: {"mem":{"l":"Checking in CI","c":["pre-commit hook in its own environment","requests is not installed there","response is Any"],"hl":[2]}},
      f: [["ci","mem","good","requests is not installed there"]], note: "uv run mypy src tests   # in the project environment, version from the lock file", m: ["pre-commit hook in its own environment","requests is not installed there","response is Any"] },
    { tag: "INTERVIEW", n: "“Would you add types to a legacy project?”", h: "How do you answer with experience?", 
      p: ["Do not answer “yes, types are good”, but with a plan and a reason. “First I would look where it hurts: which errors occur in production, which modules are changed often. Types pay there. Then gentle rules in CI, a baseline for the old findings, strict for new modules. I would begin with the central models, since their types have an effect everywhere.” Also say what you would not do: annotate everything in one big pull request that nobody can review.",
          "Then expect the counter question: “What do types not find?” Wrong logic with right types, data from outside, everything behind Any. So they do not replace tests, but they make a whole group of tests superfluous. And: “mypy or Pyright?” Name the criterion, not the favourite: with Django plugins mypy, in VS Code Pyright is running anyway, with a huge code base one of the fast ones. The most important thing is that there is one judge in CI, always in the same version."],
      c: ["key","A plan with an order, a limit for old errors and an honest word about what types do not find."], on: ["ci"], o: {"mem":{"l":"“Would you add types to a legacy project?”","c":["“All in one go?”","nobody can review 80 modules","small steps with a ratchet"],"hl":[2]}},
      f: [["ci","mem","good","nobody can review 80 modules"]], note: "gentle rules → baseline → central modules → strict for each package", m: ["“All in one go?”","nobody can review 80 modules","small steps with a ratchet"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["A checker reports errors only where it has types. So the first thing to know is what it skips: functions without annotations, bare containers, libraries without `py.typed`, everything behind Any. Close these leaks at the source. Strict is the goal, but the way there leads through single options and single packages. And each ignore gets a code and a reason, so that it can disappear again.",
          "For the choice of the tool three questions are enough: Which one understands your frameworks? Which one runs in your editors? How fast must it be? Then one checker decides in CI, with a fixed version and with the real libraries installed. With this lesson the module about types ends. The next module takes care of the errors that no type system can find, those in the logic. For that we need tests."],
      c: ["key","Know what is skipped, close the leaks at the source, and let the number of errors only go down."], on: ["ci"], o: {"mem":{"l":"The rules","c":["an old project","gentle, baseline, strict by package","it gets better with every change"],"hl":[2]}},
      f: [["ci","mem","good","gentle, baseline, strict by package"]], note: "strict = true, fixed version, real environment, exit code counts", m: ["an old project","gentle, baseline, strict by package","it gets better with every change"],
      table: [["Situation","Step"],["green, and yet a TypeError","`check_untyped_defs`"],["a library without types","stubs, an own `.pyi`, or an override for it alone"],["900 errors with strict","a baseline, new ones fail"],["the checker is too slow","cache, daemon, parallel, or a tool in Rust"]] },
  ],
  code: { title: 'PYTHON', name: "leaks.py", src: `import ast

SOURCE = '''
import json
from typing import Any

def total(items):
    return sum(items)

def load(path: str) -> dict:
    return json.loads(open(path).read())

def save(rows: list[dict[str, int]], path: str) -> None: ...

class Shop:
    def find(self, name: str, tags: list = []) -> Any: ...
    async def close(self): ...
'''
BARE = {"list", "dict", "set", "tuple", "Callable"}

def leaks(source: str) -> list[str]:
    """Places where Any comes in, although the module looks typed."""
    found = []
    for node in ast.walk(ast.parse(source)):
        if not isinstance(node, ast.FunctionDef | ast.AsyncFunctionDef):
            continue
        args = [a for a in node.args.posonlyargs + node.args.args + node.args.kwonlyargs if a.arg != "self"]
        notes = [a.annotation for a in args] + [node.returns]
        if not any(notes):
            found.append(f"{node.lineno}: {node.name} has no annotations")
            continue
        for note in filter(None, notes):
            inside = {id(n.value) for n in ast.walk(note) if isinstance(n, ast.Subscript)}
            for n in ast.walk(note):
                if isinstance(n, ast.Name) and (n.id == "Any" or n.id in BARE and id(n) not in inside):
                    found.append(f"{node.lineno}: {node.name} uses a bare {n.id}")
    return found

print(*leaks(SOURCE), sep="\\n")`, out: `5: total has no annotations
8: load uses a bare dict
14: find uses a bare list
14: find uses a bare Any
15: close has no annotations
` },
  codes: [{ title: 'PYTHON', name: "ratchet.py", src: `import re
from collections import Counter

LINE = re.compile(r"(?P<file>[^:]+):\\d+: error: (?P<text>.*)")

def key(line: str) -> str | None:
    """File, message and code, but not the line number: that changes with every edit."""
    m = LINE.match(line)
    return f"{m['file']}: {m['text']}" if m else None

def errors(report: str) -> Counter[str]:
    return Counter(k for line in report.splitlines() if (k := key(line)))

def ratchet(baseline: Counter[str], now: Counter[str]) -> tuple[list[str], Counter[str]]:
    new = sorted((now - baseline).elements())
    return new, baseline & now                  # the list can only get shorter

monday = errors('''\\
shop/cart.py:10: error: Function is missing a type annotation  [no-untyped-def]
shop/cart.py:31: error: Function is missing a type annotation  [no-untyped-def]
shop/tax.py:7: error: Missing type parameters for generic type "list"  [type-arg]
shop/tax.py:7: note: See the documentation
Found 3 errors in 2 files (checked 80 source files)''')

friday = errors('''\\
shop/cart.py:14: error: Function is missing a type annotation  [no-untyped-def]
shop/cart.py:52: error: Function is missing a type annotation  [no-untyped-def]
shop/pay.py:3: error: Incompatible return value type (got "str", expected "int")  [return-value]''')

new, baseline = ratchet(monday, friday)
print("old errors:", monday.total(), "| now allowed:", baseline.total())
print("new:", *new, sep="\\n  ")
print("CI:", "red" if new else "green")

again, _ = ratchet(baseline, monday)            # the repaired error comes back
print("comes back:", again)`, out: `old errors: 3 | now allowed: 2
new:
  shop/pay.py: Incompatible return value type (got "str", expected "int")  [return-value]
CI: red
comes back: ['shop/tax.py: Missing type parameters for generic type "list"  [type-arg]']
` }],
  quiz: [["mypy without options reports nothing for `def f(x): return 1 + \"a\"`. Why?",["The error is only a warning","Functions without annotations are skipped by default","Strings can be added to ints"],1,"`check_untyped_defs` looks into them. Pyright always does."],["What does the empty file `py.typed` in a library say?",["It was tested with mypy","Its annotations may be used by checkers","It needs no annotations"],1,"Without it mypy reports import-untyped and treats the library as Any."],["900 old errors, and CI should fail for new ones only. What do you do?",["A baseline that may only get shorter","`# type: ignore` in every file","`mypy src || true`"],0,"Compare file, code and message, not the line number."]],
  cheat: ["mypy skips functions without annotations: `check_untyped_defs = true`.","Leaks: untyped functions, bare `list`, `json.loads`, libraries without `py.typed`, decorators.","`strict = true` for new packages, old ones one by one through overrides.","`# type: ignore[code]  # reason` + `warn_unused_ignores`.","`ignore_missing_imports` only for a named module.","mypy: plugins · Pyright: infers untyped code · Pyrefly and ty: Rust, very fast (1.0 in 2026).","Baseline: old errors are listed, new ones fail.","CI: project environment, fixed version, oldest Python, exit code counts."],
}),
/* == end type-checkers == */
};
