export default {
/* == json-deep == */
'json-deep': [
  ["m", "Which of these types does `json.dumps` write without help?", ["`set`","`datetime`","`tuple`","`Decimal`"], 2, "A tuple becomes an array. When reading it comes back as a list."],
  ["m", "What becomes of the key `1` in a dictionary?", ["The text \"1\", without any warning","It stays a number","A TypeError","It is left out"], 0, "Keys of a JSON object are always strings. After loading, `d[1]` is a KeyError."],
  ["m", "What should stand at the end of a `default` function?", ["`return None`","`return str(x)`","`pass`","`raise TypeError(...)`"], 3, "Otherwise unknown objects quietly become `null`, and nobody notices."],
  ["m", "Why is `default=str` risky for data?", ["It is slow","It turns every unknown object into some text, also into `<Order object at 0x…>`","It fails with dates","It changes the keys"], 1, "For logs it may be good enough. For data the mistake stays hidden."],
  ["m", "Who should turn the string \"2026-05-01\" back into a date?", ["JSON does it by itself","A rule that recognises everything that looks like a date","The model, which knows the types of its fields","`ensure_ascii`"], 2, "By its look, an article number could also be a date."],
  ["m", "In which order is `object_hook` called for nested objects?", ["From the inside to the outside","From the outside to the inside","Only once for the whole","In alphabetical order"], 0, "When the outer object is ready, the inner ones have already been replaced."],
  ["m", "How do you read prices exactly?", ["With `round`","With `float`","With `sort_keys`","With `json.loads(text, parse_float=Decimal)`"], 3, "The text of the number goes directly to Decimal, without the detour over a float."],
  ["m", "Why does one send IDs above 2⁵³ as text?", ["Python cannot read them","Many programs, for example JavaScript, read numbers as floats and round them","They become shorter","JSON forbids large numbers"], 1, "9007199254740993 becomes …992."],
  ["m", "What does `json.dumps(float(\"nan\"))` do by default?", ["It raises a ValueError","It writes null","It writes NaN, which is not valid JSON","It writes 0"], 2, "`allow_nan=False` makes it a ValueError."],
  ["m", "“Expecting value: line 1 column 1 (char 0)”. What is the most likely cause?", ["The answer was empty, or was not JSON at all, for example an HTML page","A comma is missing at the end","The file is too large","A key is duplicated"], 0, "Look at the status and the first characters of the answer."],
  ["m", "What do you do with `sort_keys=True` and fixed `separators`?", ["Save memory","Read faster","Hide errors","Get the same text for the same content, for hashes, signatures or comparisons"], 3, "Otherwise the order of insertion decides."],
  ["m", "What is JSON Lines?", ["JSON with line numbers","One complete JSON value per line, without a surrounding array","JSON with `indent=0`","An array with a line break after each comma"], 1, "So one can read, append and split it line by line."],
  ["m", "Why must you not use `indent` with JSON Lines?", ["It is slow","It is not allowed in Python","A line break within an object destroys the rule of one object per line","It changes the order"], 2, "Line breaks within texts are no problem; they are written as \\n."],
  ["m", "What does `JSONDecoder().raw_decode(text, pos)` return?", ["The value and the position where it ends","Only the value","The rest of the text","A list of all values"], 0, "With it you read several values that follow each other without a border."],
  ["m", "What does “Extra data” mean?", ["The file is too large","A key is missing","There are unknown fields","After a complete value there is more text"], 3, "For example two objects one after the other, because somebody appended."],
  ["m", "`json.loads` gets 100,000 opening brackets. What happens?", ["A JSONDecodeError","A RecursionError, which `except ValueError` does not catch","An empty list","Nothing, it waits"], 1, "So catch both for data from outside."],
  ["m", "Why do you call `json.dumps` first and open the file afterwards?", ["It is faster","Because of the encoding","An unknown type then raises its error before the old file has been emptied","`json.dump` is deprecated"], 2, "And with a temporary file and `os.replace`, a crash cannot leave half a file either."],
  ["m", "What is the difference between `orjson.dumps` and `json.dumps`?", ["It returns bytes, and knows datetime, UUID and dataclasses","It returns a dictionary","It cannot write lists","It runs only on Linux"], 0, "And whole numbers beyond 64 bits are an error there."],
  ["m", "Is `json.loads` safe with text from strangers?", ["No, it can run code","Yes, completely","Only with `strict=True`","It runs no code, but size, depth and shape must be checked"], 3, "Valid JSON is not yet valid data."],
  ["m", "Which text for a moment in time is the best choice?", ["\"05/01/2026 10:00\"","\"2026-05-01T10:00:00+00:00\"","\"2026-05-01 10:00\"","\"Friday, 10 o’clock\""], 1, "ISO 8601 with an offset. Without the offset the receiver has to guess."],
  ["o", `import json
d = {1: "a", "1": "b", None: "c"}
print(json.dumps(d), json.loads(json.dumps(d)))`, ["{\"1\": \"a\", \"1\": \"b\", \"null\": \"c\"} {1: 'a', '1': 'b', None: 'c'}","{\"1\": \"b\", \"null\": \"c\"} {'1': 'b', 'null': 'c'}","{\"1\": \"a\", \"1\": \"b\", \"null\": \"c\"} {'1': 'b', 'null': 'c'}","{1: \"a\", \"1\": \"b\", null: \"c\"} {'1': 'b', 'null': 'c'}"], 2, "Two different keys become the same text. When reading, the last one wins."],
  ["o", `import json
print(json.dumps((1, None, True)), json.loads("[1, null, true]") == (1, None, True))`, ["[1, null, true] False","[1, null, true] True","(1, null, true) False","[1, None, True] False"], 0, "A list is never equal to a tuple."],
  ["o", `import json
print(json.dumps({"b": 1, "a": [1, 2]}, sort_keys=True, separators=(",", ":")))`, ["{\"b\":1,\"a\":[1,2]}","{\"a\": [1, 2], \"b\": 1}","{\"a\":[2,1],\"b\":1}","{\"a\":[1,2],\"b\":1}"], 3, "Only keys are sorted, not lists."],
  ["o", `import json
from decimal import Decimal
a = sum(json.loads("[1.1, 2.2]"))
b = sum(json.loads("[1.1, 2.2]", parse_float=Decimal))
print(a == 3.3, b == Decimal("3.3"), type(json.loads("3", parse_float=Decimal)).__name__)`, ["True True int","False True int","False True Decimal","False False int"], 1, "`parse_float` is only for numbers with a point or an exponent. `3` stays an int."],
  ["o", `import json
seen = []
json.dumps([1, {2}, "x", {3}], default=lambda x: seen.append(x) or list(x))
print(seen)`, ["[1, {2}, 'x', {3}]","[{2}]","[{2}, {3}]","[]"], 2, "`default` is only called for what JSON does not know."],
  ["o", `import json
order = []
json.loads('{"a": {"b": {"c": 1}}}', object_hook=lambda d: order.extend(d) or d)
print(order)`, ["['c', 'b', 'a']","['a', 'b', 'c']","['a']","['c']"], 0, "The innermost object is ready first."],
  ["o", `import json
for text in ('{"a": 1,}', "{'a': 1}", '"a"', "1 2"):
    try:
        print(json.loads(text), end=" ")
    except json.JSONDecodeError as e:
        print(e.pos, end=" ")`, ["8 1 a 0 ","7 0 a 2 ","a: 1 a 1 a 2 ","7 1 a 2 "], 3, "The comma is at 7, the first wrong quote at 1. A single string is valid JSON. After the 1 comes more."],
  ["o", `import json
print(json.dumps("ü"), len(json.dumps("ü")), len(json.dumps("ü", ensure_ascii=False)))`, ["\"ü\" 3 3","\"\\u00fc\" 8 3","\"\\u00fc\" 6 1","\"ü\" 8 3"], 1, "Six characters for the escape, plus two quotes."],
  ["o", `import json
from collections import namedtuple
from enum import IntEnum
P = namedtuple("P", "x y")
L = IntEnum("L", "LOW HIGH")
print(json.dumps({"p": P(1, 2), "l": L.HIGH}))`, ["{\"p\": {\"x\": 1, \"y\": 2}, \"l\": 2}","{\"p\": [1, 2], \"l\": \"HIGH\"}","{\"p\": [1, 2], \"l\": 2}","{\"p\": \"P(x=1, y=2)\", \"l\": 2}"], 2, "Subclasses of known types are written like the type itself. The names get lost."],
  ["o", `import json
d = json.JSONDecoder()
v, end = d.raw_decode('[1, 2] {"a": 3}')
print(v, end)`, ["[1, 2] 6","[1, 2] 7","[1, 2] {'a': 3}","[1, 2] 15"], 0, "It ends right behind the bracket. You must skip the blank yourself."],
  ["o", `import json
try:
    json.loads('{"id": 1')
except ValueError as e:
    print(type(e).__name__, isinstance(e, json.JSONDecodeError), json.loads("[" + "]"))`, ["ValueError False []","EOFError True []","JSONDecodeError False []","JSONDecodeError True []"], 3, "JSONDecodeError is a subclass of ValueError."],
  ["o", `import json
rows = '{"n": 1}\\n\\n{"n": 2}\\n'
print(sum(json.loads(x)["n"] for x in rows.splitlines() if x), json.dumps("a\\nb"))`, ["3 \"a b\"","3 \"a\\nb\"","2 \"a\\nb\"","3 \"ab\""], 1, "A line break in a text is written as two characters. So each object stays on its own line."],
  ["t", "Which changes happen to Python data on the way through JSON and back?", "Keys that are int, float, bool or None become strings, silently, and two different keys can thereby become the same. Tuples and namedtuples become lists, the latter lose their names. An IntEnum becomes a number, a StrEnum a string. Floats survive exactly between Pythons, but other languages may read whole numbers above 2⁵³ as rounded floats. Types such as set, Decimal, datetime, bytes, UUID and my own classes raise a TypeError. So I test there and back with real data, not only with a simple dictionary."],
  ["t", "How do you serialize your own types, and why does the function end with `raise TypeError`?", "I hand a function to json.dumps as `default`. It is called for each object JSON does not know, and returns something simpler, which is processed further: isoformat for dates, str for Decimal and UUID, a sorted list for sets, asdict for dataclasses. singledispatch lets other modules register their types. If the function simply ended, it would return None, and the unknown object would become null in the data without anybody noticing. With raise I get the usual error, at the place where it arises."],
  ["t", "How do you read JSON back into typed objects?", "JSON contains no information about my types, so the receiver has to know them. I do it in the model: a class method that converts each field, or a library such as Pydantic, which also checks and names the wrong field. For general storage I can write a mark along with it, for example an object with the key $date, and turn it back in object_hook, which is called for each object from inside to outside. I never decide by how a string looks, since an article number may look like a date."],
  ["t", "How do you transfer amounts of money and long IDs, and why?", "Many languages read each JSON number as a binary float. 19.90 cannot be represented exactly in it, so sums drift, and whole numbers above 2⁵³ are rounded, so an ID may point to somebody else. I send money as a string or in whole cents, together with the currency, and IDs as strings. When reading numbers with a point in Python I use parse_float=Decimal. What matters is that the rule stands in the description of the API, so that both sides do the same."],
  ["t", "A service returns “Expecting value: line 1 column 1 (char 0)”. How do you proceed?", "The parser found nothing usable at the very first character. Most often the body is empty, for example with status 204, or it is an HTML page from a proxy or an error page. So I look at the status code first, then at the content type and the first hundred characters of the body. Other causes are a byte order mark at the start or a file that was opened and emptied but not written. In the code I check the status before parsing, and log the beginning of the answer with the error, without secret data."],
  ["t", "How do you process a JSON file of 50 GB?", "Not with json.load, because it reads all the text and builds all objects, several times the size of the file. If I can influence the format, I take JSON Lines: one object per line, read line by line with constant memory. It can be split among workers, appended to, compressed, and a broken line can be reported and skipped. If it is one large array, I use a streaming parser such as ijson, and convert the file once into lines or Parquet. If the data is asked often, it belongs in a database."],
  ["t", "What must you watch with JSON from strangers?", "It runs no code, but it can cost resources: I limit the size of the body before reading, and catch RecursionError for deep nesting, since it is not a ValueError. Whole numbers with thousands of digits are refused by Python itself. Duplicate keys are read differently by different programs, so for security decisions I refuse them with object_pairs_hook. Then I check the shape: types, required fields, lengths, with a model or a JSON Schema. Mistakes of the sender become a 400 with the name of the field, not a 500."],
  ["t", "How do you save the state of a program as JSON without ever losing it?", "I first create the whole text with dumps, so that an unknown type raises its error before a file is touched. Then I write it in UTF-8 to a temporary file in the same folder, if it is important with flush and fsync, and exchange it with os.replace, which is atomic. So there is always the complete old or the complete new version. It contains a version number, so that later programs can convert old files. If several processes write or the file gets large, I change to SQLite."],
  ["t", "When would you use orjson or msgspec instead of the json module?", "When a profiler shows that a noticeable part of the time goes into JSON, for example with large answers and many requests. orjson is several times faster by its own measurements, writes datetime, UUID and dataclasses directly, and returns bytes; I would check the differences, such as the limit of 64 bits for whole numbers. msgspec decodes directly into described classes and checks them in the same step. Before that I would look at whether fewer fields, pages or compression solve the problem, since they save network time too."],
  ["t", "Which parameters of `json.dumps` do you use, and for what?", "For files that people read, indent=2 and ensure_ascii=False, with the file in UTF-8. For the wire, separators without blanks. For hashes, signatures and comparisons additionally sort_keys=True, so that the same content always gives the same text; for signatures between different languages I would use a defined canonical form, as numbers are written differently. allow_nan=False for everything that goes to other programs, because NaN is no JSON. And default for my types. I leave skipkeys alone, as it loses data silently."],
  ["c", "There and back without losses", "Write `pack(x)` → JSON text and `unpack(text)` → object, so that `unpack(pack(x)) == x` with exactly the same types for any nesting of: None, bool, int, float, str, list, tuple, set, dict (keys: any of these hashable values), `date`, `Decimal`. The text must be valid, strict JSON (no NaN needed). A user’s dictionary such as `{\"$set\": [1]}` must survive as well. Unknown types raise TypeError.", `import json

def pack(x):
    return json.dumps(x, default=str)

def unpack(text):
    return json.loads(text)`, `from datetime import date, datetime
from decimal import Decimal
import json
def same(a, b):
    if type(a) is not type(b) or a != b:
        return False
    if isinstance(a, (list, tuple)):
        return all(map(same, a, b))
    if isinstance(a, dict):
        return all(same(x, y) and same(a[x], b[y]) for x, y in zip(a, b))
    return True
for x in [None, True, 1, 1.0, "a", [1, (2, 3)], (), {1, 2}, set(), {1: "a", "1": "b", None: 2}, {(1, 2): {3}}, date(2026, 5, 1),
          [Decimal("1.10"), {"when": date(2020, 1, 1)}], {"$set": [1]}, {"$tuple": 1, "a": 2}, {"$date": "2026-05-01"}, {}, {"a": {"b": ({},)}}, {"x": {("a",): Decimal("0")}}]:
    text = pack(x)
    assert isinstance(text, str) and json.loads(text) == json.loads(text), x
    assert same(unpack(text), x), (x, text, unpack(text))
assert str(unpack(pack(Decimal("1.10")))) == "1.10"
for bad in (object(), [b"x"], {"a": 1j}):
    try:
        pack(bad)
    except TypeError:
        pass
    else:
        raise AssertionError(bad)`, `import json
from datetime import date
from decimal import Decimal

def pack(x):
    def go(x):
        kind = type(x)
        if x is None or kind in (bool, int, float, str):
            return x
        if kind is list:
            return [go(v) for v in x]
        if kind in (tuple, set):
            return {"$" + kind.__name__: [go(v) for v in x]}
        if kind is date:
            return {"$date": x.isoformat()}
        if kind is Decimal:
            return {"$decimal": str(x)}
        if kind is dict:                                 # as pairs, if a key could be misunderstood
            if all(type(k) is str and not k.startswith("$") for k in x):
                return {k: go(v) for k, v in x.items()}
            return {"$dict": [[go(k), go(v)] for k, v in x.items()]}
        raise TypeError(f"cannot pack {kind.__name__}")
    return json.dumps(go(x), allow_nan=False)

BACK = {"$tuple": tuple, "$set": set, "$date": date.fromisoformat, "$decimal": Decimal, "$dict": lambda p: {k: v for k, v in p}}

def unpack(text):
    def hook(d):
        if len(d) == 1:
            (key, value), = d.items()
            if key in BACK:
                return BACK[key](value)
        return d
    return json.loads(text, object_hook=hook)`],
  ["c", "Values from a stream", "Write a class `Feed` for JSON values that arrive in pieces, separated by line breaks. `feed(chunk)` takes a piece of `bytes` (borders anywhere, also in the middle of a character) and returns the list of all values that are complete now. Skip empty lines. A broken line raises nothing, but is counted in `errors`; values after it are not lost. A line longer than `limit` bytes (default 1,000,000) counts as one error; its rest is skipped, and the memory must not grow beyond the limit. `close()` returns the last value if it had no line break.", `import json

class Feed:
    def __init__(self, limit=1_000_000):
        self.errors = 0

    def feed(self, chunk):
        return [json.loads(line) for line in chunk.decode().splitlines()]

    def close(self):
        return []`, `f = Feed()
assert f.feed(b'{"a": 1}\\n{"b"') == [{"a": 1}]
assert f.feed(b': 2}') == [] and f.feed(b'\\n\\n3\\n') == [{"b": 2}, 3]
data = '{"town": "Köln"}\\n"x"'.encode()
f, got = Feed(), []
for i in range(len(data)):
    got += f.feed(data[i:i + 1])
assert got == [{"town": "Köln"}] and f.close() == ["x"] and f.close() == [] and f.errors == 0
f = Feed()
assert f.feed(b'1\\n{oops}\\n2\\n\\xff\\xff\\n3\\n') == [1, 2, 3] and f.errors == 2
f = Feed(limit=10)
assert f.feed(b'"aaaa') == [] and f.feed(b'aaaaaaaaaaaaaaa') == []
for _ in range(1000):
    f.feed(b"a" * 1000)
assert sum(len(v) for v in vars(f).values() if isinstance(v, (bytes, bytearray, str, list))) <= 1100, "memory grows"
assert f.feed(b'a"\\n7\\n') == [7] and f.errors == 1
assert f.feed(b'"' + b"b" * 50 + b'"\\n8\\n') == [8] and f.errors == 2
f = Feed()
assert f.feed(b'{"a": ') == [] and f.close() == [] and f.errors == 1
assert Feed().feed('"a\\u2028b"\\n'.encode()) == ["a\\u2028b"], "only \\\\n is a border"`, `import json

class Feed:
    def __init__(self, limit=1_000_000):
        self.limit, self.errors = limit, 0
        self.rest, self.skipping = b"", False

    def _value(self, line):
        if not line.strip():
            return []
        try:
            return [json.loads(line)]
        except (ValueError, RecursionError):
            self.errors += 1
            return []

    def feed(self, chunk):
        out = []
        *lines, last = chunk.split(b"\\n")
        for line in lines:
            line, self.rest = self.rest + line, b""
            if self.skipping:                            # the end of a line that was too long
                self.skipping = False
            elif len(line) > self.limit:
                self.errors += 1
            else:
                out += self._value(line)
        if not self.skipping:
            self.rest += last
            if len(self.rest) > self.limit:
                self.errors += 1
                self.rest, self.skipping = b"", True
        return out

    def close(self):
        line, self.rest, self.skipping = self.rest, b"", False
        return self._value(line)`],
  ["c", "What has changed?", "Write `changes(old, new)` for two values as they come from `json.loads`. Return a list of `(path, old, new)`, sorted by path. A path is a text such as `user.tags[1]`; the root is `\"\"`. A missing side is the constant `MISSING`. Compare dictionaries by key, lists by index. If the kind differs (also `1` and `True`, but not `1` and `1.0`), it is one change of the whole value.", `MISSING = "missing"

def changes(old, new):
    return [] if old == new else [("", old, new)]`, `assert changes({"a": 1}, {"a": 1}) == []
assert changes(1, 2) == [("", 1, 2)]
assert changes({"a": 1, "b": 2}, {"b": 3, "c": 4}) == [("a", 1, MISSING), ("b", 2, 3), ("c", MISSING, 4)]
old = {"user": {"tags": ["x", "y"], "age": 5}}
new = {"user": {"tags": ["x", "z", "w"], "age": 5}}
assert changes(old, new) == [("user.tags[1]", "y", "z"), ("user.tags[2]", MISSING, "w")]
assert changes([1], {"0": 1}) == [("", [1], {"0": 1})]
assert changes([1], [True]) == [("[0]", 1, True)] and changes([1], [1.0]) == []
assert changes({"a": None}, {}) == [("a", None, MISSING)], "null is not missing"
assert changes({"a": 0}, {"a": False}) == [("a", 0, False)]
assert changes([[1, 2], [3]], [[1, 5], [3]]) == [("[0][1]", 2, 5)]
assert MISSING != "missing" and MISSING is not None, "a value of its own"
assert changes({"a": "missing"}, {}) == [("a", "missing", MISSING)]`, `class _Missing:
    def __repr__(self):
        return "MISSING"

MISSING = _Missing()

def kind(x):
    return float if type(x) is int else type(x)

def changes(old, new):
    out = []

    def go(path, a, b):
        if a is MISSING or b is MISSING or kind(a) is not kind(b):
            out.append((path, a, b))
        elif isinstance(a, dict):
            for k in a.keys() | b.keys():
                go(f"{path}.{k}" if path else k, a.get(k, MISSING), b.get(k, MISSING))
        elif isinstance(a, list):
            for i in range(max(len(a), len(b))):
                go(f"{path}[{i}]", a[i] if i < len(a) else MISSING, b[i] if i < len(b) else MISSING)
        elif a != b:
            out.append((path, a, b))

    go("", old, new)
    return sorted(out, key=lambda c: c[0])`],
],
/* == end json-deep == */
/* == csv-excel == */
'csv-excel': [
  ["m", "Why is `line.split(\",\")` wrong for CSV?", ["It is too slow","It does not work with umlauts","A comma, a quote or a line break may stand inside a value","It returns a tuple"], 2, "The rules for quotes are needed, and the csv module knows them."],
  ["m", "How is the value `say \"hi\"` written in a CSV file?", ["`\"say \"\"hi\"\"\"`","`\"say \\\"hi\\\"\"`","`'say \"hi\"'`","`say \"hi\"`"], 0, "Quotes around it, and each quote within is doubled."],
  ["m", "Why do you open CSV files with `newline=\"\"`?", ["So that empty lines are skipped","For the encoding","It is faster","So that the csv module treats line ends itself, and Windows does not double them"], 3, "Otherwise there is an empty row after each row on Windows."],
  ["m", "A row has fewer values than the header. What does `DictReader` do?", ["It raises an error","It fills the missing ones with `None`","It skips the row","It leaves the keys out"], 1, "With `restval` you can choose another value. No error means that you must check."],
  ["m", "Under which key does `DictReader` put values that are too many?", ["\"extra\"","The last name","`None`","They are lost"], 2, "There they lie as a list. `restkey` changes the key."],
  ["m", "Which type has a value that `csv.reader` returns?", ["`str`","It depends on the content","`int` for numbers","`bytes`"], 0, "You do the conversion, column by column."],
  ["m", "What happens to a German postcode such as 01067 if you convert it to `int`?", ["Nothing","An error","It becomes octal","The zero at the front is lost"], 3, "It is not an amount but a name made of digits. So it stays text."],
  ["m", "The output shows `id`, but `row[\"id\"]` is a KeyError. What do you check first?", ["The version of Python","`repr` of the name: it may be `'\\ufeffid'`","The number of rows","The separator of numbers"], 1, "The byte order mark of Excel. `utf-8-sig` removes it."],
  ["m", "A text shows `MÃ¼ller`. What happened?", ["It was written as cp1252 and read as UTF-8","The file is damaged","It was written as UTF-8 and read as cp1252","The font is missing"], 2, "The two bytes of ü were read as two letters."],
  ["m", "What is wrong with `errors=\"ignore\"` when reading?", ["Letters disappear silently, for example from names","It is slow","It raises an error","It only works with files"], 0, "Better find out the real encoding."],
  ["m", "Why do CSV files from German Excel contain semicolons?", ["Because of the umlauts","Because of the header","By mistake","The comma is the decimal sign there"], 3, "So `delimiter=\";\"`, and translate numbers such as 3,50."],
  ["m", "When is `csv.Sniffer` a good choice?", ["For a nightly import without supervision","In a tool where a person sees and confirms the result","For very small files","Always"], 1, "It guesses from a sample, and guesses can be wrong."],
  ["m", "What is formula injection?", ["A wrong formula in the code","SQL in a CSV file","A text such as `=HYPERLINK(…)` from a stranger becomes a formula when an exported file is opened in Excel","A calculation error in Excel"], 2, "Values beginning with = + - @ get a ' in front on export."],
  ["m", "Do quotes around the value protect against formula injection?", ["No, Excel removes them before it looks at the value","Yes, always","Only with semicolons","Only in xlsx files"], 0, "They belong to the CSV rules, not to the content."],
  ["m", "What is an `.xlsx` file?", ["Text with tabulators","A binary format from 1997","A database","A zip archive with XML files"], 3, "That is why it begins with the letters PK."],
  ["m", "What does `load_workbook(path, data_only=True)` return for a formula?", ["The formula as text","The result that Excel stored last, or None","It calculates the result","An error"], 1, "openpyxl does not calculate anything."],
  ["m", "How do you read a very large xlsx with little memory?", ["With `csv.reader`","With `data_only=True`","With `read_only=True` and `iter_rows`","It is not possible"], 2, "Then rows are read one after the other. Close the workbook at the end."],
  ["m", "How do you send an export with a million rows from a web application?", ["As a stream: a generator writes and sends row after row","Build a list, then `join`","As an xlsx in memory","In many small files"], 0, "The memory stays small, and the first bytes arrive at once."],
  ["m", "“field larger than field limit (131072)”. What is the most likely cause?", ["Too many rows","A wrong encoding","Too many columns","A quote was opened and never closed, so the rest of the file counts as one value"], 3, "Look at the row before you raise the limit."],
  ["m", "Which format do you choose for analyses with hundreds of millions of rows between your own programs?", ["xlsx","Parquet","CSV","JSON with indent"], 1, "By column, compressed, with types, and only the needed columns are read."],
  ["o", `import csv
print(next(csv.reader(['1,"a,b","c ""d"""'])))`, ["['1', '\"a,b\"', '\"c \"\"d\"\"\"']","['1', 'a', 'b', 'c \"d\"']","['1', 'a,b', 'c \"d\"']","[1, 'a,b', 'c \"d\"']"], 2, "Three values, the quotes are gone, and the 1 is text."],
  ["o", `import csv
rows = list(csv.DictReader(["a,b", "1", "1,2,3", ""]))
print(len(rows), rows[0]["b"], rows[1][None])`, ["2 None ['3']","3 None ['3']","2  3","2 None 3"], 0, "The empty line is skipped. Too few gives None, too many a list under the key None."],
  ["o", `import csv, io
f = io.StringIO()
csv.writer(f).writerow([1, None, "", "a,b", 1.5, True])
print(repr(f.getvalue()))`, ["'1,None,,\"a,b\",1.5,True\\n'","'1,,\"\",\"a,b\",1.5,True\\r\\n'","'\"1\",\"\",\"\",\"a,b\",\"1.5\",\"True\"\\r\\n'","'1,,,\"a,b\",1.5,True\\r\\n'"], 3, "None and the empty text look the same afterwards. The line end is \\r\\n."],
  ["o", `import csv
r = csv.reader(['x,"1', '2"', "y,3"])
print([(r.line_num, row[0]) for row in r])`, ["[(1, 'x'), (2, 'y')]","[(2, 'x'), (3, 'y')]","[(1, 'x'), (3, 'y')]","[(0, 'x'), (1, 'y')]"], 1, "The first row goes over two lines of the file. `line_num` counts lines, not rows."],
  ["o", `data = "id,town".encode("utf-8-sig")
a, b = data.decode("utf-8").split(",")[0], data.decode("utf-8-sig").split(",")[0]
print(a == "id", len(a), b == "id", len(data))`, ["True 2 True 7","False 5 True 10","False 3 True 10","False 3 False 8"], 2, "The mark is one character, but three bytes in UTF-8."],
  ["o", `print("Köln".encode("utf-8").decode("cp1252"), len("Köln".encode()))`, ["KÃ¶ln 5","Köln 4","K?ln 4","KÃ¶ln 4"], 0, "The ö takes two bytes, and cp1252 makes two letters of them."],
  ["o", `row = {"active": "False", "n": "2"}
print(bool(row["active"]), row["n"] * 3, row["n"] < "10")`, ["False 6 True","True 222 True","False 222 False","True 222 False"], 3, "All is text: not empty is true, `*` repeats, and \"2\" stands after \"1\" when comparing."],
  ["o", `import csv, io
f = io.StringIO()
w = csv.DictWriter(f, ["b", "a"], extrasaction="ignore", lineterminator="|")
w.writeheader()
w.writerow({"a": 1, "c": 3})
print(f.getvalue())`, ["b,a|1,,3|","b,a|,1|","a,b|1,|","b,a|None,1|"], 1, "The order of fieldnames counts. b is missing and stays empty, c is ignored."],
  ["o", `def safe(v):
    return "'" + v if isinstance(v, str) and v[:1] in "=+-@" else v
print([safe(v) for v in ("=1+1", -5, "-5", "")])`, ["[\"'=1+1\", -5, \"'-5\", '']","[\"'=1+1\", \"'-5\", \"'-5\", '']","[\"'=1+1\", -5, \"'-5\", \"'\"]","['=1+1', -5, '-5', '']"], 2, "Watch the empty text: `\"\" in \"=+-@\"` is true. So better use `startswith` with a tuple."],
  ["o", `s = "1.234,50"
print(s.replace(".", "").replace(",", "."), s.replace(",", ".").replace(".", ""))`, ["1234.50 123450","1234.50 1234.50","1.234.50 123450","1,234.50 123450"], 0, "The order counts: first remove the points, then turn the comma into one."],
  ["o", `import csv
print(list(csv.reader(["a, b", 'c, "d,e"'])))`, ["[['a', 'b'], ['c', 'd,e']]","[['a', ' b'], ['c', 'd,e']]","[['a, b'], ['c', '\"d,e\"']]","[['a', ' b'], ['c', ' \"d', 'e\"']]"], 3, "After the comma comes a blank, so the quote is not at the start and does not count. `skipinitialspace=True` helps."],
  ["o", `import csv
rows = csv.reader(["n", "3", "10", "2"])
head = next(rows)
print(sorted(r[0] for r in rows), list(rows))`, ["['2', '3', '10'] []","['10', '2', '3'] []","['10', '2', '3'] ['3', '10', '2']","[2, 3, 10] []"], 1, "Sorted as text. And the reader is used up afterwards, like every iterator."],
  ["t", "Which rules does CSV have, and which things are not regulated?", "One row per record, values separated by a separator, values with a separator, a quote or a line break in double quotes, a quote within doubled; RFC 4180 describes this with a comma and \\r\\n. Not regulated in practice are the separator, the encoding, whether there is a header, how missing values differ from empty ones, the form of numbers and dates. There are no types at all. The file does not say which rules it follows. So I write the agreement down, and test with a file that contains all the difficult cases."],
  ["t", "How do you find out why a CSV shows strange characters, and how do you fix it?", "If there are two strange letters instead of an umlaut, the file is UTF-8 and was read as cp1252, so I open it with encoding utf-8. If there is a UnicodeDecodeError, it is probably cp1252 and was read as UTF-8. If the first column has an invisible character in front, it is the byte order mark, and utf-8-sig helps. I look at the first bytes to decide. I never use errors=ignore, because letters of names disappear. If the text was already saved wrongly, one can often reverse it by encoding with cp1252 and decoding as UTF-8."],
  ["t", "How do you design an import that deals well with bad rows?", "First I check the header and stop at once if a needed column is missing. Then I convert every row column by column and collect the errors with the line of the file, the name of the column, and a reason in plain language, instead of ending at the first one. Whether good rows are imported although there are bad ones is a decision of the department; I make it configurable. The import runs in a transaction with an upsert by the customer number, so that repeating it is harmless. At the end there is a report and a file with the refused rows."],
  ["t", "Explain formula injection and the defence against it.", "A stranger enters a text that begins with an equals sign, for example as a name. In an exported CSV, Excel takes it for a formula, which may contain links or send the content of other cells to a foreign server when somebody clicks. Plus, minus, at sign, tabulator and carriage return at the start are dangerous too. On export for people I put a single quote before such texts, but only for text, so that real negative numbers stay numbers. In xlsx files I write the cell expressly as text. Quotes of the CSV do not protect."],
  ["t", "What does Excel do to data in CSV files, and what can you do?", "When opened by double click it guesses a type for each cell. Zeros at the front disappear, long numbers are rounded to 15 digits and shown with an exponent, things like 3-4 become dates. If the file is saved, the damage is permanent. Quotes in the file do not prevent it. For such data I deliver a real xlsx with cells marked as text, or explain the import with chosen column types. When files come back, I compare IDs with the database and refuse unknown or shortened ones with a clear message."],
  ["t", "What do you know about openpyxl: strengths, limits, large files?", "It reads and writes xlsx with types, several sheets, formats, formulas, widths. It does not calculate: a formula can be read as text or, with data_only, as the last result stored by Excel; in files that openpyxl wrote itself this is None. A text beginning with = becomes a formula automatically, so I set the type for foreign data. By default the entire workbook lies in memory, so for large files I use read_only with iter_rows or write_only with append. It cannot read the old xls format. A sheet has at most 1,048,576 rows."],
  ["t", "How do you export a million rows from a web application?", "I read the rows from the database with a server-side cursor or in blocks, not all at once. A generator writes each row through csv.writer into a small StringIO, yields its content and empties it. The framework sends these pieces as a streaming response, with a Content-Disposition for the file name. The memory stays constant, and the download starts at once. Texts from users are protected against formulas. If it takes minutes, I prefer a background job that puts the file into an object storage and sends a link, because connections break and proxies have time limits."],
  ["t", "Compare CSV, xlsx, JSON Lines and Parquet.", "CSV is readable everywhere and simple, but has no types and unclear rules. xlsx is for people: types, sheets, formats; it is slow, limited in rows, and Excel changes data. JSON Lines keeps numbers, truth values, null and nesting, can be read line by line, but repeats all names and is large without compression. Parquet stores by column with types and compression and reads only the needed columns, which makes it best for analysis; it is binary, not for people, and not made for changing single rows. I choose according to who opens the file."],
  ["t", "How do you load a CSV of 5 GB into PostgreSQL?", "With COPY, which reads CSV on the server or from the client’s stream, instead of millions of single INSERTs. I load into a staging table whose columns are all text, so that no bad value stops the load. Then I check and convert with SQL, write the errors with their line into a table, and move the good rows into the real table with INSERT … SELECT … ON CONFLICT. All in one transaction or in repeatable steps. Creating large indexes only after loading is quicker. From Python I use the copy method of the driver, and hand over the file in blocks."],
  ["t", "What do you check when somebody uploads a CSV on your website?", "First the size, before I read it, and the number of rows and columns while reading. The ending says nothing: if the content begins with PK it is a zip, so probably an xlsx, and I say so kindly. Then the encoding, UTF-8 with or without a mark, otherwise a clear message. Separator and header must fit the template that I offer for download. Every value is checked like any other input, lengths included. I never use a name from the file as a path. Errors come back with line and column, and the texts are escaped when displayed."],
  ["c", "An import with a report", "Write `load(text, columns)`: `text` is CSV with a header, `columns` a dictionary name → function (text → value, `ValueError` if wrong). Return `(rows, errors)`: `rows` as dictionaries with exactly these columns, `errors` as `(line, column, message)`. Names in the header count without blanks around them and without upper and lower case. Line = line of the file on which the row **ends**. Rows with wrong length give one error with the column `None` and the message `\"3 values, expected 2\"`. Missing columns: `ValueError` with their names, sorted. Take the separator from the header: the most frequent of `, ; \\t`. A BOM at the start is ignored.", `def load(text, columns):
    head, *lines = text.splitlines()
    names = head.split(",")
    rows = [dict(zip(names, line.split(","))) for line in lines]
    return rows, []`, `from decimal import Decimal
assert load("id,town\\n1,Bonn\\n", {"id": int, "town": str}) == ([{"id": 1, "town": "Bonn"}], [])
assert load('\\ufeff Id ;TOWN;x\\n1;"a;b";z\\n', {"id": int, "town": str}) == ([{"id": 1, "town": "a;b"}], [])
rows, errors = load('id,note\\n1,"two\\nlines"\\nx,ok\\n3\\n4,a,b\\n\\n5,e\\n', {"id": int, "note": str})
assert rows == [{"id": 1, "note": "two\\nlines"}, {"id": 5, "note": "e"}], rows
assert [e[:2] for e in errors] == [(4, "id"), (5, None), (6, None)], errors
assert errors[1][2] == "1 values, expected 2" and errors[2][2] == "3 values, expected 2"
def price(s):
    if not s.isdigit():
        raise ValueError(f"{s!r} is no price")
    return int(s)
assert load("a\\tb\\nx\\ty\\n", {"a": price, "b": price}) == ([], [(2, "a", "'x' is no price"), (2, "b", "'y' is no price")])
try:
    load("id\\n1\\n", {"zip": str, "id": int, "town": str})
except ValueError as e:
    assert str(e).index("town") < str(e).index("zip")
else:
    raise AssertionError("missing columns")
try:
    load("", {"id": int})
except ValueError:
    pass
else:
    raise AssertionError("empty file")`, `import csv
import io

def load(text, columns):
    text = text.removeprefix("\\ufeff")
    head = text.split("\\n", 1)[0]
    delimiter = max(",;\\t", key=head.count)
    reader = csv.reader(io.StringIO(text, newline=""), delimiter=delimiter)
    names = [n.strip().lower() for n in next(reader, [])]
    if missing := sorted(c for c in columns if c not in names):
        raise ValueError(f"missing columns: {', '.join(missing)}")
    rows, errors = [], []
    for values in reader:
        if not values:
            continue
        if len(values) != len(names):
            errors.append((reader.line_num, None, f"{len(values)} values, expected {len(names)}"))
            continue
        raw, out = dict(zip(names, values)), {}
        for name, convert in columns.items():
            try:
                out[name] = convert(raw[name])
            except ValueError as e:
                errors.append((reader.line_num, name, str(e)))
        if len(out) == len(columns):
            rows.append(out)
    return rows, errors`],
  ["c", "A parser of your own", "Write `parse(text, sep=\",\")` without the `csv` module: a list of rows with lists of texts. Rules: a value may stand in `\"…\"` and then contain the separator, line breaks and doubled quotes. A line break is `\\n`, `\\r\\n` or `\\r`; within quotes it stays as it is. The last line break does not create a row; an empty line gives `[\"\"]`. Raise `ValueError` for a quote that is never closed, and for text directly after a closing quote (`\"a\"b`). A quote in the middle of a value without quotes is normal text.", `def parse(text, sep=","):
    return [line.split(sep) for line in text.splitlines()]`, `assert parse("") == []
assert parse("a,b\\n1,2\\n") == [["a", "b"], ["1", "2"]] == parse("a,b\\r\\n1,2") == parse("a,b\\r1,2\\r")
assert parse('7,"x, y","say ""hi"""\\n') == [["7", "x, y", 'say "hi"']]
assert parse('"two\\r\\nlines",b\\n') == [["two\\r\\nlines", "b"]]
assert parse("a,\\n,\\n") == [["a", ""], ["", ""]]
assert parse("a\\n\\nb") == [["a"], [""], ["b"]]
assert parse('""') == [[""]] and parse('"",""') == [["", ""]]
assert parse('5" pipe,x') == [['5" pipe', "x"]]
assert parse('1;"a;b"', sep=";") == [["1", "a;b"]]
for bad in ('"open', 'a,"b\\n', '"a"b', '"a" ,b'):
    try:
        parse(bad)
    except ValueError:
        pass
    else:
        raise AssertionError(bad)
import csv, io, random
rng = random.Random(5)
for _ in range(200):
    rows = [["".join(rng.choice('ab,"\\n\\r ') for _ in range(rng.randrange(5))) for _ in range(rng.randint(2, 4))] for _ in range(rng.randint(1, 4))]
    f = io.StringIO(newline="")
    csv.writer(f).writerows(rows)
    assert parse(f.getvalue()) == rows, f.getvalue()`, `def parse(text, sep=","):
    rows, row, i, n = [], [], 0, len(text)
    while i < n:
        if text[i] == '"':
            parts, i = [], i + 1
            while True:
                j = text.find('"', i)
                if j < 0:
                    raise ValueError("quote never closed")
                parts.append(text[i:j])
                i = j + 1
                if text[i:i + 1] != '"':
                    break
                parts.append('"')
                i += 1
            value = "".join(parts)
            if i < n and text[i] not in (sep, "\\r", "\\n"):
                raise ValueError(f"text after a closing quote at {i}")
        else:
            j = i
            while j < n and text[j] not in (sep, "\\r", "\\n"):
                j += 1
            value, i = text[i:j], j
        row.append(value)
        if i < n and text[i] == sep:
            i += 1
            if i == n:                                   # the text ends behind a separator
                row.append("")
            elif text[i] in "\\r\\n":
                row.append("")
            else:
                continue
        if text[i:i + 2] == "\\r\\n":
            i += 2
        elif i < n:
            i += 1
        rows.append(row)
        row = []
    return rows`],
  ["c", "Export as a stream", "Write a generator `export(rows, fields, chunk=1000)`: `rows` is an iterable of dictionaries, `fields` a dictionary key → heading. Yield `bytes` (UTF-8 with a BOM only at the very start) that together form a CSV with a header and `\\r\\n`. Each piece contains at most `chunk` rows; rows are fetched only when needed. The first piece contains only the header. Missing keys and `None` are empty. Text that begins with `=`, `+`, `-`, `@`, tabulator or `\\r` gets a `'` in front; numbers stay as they are.", `import csv, io

def export(rows, fields, chunk=1000):
    f = io.StringIO()
    w = csv.writer(f)
    w.writerow(fields)
    for row in rows:
        w.writerow(row.values())
    yield f.getvalue().encode()`, `F = {"id": "No.", "name": "Name"}
assert list(export([], F)) == ["No.,Name\\r\\n".encode("utf-8-sig")]
got = list(export([{"name": "Zoë", "id": 1, "secret": "x"}, {"id": 2}, {"id": None, "name": "a,b"}], F, chunk=2))
assert got == [b"\\xef\\xbb\\xbfNo.,Name\\r\\n", "1,Zoë\\r\\n2,\\r\\n".encode(), b',"a,b"\\r\\n'], got
bad = [{"id": -5, "name": v} for v in ("=1+1", "+1", "-1", "@x", "\\tx", "\\rx", "a=b", "")]
text = b"".join(export(bad, F)).decode("utf-8-sig")
import csv, io
back = [r[1] for r in csv.reader(io.StringIO(text, newline=""))][1:]
assert back == ["'=1+1", "'+1", "'-1", "'@x", "'\\tx", "'\\rx", "a=b", ""], back
assert text.count("\\r\\n-5,") == 8, "numbers stay numbers"
fetched = []
def source():
    for i in range(10):
        fetched.append(i)
        yield {"id": i, "name": "n"}
g = export(source(), F, chunk=3)
next(g)
assert fetched == [], "the header needs no row"
next(g)
assert len(fetched) <= 4, "only what is needed"
assert len(list(g)) == 3`, `import csv
import io
from itertools import islice

def export(rows, fields, chunk=1000):
    def text(cells):
        f = io.StringIO(newline="")
        csv.writer(f).writerows(cells)
        return f.getvalue()

    def safe(v):
        if isinstance(v, str) and v.startswith(("=", "+", "-", "@", "\\t", "\\r")):
            return "'" + v
        return v

    yield text([fields.values()]).encode("utf-8-sig")
    rows = iter(rows)
    while block := list(islice(rows, chunk)):
        yield text([safe(row.get(k)) for k in fields] for row in block).encode()`],
],
/* == end csv-excel == */
/* == pickle-copyreg == */
'pickle-copyreg': [
  ["m", "What does a pickle of an object of your class contain?", ["The source code of the class","The name of the class with its module, and the state","Only the values from `__init__`","A compiled class"], 1, "The class is imported when loading. If it is not there, loading fails."],
  ["m", "Is `__init__` called by `pickle.loads`?", ["No, the object is created without it and its state is filled in","Yes, always","Only with protocol 0","Only if it has no parameters"], 0, "So checks and connections made there are missing, unless `__reduce__` calls the class."],
  ["m", "Why is `pickle.loads` dangerous with foreign bytes?", ["It can fill the memory","It is slow","It changes types","The stream names functions, and loading calls them"], 3, "Whoever writes the bytes runs code on your computer."],
  ["m", "Somebody checks `isinstance(x, Order)` after loading. What is that worth?", ["It is a safe protection","It protects from everything except `eval`","Nothing against an attack, since the code has already run","It prevents the loading"], 2, "The check must come before loading, for example a signature."],
  ["m", "Which object cannot be pickled?", ["A set of tuples","A circle of lists","A `datetime`","A `lambda`"], 3, "Functions are stored by name, and a lambda has none by which it could be found."],
  ["m", "What does `__reduce__` return in the simplest case?", ["The state as a dictionary","A callable and a tuple of arguments","Bytes","`None`"], 1, "Loading calls the callable with these arguments."],
  ["m", "What is `__getstate__` for?", ["For checking after loading","For calling `__init__`","For choosing what is stored, for example without the lock","For encryption"], 2, "Work on a copy of `__dict__`, not on the original."],
  ["m", "What does `__setstate__` typically do?", ["Fill the object, and create anew what was left out","Write the file","Choose the protocol","Delete the object"], 0, "It is also a good place to convert states of older versions."],
  ["m", "What do you use `copyreg.pickle` for?", ["For copying files","For compressing pickles","For signing","For telling pickle how to handle a class that you cannot change"], 3, "It registers a function with the same return value as `__reduce__`."],
  ["m", "How do you examine a suspicious pickle file?", ["With `pickle.load` in a `try`","With `pickletools.dis`, which only shows the instructions","With `json.load`","With `pickle.load` and protocol 0"], 1, "It carries out nothing."],
  ["m", "You moved a class to another module. What happens to old pickles?", ["Nothing, the code is inside","They are converted","Loading fails, because the old name can no longer be found","The object loads as a dictionary"], 2, "An alias at the old place helps."],
  ["m", "You added a field in `__init__`. What applies to objects from old pickles?", ["The field is missing, and the error comes at the first use","It has the default value","Loading fails","`__init__` adds it"], 0, "`__setstate__` can fill it in."],
  ["m", "Where is pickle a good choice?", ["For cookies","For an archive over ten years","For a public API","Between the processes of your own program"], 3, "Same version, and nobody else can write in between."],
  ["m", "Why can `ProcessPoolExecutor` be slower than a simple loop?", ["Processes cannot calculate","Arguments and results are pickled and copied, which can cost more than the work","Because of the GIL","It always runs on one core"], 1, "Send paths or IDs instead of large data."],
  ["m", "You sign pickles with an HMAC. When do you check?", ["After loading","Only when writing","Before loading, with `hmac.compare_digest`","It does not matter"], 2, "If the mark is wrong, `loads` must not run at all."],
  ["m", "In `find_class` you allow the whole module `builtins`. Why is this bad?", ["It contains `eval` and `exec`, among others","It is too slow","It does not exist","Then no list can be loaded"], 0, "Allow single names, and only harmless ones."],
  ["m", "Which function also uses pickle inside?", ["`json.load`","`tomllib.load`","`csv.reader`","`shelve.open`"], 3, "`joblib.load` and `pandas.read_pickle` do so as well."],
  ["m", "What is `safetensors` for?", ["For encrypting pickles","For weights of models: only numbers and names, no calls","For quicker pickles","For signing models"], 1, "Loading such a file cannot run foreign code."],
  ["m", "Two names point to the same list. What applies after pickling both together?", ["There are two lists","Loading fails","They still point to one single list","One of them is None"], 2, "The stream has a memory. JSON would make two lists."],
  ["m", "Which default protocol does Python 3.14 write?", ["5","0","2","6"], 0, "It was 4 from 3.8 to 3.13. `loads` recognises each protocol by itself."],
  ["o", `import pickle
a = [1]
b, c = pickle.loads(pickle.dumps([a, a]))
b.append(2)
print(c, a)`, ["[1] [1]","[1, 2] [1]","[1, 2] [1, 2]","[1] [1, 2]"], 1, "b and c are the same new list. The original is independent of it."],
  ["o", `import pickle
x = {1: (2, 3), "s": {4}, None: b"x"}
y = pickle.loads(pickle.dumps(x))
print(y == x, y is x, type(y[1]).__name__)`, ["True True tuple","False False list","True False tuple","True False list"], 2, "Types are preserved, int keys too. It is a new object."],
  ["o", `import pickle
for x in (len, lambda: 1, (i for i in ())):
    try:
        print(pickle.loads(pickle.dumps(x)) is x, end=" ")
    except Exception:
        print("error", end=" ")`, ["True True error","error error error","False error error","True error error"], 3, "`len` is stored by name and found again: the very same function."],
  ["o", `import pickle, pickletools
data = pickle.dumps((len, "ab"))
print([a for op, a, p in pickletools.genops(data) if isinstance(a, str)])`, ["['ab']","['builtins', 'len', 'ab']","['len(ab)']","['builtins.len', 'ab']"], 1, "Module and name of the function are stored as texts. Nothing is called here."],
  ["o", `from fractions import Fraction
f, args = Fraction(1, 2).__reduce__()[:2]
print(f is Fraction, f(*args) + 1)`, ["True 3/2","True 1/2","False 3/2","True 1.5"], 0, "`__reduce__` returns the class and its arguments. Loading makes exactly this call."],
  ["o", `import copy
class A:
    def __init__(self): self.x, self.cache = 1, [0]
    def __getstate__(self): return {"x": self.x}
a = A()
b = copy.copy(a)
print(b.x, hasattr(b, "cache"), hasattr(a, "cache"))`, ["1 True True","1 False False","1 False True","0 True True"], 2, "`copy` uses the same methods as pickle. The cache was left out, and nobody creates it anew."],
  ["o", `import copy
class A:
    def __init__(self, x):
        print("init", end=" ")
        self.x = x
    def __reduce__(self): return (A, (self.x + 1,))
b = copy.copy(A(1))
print(b.x)`, ["init 1","init 2","1","init init 2"], 3, "With `__reduce__` the class is really called, so `__init__` runs again, with the argument from the tuple."],
  ["o", `import io, pickle
class Careful(pickle.Unpickler):
    def find_class(self, module, name):
        return f"<{module}.{name}>"
print(Careful(io.BytesIO(pickle.dumps([len, 1]))).load())`, ["[<built-in function len>, 1]","['<builtins.len>', 1]","['len', 1]","['<__main__.len>', 1]"], 1, "Every name goes through `find_class`. What it returns is used."],
  ["o", `import pickle
data = pickle.dumps([1, 2, 3])
try:
    pickle.loads(data[:-1])
except Exception as e:
    print(type(e).__name__, pickle.loads(data + b"rest"))`, ["UnpicklingError [1, 2, 3]","ValueError [1, 2, 3]","UnpicklingError [1, 2, 3, 'rest']","UnpicklingError None"], 0, "The end sign is missing. What comes after the end sign is ignored."],
  ["o", `import io, pickle
f = io.BytesIO()
for x in ("a", [1]):
    pickle.dump(x, f)
f.seek(0)
print(pickle.load(f), pickle.load(f), f.read())`, ["a a b''","['a', [1]] None b''","a [1] b''","a [1] None"], 2, "Several pickles can follow each other in a file. Each `load` reads one."],
  ["o", `import pickle
x = []
x.append(x)
y = pickle.loads(pickle.dumps(x))
print(y[0] is y, len(y), y is x)`, ["False 1 False","True 1 True","RecursionError","True 1 False"], 3, "Circles are preserved. JSON would raise a ValueError here."],
  ["o", `import hashlib, hmac
key, data = b"k", b"abc"
mark = hmac.digest(key, data, hashlib.sha256)
print(len(mark), hmac.compare_digest(mark, hmac.digest(key, b"abd", hashlib.sha256)), hmac.compare_digest(mark, hmac.digest(b"k", data, "sha256")))`, ["64 False True","32 False True","32 True True","32 False False"], 1, "SHA-256 gives 32 bytes. One changed character, and the mark no longer fits."],
  ["t", "Explain exactly why loading a pickle can run foreign code.", "A pickle is a sequence of instructions for a stack machine. One instruction fetches an object by module and name, which means importing, another calls the thing on the stack with arguments. Classes use this through `__reduce__` to say how they are rebuilt. But the stream can name any function that can be imported, such as os.system, and pickle does not check whether it belongs to a class. This happens during loads, so checking the result afterwards is too late. It is the design and not a bug, so it will not be repaired."],
  ["t", "What does a pickle store of an object, and what follows from it for your classes?", "It stores the module and name of the class, and the state, normally the `__dict__`. The code is not included. When loading, the class is imported, an object is created without `__init__`, and the state is filled in. So the class has to exist under the same name, checks of the constructor do not run, new fields are missing in old objects, and renamed fields are found under the old name. Lambdas and inner classes cannot be stored, as they cannot be found by name, nor can files, sockets, locks and generators."],
  ["t", "How do you make an object with a lock and a connection picklable?", "I define `__getstate__`, which makes a copy of the `__dict__` and removes lock and connection from it. It must be a copy, otherwise the living object loses its fields. In `__setstate__` I fill the object with the state and create a new lock; the connection I set to None and open at the first use, because the other process may not need it. I leave out passwords as well, since a pickle can be read by anybody. Often the better idea is to send only the settings and create the object in the other process."],
  ["t", "An application stores session data as a pickle in a cookie. What do you say, and what do you do?", "That is a complete takeover waiting to happen: the user controls the cookie, so they can send a stream that calls any function on the server. A signature would help only as long as the key stays secret, and keys do get out. I change to JSON with a signature, or store only a random session ID in the cookie and the data on the server. Old cookies are no longer accepted, so everybody signs in once more. I look for other places with pickle.loads and similar functions, and check the logs for signs of an attack."],
  ["t", "How can you load pickles in a more restricted way, and what are the limits?", "In a subclass of Unpickler I override find_class and return only names from a short list, for example date and Decimal; everything else raises an error. Then the usual attacks no longer work, as they need a dangerous function. The limits: each allowed class can itself be a way in, whole modules such as builtins must never be allowed, and huge data can still fill the memory. A list of forbidden names does not work. Besides that I would check a signature before loading, and in the long run change the format."],
  ["t", "Why are pickles unsuitable for long storage?", "They depend on the names of modules, classes and fields in my code. Every refactoring can make old files unreadable, sometimes with an error when loading, sometimes only later when a field is missing. Libraries change the insides of their classes as well, so a model from an old version of scikit-learn may behave differently. Other languages cannot read them, and nobody can look inside easily. If I have to, I put a version into the state and convert in `__setstate__`. Better is a format with a described shape, such as JSON with a model, or Parquet."],
  ["t", "What role does pickle play in multiprocessing, and what do you pay attention to?", "Each argument, the function and each result are pickled, sent through a pipe, and built again. So the function must stand at the top level of a module, and data must be picklable, without lambdas, connections or locks. Copying costs time and memory, so I send paths, IDs or small blocks instead of large tables, and return only results. For large arrays there is shared memory, and protocol 5 can hand over buffers separately. The danger is small here, since both sides are my own program and nobody else writes into the pipe."],
  ["t", "When do you use `__reduce__` or `copyreg` instead of `__getstate__`?", "`__getstate__` is enough if the object can be created empty and then filled. `__reduce__` I take if it has to be built through a certain call: immutable classes whose values are set in `__new__`, objects that should go through the checks of the constructor, single instances that are to be looked up, or classes written in C. It returns the callable, its arguments and optionally a state. If I cannot change the class, I register a function with the same return value through copyreg.pickle. This applies to copy as well."],
  ["t", "Which alternatives to pickle do you know, and how do you choose?", "I ask who writes the data, who reads it, and how long it lives. For APIs, queues and files that should last, JSON with a model that knows the types. If size and speed matter, MessagePack or, with a fixed schema, Protobuf. For tables Parquet. For keys and values on one computer SQLite. For weights of models safetensors. All of these describe data and call nothing. Pickle remains for short-lived exchange between processes of my own program in the same version, and for caches that only I can write and that may be thrown away."],
  ["t", "Your company loads model files from the internet with `torch.load`. What do you advise?", "Older versions unpickle the entire file, so a prepared model runs foreign code on machines that often have access to data and keys. I advise formats such as safetensors, which contain only numbers, and for the other files weights_only=True, which allows only a restricted set of types. Files come from a store of our own, with a checksum and a known origin, after somebody has checked them. Loading unknown models takes place in an isolated environment without network and secrets. A scanner for pickles is an additional help, but no proof."],
  ["c", "A careful loader", "Write `safe_loads(data, allowed)`: loads a pickle, but only names from `allowed`, a collection of texts such as `\"datetime.date\"`. Everything else raises `Forbidden(name)`, a class of your own derived from `ValueError`, with the attribute `name`, before anything is called. Other errors when loading (cut off, garbage) become a plain `ValueError`. Data longer than `limit` bytes (default 1,000,000) are refused before loading.", `import pickle

class Forbidden(ValueError):
    pass

def safe_loads(data, allowed, limit=1_000_000):
    x = pickle.loads(data)
    if type(x).__name__ not in allowed:
        raise Forbidden(type(x).__name__)
    return x`, `import pickle
from datetime import date
from decimal import Decimal
from fractions import Fraction
x = {"a": [1, (2, None)], "when": date(2026, 5, 1), "sum": Decimal("1.10")}
assert safe_loads(pickle.dumps(x), {"datetime.date", "decimal.Decimal"}) == x
assert safe_loads(pickle.dumps([1, {2}]), []) == [1, {2}], "simple types need no names"
try:
    safe_loads(pickle.dumps(x), ["datetime.date"])
except Forbidden as e:
    assert e.name == "decimal.Decimal" and isinstance(e, ValueError)
else:
    raise AssertionError("Decimal was not allowed")
def stream(module, name, arg):
    return f"c{module}\\n{name}\\n(V{arg}\\ntR.".encode()
assert pickle.loads(stream("builtins", "len", "abc")) == 3
for module, name in (("builtins", "len"), ("os", "getenv"), ("builtins", "eval")):
    try:
        safe_loads(stream(module, name, "1"), ["fractions.Fraction"])
    except Forbidden as e:
        assert e.name.endswith(name), e.name
    else:
        raise AssertionError(name)
assert safe_loads(pickle.dumps(Fraction(1, 2)), ["fractions.Fraction"]) == Fraction(1, 2)
for bad in (b"", pickle.dumps([1])[:-1], b"garbage", pickle.dumps("x")[:3], b"cno_such_module\\nx\\n."):
    try:
        safe_loads(bad, ["no_such_module.x"])
    except Forbidden:
        raise AssertionError(bad)
    except ValueError:
        pass
    else:
        raise AssertionError(bad)
try:
    safe_loads(pickle.dumps("a" * 100), [], limit=50)
except ValueError:
    pass
else:
    raise AssertionError("limit")`, `import io
import pickle

class Forbidden(ValueError):
    def __init__(self, name):
        super().__init__(f"{name} is not allowed")
        self.name = name

def safe_loads(data, allowed, limit=1_000_000):
    if len(data) > limit:
        raise ValueError(f"longer than {limit} bytes")
    allowed = set(allowed)

    class Careful(pickle.Unpickler):
        def find_class(self, module, name):
            full = f"{module}.{name}"
            if full not in allowed:
                raise Forbidden(full)
            return super().find_class(module, name)

    try:
        return Careful(io.BytesIO(data)).load()
    except Forbidden:
        raise
    except Exception as e:
        raise ValueError(f"broken pickle: {type(e).__name__}") from e`],
  ["c", "A cache that may be copied", "Write a class `Cache(load, limit=100)`: `get(key)` returns `load(key)` and remembers it; when there are more than `limit` entries, the one unused for longest goes. It has a `threading.Lock` in `_lock` and counts `hits` and `misses`. With `copy.copy`, `copy.deepcopy` and pickle, `load` and `limit` go along, but the entries are empty, the counters 0, and the lock is a new one. The original stays unchanged. States of version 1, `{\"load\": …, \"size\": …}`, can still be read by `__setstate__`.", `import threading

class Cache:
    def __init__(self, load, limit=100):
        self.load, self.limit = load, limit
        self.hits = self.misses = 0
        self._lock = threading.Lock()
        self._data = {}

    def get(self, key):
        if key not in self._data:
            self._data[key] = self.load(key)
        return self._data[key]`, `import copy
c = Cache(str.upper, limit=2)
assert [c.get(k) for k in "abab"] == ["A", "B", "A", "B"] and (c.hits, c.misses) == (2, 2)
c.get("a"); c.get("c")
c.get("a")
assert (c.hits, c.misses) == (4, 3), "b was unused for longest"
c.get("b")
assert c.misses == 4
for make in (copy.copy, copy.deepcopy):
    d = make(c)
    assert type(d) is Cache and d.limit == 2 and (d.hits, d.misses) == (0, 0)
    assert d._lock is not c._lock and d.get("a") == "A" and d.misses == 1
    assert (c.hits, c.misses) == (4, 4) and c._lock is not None
state = c.__getstate__()
import pickle
assert pickle.loads(pickle.dumps(state)) == state, "the state can be pickled"
old = Cache.__new__(Cache)
old.__setstate__({"load": str.lower, "size": 1})
assert old.get("X") == "x" and old.get("Y") == "y" and old.get("X") == "x" and (old.limit, old.misses) == (1, 3)
s = {"load": str.lower, "size": 7}
Cache.__new__(Cache).__setstate__(s)
assert s == {"load": str.lower, "size": 7}, "do not change the state"
n = []
e = Cache(lambda k: n.append(k), limit=5)
e.get(1); e.get(1)
assert n == [1], "None is a result too"`, `import threading
from collections import OrderedDict

class Cache:
    def __init__(self, load, limit=100):
        self.load, self.limit = load, limit
        self.hits = self.misses = 0
        self._lock = threading.Lock()
        self._data = OrderedDict()

    def get(self, key):
        with self._lock:
            if key in self._data:
                self.hits += 1
                self._data.move_to_end(key)
                return self._data[key]
            self.misses += 1
        value = self.load(key)                           # without the lock: it may take long
        with self._lock:
            self._data[key] = value
            self._data.move_to_end(key)
            while len(self._data) > self.limit:
                self._data.popitem(last=False)
        return value

    def __getstate__(self):
        return {"version": 2, "load": self.load, "limit": self.limit}

    def __setstate__(self, state):
        limit = state["limit"] if state.get("version", 1) >= 2 else state["size"]
        self.__init__(state["load"], limit)`],
  ["c", "What would this pickle call?", "Write `names(data)`: the list of all names (`\"module.name\"`) that a pickle would fetch when loading, in order, without loading it. Use `pickletools.genops`. There are two instructions: `GLOBAL` (its argument is `\"module name\"`) and `STACK_GLOBAL` (the last two texts before it; a text may also come from the memory: `MEMOIZE` stores the last value under the next number, `BINGET` and `LONG_BINGET` fetch it). And `suspicious(data, allowed)`: the sorted names that are not in `allowed`.", `import pickletools

def names(data):
    return [arg for op, arg, pos in pickletools.genops(data) if op.name == "GLOBAL"]

def suspicious(data, allowed):
    return names(data)`, `import pickle
from datetime import date, timedelta
from decimal import Decimal
assert names(pickle.dumps([1, "a", {2: None}])) == []
assert names(pickle.dumps(len)) == ["builtins.len"]
assert names(pickle.dumps(len, protocol=2))[0].endswith(".len")
assert names(pickle.dumps([date(2026, 5, 1), Decimal("1")])) == ["datetime.date", "decimal.Decimal"]
data = pickle.dumps([date(2026, 5, 1), "x", timedelta(1), print, "timedelta", len])
assert names(data) == ["datetime.date", "datetime.timedelta", "builtins.print", "builtins.len"], names(data)
assert names(pickle.dumps(["builtins", "len", len])) == ["builtins.len"], "the texts come from the memory"
assert suspicious(data, {"datetime.date", "datetime.timedelta"}) == ["builtins.len", "builtins.print"]
bomb = b"cbuiltins\\nprint\\n(Vthis must not run\\ntR."
import contextlib, io
with contextlib.redirect_stdout(io.StringIO()) as out:
    assert names(bomb) == ["builtins.print"]
assert out.getvalue() == "", "do not load"
assert suspicious(pickle.dumps(3), []) == []`, `import pickletools

def names(data):
    found, texts, memory, last = [], [], [], None
    for op, arg, _ in pickletools.genops(data):
        if op.name == "GLOBAL":
            found.append(arg.replace(" ", ".", 1))
            last = None
        elif op.name == "STACK_GLOBAL":
            found.append(".".join(texts[-2:]))
            last = None
        elif op.name == "MEMOIZE":
            memory.append(last)
            continue
        elif op.name in ("BINGET", "LONG_BINGET"):
            last = memory[arg] if arg < len(memory) else None
        else:
            last = arg if isinstance(arg, str) else None
        if last is not None:
            texts.append(last)
    return found

def suspicious(data, allowed):
    return sorted(set(names(data)) - set(allowed))`],
],
/* == end pickle-copyreg == */
/* == toml-yaml-ini == */
'toml-yaml-ini': [
  ["m", "How do you open a file for `tomllib.load`?", ["`open(path)`","`open(path, newline=\"\")`","`open(path, \"rb\")`","`open(path, encoding=\"utf-8-sig\")`"], 2, "TOML is always UTF-8, so the parser decodes it itself. A text file raises a TypeError."],
  ["m", "What does `[[server]]` mean in TOML?", ["One more table is added to the list `server`","A list with one list inside","A table that may stand only once","A comment"], 0, "Each `[[server]]` adds a dictionary to the list. `[server]` with single brackets is one table."],
  ["m", "How do you write a missing value in TOML?", ["`key = null`","`key = None`","`key = ~`","You leave the key out"], 3, "TOML has no null. The program supplies the default."],
  ["m", "In TOML `path = \"C:\\new\"` is given. What goes wrong?", ["Nothing, it is a path","`\\n` becomes a line break; single quotes would take it literally","TOML knows no paths","The parser reports an error at the colon"], 1, "In double quotes the backslash is a sign. `'C:\\new'` is a literal string."],
  ["m", "Below `[database]` somebody adds `debug = true` and means the setting at the top. What happens?", ["An error, as `debug` is unknown","`debug` stands at the top","It becomes `database.debug`","Both get the value"], 2, "Every key belongs to the table above it. Simple keys come before the first table."],
  ["m", "Which package changes one value in `pyproject.toml` and keeps the comments?", ["`tomlkit`","`tomllib`","`tomli-w`","`configparser`"], 0, "`tomllib` only reads, and `tomli-w` writes only the values."],
  ["m", "What does PyYAML make of `countries: [de, no]`?", ["`['de', 'no']`","An error","`['de', None]`","`['de', False]`"], 3, "In YAML 1.1 `no`, `off`, `yes` and `on` are truth values. This is the Norway problem."],
  ["m", "A workflow file says `python: 3.10`, and the tests run on 3.1. Why?", ["The parser cuts off texts","Without quotes it is a float, and 3.10 equals 3.1","3.10 does not exist","YAML only knows whole numbers"], 1, "`\"3.10\"` with quotes stays a text."],
  ["m", "Why does `port: 22:22` become 1342 with PyYAML?", ["It is a time of day","The parser adds the numbers","YAML 1.1 knows numbers to the base 60: 22 · 60 + 22","It is an error of memory"], 2, "Quote port mappings: `\"22:22\"`."],
  ["m", "What is the danger of `yaml.load(text, Loader=yaml.UnsafeLoader)`?", ["Tags in the text can call any Python function","It reads only the first document","It is slow","It loses the order"], 0, "`!!python/object/apply:…` calls a function while loading. Use `safe_load`."],
  ["m", "What does `yaml.safe_load` do with `!!python/object/apply:os.system [ls]`?", ["It runs the command","It returns the text","It returns None","It raises a ConstructorError"], 3, "It knows only simple types and refuses every other tag."],
  ["m", "Which attack does `safe_load` NOT stop?", ["Calling `os.system` through a tag","A small file with nested references that grows to millions of entries","Creating objects of your classes","Calling `eval`"], 1, "References are part of YAML. Limit the size and check the result before walking through it."],
  ["m", "The key `timeout` stands twice in a YAML file. What does PyYAML do?", ["It raises an error","It takes the first value","It takes the last value, without a word","It makes a list"], 2, "TOML reports this as an error. For YAML there is `yamllint`."],
  ["m", "`cfg[\"db\"][\"debug\"]` is `\"off\"`. How do you get the right truth value?", ["`cfg[\"db\"].getboolean(\"debug\")`","`bool(cfg[\"db\"][\"debug\"])`","`cfg[\"db\"][\"debug\"] is True`","`int(cfg[\"db\"][\"debug\"])`"], 0, "In an INI file everything is text, and `bool(\"off\")` is True."],
  ["m", "What does `cfg.read(\"missing.ini\")` do if the file is not there?", ["FileNotFoundError","It creates the file","It returns None","It returns an empty list and raises nothing"], 3, "It returns the files it could read. Compare this list, or use `read_file(open(path))`."],
  ["m", "Reading the password `50%off` with `ConfigParser` fails. Why?", ["`%` is not allowed in files","`%` starts an insertion such as `%(host)s`","The value is too short","Numbers need `getint`"], 1, "Write `%%`, or create the parser with `interpolation=None`."],
  ["m", "Why is `defaults | from_file` often wrong for nested settings?", ["It changes `defaults`","It sorts the keys","A table in the file replaces the whole table of the defaults","It is only allowed for flat dictionaries"], 2, "Merge level by level, or keys that stood only in the defaults are lost."],
  ["m", "Which order is usual, from weak to strong?", ["Defaults, file, environment, command line","Environment, defaults, command line, file","Command line, environment, file, defaults","File, defaults, command line, environment"], 0, "The nearer to the single start, the stronger."],
  ["m", "In the file it says `timout = 5`. How do you find the mistake at the start?", ["`tomllib` reports it","With `cfg.get(\"timeout\")`","It cannot be found","The check refuses unknown keys"], 3, "In Pydantic this is `extra=\"forbid\"`. Otherwise the default silently applies."],
  ["m", "Where does the password of the database belong?", ["In `pyproject.toml`","In the environment or a secret store, not in Git","In a YAML file with a comment","In the defaults in the code"], 1, "Whatever was once in Git remains in the history. Then the password has to be changed."],
  ["o", `import tomllib
d = tomllib.loads('a = 1\\n[b]\\nc = 2\\nd = 3\\n[b.e]\\nf = 4')
print(d["b"])`, ["{'c': 2, 'd': 3}","{'c': 2, 'd': 3, 'e': {'f': 4}}","{'c': 2, 'd': 3, 'b.e': {'f': 4}}","KeyError: 'b'"], 1, "`[b.e]` is a table inside the table `b`."],
  ["o", `import tomllib
d = tomllib.loads('[[p]]\\nn = 1\\n[[p]]\\nn = 2')
print(d)`, ["{'p': {'n': 2}}","{'p': [[{'n': 1}], [{'n': 2}]]}","{'p': [1, 2]}","{'p': [{'n': 1}, {'n': 2}]}"], 3, "Each `[[p]]` adds a dictionary to the list."],
  ["o", `import tomllib
for s in ("x = true", "x = True", "x = 'True'"):
    try:
        print(tomllib.loads(s)["x"], end=" ")
    except tomllib.TOMLDecodeError:
        print("error", end=" ")`, ["True error True","True True True","True error error","error True True"], 0, "Truth values are written in lower case. The third one is a text that happens to look the same."],
  ["o", `import tomllib
d = tomllib.loads("""a = "x\\\\ty"
b = 'x\\\\ty'""")
print(len(d["a"]), len(d["b"]))`, ["3 3","4 4","3 4","4 3"], 2, "In double quotes `\\t` is one tabulator. In single quotes backslash and t remain two characters."],
  ["o", `import tomllib
d = tomllib.loads("day = 2026-05-01\\nv = 1.20\\nw = '1.20'\\nn = 1_000")
print(type(d["day"]).__name__, d["v"], d["w"], d["n"])`, ["str 1.20 1.20 1000","date 1.2 1.20 1000","date 1.20 1.20 1_000","datetime 1.2 1.2 1000"], 1, "Dates have a type of their own. A float loses the zero at the end, the text keeps it."],
  ["o", `import tomllib
try:
    tomllib.loads("a = 1\\na = 2")
except ValueError as e:
    print(type(e).__name__)
else:
    print("no error")`, ["no error","ValueError","KeyError","TOMLDecodeError"], 3, "A double key is an error. TOMLDecodeError is derived from ValueError."],
  ["o", `import configparser
c = configparser.ConfigParser()
c.read_string("[DEFAULT]\\nhost = a\\n[X]\\nPort = 1\\n[y]\\nhost = b")
print(c.sections(), c["X"]["host"], c["y"]["host"], list(c["X"]))`, ["['X', 'y'] a b ['port', 'host']","['DEFAULT', 'X', 'y'] a b ['Port']","['x', 'y'] a b ['port', 'host']","['X', 'y'] a a ['Port', 'host']"], 0, "DEFAULT supplies values and is not a section. Keys become lower case, section names do not."],
  ["o", `import configparser
c = configparser.ConfigParser()
c.read_string("[a]\\nx = 5\\ny = off")
s = c["a"]
print(s["x"] * 2, s.getint("x") * 2, bool(s["y"]), s.getboolean("y"))`, ["10 10 False False","55 10 False False","55 10 True False","10 10 True False"], 2, "Everything is text until you ask for a type."],
  ["o", `import configparser
c = configparser.ConfigParser()
c.read_string("[a]\\ndir = /srv\\nlog = %(dir)s/log\\nrate = 5%%")
print(c["a"]["log"], c["a"]["rate"], c.get("a", "log", raw=True))`, ["%(dir)s/log 5%% %(dir)s/log","/srv/log 5% %(dir)s/log","/srv/log 5%% /srv/log","/srv/log 5% /srv/log"], 1, "Values are inserted when reading. `raw=True` returns the text as it stands in the file."],
  ["o", `import configparser
c = configparser.ConfigParser()
c.read_string("[a]\\nx = 5 ; note\\n; y = 6\\nz =")
print(repr(c["a"]["x"]), "y" in c["a"], repr(c["a"]["z"]))`, ["'5' False None","'5' True ''","'5 ; note' True ''","'5 ; note' False ''"], 3, "Only whole lines are comments. A note behind a value belongs to the value."],
  ["o", `a = {"db": {"host": "x", "port": 1}, "n": 1}
b = {"db": {"port": 2}}
print(a | b, a["db"]["port"])`, ["{'db': {'host': 'x', 'port': 2}, 'n': 1} 1","{'db': {'port': 2}, 'n': 1} 2","{'db': {'port': 2}, 'n': 1} 1","{'db': {'host': 'x', 'port': 2}, 'n': 1} 2"], 2, "`|` merges only the top level: the host is lost. The original stays as it was."],
  ["o", `from dataclasses import dataclass, FrozenInstanceError
@dataclass(frozen=True)
class S:
    port: int = 80
s = S("8080")
try:
    s.port = 1
except FrozenInstanceError:
    print(repr(s.port))`, ["'8080'","8080","1","80"], 0, "`frozen` prevents changes, but a dataclass does not check types: the text stays a text."],
  ["t", "What is the Norway problem, and how do you protect a project from it?", "In YAML 1.1, which PyYAML follows, `no` without quotes is a truth value. A list of country codes with `no` therefore contains False instead of the text. The same happens with yes, on and off, and similar surprises come with 3.10, 010, 22:22 and dates. No error is raised, so it shows up late. I put quotes around every text, let yamllint check for unquoted truth values in the pipeline, and check the loaded data against a model, where a False in a list of texts is an error. For my own settings I prefer TOML, where text always has quotes."],
  ["t", "Why is `yaml.load` dangerous, and what does `safe_load` guarantee?", "PyYAML has tags with which a text can create Python objects and call functions, for example through `!!python/object/apply`. With Loader or UnsafeLoader these run while loading, so whoever writes the file runs code on the server. Since version 6 a loader must be given, which prevents careless calls. `safe_load` knows only simple types and refuses all other tags. It does not guarantee more than that: a small file with nested references can still describe an enormous tree, double keys are accepted silently, and the values themselves are unchecked."],
  ["t", "Compare TOML, YAML, INI and JSON as formats for settings.", "In TOML types are visible, comments are allowed, and the parser is in the standard library since 3.11; deep nesting is hard to read. YAML is pleasant for deep structures and long texts and is demanded by many tools, but it guesses types and is sensitive to indentation. INI knows only text and one level, so I use it only where it exists already. JSON has clear types but no comments and is meant for programs. For a Python service I take TOML, for Kubernetes and workflows YAML with quotes and a linter."],
  ["t", "How do you build the settings of a service that runs on a laptop, in tests and in production?", "Defaults stand in the code, a file contains what differs, and environment variables override it; the command line comes last. I merge level by level, so that a table in the file does not remove the other defaults. The result goes once through a model that converts types, checks limits and refuses unknown keys. If something is wrong, the process ends at the start with all faults and their paths. The program gets a frozen object as an argument. Tests create such an object directly, without files and without changing the environment."],
  ["t", "Why should unknown keys in a settings file be an error?", "Because a typing error is otherwise invisible. `timout = 5` is correct TOML, the program finds no `timeout` and takes the default. Nobody notices until a call hangs for a minute in production. If the check refuses unknown keys, the program does not start, and the message names the key. It also finds settings that were removed long ago but still stand in files. During a rename I accept the old name for a while with a warning. The only place where I would be tolerant is a table meant for plugins."],
  ["t", "A tool should raise the version number in the `pyproject.toml` of a hundred projects. How do you do it?", "Not with tomllib and a writer, since the dictionary does not contain comments, blank lines and formatting, and every file would look entirely different. I use tomlkit: parse the text, set the value in the document, write it back; everything untouched stays as it was. Before writing I check with tomllib that the new text can be read and that only the version differs. The tool has a mode that only shows the difference. A regular expression would be shorter, but it also hits a version in another table."],
  ["t", "Which peculiarities of `configparser` cause errors in practice?", "All values are text, so `bool(\"off\")` is true; there are getint, getfloat and getboolean. Keys become lower case. The section DEFAULT supplies values for all sections, which is handy and surprising. A percent sign starts an insertion, so passwords with it fail when read, unless you double it or turn interpolation off. Notes behind a value belong to the value. And `read` says nothing about missing files, it only returns the list of those it read. So I compare this list, or open the file myself and pass it to read_file."],
  ["t", "How do you treat passwords and keys in settings?", "They do not stand in the file, not in the code and not in the image, because all of these end up in Git or a registry and stay there. In production they come from a secret store or are given as an environment variable or a mounted file. On the laptop there is a `.env` that stands in .gitignore, together with an example file without real values. In the settings object they have a type whose repr shows only stars, so that they do not appear in logs and error reports. If one gets out, I change it instead of deleting the commit."],
  ["t", "Users may upload YAML files with rules. What do you pay attention to?", "First the size, before parsing, and a time limit for the job. Then `safe_load`, never another loader. Because references can turn a small file into an enormous tree, I forbid them in this format, for example by looking at the events of the parser and refusing aliases. The result goes through a model with fixed fields, limits for lengths and numbers, and unknown keys as errors. Messages name line and field, so that people can help themselves. And I ask whether it must be YAML, since JSON has none of these tricks."],
  ["t", "Should settings be changeable without restarting the service?", "Usually I restart: new processes with new settings, started one after the other, are simple, and a faulty file stops the first one while the others go on. If it has to be without a restart, for example for limits or feature flags, I load the file into a new object, check it completely, and only then exchange the reference, so that each request sees either the old or the new settings but never a mixture. If the check fails, the old object stays, and there is a log entry and an alarm. Things such as ports and pool sizes still need a restart."],
  ["c", "Merge settings", "Write `merge(*layers)`: merges nested dictionaries from weak to strong and returns a new one. Dictionaries are merged level by level; every other value, lists too, replaces the weaker one; a dictionary and a simple value also replace each other. `None` in a stronger layer removes the key. The arguments are never changed, and the result shares no dictionaries with them.", `def merge(*layers):
    out = {}
    for layer in layers:
        out |= layer
    return out`, `import copy
a = {"name": "shop", "db": {"host": "x", "port": 1, "pool": {"min": 1, "max": 5}}, "tags": [1, 2]}
b = {"db": {"port": 2, "pool": {"max": 9}}, "tags": [3]}
before = copy.deepcopy((a, b))
r = merge(a, b)
assert r == {"name": "shop", "db": {"host": "x", "port": 2, "pool": {"min": 1, "max": 9}}, "tags": [3]}, r
assert (a, b) == before, "do not change the arguments"
r["db"]["pool"]["min"] = 99
assert (a, b) == before, "the result must not share dictionaries"
assert merge() == {} and merge(a) == a and merge(a) is not a and merge(a)["db"] is not a["db"]
assert merge({"x": {"y": 1}}, {"x": 5}) == {"x": 5} and merge({"x": 5}, {"x": {"y": 1}}) == {"x": {"y": 1}}
assert merge(a, {"db": {"host": None}, "name": None, "no": None}) == {"db": {"port": 1, "pool": {"min": 1, "max": 5}}, "tags": [1, 2]}
assert merge({"a": 1}, {"a": None}, {"a": 3}) == {"a": 3}
assert merge({}, {"a": {"b": None, "c": 1}}) == {"a": {"c": 1}}, "None never appears in the result"`, `def merge(*layers):
    out = {}
    for layer in layers:
        for k, v in layer.items():
            if v is None:
                out.pop(k, None)
            elif isinstance(v, dict):
                weak = out.get(k)
                out[k] = merge(weak if isinstance(weak, dict) else {}, v)
            else:
                out[k] = v
    return out`],
  ["c", "Settings from the environment", "Write `from_env(env, defaults, prefix=\"SHOP_\")`: returns a nested dictionary from environment variables. `SHOP_DB__PORT` means `[\"db\"][\"port\"]`; names become lower case. The type comes from the value in `defaults`: `int`, `float`, `str`, `bool` (`true`, `1`, `yes`, `on` and `false`, `0`, `no`, `off`, in any case), list of texts (separated by commas, blanks removed, an empty text gives an empty list). Unknown names and values that cannot be converted are collected, and at the end a `ValueError` names all variables concerned, sorted. Variables without the prefix are ignored.", `def from_env(env, defaults, prefix="SHOP_"):
    out = {}
    for name, value in env.items():
        if name.startswith(prefix):
            out[name.removeprefix(prefix).lower()] = value
    return out`, `D = {"name": "shop", "debug": False, "rate": 1.5, "hosts": ["a"], "db": {"port": 5432, "pool": {"max": 5}}}
assert from_env({}, D) == {} and from_env({"HOME": "/root", "PORT": "1"}, D) == {}
assert from_env({"SHOP_NAME": "x", "SHOP_DB__PORT": "6000", "SHOP_DB__POOL__MAX": "9"}, D) == {"name": "x", "db": {"port": 6000, "pool": {"max": 9}}}
for text, value in (("true", True), ("ON", True), ("1", True), ("No", False), ("off", False), ("0", False)):
    r = from_env({"SHOP_DEBUG": text}, D)
    assert r["debug"] is value, text
assert from_env({"SHOP_RATE": "2", "SHOP_HOSTS": "a, b ,c"}, D) == {"rate": 2.0, "hosts": ["a", "b", "c"]}
assert from_env({"SHOP_HOSTS": ""}, D) == {"hosts": []}
assert from_env({"X_NAME": "7"}, D, prefix="X_") == {"name": "7"}, "a text stays a text"
bad = {"SHOP_NMAE": "x", "SHOP_DB__PORT": "abc", "SHOP_DEBUG": "maybe", "SHOP_NAME": "ok", "SHOP_DB": "x", "SHOP_NAME__X": "1"}
try:
    from_env(bad, D)
except ValueError as e:
    text = str(e)
    places = [text.index(n) for n in ("SHOP_DB,", "SHOP_DB__PORT", "SHOP_DEBUG", "SHOP_NAME__X", "SHOP_NMAE")]
    assert places == sorted(places), text
    assert "SHOP_NAME," not in text, "SHOP_NAME is fine"
else:
    raise AssertionError("errors must be reported")
assert D["db"] == {"port": 5432, "pool": {"max": 5}}, "do not change the defaults"`, `TRUE, FALSE = {"true", "1", "yes", "on"}, {"false", "0", "no", "off"}

def convert(text, example):
    if isinstance(example, bool):                        # before int: bool is a subclass
        if text.lower() not in TRUE | FALSE:
            raise ValueError(text)
        return text.lower() in TRUE
    if isinstance(example, list):
        return [part.strip() for part in text.split(",")] if text.strip() else []
    if isinstance(example, dict):
        raise ValueError("this is a table")
    return type(example)(text)

def from_env(env, defaults, prefix="SHOP_"):
    out, bad = {}, []
    for name, text in env.items():
        if not name.startswith(prefix):
            continue
        *tables, key = name.removeprefix(prefix).lower().split("__")
        try:
            example, target = defaults, out
            for t in tables:
                example = example[t]
            value = convert(text, example[key])
        except (KeyError, TypeError, ValueError):
            bad.append(name)
            continue
        for t in tables:
            target = target.setdefault(t, {})
        target[key] = value
    if bad:
        raise ValueError("wrong variables: " + ", ".join(sorted(bad)))
    return out`],
  ["c", "Find the YAML traps", "Write `traps(text)`: finds values in a simple YAML text that PyYAML would not read as text although they look like one. Look only at lines of the form `key: value` and `- value` (blanks in front allowed, a note after ` #` is removed). Return a list of `(line number, value, reason)`, in order. Reasons: `\"truth value\"` for yes, no, on, off, `\"octal\"` for a zero followed by further digits 0 to 7, `\"base 60\"` for digits with colons such as `22:22` (each part after the first from 0 to 59), `\"version\"` for a number with a point that ends in 0, such as `3.10`. As in PyYAML, truth values count only in the forms `no`, `No`, `NO`. Values in quotes and everything else are fine.", `def traps(text):
    found = []
    for i, line in enumerate(text.splitlines(), 1):
        value = line.split(":")[-1].strip()
        if value in ("no", "yes"):
            found.append((i, value, "truth value"))
    return found`, `T = """name: shop
countries:
  - de
  - no
  - "no"
python: 3.10     # the version
ports:
  - 22:22
  - 8080:80
mode: 0755
zip: 01067
hash: 089
debug: Off
odd: nO
'on': yes#1
time: 7
v: 3.12
"""
r = traps(T)
assert r == [(4, "no", "truth value"), (6, "3.10", "version"), (8, "22:22", "base 60"), (10, "0755", "octal"), (11, "01067", "octal"), (13, "Off", "truth value")], r
assert traps("") == [] and traps("a: 'no'\\nb: \\"3.10\\"\\n# c: no\\nd:no") == []
assert traps("a: 0\\nb: 10\\nc: 1.5\\nd: 2.0") == [(4, "2.0", "version")]
assert traps("x: 1:2:3\\ny: 1:75") == [(1, "1:2:3", "base 60")]
assert traps("- ON\\n-no\\n- on duty") == [(1, "ON", "truth value")]`, `import re

LINE = re.compile(r"\\s*(?:- |[^\\s#:][^:#]*: )\\s*(.*)")
REASONS = [
    (re.compile(r"(yes|Yes|YES|no|No|NO|on|On|ON|off|Off|OFF)"), "truth value"),
    (re.compile(r"0[0-7]+"), "octal"),
    (re.compile(r"[1-9][0-9]*(:[0-5]?[0-9])+"), "base 60"),
    (re.compile(r"[0-9]+\\.[0-9]*0"), "version"),
]

def traps(text):
    found = []
    for i, line in enumerate(text.splitlines(), 1):
        if not (m := LINE.fullmatch(line)):
            continue
        value = re.split(r"\\s#", m[1])[0].strip()
        for pattern, reason in REASONS:
            if pattern.fullmatch(value):
                found.append((i, value, reason))
                break
    return found`],
],
/* == end toml-yaml-ini == */
/* == xml-python == */
'xml-python': [
  ["m", "Which parts does an `Element` of ElementTree have?", ["Name, value, type","`tag`, `attrib`, `text`, `tail` and its children","`key`, `value`, `parent`","`nodeName`, `nodeValue`, `childNodes`"], 1, "There is no way to the parent. The last answer describes `minidom`."],
  ["m", "Why do you hand the parser bytes and not a decoded string?", ["Bytes are shorter","Strings are not allowed","The first line of the file names the encoding, and the parser obeys it","Otherwise attributes are missing"], 2, "If you decode yourself, you may guess the wrong encoding."],
  ["m", "`root` is `<orders>`. What does `root.find(\"orders/order\")` return?", ["`None`, because the path starts below `root`","The first order","A list of all orders","A SyntaxError"], 0, "`root.find(\"order\")` is right: the element’s own name is not part of the path."],
  ["m", "How do you find all `item` elements at any depth?", ["`root.findall(\"item\")`","`root.findall(\"/item\")`","`root.find(\"*item\")`","`root.findall(\".//item\")`"], 3, "Without `.//` only direct children are searched. `root.iter(\"item\")` works as well."],
  ["m", "`<note/>` exists. Why is `if order.find(\"note\"):` still not fulfilled?", ["`find` returns None for empty elements","An element without children counts as false","The text is missing","`note` is a reserved word"], 1, "Write `is not None`. Since 3.12 there is a DeprecationWarning."],
  ["m", "What does `findtext(\"note\")` return if `<note/>` is empty, and if it is missing?", ["`None` and `None`","`None` and `\"\"`","`\"\"` and `None`","`\"\"` and an AttributeError"], 2, "So `findtext` tells them apart. `.text` of the empty element is None."],
  ["m", "Where does ElementTree put “ please” in `<p>Pay <b>today</b> please</p>`?", ["In the `tail` of `b`","In the `text` of `p`","In a text node of its own","It is lost"], 0, "The tail is the text behind an element. `itertext()` collects everything."],
  ["m", "You remove `<b>` from the paragraph with `p.remove(b)`. What else disappears?", ["Nothing","The text before it","All children","The text behind it, since it is the tail of `b`"], 3, "If you want to keep it, first add it to the text before."],
  ["m", "The root has `xmlns=\"urn:shop:v2\"`. What is the `tag` of a child `<item>`?", ["`item`","`{urn:shop:v2}item`","`s:item`","`urn:shop:v2/item`"], 1, "The full name contains the address in braces, therefore `find(\"item\")` finds nothing."],
  ["m", "The partner changes the prefix from `p:` to `x:`, but not the address. What must you change?", ["All paths","The dictionary with the abbreviations","Nothing","The schema"], 2, "The prefix is only an abbreviation inside the file. Your dictionary has abbreviations of its own."],
  ["m", "`<order xmlns=\"urn:shop:v2\" id=\"7\">`: how do you read the attribute?", ["`order.get(\"id\")`","`order.get(\"{urn:shop:v2}id\")`","`order.find(\"id\")`","`order.get(\"s:id\", NS)`"], 0, "Attributes without a prefix belong to no namespace."],
  ["m", "What makes `iterparse` economical with memory?", ["The `end` event alone","A small buffer","`events=(\"start\",)`","That you remove finished elements, for example with `root.clear()`"], 3, "Otherwise the entire tree is still built."],
  ["m", "Why should you not read the text of an element at the `start` event?", ["It is always None","The rest of the element may not have been read yet","The text is only there in bytes","`start` comes after `end`"], 1, "Only tag and attributes are certain. Everything is complete at `end`."],
  ["m", "What happens with `ET.Element(\"item\", n=1)`?", ["The 1 is turned into a text","A TypeError at once","It succeeds, and writing raises a TypeError","The attribute is left out"], 2, "Attributes and texts must be `str`. The mistake shows up late, so convert when building."],
  ["m", "What does `ET.tostring(ET.fromstring(\"<a>ü</a>\"))` return?", ["`b'<a>&#252;</a>'`","`'<a>ü</a>'`","`b'<a>\\xc3\\xbc</a>'`","A UnicodeEncodeError"], 0, "Without `encoding` you get ASCII bytes. `encoding=\"unicode\"` gives a str."],
  ["m", "Why is `f\"<name>{name}</name>\"` a security hole?", ["f-strings run code","It is only slow","XML forbids variables","The name can contain tags and add elements of its own"], 3, "It is injection. The library escapes `<`, `>` and `&`."],
  ["m", "What is XXE?", ["An encoding error","An external entity that makes the parser read files or addresses","A very large attribute","An error in the schema"], 1, "`<!ENTITY x SYSTEM \"file:///etc/passwd\">`. In ElementTree this ends with a ParseError."],
  ["m", "How does billion laughs work?", ["With a very large file","With endless nesting of elements","Entities refer to entities, and each level multiplies the text","With many requests at the same time"], 2, "A few hundred characters become gigabytes, so a limit on the file size does not help."],
  ["m", "What does expat do against billion laughs since 2.4.1?", ["It stops if the output is more than 100 times the input and more than 8 MB","It forbids every entity","It limits the depth to 10","Nothing"], 0, "Below 8 MB the text still passes. Refusing the document type is better."],
  ["m", "Which measure stops XXE and billion laughs at the same time?", ["A regular expression that looks for `file://`","A limit on the file size","A schema","Refusing every document type (DOCTYPE)"], 3, "Both need entities, and these are defined in the document type."],
  ["o", `import xml.etree.ElementTree as ET
p = ET.fromstring("<p>a<b>c</b>d<b/>e</p>")
print(p.text, p[0].tail, p[1].text, p[1].tail, "".join(p.itertext()))`, ["a d None e acde","acde d None e acde","a c d e acde","a d  e ace"], 0, "The text of p ends at the first child. The rest hangs on the children as tails."],
  ["o", `import xml.etree.ElementTree as ET
r = ET.fromstring('<a xmlns="urn:x" n="1"><b/></a>')
print(r.tag, r.find("b"), r.find("{*}b") is not None, r.get("n"))`, ["a None True 1","{urn:x}a None True 1","{urn:x}a None False None","{urn:x}a <Element 'b'> True 1"], 1, "The namespace is part of the name of elements, but not of attributes without a prefix."],
  ["o", `import xml.etree.ElementTree as ET
r = ET.fromstring("<a><b>1</b><c><b>2</b></c><b>3</b></a>")
print([e.text for e in r.findall("b")], [e.text for e in r.iter("b")], r.find("b[2]").text)`, ["['1', '2', '3'] ['1', '2', '3'] 2","['1', '3'] ['1', '3'] 3","['1', '3'] ['1', '2', '3'] 3","['1', '3'] ['1', '2', '3'] 2"], 2, "`findall(\"b\")` sees direct children, `iter` all levels. `b[2]` is the second b among them."],
  ["o", `import xml.etree.ElementTree as ET
r = ET.fromstring("<o><n/><m>5</m></o>")
print(r.find("n").text, repr(r.findtext("n")), r.findtext("x"), r.findtext("x", "0"), r.findtext("m") * 2)`, ["'' '' None 0 55","None None None 0 10","None '' '' 0 55","None '' None 0 55"], 3, "Empty: `.text` is None, `findtext` gives an empty text. Values are texts, so 55."],
  ["o", `import xml.etree.ElementTree as ET
r = ET.fromstring("<a><b/></a>")
b = r.find("b")
print(b is not None, len(b), len(r), r.find("c") is None)`, ["True 0 1 True","False 0 1 True","True 1 1 False","True 0 2 True"], 0, "`len` counts the children. The element exists although it is empty."],
  ["o", `import xml.etree.ElementTree as ET
p = ET.fromstring("<p>x<i>y</i>z</p>")
p.remove(p.find("i"))
print(ET.tostring(p, encoding="unicode"))`, ["<p>xz</p>","<p>x</p>","<p>xyz</p>","<p />"], 1, "The z is the tail of `i` and goes with it."],
  ["o", `import xml.etree.ElementTree as ET
for s in ("<a>1 < 2</a>", "<a>1 &lt; 2</a>", "<a><![CDATA[1 < 2]]></a>"):
    try:
        print(ET.fromstring(s).text, end=" | ")
    except ET.ParseError:
        print("error", end=" | ")`, ["1 < 2 | 1 < 2 | 1 < 2 |","error | 1 &lt; 2 | 1 < 2 |","error | 1 < 2 | 1 < 2 |","error | 1 < 2 | <![CDATA[1 < 2]]> |"], 2, "A bare `<` is forbidden. Escaped or in CDATA the text is the same afterwards."],
  ["o", `import io
import xml.etree.ElementTree as ET
f = io.BytesIO(b"<r><i>1</i><i>2</i></r>")
print([(e, el.tag) for e, el in ET.iterparse(f)])`, ["[('start', 'r'), ('end', 'i'), ('end', 'i')]","[('end', 'r'), ('end', 'i'), ('end', 'i')]","[('start', 'i'), ('start', 'i'), ('start', 'r')]","[('end', 'i'), ('end', 'i'), ('end', 'r')]"], 3, "Without `events` only `end` is reported, and the root ends last."],
  ["o", `import xml.etree.ElementTree as ET
r = ET.Element("a", k="1")
ET.SubElement(r, "b").text = "x & y"
print(ET.tostring(r, encoding="unicode"), len(r))`, ["<a k=\"1\"><b>x &amp; y</b></a> 1","<a k=\"1\"><b>x & y</b></a> 1","<a k=\"1\">x &amp; y<b /></a> 0","<a k=\"1\"><b>x &amp; y</b></a> 2"], 0, "`SubElement` returns the child, so the text belongs to b. Escaping happens when writing."],
  ["o", `import xml.etree.ElementTree as ET
try:
    ET.fromstring('<!DOCTYPE a [<!ENTITY x SYSTEM "file:///etc/passwd">]><a>&x;</a>')
except Exception as e:
    print(type(e).__name__, isinstance(e, ValueError), isinstance(e, SyntaxError))`, ["ValueError True False","ParseError False True","ParseError True False","FileNotFoundError False False"], 1, "ElementTree does not fetch it. ParseError is derived from SyntaxError, so `except ValueError` misses it."],
  ["o", `import xml.etree.ElementTree as ET
a = ET.fromstring('<a x="1" y="2"/>')
b = ET.fromstring("<a  y='2' x='1'></a>")
print(a == b, a.attrib == b.attrib, ET.canonicalize(ET.tostring(a)) == ET.canonicalize(ET.tostring(b)))`, ["True True True","False False True","False True True","False True False"], 2, "Elements compare by identity. For the contents compare the canonical form."],
  ["o", `from xml.sax.saxutils import escape, quoteattr
print(escape("a < b & c"), quoteattr("x"), escape("&lt;"))`, ["a &lt; b & c \"x\" &lt;","a &lt; b &amp; c \"x\" &amp;lt;","a &lt; b &amp; c x &lt;","a < b & c 'x' &amp;lt;"], 1, "`quoteattr` adds the quotes. Whoever escapes twice gets `&amp;lt;`."],
  ["t", "Explain XXE: how does it work, what can be reached with it, and how do Python’s parsers behave?", "An XML document can define entities in its document type, and an external entity points to a file or an address. A parser that resolves it inserts the contents. If the program shows the text somewhere, the attacker reads files of the server; with http addresses it reaches services inside the network, such as the metadata service of a cloud. ElementTree does not fetch external entities and raises a ParseError, xml.sax has ignored them since 3.7.1, lxml resolved local files by default before version 5. I refuse every document type, with defusedxml or a small TreeBuilder, and do not rely on defaults."],
  ["t", "What is billion laughs, and why is a limit on the upload size not enough?", "It is an attack with entities that use each other: the first is a short word, the second ten times the first, the third ten times the second. With ten levels a file of about 500 characters becomes three gigabytes of text in memory. The size of the file says nothing about the size of the result, so a limit on the upload does not help. Expat since 2.4.1 stops if the output is more than a hundred times the input and above 8 MB, but many parallel requests just below that still hurt. As data between companies need no document type, I refuse it altogether."],
  ["t", "How do you process an XML file of 4 GB?", "With iterparse. I fetch the root with the first start event, and at each end event of a record I turn the element into a checked object, hand it on, and then call root.clear(), so that finished records do not stay in the tree. That keeps memory constant. The records go into the database in blocks, with an upsert by their number, so that a second run is harmless. A file that breaks off raises a ParseError only at the end, so I decide beforehand whether the part before may stay, or load everything into a staging table. At the end I compare count and sum."],
  ["t", "`find` returns None although you see the element in the file. What do you check?", "First I print root.tag. If there is an address in braces, the file has a namespace, and every name belongs to it, so I search with a dictionary of abbreviations, or with `{*}name` for a quick look. Next I check the depth: a path without `.//` sees only direct children, and the name of the element itself does not belong in it. Then spelling and case, since XML distinguishes them. Finally I look at whether it really is the same file. Afterwards I write a test with a sample file of the partner, so that a change of the namespace is noticed."],
  ["t", "What is the difference between `text` and `tail`, and where do you notice it?", "`text` is what stands between the start of an element and its first child, `tail` what stands between its end and the next element. ElementTree has no nodes of its own for text, so mixed content is spread over both. I notice it with paragraphs that contain bold words: reading only `p.text` loses the rest, and itertext() collects everything. I also notice it when removing elements, since the tail goes along, and in indented files, where line breaks and blanks appear as text or tail. In pure data files I ignore the tails."],
  ["t", "Why do you not build XML from strings, and what remains to be done if you use the library?", "With strings an ampersand in a company name breaks the file, and a value with tags adds elements, for example a second price. That is injection, just as with SQL. ElementTree gets the values separately and escapes them. What remains: texts and attributes must be str, so I format numbers and dates on purpose; control characters such as \\x00 are forbidden in XML 1.0, and ElementTree writes them without an error, so I remove them. For files I set encoding and declaration, for namespaces register_namespace. If there is a schema, I check my output against it before sending."],
  ["t", "When do you take lxml instead of ElementTree?", "When I need something that ElementTree does not have: full XPath with functions and comparisons, checking against an XSD, XSLT, the way to the parent of an element, or good messages with line numbers. The interface is nearly the same, so changing is easy. The price is a package with a C library that must be available for the platform and be kept up to date because of security gaps. With foreign files I look at the options of its parser: resolve_entities off, no_network on, and huge_tree not switched on. For simple reading and writing the standard library is enough."],
  ["t", "How do you treat missing and empty elements in an import?", "I distinguish three cases: the element is missing, it is there but empty, and it contains only blanks. `find` gives None for the first; for the second `.text` is None; `findtext` gives None or an empty text. I never test an element with a bare `if`, because one without children counts as false. In one function per record I decide for each field: required, optional, or with a default. Texts are stripped, and an error names the record and the field. What an empty element means I ask the partner: it can mean “no value” or “please delete”."],
  ["t", "A partner offers a SOAP interface with a WSDL. How do you go about it?", "The WSDL describes functions and types, so I do not write the envelopes by hand. With the package zeep I load the WSDL, preferably from a copy in the project, so that the start does not depend on the partner’s server, and call the functions like Python methods. I wrap it in a small class of my own that takes and returns my objects, sets time limits, and turns SOAP faults into my exceptions. Then the rest of the program does not know about SOAP, and tests use a replacement. For searching for errors I record sent and received messages without secrets."],
  ["t", "Why should XML not be read with regular expressions?", "Because the same content may be written in many ways. The order of attributes, single or double quotes, blanks in tags, prefixes, self-closing elements, CDATA, comments and entities can all change without changing the meaning, and nesting cannot be described with a regular expression anyway. The expression works with the sample file and breaks when the partner updates their software. It also finds things in comments and misses things in another encoding. A parser takes two lines and reports a broken file with line and column instead of silently giving half of it."],
  ["c", "Orders from a namespace", "Write `parse(data)`: `data` are bytes with a root `orders` in the namespace `urn:shop:v2`. Return a list of dictionaries `{\"id\": int, \"customer\": str, \"items\": {sku: number}, \"note\": str or None}`. The same `sku` twice is added up. `note` is `None` if the element is missing, otherwise the text without blanks at the ends (empty: `\"\"`); it may contain further elements, whose text counts too. If `id` or `customer` is missing or empty, raise a `ValueError` that contains the position of the order (from 1) and the name of the field. A wrong root or broken XML is a `ValueError` too.", `import xml.etree.ElementTree as ET

def parse(data):
    root = ET.fromstring(data)
    return [{"id": int(o.get("id")), "customer": o.find("customer").text} for o in root.findall("order")]`, `def doc(inner, ns="urn:shop:v2", root="orders", p=""):
    x = f"xmlns:{p}" if p else "xmlns"
    q = p + ":" if p else ""
    return f'<?xml version="1.0" encoding="iso-8859-1"?><{q}{root} {x}="{ns}">{inner}</{q}{root}>'.encode("iso-8859-1")
A = '<order id="7"><customer> Müller &amp; Co </customer><item sku="A">2</item><item sku="B">1</item><item sku="A">3</item><note> pay <b>today</b> please </note></order>'
r = parse(doc(A))
assert r == [{"id": 7, "customer": "Müller & Co", "items": {"A": 5, "B": 1}, "note": "pay today please"}], r
r = parse(doc('<x:order id="1"><x:customer>Ann</x:customer><x:note/></x:order><x:order id="2"><x:customer>Bo</x:customer></x:order>', p="x"))
assert [o["note"] for o in r] == ["", None], r
assert r[1]["items"] == {} and parse(doc("")) == []
for inner, words in ((A + "<order><customer>x</customer></order>", ("2", "id")), ('<order id="1"><customer> </customer></order>', ("1", "customer")), ('<order id="1"/>', ("1", "customer"))):
    try:
        parse(doc(inner))
    except ValueError as e:
        assert all(w in str(e) for w in words), e
    else:
        raise AssertionError(inner)
for bad in (doc(A, ns="urn:other"), doc(A, root="order"), doc(A)[:-3], b""):
    try:
        parse(bad)
    except ValueError:
        pass
    else:
        raise AssertionError(bad)`, `import xml.etree.ElementTree as ET

URI = "urn:shop:v2"
NS = {"s": URI}

def parse(data):
    try:
        root = ET.fromstring(data)
    except ET.ParseError as e:                           # a SyntaxError, not a ValueError
        raise ValueError(f"broken XML: {e}") from e
    if root.tag != f"{{{URI}}}orders":
        raise ValueError(f"unexpected root {root.tag}")
    result = []
    for n, el in enumerate(root.iterfind("s:order", NS), 1):
        id_ = (el.get("id") or "").strip()
        customer = (el.findtext("s:customer", "", NS)).strip()
        for name, value in (("id", id_), ("customer", customer)):
            if not value:
                raise ValueError(f"order {n}: {name} is missing")
        items = {}
        for item in el.iterfind("s:item", NS):
            items[item.get("sku")] = items.get(item.get("sku"), 0) + int(item.text)
        note = el.find("s:note", NS)
        result.append({"id": int(id_), "customer": customer, "items": items,
                       "note": None if note is None else "".join(note.itertext()).strip()})
    return result`],
  ["c", "Dictionary to XML and back", "Write `to_xml(name, value)`: returns an `Element`. A dictionary becomes children, a list becomes several children with the same name (`{\"item\": [1, 2]}` gives two `<item>`), `None` an empty element, `True` and `False` become `true` and `false`, everything else `str(value)`. Control characters that XML 1.0 forbids are removed (all below `\\x20` except tabulator, `\\n` and `\\r`). And `to_dict(el)`: the way back, with texts as values: an element without children gives its text or `None`, otherwise a dictionary; names that occur several times become a list.", `import xml.etree.ElementTree as ET

def to_xml(name, value):
    el = ET.Element(name)
    el.text = value
    return el

def to_dict(el):
    return {child.tag: child.text for child in el}`, `import xml.etree.ElementTree as ET
def text(el): return ET.tostring(el, encoding="unicode")
assert text(to_xml("a", 5)) == "<a>5</a>" and text(to_xml("a", None)) == "<a />"
assert text(to_xml("a", True)) == "<a>true</a>" and text(to_xml("a", False)) == "<a>false</a>" and text(to_xml("a", 0)) == "<a>0</a>"
d = {"id": 7, "name": "A & <B>", "item": [1, {"sku": "x"}, None], "empty": [], "sub": {"x": 1.5}}
el = to_xml("order", d)
assert text(el) == "<order><id>7</id><name>A &amp; &lt;B&gt;</name><item>1</item><item><sku>x</sku></item><item /><sub><x>1.5</x></sub></order>", text(el)
back = to_dict(ET.fromstring(text(el)))
assert back == {"id": "7", "name": "A & <B>", "item": ["1", {"sku": "x"}, None], "sub": {"x": "1.5"}}, back
assert to_xml("a", "x\\x00\\x0by\\tz\\n").text == "xy\\tz\\n"
ET.fromstring(text(to_xml("a", "".join(map(chr, range(256))))))
assert to_dict(ET.fromstring("<a>x</a>")) == "x" and to_dict(ET.fromstring("<a/>")) is None
assert to_dict(ET.fromstring("<a><b/><b/><b>1</b></a>")) == {"b": [None, None, "1"]}
assert to_dict(ET.fromstring("<a>\\n  <b>1</b>\\n</a>")) == {"b": "1"}`, `import re
import xml.etree.ElementTree as ET

FORBIDDEN = re.compile("[\\x00-\\x08\\x0b\\x0c\\x0e-\\x1f]")

def to_xml(name, value):
    el = ET.Element(name)
    if isinstance(value, dict):
        for key, v in value.items():
            for one in v if isinstance(v, list) else [v]:
                el.append(to_xml(key, one))
    elif isinstance(value, bool):
        el.text = str(value).lower()
    elif value is not None:
        el.text = FORBIDDEN.sub("", str(value))
    return el

def to_dict(el):
    if len(el) == 0:
        return el.text
    out, several = {}, set()
    for child in el:
        value = to_dict(child)
        if child.tag not in out:
            out[child.tag] = value
        elif child.tag in several:
            out[child.tag].append(value)
        else:
            out[child.tag] = [out[child.tag], value]
            several.add(child.tag)
    return out`],
  ["c", "Read large and foreign files", "Write a generator `records(f, tag, limit=100_000)`: reads the binary file `f` piece by piece with `f.read(n)` and yields for each element `tag` a dictionary of its direct children, `{name: text}`. Use `ET.XMLPullParser` or `ET.iterparse`. Finished records must be removed from the root. As soon as an element between two records has more than `limit` characters in the file, or more precisely: as soon as more than `limit` bytes were read since the last finished record, raise a `ValueError`. A document type (`<!DOCTYPE`) is refused with a `ValueError` too, before any record is yielded; a plain search for the bytes in the part before the root element is enough here. Broken XML is a `ValueError`, after the records before it have been yielded.", `import xml.etree.ElementTree as ET

def records(f, tag, limit=100_000):
    root = ET.fromstring(f.read())
    for el in root.iter(tag):
        yield {c.tag: c.text for c in el}`, `import io
class F(io.BytesIO):
    total = 0
    def read(self, n=-1):
        assert n is not None and 0 < n <= 65_536, "read in pieces"
        data = super().read(n)
        self.total += len(data)
        return data
small = b'<?xml version="1.0"?><r><o><a>1</a><b/></o><x/><o><a>2</a></o></r>'
assert list(records(F(small), "o")) == [{"a": "1", "b": None}, {"a": "2"}]
many = b"<r>" + b"".join(b"<o><a>%d</a></o>" % i for i in range(60_000)) + b"</r>"
f = F(many)
g = records(f, "o")
assert next(g) == {"a": "0"} and f.total <= 200_000, "do not read everything first"
assert sum(int(r["a"]) for r in g) == sum(range(1, 60_000))
def fails(data, tag="o", **kw):
    got = []
    try:
        for r in records(F(data), tag, **kw):
            got.append(r)
    except ValueError:
        return got
    raise AssertionError("ValueError expected")
assert fails(b'<!DOCTYPE r [<!ENTITY x "h">]><r><o><a>&x;</a></o></r>') == []
assert fails(b"<r><o><a>1</a></o><o>") == [{"a": "1"}]
assert fails(b"<r><o><a>1</a></o><o></r>") == [{"a": "1"}]
assert fails(b"") == []
assert len(fails(b"<r><o><a>1</a></o>" + b"<o><a>" + b"x" * 500_000 + b"</a></o></r>", limit=100_000)) == 1
assert list(records(F(b"<r><o><a>" + b"x" * 90_000 + b"</a></o></r>"), "o"))[0]["a"] == "x" * 90_000`, `import xml.etree.ElementTree as ET

def records(f, tag, limit=100_000):
    parser = ET.XMLPullParser(["start", "end"])
    root, since, head = None, 0, b""
    try:
        while data := f.read(8192):
            if root is None:
                head += data
                if b"<!DOCTYPE" in head:
                    raise ValueError("document type is not allowed")
            since += len(data)
            parser.feed(data)
            for event, el in parser.read_events():
                if root is None:
                    root = el
                elif event == "end" and el.tag == tag:
                    since = 0
                    yield {child.tag: child.text for child in el}
                    root.clear()
            if since > limit:
                raise ValueError(f"no complete record in {limit:,} bytes")
        parser.close()
    except ET.ParseError as e:
        yield from ({c.tag: c.text for c in el} for event, el in left(parser) if event == "end" and el.tag == tag)
        raise ValueError(f"broken XML: {e}") from e

def left(parser):                                        # events that came before the error
    try:
        yield from parser.read_events()
    except ET.ParseError:
        return`],
],
/* == end xml-python == */
/* == binary-formats == */
'binary-formats': [
  ["m", "Why is a list of 10,000 similar records long as JSON?", ["Because of the blanks","The names are repeated in each record, and numbers are written as text","JSON stores types","Because of the encoding UTF-8"], 1, "Exactly this repetition is what gzip removes well."],
  ["m", "What should you try before you change the format of large files?", ["Compression, for example gzip","Shorter names","More threads","base64"], 0, "For 10,000 orders JSON, MessagePack and Protobuf were nearly equal after gzip."],
  ["m", "How does MessagePack relate to a schema?", ["It needs a `.proto` file","It stores the schema at the end","It needs none: names and types are in the data","It replaces names by numbers"], 2, "The data describe themselves, like JSON. So the names still cost bytes."],
  ["m", "What does `msgpack.unpackb(msgpack.packb((1, 2)))` return?", ["`(1, 2)`","`{1, 2}`","A TypeError","`[1, 2]`"], 3, "There is only one type for sequences. The same happens with JSON."],
  ["m", "msgpack is slower than `json` in your service. What do you check first?", ["Whether the C part is there: `msgpack.Packer.__module__`","Whether the names are too long","Whether `strict_map_key` is on","The version of the schema"], 0, "Without the C part, a version in pure Python steps in without a word."],
  ["m", "What identifies a field in the bytes of Protobuf?", ["Its name","Its position in the message","Its number from the schema","A hash of name and type"], 2, "Therefore renaming is free on the wire, and using a number again is dangerous."],
  ["m", "What does `reserved 2;` in a .proto file do?", ["It makes field 2 required","`protoc` refuses to use the number 2 again","It hides field 2 in the output","It reserves memory"], 1, "This is how you delete a field. Use `reserved \"name\";` for the name as well."],
  ["m", "An old reader gets a message with the new field 5. What does it do?", ["It raises a DecodeError","It takes the value for field 4","It stops at field 5","It skips the field, because the kind says how long it is"], 3, "And it keeps the field when passing the message on (since 3.5)."],
  ["m", "What does “backward compatible” mean?", ["New code reads old data","Old code reads new data","Both have the same schema","The data can be read backwards"], 0, "The other direction, old code reads new data, is called forward compatible. When services are updated one by one you need both."],
  ["m", "How many bytes does `Order(id=0, name=\"\").SerializeToString()` have in proto3?", ["4","2","0","20"], 2, "Default values are not sent. The reader puts them in again."],
  ["m", "“No discount” and “not given” must be told apart. What do you write?", ["`int32 discount = 6;` and test for 0","`optional int32 discount = 6;` and `HasField(\"discount\")`","`required int32 discount = 6;`","`reserved 6;`"], 1, "Without `optional` a zero is not sent and cannot be distinguished. `required` does not exist in proto3."],
  ["m", "Why do frequent fields get numbers from 1 to 15?", ["They are read first","Higher ones are forbidden","They are sorted","Their key fits into one byte"], 3, "From 16 on the key `number * 8 + kind` needs two bytes."],
  ["m", "You write two Protobuf messages directly one after the other. What does the reader get?", ["One single message in which both are mixed","Two messages","A DecodeError","Only the first one"], 0, "There is no end sign. Put the length in front of each message."],
  ["m", "`price` was in euros and is now to be in cents. What do you do?", ["Change the value and inform everybody","Change the type to `int64`","Add a new field `price_cents` with a new number, and fill both for a while","Use the same number with a new name"], 2, "No tool notices a changed unit. Old messages would be a hundred times too small."],
  ["m", "Which numbers should be `sint32` instead of `int32`?", ["Very large ones","Those that are often negative","Those that are often zero","Keys"], 1, "A negative `int32` takes ten bytes. `sint32` alternates positive and negative, so small values stay short."],
  ["m", "What does msgspec use as the schema?", ["A `.proto` file","The first message","A JSON file","The type annotations of a class"], 3, "`msgspec.json.decode(data, type=Order)` decodes and checks in one pass."],
  ["m", "Decoding Protobuf took 17 ms, decoding and reading all fields 66 ms. Why?", ["Each access creates a Python object","The bytes are read four times","The schema is loaded again","Because of the garbage collector alone"], 0, "So measure all the way to the object that your program works with."],
  ["m", "Which format suits analysis over a few columns of millions of rows?", ["MessagePack","Protobuf","Parquet","JSON Lines"], 2, "It stores by columns, compressed, and reads only what is needed."],
  ["m", "A queue is to change from JSON to Protobuf without a break. What comes first?", ["The senders change","The queue is emptied","Both change at the same second","The readers learn both formats and distinguish by content type"], 3, "After that the senders change, and at the end the old way is removed."],
  ["m", "What should the first value of an enum in proto3 mean?", ["The most frequent state","“Unspecified”, with the value 0","The final state","An error with the value -1"], 1, "A missing value arrives as 0. If that were `PAID`, a missing field would be a paid order."],
  ["o", `import struct
print(struct.pack("<I", 5), len(struct.pack("<I", 5) + b"hello"))`, ["b'\\x05\\x00\\x00\\x00' 9","b'\\x00\\x00\\x00\\x05' 9","b'5' 6","b'\\x05' 6"], 0, "`<` means the lowest byte first, `I` four bytes. This is how a length stands in front of a message."],
  ["o", `n = 300
print(f"{n & 127 | 128:02x} {n >> 7:02x}")`, ["2c 01","01 2c","ac 02","ac 01"], 2, "The lowest seven bits with the sign “more follows”, then the rest: a varint."],
  ["o", `key = 0x1a
print(key >> 3, key & 7)`, ["2 3","3 2","1 10","26 0"], 1, "Key = number · 8 + kind. So field 3, kind 2: length, then bytes."],
  ["o", `import json
a = {"id": 7, "tags": ["x"]}
print(len(json.dumps(a)), len(json.dumps(a, separators=(",", ":"))))`, ["24 24","21 24","24 18","24 21"], 3, "Without `separators` a blank follows each comma and colon."],
  ["o", `import json
old = {"id": int, "name": str}
data = json.loads('{"id": 1, "name": "Ann", "note": "x"}')
print({k: t(data[k]) for k, t in old.items()})`, ["{'id': 1, 'name': 'Ann'}","{'id': 1, 'name': 'Ann', 'note': 'x'}","{'id': '1', 'name': 'Ann'}","KeyError: 'note'"], 0, "The reader takes what it knows and ignores the rest. This is forward compatible."],
  ["o", `import zlib
small = b'{"id":7}'
large = small * 1000
print(len(zlib.compress(small)) > len(small), len(zlib.compress(large)) < len(large) / 50)`, ["False True","True False","True True","False False"], 2, "Small messages become longer through compression, repetitions become very short."],
  ["o", `import struct
for x in (127, 128):
    try:
        print(struct.pack("b", x), end=" ")
    except struct.error:
        print("error", end=" ")`, ["b'\\x7f' b'\\x80'","b'\\x7f' error","error error","b'127' b'128'"], 1, "`b` is a byte with a sign: −128 to 127. `B` would go up to 255."],
  ["o", `import io, struct
f = io.BytesIO(struct.pack("<I", 2) + b"ab" + struct.pack("<I", 0) + struct.pack("<I", 1) + b"c")
out = []
while h := f.read(4):
    out.append(f.read(struct.unpack("<I", h)[0]))
print(out)`, ["[b'ab', b'c']","[b'ab']","[b'ab', None, b'c']","[b'ab', b'', b'c']"], 3, "An empty message is a message too: with a length in front it is preserved."],
  ["o", `def zigzag(n):
    return n * 2 if n >= 0 else -n * 2 - 1
print([zigzag(n) for n in (0, -1, 1, -2, 2)])`, ["[0, 1, 2, 3, 4]","[0, -2, 2, -4, 4]","[0, 2, 1, 4, 3]","[0, 1, 1, 2, 2]"], 0, "This is how `sint32` works: numbers near zero stay small, whatever their sign."],
  ["o", `import base64, json
raw = bytes(300)
text = base64.b64encode(raw).decode()
try:
    json.dumps(raw)
except TypeError:
    print(len(text), base64.b64decode(text) == raw)`, ["300 True","600 True","400 True","400 False"], 2, "JSON knows no bytes. Three bytes become four letters: a third more."],
  ["o", `a = {"id": 1, "tags": ["x"]}
b = {"id": 2, "tags": ["y"], "note": "n"}
m = {k: a.get(k, []) + v if isinstance(v, list) else v for k, v in b.items()}
print(m)`, ["{'id': 1, 'tags': ['x'], 'note': 'n'}","{'id': 2, 'tags': ['x', 'y'], 'note': 'n'}","{'id': 2, 'tags': ['y'], 'note': 'n'}","{'id': 3, 'tags': ['x', 'y'], 'note': 'n'}"], 1, "This is what Protobuf does with two messages without a length between them: the last single value wins, lists are joined."],
  ["o", `x = 1_700_000_000
print(len(str(x)), (x.bit_length() + 7) // 8, (x.bit_length() + 6) // 7)`, ["10 8 10","13 4 5","10 5 4","10 4 5"], 3, "Ten characters as text, four bytes as a fixed number, five as a varint with seven bits each."],
  ["t", "Why does a team choose Protobuf instead of JSON, and what speaks against it?", "The most important reason is the agreement: the schema is a file in Git from which every language generates its classes, and there are clear rules for changes, so that old and new versions of services run side by side. The messages are also smaller, about a third in our example, and no text has to be searched. Against it: people cannot read the messages without tools and schema, browsers do not speak it by themselves, the build gets another step, and in Python the gain in speed is limited, as creating objects dominates. For public APIs I stay with JSON."],
  ["t", "Which changes to a Protobuf schema are safe, and which are not?", "Safe is a new field with a new number, as old readers skip it and new readers see the default for old messages. Renaming is safe on the wire, but changes the JSON form and the code. Deleting is possible if number and name are reserved. Not safe: using a number again, since old bytes then land in the wrong field without an error; changing the type to another kind; changing the meaning, for example from euros to cents. In such cases I add a new field, fill both for a while and remove the old one later. A tool such as `buf breaking` checks this in the pipeline."],
  ["t", "Explain how a Protobuf message is built from bytes.", "It is a sequence of fields. Each begins with a key, a varint made of the field number times eight plus the kind: 0 for numbers as varints, 2 for things with a length, that is texts, bytes, nested messages, and 1 and 5 for fixed eight and four bytes. A varint has seven bits per byte, and the top bit says whether more follow, so small numbers are short: 300 becomes ac 02. Names are not included, defaults are not sent, and there is no end sign. Because the kind is known, a reader can skip fields that it does not know."],
  ["t", "What is the problem with default values in proto3, and how do you solve it?", "Fields with their default value are not sent. The reader sees 0 or an empty text and cannot tell whether the sender meant this or did not set the field, perhaps because it is older. In a partial update this is dangerous: a missing discount would be stored as zero. I mark such fields with `optional`, and then HasField says whether they were set. For enums the value 0 is called UNSPECIFIED, so that a missing value never means something real. For partial updates there is also a field mask that lists what is meant."],
  ["t", "How do MessagePack and Protobuf differ, and when do you take which?", "MessagePack stores the same structure as JSON in binary form. Names and types are in the data, so no schema is needed, and changing from JSON takes a few lines, but it is only moderately smaller, and nobody guarantees the shape. Protobuf needs a schema and generated code, sends numbers instead of names, is smaller, and has rules for changes. I take MessagePack for caches and between parts of one system that are deployed together, preferably with a check through msgspec or Pydantic. Protobuf I take when several teams or languages are involved, or when gRPC is used."],
  ["t", "You measured that a new format decodes five times faster, but the service did not become faster. What could be the reason?", "First, decoding may have been a small part: if a request takes 40 ms and 2 of them are JSON, at most 2 can be saved. Second, the measurement may have ended too early: some libraries create the Python objects only at the access, so I have to measure up to the object that the program works with. Third, afterwards the data may still be converted into Pydantic models or ORM objects, which costs more than reading the bytes. So I use a profiler on the real service, look at the share, and only then decide. Smaller messages can still help with network and storage costs."],
  ["t", "How do you store many binary messages in one file so that it can be read safely?", "Each message gets its length in front, as four bytes or a varint, since Protobuf has no end sign. When reading I compare the length with a maximum before I reserve memory, and I check that really as many bytes came; otherwise the file was cut off. At the start of the file stand a mark, the version of the format and which schema was used. For long files I write blocks with a checksum, so that damage is noticed and only one block is lost. Before I build all this myself, I look at whether Avro or Parquet does it already."],
  ["t", "What does msgspec do differently from `json.loads` followed by Pydantic?", "With json.loads a tree of dictionaries and lists is built first, and then a second step checks it and builds objects. msgspec knows the type before it reads, and creates the object directly while decoding, with the check in the same pass; that saves the dictionaries. An error names the place, such as `$.tags[1]`. The schema is an ordinary class with annotations. Pydantic, whose core is written in Rust and can also read JSON directly, offers more: converters, checks of your own, settings, integration into FastAPI. I take msgspec where many simple messages have to go through quickly."],
  ["t", "How do you change the format of messages in a running queue without losing any?", "In small steps, each of which can be undone. First, all readers learn both formats and decide by a content type in the header of the message, not by guessing. When every reader is updated, the senders change one after the other, and I watch the errors and the dead letter queue. Old messages may still be in the queue or be replayed from an archive, so the old way stays until their time has run out. Then I remove it. The same order applies to new fields: first the readers understand them, then the senders fill them."],
  ["t", "Why should the schema be stored together with archived binary data?", "Without a schema the bytes of Protobuf contain only numbers and lengths. Whether field 2 is a name or a coupon, and whether a number means euros or cents, stands only in the schema of that time. In five years the repository may have moved and the field may be deleted. So I store the schema or a reference to a fixed version with the file. Avro does this by itself: the schema is in the head of the file, or messages carry an ID for a registry. Parquet also contains names and types. With JSON the names are there, but not the units, so a description belongs there too."],
  ["c", "Varints", "Write `encode(n)` and `decode(data, i=0)`. `encode` returns a varint as bytes for `n >= 0`: seven bits per byte, the lowest ones first, the top bit is set if more follow; for negative numbers a `ValueError`. `decode` returns `(number, next position)`. If the data end in the middle, or if the varint is longer than ten bytes, raise a `ValueError`. And `zigzag(n)` with `unzigzag(n)`: 0, −1, 1, −2, 2 … become 0, 1, 2, 3, 4 … and back.", `def encode(n):
    return bytes([n])

def decode(data, i=0):
    return data[i], i + 1

def zigzag(n):
    return n

def unzigzag(n):
    return n`, `assert encode(0) == b"\\x00" and encode(127) == b"\\x7f" and encode(128) == b"\\x80\\x01" and encode(300) == b"\\xac\\x02"
assert decode(b"\\xac\\x02") == (300, 2) and decode(b"xx\\x05y", 2) == (5, 3)
for n in (0, 1, 127, 128, 16_383, 16_384, 2**32, 2**64 - 1):
    b = encode(n)
    assert decode(b + b"\\xff") == (n, len(b)), n
    assert len(b) == max(1, (n.bit_length() + 6) // 7)
for bad in (b"", b"\\x80", b"\\xff\\xff", b"\\x80" * 10 + b"\\x01"):
    try:
        decode(bad)
    except ValueError:
        pass
    else:
        raise AssertionError(bad)
try:
    encode(-1)
except ValueError:
    pass
else:
    raise AssertionError("negative")
assert [zigzag(n) for n in (0, -1, 1, -2, 2)] == [0, 1, 2, 3, 4]
assert all(unzigzag(zigzag(n)) == n for n in range(-1000, 1000)) and unzigzag(zigzag(-2**63)) == -2**63`, `def encode(n):
    if n < 0:
        raise ValueError("negative")
    out = bytearray()
    while n > 127:
        out.append(n & 127 | 128)
        n >>= 7
    out.append(n)
    return bytes(out)

def decode(data, i=0):
    n = 0
    for k in range(10):
        if i + k >= len(data):
            raise ValueError("cut off")
        byte = data[i + k]
        n |= (byte & 127) << (7 * k)
        if byte < 128:
            return n, i + k + 1
    raise ValueError("longer than ten bytes")

def zigzag(n):
    return n * 2 if n >= 0 else -n * 2 - 1

def unzigzag(n):
    return n // 2 if n % 2 == 0 else -(n + 1) // 2`],
  ["c", "Is the new schema compatible?", "A schema is a dictionary `{number: (name, type)}`, and reserved numbers are a set. Write `problems(old, new, reserved=())`: a list of texts, sorted by number. For each field number: `\"2: removed but not reserved\"` if it is missing in `new` and not in `reserved`; `\"2: reserved but used\"` if it stands in `new` although it is reserved; `\"2: type string -> int32\"` if the type changed, except within the group `int32`, `int64`, `bool`; `\"2: used again, name -> coupon\"` if the type is the same but the name is different, unless the old name is nowhere else and the new name stands in `renamed`, an optional dictionary `{old: new}` as a fourth argument. Type comes before name; report at most one problem per number.", `def problems(old, new, reserved=(), renamed=None):
    return [f"{n}: removed but not reserved" for n in old if n not in new]`, `A = {1: ("id", "int32"), 2: ("name", "string"), 3: ("active", "bool")}
assert problems(A, A) == [] and problems({}, A) == []
assert problems(A, A | {4: ("note", "string")}) == [], "new fields are fine"
B = {1: ("id", "int64"), 3: ("active", "bool")}
assert problems(A, B) == ["2: removed but not reserved"]
assert problems(A, B, {2}) == []
assert problems(A, A, reserved=[2]) == ["2: reserved but used"]
assert problems(A, A | {2: ("name", "int32")}) == ["2: type string -> int32"]
assert problems(A, A | {2: ("coupon", "string")}) == ["2: used again, name -> coupon"]
assert problems(A, A | {2: ("customer", "string")}, renamed={"name": "customer"}) == []
assert problems(A, A | {2: ("customer", "string"), 5: ("name", "string")}, (), {"name": "customer"}) == ["2: used again, name -> customer"], "name lives on elsewhere"
assert problems(A, {3: ("x", "string"), 1: ("id", "string")}) == ["1: type int32 -> string", "2: removed but not reserved", "3: type bool -> string"]
assert problems(B, B | {9: ("z", "bool")}, {9}) == ["9: reserved but used"]`, `SAME = {"int32", "int64", "bool"}

def problems(old, new, reserved=(), renamed=None):
    renamed, found = renamed or {}, []
    names = {name for name, _ in new.values()}
    for n in sorted(old.keys() | new.keys()):
        if n in new and n in reserved:
            found.append(f"{n}: reserved but used")
        elif n not in new:
            if n not in reserved:
                found.append(f"{n}: removed but not reserved")
        elif n in old:
            (a, s), (b, t) = old[n], new[n]
            if s != t and not {s, t} <= SAME:
                found.append(f"{n}: type {s} -> {t}")
            elif a != b and not (renamed.get(a) == b and a not in names):
                found.append(f"{n}: used again, {a} -> {b}")
    return found`],
  ["c", "Messages in a stream", "Data arrive from the network in arbitrary pieces. Write a class `Frames(limit=1_000_000)`: each message has its length in front as four bytes, the lowest first (`\"<I\"`). `feed(data)` returns the list of all messages that are now complete, as `bytes`, and keeps the rest. If a length is greater than `limit`, raise a `ValueError` as soon as the length is known, without waiting for the contents; after that every `feed` raises a `ValueError`. `close()` raises a `ValueError` if an incomplete message is left. And `frame(data)` returns length and contents.", `import struct

def frame(data):
    return data

class Frames:
    def __init__(self, limit=1_000_000):
        self.limit = limit

    def feed(self, data):
        return [data]

    def close(self):
        pass`, `import random, struct
assert frame(b"ab") == b"\\x02\\x00\\x00\\x00ab" and frame(b"") == bytes(4)
messages = [b"first", b"", b"x" * 300, b"\\x00\\x01", b"last"]
whole = b"".join(map(frame, messages))
f = Frames()
assert f.feed(whole) == messages and f.close() is None
for step in (1, 2, 3, 7, 100):
    f, got = Frames(), []
    for i in range(0, len(whole), step):
        got += f.feed(whole[i:i + step])
    f.close()
    assert got == messages, step
f = Frames()
assert f.feed(whole[:-2]) == messages[:-1]
try:
    f.close()
except ValueError:
    pass
else:
    raise AssertionError("incomplete")
f = Frames(limit=10)
assert f.feed(frame(b"x" * 10)) == [b"x" * 10], "the limit itself is allowed"
for data in (struct.pack("<I", 11), b"", b"more"):
    try:
        f.feed(data)
    except ValueError:
        pass
    else:
        raise AssertionError("must refuse, and stay closed")
f, one = Frames(), frame(b"y" * 200_000)
got = []
for i in range(0, len(one), 50):
    got += f.feed(one[i:i + 50])
assert got == [b"y" * 200_000] and type(got[0]) is bytes`, `import struct

def frame(data):
    return struct.pack("<I", len(data)) + data

class Frames:
    def __init__(self, limit=1_000_000):
        self.limit = limit
        self.rest = bytearray()                          # grows without copying each time
        self.broken = False

    def feed(self, data):
        if self.broken:
            raise ValueError("stream is broken")
        self.rest += data
        out, i = [], 0
        while len(self.rest) - i >= 4:
            size, = struct.unpack_from("<I", self.rest, i)
            if size > self.limit:
                self.broken = True
                raise ValueError(f"message with {size:,} bytes refused")
            if len(self.rest) - i < 4 + size:
                break
            out.append(bytes(self.rest[i + 4:i + 4 + size]))
            i += 4 + size
        del self.rest[:i]
        return out

    def close(self):
        if self.rest:
            raise ValueError(f"{len(self.rest)} bytes left over")`],
],
/* == end binary-formats == */
};
