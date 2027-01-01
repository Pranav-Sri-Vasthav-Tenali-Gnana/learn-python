# Dunder style guide (read once per session)

## Files
- Titles, order and descriptions: `SYLLABUS.md` only. Then run `node tools/gen-course.mjs`; never edit the module list in js/course.js.
- Lessons: `js/lessons/<module>.js` → `export default { '<lesson-id>': lesson({...}) }` (helper `js/mk.js`).
- Banks: `js/tests/<module>.js` → `export default { '<lesson-id>': [ ...45 questions ] }`.
- Module complete: add its id to `READY` in js/course.js. Existing module raised to this standard: add it to `DEEP`.

## Lesson shape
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

## Animated scenes (js/plays/<module>.js; model: js/plays/m19.js) — every step of a new lesson gets one
- Somebody who reads only the picture and its caption understands the step. Show the thing itself (arrows from slots to objects, a pointer moving along a list,
  frames piling up, two threads meeting), never named boxes with a value sliding between them.
- `export default { '<lesson-id>': { '<step n>': play(r => { … }) } }`; add the module id to `PLAYS` in js/course.js. A step without a scene gets `autoPlay()` (js/play.js).
- Building blocks: js/plays/rec.js (code, arr, ptr, stack, queue, map, tree, graph, list, out, var, tag; `hot()` lasts one beat, `mark()` and `set()` stay), js/plays/lib.js
  (cell, obj, box, bars, pipe, lanes, seq, choose, results, rows, flow), js/plays/kit.js. Never colour a `box` with `hot()`: it is filled solid.
- Usual layout: code top left (its marker shows the running line), picture on the right, console for output. Canvas 1000 × 520.
- 4–10 beats, one change per beat, caption ≤ 125 characters in plain words. Values travel with `r.go(from, to, label)`. End on the point of the step.
- Green = works, amber = look here, red = the bug, violet = the second party, grey = not involved. Values, order and error messages as in real Python.

## Writing rules
- Strings are single-quoted JS: use ’ (never a raw ') and “ ” for quotes. Bold with `**`, code with backticks.
- Explain the mechanism, then the consequence, then the interview angle. Contrast with the wrong mental model.
- Refer to modules by title (module “Typing”), never by number: numbers change when the syllabus grows.
- Precise numbers and versions; if unsure of a fact, check docs.python.org. No filler.
- Never build paragraphs from a template or from the question bank (“Try choosing between A, B, C, D”, “Compare that result with the other predictions”), and
  never squeeze a program into one line with →. Every paragraph is written for its own step.

## Code blocks
`{ title: 'PYTHON', name: 'cache.py', src, out, py?, local?, lib?, norun?, noviz? }`
- `src` is a template literal: escape backticks and `${`; write `\\n` for a `\n` inside a Python string.
- `out` is required: run `node tools/verify-python.mjs <id> --print` and paste. Deterministic only: no ids, timings, set order, dates, paths.
- `py: '3.15'`: needs at least that version (shown as a badge; the browser has 3.14, newer code gets a paste-your-output box). `local: 'reason'`: runs on CPython, not in the browser (threads,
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
- The browser has no threads or subprocesses: mark such tasks `local`.
- Last step: `node tools/balance.mjs js/tests/<module>.js` (spreads answer positions).

## Guided projects (`js/projects/<id>.js`, engine `js/projects.js`; models: `p1-expenses`, `p2-task-api`)
- Catalogue: `js/projects/index.js`; `ready: true` only after all project checks below pass. Progress: localStorage `dunder:proj:<id>`.
- Project: `{ min, ref, lib, env?, commands?, brief, met: [4 labels], files: {'src/app/x.py': src, 'tests/…', 'pyproject.toml'}, steps }`, 40–60 steps, more than half of them tasks.
  `files` is the finished program with its own pytest suite; tasks reuse it (`given: [names]`, `solution: files[…]`, starter = `hole(file, from, to, text)`: the file with one part cut out),
  so one source is shown, tested and shipped. Write and test it as a real folder first, then put it into the project file once.
- Step: `{ ph, n, h, p, tag?, table?, code?, c?, learn?, m?, task? }`. `n` is unique and names the scene. `m` stays until a later step changes it.
- Task `{ k, q, learn, hint, answer }`: `mcq` {opts, ans, why: {index of a wrong option: text}} · `multi` · `num` {ans or calc, tol, unit} · `order` {items} · `text` ·
  `code` {code: {at, starter, tests, solution, given, lib?, local?}}. `at` is the file the reader writes. Options are shuffled by the page; the right one must not be the longest by far.
- Hidden tests are ordinary Python after `js/pybundle.js` CHECKS: `check(ok, what)`, `same(got, want, what)`, `fails(ExceptionClass, lambda: …, what)`. They import the reader's file,
  and the program ends with “ALL n TESTS PASSED”. Without `lib`/`local` it runs in the browser; otherwise the reader runs `check_task.py` and pastes its output. The starter must run and fail.
- Shown code: `{ name?, src | file, out?, given?, lib?, norun?, title? }` (a program, started as demo.py) or a terminal block `{ run: ['spend add 450 food', 'pytest -q'], extra?: {file: text}, given?, env?, out }`:
  each command is really started as `python -m <word>` in a fresh folder with the project (`commands` in the project renames a word); durations and the folder are replaced by “…”.
  Write `out: '@OUT'`, let `--fill` insert the real output, then read the text around it again. What needs Docker, uv or a network is `norun`, and the text says so.
- `F` sources are `String.raw`: no backtick and no `${` inside. Links: `['b', lessonId]` here, `['h', course, id]` in the hub, `['x', title, https url, source]`.
- Scenes: `js/plays/<id>.js`, `export default { '<id>': { '<step n>': sc(layout, beats) } }` with the short notation of `js/plays/sc.js` (explained at its top; no “, ” inside an operation) or `play(r => …)`.
  Every step has one, 4+ beats; a task's scene shows the problem and **ends on a question**, never on the answer.

## Verify (print only failures)
```
node tools/gen-course.mjs             # syllabus → index; checks ids, numbering, hub links
node tools/check.mjs <ids>            # steps, nodes, tags, hub links, outputs present
node tools/checktests.mjs <ids>       # 45 = 20/12/10/3, options, explanations, answer spread
node tools/verify-python.mjs <ids>    # runs lesson code, o answers, c starter and solution on CPython
node tools/checkplays.mjs <modules>   # scenes: step names, captions, overlaps, text width
node tools/serve.mjs 5181             # local preview
node tools/checkprojects.mjs <project id>             # steps, tasks, links, files, unfilled outputs
node tools/checkplays.mjs <project id>                # the scenes of a project
node tools/verify-projects.mjs <project id> --lib=drafts/venv-web/Scripts/python.exe [--fill] [--step N] [--print]   # everything on real Python 3.14
#   browser console: w = await import('/tools/walkprojects.js'); await w.walk('<project id>') visits every step, unsolved and solved; await w.codes('<project id>') runs its programs in Pyodide
#   browser console: (await import('/tools/sheet.js')).project('<project id>', 0, 16, 1) contact sheet of a project
#   browser console: (await import("/tools/sheet.js")).sheet("m19", "dict-internals", 0, 9, .6) shows nine scenes at once
#   browser console: (await import('/tools/walkplays.js')).walk(['m19']) draws every beat with the real fonts; no ids = all
```
