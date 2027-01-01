import { lesson } from '../mk.js';
export default {
/* == itertools-pipelines == */
'itertools-pipelines': lesson({
  learn: ['Build lazy pipelines from generator expressions', 'Use itertools: chain, islice, takewhile, groupby, accumulate, product, pairwise, batched', 'Avoid the groupby sorting trap', 'Use tee safely', 'Measure memory: list vs generator', 'Compose pipelines that stop early'],
  met: ['Memory', 'Laziness', 'Tools'],
  boxes: [['src', 'Source', 'doc', 'file / API / range'], ['map', 'Transform', 'gear', 'map / genexp'], ['filt', 'Filter', 'filter', 'filter / takewhile'], ['group', 'Group', 'layers', 'groupby / batched'], ['sink', 'Sink', 'check', 'sum / list / write']],
  steps: [
    { tag: 'SETUP', n: 'Pipelines', h: 'Pipelines that never hold everything in memory',
      p: ['Chain lazy steps and each item flows through the whole pipeline before the next is read: `lines = open(path)` → `records = (parse(l) for l in lines)` → `errors = (r for r in records if r.level == "ERROR")` → `first_10 = islice(errors, 10)`. Nothing runs until the sink (`list`, a for loop, `sum`) pulls items, and it stops pulling after 10 errors.',
        'Memory stays constant whether the file is 1 KB or 100 GB. This is the Unix-pipe idea in Python, and `itertools` provides the standard building blocks.'],
      c: ['key', 'Lazy pipeline: each item flows through all steps; the sink pulls; stopping early stops reading.'], on: ['src', 'map', 'filt', 'sink'], f: [['src', 'map', 'good'], ['map', 'filt', 'good'], ['filt', 'group', 'good'], ['group', 'sink', 'good']], note: 'islice((r for r in map(parse, open(path)) if r.level == "ERROR"), 10)', m: ['O(1)', 'lazy', '—'] },
    { tag: 'THEORY', n: 'Memory', h: 'Theory: list vs generator memory',
      p: ['`[x * x for x in range(10**6)]` builds a list of a million ints: the list itself is about 8 MB of pointers plus the int objects (~28 bytes each), so well over 30 MB. `(x * x for x in range(10**6))` is a generator object of about 200 bytes regardless of size. `sys.getsizeof` shows the container sizes; `tracemalloc` (module “CPython Internals & Performance”) shows total allocation.',
        'Choose lists when you need random access, `len`, multiple passes or sorting; choose generators for one pass over large or unbounded data. The comprehension syntax is the same; only `[]` vs `()` changes.'],
      c: ['key', 'List comprehension: all items now (memory ∝ n). Generator expression: one at a time (constant memory).'], on: ['map'], note: 'sys.getsizeof([x for x in range(10**6)]) ≈ 8 MB   ·   sys.getsizeof((x for x in range(10**6))) ≈ 200 B', m: ['O(1)', 'lazy', '—'] },
    { tag: 'CONCEPT', n: 'Slicing & chaining', h: 'chain, islice, takewhile, dropwhile, compress',
      p: ['`chain(a, b, c)` iterates several iterables as one (and `chain.from_iterable(list_of_lists)` flattens one level). `islice(it, start, stop, step)` slices any iterator lazily (iterators cannot be indexed). `takewhile(pred, it)` yields while the predicate holds then stops; `dropwhile(pred, it)` skips the leading items that match, then yields the rest. `compress(data, selectors)` filters by a parallel iterable of booleans.',
        '`takewhile` is the lazy “stop when condition fails”: `takewhile(lambda r: r.date < cutoff, sorted_rows)` reads only the needed prefix of sorted data.'],
      c: ['tip', 'islice for slicing iterators; takewhile to stop at the first failing item.'], on: ['filt'], note: 'chain.from_iterable([[1, 2], [3]]) → 1 2 3   ·   islice(gen, 5)   ·   takewhile(lambda x: x < 10, nums)', m: ['O(1)', 'lazy', 'slice/chain'] },
    { tag: 'PROBLEM', n: 'groupby trap', h: 'The groupby trap: it groups consecutive items',
      p: ['`itertools.groupby(data, key)` groups **consecutive** items with equal keys, like the Unix `uniq` command. On unsorted data, `["a", "b", "a"]` produces **three** groups (`a`, `b`, `a`), not two. Sort by the same key first (`sorted(data, key=key)`) when you want SQL-like grouping, or use a `defaultdict(list)` if you do not need laziness.',
        'Second trap: each group is an iterator that shares the underlying iterator; advancing to the next group invalidates the previous one. Materialise groups you want to keep: `{k: list(g) for k, g in groupby(...)}`.'],
      c: ['warn', 'groupby only merges consecutive equal keys: sort first. Consume each group before moving on.'], bad: ['group'], note: '[k for k, _ in groupby("aabaa")] → ["a", "b", "a"]   ·   groupby(sorted(rows, key=f), key=f)', m: ['O(1)', 'lazy', 'groupby'] },
    { tag: 'CONCEPT', n: 'Aggregation', h: 'accumulate, pairwise, batched',
      p: ['`accumulate(nums)` yields running totals (or any binary function: `accumulate(prices, max)` for a running maximum). `pairwise(it)` (3.10) yields overlapping pairs `(a, b), (b, c)…`, ideal for differences between consecutive readings. `batched(it, n)` (3.12) yields tuples of up to n items, ideal for bulk inserts and API calls with batch limits.',
        'These replace index arithmetic (`for i in range(1, len(xs)): xs[i] - xs[i - 1]`), work on any iterable, and stay lazy.'],
      c: ['tip', 'accumulate = running totals; pairwise = consecutive pairs; batched = chunks of n (3.12).'], on: ['group'], note: 'list(accumulate([1, 2, 3])) → [1, 3, 6]   ·   pairwise("abc") → ab bc   ·   batched(rows, 500)', m: ['O(1)', 'lazy', 'aggregate'] },
    { tag: 'CONCEPT', n: 'Combinatorics', h: 'product, permutations, combinations',
      p: ['`product(a, b)` is the Cartesian product (nested loops in one expression; `product(range(3), repeat=2)` for grids); `permutations(it, r)` yields ordered arrangements; `combinations(it, r)` unordered selections; `combinations_with_replacement` allows repeats. All are lazy, which matters because their sizes explode (permutations of 12 items: 479 million).',
        'Use them for test-case generation, grid search of hyperparameters (`product(learning_rates, batch_sizes)`), and brute-force checks in interviews, always mindful of the count.'],
      c: ['tip', 'product replaces nested loops; combinations/permutations explode in size, so keep them lazy.'], on: ['map'], note: 'for lr, bs in product([1e-3, 1e-4], [16, 32]): train(lr, bs)', m: ['O(1)', 'lazy', 'combinatorics'] },
    { tag: 'PROBLEM', n: 'tee', h: 'tee: splitting an iterator, with a cost',
      p: ['`a, b = tee(it, 2)` gives two independent iterators over one source. Internally it **buffers** every item that one copy has seen and the other has not, so if one copy runs far ahead the buffer can grow to the whole input, defeating laziness. After calling tee, never use the original iterator again.',
        'If you need two passes over large data, either re-create the source (re-open the file, re-run the query) or compute both results in **one** pass (track count and sum together in a single loop).'],
      c: ['warn', 'tee buffers the gap between its copies; never touch the original iterator afterwards.'], bad: ['src'], note: 'a, b = tee(rows); avg = mean(a); spread = max(b) - min(b)   # buffers ALL rows', m: ['O(n)!', 'lazy', 'tee'] },
    { tag: 'SOLUTION', n: 'Generator functions', h: 'When to write your own generator step',
      p: ['Generator **expressions** are perfect for one-line map/filter steps. For anything with state (deduplicating, sessionising, parsing multi-line records, enforcing a rate) write a generator **function**: `def dedupe(it, key=None):\n    seen = set()\n    for x in it:\n        k = key(x) if key else x\n        if k not in seen: seen.add(k); yield x`.',
        'Small named steps compose into readable pipelines and are trivially unit-tested with lists: `assert list(dedupe([1, 1, 2])) == [1, 2]`. The playground exercise “lazy generator pipeline” tests that your pipeline stops reading an infinite source early.'],
      c: ['tip', 'Stateful steps → small named generator functions; test them with plain lists.'], on: ['map', 'filt'], note: 'pipeline = take(10, dedupe(errors(parse(read(path)))))', m: ['O(1)', 'lazy', 'composed'] },
    { tag: 'CASE', n: 'Log analysis', h: 'Case: top error types from a huge log',
      p: ['Goal: the 5 most common error types in a 20 GB log without loading it. `lines = open(path)`; `errors = (l for l in lines if " ERROR " in l)`; `types = (l.split(" ERROR ", 1)[1].split(":", 1)[0] for l in errors)`; `Counter(types).most_common(5)`. The Counter holds one entry per **type**, not per line, so memory stays small.',
        'This is the shape of most real data-processing scripts, and of interview questions like “process a file that doesn’t fit in memory”.'],
      c: ['key', 'Stream lines, filter lazily, aggregate into a small structure (Counter) at the end.'], on: ['src', 'filt', 'sink'], note: 'Counter(err_type(l) for l in open(path) if " ERROR " in l).most_common(5)', m: ['O(types)', 'lazy', 'applied'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: itertools and pipelines',
      table: [['Tool', 'Use'], ['genexp', 'lazy map/filter'], ['chain / islice', 'join / slice iterators'], ['takewhile / dropwhile', 'stop / skip by condition'], ['groupby', 'consecutive groups: sort first'], ['accumulate / pairwise / batched', 'running totals / pairs / chunks'], ['tee', 'split, but buffers'], ['Counter', 'small aggregate at the end']],
      c: ['tip', 'Next module: context managers and exceptions.'], on: ['src', 'map', 'filt', 'group', 'sink'], note: 'Pull-based, lazy, constant memory.', m: ['O(1)', 'lazy', 'applied'] },
  ],
  code: { title: 'PYTHON', src: `import sys
from itertools import chain, islice, takewhile, groupby, accumulate, pairwise, product, tee
from collections import Counter

print(sys.getsizeof([x * x for x in range(10**5)]), sys.getsizeof((x * x for x in range(10**5))))

print(list(chain.from_iterable([[1, 2], [3], [4, 5]])))
print(list(islice((n * n for n in range(10**9)), 5)))          # lazy: instant
print(list(takewhile(lambda x: x < 10, [1, 5, 9, 12, 3])))

print([k for k, _ in groupby("aabaa")])                         # consecutive only!
rows = [("a", 1), ("b", 2), ("a", 3)]
key = lambda r: r[0]
print({k: [v for _, v in g] for k, g in groupby(sorted(rows, key=key), key=key)})

print(list(accumulate([3, 1, 4, 1, 5])), list(accumulate([3, 1, 4, 1, 5], max)))
print([b - a for a, b in pairwise([10, 13, 19, 20])])
print(list(product([1e-3, 1e-4], [16, 32])))

try:
    from itertools import batched                                # Python 3.12+
    print(list(batched(range(7), 3)))
except ImportError:
    print("batched needs Python 3.12")

log = ["x ERROR Timeout: a", "x INFO ok", "x ERROR KeyError: b", "x ERROR Timeout: c"]
types = (l.split(" ERROR ", 1)[1].split(":", 1)[0] for l in log if " ERROR " in l)
print(Counter(types).most_common(2))` },
  quiz: [
    ['groupby on ["a","b","a"] gives how many groups?', ['2', '3', '1'], 1, 'Consecutive keys only.'],
    ['Why can tee use lots of memory?', ['It copies the source', 'It buffers items one copy has seen and the other has not', 'It is eager'], 1, 'Buffer grows with the gap.'],
    ['Best structure to find the top 5 error types in a 20 GB log?', ['Read all lines into a list', 'Stream lines and update a Counter', 'Sort the file'], 1, 'Constant memory per line, small aggregate.'],
  ] }),
/* == end itertools-pipelines == */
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
};
