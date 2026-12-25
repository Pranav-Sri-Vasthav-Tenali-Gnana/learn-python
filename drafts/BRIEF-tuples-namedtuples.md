# Brief: write the text of one lesson, `tuples-namedtuples`

You write the lesson text and its code. Claude reviews it and makes the animations.

## Files
- Create exactly one file: `drafts/tuples-namedtuples.js`. Change no other file. No commit, no push, no branch, no installs.
- Read first: `STYLE.md`, then `js/lessons/m19.js` (`list-internals` and `slicing` show the quality and the data format; import the same helper, with the path corrected for `drafts/`).
- Read the questions of `tuples-namedtuples` in `js/tests/m19.js` only to be sure the lesson teaches what they test. Never copy their wording.
- Export: `export default { 'tuples-namedtuples': lesson({ ... }) }`.

## The reader
Somebody preparing for senior Python interviews who can already write Python. One running example through the whole lesson:
a delivery app that stores stops as `(lat, lon)` and later as named records.

## The 13 steps, in this order
1. SETUP: two stops in a dict; why can a tuple be a key and a list not?
2. THEORY: a tuple is a fixed row of references; how its memory layout differs from a list (no spare room, no separate array).
3. CONCEPT: the comma makes the tuple, not the brackets: `(1)`, `(1,)`, `1, 2`, `()`.
4. THEORY: immutable means the slots cannot change; the objects they point to still can.
5. PROBLEM: `t = ([1],)` then `t[0] += [2]`: it raises TypeError **and** the list has changed. Go through it operation by operation.
6. CONCEPT: hashing: a tuple is hashable only if everything inside it is.
7. CONCEPT: packing, unpacking and star unpacking; swapping two names.
8. PROBLEM: `stop[2]` means nothing to the reader; two swapped fields give a wrong answer without any error.
9. SOLUTION: `typing.NamedTuple`: names, defaults, methods, `_replace`, `_asdict`, `_fields`; mention `collections.namedtuple`.
10. THEORY: a named tuple is still a tuple: it equals a plain tuple, it unpacks, and adding a field breaks callers that unpack it.
11. TRADE-OFF: NamedTuple, `@dataclass(frozen=True, slots=True)`, plain tuple, dict: when each one fits (use a `table`).
12. INTERVIEW: “Are tuples faster than lists?” An honest answer: constant folding, one allocation, and why it rarely decides anything.
13. RECAP: a table of rules.

## Rules for the text
- Every paragraph is written for its own step. Two paragraphs per step, 60 to 110 words each: mechanism, then consequence, then what goes wrong otherwise.
- Never use a sentence that would also fit in another step. The previous version was rejected for sentences such as “Try choosing between A, B, C, D” and
  “Which choice follows from the rule above?”. No lists of answer options inside paragraphs.
- Programs are never squeezed into one line with →.
- Plain, short English sentences. No filler, no praise, no “let’s”.
- If you are not sure about a fact, check docs.python.org. Say what is a CPython detail and what the language guarantees.
- Do not design animations. Fill in `boxes`, `o`, `on` and `bad` simply and correctly.

## Code
- Two code tabs: `stops.py` (tuple, key, `+=` surprise) and `records.py` (NamedTuple against a frozen dataclass). 15 to 30 lines each, deterministic output.
- Run every program with Python 3.14 (`py -3.14`) and paste the real output in `out`.

## Before you say it is finished
- `node --check drafts/tuples-namedtuples.js` passes, and the file can be imported with Node.
- Both programs were really run and `out` matches exactly.
- Read all 26 paragraphs again and rewrite each one that could belong to another lesson.
- Reply with: what you ran, the results, and anything you are unsure about. Do not claim a check you did not run.
