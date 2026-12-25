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
};
