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
};
