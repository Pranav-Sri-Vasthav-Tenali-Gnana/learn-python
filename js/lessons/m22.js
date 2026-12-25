import { lesson } from '../mk.js';

export default {
/* == python-38-39 == */
'python-38-39': lesson({
  min: 28,
  learn: ["Name a value inside a condition with `:=` and know where the name lives","Read and write signatures with `/` and explain what they protect","Merge dictionaries with `|` and say what happens to nested ones","Use `list[str]` instead of `typing.List` and know what runs at run time","Remove a prefix without destroying the rest of the text","Say what 3.8 and 3.9 removed and why both versions are finished"],
  met: ["Input", "Operation", "Result"],
  boxes: [["script","The import","code","orders of the night"],["lang","Syntax","doc","walrus, slash, f-string"],["types","Built-in types","layers","dict, str, list[…]"],["lib","Library","db","new modules, removals"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The old import", h: "What did 3.8 and 3.9 bring for ordinary code?", 
      p: ["Every night a shop reads a file with orders. Each line looks like `ORD-ROD-4;curtain rod;3`: a code, a name, a quantity. The script was written for Python 3.7. It works, but in many places it says things twice: it calculates a length, tests it, calculates it again. It copies a dictionary just to add one value to it. It imports `List` and `Dict` only for the type hints.",
          "Python 3.8 came in October 2019 and Python 3.9 in October 2020. Neither of them changed how you think about programs. They removed small detours: a name inside a condition, a sign in the signature, an operator for merging, two methods for texts. Today every supported Python has all of this, so you will meet it in every code base. In this lesson the import gets shorter, step by step, and each new tool also shows its trap."],
      c: ["key","3.8 and 3.9 removed small detours. Every Python that is still supported has all of it."], on: ["script"], o: {"mem":{"l":"The old import","c":["ORD-ROD-4;curtain rod;3","code, name, quantity","one order"],"hl":[2]}},
      f: [["script","mem","good","code, name, quantity"]], note: "line.split(\";\")", m: ["ORD-ROD-4;curtain rod;3","code, name, quantity","one order"] },
    { tag: "CONCEPT", n: "A name inside", h: "How do you test a value and keep it?", v: "Python 3.8", 
      p: ["The import reads the file in blocks until nothing is left. Before 3.8 there were two ways: write `block = f.read(256)` twice, once before the loop and once at its end, or write `while True` with a `break` in the middle. Now one line says it: `while (block := f.read(256)):`. The operator `:=` stores the value under the name and also hands it on, so `while` can test it.",
          "Because of its look it is called the walrus operator. It is useful where a value is needed twice, for the test and right after it: `if (m := pattern.search(line)):` and then `m.group(1)`. In a list comprehension it saves a second call: `[c for line in lines if (c := clean(line))]`. If the value is needed only once, or if the line becomes hard to read, a normal assignment in its own line is still better."],
      c: ["key","`:=` stores a value and hands it on in the same expression."], on: ["lang"], o: {"mem":{"l":"A name inside","c":["f.read(256)","block := …","stored and tested"],"hl":[2]}},
      f: [["lang","mem","good","block := …"]], note: "while (block := f.read(256)):", m: ["f.read(256)","block := …","stored and tested"] },
    { tag: "PROBLEM", n: "Two walrus traps", h: "Why is `n` suddenly True?", v: "Python 3.8", 
      p: ["A colleague writes `if n := len(parts) > 2:` and later prints `n`. It shows `True`, not `3`. The operator binds more weakly than almost everything else, so Python first calculates `len(parts) > 2` and stores the result of the comparison. With brackets it is right: `if (n := len(parts)) > 2:`. The mistake is nasty, because the condition itself still works. Only the name holds the wrong thing.",
          "The second trap is the place where the name lives. In a comprehension the loop variable disappears at the end. A name made with `:=` does not: it belongs to the function around it and keeps the last value. This was decided on purpose, so that you can ask afterwards which element matched. But it also overwrites a variable of the same name without a word. As a statement of its own, `n := 5` is a syntax error, so nobody can mix it up with `=`."],
      c: ["warn","Put brackets around the walrus. Without them it stores the comparison."], bad: ["lang"], o: {"mem":{"l":"Two walrus traps","c":["n := len(parts) > 2","comparison first","n is True"],"hl":[2]}},
      f: [["lang","mem","bad","comparison first"]], note: "if (n := len(parts)) > 2:", m: ["n := len(parts) > 2","comparison first","n is True"] },
    { tag: "CONCEPT", n: "The slash", h: "What does `/` mean in a signature?", v: "Python 3.8", 
      p: ["The import has a function `def convert(text, /, unit=\"piece\", *, short=False)`. The slash is not a parameter. It ends a zone: everything to its left can only be passed by position. `convert(\"3\")` works, `convert(text=\"3\")` raises a TypeError. The star does the opposite and begins the zone in which names are required. Between the two signs, here for `unit`, both ways are allowed.",
          "Built-in functions have always behaved like this. `len(obj=\"hello\")` was never possible, but you could not write such a function in Python itself. The documentation showed the slash for years, for example in `help(len)`, and the language had no word for it. Since 3.8 your own functions can say the same. You read a signature from left to right: before `/` only position, after `*` only name, the middle is free."],
      c: ["key","Before `/`: only by position. After `*`: only by name. Between them: both."], on: ["lang"], o: {"mem":{"l":"The slash","c":["convert(text=\"3\")","text is left of /","TypeError"],"hl":[2]}},
      f: [["lang","mem","good","text is left of /"]], note: "def convert(text, /, unit=\"piece\", *, short=False):", m: ["convert(text=\"3\")","text is left of /","TypeError"] },
    { tag: "THEORY", n: "Why forbid a name?", h: "What does a library gain from the slash?", v: "Python 3.8", 
      p: ["As soon as somebody writes `convert(text=\"3\")`, the word `text` is part of your promise. If you rename the parameter to `raw`, their program breaks, although your function still does the same. With the slash the name stays private, and you may change it whenever you like. For a function used by other teams this is a real freedom. Taking the slash away later is harmless; adding it later breaks callers.",
          "The second gain concerns `**fields`. A function `def order(code, /, **fields)` accepts any extra field, even one that is also called `code`. Without the slash, `order(\"ROD-4\", code=\"x\")` fails with “got multiple values for argument 'code'”. `dict` and `Counter` need exactly this, because keys may have any name. In a small program for yourself you rarely need the slash. Names in a call help the reader, so do not forbid them without a reason."],
      c: ["key","The slash keeps parameter names private and leaves them free for `**fields`."], on: ["lang"], o: {"mem":{"l":"Why forbid a name?","c":["order(\"ROD-4\", code=\"x\")","code left of /","both values arrive"],"hl":[2]}},
      f: [["lang","mem","good","code left of /"]], note: "def order(code, /, **fields):", m: ["order(\"ROD-4\", code=\"x\")","code left of /","both values arrive"] },
    { tag: "CONCEPT", n: "Print with a name", h: "How do you see a value and its name at once?", v: "Python 3.8", 
      p: ["Line 212 of the file is rejected and nobody knows why. The old way is `print(\"qty\", qty, \"name\", name)`, with every name written twice. Since 3.8 `print(f\"{qty=} {name=}\")` is enough. The equals sign after the expression prints its text, then `=`, then the value. The output is `qty='3 ' name='curtain rod'`, and there it is: a space after the 3.",
          "You saw the space because this form uses `repr`, which keeps the quotation marks, while a normal f-string uses `str`. As soon as you add a format, the format wins: `f\"{price=:.2f}\"` prints `price=4.50`. Whole expressions work too, such as `f\"{len(line)=}\"`, and spaces around the sign are kept. It is a tool for looking for bugs and for short log lines. A user should not have to read your variable names."],
      c: ["key","`f\"{x=}\"` prints the expression, an equals sign and the `repr` of the value."], on: ["lang"], o: {"mem":{"l":"Print with a name","c":["qty = \"3 \"","f\"{qty=}\"","qty='3 '"],"hl":[2]}},
      f: [["lang","mem","good","f\"{qty=}\""]], note: "print(f\"{qty=} {name=}\")", m: ["qty = \"3 \"","f\"{qty=}\"","qty='3 '"] },
    { tag: "CONCEPT", n: "Merge with a bar", h: "How do the defaults and the order come together?", v: "Python 3.9", 
      p: ["Every order starts from defaults: `{\"cur\": \"EUR\", \"pack\": 1}`. The line itself says `{\"pack\": 3}`. Since 3.9 `defaults | order` gives a new dictionary with the content of both. If a key appears twice, the right side wins, so the result is `{\"cur\": \"EUR\", \"pack\": 3}`. The key keeps the place it had on the left. Both originals stay as they were.",
          "Before that there were two ways. `d = defaults.copy()` and `d.update(order)` needs two lines and a name. `{**defaults, **order}` is short but hard to guess for beginners. The second operator, `|=`, changes the left dictionary in place, exactly like `update`, and it even accepts a list of pairs. The order of the sides is the whole logic: defaults on the left, special values on the right. If you swap them, the defaults overwrite every order."],
      c: ["key","`a | b` makes a new dictionary. For double keys the right side wins."], on: ["types"], o: {"mem":{"l":"Merge with a bar","c":["defaults / order","{\"pack\": 1} / {\"pack\": 3}","pack is 3"],"hl":[2]}},
      f: [["types","mem","good","{\"pack\": 1} / {\"pack\": 3}"]], note: "settings = defaults | order", m: ["defaults / order","{\"pack\": 1} / {\"pack\": 3}","pack is 3"] },
    { tag: "PROBLEM", n: "Only one level", h: "Where did the insurance go?", v: "Python 3.9", 
      p: ["Now the defaults contain a dictionary inside: `{\"ship\": {\"fast\": False, \"insured\": True}}`. An order says `{\"ship\": {\"fast\": True}}`. After `defaults | order` the value of `ship` is `{\"fast\": True}`, and `insured` has disappeared. The operator does not look into the values. It sees the key `ship` twice and takes the right one as a whole. No error is raised; the parcels simply travel without insurance.",
          "If inner dictionaries must be combined, you say so yourself: `{\"ship\": defaults[\"ship\"] | order[\"ship\"]}`, or a small function that goes down level by level. There is a second effect of the same cause. Values that are not replaced are shared, not copied. If you change `merged[\"ship\"][\"fast\"]` in a merge without a `ship` on the right, the defaults change too, and with them every following order. And `Counter` uses `|` differently: it keeps the larger count."],
      c: ["warn","`|` works on one level. Inner dictionaries are replaced as a whole or shared."], bad: ["types"], o: {"mem":{"l":"Only one level","c":["ship: 2 fields / 1 field","right side replaces it","insured is lost"],"hl":[2]}},
      f: [["types","mem","bad","right side replaces it"]], note: "defaults[\"ship\"] | order[\"ship\"]", m: ["ship: 2 fields / 1 field","right side replaces it","insured is lost"] },
    { tag: "THEORY", n: "list[str]", h: "Which types do you still import from typing?", v: "Python 3.9", 
      p: ["The import begins with `from typing import Dict, List`, only to write `List[str]`. `typing` had these capital names because `list[str]` raised a TypeError: “'type' object is not subscriptable”. Since 3.9 the real types can be used directly: `list[str]`, `dict[str, int]`, `tuple[int, ...]`, and also `collections.abc.Iterable[str]`. The capital names still exist, but they are only old aliases. Ruff replaces them for you.",
          "At run time `list[str]` checks nothing. It is a small object that remembers `list` and `str`. `list[str]([1, 2])` happily makes a list with numbers, and `isinstance(x, list[str])` raises a TypeError, because looking at every element would be a different and expensive question. The checking is done by mypy or Pyright before the program runs. Note the border: the short form `str | None` only came with 3.10, so a library for 3.9 still writes `Optional[str]`."],
      c: ["key","`list[str]` is for the type checker. At run time it is a list like any other."], on: ["types"], o: {"mem":{"l":"list[str]","c":["list[str]([1, 2])","nothing is checked","[1, 2]"],"hl":[2]}},
      f: [["types","mem","good","nothing is checked"]], note: "def read(lines: list[str]) -> dict[str, int]:", m: ["list[str]([1, 2])","nothing is checked","[1, 2]"] },
    { tag: "CONCEPT", n: "Cut the prefix", h: "How do you remove “ORD-” and nothing else?", v: "Python 3.9", 
      p: ["From `\"ORD-ROD-4\"` the code `ROD-4` should remain. The import used `lstrip(\"ORD-\")` and got `\"4\"`. `lstrip` does not know prefixes. Its argument is a set of characters, and it takes away characters from the left as long as they belong to the set: O, R, D, -, and then again R, O, D, -. With most codes this looks right, and so the bug lived for years in the shop.",
          "Since 3.9 there is `removeprefix`. `\"ORD-ROD-4\".removeprefix(\"ORD-\")` gives `\"ROD-4\"`. It takes the text away once and as a whole. If the text does not start with it, the result is the same text, without an error. `removesuffix` does the same at the end, for example with `\".csv\"`. Before that one had to write `if s.startswith(p): s = s[len(p):]`. If a missing prefix is a mistake in your data, you still have to test with `startswith`."],
      c: ["key","`removeprefix` removes one text. `lstrip` removes characters from a set."], on: ["types"], o: {"mem":{"l":"Cut the prefix","c":["\"ORD-ROD-4\"","removeprefix(\"ORD-\")","\"ROD-4\""],"hl":[2]}},
      f: [["types","mem","good","removeprefix(\"ORD-\")"]], note: "line.removeprefix(\"ORD-\")", m: ["\"ORD-ROD-4\"","removeprefix(\"ORD-\")","\"ROD-4\""] },
    { tag: "CONCEPT", n: "New in the library", h: "What no longer needs a package?", 
      p: ["The import has steps that wait for each other: first `load`, then `check`, then `stock` and `bill`, at the end `mail`. `graphlib.TopologicalSorter` (3.9) takes such dependencies and gives an order in which every step comes after the ones it needs. If two steps wait for each other in a circle, it raises a CycleError, and you see the mistake before the first step runs. Before, people installed a package or wrote it themselves, usually without the test for circles.",
          "Also from 3.9: `zoneinfo` with the time zones of the world, `math.lcm`, and `asyncio.to_thread`, which moves a blocking call to a thread. From 3.8: `functools.cached_property`, which calculates an attribute once and keeps it in the object, `math.prod` and `math.isqrt`, `statistics.fmean`, and `typing.Protocol`, `Literal` and `TypedDict`. When you read older code, look at the list of packages. `pytz` or `backports.zoneinfo` are often there only out of habit."],
      c: ["key","Time zones, topological order, cached attributes: all in the standard library since 3.8 or 3.9."], on: ["lib"], o: {"mem":{"l":"New in the library","c":["load, check, bill, mail","TopologicalSorter","every step after what it needs"],"hl":[2]}},
      f: [["lib","mem","good","TopologicalSorter"]], note: "TopologicalSorter({\"check\": {\"load\"}})", m: ["load, check, bill, mail","TopologicalSorter","every step after what it needs"] },
    { tag: "CASE", n: "What went away", h: "Why did the old script stop working?", 
      p: ["The import measured its time with `time.clock()`. The function had been deprecated since 3.3, and in 3.8 it was gone: AttributeError. `time.perf_counter()` replaces it. In 3.8 the compiler also began to warn about `if qty is 0`. This is a SyntaxWarning, which you see when the file is compiled for the first time, and then not again, because the `.pyc` file is used. That is why people overlook it.",
          "Python 3.9 was the last version with several bridges to Python 2. `collections.Mapping` still worked there with a warning; since 3.10 only `collections.abc.Mapping` does. Code that jumped from 3.7 to 3.10 met everything at once. Both versions have ended: 3.8 in October 2024, 3.9 in October 2025. They get no more security fixes. A library that no longer supports them may use everything from this lesson without a condition."],
      c: ["warn","3.8 ended in October 2024, 3.9 in October 2025. No more security fixes."], bad: ["lib"], o: {"mem":{"l":"What went away","c":["time.clock()","removed in 3.8","AttributeError"],"hl":[2]}},
      f: [["lib","mem","bad","removed in 3.8"]], note: "python -W error -m pytest", m: ["time.clock()","removed in 3.8","AttributeError"] },
    { tag: "RECAP", n: "The new import", h: "What does the script look like now?", 
      p: ["The loop reads its blocks with `:=`. The code of the article comes out of `removeprefix` in one piece. The defaults and the order are joined by a bar, and the inner dictionary gets its own bar. The hints say `list[str]` without an import. The function that other teams call has a slash, so its first parameter may be renamed next year. The script lost a quarter of its lines, and none of them was important.",
          "None of these tools makes a program better on its own. A walrus in a long condition is worse than two simple lines. A slash in a private helper only annoys. The gain is there when a detour disappears and the line says what is meant. That is also how you answer the question in an interview: do not recite a list, but name the detour that each tool removes, and the trap that comes with it."],
      c: ["key","Name the detour that a tool removes, and the trap it brings."], on: ["script"], o: {"mem":{"l":"The new import","c":["import for 3.7","walrus, slash, bar, prefix","shorter, same result"],"hl":[2]}},
      f: [["script","mem","good","walrus, slash, bar, prefix"]], note: "requires-python = \">=3.11\"", m: ["import for 3.7","walrus, slash, bar, prefix","shorter, same result"],
      table: [["Tool","Since","Removes","Mind"],[":=","3.8","the second call","brackets, name stays alive"],["/ in a signature","3.8","names as a promise","adding it later breaks callers"],["f\"{x=}\"","3.8","writing names twice","uses repr"],["dict `|`","3.9","copy and update","one level only"],["list[str]","3.9","imports from typing","checks nothing at run time"],["removeprefix","3.9","slicing with len","no error if it is missing"]] },
  ],
  code: { title: 'PYTHON', name: "import_orders.py", src: `import io

DEFAULTS = {"cur": "EUR", "pack": 1, "ship": {"fast": False, "insured": True}}
FILE = """ORD-ROD-4;curtain rod;3
ORD-LAMP-2;lamp;1;fast

broken line
"""

def convert(text, /, unit="piece", *, short=False):   # position only / both / name only
    n = int(text)
    return str(n) if short else f"{n} {unit}{'s' if n != 1 else ''}"

def order(code, /, **fields):                    # a field may be called code as well
    return {"id": code} | fields

def read(lines: list[str]) -> dict[str, dict]:   # no import from typing
    result = {}
    for line in lines:
        if (n := len(parts := line.split(";"))) < 3:
            print(f"skipped: {n=} {line=}")
            continue
        code = parts[0].removeprefix("ORD-")
        special = {"pack": int(parts[2])}
        if n > 3:
            special["ship"] = DEFAULTS["ship"] | {"fast": True}   # one bar for each level
        result[code] = DEFAULTS | special
    return result

f, text = io.StringIO(FILE), ""
while (block := f.read(20)):                     # read, store and test in one place
    text += block

for code, data in read(text.splitlines()).items():
    print(code, data["pack"], data["ship"])
print(DEFAULTS["pack"], convert("3"), "|", convert("1", "box"), "|", convert("7", short=True))
print(order("ROD-4", code="from the customer"))`, out: `skipped: n=1 line=''
skipped: n=1 line='broken line'
ROD-4 3 {'fast': False, 'insured': True}
LAMP-2 1 {'fast': True, 'insured': True}
1 3 pieces | 1 box | 7
{'id': 'ROD-4', 'code': 'from the customer'}
` },
  codes: [{ title: 'PYTHON', name: "traps.py", src: `from functools import cached_property
from graphlib import CycleError, TopologicalSorter

parts = ["ROD-4", "curtain rod", "3"]
if n := len(parts) > 2:
    print("without brackets:", n)
if (n := len(parts)) > 2:
    print("with brackets:", n)

big = [last := q for q in (1, 5, 12) if q > 3]
print(big, last)                                 # last is still alive

print("ORD-ROD-4".lstrip("ORD-"), "ORD-ROD-4".removeprefix("ORD-"))

defaults = {"ship": {"fast": False, "insured": True}}
print(defaults | {"ship": {"fast": True}})       # insured is lost
merged = defaults | {"pack": 3}
merged["ship"]["fast"] = True
print(defaults)                                  # shared, so changed as well

print(list[str]([1, 2]))                         # nothing is checked

class Order:
    def __init__(self, prices):
        self.prices = prices
    @cached_property
    def total(self):
        print("  calculating")
        return sum(self.prices)

o = Order([4, 5])
print(o.total, o.total)

steps = {"check": {"load"}, "bill": {"check"}, "mail": {"bill"}}
print(*TopologicalSorter(steps).static_order())
try:
    list(TopologicalSorter({"a": {"b"}, "b": {"a"}}).static_order())
except CycleError as e:
    print("CycleError:", e.args[0])`, out: `without brackets: True
with brackets: 3
[5, 12] 12
4 ROD-4
{'ship': {'fast': True}}
{'ship': {'fast': True, 'insured': True}}
[1, 2]
  calculating
9 9
load check bill mail
CycleError: nodes are in a cycle
` }],
  quiz: [["What does `if n := len(parts) > 2:` store in n?",["The length","The result of the comparison","The number 2"],1,"The walrus binds more weakly than `>`. Put brackets around it."],["Which call is allowed for `def f(a, /, b)`?",["f(a=1, b=2)","f(b=2, a=1)","f(1, b=2)"],2,"Everything left of the slash can only be passed by position."],["What does `{\"s\": {\"x\": 1}} | {\"s\": {\"y\": 2}}` give?",["{'s': {'y': 2}}","{'s': {'x': 1, 'y': 2}}","A TypeError"],0,"The bar works on one level. The right value replaces the left one."]],
  cheat: ["`while (block := f.read(256)):` stores and tests. Put brackets around the walrus.","A walrus name in a comprehension lives on in the function around it.","`def f(a, /, b, *, c)`: a by position, b both, c by name.","`f\"{x=}\"` prints name and repr; with a format the format is used.","`a | b` makes a new dict, the right side wins, one level only. `|=` changes a.","`list[str]`, `dict[str, int]` since 3.9; `str | None` since 3.10.","`removeprefix` for texts, `lstrip` for sets of characters.","Removed: `time.clock` in 3.8, `collections.Mapping` in 3.10."],
}),
/* == end python-38-39 == */
/* == python-310 == */
'python-310': lesson({
  min: 28,
  learn: ["Describe the shape of data with `match` and avoid the capture trap","Write `X | None` and know where it still fails","Stop `zip` from dropping data silently","Read the new error messages and find the real place of a mistake","Use `slots`, `kw_only`, `pairwise` and `bisect` with a key","Say what 3.10 removed and why jumps to it were painful"],
  met: ["Input", "Operation", "Result"],
  boxes: [["robot","The robot","gear","gets commands"],["lang","Syntax","doc","match, |, with"],["msg","Messages","chat","errors that help"],["lib","Library","db","zip, dataclass, bisect"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The robot", h: "What did 3.10 change for a small robot?", 
      p: ["A delivery robot drives through a hospital. It receives commands as lists: `[\"move\", 3, 4]`, `[\"wait\", 10]`, `[\"say\", \"hello\"]`. The program looks at the first element, then at the length, then at the types, and then takes the values out with an index. This gives a long chain of `if` and `elif`, and in every branch there are numbers in brackets such as `cmd[2]`, which say nothing to the reader.",
          "Python 3.10 came out in October 2021. Its new parser, prepared in 3.9, made larger changes to the syntax possible. The best known one is `match`. For daily work the smaller ones are at least as important: a bar between types, a strict `zip`, and error messages that show the place of the mistake and not the line after it. Support for 3.10 ended in October 2026, so today it is the past, and everything in this lesson may be used everywhere."],
      c: ["key","3.10: `match`, `X | Y`, strict `zip`, and much better error messages."], on: ["robot"], o: {"mem":{"l":"The robot","c":["[\"move\", 3, 4]","name, then values","one command"],"hl":[2]}},
      f: [["robot","mem","good","name, then values"]], note: "if cmd[0] == \"move\" and len(cmd) == 3:", m: ["[\"move\", 3, 4]","name, then values","one command"] },
    { tag: "CONCEPT", n: "Shape and values", h: "What does `match` do with a command?", v: "Python 3.10", 
      p: ["`match cmd:` takes the value once. Then the cases are tried from top to bottom. `case [\"move\", x, y]:` describes a shape: a sequence with three elements, the first one equal to `\"move\"`. If it fits, the other two are bound to the names `x` and `y`, and the block runs. After that `match` is finished. There is no falling through into the next case, as in C or Java, and no `break`.",
          "The same idea works for dictionaries, `case {\"type\": \"light\", \"on\": on}:`, where additional keys do no harm, and for objects, `case Point(x=0, y=y):`. With `|` several patterns share one block, with `if` behind the pattern you add a condition. `case _:` takes everything that is left. Without it nothing happens if no case fits, and there is no error either. The lesson “match in Depth” goes through all kinds of patterns."],
      c: ["key","A pattern tests the shape and takes the values out in one line."], on: ["lang"], o: {"mem":{"l":"Shape and values","c":["[\"move\", 3, 4]","case [\"move\", x, y]","x = 3, y = 4"],"hl":[2]}},
      f: [["lang","mem","good","case [\"move\", x, y]"]], note: "match cmd: case [\"move\", x, y]: ...", m: ["[\"move\", 3, 4]","case [\"move\", x, y]","x = 3, y = 4"] },
    { tag: "PROBLEM", n: "The name that takes all", h: "Why does the robot always stop?", v: "Python 3.10", 
      p: ["A colleague defines `STOP = \"stop\"` and writes `case STOP:`. From now on the robot stops at every command. A bare name in a pattern does not compare. It captures: the value is bound to the name, and that always works. So `case STOP:` fits everything and even overwrites the variable `STOP`. If another case follows, Python notices it: “SyntaxError: name capture 'STOP' makes remaining patterns unreachable”. As the last case it goes through without a word.",
          "A name with a dot compares. `case Command.STOP:` with an enum, or `case settings.STOP:`, looks up the value and tests it for equality. Literals such as `\"stop\"` or `0` also compare. The habit is simple: constants for patterns belong into an enum or a module. Capturing must be the default, since the whole point of a pattern is to take values out under new names."],
      c: ["warn","A bare name captures everything. Only literals and names with a dot compare."], bad: ["lang"], o: {"mem":{"l":"The name that takes all","c":["[\"wait\", 10]","case STOP:","fits, and STOP is overwritten"],"hl":[2]}},
      f: [["lang","mem","bad","case STOP:"]], note: "case Command.STOP:", m: ["[\"wait\", 10]","case STOP:","fits, and STOP is overwritten"] },
    { tag: "THEORY", n: "A word on trial", h: "Why did old programs with `match` survive?", v: "Python 3.10", 
      p: ["Thousands of programs use `match` as a variable: `match = re.search(...)`. If it had become a normal keyword such as `if`, they would all have stopped with a syntax error. So `match`, `case` and `_` became soft keywords. They have a special meaning only where a match statement can begin. Everywhere else they are ordinary names, even in the same file. `print(match)` and `match (x):` can stand side by side.",
          "The old parser could not decide this. It looked only one word ahead, and after `match (x)` it is still open whether this is a call or a statement. The new parser, in CPython since 3.9, can try one reading, go back, and try another. That is why 3.9 brought it without visible changes, and 3.10 used it. `type` in 3.12 and `lazy` in 3.15 went the same way. A highlighter that is not up to date can colour such words wrongly. Python is right in this case."],
      c: ["key","Soft keywords have a meaning only in one place. Elsewhere they are names."], on: ["lang"], o: {"mem":{"l":"A word on trial","c":["match = re.search(…)","not a match statement","an ordinary name"],"hl":[2]}},
      f: [["lang","mem","good","not a match statement"]], note: "import keyword; keyword.softkwlist", m: ["match = re.search(…)","not a match statement","an ordinary name"] },
    { tag: "CONCEPT", n: "A bar between types", h: "How do you write “a number or nothing”?", v: "Python 3.10", 
      p: ["The battery sends its level as a number, or `None` if the sensor is silent. The hint used to be `Optional[int]`, and many people read it as “this argument is optional”, which it does not say. Now it is `int | None`: exactly what can come. For several types you write `int | str | None` instead of `Union[int, str, None]`. The imports from `typing` go away, and the order does not matter.",
          "The bar creates a real object at run time. `isinstance(level, int | float)` therefore works, as before with a tuple. The union can be compared and printed. The border is where element types appear: `isinstance(x, list[int] | None)` raises a TypeError for a list, because Python does not look into the elements. For old code Ruff changes `Optional` and `Union` into the new form by itself, as soon as the project says that it needs at least 3.10."],
      c: ["key","`int | None` says exactly which values can come. It also works in `isinstance`."], on: ["lang"], o: {"mem":{"l":"A bar between types","c":["level = None","hint allows int or None","fits"],"hl":[2]}},
      f: [["lang","mem","good","hint allows int or None"]], note: "def show(level: int | None) -> str:", m: ["level = None","hint allows int or None","fits"] },
    { tag: "PROBLEM", n: "The bar and the text", h: "Why does the import fail with a TypeError?", 
      p: ["The class `Robot` has a method that returns another robot or nothing. Inside the class the name does not exist yet, so somebody writes it as text: `def next(self) -> \"Robot\" | None:`. In 3.10 the module does not even load: “unsupported operand type(s) for |: 'str' and 'NoneType'”. The bar is calculated, and a text has no such operator. The right way is to put everything into the quotation marks: `\"Robot | None\"`.",
          "Two other ways lead out. `from __future__ import annotations` keeps all hints as text and calculates none of them. Since Python 3.14 this is hardly needed, because annotations are only calculated when somebody asks for them. Then `Robot | None` works without any marks. But code that must run on older versions still meets the problem. The same is true for `X = int | None` outside of a hint on Python 3.9: there it is a TypeError at once."],
      c: ["warn","`\"Robot\" | None` is a TypeError. Put the whole hint into the marks."], bad: ["lang"], o: {"mem":{"l":"The bar and the text","c":["a text and None","text has no bar for types","TypeError"],"hl":[2]}},
      f: [["lang","mem","bad","text has no bar for types"]], note: "def next(self) -> \"Robot | None\":", m: ["a text and None","text has no bar for types","TypeError"] },
    { tag: "CONCEPT", n: "Zip that checks", h: "Where did the last room go?", v: "Python 3.10", 
      p: ["The robot has a list of rooms and a list of parcels. `for room, parcel in zip(rooms, parcels)` runs through both. One morning there are four rooms and three parcels. `zip` stops at the shorter one, and the fourth room gets nothing. There is no error, no message, only a nurse who waits. This behaviour is right for endless iterators, for example with `count()`. For two lists that belong together it hides mistakes.",
          "`zip(rooms, parcels, strict=True)` raises a ValueError as soon as one side ends before the other: “zip() argument 2 is shorter than argument 1”. Note when that happens. The pairs before it have already been delivered, because `zip` works step by step and does not know the lengths. If nothing may happen in case of an error, make a list first or compare the lengths. The default is still the silent way. Ruff's rule B905 asks you to decide. Since 3.14 `map` knows `strict` as well."],
      c: ["key","`strict=True` turns silent loss into a ValueError, but only at the end of the shorter side."], on: ["lib"], o: {"mem":{"l":"Zip that checks","c":["4 rooms, 3 parcels","zip(…, strict=True)","ValueError after 3 pairs"],"hl":[2]}},
      f: [["lib","mem","good","zip(…, strict=True)"]], note: "for room, parcel in zip(rooms, parcels, strict=True):", m: ["4 rooms, 3 parcels","zip(…, strict=True)","ValueError after 3 pairs"] },
    { tag: "CONCEPT", n: "Two in one with", h: "How do you open two files without a backslash?", v: "Python 3.10", 
      p: ["The robot copies its log: it opens one file for reading and one for writing. In one `with` the line became too long, and Python did not allow brackets there. The ways out were a backslash at the end of the line, which breaks if a space follows it, or two nested blocks with twice the indentation. Since 3.10 brackets around the whole list are allowed, one file per line, with a comma after the last one.",
          "The meaning has not changed. The managers are entered from top to bottom and left from bottom to top. If the second `open` fails, the first file is still closed. A later entry may use an earlier one. The formatter in Ruff uses this form automatically when the target version is high enough. Strictly speaking 3.9 could already read it, because it had the new parser, but only 3.10 made it an official part of the language."],
      c: ["key","Brackets around several managers. Entered from the top, left from the bottom."], on: ["lang"], o: {"mem":{"l":"Two in one with","c":["read and write","with ( …, … ):","both closed, in reverse order"],"hl":[2]}},
      f: [["lang","mem","good","with ( …, … ):"]], note: "with (open(\"a\") as src, open(\"b\", \"w\") as dst):", m: ["read and write","with ( …, … ):","both closed, in reverse order"] },
    { tag: "CONCEPT", n: "Errors that help", h: "Which line is really wrong?", v: "Python 3.10", 
      p: ["In the route table somebody forgets a bracket: `route = [1, 2`. Up to 3.9 the message was “invalid syntax”, and the arrow pointed to the next line, which was completely innocent. Beginners looked for the mistake there for hours. Since 3.10 it says: “'[' was never closed”, and the arrow points at the bracket itself. The parser remembers what is open and asks what is missing before it reports.",
          "There are many more such cases. `if x = 3:` asks “Maybe you meant '==' or ':=' instead of '='?”. `if ready` without a colon says “expected ':'”. A forgotten comma leads to “Perhaps you forgot a comma?”. For names and attributes the traceback looks for similar ones: “Did you mean: 'battery'?”. This suggestion is made when the traceback is printed, not when the error is created. So it is missing from `str(e)` in your log file."],
      c: ["key","Since 3.10 the message points to the cause, not to the place where the parser gave up."], on: ["msg"], o: {"mem":{"l":"Errors that help","c":["route = [1, 2","the bracket is remembered","'[' was never closed"],"hl":[2]}},
      f: [["msg","mem","good","the bracket is remembered"]], note: "SyntaxError: '[' was never closed", m: ["route = [1, 2","the bracket is remembered","'[' was never closed"] },
    { tag: "CONCEPT", n: "Better dataclasses", h: "What do `slots` and `kw_only` prevent?", v: "Python 3.10", 
      p: ["The robot stores thousands of positions as dataclass objects. A normal object keeps its fields in a dictionary. This costs memory, and a wrong name such as `pos.lable = \"x\"` quietly creates a new field. With `@dataclass(slots=True)` there are only the declared fields. The object becomes smaller, and the typing mistake is an AttributeError. Slots existed before, but together with default values in a dataclass they did not work without tricks.",
          "`kw_only=True` makes the fields available only by name. `Position(3, 4, True, False)` says nothing; `Position(x=3, y=4, indoor=True, locked=False)` does. It also solves an old problem with inheritance: a field without a default could not follow one with a default, so base classes with defaults were a dead end. For fields given by name the order does not matter. You can set it for one field or use the marker `_: KW_ONLY` from a certain line on."],
      c: ["key","`slots=True` forbids unknown fields and saves memory. `kw_only=True` makes calls readable."], on: ["lib"], o: {"mem":{"l":"Better dataclasses","c":["pos.lable = \"x\"","slots=True","AttributeError"],"hl":[2]}},
      f: [["lib","mem","good","slots=True"]], note: "@dataclass(slots=True, kw_only=True)", m: ["pos.lable = \"x\"","slots=True","AttributeError"] },
    { tag: "CONCEPT", n: "Small helpers", h: "Which loops can you delete?", v: "Python 3.10", 
      p: ["The robot measures the way between two neighbouring stops. The loop with `range(len(stops) - 1)` and `stops[i + 1]` is a classic place for a mistake by one. `itertools.pairwise(stops)` gives the pairs directly: first and second, second and third. It works with every iterable, also with a generator, and with one element it gives nothing. For larger windows there is a recipe in the documentation of itertools.",
          "The functions in `bisect` got a `key`. To find a place in a sorted list of stops by distance, you no longer need a second list with only the distances. Note that the searched value is compared as it is; the key is applied only to the elements of the list. `int.bit_count()` counts the ones in the binary form, for example for flags of sensors. And `statistics` now offers `correlation` and `linear_regression`, for which many people installed a big package."],
      c: ["key","`pairwise` for neighbours, `bisect` with `key`, `bit_count` for flags."], on: ["lib"], o: {"mem":{"l":"Small helpers","c":["stops 0, 4, 9","pairwise","(0, 4), (4, 9)"],"hl":[2]}},
      f: [["lib","mem","good","pairwise"]], note: "for a, b in itertools.pairwise(stops):", m: ["stops 0, 4, 9","pairwise","(0, 4), (4, 9)"] },
    { tag: "CASE", n: "The hard jump", h: "Why did so many programs stop at 3.10?", 
      p: ["The robot uses an old package that calls `collections.Mapping`. It had warned since Python 3.3, for nine years, and in 3.10 the name was gone. In `asyncio` most functions lost the parameter `loop`, so `asyncio.sleep(1, loop=loop)` was a TypeError. `distutils` began to warn and disappeared in 3.12. Together with the removals of 3.9 this was the end of many bridges to Python 2.",
          "In addition there was a mistake that had nothing to do with removals. Many scripts compared versions as texts, and as a text `\"3.10\"` is smaller than `\"3.9\"`, because the 1 comes before the 9. Others read `sys.version[:3]` and saw `3.1`. In YAML files `python: 3.10` without quotation marks became the number 3.1. All three were repaired once and work since then. Compare `sys.version_info >= (3, 10)`, and write versions as texts in configuration files."],
      c: ["warn","`\"3.10\" < \"3.9\"` is True for texts. Compare `sys.version_info` with a tuple."], bad: ["lib"], o: {"mem":{"l":"The hard jump","c":["\"3.10\" / \"3.9\"","compared as texts","3.10 is “older”"],"hl":[2]}},
      f: [["lib","mem","bad","compared as texts"]], note: "if sys.version_info >= (3, 10):", m: ["\"3.10\" / \"3.9\"","compared as texts","3.10 is “older”"] },
    { tag: "RECAP", n: "The robot today", h: "What remains of the long chain?", 
      p: ["The chain of `if` and `elif` is now a `match` with four cases, and each one shows how its command looks. The constants are in an enum, so nothing is captured by mistake. The battery level is `int | None`. Rooms and parcels go through a strict `zip`, and a missing parcel is reported. The positions are dataclasses with slots. When somebody forgets a bracket, the message shows it.",
          "Do not turn every `if` into a `match`. For a simple comparison of one value with two others, `if` is shorter, and a dictionary with functions is often better if commands are added by plugins. `match` is good where the shape decides: messages, syntax trees, answers in JSON. In an interview name this border, and the trap with the bare name. It shows more than knowing the syntax."],
      c: ["key","`match` where the shape decides, `if` for a simple comparison."], on: ["robot"], o: {"mem":{"l":"The robot today","c":["long if chain","match, enum, strict zip","shape is visible, loss is reported"],"hl":[2]}},
      f: [["robot","mem","good","match, enum, strict zip"]], note: "requires-python = \">=3.11\"   # 3.10 ended in October 2026", m: ["long if chain","match, enum, strict zip","shape is visible, loss is reported"],
      table: [["New","Helps with","Mind"],["match","shapes of data","a bare name captures"],["Union with a bar","clear hints","not with a text on one side"],["zip(strict=True)","lists that belong together","error only at the end"],["with ( … )","several files","entered from the top"],["slots, kw_only","dataclasses","no new fields"],["pairwise, bisect key","neighbours, sorted lists","value is compared without key"]] },
  ],
  code: { title: 'PYTHON', name: "robot.py", src: `from dataclasses import dataclass
from enum import Enum
from itertools import pairwise

class Word(Enum):
    STOP = "stop"

@dataclass(slots=True, kw_only=True)
class Position:
    x: int = 0
    y: int = 0

def run(cmd, pos):
    match cmd:
        case ["move", int(x), int(y)]:
            pos.x, pos.y = x, y
            return f"moved to {pos.x}/{pos.y}"
        case ["wait", seconds] if seconds > 60:
            return "too long"
        case ["wait", seconds]:
            return f"waiting {seconds}"
        case {"say": text, "loud": True}:        # additional keys do no harm
            return text.upper()
        case Word.STOP | []:                     # with a dot: compared, not captured
            return "stopped"
        case _:
            return f"unknown: {cmd!r}"

pos = Position()
for cmd in [["move", 3, 4], ["move", "a", 4], ["wait", 90], ["wait", 5],
            {"say": "hello", "loud": True, "id": 7}, Word.STOP, "move"]:
    print(run(cmd, pos))

def battery(level: int | None) -> str:
    return "silent" if level is None else f"{level} %"

print(battery(80), battery(None), isinstance(80, int | None))
print([b - a for a, b in pairwise([0, 4, 9])])
try:
    pos.lable = "ward"
except AttributeError as e:
    print("AttributeError:", str(e).split(" and")[0])`, out: `moved to 3/4
unknown: ['move', 'a', 4]
too long
waiting 5
HELLO
stopped
unknown: 'move'
80 % silent True
[4, 5]
AttributeError: 'Position' object has no attribute 'lable'
` },
  codes: [{ title: 'PYTHON', name: "surprises.py", src: `from bisect import bisect_left

STOP = "stop"
match ["wait", 10]:
    case STOP:                                   # a bare name captures everything
        print("stopped, STOP is now", STOP)

rooms, parcels, done = ["A", "B", "C", "D"], [1, 2, 3], []
try:
    for room, parcel in zip(rooms, parcels, strict=True):
        done.append(room)
except ValueError as e:
    print(e, "| already delivered:", done)

def message(source):
    try:
        compile(source, "x", "exec")
    except SyntaxError as e:
        return f"line {e.lineno}: {e.msg}"

print(message("route = [1, 2\\nspeed = 3"))
print(message("if speed = 3:\\n    pass"))
print(message("if speed\\n    pass"))
print(message("d = {'a': 1 'b': 2}"))

try:
    "Robot" | None
except TypeError as e:
    print("TypeError:", e)

stops = [("ward", 5), ("lab", 12), ("kitchen", 30)]
print(bisect_left(stops, 12, key=lambda stop: stop[1]), (0b1011).bit_count())
print("3.10" < "3.9", (3, 10) < (3, 9))

match = "still a name"                           # soft keyword
print(match)`, out: `stopped, STOP is now ['wait', 10]
zip() argument 2 is shorter than argument 1 | already delivered: ['A', 'B', 'C']
line 1: '[' was never closed
line 1: invalid syntax. Maybe you meant '==' or ':=' instead of '='?
line 1: expected ':'
line 1: invalid syntax. Perhaps you forgot a comma?
TypeError: unsupported operand type(s) for |: 'str' and 'NoneType'
1 3
True False
still a name
` }],
  quiz: [["What does `case STOP:` do, if STOP is a variable?",["It compares with its value","It captures any value","It raises a NameError"],1,"A bare name is a capture pattern. Use an enum or another name with a dot."],["`zip([1, 2, 3], [1, 2], strict=True)` in a loop: what happens?",["An error before the first pair","Two pairs, then an error","Three pairs, the last with None"],1,"zip does not know the lengths. It notices the difference at the end of the shorter side."],["Which hint works on Python 3.10 inside the class Robot itself?",["\"Robot\" | None","Robot | None","\"Robot | None\""],2,"The whole hint as text is not calculated. The other two fail while the class is created."]],
  cheat: ["`match` tests the shape and binds names; no falling through, no error without a fitting case.","A bare name captures. Compare with literals or names with a dot (`Word.STOP`).","`int | None` instead of `Optional[int]`; also in isinstance.","`\"Robot\" | None` fails; write `\"Robot | None\"`.","`zip(a, b, strict=True)`: ValueError when one side ends early.","Several managers: `with (open(a) as x, open(b) as y):`","`@dataclass(slots=True, kw_only=True)`, `itertools.pairwise`, `bisect(..., key=)`, `int.bit_count()`.","Removed: `collections.Mapping`, `loop=` in asyncio. Never compare versions as texts."],
}),
/* == end python-310 == */
/* == python-311 == */
'python-311': lesson({
  min: 29,
  learn: ["Explain why 3.11 is faster and for which programs that matters","Read the marks in a traceback","Add context to an error with `add_note`","Handle several errors at once with `except*`","Start related tasks with TaskGroup and limit them with `timeout`","Read TOML, use `Self` and `StrEnum`, and avoid the change in f-strings"],
  met: ["Input", "Operation", "Result"],
  boxes: [["app","Price search","code","asks three shops"],["core","Interpreter","gear","learns the types"],["err","Errors","x","groups, notes, marks"],["lib","Library","db","tomllib, StrEnum, asyncio"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Three shops", h: "What happens if two of three requests fail?", 
      p: ["A price search asks three shops at the same time. North answers with 12 euros. South sends a text that is not a number. West does not answer at all. So there are two errors at once, of two different kinds. Until 3.10 Python could raise only one. The usual tool, `asyncio.gather`, passes on the first error, and the second one disappears or is written to a log that nobody reads.",
          "Python 3.11 came out in October 2022. For most people it was “the fast one”, about a quarter faster on average, without a changed line. For everybody who works with several tasks it brought more: groups of errors, `except*`, and `TaskGroup`. And for the daily work there are tracebacks that mark the exact place in a line, and `tomllib` for configuration files. 3.11 now gets only security fixes, until October 2027."],
      c: ["key","3.11: faster without changes, errors in groups, tasks in groups, exact tracebacks."], on: ["app"], o: {"mem":{"l":"Three shops","c":["12, “n/a”, no answer","one result, two errors","which one is raised?"],"hl":[2]}},
      f: [["app","mem","good","one result, two errors"]], note: "await asyncio.gather(north(), south(), west())", m: ["12, “n/a”, no answer","one result, two errors","which one is raised?"] },
    { tag: "CONCEPT", n: "It learns the types", h: "How can the same code be 25 % faster?", v: "Python 3.11", 
      p: ["The search adds prices in a loop: `total += price`. For Python a plus can mean anything: numbers, texts, lists, your own class. Each time it must look at both objects and find the right function. Up to 3.10 it did this in every round, even if a float had come ten thousand times. The interpreter of 3.11 watches. After a few rounds it replaces the general instruction with a special one: “add two floats”.",
          "The special instruction begins with a short check: are both really floats? If yes, it calculates at once. If a text appears, it goes back to the general way, and after some misses it gives up the specialisation. This is called the specializing adaptive interpreter, PEP 659. It is not a JIT: no machine code is created, only bytecode is exchanged for better bytecode, inside the running function. You can see it with `dis.dis(f, adaptive=True)` after some calls."],
      c: ["key","Hot instructions are replaced by special ones for the types that really appear."], on: ["core"], o: {"mem":{"l":"It learns the types","c":["total += price","always two floats","BINARY_OP_ADD_FLOAT"],"hl":[2]}},
      f: [["core","mem","good","always two floats"]], note: "dis.dis(total, adaptive=True)", m: ["total += price","always two floats","BINARY_OP_ADD_FLOAT"] },
    { tag: "THEORY", n: "Where it helps", h: "Will the price search be 25 % faster?", 
      p: ["25 % is the average of a collection of test programs; single ones gained between 10 and 60 %. The gain sits in Python code: loops, calls of Python functions, access to attributes. A call no longer needs a new round of the C interpreter, and the objects for frames are only created if a debugger asks for them. A `try` block costs nothing as long as nothing happens. Only the case with an error has to look up where to go on.",
          "Our search waits 300 ms for the shops and calculates 2 ms. A quarter of 2 ms is half a millisecond, so nobody notices. The same is true for programs that mostly run in NumPy or in the database. For a template engine, a parser or a rule system it is the cheapest speed you can get: a change of version. Measure your own program and not the number from the headline. And do not build strange code for the specialisation. Functions with stable types are enough."],
      c: ["key","The gain is in Python code. Waiting for a network or a database stays the same."], on: ["core"], o: {"mem":{"l":"Where it helps","c":["300 ms waiting, 2 ms Python","25 % less of 2 ms","0.5 ms saved"],"hl":[2]}},
      f: [["core","mem","good","25 % less of 2 ms"]], note: "python -m timeit -s \"...\" \"total(prices)\"", m: ["300 ms waiting, 2 ms Python","25 % less of 2 ms","0.5 ms saved"] },
    { tag: "CONCEPT", n: "The exact place", h: "Which part of the line is None?", v: "Python 3.11", 
      p: ["The line is `price = data[\"shop\"][\"offer\"][\"price\"]`, and the error is “'NoneType' object is not subscriptable”. Which of the three was None? Up to 3.10 the traceback showed only the line, and you had to add prints. Since 3.11 there are marks under it. `~~~~` shows the part that was being calculated, and `^^^^` the operation that failed. Here the marks end under `[\"price\"]`, so `data[\"shop\"][\"offer\"]` was None.",
          "For this the compiler stores the column of each instruction, not only the line. It makes the `.pyc` files somewhat larger; `-X no_debug_ranges` turns it off, which is hardly ever worth it. The marks also help in long calculations, `(a / b / c) * (d / e)`, where only one division has the zero. They need the source text. If only a bytecode file is on the server or the source has been changed in the meantime, they are missing or wrong."],
      c: ["key","`~~~` is the expression, `^^^` the operation that failed."], on: ["err"], o: {"mem":{"l":"The exact place","c":["data[\"shop\"][\"offer\"][\"price\"]","marks under [\"price\"]","the offer was None"],"hl":[2]}},
      f: [["err","mem","good","marks under [\"price\"]"]], note: "~~~~~~~~~~~~~~~~~~~~~^^^^^^^^^", m: ["data[\"shop\"][\"offer\"][\"price\"]","marks under [\"price\"]","the offer was None"] },
    { tag: "CONCEPT", n: "A note on the error", h: "How does the error say which shop it was?", v: "Python 3.11", 
      p: ["Deep inside `float(\"n/a\")` raises a ValueError. The message says what is wrong with the text, but not from which shop it came. Only the loop outside knows this. The old way was to catch the error and raise a new one: `raise ShopError(\"south\") from e`. This changes the type, so callers with `except ValueError` no longer catch it, and the traceback becomes twice as long.",
          "Since 3.11 there is a lighter way: `e.add_note(\"shop: south\")`, then a bare `raise`. The error stays the same object with the same type. The note appears under the message in the traceback, and all notes are in the list `e.__notes__`. Every level may add one. `str(e)` does not contain them, so a log that only writes `str(e)` misses them. Use notes for people. If a program has to decide something, give it an own exception class with an attribute."],
      c: ["key","`add_note` adds context without changing the type of the error."], on: ["err"], o: {"mem":{"l":"A note on the error","c":["ValueError: … 'n/a'","e.add_note(\"shop: south\")","same error, one more line"],"hl":[2]}},
      f: [["err","mem","good","e.add_note(\"shop: south\")"]], note: "except ValueError as e: e.add_note(f\"shop: {name}\"); raise", m: ["ValueError: … 'n/a'","e.add_note(\"shop: south\")","same error, one more line"] },
    { tag: "THEORY", n: "Several at once", h: "What is an ExceptionGroup?", v: "Python 3.11", 
      p: ["South failed with a ValueError and West with a TimeoutError. They have nothing to do with each other, and neither is the cause of the other. So both must be reported. `ExceptionGroup(\"shops\", [err1, err2])` packs them: a message and a list of errors. It is an exception itself, so it can be raised and goes up as usual. The traceback shows it as a tree, with a branch for each error.",
          "Groups can contain groups, because a task may itself have started tasks. With `e.exceptions` you get the direct members, with `e.subgroup(ValueError)` a smaller tree with only the fitting ones, and with `e.split(...)` both halves. An empty group is not allowed. There are two classes: `ExceptionGroup` accepts only normal exceptions and is caught by `except Exception`. `BaseExceptionGroup` may also contain things such as KeyboardInterrupt."],
      c: ["key","A group is one exception that contains several, as a tree."], on: ["err"], o: {"mem":{"l":"Several at once","c":["ValueError + TimeoutError","ExceptionGroup(\"shops\", […])","both are reported"],"hl":[2]}},
      f: [["err","mem","good","ExceptionGroup(\"shops\", […])"]], note: "raise ExceptionGroup(\"shops\", errors)", m: ["ValueError + TimeoutError","ExceptionGroup(\"shops\", […])","both are reported"] },
    { tag: "PROBLEM", n: "Old except, new error", h: "Why does `except ValueError` no longer work?", v: "Python 3.11", 
      p: ["Around the search there is `except ValueError: use_old_price()`. After the change to groups it catches nothing. What arrives is an ExceptionGroup, and that is no ValueError, even if it contains one. This is the most common surprise when a library starts to use groups. `except*` looks into the group: `except* ValueError as eg:` takes out all fitting errors, and `eg` is again a group, even if there is only one.",
          "The rest goes on to the next `except*`. So several branches can run one after the other, one for each kind, which never happens with a normal `except`. What remains at the end is raised again as a smaller group. You must not mix `except` and `except*` in one `try`, and `return`, `break` and `continue` are forbidden inside of `except*`, because there may still be errors that have not been handled."],
      c: ["warn","`except ValueError` does not see into a group. `except*` does, and several branches can run."], bad: ["err"], o: {"mem":{"l":"Old except, new error","c":["group of two errors","except* ValueError","one handled, one goes on"],"hl":[2]}},
      f: [["err","mem","bad","except* ValueError"]], note: "except* ValueError as eg: use_old_price(eg.exceptions)", m: ["group of two errors","except* ValueError","one handled, one goes on"] },
    { tag: "CONCEPT", n: "Tasks in a group", h: "Who stops West if South fails?", v: "Python 3.11", 
      p: ["With `gather` South fails, the caller gets the error, and West goes on running in the background, although nobody wants its answer any more. `asyncio.TaskGroup` puts a frame around the tasks: `async with asyncio.TaskGroup() as tg:` and inside `tg.create_task(ask(shop))`. The block is left only when all its tasks are finished. No task can be forgotten, and none lives longer than the block. This is called structured concurrency.",
          "If one task fails, the group cancels the others, waits until they have cleaned up, and then raises an ExceptionGroup with all real errors. The results are in the task objects: `t.result()` after the block. If a shop may fail without stopping the others, catch the error inside the task and return None. That is a decision about your program, and now it stands in the right place. The module “Professional asyncio” goes deeper."],
      c: ["key","The block ends when all tasks have ended. One error cancels the rest."], on: ["lib"], o: {"mem":{"l":"Tasks in a group","c":["South fails","group cancels West","ExceptionGroup, nothing left running"],"hl":[2]}},
      f: [["lib","mem","good","group cancels West"]], note: "async with asyncio.TaskGroup() as tg:", m: ["South fails","group cancels West","ExceptionGroup, nothing left running"] },
    { tag: "CONCEPT", n: "Time is up", h: "How long may a shop think?", v: "Python 3.11", 
      p: ["West does not answer. `async with asyncio.timeout(2):` gives a whole block two seconds, no matter how many `await` are inside. When the time is over, the running operation is cancelled, and at the end of the block a TimeoutError appears. Before this there was `asyncio.wait_for`, which can only watch one awaitable. For several steps you had to pack them into an extra function.",
          "Note where you catch the error. Inside the block it is not a TimeoutError yet but a CancelledError, and that one must not be swallowed. The `try` belongs around the block. With 3.11 `asyncio.TimeoutError` became simply the built-in `TimeoutError`, so one name is enough. The limit can also be changed while it is running, with `cm.reschedule(...)`. It only works at places with `await`. A long calculation without one is not interrupted."],
      c: ["key","`asyncio.timeout` limits a block. Catch TimeoutError outside of it."], on: ["lib"], o: {"mem":{"l":"Time is up","c":["West is silent","async with asyncio.timeout(2)","TimeoutError after 2 s"],"hl":[2]}},
      f: [["lib","mem","good","async with asyncio.timeout(2)"]], note: "async with asyncio.timeout(2): answer = await west()", m: ["West is silent","async with asyncio.timeout(2)","TimeoutError after 2 s"] },
    { tag: "CONCEPT", n: "Reading TOML", h: "How does the program read its settings?", v: "Python 3.11", 
      p: ["The addresses of the shops are in `shops.toml`. Since `pyproject.toml` exists, every Python project has such a file, but the language could not read it. `tomllib` can: `with open(\"shops.toml\", \"rb\") as f: conf = tomllib.load(f)`. The result consists of normal dictionaries, lists, numbers, texts, bools and even dates. Unlike in an INI file, `timeout = 2.5` arrives as a float and not as a text.",
          "Two things surprise at first. The file must be opened in binary mode, because TOML is always UTF-8 and the module wants to decode it itself; with a text file there is a TypeError. And there is no `dump`. The standard library only reads. To write, you need a package such as `tomli-w`, or `tomlkit`, which also keeps the comments. For versions before 3.11 there is `tomli` with the same functions."],
      c: ["key","`tomllib` reads only, and it wants a file in binary mode."], on: ["lib"], o: {"mem":{"l":"Reading TOML","c":["timeout = 2.5","tomllib.load(f)","{\"timeout\": 2.5}"],"hl":[2]}},
      f: [["lib","mem","good","tomllib.load(f)"]], note: "with open(\"shops.toml\", \"rb\") as f: conf = tomllib.load(f)", m: ["timeout = 2.5","tomllib.load(f)","{\"timeout\": 2.5}"] },
    { tag: "CONCEPT", n: "The type Self", h: "What does `limit()` return?", v: "Python 3.11", 
      p: ["The class `Query` has methods that return the object itself, so that calls can be chained: `Query().shop(\"north\").limit(5)`. The hint used to be `-> \"Query\"`. For a subclass `BookQuery` this is wrong: after `.limit(5)` the checker sees only a `Query` and complains about `.author(...)`. The right way was a TypeVar with a bound, three lines that hardly anybody could read. Now it is `def limit(self, n: int) -> Self:`.",
          "`Self` stands for the class on which the method was called. It is also right for constructors with `@classmethod` and for `__enter__`. At run time nothing changes. 3.11 brought two more useful hints: `NotRequired` for keys of a TypedDict that may be missing, and `LiteralString` for functions that must not get texts from outside, for example SQL. It is the checker that enforces them, not Python."],
      c: ["key","`Self` means the class of the object, also in subclasses."], on: ["lib"], o: {"mem":{"l":"The type Self","c":["BookQuery().limit(5)","-> Self","still a BookQuery"],"hl":[2]}},
      f: [["lib","mem","good","-> Self"]], note: "def limit(self, n: int) -> Self:", m: ["BookQuery().limit(5)","-> Self","still a BookQuery"] },
    { tag: "PROBLEM", n: "The colour in the text", h: "Why does the page show `Status.OPEN`?", v: "Python 3.11", 
      p: ["The shop had `class Status(str, Enum): OPEN = \"open\"`, and a page wrote `f\"{status}\"`. On 3.10 this gave `open`. On 3.11 it gives `Status.OPEN`, and the CSS classes and links on the page were broken. `format()` and `str()` had answered differently before; now they agree, but in the direction that many had not expected. Comparing with `\"open\"` still works, so no test failed.",
          "The new class `StrEnum` is made for this. Its members are texts, `str()` and f-strings give the value, and `auto()` creates the name in lower case. For old code `.value` says clearly what you want and works in every version. A second change hits data from outside: `int(\"1\" * 5000)` is now a ValueError. More than 4300 digits are refused, because the conversion takes very long and could be used to block a server. The fix also went into older versions."],
      c: ["warn","f-strings of `(str, Enum)` show the name since 3.11. Use `StrEnum` or `.value`."], bad: ["lib"], o: {"mem":{"l":"The colour in the text","c":["f\"{Status.OPEN}\"","(str, Enum) on 3.11","'Status.OPEN'"],"hl":[2]}},
      f: [["lib","mem","bad","(str, Enum) on 3.11"]], note: "class Status(StrEnum): OPEN = auto()", m: ["f\"{Status.OPEN}\"","(str, Enum) on 3.11","'Status.OPEN'"] },
    { tag: "RECAP", n: "The new search", h: "What does the search look like now?", 
      p: ["Each shop is a task in a TaskGroup, and each has a `timeout`. If a price cannot be read, the error gets a note with the name of the shop. The caller has two branches with `except*`: for wrong data it takes the old price, for a missing answer it shows a hint. Nothing runs on in the background. The addresses come from a TOML file, the states of an order are a `StrEnum`.",
          "If you are asked about 3.11, do not only say “it is faster”. Say why: special instructions for the types that appear, cheaper calls, `try` without cost. Then name the second subject: errors that happen at the same time now have a form, and tasks have a frame. And the traps: `except` does not look into groups, `tomllib` needs binary mode, and enums with `str` print differently."],
      c: ["key","Two subjects: speed through stable types, and order for things that happen at once."], on: ["app"], o: {"mem":{"l":"The new search","c":["three shops","TaskGroup, timeout, except*","every error has its place"],"hl":[2]}},
      f: [["app","mem","good","TaskGroup, timeout, except*"]], note: "requires-python = \">=3.11\"", m: ["three shops","TaskGroup, timeout, except*","every error has its place"],
      table: [["New","Helps with","Mind"],["adaptive interpreter","Python loops and calls","no help while waiting"],["marks in tracebacks","long lines","need the source"],["ExceptionGroup, except*","several errors","except does not look inside"],["TaskGroup, timeout","related tasks","one error cancels all"],["tomllib","settings","binary mode, reads only"],["StrEnum, Self","states, chained calls","(str, Enum) prints the name"]] },
  ],
  code: { title: 'PYTHON', name: "prices.py", src: `import asyncio

async def ask(shop, answer, wait=0):
    await asyncio.sleep(wait)
    try:
        return float(answer)
    except ValueError as e:
        e.add_note(f"shop: {shop}")              # same error, one more line
        raise

async def slow(shop):
    try:
        async with asyncio.timeout(0.02):        # the limit for the whole block
            await asyncio.sleep(5)
    except TimeoutError:
        raise TimeoutError(f"{shop} does not answer") from None

async def main():
    async with asyncio.TaskGroup() as tg:        # all fine: results after the block
        tasks = [tg.create_task(ask("north", "12.5")), tg.create_task(ask("east", "11"))]
    print([t.result() for t in tasks])

    try:
        async with asyncio.TaskGroup() as tg:    # South fails, so West is cancelled
            tg.create_task(ask("south", "n/a"))
            west = tg.create_task(ask("west", "10", wait=5))
    except* ValueError as group:
        for e in group.exceptions:
            print(type(e).__name__, e.__notes__)
    print("west cancelled:", west.cancelled())

    try:
        await slow("west")
    except TimeoutError as e:
        print(e)

await main()`, out: `[12.5, 11.0]
ValueError ['shop: south']
west cancelled: True
west does not answer
` },
  codes: [{ title: 'PYTHON', name: "groups.py", src: `import io
import tomllib
from enum import Enum, StrEnum, auto

def check():
    raise ExceptionGroup("shops", [ValueError("n/a"), TimeoutError("west"), ValueError("??")])

try:
    try:
        check()
    except ValueError:
        print("never printed")                   # a group is no ValueError
except ExceptionGroup as group:
    print("arrived as a group:", group)

try:
    check()
except* ValueError as group:                     # both branches run
    print("wrong data:", [str(e) for e in group.exceptions])
except* TimeoutError as group:
    print("no answer:", [str(e) for e in group.exceptions])

class Old(str, Enum):
    OPEN = "open"

class New(StrEnum):
    OPEN = auto()

print(f"{Old.OPEN} {New.OPEN} {Old.OPEN == 'open' == New.OPEN}")

text = b"timeout = 2.5\\n[shops]\\nnorth = 'https://north.example'\\nopen = [9, 18]\\n"
print(tomllib.load(io.BytesIO(text)))
try:
    tomllib.load(io.StringIO("a = 1"))           # text mode is refused
except TypeError:
    print("TypeError: binary mode, please")
try:
    int("1" * 5000)
except ValueError as e:
    print(str(e).split(":")[0])`, out: `arrived as a group: shops (3 sub-exceptions)
wrong data: ['n/a', '??']
no answer: ['west']
Old.OPEN open True
{'timeout': 2.5, 'shops': {'north': 'https://north.example', 'open': [9, 18]}}
TypeError: binary mode, please
Exceeds the limit (4300 digits) for integer string conversion
` }],
  quiz: [["A TaskGroup raises a group with one ValueError. Who catches it?",["except ValueError","except* ValueError","nobody can"],1,"The group itself is no ValueError. except* looks inside."],["Which program gains most from 3.11?",["One that waits for a database","One that calculates in NumPy","One with long loops in Python"],2,"The faster interpreter only helps where Python code is running."],["How do you open a file for tomllib.load?",["open(p, \"rb\")","open(p)","open(p, encoding=\"utf-8\")"],0,"TOML is always UTF-8, and the module decodes it itself."]],
  cheat: ["3.11 is about 25 % faster in Python code: special instructions, cheaper calls, free `try`.","Traceback marks: `~~~` the expression, `^^^` the operation that failed.","`e.add_note(\"…\")` then `raise`: same error with context, not in `str(e)`.","`ExceptionGroup(\"msg\", [e1, e2])`; `except*` takes out the fitting ones, the rest goes on.","`async with asyncio.TaskGroup() as tg`: waits for all, one error cancels the rest.","`async with asyncio.timeout(2)`: catch TimeoutError outside of the block.","`tomllib.load(open(p, \"rb\"))` reads, nothing writes.","`StrEnum` prints the value; `(str, Enum)` prints the name since 3.11."],
}),
/* == end python-311 == */
};
