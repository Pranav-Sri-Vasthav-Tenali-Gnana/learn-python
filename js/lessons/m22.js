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
/* == python-312 == */
'python-312': lesson({
  min: 28,
  learn: ["Use f-strings without the old limits and know when not to","Write generic functions and classes with `[T]` and aliases with `type`","Explain why an alias is calculated late and where T is visible","Protect overriding methods with `@override`","Say what changed inside: comprehensions, a GIL per interpreter, sys.monitoring","Repair what broke: distutils, setuptools, utcnow, bad escapes"],
  met: ["Input", "Operation", "Result"],
  boxes: [["report","Tour report","code","prints the tours"],["lang","Syntax","doc","f-strings, [T], type"],["core","Interpreter","gear","faster lists, monitoring"],["break","What broke","x","distutils, utcnow, \\d"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The report", h: "What did 3.12 do for a program that prints tours?", 
      p: ["A hiking club has a program that prints its tours: a name, the days, the meeting point, the length. It was written over the years. The f-strings contain helper variables that exist only because of the quotation marks. The class for the store of tours begins with a `TypeVar` that nobody can explain. And after the change to 3.12 the installation stopped with an error, although nobody had touched the code.",
          "Python 3.12 came out in October 2023. It made two things simpler that everybody writes, f-strings and generic types, and it cleaned up the library more thoroughly than the versions before. This explains its two reputations: a pleasure to write, a trouble to install. It gets security fixes until October 2028, so you will meet it on servers for some time. We go through both sides with the report."],
      c: ["key","3.12: free f-strings, simple generics, and a big clean-up in the library."], on: ["report"], o: {"mem":{"l":"The report","c":["a tour report","new syntax, old packages","shorter code, broken installation"],"hl":[2]}},
      f: [["report","mem","good","new syntax, old packages"]], note: "f\"{tour[\"name\"]}: {\", \".join(tour[\"days\"])}\"", m: ["a tour report","new syntax, old packages","shorter code, broken installation"] },
    { tag: "CONCEPT", n: "Free f-strings", h: "Why did this line fail before?", v: "Python 3.12", 
      p: ["The report should print `f\"{tour[\"name\"]}\"`. Up to 3.11 this was a syntax error. The text of an f-string was first read like any other string, so the second quotation mark ended it. People wrote single marks inside and double ones outside, and with a third level it was over. A backslash was forbidden too: `{\"\\n\".join(days)}` needed a helper variable `newline = \"\\n\"`.",
          "Since 3.12 the parser itself reads what is in the braces, as normal Python code. So everything is allowed there: the same marks, backslashes, line breaks, comments, even further f-strings. Errors show the exact place. That is no invitation to write whole programs into a text. If the expression needs more than one step, a name in the line before is easier to read. And if your library supports 3.11, the old rules still apply; Ruff warns when `target-version` is set."],
      c: ["key","Inside the braces of an f-string normal Python code is allowed."], on: ["lang"], o: {"mem":{"l":"Free f-strings","c":["f\"{tour[\"name\"]}\"","the parser reads the braces","\"Lake tour\""],"hl":[2]}},
      f: [["lang","mem","good","the parser reads the braces"]], note: "f\"{\"\\n\".join(days)}\"", m: ["f\"{tour[\"name\"]}\"","the parser reads the braces","\"Lake tour\""] },
    { tag: "CONCEPT", n: "Types in brackets", h: "What does `def first[T]` say?", v: "Python 3.12", 
      p: ["The report has a function that returns the first element of a list. Its hint should say: a list of anything goes in, one of these comes out. Before, you had to import `TypeVar`, write `T = TypeVar(\"T\")` at the top of the file, and then use it. For a class there was also `Generic[T]` as a base. Beginners took T for a real variable and asked where its value came from.",
          "Now the parameter stands where it belongs: `def first[T](items: list[T]) -> T:` and `class Store[T]:`. You read it as: for some type T. A limit comes after a colon, `[T: Tour]` for “Tour or a subclass”, and `[T: (int, str)]` for “exactly one of the two”. At run time nothing is checked, as with all hints. `first(5)` fails only because 5 has no index. For the checker the new form and the old one mean the same."],
      c: ["key","`def f[T](…)` declares the type parameter where it is used. No import, no global T."], on: ["lang"], o: {"mem":{"l":"Types in brackets","c":["[\"Mon\", \"Wed\"]","first[T](items: list[T])","T is str"],"hl":[2]}},
      f: [["lang","mem","good","first[T](items: list[T])"]], note: "def first[T](items: list[T]) -> T:", m: ["[\"Mon\", \"Wed\"]","first[T](items: list[T])","T is str"] },
    { tag: "CONCEPT", n: "A name for a type", h: "What is `type Tour = …`?", v: "Python 3.12", 
      p: ["The hint `dict[str, list[tuple[float, float]]]` appears in ten places of the report. An alias gives it a name. Before, this was a normal assignment, `Route = list[tuple[float, float]]`, and neither the reader nor the checker could be sure whether it is a type or just a value. `type Route = list[tuple[float, float]]` says it. An alias may also have parameters: `type Pair[T] = tuple[T, T]`.",
          "The right side is not calculated when the line runs, but only when somebody asks for `Route.__value__`. So an alias may refer to a class that comes later in the file, and even to itself: `type Tree = dict[str, Tree] | int`. The price: `Route` is an object of its own kind and not the list type. `isinstance(x, Route)` is a TypeError, and you cannot call it. For a new type that really exists at run time, write a class or use `NewType`."],
      c: ["key","`type X = …` is a name for hints, calculated only when needed. It is not a class."], on: ["lang"], o: {"mem":{"l":"A name for a type","c":["type Tree = dict[str, Tree]","the right side waits","may refer to itself"],"hl":[2]}},
      f: [["lang","mem","good","the right side waits"]], note: "type Route = list[tuple[float, float]]", m: ["type Tree = dict[str, Tree]","the right side waits","may refer to itself"] },
    { tag: "THEORY", n: "Where T lives", h: "Why is T unknown after the class?", v: "Python 3.12", 
      p: ["A type parameter needs a place where it is valid. With the old `T = TypeVar(\"T\")` this was the whole module. Two functions used the same T and had nothing to do with each other. Now there is a small space of its own around the function or the class. In `class Store[T]:` you can use T in all methods and hints of the body. After the class it is gone, and `print(T)` is a NameError.",
          "The limits and the aliases are calculated only when somebody asks. Python calls this lazy evaluation, and since 3.14 it holds for all annotations. The new form also finds out the variance itself: whether a `Store[Dog]` may be used as a `Store[Animal]`. With `TypeVar` you had to declare `covariant=True` and mostly got it wrong. You cannot mix the two forms in one class. `class Store[T](Generic[K])` is an error, so change a class as a whole."],
      c: ["key","T lives inside the function or class. Limits are calculated late, variance is found by the checker."], on: ["lang"], o: {"mem":{"l":"Where T lives","c":["class Store[T]","T in the body: fine","after it: NameError"],"hl":[2]}},
      f: [["lang","mem","good","T in the body: fine"]], note: "Store.__type_params__   # (T,)", m: ["class Store[T]","T in the body: fine","after it: NameError"] },
    { tag: "CONCEPT", n: "I mean to override", h: "Why does the new colour not appear?", v: "Python 3.12", 
      p: ["The report has a base class with the method `get_color`. A subclass wants to change it and writes `get_colour`, with a u. Python has no objection: the subclass simply has one more method, and the old one is still used. The report stays black. The same happens if somebody renames the method in the base class and forgets the subclasses. There is no error and no failing import, only the wrong behaviour.",
          "`@override` from `typing` says what is meant: this method replaces one from above. The checker looks into the base classes and reports it if there is none. At run time the decorator only sets the attribute `__override__` and lets everything through. So without mypy or Pyright in the pipeline it is a comment. With them it is a cheap insurance, above all for classes of a foreign library that may rename methods with the next version."],
      c: ["key","`@override` lets the checker find mistyped or renamed methods. At run time it does nothing."], on: ["lang"], o: {"mem":{"l":"I mean to override","c":["@override get_colour","not in the base class","the checker reports it"],"hl":[2]}},
      f: [["lang","mem","good","not in the base class"]], note: "from typing import override", m: ["@override get_colour","not in the base class","the checker reports it"] },
    { tag: "THEORY", n: "Lists without a call", h: "Why did comprehensions become faster?", v: "Python 3.12", 
      p: ["`[t[\"km\"] for t in tours]` was a hidden function until 3.11. Each time Python created a function object, called it, and threw it away. For ten thousand elements that did not matter, but for lists with three elements the call was the most expensive part. Since 3.12 the body is put directly into the surrounding function. A list, dict or set comprehension is up to twice as fast. Generator expressions still work as before.",
          "The rule remains the same: the loop variable is not visible outside, and a variable of the same name keeps its value. Python saves it and puts it back. Only tools notice the difference. The traceback has no line `<listcomp>` any more. A profiler no longer counts the comprehension as a call. `locals()` inside now also shows the names of the function. If you compare profiles of two versions, think of this before you search for a missing function."],
      c: ["key","Comprehensions run inside the function. No hidden call, but the loop name stays private."], on: ["core"], o: {"mem":{"l":"Lists without a call","c":["[t[\"km\"] for t in tours]","no hidden call","up to twice as fast"],"hl":[2]}},
      f: [["core","mem","good","no hidden call"]], note: "3.11 traceback: in <listcomp>", m: ["[t[\"km\"] for t in tours]","no hidden call","up to twice as fast"] },
    { tag: "THEORY", n: "One lock each", h: "What is a GIL per interpreter good for?", 
      p: ["Several interpreters can live in one process, each with its own modules and objects. That has been possible since the nineties, but they all shared one GIL, so only one was running at any moment. Since 3.12 each can have its own. Then two interpreters really calculate at the same time on two cores, in one process, and an object of one can never be damaged by the other, because they share almost nothing.",
          "In 3.12 this was only available from C, so for the report nothing changed. It was the foundation. The module `concurrent.interpreters` and `InterpreterPoolExecutor` followed in 3.14. The other way to more cores, a Python without a GIL, began in 3.13. Do not mix them up: here every interpreter keeps its lock but has its own; there one interpreter has none. For most programs `multiprocessing` is still the well-known tool."],
      c: ["key","Every interpreter may have its own GIL. In 3.12 from C, in Python code since 3.14."], on: ["core"], o: {"mem":{"l":"One lock each","c":["two interpreters","one GIL each","two cores work"],"hl":[2]}},
      f: [["core","mem","good","one GIL each"]], note: "from concurrent import interpreters   # 3.14", m: ["two interpreters","one GIL each","two cores work"] },
    { tag: "CONCEPT", n: "Watching cheaply", h: "Why did coverage become faster?", v: "Python 3.12", 
      p: ["A tool for test coverage wants to know which lines were executed. The old way was `sys.settrace`: Python calls a function for every line, a million times for a loop with a million rounds. The tests often ran several times slower. `sys.monitoring` turns this around. A tool registers for certain events, such as “line” or “function starts”, in certain functions, and everything else runs at full speed.",
          "The best part: the function that is called can answer `DISABLE`. Then this place is not reported again. For coverage it is enough to know once that a line was reached, so in a loop only the first round costs something. Several tools can work side by side, each with its number. You will rarely call the module yourself. But your tools use it: coverage.py can do so since 3.12, and debuggers set breakpoints with it that cost nothing until they are reached."],
      c: ["key","`sys.monitoring` reports chosen events and can switch single places off again."], on: ["core"], o: {"mem":{"l":"Watching cheaply","c":["a line in a loop","reported once, then DISABLE","almost full speed"],"hl":[2]}},
      f: [["core","mem","good","reported once, then DISABLE"]], note: "COVERAGE_CORE=sysmon coverage run -m pytest", m: ["a line in a loop","reported once, then DISABLE","almost full speed"] },
    { tag: "CONCEPT", n: "Small gifts", h: "What does the library save you?", v: "Python 3.12", 
      p: ["The report prints three tours per page. For this everybody once wrote a function `chunks` with `range(0, n, 3)`. Now there is `itertools.batched(tours, 3)`. It gives tuples, takes any iterable, and the last one may be shorter; since 3.13 `strict=True` makes that an error. `Path.walk()` goes through a folder with all its subfolders and gives real paths, where `os.walk` gives texts.",
          "Some gifts come without a changed line. `sum()` of floats now carries the lost digits along, so ten times 0.1 is exactly 1.0, while a loop with `+=` still gives 0.9999999999999999. A forgotten import gets the hint “Did you forget to import 'sys'?”. And `python -m sqlite3 tours.db` opens a small console for a database, without another program. Such things are in no headline, but they save time every week."],
      c: ["key","`itertools.batched` for groups, `Path.walk` for folders, more exact `sum`."], on: ["report"], o: {"mem":{"l":"Small gifts","c":["7 tours","batched(tours, 3)","3, 3, 1"],"hl":[2]}},
      f: [["report","mem","good","batched(tours, 3)"]], note: "for page in itertools.batched(tours, 3):", m: ["7 tours","batched(tours, 3)","3, 3, 1"] },
    { tag: "CASE", n: "It does not install", h: "“No module named 'distutils'”: what now?", 
      p: ["The club's server gets 3.12, and `pip install` of an old package ends with “No module named 'distutils'”. The package was removed after two years with a warning. In addition a new virtual environment no longer contains `setuptools`. So code that used `pkg_resources` failed as well, although it had never declared this dependency. It had always just been there. `asyncore`, `imp` and old aliases such as `assertEquals` are gone too.",
          "First look for a newer version of the package; most have been repaired long ago. If there is none, `pip install setuptools` brings a replacement for `distutils`. `pkg_resources` was removed from setuptools itself in version 82 in February 2026. There `importlib.metadata` and `importlib.resources` are the way, and in an emergency `setuptools<82`. The lesson behind it: whatever you import must be in your list of dependencies, even if it happens to be there."],
      c: ["warn","New environments have neither distutils nor setuptools. Declare what you import."], bad: ["break"], o: {"mem":{"l":"It does not install","c":["import distutils","removed in 3.12","ModuleNotFoundError"],"hl":[2]}},
      f: [["break","mem","bad","removed in 3.12"]], note: "from importlib.metadata import version", m: ["import distutils","removed in 3.12","ModuleNotFoundError"] },
    { tag: "PROBLEM", n: "Two quiet warnings", h: "What is wrong with `utcnow()` and `\"\\d\"`?", v: "Python 3.12", 
      p: ["The report saves `datetime.utcnow()`. The value is the time in London, but the object does not know that: it has no zone. If somebody calls `.timestamp()` on it, Python takes it for local time, and the result is wrong by some hours. So it is deprecated since 3.12. `datetime.now(datetime.UTC)` gives the same time with a zone. Be careful when changing: a time with a zone and one without cannot be compared, that is a TypeError.",
          "The second one concerns `re.compile(\"\\d+\")`. `\\d` is no escape sequence in a string, and Python has always left it unchanged. One day a new sequence could take its place, so it now gives a SyntaxWarning, and later an error. Write `r\"\\d+\"`. This warning comes when the file is compiled, thus only at the first start. In a container with ready `.pyc` files nobody sees it. A run with `python -W error -m compileall src` finds all places."],
      c: ["warn","`utcnow()` has no zone, `\"\\d\"` needs an r. Both only warn, for now."], bad: ["break"], o: {"mem":{"l":"Two quiet warnings","c":["datetime.utcnow()","no zone in the object","read as local time"],"hl":[2]}},
      f: [["break","mem","bad","no zone in the object"]], note: "datetime.now(UTC);  re.compile(r\"\\d+\")", m: ["datetime.utcnow()","no zone in the object","read as local time"] },
    { tag: "RECAP", n: "The new report", h: "What does the report look like now?", 
      p: ["The f-strings read like the sentence they print, without helper variables. `class Store[T]` says in one word what three lines said before, and `type Route` gives the long hint a name. `batched` makes the pages. The methods that replace others carry `@override`, and the checker in the pipeline makes sure that it is true. The times have a zone. The old package has been exchanged for a maintained one.",
          "For the change itself the order was important. First the packages, because without them nothing starts. Then the warnings, made visible with `-W error`. The new syntax last, and only when no older version has to be supported any more. If you begin with the nice things, you mix two changes, and after an error you do not know which one it was. This order is right for every upgrade, not only for this one."],
      c: ["key","Packages first, then warnings, and the new syntax at the end."], on: ["report"], o: {"mem":{"l":"The new report","c":["report for 3.11","packages, warnings, syntax","short and without warnings"],"hl":[2]}},
      f: [["report","mem","good","packages, warnings, syntax"]], note: "ruff check --select UP --fix", m: ["report for 3.11","packages, warnings, syntax","short and without warnings"],
      table: [["New or gone","What to do","Mind"],["free f-strings","same marks inside","short expressions only"],["def f[T], class C[T]","replaces TypeVar","not mixed with Generic"],["type X = …","names for hints","no isinstance"],["@override","with a checker","does nothing alone"],["distutils gone","newer package, setuptools","declare what you import"],["utcnow, \"\\d\"","now(UTC), r\"\\d\"","warnings only, at first"]] },
  ],
  code: { title: 'PYTHON', name: "report.py", src: `from itertools import batched
from typing import override

type Route = list[tuple[float, float]]

class Store[T]:
    def __init__(self, items: list[T]):
        self.items = items
    def pages(self, n: int):
        return batched(self.items, n)

class Style:
    def mark(self, text: str) -> str:
        return text

class Loud(Style):
    @override                                    # the checker compares it with Style
    def mark(self, text: str) -> str:
        return text.upper()

def first[T](items: list[T]) -> T:
    return items[0]

tours = [{"name": "Lake", "days": ["Mon", "Wed"]}, {"name": "Ridge", "days": ["Sat"]},
         {"name": "Forest", "days": ["Tue", "Fri"]}]
style = Loud()
for number, page in enumerate(Store(tours).pages(2), 1):
    print(f"page {number}: {" | ".join(f"{style.mark(t["name"])} ({", ".join(t["days"])})" for t in page)}")

print(f"{"\\n".join(
    t["name"] for t in tours                     # line breaks and comments are allowed
)!r}")
print(first(tours)["name"], first.__type_params__, Store.__type_params__)
print(Route, Route.__value__)`, out: `page 1: LAKE (Mon, Wed) | RIDGE (Sat)
page 2: FOREST (Tue, Fri)
'Lake\\nRidge\\nForest'
Lake (T,) (T,)
Route list[tuple[float, float]]
` },
  codes: [{ title: 'PYTHON', name: "changes.py", src: `import traceback
import warnings
from datetime import UTC, datetime

type Tree = dict[str, Tree] | int                # may refer to itself
print(Tree, type(Tree).__name__)
try:
    isinstance(5, Tree)
except TypeError:
    print("TypeError: an alias is not a class")

t = "outside"
squares = [t * t for t in range(4)]
print(squares, t)                                # the loop name stays private

def lengths():
    return [1 / km for km in (4, 0)]
try:
    lengths()
except ZeroDivisionError as e:
    print("frames:", [f.name for f in traceback.extract_tb(e.__traceback__)][-1])

total = 0.0
for _ in range(10):
    total += 0.1
print(sum([0.1] * 10), total)

with warnings.catch_warnings(record=True) as seen:
    warnings.simplefilter("always")
    compile(r're.compile("\\d+")', "report.py", "exec")
    old = datetime.utcnow()
print([w.category.__name__ for w in seen], old.tzinfo)
try:
    old < datetime.now(UTC)
except TypeError as e:
    print("TypeError:", e)`, out: `Tree TypeAliasType
TypeError: an alias is not a class
[0, 1, 4, 9] outside
frames: lengths
1.0 0.9999999999999999
['SyntaxWarning', 'DeprecationWarning'] None
TypeError: can't compare offset-naive and offset-aware datetimes
` }],
  quiz: [["What does `isinstance(x, Route)` do after `type Route = list[int]`?",["It checks for a list","It raises a TypeError","It checks all elements"],1,"An alias made with `type` is an object of its own, only for hints."],["A subclass writes `@override` on a method that the base class does not have. What happens at run time?",["Nothing","A TypeError","A warning"],0,"Only a type checker reports it. The decorator just sets an attribute."],["What comes first when upgrading to 3.12?",["The new f-strings","The packages","`class Store[T]`"],1,"Without working packages nothing starts. New syntax comes at the end."]],
  cheat: ["Inside `{ }` of an f-string: same quotes, backslashes, line breaks, comments.","`def f[T](x: list[T]) -> T:`, `class C[T: Base]:`, no TypeVar, no Generic.","`type X = …`: calculated late, may refer to itself, no isinstance.","`@override` works only together with mypy or Pyright.","Comprehensions run inside the function: up to twice as fast, no `<listcomp>` in tracebacks.","`itertools.batched(items, n)`, `Path.walk()`, exact `sum` of floats.","Gone: distutils, asyncore, imp, `assertEquals`; no setuptools in new environments.","`datetime.now(UTC)` instead of `utcnow()`; `r\"\\d\"` instead of `\"\\d\"`."],
}),
/* == end python-312 == */
/* == python-313 == */
'python-313': lesson({
  min: 29,
  learn: ["Say what the free-threaded build changes and what it costs","Explain the JIT in simple words and what to expect of it","Replace the 19 modules that disappeared","Know why `locals()` and `exec` in a function behave differently","Copy an object with changes using `copy.replace`","Use `@deprecated`, `ReadOnly`, `TypeIs` and queues that can be closed"],
  met: ["Input", "Operation", "Result"],
  boxes: [["photo","Photo service","code","makes small pictures"],["core","Interpreter","gear","no GIL, JIT, locals()"],["gone","Removed","x","cgi, imghdr, telnetlib …"],["lib","Library","db","replace, deprecated, queues"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The photo service", h: "Why does a server with eight cores use only one?", 
      p: ["A photo service receives pictures and makes small versions of them. The server has eight cores. The program starts eight threads, and still only one core is busy, because CPython lets only one thread at a time execute Python code. Until now the way out was eight processes: eight times the memory, and every picture has to be copied from one process to another.",
          "Python 3.13 came out in October 2024. It contains two experiments that concern exactly this service: a build without the global lock, and a JIT compiler. Both are switched off by default. What everybody noticed at once is something else: a new interactive prompt in colour, and 19 old modules that are gone. Two of them, `cgi` and `imghdr`, were used in this service. 3.13 has had only security fixes since October 2026, and it ends in October 2029."],
      c: ["key","3.13: two experiments (no GIL, JIT), a new prompt, and 19 modules removed."], on: ["photo"], o: {"mem":{"l":"The photo service","c":["8 threads, 8 cores","one GIL","1 core works"],"hl":[2]}},
      f: [["photo","mem","good","one GIL"]], note: "python3.13t   # the build without the GIL", m: ["8 threads, 8 cores","one GIL","1 core works"] },
    { tag: "CONCEPT", n: "A new prompt", h: "What can the REPL do now?", v: "Python 3.13", 
      p: ["You want to try the function for small pictures quickly. In the old prompt a function with five lines was a trial: one mistake in line two, and everything had to be typed again line by line. The new one treats the function as one piece. Arrow up brings back all five lines, you change the second and run it again. Prompts and errors are in colour, and `exit` works without brackets.",
          "Three keys are worth knowing. F1 opens the help, F2 shows the history without prompts and output, ready for copying, and F3 switches to a mode for pasting larger pieces with empty lines. The new prompt is written in Python and comes from the PyPy project. If a terminal cannot do it, `PYTHON_BASIC_REPL=1` brings back the old one. `NO_COLOR=1` switches off the colours, also in the tracebacks of a server whose log does not want them."],
      c: ["key","Multi-line editing, F1 help, F2 history, F3 paste. `PYTHON_BASIC_REPL=1` for the old one."], on: ["photo"], o: {"mem":{"l":"A new prompt","c":["function with 5 lines","arrow up","edited as one piece"],"hl":[2]}},
      f: [["photo","mem","good","arrow up"]], note: ">>> exit", m: ["function with 5 lines","arrow up","edited as one piece"] },
    { tag: "CONCEPT", n: "Errors that see more", h: "Why has `random` no `randint`?", v: "Python 3.13", 
      p: ["A beginner in the team calls the test script `random.py`. Inside it says `import random` and `random.randint(1, 6)`. Python finds the script itself first, since its folder comes first in the search path. Before, the message only said that the module has no attribute `randint`, and people doubted their installation. Now it adds: “consider renaming '…/random.py' since it has the same name as the standard library module”.",
          "Wrong names of arguments get a suggestion as well: `\"a b\".split(max_split=1)` answers “Did you mean 'maxsplit'?”. Together with the marks from 3.11 and the colours most errors can be repaired without searching. But the texts change with every version. A test that compares the complete text of an error will break with the next upgrade. Test the type, and at most a short part of the message that you have written yourself."],
      c: ["key","Errors name shadowed modules and mistyped arguments. Never test their exact text."], on: ["photo"], o: {"mem":{"l":"Errors that see more","c":["random.py: import random","finds itself","“consider renaming …”"],"hl":[2]}},
      f: [["photo","mem","good","finds itself"]], note: "\"a b\".split(max_split=1)   # Did you mean 'maxsplit'?", m: ["random.py: import random","finds itself","“consider renaming …”"] },
    { tag: "THEORY", n: "Without the lock", h: "What does the GIL protect, and what if it is gone?", v: "Python 3.13: experimental", 
      p: ["Every object has a counter of its references. If two threads change the same counter at the same moment without protection, one change is lost, and the object is deleted too early. The GIL prevents this in the simplest way: only one thread works at a time. The free-threaded build, PEP 703, replaces the one big lock by many small measures. Each object belongs to the thread that created it, which counts cheaply; other threads use a second, slower counter.",
          "Lists and dictionaries have small locks of their own. So `photos.append(x)` from eight threads still works, and the interpreter does not crash. But your own sequence of steps was never protected: `count += 1` reads, adds and writes. With the GIL a mistake here was rare. Without it threads really run at the same time, and it becomes frequent. The need for `threading.Lock` is not new. It only stops being invisible."],
      c: ["key","Built-in objects protect themselves. Your sequence of several steps needs a Lock, as always."], on: ["core"], o: {"mem":{"l":"Without the lock","c":["8 threads, no GIL","really at the same time","8 cores work"],"hl":[2]}},
      f: [["core","mem","good","really at the same time"]], note: "with lock: count += 1", m: ["8 threads, no GIL","really at the same time","8 cores work"] },
    { tag: "CONCEPT", n: "The t build", h: "How does the service try it out?", v: "Python 3.13: experimental", 
      p: ["The version without the GIL is a program of its own, `python3.13t`, which you install in addition. `sys._is_gil_enabled()` says whether the lock is active. This question makes sense even there: if a C extension does not declare that it can live without the GIL, importing it switches the lock on again, with a warning. So one old package is enough, and the service is back on one core. Look at the log after the start.",
          "The freedom has a price. A single thread is slower, because counting has become more expensive. In 3.13 this was considerable, in 3.14 it is about five to ten per cent, and there the build is officially supported and no longer an experiment. For a real trial take 3.14 or 3.15. Then measure three things: one thread, eight threads, and the memory. A program that mostly waits for the network gains nothing, since waiting threads have always released the lock."],
      c: ["key","A separate build. One extension that is not ready switches the GIL on again."], on: ["core"], o: {"mem":{"l":"The t build","c":["import old_package","not declared as ready","GIL is on again"],"hl":[2]}},
      f: [["core","mem","good","not declared as ready"]], note: "sys._is_gil_enabled()", m: ["import old_package","not declared as ready","GIL is on again"] },
    { tag: "THEORY", n: "The JIT", h: "Does Python now produce machine code?", v: "Python 3.13: experimental", 
      p: ["Since 3.11 the interpreter replaces hot instructions with special ones. The JIT goes a step further. A hot piece of code is translated into still smaller steps, superfluous checks are removed, and then it becomes machine code. The method is called copy-and-patch: for each small step there is a piece of machine code that was prepared when Python was built. At run time these pieces are copied one after the other, and only addresses and values are filled in.",
          "This is simple and quick, but the code is less good than that of a big compiler. In 3.13 you had to build Python yourself for it, and the gain was small. Since 3.14 the installers for Windows and macOS contain it, switched off; `PYTHON_JIT=1` turns it on. It does not work together with the free-threaded build. Do not plan with it. It is a foundation that becomes better every year, and one day it will simply be on."],
      c: ["key","The JIT puts prepared pieces of machine code together. It is still off by default."], on: ["core"], o: {"mem":{"l":"The JIT","c":["hot loop","copy pieces, fill in values","machine code, small gain"],"hl":[2]}},
      f: [["core","mem","good","copy pieces, fill in values"]], note: "PYTHON_JIT=1 python photo.py   # since 3.14", m: ["hot loop","copy pieces, fill in values","machine code, small gain"] },
    { tag: "PROBLEM", n: "Dead batteries", h: "Where are `cgi` and `imghdr`?", 
      p: ["The service read uploads with `cgi.FieldStorage` and recognised the kind of picture with `imghdr.what`. On 3.13 it ends with “No module named 'cgi'”. PEP 594 removed 19 modules at once, among them `telnetlib`, `crypt`, `audioop`, `pipes`, `nntplib` and `uu`. They were called dead batteries: hardly anybody maintained them, some were insecure, and good packages existed. The warnings had been there since 3.11. `lib2to3` and the tool `2to3` went as well.",
          "For each there is a replacement, and What's New lists it. A web framework reads uploads, or the package `multipart`. For pictures `filetype` or Pillow. `bcrypt` or `argon2-cffi` instead of `crypt`. For the hurry there are the old modules as packages, such as `standard-cgi` and `audioop-lts`. Often it is not your own code but a dependency, and you see it only at run time, when a rare function is called. So let the tests run with warnings as errors before you go up."],
      c: ["warn","19 modules are gone. Search your code and your packages before the upgrade."], bad: ["gone"], o: {"mem":{"l":"Dead batteries","c":["import cgi","removed in 3.13","ModuleNotFoundError"],"hl":[2]}},
      f: [["gone","mem","bad","removed in 3.13"]], note: "pip install standard-cgi   # only as a bridge", m: ["import cgi","removed in 3.13","ModuleNotFoundError"] },
    { tag: "PROBLEM", n: "A snapshot", h: "Why does `exec` have no effect?", v: "Python 3.13", 
      p: ["In a function of the service a small rule from the configuration is executed: `exec(\"size = 300\")`, and after it `locals()[\"size\"]` is read. Up to 3.12 this often worked. On 3.13 it is a KeyError. The local variables of a function do not live in a dictionary but in fixed places. `locals()` used to return one dictionary per call of the function, which was refreshed now and then. What you wrote into it remained there by luck or was overwritten.",
          "Since PEP 667 every call of `locals()` in a function gives a new, independent snapshot. Changes to it are lost, and `exec` without its own namespace writes into such a snapshot. The solution was always the better one: `ns = {}`, `exec(rule, {}, ns)`, `ns[\"size\"]`. Debuggers got the opposite: `frame.f_locals` is now a direct view, and writing to it really changes the variable. In a module and in a class body `locals()` is still the real namespace."],
      c: ["warn","`exec` in a function needs its own dictionary. `locals()` is only a copy."], bad: ["core"], o: {"mem":{"l":"A snapshot","c":["exec(\"size = 300\")","writes to a snapshot","size is not there"],"hl":[2]}},
      f: [["core","mem","bad","writes to a snapshot"]], note: "ns = {}; exec(rule, {}, ns); ns[\"size\"]", m: ["exec(\"size = 300\")","writes to a snapshot","size is not there"] },
    { tag: "CONCEPT", n: "A changed copy", h: "How do you make a second setting from the first?", v: "Python 3.13", 
      p: ["The settings for a small picture are a frozen dataclass: `Size(width=300, height=200, crop=True)`. For the preview only the width should be different. Until now each kind of object had its own way: `dataclasses.replace(size, width=80)`, `point._replace(x=1)` for a named tuple, `day.replace(day=1)` for a date. Now one function does all of it: `copy.replace(size, width=80)`. The original stays unchanged, and unknown names are an error.",
          "Behind it is a small protocol. `copy.replace` calls the method `__replace__` of the object. Dataclasses, named tuples, dates, `inspect.Signature` and a few others have it already, and your own class can define it. Lists and dictionaries do not; for them there are `[*a, x]` and `{**d, \"k\": v}`. It is a shallow copy: a list inside belongs to both objects afterwards. For a dataclass `__init__` runs again, and so do the checks in `__post_init__`."],
      c: ["key","`copy.replace(obj, field=value)` works for all objects with `__replace__`."], on: ["lib"], o: {"mem":{"l":"A changed copy","c":["Size(300, 200)","copy.replace(size, width=80)","Size(80, 200), original unchanged"],"hl":[2]}},
      f: [["lib","mem","good","copy.replace(size, width=80)"]], note: "preview = copy.replace(size, width=80)", m: ["Size(300, 200)","copy.replace(size, width=80)","Size(80, 200), original unchanged"] },
    { tag: "CONCEPT", n: "Please use the new one", h: "How do you retire a function politely?", v: "Python 3.13", 
      p: ["`make_thumb` should be replaced by `resize`. Before, you wrote a line into the documentation and called `warnings.warn` inside the function, with the right `stacklevel`, which most people forgot. Then the warning pointed to the library and not to the place that has to be changed. `@warnings.deprecated(\"use resize\")` does it properly: when the function is called, a DeprecationWarning appears that points to the caller.",
          "The second effect is worth more. Type checkers know the decorator. The editor crosses out the name while you are typing, and mypy or Pyright can report every place in the project, also those that no test ever executes. It works for classes and for single variants of an `@overload` too. The decorator does not remove anything. Write in the text what to use instead and in which version the old name will go, and then keep to it."],
      c: ["key","`@deprecated(\"…\")` warns at run time and marks the place in the editor."], on: ["lib"], o: {"mem":{"l":"Please use the new one","c":["make_thumb(photo)","@deprecated(\"use resize\")","works, and warns the caller"],"hl":[2]}},
      f: [["lib","mem","good","@deprecated(\"use resize\")"]], note: "from warnings import deprecated", m: ["make_thumb(photo)","@deprecated(\"use resize\")","works, and warns the caller"] },
    { tag: "CONCEPT", n: "Finer hints", h: "What do ReadOnly, TypeIs and defaults say?", v: "Python 3.13", 
      p: ["Three hints close gaps. `ReadOnly[str]` in a TypedDict says that a key may be read but not written, for example the `id` of a photo in a JSON record. `TypeIs[Photo]` as the result of a function `is_photo(x)` tells the checker about both branches: if it is true, x is a Photo, and in the `else` it is certainly not one. The older `TypeGuard` only says something about the first branch.",
          "Type parameters may have default values: `class Store[T = Photo]:`. `Store()` is then a store for photos, and only those who want something else write `Store[Video]`. This allows a library to add a parameter without breaking old code. As always, none of it is checked at run time: writing to a ReadOnly key works in the running program. And an `is_photo` that answers wrongly also misleads the checker, since it simply believes it."],
      c: ["key","`ReadOnly` for keys, `TypeIs` for both branches, `[T = X]` for a default."], on: ["lib"], o: {"mem":{"l":"Finer hints","c":["is_photo(x) -> TypeIs[Photo]","else branch","certainly no Photo"],"hl":[2]}},
      f: [["lib","mem","good","else branch"]], note: "class Store[T = Photo]: ...", m: ["is_photo(x) -> TypeIs[Photo]","else branch","certainly no Photo"] },
    { tag: "CONCEPT", n: "Closing the queue", h: "How do the workers learn that work is over?", v: "Python 3.13", 
      p: ["The eight workers take pictures from a queue. When all pictures are in, they must stop. The usual trick was a special value, often None, put in once for each worker. If one is missing, a worker waits for ever and the program does not end. With nested queues or several producers it became really difficult. Now you call `queue.shutdown()`. From then on `put` raises `queue.ShutDown`.",
          "What is already in the queue is still delivered. When it is empty, every `get` raises `ShutDown`, also in all threads that are already waiting. With `shutdown(immediate=True)` the rest is thrown away, for example after an error. A worker is then a loop with `try` around `get` and a `break` in `except ShutDown`. `asyncio.Queue` can do the same, with `asyncio.QueueShutDown`. It is a small addition that makes a whole class of hanging programs impossible."],
      c: ["key","`queue.shutdown()`: no more new work, the rest is delivered, then `ShutDown` for everybody."], on: ["lib"], o: {"mem":{"l":"Closing the queue","c":["2 photos, shutdown()","get, get, get","photo, photo, ShutDown"],"hl":[2]}},
      f: [["lib","mem","good","get, get, get"]], note: "except queue.ShutDown: break", m: ["2 photos, shutdown()","get, get, get","photo, photo, ShutDown"] },
    { tag: "RECAP", n: "What we take", h: "What does the service use of 3.13?", 
      p: ["First the uploads were moved to a maintained package, because without that nothing started. The rule from the configuration has its own dictionary. The settings are copied with `copy.replace`, the old function carries `@deprecated`, and the queue is closed properly, so the program ends in the evening. For the eight cores the service still uses processes. In parallel a test runs on the free-threaded build of 3.14, and it shows which package is not ready yet.",
          "That is a sensible attitude to this version. The headlines, no GIL and a JIT, are foundations and not reasons to upgrade on their own. If you are asked in an interview, separate three things: what is on for everybody, what is an experiment, and what is gone. And say what `t` in `python3.13t` means. Many candidates claim that Python no longer has a GIL. In the normal build it still has one, also in 3.15."],
      c: ["key","On for all: prompt, errors, locals(). Experiments: no GIL, JIT. Gone: 19 modules."], on: ["photo"], o: {"mem":{"l":"What we take","c":["normal build of 3.15","sys._is_gil_enabled()","True"],"hl":[2]}},
      f: [["photo","mem","good","sys._is_gil_enabled()"]], note: "python -VV", m: ["normal build of 3.15","sys._is_gil_enabled()","True"],
      table: [["Subject","State in 3.13","Later"],["free-threaded build","experiment, own program","supported since 3.14, still optional"],["JIT","experiment, build it yourself","in the installers since 3.14, off"],["19 modules","removed","replacement packages"],["locals() in functions","always a snapshot","use your own dictionary"],["copy.replace, deprecated","ready for use","also via typing_extensions"],["Queue.shutdown","ready for use","no more None as a signal"]] },
  ],
  code: { title: 'PYTHON', name: "photo.py", src: `import copy
import queue
import warnings
from dataclasses import dataclass
from typing import ReadOnly, TypedDict
from warnings import deprecated

@dataclass(frozen=True)
class Size:
    width: int
    height: int
    def __post_init__(self):                     # runs for every changed copy as well
        if self.width <= 0:
            raise ValueError("width must be positive")

class Record(TypedDict):
    id: ReadOnly[int]                            # for the checker, not at run time
    name: str

size = Size(300, 200)
print(copy.replace(size, width=80), size)
for change in ({"width": 0}, {"depth": 3}):
    try:
        copy.replace(size, **change)
    except (ValueError, TypeError) as e:
        print(type(e).__name__, "for", change)

def resize(name, size):
    return f"{name} {size.width}x{size.height}"

@deprecated("use resize, make_thumb goes in 3.0")
def make_thumb(name):
    return resize(name, Size(80, 80))

with warnings.catch_warnings(record=True) as seen:
    warnings.simplefilter("always")
    print(make_thumb("sea.jpg"), "|", seen[0].category.__name__, "|", seen[0].message)

work = queue.Queue()
for record in (Record(id=1, name="sea.jpg"), Record(id=2, name="hill.jpg")):
    work.put(record)
work.shutdown()                                  # no new work, the rest is delivered
while True:
    try:
        record = work.get()
    except queue.ShutDown:
        print("queue is closed and empty")
        break
    print(resize(record["name"], size))`, out: `Size(width=80, height=200) Size(width=300, height=200)
ValueError for {'width': 0}
TypeError for {'depth': 3}
sea.jpg 80x80 | DeprecationWarning | use resize, make_thumb goes in 3.0
sea.jpg 300x200
hill.jpg 300x200
queue is closed and empty
` },
  codes: [{ title: 'PYTHON', name: "snapshot.py", src: `import importlib.util
import sys

def old_way():
    exec("size = 300")                           # goes to a snapshot and is lost
    return "size" in locals()

def good_way():
    ns = {}
    exec("size = 300", {}, ns)
    return ns["size"]

print(old_way(), good_way())

def copies():
    width = 10
    locals()["width"] = 99                       # changes only the copy
    return width, locals() is locals()

print(copies())

def debugger():
    sys._getframe(1).f_locals["width"] = 99      # a direct view: this one really writes

def watched():
    width = 10
    debugger()
    return width

print(watched())

gone = ["cgi", "imghdr", "telnetlib", "crypt", "lib2to3"]
print([m for m in gone if importlib.util.find_spec(m) is None])

try:
    "a b".split(max_split=1)
except TypeError as e:
    print(e)

class Store[T = str]:
    """
        Photos
          by name
    """
    def __init__(self):
        self.items = []

print(Store.__type_params__[0].__default__, Store.__static_attributes__, repr(Store.__doc__))`, out: `False 300
(10, False)
99
['cgi', 'imghdr', 'telnetlib', 'crypt', 'lib2to3']
split() got an unexpected keyword argument 'max_split'. Did you mean 'maxsplit'?
<class 'str'> ('items',) '\\nPhotos\\n  by name\\n'
` }],
  quiz: [["Does the normal build of Python 3.13 have a GIL?",["No, it was removed","Yes, only python3.13t can run without it","Only on Windows"],1,"The free-threaded build is a program of its own and optional, also in 3.15."],["`exec(\"x = 1\")` in a function, then `locals()[\"x\"]`: what happens on 3.13?",["It gives 1","KeyError","x is now a real local variable"],1,"exec wrote into a snapshot that nobody else sees. Pass your own dictionary."],["After `q.shutdown()` there are still two elements in the queue. What do two calls of `get()` give?",["Both elements","ShutDown at once","None"],0,"The rest is delivered. Only then ShutDown is raised, unless immediate=True was used."]],
  cheat: ["`python3.13t`: own build without the GIL; `sys._is_gil_enabled()` shows the state.","An extension that is not ready switches the GIL on again.","JIT: copy-and-patch, off by default, `PYTHON_JIT=1` since the 3.14 installers.","Gone: cgi, imghdr, telnetlib, crypt, audioop, pipes, lib2to3 … (19 modules and 2to3).","`locals()` in a function is a snapshot; `exec(code, {}, ns)`.","`copy.replace(obj, field=value)` through `__replace__`.","`@warnings.deprecated(\"use …\")` warns the caller and marks the place in the editor.","`queue.shutdown()` → rest, then `queue.ShutDown`."],
}),
/* == end python-313 == */
/* == python-314 == */
'python-314': lesson({
  min: 30,
  learn: ["Build safe HTML from a t-string","Say when annotations are evaluated now, and who may stumble over it","Run code in several interpreters and know what they share","Find out why a program on Linux suddenly gets a NameError in a new process","Look into a running program without stopping it","Use zstd, `uuid7`, `map(strict=True)` and `Path.copy`"],
  met: ["Input", "Operation", "Result"],
  boxes: [["book","Guest book","code","shows what visitors write"],["lang","Language","type","t-strings, annotations, except"],["run","Interpreters","gear","one process, several Pythons"],["lib","Library","db","zstd, uuid7, Path.copy"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The guest book", h: "What does a small website want from a new Python?", 
      p: ["A website has a guest book. Visitors leave a name and a comment, and the page shows all of them. The program puts HTML together with f-strings, keeps the comments in a database, counts words for a search in several processes, and saves everything in an archive at night. Last week it hung once for an hour, and nobody could look inside without ending it.",
          "Python 3.14 came out in October 2025 and has something for each of these places: strings that do not lose their parts, several interpreters in one process, a door into the running program, and a better compression. It gets bugfixes until October 2027 and security fixes until October 2030. In December 2026 it is the version that most packages support best, while 3.15 is two months old."],
      c: ["key","3.14: t-strings, lazy annotations, several interpreters, a look into running programs."], on: ["book"], o: {"mem":{"l":"The guest book","c":["comments → f-string","HTML","the page shows them"],"hl":[2]}},
      f: [["book","mem","good","HTML"]], note: "py -3.14 guestbook.py", m: ["comments → f-string","HTML","the page shows them"] },
    { tag: "THEORY", n: "A string that stays open", h: "What is a t-string?", v: "Python 3.14", 
      p: ["`f\"<p>{comment}</p>\"` gives a finished text at once. Afterwards nobody can tell which part came from you and which from the visitor. A t-string looks the same but has a `t` in front: `t\"<p>{comment}</p>\"`. The result is not a str but an object of the class `Template`. It keeps your fixed texts in `strings` and the values in `interpolations`, separately and in the right order.",
          "The expressions in the braces are evaluated at once, as in an f-string. What is missing is the last step, joining the pieces. Each `Interpolation` knows its value, the text of the expression, a conversion such as `!r` and the format after the colon. Nothing of this is applied automatically. You write a function that receives the Template and decides what happens to every value. There are always exactly one more strings than interpolations; some of them may be empty."],
      c: ["key","A t-string gives a Template: your texts and the foreign values, still separate."], on: ["lang"], o: {"mem":{"l":"A string that stays open","c":["comment = \"Nice!\"","t\"<p>{comment}</p>\"","strings (\"<p>\", \"</p>\") + value \"Nice!\""],"hl":[2]}},
      f: [["lang","mem","good","t\"<p>{comment}</p>\""]], note: "from string.templatelib import Template, Interpolation", m: ["comment = \"Nice!\"","t\"<p>{comment}</p>\"","strings (\"<p>\", \"</p>\") + value \"Nice!\""] },
    { tag: "PROBLEM", n: "The evil comment", h: "How does a t-string protect the page?", 
      p: ["A visitor writes `<script>steal()</script>` as a comment. With the f-string this becomes part of the page, and the browser of every other visitor executes it. The cure was always the same: call `escape(comment)` at each place. With forty places one is forgotten sooner or later, and in the finished string nothing shows that it is missing. The same happens with SQL and with commands for the shell.",
          "With a t-string the function `html(template)` does it. It goes through the parts: a str is your own text and is taken as it is, an Interpolation is foreign and goes through `escape`. Forgetting is no longer possible, because a Template is no str, and `html` can refuse ordinary strings with a TypeError. So the unsafe way does not work at all. The standard library gives you only the syntax and the class. The function comes from you or from a package."],
      c: ["warn","A t-string alone protects nothing. The function that receives it does the work."], bad: ["book"], o: {"mem":{"l":"The evil comment","c":["\"<script>\"","html(t\"<p>{comment}</p>\")","&lt;script&gt; as harmless text"],"hl":[2]}},
      f: [["book","mem","bad","html(t\"<p>{comment}</p>\")"]], note: "html(t\"<p>{comment}</p>\")", m: ["\"<script>\"","html(t\"<p>{comment}</p>\")","&lt;script&gt; as harmless text"] },
    { tag: "THEORY", n: "Hints that wait", h: "When is an annotation evaluated?", v: "Python 3.14", 
      p: ["In the class `Comment` there is `answer_to: Comment`. Until 3.13 this was a NameError, because Python evaluated the hint while the class was still being built, and the name did not exist yet. So people wrote `\"Comment\"` in quotes, or `from __future__ import annotations` at the top. Since 3.14 Python puts the hints into a small hidden function and does not evaluate them. Only when someone asks for `__annotations__` does this function run.",
          "By then the class exists, and the name is found. The start of a program is a little quicker too, since most hints are never read by anybody. The module `annotationlib` lets you choose the form: VALUE gives the real objects, FORWARDREF replaces unknown names by a marker, STRING gives the text. This is PEP 649. The `__future__` line still works as before, but it is no longer needed and is to disappear some time after 2029."],
      c: ["key","Annotations are evaluated only when somebody reads them. Quotes are no longer needed."], on: ["lang"], o: {"mem":{"l":"Hints that wait","c":["answer_to: Comment","not evaluated yet","evaluated when read"],"hl":[2]}},
      f: [["lang","mem","good","not evaluated yet"]], note: "Comment.__annotations__", m: ["answer_to: Comment","not evaluated yet","evaluated when read"] },
    { tag: "PROBLEM", n: "Who reads the hints?", h: "Why does the error come so late?", v: "Python 3.14", 
      p: ["Somebody makes a typing mistake in the guest book: `def save(c: Coment)`. Up to 3.13 the import failed at once with a NameError. On 3.14 the module is imported without a word, and the function works. The error appears only when something reads the hint, for example a web framework that builds its forms from annotations, perhaps on the first request. A type checker finds the mistake at once, and so it now matters more that it runs before every release.",
          "The second place is code that reads hints itself. Whoever looked into `cls.__dict__[\"__annotations__\"]` finds nothing there any more. The right way is `annotationlib.get_annotations(cls, format=Format.FORWARDREF)`, which does not fail because of a single unknown name. Imports under `if TYPE_CHECKING:` are the typical case: their names never exist at run time. Old versions of packages such as pydantic and attrs have to be updated before the upgrade."],
      c: ["warn","A mistyped hint no longer stops the import. The type checker has to find it."], bad: ["lang"], o: {"mem":{"l":"Who reads the hints?","c":["def save(c: Coment)","import works","NameError only when the hint is read"],"hl":[2]}},
      f: [["lang","mem","bad","import works"]], note: "get_annotations(save, format=Format.STRING)", m: ["def save(c: Coment)","import works","NameError only when the hint is read"] },
    { tag: "THEORY", n: "Several Pythons in one process", h: "How can the search use four cores?", v: "Python 3.14", 
      p: ["The words of 40,000 comments should be counted on four cores. Threads share the GIL and calculate one after the other. Processes work in parallel, but each is a program of its own with its own start. Between them there is now a third way: several interpreters in the same process. Since 3.12 each one has its own GIL, but only for C programmers. In 3.14 the module `concurrent.interpreters` makes this available to everybody.",
          "The easiest entrance is `InterpreterPoolExecutor`. It is used like the pools for threads and processes. On a computer with eight cores, four pure calculations took 2.0 seconds with threads, 1.2 with interpreters and 1.5 with processes. The interpreters share nothing: each has its own modules and its own variables. Arguments and results are copied, usually by pickle. And a C extension must be prepared for it, otherwise the import in the second interpreter fails."],
      c: ["key","Each interpreter has its own GIL and its own modules. Data is copied, as between processes."], on: ["run"], o: {"mem":{"l":"Several Pythons in one process","c":["40,000 comments","4 interpreters, 4 GILs","4 cores work"],"hl":[2]}},
      f: [["run","mem","good","4 interpreters, 4 GILs"]], note: "with InterpreterPoolExecutor(4) as pool: ...", m: ["40,000 comments","4 interpreters, 4 GILs","4 cores work"] },
    { tag: "PROBLEM", n: "A different start", h: "Why is the setting missing in the new process?", v: "Python 3.14, Linux", 
      p: ["On the Linux server the word count runs in a `ProcessPoolExecutor`. The program sets the global variable `language = \"de\"` at the start, and the workers read it. On 3.13 this worked. On 3.14 the workers see the old value. The reason is the way a process is started. `fork` copied the whole running program, with all its variables. This is dangerous when threads are running, because a lock can be copied in the locked state, and the child waits for ever.",
          "So the default on Linux is now `forkserver`: a small clean helper process is started, and all workers come from it. They import your module anew and do not know what you changed later. On Windows and macOS it was always like this. Pass everything that a worker needs as an argument, or use `initializer=`. And the main part of the script belongs under `if __name__ == \"__main__\":`. If you must, `mp_context=get_context(\"fork\")` brings the old way back."],
      c: ["warn","On Linux workers no longer inherit your variables. Pass them on."], bad: ["run"], o: {"mem":{"l":"A different start","c":["language = \"de\" at run time","forkserver: fresh start","worker sees the old value"],"hl":[2]}},
      f: [["run","mem","bad","forkserver: fresh start"]], note: "ProcessPoolExecutor(initializer=setup, initargs=(\"de\",))", m: ["language = \"de\" at run time","forkserver: fresh start","worker sees the old value"] },
    { tag: "CONCEPT", n: "A door into the program", h: "How do you look into a program that hangs?", v: "Python 3.14", 
      p: ["The guest book hangs again, process 4711. Restarting would help, but then you do not learn the cause. `python -m pdb -p 4711` connects the debugger to the running process, and you see the stack and the variables. For asyncio programs `python -m asyncio pstree 4711` prints a tree: which task waits for which, down to the line. So you see in seconds that 200 tasks are waiting for the same connection to the database.",
          "Behind the first is `sys.remote_exec(pid, script)`: the interpreter runs a script at the next safe moment. Without use it costs nothing. Because it is so powerful, there are limits: you need the same version of Python and the rights over the process, on Linux and macOS often as root. Whoever does not want this door closes it with `PYTHON_DISABLE_REMOTE_DEBUG=1`. A program that is stuck inside a C function does not reach a safe moment, and then the script waits as well."],
      c: ["key","`python -m pdb -p PID` and `python -m asyncio pstree PID` look into a running program."], on: ["run"], o: {"mem":{"l":"A door into the program","c":["process 4711 hangs","python -m asyncio pstree 4711","200 tasks wait for one connection"],"hl":[2]}},
      f: [["run","mem","good","python -m asyncio pstree 4711"]], note: "python -m pdb -p 4711", m: ["process 4711 hangs","python -m asyncio pstree 4711","200 tasks wait for one connection"] },
    { tag: "CONCEPT", n: "Small things in the language", h: "What may you leave out, and what is warned about?", v: "Python 3.14", 
      p: ["Several exceptions no longer need brackets: `except TimeoutError, ConnectionError:`. As soon as there is an `as e`, they are required again. Old hands will flinch, since in Python 2 the comma meant something different: the name after it received the error. If your code must also run on 3.13, keep the brackets, for there it is a SyntaxError. The formatter Black decides according to the version that you have set.",
          "The second change is a warning. A `return` in a `finally` block swallows every exception that is on its way, silently. It was always allowed and nearly always a mistake. Now the compiler prints a SyntaxWarning, also for `break` and `continue` that leave the block. There are new helpful texts as well: `whille True:` is answered with “Did you mean 'while'?”, and a list as a key gives “cannot use 'list' as a dict key”. And the prompt colours your code while you type."],
      c: ["key","`except A, B:` without `as` needs no brackets. `return` in `finally` gives a warning."], on: ["lang"], o: {"mem":{"l":"Small things in the language","c":["finally: return 0","an error is on its way","it is swallowed, now with a SyntaxWarning"],"hl":[2]}},
      f: [["lang","mem","good","an error is on its way"]], note: "except TimeoutError, ConnectionError: ...", m: ["finally: return 0","an error is on its way","it is swallowed, now with a SyntaxWarning"] },
    { tag: "CONCEPT", n: "A smaller archive", h: "Which compression for the night?", v: "Python 3.14", 
      p: ["The archive of the comments was written with gzip, a method from 1992. Zstandard, in short zstd, comes from Facebook and is now used nearly everywhere: in browsers, in the Linux kernel, in package managers. At the same size it is several times quicker, and unpacking is quick at every level. Until now you needed a package for it. Now it is in the standard library: `from compression import zstd`, then `zstd.compress(data)` and `zstd.open(path, \"wt\")`.",
          "`tarfile`, `zipfile` and `shutil` know it as well: `tarfile.open(\"night.tar.zst\", \"w:zst\")`. The new package `compression` also contains the old methods, for example `compression.gzip`. The old names still work. The level goes from 1 to 22, and 3 is the default. If you have many small, similar texts, such as single comments, a dictionary trained with `zstd.train_dict` helps a lot. Whoever receives the file must be able to read zstd, too."],
      c: ["key","`compression.zstd`: quicker than gzip at the same size, and part of Python."], on: ["lib"], o: {"mem":{"l":"A smaller archive","c":["17,000 bytes of comments","zstd.compress(data)","35 bytes, if everything repeats"],"hl":[2]}},
      f: [["lib","mem","good","zstd.compress(data)"]], note: "from compression import zstd", m: ["17,000 bytes of comments","zstd.compress(data)","35 bytes, if everything repeats"] },
    { tag: "CONCEPT", n: "Numbers in order", h: "What else is worth taking?", v: "Python 3.14", 
      p: ["The keys of the comments were made with `uuid4()`, which is pure chance. The index of the database is sorted, so each new key lands in a different place, and with millions of rows writing becomes slow. `uuid7()` starts with the time in milliseconds. New keys are larger than the old ones and are appended at the end. They still can be created on any server without asking. But they tell everyone when the entry was made; for a secret link take `secrets.token_urlsafe`.",
          "Three more save code. `map(f, names, texts, strict=True)` raises a ValueError if the lists have different lengths, as `zip` has done since 3.10. `Path(\"book\").copy(\"backup\")` copies a file or a complete folder, and `move` moves it, so `shutil` is often no longer needed. And `heapq.heappush_max` and its relatives keep the largest element in front. Before, people pushed negative numbers, which does not work with texts."],
      c: ["key","`uuid7()` is sorted by time. `map(strict=True)`, `Path.copy` and heaps with the largest first."], on: ["lib"], o: {"mem":{"l":"Numbers in order","c":["uuid7() at 10:00 and at 10:01","first bits are the time","the later one is larger"],"hl":[2]}},
      f: [["lib","mem","good","first bits are the time"]], note: "uuid.uuid7()", m: ["uuid7() at 10:00 and at 10:01","first bits are the time","the later one is larger"] },
    { tag: "CASE", n: "The collector that went back", h: "Can a new feature disappear again?", v: "Python 3.14.5", 
      p: ["The garbage collector looks for objects that refer to each other in a circle. In a program with a large memory one full pass can take a noticeable time, and during it nothing else happens. 3.14.0 came with a new, incremental collector that cleans the old objects in small portions. The pauses became much shorter. It was one of the headlines of this version, and many articles describe it to this day.",
          "But on real servers the memory sometimes grew strongly, because garbage remained lying around longer. After a number of such reports 3.14.5 went back to the old collector of 3.13. That is unusual for a small release, and it shows two things. First, read the notes of the small versions as well; the page What's New has a section for each of them. Second, measure memory and response times yourself after an upgrade, with your own load, before all servers get it."],
      c: ["key","The incremental collector was only in 3.14.0 to 3.14.4. Since 3.14.5 the old one is back."], on: ["run"], o: {"mem":{"l":"The collector that went back","c":["3.14.0: incremental GC","reports of growing memory","3.14.5: back to generations"],"hl":[2]}},
      f: [["run","mem","good","reports of growing memory"]], note: "python -VV", m: ["3.14.0: incremental GC","reports of growing memory","3.14.5: back to generations"] },
    { tag: "RECAP", n: "What we take", h: "What does the guest book use of 3.14?", 
      p: ["All HTML now goes through `html(t\"…\")`, and the function refuses normal strings. The quotes around the hints are gone, and a type checker runs before each release. The word count uses a pool of interpreters, and the language is passed to it as an argument. New comments have keys from `uuid7`, the archive is a `.tar.zst`. When the site hangs, somebody calls `python -m asyncio pstree`, and only then restarts it.",
          "Before the upgrade you look for the things that are gone. `asyncio.get_event_loop()` without a running loop is now a RuntimeError; `asyncio.run(main())` replaces it. `ast.Num` and `ast.Str` have disappeared, `pkgutil.find_loader` too. `NotImplemented` in an `if` is a TypeError. In an interview the t-string is a favourite question. The good answer is not “a new f-string” but: it returns the parts, so that a function can treat foreign values differently."],
      c: ["key","Safe text, lazy hints, real parallel work, and a look inside. Check start methods and hints before you upgrade."], on: ["book"], o: {"mem":{"l":"What we take","c":["asyncio.get_event_loop()","no loop is running","RuntimeError: use asyncio.run"],"hl":[2]}},
      f: [["book","mem","good","no loop is running"]], note: "asyncio.run(main())", m: ["asyncio.get_event_loop()","no loop is running","RuntimeError: use asyncio.run"],
      table: [["Subject","New in 3.14","Watch out"],["t\"…\"","Template with separate parts","needs a function that uses it"],["annotations","evaluated when read","typing mistakes show up late"],["InterpreterPoolExecutor","one GIL each, same process","data is copied, C extensions must be ready"],["processes on Linux","forkserver instead of fork","variables are not inherited"],["pdb -p, asyncio pstree","look into a running program","same version, rights needed"],["compression.zstd, uuid7","in the standard library","uuid7 shows the time"]] },
  ],
  code: { title: 'PYTHON', name: "guestbook.py", src: `import uuid
from annotationlib import Format, get_annotations
from compression import zstd
from html import escape
from string.templatelib import Interpolation, Template

def html(template):
    if not isinstance(template, Template):
        raise TypeError("html() needs a t-string")
    parts = []
    for part in template:
        if isinstance(part, Interpolation):          # foreign: make it harmless
            parts.append(escape(format(part.value, part.format_spec)))
        else:                                        # your own text
            parts.append(part)
    return "".join(parts)

comment = "<script>steal()</script>"
stars = 4.5
print(html(t"<p>{comment} {stars:.2f}</p>"))
try:
    html(f"<p>{comment}</p>")
except TypeError as e:
    print("refused:", e)

page = t"<p>{comment!r:>30}</p>"
print(page.strings, page.interpolations[0].expression, page.interpolations[0].conversion)

class Comment:
    text: str
    answer_to: Comment                               # no quotes needed any more

def save(c: Coment):                                 # a typing mistake, and the program runs
    return "saved"

print(Comment.__annotations__["answer_to"] is Comment, save("Hi"))
print(get_annotations(save, format=Format.STRING))
try:
    save.__annotations__
except NameError as e:
    print("only now:", e)

data = "Nice page, thank you! ".encode() * 1000
packed = zstd.compress(data)
print(len(packed) < len(data) / 100, zstd.decompress(packed) == data)

keys = [uuid.uuid7() for _ in range(1000)]
print(keys == sorted(keys), keys[0].version)`, out: `<p>&lt;script&gt;steal()&lt;/script&gt; 4.50</p>
refused: html() needs a t-string
('<p>', '</p>') comment r
True saved
{'c': 'Coment'}
only now: name 'Coment' is not defined
True True
True 7
` },
  codes: [{ title: 'PYTHON', name: "small.py", src: `import asyncio
import heapq
import tempfile
import traceback
import warnings
from pathlib import Path

def read(kind):
    try:
        raise kind("no answer")
    except TimeoutError, ConnectionError:            # no brackets, as long as there is no "as"
        return "try again"

print(read(TimeoutError), "|", read(ConnectionResetError))

source = """
def total():
    try:
        return 1 / 0
    finally:
        return 0
"""
space = {}
with warnings.catch_warnings(record=True) as seen:
    warnings.simplefilter("always")
    exec(source, space)
print(space["total"](), "|", seen[0].category.__name__, seen[0].message)

try:
    print(list(map(lambda n, t: f"{n}: {t}", ["Mia", "Ben"], ["Hello"], strict=True)))
except ValueError as e:
    print(e)

best = []
for stars, name in [(3, "Ben"), (5, "Mia"), (4, "Ida")]:
    heapq.heappush_max(best, (stars, name))
print(heapq.heappop_max(best), heapq.heappop_max(best))

with tempfile.TemporaryDirectory() as folder:
    book = Path(folder) / "book"
    book.mkdir()
    (book / "page1.txt").write_text("Hello")
    copy = book.copy(Path(folder) / "backup")        # the whole folder
    print((copy / "page1.txt").read_text(), book.exists())

for source in ("whille True:\\n    pass", "x = 1 if True else pass"):
    try:
        exec(source)
    except SyntaxError as e:
        print(traceback.format_exception_only(e)[-1].strip())
try:
    if NotImplemented:
        pass
except TypeError as e:
    print(e)`, out: `try again | try again
0 | SyntaxWarning 'return' in a 'finally' block
map() argument 2 is shorter than argument 1
(5, 'Mia') (4, 'Ida')
Hello True
SyntaxError: invalid syntax. Did you mean 'while'?
SyntaxError: expected expression after 'else', but statement is given
NotImplemented should not be used in a boolean context
` }],
  quiz: [["What is the result of `t\"Hi {name}\"`?",["A str with the name inside","A Template that keeps text and value apart","A function that returns a str"],1,"The parts stay separate. Only a function that receives the Template makes a text of it."],["`def f(x: Unknwon): ...` on 3.14. When does the NameError come?",["At the definition","At the first call","When somebody reads the annotations"],2,"The hints are in a hidden function that runs only when they are read."],["Which garbage collector does Python 3.14.11 use?",["The incremental one","The one with generations from 3.13","None"],1,"The incremental collector was only in 3.14.0 to 3.14.4. It was taken back because of growing memory."]],
  cheat: ["`t\"…{x}…\"` → `Template` with `.strings`, `.interpolations`; iterate over it for the parts.","`Interpolation`: `.value`, `.expression`, `.conversion`, `.format_spec` (nothing is applied by itself).","`annotationlib.get_annotations(obj, format=Format.VALUE | FORWARDREF | STRING)`.","`InterpreterPoolExecutor(4)`: own GIL for each, data is copied.","Linux: the default is `forkserver`; pass data on with arguments or `initializer=`.","`python -m pdb -p PID`, `python -m asyncio ps PID`, `python -m asyncio pstree PID`.","`except A, B:` · `return` in `finally` → SyntaxWarning.","`from compression import zstd` · `uuid.uuid7()` · `map(…, strict=True)` · `Path.copy`, `Path.move` · `heapq.heappush_max`.","Incremental GC: only 3.14.0 to 3.14.4."],
}),
/* == end python-314 == */
/* == python-315 == */
'python-315': lesson({
  min: 30,
  learn: ["Make a slow tool start quickly with `lazy import`","Say what a lazy import postpones, errors included","Use `frozendict` and `sentinel` in the right places","Know what the change to UTF-8 does to old files","Measure a running program with the new profiler","Find the places that break before the upgrade"],
  met: ["Input", "Operation", "Result"],
  boxes: [["tool","Travel tool","code","a command for the terminal"],["start","Start and speed","gear","lazy import, JIT, profiler"],["lang","New built-ins","type","frozendict, sentinel, [*x for …]"],["file","Files","db","UTF-8 is the default"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The travel tool", h: "Why does `--help` take half a second?", 
      p: ["`tour` is a command for the terminal. `tour show rome` prints a plan, `tour serve` starts a small website, `tour mail` sends it. At the top of the file are ten imports: asyncio, sqlite3, tkinter, a web server, mail. Every call loads all of them, even `tour --help`, which only prints one line. Measured on an ordinary computer, this takes 492 milliseconds. The users notice it at each call.",
          "Python 3.15 came out on 9 October 2026. Its most important addition is made exactly for this case: imports that load only when they are needed. It also brings two new built-in types, `frozendict` and `sentinel`, UTF-8 as the default for files, and a profiler that can look into running programs. It gets bugfixes until October 2028 and security fixes until October 2031. In December 2026 some packages are not ready for it yet."],
      c: ["key","3.15: `lazy import`, `frozendict`, `sentinel`, UTF-8 for files, a new profiler."], on: ["tool"], o: {"mem":{"l":"The travel tool","c":["tour --help","10 imports","492 ms for one line"],"hl":[2]}},
      f: [["tool","mem","good","10 imports"]], note: "py -3.15 tour.py --help", m: ["tour --help","10 imports","492 ms for one line"] },
    { tag: "THEORY", n: "Load it later", h: "What does `lazy import` do?", v: "Python 3.15", 
      p: ["`lazy import sqlite3` binds the name `sqlite3` to a small placeholder. No file is searched and nothing is executed. The first use of the name, for example `sqlite3.connect(…)`, loads the module as usual and puts it in the place of the placeholder. From then on it is an ordinary module, without extra cost. The same works with `lazy from pathlib import Path`. The imports stay at the top of the file, where everybody looks for them.",
          "In the travel tool the word was put in front of all ten imports, and `--help` now takes 35 milliseconds instead of 492. Nothing else was changed. Before, people wrote the import inside the function for this. That works too, but it spreads the imports over the whole file. `lazy` is a soft keyword: a variable may still have this name. It is only allowed at the level of the module, not in functions, classes or `try` blocks, and not with `*`."],
      c: ["key","`lazy import x` loads the module at the first use of the name."], on: ["start"], o: {"mem":{"l":"Load it later","c":["lazy import sqlite3","placeholder, nothing loaded","first use loads the module"],"hl":[2]}},
      f: [["start","mem","good","placeholder, nothing loaded"]], note: "lazy import sqlite3", m: ["lazy import sqlite3","placeholder, nothing loaded","first use loads the module"] },
    { tag: "PROBLEM", n: "The error comes later", h: "What else is postponed?", v: "Python 3.15", 
      p: ["Not only the time is postponed but everything that happens during an import. If the package is missing, `lazy import pdfkit` says nothing. The ModuleNotFoundError appears in the middle of the work, when `pdfkit` is used for the first time. The traceback shows both places, the use and the import line. For a tool this is often fine. For a server it is not: it should fail at the start and not with the first customer at night.",
          "The second trap are modules that do something when they are imported: a plugin that enters itself in a list, a module that sets up logging. If nobody touches the name, it never happens. Such imports stay ordinary. And `try: import x except ImportError:` cannot be lazy, which is a SyntaxError on purpose. The option `-X lazy_imports=all` makes the imports of all modules lazy, also those of packages. It is good for an experiment, but then test everything."],
      c: ["warn","A missing package shows up only at the first use. Do not make imports with side effects lazy."], bad: ["start"], o: {"mem":{"l":"The error comes later","c":["lazy import pdfkit","not installed, no error","error at pdfkit.from_file(…)"],"hl":[2]}},
      f: [["start","mem","bad","not installed, no error"]], note: "python -X lazy_imports=all tour.py --help", m: ["lazy import pdfkit","not installed, no error","error at pdfkit.from_file(…)"] },
    { tag: "CONCEPT", n: "Settings that stay", h: "Why a dictionary that nobody can change?", v: "Python 3.15", 
      p: ["The defaults of the tool are in a dictionary at module level: `{\"days\": 3, \"hotel\": True}`. One function wrote `options = DEFAULTS` and then `options[\"days\"] = 7`. After that every plan had seven days. With `DEFAULTS = frozendict(days=3, hotel=True)` the second line is a TypeError, right at the place of the mistake. Reading works as with a dict, the order is kept, and `json.dumps` can handle it. A changed version is made with `DEFAULTS | {\"days\": 7}`, which is again a frozendict.",
          "If all values are hashable, it is hashable too. So it may be a key in a dict, an element of a set, or an argument of a function with `@cache`. Two traps: it is not a subclass of dict, so `isinstance(x, dict)` says False; ask for `collections.abc.Mapping`. And it is frozen only on the outside. A list inside can still be changed, and then there is no hash either. Use tuples inside."],
      c: ["key","`frozendict` cannot be changed, can be a key, and is no `dict`."], on: ["lang"], o: {"mem":{"l":"Settings that stay","c":["DEFAULTS = frozendict(days=3)","DEFAULTS[\"days\"] = 7","TypeError"],"hl":[2]}},
      f: [["lang","mem","good","DEFAULTS[\"days\"] = 7"]], note: "options = DEFAULTS | {\"days\": 7}", m: ["DEFAULTS = frozendict(days=3)","DEFAULTS[\"days\"] = 7","TypeError"] },
    { tag: "CONCEPT", n: "A value for “nothing”", h: "How do you tell None from “not given”?", v: "Python 3.15", 
      p: ["`change(plan, hotel=None)` should mean: without a hotel. But if the caller gives nothing at all, the old hotel should stay. So None cannot be the default at the same time. People wrote `_MISSING = object()`, and the help showed `hotel=<object object at 0x7f…>`. After a copy with `deepcopy` or through pickle the test with `is` failed as well. Now there is a type for this: `MISSING = sentinel(\"MISSING\")`.",
          "Its repr is simply `MISSING`. It stays the same object when copied, and pickle works too if the name can be imported from the module. It can be written in hints: `hotel: str | None | MISSING = MISSING`. Always compare it with `is`. Two calls with the same name give two different objects, so create it once at module level. And watch out: a sentinel counts as true. `if hotel:` is therefore not a test for whether something was given."],
      c: ["key","`MISSING = sentinel(\"MISSING\")`, once in the module, and compared with `is`."], on: ["lang"], o: {"mem":{"l":"A value for “nothing”","c":["change(plan)","hotel is MISSING","the old hotel stays"],"hl":[2]}},
      f: [["lang","mem","good","hotel is MISSING"]], note: "if hotel is not MISSING: ...", m: ["change(plan)","hotel is MISSING","the old hotel stays"] },
    { tag: "PROBLEM", n: "The broken letters", h: "Why does the old file fail on Windows?", v: "Python 3.15", 
      p: ["`open(\"notes.txt\")` without an encoding used to take the one of the system. On Linux and macOS this has long been UTF-8, on a German or Indian Windows usually cp1252. So the same program read the same file differently. On one computer “Köln” was right, on the other it said “KÃ¶ln”. Since 3.15 the default is UTF-8 everywhere. Files that come from the internet, from Git or from an editor are now read correctly on Windows as well.",
          "The other side are old files that your own program wrote on Windows. The ö is one byte in them, 0xF6, which is not valid UTF-8. So reading ends with a UnicodeDecodeError. Say `encoding=\"cp1252\"` for these files, or convert them once. `encoding=\"locale\"` means: the one of the system, as before. Best write the encoding every time. `python -X warn_default_encoding` shows on the old version all the places where it is missing."],
      c: ["warn","Without `encoding=` 3.15 reads and writes UTF-8. Old Windows files need `encoding=\"cp1252\"`."], bad: ["file"], o: {"mem":{"l":"The broken letters","c":["old file: K\\xf6ln","open() reads UTF-8","UnicodeDecodeError"],"hl":[2]}},
      f: [["file","mem","bad","open() reads UTF-8"]], note: "open(\"notes.txt\", encoding=\"cp1252\")", m: ["old file: K\\xf6ln","open() reads UTF-8","UnicodeDecodeError"] },
    { tag: "CONCEPT", n: "Stars in the comprehension", h: "How do you flatten a list of lists?", v: "Python 3.15", 
      p: ["Each day of the trip has a list of places, and you want one list of all. Until now it was `[p for day in days for p in day]`, and at every use you have to think which `for` comes first. Now it is `[*day for day in days]`: take each day and unpack it. It also works in sets, `{*day for day in days}`, in generator expressions, and for dictionaries with two stars: `{**d for d in parts}`, where later values win.",
          "It is only a shorter way to write the same thing. The result, the order and the time are as before. Exactly one level is unpacked, not all of them. Strings are iterable too: `[*w for w in words]` gives single letters, which is seldom wanted. And if the list should be filtered inside, for example only places in Rome, the old form with two `for` is still right. For very large data `itertools.chain.from_iterable` remains a good choice on all versions."],
      c: ["key","`[*x for x in lists]` unpacks one level. `{**d for d in dicts}` merges."], on: ["lang"], o: {"mem":{"l":"Stars in the comprehension","c":["[[\"Colosseum\", \"Forum\"], [\"Vatican\"]]","[*day for day in days]","3 places in one list"],"hl":[2]}},
      f: [["lang","mem","good","[*day for day in days]"]], note: "places = [*day for day in days]", m: ["[[\"Colosseum\", \"Forum\"], [\"Vatican\"]]","[*day for day in days]","3 places in one list"] },
    { tag: "CONCEPT", n: "Look while it runs", h: "Where does `tour serve` spend its time?", v: "Python 3.15", 
      p: ["The old `cProfile` notes every single call. This slows the program down and distorts the picture, since small functions pay the most. The new `profiling.sampling`, called Tachyon, works from outside. It looks into the process a thousand times a second and writes down which function is running. The program itself does not notice. `python -m profiling.sampling attach 4711` connects to a running server, and `run tour.py` starts a program with it.",
          "In a test program that waited for 0.3 seconds and then calculated, it showed 47.8 per cent for `load` and 35.9 for `distance`. With `--mode cpu` it leaves out waiting, with `--mode gil` it shows who holds the GIL. `--flamegraph -o out.html` makes a picture, `dump 4711` prints one single stack. It counts samples, not calls; for exact numbers of calls there is the old way, now called `profiling.tracing`. The module `profile` will disappear in 3.17."],
      c: ["key","`python -m profiling.sampling attach PID` measures from outside, without slowing down."], on: ["start"], o: {"mem":{"l":"Look while it runs","c":["tour serve, process 4711","1000 looks per second","load 47.8 %, distance 35.9 %"],"hl":[2]}},
      f: [["start","mem","good","1000 looks per second"]], note: "python -m profiling.sampling run --flamegraph -o out.html tour.py", m: ["tour serve, process 4711","1000 looks per second","load 47.8 %, distance 35.9 %"] },
    { tag: "CONCEPT", n: "Help for newcomers", h: "What if somebody writes `push`?", v: "Python 3.15", 
      p: ["A colleague comes from JavaScript and writes `places.push(\"Forum\")`. Now the answer is: “'list' object has no attribute 'push'. Did you mean '.append'?”. The interpreter knows a table of the usual names from JavaScript, Java, Ruby and C#. For `{}.put(\"a\", 1)` it says “Use d[k] = v”, for `[1].contains(1)` “Use 'x in list'”, and for `(1, 2).append(3)` it asks whether you meant a list.",
          "The second improvement looks inside. If `tour.area` does not exist but `tour.inner.area` does, the message says “Did you mean '.inner.area' instead of '.area'?”. This helps when one object wraps another. Many tools of the standard library are now in colour, and `argparse` suggests the right spelling for a mistyped choice by default. As always: read the last line first, and do not write tests that compare the text of such messages."],
      c: ["key","Names from other languages get the right Python answer."], on: ["tool"], o: {"mem":{"l":"Help for newcomers","c":["places.push(\"Forum\")","'list' has no 'push'","Did you mean '.append'?"],"hl":[2]}},
      f: [["tool","mem","good","'list' has no 'push'"]], note: "AttributeError: … Did you mean '.append'?", m: ["places.push(\"Forum\")","'list' has no 'push'","Did you mean '.append'?"] },
    { tag: "THEORY", n: "Faster again", h: "How much do the JIT and the new interpreter give?", v: "Python 3.15", 
      p: ["The JIT was rebuilt. It no longer guesses the way through the code but records what is really executed, and it keeps values in registers. The notes speak of 7 to 8 per cent more speed on Linux with x86-64, and 11 to 12 per cent on a Mac with Apple chips, on average over many test programs. Single programs lie between 15 per cent slower and twice as fast. It is still called experimental and is off by default: `PYTHON_JIT=1`.",
          "On Windows the official 64-bit version now uses the interpreter with tail calls, and you get this gain without doing anything. For the free-threaded build there is now a stable interface for C extensions, called `abi3t`. A package can offer one file for several versions, and this will make many more packages available. For the travel tool all of this hardly matters. Its problem was the start, and there one word brought more than any JIT."],
      c: ["key","JIT: 7 to 12 per cent on average, still off. The start is a matter of `lazy import`."], on: ["start"], o: {"mem":{"l":"Faster again","c":["--help: 492 ms","JIT: hardly anything","lazy import: 35 ms"],"hl":[2]}},
      f: [["start","mem","good","JIT: hardly anything"]], note: "PYTHON_JIT=1 python tour.py show rome", m: ["--help: 492 ms","JIT: hardly anything","lazy import: 35 ms"] },
    { tag: "CONCEPT", n: "Small additions", h: "What else belongs in the travel tool?", v: "Python 3.15", 
      p: ["`re.match` surprises everybody once, because it only looks at the beginning of the text. The same function is now also called `re.prefixmatch`, which says what it does. `TaskGroup.cancel()` ends a group of tasks early, for example as soon as the first of three weather services has answered; before, you needed an exception of your own for it. `threading.serialize_iterator` wraps a generator so that several threads can take from it.",
          "Checkers understand more, too. `class Plan(TypedDict, closed=True)` allows no further keys, and `extra_items=int` allows them if they are of type int. `TypeForm[T]` is for functions that receive a type, such as `int | None`. `json.loads` can return unchangeable data with `object_pairs_hook=frozendict, array_hook=tuple`. And functions for whole numbers, such as `gcd` and `isqrt`, have a home of their own in `math.integer`; the old names in `math` still work."],
      c: ["key","`re.prefixmatch`, `TaskGroup.cancel`, closed TypedDicts: small, but useful."], on: ["lang"], o: {"mem":{"l":"Small additions","c":["re.prefixmatch(\"rome\", \"to rome\")","looks only at the start","None"],"hl":[2]}},
      f: [["lang","mem","good","looks only at the start"]], note: "json.loads(text, object_pairs_hook=frozendict, array_hook=tuple)", m: ["re.prefixmatch(\"rome\", \"to rome\")","looks only at the start","None"] },
    { tag: "PROBLEM", n: "What breaks", h: "Which lines must change before the upgrade?", v: "Python 3.15", 
      p: ["The date of a trip was read with `strptime(\"24.12.\", \"%d.%m.\")`. Now this is a ValueError. A day without a year is not clear, because 29 February exists only in some years. Add a year to both the text and the format. `sqlite3.connect(path, 5)` fails, since everything after the path must be given by name: `timeout=5`. The modules `sre_parse`, `sre_compile` and `sre_constants`, which some packages used for regular expressions, are gone.",
          "Also gone are `http.server.CGIHTTPRequestHandler`, `load_module()` in import tools and `NamedTuple(\"P\", x=int)` with keywords. All of these gave a DeprecationWarning in the versions before, only nobody looked. So the way is always the same: let your tests run on 3.14 with `-W error::DeprecationWarning` and repair what appears. Then change to 3.15. And in December 2026 first check whether your packages already offer files for it."],
      c: ["warn","`%d` without a year is a ValueError. Run the tests on 3.14 with warnings as errors first."], bad: ["tool"], o: {"mem":{"l":"What breaks","c":["strptime(\"24.12.\", \"%d.%m.\")","day without a year","ValueError"],"hl":[2]}},
      f: [["tool","mem","bad","day without a year"]], note: "datetime.strptime(\"24.12.2026\", \"%d.%m.%Y\")", m: ["strptime(\"24.12.\", \"%d.%m.\")","day without a year","ValueError"] },
    { tag: "RECAP", n: "What we take", h: "What does the tool look like on 3.15?", 
      p: ["The heavy imports of the tool are lazy, only the one that sets up logging is not. `--help` answers in 35 milliseconds. The defaults are a frozendict, “not given” is a sentinel, and every `open` names its encoding, so the version of Python no longer matters there. When the website is slow, somebody attaches the profiler for ten seconds. Because the tool is only used inside the company, it may demand `requires-python = \">=3.15\"`.",
          "A library that others install must wait longer: `lazy import` is a SyntaxError on 3.14, already when the file is read. For this case there is `__lazy_modules__ = [\"sqlite3\"]` at the top of the file, before ordinary imports. Old versions ignore it, 3.15 loads these modules late. In an interview lazy imports will be the usual question. Explain also what is postponed with them: the errors, and everything that a module does while it is imported."],
      c: ["key","Tools gain at once from 3.15. Libraries use `__lazy_modules__` until 3.14 is no longer supported."], on: ["tool"], o: {"mem":{"l":"What we take","c":["library for 3.13 to 3.15","__lazy_modules__ = [\"sqlite3\"]","lazy on 3.15, ordinary before"],"hl":[2]}},
      f: [["tool","mem","good","__lazy_modules__ = [\"sqlite3\"]"]], note: "__lazy_modules__ = [\"sqlite3\"]", m: ["library for 3.13 to 3.15","__lazy_modules__ = [\"sqlite3\"]","lazy on 3.15, ordinary before"],
      table: [["Subject","New in 3.15","Watch out"],["lazy import","loads at the first use","errors and side effects come later"],["frozendict","cannot be changed, can be a key","no dict, lists inside stay changeable"],["sentinel(\"X\")","clear “not given”","compare with is; counts as true"],["open() without encoding","UTF-8 everywhere","old files in cp1252"],["[*x for x in xs]","unpacks one level","strings become letters"],["profiling.sampling","measures from outside","samples, not numbers of calls"]] },
  ],
  code: { title: 'PYTHON', name: "tour.py", py: "3.15", src: `import re
import sys
import traceback
from datetime import datetime
lazy import colorsys
lazy import pdfkit                               # not installed, and still no error here

print("loaded:", "colorsys" in sys.modules)
print(colorsys.rgb_to_hsv(1, 0, 0), "loaded:", "colorsys" in sys.modules)
try:
    pdfkit.from_file("plan.html", "plan.pdf")
except ModuleNotFoundError as e:
    print("only now:", e)

DEFAULTS = frozendict(days=3, hotel=True)
try:
    DEFAULTS["days"] = 7
except TypeError as e:
    print(e)
print(DEFAULTS | {"days": 7}, isinstance(DEFAULTS, dict), {DEFAULTS: "a key"}[frozendict(hotel=True, days=3)])

MISSING = sentinel("MISSING")

def change(plan, hotel=MISSING):
    if hotel is not MISSING:                     # None is a real value here
        plan = plan | {"hotel": hotel}
    return plan

plan = {"city": "Rome", "hotel": "Sole"}
print(MISSING, change(plan), change(plan, hotel=None))

days = [["Colosseum", "Forum"], ["Vatican"]]
print([*day for day in days], {**d for d in [{"a": 1, "b": 1}, {"b": 2}]})

for action in (lambda: days.push("x"), lambda: {}.put("a", 1), lambda: "a".toUpperCase()):
    try:
        action()
    except AttributeError as e:
        print(traceback.format_exception_only(e)[-1].strip())

print(re.prefixmatch("rome", "to rome"), re.search("rome", "to rome").span())
try:
    datetime.strptime("24.12.", "%d.%m.")
except ValueError as e:
    print(str(e)[:58])`, out: `loaded: False
(0.0, 1.0, 1) loaded: True
only now: No module named 'pdfkit'
'frozendict' object does not support item assignment
frozendict({'days': 7, 'hotel': True}) False a key
MISSING {'city': 'Rome', 'hotel': 'Sole'} {'city': 'Rome', 'hotel': None}
['Colosseum', 'Forum', 'Vatican'] {'a': 1, 'b': 2}
AttributeError: 'list' object has no attribute 'push'. Did you mean '.append'?
AttributeError: 'dict' object has no attribute 'put'. Use d[k] = v.
AttributeError: 'str' object has no attribute 'toUpperCase'. Did you mean '.upper'?
None (3, 7)
Day of month directive '%d' may not be used without a year
` },
  codes: [{ title: 'PYTHON', name: "letters.py", src: `import tempfile
from pathlib import Path

old = Path(tempfile.gettempdir()) / "tour_notes.txt"
old.write_bytes("Köln".encode("cp1252"))         # written long ago on Windows
try:
    old.read_text(encoding="utf-8")              # what 3.15 does if no encoding is given
except UnicodeDecodeError as e:
    print("byte", hex(e.object[e.start]), "is not UTF-8")

def convert(path, source="cp1252"):
    """Rewrite an old file in UTF-8. A file that is already UTF-8 stays as it is."""
    data = path.read_bytes()
    try:
        data.decode("utf-8")
        return "already UTF-8"
    except UnicodeDecodeError:
        path.write_text(data.decode(source), encoding="utf-8")
        return "converted"

print(convert(old), convert(old), old.read_text(encoding="utf-8"))
print("Köln".encode("utf-8").decode("cp1252"))   # the opposite mistake
old.unlink()

# The same ideas for versions before 3.15
from itertools import chain
from types import MappingProxyType

DEFAULTS = MappingProxyType({"days": 3})         # a view that cannot be written to
try:
    DEFAULTS["days"] = 7
except TypeError as e:
    print(e)

days = [["Colosseum", "Forum"], ["Vatican"]]
print([p for day in days for p in day] == list(chain.from_iterable(days)))

class Missing:
    def __repr__(self):
        return "MISSING"
    def __copy__(self):
        return self
    def __deepcopy__(self, memo):
        return self

MISSING = Missing()
print(MISSING, bool(MISSING), MISSING is None)`, out: `byte 0xf6 is not UTF-8
converted already UTF-8 Köln
KÃ¶ln
'mappingproxy' object does not support item assignment
True
MISSING True False
` }],
  quiz: [["`lazy import pdfkit`, and the package is not installed. What happens?",["ModuleNotFoundError in this line","ModuleNotFoundError at the first use of the name","pdfkit becomes None"],1,"The search for the module is postponed too. The traceback shows both places."],["What does `isinstance(frozendict(a=1), dict)` give?",["True","False","TypeError"],1,"frozendict inherits directly from object. For all kinds of dictionaries ask for collections.abc.Mapping."],["On 3.15 a program on Windows reads an old file from 2019 with `open(\"notes.txt\")` and gets a UnicodeDecodeError. Why?",["The file is damaged","The default is now UTF-8, and the file is in cp1252","open needs a mode since 3.15"],1,"Give encoding=\"cp1252\" for this file, or convert it once."]],
  cheat: ["`lazy import x` / `lazy from x import y`: only at module level; loads at the first use.","`__lazy_modules__ = [\"x\"]`: the same for code that must also run on older versions.","`python -X lazy_imports=all`: everything lazy, for experiments.","`frozendict(a=1)`: cannot be changed, hashable if its values are; `d | {…}` gives a new one.","`MISSING = sentinel(\"MISSING\")`, compare with `is`.","`[*x for x in xs]`, `{**d for d in ds}`.","Text files: UTF-8 is the default; `encoding=\"locale\"` for the one of the system.","`python -m profiling.sampling run | attach PID | dump PID`, `--flamegraph -o out.html`, `--mode cpu`.","Broken: `%d` without a year, `sqlite3.connect(path, 5)`, `sre_parse`, `CGIHTTPRequestHandler`."],
}),
/* == end python-315 == */
/* == upgrading-python == */
'upgrading-python': lesson({
  min: 31,
  learn: ["Choose the target version with a reason","Make every hidden DeprecationWarning visible","Find out which package stops the upgrade","Let a tool modernise the code, and know what it cannot see","Roll a new Python out step by step, with a way back","Read Python 2 and name the lines that silently mean something else"],
  met: ["Input", "Operation", "Result"],
  boxes: [["app","Invoice program","code","40,000 lines, Python 3.9"],["warn","Warnings","warn","what will break, announced"],["pkgs","Packages","db","each needs files for 3.14"],["roll","Servers","globe","one first, then the others"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The invoice program", h: "Why touch something that works?", 
      p: ["A program writes the invoices of a company every night. It has 40,000 lines, 60 packages and runs on Python 3.9. It works, so nobody wants to touch it. But 3.9 has had no security fixes since October 2025. New versions of the packages no longer support it: for 3.9 the newest NumPy that can be installed is 2.0.2, while 3.14 gets 2.5.5. Each month the distance grows, and with it the price of the change.",
          "An upgrade is not one big jump but a series of small steps, most of which can be done long before the change. Each of them can be undone. This lesson goes through them in order: choose the target, make warnings visible, check the packages, test on both versions, modernise the code, switch one server over. At the end there is a second story, a file from 2008 that is still written in Python 2."],
      c: ["key","Upgrade in small steps, most of them while the old version is still running."], on: ["app"], o: {"mem":{"l":"The invoice program","c":["Python 3.9","no security fixes since 10/2025","packages stop at old versions"],"hl":[2]}},
      f: [["app","mem","good","no security fixes since 10/2025"]], note: "python -VV", m: ["Python 3.9","no security fixes since 10/2025","packages stop at old versions"] },
    { tag: "CONCEPT", n: "Choose the target", h: "Why 3.14 and not 3.15?", 
      p: ["In December 2026 there are three candidates. 3.13 gets only security fixes by now. 3.15 is two months old, and some of the 60 packages have no files for it yet. 3.14 is a year old, nearly everything supports it, it gets bugfixes until October 2027 and security fixes until October 2030. So the target is 3.14. A simple rule: take the newest version that is about a year old, and repeat this every year or every second year.",
          "May you skip versions? Yes. You need not install 3.10, 3.11, 3.12 and 3.13 in between. But you must read what was removed in each of them, since it adds up: `distutils` in 3.12, 19 modules in 3.13, `asyncio.get_event_loop()` without a loop in 3.14. The page What's New has a section “Porting to Python 3.x” for each version. These five sections are the best hour of the whole project."],
      c: ["key","Take the newest version that is about a year old. Skipping is allowed, not reading is not."], on: ["app"], o: {"mem":{"l":"Choose the target","c":["December 2026","3.13 old, 3.15 very new","target: 3.14 until 10/2030"],"hl":[2]}},
      f: [["app","mem","good","3.13 old, 3.15 very new"]], note: "https://docs.python.org/3/whatsnew/", m: ["December 2026","3.13 old, 3.15 very new","target: 3.14 until 10/2030"] },
    { tag: "THEORY", n: "Everything was announced", h: "Where do the warnings go?", 
      p: ["Python does not remove things from one day to the next. First the function gives a DeprecationWarning, for at least two versions, and only then it goes. So the list of what will break is already in your program. You only do not see it. By default these warnings are shown only if the call is directly in the started script, in `__main__`. If it is in the module `billing`, the warning is thrown away, so that users are not disturbed.",
          "So switch them on. `python -W default app.py` shows each place once, `python -W error::DeprecationWarning` turns each into an error with a traceback. pytest shows them at the end of the run by itself. With `filterwarnings = [\"error::DeprecationWarning\"]` in its settings a test fails as soon as something old is used. If a package causes it and you cannot change it, add an exception for this one package, with a note why."],
      c: ["key","The warnings are there, but hidden. `-W error::DeprecationWarning` makes them visible."], on: ["warn"], o: {"mem":{"l":"Everything was announced","c":["billing.py: utcnow()","warning is ignored outside __main__","-W error shows it"],"hl":[2]}},
      f: [["warn","mem","good","warning is ignored outside __main__"]], note: "python -W error::DeprecationWarning -m pytest", m: ["billing.py: utcnow()","warning is ignored outside __main__","-W error shows it"] },
    { tag: "PROBLEM", n: "What the tests do not run", h: "Which warnings do you never see?", 
      p: ["A warning appears only if the line is executed. The tests of the invoice program run 70 per cent of the code. In the other 30 there is the import `import cgi`, inside a function that is needed only for complaints. No warning, green tests, and in March a ModuleNotFoundError at a customer's. So the running of tests is not enough. You also have to look at the text of the program.",
          "For modules this is easy, since the list of the removed ones is known. A search with `grep`, or a small script with `ast` that goes through all imports, finds them in seconds, also in functions that nobody calls. The first program below does exactly this. A type checker helps with the rest: set to `python_version = \"3.14\"` it reports modules and functions that no longer exist there. And look into the log of the real servers after switching the warnings on for one day."],
      c: ["warn","Tests show only what they run. Search the source text for removed modules as well."], bad: ["warn"], o: {"mem":{"l":"What the tests do not run","c":["import cgi in a rare function","no test runs it","search with ast finds it"],"hl":[2]}},
      f: [["warn","mem","bad","no test runs it"]], note: "python scan.py src/", m: ["import cgi in a rare function","no test runs it","search with ast finds it"] },
    { tag: "CONCEPT", n: "The packages first", h: "Which of the 60 stops us?", 
      p: ["Your own code is rarely the problem. A package with C code needs a file, a wheel, for each version of Python. If there is none for 3.14, pip tries to compile it, and this fails on most computers. You can ask without installing anything: `uv pip compile requirements.in --python-version 3.14 --only-binary :all:`. It works out the versions as if you had 3.14 and allows only finished files.",
          "For this program the answer was: no solution, because of the line `numpy<2`. The last NumPy before 2 is 1.26.4, and it has no files for 3.14. So the way is clear: first go from NumPy 1 to 2, still on Python 3.9, as a step of its own. The line `numpy>=2` gives 2.0.2 there, and on 3.14 later 2.5.5. Update the packages one after the other on the old Python before you change Python itself. Then you know at each error where it comes from. For a package that nobody maintains any more you need a replacement, and this is the longest part."],
      c: ["key","Change the packages first, on the old Python. Only then Python itself."], on: ["pkgs"], o: {"mem":{"l":"The packages first","c":["numpy<2","no wheel for cp314","first NumPy 2.0.2, still on 3.9"],"hl":[2]}},
      f: [["pkgs","mem","good","no wheel for cp314"]], note: "uv pip compile requirements.in --python-version 3.14 --only-binary :all:", m: ["numpy<2","no wheel for cp314","first NumPy 2.0.2, still on 3.9"] },
    { tag: "CONCEPT", n: "Two versions side by side", h: "How do you test without breaking anything?", 
      p: ["Nobody replaces the Python on their computer for this. Each version gets its own environment: `uv venv --python 3.14 .venv314`, and the old one stays. In the pipeline the tests run with a list of versions, `[\"3.9\", \"3.14\"]`. At the beginning the second may fail without stopping anybody. So the whole team sees how the number of errors goes down, week by week, while the daily work goes on.",
          "When 3.14 is green for the first time, turn this around: from now on it must stay green. Otherwise new problems come in faster than old ones go. During this time the code must run on both, so the syntax of the older version is the limit: no `match`, no `except*`. The time with two versions costs effort. Keep it short, some weeks and not a year, and write down the day on which 3.9 is thrown out."],
      c: ["key","Both versions in the pipeline: first the new one may fail, then it must not."], on: ["app"], o: {"mem":{"l":"Two versions side by side","c":["pipeline: 3.9 and 3.14","3.14 fails, allowed","green: from now on required"],"hl":[2]}},
      f: [["app","mem","good","3.14 fails, allowed"]], note: "python-version: [\"3.9\", \"3.14\"]", m: ["pipeline: 3.9 and 3.14","3.14 fails, allowed","green: from now on required"] },
    { tag: "THEORY", n: "For the bridge", h: "How does code run on both versions?", 
      p: ["Sometimes a thing has a different name on the two versions. There are two ways. With the version: `if sys.version_info >= (3, 11):` and in it `import tomllib`, otherwise `import tomli as tomllib`. Type checkers understand this. Compare with a tuple, never with text: `\"3.9\" > \"3.14\"` is True, because the 9 is larger than the 1. The other way is `try: import tomllib except ModuleNotFoundError:`. It asks for the ability and not for the number.",
          "Put all such places into one single file, `compat.py`, and import from there everywhere else. Then on the last day you delete one file and not forty branches. New hints for old versions come from the package `typing_extensions`. One thing cannot be bridged: new syntax. A file with `match` is a SyntaxError on 3.9 as a whole, also if the line is behind an `if` that never becomes true, since the file is compiled before the first line runs."],
      c: ["key","All differences in one `compat.py`. Compare `sys.version_info` with a tuple."], on: ["app"], o: {"mem":{"l":"For the bridge","c":["\"3.9\" > \"3.14\"","compared as text","True, and wrong"],"hl":[2]}},
      f: [["app","mem","good","compared as text"]], note: "if sys.version_info >= (3, 11): import tomllib", m: ["\"3.9\" > \"3.14\"","compared as text","True, and wrong"] },
    { tag: "CONCEPT", n: "Let the tool do it", h: "Who changes 40,000 lines?", 
      p: ["In the code there is `Optional[str]`, `class Bill(object)`, `super(Bill, self)`, `\"%s\" % name`. All of it still works on 3.14, so it is no reason to wait. But new code next to it looks different. Ruff can rewrite it: `ruff check --select UP --fix`. The rules UP come from the older tool pyupgrade. Which ones apply is decided by `requires-python` or `target-version`: with 3.9 it writes `list[str]`, but `str | None` only from 3.10 on.",
          "So first throw out the old version, then raise the number, then let the tool run. Make one commit with only these changes and write its number into the file `.git-blame-ignore-revs`. Otherwise in a year `git blame` shows the tool for every line. Do not mix it with corrections by hand, for nobody can check 3,000 changed lines if one real change is hidden among them. And look at the fixes marked as unsafe before you accept them."],
      c: ["key","Ruff with the rules `UP` modernises. One commit for it, and nothing else in it."], on: ["app"], o: {"mem":{"l":"Let the tool do it","c":["List[str], super(Bill, self)","ruff check --select UP --fix","list[str], super()"],"hl":[2]}},
      f: [["app","mem","good","ruff check --select UP --fix"]], note: "ruff check --select UP --fix", m: ["List[str], super(Bill, self)","ruff check --select UP --fix","list[str], super()"] },
    { tag: "PROBLEM", n: "What no tool sees", h: "Which changes come without an error?", 
      p: ["The worst changes are those where everything runs and the result is different. From 3.12 to 3.14 there are some of these: `exec` in a function no longer changes its variables, processes on Linux no longer inherit yours, a mistyped hint no longer stops the import. With 3.15 files without an encoding are read as UTF-8. No tool that looks at the text of the program finds them for sure. The warnings do not either, since nothing is forbidden.",
          "Against this only a comparison helps. Take the invoices of last month, let both versions calculate them, and compare the files byte by byte. This is called a characterisation test: it does not ask whether the result is right but whether it is the same. With 12,000 invoices one was different. The reason was a text sorted by the order of a set, which changes from run to run anyway. The mistake was old, and only now somebody saw it."],
      c: ["warn","Compare the results of old and new with real data. Green tests alone are not enough."], bad: ["app"], o: {"mem":{"l":"What no tool sees","c":["12,000 invoices of last month","3.9 and 3.14 calculate both","1 is different: look why"],"hl":[2]}},
      f: [["app","mem","bad","3.9 and 3.14 calculate both"]], note: "diff -r out-39 out-314", m: ["12,000 invoices of last month","3.9 and 3.14 calculate both","1 is different: look why"] },
    { tag: "CONCEPT", n: "One server first", h: "How does it get into production?", 
      p: ["Everything is green, and still nobody switches ten servers at once. First one gets the new version, with a small part of the work. For a day or a week you compare it with the others: errors, response times, memory. The new image has its own name, and the old one stays there. Going back then means: change one line, wait two minutes. Whoever has no way back will hesitate for months, and rightly so.",
          "During this time old and new work next to each other and share data. So look at what one writes and the other reads. With `pickle` the newer Python can write in a protocol that the older does not know; 3.14 writes protocol 5 by default, 3.7 can only read up to 4. JSON has no such trouble. Change nothing else in this week, no new features and no new database. If something goes wrong, there should be only one possible reason."],
      c: ["key","One server, compare, then the others. The old image stays ready."], on: ["roll"], o: {"mem":{"l":"One server first","c":["10 servers","1 with 3.14, compare for a week","then the other 9"],"hl":[2]}},
      f: [["roll","mem","good","1 with 3.14, compare for a week"]], note: "FROM python:3.14-slim", m: ["10 servers","1 with 3.14, compare for a week","then the other 9"] },
    { tag: "PROBLEM", n: "A file from 2008", h: "Can you read Python 2?", 
      p: ["In a corner there is `report.py`, written for Python 2, which ended in 2020. `print \"Total\"` without brackets is the first sign. Others are `xrange`, `raw_input`, `unicode`, `d.has_key(k)`, `d.iteritems()`, `raise ValueError, \"text\"`, `0777` and `10L`. Most of them are a SyntaxError or a NameError today, so you find them at once. The tool `2to3` converted them, but it was removed in 3.13; you still get it with an older Python.",
          "One line is nasty. `except ValueError, e:` meant: catch a ValueError and call it e. In 3.0 to 3.13 it was a SyntaxError. Since 3.14 it is allowed again and means: catch ValueError or whatever `e` is. The file is compiled without a word. Only when an error comes does Python look for the name `e` and stops with a NameError in the middle of the handling. So when you convert such a file, look for commas after `except` first."],
      c: ["warn","`except ValueError, e:` compiles again since 3.14, but means something different."], bad: ["app"], o: {"mem":{"l":"A file from 2008","c":["except ValueError, e:","3.14 reads two types","NameError: 'e' is not defined"],"hl":[2]}},
      f: [["app","mem","bad","3.14 reads two types"]], note: "except ValueError as e:", m: ["except ValueError, e:","3.14 reads two types","NameError: 'e' is not defined"] },
    { tag: "CASE", n: "The quiet differences", h: "Why is the total different?", 
      p: ["After the conversion the report runs, but the numbers are not the same. In Python 2 `7 / 2` was 3, today it is 3.5. Where a whole number was meant, it must be `7 // 2`. `round(2.5)` was 3.0, today it is 2, because in the middle it rounds to the even number. `map`, `filter` and `zip` gave lists, today they give iterators that are empty after one pass. And `sorted([3, None])` worked, today it is a TypeError.",
          "The deepest difference is text. In Python 2 `\"Köln\"` was a sequence of bytes and `u\"Köln\"` was text, and both could be mixed as long as only ASCII occurred. Today `str` is always text, `bytes` always bytes, and nothing is mixed. So when converting, ask for each file and each connection: where do bytes become text, and in which encoding? Do it at the edge of the program. In between there is only `str`. Money, by the way, belongs in `Decimal`, in every version."],
      c: ["key","`/` gives a fraction, `round` goes to the even number, `map` is lazy, bytes and text are separate."], on: ["app"], o: {"mem":{"l":"The quiet differences","c":["7 / 2 in Python 2: 3","the same line today","3.5: use //"],"hl":[2]}},
      f: [["app","mem","good","the same line today"]], note: "total // 2", m: ["7 / 2 in Python 2: 3","the same line today","3.5: use //"] },
    { tag: "RECAP", n: "The way in one picture", h: "In which order?", 
      p: ["The invoice program needed six weeks, next to the daily work. The target was 3.14. The warnings became errors in the tests, a script found `import cgi`. NumPy went to 2.0.2 while Python was still 3.9. Then the pipeline ran on both versions until the new one was green. All invoices of a month were compared. One server changed for a week, then the others. At the end 3.9 was thrown out, and Ruff modernised the code in one commit.",
          "Next year it will be two weeks, because the tests, the pipeline and the comparison are there. That is the real gain: whoever upgrades each year has small steps. If you are asked in an interview how you would do an upgrade, do not begin with tools. Begin with the order and the way back: read what was removed, make warnings visible, packages before Python, both versions in the pipeline, compare results, one server first."],
      c: ["key","Read, warn, packages, both versions, compare, one server, clean up."], on: ["roll"], o: {"mem":{"l":"The way in one picture","c":["6 weeks for the first time","every year again","2 weeks, small steps"],"hl":[2]}},
      f: [["roll","mem","good","every year again"]], note: "requires-python = \">=3.14\"", m: ["6 weeks for the first time","every year again","2 weeks, small steps"],
      table: [["Step","What you do","How you see that it is done"],["read","Porting sections of all versions in between","list of what concerns you"],["warnings","-W error::DeprecationWarning, scan the imports","tests green, scan empty"],["packages","update on the old Python","uv finds a solution for 3.14"],["both versions","pipeline with 3.9 and 3.14","3.14 is required and green"],["compare","real data through both","no difference without a reason"],["roll out","one server, a week, old image ready","errors, times and memory are the same"],["clean up","requires-python up, ruff UP, compat.py away","one commit, nothing by hand in it"]] },
  ],
  code: { title: 'PYTHON', name: "scan.py", src: `import ast
import sys
import types
import warnings

GONE = {"imp": "3.12", "distutils": "3.12", "cgi": "3.13", "crypt": "3.13", "imghdr": "3.13",
        "telnetlib": "3.13", "pipes": "3.13", "lib2to3": "3.13", "sre_parse": "3.15"}

def scan(source, target):
    """Lines with modules that no longer exist in the target version."""
    for node in ast.walk(ast.parse(source)):
        if isinstance(node, ast.Import):
            names = [a.name for a in node.names]
        elif isinstance(node, ast.ImportFrom) and not node.level:
            names = [node.module]
        else:
            continue
        for name in names:
            since = GONE.get(name.split(".")[0])
            if since and tuple(map(int, since.split("."))) <= target:
                yield node.lineno, name, since

source = """
import json, cgi
from distutils.version import LooseVersion

def complaint(path):
    import imghdr
    return imghdr.what(path)
"""
for target in ((3, 12), (3, 14)):
    print(target, sorted(scan(source, target)))

# Why nobody saw the warnings: outside of __main__ they are ignored
billing = types.ModuleType("billing")
exec("import warnings\\ndef total():\\n    warnings.warn('old way', DeprecationWarning)", vars(billing))

def seen(*extra):
    with warnings.catch_warnings(record=True) as found:
        warnings.resetwarnings()
        warnings.filterwarnings("ignore", category=DeprecationWarning)             # as Python sets it
        warnings.filterwarnings("default", category=DeprecationWarning, module="__main__")
        for action in extra:                                                       # as -W default
            warnings.simplefilter(action, DeprecationWarning)
        billing.total()
        return len(found)

print("shown:", seen(), "| with -W default:", seen("default"))
print("3.9" > "3.14", (3, 9) > (3, 14), sys.version_info >= (3, 14))`, out: `(3, 12) [(3, 'distutils.version', '3.12')]
(3, 14) [(2, 'cgi', '3.13'), (3, 'distutils.version', '3.12'), (6, 'imghdr', '3.13')]
shown: 0 | with -W default: 1
True False True
` },
  codes: [{ title: 'PYTHON', name: "old_report.py", src: `import traceback
from decimal import ROUND_HALF_UP, Decimal

for line in ('print "Total"', "mode = 0777", "size = 10L", 'exec "x = 1"'):
    try:
        compile(line, "report.py", "exec")
    except SyntaxError as e:
        print(f"{line:16}", e.msg)

old = """
def read(text):
    try:
        return int(text)
    except ValueError, e:
        return 0
"""
space = {}
exec(old, space)                                 # no complaint since 3.14
print(space["read"]("12"))
try:
    space["read"]("twelve")
except NameError as e:
    print(e, "| while handling:", type(e.__context__).__name__)

print(7 / 2, 7 // 2, -7 // 2)                    # Python 2: 3 3 -4
print(round(2.5), round(3.5))                    # Python 2: 3.0 4.0
print(Decimal("2.5").quantize(Decimal("1"), ROUND_HALF_UP))
prices = map(int, ["3", "4"])
print(sum(prices), sum(prices))                  # Python 2: 7 7
for action in (lambda: sorted([3, None]), lambda: "Total: " + b"7"):
    try:
        action()
    except TypeError as e:
        print(e)`, out: `print "Total"    Missing parentheses in call to 'print'. Did you mean print(...)?
mode = 0777      leading zeros in decimal integer literals are not permitted; use an 0o prefix for octal integers
size = 10L       invalid decimal literal
exec "x = 1"     Missing parentheses in call to 'exec'. Did you mean exec(...)?
12
name 'e' is not defined | while handling: ValueError
3.5 3 -4
2 4
3
7 0
'<' not supported between instances of 'NoneType' and 'int'
can only concatenate str (not "bytes") to str
` }],
  quiz: [["Your tests on 3.9 show no DeprecationWarning. Is everything ready for 3.14?",["Yes","No: warnings may be hidden, and code that is not tested gives none"],1,"Switch them on with -W error::DeprecationWarning, and search the source for removed modules."],["In which order do you change?",["First Python, then the packages","First the packages on the old Python, then Python","Everything on one evening"],1,"Then you know at every error where it comes from."],["What does `except ValueError, e:` mean on Python 3.14?",["The error is stored in e","SyntaxError","Two types: ValueError and whatever e is"],2,"The commas are allowed since 3.14. If an error comes, looking up e raises a NameError."]],
  cheat: ["Target: the newest version that is about a year old. Read “Porting to Python 3.x” of every version in between.","`python -W error::DeprecationWarning -m pytest`; outside of `__main__` these warnings are hidden by default.","`uv pip compile requirements.in --python-version 3.14 --only-binary :all:`: which package has no file?","Packages first, on the old Python. Then both versions in the pipeline.","Differences in one `compat.py`; `sys.version_info >= (3, 11)`, never compare text.","`ruff check --select UP --fix` after raising `requires-python`, in a commit of its own.","Compare real results, one server first, keep the old image.","Python 2: `print \"x\"`, `7 / 2 == 3`, `round(2.5) == 3.0`, lists from `map`, `except X, e:`."],
}),
/* == end upgrading-python == */
};
