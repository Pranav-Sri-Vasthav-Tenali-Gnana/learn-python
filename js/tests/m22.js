export default {
/* == python-38-39 == */
'python-38-39': [
  ["m", "What does `while (block := f.read(256)):` do in each round?", ["It compares the old block with the new one","It reads a block, stores it and tests it","It reads the file twice, once for the test","It stores True as long as the file is open"], 1, "`:=` stores the value and hands it on, so `while` sees the block itself. An empty block ends the loop."],
  ["m", "`if n := len(rows) > 10:` runs, but the message says “True rows”. What is the repair?", ["Brackets: `if (n := len(rows)) > 10:`","A normal sign: `if n = len(rows) > 10:`","Conversion: `if int(n := len(rows) > 10):`","The other order: `if 10 < len(rows) := n:`"], 0, "The walrus binds more weakly than the comparison, so it stored the result of `>`."],
  ["m", "Why is `n := 5` on a line of its own a syntax error?", ["Numbers cannot be stored with `:=`","The line needs a semicolon at the end","There should be only one usual way to assign","The operator works only inside of functions"], 2, "PEP 572 forbids it on purpose, so that nobody has to choose between `=` and `:=` for a plain assignment."],
  ["m", "A name is created with `:=` inside a list comprehension in a function. Where does it live afterwards?", ["Only inside the comprehension","In the global namespace of the module","In the list as an attribute","In the function around the comprehension"], 3, "The loop variable disappears, the walrus name does not. It keeps its last value and may overwrite a variable."],
  ["m", "Which call is valid for `def pay(amount, /, currency, *, note)`?", ["`pay(5, currency=\"EUR\", note=\"rent\")`","`pay(amount=5, currency=\"EUR\", note=\"rent\")`","`pay(5, \"EUR\", \"rent\")`","`pay(currency=\"EUR\", note=\"rent\", amount=5)`"], 0, "`amount` only by position, `currency` both ways, `note` only by name."],
  ["m", "You publish a function and later want to rename its first parameter. What protects your users?", ["A type hint for this parameter","A slash after it from the start","A star in front of it from the start","A default value for this parameter"], 1, "With the slash nobody could ever write the name in a call. So it is not part of the promise."],
  ["m", "A library adds a `/` to an existing function in a small update. What can happen?", ["Nothing, the slash is only documentation","Calls by position become slower","Calls that use the name now raise TypeError","Default values are no longer allowed"], 2, "Adding a slash takes something away from callers. Removing it later would be harmless."],
  ["m", "Why does `dict` need positional-only parameters?", ["Because dictionaries are written in C","Because the order of keys must be kept","Because names are slower than positions","So that every keyword may become a key"], 3, "`dict(self=1, iterable=2)` has to work. A parameter with such a name would collide with the key."],
  ["m", "`f\"{name=}\"` prints `name='rod '`. Why are the quotation marks there?", ["The form with `=` uses repr","The variable contains the marks","f-strings always add them to texts","print adds them to the last value"], 0, "Without a format or conversion, `=` shows the repr. That makes spaces and types visible."],
  ["m", "What does `a | b` do with two dictionaries?", ["It keeps only the keys that both have","It changes a and returns None","It makes a new one; for double keys b wins","It raises an error for double keys"], 2, "Both originals stay. `|=` is the operator that changes the left side."],
  ["m", "Defaults and user settings are to be combined. Which line is right?", ["`settings = user | defaults`","`settings = defaults | user`","`settings = defaults or user`","`settings = user & defaults`"], 1, "The right side wins, so the special values belong there. The other order would undo every setting of the user."],
  ["m", "After `config = defaults | {\"debug\": True}` you change `config[\"db\"][\"port\"]`. The defaults change too. Why?", ["`|` returns the left dictionary itself","Port numbers are shared by CPython","`|` works only with texts as values","The inner dictionary is shared, not copied"], 3, "The new dictionary has its own keys, but the values are the same objects. This is a shallow copy."],
  ["m", "Nested settings lose fields when they are merged with `|`. What helps?", ["`|=` instead of `|`","Swapping the two sides","Merging the inner dictionaries separately","Sorting the keys before merging"], 2, "Both operators work on one level. Combine the inner ones with their own bar or with a recursive function."],
  ["m", "What happens in `items: list[int] = [\"a\"]` when the program runs?", ["Nothing special, the list is stored","A TypeError because of the text","The text is converted to a number","A warning is shown once"], 0, "Hints are not checked at run time. mypy or Pyright would report the line before."],
  ["m", "A library must still support Python 3.9. Which hint is a problem in a normal annotation?", ["`dict[str, int]`","`tuple[int, ...]`","`Optional[str]`","`str | None`"], 3, "The bar between types came with 3.10. The generic built-in types already work in 3.9."],
  ["m", "What does `\"xxabcxx\".lstrip(\"abx\")` remove?", ["Only the text abx, if it is at the front","All characters from the left that are a, b or x","Every a, b and x in the whole text","Nothing, as the text does not start with abx"], 1, "The argument is a set of characters. It stops at c, the first one that is not in the set."],
  ["m", "`\"data.csv\".removesuffix(\".txt\")` is called. What is the result?", ["A ValueError","An empty text","The unchanged text","None"], 2, "If the suffix is missing, nothing happens. If that is a mistake in your data, test it with `endswith`."],
  ["m", "Tasks depend on each other and must run in a valid order. What does the standard library offer since 3.9?", ["`graphlib.TopologicalSorter`","`heapq.merge`","`sorted` with a key for dependencies","`itertools.pairwise`"], 0, "It also reports circles with a CycleError. No key function can express “after these”."],
  ["m", "Old code fails with `AttributeError: module 'time' has no attribute 'clock'`. What is the right replacement for measuring a duration?", ["`time.time()`","`datetime.now()`","`time.sleep()`","`time.perf_counter()`"], 3, "`time.clock` was removed in 3.8. The normal clock can be set back while you measure; `perf_counter` cannot."],
  ["m", "December 2026: a server still runs Python 3.9. What is true?", ["It gets security fixes until October 2027","It ended in October 2025, there are no more fixes","It gets fixes if it is the newest 3.9","It ends together with Python 3.11"], 1, "Every version lives five years. 3.8 ended in October 2024, 3.9 a year later."],
  ["o", `data = [4, 8, 15]
if n := len(data) > 2:
    print(n, end=" ")
if (m := len(data)) > 2:
    print(m)`, ["3 3","True 3","3 True","SyntaxError"], 1, "In the first line the comparison is stored, in the second one the length."],
  ["o", `x = "old"
r = [x for x in range(3)]
s = [y := v * 2 for v in range(3)]
print(x, y, r, s)`, ["2 4 [0, 1, 2] [0, 2, 4]","old 0 [0, 1, 2] [0, 2, 4]","old 4 [0, 1, 2] [0, 2, 4]","NameError: name 'y' is not defined"], 2, "The loop variable x stays inside. y was made with `:=` and lives on with its last value."],
  ["o", `def f(a, /, **kw):
    return a, kw
print(f(1, a=2, b=3))`, ["(1, {'a': 2, 'b': 3})","(2, {'b': 3})","(1, {'b': 3})","TypeError: f() got multiple values for argument 'a'"], 0, "The first a cannot be passed by name, so the name is free for the dictionary."],
  ["o", `def f(a, b, /, c, *, d):
    return a + b + c + d
try:
    print(f(1, 2, c=3, d=4), end=" ")
    print(f(1, b=2, c=3, d=4))
except TypeError:
    print("TypeError")`, ["10 10","TypeError","10 9","10 TypeError"], 3, "b stands left of the slash. c may be passed either way, d only by name."],
  ["o", `price = 4.5
name = "rod"
print(f"{price=:.2f} {name=} {name=!s}")`, ["price=4.50 name=rod name=rod","price=4.50 name='rod' name=rod","4.50 'rod' rod","price=4.5 name='rod' name='rod'"], 1, "A format or a conversion replaces the repr. Without them the quotation marks appear."],
  ["o", `n = 3
print(f"{n + 1 = }", f"{n+1=}")`, ["n + 1=4 n + 1=4","4 4","n + 1 = 4 n+1=4","n = 4 n=4"], 2, "The text of the expression is printed exactly as written, including the spaces around the sign."],
  ["o", `a = {"x": 1, "y": 2}
b = {"y": 9, "z": 3}
print(a | b, b | a)`, ["{'x': 1, 'y': 9, 'z': 3} {'x': 1, 'y': 2, 'z': 3}","{'x': 1, 'y': 2, 'z': 3} {'y': 9, 'z': 3, 'x': 1}","{'x': 1, 'y': 9, 'z': 3} {'y': 9, 'z': 3, 'x': 1}","{'x': 1, 'y': 9, 'z': 3} {'y': 2, 'z': 3, 'x': 1}"], 3, "The value comes from the right side, the place of the key from the left side."],
  ["o", `d = {"a": 1}
e = d
d |= [("b", 2)]
print(e, end=" ")
try:
    d | [("c", 3)]
except TypeError:
    print("TypeError")`, ["{'a': 1, 'b': 2} TypeError","{'a': 1} TypeError","{'a': 1, 'b': 2} {'a': 1, 'b': 2, 'c': 3}","TypeError"], 0, "`|=` works in place like update and accepts pairs. `|` wants two dictionaries."],
  ["o", `base = {"db": {"host": "a", "port": 1}}
new = base | {"db": {"port": 2}}
print(new["db"], base["db"]["port"])`, ["{'host': 'a', 'port': 2} 1","{'host': 'a', 'port': 2} 2","{'port': 2} 1","{'port': 2} 2"], 2, "The inner dictionary is replaced as a whole, so the host is lost. The original is not changed."],
  ["o", `print("ORD-ROD-4".lstrip("ORD-"), "ORD-ROD-4".removeprefix("ORD-"))`, ["ROD-4 ROD-4","4 ROD-4","4 4","ROD-4 4"], 1, "`lstrip` takes away every O, R, D and - from the left. `removeprefix` removes the text once."],
  ["o", `t = list[int]
print(t(["a"]), t == list, end=" ")
try:
    isinstance([], t)
except TypeError:
    print("TypeError")`, ["['a'] False TypeError","['a'] True TypeError","['a'] False","TypeError"], 0, "`list[int]` creates normal lists and checks nothing. It is not the same object as `list`, and isinstance refuses it."],
  ["o", `from functools import cached_property
class A:
    n = 0
    @cached_property
    def v(self):
        self.n += 1
        return self.n
a = A()
print(a.v, a.v, end=" ")
del a.v
print(a.v)`, ["1 2 3","1 1 1","1 1 AttributeError","1 1 2"], 3, "The value is calculated once and kept in the object. Deleting the attribute empties the cache."],
  ["t", "When does the walrus operator make code better, and when does it make it worse?", "It helps when a value is tested and then used right away: reading blocks in a while loop, a regex match in an if, a filter in a comprehension that would otherwise call the function twice. It removes a duplicated line. It hurts when the expression is already long, or when several names are created in one condition. Then the reader has to search for the assignment, and two simple lines are better."],
  ["t", "What is the difference between `lstrip(\"ORD-\")` and `removeprefix(\"ORD-\")`, and why is the bug hard to find?", "`lstrip` gets a set of characters and removes from the left as long as the next character is in the set. `removeprefix` removes exactly this text once, or nothing. For `ORD-LAMP` both give the same result, because L is not in the set. Only codes that begin with O, R, D or a minus are damaged, so tests with ordinary examples pass. I would add a test with such a code."],
  ["t", "Explain the signature `def f(a, /, b, *, c)`. Why would you write it?", "`a` can only be passed by position, `b` in both ways, `c` only by name. I use the slash if the name of the parameter says nothing or may change, or if the function also accepts any keywords. I use the star for options such as `reverse=True`, where a bare True in the call would be unreadable. In internal helpers I usually leave both away, since they restrict without a gain."],
  ["t", "How would you merge nested settings, and what would you watch out for?", "`|` replaces inner dictionaries as a whole. So I write a function that goes through the right side: if both values are dictionaries, it merges them recursively, otherwise the right value wins. I return a new dictionary and do not change the defaults, since they are often shared by the whole program. I also decide what lists should do, replace or append, because there is no natural answer."],
  ["t", "A colleague says: “We use `list[int]`, so there cannot be a text in the list.” What do you answer?", "At run time the hint has no effect. The function accepts any list, and data from outside, for example from JSON, can contain anything. The hint helps the editor and a checker such as mypy, which finds wrong calls in our own code before it runs. At the borders of the program I check the data really, by hand or with a library such as Pydantic. Inside, the hints and the checker are then enough."],
  ["t", "What advantages does `d1 | d2` have over `{**d1, **d2}` and `update`?", "It says clearly what happens and returns a new dictionary, so it fits into an expression, for example as an argument. `update` changes the left side and returns None, which leads to mistakes such as `d = d.update(...)`. The double stars do the same as the bar for plain dicts but are harder to look up, and they always produce a plain dict, while the bar lets a subclass such as defaultdict decide."],
  ["t", "How does `TopologicalSorter` help in a program that runs steps with dependencies?", "I give it a dictionary: each step with the set of steps it needs. `static_order()` returns an order in which every step comes after its predecessors, and a circle raises CycleError before anything runs. With `prepare`, `get_ready` and `done` I can also start all steps that are free at the same time, for example in a thread pool. So I do not need my own algorithm, and the test for circles is included."],
  ["t", "Which removals must you expect when an application jumps from Python 3.7 to 3.10?", "`time.clock` disappeared in 3.8, some old methods such as `getchildren` of XML elements in 3.9, and the aliases such as `collections.Mapping` in 3.10. Before the jump I would run the tests on the old version with `-W error::DeprecationWarning` and repair what appears. Then I go up version by version in the pipeline, since each one shows its own warnings. Dependencies are often the larger part of the work."],
  ["t", "Why is a `cached_property` dangerous for some classes, and how does it work?", "At the first access it calculates the value and stores it in the instance dictionary under the same name, so later accesses find it there without a call. If the object changes afterwards, the value is out of date until I delete the attribute. It also needs a `__dict__`, so it does not work with `__slots__` alone. Since 3.12 it no longer has a lock, so two threads may calculate at the same time."],
  ["t", "Your library supports 3.9 and later, but 3.9 has ended. What do you decide?", "I look at who really uses it, for example in the download numbers for each version. New releases may drop 3.9: I raise `requires-python`, and pip on 3.9 then simply installs the last matching release, so nobody breaks. In return I can use match, `X | None` and newer libraries, and the test matrix becomes smaller. I announce it in the changelog. Security fixes for the old line only if somebody really needs them."],
  ["c", "Deep merge", "Write `deep_merge(a, b)`: a new dictionary. If both sides have a dictionary under a key, these are merged in the same way. Otherwise the right side wins. Neither `a` nor `b` may change, not even inside.", `def deep_merge(a, b):
    return a | b`, `a = {"ship": {"fast": False, "insured": True}, "cur": "EUR"}
b = {"ship": {"fast": True}, "pack": 3}
r = deep_merge(a, b)
assert r == {"ship": {"fast": True, "insured": True}, "cur": "EUR", "pack": 3}, r
assert a == {"ship": {"fast": False, "insured": True}, "cur": "EUR"}, "a was changed"
assert b == {"ship": {"fast": True}, "pack": 3}, "b was changed"
assert deep_merge({"x": {"y": {"z": 1}}}, {"x": {"y": {"w": 2}}}) == {"x": {"y": {"z": 1, "w": 2}}}
assert deep_merge({"x": {"y": 1}}, {"x": 5}) == {"x": 5}
assert deep_merge({"x": 5}, {"x": {"y": 1}}) == {"x": {"y": 1}}
assert deep_merge({}, {}) == {}`, `def deep_merge(a, b):
    result = dict(a)
    for key, value in b.items():
        old = result.get(key)
        if isinstance(old, dict) and isinstance(value, dict):
            value = deep_merge(old, value)
        result[key] = value
    return result`],
  ["c", "Clean the codes", "Write `clean(lines)`: remove spaces at both ends, then the prefix `\"ORD-\"` once and the ending `\".old\"` once. Lines that are empty after this are left out. The order stays.", `def clean(lines):
    return [line.strip().lstrip("ORD-").rstrip(".old") for line in lines]`, `assert clean(["ORD-ROD-4"]) == ["ROD-4"], "lstrip removes a set of characters"
assert clean(["ORD-gold.old"]) == ["gold"], "rstrip too"
assert clean(["  ORD-LAMP-2 ", "", "   ", "ORD-", "X-1"]) == ["LAMP-2", "X-1"]
assert clean(["ORD-ORD-7"]) == ["ORD-7"], "only once"
assert clean([]) == []`, `def clean(lines):
    return [code for line in lines
            if (code := line.strip().removeprefix("ORD-").removesuffix(".old"))]`],
  ["c", "Signature with zones", "Write `make_order(code, quantity=1, **fields)` so that `code` can only be passed by position, `quantity` in both ways. It returns `{\"code\": …, \"quantity\": …, \"fields\": {…}}`. A field may be called `code` as well.", `def make_order(code, quantity=1, **fields):
    return {"code": code, "quantity": quantity, "fields": fields}`, `assert make_order("ROD-4") == {"code": "ROD-4", "quantity": 1, "fields": {}}
assert make_order("ROD-4", 3)["quantity"] == 3
assert make_order("ROD-4", quantity=2, color="red")["fields"] == {"color": "red"}
r = make_order("ROD-4", code="mine")
assert r["code"] == "ROD-4" and r["fields"] == {"code": "mine"}, r
try:
    make_order(code="ROD-4")
except TypeError:
    pass
else:
    raise AssertionError("code must be passed by position")`, `def make_order(code, /, quantity=1, **fields):
    return {"code": code, "quantity": quantity, "fields": fields}`],
],
/* == end python-38-39 == */
/* == python-310 == */
'python-310': [
  ["m", "`LIMIT = 5`, then `match n: case LIMIT: print(\"limit\")`. For which n is “limit” printed?", ["Only for 5","For 5 and for 5.0","For every n","For no n, it is a SyntaxError"], 2, "A bare name captures the value. It also overwrites LIMIT. A name with a dot would compare."],
  ["m", "What happens in a `match` without `case _` if no case fits?", ["Nothing, the program goes on after the block","A MatchError is raised","The last case is executed","The value None is returned from the function"], 0, "There is no error. If an unknown value is a mistake, write `case _:` and raise one yourself."],
  ["m", "What is different from `switch` in C?", ["The cases are tried from bottom to top","Every case needs a `break`","Only whole numbers are allowed","Only the first fitting case runs"], 3, "There is no falling through. Several values in one case are joined with `|`."],
  ["m", "`case {\"type\": \"light\"}:` meets `{\"type\": \"light\", \"room\": \"hall\"}`. What happens?", ["It does not fit because of the additional key","It fits, additional keys are ignored","It fits, and room is removed","It raises a KeyError for room"], 1, "Mapping patterns test only the named keys. With `**rest` you can collect the others."],
  ["m", "Why is `match = re.search(p, s)` still allowed?", ["`match` is a soft keyword","Keywords may be assigned if they are lower case","The module re is an exception for the parser","It is allowed only in files without a match statement"], 0, "It has a meaning only where a match statement can begin. Everywhere else it is an ordinary name."],
  ["m", "Which change made statements such as `match` possible for the parser?", ["The faster interpreter of 3.11","The end of support for Python 2","The PEG parser of 3.9, which can go back","The removal of the module `parser`"], 2, "The old one looked only one word ahead. The new one can try a reading and take another."],
  ["m", "What does the hint `level: int | None` say?", ["The argument may be left out in the call","The value is a number or None","None is converted to 0","The value is checked when the function is called"], 1, "Only a default value makes an argument optional. The hint names the possible values."],
  ["m", "Which line fails on Python 3.10 while the class `Robot` is created?", ["`def a(self) -> \"Robot | None\": ...`","`def b(self) -> \"Robot\": ...`","`def c(self) -> int | None: ...`","`def d(self) -> \"Robot\" | None: ...`"], 3, "The bar is calculated between a text and None. That is a TypeError."],
  ["m", "`isinstance(x, int | str)` was not possible in 3.9. What was written instead?", ["`isinstance(x, Union[int, str])`","`isinstance(x, [int, str])`","`isinstance(x, (int, str))`","`isinstance(x, \"int, str\")`"], 2, "A tuple of types has always worked and still does. A list does not."],
  ["m", "Two lists belong together, and one is shorter by mistake. What does `zip(a, b)` do?", ["It raises a ValueError at the end","It drops the additional elements silently","It fills the gaps with None","It starts the shorter list again"], 1, "That is why `strict=True` exists. Filling is the job of `itertools.zip_longest`."],
  ["m", "When does `zip(a, b, strict=True)` report different lengths?", ["When zip is called","Before the first pair is delivered","When one side ends and the other does not","Only if both have the method `__len__`"], 2, "zip works step by step. The pairs before it have already been processed."],
  ["m", "In which order does `with (A() as a, B() as b):` work?", ["A in, B in, then B out, A out","A in, B in, then A out, B out","B in, A in, then A out, B out","Both at the same time, in threads"], 0, "As with nested blocks: the last one in is the first one out."],
  ["m", "`data = [1, 2` is followed by `x = 5`. What does Python report since 3.10?", ["invalid syntax, with the arrow at x","unexpected EOF while parsing","NameError: name 'x' is not defined","'[' was never closed, with the arrow at the bracket"], 3, "The parser remembers what is open. Before, the innocent next line was shown."],
  ["m", "Your log contains `AttributeError: 'Robot' object has no attribute 'batery'` without “Did you mean”. Why?", ["The suggestion exists only for functions","It is added when the traceback is printed","The log removes everything after a point","Suggestions are only made in the REPL"], 1, "`str(e)` contains only the message. Log with `logger.exception` to get the whole traceback."],
  ["m", "What does `@dataclass(slots=True)` change?", ["Only declared fields exist, and objects are smaller","The fields can no longer be changed","The fields are checked against their types","The class can no longer have methods"], 0, "Without a dictionary per object there is no place for a mistyped name. Unchangeable objects need `frozen=True`."],
  ["m", "Why does `kw_only=True` help with inheritance of dataclasses?", ["The child class can forget fields of the parent","The parent is created faster","A field without default may follow one with default","Fields of the parent become private"], 2, "By position the order matters. For arguments passed by name it does not."],
  ["m", "What does `itertools.pairwise([7])` give?", ["`[(7, None)]`","`[(7, 7)]`","A ValueError","An iterator without elements"], 3, "One element has no neighbour. The loop simply does not run."],
  ["m", "`bisect_left(items, 12, key=lambda s: s.dist)`: what is the key applied to?", ["To the value 12 and to the elements","Only to the elements of the list","Only to the value 12","To the result"], 1, "So the searched value has to be a distance and not an object. This differs from `insort`, where the new element goes through the key."],
  ["m", "An old package fails in 3.10 with “module 'collections' has no attribute 'Mapping'”. What is the best way?", ["Update the package, or import from `collections.abc`","Set `collections.Mapping = dict` at the start","Install collections with pip","Start Python with `-W ignore`"], 0, "The name lives in `collections.abc` since 3.3. A newer version of the package usually has the repair."],
  ["m", "A pipeline has `python-version: 3.10` in a YAML file and installs Python 3.1. Why?", ["The server has no newer version","YAML rounds to one digit after the point","Without quotation marks it is a number, 3.1","The last zero means “oldest version”"], 2, "As a number 3.10 and 3.1 are the same. Write `\"3.10\"`."],
  ["o", `def f(c):
    match c:
        case ["go", x]:
            return x
        case ["go", *rest]:
            return rest
        case _:
            return "?"
print(f(["go", 1]), f(["go", 1, 2]), f(["go"]), f("go"))`, ["1 [1, 2] [] ?","1 [1, 2] ? ?","[1] [1, 2] [] g","1 (1, 2) () ?"], 0, "The star takes any number, also none. A text is no sequence for a pattern."],
  ["o", `RED = "red"
match "blue":
    case RED:
        print("fits", RED, end=" ")
print(RED)`, ["red","fits blue red","fits blue blue","NameError"], 2, "The name captures \"blue\" and is overwritten, also after the statement."],
  ["o", `class C:
    RED = "red"
def f(v):
    match v:
        case C.RED:
            return "red!"
        case str() as s:
            return s
        case int() | float():
            return "number"
print(f("red"), f("blue"), f(2.5), f(None))`, ["red! red! number None","red! blue number error","red blue number None","red! blue number None"], 3, "The name with a dot compares. For None no case fits, so the function ends without return."],
  ["o", `def f(v):
    match v:
        case {"on": True, **rest}:
            return rest
        case {}:
            return "dict"
print(f({"on": True, "a": 1}), f({"on": 1}), f({}))`, ["{'a': 1} {} dict","{'a': 1} dict dict","{'a': 1} dict None","{'on': True, 'a': 1} dict dict"], 1, "True, False and None are compared with `is`, so 1 does not fit. `{}` as a pattern fits every mapping."],
  ["o", `print(int | str == str | int, isinstance(None, int | None), isinstance(True, int | str))`, ["True True True","False True False","False False True","True False True"], 0, "The order does not matter for unions. True is an int, since bool is a subclass."],
  ["o", `seen = []
try:
    for a, b in zip("abc", [1, 2], strict=True):
        seen.append(a)
except ValueError:
    seen.append("!")
print(seen)`, ["['!']","['a', 'b']","['a', 'b', '!']","['a', 'b', 'c', '!']"], 2, "Two pairs come through, then the difference is noticed."],
  ["o", `from contextlib import contextmanager
@contextmanager
def m(n):
    print("+" + n, end=" ")
    yield
    print("-" + n, end=" ")
with (
    m("a"),
    m("b"),
):
    print("x", end=" ")`, ["+a +b x -a -b","+a -a +b -b x","+b +a x -a -b","+a +b x -b -a"], 3, "Brackets change nothing in the order. The last one in goes out first."],
  ["o", `from dataclasses import dataclass
@dataclass(slots=True)
class P:
    x: int = 1
p = P()
p.x = "text"
try:
    p.y = 2
    print("ok", p.x)
except AttributeError:
    print("AttributeError", p.x)`, ["AttributeError 1","AttributeError text","ok text","TypeError"], 1, "The type is not checked, but an unknown field is refused."],
  ["o", `from dataclasses import dataclass, KW_ONLY
@dataclass
class P:
    x: int
    _: KW_ONLY
    size: int = 1
print(P(3, size=2), end=" ")
try:
    P(3, 2)
except TypeError:
    print("TypeError")`, ["P(x=3, size=2) TypeError","P(x=3, _=2, size=1) TypeError","P(x=3, size=2) P(x=3, size=2)","TypeError"], 0, "`_: KW_ONLY` is only a marker. All fields after it have to be named."],
  ["o", `from itertools import pairwise
print([b - a for a, b in pairwise([2, 5, 11])], list(pairwise("ab")), list(pairwise("a")))`, ["[3, 6] ['ab'] ['a']","[3] [('a', 'b')] [('a',)]","[3, 6] [('a', 'b')] []","[3, 6, 0] [('a', 'b')] []"], 2, "n elements have n − 1 neighbouring pairs."],
  ["o", `def msg(s):
    try:
        compile(s, "f", "exec")
        return "fine"
    except SyntaxError as e:
        return e.lineno
print(msg("a = (1,\\nb = 2"), msg("match = 1\\nmatch match:\\n    case 1: pass"))`, ["2 2","1 2","2 fine","1 fine"], 3, "The error is reported at the open bracket in line 1. `match` may be a name and a statement in the same file."],
  ["o", `print("3.10" > "3.9", (3, 10) > (3, 9), float("3.10") == 3.1)`, ["True True True","False True True","False False False","True True False"], 1, "Texts are compared character by character, tuples number by number. As a number the zero disappears."],
  ["t", "When do you choose `match` and when `if` or a dictionary with functions?", "`match` is good when the shape of the data decides: messages with different fields, nested JSON, syntax trees. The pattern tests and takes the values out at once. For one simple comparison `if` is shorter. If commands are to be added without changing the function, a dictionary from name to function or a registry is better. And if each class has its own behaviour, a method is the natural way."],
  ["t", "Explain the capture trap in `match` and how you avoid it in a team.", "A bare name in a pattern binds the value and does not compare. So `case STOP:` fits everything and overwrites STOP. Python reports it only if further cases follow, not if it is the last one. I keep constants in enums or modules, so that they are written with a dot. Linters and type checkers warn about unused or overwritten names. And a test with an unknown value finds it at once."],
  ["t", "Why is `Optional[int]` a misleading name, and what is better about `int | None`?", "Many people read it as “the argument may be left out”. But it only says that None is a possible value; the argument is still required if there is no default. `int | None` says exactly this without a word that can be misunderstood. It needs no import, and it is the same for more types. For the checker both are identical, so I can change them step by step or let Ruff do it."],
  ["t", "A nightly job lost records for weeks, and `zip` was the reason. How do you repair this and prevent it?", "First I compare the lengths of both sources, to see how much is missing, and repair the data. Then the call gets `strict=True`. Since it reports only at the end of the shorter side, I collect the pairs in a list before I write anything, or I use a transaction. Ruff's rule B905 shows every other `zip` without a decision. If the records have a key, joining by key is better than by position."],
  ["t", "What did the new parser change for people who write Python?", "First nothing: 3.9 only replaced it, and the result was the same. But it can try several readings, so soft keywords such as `match` became possible, as well as brackets in `with`. The other gain are the error messages. The parser has special rules for common mistakes, for example `=` in a condition or a missing comma, and names them. For beginners this is probably the greatest improvement of 3.10."],
  ["t", "What do you gain and lose with `slots=True` in a dataclass?", "The objects need less memory, access is a little faster, and a mistyped attribute is an error. That matters with many small objects. On the other side I can no longer add attributes, `cached_property` does not work without a dictionary, and weak references need `weakref_slot=True`. The decorator also creates a new class, so in rare cases things that refer to the old class behave strangely."],
  ["t", "How do you write type hints that refer to a class which is not finished yet?", "Up to 3.13 the name does not exist while its body runs. I put the whole hint into quotation marks, for example `\"Node | None\"`, or use `from __future__ import annotations`. For methods that return their own type, `Self` since 3.11 is the best answer, because it is also right for subclasses. From 3.14 on annotations are calculated only when needed, so the plain name works."],
  ["t", "A script reads `sys.version[:3]` to choose a function. What is wrong with it and what do you write?", "For 3.10 it reads `3.1`, and comparing texts puts 3.10 before 3.9. I compare `sys.version_info >= (3, 11)`, which compares number by number and is also understood by type checkers. Even better is often to ask for the ability itself, for example `try: import tomllib` with a replacement in `except ImportError`. If the package says `requires-python`, many of these questions disappear."],
  ["t", "How would you prepare a program for the removals of a new Python version?", "I run the tests on the present version with `-W error::DeprecationWarning`, first for my own code and then for the packages. I read the sections “Removed” and “Porting” in What's New. Then I add the new version to the pipeline as a second run which may fail at first. Old packages without a new release are the real risk, so I check them early. When everything is green, I change one server first."],
  ["t", "Compare `zip`, `zip(strict=True)` and `zip_longest`. When is each right?", "`zip` stops at the shortest side. That is right if one side is endless or if I really want only the common part. `strict=True` is right for data that belong together, since a different length is a mistake there. `zip_longest` fills the gaps with a value I choose, for example when I print two columns. The important thing is to make the decision visible in the code, because the reader cannot see it otherwise."],
  ["c", "Commands of the robot", "Write `run(cmd)` with `match`. `[\"move\", x, y]` with two int → `(x, y)`. `[\"wait\", n]` with an int n ≥ 0 → `n`. `[\"say\", *words]` with at least one word → the words joined by spaces. Everything else → None.", `def run(cmd):
    if cmd[0] == "move":
        return cmd[1], cmd[2]
    if cmd[0] == "wait":
        return cmd[1]
    if cmd[0] == "say":
        return " ".join(cmd[1:])`, `assert run(["move", 3, 4]) == (3, 4)
assert run(["move", "a", 4]) is None
assert run(["move", 3]) is None
assert run(["wait", 0]) == 0
assert run(["wait", -1]) is None
assert run(["say", "good", "morning"]) == "good morning"
assert run(["say"]) is None
assert run([]) is None
assert run("move") is None
assert run(None) is None`, `def run(cmd):
    match cmd:
        case ["move", int(x), int(y)]:
            return x, y
        case ["wait", int(n)] if n >= 0:
            return n
        case ["say", first, *more]:
            return " ".join([first, *more])
        case _:
            return None`],
  ["c", "All or nothing", "Write `deliver(rooms, parcels, send)`. It calls `send(room, parcel)` for each pair and returns the number. If the lengths differ, it raises ValueError and must not have sent anything. Both arguments may be generators.", `def deliver(rooms, parcels, send):
    n = 0
    for room, parcel in zip(rooms, parcels, strict=True):
        send(room, parcel)
        n += 1
    return n`, `log = []
assert deliver(["A", "B"], [1, 2], lambda r, p: log.append((r, p))) == 2
assert log == [("A", 1), ("B", 2)]
for a, b in ((["A", "B"], [1]), (["A"], [1, 2])):
    log.clear()
    try:
        deliver(iter(a), iter(b), lambda r, p: log.append((r, p)))
    except ValueError:
        pass
    else:
        raise AssertionError("different lengths need a ValueError")
    assert log == [], "nothing may be sent"
assert deliver([], [], None) == 0
assert deliver((x for x in "ab"), (x for x in (1, 2)), lambda r, p: None) == 2`, `def deliver(rooms, parcels, send):
    pairs = list(zip(rooms, parcels, strict=True))
    for room, parcel in pairs:
        send(room, parcel)
    return len(pairs)`],
  ["c", "Longest gap", "Write `longest_gap(times)`: the largest difference between two neighbouring values of a sorted iterable (also a generator), or None if there are fewer than two.", `def longest_gap(times):
    best = 0
    for i in range(len(times)):
        best = max(best, times[i + 1] - times[i])
    return best`, `assert longest_gap([0, 4, 9, 10]) == 5
assert longest_gap(iter([1, 2])) == 1, "a generator has no index"
assert longest_gap([5]) is None
assert longest_gap([]) is None
assert longest_gap([3, 3]) == 0, "0 is a real gap"`, `from itertools import pairwise

def longest_gap(times):
    return max((b - a for a, b in pairwise(times)), default=None)`],
],
/* == end python-310 == */
/* == python-311 == */
'python-311': [
  ["m", "Why does `total += price` become faster in 3.11 after some rounds?", ["The loop is translated to machine code","The instruction is replaced by one for floats","The results of earlier additions are stored","The loop is divided among several threads"], 1, "The adaptive interpreter exchanges bytecode for special bytecode. A JIT came only later, as an experiment."],
  ["m", "A function always gets floats, then once a text. What happens to the special instruction?", ["The program stops with a SpecializationError","The text is converted to a float","Its check fails and the general way is taken","It treats the text as the number 0"], 2, "Every special instruction begins with a check. After many misses it is given up again."],
  ["m", "A service waits 95 % of its time for the database. What does the change from 3.10 to 3.11 bring?", ["Hardly anything for the response time","About 25 % shorter response time","About 60 % shorter response time","Shorter queries in the database"], 0, "Only the 5 % of Python code can become faster. Waiting stays waiting."],
  ["m", "What does a `try` block cost in 3.11 if no error occurs?", ["As much as a function call","As much as an `if` for each `except`","Nothing, but only in functions without loops","Practically nothing"], 3, "The places to go on are stored in a table that is read only when an error happens."],
  ["m", "Under `a[\"x\"][\"y\"][\"z\"]` the traceback shows `~~~~~~~~~~~^^^^^` with the last marks under `[\"z\"]`. What was None?", ["`a`","`a[\"x\"][\"y\"]`","`a[\"x\"][\"y\"][\"z\"]`","The key `\"z\"`"], 1, "`^` marks the operation that failed, `~` the object it was applied to."],
  ["m", "Marks are missing in the traceback of a server. What is a likely reason?", ["Python was started with too little memory","The error happened in a thread","The source text is not available there","The marks exist only for SyntaxErrors"], 2, "The columns are in the bytecode, but the line to print comes from the source file."],
  ["m", "What is the advantage of `e.add_note(...)` over `raise MyError(...) from e`?", ["The type of the error stays the same","The error is no longer shown in the traceback","The program continues after the note","The note is translated for the user"], 0, "Callers with `except ValueError` still catch it. The note appears as an additional line."],
  ["m", "Your log contains only `str(e)`. The notes are missing. Why?", ["Notes are deleted when an error is caught","Notes exist only inside of groups","`str(e)` shows only the last note","`str(e)` contains only the message"], 3, "Notes are in `e.__notes__` and in the printed traceback. `logger.exception` writes them."],
  ["m", "What may an `ExceptionGroup` not contain?", ["Another ExceptionGroup","A KeyboardInterrupt","Two errors of the same type","An error with notes"], 1, "It takes only subclasses of Exception. For the others there is BaseExceptionGroup."],
  ["m", "`except ValueError:` stands around code that raises a group with one ValueError. What happens?", ["The ValueError is taken out and caught","The group is caught but looks empty","The group goes on, nothing is caught","A SyntaxError, because the star is missing"], 2, "The type of the group is ExceptionGroup. Only `except*` or `except ExceptionGroup` fits."],
  ["m", "Two `except*` branches fit two errors of one group. How many run?", ["Both, one after the other","Only the first one","Only the one with the more exact type","None, it is an error"], 0, "Each branch takes out its errors and leaves the rest for the next one."],
  ["m", "What happens to errors in a group that no `except*` branch takes?", ["They are ignored","They are written to the log","They are passed to the first branch","They are raised again as a group"], 3, "Nothing is lost. The rest goes on with the same structure."],
  ["m", "In a TaskGroup one of five tasks fails. What happens to the other four?", ["They run to the end, and their results are kept","They are cancelled, and the group waits for them","They go on in the background after the block","They are started again from the beginning"], 1, "Then an ExceptionGroup is raised. After the block nothing is running any more."],
  ["m", "One failed shop must not stop the others in a TaskGroup. What do you do?", ["Use `except*` around the group","Start every task twice","Catch the error inside the task","Set `cancel=False` in the TaskGroup"], 2, "Outside it is too late, the others have been cancelled by then. A task that handles its own error counts as successful."],
  ["m", "`async with asyncio.timeout(2):` — where does the TimeoutError have to be caught?", ["Around the block","In the first line of the block","In the function that is being awaited","It cannot be caught"], 0, "Inside the block it is a CancelledError. Only at the end of the block it becomes a TimeoutError."],
  ["m", "A calculation without `await` runs for ten seconds inside `asyncio.timeout(1)`. What happens?", ["It is stopped after one second","It is moved to a thread","The event loop starts a second loop","It runs to the end; the limit cannot act before"], 3, "Cancelling works only at an `await`. The event loop is blocked in the meantime."],
  ["m", "`tomllib.load(open(\"a.toml\"))` raises a TypeError. Why?", ["The file contains a comment","The file was opened in text mode","tomllib needs a Path object","The ending must be .tml"], 1, "Open it with `\"rb\"`. The module does the decoding, since TOML is always UTF-8."],
  ["m", "A tool must change a value in `pyproject.toml` and keep the comments. What fits?", ["`tomllib.dump`","`configparser`","The package `tomlkit`","`json.dump` with `indent`"], 2, "`tomllib` can only read. tomlkit keeps comments and order."],
  ["m", "Why is `-> Self` better than `-> \"Query\"` for a method that returns self?", ["For a subclass the type stays the subclass","Self is checked at run time","The method becomes faster","\"Query\" is not allowed inside the class"], 0, "With \"Query\" the checker would lose the additional methods of the subclass after the call."],
  ["m", "`class Color(str, Enum): RED = \"red\"`. After the upgrade from 3.10 to 3.11 a page is broken. What is the reason?", ["Members can no longer be compared with texts","Enums with str were removed","The value is now written in capital letters","`f\"{Color.RED}\"` now gives `Color.RED`"], 3, "format() used to give the value. StrEnum or `.value` gives “red” in every case."],
  ["o", `e = ValueError("bad")
e.add_note("shop: south")
e.add_note("line 7")
print(e, len(e.__notes__))`, ["bad shop: south line 7 2","bad 2","bad 1","ValueError: bad 2"], 1, "Notes are not part of `str(e)`. They are collected in a list."],
  ["o", `try:
    raise ExceptionGroup("g", [ValueError(1), TypeError(2), ValueError(3)])
except* TypeError as a:
    print("T", len(a.exceptions), end=" ")
except* ValueError as b:
    print("V", len(b.exceptions), end=" ")`, ["T 1","V 2 T 1","T 1 V 2","T 3"], 2, "Both branches run, in the order of the code. Each one gets only its errors."],
  ["o", `try:
    try:
        raise ExceptionGroup("g", [ValueError("a"), KeyError("b")])
    except* ValueError:
        print("one", end=" ")
except ExceptionGroup as g:
    print([type(e).__name__ for e in g.exceptions])`, ["one ['ValueError', 'KeyError']","['ValueError', 'KeyError']","one []","one ['KeyError']"], 3, "The KeyError was not taken, so it goes on in a smaller group."],
  ["o", `try:
    raise ExceptionGroup("g", [ValueError(1)])
except ValueError:
    print("value")
except Exception as e:
    print(type(e).__name__)`, ["ExceptionGroup","value","ValueError","Exception"], 0, "A normal `except` looks only at the type of the group, which is a subclass of Exception."],
  ["o", `try:
    raise ValueError("x")
except* ValueError as e:
    print(type(e).__name__, len(e.exceptions))`, ["ValueError 0","ValueError 1","ExceptionGroup 1","TypeError 0"], 2, "`except*` always delivers a group. A single error is packed for it."],
  ["o", `inner = ExceptionGroup("in", [ValueError(1), OSError(2)])
g = ExceptionGroup("out", [ValueError(3), inner])
v = g.subgroup(ValueError)
print(len(g.exceptions), len(v.exceptions), len(v.exceptions[1].exceptions))`, ["3 2 1","2 2 1","2 2 2","3 2 2"], 1, "The tree keeps its shape. In the inner branch only the ValueError is left."],
  ["o", `from enum import Enum, StrEnum
class A(str, Enum):
    X = "x"
class B(StrEnum):
    X = "x"
print(f"{A.X}", f"{B.X}", A.X == "x", B.X.value)`, ["A.X x True x","x x True x","A.X B.X True x","A.X x False x"], 0, "Both are equal to the text. Only StrEnum also prints it."],
  ["o", `from enum import StrEnum, auto
class S(StrEnum):
    OPEN = auto()
    Closed = auto()
print(S.OPEN + "!", S("closed").name, S.OPEN.upper())`, ["1! Closed OPEN","OPEN! closed OPEN","S.OPEN! Closed OPEN","open! Closed OPEN"], 3, "With StrEnum `auto()` is the name in lower case. The members are real texts with all methods."],
  ["o", `import tomllib
d = tomllib.loads("""
a = 1
[b]
c = 2.0
d = "3"
""")
print(d["b"]["c"], type(d["b"]["d"]).__name__, "c" in d)`, ["2 int True","2.0 str False","2.0 int False","2.0 str True"], 1, "The types are kept. A table in brackets becomes an inner dictionary."],
  ["o", `import asyncio
log = []
async def job(n, fail):
    try:
        await asyncio.sleep(0)
        if fail:
            raise ValueError(n)
        await asyncio.sleep(5)
    except asyncio.CancelledError:
        log.append(f"stop {n}")
        raise
async def main():
    try:
        async with asyncio.TaskGroup() as tg:
            tg.create_task(job(1, False))
            tg.create_task(job(2, True))
    except* ValueError:
        log.append("caught")
    print(log)
await main()`, ["['caught']","['caught', 'stop 1']","['stop 1', 'caught']","['stop 2', 'caught']"], 2, "First the other task is cancelled and awaited, then the group raises."],
  ["o", `import asyncio
async def main():
    try:
        async with asyncio.timeout(0.01):
            try:
                await asyncio.sleep(5)
            except TimeoutError:
                print("inside", end=" ")
            except asyncio.CancelledError:
                print("cancelled", end=" ")
                raise
    except TimeoutError:
        print("outside")
await main()`, ["cancelled outside","inside","inside outside","outside"], 0, "Inside the block the operation is cancelled. The TimeoutError is made at the end of the block."],
  ["o", `import asyncio
async def f(x):
    return x * 2
async def main():
    async with asyncio.TaskGroup() as tg:
        t = [tg.create_task(f(i)) for i in range(3)]
    print([x.result() for x in t])
await main()`, ["[0, 1, 2]","[0, 2, 4]","[None, None, None]","InvalidStateError"], 1, "After the block all tasks are finished, so the results can be read at once."],
  ["t", "Explain in simple words how the specializing adaptive interpreter works.", "The interpreter watches instructions that run often. If a plus always gets two floats, or an attribute is always found at the same place, it replaces the general instruction in the running function by a special one. This begins with a cheap check and then takes the short way. If the check fails too often, it goes back. So code with stable types becomes faster without any change, and nothing is compiled to machine code."],
  ["t", "Your manager wants to upgrade to 3.11 because “everything becomes 25 % faster”. What do you say?", "The 25 % is an average over programs that calculate in Python. Our service mostly waits for the database, and there nothing changes. I would measure with our own load before I promise anything. The upgrade is still sensible: better tracebacks, groups of errors, a longer time with security fixes. Today I would go directly to 3.13 or 3.14, since the later versions contain all this and more."],
  ["t", "When do you use `add_note`, and when an own exception class?", "A note is for people: it tells the reader of a traceback which file or customer it was, and the type stays the same, so no caller has to change. An own class is for programs: if the caller has to react differently, it needs a type and attributes such as `e.shop`. Nobody should search for something in the text of a note. Both can be combined, the class for the decision and the notes for the details."],
  ["t", "Compare `except` and `except*`.", "`except` tests the type of the raised exception, and at most one branch runs. `except*` is made for groups: it takes out all fitting errors at every level, several branches can run, and the rest is raised again. It always gets a group, also for a single error. Both cannot be mixed in one `try`, and `return`, `break` and `continue` are not allowed in it. For ordinary code without groups I stay with `except`."],
  ["t", "What are the advantages of `TaskGroup` over `asyncio.gather`?", "The lifetime of the tasks is bound to the block. When it ends, all of them are finished or cancelled, so none runs on without an owner. If one fails, the others are cancelled and all errors are reported in a group. With `gather` the first error comes out while the others continue. `gather(return_exceptions=True)` is still practical if I want all results including the errors, and no task should be stopped."],
  ["t", "What does a library have to consider when it starts to raise ExceptionGroups?", "It changes its interface. Callers with `except ConnectionError` no longer catch anything, because a group arrives. So it is a breaking change and belongs in a new main version with a note in the changelog. If there is normally only one error, the library can unpack it and raise it directly. For several errors the group is right, and the documentation should show an example with `except*`."],
  ["t", "Why does `asyncio.timeout` turn a cancellation into a TimeoutError only at the end of the block?", "The only way to interrupt a waiting coroutine is to cancel it, which raises CancelledError at the `await`. Inside, all `finally` blocks run and connections are closed. At the end the context manager knows that it was the one who cancelled, and replaces the error by TimeoutError. If somebody else has cancelled, the CancelledError stays. So code inside must pass it on and not swallow it."],
  ["t", "How do you read settings from TOML if the program also has to run on Python 3.10?", "The package `tomli` has the same functions, and `tomllib` was made from it. I write `if sys.version_info >= (3, 11): import tomllib` and otherwise `import tomli as tomllib`, which type checkers understand as well. In the dependencies I add a marker: `tomli; python_version < \"3.11\"`. So newer versions install nothing additional. When 3.10 is dropped, both places are removed."],
  ["t", "What is structured concurrency, and why does it make programs easier to understand?", "Tasks get a block, as variables have a scope. They are started in it and all have ended when it is left. So I can read the code from top to bottom: after the block nothing is running that could change data. Errors go to the place that started the tasks and not into a log. Stopping also works from the outside to the inside. In Python this is `asyncio.TaskGroup`, and before that it was the package Trio."],
  ["t", "Why does Python limit the conversion between int and text to 4300 digits?", "The time for the conversion grows with the square of the number of digits. If a server takes a number from a request, one text of some megabytes could keep a processor busy for minutes. So conversions above the limit raise a ValueError. Calculating with large numbers is not affected, nor are hexadecimal texts. Whoever really needs it calls `sys.set_int_max_str_digits`, in a program that does not read foreign input."],
  ["c", "Sort the errors", "Write `run_all(jobs)`. `jobs` is a list of functions without arguments. Call all of them, even if some fail with an Exception. Without an error return the list of results. Otherwise raise an `ExceptionGroup(\"jobs\", errors)` with all errors; each error gets the note `\"job N\"` with its index.", `def run_all(jobs):
    return [job() for job in jobs]`, `assert run_all([lambda: 1, lambda: 2]) == [1, 2]
assert run_all([]) == []
seen = []
def bad(e):
    def f():
        seen.append(e)
        raise e
    return f
try:
    run_all([bad(ValueError("a")), lambda: seen.append("ok"), bad(KeyError("b"))])
except ExceptionGroup as g:
    assert [type(e) for e in g.exceptions] == [ValueError, KeyError]
    assert [e.__notes__ for e in g.exceptions] == [["job 0"], ["job 2"]]
    assert g.message == "jobs"
else:
    raise AssertionError("a group was expected")
assert len(seen) == 3, "all jobs must run"`, `def run_all(jobs):
    results, errors = [], []
    for i, job in enumerate(jobs):
        try:
            results.append(job())
        except Exception as e:
            e.add_note(f"job {i}")
            errors.append(e)
    if errors:
        raise ExceptionGroup("jobs", errors)
    return results`],
  ["c", "Handle only one kind", "Write `load(action, default)`. It calls `action()` and returns the result. If a group arrives that contains only ValueErrors (at any depth), it returns `default`. All other errors in the group must go on. A single ValueError also gives `default`.", `def load(action, default):
    try:
        return action()
    except ValueError:
        return default`, `def fail(e):
    def f():
        raise e
    return f
assert load(lambda: 5, 0) == 5
assert load(fail(ValueError("x")), 0) == 0
assert load(fail(ExceptionGroup("g", [ValueError(1), ExceptionGroup("h", [ValueError(2)])])), 7) == 7
try:
    load(fail(ExceptionGroup("g", [ValueError(1), OSError(2)])), 7)
except ExceptionGroup as g:
    assert [type(e) for e in g.exceptions] == [OSError], g.exceptions
else:
    raise AssertionError("the OSError must go on")`, `def load(action, default):
    result = default
    try:
        result = action()
    except* ValueError:
        pass
    return result`],
  ["c", "Settings with defaults", "Write `settings(text)`: read the TOML text and return a dictionary with `timeout` (float, default 5.0) and `shops` (sorted list of the names in the table `[shops]`, default empty). Broken TOML → `ValueError` with the message `\"broken settings\"`, without the original error as context to print.", `def settings(text):
    result = {"timeout": 5.0, "shops": []}
    for line in text.splitlines():
        key, value = line.split("=")
        result[key.strip()] = value
    return result`, `assert settings("") == {"timeout": 5.0, "shops": []}
assert settings("timeout = 2\\n[shops]\\nsouth = 'b'\\nnorth = 'a'") == {"timeout": 2.0, "shops": ["north", "south"]}
assert isinstance(settings("timeout = 2")["timeout"], float)
assert settings("# only a comment\\nother = 1") == {"timeout": 5.0, "shops": []}
try:
    settings("timeout = ")
except ValueError as e:
    assert str(e) == "broken settings", e
    assert e.__suppress_context__, "use \`from None\`"
else:
    raise AssertionError("ValueError expected")`, `import tomllib

def settings(text):
    try:
        data = tomllib.loads(text)
    except tomllib.TOMLDecodeError:
        raise ValueError("broken settings") from None
    return {"timeout": float(data.get("timeout", 5.0)), "shops": sorted(data.get("shops", {}))}`],
],
/* == end python-311 == */
/* == python-312 == */
'python-312': [
  ["m", "Why was `f\"{d[\"name\"]}\"` a syntax error before 3.12?", ["Dictionaries were not allowed in f-strings","The second quotation mark ended the text","The key had to be a number","f-strings were only allowed inside functions"], 1, "The text was first read like any other string. Now the parser reads the braces as normal code."],
  ["m", "Your library supports 3.11 and newer. May you use the same quotation marks inside an f-string?", ["Yes, the file is translated during installation","Yes, if the file has a `__future__` import","No, 3.11 reports a syntax error for the file","No, only in functions that 3.11 does not call"], 2, "A syntax error concerns the whole file, whether the line is executed or not."],
  ["m", "What does the T in `def first[T](items: list[T]) -> T:` mean?", ["Some type that is the same in all places","A global variable with the name T","Only types whose names begin with T","A parameter that must be passed in the call"], 0, "The checker finds it out from the call. At run time T has no influence on the result."],
  ["m", "What does `class Store[T: Tour]:` say?", ["T has the default value Tour","The class inherits from Tour","Exactly the type Tour is allowed, no subclass","T must be Tour or a subclass of it"], 3, "The colon gives the upper limit. A choice between several types is written as a tuple."],
  ["m", "What is different between `Route = list[int]` and `type Route = list[int]`?", ["The second one is faster at run time","The second one is an alias object, calculated late","The second one checks the elements","The first one is no longer allowed"], 1, "The statement says clearly that it is an alias, and the right side is only calculated when needed."],
  ["m", "`type Node = Leaf | None` stands above `class Leaf`. What happens?", ["A NameError when the line runs","Leaf is created as an empty class","It works, the right side is calculated later","It works only with quotation marks around Leaf"], 2, "Lazy evaluation: only `Node.__value__` needs the name."],
  ["m", "After `class Store[T]: ...` somebody writes `x: T = 5` in the module. What is right?", ["T is not known there","T is the last type that was used","T is the same as Any there","T is known, as with TypeVar"], 0, "The parameter lives only inside the class. With the old TypeVar the name was global."],
  ["m", "A method in a subclass is mistyped and carries `@override`. Who notices it?", ["Python, when the class is created","Python, when the method is called","The base class through `__init_subclass__`","A type checker such as mypy"], 3, "At run time the decorator only sets `__override__`. Without a checker it is a comment."],
  ["m", "What changed inside for list comprehensions in 3.12?", ["They run in a thread of their own","Their body runs inside the surrounding function","They return a generator first","The loop variable is now visible outside"], 1, "No hidden function is created and called. The loop variable stays private all the same."],
  ["m", "A profile of 3.12 no longer shows `<listcomp>`. Why?", ["The comprehension was skipped","The profiler does not support 3.12","It is no longer a call of its own","Comprehensions are written in C now"], 2, "Its time now belongs to the surrounding function. Compare profiles of different versions with care."],
  ["m", "What does “a GIL per interpreter” make possible?", ["Threads of one interpreter run at the same time","A program without any lock","Sharing objects between processes","Several interpreters in one process calculate at the same time"], 3, "Each one keeps a lock, but its own. Python without a GIL is a different project, which began in 3.13."],
  ["m", "Why is coverage with `sys.monitoring` much cheaper than with `sys.settrace`?", ["Places already seen can be switched off","It only measures every tenth line","It runs in a second process","It measures only functions, not lines"], 0, "The callback answers DISABLE. After that a loop runs almost at full speed."],
  ["m", "What does `itertools.batched(\"abcde\", 2)` give?", ["`[\"ab\", \"cd\", \"e\"]`","`[(\"a\", \"b\"), (\"c\", \"d\")]`","`(\"a\", \"b\"), (\"c\", \"d\"), (\"e\",)`","`(\"a\", \"c\", \"e\"), (\"b\", \"d\")`"], 2, "Tuples in order; the last one may be shorter. `strict=True` (3.13) would refuse that."],
  ["m", "`sum([0.1] * 10)` is 1.0 in 3.12, but a loop with `+=` gives 0.9999999999999999. Why?", ["`sum` rounds to 15 digits at the end","`sum` carries the lost digits along","`sum` calculates with Decimal inside","The loop has one round too few"], 1, "It is a compensated summation. Every single `+=` loses a little, and nobody keeps account."],
  ["m", "`pip install` ends with “No module named 'distutils'” on 3.12. What do you try first?", ["A newer version of the package","`pip install distutils`","Copying the folder from Python 3.11","Reinstalling Python 3.12"], 0, "Most packages have been repaired. Otherwise `setuptools` brings a replacement."],
  ["m", "A fresh environment on 3.12 fails with `import pkg_resources`. What is the lasting solution?", ["`pip install pkg_resources`","Always creating environments with `--system-site-packages`","`importlib.metadata` and `importlib.resources`","`python -m ensurepip --upgrade`"], 2, "setuptools is no longer installed by itself, and since version 82 it does not contain pkg_resources any more."],
  ["m", "What is dangerous about `datetime.utcnow()`?", ["It asks a server and may be slow","It returns only whole seconds","It returns the time of the last call","The object has no zone and is taken for local time"], 3, "`.timestamp()` then gives a wrong result. `datetime.now(UTC)` knows its zone."],
  ["m", "You replace `utcnow()` by `now(UTC)` in one place, and a TypeError appears elsewhere. Why?", ["Times with and without a zone cannot be compared","UTC is a text and not a zone","`now` accepts no argument in 3.12","Subtraction of times was removed"], 0, "So change all places together, also those that read stored values."],
  ["m", "Why does nobody see the SyntaxWarning for `\"\\d\"` in the container?", ["Warnings are not possible in containers","The files were already compiled during the build","`re` corrects the pattern silently","It is shown only on Windows"], 1, "It appears when the source is compiled. Run `python -W error -m compileall src` in the pipeline."],
  ["m", "In which order do you upgrade a program to 3.12?", ["New syntax, packages, warnings","Warnings, new syntax, packages","Packages, warnings, new syntax","Everything in one commit"], 2, "Without packages nothing starts. New syntax is optional and would hide the reason for an error."],
  ["o", `d = {"n": ["a", "b"]}
print(f"{"-".join(d["n"])} {f"{len(d["n"])}"}")`, ["a-b len","a-b 2","SyntaxError","['a', 'b'] 2"], 1, "Same marks and nested f-strings are allowed since 3.12."],
  ["o", `def first[T](x: list[T]) -> T:
    return x[0]
print(first([3, 4]), first("ab"), len(first.__type_params__))`, ["3 a 1","3 TypeError","3 a 0","[3] a 1"], 0, "Hints are not checked, so a text works as well. The function knows its type parameter."],
  ["o", `type A = Missing
print("ok", end=" ")
try:
    A.__value__
except NameError:
    print("NameError")`, ["NameError","ok None","ok NameError","ok"], 2, "The line itself calculates nothing. Only the access to `__value__` looks for the name."],
  ["o", `type P = tuple[int, int]
try:
    print(isinstance((1, 2), P), end=" ")
except TypeError:
    print("no class", end=" ")
print(P.__value__ == tuple[int, int])`, ["True True","False True","no class False","no class True"], 3, "The alias is an object of its own. The real type is in `__value__`."],
  ["o", `class Box[T]:
    kind = "box"
try:
    print(Box[int].kind, end=" ")
    print(T)
except NameError:
    print("no T")`, ["box ~T","box no T","int no T","no T"], 1, "T is visible only inside the class. `Box[int]` still reaches the attributes of the class."],
  ["o", `from typing import override
class A:
    def go(self):
        return "A"
class B(A):
    @override
    def gone(self):
        return "B"
print(B().go(), B().gone(), B.gone.__override__)`, ["A B True","B B True","TypeError","A B False"], 0, "Python does not check whether something is really overridden."],
  ["o", `x = "out"
r = [x for x in (1, 2)]
def f():
    a = 1
    return [sorted(locals()) for i in (0,)][0]
print(x, r, f())`, ["2 [1, 2] ['a', 'i']","out [1, 2] ['i']","out [1, 2] ['a', 'i']","out [1, 2] ['.0', 'i']"], 2, "The loop name does not get out. But `locals()` inside now shows the names of the function too."],
  ["o", `from itertools import batched
b = batched(range(5), 2)
print(next(b), list(b))`, ["[0, 1] [[2, 3], [4]]","(0, 1) [(0, 1), (2, 3), (4,)]","(0, 1) [(2, 3)]","(0, 1) [(2, 3), (4,)]"], 3, "It is an iterator, so the first group is used up. The rest contains the short last one."],
  ["o", `import warnings
with warnings.catch_warnings(record=True) as w:
    warnings.simplefilter("always")
    a = eval(r'"\\d"')
    b = eval(r'"\\n"')
print(len(w), len(a), len(b))`, ["2 2 2","1 2 1","1 1 1","0 2 1"], 1, "`\\d` is no escape, so both characters stay and a warning appears. `\\n` is one character."],
  ["o", `from datetime import datetime, UTC
a = datetime(2026, 1, 1, tzinfo=UTC)
b = datetime(2026, 1, 1)
print(a == b, end=" ")
try:
    print(a < b)
except TypeError:
    print("TypeError")`, ["True False","True TypeError","False TypeError","TypeError"], 2, "Equality only answers False. An order between a time with a zone and one without does not exist."],
  ["o", `def f[T: int](x: T) -> T:
    return x
t = f.__type_params__[0]
print(t, t.__bound__.__name__, f("a"))`, ["T int a","int int a","T None a","T int TypeError"], 0, "The limit is stored for the checker. The call with a text works at run time."],
  ["o", `n = 0.0
for _ in range(10):
    n += 0.1
print(sum([0.1] * 10) == 1.0, n == 1.0)`, ["False False","True True","False True","True False"], 3, "Since 3.12 `sum` corrects the rounding errors of floats. The loop does not."],
  ["t", "Explain the new syntax for generics to somebody who knows `TypeVar`.", "The parameter moves from a line at the top of the file to the function or class: `def first[T](items: list[T]) -> T`. No import, no `Generic[T]` as a base, and T is valid only there. A limit is written `[T: Base]`, a choice `[T: (int, str)]`. The checker finds the variance itself. For the checker both forms have the same meaning, but they cannot be mixed in one class. Ruff can convert most of it."],
  ["t", "When do you use `type X = …`, a normal assignment, `NewType` or a class?", "`type` is for a long hint that needs a name; it is calculated late and may refer to itself. A normal assignment is right if I also need the object at run time, for example in isinstance. `NewType` makes two kinds of int different for the checker, such as UserId and OrderId, without cost. A class or dataclass is right as soon as there is behaviour or a check. I choose the smallest one that expresses the difference."],
  ["t", "Is it a good idea to use everything that f-strings allow since 3.12?", "No. Same quotation marks and a `join` with a newline are a real gain, because helper variables disappear. But a condition, a comprehension and a nested f-string in one text are hard to read and to debug. I give the parts names in the lines before. For log messages I also keep the form with `%s`, because it is only put together when the level is active. And as long as 3.11 is supported, the old rules apply."],
  ["t", "What does `@override` bring in a large project?", "It makes the intention visible and checkable. If somebody renames a method in the base class, the checker shows every subclass that is still using the old name. Without it these methods would silently become dead code. With mypy's `explicit-override` or the Pyright setting the decorator can even be required for every overriding method. At run time it costs nothing, but without a checker in the pipeline it protects nobody."],
  ["t", "How do the GIL per interpreter and the free-threaded build differ?", "With several interpreters each has its own objects, modules and lock. They work in parallel because they share almost nothing, and data has to be sent between them. In the free-threaded build there is one interpreter without a lock, and threads work on the same objects, so the code must protect shared data itself. The first is similar to processes but lighter, the second is like threads in Java. Both need extensions that support them."],
  ["t", "Many projects failed to install on 3.12. What was the technical reason, and what do you learn from it?", "`distutils` was removed, and `venv` no longer installs setuptools. Packages that imported one of them without declaring it stopped, although their own code had not changed. I learn two things. Everything that is imported belongs into the dependencies, even if it seems to be always there. And a pipeline should create a fresh environment for each run, so that such hidden dependencies show up early and not on the server."],
  ["t", "How would you replace `utcnow()` in an application that stores times in a database?", "First I find out what the stored values mean: UTC without a zone. Then I decide on one form, times with a zone everywhere in the program. New values come from `datetime.now(UTC)`. When reading old ones I attach the zone with `replace(tzinfo=UTC)`, or let the database column do it. I change this at the border in one place, because mixing leads to TypeErrors. Tests with a fixed time in another zone find the forgotten places."],
  ["t", "Why are comprehensions faster in 3.12, and who may notice a difference in behaviour?", "Before, each one was a function of its own that had to be created and called. Now the body is part of the surrounding function, which helps most with short lists. The loop variable is still private. Tools notice it: there is no frame `<listcomp>` in tracebacks and profiles, and `locals()` inside contains more names. Code that walks through frames by a fixed number, for example a logging helper with a stack level, can be wrong by one."],
  ["t", "What is `sys.monitoring`, and why do you profit from it without using it yourself?", "It is an interface for tools that want to know what a program does: lines, calls, returns, exceptions. A tool chooses events and functions, and can switch off places that it has already seen. Therefore coverage and debuggers cost much less than with `sys.settrace`, which called a function for every line. I profit through shorter test runs, for example with coverage.py and `COVERAGE_CORE=sysmon`, and through debuggers with fast breakpoints."],
  ["t", "How do you make sure that warnings about future removals are noticed early?", "Deprecation warnings are only shown for `__main__` by default, so nobody sees them in a server. In pytest I set `filterwarnings = error` and allow single known exceptions from foreign packages with a comment. Syntax warnings appear only when compiling, so the pipeline also runs `python -W error -m compileall src`. A second run uses the next Python version and may fail at first. So a removal becomes a small task months before."],
  ["c", "Pages", "Write `pages(items, n)` as a generator for any iterable: lists with n elements each, the last one may be shorter. For n < 1 raise ValueError, already at the first `next`.", `def pages(items, n):
    for i in range(0, len(items), n):
        yield items[i:i + n]`, `assert list(pages([1, 2, 3, 4, 5], 2)) == [[1, 2], [3, 4], [5]]
assert list(pages((x for x in "abc"), 3)) == [["a", "b", "c"]], "generators too"
assert list(pages([], 3)) == []
from itertools import count
assert next(pages(count(), 3)) == [0, 1, 2], "endless iterables too"
try:
    next(pages([1], 0))
except ValueError:
    pass
else:
    raise AssertionError("n = 0 must be refused")`, `from itertools import batched

def pages(items, n):
    for group in batched(items, n):
        yield list(group)`],
  ["c", "A generic store", "Write `class Store[T]` with the new syntax. `Store(*items)`; `add(item)` returns the store itself; `first(default=None)` gives the first element or the default; `len(store)` works. Two stores must not share their elements.", `class Store:
    items = []

    def __init__(self, *items):
        self.items.extend(items)

    def add(self, item):
        self.items.append(item)

    def first(self, default=None):
        return self.items[0]

    def __len__(self):
        return len(self.items)`, `s = Store("a", "b")
assert len(s) == 2 and s.first() == "a"
assert s.add("c") is s, "add returns the store"
assert len(s) == 3
e = Store()
assert len(e) == 0, "stores must not share elements"
assert e.first() is None and e.first(5) == 5
assert Store(0).first(7) == 0, "0 is a real element"
assert len(Store.__type_params__) == 1, "use class Store[T]"
assert len(Store[int](1)) == 1`, `class Store[T]:
    def __init__(self, *items: T):
        self.items = list(items)

    def add(self, item: T):
        self.items.append(item)
        return self

    def first(self, default=None):
        return self.items[0] if self.items else default

    def __len__(self):
        return len(self.items)`],
  ["c", "Always with a zone", "Write `to_utc(value)`. It takes a `datetime` or an ISO text and returns a datetime in UTC. Without a zone the value means UTC. With another zone it is converted (same moment).", `from datetime import datetime, UTC

def to_utc(value):
    if isinstance(value, str):
        value = datetime.fromisoformat(value)
    return value.replace(tzinfo=UTC)`, `from datetime import datetime as D, timedelta as TD, timezone as TZ
r = to_utc("2026-01-02T10:00:00")
assert r == D(2026, 1, 2, 10, tzinfo=TZ.utc) and r.utcoffset() == TD(0)
r = to_utc("2026-01-02T10:00:00+02:00")
assert r.hour == 8 and r.utcoffset() == TD(0), r
r = to_utc(D(2026, 1, 2, 1, tzinfo=TZ(TD(hours=5, minutes=30))))
assert (r.day, r.hour, r.minute) == (1, 19, 30), r
assert to_utc(D(2026, 1, 2)).tzinfo is not None
assert to_utc("2026-01-02T10:00:00Z").hour == 10`, `from datetime import datetime, UTC

def to_utc(value):
    if isinstance(value, str):
        value = datetime.fromisoformat(value)
    if value.tzinfo is None:
        return value.replace(tzinfo=UTC)
    return value.astimezone(UTC)`],
],
/* == end python-312 == */
/* == python-313 == */
'python-313': [
  ["m", "A candidate says: “Since 3.13 Python has no GIL.” What is right?", ["True, the GIL was removed for everybody","True, but only on Linux","The normal build has it; a separate build can do without","The GIL was replaced by the JIT"], 2, "`python3.13t` is an additional program. Even in 3.15 the normal build has the GIL."],
  ["m", "In the free-threaded build `sys._is_gil_enabled()` suddenly returns True. What happened?", ["A C extension that is not ready was imported","More threads than cores were started","The program used `threading.Lock`","The first thread has ended"], 0, "Extensions must declare that they can live without the GIL. Otherwise it is switched on for safety."],
  ["m", "Eight threads each run `count += 1` a thousand times without a lock. What is true in the free-threaded build?", ["The result is always 8000","The interpreter crashes","A RuntimeError is raised","Additions are easily lost"], 3, "Read, add and write are three steps. That was never safe, but the GIL made the mistake rare."],
  ["m", "Why does one thread run more slowly in the free-threaded build?", ["It has to wait for the other cores","Counting references has become more expensive","Bytecode is no longer specialised","It uses smaller numbers"], 1, "The counters must also be right when several threads use an object. In 3.14 the loss is about 5 to 10 %."],
  ["m", "Which program gains nothing from the free-threaded build?", ["One that calculates checksums in Python in 8 threads","One that makes pictures smaller in 8 threads","One whose threads wait for the network","One that parses files in 8 threads"], 2, "While waiting, a thread has always released the GIL. Only calculating at the same time is new."],
  ["m", "How does the JIT of CPython create machine code?", ["It calls a C compiler for each function","It copies prepared pieces and fills in values","It loads finished code from PyPI","It translates the whole program at the start"], 1, "Copy-and-patch: the pieces were made when Python was built. This is quick, but the code is simple."],
  ["m", "What should you expect of the JIT at present?", ["Loops become ten times faster","Less memory use in every program","It is active if the computer has enough cores","It is off by default, and the gain is small"], 3, "Since 3.14 it is included in some installers and is switched on with `PYTHON_JIT=1`. It is a foundation."],
  ["m", "A program ends on 3.13 with “No module named 'telnetlib'”. What happened?", ["The module was removed with 18 others","Python was installed without network support","The module has to be enabled in `pyproject.toml`","It was renamed to `telnet`"], 0, "PEP 594 removed modules that hardly anybody maintained. The warning had been there since 3.11."],
  ["m", "What replaces `imghdr.what(path)` best?", ["`mimetypes.guess_type(path)`","`path.suffix`","A package such as `filetype` or Pillow","`cgi.parse_header`"], 2, "Only looking into the content helps. The name of a file can say anything."],
  ["m", "What does `locals()` return in a function since 3.13?", ["The real dictionary of the variables","A new, independent copy at each call","Only the arguments of the function","A read-only view"], 1, "PEP 667 defines this for all implementations. What you write into it is lost."],
  ["m", "`exec(\"rate = 3\")` in a function no longer creates a usable variable. What is the repair?", ["`global rate` in front of it","`exec(\"rate = 3\", locals())` and then reading `rate`","`eval` instead of `exec`","`ns = {}; exec(\"rate = 3\", {}, ns)` and then `ns[\"rate\"]`"], 3, "With an own dictionary it is clear where the result goes. This also works in older versions."],
  ["m", "Which statement about `frame.f_locals` in 3.13 is right?", ["Writing to it changes the real variable","It is a copy like `locals()`","It was removed","It contains only names of the module"], 0, "Debuggers needed this. For a stored state you therefore have to make a copy yourself."],
  ["m", "What must a class have to work with `copy.replace`?", ["The decorator `@dataclass`","The method `__copy__`","The method `__replace__`","An attribute `__slots__`"], 2, "Dataclasses, named tuples and dates have it already. Your own class can define it."],
  ["m", "`b = copy.replace(a, name=\"x\")`, and both have a list in the field `tags`. What is true?", ["`b.tags` is a new, empty list","`b.tags` is a deep copy","The call is refused because of the list","Both refer to the same list"], 3, "Fields that are not named are taken over as they are. `b.tags.append` changes a as well."],
  ["m", "What is the advantage of `@warnings.deprecated` over `warnings.warn` in the function?", ["The function becomes faster","Type checkers and editors see it without running the code","The function is removed automatically later","The warning is also shown to end users"], 1, "In addition the warning points to the caller, without a `stacklevel`."],
  ["m", "A TypedDict has `id: ReadOnly[int]`. The program runs `record[\"id\"] = 5`. What happens at run time?", ["A TypeError","A warning","The value is changed","The assignment is ignored"], 2, "A TypedDict is an ordinary dict. Only the type checker reports the line."],
  ["m", "How does `TypeIs[Photo]` differ from `TypeGuard[Photo]`?", ["The checker also learns something in the `else` branch","It is checked at run time","It is allowed only for classes, not for functions","It works only together with match"], 0, "If the function answers False, x is certainly not a Photo. TypeGuard says nothing about this case."],
  ["m", "Workers wait at `q.get()`, and `q.shutdown()` is called. The queue is empty. What happens?", ["They get None","They wait for the next element","Only one of them wakes up","Each one gets `queue.ShutDown`"], 3, "That is the difference to a special value, of which you need one for each worker."],
  ["m", "The script `queue.py` imports `queue` and gets an AttributeError. What does the new message help with?", ["It installs the missing module","It says that the script has the name of a standard module","It imports the right module automatically","It lists all modules in the folder"], 1, "The folder of the script comes first in the search path. Rename the file."],
  ["m", "In December 2026 your service runs on 3.13. What do you know about its support?", ["It ended in October 2026","It gets bugfix releases until October 2029","It gets only security fixes, until October 2029","It gets fixes as long as 3.14 exists"], 2, "Since 3.13 a version has two years of bugfixes and three of security fixes."],
  ["o", `def f():
    x = 1
    locals()["x"] = 2
    d = locals()
    y = 3
    return x, "y" in d
print(f())`, ["(2, True)","(1, True)","(2, False)","(1, False)"], 3, "Each call gives an independent copy. The later y is not in the older copy."],
  ["o", `def f():
    exec("a = 5")
    try:
        return a
    except NameError:
        return "no a"
print(f())`, ["no a","5","None","a"], 0, "The compiler looks for a global `a`, since nothing in the function assigns it. exec only wrote into a copy."],
  ["o", `ns = {}
exec("a = 2\\nb = a * 3", {}, ns)
print(sorted(ns.items()))`, ["[]","[('b', 6)]","[('a', 2), ('b', 6)]","NameError: name 'a' is not defined"], 2, "All names that the code assigns go to the dictionary that was passed for the locals."],
  ["o", `import sys
def poke():
    sys._getframe(1).f_locals["n"] += 10
def f():
    n = 1
    poke()
    poke()
    return n
print(f())`, ["1","21","11","KeyError"], 1, "`f_locals` is a direct view in 3.13. Writing to it changes the variable of the running function."],
  ["o", `import copy
from dataclasses import dataclass
@dataclass(frozen=True)
class S:
    w: int
    tags: list
a = S(1, [])
b = copy.replace(a, w=2)
b.tags.append("x")
print(a, b.w)`, ["S(w=1, tags=[]) 2","S(w=2, tags=['x']) 2","FrozenInstanceError","S(w=1, tags=['x']) 2"], 3, "The number is new, the list is shared. frozen protects only the fields themselves."],
  ["o", `import copy, datetime
print(copy.replace(datetime.date(2026, 1, 31), month=3), end=" ")
try:
    copy.replace({"a": 1}, a=2)
except TypeError:
    print("TypeError")`, ["2026-03-31 TypeError","2026-03-31 {'a': 2}","2026-01-31 TypeError","TypeError"], 0, "Dates have `__replace__`, dictionaries do not."],
  ["o", `import copy
class Box:
    def __init__(self, n):
        self.n = n
    def __replace__(self, /, **changes):
        return Box(changes.get("n", self.n) * 2)
print(copy.replace(Box(3)).n, copy.replace(Box(3), n=5).n)`, ["3 5","6 5","6 10","3 10"], 2, "`copy.replace` simply calls the method with the given names. What happens then is up to the class."],
  ["o", `import queue
q = queue.Queue()
q.put("a")
q.shutdown()
print(q.get(), end=" ")
for action in (q.get, lambda: q.put("b")):
    try:
        action()
    except queue.ShutDown:
        print("closed", end=" ")`, ["a None closed","a closed closed","closed closed closed","a closed"], 1, "The rest is delivered first. Afterwards both reading and writing raise ShutDown."],
  ["o", `import queue
q = queue.Queue()
q.put(1)
q.put(2)
q.shutdown(immediate=True)
try:
    print(q.get())
except queue.ShutDown:
    print("closed", q.qsize())`, ["1","2","closed 2","closed 0"], 3, "With `immediate=True` the elements that are still waiting are thrown away."],
  ["o", `import warnings
@warnings.deprecated("use g")
def f():
    return 1
with warnings.catch_warnings(record=True) as w:
    warnings.simplefilter("always")
    r = f() + f()
print(r, len(w), w[0].message, f.__deprecated__)`, ["2 2 use g use g","2 1 use g use g","2 2 use g True","0 2 use g use g"], 0, "The function still works. Each call warns, and the text is also stored in the attribute."],
  ["o", `class S[T = int]:
    def __init__(self):
        self.a = 1
    def go(self):
        self.b = 2
print(S.__type_params__[0].__default__.__name__, sorted(S.__static_attributes__))`, ["T ['a']","int ['a']","int ['a', 'b']","None ['a', 'b']"], 2, "The compiler collects all names that are assigned through self in the methods."],
  ["o", `def f():
    """
    One
      two
    """
print(repr(f.__doc__))`, ["'\\n    One\\n      two\\n    '","'\\nOne\\n  two\\n'","'One\\ntwo'","'One\\n  two'"], 1, "Since 3.13 the compiler removes the common indentation. The relative one remains."],
  ["t", "Explain to a colleague what the GIL protects and what changes without it.", "The GIL makes sure that only one thread executes Python code. This protects the interpreter itself, above all the reference counters. Without it the counters and the built-in containers have protection of their own, so the interpreter does not crash, and threads use several cores. My own sequences of steps were never protected by it. “Check and then change” needs a lock in both worlds, but without the GIL the mistake shows up much more often."],
  ["t", "How would you find out whether your service can run on the free-threaded build?", "I take 3.14 or 3.15, not 3.13, because the build is officially supported there. I install all dependencies and look for warnings that an extension switches the GIL on again. Then I run the tests, several times and with many threads. I measure with one thread, with all cores, and the memory. I also look for shared data without a lock in our code. Only if calculation in Python is the bottleneck is the effort worth it."],
  ["t", "What is the difference between the specializing interpreter, the JIT and the free-threaded build?", "The specializing interpreter has replaced bytecode with special bytecode since 3.11 and is always active. The JIT, an experiment since 3.13, turns hot parts into machine code by copying prepared pieces; it is off by default. Both make one thread faster. The free-threaded build removes the global lock, so that several threads can calculate at the same time; one single thread becomes a little slower. JIT and free threading cannot be combined yet."],
  ["t", "Your application uses `cgi`, `crypt` and `audioop`. Plan the way to 3.13.", "First I find all places, also in the packages, by running the tests with DeprecationWarning as an error on 3.12. For uploads I use what the web framework offers, or `multipart`. For passwords I take `argon2-cffi` and check old hashes at the next login. For audio there is `audioop-lts`. If time is short, `standard-cgi` is a bridge, but it is old, unmaintained code, so I note a date for its removal. All this can be done before the upgrade."],
  ["t", "Why did the behaviour of `locals()` in functions have to be defined anew?", "Local variables live in fixed places of a frame and not in a dictionary. `locals()` built one and stored it, and nobody could say when it was refreshed. With a debugger the same code behaved differently, and other implementations did it their own way. PEP 667 decided: in functions there is a new snapshot each time, and `frame.f_locals` is a view that really writes. So normal code is predictable, and debuggers can change variables reliably."],
  ["t", "When do you use `copy.replace`, and what do you watch out for?", "With unchangeable objects such as frozen dataclasses, dates or settings, where I need a second version with one field changed. It says clearly what is different, and mistyped names are an error. I remember that it is a shallow copy, so lists inside are shared; tuples are better there. For dataclasses the constructor runs again, so the checks run too, which I want. For dictionaries I write `{**d, \"k\": v}`."],
  ["t", "How do you retire a public function in a library without angering its users?", "I add the new function and let the old one call it. The old one gets `@deprecated` with a text that names the replacement and the version of the removal. So the editor shows it and the tests of the users warn. The changelog contains an example of the change. I keep the old function for at least one or two releases and remove it only in a new main version. For older Pythons the decorator comes from `typing_extensions`."],
  ["t", "What was difficult about ending worker threads, and what does `Queue.shutdown` improve?", "A worker blocks in `get()` and can only be woken by an element. So one put a special value into the queue for each worker, and had to know the exact number, also after errors. If one was missing, the program hung. `shutdown()` wakes all of them with an exception and refuses new work, while the rest is still done. With `immediate=True` the rest is dropped. The loop of the worker becomes a simple try with a break."],
  ["t", "What does `TypeIs` promise to the checker, and what happens if the function lies?", "`def is_photo(x: object) -> TypeIs[Photo]` promises: True means it is a Photo, False means it is none. So the checker narrows the type in both branches, as with isinstance. It does not check whether the function is right. If it answers True only for large photos, the checker wrongly believes in the `else` that x is no Photo at all. For such partial tests `TypeGuard` is the right choice, since it says nothing about False."],
  ["t", "Would you upgrade a service from 3.12 to 3.13 or go directly to 3.14, in December 2026?", "Directly to 3.14, if the packages are ready, and after a year they nearly always are. 3.13 gets only security fixes by now, 3.14 bugfixes until October 2027 and support until 2030. The work for the 19 removed modules is the same. I still read the What's New of both versions, since the changes add up. The tests first run on 3.12 with warnings as errors, then on 3.14 in the pipeline, then on one server."],
  ["c", "Rules in their own space", "Write `run_rule(source, **given)`. It executes the text as Python code, in which the given names are available, and returns a dictionary with only the names that the code has assigned (new or changed). It must work inside a function and must not touch the global names of your module.", `def run_rule(source, **given):
    exec(source)
    return locals()`, `assert run_rule("size = width * 2", width=5) == {"size": 10}
assert run_rule("width = width + 1", width=5) == {"width": 6}
assert run_rule("pass", a=1) == {}
marker = "mine"
run_rule("marker = 'theirs'")
assert marker == "mine", "global names must not change"
assert run_rule("a = [i * n for i in range(3)]", n=2) == {"a": [0, 2, 4]}`, `def run_rule(source, **given):
    ns = {}
    exec(source, dict(given), ns)
    return ns`],
  ["c", "Settings that check themselves", "Write a frozen dataclass `Size(width, height)` that refuses values below 1 with ValueError. Write `scaled(size, factor)`: a changed copy through `copy.replace`, both values multiplied and rounded down, but at least 1. The original stays unchanged.", `import copy
from dataclasses import dataclass

@dataclass
class Size:
    width: int
    height: int

def scaled(size, factor):
    size.width = int(size.width * factor)
    size.height = int(size.height * factor)
    return size`, `s = Size(300, 200)
t = scaled(s, 0.5)
assert (t.width, t.height) == (150, 100)
assert (s.width, s.height) == (300, 200), "the original must not change"
assert scaled(Size(3, 100), 0.1) == Size(1, 10)
for bad in ((0, 5), (5, -1)):
    try:
        Size(*bad)
    except ValueError:
        pass
    else:
        raise AssertionError("values below 1 must be refused")
try:
    s.width = 5
except AttributeError:
    pass
else:
    raise AssertionError("frozen=True is missing")`, `import copy
from dataclasses import dataclass

@dataclass(frozen=True)
class Size:
    width: int
    height: int

    def __post_init__(self):
        if self.width < 1 or self.height < 1:
            raise ValueError("values must be at least 1")

def scaled(size, factor):
    return copy.replace(size, width=max(1, int(size.width * factor)),
                        height=max(1, int(size.height * factor)))`],
  ["c", "Empty the queue", "Write `drain(q, handle)`: call `handle(item)` for each element until the queue has been shut down and is empty. Return the number of elements. Errors of `handle` must not stop the loop; count them and return `(done, failed)`.", `import queue

def drain(q, handle):
    done = 0
    while not q.empty():
        handle(q.get())
        done += 1
    return done`, `import queue as Q
q = Q.Queue()
for x in (1, 2, 0, 4):
    q.put(x)
q.shutdown()
out = []
assert drain(q, lambda x: out.append(8 // x)) == (3, 1)
assert out == [8, 4, 2]
e = Q.Queue()
e.shutdown()
assert drain(e, print) == (0, 0)
class Late(Q.Queue):
    "empty for a moment, but not closed yet"
    def __init__(self):
        super().__init__()
        self.rounds = [5, 6]
    def get(self, *a, **k):
        if self.rounds:
            return self.rounds.pop(0)
        raise Q.ShutDown
assert drain(Late(), lambda x: None) == (2, 0), "wait for ShutDown, do not ask empty()"`, `import queue

def drain(q, handle):
    done = failed = 0
    while True:
        try:
            item = q.get()
        except queue.ShutDown:
            return done, failed
        try:
            handle(item)
            done += 1
        except Exception:
            failed += 1`],
],
/* == end python-313 == */
/* == python-314 == */
'python-314': [
  ["m", "Why is a t-string better for HTML than an f-string?", ["It escapes all values automatically","It is faster","The receiving function can tell your text from foreign values","It can only contain valid HTML"], 2, "The syntax itself protects nothing. But because the parts stay separate, a function can treat each value."],
  ["m", "When are the expressions in `t\"{price * 2}\"` evaluated?", ["At once, when the line is executed","When the Template is converted to text","When somebody loops over it","Never, only their text is stored"], 0, "Only joining is missing. If a value should be calculated later, put a function in and let the receiver call it."],
  ["m", "A Template has two interpolations. How many entries does `strings` have?", ["One","Two","As many as there are non-empty texts","Three"], 3, "There is always one more, if necessary an empty one. When you loop over the Template, empty texts are left out."],
  ["m", "What changed for annotations in 3.14?", ["They are now checked at run time","They are evaluated only when somebody reads them","They are stored as strings","They are deleted after the import"], 1, "Python puts them into a hidden function. It runs on the first access to `__annotations__`."],
  ["m", "Which format of `get_annotations` do you take if some names exist only for the type checker, but you need real types for the others?", ["`Format.VALUE`","`Format.STRING`","`Format.FORWARDREF`","`from __future__ import annotations`"], 2, "VALUE fails with a NameError, STRING gives only text. FORWARDREF puts a marker in place of unknown names."],
  ["m", "What do you do with `from __future__ import annotations` in a project that needs at least 3.14?", ["Remove it, after testing the libraries that read hints","Keep it, or the hints are evaluated at once","It is a SyntaxError since 3.14","Replace it by `import annotationlib`"], 0, "It still works, but turns all hints into text. It is no longer needed and will disappear some day."],
  ["m", "What do two interpreters in the same process share?", ["All global variables","The imported modules","The GIL","The process, but no ordinary objects"], 3, "Each one has its own GIL, modules and variables. Data between them is copied."],
  ["m", "Which task suits an `InterpreterPoolExecutor`?", ["1,000 downloads at the same time","Calculations in pure Python on several cores","Changing one common list from four workers","Making one single function faster"], 1, "For waiting, threads or asyncio are enough. For a common list you would need threads."],
  ["m", "On Linux a worker of the `ProcessPoolExecutor` does not see a changed global variable after the upgrade to 3.14. Why?", ["Global variables were removed for workers","The variable is protected by a lock","The default start method is now forkserver, not fork","The worker runs in another interpreter of the same process"], 2, "The child no longer gets a copy of your running program. Pass the value as an argument or with `initializer`."],
  ["m", "Why was `fork` given up as the default?", ["It does not exist on Linux any more","It was slower than the other ways","It could not copy large lists","With threads it can copy a lock that stays locked for ever"], 3, "In the child only the calling thread goes on. A lock that another thread held is never released."],
  ["m", "A server program with asyncio hangs. How do you find out what the tasks are waiting for, without a restart?", ["`python -X importtime`","`python -m asyncio pstree PID`","`python -m pdb server.py`","`gc.collect()` in a second prompt"], 1, "It shows the tree of the tasks with files and lines. `pdb -p PID` is the second possibility."],
  ["m", "How do you forbid other programs to get in through `sys.remote_exec`?", ["`PYTHON_DISABLE_REMOTE_DEBUG=1` when starting","`sys.remote_exec = None` in the program","Impossible since 3.14","By removing pdb"], 0, "There is also `-X disable-remote-debug` and an option when building Python."],
  ["m", "Which line is a SyntaxError in 3.14?", ["`except ValueError, TypeError:`","`except (ValueError, TypeError) as e:`","`except ValueError, TypeError as e:`","`except* ValueError, TypeError:`"], 2, "With `as` the brackets are still required, so it is clear that e belongs to all of them."],
  ["m", "What does the new SyntaxWarning for `finally` warn about?", ["A missing `except`","An empty block","A `raise` in the block","A `return`, `break` or `continue` that leaves the block"], 3, "Such a jump swallows every exception that is on its way. That is nearly never intended."],
  ["m", "Why do databases like keys from `uuid7()` better than those from `uuid4()`?", ["They are shorter","New keys are at the end of the sorted index","They can never be equal","They are encrypted"], 1, "The first 48 bits are the time in milliseconds. Random keys land all over the index."],
  ["m", "For what is `uuid7()` a bad choice?", ["For the keys of an order table","For names of files","For a link that nobody must guess and whose time must stay secret","For entries from several servers"], 2, "Everyone can read the time from it. For secrets there is `secrets.token_urlsafe`."],
  ["m", "An article says: “Python 3.14 has an incremental garbage collector.” What do you say in December 2026?", ["It was only in 3.14.0 to 3.14.4 and was taken back","True for all 3.14 versions","True only for the free-threaded build","It is optional and has to be switched on"], 0, "In real programs the memory sometimes grew strongly. Since 3.14.5 the collector of 3.13 is used again."],
  ["m", "A script calls `asyncio.get_event_loop()` at the top level and fails on 3.14. What is the best repair?", ["`asyncio.set_event_loop(None)` before it","Install an older version of asyncio","Call it twice","Put the work into `async def main()` and call `asyncio.run(main())`"], 3, "The function no longer creates a loop silently. `asyncio.Runner` helps if you need several calls in the same loop."],
  ["m", "Which statement about the free-threaded build in 3.14 is right?", ["It is the default now","It is officially supported, but still a separate, optional build","It was removed again","It is only for Linux"], 1, "Whether it will become the only build one day has not been decided."],
  ["m", "What does `Path(\"book\").copy(\"backup\")` do if `book` is a folder?", ["It raises an IsADirectoryError","It copies only the empty folder","It creates a link","It copies the folder with everything in it"], 3, "`copy_into` puts it into an existing folder instead, and `move` moves it. Before, you needed `shutil.copytree`."],
  ["o", `name = "Mia"
t = t"Hi {name}!"
print(type(t).__name__, t.strings, t.values)`, ["Template ('Hi ', '!') ('Mia',)","str ('Hi ', '!') ('Mia',)","Template ('Hi ', 'Mia', '!') ()","Template ['Hi ', '!'] ['name']"], 0, "Both are tuples. `values` is a short way to the values of the interpolations."],
  ["o", `n = 2.5
i = t"{n * 2!r:>8}".interpolations[0]
print(i.value, i.expression, i.conversion, i.format_spec)`, ["     5.0 n * 2 r >8","5.0 n * 2 r >8","2.5 n * 2 !r :>8","5.0 n*2 None >8"], 1, "The value is calculated, conversion and format are only noted. Applying them is the job of the receiver."],
  ["o", `a, b = 1, 2
t = t"{a}{b}"
print(len(t.strings), len(list(t)))`, ["2 2","3 5","3 2","0 2"], 2, "`strings` has three empty texts. In the loop empty texts are skipped."],
  ["o", `def up(template):
    return "".join(p if isinstance(p, str) else str(p.value).upper() for p in template)
word = "tea"
print(up(t"a {word} b"), up(t"{word}{word}"))`, ["A TEA B TEATEA","a tea b teatea","a TEA b TEA","a TEA b TEATEA"], 3, "Your own texts stay as they are. Only the values are changed."],
  ["o", `def f(x: Nothing) -> int:
    return 1
print(f(0), end=" ")
try:
    f.__annotations__
except NameError:
    print("NameError")`, ["NameError","1 NameError","1 {'x': 'Nothing'}","1"], 1, "The definition and the call do not need the hint. Only reading evaluates it."],
  ["o", `from annotationlib import get_annotations, Format
class Node:
    next: Node
    value: Missing
print(get_annotations(Node, format=Format.STRING))`, ["{'next': 'Node', 'value': 'Missing'}","NameError: name 'Missing' is not defined","{'next': <class 'Node'>, 'value': 'Missing'}","{}"], 0, "STRING gives the source text without evaluating a single name."],
  ["o", `def f():
    for x in (1, 2):
        try:
            raise ValueError
        except TypeError, ValueError:
            print(x, end=" ")
f()`, ["SyntaxError","1","1 2","ValueError"], 2, "Without `as` no brackets are needed. The loop goes on after each caught error."],
  ["o", `import warnings
code = "def f():\\n    try:\\n        raise KeyError\\n    finally:\\n        return 'ok'"
ns = {}
with warnings.catch_warnings(record=True) as w:
    warnings.simplefilter("always")
    exec(code, ns)
print(ns["f"](), len(w))`, ["KeyError 1","ok 0","None 1","ok 1"], 3, "The return in finally swallows the KeyError. The warning comes while compiling, not at the call."],
  ["o", `try:
    print(list(map(pow, [2, 3], [2], strict=True)))
except ValueError:
    print("lengths differ", end=" ")
print(list(map(pow, [2, 3], [2])))`, ["[4] [4]","lengths differ [4]","lengths differ [4, 9]","[4, 1] [4]"], 1, "Without strict, map ends with the shortest list, silently."],
  ["o", `import heapq
h = [4, 9, 2]
heapq.heapify_max(h)
heapq.heappush_max(h, 7)
print(heapq.heappop_max(h), heapq.heappop_max(h), h[0])`, ["9 7 4","2 4 7","9 4 7","7 9 4"], 0, "The functions with `_max` keep the largest element at index 0."],
  ["o", `import uuid
a = uuid.uuid7()
b = uuid.uuid7()
print(a < b, a.version, uuid.uuid4().version)`, ["False 7 4","True 4 7","True 7 4","True 1 4"], 2, "The time comes first, and inside the same millisecond a counter keeps the order."],
  ["o", `from compression import zstd
data = b"abc" * 1000
p = zstd.compress(data)
print(type(p).__name__, len(p) < 100, zstd.decompress(p) == data)`, ["str True True","bytes False True","bytes True False","bytes True True"], 3, "Data that repeats becomes very small. Unpacking gives exactly the same bytes."],
  ["t", "Explain what a t-string is, and why it is not simply “a new f-string”.", "An f-string gives a finished text, and afterwards nobody can tell your parts from the inserted ones. A t-string gives a Template object: the fixed texts in `strings`, the values in `interpolations`, together with expression, conversion and format. Nothing is joined. A function that receives the Template decides: `html` escapes the values, `sql` turns them into parameters, a logger stores them as fields. The function can refuse ordinary strings, so that the unsafe way does not work."],
  ["t", "How would you build a safe `sql()` for t-strings, and what must it never do?", "I go through the Template. Your own texts go into the statement as they are, for each Interpolation I add a `?` and put the value into a list. The result is the pair of statement and parameters, which goes to `cursor.execute`. It must never insert the value itself as text, and it must refuse a normal str. Names of tables cannot be parameters; for them I check against a fixed list of allowed names."],
  ["t", "Why are annotations evaluated later since 3.14, and what did people do before?", "Hints were evaluated when the function or class was defined. A class could not mention itself, and imports only for hints cost time or led to circles. The way out was quotes, or the `__future__` line, which made all hints strings; libraries then had to guess the meaning of the text. Now a hidden function contains the expressions and runs only when somebody reads them. Readers can choose between values, markers for unknown names, and text."],
  ["t", "Threads, processes, interpreters: when do you take which?", "For waiting, for example for the network, I take threads or asyncio. For calculations in Python on several cores I take processes, the proven way with the best isolation: if one crashes, the others live on. Interpreters are the third way: also parallel, since each has its own GIL, but in one process and with less effort. They are new; C extensions must support them, and data is copied. If workers must share large objects, only threads in the free-threaded build really help."],
  ["t", "After the upgrade to 3.14 on Linux your process pool raises a PicklingError or a NameError. What happened, and what do you do?", "The default changed from fork to forkserver. The worker is no longer a copy of my running program, it imports the module anew. So functions and arguments must be picklable: no lambda, no local function. Variables that I set at run time are missing. I pass them as arguments or with `initializer`, put the start under `if __name__ == \"__main__\"`, and test on every system. `get_context(\"fork\")` is only a bridge, because it is dangerous with threads."],
  ["t", "Your service hangs in production. How do you proceed with 3.14?", "Before a restart I look inside. For asyncio `python -m asyncio pstree PID` shows which task waits for which, with lines. For other programs I connect with `python -m pdb -p PID` and look at the stack and a few variables, then I leave again quickly, since the program stands still meanwhile. I need the same Python version and the rights over the process. If it is stuck in C code, a tool such as py-spy is the better choice. Then I write down the finding and restart."],
  ["t", "Is `sys.remote_exec` a security problem? Give a reasoned answer.", "It lets another process execute code in mine. But only someone with the rights over this process can do it, and such a person could have read its memory before as well, with a normal debugger. So it does not open a door for strangers. In a container with several services, or where rules demand it, I still switch it off with `PYTHON_DISABLE_REMOTE_DEBUG=1`, since every power that nobody uses is a risk. Then I also lose the help when something hangs."],
  ["t", "What is wrong with `return` in `finally`? Show the harm with an example.", "`finally` runs also while an exception is on its way. A `return` there ends the function normally, and the exception disappears without a trace. If `save()` fails because the disk is full and `finally: return True` follows, the caller believes that all is well. The same applies to break and continue. Since 3.14 the compiler prints a SyntaxWarning. The repair is to put the return after the block, or to catch the specific error in an `except`."],
  ["t", "What do you learn from the story of the incremental garbage collector?", "It promised short pauses, was praised in 3.14.0, and on real servers the memory grew. In 3.14.5 the old collector came back. I learn three things. Benchmarks do not replace real load, so I measure memory and response times on one server first. Small releases can change behaviour, so I read their notes and pin the exact version. And articles become outdated: before I claim something in an interview or a design, I look at the current documentation."],
  ["t", "Would you replace gzip by zstd everywhere? Discuss.", "For my own archives and caches yes: at the same size it is much quicker, and it is in the standard library since 3.14. For files that others receive I ask first whether they can read it; gzip is understood everywhere. For answers over HTTP the browser says in `Accept-Encoding` what it knows, so I offer both. If the program must also run on older versions, I need the package `backports.zstd`. And data that is already compressed, such as JPEG, gains nothing from either."],
  ["c", "Safe HTML", "Write `html(template)` for t-strings. Your own texts stay, values are escaped with `html.escape`. A value that is itself a Template is processed in the same way (nested), a list or tuple of values is put together one after the other. Conversion (`!r`, `!s`, `!a`) and format must be applied to ordinary values. An ordinary str as the argument raises TypeError.", `def html(template):
    return "".join(str(p if isinstance(p, str) else p.value) for p in template)`, `evil = "<b>x</b>"
assert html(t"<p>{evil}</p>") == "<p>&lt;b&gt;x&lt;/b&gt;</p>"
assert html(t"{3.14159:.2f}|{evil!r}") == "3.14|&#x27;&lt;b&gt;x&lt;/b&gt;&#x27;"
rows = [t"<li>{n}</li>" for n in ("a", "<")]
assert html(t"<ul>{rows}</ul>") == "<ul><li>a</li><li>&lt;</li></ul>"
assert html(t"<div>{t'<i>{evil}</i>'}</div>") == "<div><i>&lt;b&gt;x&lt;/b&gt;</i></div>"
assert html(t"") == ""
try:
    html("<p>")
except TypeError:
    pass
else:
    raise AssertionError("an ordinary str must be refused")`, `from html import escape
from string.templatelib import Template, convert

def _value(value, conversion, spec):
    if isinstance(value, Template):
        return html(value)
    if isinstance(value, (list, tuple)):
        return "".join(_value(v, conversion, spec) for v in value)
    return escape(format(convert(value, conversion), spec))

def html(template):
    if not isinstance(template, Template):
        raise TypeError("html() needs a t-string")
    return "".join(p if isinstance(p, str) else _value(p.value, p.conversion, p.format_spec)
                   for p in template)`],
  ["c", "Statement and parameters", "Write `sql(template)`. It returns a pair: the statement with `?` in place of each value, and the tuple of the values. A list or tuple as a value becomes `?, ?, …` with one question mark for each element; an empty one raises ValueError. An ordinary str raises TypeError.", `def sql(template):
    text = "".join(p if isinstance(p, str) else repr(p.value) for p in template)
    return text, ()`, `name = "Mia'; DROP TABLE book; --"
assert sql(t"SELECT * FROM book WHERE name = {name}") == ("SELECT * FROM book WHERE name = ?", (name,))
ids = [3, 4, 5]
assert sql(t"DELETE FROM book WHERE id IN ({ids}) AND name = {name}") == \\
    ("DELETE FROM book WHERE id IN (?, ?, ?) AND name = ?", (3, 4, 5, name))
assert sql(t"SELECT 1") == ("SELECT 1", ())
for bad, error in ((t"IN ({[]})", ValueError), ("SELECT 1", TypeError)):
    try:
        sql(bad)
    except error:
        pass
    else:
        raise AssertionError(f"{error.__name__} expected")
import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE book (id, name)")
db.execute(*sql(t"INSERT INTO book VALUES ({1}, {name})"))
assert db.execute(*sql(t"SELECT id FROM book WHERE name = {name}")).fetchall() == [(1,)]
db.close()`, `from string.templatelib import Template

def sql(template):
    if not isinstance(template, Template):
        raise TypeError("sql() needs a t-string")
    text, values = [], []
    for part in template:
        if isinstance(part, str):
            text.append(part)
        elif isinstance(part.value, (list, tuple)):
            if not part.value:
                raise ValueError(f"{part.expression} is empty")
            text.append(", ".join("?" * len(part.value)))
            values.extend(part.value)
        else:
            text.append("?")
            values.append(part.value)
    return "".join(text), tuple(values)`],
  ["c", "Hints that nobody can resolve", "Write `open_names(obj)`. It returns a sorted list of the names of parameters or fields (also `\"return\"`) whose annotation contains an unknown name, because of a typing mistake for example. Known hints do not appear, and the function must never raise NameError. Look at each hint separately.", `def open_names(obj):
    try:
        obj.__annotations__
        return []
    except NameError as e:
        return [e.name]`, `def f(a: int, b: Strr, c: "int", d: list[Bookk]) -> Nonee: ...
assert open_names(f) == ["b", "d", "return"]
class Node:
    next: Node
    names: list[str]
    other: Missing | None
assert open_names(Node) == ["other"]
def g(x, y: str = ""): ...
assert open_names(g) == []`, `from annotationlib import Format, get_annotations

def open_names(obj):
    wrong = []
    space = vars(__import__("builtins")) | getattr(obj, "__globals__", globals())
    if isinstance(obj, type):
        space = space | {obj.__name__: obj}
    for name, text in get_annotations(obj, format=Format.STRING).items():
        try:
            eval(text, dict(space))
        except NameError:
            wrong.append(name)
    return sorted(wrong)`],
],
/* == end python-314 == */
/* == python-315 == */
'python-315': [
  ["m", "What exactly happens in the line `lazy import json`?", ["The module is loaded in the background by a thread","The name is bound to a placeholder, nothing is loaded","The file is read but not executed","Only the names that are used later are loaded"], 1, "The first use of the name loads the module completely and replaces the placeholder."],
  ["m", "Where is `lazy import` allowed?", ["Everywhere an import is allowed","Only in functions","Only at the level of the module, outside of try blocks","Only in the file `__main__.py`"], 2, "In functions, classes and try blocks it is a SyntaxError. So it is always clear when an error can come."],
  ["m", "Which import should NOT be lazy?", ["A module that enters plugins in a list when it is imported","A large library that only one command needs","A module used only for type hints","A module that is used by a rare error path"], 0, "If nobody touches the name, the module never runs, and the plugins are missing silently."],
  ["m", "A library supports 3.13 to 3.15 and wants lazy imports where possible. What is right?", ["`if sys.version_info >= (3, 15): lazy import x`","`lazy import x` in a try block","It is not possible","`__lazy_modules__ = [\"x\"]` and an ordinary `import x`"], 3, "The keyword is a SyntaxError on 3.14 already when the file is compiled, so an `if` does not help."],
  ["m", "What does `python -X lazy_imports=all tool.py` do?", ["It loads all modules at once","It makes the ordinary imports at module level lazy, also those in packages","It checks only whether lazy imports would be possible","It works only for the standard library"], 1, "It is good for a first measurement. Then test thoroughly, since packages may depend on the order of imports."],
  ["m", "When can a frozendict be a key in another dictionary?", ["Always","Only if it is empty","If all its keys and values are hashable","Never, but it can be in a set"], 2, "With a list as a value `hash()` raises a TypeError, exactly as with a tuple that contains a list."],
  ["m", "Which test accepts dict, frozendict and MappingProxyType?", ["`isinstance(x, collections.abc.Mapping)`","`isinstance(x, dict)`","`type(x) in (dict, frozendict)`","`issubclass(x, frozendict)`"], 0, "frozendict is not a subclass of dict. The abstract class describes what you really need: reading."],
  ["m", "What is better about `sentinel(\"MISSING\")` than `object()`?", ["It counts as false","Two of them with the same name are identical","It needs less memory","It has a readable repr, survives copying and can be used in type hints"], 3, "Two calls with the same name still give two objects. So create it once and compare with `is`."],
  ["m", "Why is `if hotel:` wrong when `hotel` has the default `MISSING = sentinel(\"MISSING\")`?", ["A sentinel raises an error in `if`","A sentinel counts as true, and None or \"\" count as false","`if` compares with `==`","It is right"], 1, "Only `if hotel is not MISSING:` asks whether something was given."],
  ["m", "Which encoding does `open(\"a.txt\")` use on 3.15?", ["That of the system","ASCII","UTF-8, on all systems","It guesses from the content"], 2, "`encoding=\"locale\"` takes the one of the system. Best always say what you mean."],
  ["m", "An old program wrote its files on a German Windows without `encoding`. What do you do before the change to 3.15?", ["Read them with `encoding=\"cp1252\"`, or convert them once to UTF-8","Nothing, 3.15 recognises them","Save them with `errors=\"ignore\"`","Set `PYTHONUTF8=1`"], 0, "The ö is a single byte 0xF6 there, not valid UTF-8. `errors=\"ignore\"` would silently delete letters."],
  ["m", "What does `[*row for row in table]` do?", ["It copies the table deeply","It transposes the table","It unpacks all levels","It puts the elements of all rows into one list"], 3, "It is the same as `[x for row in table for x in row]`, exactly one level."],
  ["m", "What distinguishes a sampling profiler from cProfile?", ["It counts every call exactly","It looks at the stack at intervals and hardly slows the program down","It works only with asyncio","It needs changes in the code"], 1, "So the picture is not distorted, but very rare calls may be missing from it."],
  ["m", "A server calculates a lot in one thread and others wait for the GIL. Which option shows who holds it?", ["`--mode wall`","`--mode exception`","`--async-aware`","`--mode gil`"], 3, "wall also counts waiting, cpu only calculating. gil shows the time in which a thread holds the lock."],
  ["m", "Which statement about the JIT in 3.15 is right?", ["It is off by default and gives about 7 to 12 per cent on average","It is on for everybody","It was removed because of memory problems","It makes every program at least twice as fast"], 0, "Single programs can even become slower. Measure with your own load, with `PYTHON_JIT=1`."],
  ["m", "Why does `datetime.strptime(\"29.02.\", \"%d.%m.\")` raise a ValueError in 3.15?", ["`%m` was removed","`%d` is no longer allowed without a year","The text ends with a point","February has 28 days"], 1, "Without a year it is open whether 29 February exists. Add a year to the text and to the format."],
  ["m", "Which name says best what `re.match` does?", ["`re.search`","`re.fullmatch`","`re.prefixmatch`","`re.findall`"], 2, "It looks only at the start of the text. In 3.15 this name was added, and `match` remains."],
  ["m", "A colleague writes `[1, 2].push(3)`. What does the message of 3.15 say in addition?", ["That push needs two arguments","That JavaScript code cannot be run","A link to the documentation","“Did you mean '.append'?”"], 3, "There is a table of usual names from JavaScript, Java, Ruby and C#."],
  ["m", "How do you find out on 3.14 what will break on 3.15?", ["Run the tests with `-W error::DeprecationWarning`","Run the tests with `-O`","Use `python -m compileall`","It is not possible before the upgrade"], 0, "Nearly everything that is removed gave a warning before. As an error it cannot be overlooked."],
  ["m", "For whom is `lazy import` worth most?", ["For a server that runs for months","For a loop that calculates for an hour","For a command that is called often and runs briefly","For a notebook with one import"], 2, "There the start is a large part of the whole time. A server even prefers to see errors at the start."],
  ["o", `import sys
lazy import colorsys
a = "colorsys" in sys.modules
colorsys.rgb_to_hsv
print(a, "colorsys" in sys.modules)`, ["True True","False True","False False","True False"], 1, "Even just naming an attribute is a use. Then the module is loaded.", {"py":"3.15"}],
  ["o", `lazy import not_there
print("start", end=" ")
try:
    not_there.run()
except ModuleNotFoundError:
    print("missing")`, ["missing","start","ModuleNotFoundError","start missing"], 3, "The import line says nothing. The error comes at the use, and there it can be caught.", {"py":"3.15"}],
  ["o", `d = frozendict(a=1)
e = d | {"b": 2}
print(type(e).__name__, len(d), isinstance(e, dict))`, ["frozendict 1 False","dict 1 True","frozendict 2 False","dict 2 True"], 0, "`|` makes a new frozendict. The old one stays as it was, and neither is a dict.", {"py":"3.15"}],
  ["o", `d = frozendict(tags=[])
d["tags"].append("x")
try:
    hash(d)
except TypeError:
    print(d["tags"], "no hash")`, ["[] no hash","TypeError","['x'] no hash","['x']"], 2, "Only the outer level is frozen. Because of the list there is no hash.", {"py":"3.15"}],
  ["o", `A = sentinel("A")
B = sentinel("A")
print(A, A is B, bool(A))`, ["A True True","sentinel A False","<sentinel A> False True","A False True"], 3, "The name is only for display. Every call creates its own object, and it counts as true.", {"py":"3.15"}],
  ["o", `words = ["ab", "c"]
print([*w for w in words], len({*w for w in ("aa", "a")}))`, ["['ab', 'c'] 2","['a', 'b', 'c'] 1","['a', 'b', 'c'] 3","SyntaxError"], 1, "Strings are unpacked into letters. The set keeps each letter only once.", {"py":"3.15"}],
  ["o", `parts = [{"a": 1}, {"a": 2, "b": 3}]
print({**p for p in parts})`, ["{'a': 2, 'b': 3}","{'a': 1, 'b': 3}","[{'a': 1}, {'a': 2, 'b': 3}]","{'a': [1, 2], 'b': 3}"], 0, "Later values win, as in `{**x, **y}`.", {"py":"3.15"}],
  ["o", `import re
print(bool(re.match("me", "rome")), bool(re.search("me", "rome")), bool(re.match("ro", "rome")))`, ["True True True","False False True","False True True","False True False"], 2, "match looks only at the start. That is why it has the second name prefixmatch in 3.15."],
  ["o", `print("ö".encode("cp1252"), len("ö".encode("utf-8")), "ö".encode("utf-8").decode("cp1252"))`, ["b'\\xf6' 1 ö","b'\\xc3\\xb6' 2 ö","b'\\xf6' 2 ö","b'\\xf6' 2 Ã¶"], 3, "One byte in cp1252, two in UTF-8. Read with the wrong table, two bytes become two letters."],
  ["o", `try:
    b"K\\xf6ln".decode("utf-8")
except UnicodeDecodeError as e:
    print(e.start, b"K\\xf6ln".decode("utf-8", errors="replace"))`, ["0 Köln","1 K�ln","1 Kln","1 K?ln"], 1, "The byte at position 1 is not valid. `replace` puts the sign U+FFFD there, and the letter is lost."],
  ["o", `days = [[1, 2], [], [3]]
print([x for d in days for x in d], [x for d in days if len(d) > 1 for x in d])`, ["[1, 2, 3] [1, 2]","[1, 2, [], 3] [1, 2]","[[1, 2], [3]] [[1, 2]]","[1, 2, 3] [1, 2, 3]"], 0, "The old form has room for a condition between the two `for`. An empty list adds nothing."],
  ["o", `from types import MappingProxyType
base = {"days": 3}
view = MappingProxyType(base)
base["days"] = 7
print(view["days"], isinstance(view, dict))`, ["3 False","7 True","7 False","TypeError"], 2, "A MappingProxyType is only a view. Whoever has the original can change it; a frozendict has no original."],
  ["t", "Explain how `lazy import` works and what it postpones.", "The line binds the name to a small placeholder object. Only the first use searches, compiles and executes the module, and the real module takes its place. So the start of short programs becomes quicker. But everything else is postponed too: a missing package is noticed only at the use, and side effects such as registering plugins or setting up logging happen late or never. For a server I want errors at the start, so I use it mainly for tools and heavy, rare modules."],
  ["t", "Your command needs half a second for `--help`. How do you proceed, on 3.15 and on older versions?", "First measure: `python -X importtime tool.py --help` lists the time for each import. On 3.15 I try `-X lazy_imports=all` to see what is possible, then I put `lazy` in front of the heavy imports and leave out modules with side effects. On older versions I move the imports into the functions that need them. For a library for several versions there is `__lazy_modules__`. Finally a test checks that heavy modules are not in `sys.modules` after `--help`."],
  ["t", "Compare frozendict, MappingProxyType and a frozen dataclass.", "A frozendict is a value of its own: nobody can change it, and it is hashable if its contents are. A MappingProxyType is only a view on a dict; whoever has the original can still change it. It exists since 3.3. A frozen dataclass has fixed, named fields, hints and checks, so I take it if the names are known in advance. frozendict suits free keys, for example headers or filters. In all three a list inside can still be changed."],
  ["t", "What is a sentinel for, and why is None often not enough?", "A sentinel stands for “nothing was given”. If None is a proper value, for example “delete the hotel”, it cannot mean “leave it as it is” at the same time. `object()` was the usual trick, but it has an ugly repr in the help and becomes another object with deepcopy or pickle. `sentinel(\"MISSING\")` has a readable name, stays identical and may be used in type hints. I create it once in the module and compare only with `is`."],
  ["t", "Your company changes from 3.13 on Windows to 3.15. What do you look at concerning files?", "`open` without an encoding used cp1252 on our computers, now it is UTF-8. New files are therefore compatible with Linux, but old ones with ö or € can no longer be read, or a program that expects cp1252 gets strange letters. I run the tests on 3.13 with `-X warn_default_encoding` and add an encoding at every place found. The old files I convert once, with a backup. If another program demands cp1252, I say so explicitly."],
  ["t", "How does a sampling profiler work, and what can it not tell you?", "It looks at the stack of the program at fixed intervals, for example a thousand times a second, and counts which function is there. Functions with many hits take much time. The program is hardly slowed down, so I may attach it to a real server. It does not know how often a function was called, and very short or rare events may be missed. For numbers of calls I use `profiling.tracing`, for one line `timeit`. Few samples also mean uncertain numbers."],
  ["t", "What would you answer to someone who says: “With the JIT in 3.15 Python is finally fast”?", "The gain is real, about 7 to 12 per cent on average over many programs, but it is off by default and still called experimental. Some programs become slower. Whether it helps depends on what the program does: with hot loops in pure Python more, with waiting for a database or calculating in NumPy hardly at all. I would measure with my own load, with and without `PYTHON_JIT=1`. A better algorithm, or not importing ten unused modules, usually brings much more."],
  ["t", "Should a library use the new syntax of 3.15 in December 2026?", "Not yet, if it supports older versions. `lazy import` and `[*x for x in xs]` are SyntaxErrors on 3.14 as soon as the file is read, and no `if` helps. A library supports versions for as long as its users need them, usually until their end. For lazy imports there is `__lazy_modules__`, for frozendict a check with a replacement. An application whose Python I choose myself may use everything at once, provided all packages are ready."],
  ["t", "How do you prepare a project for 3.15 while 3.14 is still running in production?", "I let the tests run on 3.14 with DeprecationWarnings as errors and repair the places, such as `%d` without a year or `sqlite3.connect` with positional arguments. Then I add 3.15 as a second version in the pipeline; it may fail at first. It shows which packages have no files yet. When both are green, I measure memory and times on one server. Only then the others follow. The new syntax is used last, when nobody has to go back any more."],
  ["t", "Why is `[*x for x in lists]` more than a matter of taste? Name advantages and limits.", "With two `for` many people write the wrong order, and it has to be thought through at each reading. The star says directly: unpack each one. It also fits with `[*a, *b]`, which everybody knows, and works in the same way for sets, generators and, with two stars, dictionaries. Limits: only one level, strings become letters, and for a condition on the inner elements you still need the old form. And it demands 3.15, so it is not for libraries yet."],
  ["c", "Merge like the new syntax", "Your code must still run on 3.14. Write `flat(lists)` like `[*x for x in lists]` and `merge(dicts)` like `{**d for d in dicts}`. Both also accept generators, and the arguments must not be changed. A str inside `lists` raises TypeError, since letters are never wanted here.", `def flat(lists):
    first = lists[0]
    for x in lists[1:]:
        first += x
    return first

def merge(dicts):
    out = dicts[0]
    for d in dicts:
        out.update(d)
    return out`, `a, b = [1, 2], (3,)
assert flat([a, b, []]) == [1, 2, 3]
assert a == [1, 2], "the arguments must not be changed"
assert flat(x for x in [[1], [2]]) == [1, 2]
assert flat([]) == []
p, q = {"a": 1}, {"a": 2, "b": 3}
assert merge([p, q]) == {"a": 2, "b": 3} and p == {"a": 1}
assert merge(iter([p])) == p and merge([p]) is not p
assert merge([]) == {}
try:
    flat([[1], "ab"])
except TypeError:
    pass
else:
    raise AssertionError("a str must be refused")`, `def flat(lists):
    out = []
    for part in lists:
        if isinstance(part, str):
            raise TypeError("a str is not a list of elements")
        out.extend(part)
    return out

def merge(dicts):
    out = {}
    for d in dicts:
        out.update(d)
    return out`],
  ["c", "Not given, or None?", "Write a class `Sentinel(name)` for versions before 3.15 and create `MISSING` with it. The repr is the name, `copy` and `deepcopy` give the same object, and `bool()` raises a TypeError, so that nobody writes `if hotel:` by mistake. Then write `change(plan, hotel=MISSING, days=MISSING)`: a new dictionary in which only what was given is changed. None is a real value.", `MISSING = None

def change(plan, hotel=MISSING, days=MISSING):
    if hotel:
        plan["hotel"] = hotel
    if days:
        plan["days"] = days
    return plan`, `import copy
plan = {"hotel": "Sole", "days": 3}
assert change(plan) == plan and change(plan) is not plan
assert change(plan, hotel=None) == {"hotel": None, "days": 3}
assert change(plan, days=0) == {"hotel": "Sole", "days": 0}
assert plan == {"hotel": "Sole", "days": 3}, "the original must not change"
assert repr(MISSING) == "MISSING"
assert copy.deepcopy([MISSING])[0] is MISSING and copy.copy(MISSING) is MISSING
assert Sentinel("A") is not Sentinel("A")
try:
    bool(MISSING)
except TypeError:
    pass
else:
    raise AssertionError("bool(MISSING) must raise TypeError")`, `class Sentinel:
    def __init__(self, name):
        self._name = name
    def __repr__(self):
        return self._name
    def __copy__(self):
        return self
    def __deepcopy__(self, memo):
        return self
    def __bool__(self):
        raise TypeError(f"compare {self._name} with 'is'")

MISSING = Sentinel("MISSING")

def change(plan, hotel=MISSING, days=MISSING):
    new = dict(plan)
    if hotel is not MISSING:
        new["hotel"] = hotel
    if days is not MISSING:
        new["days"] = days
    return new`],
  ["c", "Read old and new files", "Write `read_text(data, old=\"cp1252\")`. `data` are the bytes of a file. If they are valid UTF-8, decode them as UTF-8, otherwise with the old encoding. A byte order mark at the start of a UTF-8 file must not appear in the text, and `\\r\\n` becomes `\\n`. Return `(text, encoding)`, with `\"utf-8\"` or the name of the old encoding.", `def read_text(data, old="cp1252"):
    return data.decode("utf-8", errors="ignore"), "utf-8"`, `assert read_text("Köln\\r\\nRom".encode("utf-8")) == ("Köln\\nRom", "utf-8")
assert read_text("Köln €".encode("cp1252")) == ("Köln €", "cp1252")
assert read_text(b"\\xef\\xbb\\xbfRome") == ("Rome", "utf-8")
assert read_text(b"") == ("", "utf-8")
assert read_text("Łódź".encode("cp1250"), old="cp1250") == ("Łódź", "cp1250")
assert read_text("a\\r\\nö".encode("cp1252"))[0] == "a\\nö"`, `def read_text(data, old="cp1252"):
    try:
        text, encoding = data.decode("utf-8-sig"), "utf-8"
    except UnicodeDecodeError:
        text, encoding = data.decode(old), old
    return text.replace("\\r\\n", "\\n"), encoding`],
],
/* == end python-315 == */
/* == upgrading-python == */
'upgrading-python': [
  ["m", "It is December 2026, and a server program is to leave 3.9. Which target do you choose as a rule?", ["3.10, the next one","3.15, always the newest","3.14, about a year old and supported by most packages","3.13, because it gets the most bugfixes"], 2, "3.10 has ended in October 2026, 3.13 gets only security fixes, and for 3.15 some packages are still missing."],
  ["m", "You go from 3.9 straight to 3.14. What must you read?", ["The porting sections of 3.10, 3.11, 3.12, 3.13 and 3.14","Only the one of 3.14","Only the changelog of your packages","Nothing if the tests are green"], 0, "What was removed adds up. `distutils` went in 3.12, and the page of 3.14 no longer mentions it."],
  ["m", "Where does Python show a DeprecationWarning by default?", ["Everywhere","Nowhere","In all of your own modules","Only if the call is directly in `__main__`"], 3, "In imported modules it is ignored, so that users are not disturbed. Test tools such as pytest show it."],
  ["m", "What does `-W error::DeprecationWarning` do?", ["It writes the warnings into a file","Each such warning becomes an exception","It hides them","It removes old functions from Python"], 1, "So nobody can overlook them, and the traceback shows the place."],
  ["m", "Why is a green test run without warnings not enough?", ["pytest ignores warnings always","Warnings are only for syntax","Code that no test runs gives no warning","DeprecationWarnings come only on Windows"], 2, "Search the source for removed modules as well, for example with `ast` or grep."],
  ["m", "How do you find out, without installing, whether all packages have finished files for 3.14?", ["`uv pip compile requirements.in --python-version 3.14 --only-binary :all:`","`pip freeze`","`python -m compileall .`","`ruff check --select UP`"], 0, "It works out the versions for 3.14 and refuses packages that would have to be compiled."],
  ["m", "The answer is: no solution because of `numpy<2`. What is the best next step?", ["Compile NumPy 1.26 yourself for 3.14","Give up the upgrade","Change NumPy and Python on the same day","Go to NumPy 2 first, still on the old Python"], 3, "So there are two small steps, and each error has only one possible cause."],
  ["m", "What happens in the pipeline when 3.14 has become green for the first time?", ["3.9 is removed on the same day","3.14 becomes required, so that nothing new breaks it","The tests for 3.14 are switched off again","Nothing changes"], 1, "Before, it was allowed to fail. If you leave it like that, new errors come in unnoticed."],
  ["m", "Which comparison of the version is right?", ["`sys.version > \"3.11\"`","`platform.python_version() >= \"3.11\"`","`sys.version_info >= (3, 11)`","`sys.version_info[1] >= 11.0 or sys.version == 3`"], 2, "Texts are compared letter by letter, and \"3.9\" is larger than \"3.14\". Tuples compare number by number."],
  ["m", "A file must run on 3.9 and 3.14. Can you write `match` behind `if sys.version_info >= (3, 10):`?", ["No, the whole file is a SyntaxError on 3.9","Yes, 3.9 skips the line","Yes, but only in functions","Only with `from __future__ import match`"], 0, "The file is compiled completely before the first line runs. Put the new syntax into a separate file."],
  ["m", "What do the rules `UP` of Ruff do?", ["They update the installed packages","They check whether modules were removed","They measure the speed","They rewrite old forms into those of your minimum version"], 3, "For example `List[str]` to `list[str]` and `super(Bill, self)` to `super()`. They come from pyupgrade."],
  ["m", "Why does the modernisation by the tool belong in a commit of its own?", ["Git cannot store mixed commits","So that corrections by hand do not get lost among thousands of lines","Ruff demands it","It makes the program faster"], 1, "With `.git-blame-ignore-revs` `git blame` can also leave out this commit."],
  ["m", "Which change from 3.9 to 3.14 comes without any error or warning?", ["`import cgi`","`import distutils`","On Linux new processes no longer inherit variables set at run time","`asyncio.get_event_loop()` without a loop"], 2, "The others end with an exception. Such quiet changes are found by comparing results with real data."],
  ["m", "What does a characterisation test ask?", ["Whether the new version gives the same as the old","Whether the result is right","Whether the code is well written","Whether all lines are executed"], 0, "It is the fastest protection for old code whose rules nobody knows any more."],
  ["m", "One server of ten gets the new Python. What do you do in the same week?", ["Add the new features as well","Change the database","Delete the old image","Nothing else, only compare errors, times and memory"], 3, "If something goes wrong, there should be only one possible cause, and a quick way back."],
  ["m", "Which line of Python 2 is compiled by 3.14 without complaint and means something else?", ["`print \"a\"`","`except ValueError, e:`","`mode = 0777`","`raise ValueError, \"a\"`"], 1, "Since 3.14 several types may stand there without brackets. So e is now looked up as a type."],
  ["m", "A report from Python 2 contains `half = total / 2` with whole numbers. What do you write today to get the same result?", ["`total / 2`","`round(total / 2)`","`total // 2`","`int(total) / int(2)`"], 2, "In Python 2 the division of whole numbers rounded down, as `//` does, also with negative numbers."],
  ["m", "Where should bytes become text in a program?", ["At the edge, when reading and writing, with a stated encoding","As late as possible, just before printing","Nowhere, Python 3 does it by itself","In each function that gets text"], 0, "In between there is only str. In Python 2 both were mixed, and errors came with the first ö."],
  ["m", "What do you do with `compat.py` when the old version is thrown out?", ["Keep it for the next time","Rename it","Extend it by the new version","Delete it and import directly"], 3, "That is why all differences are collected there. Ruff's rule UP036 finds old version branches as well."],
  ["m", "A colleague says: “We upgrade only when we have to.” What is the best answer?", ["Right, never touch what works","Upgrade on the first day of each new version","Small steps every year are cheaper than one big one after five","An upgrade is only worthwhile for speed"], 2, "Tests, pipeline and comparison are there from the last time, and only few things were removed in one year."],
  ["o", `print("3.9" > "3.14", (3, 9) > (3, 14))`, ["True False","False False","True True","False True"], 0, "As text the 9 is compared with the 1. As tuples 9 is compared with 14."],
  ["o", `import warnings
def old():
    warnings.warn("old", DeprecationWarning)
    return 1
with warnings.catch_warnings():
    warnings.simplefilter("error", DeprecationWarning)
    try:
        print(old())
    except DeprecationWarning as e:
        print("error:", e)`, ["1","error: old","old","error: old 1"], 1, "The filter turns the warning into an exception. The function does not reach its return."],
  ["o", `import warnings
with warnings.catch_warnings(record=True) as w:
    warnings.simplefilter("ignore")
    warnings.simplefilter("always", DeprecationWarning)
    warnings.warn("a", DeprecationWarning)
    warnings.warn("b", UserWarning)
    warnings.warn("c", DeprecationWarning)
print([str(x.message) for x in w])`, ["['a', 'b', 'c']","['b']","['a', 'c']","[]"], 2, "The filter added last is asked first. b does not match it and is ignored."],
  ["o", `import ast
tree = ast.parse("import json, cgi\\ndef f():\\n    from pipes import quote")
print([n.lineno for n in ast.walk(tree) if isinstance(n, (ast.Import, ast.ImportFrom))])`, ["[1]","[3]","[1, 1, 3]","[1, 3]"], 3, "`import json, cgi` is one node with two names. The import in the function is found too, without calling it."],
  ["o", `try:
    compile("if a <> b: pass", "old.py", "exec")
except SyntaxError as e:
    print(type(e).__name__, e.lineno, e.filename)`, ["SyntaxError 1 old.py","SyntaxError 1 <string>","NameError 1 old.py","SyntaxError None old.py"], 0, "compile checks the whole text without running it. This is how you find old files quickly."],
  ["o", `def read(text):
    try:
        return int(text)
    except ValueError, e:
        return 0
try:
    print(read("5"), end=" ")
    print(read("x"))
except NameError:
    print("NameError")`, ["5 0","5 NameError","SyntaxError","NameError"], 1, "As long as nothing goes wrong, nobody looks for e. The error comes only with the first wrong text."],
  ["o", `print(7 // 2, -7 // 2, int(-7 / 2), 7 / 2)`, ["3 -3 -3 3","3 -4 -4 3.5","3 -4 -3 3.5","3 -3 -4 3.5"], 2, "`//` rounds down, int cuts off towards zero. Python 2 did the first for `/` with whole numbers."],
  ["o", `print(round(0.5), round(1.5), round(2.5))`, ["1 2 3","0 1 2","1 2 2","0 2 2"], 3, "In the middle Python 3 rounds to the even number. Python 2 gave 1.0, 2.0 and 3.0."],
  ["o", `m = map(str, [1, 2, 3])
print(len(list(m)), list(m))`, ["3 []","3 ['1', '2', '3']","3 [1, 2, 3]","TypeError"], 0, "Since Python 3 map is an iterator. After one pass it is empty."],
  ["o", `d = {"b": 1, "a": 2}
keys = d.keys()
d["c"] = 3
print(list(keys), hasattr(d, "has_key"))`, ["['b', 'a'] False","['b', 'a', 'c'] False","['a', 'b', 'c'] False","['b', 'a', 'c'] True"], 1, "keys is a view and shows later changes. In Python 2 it was a finished list."],
  ["o", `try:
    "Total: " + b"7"
except TypeError:
    print("no", end=" ")
print("7" == b"7", b"7".decode() == "7")`, ["no True True","Total: 7 False True","no False True","no False False"], 2, "Text and bytes are never equal and cannot be added. Only decode makes text of bytes."],
  ["o", `import sys
new = sys.version_info >= (3, 12)
name = "tomllib" if new else "tomli"
print(name, sys.version_info[0], sys.version_info.major == 3)`, ["tomli 3 True","tomllib 3.14 True","tomllib 3 False","tomllib 3 True"], 3, "version_info is a named tuple: it can be compared as a tuple and has names for the parts."],
  ["t", "Plan the upgrade of a program from 3.9 to 3.14. Name the steps in the right order with reasons.", "First I read the porting sections of all five versions and write a list. Then, still on 3.9, I turn DeprecationWarnings into errors in the tests and search the source for removed modules. Next the packages: uv shows which has no file for 3.14, and I update them one by one on the old Python. Then the pipeline runs both versions until the new one is green and required. I compare real results, switch one server, and later the rest. Finally I raise requires-python and modernise the code."],
  ["t", "Why does Python hide DeprecationWarnings, and how do you deal with it in a team?", "The warnings are meant for developers. A user of a finished program can do nothing about them, so they are shown only for code in `__main__`. But thereby we do not see them in our own modules either. In the team I set `error::DeprecationWarning` in the settings of pytest, so a test fails as soon as somebody uses old things. For warnings from packages there are single exceptions with a note and a ticket. On a real server I log them for a day, to see code that no test reaches."],
  ["t", "A package you need has no file for 3.14, and the last release was three years ago. What are your options?", "First I look whether there is a follow-up project or a fork; the issue list usually names one. Second: is it pure Python? Then it may simply work, and only an upper limit in its data prevents it. Third: do I use only a small part, which I can write myself? Fourth: compile and maintain it myself, which costs time with each version. Until then the program can stay on a still supported version such as 3.13. In any case the package is a risk, also without an upgrade."],
  ["t", "How do you support two versions at the same time without filling the code with branches?", "I keep all differences in one file, for example `compat.py`, and import only from there. Inside I compare `sys.version_info` with a tuple, which type checkers also understand, or I try the import. New type hints come from `typing_extensions`. New syntax cannot be used, since the whole file must be compiled by the old version. The time with two versions is limited, with a date. On this day I delete the file, and the rule UP036 of Ruff finds forgotten branches."],
  ["t", "Which changes are more dangerous than a removed module, and how do you find them?", "A removed module gives a clear error. Dangerous are changes where everything runs and something else comes out: other start of processes on Linux, `exec` in functions, another default encoding, another rounding in a package. I find them by comparing: the same real data goes through the old and the new version, and the results are compared byte by byte. Each difference needs an explanation. In addition I watch one server for a week, with errors, times and memory next to the others."],
  ["t", "Why does the first server get the new version alone, and what must be possible at any time?", "So that an error hits only a small part of the work, and so that I can compare: nine old ones and one new one with the same load. Going back must be possible at any time, in minutes and without thinking: the old image is still there, and the data written by the new version can be read by the old one. So no change of the database in the same week, and care with pickle, since a newer Python may write a protocol unknown to the older one."],
  ["t", "What does Ruff with the rules UP do, and what must you not expect of it?", "It rewrites old forms into those of the minimum version of the project: `List[str]` to `list[str]`, `super(Bill, self)` to `super()`, `%` formatting to f-strings, superfluous version branches away. That makes the code uniform. It does not find removed modules in a reliable way, does not update packages and does not see changed behaviour. I run it after the old version was thrown out, in a commit of its own, look at unsafe fixes by hand and run the tests afterwards."],
  ["t", "You get a Python 2 file with 500 lines. How do you proceed?", "First I look for what it does and save examples of input and output as a comparison, if possible from the old system. Then I let Python 3 compile it and repair the SyntaxErrors: print, old numbers, raise. I check each `except X, e` by hand, since it compiles since 3.14. Then the quiet ones: `/` with whole numbers, `round`, lists from map and keys, sorting of mixed values. I decide where bytes become text. Finally I compare the outputs. `2to3` from Python 3.12 can do the first part."],
  ["t", "What was the difference between text and bytes in Python 2, and why did Python 3 break it?", "In Python 2 `str` was a sequence of bytes and `unicode` was text. Both could be mixed, and Python converted silently with ASCII. As long as all was in English it worked; with the first ö came a UnicodeDecodeError, far away from the cause. Python 3 separates them: str is text, bytes are bytes, and mixing is a TypeError at once. That broke much old code, but since then errors show up at the place where they arise, at the edge, and an encoding must be named."],
  ["t", "Convince your boss in a few sentences to give time for an upgrade every year.", "Without security fixes a known hole stays open, and customers and auditors ask about it. The packages stop supporting old versions, so we lose their repairs as well. If we wait five years, everything comes at once, and the project takes months with a high risk. If we do it every year, it takes about two weeks, because tests, pipeline and comparison are already there. In addition the program becomes faster and errors easier to find, without any work of our own. The way back stays open the whole time."],
  ["c", "Which modules are gone?", "Write `gone(source, target)`. `source` is Python source text, `target` a version as text such as `\"3.13\"`. Return a sorted list of pairs `(line, module)` for all imports of modules that no longer exist in this version. Use the table `REMOVED` (module → version of the removal). Relative imports (`from .cgi import x`) do not count, `import distutils.util` counts as `distutils`, and `\"3.9\"` is older than `\"3.12\"`.", `REMOVED = {"formatter": "3.10", "distutils": "3.12", "imp": "3.12", "cgi": "3.13", "pipes": "3.13"}

def gone(source, target):
    found = []
    for number, line in enumerate(source.splitlines(), 1):
        for name, version in REMOVED.items():
            if "import " + name in line and version <= target:
                found.append((number, name))
    return found`, `src = '''import json, cgi
from distutils.util import strtobool
from .cgi import helper
import cgitools
def rare():
    import os, pipes as p, imp
text = "import imp"
'''
assert gone(src, "3.13") == [(1, "cgi"), (2, "distutils"), (6, "imp"), (6, "pipes")]
assert gone(src, "3.12") == [(2, "distutils"), (6, "imp")]
assert gone(src, "3.9") == []
assert gone("import distutils.util", "3.14") == [(1, "distutils")]
assert gone("", "3.14") == []
assert gone("from . import cgi", "3.14") == []`, `import ast

REMOVED = {"formatter": "3.10", "distutils": "3.12", "imp": "3.12", "cgi": "3.13", "pipes": "3.13"}

def number(version):
    return tuple(int(part) for part in version.split("."))

def gone(source, target):
    found = set()
    for node in ast.walk(ast.parse(source)):
        if isinstance(node, ast.Import):
            names = [a.name for a in node.names]
        elif isinstance(node, ast.ImportFrom) and node.level == 0:
            names = [node.module]
        else:
            continue
        for name in names:
            top = name.split(".")[0]
            if top in REMOVED and number(REMOVED[top]) <= number(target):
                found.add((node.lineno, top))
    return sorted(found)`],
  ["c", "Same result as before?", "Write `compare(old, new, inputs)`. Both functions are called with each input. Return a list of the differences as tuples `(input, old result, new result)`. An exception counts as a result, namely as the text of its type, for example `\"ValueError\"`; if both raise the same type, it is no difference. `1` and `1.0` ARE a difference, since the output would look different.", `def compare(old, new, inputs):
    return [(x, old(x), new(x)) for x in inputs if old(x) != new(x)]`, `def half2(n):
    return n // 2
def half3(n):
    return n / 2
assert compare(half2, half2, [1, 2, 3]) == []
r = compare(half2, half3, [3, 4])
assert r == [(3, 1, 1.5), (4, 2, 2.0)] and isinstance(r[1][2], float), "2 and 2.0 look different"
assert compare(int, int, ["1", "x"]) == []
assert compare(int, float, ["x", "1.5"]) == [("1.5", "ValueError", 1.5)]
assert compare(lambda k: {"a": 1}[k], lambda k: {"a": 1}.get(k), ["a", "b"]) == [("b", "KeyError", None)]
calls = []
compare(calls.append, lambda x: None, [1, 2])
assert calls == [1, 2], "call each function only once for each input"`, `def attempt(function, value):
    try:
        return function(value)
    except Exception as e:
        return type(e).__name__

def compare(old, new, inputs):
    found = []
    for value in inputs:
        a, b = attempt(old, value), attempt(new, value)
        if type(a) is not type(b) or a != b:
            found.append((value, a, b))
    return found`],
  ["c", "Count as in Python 2", "An old report must give the same numbers as in Python 2. Write `div(a, b)`: with two whole numbers it rounds down, otherwise it is an ordinary division. Write `round2(x)`: rounds to a whole number as a float, and in the middle away from zero (2.5 → 3.0, -2.5 → -3.0). `True` and `False` count as whole numbers.", `def div(a, b):
    return int(a / b)

def round2(x):
    return round(x)`, `assert div(7, 2) == 3 and isinstance(div(7, 2), int)
assert div(-7, 2) == -4, "Python 2 rounded down, not towards zero"
assert div(7.0, 2) == 3.5 and div(7, 2.0) == 3.5
assert div(10**20 + 1, 2) == 5 * 10**19, "no detour through float"
assert div(True, 2) == 0
for x, y in ((2.5, 3.0), (3.5, 4.0), (-2.5, -3.0), (2.4, 2.0), (-0.5, -1.0), (0.49999999999999994, 0.0)):
    assert round2(x) == y, (x, round2(x))
assert isinstance(round2(2.5), float)`, `from decimal import ROUND_HALF_UP, Decimal

def div(a, b):
    if isinstance(a, int) and isinstance(b, int):
        return a // b
    return a / b

def round2(x):
    return float(Decimal(x).quantize(Decimal(1), ROUND_HALF_UP))`],
],
/* == end upgrading-python == */
};
