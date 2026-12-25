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
};
