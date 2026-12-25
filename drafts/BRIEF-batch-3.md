# Brief: the last four lessons of m19: `sorting-timsort`, `heapq-bisect`, `collections-module`, `immutable-collections`

Batch 2 was accepted without a correction. Keep that quality: every paragraph belongs to its step.
All rules of `drafts/BRIEF-tuples-namedtuples.md` and the file rules of `drafts/BRIEF-batch-2.md` apply (`.tmp` name first, rename when finished, one lesson at a time).

## Files
- `drafts/sorting-timsort.js`, `drafts/heapq-bisect.js`, `drafts/collections-module.js`, `drafts/immutable-collections.js`.
- `drafts/theory-2.js`: ten new `t` questions for each of these four, same format and rules as `theory.js`.
- Change nothing else. No commit, no push, no installs.
- `frozendict` needs Python 3.15 (`py -3.15`). A code tab that uses it gets `py: '3.15'`; steps that teach it get `v: 'Python 3.15'`.
  Max-heap functions and everything else from 3.14 get `py: '3.14'` / `v: 'Python 3.14'`. Check names and behaviour on docs.python.org and by running them.

## sorting-timsort: a results table of a running race
1 SETUP order runners by time, ties by name · 2 CONCEPT `sorted` against `list.sort` (returns None) · 3 CONCEPT `key` is called once per item ·
4 CONCEPT tuple keys: compared from left to right · 5 THEORY stability: ties keep their order · 6 SOLUTION several passes, least important key first ·
7 CONCEPT mixed directions: negate numbers, otherwise passes; `reverse=True` keeps ties · 8 PROBLEM `None` between the times: TypeError, and a key that puts it last ·
9 THEORY how the sort uses existing runs and merges them · 10 THEORY cost: n log n at worst, near n when almost sorted, extra memory ·
11 CONCEPT `cmp_to_key` for a rule that compares two items · 12 INTERVIEW top 3 of a million: sort or heap? · 13 RECAP

## heapq-bisect: an emergency room and a price list
1 SETUP the most urgent patient next, while new ones arrive · 2 THEORY a heap is a list with the rule parent ≤ children (indexes 2i+1, 2i+2) ·
3 CONCEPT push: sift up · 4 CONCEPT pop: last item to the top, sift down · 5 CONCEPT `heapify` in linear time · 6 PROBLEM ties compare the payload: TypeError; add a counter ·
7 CASE the k largest with a small min-heap, `heappushpop` · 8 VERSION max-heap functions in 3.14 · 9 CONCEPT `bisect_left` and `bisect_right` step by step ·
10 CASE price bands with `bisect`; the `key` argument · 11 PROBLEM `insort`: finding is fast, inserting shifts · 12 CONCEPT `array`: compact numbers of one type · 13 RECAP

## collections-module: a music player
1 SETUP history, play counts, settings: three needs · 2 THEORY deque: linked blocks, both ends cheap, the middle slow · 3 CONCEPT `maxlen`: the last ten songs ·
4 CONCEPT `rotate` and `extendleft` (reverses) · 5 CONCEPT Counter: missing items count 0 · 6 CONCEPT `most_common` and ties · 7 CONCEPT Counter arithmetic: `+ - & |` drop what is not positive ·
8 PROBLEM `subtract` keeps negatives; zero entries stay · 9 CONCEPT ChainMap: the first layer that has the key wins · 10 PROBLEM writes go only to the first layer; `new_child` ·
11 THEORY OrderedDict today: `move_to_end`, order-sensitive equality; a small LRU cache · 12 CONCEPT UserDict against subclassing dict · 13 RECAP

## immutable-collections: the configuration of a web service
1 SETUP somebody changes a shared default · 2 CONCEPT three meanings: a constant name, a read-only view, an immutable object · 3 CONCEPT `MappingProxyType`: a live window ·
4 PROBLEM the owner can still change it; proxy over a copy · 5 VERSION `frozendict` in 3.15 · 6 CONCEPT equality ignores order; hashing needs hashable values ·
7 CASE frozendict as cache key · 8 PROBLEM shallow: a list inside can still change · 9 CONCEPT a new version with `|`, the old one stays · 10 PROBLEM `|=` rebinds the name, other names keep the old version ·
11 CASE batch the edits in a dict, freeze once, swap one reference · 12 TRADE-OFF tuple, frozenset, frozendict, proxy, frozen dataclass (`table`) · 13 RECAP
