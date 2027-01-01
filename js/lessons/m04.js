import { lesson } from '../mk.js';
export default {
/* == iterator-protocol == */
'iterator-protocol': lesson({
  min: 34,
  learn: ["Explain the protocol behind every loop: `iter`, `next`, `StopIteration`","Tell an iterable from an iterator, and lazy from single-use","Write a class that can be looped over again and again","Use `iter(callable, sentinel)` and `next(it, default)`","Avoid the traps: used-up iterators, half-used iterators, changes during a loop","Stop `zip` and `map` from dropping data silently"],
  met: ["Input", "Operation", "Result"],
  boxes: [["able","Iterable","layers","has __iter__"],["tor","Iterator","route","__iter__ + __next__"],["next","next()","play","one item"],["stop","StopIteration","x","exhausted"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "One protocol", h: "What do a list, a file and a generator have in common?", 
      p: ["You can write `for x in …` over all three, and also over a dict, a database cursor or a download. They have nothing else in common: a file has no length, a generator has no index. What they share is one small agreement. An **iterable** has `__iter__`, which returns an **iterator**. An iterator has `__next__`, which returns the next item, or raises **`StopIteration`** if there is none. An iterator also has `__iter__`, and it returns itself.",
          "Everything that goes through items uses this agreement: comprehensions, `list()`, `sum()`, `zip()`, `in`, and the unpacking `a, b = pair`. So whoever fulfils it can be used in all these places at once. In this lesson we take the loop apart, build a class of our own, and then look at the mistakes: a second loop that finds nothing, a search that has eaten the first items, and a `zip` that loses data without a word."],
      c: ["key","Iterable: `__iter__` returns an iterator. Iterator: `__next__` returns items, then raises `StopIteration`."], on: ["able"], o: {"mem":{"l":"One protocol","c":["for x in anything","iter(anything) → iterator;  next(iterator) → item","items, one after the other"],"hl":[2]}},
      f: [["able","mem","good","iter(anything) → iterator;  next(iterator) → item"]], note: "iter(iterable) → iterator · next(iterator) → item … StopIteration", m: ["for x in anything","iter(anything) → iterator;  next(iterator) → item","items, one after the other"] },
    { tag: "THEORY", n: "for, expanded", h: "What does a for loop really do?", 
      p: ["It calls `iter(items)` **once** and keeps the iterator. Then it calls `next()` on it, binds the result to `x` and runs the body, again and again. When `next()` raises `StopIteration`, the loop catches it and ends; you never see it. Written out: `it = iter(items)`, then `while True: try: x = next(it) except StopIteration: break`, then the body. In the bytecode these are the two instructions `GET_ITER` and `FOR_ITER`.",
          "Look at what is missing. No index, no length, no question “are there more?”. The loop asks for one item and takes what comes. Therefore it also works with things whose end nobody knows: lines of a growing file, messages from a queue, numbers without end. And it explains why the loop holds only **one** item at a time. Whether there are ten lines or ten million, the memory needed is the same, as long as you do not collect them in a list."],
      c: ["key","`for` = `iter()` once, `next()` repeatedly, the end at `StopIteration`. No index, no length."], on: ["next"], o: {"mem":{"l":"for, expanded","c":["for x in [1, 2]","next → 1, next → 2, next → StopIteration","the body ran twice"],"hl":[2]}},
      f: [["next","mem","good","next → 1, next → 2, next → StopIteration"]], note: "it = iter([1, 2]); next(it) → 1; next(it) → 2; next(it) → StopIteration", m: ["for x in [1, 2]","next → 1, next → 2, next → StopIteration","the body ran twice"] },
    { tag: "CONCEPT", n: "Iterable vs iterator", h: "Why is the second loop empty?", 
      p: ["A list is an iterable, but not an iterator. Each loop calls `iter(numbers)` and gets a **new** iterator with a position of its own. So you can loop twice, and even inside each other. A generator, an open file, a `map` or a `zip` object **is** an iterator: `iter(g)` returns `g` itself, with the position where it stands. After the first loop it stands at the end, and there it stays. The second loop gets the same object and is finished at once, without an error.",
          "That is what makes the bug so quiet. `rows = (parse(line) for line in f)`, then `len(list(rows))` for the log, then `save(rows)`, and nothing is saved. The test is short: `iter(x) is x` is True for an iterator. So if you need the data twice, make a list of it. And when you write a function, accept any iterable, but go through it only once, or begin with `items = list(items)`."],
      c: ["warn","Generators, files, `map`, `zip` are used up after one pass. A second loop finds nothing and says nothing."], bad: ["tor"], o: {"mem":{"l":"Iterable vs iterator","c":["list(g); list(g)","both get the same iterator, and it stands at the end","[0, 1, 2], then []"],"hl":[2]}},
      f: [["tor","mem","bad","both get the same iterator, and it stands at the end"]], note: "g = (x for x in range(3)); list(g) → [0, 1, 2]; list(g) → []", m: ["list(g); list(g)","both get the same iterator, and it stands at the end","[0, 1, 2], then []"] },
    { tag: "THEORY", n: "Lazy or used up", h: "Is range an iterator?", 
      p: ["No, and the question shows that two properties are often mixed up. **Lazy** means: the items are calculated only when somebody asks for them. **Single-use** means: after one pass it is empty. `range(10**9)` is lazy, since it stores only start, stop and step. But it is not used up: it has a length, an index, and each loop starts from the beginning. `next(range(3))` is a TypeError, because it is no iterator.",
          "Dict views such as `d.keys()` belong in the same group: they store nothing, they show the dict as it is now, and you can go through them as often as you like. `map`, `filter`, `zip`, `enumerate`, `reversed` and generator expressions are both: lazy **and** single-use. A list is neither. If you are designing something yourself, lazy and reusable is the friendliest combination, and the next step shows how little it takes."],
      c: ["key","Lazy is not the same as single-use. `range` and dict views are lazy and can be used again."], on: ["able"], o: {"mem":{"l":"Lazy or used up","c":["range(3), map(f, xs), [1, 2, 3]","lazy and reusable · lazy and single-use · neither","next(range(3)) → TypeError"],"hl":[2]}},
      f: [["able","mem","good","lazy and reusable · lazy and single-use · neither"]], note: "r = range(10**9); len(r), r[5]   ·   next(r) → TypeError: 'range' object is not an iterator", m: ["range(3), map(f, xs), [1, 2, 3]","lazy and reusable · lazy and single-use · neither","next(range(3)) → TypeError"] },
    { tag: "SOLUTION", n: "Reusable class", h: "How do you make your own class loopable?", 
      p: ["The obvious way is a trap. `__iter__` returns `self`, `__next__` counts `self.n` down, and the class works, once. It is an iterator, so the second loop is empty, and two loops inside each other steal items from one another: `list(zip(c, c))` gives `[(3, 2)]`. The position is a property of the **loop**, not of the object, and here it lies in the object.",
          "So `__iter__` must return a new iterator each time. The shortest way is to write it as a generator: `def __iter__(self): n = self.start; while n > 0: yield n; n -= 1`. Each call of `__iter__` makes a new generator with an `n` of its own, and the generator already has `__next__`. If your class only wraps a list, one line is enough: `return iter(self._items)`. You need a class with `__next__` only if the iterator itself should have further methods or must be saved and restored."],
      c: ["key","Write `__iter__` as a generator. Each loop then gets an iterator of its own."], on: ["able"], o: {"mem":{"l":"Reusable class","c":["list(c); list(c); zip(c, c)","three calls of __iter__ and more, each a fresh generator","all complete"],"hl":[2]}},
      f: [["able","mem","good","three calls of __iter__ and more, each a fresh generator"]], note: "class Countdown: · def __iter__(self): · n = self.start · while n > 0: yield n; n -= 1", m: ["list(c); list(c); zip(c, c)","three calls of __iter__ and more, each a fresh generator","all complete"] },
    { tag: "CONCEPT", n: "iter and next", h: "What do the second arguments do?", 
      p: ["Both functions have a second form that few people know. **`iter(function, stop)`** calls the function again and again, without arguments, and gives you each result, until the result equals `stop`. That turns the old pattern “read, check, process, read again” into a normal loop: `for block in iter(lambda: f.read(8192), b\"\"):`. It fits everything that says by a special value that it is finished: a socket, a queue with `None` as the last entry, an API without a next page.",
          "**`next(it, default)`** returns the default at the end instead of raising `StopIteration`. With a generator expression it is the shortest way to “the first one that fits”: `next((u for u in users if u.active), None)`. It stops at the first hit, so it does not look at the rest. Forget the default, and an empty result becomes a StopIteration somewhere in your program, which is hard to understand there."],
      c: ["key","`iter(read, b\"\")`: call until the stop value comes. `next(it, None)`: the first item, or the default."], on: ["next"], o: {"mem":{"l":"iter and next","c":["iter(lambda: f.read(4), b\"\")","calls read until it returns b\"\"","b\"abcd\", b\"efgh\", b\"ij\""],"hl":[2]}},
      f: [["next","mem","good","calls read until it returns b\"\""]], note: "first = next((u for u in users if u.active), None)", m: ["iter(lambda: f.read(4), b\"\")","calls read until it returns b\"\"","b\"abcd\", b\"efgh\", b\"ij\""] },
    { tag: "CONCEPT", n: "Consumers", h: "Which functions eat your iterator?", 
      p: ["All those that need the items: `list`, `sum`, `max`, `sorted`, `\"\".join`, and also the unpacking. Three of them stop **early**: `any` at the first true value, `all` at the first false one, and `in` at the first hit. For big data this is excellent, since `any(is_error(line) for line in log)` reads only up to the first error. But the iterator is then half used: everything up to and including the hit is gone, and the next loop begins behind it.",
          "`5 in g` looks like a harmless question and changes `g`. Do not ask an iterator such questions if you still need the items. If you have to look ahead, there are two honest ways: for small data a list, for large data one pass that does both jobs at once. `itertools.tee` makes two iterators out of one, but it has to keep everything that one of them has read and the other has not, so with very different speeds it is a hidden list."],
      c: ["warn","`x in iterator` removes everything up to the hit. The next loop starts behind it."], bad: ["tor"], o: {"mem":{"l":"Consumers","c":["g = iter(range(10)); 5 in g","reads 0, 1, 2, 3, 4, 5","next(g) → 6"],"hl":[2]}},
      f: [["tor","mem","bad","reads 0, 1, 2, 3, 4, 5"]], note: "any(is_error(line) for line in log)      # reads only up to the first error", m: ["g = iter(range(10)); 5 in g","reads 0, 1, 2, 3, 4, 5","next(g) → 6"] },
    { tag: "CONCEPT", n: "Unpacking", h: "What happens in first, *rest = data?", 
      p: ["Unpacking is iteration too. `a, b = pair` calls `iter`, takes two items, and then asks for a third, to be sure that nothing is left over. Too few or too many give a ValueError: “not enough values to unpack”. So the right side can be anything iterable: a text, a file, a generator. With a star, `first, *middle, last = data`, the rest is collected in a **list**, and therefore everything is read: never do that with an endless generator.",
          "The star also works in the other direction, `[*a, *b]`, `{*a}`, `f(*args)`, and joins iterables. Since Python 3.15 it may even stand in a comprehension: `[*row for row in table]` makes one flat list out of a list of lists. Before 3.15 this is a SyntaxError, and you write `[x for row in table for x in row]` or `itertools.chain.from_iterable(table)`, which are both right in every version."],
      c: ["key","Unpacking asks for one item more than needed. The star collects the rest in a list."], on: ["next"], o: {"mem":{"l":"Unpacking","c":["first, *rest = \"abcd\"","takes one, collects the others","'a' and ['b', 'c', 'd']"],"hl":[2]}},
      f: [["next","mem","good","takes one, collects the others"]], note: "[x for row in table for x in row]      # since 3.15 also: [*row for row in table]", m: ["first, *rest = \"abcd\"","takes one, collects the others","'a' and ['b', 'c', 'd']"] },
    { tag: "PROBLEM", n: "Changing it", h: "May you delete items during the loop?", 
      p: ["With a **list** nothing warns you, and that is the bad news. The list iterator keeps only a position, 0, 1, 2 and so on. If you remove the item at position 1, all later ones move forward by one, the iterator goes on to position 2, and the item that has just moved to position 1 is never looked at. From `[1, 2, 2, 3]` the loop “remove each 2” leaves `[1, 2, 3]`. If you append in the loop, it may never end.",
          "A **dict** and a **set** check it: if the size has changed since the start, the next step raises “RuntimeError: dictionary changed size during iteration”. That is annoying, but honest. The repair is the same for all three: do not change what you are going through, build something new, `items = [x for x in items if x != 2]`. If the object itself must stay the same, go through a copy: `for key in list(d): if old(key): del d[key]`."],
      c: ["warn","Removing from a list while looping skips items silently. Build a new list, or loop over a copy."], bad: ["able"], o: {"mem":{"l":"Changing it","c":["for x in [1, 2, 2, 3]: remove the 2s","the second 2 moves to a place already visited","[1, 2, 3]"],"hl":[2]}},
      f: [["able","mem","bad","the second 2 moves to a place already visited"]], note: "for key in list(d): · if old(key): del d[key]      # goes through a copy of the keys", m: ["for x in [1, 2, 2, 3]: remove the 2s","the second 2 moves to a place already visited","[1, 2, 3]"] },
    { tag: "VERSION", n: "Unequal lengths", h: "Where did the last three rows go?", v: "Python 3.14", 
      p: ["`zip(names, prices)` stops at the **shorter** one. If the file with the prices lacks three lines, you get three products fewer, no error, and a wrong sum at the end. Often that is not what anybody wanted. Since Python 3.10 you can say that both must have the same length: `zip(names, prices, strict=True)` raises a ValueError as soon as one of them ends earlier. `map` with several iterables has the same weakness, and has had `strict=True` since 3.14.",
          "Make it a habit: whenever two lists belong together row by row, write `strict=True`. Leave it out only if the short one is meant to decide, as in `zip(count(1), lines)`. If you want the longest one to decide, take `itertools.zip_longest(a, b, fillvalue=0)`. One detail for iterators: when `zip` notices the end of the second one, it has already taken an item from the first, and this item is lost."],
      c: ["key","`zip(a, b, strict=True)` (3.10) and `map(f, a, b, strict=True)` (3.14) report different lengths."], bad: ["stop"], o: {"mem":{"l":"Unequal lengths","c":["zip([1, 2, 3], [\"a\", \"b\"])","stops after two, the 3 is lost","with strict=True: ValueError"],"hl":[2]}},
      f: [["stop","mem","bad","stops after two, the 3 is lost"]], note: "for name, price in zip(names, prices, strict=True): ...", m: ["zip([1, 2, 3], [\"a\", \"b\"])","stops after two, the 3 is lost","with strict=True: ValueError"] },
    { tag: "THEORY", n: "StopIteration", h: "Why does a generator raise RuntimeError?", 
      p: ["`StopIteration` is a signal for the loop, not a normal error. If it escapes in the wrong place, something ends that should not. Formerly this happened in generators: a forgotten `next(it)` on an empty iterator raised `StopIteration` in the middle of the body, the loop outside took it for the normal end, and half of the data was missing. Since Python 3.7 (PEP 479) such a `StopIteration` is turned into **RuntimeError: generator raised StopIteration**, and the bug is visible.",
          "Two rules follow. In a generator you finish with `return`, never with `raise StopIteration`. And each `next()` in a generator gets a default or a `try`: `first = next(it, None)`, then `if first is None: return`. In your own `__next__`, on the other hand, `raise StopIteration` is right, for that is its agreed signal. After the end an iterator must go on raising it at each further call, and not begin again."],
      c: ["key","In a generator: `return`. In `__next__`: `raise StopIteration`. For a single item: `next(it, default)`."], on: ["stop"], o: {"mem":{"l":"StopIteration","c":["def g(): yield next(iter([]))","StopIteration escapes from the body","RuntimeError instead of a silent end"],"hl":[2]}},
      f: [["stop","mem","good","StopIteration escapes from the body"]], note: "first_ok = next((r for r in rows if r.ok), None)", m: ["def g(): yield next(iter([]))","StopIteration escapes from the body","RuntimeError instead of a silent end"] },
    { tag: "CONCEPT", n: "Async iteration", h: "What does async for do differently?", 
      p: ["It may **wait** for the next item. An ordinary `next()` must return at once; if the item has still to come over the network, the whole event loop would stand still. So there is a second protocol with the same form: `__aiter__` returns the iterator, and `__anext__` is a coroutine, which is awaited, and raises `StopAsyncIteration` at the end. `async for message in stream:` uses it, and while it waits, other tasks run.",
          "You hardly ever write these methods by hand. An `async def` function with `yield` is an **async generator** and has them already. All rules of this lesson are valid again: it can be used once, half used is half used, and an early `break` leaves it open, so wrap it in `contextlib.aclosing(...)`. What does not exist is an async `list()` or `sum()`: you write `[x async for x in stream]`. The module “Concurrency & asyncio” uses this for streams and for APIs with many pages."],
      c: ["key","`async for` = `__aiter__` + an awaited `__anext__` + `StopAsyncIteration`. Same rules, but it can wait."], on: ["tor"], o: {"mem":{"l":"Async iteration","c":["async for page in pages()","waits for the network, other tasks go on","the next page"],"hl":[2]}},
      f: [["tor","mem","good","waits for the network, other tasks go on"]], note: "async for msg in websocket: ...   ·   async def pages(): ... yield page", m: ["async for page in pages()","waits for the network, other tasks go on","the next page"] },
    { tag: "CASE", n: "Pages of an API", h: "How do you hide the pages from the caller?", 
      p: ["An API gives 20 results and a cursor for the next page. Without this lesson each caller has a `while` loop with cursor handling, and one of them will forget the last page. So put it into a class: `Pages(client, query)`, and its `__iter__` is a generator. It fetches a page, hands out the items with `yield from page[\"items\"]`, takes the cursor, and returns when there is none. The caller writes `for item in Pages(client, \"python\"):` and nothing else.",
          "Look at what you get for nothing. It is **lazy**: `itertools.islice(Pages(...), 30)` fetches two pages and not fifty. It is **reusable**: the second loop starts again at page one, because `__iter__` makes a new generator. It works with `next((i for i in pages if i.ok), None)`, with `any`, with `zip`. And in a test the client is a small class with three pages in a list. This is the agreement at its best: you fulfil it once, and everything in Python can work with your class."],
      c: ["key","Pagination belongs in `__iter__` with `yield from`. Callers loop, and only the needed pages are fetched."], on: ["able"], o: {"mem":{"l":"Pages of an API","c":["islice(Pages(client, \"q\"), 3), two items per page","fetches page 1, then page 2, then stops","3 items, 2 requests"],"hl":[2]}},
      f: [["able","mem","good","fetches page 1, then page 2, then stops"]], note: "def __iter__(self): · cursor = None · while True: page = fetch(cursor); yield from page[\"items\"]; cursor = page[\"next\"]; if cursor is None: return", m: ["islice(Pages(client, \"q\"), 3), two items per page","fetches page 1, then page 2, then stops","3 items, 2 requests"] },
    { tag: "RECAP", n: "Recap", h: "What do you take along?", 
      p: ["Each loop is `iter()` once and then `next()` until `StopIteration`. Whoever can be asked for an iterator is iterable; whoever has a position and gives the next item is an iterator. A list gives a new iterator each time. A generator gives itself, and therefore it is empty after one pass. With this one distinction you can explain nearly every strange empty list.",
          "In your own classes write `__iter__` as a generator. Ask two questions about every iterator in your code: does somebody need it twice, and has somebody already taken something out of it? For pairs of lists write `strict=True`, and never change what you are going through. In this lesson `yield` appeared several times as a shortcut for an iterator. The next lesson, “Generators In Depth”, looks at it closely: a function that stops in the middle, and that you can even send something to."],
      c: ["key","Two questions: does somebody need it twice? Has somebody already taken something?"], on: ["able"], o: {"mem":{"l":"Recap","c":["an unexpected empty list","is it an iterator that was already used?","list(...) once, then work with the list"],"hl":[2]}},
      f: [["able","mem","good","is it an iterator that was already used?"]], note: "Every loop is iter + next + StopIteration.", m: ["an unexpected empty list","is it an iterator that was already used?","list(...) once, then work with the list"],
      table: [["Concept","Rule"],["Iterable","__iter__ returns a fresh iterator (reusable)"],["Iterator","__next__ + __iter__ returning self (single-use)"],["for loop","iter() once, next() until StopIteration"],["iter(f, sentinel)","call f until it returns sentinel"],["next(it, default)","no StopIteration"],["Async","__aiter__ / __anext__ / StopAsyncIteration"],["zip, map","strict=True reports different lengths"]] },
  ],
  code: { title: 'PYTHON', name: "main.py", src: `items = [10, 20, 30]
it = iter(items)
print(next(it), next(it), next(it), next(it, "done"))
print("list is its own iterator:", iter(items) is items, "| iterator is:", iter(it) is it)

class Once:                                    # the trap: the position lies in the object
    def __init__(self, start): self.n = start
    def __iter__(self): return self
    def __next__(self):
        if self.n <= 0: raise StopIteration
        self.n -= 1
        return self.n + 1
class Countdown:                               # right: each loop gets a fresh generator
    def __init__(self, start): self.start = start
    def __iter__(self):
        n = self.start
        while n > 0:
            yield n
            n -= 1
for cls in (Once, Countdown):
    c = cls(3)
    print(cls.__name__, list(c), list(c))
o, c = Once(3), Countdown(3)
print("zip with itself:", list(zip(o, o)), list(zip(c, c)))

g = iter(range(10))
print("5 in g:", 5 in g, "then next:", next(g))

numbers = [1, 2, 2, 3]
for x in numbers:
    if x == 2:
        numbers.remove(x)                      # skips the second 2
print("removed while looping:", numbers)
d = {"a": 1, "b": 2}
try:
    for key in d:
        del d[key]
except RuntimeError as e:
    print("dict:", e)

try:
    print(list(zip("abc", [1, 2])), list(zip("abc", [1, 2], strict=True)))
except ValueError as e:
    print("strict:", e)`, out: `10 20 30 done
list is its own iterator: False | iterator is: True
Once [3, 2, 1] []
Countdown [3, 2, 1] [3, 2, 1]
zip with itself: [(3, 2)] [(3, 3), (2, 2), (1, 1)]
5 in g: True then next: 6
removed while looping: [1, 2, 3]
dict: dictionary changed size during iteration
strict: zip() argument 2 is shorter than argument 1
` },
  codes: [{ title: 'PYTHON', name: "pages.py", src: `import io
from itertools import islice

class FakeClient:
    def __init__(self):
        self.requests = 0
    def search(self, query, cursor=None):
        self.requests += 1
        page = cursor or 0
        items = [f"{query}-{page * 2 + i}" for i in (1, 2)]
        return {"items": items, "next": page + 1 if page < 2 else None}

class Pages:
    def __init__(self, client, query):
        self.client, self.query = client, query
    def __iter__(self):
        cursor = None
        while True:
            page = self.client.search(self.query, cursor)
            yield from page["items"]
            cursor = page["next"]
            if cursor is None:
                return

client = FakeClient()
pages = Pages(client, "py")
print(list(islice(pages, 3)), "requests:", client.requests)
print(list(pages), "requests:", client.requests)          # starts again at page one
print("first match:", next((x for x in pages if x.endswith("4")), None))

f = io.BytesIO(b"abcdefghij")
print([block for block in iter(lambda: f.read(4), b"")])

def broken():
    yield next(iter([]))                                   # StopIteration escapes
try:
    list(broken())
except RuntimeError as e:
    print("PEP 479:", e)

class Ticker:                                              # the async protocol by hand
    def __init__(self, n): self.n = n
    def __aiter__(self): return self
    async def __anext__(self):
        if self.n == 0: raise StopAsyncIteration
        self.n -= 1
        return self.n
async def main():
    print("async:", [x async for x in Ticker(3)])
await main()`, out: `['py-1', 'py-2', 'py-3'] requests: 2
['py-1', 'py-2', 'py-3', 'py-4', 'py-5', 'py-6'] requests: 5
first match: py-4
[b'abcd', b'efgh', b'ij']
PEP 479: generator raised StopIteration
async: [2, 1, 0]
` }],
  quiz: [["Which is an iterator (single-use)?",["[1, 2, 3]","(x for x in range(3))","range(3)"],1,"Generators are iterators; lists and range are iterables."],["How do you end a generator?",["raise StopIteration","return","break"],1,"PEP 479 turns escaping StopIteration into RuntimeError."],["zip(names, prices) with one price too few…",["raises ValueError","fills up with None","silently drops the last name"],2,"Only strict=True reports it."]],
  cheat: ["`for` = `it = iter(x)`, then `next(it)` until `StopIteration`.","Iterable: `__iter__` gives a new iterator. Iterator: `__next__`, and `iter(it) is it`. Single-use!","Own class: write `__iter__` as a generator (`yield`), or `return iter(self._items)`.","`iter(f, stop)`: call `f()` until it returns `stop`. `next(it, default)`: no StopIteration.","`x in it`, `any`, `all` stop early and leave the iterator half used.","Never change a list or dict while looping: build a new one or loop over `list(d)`.","`zip(a, b, strict=True)` (3.10), `map(f, a, b, strict=True)` (3.14).","Async: `__aiter__`, `__anext__`, `StopAsyncIteration`, or `async def` with `yield`."],
}),
/* == end iterator-protocol == */
/* == generators-deep == */
'generators-deep': lesson({
  min: 35,
  learn: ["Say what a generator keeps while it pauses","Check arguments early although the body starts late","Use `send`, `throw` and `close`","Close files and connections in generators reliably","Delegate with `yield from` and use the return value","Choose between generator, list and class, also with threads"],
  met: ["Input", "Operation", "Result"],
  boxes: [["created","Created","flag","nothing ran yet"],["running","Running","play","until the next yield"],["suspended","Suspended","clock","frame kept alive"],["closed","Closed","x","finished / GeneratorExit"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Pausable functions", h: "What happens when you call a function with yield?", 
      p: ["Nothing, at first. `g = countdown(3)` runs not a single line of the body. You get a **generator object**: a function together with a bookmark. Only `next(g)` lets it run, up to the first `yield`. There it hands out the value and **pauses**. Its variables stay, and so does the place in the code. The next `next(g)` goes on exactly there, in the line after the `yield`, as if nothing had happened in between.",
          "A normal function gives you everything at the end and forgets all. A generator gives you one piece, waits, and remembers all. From this one ability come all the uses in this lesson: reading files of any size, working through trees, averages that are fed from outside, clean-up that runs in any case, and answers of a language model that appear word by word. We begin with the simplest one, `countdown`, and look at it from the inside."],
      c: ["key","A call makes a paused generator. `next()` runs it up to the next `yield`."], on: ["created"], o: {"mem":{"l":"Pausable functions","c":["g = countdown(3); next(g); next(g)","runs to the yield, pauses, goes on after it","3, then 2"],"hl":[2]}},
      f: [["created","mem","good","runs to the yield, pauses, goes on after it"]], note: "def countdown(n): · while n > 0: yield n; n -= 1 · g = countdown(3)   # nothing ran yet", m: ["g = countdown(3); next(g); next(g)","runs to the yield, pauses, goes on after it","3, then 2"] },
    { tag: "THEORY", n: "The frame", h: "What does a paused generator keep?", 
      p: ["Each call of a function has a **frame**: its local variables and the position in the code. Normally the frame disappears with the `return`. In a generator it belongs to the object and lives as long as the object. You can look into it: `g.gi_frame.f_locals` shows `{'n': 2}`, and `g.gi_frame.f_lineno` the line where it waits. That is all there is: a few hundred bytes, no matter whether it produces ten values or ten billion.",
          "`inspect.getgeneratorstate(g)` names four states. `GEN_CREATED`: not started. `GEN_SUSPENDED`: waiting at a `yield`. `GEN_RUNNING`: working at this moment. `GEN_CLOSED`: finished, the frame is gone, and every `next` raises StopIteration. There is no way back from the last one; for a second pass you call the function again. Coroutines (`async def`) use the same mechanism: an `await` is such a pause too, only that the event loop decides when it goes on."],
      c: ["key","Paused = the frame with variables and position is kept. Created → suspended ↔ running → closed."], on: ["suspended"], o: {"mem":{"l":"The frame","c":["next(g) on countdown(3)","frame: n = 3, waiting at the yield","GEN_SUSPENDED"],"hl":[2]}},
      f: [["suspended","mem","good","frame: n = 3, waiting at the yield"]], note: "inspect.getgeneratorstate(g) → \"GEN_SUSPENDED\"  ·  g.gi_frame.f_locals → {\"n\": 2}", m: ["next(g) on countdown(3)","frame: n = 3, waiting at the yield","GEN_SUSPENDED"] },
    { tag: "PROBLEM", n: "Late start", h: "Why does the error come from the wrong place?", 
      p: ["Since the call runs nothing, it also **checks** nothing. `rows = read(\"missing.csv\")` works without complaint. The `FileNotFoundError` comes three functions later, in the first loop, and the traceback shows the loop and not the line with the wrong name. The same is true for a wrong argument: `batches(rows, size=0)` is accepted, and fails, or runs for ever, much later. And if nobody ever loops over it, the mistake is never noticed.",
          "The repair is to split it. An ordinary function checks the arguments and then **returns** the generator: `def read(path): if not os.path.exists(path): raise …; return _read(path)`. The public function has no `yield`, so it runs at once. The inner one, `_read`, does the lazy part. It is a small habit with a great effect: errors appear where they were made. And in tests remember that `pytest.raises` needs a `next()` or a `list()`, if the function is not split."],
      c: ["warn","A generator function checks its arguments only at the first `next()`. Check in a normal function around it."], bad: ["created"], o: {"mem":{"l":"Late start","c":["read(\"missing.csv\")","with yield: no error yet · split: checks at once","FileNotFoundError in the right line"],"hl":[2]}},
      f: [["created","mem","bad","with yield: no error yet · split: checks at once"]], note: "def read(path): · if not os.path.exists(path): raise FileNotFoundError(path) · return _read(path)      # the lazy part", m: ["read(\"missing.csv\")","with yield: no error yet · split: checks at once","FileNotFoundError in the right line"] },
    { tag: "CONCEPT", n: "send", h: "How do you give something to a generator?", 
      p: ["`yield` is not only an exit, it is also an entrance. It is an **expression**, and its value is what the caller sends: `x = yield avg` hands out `avg`, pauses, and when it goes on, `x` is the value from `g.send(x)`. A plain `next(g)` sends None. So the generator can keep a running average: you send a number and get the new average back, and `total` and `count` live in its frame, without a class.",
          "At the start there is one rule. A fresh generator does not yet stand at a `yield`, so there is nothing that could receive a value: `g.send(10)` is a TypeError. First call `next(g)` once, which takes it to the first `yield`; this is called priming. Read such a line in two halves: first the right side goes out, much later the left side is filled. Today `send` is rare in everyday code, since objects with methods are often clearer, but it is the key to understanding coroutines."],
      c: ["key","`x = yield value`: first `value` goes out, later `x` gets what was sent. Prime with `next(g)`."], on: ["running"], o: {"mem":{"l":"send","c":["next(g); g.send(10); g.send(20)","x gets 10, then 20","10.0, 15.0"],"hl":[2]}},
      f: [["running","mem","good","x gets 10, then 20"]], note: "def averager(): · total = n = 0; avg = None · while True: · x = yield avg; total += x; n += 1; avg = total / n", m: ["next(g); g.send(10); g.send(20)","x gets 10, then 20","10.0, 15.0"] },
    { tag: "CONCEPT", n: "throw & close", h: "How do you stop a generator from outside?", 
      p: ["`g.throw(error)` raises an error **at the yield** where the generator is waiting. To the body it looks as if the `yield` itself had failed. It can catch it, `except ValueError:`, and go on; otherwise the error comes back to you. This is how `@contextmanager` works: if something fails in the `with` block, the error is thrown in at the `yield`, and therefore your `try/finally` around the `yield` does its job there.",
          "`g.close()` uses the same way and throws **`GeneratorExit`**. It means: please finish. `finally` blocks run, and that is the end. Do not catch it and go on: if the body answers with another `yield`, you get “RuntimeError: generator ignored GeneratorExit”. `GeneratorExit` is no subclass of `Exception`, so a normal `except Exception` lets it pass, but a bare `except:` swallows it. Since Python 3.13 `close()` returns what the generator returns in reply, for example a last sum."],
      c: ["key","`throw`: an error at the `yield`. `close`: GeneratorExit at the `yield`, `finally` runs, the end."], on: ["closed"], o: {"mem":{"l":"throw & close","c":["g.close()","GeneratorExit at the waiting yield","“cleanup”, then GEN_CLOSED"],"hl":[2]}},
      f: [["closed","mem","good","GeneratorExit at the waiting yield"]], note: "def worker(): · try: · while True: job = yield · finally: · print(\"cleanup\")     # runs on g.close()", m: ["g.close()","GeneratorExit at the waiting yield","“cleanup”, then GEN_CLOSED"] },
    { tag: "PROBLEM", n: "Open files", h: "Who closes the file if the loop breaks off?", 
      p: ["`with open(path) as f: for line in f: yield parse(line)` is the usual way to read lazily, and it is right. But look at the paused state: while the generator waits, it stands **inside** the `with`, so the file is open. If the caller reads everything, the file is closed at the end. If the caller leaves with `break` after three lines, the generator simply remains where it is, and with it the open file, or the database connection.",
          "In CPython it is usually closed soon, since the object disappears with its last reference, and then `close()` is called. Do not rely on that: a variable, a traceback or a reference cycle holds it for a long time, and other Pythons clean up when they like. So if you may leave early, say it: `with contextlib.closing(read(path)) as rows:`. Then the end of the block closes the generator, and its `finally` and `with` run. For async generators it is even necessary: `contextlib.aclosing`."],
      c: ["warn","A paused generator holds its file open. If you leave early, use `contextlib.closing`."], bad: ["suspended"], o: {"mem":{"l":"Open files","c":["for row in read(path): break","the generator waits inside the with, the file stays open","closing(...) ends it in a defined place"],"hl":[2]}},
      f: [["suspended","mem","bad","the generator waits inside the with, the file stays open"]], note: "with contextlib.closing(read(path)) as rows: · for row in rows: · if row.done: break", m: ["for row in read(path): break","the generator waits inside the with, the file stays open","closing(...) ends it in a defined place"] },
    { tag: "THEORY", n: "Return value", h: "Where does the return of a generator go?", 
      p: ["A generator may hand out many values with `yield` and at the end one more with `return`. A `for` loop ignores it, and so does `list()`. It is not lost, though: it lies in the exception that reports the end, `StopIteration.value`. You need not fetch it from there by hand, because there is a tool for it: **`result = yield from part()`** passes on all the values of `part` and then gives you its return value.",
          "That separates two things which otherwise get mixed up: the **stream** and the **report**. A generator hands out the clean lines and returns at the end how many were bad: `return {\"ok\": 98, \"bad\": 2}`. Whoever only wants the lines loops over them. Whoever needs the report uses `yield from` or a small class: `class Counted: def __iter__(self): self.report = yield from self.gen`. After the loop, `counted.report` has it. It is better than mixing a special last value into the stream."],
      c: ["key","`return x` in a generator → `StopIteration.value`. `yield from` gives it to you as its result."], on: ["closed"], o: {"mem":{"l":"Return value","c":["result = yield from clean(lines)","the lines pass through, the return value comes at the end","result == {\"ok\": 98, \"bad\": 2}"],"hl":[2]}},
      f: [["closed","mem","good","the lines pass through, the return value comes at the end"]], note: "def clean(lines): · bad = 0 · for l in lines: ... yield l · return {\"bad\": bad}", m: ["result = yield from clean(lines)","the lines pass through, the return value comes at the end","result == {\"ok\": 98, \"bad\": 2}"] },
    { tag: "THEORY", n: "yield from", h: "Is yield from more than a short loop?", 
      p: ["Yes. For simple values `yield from part` does the same as `for x in part: yield x`, just shorter and a little faster. But with the loop there is only one direction. `yield from` builds a **direct line** between the caller and the inner generator. What the caller sends with `send` arrives inside. What they throw in is raised inside. If they call `close`, the inner one is closed first. And the return value of the inner one becomes the value of the expression.",
          "With a hand-written loop, a `send` would reach only the outer generator, and the inner one would receive None without any notice. Writing all of this correctly by hand takes about forty lines; they stand in PEP 380. Before `async`/`await`, asyncio programs were written with `yield from`, and `await` still does the same: it hands the control through all the layers down to the place that really waits. That is why `await` also gives you a return value."],
      c: ["key","`yield from` passes values out, `send`, `throw` and `close` in, and the return value back."], on: ["running"], o: {"mem":{"l":"yield from","c":["outer.send(5)","goes through yield from straight to the inner yield","the inner generator has the 5"],"hl":[2]}},
      f: [["running","mem","good","goes through yield from straight to the inner yield"]], note: "def outer(): · while True: · result = yield from averager_part()      # send() reaches the inner one", m: ["outer.send(5)","goes through yield from straight to the inner yield","the inner generator has the 5"] },
    { tag: "SOLUTION", n: "Trees", h: "How do you walk through nested data?", 
      p: ["A tree asks for a recursive function, and a generator makes it pleasant: for each child, `yield from walk(child)`, and for itself, `yield node`. The caller sees one flat stream and can stop at any time, `next((n for n in walk(tree) if n.name == \"x\"), None)`. No list is passed along and none is joined. The same form works for nested lists, JSON, folders and syntax trees; `os.walk` and `ast.walk` are such functions.",
          "Know the two limits. Each level is a generator of its own, and every value passes through all levels above it, so a very deep and narrow tree costs time, and at about a thousand levels the recursion limit ends it. For such data use an explicit stack in a **single** generator: `stack = [root]`, then `while stack: node = stack.pop(); yield node; stack.extend(reversed(node.children))`. The caller notices no difference, since it is an iterator in both cases."],
      c: ["key","`yield node`, then `yield from walk(child)` for each child. Very deep: a stack instead of recursion."], on: ["running"], o: {"mem":{"l":"Trees","c":["[1, [2, [3, 4]], 5]","yield from flatten(item) for each inner list","1, 2, 3, 4, 5"],"hl":[2]}},
      f: [["running","mem","good","yield from flatten(item) for each inner list"]], note: "def flatten(x): · for item in x: · if isinstance(item, list): yield from flatten(item) · else: yield item", m: ["[1, [2, [3, 4]], 5]","yield from flatten(item) for each inner list","1, 2, 3, 4, 5"] },
    { tag: "SOLUTION", n: "Patterns", h: "Which four forms come up again and again?", 
      p: ["**Transform**: read from an iterable, change each item, `yield` it. **Filter**: hand out only what fits. **Batch**: collect n items and hand out a list, because a database wants 500 rows at once; the last, smaller batch is the line people forget, and since 3.12 `itertools.batched` does it for you. **Source**: an endless supply, `while True: yield …`, of numbers, pauses or events, where the caller decides when it is enough.",
          "They share one property: memory does not depend on the amount of data. A list with a million results needs many megabytes, the generator a few hundred bytes, because only the current item exists. And the first result is there at once, not after the last. The price: you cannot ask for the length, cannot go back, and cannot sort without collecting everything after all. If you need that, make a list, at the end and consciously."],
      c: ["key","Transform, filter, batch, source. Constant memory, and the first result at once."], on: ["running"], o: {"mem":{"l":"Patterns","c":["a million rows","list: all in memory · generator: one at a time","many MB against a few hundred bytes"],"hl":[2]}},
      f: [["running","mem","good","list: all in memory · generator: one at a time"]], note: "def nonempty(lines): · for line in lines: · if line.strip(): yield line", m: ["a million rows","list: all in memory · generator: one at a time","many MB against a few hundred bytes"] },
    { tag: "VERSION", n: "Threads", h: "May two threads share one generator?", v: "Python 3.15", 
      p: ["Not without help. A generator has one frame, and it can only work at one place. If a second thread calls `next(g)` while the first is still inside, you get “ValueError: generator already executing”. It also depends on timing: with a fast body it happens once in a thousand runs, and in the free-threaded builds of Python much more often. You can even produce it without threads, if a generator asks itself for the next value.",
          "Until now everybody wrote a small class with a lock around `next`. Python 3.15 has it in the standard library: `threading.serialize_iterator(g)` wraps an iterator with a lock, so that several threads can take items from it in turn. `@threading.synchronized_iterator` does the same for a generator function, and `threading.concurrent_tee` gives each thread a copy of its own. In older versions a `queue.Queue` is the best way: one thread reads the generator, the others take from the queue."],
      c: ["warn","One generator, one user at a time. For several threads: a lock around it (3.15 has it ready) or a queue."], bad: ["running"], o: {"mem":{"l":"Threads","c":["two threads call next(g)","the second finds it running","ValueError: generator already executing"],"hl":[2]}},
      f: [["running","mem","bad","the second finds it running"]], note: "shared = threading.serialize_iterator(rows())      # 3.15: a lock around each next()", m: ["two threads call next(g)","the second finds it running","ValueError: generator already executing"] },
    { tag: "TRADE-OFF", n: "List or generator", h: "When is a list the better answer?", 
      p: ["If the data is small and the caller needs it more than once, return a **list**. It can be counted, sorted, printed, used again, and an error comes at the call. The generator wins if there is a lot of data, if it arrives slowly, if the end is unknown, or if the caller will probably stop early. For a function in a library the choice is part of its interface: whoever changes a list into a generator later breaks `len(result)` and the second loop of the callers.",
          "A **class** with `__iter__` is the third possibility: if the same data is to be gone through several times and lazily each time, as with the `Pages` of the last lesson, or if there are further methods. And sometimes a mixture is best: a generator inside, and outside a function that says `return list(_rows(path))`. Then the code stays simple to write, and the caller gets something that holds no surprises. In doubt, think of the caller, not of the memory."],
      c: ["key","Small or needed twice → list. Large, slow, endless → generator. Reusable and lazy → class with `__iter__`."], on: ["suspended"], o: {"mem":{"l":"List or generator","c":["20 settings · 20 GB of logs · pages of an API","list · generator · class","the caller decides what is convenient"],"hl":[2]}},
      f: [["suspended","mem","good","list · generator · class"]], note: "def settings(path) -> list: return list(_rows(path))", m: ["20 settings · 20 GB of logs · pages of an API","list · generator · class","the caller decides what is convenient"] },
    { tag: "CASE", n: "Word by word", h: "How does a chat answer get to the browser?", 
      p: ["A language model delivers its answer in small pieces. Nobody wants to wait ten seconds for the complete text, so it goes through a chain of generators. The first one reads the pieces from the model. The second one hides e-mail addresses. The third one hands each piece on and **also** keeps it, so that at the end the complete answer is in the log. The web framework takes the last generator, `StreamingResponse(...)`, and sends each piece at once.",
          "The difficult points are those of this lesson. An address can be cut in two by the pieces, so the filter must hold back a little until a space comes. If the user closes the page, the framework closes the generator: the log is written in a `finally`, otherwise broken-off answers are missing, and they are the most interesting ones. And the connection to the model is ended by the same `close()`, all along the chain, if each link has its `finally`. Otherwise you pay for words that nobody reads."],
      c: ["key","Chain generators: each piece passes through at once. Put the log and the clean-up into `finally`."], on: ["running"], o: {"mem":{"l":"Word by word","c":["“Write to a@” + “b.de now”","the filter waits for the space","“Write to [mail] now”"],"hl":[2]}},
      f: [["running","mem","good","the filter waits for the space"]], note: "StreamingResponse(log_all(hide_mails(model.stream(prompt))))", m: ["“Write to a@” + “b.de now”","the filter waits for the space","“Write to [mail] now”"] },
    { tag: "RECAP", n: "Recap", h: "What do you take along?", 
      p: ["A generator is a function that can stop in the middle and keeps its frame meanwhile. The call starts nothing, so check arguments in a function around it. `next` lets it go on, `send` also gives it a value, `throw` an error, and `close` asks it to finish. Whatever it has opened stays open while it waits, so put the cleaning up into `with` or `finally`, and use `closing` if you leave early.",
          "`yield from` connects generators with each other: values out, messages in, the return value at the end. With it trees become flat streams and long tasks fall into small parts. Everything you have learnt here comes back in `async def`, where the event loop presses “next”. In the last lesson of the module you connect ready-made building blocks: `itertools` has the most frequent generators already, written in C, and a pipeline made of them reads like a description of the task."],
      c: ["key","A generator is a frame that you can pause, feed and stop."], on: ["created"], o: {"mem":{"l":"Recap","c":["it does nothing · the error comes late · the file is open","the body starts only with next · the same reason · it waits inside the with","three riddles, one explanation"],"hl":[2]}},
      f: [["created","mem","good","the body starts only with next · the same reason · it waits inside the with"]], note: "A generator is a frame you can pause, feed and stop.", m: ["it does nothing · the error comes late · the file is open","the body starts only with next · the same reason · it waits inside the with","three riddles, one explanation"],
      table: [["Feature","Meaning"],["yield","suspend and hand out a value"],["send(v)","resume; yield expression evaluates to v"],["throw(e)","raise e at the paused yield"],["close()","GeneratorExit at the yield; finally runs"],["return v","StopIteration.value; captured by yield from"],["yield from","transparent two-way delegation"],["Threads","one user at a time; 3.15: `threading.serialize_iterator`"]] },
  ],
  code: { title: 'PYTHON', name: "main.py", src: `import inspect

def averager():
    total = count = 0
    avg = None
    while True:
        x = yield avg
        total += x
        count += 1
        avg = total / count

g = averager()
print(inspect.getgeneratorstate(g))
try:
    g.send(10)
except TypeError as e:
    print("not primed:", e)
next(g)
print([g.send(v) for v in (10, 20, 60)], inspect.getgeneratorstate(g))
print("kept in the frame:", g.gi_frame.f_locals)

def worker():
    try:
        while True:
            job = yield
            print("  working on", job)
    except ValueError as e:
        print("  caught:", e)
        yield "recovered"
    finally:
        print("  cleaning up")
w = worker()
next(w)
w.send("job 1")
print(w.throw(ValueError("bad job")))
w.close()
print(inspect.getgeneratorstate(w))

def clean(lines):
    bad = 0
    for line in lines:
        if line.isdigit():
            yield int(line)
        else:
            bad += 1
    return {"bad": bad}
class Counted:                          # the stream, and the report at the end
    def __init__(self, gen): self.gen, self.report = gen, None
    def __iter__(self): self.report = yield from self.gen
rows = Counted(clean(["1", "x", "3"]))
print(list(rows), rows.report)

def flatten(x):
    for item in x:
        if isinstance(item, list):
            yield from flatten(item)
        else:
            yield item
print(list(flatten([1, [2, [3, 4]], 5])))`, out: `GEN_CREATED
not primed: can't send non-None value to a just-started generator
[10.0, 15.0, 30.0] GEN_SUSPENDED
kept in the frame: {'total': 90, 'count': 3, 'avg': 30.0, 'x': 60}
  working on job 1
  caught: bad job
recovered
  cleaning up
GEN_CLOSED
[1, 3] {'bad': 1}
[1, 2, 3, 4, 5]
` },
  codes: [{ title: 'PYTHON', name: "traps.py", src: `import contextlib, sys

def lazy_batches(items, size):
    if size < 1: raise ValueError("size must be at least 1")
    for i in range(0, len(items), size):
        yield items[i:i + size]
def batches(items, size):                       # the check runs at once
    if size < 1: raise ValueError("size must be at least 1")
    return lazy_batches(items, size)
late = lazy_batches([1, 2, 3], 0)
print("lazy: no error yet")
try:
    batches([1, 2, 3], 0)
except ValueError as e:
    print("split: at once:", e)

def read(log):
    log.append("open")
    try:
        for n in range(1000):
            yield n
    finally:
        log.append("closed")
log = []
rows = read(log)
for row in rows:
    if row == 2: break
print("after break:", log)
rows.close()
print("after close():", log)
log = []
with contextlib.closing(read(log)) as rows:
    first = next(rows)
print("with closing:", log)

def selfish():
    yield next(me)                              # asks itself for the next value
me = selfish()
try:
    next(me)
except ValueError as e:
    print("one user at a time:", e)

big = [n * n for n in range(100_000)]
small = (n * n for n in range(100_000))
print("list more than 1000 times larger:", sys.getsizeof(big) > 1000 * sys.getsizeof(small))

def hide_mails(pieces):                         # holds back the last, unfinished word
    rest = ""
    for piece in pieces:
        *words, rest = (rest + piece).split(" ")
        for word in words:
            yield ("[mail]" if "@" in word else word) + " "
    yield "[mail]" if "@" in rest else rest
def log_all(pieces, sink):
    parts = []
    try:
        for piece in pieces:
            parts.append(piece)
            yield piece
    finally:
        sink.append("".join(parts))             # also if the user leaves early
sink = []
model = ["Write to a", "@b.de", " now", " please"]
print(list(log_all(hide_mails(model), sink)), sink)
stream = log_all(hide_mails(model), sink)
next(stream), stream.close()
print("broken off, but logged:", sink[-1])`, out: `lazy: no error yet
split: at once: size must be at least 1
after break: ['open']
after close(): ['open', 'closed']
with closing: ['open', 'closed']
one user at a time: generator already executing
list more than 1000 times larger: True
['Write ', 'to ', '[mail] ', 'now ', 'please'] ['Write to [mail] now please']
broken off, but logged: Write 
` }],
  quiz: [["rows = read(\"missing.csv\") with a yield in read…",["raises FileNotFoundError at once","raises nothing until the first next()","returns None"],1,"The body starts with the first next()."],["Why must a generator be primed before send(value)?",["It is a convention","There is no paused yield yet to receive the value","send only works once"],1,"Start with next(g)."],["What does yield from do that a for/yield loop does not?",["Nothing","Forwards send/throw/close and returns the subgenerator’s value","Runs in parallel"],1,"PEP 380 delegation."]],
  cheat: ["A call runs nothing. `next(g)` runs to the next `yield`; variables and position are kept.","Check arguments in a normal function that returns the generator.","`x = yield v`: `v` goes out, `x` is what `g.send(x)` brings. First `next(g)`.","`g.throw(e)`: error at the `yield`. `g.close()`: GeneratorExit there, `finally` runs.","Leaving early: `with contextlib.closing(gen) as rows:`; async: `aclosing`.","`return r` → `r = yield from part()`. `yield from` also passes `send`, `throw`, `close`.","Trees: `yield from walk(child)`. Batches: `itertools.batched` (3.12).","Threads: one user at a time; a queue, or `threading.serialize_iterator` (3.15)."],
}),
/* == end generators-deep == */
/* == itertools-pipelines == */
'itertools-pipelines': lesson({
  min: 34,
  learn: ["Build a pipeline in which each item passes through alone","Explain why the last step drives everything","Use `chain`, `islice`, `takewhile`, `accumulate`, `pairwise`, `batched`","Avoid the two traps of `groupby` and the hidden memory of `tee`","Write steps of your own and look into a running pipeline","Evaluate a file that does not fit into memory"],
  met: ["Input", "Operation", "Result"],
  boxes: [["src","Source","doc","file / API / range"],["map","Transform","gear","map / genexp"],["filt","Filter","filter","filter / takewhile"],["group","Group","layers","groupby / batched"],["sink","Sink","check","sum / list / write"]],
  extra: {"mem":{"k":"chips","x":500,"y":300,"w":800,"l":"TRACE","c":[]}},
  steps: [
    { tag: "SETUP", n: "Pipelines", h: "How do you find ten errors in a file of 20 GB?", 
      p: ["Not with `readlines()`, which would want to hold all 20 GB. You put small lazy steps one behind the other. `lines = open(path)`, then `records = (parse(l) for l in lines)`, then `errors = (r for r in records if r.level == \"ERROR\")`, then `first = islice(errors, 10)`. Up to here **nothing** has been read. Only `list(first)` at the end pulls, and it stops after the tenth error. If that is in line 3000, only these 3000 lines are read.",
          "Each line goes through the whole chain alone before the next one is fetched, so there is never more than one in memory. It is the idea of the Unix command line, `cat | grep | head`, in Python. The building blocks are ready: `itertools` has about twenty of them, written in C. In this lesson we go through a log file again and again, meet the useful ones, and the three that have a trap."],
      c: ["key","Put lazy steps in a row. Nothing runs until the last step asks for something."], on: ["src"], o: {"mem":{"l":"Pipelines","c":["islice(errors, 10)","pulls line by line through all the steps","reads only up to the tenth error"],"hl":[2]}},
      f: [["src","mem","good","pulls line by line through all the steps"]], note: "islice((r for r in map(parse, open(path)) if r.level == \"ERROR\"), 10)", m: ["islice(errors, 10)","pulls line by line through all the steps","reads only up to the tenth error"] },
    { tag: "THEORY", n: "Who pulls", h: "Which step drives the pipeline?", 
      p: ["The **last** one. Think of a chain of people, each of whom asks their neighbour only when asked themselves. `sum` asks the filter for a number. The filter asks the transformer, the transformer asks the file, and the file reads a line. The line comes back step by step. If the filter does not like it, it asks for another one at once, without `sum` noticing. So the order of the work is: one line through everything, then the next. It is not: all lines through step one, then all through step two.",
          "Two things follow. First, a pipeline without an end does nothing at all. `map(save, rows)` in a line of its own saves nothing, and there is no error; you need a `for` loop. Second, everything that needs **all** items stops the flow: `sorted`, `reversed(list(...))`, `max`. `sorted` in the middle collects everything in memory. So filter first, then sort what little is left."],
      c: ["warn","`map(save, rows)` alone saves nothing. Somebody has to pull: a `for` loop, `sum`, `list`."], on: ["sink"], o: {"mem":{"l":"Who pulls","c":["sum ← filter ← map ← file","each step asks the one before it","one item at a time, driven from the end"],"hl":[2]}},
      f: [["sink","mem","good","each step asks the one before it"]], note: "for row in rows: save(row)      # not: map(save, rows)", m: ["sum ← filter ← map ← file","each step asks the one before it","one item at a time, driven from the end"] },
    { tag: "THEORY", n: "Memory", h: "How much does a generator really save?", 
      p: ["`[x * x for x in range(10**6)]` makes a list with a million entries: about 8 MB for the references alone, and the number objects themselves come on top, together around 40 MB. With round brackets, `(x * x for x in range(10**6))`, you get a generator of about 200 bytes, and for a billion numbers it is the same 200. `sys.getsizeof` shows only the container itself; for the whole truth there is `tracemalloc`.",
          "The saving is real only as long as nobody collects. One `list()` in the middle, one `sorted`, one `Counter` with a million different keys, and the memory is back. And a generator is not faster as such: for small data a list comprehension is usually even a little quicker. So take square brackets when you need the length, an index, or a second pass, and round ones for large data and one pass. In the call of a function the double brackets may be left out: `sum(x * x for x in data)`."],
      c: ["key","A list costs memory for each item, a generator always the same. Until somebody collects."], on: ["map"], o: {"mem":{"l":"Memory","c":["a million squares","list: about 8 MB of references plus the numbers · generator: about 200 bytes","`()` instead of `[]`"],"hl":[2]}},
      f: [["map","mem","good","list: about 8 MB of references plus the numbers · generator: about 200 bytes"]], note: "sum(x * x for x in data)      # no list in between", m: ["a million squares","list: about 8 MB of references plus the numbers · generator: about 200 bytes","`()` instead of `[]`"] },
    { tag: "CONCEPT", n: "Join and cut", h: "How do you take a slice of something without an index?", 
      p: ["An iterator has no `it[:5]`, so **`islice(it, 5)`** does it, by counting. `islice(it, 10, 20)` also works, but the first ten are read and thrown away. **`chain(a, b)`** puts several sources behind one another, as if they were one, and `chain.from_iterable(files)` takes them from an iterable, so the second file is opened only when the first is finished. That makes a flat stream out of a list of lists, for exactly one level.",
          "**`takewhile(test, it)`** hands out items as long as the test holds, and then it ends for good, even if later ones would fit. **`dropwhile`** skips the beginning and then lets everything through. They are not filters: a filter looks at every item, these two look only for one border. For a log sorted by time they are ideal: `takewhile(lambda r: r.time < end, rows)` does not read the rest of the day. The item at which `takewhile` stops has already been taken, and is lost."],
      c: ["key","`islice` counts, `chain` joins, `takewhile` stops at the first miss, `dropwhile` starts there."], on: ["filt"], o: {"mem":{"l":"Join and cut","c":["takewhile(x < 10, [1, 5, 9, 12, 3])","12 does not fit: the end, 3 is never looked at","1, 5, 9"],"hl":[2]}},
      f: [["filt","mem","good","12 does not fit: the end, 3 is never looked at"]], note: "chain.from_iterable([[1, 2], [3]]) → 1 2 3   ·   islice(gen, 5)   ·   takewhile(lambda x: x < 10, nums)", m: ["takewhile(x < 10, [1, 5, 9, 12, 3])","12 does not fit: the end, 3 is never looked at","1, 5, 9"] },
    { tag: "PROBLEM", n: "groupby", h: "Why does groupby give the same key twice?", 
      p: ["Because it does not collect, it only looks at neighbours. `groupby(data, key)` starts a new group whenever the key **changes**, like the Unix command `uniq`. For `\"aabaa\"` you get three groups: a, b and a again. Whoever knows `GROUP BY` from SQL expects two. And if you write the result into a dict, the second `a` overwrites the first, without a warning. So sort by the **same** key before, or take `defaultdict(list)`, which needs no order.",
          "The second trap: each group is itself an iterator over the same source. As soon as you go on to the next group, the items of the old one have been passed over, and it is empty. `list(groupby(...))` therefore gives the right keys with empty groups. Use each group at once, or turn it into a list: `{k: list(g) for k, g in groupby(rows, key)}`. When the data is already sorted, for example from a database, `groupby` is excellent: it holds only one group."],
      c: ["warn","`groupby` joins only neighbours. Sort first, and use each group before the next one comes."], bad: ["group"], o: {"mem":{"l":"groupby","c":["groupby(\"aabaa\")","the key changes twice","a, b, a: three groups"],"hl":[2]}},
      f: [["group","mem","bad","the key changes twice"]], note: "[k for k, _ in groupby(\"aabaa\")] → [\"a\", \"b\", \"a\"]   ·   groupby(sorted(rows, key=f), key=f)", m: ["groupby(\"aabaa\")","the key changes twice","a, b, a: three groups"] },
    { tag: "CONCEPT", n: "Neighbours", h: "How do you get rid of range(len(xs))?", 
      p: ["Most loops with an index want one of three things. **The difference to the one before**: `pairwise(xs)` gives `(x0, x1), (x1, x2), …`, so `[b - a for a, b in pairwise(xs)]`. **A running value**: `accumulate(xs)` gives the sums so far, and with a second argument any other rule, `accumulate(prices, max)` for the highest price so far. Unlike `reduce` it hands out every step on the way, not only the end.",
          "**Packets**: `batched(rows, 500)` gives tuples of at most 500, for a database or an API with a limit; the last one may be shorter. It has existed since Python 3.12, and since 3.13 it takes `strict=True`, which reports an incomplete last packet as an error. All three work with everything that can be looped over, also with a stream that has no length. And they cannot be wrong by one, which is the most frequent mistake with an index."],
      c: ["key","`pairwise` for differences, `accumulate` for running values, `batched` for packets."], on: ["group"], o: {"mem":{"l":"Neighbours","c":["pairwise([10, 13, 19, 20])","(10, 13), (13, 19), (19, 20)","differences 3, 6, 1"],"hl":[2]}},
      f: [["group","mem","good","(10, 13), (13, 19), (19, 20)"]], note: "list(accumulate([1, 2, 3])) → [1, 3, 6]   ·   pairwise(\"abc\") → ab bc   ·   batched(rows, 500)", m: ["pairwise([10, 13, 19, 20])","(10, 13), (13, 19), (19, 20)","differences 3, 6, 1"] },
    { tag: "CONCEPT", n: "Combinations", h: "How do you try out all the variants?", 
      p: ["`product(a, b)` gives every pair, exactly like two nested loops, in the same order; `product(a, repeat=3)` is three loops over the same. `permutations(xs, 2)` gives all ordered selections, AB and BA; `combinations(xs, 2)` counts AB only once. So: does the order matter? Then permutations. Is it a selection, a team, a pair to compare? Then combinations. Typical uses are test cases, settings of a model, and the brute-force solution in an interview, with which you check the clever one.",
          "All of them are lazy, and that is necessary, since the numbers explode. Ten items have 3.6 million permutations, twelve have 479 million. Memory is not the problem, but time is. Calculate the number **before** you start the loop: `math.perm(12)`, `math.comb(49, 6)`. And note that `product` reads its inputs completely into memory at the start, so an endless source in it hangs for ever."],
      c: ["key","`product` = nested loops. Order matters → `permutations`, otherwise `combinations`."], on: ["map"], o: {"mem":{"l":"Combinations","c":["\"ABC\", two at a time","permutations: AB AC BA BC CA CB · combinations: AB AC BC","6 and 3"],"hl":[2]}},
      f: [["map","mem","good","permutations: AB AC BA BC CA CB · combinations: AB AC BC"]], note: "for lr, size in product([1e-3, 1e-4], [16, 32]): train(lr, size)", m: ["\"ABC\", two at a time","permutations: AB AC BA BC CA CB · combinations: AB AC BC","6 and 3"] },
    { tag: "PROBLEM", n: "tee", h: "Can you go through a stream twice?", 
      p: ["`a, b = tee(rows)` makes two iterators out of one, and that sounds like the answer. But the source can still be read only once. So `tee` keeps every item that one of them has already got and the other has not. If both run side by side, that is one or two items. If you first do `mean(a)` and then `max(b)`, everything has been stored in between, and you have built a hidden list that is slower than an honest one.",
          "There are three better ways. **One pass for both**: a loop that keeps count, sum and maximum together. **Read the source again**: call the function a second time, open the file again. **A list**, if it fits. `tee` is right where the two stay close together, for example to look one item ahead; `pairwise` is built on this idea. Afterwards never touch the original iterator: whatever you take out of it is missing in both copies. And it is not safe for threads."],
      c: ["warn","`tee` stores everything that lies between the two. Never use the original iterator afterwards."], bad: ["src"], o: {"mem":{"l":"tee","c":["a, b = tee(rows); sum(a); max(b)","after sum(a) all rows are in the buffer of tee","a hidden list"],"hl":[2]}},
      f: [["src","mem","bad","after sum(a) all rows are in the buffer of tee"]], note: "for x in rows: n += 1; total += x; top = max(top, x)      # one pass, three results", m: ["a, b = tee(rows); sum(a); max(b)","after sum(a) all rows are in the buffer of tee","a hidden list"] },
    { tag: "SOLUTION", n: "Your own steps", h: "When do you write a step yourself?", 
      p: ["Generator expressions are enough for “change each” and “only these”. As soon as a step must **remember** something, write a generator function: leave out repetitions, join lines that belong together, count, report progress. `def dedupe(items): seen = set()`, then for each item: if it is not in `seen`, add it and `yield` it. The name says what the step does, and the pipeline reads like a description: `top(10, dedupe(errors(parse(lines))))`.",
          "Each step takes an iterable and gives an iterator, and it knows nothing about the others. So you can test it with a small list, `assert list(dedupe([1, 1, 2])) == [1, 2]`, without a file and without the rest. Two rules keep it clean: a step must not change the objects that pass through, but make new ones, and it says in its docstring what it keeps in memory. `dedupe` holds all the different values, so with a billion different ones it is no longer small."],
      c: ["key","State needed → generator function. Iterable in, iterator out, tested alone with a list."], on: ["map"], o: {"mem":{"l":"Your own steps","c":["dedupe([3, 1, 3, 2, 1])","remembers what it has seen","3, 1, 2"],"hl":[2]}},
      f: [["map","mem","good","remembers what it has seen"]], note: "def dedupe(items): · seen = set() · for x in items: · if x not in seen: seen.add(x); yield x", m: ["dedupe([3, 1, 3, 2, 1])","remembers what it has seen","3, 1, 2"] },
    { tag: "SOLUTION", n: "Merging", h: "How do you join two sorted logs?", 
      p: ["Two servers have each written a log, sorted by time, and you want one common log in the right order. `sorted(chain(a, b))` is correct and reads everything into memory. `heapq.merge(a, b, key=…)` needs only the **front** line of each file: it compares them, hands out the smaller one and fetches the next one from that file. With two files there are two lines in memory, however long they are. The one condition: each source must be sorted already.",
          "Some small helpers often stand at the edge of a pipeline. `count(1)` numbers without an end, as in `zip(count(1), lines)`, but `enumerate(lines, 1)` says it better. `repeat(x)` gives the same value for ever, `cycle(\"abc\")` goes round and round, for example to deal out jobs in turn. `starmap(f, pairs)` calls `f(*pair)`. Never pull an endless source with `list`: always put `islice`, `takewhile` or a `zip` with something finite around it."],
      c: ["key","`heapq.merge` joins sorted streams and holds only one item of each."], on: ["src"], o: {"mem":{"l":"Merging","c":["merge([1, 4, 9], [2, 3, 10])","compares only the front items","1, 2, 3, 4, 9, 10"],"hl":[2]}},
      f: [["src","mem","good","compares only the front items"]], note: "for line in heapq.merge(log_a, log_b, key=timestamp): ...", m: ["merge([1, 4, 9], [2, 3, 10])","compares only the front items","1, 2, 3, 4, 9, 10"] },
    { tag: "PROBLEM", n: "Looking inside", h: "How do you debug something that flows?", 
      p: ["If the result is empty, you do not see where the items were lost, and a `print(list(step2))` to look **uses up** the stream, so the next step finds nothing: the search itself creates a new bug. Put a step in between which only looks: `def peek(items, name): for x in items: print(name, x); yield x`. It hands everything on unchanged, and you can take it out again. In the real program the same step counts, and at the end you know: 3000 read, 12 errors, 2 unreadable.",
          "An error in the middle ends the whole pipeline: if `parse` fails at line 1,204,311, the generator is finished, and you cannot “go on with the next line”. So decide in the step itself what happens to a bad line: count it and skip it, or raise a better error with the line number: `raise ValueError(f\"line {n}: {line!r}\") from e`. And remember that the traceback begins at the sink, since that is where the pulling is done."],
      c: ["warn","`list(step)` to have a look uses up the stream. Put a `peek` step in between."], bad: ["filt"], o: {"mem":{"l":"Looking inside","c":["peek(errors, \"error\")","prints each item and hands it on","the pipeline goes on as before"],"hl":[2]}},
      f: [["filt","mem","bad","prints each item and hands it on"]], note: "def peek(items, name): · for x in items: · print(name, x) · yield x", m: ["peek(errors, \"error\")","prints each item and hands it on","the pipeline goes on as before"] },
    { tag: "CASE", n: "Log analysis", h: "Which five errors are the most frequent in 20 GB?", 
      p: ["The task comes up in interviews as “process a file that does not fit into memory”. Source: `with open(path) as lines:`. Filter: `errors = (l for l in lines if \" ERROR \" in l)`. Transform: `kinds = (l.split(\" ERROR \", 1)[1].split(\":\", 1)[0] for l in errors)`. Sink: `Counter(kinds).most_common(5)`. Four lines, and the whole file flows through them without ever being in memory. The cheap filter stands first, so that the more expensive splitting is done only for the few error lines.",
          "Then say what stays in memory, for that is the real question: the `Counter` holds one entry per **kind** of error, perhaps fifty, and not one per line. If you counted user IDs, there could be a hundred million, and you would need another way: split into parts, sort externally, or estimate. And an honest word about speed: reading 20 GB takes minutes in any case. If you need it every day, several processes, each with a part of the file, or a real log database are the next step."],
      c: ["key","Filter cheaply first, then transform, count at the end. Say what remains in memory."], on: ["sink"], o: {"mem":{"l":"Log analysis","c":["20 GB of lines","filter → kind → Counter","about 50 entries in memory"],"hl":[2]}},
      f: [["sink","mem","good","filter → kind → Counter"]], note: "Counter(kind(l) for l in lines if \" ERROR \" in l).most_common(5)", m: ["20 GB of lines","filter → kind → Counter","about 50 entries in memory"] },
    { tag: "RECAP", n: "Recap", h: "What do you take along?", 
      p: ["A pipeline consists of a source, some lazy steps and **one** end that pulls. Each item passes through alone, so the memory does not depend on the amount of data, and if the end stops, everything stops. The blocks are in `itertools`: join, cut, neighbours, running values, packets, combinations. Three of them need care: `groupby` sees only neighbours, `tee` stores the gap, and endless sources need a border.",
          "For each step ask: what does it keep? Nothing, like a filter; one item, like `pairwise`; everything, like `sorted`. The most hungry step decides about the memory of the whole chain. With this you have finished the module: from `iter` and `next`, through functions that pause, to pipelines that read like a sentence. You will meet the same picture again, in pandas with chunks, in asyncio with streams, and in every system that moves data from one place to another."],
      c: ["key","One item at a time, driven from the end. The hungriest step decides about the memory."], on: ["sink"], o: {"mem":{"l":"Recap","c":["source → filter → transform → sink","what does each step keep?","the biggest answer is your memory"],"hl":[2]}},
      f: [["sink","mem","good","what does each step keep?"]], note: "Pull-based, lazy, constant memory.", m: ["source → filter → transform → sink","what does each step keep?","the biggest answer is your memory"],
      table: [["Tool","Use"],["genexp","lazy map/filter"],["chain / islice","join / slice iterators"],["takewhile / dropwhile","stop / skip by condition"],["groupby","consecutive groups: sort first"],["accumulate / pairwise / batched","running totals / pairs / chunks"],["tee","split, but buffers"],["Counter","small aggregate at the end"],["heapq.merge","joins sorted streams"]] },
  ],
  code: { title: 'PYTHON', name: "main.py", src: `import sys
from itertools import (accumulate, batched, chain, combinations, groupby, islice,
                       pairwise, permutations, product, takewhile)
from heapq import merge

big = [x * x for x in range(10**5)]
lazy = (x * x for x in range(10**5))
print("list at least 1000 times larger:", sys.getsizeof(big) > 1000 * sys.getsizeof(lazy))

print(list(chain.from_iterable([[1, 2], [3], [4, 5]])))
print(list(islice((n * n for n in range(10**9)), 5)))          # lazy: only five are calculated
print(list(takewhile(lambda x: x < 10, [1, 5, 9, 12, 3])))

print([k for k, _ in groupby("aabaa")], "only neighbours")
rows = [("a", 1), ("b", 2), ("a", 3)]
key = lambda r: r[0]
print({k: [v for _, v in g] for k, g in groupby(rows, key=key)}, "unsorted: a 1 is lost")
print({k: [v for _, v in g] for k, g in groupby(sorted(rows, key=key), key=key)})
print([(k, list(g)) for k, g in list(groupby("aab"))], "groups used too late")

print(list(accumulate([3, 1, 4, 1, 5])), list(accumulate([3, 1, 4, 1, 5], max)))
print([b - a for a, b in pairwise([10, 13, 19, 20])], list(batched(range(7), 3)))
print(len(list(permutations("ABC", 2))), len(list(combinations("ABC", 2))),
      list(product([1e-3, 1e-4], [16, 32])))
print(list(merge([1, 4, 9], [2, 3, 10])))`, out: `list at least 1000 times larger: True
[1, 2, 3, 4, 5]
[0, 1, 4, 9, 16]
[1, 5, 9]
['a', 'b', 'a'] only neighbours
{'a': [3], 'b': [2]} unsorted: a 1 is lost
{'a': [1, 3], 'b': [2]}
[('a', []), ('b', [])] groups used too late
[3, 4, 8, 9, 14] [3, 3, 4, 4, 5]
[3, 6, 1] [(0, 1, 2), (3, 4, 5), (6,)]
6 3 [(0.001, 16), (0.001, 32), (0.0001, 16), (0.0001, 32)]
[1, 2, 3, 4, 9, 10]
` },
  codes: [{ title: 'PYTHON', name: "log_pipeline.py", src: `import io
from collections import Counter
from itertools import islice, tee

log = io.StringIO("""10:00 INFO start
10:01 ERROR Timeout: db
10:02 ERROR KeyError: user
10:03 broken line
10:04 ERROR Timeout: api
10:05 INFO ok
10:06 ERROR Timeout: db
""")
seen = Counter()
def counted(items, name):                       # a step that only looks
    for x in items:
        seen[name] += 1
        yield x
def kinds(lines):
    for n, line in enumerate(lines, 1):
        try:
            yield line.split(" ERROR ", 1)[1].split(":", 1)[0]
        except IndexError as e:
            raise ValueError(f"line {n}: {line!r}") from e

lines = counted(log, "read")
errors = counted((l for l in lines if " ERROR " in l), "errors")
print("nothing has been read yet:", dict(seen))
print(list(islice(kinds(errors), 2)), dict(seen))
print(Counter(kinds(errors)).most_common(1), dict(seen))

try:
    list(kinds(["10:03 broken line"]))
except ValueError as e:
    print("with a line number:", e)

saved = []
map(saved.append, [1, 2, 3])                    # nobody pulls
print("map alone:", saved)

def dedupe(items):
    known = set()
    for x in items:
        if x not in known:
            known.add(x)
            yield x
print(list(dedupe([3, 1, 3, 2, 1])))

source = iter(range(6))
a, b = tee(source)
next(source)                                    # the original must not be used any more
print("after tee:", list(a), list(b))`, out: `nothing has been read yet: {}
['Timeout', 'KeyError'] {'read': 3, 'errors': 2}
[('Timeout', 2)] {'read': 7, 'errors': 4}
with a line number: line 1: '10:03 broken line'
map alone: []
[3, 1, 2]
after tee: [1, 2, 3, 4, 5] [1, 2, 3, 4, 5]
` }],
  quiz: [["groupby on unsorted data gives…",["One group per key","One group per run of equal neighbours","An error"],1,"It only compares neighbours."],["map(save, rows) on a line of its own…",["saves all the rows","saves nothing","raises TypeError"],1,"map is lazy, and nobody pulls."],["a, b = tee(rows); sum(a) and then max(b): what is in memory in between?",["One row","Nothing","All the rows"],2,"tee keeps what b has not read yet."]],
  cheat: ["Source → lazy steps → one sink. The sink pulls; one item at a time passes through.","`()` instead of `[]`. `map(f, xs)` alone does nothing.","`chain`, `chain.from_iterable`, `islice(it, n)`, `takewhile`, `dropwhile`.","`groupby`: only neighbours. Sort by the same key first, and use each group at once.","`pairwise` (neighbours), `accumulate` (running values), `batched(it, n)` (3.12).","`product` = nested loops; `permutations` with order, `combinations` without.","`tee` stores the gap. Better: one pass for everything. `heapq.merge` for sorted streams.","Debugging: a `peek` step, never `list(step)`. Ask each step: what do you keep?"],
}),
/* == end itertools-pipelines == */
};
