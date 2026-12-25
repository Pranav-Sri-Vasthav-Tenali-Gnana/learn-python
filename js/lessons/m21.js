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
};
