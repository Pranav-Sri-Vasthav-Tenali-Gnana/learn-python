# Brief: three lessons, `dict-internals`, `dict-techniques`, `sets-frozensets`

Your lesson `tuples-namedtuples` was accepted: every paragraph belonged to its step. Do the same again.
All rules of `drafts/BRIEF-tuples-namedtuples.md` apply (text, code, checks, what not to touch), with these files and steps.
It is now in `js/lessons/m19.js`: use it as the model.

## Files
- Create `drafts/dict-internals.js`, `drafts/dict-techniques.js`, `drafts/sets-frozensets.js`: one lesson each, same export form. Write to a `.tmp` name first and
  rename the file only when that lesson is completely finished and checked. Finish one lesson before starting the next.
- Create `drafts/theory.js`: `export default { '<id>': [10 questions] }` for these three and for `list-internals`, `slicing`, `tuples-namedtuples`.
  They replace the ten `t` questions of each lesson in `js/tests/m19.js`, which all read “Walk through … Which rule about … explains the result?”.
  Format `['t', 'question', 'model answer']`. Real questions of an interviewer, each on another idea; the answer has more than 200 characters:
  mechanism, consequence, example. Not more than three per lesson start from code, and no code squeezed into one line.
- Change nothing else. No commit, no push, no installs.

## dict-internals: a help desk finds tickets by number
1 SETUP how one of a million tickets is found without searching · 2 THEORY two tables: a small index table and dense entries (hash, key, value) ·
3 CONCEPT from hash to slot (use small ints and a table of 8) · 4 CONCEPT collision and probing: compare the hash first, then `is`/`==` ·
5 THEORY the contract: equal keys have equal hashes, not the other way round; `1`, `True`, `1.0` · 6 PROBLEM a key whose hash changes after insertion is lost ·
7 CONCEPT deletion leaves a dummy marker so that later probes go on · 8 THEORY growth: rebuilding the index, amortized cost ·
9 CONCEPT insertion order: update keeps the place, delete and insert moves to the end · 10 PROBLEM changing the size during iteration raises RuntimeError ·
11 THEORY key-sharing dicts of instances (CPython) · 12 INTERVIEW “Is dict lookup O(1)?” with the worst case · 13 RECAP

## dict-techniques: a shop groups and merges orders
1 SETUP grouping orders by customer · 2 CONCEPT `d[k]`, `get`, `in` · 3 PROBLEM `get(k) or default` destroys a valid 0; a sentinel for a stored None ·
4 CONCEPT `setdefault` and its eagerly evaluated default · 5 PROBLEM `dict.fromkeys(keys, [])` shares one list · 6 SOLUTION `defaultdict(list)` ·
7 PROBLEM reading a missing key of a defaultdict creates it · 8 CONCEPT views are live · 9 CONCEPT views as sets: `&`, `-` on keys and items ·
10 CONCEPT `|` and `|=`: who wins, new object or same object (`v: 'Python 3.9'`) · 11 PROBLEM nested dicts are replaced, not merged ·
12 CASE deleting while iterating: collect the keys first · 13 RECAP

## sets-frozensets: an event compares invited and arrived guests
1 SETUP who is missing? list against set · 2 THEORY a set is a hash table of keys only · 3 CONCEPT `{}` against `set()`, and `set("book")` ·
4 CONCEPT union and intersection · 5 CONCEPT difference has a direction; symmetric difference · 6 CONCEPT subset, proper subset, `isdisjoint` ·
7 CONCEPT operators need sets, methods take any iterable · 8 CONCEPT `remove` against `discard`; the in-place updates ·
9 PROBLEM order is not guaranteed; string hash randomisation between runs · 10 SOLUTION `dict.fromkeys` removes duplicates in order ·
11 CONCEPT `frozenset` as key and as set member · 12 INTERVIEW when a list is the better choice · 13 RECAP

## Outputs
Never print a set directly or anything that depends on its order: use `sorted(...)`.
