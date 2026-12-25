import { lesson } from '../mk.js';

export default {
/* == pythonic-code == */
'pythonic-code': lesson({
  min: 30,
  learn: ["Explain which protocol stands behind an idiom, not only that it is “nicer”","Replace index loops with `enumerate`, `zip` and unpacking","Choose between EAFP and LBYL with reasons","Keep a `try` block small enough that it hides no bug","Say when a comprehension is right and when a loop is better","Recognise over-clever code and make it boring again"],
  met: ["Input", "Operation", "Result"],
  boxes: [["intent","Intent","user","what you want to say"],["idiom","Idiom","code","the usual form"],["protocol","Protocol","gear","iter, len, bool, get"],["reader","Reader","search","reads it at once"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The review comment", h: "What does “not Pythonic” mean?", 
      p: ["A shop has a function that lists the open orders. It runs, the numbers are right, and still the review says: “not Pythonic”. The loop is `for i in range(len(orders)):`, inside stands `if orders[i].paid == False:`, and the result is collected by hand. The author is annoyed: is this about taste? Sometimes it is. But most of the time there is a reason behind it that can be named, and only then is the comment worth anything.",
          "Pythonic code uses the forms that the language was built for. Other Python developers know them by sight and read them as one word, not letter by letter. That saves them time, and it removes places where bugs live: an index that does not exist cannot be off by one. In this lesson we go through the usual idioms with the order list as the example. For each one we ask what it does, why it is better, and where it ends."],
      c: ["key","Pythonic means: the form that others recognise at once, for a reason you can name."], on: ["reader"], o: {"mem":{"l":"The review comment","c":["for i in range(len(orders))","ask for the reason","for order in orders"],"hl":[2]}},
      f: [["reader","mem","good","ask for the reason"]], note: "open_orders = [o for o in orders if not o.paid]", m: ["for i in range(len(orders))","ask for the reason","for order in orders"] },
    { tag: "THEORY", n: "What stands behind it", h: "Why is `for order in orders` more than shorter?", 
      p: ["`for` asks the object for an iterator with `iter()` and then takes one value after the other. The version with the index asks for two different things: the length, and access by number. A list can do both. A set, a generator, an open file or a database cursor can only do the first. So the short form is not only shorter, it demands less. The function works with everything that can be iterated, and nobody has to change it later.",
          "The same holds for other idioms. `if orders:` asks for the truth of the object, `len(x)` calls `__len__`, `x in y` calls `__contains__`, `with` calls `__enter__` and `__exit__`. An idiom is mostly the public door to a protocol. Your own classes can offer these doors too. A class `Basket` with `__iter__` and `__len__` then feels like a list, and nobody needs to look up whether the method is called `size`, `count` or `getLength`."],
      c: ["key","Demand little: whoever only iterates accepts lists, sets, files and generators."], on: ["protocol"], o: {"mem":{"l":"What stands behind it","c":["orders is a generator","range(len(orders))","TypeError; `for o in orders` works"],"hl":[2]}},
      f: [["protocol","mem","good","range(len(orders))"]], note: "for order in orders: ...   # needs only __iter__", m: ["orders is a generator","range(len(orders))","TypeError; `for o in orders` works"],
      table: [["You write","Python asks for"],["`for x in y`","`__iter__`, then `__next__`"],["`x in y`","`__contains__`, else it iterates"],["`if y:`","`__bool__`, else `__len__`"],["`with y:`","`__enter__` and `__exit__`"],["`y[k]`","`__getitem__`"]] },
    { tag: "CONCEPT", n: "Loops without an index", h: "And if I do need the position?", v: "Python 3.10", 
      p: ["Then let `enumerate` count: `for line, order in enumerate(orders, start=1):`. Number and value come together, and the start is visible. Two lists that belong together are walked with `zip(names, prices)`. It stops silently at the shorter one, and this is a well-known trap: with 5 names and 4 prices the last name is simply lost. Since 3.10 you write `zip(names, prices, strict=True)`, and unequal lengths raise a ValueError.",
          "Unpacking gives names to the parts: `for name, price in rows:` instead of `row[0]` and `row[1]`. `first, *rest = items` separates head and tail, `a, b = b, a` swaps. For dicts there is `.items()`, so that you do not look up each key again. Neighbours come with `itertools.pairwise(days)`, groups of fixed size with `itertools.batched` since 3.12. If you write `i + 1` inside a loop, one of these is probably waiting for you."],
      c: ["key","`enumerate` counts, `zip(strict=True)` pairs, unpacking gives names."], on: ["idiom"], o: {"mem":{"l":"Loops without an index","c":["5 names, 4 prices","zip(names, prices, strict=True)","ValueError instead of a lost row"],"hl":[2]}},
      f: [["idiom","mem","good","zip(names, prices, strict=True)"]], note: "for line, (name, price) in enumerate(zip(names, prices, strict=True), start=1): ...", m: ["5 names, 4 prices","zip(names, prices, strict=True)","ValueError instead of a lost row"] },
    { tag: "CONCEPT", n: "EAFP and LBYL", h: "Ask first, or try and catch?", 
      p: ["There are two styles. LBYL, “look before you leap”: check first, then act, `if \"city\" in user: city = user[\"city\"]`. EAFP, “easier to ask forgiveness than permission”: do it and catch the failure, `try: city = user[\"city\"]` with `except KeyError`. In many languages the second counts as bad style. In Python it is quite normal: even the `for` loop ends with a StopIteration that is caught inside.",
          "EAFP is strong where the check would do the same work as the action, or would have to know too much. Whether a text is a valid number is best known by `int(text)` itself: `\"٣\".isdigit()` is true, `\"-3\".isdigit()` is false, and both can be converted. LBYL is strong where a No is an ordinary case and the check is cheap and clear: `if not items: return 0`. And often neither is needed, because a method has the case built in: `user.get(\"city\", \"\")`."],
      c: ["key","EAFP when only the action itself knows whether it works. LBYL when No is an ordinary case."], on: ["intent"], o: {"mem":{"l":"EAFP and LBYL","c":["\"-3\".isdigit()","the check knows less than int()","False, though int(\"-3\") works"],"hl":[2]}},
      f: [["intent","mem","good","the check knows less than int()"]], note: "try: n = int(text)   except ValueError: n = None", m: ["\"-3\".isdigit()","the check knows less than int()","False, though int(\"-3\") works"] },
    { tag: "PROBLEM", n: "The gap between", h: "Why does exists() before open() not help?", 
      p: ["`if os.path.exists(path): f = open(path)` looks careful. But between the two calls some time passes. In this gap another process can delete the file, and `open` raises all the same. So you need the `except FileNotFoundError` in any case, and then the check in front of it is superfluous. This error has a name, TOCTOU: time of check to time of use. It becomes a security hole when an attacker can swap the file in the gap.",
          "The other direction is the same: “if the file does not exist, create it” can overwrite the file that another process has just written. The answer is an operation that does both in one step: `open(path, \"x\")` creates the file or raises a FileExistsError. `mkdir(exist_ok=True)`, `INSERT … ON CONFLICT` in the database and `dict.setdefault` follow the same idea. As soon as somebody else can touch the thing, a check in advance is only a guess."],
      c: ["warn","With files, databases and other shared things a check in advance is already out of date."], bad: ["protocol"], o: {"mem":{"l":"The gap between","c":["exists() says yes, then the file is deleted","open(path)","FileNotFoundError in spite of the check"],"hl":[2]}},
      f: [["protocol","mem","bad","open(path)"]], note: "with open(path, \"x\") as f: ...   # create, or FileExistsError", m: ["exists() says yes, then the file is deleted","open(path)","FileNotFoundError in spite of the check"] },
    { tag: "PROBLEM", n: "The try that is too wide", h: "Where does the wrong price come from?", 
      p: ["`try: return round(prices[item] * factor(customer), 2)` followed by `except KeyError: return 0`. The author thinks of an unknown item. But `factor` uses a dict as well, and for a new kind of customer it raises a KeyError. This is caught too, and the item costs 0. No log, no error, only a gift for the customer. The mistake is not EAFP. It is that three things stand in the `try` and only one of them was meant.",
          "Put only the line into the `try` that may fail, and the rest into `else`: it runs when nothing was raised, and errors in it are not caught. And catch the narrowest class: `KeyError`, not `Exception`, never a bare `except:`, which also swallows Ctrl+C. If you really want to ignore an error, `contextlib.suppress(FileNotFoundError)` says so openly in one line. A reader then sees that somebody has thought about it."],
      c: ["warn","Everything in the `try` block is under suspicion, also the bug you have not found yet."], bad: ["idiom"], o: {"mem":{"l":"The try that is too wide","c":["factor(\"new\") raises KeyError","except KeyError: return 0","the item is free, and nobody notices"],"hl":[2]}},
      f: [["idiom","mem","bad","except KeyError: return 0"]], note: "try: price = prices[item]   except KeyError: return 0   else: return price * factor(c)", m: ["factor(\"new\") raises KeyError","except KeyError: return 0","the item is free, and nobody notices"] },
    { tag: "TRADE-OFF", n: "What it costs", h: "Is try faster than if?", v: "Python 3.11", 
      p: ["Since 3.11 a `try` that raises nothing costs almost nothing: the compiler puts the jump targets into a table beside the code, and it is read only when something happens. In return, a raised exception is expensive, roughly ten times as much as a dict access, because the object and its traceback have to be built. So the question is how often it fails. If a key is missing in one of a thousand cases, EAFP is fine. If it is missing in every second one, use `get`.",
          "Do not turn this into a rule for everything. For a function that is called a hundred times a day the difference is a few microseconds, and only the reader counts. In a loop over ten million rows you should measure with `timeit`, with data like your real data. Whoever writes “try is faster” into a review without a number has understood the idiom only halfway."],
      c: ["key","A `try` that is not needed is free. A raised exception is not."], on: ["protocol"], o: {"mem":{"l":"What it costs","c":["key missing in 50 % of the rows","try/except KeyError in a hot loop","slower than d.get(key)"],"hl":[2]}},
      f: [["protocol","mem","good","try/except KeyError in a hot loop"]], note: "python -m timeit -s \"d = {}\" \"d.get(1)\"", m: ["key missing in 50 % of the rows","try/except KeyError in a hot loop","slower than d.get(key)"] },
    { tag: "CONCEPT", n: "Comprehensions", h: "When is a list in one line good?", 
      p: ["`[o.total for o in orders if not o.paid]` says in one look: a new list, from these, of that. The loop with `append` says the same in four lines, and the reader must check that nothing else happens in it. That is the real gain: a comprehension promises to build a value and do nothing besides. For `sum`, `any`, `max` and `join` you leave the brackets out, then no list is built: `sum(o.total for o in orders)`.",
          "The limit is reached soon. Two `for` with two conditions, or a conditional expression inside a nested comprehension, and nobody reads it in one go. Then write a loop, or give a part a name. And never use a comprehension for its effect: `[send(o) for o in orders]` builds a list of None only to throw it away, and it hides the most important thing, that mails are being sent. A plain `for` is the honest form."],
      c: ["key","Comprehension: build a value. Loop: do something."], on: ["idiom"], o: {"mem":{"l":"Comprehensions","c":["[send(o) for o in orders]","effect hidden in an expression","a list of None, thrown away"],"hl":[2]}},
      f: [["idiom","mem","good","effect hidden in an expression"]], note: "total = sum(o.total for o in orders if not o.paid)", m: ["[send(o) for o in orders]","effect hidden in an expression","a list of None, thrown away"] },
    { tag: "CONCEPT", n: "One obvious way", h: "How do I know which form is the usual one?", 
      p: ["The Zen of Python (`import this`) says: there should be one, and preferably only one, obvious way to do it. In practice there are always several, but one of them mostly stands in the standard library. Counting is `Counter(words)`, grouping is `defaultdict(list)`, the largest three are `heapq.nlargest(3, xs)`, paths are `Path(\"a\") / \"b.txt\"`, a record is a `@dataclass`. Each of these is known, tested, and says by its name what happens.",
          "So before you write a helper with ten lines, look for five minutes. A linter helps: Ruff knows many of these rules, for example the groups `SIM` (simplify), `UP` (modern syntax), `C4` (comprehensions) and `PERF`. It proposes the usual form and can often change it itself. Then the review does not have to discuss it. What the linter cannot see is whether the names and the structure tell the truth. That remains the work of people."],
      c: ["key","Look into the standard library first, and let a linter do the small idioms."], on: ["idiom"], o: {"mem":{"l":"One obvious way","c":["a loop with if key not in d: d[key] = []","collections has this","defaultdict(list)"],"hl":[2]}},
      f: [["idiom","mem","good","collections has this"]], note: "ruff check --select SIM,UP,C4,PERF", m: ["a loop with if key not in d: d[key] = []","collections has this","defaultdict(list)"],
      table: [["By hand","The usual way"],["count in a dict","`Counter(words)`"],["`if k not in d: d[k] = []`","`defaultdict(list)`"],["`a + \"/\" + b`","`Path(a) / b`"],["`x == None`","`x is None`"],["`len(xs) == 0`","`not xs`"],["open and close by hand","`with open(…) as f:`"]] },
    { tag: "PROBLEM", n: "Code from another language", h: "Why does this class feel like Java?", 
      p: ["`class OrderUtils:` with only static methods, `getTotal()` and `setTotal()` around a plain field, an interface for a single class: this comes from languages in which every function needs a class and in which a field cannot be changed later. Python does not have these problems. A function may stand in a module, and the module is the namespace: `orders.total(o)`. An attribute may be public, since you can turn it into a property later without changing a caller.",
          "The question for each of these forms is: which problem does it solve here? A getter protects against a later change, and in Python `@property` does this at the moment when you need it. A class is good if data and behaviour belong together and several objects of it exist. With one method besides `__init__` it is mostly a function in disguise. This is no contempt for Java: there the same forms have a purpose."],
      c: ["warn","Do not copy the form of a pattern without the problem it solves."], bad: ["idiom"], o: {"mem":{"l":"Code from another language","c":["order.getTotal()","the field may be public in Python","order.total, a property if needed later"],"hl":[2]}},
      f: [["idiom","mem","bad","the field may be public in Python"]], note: "@property   def total(self): return sum(i.price for i in self.items)", m: ["order.getTotal()","the field may be public in Python","order.total, a property if needed later"] },
    { tag: "CASE", n: "Too clever", h: "What is wrong with this one line?", 
      p: ["`return reduce(lambda a, o: {**a, o.city: a.get(o.city, 0) + o.total}, orders, {})`. It works, and it uses many features of Python. But the reader needs a minute, a debugger can stop nowhere inside, and for every order the whole dict is copied, so the time grows with the square of the number of cities. Somebody wanted to show what they can do. The code was written for the author, not for the next one.",
          "Compare: `totals = defaultdict(int)`, then `for o in orders: totals[o.city] += o.total`. Three lines, one idea for each, and faster too. A good test: read the line aloud. If you say “and” or “but only if” more than once, split it. Other signs are `and`/`or` used as an if, nested lambdas, a walrus inside a comprehension inside a call. Pythonic does not mean short. It means that nobody has to think about the form any more."],
      c: ["key","Boring code is a compliment. The clever part belongs into the idea, not into the line."], bad: ["reader"], o: {"mem":{"l":"Too clever","c":["reduce(lambda a, o: {**a, …})","read aloud, split, name","a loop with defaultdict(int)"],"hl":[2]}},
      f: [["reader","mem","bad","read aloud, split, name"]], note: "for o in orders: totals[o.city] += o.total", m: ["reduce(lambda a, o: {**a, …})","read aloud, split, name","a loop with defaultdict(int)"] },
    { tag: "INTERVIEW", n: "Reasons, not rules", h: "“What does Pythonic mean to you?”", 
      p: ["Weak answers recite the Zen or say “short and elegant”. A good one gives an example with a reason: “I iterate directly instead of using an index, because then the function accepts any iterable and there is no index to get wrong.” Then EAFP with its limit: “I try and catch if a check in advance would be a race or would know less than the action, but I keep the try to one line.” That shows that you have been bitten once.",
          "Then comes often: “When do you break these rules?” Good answers: a loop instead of a comprehension as soon as it does something or needs a second condition; `if` instead of `try` when the failure is common; the style of the existing code before my own taste. Whoever defends consistency within a file over the newest idiom sounds like somebody who works in a team. And mention the linter: small idioms should not cost the time of people."],
      c: ["key","Name the idiom, the reason, and the place where it ends."], on: ["reader"], o: {"mem":{"l":"Reasons, not rules","c":["“Why no index loop?”","protocol, no off-by-one, any iterable","an answer with a reason"],"hl":[2]}},
      f: [["reader","mem","good","protocol, no off-by-one, any iterable"]], note: "“Pythonic is what the next reader understands without stopping.”", m: ["“Why no index loop?”","protocol, no off-by-one, any iterable","an answer with a reason"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Iterate over things, not over numbers. Ask for as little as possible, so that much fits. Use `enumerate`, `zip(strict=True)`, unpacking, `Counter`, `defaultdict` and `with`, because everybody knows them. Try and catch if only the action itself knows whether it works, but with one line in the `try` and a narrow exception. Check first if No is an ordinary answer and nobody else can change the thing in the meantime.",
          "A comprehension builds a value, a loop does something. Modules and functions are enough until data and behaviour really belong together. And if a line makes you proud, look at it again tomorrow. In the next lesson we leave the single line and look at the function: how large it should be, which parameters it takes, and where its side effects belong."],
      c: ["key","Every idiom has a reason and a limit. Know both."], on: ["reader"], o: {"mem":{"l":"The rules","c":["code that works","the usual form, small try, clear names","code that others can read"],"hl":[2]}},
      f: [["reader","mem","good","the usual form, small try, clear names"]], note: "import this", m: ["code that works","the usual form, small try, clear names","code that others can read"],
      table: [["Situation","Take"],["position needed","`enumerate(xs, start=1)`"],["two lists together","`zip(a, b, strict=True)`"],["key may be missing","`d.get(k, default)`"],["file may be missing","`try: open(…)`, `except FileNotFoundError`"],["build a list","comprehension, at most one condition"],["do something for each","plain `for`"]] },
  ],
  code: { title: 'PYTHON', name: "orders.py", src: `from collections import defaultdict
from dataclasses import dataclass

@dataclass
class Order:
    city: str
    total: int
    paid: bool

orders = [Order("Bonn", 30, True), Order("Kiel", 20, False), Order("Bonn", 50, False)]

# before: index, comparison with False, collected by hand
found = []
for i in range(len(orders)):
    if orders[i].paid == False:
        found.append(orders[i].total)
print(found)

# after: says what it wants, and works with any iterable
print([o.total for o in orders if not o.paid])
print(sum(o.total for o in (x for x in orders)))      # a generator is fine too

totals = defaultdict(int)
for o in orders:
    totals[o.city] += o.total
print(dict(totals))

for line, (city, total) in enumerate(totals.items(), start=1):
    print(line, city, total)

try:
    list(zip(["pen", "cup"], [2], strict=True))
except ValueError as e:
    print("ValueError:", e)`, out: `[20, 50]
[20, 50]
100
{'Bonn': 80, 'Kiel': 20}
1 Bonn 80
2 Kiel 20
ValueError: zip() argument 2 is shorter than argument 1
` },
  codes: [{ title: 'PYTHON', name: "eafp.py", src: `prices = {"pen": 2.0, "cup": 7.5}
factors = {"normal": 1.0, "partner": 0.8}

def factor(customer):
    return factors[customer]

def price_wide(item, customer):
    try:
        return round(prices[item] * factor(customer), 2)   # three things under suspicion
    except KeyError:
        return 0

def price_narrow(item, customer):
    try:
        base = prices[item]                                # only what was meant
    except KeyError:
        return 0
    else:
        return round(base * factor(customer), 2)

print(price_wide("cup", "partner"), price_wide("cap", "partner"))
print("new customer, wide try:", price_wide("cup", "new"))
try:
    price_narrow("cup", "new")
except KeyError as e:
    print("new customer, narrow try: KeyError", e)

def to_int(text):
    try:
        return int(text)
    except ValueError:
        return None

for text in ("42", "-3", " 7 ", "1_000", "x", "²"):
    print(repr(text), text.isdigit(), to_int(text))        # the check knows less than int()`, out: `6.0 0
new customer, wide try: 0
new customer, narrow try: KeyError 'new'
'42' True 42
'-3' False -3
' 7 ' False 7
'1_000' False 1000
'x' False None
'²' True None
` }],
  quiz: [["Why is `for o in orders` better than an index loop?",["It is always twice as fast","It needs only an iterable, and no index can be wrong","It copies the list"],1,"It demands less from the object, so sets, files and generators work as well."],["`if exists(path): open(path)`. What is the problem?",["`exists` is deprecated","It is too slow","The file can vanish between the two calls"],2,"So the exception has to be handled anyway."],["What belongs into the `try` block?",["Only the line that may raise the expected error","The whole function","Everything that uses the result"],0,"The rest goes into `else` or below, or you catch errors you did not mean."]],
  cheat: ["Iterate directly; `enumerate(xs, start=1)` for the position, `zip(a, b, strict=True)` for pairs.","`if not xs`, `x is None`, `k in d`: no comparison with `[]`, `None`, `False` by `==`.","EAFP: `try` with one line, narrow `except`, the rest in `else`.","LBYL: when No is an ordinary case and nobody else can change the thing.","Create without a race: `open(path, \"x\")`, `mkdir(exist_ok=True)`, `setdefault`.","Comprehension builds a value; for effects write a `for` loop.","Count `Counter` · group `defaultdict(list)` · paths `Path` · records `@dataclass`.","Read the line aloud: more than one “but only if” means split it."],
}),
/* == end pythonic-code == */
/* == function-design == */
'function-design': lesson({
  min: 30,
  learn: ["Judge a function by its one task and its level of detail, not by its number of lines","Design parameters: few, named, without a mutable default","Move side effects to the edge and keep the core pure","Separate asking from changing","Pass in the clock, the randomness and the services","Cut modules so that imports run in one direction"],
  met: ["Input", "Operation", "Result"],
  boxes: [["caller","Caller","user","sees only the signature"],["signature","Signature","doc","name, parameters, result"],["core","Pure core","gear","calculates, touches nothing"],["edge","Edge","globe","files, network, clock"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Ninety lines", h: "Why can nobody test this function?", 
      p: ["The gym has a function `monthly_run()`. It reads the members from a CSV file, asks for the date of today, calculates fees with discounts, prints a list, sends mails and writes a log. It has 90 lines and it works. Now the discount for students changes. To test the new rule you need a file, a mail server and the first day of a month. So nobody tests it, and everybody is afraid of it.",
          "The problem is not the length. It is that calculating and acting are mixed. The rule “students pay 20 percent less” is one line of arithmetic, but it can only be reached through the file and the mail server. In this lesson we take the function apart until the rule stands alone. On the way we answer the everyday questions: how large, how many parameters, what to return, and in which module it should live."],
      c: ["key","If a rule can only be tested with files and network, it stands in the wrong place."], on: ["core"], o: {"mem":{"l":"Ninety lines","c":["monthly_run(), 90 lines","read, decide, act: separate them","fee(member, today) can be tested alone"],"hl":[2]}},
      f: [["core","mem","good","read, decide, act: separate them"]], note: "def fee(member: Member, today: date) -> Decimal: ...", m: ["monthly_run(), 90 lines","read, decide, act: separate them","fee(member, today) can be tested alone"] },
    { tag: "THEORY", n: "One level", h: "How large should a function be?", 
      p: ["Rules such as “at most 20 lines” are easy to check and miss the point. A better question is: does everything in it speak the same language? In `monthly_run` one line says “for every member with a debt” and the next one `row[3].strip().replace(\",\", \".\")`. The reader has to jump between the business and the commas of a file. If the detail gets a name, `parse_amount(row[3])`, the upper function reads like a table of contents again.",
          "The name is the test. If you can say what the function does in one short name without “and”, it probably has one task. `load_members`, `fee`, `reminder_text` are fine; `process_data` and `handle_and_save` are not. The opposite mistake exists too: ten functions with two lines each, each called once, between which the reader jumps back and forth. Extract if the name tells more than the code, or if you want to test the part alone."],
      c: ["key","One task, one level of detail, one name without “and”."], on: ["signature"], o: {"mem":{"l":"One level","c":["row[3].strip().replace(\",\", \".\")","give the detail a name","parse_amount(row[3])"],"hl":[2]}},
      f: [["signature","mem","good","give the detail a name"]], note: "def monthly_run(path): members = load(path); bills = [bill(m) for m in members]; send_all(bills)", m: ["row[3].strip().replace(\",\", \".\")","give the detail a name","parse_amount(row[3])"] },
    { tag: "CONCEPT", n: "Parameters", h: "How many are too many?", 
      p: ["A caller sees only the signature. `book(\"Ann\", 60, True, False, None, 2)` tells nobody anything. With up to three parameters whose order is natural, positions are fine. Beyond that let the caller write the names: everything after a `*` in the parameter list is keyword-only. `def book(member, *, minutes, trainer=None, seats=1)` forces `book(ann, minutes=60, seats=2)`, and later you may add or reorder options without breaking a call.",
          "If the same four parameters travel through many functions together, such as street, zip code, city and country, they are one thing without a name. Make a small frozen dataclass of them. And accept only what you need: if a function takes the whole `member` but reads only the birthday, `age(birthday, today)` is easier to call and to test. Then the signature tells the truth about what the result depends on."],
      c: ["key","The signature is the interface. Names for options, one object for things that belong together."], on: ["signature"], o: {"mem":{"l":"Parameters","c":["book(\"Ann\", 60, True, None, 2)","a * in the signature","book(ann, minutes=60, seats=2)"],"hl":[2]}},
      f: [["signature","mem","good","a * in the signature"]], note: "def book(member, *, minutes, trainer=None, seats=1): ...", m: ["book(\"Ann\", 60, True, None, 2)","a * in the signature","book(ann, minutes=60, seats=2)"] },
    { tag: "PROBLEM", n: "The default that remembers", h: "Why does the second member get the first one’s courses?", 
      p: ["`def enrol(name, courses=[]):` and inside `courses.append(\"intro\")`. The default is evaluated once, when the `def` line runs, and not at every call. So there is one single list, and it hangs on the function object: `enrol.__defaults__`. The first call puts an entry into it, the second one finds it there. The same trap with other values: `def log(msg, when=datetime.now())` writes the time of the program start for ever.",
          "The usual form is `courses=None`, and inside `courses = [] if courses is None else list(courses)`. The copy with `list(…)` has a second advantage: the function does not change the list of the caller either. If None is itself a valid value, use a sentinel of your own: `MISSING = object()`, and compare with `is`. Defaults that cannot be changed, numbers, strings, tuples, frozen objects, are harmless."],
      c: ["warn","A default is made once, with the `def`. Never a list, a dict or a call to `now()`."], bad: ["signature"], o: {"mem":{"l":"The default that remembers","c":["def enrol(name, courses=[])","the list lives on the function","the second call sees the first entry"],"hl":[2]}},
      f: [["signature","mem","bad","the list lives on the function"]], note: "courses = [] if courses is None else list(courses)", m: ["def enrol(name, courses=[])","the list lives on the function","the second call sees the first entry"] },
    { tag: "CONCEPT", n: "A pure function", h: "What makes the core so easy to test?", 
      p: ["A pure function has two properties. The same input always gives the same result, and it changes nothing outside: no file, no global variable, no argument. `fee(member, today)` is pure if it only calculates. Then a test is one line: `assert fee(student, date(2026, 3, 1)) == 24`. No preparation, no mock, no cleaning up. You can call it a thousand times, in any order, in threads, and you can cache it.",
          "There are hidden inputs that destroy this. `date.today()` inside makes the result depend on the day, `random()` on luck, `os.environ` on the computer, a global `CONFIG` on what ran before. They do not stand in the signature, so the signature lies. Turn them into parameters. Hidden outputs are the counterpart: a function `total(cart)` that sorts the cart on the way surprises its caller. Pure means: everything goes in through the front door and comes out through it."],
      c: ["key","Same input, same result, nothing changed. Everything it depends on stands in the signature."], on: ["core"], o: {"mem":{"l":"A pure function","c":["date.today() inside","make it a parameter","fee(m, today) gives the same result every day"],"hl":[2]}},
      f: [["core","mem","good","make it a parameter"]], note: "assert fee(student, date(2026, 3, 1)) == 24", m: ["date.today() inside","make it a parameter","fee(m, today) gives the same result every day"] },
    { tag: "SOLUTION", n: "Side effects at the edge", h: "Where do the file and the mail go?", 
      p: ["Somebody has to read files and send mails, or the program is useless. The idea is an order: first read everything, then calculate, then act. At the top stands a thin function, `main`, that fetches the data from the edge, gives it to the pure core, and carries out the result. This is known as “functional core, imperative shell”. The core decides, the shell does. All rules with their many cases lie in the core, and the shell has hardly any `if`.",
          "The trick is to let the core return what should happen instead of doing it. `plan(members, today)` returns a list of `Reminder(to, text)`. The shell sends them. In a test you compare lists. And a dry run, which prints the mails instead of sending them, is now for free. If the core needs more data in the middle, for example a price from a service, first try to load it in advance."],
      c: ["key","Read, decide, act, in this order. The core returns decisions, the shell carries them out."], on: ["edge"], o: {"mem":{"l":"Side effects at the edge","c":["send_mail() in the middle of the rules","return Reminder(to, text) instead","rules tested by comparing lists"],"hl":[2]}},
      f: [["edge","mem","good","return Reminder(to, text) instead"]], note: "for r in plan(load(path), date.today()): send(r)", m: ["send_mail() in the middle of the rules","return Reminder(to, text) instead","rules tested by comparing lists"] },
    { tag: "CONCEPT", n: "Ask or change", h: "May total() also save something?", 
      p: ["A function should either answer a question or change something. `next_member()` that returns a member and at the same time removes them from the waiting list cannot be called “just to look”, not even in the debugger. This principle is called command-query separation. Queries return a value and can be repeated without harm. Commands change the state, and mostly return nothing. Python follows it itself: `list.sort()` changes and returns None, `sorted()` returns a new list and changes nothing.",
          "There are good exceptions. `list.pop()` and `dict.setdefault()` do both, because two separate steps would be a race or a nuisance. A command may also report what it has done, for example the id of the new row. What counts is that the name says it: `total`, `is_open`, `find_member` promise to change nothing, `save`, `remove`, `mark_paid` announce the change. A `get_…` that writes to the database is a lie."],
      c: ["key","A question changes nothing. If something is changed, the name says so."], on: ["core"], o: {"mem":{"l":"Ask or change","c":["xs = xs.sort()","sort is a command and returns None","xs is None; use sorted(xs)"],"hl":[2]}},
      f: [["core","mem","good","sort is a command and returns None"]], note: "sorted(xs)   # question      xs.sort()   # command", m: ["xs = xs.sort()","sort is a command and returns None","xs is None; use sorted(xs)"] },
    { tag: "CONCEPT", n: "What comes back", h: "One type, or five possibilities?", 
      p: ["A caller has to handle everything a function can return. `find(name)` that returns a member, or False, or an empty string, or −1 forces three checks. Decide on one meaning: a value of one type, and for “there is none” exactly one way, None or an exception. Lists return an empty list when nothing is found, never None, because then every caller can just loop. Type annotations make such things visible: a result type with four alternatives is a question for the review.",
          "If several values belong together, do not return a naked tuple with five fields: `return total, tax, n, True, None` cannot be extended without breaking all callers. A small dataclass gives names: `result.tax`. Two values with a clear order, such as `divmod` gives them, are fine as a tuple. And return early: handle the special cases at the top with `return`, then the main path stands unindented below."],
      c: ["key","One result type, one way to say “nothing”, names for several values."], on: ["caller"], o: {"mem":{"l":"What comes back","c":["return total, tax, n, True, None","a dataclass with names","bill.tax, and new fields break nobody"],"hl":[2]}},
      f: [["caller","mem","good","a dataclass with names"]], note: "if not member.active: return NO_FEE", m: ["return total, tax, n, True, None","a dataclass with names","bill.tax, and new fields break nobody"] },
    { tag: "TRADE-OFF", n: "Passing things in", h: "How does the core get clock and mail without knowing them?", 
      p: ["If a function needs a service, let the caller hand it over: `def run(members, today, send)`. `send` is any function that takes a reminder. The real program passes `smtp_send`, the test passes `sent.append`, a list method. This is all that dependency injection means in Python: a parameter. No framework, no container. With a default it stays comfortable: `def run(members, *, today=None, send=smtp_send)`.",
          "But do not hand over everything. A function with nine injected services has too many tasks, and it only became visible now. Things that are fast, predictable and without effects, such as `math`, `json` or your own pure functions, are simply imported. The order of preference: first let the core return a value so that it needs no service at all, then pass a function, and only then a class with an interface. The more you pass in, the more the caller has to know."],
      c: ["key","Dependency injection is a parameter. Pass in what is slow, random or has effects."], on: ["edge"], o: {"mem":{"l":"Passing things in","c":["run(members, today, send)","the test passes sent.append","mails end up in a list"],"hl":[2]}},
      f: [["edge","mem","good","the test passes sent.append"]], note: "sent = []; run(members, today=date(2026, 3, 1), send=sent.append); assert len(sent) == 2", m: ["run(members, today, send)","the test passes sent.append","mails end up in a list"] },
    { tag: "CONCEPT", n: "The module", h: "What belongs into one file?", 
      p: ["A module should have a subject, as a function has a task. `fees.py` with the rules, `members_csv.py` with reading, `mail.py` with sending. What changes together lies together. If the student discount touches five files, the cut is wrong. And `utils.py` is not a subject but a drawer: it grows, everybody imports it, and it imports everybody. Better `dates.py` or `money.py`: a name that also says what does not belong in it.",
          "The public part should be small. Names with a leading underscore are internal, `__all__` lists what is meant for others. No work at import: a module that opens a database connection while it is being imported makes every test slow and every circular import a riddle. Definitions at the top level, actions in functions, and the start under `if __name__ == \"__main__\":`. Then it can be imported and run."],
      c: ["key","A module has a subject, a small public part, and does nothing on import."], on: ["signature"], o: {"mem":{"l":"The module","c":["utils.py with 60 functions","cut by subject","fees.py, dates.py, mail.py"],"hl":[2]}},
      f: [["signature","mem","good","cut by subject"]], note: "__all__ = [\"fee\", \"plan\"]", m: ["utils.py with 60 functions","cut by subject","fees.py, dates.py, mail.py"] },
    { tag: "PROBLEM", n: "The circle of imports", h: "Why does Python say “partially initialized module”?", 
      p: ["`fees.py` imports `mail` in order to send a reminder. `mail.py` imports `fees`, because the text contains the fee. Python begins with `fees`, meets the import of `mail`, starts that one, and there `from fees import fee` finds a module that is only half done: ImportError, “cannot import name 'fee' from partially initialized module 'fees' (most likely due to a circular import)”. The usual first aid is an import inside the function. It works, but the circle remains.",
          "The circle says that the direction is not decided. Rules should not know the technology: `mail` may know `fees`, but not the other way round. If the core returns reminders instead of sending them, its import of `mail` simply disappears. Sometimes both need the same type, then it moves to a third module, `models.py`, that imports neither. If only an annotation needs the name, `if TYPE_CHECKING:` is enough. The aim is a picture in which all arrows point to the core."],
      c: ["warn","An import inside a function hides the circle. It does not solve it."], bad: ["edge"], o: {"mem":{"l":"The circle of imports","c":["fees imports mail, mail imports fees","the core knows no technology","all arrows point to fees"],"hl":[2]}},
      f: [["edge","mem","bad","the core knows no technology"]], note: "# main.py → mail.py → fees.py → models.py", m: ["fees imports mail, mail imports fees","the core knows no technology","all arrows point to fees"] },
    { tag: "INTERVIEW", n: "A function in the interview", h: "“How would you improve this function?”", 
      p: ["You get 60 lines and ten minutes. Do not start with the names. Say first what it does, and list what it reads and what it changes: “It takes the date from the clock, reads a file and sends mail, and in the middle there is a rule.” Then the plan: extract the rule as a pure function with everything as a parameter, write two tests for it, then thin out the rest. This order shows that you make changes safely.",
          "Good follow-up questions are about the limits. “Is a pure core not slower?” Mostly not measurable, but with millions of rows you will not load everything in advance; then you work in blocks. “How many parameters do you allow?” No number, but from four on I use names or an object. And say what you would leave: a clear function with 40 lines at one level does not have to be cut into pieces."],
      c: ["key","First name inputs and effects, then pull out the rule, then test it."], on: ["caller"], o: {"mem":{"l":"A function in the interview","c":["60 lines of code","list inputs, effects, rules","a pure function with tests, a thin shell"],"hl":[2]}},
      f: [["caller","mem","good","list inputs, effects, rules"]], note: "“What does it read, what does it change, what does it decide?”", m: ["60 lines of code","list inputs, effects, rules","a pure function with tests, a thin shell"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["A function has one task on one level, and its name says it without “and”. Its signature tells the whole truth: everything it depends on goes in as a parameter, also the date and the services. Options are named, defaults cannot be changed, and what belongs together is one object. It returns one type. It answers a question or changes something, and the name shows which.",
          "In the large the same holds: the core calculates and touches nothing, the edge reads and writes, and the modules import in one direction, towards the core. Then the many cases are tested in milliseconds and the few connections with a handful of slower tests. In the next lesson we look at the opposite: smells, the signs by which you notice that code has drifted away from this."],
      c: ["key","Pure core, thin edge, honest signature."], on: ["core"], o: {"mem":{"l":"The rules","c":["read, decide and act mixed","separate them, core in the middle","rules that a one-line test reaches"],"hl":[2]}},
      f: [["core","mem","good","separate them, core in the middle"]], note: "main(): act(plan(read(), today=date.today()))", m: ["read, decide and act mixed","separate them, core in the middle","rules that a one-line test reaches"],
      table: [["Question","Answer"],["how large?","one task, one level of detail"],["many options?","keyword-only after `*`"],["list as a default?","`None`, then create it inside"],["needs the date?","a parameter `today`"],["must send something?","return it, or take `send` as a parameter"],["circular import?","reverse one arrow, or a third module"]] },
  ],
  code: { title: 'PYTHON', name: "gym.py", src: `from dataclasses import dataclass
from datetime import date
import csv, io

@dataclass(frozen=True)
class Member:
    name: str
    birthday: date
    student: bool
    paid_until: date

@dataclass(frozen=True)
class Reminder:
    to: str
    text: str

# ---------- core: calculates, touches nothing ----------
def fee(m: Member, today: date) -> int:
    base = 30
    if m.student:
        return base * 80 // 100
    if today.year - m.birthday.year >= 65:
        return base - 5
    return base

def plan(members, today: date) -> list[Reminder]:
    return [Reminder(m.name, f"please pay {fee(m, today)}") for m in members if m.paid_until < today]

# ---------- edge: reads and acts, hardly any if ----------
def load(file) -> list[Member]:
    d = date.fromisoformat
    return [Member(r["name"], d(r["birthday"]), r["student"] == "y", d(r["paid"])) for r in csv.DictReader(file)]

def run(file, *, today, send):
    for reminder in plan(load(file), today):
        send(reminder)

data = """name,birthday,student,paid
Ann,2004-05-01,y,2026-02-28
Bob,1950-01-20,n,2026-02-28
Cem,1990-07-07,n,2026-12-31
"""
run(io.StringIO(data), today=date(2026, 3, 1), send=print)     # a dry run for free
sent = []
run(io.StringIO(data), today=date(2027, 1, 1), send=sent.append)
print(len(sent), sent[-1])`, out: `Reminder(to='Ann', text='please pay 24')
Reminder(to='Bob', text='please pay 25')
3 Reminder(to='Cem', text='please pay 30')
` },
  codes: [{ title: 'PYTHON', name: "defaults.py", src: `from datetime import date

def enrol_wrong(name, courses=[]):
    courses.append("intro")
    return name, courses

print(enrol_wrong("Ann"))
print(enrol_wrong("Bob"))                  # Ann's entry is still there
print("default now:", enrol_wrong.__defaults__)

def enrol(name, courses=None):
    courses = [] if courses is None else list(courses)
    courses.append("intro")
    return name, courses

mine = ["yoga"]
print(enrol("Ann"), enrol("Bob"), enrol("Cem", mine), mine)

def book(member, *, minutes, trainer=None, seats=1):
    return f"{member}: {minutes} min, {seats} seat(s), trainer {trainer}"

print(book("Ann", minutes=60, seats=2))
try:
    book("Ann", 60, None, 2)
except TypeError as e:
    print("TypeError:", e)

xs = [3, 1, 2]
print(sorted(xs), xs, xs.sort(), xs)       # question, unchanged, command, changed`, out: `('Ann', ['intro'])
('Bob', ['intro', 'intro'])
default now: (['intro', 'intro'],)
('Ann', ['intro']) ('Bob', ['intro']) ('Cem', ['yoga', 'intro']) ['yoga']
Ann: 60 min, 2 seat(s), trainer None
TypeError: book() takes 1 positional argument but 4 were given
[1, 2, 3] [1, 2, 3] None [1, 2, 3]
` }],
  quiz: [["What makes `fee(member)` impure if it calls `date.today()`?",["The result depends on something that is not in the signature","It is slower","date objects cannot be compared"],0,"The same call gives different results on different days."],["`def f(x, items=[])`: when is the list created?",["At every call without items","At the first call","Once, when the def line runs"],2,"All calls share it."],["How do you solve a circular import best?",["Import inside the function","Decide the direction: the core does not know the technology","Put both modules into one file"],1,"The import inside the function only hides the circle."]],
  cheat: ["One task, one level of detail, a name without “and”.","Options keyword-only: `def book(m, *, minutes, seats=1)`; four things that travel together become a dataclass.","Default: `None`, a number, a string, a tuple; never `[]`, `{}` or `now()`.","Pure: same input, same result, nothing changed; pass in clock, randomness and environment.","Read → decide → act: the core returns decisions, the shell carries them out.","Question (`total`, `find`) changes nothing; command (`save`, `remove`) says so.","Services as parameters: the test passes `sent.append`.","Modules by subject, no work on import, arrows point to the core."],
}),
/* == end function-design == */
/* == code-smells == */
'code-smells': lesson({
  min: 30,
  learn: ["Say what a smell is: a hint to a cost, not an error","Remove boolean flags and replace texts by an Enum","Flatten deep nesting with guard clauses and tables","Tame mutable globals","Take a god class apart along its data","Decide which smell deserves work and which may stay"],
  met: ["Input", "Operation", "Result"],
  boxes: [["code","The code","code","it runs"],["smell","Smell","search","a visible sign"],["cost","Cost","chart","what it makes expensive"],["cure","Cure","shield","a small known step"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The parcel service", h: "It works, so what is wrong?", 
      p: ["A parcel service has a class `Shipment` that has grown for six years. Everything runs. But the last change, a new status “returned”, took three days instead of one hour, since the text \"returned\" had to be added in eleven places, and the twelfth was found by a customer. Nobody can name one single mistake. There are only signs that everybody notices when reading: long functions, texts instead of types, flags, a global dictionary.",
          "Such signs are called code smells. The word comes from Kent Beck, and Martin Fowler made it known in his book “Refactoring”. A smell is no bug, and no linter rule that you obey. It is a hint: look here, something may be expensive. So for each smell we ask two questions. What does it cost, at the next change or in finding errors? And what is the smallest step that takes this cost away?"],
      c: ["key","A smell is a question to the code: what will the next change cost here?"], on: ["smell"], o: {"mem":{"l":"The parcel service","c":["status \"returned\" in 12 places","what does it cost?","three days, and one place forgotten"],"hl":[2]}},
      f: [["smell","mem","good","what does it cost?"]], note: "if shipment.status == \"returned\": ...   # the twelfth of its kind", m: ["status \"returned\" in 12 places","what does it cost?","three days, and one place forgotten"] },
    { tag: "PROBLEM", n: "The boolean flag", h: "What does True mean here?", 
      p: ["`price(parcel, True)`. The reader has to open the function to learn that True means “express”. Inside it stands `if express:` at the beginning, in the middle and at the end. In truth these are two functions that share a few lines. With a second flag there are four combinations, with a third one eight, and hardly any of them is tested. Often one combination makes no sense at all, but the signature allows it.",
          "First aid is a keyword-only parameter: `price(parcel, express=True)`. If the flag switches the whole behaviour, make two functions with names, `express_price` and `standard_price`, that share a helper. If there is a third kind on the horizon, an Enum is better: `price(parcel, Service.EXPRESS)`. A flag that is simply data, such as `insured=True` on a record, is no smell. It becomes one when it decides which code runs."],
      c: ["warn","Three flags are eight programs in one function. Which of them have you tested?"], bad: ["code"], o: {"mem":{"l":"The boolean flag","c":["price(parcel, True)","two behaviours behind one name","express_price(parcel), standard_price(parcel)"],"hl":[2]}},
      f: [["code","mem","bad","two behaviours behind one name"]], note: "def price(parcel, *, service: Service) -> int: ...", m: ["price(parcel, True)","two behaviours behind one name","express_price(parcel), standard_price(parcel)"] },
    { tag: "PROBLEM", n: "Everything is a string", h: "What happens with \"deliverd\"?", 
      p: ["`if s.status == \"deliverd\":` is valid Python. The condition is simply never true, and no tool complains. This is stringly typed code: texts stand for things that have a fixed set of values, or a structure of their own. \"2026-03-01\", \"12.50 EUR\", \"DE-10115\" are further examples. Each place that uses them has to take the text apart anew, and each does it a little differently.",
          "For a fixed set take an Enum: `Status.DELIVERD` is an AttributeError at once, the editor completes the names, and a loop over `Status` shows them all. With `StrEnum` (3.11) the value still counts as a text, for JSON and databases. Amounts, dates and addresses become types of their own: `Decimal`, `date`, a small dataclass. Convert at the edge, when the text comes in. Inside, there is then no text that has to be checked again."],
      c: ["key","A text with rules is a type without a name."], bad: ["code"], o: {"mem":{"l":"Everything is a string","c":["status == \"deliverd\"","a typing error in a text","never true, never reported"],"hl":[2]}},
      f: [["code","mem","bad","a typing error in a text"]], note: "class Status(StrEnum): NEW = \"new\"; SENT = \"sent\"; DELIVERED = \"delivered\"", m: ["status == \"deliverd\"","a typing error in a text","never true, never reported"] },
    { tag: "SOLUTION", n: "Deep nesting", h: "How do you get out of the fifth level?", 
      p: ["`if parcel:` `if parcel.address:` `if parcel.weight < 30:` `for …` `if …`. At the fifth level the reader has to keep four conditions in mind, and the `else` branches stand far below, far from their `if`. Turn the conditions round: `if not parcel.address: raise ValueError(\"no address\")`, and the case is done. These guard clauses stand at the top. The main path then stands at the left edge and reads from top to bottom.",
          "In loops `continue` does the same: `if s.done: continue`. A block that is still deep gets a name and becomes a function, and the `return` in it is a clean way out of two loops. A chain of ten `elif` that only maps a value to another is no logic but data: `PRICES = {\"small\": 4, \"large\": 9}`. Ruff can report such places, with C901 for complexity and PLR0912 for too many branches. It counts, the judgement is yours."],
      c: ["key","Deal with the special case and leave. The main path belongs at the left edge."], on: ["cure"], o: {"mem":{"l":"Deep nesting","c":["four ifs inside each other","turn round, return early","guards at the top, one flat main path"],"hl":[2]}},
      f: [["cure","mem","good","turn round, return early"]], note: "if not parcel.address: raise ValueError(\"no address\")", m: ["four ifs inside each other","turn round, return early","guards at the top, one flat main path"],
      table: [["Nesting by","Cure"],["checks before the work","guard clauses with `return` or `raise`"],["a condition in a loop","`continue`, or filter first"],["two loops and a break","a function with `return`"],["value → value","a dict"],["kind → behaviour","a dict of functions, `match`, or classes"]] },
    { tag: "PROBLEM", n: "The mutable global", h: "Who changed the tariff?", 
      p: ["`TARIFF = {\"small\": 4}` stands at the top of the module, and somewhere a function writes `TARIFF[\"small\"] = 3` for a campaign. From then on every caller has another price, also the invoice that is calculated an hour later. The tests pass alone and fail together, depending on their order, since one leaves its change behind. With threads it gets worse. The function’s signature says nothing about all this: hidden input, hidden output.",
          "Constants are fine at the module level, if they really are constant. Put a `MappingProxyType` around the dict or use a frozen dataclass, and an attempt to write raises a TypeError. What changes is state, and state needs an owner: an object that is created in `main` and passed on. `global` in a function is nearly always the sign that this owner is missing. A cache with `functools.cache` is the tolerable exception, as long as the function is pure."],
      c: ["warn","Changeable state at module level is an invisible parameter of every function."], bad: ["cost"], o: {"mem":{"l":"The mutable global","c":["TARIFF[\"small\"] = 3 in one function","everybody shares the dict","another function calculates wrong prices"],"hl":[2]}},
      f: [["cost","mem","bad","everybody shares the dict"]], note: "TARIFF = MappingProxyType({\"small\": 4, \"large\": 9})", m: ["TARIFF[\"small\"] = 3 in one function","everybody shares the dict","another function calculates wrong prices"] },
    { tag: "CASE", n: "The god class", h: "Why does everybody edit Shipment?", 
      p: ["`Shipment` has 40 methods: price, label as PDF, saving in the database, mails to the customer, customs. Each team changes this file, so there are merge conflicts every week. To test the price you have to build an object that wants a database connection. Draw a small table: which methods use which attributes? Mostly you see groups. `weight` and `size` are used by five methods for the price, `street` and `city` by three others for the label.",
          "These groups are the classes that want to come out. `Parcel` with weight and size, `Address` with its own checks, a function `label_pdf(address)`, a `ShipmentStore` for the database. `Shipment` remains and holds them together. Do it one group at a time, the smallest first, and let the old method pass the call on for the moment: `def price(self): return self.parcel.price()`. The number of lines is not the problem. The number of reasons to change is."],
      c: ["key","Which methods use which attributes? The groups in the table are the missing classes."], on: ["code"], o: {"mem":{"l":"The god class","c":["40 methods, 25 attributes","group by the attributes used","Parcel, Address, ShipmentStore"],"hl":[2]}},
      f: [["code","mem","good","group by the attributes used"]], note: "class Shipment: parcel: Parcel; to: Address; status: Status", m: ["40 methods, 25 attributes","group by the attributes used","Parcel, Address, ShipmentStore"] },
    { tag: "CONCEPT", n: "Envy and shotgun", h: "What do changes tell you?", 
      p: ["Some smells are not visible in one place. If the function `label()` reads `customer.address.street`, `customer.address.zip` and `customer.address.city`, but nothing of its own object, it envies another class: “feature envy”. Move the work to where the data is, `customer.address.as_lines()`. The long chain with dots is a sign of its own: `label` knows the inside of three classes and breaks when any of them changes.",
          "“Shotgun surgery” means: one change, many files. The new status in eleven places was exactly this. The opposite is the “divergent change”: one file that is touched for every reason, the god class. The version control shows both without any reading. `git log --name-only` tells which files are changed often and which always together. There a clean-up pays. An ugly file that nobody has touched for four years costs nothing. Leave it alone."],
      c: ["key","Ask the history: what is changed often, and what is always changed together?"], on: ["cost"], o: {"mem":{"l":"Envy and shotgun","c":["one new status","11 files changed","the knowledge has no home"],"hl":[2]}},
      f: [["cost","mem","good","11 files changed"]], note: "git log --since=1.year --format= --name-only | sort | uniq -c | sort -rn", m: ["one new status","11 files changed","the knowledge has no home"] },
    { tag: "CONCEPT", n: "Duplicates", h: "Is every repetition bad?", 
      p: ["Twice the same formula for the volume weight is a real danger: one day only one of them gets corrected. What is duplicated there is knowledge, and this is what the rule DRY means, “don’t repeat yourself”. But two blocks that look alike by chance are something else. The check of a parcel and the check of a letter have the same five lines today. Next month the letters get a rule of their own, and the common function gets a flag. There it is again, the flag.",
          "A practical rule is the rule of three: write it once, copy it once with a bad conscience, and only at the third time extract it, since then you see what is really common. Sandi Metz has put it sharply: duplication is far cheaper than the wrong abstraction. If a common function has got more and more parameters, take the courage to copy it back to the callers, simplify each, and see what is left."],
      c: ["key","Do not repeat knowledge. Lines that only look alike may stay two."], on: ["smell"], o: {"mem":{"l":"Duplicates","c":["two checks with the same five lines","same reason to change?","if not: leave them separate"],"hl":[2]}},
      f: [["smell","mem","good","same reason to change?"]], note: "def volume_weight(l, w, h): return l * w * h / 5000   # knowledge: once", m: ["two checks with the same five lines","same reason to change?","if not: leave them separate"] },
    { tag: "PROBLEM", n: "Comments and dead code", h: "When is a comment a smell?", 
      p: ["`# check whether the parcel is too heavy` above `if p.w > 31.5:` explains what the code could say itself: `if parcel.weight > MAX_WEIGHT:`. If you need a comment for the what, a name is missing. And comments do not run, so nobody notices when they become wrong. Comments for the why are worth gold: `# 31.5 kg: limit of the carrier for one person, contract 2024`. No name can say that.",
          "Commented-out code “just in case” raises questions: is it still needed, was it switched off by mistake? Delete it, Git has it. The same with functions that nobody calls. In Python they are not easy to find, since `getattr` and frameworks call by name. Tools such as vulture give hints with a probability, Ruff finds unused imports and variables (F401, F841) and commented-out code (ERA001). Before you delete, search the project for the name as a text too."],
      c: ["warn","A comment that explains what a line does is mostly a missing name."], bad: ["code"], o: {"mem":{"l":"Comments and dead code","c":["# too heavy?  if p.w > 31.5","give both a name","if parcel.weight > MAX_WEIGHT"],"hl":[2]}},
      f: [["code","mem","bad","give both a name"]], note: "MAX_WEIGHT = 31.5   # kg, limit of the carrier for one person", m: ["# too heavy?  if p.w > 31.5","give both a name","if parcel.weight > MAX_WEIGHT"] },
    { tag: "CONCEPT", n: "Smells of Python itself", h: "Which ones exist only here?", 
      p: ["Some smells hardly exist in other languages. A dict that is passed through ten functions, `data[\"cust\"][\"adr\"]`, with keys that are written nowhere: this is an undeclared class, make a dataclass of it. `except Exception: pass` makes errors disappear. `isinstance` chains over your own classes mean that a method or `functools.singledispatch` is missing. `**kwargs` passed on through five levels hides which options exist at all, and a typing error in a name is found only at the bottom, or never.",
          "Others: `from x import *`, so that nobody knows where a name comes from. Work at import time. A wildly patched class at run time. `if type(x) == str`. Inheritance only to get at a few helper functions. And attributes that are created outside `__init__`, so that an object has different fields depending on what was called before. For most of them there is a Ruff rule: F403, E721, BLE001, B006. Switch them on, and the review has time for the others."],
      c: ["key","A dict that travels through ten functions is a class that nobody has written down."], on: ["smell"], o: {"mem":{"l":"Smells of Python itself","c":["data[\"cust\"][\"adr\"][\"zip\"]","keys known only by heart","a dataclass with names and types"],"hl":[2]}},
      f: [["smell","mem","good","keys known only by heart"]], note: "ruff check --select B,BLE,C901,E721,ERA,F,PLR", m: ["data[\"cust\"][\"adr\"][\"zip\"]","keys known only by heart","a dataclass with names and types"],
      table: [["Smell","Cure"],["a dict as a record","`@dataclass`, `TypedDict`"],["`except Exception: pass`","a narrow class, or let it through"],["`isinstance` chain","a method, `singledispatch`, `match`"],["`**kwargs` through many levels","named parameters"],["fields born outside `__init__`","set them all in `__init__`"]] },
    { tag: "TRADE-OFF", n: "Which one first?", h: "Must everything smell good?", 
      p: ["No. Cleaning costs time and carries a risk, and a review that finds twenty smells helps nobody. Two axes sort them: how often is this place changed, and how much does the smell hurt there? Often changed and hard to understand: now. Often changed and a bit ugly: on the way, when you work there anyway. This is the “boy scout rule”: leave the place a little cleaner than you found it. Never changed: leave it.",
          "And keep the two kinds of work apart. A clean-up does not change the behaviour, a new feature does. If both are in one pull request, nobody can see any more what is meant. So first a small change that makes room, then the feature, which is now easy. Kent Beck says it like this: make the change easy, then make the easy change. How you do that safely in code without tests is the subject of the next lesson."],
      c: ["key","Pay for a clean-up where the code is changed often. Elsewhere it is a hobby."], on: ["cost"], o: {"mem":{"l":"Which one first?","c":["20 smells found","how often changed × how much it hurts","two now, five on the way, the rest never"],"hl":[2]}},
      f: [["cost","mem","good","how often changed × how much it hurts"]], note: "“Make the change easy, then make the easy change.”", m: ["20 smells found","how often changed × how much it hurts","two now, five on the way, the rest never"] },
    { tag: "INTERVIEW", n: "Show me a smell", h: "“What do you notice in this code?”", 
      p: ["You are shown 40 lines. The weak answer lists: “too long, bad names, a flag”. The good answer connects each sign with a cost: “The status is a text. A typing error is never reported, and a new status has to be added in every place. I would make a StrEnum of it, and at the edge convert the text.” Smell, cost, cure, in one breath. Two or three of this kind are better than ten without a reason.",
          "Then set an order. “First I would secure the behaviour with a test, then the Enum, since the feature needs it. I would leave the long function for now, it is clear.” That you leave something shows judgement. If asked for the worst smell, there is no right answer, but good ones: mutable global state, since it makes every other function unpredictable, or swallowed exceptions, since they hide all the other mistakes."],
      c: ["key","Smell, cost, cure. And say what you would leave alone."], on: ["cost"], o: {"mem":{"l":"Show me a smell","c":["“too many flags”","add the cost and the step","“8 combinations, 2 tested; I would split it”"],"hl":[2]}},
      f: [["cost","mem","good","add the cost and the step"]], note: "“This costs us … at the next change, so I would …”", m: ["“too many flags”","add the cost and the step","“8 combinations, 2 tested; I would split it”"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["A smell is a sign, not a verdict. Ask what it costs. Flags that switch behaviour become functions or an Enum. Texts with rules become types. Nesting gets flat with guard clauses and tables. State gets an owner instead of a place at the top of the module. A class with many reasons to change is split along the attributes that its methods use together.",
          "Repeat no knowledge, but let things that only look alike remain two. Comments explain the why, names the what. Let the linter find the countable things, and let the history of the repository tell you where cleaning pays. In the next lesson we do the work itself: changing old code that has no tests, step by step, without breaking what others rely on."],
      c: ["key","Sign, cost, smallest step. In that order."], on: ["cure"], o: {"mem":{"l":"The rules","c":["code that smells","cost at the next change?","a small cure now, or leave it"],"hl":[2]}},
      f: [["cure","mem","good","cost at the next change?"]], note: "smell → cost → cure", m: ["code that smells","cost at the next change?","a small cure now, or leave it"],
      table: [["Smell","Smallest step"],["boolean flag","keyword-only, then two functions"],["text with fixed values","`StrEnum`"],["deep nesting","guard clauses"],["mutable global","`MappingProxyType`, or an owner that is passed on"],["god class","move out one group of attributes"],["copied knowledge","one function"]] },
  ],
  code: { title: 'PYTHON', name: "shipment.py", src: `from dataclasses import dataclass
from enum import StrEnum
from types import MappingProxyType

# ---------- before: flag, texts, nesting ----------
def price_old(p, x):
    if p is not None:
        if p.get("size"):
            if p["size"] == "small":
                r = 4
            elif p["size"] == "large":
                r = 9
            else:
                r = 0                       # a typing error costs nothing
            if x:
                r = r * 2
            return r
    return 0

print(price_old({"size": "large"}, True), price_old({"size": "lagre"}, True))

# ---------- after ----------
class Size(StrEnum):
    SMALL = "small"
    LARGE = "large"

class Service(StrEnum):
    STANDARD = "standard"
    EXPRESS = "express"

@dataclass(frozen=True)
class Parcel:
    size: Size
    weight: float

MAX_WEIGHT = 31.5                           # kg, limit of the carrier for one person
BASE = MappingProxyType({Size.SMALL: 4, Size.LARGE: 9})
FACTOR = MappingProxyType({Service.STANDARD: 1, Service.EXPRESS: 2})

def price(parcel: Parcel, *, service: Service) -> int:
    if parcel.weight > MAX_WEIGHT:
        raise ValueError(f"too heavy: {parcel.weight} kg, at most {MAX_WEIGHT}")
    return BASE[parcel.size] * FACTOR[service]

print(price(Parcel(Size.LARGE, 12), service=Service.EXPRESS))
for wrong in (lambda: Size("lagre"), lambda: Size.LAGRE, lambda: price(Parcel(Size.SMALL, 40), service=Service.STANDARD)):
    try:
        wrong()
    except (ValueError, AttributeError) as e:
        print(type(e).__name__ + ":", e)
try:
    BASE[Size.SMALL] = 3
except TypeError as e:
    print("TypeError:", e)`, out: `18 0
18
ValueError: 'lagre' is not a valid Size
AttributeError: type object 'Size' has no attribute 'LAGRE'
ValueError: too heavy: 40 kg, at most 31.5
TypeError: 'mappingproxy' object does not support item assignment
` },
  codes: [{ title: 'PYTHON', name: "groups.py", src: `# Which methods use which attributes? The groups are the classes that want to come out.
import ast

source = '''
class Shipment:
    def price(self): return self.weight * self.rate
    def volume(self): return self.size ** 3
    def too_big(self): return self.size > 60 or self.weight > 31
    def label(self): return f"{self.street} {self.city}"
    def country(self): return self.city.split("-")[0]
    def remind(self): self.mailer.send(self.email)
'''
cls = ast.parse(source).body[0]
uses = {f.name: {n.attr for n in ast.walk(f) if isinstance(n, ast.Attribute) and isinstance(n.value, ast.Name) and n.value.id == "self"}
        for f in cls.body}

groups = []                                 # methods that share an attribute belong together
for name, attrs in uses.items():
    names, attrs = [name], set(attrs)
    for g in [g for g in groups if g[1] & attrs]:
        groups.remove(g)
        names, attrs = g[0] + names, attrs | g[1]
    groups.append((names, attrs))

for names, attrs in groups:
    print(", ".join(names), "→", ", ".join(sorted(attrs)))

def depth(node, d=0):                       # how deep is the nesting?
    inner = d + isinstance(node, (ast.If, ast.For, ast.While, ast.With, ast.Try))
    return max([inner] + [depth(c, inner) for c in ast.iter_child_nodes(node)])

nested = "if a:\\n  if b:\\n    for x in y:\\n      if x:\\n        go(x)"
flat = "if not a:\\n  stop()\\nif not b:\\n  stop()\\nfor x in filter(None, y):\\n  go(x)"
print("depth:", depth(ast.parse(nested)), depth(ast.parse(flat)))`, out: `volume, price, too_big → rate, size, weight
label, country → city, street
remind → email, mailer
depth: 4 1
` }],
  quiz: [["What is a code smell?",["A bug","A sign that something may be expensive to change","A violation of PEP 8"],1,"The code runs. The smell asks what the next change will cost."],["`if s.status == \"deliverd\":` What does Python do?",["The condition is simply never true","It raises a NameError","It warns about the typing error"],0,"With an Enum the wrong name would be an AttributeError at once."],["Which ugly code do you leave alone?",["Code in the core of the program","Code that is changed every week","Code that has not been changed for years and works"],2,"It costs nothing. Clean where you often work."]],
  cheat: ["Smell → what does it cost at the next change? → smallest cure.","Flag that switches behaviour: keyword-only, then two functions or an Enum.","Fixed set of texts: `StrEnum` (3.11); amounts, dates, addresses: own types, converted at the edge.","Nesting: guard clauses, `continue`, a function with `return`, a dict instead of `elif`.","Module level: only constants; `MappingProxyType` protects a dict; state gets an owner.","God class: table “method × attribute”, move out one group at a time.","DRY is about knowledge; the wrong abstraction is dearer than a copy.","Clean where `git log` shows many changes; never mix clean-up and feature."],
}),
/* == end code-smells == */
/* == documentation == */
'documentation': lesson({
  min: 30,
  learn: ["Write docstrings that say what the signature cannot say","Know the three docstring styles and stay with one","Keep examples true with doctest","Separate tutorial, how-to, reference and explanation","Choose between Sphinx and the Markdown tools","Record decisions in short ADRs that explain the why"],
  met: ["Input", "Operation", "Result"],
  boxes: [["reader","Reader","user","has a question"],["docstring","Docstring","code","beside the function"],["site","Pages","doc","README, guides, reference"],["adr","Decision","clock","why it is like this"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The bike library", h: "Why does everybody ask the same questions?", 
      p: ["Your team has written `bikerent`, a small library for bike rental. Five other teams use it. Every week the same messages arrive. How do I start? Does `price` take minutes or seconds? Why does it round up? Why do you use SQLite and not Postgres? The answers exist, in the heads of two people and in a chat from last spring. One of the two is leaving in March.",
          "Documentation is an answer to a question that somebody will ask when you are not there. So do not begin with “we have to document everything”, but with the reader: who is it, and what do they want to know at this moment? The four questions above have four different places: README, docstring, a guide, a decision record. This lesson shows what belongs where, how little is enough, and how you prevent that it becomes wrong."],
      c: ["key","Good documentation answers a question that will really be asked, in the place where it is searched."], on: ["reader"], o: {"mem":{"l":"The bike library","c":["“Minutes or seconds?” asked every week","write it where the question arises","the docstring of price()"],"hl":[2]}},
      f: [["reader","mem","good","write it where the question arises"]], note: "help(bikerent.price)", m: ["“Minutes or seconds?” asked every week","write it where the question arises","the docstring of price()"] },
    { tag: "CONCEPT", n: "The docstring", h: "What does it contain that the name does not say?", 
      p: ["A docstring is a string as the first statement in a module, class or function. Python stores it in `__doc__`, and `help()`, the editor and the documentation tools show it. The first line is a sentence of its own in the form of a command: “Return the price of a ride in cents.” Then a blank line, then the rest, if there is one. PEP 257 describes this form. Since 3.13 the compiler removes the common indentation, so the stored text is clean.",
          "What belongs in it? Not what the signature already says. `:param minutes: the minutes` is noise. Valuable are units, limits, special cases, side effects and exceptions: “Started quarters of an hour count in full. Raises ValueError if minutes is negative.” Ask what a caller could do wrong if they saw only the name and the types. For an internal helper of three lines with a clear name, the answer is often: nothing. Then leave the docstring out."],
      c: ["key","Units, limits, special cases, exceptions. Not the signature once more in words."], on: ["docstring"], o: {"mem":{"l":"The docstring","c":["def price(minutes: int) -> int","what could a caller do wrong?","“in cents; started quarters count in full”"],"hl":[2]}},
      f: [["docstring","mem","good","what could a caller do wrong?"]], note: "\"\"\"Return the price of a ride in cents.\"\"\"", m: ["def price(minutes: int) -> int","what could a caller do wrong?","“in cents; started quarters count in full”"] },
    { tag: "CONCEPT", n: "Three styles", h: "Google, NumPy or Sphinx?", 
      p: ["Longer docstrings have sections for parameters, result and exceptions. Three notations are common. Google style writes `Args:`, `Returns:`, `Raises:` with indented lines, and reads well as plain text. NumPy style underlines the headings with dashes, needs more lines, and is at home in science. The Sphinx style uses fields such as `:param minutes:` and `:raises ValueError:`, it is compact for machines and tiring for people.",
          "Which one you take matters little. That all in the project take the same one matters a lot, since tools read them. Ruff checks it: the rule group `D` with `convention = \"google\"` in pyproject.toml. The types stand in the annotations and not in the text a second time, or the two will contradict each other one day. And `Args:` only if there is something to say. An empty list of all parameters with their names is worse than one good sentence."],
      c: ["key","One style for the whole project, types only in the annotation."], on: ["docstring"], o: {"mem":{"l":"Three styles","c":["“minutes (int): the minutes”","the annotation already says int","“minutes: Length of the ride, rounded up”"],"hl":[2]}},
      f: [["docstring","mem","good","the annotation already says int"]], note: "[tool.ruff.lint.pydocstyle]  convention = \"google\"", m: ["“minutes (int): the minutes”","the annotation already says int","“minutes: Length of the ride, rounded up”"],
      table: [["Style","Looks like","Common in"],["Google","`Args:` and indented lines","applications, many libraries"],["NumPy","`Parameters` underlined with dashes","NumPy, pandas, SciPy"],["Sphinx","`:param name:`","older projects"]] },
    { tag: "SOLUTION", n: "Examples that run", h: "Who tells me that the example is wrong?", 
      p: ["An example says more than three paragraphs. Write it as in the REPL: `>>> price(20)` and below it `150`. The module `doctest` finds these places, runs them and compares the output. `python -m doctest bikerent.py` prints nothing if all is well, and with pytest it is `--doctest-modules`. If somebody changes the price and forgets the docstring, the build is red. So the example is the only part of the documentation that cannot get old unnoticed.",
          "The comparison is literal: `'a'` is not `\"a\"`, and spaces count. For exceptions you write the line `Traceback (most recent call last):` and the last line, and leave out the middle. With `# doctest: +ELLIPSIS` the three dots `...` stand for any text. Sets, times and addresses in memory do not belong in it. And doctest is not a replacement for your tests: three examples for the reader, the forty special cases go to pytest."],
      c: ["key","An example in the docstring that is run in CI cannot lie."], on: ["docstring"], o: {"mem":{"l":"Examples that run","c":[">>> price(20) then 150","python -m doctest","a changed price makes the build red"],"hl":[2]}},
      f: [["docstring","mem","good","python -m doctest"]], note: "pytest --doctest-modules src/", m: [">>> price(20) then 150","python -m doctest","a changed price makes the build red"] },
    { tag: "PROBLEM", n: "Comments that lie", h: "What is worse than no documentation?", 
      p: ["`\"\"\"Return the price in euros.\"\"\"` above a function that has returned cents for two years. The reader believes the text, calculates, and is wrong by a factor of 100. Missing documentation makes you look into the code. Wrong documentation prevents exactly that. It becomes wrong because nothing happens when you forget it: no test, no error, no message.",
          "Three things help. Keep the text near the code, in the same repository and the same pull request, so that the review sees both. Write less, for each sentence needs care: what can be expressed by a name, a type or a test should be there, because these are checked. `price_cents` or a type `Cents` makes the sentence superfluous. And let machines check as much as possible: doctest for examples, a check for dead links, a build of the pages that treats warnings as errors, `sphinx-build -W`."],
      c: ["warn","Wrong documentation costs more than missing documentation, since the reader stops looking."], bad: ["docstring"], o: {"mem":{"l":"Comments that lie","c":["“Return the price in euros”, but it is cents","name, type, test, doctest","the statement is checked, not only written"],"hl":[2]}},
      f: [["docstring","mem","bad","name, type, test, doctest"]], note: "def price_cents(minutes: int) -> int: ...", m: ["“Return the price in euros”, but it is cents","name, type, test, doctest","the statement is checked, not only written"] },
    { tag: "THEORY", n: "Four kinds", h: "Why is this page no help although it is all in there?", 
      p: ["The framework Diátaxis, by Daniele Procida, separates four kinds by the situation of the reader. A tutorial takes a beginner by the hand: do this, now you see that. A how-to guide solves a task of somebody who knows the basics: “How do I give a discount?” The reference describes everything completely and dryly: each function, each parameter. An explanation gives the background: why prices are rounded up.",
          "Pages become useless when they mix this. A tutorial that explains all options at step two loses the beginner. A reference that tells stories delays the expert, who only looks for the name of a parameter. For a small library that means: a README with a tutorial of five minutes, three or four how-tos for the usual tasks, the reference generated from the docstrings, and one page of background. You do not need more to begin with, and that order is good too."],
      c: ["key","Learning, doing, looking up, understanding: four situations, four kinds of pages."], on: ["site"], o: {"mem":{"l":"Four kinds","c":["“How do I give a discount?”","a task, not a lesson","how-to guide, five lines"],"hl":[2]}},
      f: [["site","mem","good","a task, not a lesson"]], note: "docs/tutorial.md  docs/how-to/  docs/reference/  docs/explanation/", m: ["“How do I give a discount?”","a task, not a lesson","how-to guide, five lines"],
      table: [["Kind","The reader wants to","Example"],["tutorial","learn","your first ride in five minutes"],["how-to","get a task done","give a discount"],["reference","look something up","`price(minutes)`"],["explanation","understand","why we round up"]] },
    { tag: "CONCEPT", n: "The README", h: "What must stand on the first screen?", 
      p: ["The README is the entrance. Somebody comes from a search, has thirty seconds and asks: what is this, is it for me, how do I start? So: one sentence that says what it does and for whom. An example of five lines with its output. The command for the installation. Then links: documentation, licence, how to report a problem. If the project is dead or an experiment, say so at the top. On PyPI the same file appears as the project page, if `readme = \"README.md\"` stands in pyproject.toml.",
          "For an internal service the questions are others: how do I start it on my computer, how do I run the tests, where does it run, who is responsible, what do I do when it fails at night? Try it out: let a new colleague go by the README alone, and do not help. Each place where they stop is a missing line. An hour of this is worth more than a week of writing."],
      c: ["key","One sentence, one example, one command. The rest are links."], on: ["site"], o: {"mem":{"l":"The README","c":["thirty seconds of a visitor","what, for whom, how to start","they try it out, or know that it does not fit"],"hl":[2]}},
      f: [["site","mem","good","what, for whom, how to start"]], note: "# bikerent: prices and bookings for bike rental, without a server", m: ["thirty seconds of a visitor","what, for whom, how to start","they try it out, or know that it does not fit"] },
    { tag: "TRADE-OFF", n: "Sphinx or Markdown", h: "Which tool builds the pages?", 
      p: ["Sphinx is the older and more powerful one. The documentation of Python itself is made with it. `autodoc` imports your modules and builds the reference from the docstrings, `intersphinx` links to the documentation of other projects, so that `Path` leads to docs.python.org. It is written in reStructuredText, or in Markdown with the extension MyST. It is the right choice for a library with a large reference, for PDF output, and for scientific projects.",
          "MkDocs starts from Markdown files and one YAML file, and is ready in ten minutes. `mkdocstrings` brings the docstrings in. The most popular theme, Material for MkDocs, went into maintenance in November 2025. Its authors now build a successor, Zensical, which reads the same projects. So look at the present state of a tool before you start something new. For most teams, by the way, a folder `docs/` with Markdown, readable directly in the repository, is quite enough for a long time."],
      c: ["key","Sphinx for a large reference, a Markdown tool for guides, a plain folder to begin with."], on: ["site"], o: {"mem":{"l":"Sphinx or Markdown","c":["200 functions, links to other libraries","autodoc, intersphinx","Sphinx"],"hl":[2]}},
      f: [["site","mem","good","autodoc, intersphinx"]], note: "sphinx-build -W -b html docs build/html", m: ["200 functions, links to other libraries","autodoc, intersphinx","Sphinx"] },
    { tag: "CONCEPT", n: "The why", h: "What does no code tell you?", 
      p: ["“Why SQLite?” The code shows that it is SQLite. It does not show that Postgres was tested, that the shops have no network in the cellar, and that everybody agreed to change it from 50 shops on. Without this knowledge two bad things happen: somebody changes it and runs into the old problem again, or nobody dares to touch it although the reason is long gone. For this there are Architecture Decision Records, ADRs, an idea of Michael Nygard from 2011.",
          "An ADR is one page, a Markdown file with a number: `docs/adr/0007-sqlite-in-the-shops.md`. Title, date, status. Context: which forces were at work? Decision: one or two sentences, “We use …”. Consequences: what gets easier, and what gets harder? The last one is the most valuable part, since it shows that the price was known. It is written when the decision is made, in twenty minutes, and goes through the normal review."],
      c: ["key","Code shows what. An ADR keeps why, and what you gave up for it."], on: ["adr"], o: {"mem":{"l":"The why","c":["“Why SQLite?” three years later","context, decision, consequences","ADR 0007 answers in one minute"],"hl":[2]}},
      f: [["adr","mem","good","context, decision, consequences"]], note: "docs/adr/0007-sqlite-in-the-shops.md", m: ["“Why SQLite?” three years later","context, decision, consequences","ADR 0007 answers in one minute"] },
    { tag: "SOLUTION", n: "Records are not rewritten", h: "What happens when we decide anew?", 
      p: ["Three years later there are 80 shops, all with a network. The team changes to Postgres. ADR 7 is not deleted and not corrected. It gets the status “superseded by 0031”, and number 31 begins with “In ADR 7 we chose SQLite, because the shops had no network. This is no longer so.” The folder is a diary, not a description of the present state. Whoever reads it from top to bottom understands how the system became what it is.",
          "What deserves a record? Decisions that are expensive to take back, or about which you argued: the database, the framework, one repository or many, how services talk to each other. Not the name of a variable. As a rule of thumb: if you had to explain it twice, write it down. Ten to thirty in the life of a service are normal. If you have two hundred, you are recording too much, and nobody reads them any more."],
      c: ["key","A decision is replaced, never rewritten. The old reason stays readable."], on: ["adr"], o: {"mem":{"l":"Records are not rewritten","c":["ADR 7: SQLite","the reason is gone after three years","status “superseded by 0031”, new record"],"hl":[2]}},
      f: [["adr","mem","good","the reason is gone after three years"]], note: "Status: superseded by 0031", m: ["ADR 7: SQLite","the reason is gone after three years","status “superseded by 0031”, new record"] },
    { tag: "CONCEPT", n: "Changes and errors", h: "What do users of a library need on top?", 
      p: ["A changelog is written for people, not generated from the commit messages. “Keep a Changelog” proposes sections: Added, Changed, Deprecated, Removed, Fixed, Security. The reader wants to know: do I have to do something? “`price()` now raises ValueError for negative minutes, before it returned 0” is an entry. “refactor pricing” is not. Write the line in the same pull request as the change, when you still know what it means to others.",
          "Further things belong to the promise of a library. Which exceptions can come, since Python does not show them in the signature. What is public and what may change: names in the documentation and in `__all__` are, those with an underscore are not. From which version something exists, `versionadded`. And how long an old form will still work. Exactly these lines are read when somebody updates on a Friday afternoon."],
      c: ["key","The changelog answers one question: do I have to do something?"], on: ["site"], o: {"mem":{"l":"Changes and errors","c":["“refactor pricing”","from the view of the user","“price() raises ValueError for negative minutes”"],"hl":[2]}},
      f: [["site","mem","good","from the view of the user"]], note: "## [2.0.0] - 2026-03-01  ### Changed", m: ["“refactor pricing”","from the view of the user","“price() raises ValueError for negative minutes”"] },
    { tag: "INTERVIEW", n: "Do you document?", h: "“How do you document your code?”", 
      p: ["“I write docstrings for all functions” is an answer, but a weak one. Better go by the reader: “First names and types, since they are checked. Docstrings for what they cannot say: units, special cases, exceptions, with an example that doctest runs. A README with which a new colleague can start. And ADRs for the why of large decisions.” This shows that you know what effort each sentence causes afterwards.",
          "Likely follow-ups: “Is good code not self-documenting?” For the what, mostly yes. Never for the why, and not for the start. “How do you keep it up to date?” Same repository, same pull request, examples in CI, and less text. “What about AI tools that write docstrings?” They describe what the code does, so mostly what you can see anyway. The reason, the limit from the contract, the rejected alternative, they do not know. Exactly that is your part."],
      c: ["key","Names for the what, docstrings for the limits, ADRs for the why."], on: ["reader"], o: {"mem":{"l":"Do you document?","c":["“Is good code self-documenting?”","the what: yes, the why: never","names plus ADRs"],"hl":[2]}},
      f: [["reader","mem","good","the what: yes, the why: never"]], note: "“Which question will the next person ask?”", m: ["“Is good code self-documenting?”","the what: yes, the why: never","names plus ADRs"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Begin with the reader’s question and answer it where it is asked. In the docstring stand units, limits, special cases and exceptions, in one style, with the types in the annotations. Examples are run by doctest. The README has one sentence, one example, one command. Pages are for learning, doing, looking up or understanding, but not for all at once.",
          "Write little, near the code, and let machines check it, for wrong documentation is worse than none. Keep the why of expensive decisions in ADRs that are replaced and never rewritten. And write the changelog for those who have to update. In the last lesson of this module others look at your work, and you at theirs: the code review, where most of what we have learned here comes together."],
      c: ["key","Few sentences, in the right place, checked where possible. And always the why."], on: ["adr"], o: {"mem":{"l":"The rules","c":["a question that comes every week","README, docstring, guide or ADR","answered once, for all"],"hl":[2]}},
      f: [["adr","mem","good","README, docstring, guide or ADR"]], note: "what → names · limits → docstring · start → README · why → ADR", m: ["a question that comes every week","README, docstring, guide or ADR","answered once, for all"],
      table: [["Question","Place"],["how do I start?","README"],["minutes or seconds?","docstring, or a better name"],["how do I give a discount?","how-to guide"],["why SQLite?","ADR"],["do I have to change something?","changelog"]] },
  ],
  code: { title: 'PYTHON', name: "bikerent.py", src: `import doctest
import inspect

def price(minutes: int) -> int:
    """Return the price of a ride in cents.

    Started quarters of an hour count in full. The first quarter
    costs 100 cents, every further one 50.

    Raises:
        ValueError: if minutes is negative.

    >>> price(20)
    150
    >>> price(0)
    0
    >>> price(-1)
    Traceback (most recent call last):
        ...
    ValueError: minutes must not be negative, got -1
    """
    if minutes < 0:
        raise ValueError(f"minutes must not be negative, got {minutes}")
    quarters = -(-minutes // 15)
    return 100 + 50 * (quarters - 1) if quarters else 0

def run_examples(function):
    test = doctest.DocTestParser().get_doctest(function.__doc__, {function.__name__: function}, function.__name__, None, 0)
    report = []
    result = doctest.DocTestRunner(verbose=False).run(test, out=report.append)
    return result, "".join(report)

print(inspect.getdoc(price).splitlines()[0])
result, text = run_examples(price)
print("examples:", result.attempted, "failed:", result.failed)

def price_changed(minutes):                     # somebody makes it dearer and forgets the docstring
    return price(minutes) + 10

price_changed.__doc__ = ">>> price_changed(20)\\n150\\n"
result, text = run_examples(price_changed)
print("examples:", result.attempted, "failed:", result.failed)
print(*text.splitlines()[4:], sep="\\n")`, out: `Return the price of a ride in cents.
examples: 3 failed: 0
examples: 1 failed: 1
Expected:
    150
Got:
    160
` },
  codes: [{ title: 'PYTHON', name: "check_docs.py", src: `# A small documentation check, like the rule group D of Ruff: what is missing, what contradicts the code?
import ast

source = '''
def price(minutes: int) -> int:
    """Return the price in cents.

    Args:
        minute: Length of the ride.
    """

def discount(cents, percent):
    """discount"""

def _round(x):
    return x

class Ride:
    def end(self, when):
        raise RuntimeError("already ended")
'''

def problems(node):
    doc = ast.get_docstring(node)
    if node.name.startswith("_"):
        return                                  # internal: no docstring demanded
    if doc is None:
        yield "no docstring"
        return
    first = doc.splitlines()[0]
    if not (first[0].isupper() and first.endswith(".")):
        yield "first line is no sentence"
    if isinstance(node, ast.FunctionDef) and "Args:" in doc:
        real = {a.arg for a in node.args.args} - {"self"}
        told = {line.split(":")[0].strip() for line in doc.split("Args:")[1].splitlines() if ":" in line}
        for name in sorted(told - real):
            yield f"documents {name!r}, which does not exist"
        for name in sorted(real - told):
            yield f"{name!r} is not documented"

for node in ast.walk(ast.parse(source)):
    if isinstance(node, (ast.FunctionDef, ast.ClassDef)):
        for p in problems(node):
            print(f"{node.name}: {p}")`, out: `price: documents 'minute', which does not exist
price: 'minutes' is not documented
discount: first line is no sentence
Ride: no docstring
end: no docstring
` }],
  quiz: [["What belongs into a docstring first of all?",["Units, limits, special cases and exceptions","The types of the parameters","The name of the author"],0,"What the signature cannot say. The types stand in the annotations."],["The team decides against the database of ADR 7. What happens to ADR 7?",["It is deleted","It is corrected","It gets the status “superseded”, and a new ADR is written"],2,"The old reason stays readable."],["What does doctest check?",["Whether each function has a docstring","Whether the examples give the output that stands there","The spelling"],1,"So examples cannot get old unnoticed."]],
  cheat: ["Docstring: a command sentence, blank line, then units, limits, special cases, exceptions (PEP 257).","One style per project (Google, NumPy, Sphinx), checked by Ruff `D`; types only in annotations.","Examples as `>>> …`; run them: `python -m doctest file.py`, `pytest --doctest-modules`.","Pages: tutorial (learn), how-to (do), reference (look up), explanation (understand).","README: one sentence, one example, one command, links.","Sphinx: autodoc, intersphinx, large reference · Markdown tools: quick guides.","ADR: context, decision, consequences; numbered; superseded, never rewritten.","Changelog for people: Added, Changed, Deprecated, Removed, Fixed, Security."],
}),
/* == end documentation == */
/* == error-design == */
'error-design': lesson({
  min: 30,
  learn: ["Sort errors into bugs, expected cases and trouble outside, and treat each differently","Decide between an exception, None and a result object","Build a small exception hierarchy for a library","Translate foreign exceptions without losing the cause","Write messages that name value, rule and way out","Choose the place where an error is caught, logged and repeated"],
  met: ["Input", "Operation", "Result"],
  boxes: [["call","The call","user","wants a result"],["error","The error","bolt","bug, case or trouble"],["type","Its type","layers","what a caller can catch"],["border","The border","shield","where it is handled"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The ticket shop", h: "What should happen when it goes wrong?", 
      p: ["A shop sells concert tickets. Three things go wrong today. A customer types a voucher that does not exist. The payment service does not answer for two seconds. And a programmer has written `seats[row][num]` with row and num exchanged. The code treats all three the same: `except Exception: return None`. So the customer reads “Something went wrong”, the payment is lost, and the bug has lived for four months without anybody knowing.",
          "Errors are part of the design, just like parameters and results. Whoever calls a function must know what can fail and what they can do about it. In this lesson we first sort the errors. Then we decide how a function reports each kind, how a library gives its errors names, and at which place they are dealt with. The aim: the customer gets a helpful sentence, the operator a complete trace, and the bug is loud."],
      c: ["key","First ask what kind of error it is. Only then how you report it."], on: ["error"], o: {"mem":{"l":"The ticket shop","c":["except Exception: return None","three kinds of errors become one None","customer, operator and programmer learn nothing"],"hl":[2]}},
      f: [["error","mem","good","three kinds of errors become one None"]], note: "raise VoucherExpired(code, on=date(2026, 1, 31))", m: ["except Exception: return None","three kinds of errors become one None","customer, operator and programmer learn nothing"] },
    { tag: "THEORY", n: "Three kinds", h: "Is every error an error?", 
      p: ["The first kind are bugs: a wrong index, None where an object was expected, a broken assumption. The program itself is wrong. Nobody can handle that sensibly at run time, so let it fly: the request ends, the trace goes into the log, a person repairs the code. The second kind are expected cases: sold out, voucher expired, wrong password. They belong to the business, will happen every day, and the caller has an answer for each of them.",
          "The third kind is trouble outside: network, disk, another service. The program is right and the customer too. Here waiting and repeating may help, or a substitute, or an honest “please try later”. The same exception can belong to different kinds: a KeyError for a missing setting is trouble at the start, for a voucher typed by a customer an expected case, in your own table a bug. So the kind depends on the place, not on the class."],
      c: ["key","Bug: fix the code. Case: answer the user. Trouble: repeat, replace or postpone."], on: ["error"], o: {"mem":{"l":"Three kinds","c":["KeyError","where did the key come from?","bug, expected case or configuration"],"hl":[2]}},
      f: [["error","mem","good","where did the key come from?"]], note: "# who can do something about it: programmer, user or operator?", m: ["KeyError","where did the key come from?","bug, expected case or configuration"],
      table: [["Kind","Example","Who acts","Reaction"],["bug","index exchanged","programmer","let it fly, log the trace"],["expected case","voucher expired","user","a clear answer, no trace"],["trouble outside","payment timeout","operator, time","repeat, substitute, postpone"]] },
    { tag: "CONCEPT", n: "Fail fast", h: "Why complain so early?", 
      p: ["`Order(seats=-2)` is created, stored, sent on, and three steps later a total of −90 euros appears. The mistake was made at the beginning and becomes visible at the end. Failing fast means: check at the border, when the value comes in, and refuse to create an invalid object. In a dataclass the check stands in `__post_init__`. Behind it everybody may rely on it, and the many small checks in the middle disappear.",
          "The same holds for the start of the program. Read all settings once in `main`, check them, and end at once with a clear message if the address of the database is missing. That is far better than a KeyError at night on the first order. For assumptions about your own code there is `assert`: it says “this cannot happen”, and it is switched off by `python -O`. So never check user input with assert. For that you raise a ValueError."],
      c: ["key","The nearer the message is to the cause, the cheaper the search."], on: ["border"], o: {"mem":{"l":"Fail fast","c":["Order(seats=-2)","__post_init__ checks","ValueError here, not −90 euros later"],"hl":[2]}},
      f: [["border","mem","good","__post_init__ checks"]], note: "if self.seats < 1: raise ValueError(f\"seats must be at least 1, got {self.seats}\")", m: ["Order(seats=-2)","__post_init__ checks","ValueError here, not −90 euros later"] },
    { tag: "TRADE-OFF", n: "None, exception, result", h: "How do I report “not found”?", 
      p: ["Three ways. Return None: good if absence is ordinary and the reason is clear, `find_voucher(code) -> Voucher | None`. The type checker reminds the caller of the check. Raise an exception: good if the caller expects success and usually cannot go on, `get_voucher(code)`. The error cannot be overlooked and travels up by itself to where somebody can deal with it. Many libraries offer both and show it in the name: `find` and `get`, or `d.get(k)` and `d[k]`.",
          "The third is a result object: `Ok(value) | Err(reason)`, checked with `match`. It fits if failure is as normal as success and you want to collect: the import of 1,000 rows shall not stop at row 3, but give a list of all errors at the end. In Rust this is the standard, in Python it is a guest: everything else raises exceptions, and you have to translate in both directions. Use it in one place, not in the whole program."],
      c: ["key","None for “there is none”, an exception for “cannot do it”, a result for “collect all of them”."], on: ["call"], o: {"mem":{"l":"None, exception, result","c":["1,000 rows, 7 are wrong","Ok or Err for each row","993 imported, 7 reasons in a list"],"hl":[2]}},
      f: [["call","mem","good","Ok or Err for each row"]], note: "match redeem(code): case Ok(v): ...   case Err(reason): ...", m: ["1,000 rows, 7 are wrong","Ok or Err for each row","993 imported, 7 reasons in a list"] },
    { tag: "PROBLEM", n: "The value that lies", h: "Why is −1 worse than an error?", 
      p: ["`find_seat(name)` returns −1 if the person has no seat. The caller writes `row = seats[find_seat(\"Zoe\")]`, forgets the check, and gets the last seat, since −1 is a valid index in Python. No error, only the wrong person on the chair. Special values that look like normal ones are the worst way to report a failure: −1, 0, \"\", \"N/A\", `float(\"nan\")`. They calculate on, and the trace is cold when somebody notices.",
          "None is better, because it breaks at the next use. But it breaks there and not here, with the message “'NoneType' object is not subscriptable”, which names neither Zoe nor the reason. The same goes for the pair `return False, \"no seat\"`: a tuple is always true, so `if book(…):` accepts the failure as success. If a function cannot do what its name promises, it should raise. Then forgetting is loud."],
      c: ["warn","A failure that looks like a value will be calculated with."], bad: ["call"], o: {"mem":{"l":"The value that lies","c":["find_seat(\"Zoe\") → −1","seats[-1]","the last seat, without any error"],"hl":[2]}},
      f: [["call","mem","bad","seats[-1]"]], note: "raise LookupError(f\"no seat for {name!r}\")", m: ["find_seat(\"Zoe\") → −1","seats[-1]","the last seat, without any error"] },
    { tag: "CONCEPT", n: "A family of errors", h: "Which exceptions does my library raise?", 
      p: ["Give your library one base class: `class TicketError(Exception)`. Below it stand the cases that a caller wants to tell apart: `SoldOut`, `VoucherExpired`, `PaymentUnavailable`. Now everybody can choose how fine they want it: `except SoldOut` for one case, `except TicketError` for everything that comes from this library, without catching bugs as well. Inherit from Exception, never from BaseException: that one is for Ctrl+C and the end of the program.",
          "Not each message needs a class of its own. The question is: would a caller react differently? If not, one class with a different text is enough. Three to seven classes are plenty for most libraries. It is practical to inherit from a standard class too: `class UnknownVoucher(TicketError, LookupError)`, then `except LookupError` works as well. And the names of these classes belong to your public interface, just like functions: whoever renames one breaks foreign code."],
      c: ["key","One base class for the library, one subclass for each different reaction."], on: ["type"], o: {"mem":{"l":"A family of errors","c":["except TicketError","catches every case of the library","but no TypeError from a bug"],"hl":[2]}},
      f: [["type","mem","good","catches every case of the library"]], note: "class SoldOut(TicketError): ...", m: ["except TicketError","catches every case of the library","but no TypeError from a bug"] },
    { tag: "CONCEPT", n: "Data, not only text", h: "How does the caller get at the date?", 
      p: ["`raise VoucherExpired(\"voucher X7 expired on 2026-01-31\")`. The website wants to say it in German and with a link. If only the text exists, somebody will take it apart with a regular expression, and the next correction of the sentence breaks the website. So put the facts into attributes: `e.code`, `e.expired_on`. The text is made from them, for the log. The program looks at class and attributes, people read the text.",
          "In `__init__` you call `super().__init__(message)`, or `str(e)` is not what you expect. If your class takes several arguments, there is a trap: exceptions travel between processes by pickle, and pickle calls the class with `e.args`. If `args` holds only the finished text, but `__init__` wants two arguments, unpacking fails in the parent process. The simple way out: pass the arguments on with `super().__init__(code, on)` and build the text in `__str__`."],
      c: ["key","Class and attributes are for the program, the text is for people."], on: ["type"], o: {"mem":{"l":"Data, not only text","c":["website needs the date","e.expired_on instead of parsing the text","message may change at any time"],"hl":[2]}},
      f: [["type","mem","good","e.expired_on instead of parsing the text"]], note: "def __str__(self): return f\"voucher {self.code!r} expired on {self.on}\"", m: ["website needs the date","e.expired_on instead of parsing the text","message may change at any time"] },
    { tag: "SOLUTION", n: "Translate at the border", h: "Why should the caller not see a KeyError?", 
      p: ["Today your library keeps the vouchers in a dict, tomorrow in Redis. If a KeyError gets out, callers write `except KeyError`, and after the change nothing works any more: the inside has leaked. So translate where your layer ends: `except KeyError as e: raise UnknownVoucher(code) from e`. The caller sees a word from the world of tickets. The `from e` keeps the original in `__cause__`, and the trace shows both, joined by “The above exception was the direct cause of the following exception”.",
          "Without `from` the chain appears as well, but with the sentence “During handling of the above exception, another exception occurred”, which sounds like an accident in the handler. With `from None` you hide the inside on purpose, if it helps nobody. If you only want to add something, do not build a new class: `e.add_note(f\"while importing row {n}\")` (3.11) attaches a line to the exception, and a plain `raise` sends it on unchanged."],
      c: ["key","Each layer speaks its own language, and `from e` keeps the evidence."], on: ["border"], o: {"mem":{"l":"Translate at the border","c":["KeyError: 'X7'","raise UnknownVoucher(code) from e","the caller’s word, and the cause in the trace"],"hl":[2]}},
      f: [["border","mem","good","raise UnknownVoucher(code) from e"]], note: "except KeyError as e: raise UnknownVoucher(code) from e", m: ["KeyError: 'X7'","raise UnknownVoucher(code) from e","the caller’s word, and the cause in the trace"] },
    { tag: "CONCEPT", n: "Messages that help", h: "What stands in a good message?", 
      p: ["“Invalid input” is the most expensive message in the world: three people search for an hour. A good message answers three questions. What was expected? What came instead? What can be done now? `seats must be between 1 and 8, got 12`. Put the value in with `!r`: `f\"unknown voucher {code!r}\"` shows quotation marks, and so also the space at the end of `'X7 '` that everybody would overlook. Python itself has got better here: “Did you mean: 'price'?”",
          "Two recipients, two texts. The user gets a friendly sentence without technology and a number: “Payment is not possible at the moment. Reference 7f3a.” The log gets everything, class, trace, order number, under the same reference. And be careful with secrets: a password, a token, a card number must not stand in either one. Also do not tell strangers more than needed: at the login “user or password wrong”, not which of the two."],
      c: ["key","Expected, received, way out. And the value with `!r`."], on: ["error"], o: {"mem":{"l":"Messages that help","c":["“Invalid input”","expected, got, what now","“seats must be 1 to 8, got 12”"],"hl":[2]}},
      f: [["error","mem","good","expected, got, what now"]], note: "raise ValueError(f\"unknown voucher {code!r}, valid codes have 6 characters\")", m: ["“Invalid input”","expected, got, what now","“seats must be 1 to 8, got 12”"] },
    { tag: "SOLUTION", n: "Where to catch", h: "At which place is an error handled?", 
      p: ["Only where you can do something about it. Most functions can do nothing and should simply let exceptions through, without `try`. At the top stands the border: the web handler, the command line, the loop of a worker. There, and only there, `except Exception` is right: write the trace with `logging.exception`, answer the user, take the next job. One bad request must not end the server, but it must not disappear either.",
          "Catch and log at each level, and the same error stands in the log five times. So: either handle it or pass it on, not both. Repeating belongs to the place that knows whether it is safe: reading always, paying only with an idempotency key, otherwise the customer pays twice. Repeat only trouble, never bugs or cases, with growing pauses, some randomness and an upper limit. And cleaning up is done with `with` or `finally`, it needs no `except` at all."],
      c: ["key","Handle it or pass it on. `except Exception` stands only at the outermost border."], on: ["border"], o: {"mem":{"l":"Where to catch","c":["log and raise at five levels","five traces for one error","log once, at the border"],"hl":[2]}},
      f: [["border","mem","good","five traces for one error"]], note: "except TicketError as e: return 409, str(e)   except Exception: log.exception(\"…\"); return 500, ref", m: ["log and raise at five levels","five traces for one error","log once, at the border"] },
    { tag: "CASE", n: "Several at once", h: "How do I show all mistakes in one go?", v: "Python 3.11", 
      p: ["A form with five wrong fields that reports only the first one annoys: correct, send, next error, five times. Collect them. The simple form is a list: `errors.append((\"seats\", \"at least 1\"))`, and at the end one exception with the whole list as an attribute, `OrderInvalid(errors)`. Pydantic does exactly that. The same holds for a command that checks its configuration: it should name all missing settings at once.",
          "If the parts are themselves exceptions, for example from several parallel tasks, an `ExceptionGroup` holds them together: `raise ExceptionGroup(\"import\", errors)`. It is taken apart with `except*`: `except* VoucherExpired as g:` gets the part of this kind, the rest goes on. `asyncio.TaskGroup` reports its failures in this way. For the validation of a form it is mostly too much, a list is easier for the caller. Between the two, the question is again who will read it."],
      c: ["key","Checks collect all mistakes, and then raise once."], on: ["type"], o: {"mem":{"l":"Several at once","c":["five wrong fields","collect, then raise once","the user corrects them in one go"],"hl":[2]}},
      f: [["type","mem","good","collect, then raise once"]], note: "if errors: raise OrderInvalid(errors)", m: ["five wrong fields","collect, then raise once","the user corrects them in one go"] },
    { tag: "INTERVIEW", n: "Exceptions or results", h: "“How do you design error handling?”", 
      p: ["Begin with the kinds: “I separate bugs, expected cases and trouble outside, because somebody else has to act for each.” Then the places: checks at the border, few `try` in the middle, one catch-all at the top that logs with the trace. Then the interface: a small hierarchy with a base class, attributes instead of texts, foreign errors translated with `from`. This is an answer with an order, and each point has a reason.",
          "Typical follow-ups: “Why not return error codes?” Because they can be ignored, and an exception cannot. “And Go and Rust?” They make errors part of the result type, so that you see them in the signature; in Python that is invisible, and so the docstring must name them. “When do you catch Exception?” At the outermost border and around foreign plug-ins, and always with a log. “What is wrong with except: pass?” Nothing remains. That is exactly the problem."],
      c: ["key","Kinds, places, interface. In this order."], on: ["border"], o: {"mem":{"l":"Exceptions or results","c":["“When do you catch Exception?”","at the outermost border, with a log","never in the middle to calm it down"],"hl":[2]}},
      f: [["border","mem","good","at the outermost border, with a log"]], note: "“Who can do something about this error, and what do they need to know?”", m: ["“When do you catch Exception?”","at the outermost border, with a log","never in the middle to calm it down"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Ask first which kind it is. Bugs fly and are logged, cases get an answer, trouble is repeated or postponed. Check at the border and early, so that inside only valid objects exist. Report with an exception if you cannot do what the name promises, with None if absence is ordinary, with a result if you collect. Never with −1 or an empty text.",
          "A library has a base class, few subclasses with attributes, and translates foreign errors with `from e`. A message names what was expected and what came, with `!r`. Catch where you can act, log once, repeat only what is safe. In the next lesson we write down what others need to know, and the exceptions of a function belong to it: docstrings, documentation and decision records."],
      c: ["key","Early, loud, with a name and a value, and handled in one place."], on: ["border"], o: {"mem":{"l":"The rules","c":["something goes wrong","kind, type, message, border","each person gets what they need"],"hl":[2]}},
      f: [["border","mem","good","kind, type, message, border"]], note: "raise at the cause, translate at the layer, catch at the border", m: ["something goes wrong","kind, type, message, border","each person gets what they need"],
      table: [["Situation","Report"],["absence is ordinary","`None`, name `find_…`"],["cannot keep the promise","an exception, name `get_…`"],["many rows, collect","`Ok` or `Err` for each, or a list of errors"],["foreign exception","`raise Mine(…) from e`"],["only more context","`e.add_note(…)`, `raise`"],["outermost border","`except Exception`, `log.exception`"]] },
  ],
  code: { title: 'PYTHON', name: "tickets.py", src: `from datetime import date

class TicketError(Exception):
    """Base class of everything this library reports."""

class UnknownVoucher(TicketError, LookupError):
    def __init__(self, code):
        super().__init__(code)
        self.code = code
    def __str__(self):
        return f"unknown voucher {self.code!r}"

class VoucherExpired(TicketError):
    def __init__(self, code, on):
        super().__init__(code, on)                # args stay complete: pickle works
        self.code, self.on = code, on
    def __str__(self):
        return f"voucher {self.code!r} expired on {self.on}"

VOUCHERS = {"SPRING": (10, date(2026, 5, 31)), "OLD": (20, date(2025, 1, 31))}

def redeem(code, today):
    try:
        percent, until = VOUCHERS[code]
    except KeyError as e:
        raise UnknownVoucher(code) from e         # our word, the cause stays
    if today > until:
        raise VoucherExpired(code, until)
    return percent

def handle(code, today=date(2026, 3, 1)):         # the border: the only broad except
    try:
        return 200, f"{redeem(code, today)} percent off"
    except VoucherExpired as e:
        return 409, f"sorry, valid until {e.on:%d.%m.%Y}"   # attributes, not the text
    except TicketError as e:
        return 404, str(e)
    except Exception as e:
        return 500, f"reference 7f3a (log: {type(e).__name__}: {e})"

for code in ("SPRING", "SPRING ", "OLD", ["list"]):
    print(*handle(code))

try:
    redeem("X7", date(2026, 3, 1))
except LookupError as e:
    print(type(e).__name__, "| cause:", repr(e.__cause__))`, out: `200 10 percent off
404 unknown voucher 'SPRING '
409 sorry, valid until 31.01.2025
500 reference 7f3a (log: TypeError: cannot use 'list' as a dict key (unhashable type: 'list'))
UnknownVoucher | cause: KeyError('X7')
` },
  codes: [{ title: 'PYTHON', name: "collect.py", src: `from dataclasses import dataclass

@dataclass(frozen=True)
class Ok:
    value: object

@dataclass(frozen=True)
class Err:
    reason: str

def parse(line):                                  # failure is as normal as success here
    name, _, seats = line.partition(",")
    if not name.strip():
        return Err("no name")
    if not seats.strip().isdecimal():
        return Err(f"seats must be a number, got {seats.strip()!r}")
    return Ok((name.strip(), int(seats)))

good, bad = [], []
for n, line in enumerate(["Ann, 2", ", 3", "Bob, two", "Cem, 4"], start=1):
    match parse(line):
        case Ok(value):
            good.append(value)
        case Err(reason):
            bad.append(f"line {n}: {reason}")
print(good, bad, sep="\\n")

@dataclass(frozen=True)
class Order:                                      # fail fast: no invalid object exists
    name: str
    seats: int
    def __post_init__(self):
        if not 1 <= self.seats <= 8:
            raise ValueError(f"seats must be between 1 and 8, got {self.seats}")

def book(rows):
    errors = []
    for n, row in enumerate(rows, start=1):
        try:
            Order(*row)
        except ValueError as e:
            e.add_note(f"in row {n}")
            errors.append(e)
    if errors:
        raise ExceptionGroup("booking refused", errors)

try:
    book([("Ann", 2), ("Bob", 0), ("Cem", 12)])
except* ValueError as group:
    for e in group.exceptions:
        print(e, "|", *e.__notes__)`, out: `[('Ann', 2), ('Cem', 4)]
['line 2: no name', "line 3: seats must be a number, got 'two'"]
seats must be between 1 and 8, got 0 | in row 2
seats must be between 1 and 8, got 12 | in row 3
` }],
  quiz: [["A voucher typed by a customer does not exist. What kind of error is this?",["A bug","An expected case","Trouble outside"],1,"It happens every day, and the user gets a clear answer."],["Why `raise UnknownVoucher(code) from e` and not let the KeyError out?",["Callers should not depend on how the library stores its data","KeyError cannot be caught","It is faster"],0,"And `from e` keeps the original cause in the trace."],["Where is `except Exception` right?",["In every function, to be safe","Nowhere","At the outermost border, with a log entry"],2,"There one bad request must not end the whole program."]],
  cheat: ["Bug → let it fly and log · expected case → answer · trouble outside → repeat or postpone.","`None` if absence is ordinary (`find`), exception if the promise fails (`get`), never `-1` or `\"\"`.","Fail fast: check in `__post_init__` and at the start; `assert` only for your own assumptions.","Library: one base class from `Exception`, a subclass per different reaction, facts in attributes.","Translate: `raise Mine(x) from e`; only context: `e.add_note(…)`, then `raise`.","Message: expected, got (`{value!r}`), way out; no secrets.","Handle or pass on, not both; `except Exception` + `log.exception` only at the border.","Collect the mistakes of a form and raise once; `ExceptionGroup` and `except*` for parallel tasks."],
}),
/* == end error-design == */
/* == refactoring-legacy == */
'refactoring-legacy': lesson({
  min: 35,
  learn: ["Say what refactoring is, and what it is not","Record the present behaviour with characterisation tests","Find a seam and use it to get rid of clock, network and files","Work in steps so small that you can go back at any time","Change an interface with parallel change, without a big day","Replace a whole system piece by piece with a strangler"],
  met: ["Input", "Operation", "Result"],
  boxes: [["legacy","Old code","doc","works, no tests"],["net","Safety net","shield","tests of what it does now"],["seam","Seam","filter","a place to put something else in"],["new","New code","check","small, tested, clear"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "The taxi bill", h: "How do you change what nobody understands?", 
      p: ["A taxi company calculates its fares with `fare.py`: 400 lines, twelve years old, no tests, the author has left. It runs every day, and it is right, or at least everybody has got used to it. Now a night surcharge is to be added. The first idea is always the same: “We write it anew.” Three months later the new version is missing eleven special cases that nobody had written down, because they stood only in the old code.",
          "Michael Feathers calls legacy code simply code without tests. Not the age is the problem, but that after a change nobody can say whether everything still works. This gives us the order of this lesson. First we stretch a net under the code: tests that record what it does today. Then we find a place where we can take hold of it. Then we change it in small steps. And only at the end we add the surcharge."],
      c: ["key","Legacy code is code without a net. So stretch the net first, then climb."], on: ["legacy"], o: {"mem":{"l":"The taxi bill","c":["fare.py, 400 lines, no tests","record, find a seam, small steps","the surcharge, without a surprise"],"hl":[2]}},
      f: [["legacy","mem","good","record, find a seam, small steps"]], note: "python -m pytest tests/test_fare_today.py", m: ["fare.py, 400 lines, no tests","record, find a seam, small steps","the surcharge, without a surprise"] },
    { tag: "THEORY", n: "What refactoring means", h: "Is every clean-up a refactoring?", 
      p: ["Refactoring means: change the structure, keep the behaviour. Nobody outside notices anything, except that the next change is easier. This is a strict word. If you also correct a mistake while you are at it, that is no refactoring, but a change of behaviour, and it belongs into a commit of its own. Kent Beck speaks of two hats: you wear either the one for restructuring or the one for new functions. You may change hats often, but never wear both.",
          "What belongs to the behaviour? Results, side effects such as files and mails, exceptions, and often also the order of the output or the text of a message that another program evaluates. Hyrum’s law puts it like this: with enough users, somebody depends on every observable property, whatever you promised. The speed may count as well. So before you begin, write down who uses the code and what they get from it."],
      c: ["key","Refactoring: other structure, same behaviour. A bug fix is another commit."], on: ["net"], o: {"mem":{"l":"What refactoring means","c":["clean up and fix a rounding error together","two hats, two commits","each one can be checked and undone"],"hl":[2]}},
      f: [["net","mem","good","two hats, two commits"]], note: "git commit -m \"refactor: extract base_fare, no change of behaviour\"", m: ["clean up and fix a rounding error together","two hats, two commits","each one can be checked and undone"] },
    { tag: "SOLUTION", n: "Characterisation tests", h: "What do I test if nobody knows the rules?", 
      p: ["A normal test says what the code should do. A characterisation test says what it does. You call the old function with an input, write a nonsense value as the expectation, `assert fare(3.2, \"day\") == -1`, run it and read in the failure what really comes out: 12.22. This number goes into the test. You do not judge whether 12.22 is right. You only hold it, so that you notice when it changes.",
          "It goes faster with a table. Take many inputs, among them the edges: 0, exactly at the limit, just beside it, negative, very large, None, and run the old code over them all. Store the results in a file, the golden master. After each step you compare. Which inputs are missing is shown by coverage: `coverage run --branch` marks the lines and branches that no input has reached so far. A line without cover is a hole in the net."],
      c: ["key","Do not ask what is right. Record what is, including the strange parts."], on: ["net"], o: {"mem":{"l":"Characterisation tests","c":["assert fare(3.2, \"day\") == -1","run it, read the real value","== 12.22 goes into the test"],"hl":[2]}},
      f: [["net","mem","good","run it, read the real value"]], note: "golden = {args: old_fare(*args) for args in product(KMS, TIMES)}", m: ["assert fare(3.2, \"day\") == -1","run it, read the real value","== 12.22 goes into the test"] },
    { tag: "PROBLEM", n: "You find a mistake", h: "Do I correct it at once?", 
      p: ["While recording you notice that a ride of 0 km costs 5.5, and that at 30 km the price falls by 20 cents. Clearly wrong! Your fingers itch. But perhaps the accounting corrects these 20 cents by hand every month, or a customer has it in the contract. In twelve years a mistake becomes a rule that others have built on. If you change it quietly while cleaning up, the search begins later in the wrong place.",
          "So: record it in the test, with a comment, `# strange: cheaper than 29 km, see ticket 812`, and ask somebody who knows the business. Then decide, and correct it in a separate step with its own commit. The test that held the old value is changed in the same commit, so that everybody can see in the history on which day the behaviour changed and why. The rest of the net stays untouched."],
      c: ["warn","Never correct a mistake silently inside a refactoring. Somebody may rely on it."], bad: ["legacy"], o: {"mem":{"l":"You find a mistake","c":["fare(30) < fare(29)","record, ask, own commit","the change of behaviour is visible"],"hl":[2]}},
      f: [["legacy","mem","bad","record, ask, own commit"]], note: "assert fare(30, \"day\") == 56.7   # strange, ticket 812: cheaper than 29 km", m: ["fare(30) < fare(29)","record, ask, own commit","the change of behaviour is visible"] },
    { tag: "CONCEPT", n: "The seam", h: "How do I test it without the network?", 
      p: ["In the middle of `fare()` stands `datetime.now().hour`, and `requests.get(…)` fetches the fuel price. So the result is different every hour, and without a network nothing works. You need a seam, a place where you can change the behaviour without changing the code there. Python has many of them, because names are looked up only when the program runs. With `unittest.mock.patch(\"fare.get_fuel_price\", return_value=1.8)` the test puts something else in the place of the name.",
          "Patching gives the first foothold, since not a single line of the old code has to be touched. But it knows the inside, “in this module, under this name”, and breaks with every restructuring. So use it only to get the first tests. Then make a real seam: a parameter with the old value as the default, `def fare(km, *, now=datetime.now, fuel=get_fuel_price)`. Old callers notice nothing, and tests pass in what they need."],
      c: ["key","First patch to get a test at all. Then a parameter with a default, and the patch goes."], on: ["seam"], o: {"mem":{"l":"The seam","c":["datetime.now() in the middle","def fare(km, *, now=datetime.now)","the test passes a fixed time"],"hl":[2]}},
      f: [["seam","mem","good","def fare(km, *, now=datetime.now)"]], note: "assert fare(5, now=lambda: datetime(2026, 1, 1, 23)) == 17.0", m: ["datetime.now() in the middle","def fare(km, *, now=datetime.now)","the test passes a fixed time"],
      table: [["Seam","What the old code notices"],["`mock.patch` on a name","nothing, but the test knows the inside"],["parameter with a default","one line in the signature"],["extracted method, overwritten in a subclass","one new method"],["environment variable, configuration","nothing, for whole services"]] },
    { tag: "CONCEPT", n: "Sprout and wrap", h: "What if there is no time for all this?", 
      p: ["The surcharge is needed on Friday, and `fare()` cannot be tested by then. Two techniques of Feathers help. Sprout: write the new part as a new function, `night_surcharge(start, km)`, with its own tests, and call it from the old code in a single line. The old code does not get better, but it does not grow either, and what is new is clean from the first day.",
          "Wrap: rename the old function to `_fare_core` and write a new `fare` with the old name, which calls it and does something before or after: `return _fare_core(km) + night_surcharge(…)`. The callers notice nothing. In Python a decorator can do that too. Both are no excuse for never cleaning up. But they stop the decline, and after a year of such changes a good part of the logic stands in small tested functions."],
      c: ["key","New logic never goes into the untested block. It sprouts beside it, or wraps it."], on: ["new"], o: {"mem":{"l":"Sprout and wrap","c":["surcharge needed on Friday","new function with tests, one line in the old code","the old block does not grow"],"hl":[2]}},
      f: [["new","mem","good","new function with tests, one line in the old code"]], note: "total = old_total + night_surcharge(start, km)", m: ["surcharge needed on Friday","new function with tests, one line in the old code","the old block does not grow"] },
    { tag: "CONCEPT", n: "Small steps", h: "How small is small?", 
      p: ["A step is small enough if you can be sure of it at a glance, and if undoing it does not hurt. Rename a variable. Run the tests. Extract five lines into a function. Run the tests. Replace the text by a constant. Run the tests. Each takes a minute, and after each one you could commit. If the tests turn red, you do not search. You go back to the last green state, `git restore .`, and take a smaller step.",
          "This sounds slow and is the fastest way. The dangerous state is the other one: for three days nothing runs, forty files are open, and you do not know which of the changes was wrong. Let the editor do the mechanical steps, rename, extract, inline, move: PyCharm and VS Code do them safely in most cases. But not everywhere, since Python finds names at run time. After renaming, search for the old name as a text, in `getattr`, templates and configuration."],
      c: ["key","One step, tests green, commit. Red means go back, not search."], on: ["net"], o: {"mem":{"l":"Small steps","c":["extract, rename and move at once, tests red","git restore .","three steps, each of them green"],"hl":[2]}},
      f: [["net","mem","good","git restore ."]], note: "git commit -am \"extract base_fare\"   # every few minutes", m: ["extract, rename and move at once, tests red","git restore .","three steps, each of them green"] },
    { tag: "SOLUTION", n: "From block to functions", h: "In which order do I take it apart?", 
      p: ["First make the code readable without moving it: rename `x2` to `night`, replace `5.5` by `BASE_FEE`. This gives understanding, and nearly nothing can break. Then separate what is mixed, “split phase”: first all input, then calculation, then output. Then extract the pure calculation, piece by piece from the inside to the outside. A block with a comment above it, `# discount`, already has its name.",
          "How do you see which parameters a piece needs? Everything that it reads and that was created before it becomes a parameter. Everything that it creates and that is used after it becomes the result. If that is six things, the cut is in the wrong place. Move code first so that lines that belong together stand together. What remains at the end is a `fare()` that names the steps. The new surcharge is now one more line and one more small function."],
      c: ["key","Names first, then phases, then extract. What is read becomes a parameter, what is needed later the result."], on: ["new"], o: {"mem":{"l":"From block to functions","c":["a block with # discount above it","reads km and kind, creates rate","def discount(km, kind) → rate"],"hl":[2]}},
      f: [["new","mem","good","reads km and kind, creates rate"]], note: "return round((BASE_FEE + distance_price(km)) * discount(km, kind), 2)", m: ["a block with # discount above it","reads km and kind, creates rate","def discount(km, kind) → rate"] },
    { tag: "SOLUTION", n: "Parallel change", h: "How do I change a signature with 60 callers?", 
      p: ["`fare(km, kind)` is to become `fare(ride)`. Sixty callers in five projects. Changing all at once is a big day with a big risk. Parallel change, also “expand, migrate, contract”, has three phases. Expand: the new form is added, the old one still works and calls the new one. Migrate: the callers move over one by one, in many small commits, for as long as it takes. Contract: when nobody uses the old form, it is deleted.",
          "So that nobody forgets it, the old function warns: `warnings.warn(\"use fare_for(ride)\", DeprecationWarning, stacklevel=2)`. `stacklevel=2` names the line of the caller instead of the warning itself. Since 3.13 there is a decorator, `@warnings.deprecated(\"use fare_for(ride)\")`, which type checkers and editors understand too. In the tests you switch the warning to an error, `-W error::DeprecationWarning`, and so find the remaining callers. The same three phases work for columns in a database."],
      c: ["key","Expand, migrate, contract. In between, old and new both work."], on: ["seam"], o: {"mem":{"l":"Parallel change","c":["60 callers of fare(km, kind)","the old form calls the new one and warns","move one by one, then delete"],"hl":[2]}},
      f: [["seam","mem","good","the old form calls the new one and warns"]], note: "@warnings.deprecated(\"use fare_for(ride)\")   # Python 3.13", m: ["60 callers of fare(km, kind)","the old form calls the new one and warns","move one by one, then delete"] },
    { tag: "CASE", n: "The strangler", h: "And if it is a whole system?", 
      p: ["The entire old billing is to be replaced. A big switch on 1 January, old off, new on, has often gone wrong. Martin Fowler’s picture is the strangler fig, a plant that grows around an old tree until it stands alone. Put a facade in front of the old system, at first it passes everything through. Then take one small, whole part, for example the airport rides, build it new, and let the facade send this part to the new code. Then the next one.",
          "Before you switch over, let both run: the old result counts, the new one is only calculated and compared. This is called a shadow run, or “branch by abstraction” with comparison. Differences go into the log. In the first week you will find the rules that nobody told you about. When a week has passed without a difference, you switch over, with a switch that takes a second to turn back. And at the end, really delete the old part."],
      c: ["key","Replace piece by piece behind a facade. Let both calculate, compare, then switch."], on: ["new"], o: {"mem":{"l":"The strangler","c":["ride → facade","old result counts, new one is compared","differences in the log, before any customer sees them"],"hl":[2]}},
      f: [["new","mem","good","old result counts, new one is compared"]], note: "if new != old: log.warning(\"differs: %s old=%s new=%s\", ride, old, new)", m: ["ride → facade","old result counts, new one is compared","differences in the log, before any customer sees them"] },
    { tag: "TRADE-OFF", n: "Rewrite, or not at all", h: "When is a new start right?", 
      p: ["Joel Spolsky called the complete rewrite the worst mistake a software company can make: old code looks ugly because it contains the corrections of many years. During the rewrite the old system goes on changing, so you run after a moving target, and customers get nothing new for a year. In favour of a rewrite speak only a few things: the platform is dead, the code is small enough for two weeks, or the requirements are really different now.",
          "And there is the third possibility: do nothing. If the code runs, is seldom changed and nobody complains, any restructuring is a cost without a return. Refactoring needs a reason, and the best one is a change that is due. Then you clean exactly what is in the way of this change, not the whole module. The explanation for the boss is not “technical debt” but: “With one day of preparation the surcharge takes two days, without it five.”"],
      c: ["key","Refactor what is in the way of the next change. No more."], on: ["legacy"], o: {"mem":{"l":"Rewrite, or not at all","c":["“We should rewrite it all”","which change is due?","clean this path, leave the rest"],"hl":[2]}},
      f: [["legacy","mem","good","which change is due?"]], note: "preparation 1 day + feature 2 days < feature 5 days", m: ["“We should rewrite it all”","which change is due?","clean this path, leave the rest"] },
    { tag: "INTERVIEW", n: "The old monster", h: "“You get 2,000 lines without tests. What do you do?”", 
      p: ["The weak answer is “I would refactor it” or “rewrite it”. Begin with a question: “Which change is due, and who uses it?” Then the order: read and run it, record the behaviour with characterisation tests at the outer edge, look at the coverage, open a seam where clock, network or database are in the way, small steps with commits, and only then the change itself. Say why: because nobody knows which behaviour others rely on.",
          "Then the follow-ups come. “There is no time for tests.” Sprout: write the new part separately and tested. “The tests need the database.” Start with it, a slow net is better than none. “How do you know that you are done?” When the change that was due is easy. And tell a real case, with something that went wrong. Whoever has done it once can say which special case they only found because of the net."],
      c: ["key","Which change is due? Record, seam, small steps, then the change."], on: ["net"], o: {"mem":{"l":"The old monster","c":["“I would rewrite it”","first a question, then an order","“I record what it does today, because …”"],"hl":[2]}},
      f: [["net","mem","good","first a question, then an order"]], note: "characterise → seam → small steps → change", m: ["“I would rewrite it”","first a question, then an order","“I record what it does today, because …”"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Refactoring changes the structure and keeps the behaviour. Old code first gets a net of characterisation tests that record what it does today, with all its oddities. Seams get you past clock, network and files: first by patching, then by a parameter with a default. Then come small steps, each green, each in a commit of its own. Red means go back.",
          "Mistakes that you find are recorded and corrected separately. Interfaces change by expanding, migrating and contracting, whole systems by a strangler with a comparison run. New logic sprouts beside the old block if there is no time. And do only as much as the next change needs. In the next lesson we deal with a question that old code often answers badly: what should happen when something goes wrong?"],
      c: ["key","Net, seam, small steps. Structure and behaviour are never changed together."], on: ["new"], o: {"mem":{"l":"The rules","c":["old code without tests","record, open, take apart","code in which the next change is easy"],"hl":[2]}},
      f: [["new","mem","good","record, open, take apart"]], note: "green → small step → green → commit", m: ["old code without tests","record, open, take apart","code in which the next change is easy"],
      table: [["Situation","Technique"],["nobody knows the rules","characterisation tests, golden master"],["clock, network, files in the way","seam: patch, then a parameter"],["no time","sprout or wrap"],["many callers","expand, migrate, contract"],["a whole system","strangler with a shadow run"],["a mistake found","record it, ask, own commit"]] },
  ],
  code: { title: 'PYTHON', name: "fare_net.py", src: `from itertools import product

def old_fare(km, kind, x2=False):                 # twelve years old, nobody knows the rules
    p = 5.5
    if km > 0:
        if km <= 10:
            p = p + km * 2.1
        else:
            p = p + 21 + (km - 10) * 1.6
    if kind == "k":
        p = p * 0.9
    if x2:
        p = p + 4
    if km >= 30:
        p = p - 1.8                               # strange, ticket 812
    return round(p, 2)

# 1. the net: record what it does today, not what it should do
CASES = list(product([0, 1, 9.99, 10, 10.01, 29, 30, 100, -3], ["", "k"], [False, True]))
golden = {c: old_fare(*c) for c in CASES}
print(len(golden), "cases,", golden[29, "", False], golden[30, "", False])

def check(new):
    return [(c, want, got) for c, want in golden.items() if (got := new(*c)) != want]

# 2. new structure in small steps, same behaviour
BASE_FEE, NEAR, FAR, LIMIT = 5.5, 2.1, 1.6, 10

def distance_price(km):
    near = min(max(km, 0), LIMIT)
    return near * NEAR + max(km - LIMIT, 0) * FAR

def fare(km, kind, luggage=False):
    price = (BASE_FEE + distance_price(km)) * (0.9 if kind == "k" else 1)
    return round(price + (4 if luggage else 0) - (1.8 if km >= 30 else 0), 2)

print("differences:", check(fare))

# 3. somebody "corrects" the strange line while cleaning up: the net notices
def fare_too_clever(km, kind, luggage=False):
    return round(fare(km, kind, luggage) + (1.8 if km >= 30 else 0), 2)

bad = check(fare_too_clever)
print("differences:", len(bad), "first:", bad[0])`, out: `36 cases, 56.9 56.7
differences: []
differences: 8 first: ((30, '', False), 56.7, 58.5)
` },
  codes: [{ title: 'PYTHON', name: "seam_strangler.py", src: `import warnings
from datetime import datetime

# seam: a parameter whose default is the old behaviour
def is_night(now=datetime.now):
    return now().hour >= 22 or now().hour < 6

print(is_night(lambda: datetime(2026, 1, 1, 23)), is_night(lambda: datetime(2026, 1, 1, 12)))

# parallel change: the old form calls the new one and warns
def fare_for(ride):
    return round(5.5 + ride["km"] * 2.1, 2)

def fare(km):
    warnings.warn("use fare_for(ride)", DeprecationWarning, stacklevel=2)
    return fare_for({"km": km})

with warnings.catch_warnings(record=True) as seen:
    warnings.simplefilter("always")
    print(fare(4), "|", seen[0].category.__name__, seen[0].message)

# strangler: both calculate, the old result counts, differences are written down
def old_airport(ride):
    return 40 if ride["km"] < 25 else 55

def new_airport(ride):
    return 40 if ride["km"] <= 25 else 55

differences, SWITCHED = [], set()
def billing(ride):
    if ride["kind"] in SWITCHED:
        return new_airport(ride)
    old = old_airport(ride)
    if (new := new_airport(ride)) != old:
        differences.append((ride["km"], old, new))
    return old

print([billing({"kind": "airport", "km": k}) for k in (10, 25, 40)], "differences:", differences)`, out: `True False
13.9 | DeprecationWarning use fare_for(ride)
[40, 55, 55] differences: [(25, 55, 40)]
` }],
  quiz: [["What does a characterisation test record?",["What the code should do","What the code does today","How fast the code is"],1,"Also the strange parts. It is a net, not a judgement."],["You find a mistake while refactoring. What now?",["Record it, ask, and correct it in a commit of its own","Correct it quietly at once","Ignore it"],0,"Somebody may rely on it. The change must be visible."],["What are the phases of a parallel change?",["Plan, build, test","Red, green, refactor","Expand, migrate, contract"],2,"In between the old and the new form both work."]],
  cheat: ["Refactoring: other structure, same behaviour; a bug fix is a commit of its own.","Characterisation test: call it, read the real value, put it into the test.","Golden master: many inputs with edges, stored results, compare after each step.","Seam: `mock.patch` for the first test, then a parameter with a default.","Small step → green → commit; red → `git restore .`, not a search.","No time: sprout (new function beside it) or wrap (new function around it).","Many callers: expand, migrate, contract, with a `DeprecationWarning`.","Whole system: facade, strangler, shadow run, then switch over and delete."],
}),
/* == end refactoring-legacy == */
/* == code-review == */
'code-review': lesson({
  min: 30,
  learn: ["Say what a review is for, and what tools should do instead","Read a change in a sensible order, from the purpose to the details","Find the mistakes that are typical of Python code","Write comments that name a consequence and say how important they are","Prepare a pull request that is easy to review","Deal with disagreement without winning or losing"],
  met: ["Input", "Operation", "Result"],
  boxes: [["author","Author","user","wants to merge"],["change","The change","code","small, one purpose"],["reviewer","Reviewer","search","asks questions"],["tools","Tools","gear","format, lint, types, tests"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Forty comments", h: "Why was the bug not found?", 
      p: ["A pull request of the cinema team: 900 lines, “seat reservation and some clean-up”. The review brings forty comments: a blank line here, a better name there, single or double quotes. After three days all forty are done, two people are annoyed, and the change is merged. On Saturday evening two customers sit on the same seat. Between reading the free seats and saving there was a gap. The line was in the pull request. Nobody had said a word about it.",
          "Studies at Microsoft and Google show that reviews find fewer functional mistakes than most people think. Their gain lies just as much in readable code and in shared knowledge. All the more it matters where you look first. In this lesson we take the order: what tools do, what you read first, which mistakes are typical in Python, how you say it, and how the author can make it easy for you."],
      c: ["key","Attention is limited. Whoever spends it on quotes has none left for the gap."], on: ["reviewer"], o: {"mem":{"l":"Forty comments","c":["900 lines, 40 comments on style","look at the behaviour first","the double booking is found before Saturday"],"hl":[2]}},
      f: [["reviewer","mem","good","look at the behaviour first"]], note: "# read free seats … save: what happens in between?", m: ["900 lines, 40 comments on style","look at the behaviour first","the double booking is found before Saturday"] },
    { tag: "THEORY", n: "What it is for", h: "Is a review a search for errors?", 
      p: ["A review has several purposes. It finds mistakes, above all in the thinking: a forgotten case, a wrong assumption. It keeps the code understandable, for the reviewer is the first person who has to read it without the author. It spreads knowledge, so that afterwards two people know the place. And it protects the structure, since somebody asks whether this belongs here at all.",
          "What it is not: a test, an examination of the author, or a second developer who rewrites everything according to their own taste. Google’s guide for reviewers puts the standard like this: approve a change as soon as it definitely improves the health of the code, even if it is not perfect. There is no perfect code, only better code. The question is therefore not “would I have written it like that?” but “is the system better with it than without it, and do I understand it?”"],
      c: ["key","The measure is “better than before and understandable”, not “as I would have done it”."], on: ["change"], o: {"mem":{"l":"What it is for","c":["“I would have used a class here”","does it improve the code definitely?","taste: leave it, or mark it as optional"],"hl":[2]}},
      f: [["change","mem","good","does it improve the code definitely?"]], note: "approve = the code base gets better, not perfect", m: ["“I would have used a class here”","does it improve the code definitely?","taste: leave it, or mark it as optional"] },
    { tag: "SOLUTION", n: "First the machines", h: "What should no person say any more?", 
      p: ["Line length, quotes, order of imports, unused variables, missing annotations: no person should write a comment about these. `ruff format` settles the layout, `ruff check` finds unused imports and mutable defaults, mypy or Pyright checks the types, pytest the behaviour. They run before the commit, for example with pre-commit, and again in CI. The pull request reaches the reviewer only when all are green. This saves time, and it saves nerves: nobody argues with a formatter.",
          "If you notice that you write the same comment for the third time, make a rule of it: a Ruff rule, a test, a line in the guide of the team. But do not switch on everything. A tool that reports a hundred false alarms trains people to look away. And green tools say nothing about whether the right thing was built. They only clear the view for that question."],
      c: ["key","What a tool can say, no person should say."], on: ["tools"], o: {"mem":{"l":"First the machines","c":["comment “please sort the imports”","ruff with rule I in CI","never discussed again"],"hl":[2]}},
      f: [["tools","mem","good","ruff with rule I in CI"]], note: "ruff format --check . && ruff check . && mypy src && pytest -q", m: ["comment “please sort the imports”","ruff with rule I in CI","never discussed again"],
      table: [["Question","Who answers"],["layout, imports","formatter"],["unused, mutable default","linter"],["wrong type, None","type checker"],["known cases","tests"],["right problem, gap, names, structure","people"]] },
    { tag: "SOLUTION", n: "The order", h: "Where do I start with 300 lines?", 
      p: ["Not with line 1. First the description: which problem is being solved, and is it one? If the approach is wrong, all comments on details are wasted, so say it at once and stop. Second the tests: they tell you what the author thinks should happen, and which cases they have not thought of. Third the heart, the file with the actual decision, mostly 30 lines. There you read slowly. Only then the rest: callers, wiring, renamed things, quickly.",
          "While reading, go through the questions by weight. Does it do the right thing, also in the edge cases? Is it safe, with secrets, with input from outside? What happens when something fails, or when two do it at the same time? Does it fit into the structure? Are the tests such that they could fail? Do I understand names and flow? And last of all the small things. If you have only ten minutes, you have still dealt with the most important ones."],
      c: ["key","Purpose, tests, heart, rest. From the expensive questions to the cheap ones."], on: ["reviewer"], o: {"mem":{"l":"The order","c":["300 lines in 9 files","description, tests, heart of 30 lines","the big questions first"],"hl":[2]}},
      f: [["reviewer","mem","good","description, tests, heart of 30 lines"]], note: "purpose → design → behaviour → failure → tests → names → details", m: ["300 lines in 9 files","description, tests, heart of 30 lines","the big questions first"] },
    { tag: "PROBLEM", n: "Typical in Python", h: "Which mistakes do you look for?", 
      p: ["Every language has its favourites, and trained eyes find them quickly. A mutable default, `def f(x, seen=[])`. A variable from a loop in a lambda, that has the last value for all. `if value:` where 0 or an empty text are allowed. `except Exception` that hides the bug. A list that is changed while the loop runs over it. `datetime.now()` without a time zone. Money as float. `is` instead of `==` for numbers and texts.",
          "Then the ones of the second row: a generator that is used twice and is empty the second time. A dictionary or list that the function changes although it belongs to the caller. In asyncio a forgotten `await`, or a blocking call such as `time.sleep` and `requests` in a coroutine. A query inside a loop, the well-known N+1. SQL or a shell command built with an f-string. Part of this Ruff finds (`B006`, `B023`, `ASYNC`, `S608`), but by no means everything."],
      c: ["warn","Learn the ten most frequent traps by heart. Then you see them in passing."], bad: ["change"], o: {"mem":{"l":"Typical in Python","c":["for f in fields: checks.append(lambda x: x[f])","all lambdas share the variable f","every check looks at the last field"],"hl":[2]}},
      f: [["change","mem","bad","all lambdas share the variable f"]], note: "ruff check --select B,S,ASYNC,DTZ,PERF", m: ["for f in fields: checks.append(lambda x: x[f])","all lambdas share the variable f","every check looks at the last field"],
      table: [["In the diff","The question"],["`=[]`, `={}` in a def","shared between calls?"],["`if x:`","are 0 and \"\" allowed values?"],["`except Exception`","which bug does it hide?"],["read, then write","who comes in between?"],["loop with a query","how many rows will there be?"],["f-string with SQL","who controls the value?"]] },
    { tag: "CASE", n: "What is not there", h: "How do you find a missing line?", 
      p: ["The most difficult mistakes do not stand in the diff, because they are missing. No test for the empty list. No limit for the number of tickets. No time limit for the call to the payment service. The new status is handled in three places, and a fourth place was not touched and so does not even appear in the pull request. The diff shows only what was changed. So for each change ask: who else uses this? And search the project for the name.",
          "A small list of questions helps: what happens with nothing, with one, with very many? Twice in succession, twice at the same time? If the other side is slow, or answers nonsense? When the old version still runs during the deployment and the new one already writes into the database? Can it be undone? And: how will we notice in operation that it does not work? With the double booking, “twice at the same time” would have been enough."],
      c: ["key","The diff shows what is there. Your task is to ask for what is missing."], on: ["reviewer"], o: {"mem":{"l":"What is not there","c":["new status in 3 places","search the project for it","the fourth place, unchanged and wrong"],"hl":[2]}},
      f: [["reviewer","mem","good","search the project for it"]], note: "git grep -n \"Status\\.\" -- src/", m: ["new status in 3 places","search the project for it","the fourth place, unchanged and wrong"] },
    { tag: "CONCEPT", n: "A good comment", h: "How do I say it so that it helps?", 
      p: ["“This is wrong.” What is wrong, for whom, and what now? A good comment has three parts: observation, consequence, proposal. “If two customers book at the same moment, both see the seat as free here (line 42), and the second one overwrites the first. Could we let the database decide with a unique constraint?” The author can check that, and even disagree with it. And it is about the code, not about the person: “this function returns None” instead of “you forgot”.",
          "Say how important it is, since the author cannot guess. Many teams use prefixes, known as Conventional Comments: `blocking:`, `suggestion:`, `question:`, `nit:` for trifles, `praise:`. A nit may be ignored, without a discussion. An honest question is often the best form: “What happens here with an empty list?” Either there is an answer, and it belongs into the code, or the author finds the mistake alone. And say what is good. That is information as well."],
      c: ["key","Observation, consequence, proposal. And how important it is."], on: ["reviewer"], o: {"mem":{"l":"A good comment","c":["“This is wrong.”","what, for whom, what now","“blocking: two bookings at once overwrite each other, …”"],"hl":[2]}},
      f: [["reviewer","mem","good","what, for whom, what now"]], note: "nit: `n` could be called `free_seats`", m: ["“This is wrong.”","what, for whom, what now","“blocking: two bookings at once overwrite each other, …”"] },
    { tag: "SOLUTION", n: "Easy to review", h: "What can the author do?", 
      p: ["The most important thing is the size. After some 400 lines attention falls sharply, an often quoted study of Cisco says, and everybody knows the joke: ten lines, ten comments, a thousand lines, “looks good to me”. So one purpose for each pull request. Clean-up and new function are separate. A large feature is cut into slices that can each be merged, if necessary behind a switch. Generated files and moved code get a commit of their own, so that they can be skipped.",
          "Then the description: why, what, how did you check it, what are you unsure about? “Please look at `reserve()` above all, I am not sure about the lock” is worth more than a page of text. Before you ask for a review, read your own diff once from top to bottom, as if it were from somebody else. You will find the forgotten `print` yourself. That is not only politeness, it saves a whole round."],
      c: ["key","Small, one purpose, with a why. And read it yourself first."], on: ["author"], o: {"mem":{"l":"Easy to review","c":["900 lines, three purposes","cut into three pull requests","three quick reviews instead of a slow one"],"hl":[2]}},
      f: [["author","mem","good","cut into three pull requests"]], note: "Why · What · How checked · Where am I unsure", m: ["900 lines, three purposes","cut into three pull requests","three quick reviews instead of a slow one"] },
    { tag: "CASE", n: "The seat", h: "What does the review of the heart look like?", 
      p: ["Let us look at the lines. `free = load_free(show)`, then `if seat in free:`, then `save(show, seat, name)`. The names are good, the tests are green, Ruff is content. Now the questions. With one customer: fine. Twice in succession: the second one gets “taken”, fine. At the same moment: both load, both see the seat, both save. Between question and action there is a gap, just as with `exists` and `open`.",
          "The proposal has to fit the cause. A lock in the program does not help, since four server processes run. It has to be decided by the one place that all share: a unique constraint on (show, seat), and `INSERT` either works or raises an IntegrityError. Then the check before it is only for a nicer message. Finally the reviewer asks for a test that would have failed before. A review that ends with a test is worth twice as much."],
      c: ["key","Go through the cases: none, one, twice, at the same time. The heart deserves these four minutes."], on: ["change"], o: {"mem":{"l":"The seat","c":["seat in free, then save","two customers at once","both get seat 7; a unique constraint decides"],"hl":[2]}},
      f: [["change","mem","good","two customers at once"]], note: "blocking: two requests can pass the check in line 42 before either saves", m: ["seat in free, then save","two customers at once","both get seat 7; a unique constraint decides"] },
    { tag: "TRADE-OFF", n: "Different opinions", h: "What if we do not agree?", 
      p: ["First ask what it is about. If facts decide, measure or try it: “is it slower?” has an answer. If a rule of the team decides, the rule counts. If neither, and both ways are fine, the author decides, because they have thought about it for longest and will maintain it. The sentence “I would do it differently, but it is fine” with an approval is a sign of strength. The reviewer’s no needs a reason, a yes does not.",
          "After two rounds in writing, talk, for ten minutes, and write the result into the pull request so that others can read it. If the discussion is about the direction, it does not belong into this review but into a decision record. As the author, take a comment first as a sign that something could be misunderstood: explaining it only in the reply does not help the next reader. Improve the code or the comment in the code."],
      c: ["key","Facts first, then team rules, then the author decides."], on: ["author"], o: {"mem":{"l":"Different opinions","c":["two rounds, no agreement","talk for ten minutes, write down the result","merged on the same day"],"hl":[2]}},
      f: [["author","mem","good","talk for ten minutes, write down the result"]], note: "“I would do it differently, but this is fine. Approved.”", m: ["two rounds, no agreement","talk for ten minutes, write down the result","merged on the same day"] },
    { tag: "CONCEPT", n: "Speed and culture", h: "How long may a review wait?", 
      p: ["A change that waits gets old: conflicts, forgotten context, and the author begins two other things. Google recommends an answer within one working day, not the finished review, but a first reaction. Many teams have fixed times for it, for instance after lunch, so that nobody is torn out of their work. If many small pull requests wait for each other, the review is the bottleneck, and one more developer does not help at all.",
          "Who reviews whom? Everybody, also beginners the experienced. A question such as “why is it done like this?” often hits the sore point. Two reviewers are not twice as good, since each relies on the other. For risky places, such as payment, login and migrations, a CODEOWNERS file names somebody who must look. And code from AI tools gets the same review. More so, because it looks convincing: whoever submits it must be able to explain it."],
      c: ["key","First reaction within a day. Small changes flow, large ones get stuck."], on: ["author"], o: {"mem":{"l":"Speed and culture","c":["5 pull requests waiting for 3 days","conflicts, lost context","fixed review times, smaller changes"],"hl":[2]}},
      f: [["author","mem","good","conflicts, lost context"]], note: "# CODEOWNERS:  /src/payment/  @payment-team", m: ["5 pull requests waiting for 3 days","conflicts, lost context","fixed review times, smaller changes"] },
    { tag: "INTERVIEW", n: "Review this, please", h: "“What do you say about this code?”", 
      p: ["You get 30 lines and the task to review them aloud. Do not begin with the names. Ask for the purpose: “What should it do, and how many calls are there?” Then say your order: “First I check whether it does the right thing, then the failure cases, then the structure, last the style.” Then name two or three real findings with their consequence and mark the weight: “This one would block for me, this one is a trifle.”",
          "Also expected is the other direction: “How do you take criticism?” An example is best: a review in which you were wrong and what you changed. And “A colleague always writes LGTM. What do you do?” Make smaller pull requests, ask concretely: “Can you look at the lock in line 42?”, and talk about it in the team without blaming. In all three answers the interviewer listens for the same: whether people like to work with you."],
      c: ["key","Purpose, order, two findings with consequence and weight. Friendly and clear."], on: ["reviewer"], o: {"mem":{"l":"Review this, please","c":["30 lines and ten minutes","ask, name the order, weigh","“This blocks, because … This is a nit.”"],"hl":[2]}},
      f: [["reviewer","mem","good","ask, name the order, weigh"]], note: "“First behaviour, then failure, then structure, then style.”", m: ["30 lines and ten minutes","ask, name the order, weigh","“This blocks, because … This is a nit.”"] },
    { tag: "RECAP", n: "The rules", h: "What do you take along?", 
      p: ["Machines do what machines can: format, lint, types, known cases. People ask whether the right thing is built, whether it holds when things go wrong or happen twice, and whether the next person understands it. Read the purpose, then the tests, then the heart of the change, and the rest quickly. And ask for what is missing, because the diff will not show it.",
          "Comments name observation, consequence and proposal, and say how important they are. Authors send small changes with one purpose and read them themselves first. Approve what makes the code better, even if you would have done it differently. That was the module about clean code: idioms, functions, smells, safe changes, errors, documentation and the view of others. In all seven lessons the same question stood behind it: what will the next person need who works here?"],
      c: ["key","Expensive questions first, small changes, and a tone that you would like to hear yourself."], on: ["change"], o: {"mem":{"l":"The rules","c":["a pull request","tools, purpose, tests, heart, what is missing","better code and two people who know it"],"hl":[2]}},
      f: [["change","mem","good","tools, purpose, tests, heart, what is missing"]], note: "observation → consequence → proposal → weight", m: ["a pull request","tools, purpose, tests, heart, what is missing","better code and two people who know it"],
      table: [["Situation","Do"],["style","a tool, not a comment"],["900 lines","ask to split it"],["a trifle","`nit:`, may be ignored"],["a real mistake","`blocking:` with the consequence and a test"],["matter of taste","the author decides"],["two rounds without a result","talk, write down the result"]] },
  ],
  code: { title: 'PYTHON', name: "traps.py", src: `# Eight lines from pull requests that look fine at first sight
def remember(seat, seen=[]):                       # 1 mutable default
    seen.append(seat)
    return seen
remember("A1")
print("default:", remember("B2"))

checks = {f: (lambda row: row[f]) for f in ("name", "mail")}      # 2 late binding
print("lambda:", checks["name"]({"name": "Ann", "mail": "a@b"}))
fixed = {f: (lambda row, f=f: row[f]) for f in ("name", "mail")}
print("fixed: ", fixed["name"]({"name": "Ann", "mail": "a@b"}))

def discount(percent=None):                        # 3 truth instead of None
    return percent or 5
print("0 percent becomes", discount(0))

seats = ["A1", "A2", "A3", "B1"]                   # 4 changed during the loop
for s in seats:
    if s.startswith("A"):
        seats.remove(s)
print("left over:", seats)

rows = (n for n in (3, 4))                         # 5 generator used twice
print("sum:", sum(rows), "count:", len(list(rows)))

print("float money:", 0.1 + 0.2 == 0.3, round(2.675, 2))          # 6 money as float

def cheapest(prices):                              # 7 changes the caller's list
    prices.sort()
    return prices[0]
mine = [9, 4, 7]
cheapest(mine)
print("my list:", mine)

free, saved = {7}, {}                              # 8 the gap between question and action
def reserve(name):
    ok = 7 in free                                 # both ask …
    yield
    if ok:
        saved[7] = name                            # … and both save
a, b = reserve("Ann"), reserve("Bob")
next(a); next(b)
for r in (a, b):
    next(r, None)
print("seat 7 belongs to", saved[7], "- and Ann has a ticket too")`, out: `default: ['A1', 'B2']
lambda: a@b
fixed:  Ann
0 percent becomes 5
left over: ['A2', 'B1']
sum: 7 count: 0
float money: False 2.67
my list: [4, 7, 9]
seat 7 belongs to Bob - and Ann has a ticket too
` },
  codes: [{ title: 'PYTHON', name: "mini_review.py", src: `# A small reviewer: what a tool can find, no person has to say
import ast

source = '''
def book(show, seats=[], *, cur):
    if seats == None:
        return
    try:
        cur.execute(f"INSERT INTO b VALUES ('{show}')")
    except Exception:
        pass
    print("done")
    return {s: (lambda: s) for s in seats}
'''

class Review(ast.NodeVisitor):
    def __init__(self):
        self.found = []
    def say(self, node, weight, text):
        self.found.append((node.lineno, weight, text))
    def visit_FunctionDef(self, node):
        for d in node.args.defaults:
            if isinstance(d, (ast.List, ast.Dict, ast.Set)):
                self.say(d, "blocking", "mutable default: shared between all calls")
        self.generic_visit(node)
    def visit_Compare(self, node):
        if isinstance(node.ops[0], ast.Eq) and isinstance(node.comparators[0], ast.Constant) and node.comparators[0].value is None:
            self.say(node, "nit", "use \`is None\`")
        self.generic_visit(node)
    def visit_ExceptHandler(self, node):
        if len(node.body) == 1 and isinstance(node.body[0], ast.Pass):
            self.say(node, "blocking", "error is swallowed: nobody will notice a failure")
        self.generic_visit(node)
    def visit_Call(self, node):
        name = getattr(node.func, "attr", getattr(node.func, "id", ""))
        if name == "execute" and isinstance(node.args[0], ast.JoinedStr):
            self.say(node, "blocking", "SQL built with an f-string: injection")
        if name == "print":
            self.say(node, "question", "still needed?")
        self.generic_visit(node)

r = Review()
r.visit(ast.parse(source))
ORDER = ["blocking", "question", "nit"]
for line, weight, text in sorted(r.found, key=lambda f: (ORDER.index(f[1]), f[0])):
    print(f"{weight}: line {line}: {text}")
print("not found by the tool: the lambda, the missing test, two bookings at once")`, out: `blocking: line 2: mutable default: shared between all calls
blocking: line 6: SQL built with an f-string: injection
blocking: line 7: error is swallowed: nobody will notice a failure
question: line 9: still needed?
nit: line 3: use \`is None\`
not found by the tool: the lambda, the missing test, two bookings at once
` }],
  quiz: [["What do you read first in a pull request?",["Line 1 of the first file","The description: which problem is solved, and is the approach right?","The names of the variables"],1,"If the approach is wrong, comments on details are wasted."],["What does the prefix `nit:` tell the author?",["A trifle that may be ignored","The change must not be merged","A question about the tests"],0,"Weights save discussions."],["You and the author disagree, and both solutions are fine. Who decides?",["The more senior person","The reviewer","The author"],2,"A no needs a reason. Taste is none."]],
  cheat: ["Tools first: format, lint, types, tests, in CI; no person comments on quotes.","Order: purpose → tests → heart → rest; behaviour, failure, structure, names, details.","Cases: none, one, many, twice, at the same time, slow or wrong answers from outside.","Ask for what is missing; `git grep` for the places that the diff does not show.","Python traps: `=[]`, late binding, `if x:`, broad `except`, float money, SQL with f-strings.","Comment: observation, consequence, proposal, weight (`blocking`, `question`, `nit`).","Author: small, one purpose, a why, own diff read first.","Approve what makes the code better; facts, team rules, then the author decides."],
}),
/* == end code-review == */
};
