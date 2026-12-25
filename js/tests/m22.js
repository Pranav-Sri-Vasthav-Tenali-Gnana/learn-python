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
};
