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
assert Feed().feed('"a\\u2028b"\\n'.encode()) == ["a\\u2028b"], "only \\\\n is a border"
assert Feed().feed(b"[" * 100_000 + b"\\n5\\n") == [5], "deep nesting is an error too"`, `import json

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
};
