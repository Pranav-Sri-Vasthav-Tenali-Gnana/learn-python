# Dunder style guide (read once per session)

## Files
- Titles, order and descriptions: `SYLLABUS.md` only. Then run `node tools/gen-course.mjs`; never edit the module list in js/course.js.
- Lessons: `js/lessons/<module>.js` → `export default { '<lesson-id>': lesson({...}) }` (helper `js/mk.js`).
- Banks: `js/tests/<module>.js` → `export default { '<lesson-id>': [ ...45 questions ] }`.
- Module complete: add its id to `READY` in js/course.js. Existing module raised to this standard: add it to `DEEP`.

## Lesson shape
- Design each diagram for the selected step. A learner should see what changed and why without reading the paragraphs. Reuse and resize the original SVG nodes. Show concrete values moving between their roles, the resulting state, and any stop or error. Never add a second diagram above the original.
- Give every new step its own `flow`, for example `flow: [['items', 'iter()', 'iterator'], ['next(it)', '1', 'x = 1'], ['next(it)', 'StopIteration', 'exit loop']]`. Each hop shows the source, moving value or operation and destination. Optionally append source and target box indices (zero-based). Include intermediate state, branches and termination where relevant. Keep labels short. Never invent output. The fallback in `js/flows.js` is for older lessons.
- `min`, `learn` (5–6 outcomes), `met` (3 metric labels), `boxes` (4–5: [key, label, icon, sub]), `extra.mem` chips node for state pictures,
  `steps` (**13–15**), `code` (+ optional `codes` tabs), `quiz` (3), `cheat` (5–8 lines).
- Icons: only those in js/scene.js (server user doc db llm tool search gear shield chart bolt graph code chat clock lock globe layers filter check x …).
- Step tags: SETUP THEORY CONCEPT PROBLEM SOLUTION TRADE-OFF CASE BRIDGE RECAP CODE VERSION INTERVIEW. Start with SETUP (“the question”),
  end with RECAP (a rule table). At least two THEORY and one PROBLEM or CASE.
- Step: `tag`, `n` (2–3 word timeline name), `h` (headline), `p` (2 paragraphs, 60–110 words each, concrete, code in backticks),
  `c` callout `['key'|'warn'|'tip', one sentence]`, `note` (one code line for the diagram), `m` (3 metric values), state
  (`on`/`bad`/`dim`, `o: { mem: { l, c: [...], hl: [...] } }`, `f: [[from, to, 'good'|'bad', label]]`). Optional `table`, `v`, `hub`.
- `v`: the version that introduced what the step teaches: `'Python 3.12'`, `'Python 3.14: experimental'`.
- `hub: [['sql', 'isolation-levels']]` links a lesson of another course (js/hub.js; check.mjs validates). Teach only the Python side here.

### Model step
```js
{ tag: 'PROBLEM', n: 'Shared rows', h: '[[0] * 3] * 3 makes one row, three times',
  p: ['The inner list is created once. `* 3` copies the **reference**, so all three slots point to the same list …',
      'Use `[[0] * 3 for _ in range(3)]`: the comprehension evaluates the inner expression anew each time …'],
  c: ['key', '`*` on a list copies references, never the objects.'],
  bad: ['row'], on: ['grid'], o: { mem: { l: 'grid', c: ['[0] → row#1', '[1] → row#1', '[2] → row#1'], hl: [1, 2] } },
  note: 'grid[0][0] = 9 → every row starts with 9', m: ['same row?', 'one object', 'three names'] },
```

## Writing rules
- Strings are single-quoted JS: use ’ (never a raw ') and “ ” for quotes. Bold with `**`, code with backticks.
- Explain the mechanism, then the consequence, then the interview angle. Contrast with the wrong mental model.
- Refer to modules by title (module “Typing”), never by number: numbers change when the syllabus grows.
- Precise numbers and versions; if unsure of a fact, check docs.python.org. No filler.

## Code blocks
`{ title: 'PYTHON', name: 'cache.py', src, out, py?, local?, lib?, norun?, noviz? }`
- `src` is a template literal: escape backticks and `${`; write `\\n` for a `\n` inside a Python string.
- `out` is required: run `node tools/verify-python.mjs <id> --print` and paste. Deterministic only: no ids, timings, set order, dates, paths.
- `py: '3.15'`: needs at least that version (shown on the code tab). `local: 'reason'`: runs on CPython, not in the browser (threads,
  subprocess, sockets). `lib: 'Django 6.1'`: needs packages; S09 (databases) extends verify-python with a venv for them. `norun`: illustration only.
- `noviz: true` when the program needs more than 500 traced steps, uses top-level await, randomness or timing.
- In the browser write `await main()` instead of `asyncio.run(main())`; verify-python accepts it as well.
- Other blocks (`SHELL`, `TOML`, `SQL`, `YAML`, `DOCKERFILE`, `C`, `RUST`) are shown, not run.

## Question bank (45 per lesson: 20 m · 12 o · 10 t · 3 c)
```js
['m', 'Question with `code`?', ['A', 'B', 'C', 'D'], 1, 'Why B is right (and the trap in the others).'],
['o', `a = [1]
b = a
b += [2]
print(a)`, ['[1]', '[1, 2]', '[2]', 'TypeError'], 1, '+= changes the shared list in place.'],     // optional 6th item { py: '3.14' }
['t', 'Open question an interviewer would ask.', 'Model answer, > 200 characters: mechanism, consequence, example.'],
['c', 'Title', 'Goal: exact names and signatures.', `starter that runs but fails`, `assert f(2) == 4, "why"`, `solution`],   // optional 7th { py, local }
```
- `o` that raises: the option is the last traceback line (`ValueError: …`). Distractors are the real mistakes.
- The browser has no threads or subprocesses: mark such tasks `local`. Top-level PEP 695 classes work on Pyodide 314.0.8.
- Last step: `node tools/balance.mjs js/tests/<module>.js` (spreads answer positions).

## Verify (print only failures)
```
node tools/gen-course.mjs             # syllabus → index; checks ids, numbering, hub links
node tools/check.mjs <ids>            # steps, nodes, tags, hub links, outputs present
node tools/checktests.mjs <ids>       # 45 = 20/12/10/3, options, explanations, answer spread
node tools/verify-python.mjs <ids>    # runs lesson code, o answers, c starter and solution on CPython
node tools/serve.mjs 5190             # local preview
```
