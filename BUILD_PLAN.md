# Build plan & resume notes: Dunder (Python in depth)

Static site, no build step. Engine copied from learn-sql (C:\Users\tgpra\Documents\learn-sql), localStorage prefix `dunder:`.
NOT yet a git repo, NOT on GitHub, NOT on the Learning Hub (as of 2026-11-30).

## User requirements (from the request, 2026-11-29)
- Deep Python at ~4 years' experience level. Example given: decorators "in and out" (arguments, etc.), but EVERY concept gets equal depth.
- Strong OOP + design patterns, but equal weight for all topics.
- Every concept explained visually and hands-on: labs, runnable code, not just theory.
- Lessons >= 10 steps each (tools/check.mjs enforces it).
- Inspect visually in Chrome as an examiner (user expects real browser checks, not just code reading).
- Must be locked like the other courses (shared hub login) and added to the hub.

## Structure
- `js/course.js`  syllabus: 14 modules, 48 lessons.
- `js/mk.js`      lesson helper (auto-laid-out boxes, `extra` chip nodes, per-step on/bad/dim/o/note).
- `js/lessons/mXX.js` lesson files (import `lesson` from ../mk.js). Code tabs titled 'PYTHON'.
- `js/pyworker.js` Pyodide 0.26.4 (CPython 3.12) in a Web Worker; `js/vizpy.js` tracer (self.VIZ_PY).
- `js/pyrun.js`   shared worker API: boot/run/trace/stop/onStatus.
- `js/playground.js` editor + Stop + Visualize button + exercises panel (`js/exercises.js`).
- `js/viz.js`     step-through visualizer (frames/objects/arrows); async (top-level await) not supported, shows a message.
- `js/app.js`     course app: lesson code view has "▶ Run in playground" and "👁 Visualize" (hidden when code has top-level await).
- Gate already installed by `C:\Users\tgpra\Documents\interview-prep\tools\lock-sites.mjs` (learn-python is in its list): `js/gate.js`, `js/gate.json`.

## Status (updated 2026-11-30)
- [x] m01-m14: all 48 lessons written (>=10 steps each); `node tools/check.mjs` -> 48/48, 0 problems
- [x] Every lesson code tab verified in Pyodide (run + trace). Benchmark-heavy tabs use `code.noviz: true` (hides Visualize; app.js honours it)
- [x] Exercises: 35 total (23 old in js/exercises.js + 12 new in js/exercises2.js, appended via EXERCISES.push). All 12 new ones verified (starter fails, solution passes)
- [x] Visualizer: full-screen mode (Maximize / Esc / drag divider / Ctrl+Enter), single editable syntax-coloured editor with current-line highlight
- [x] Syntax colouring: js/pyhl.js (highlighter), js/editor.js (colorEditor wraps any textarea; used by Playground and Test Yourself); lesson code view uses pyhl
- [x] Test Yourself tab: js/test.js (route #/test and #/test/<lessonId>), banks in js/tests/m01..m14.js, 45 questions per lesson = 2160 total
      kinds: ['m', q, opts, ans, why] / ['o', code, opts, ans, why] / ['t', q, modelAnswer] / ['c', title, goal, starter, tests, solution]
      `node tools/checktests.mjs` -> 2160 questions, 0 problems
- [x] Verified in Pyodide (tools/verify-tests.js): m01-m13 all clean EXCEPT generics Q25 (Pyodide quirk with `class Stack[T]` in that snippet -> rewrite snippet)
- [ ] Verify m14 banks (and re-run m11 after the paths/top_k/profiler fixes)
- [ ] Fix generics Q25 (js/tests/m12.js) and re-verify m12
- [ ] Visual examiner pass in Chrome: Test Yourself overview + a lesson page (MCQ, output, theory reveal, coding run), Playground, Visualizer, a few new lesson steps; reset dunder:v1 and dunder:test afterwards if touched
- [ ] Update BUILD_PLAN + memory, git init, commit, create GitHub repo learn-python, push, enable Pages
- [ ] Hub card in pranav-sri-vasthav-tenali-gnana.github.io/index.html (id 'py', brand 'Dunder', title 'Python in Depth', cat 'backend', icon, lessons 48 / modules 14, PATH first step ['py','Master the language'], course count text), push, verify live (gate then course)

## Tooling
- tools/check.mjs (lessons), tools/checktests.mjs (banks structure), tools/syntax-check.cjs <files> (pinpoints JS syntax errors; run after every bank edit)
- tools/verify-tests.js: open http://127.0.0.1:5190/tools/verify-tests.js in its OWN Chrome tab, then
  `(await import('/tools/verify-tests.js?t='+Date.now())).start(['m14'])` and poll `JSON.stringify(window.__vt)`; 20 s per-snippet timeout
- Gotchas found: raw apostrophes inside single-quoted JS strings break files; no return/break inside except*; Pyodide worker code is not a real __main__ (pickling local functions fails); never put exponential starters in tests without a fast timed check first

## How to resume
1. Local preview: `node C:\Users\tgpra\AppData\Local\Temp\...\scratchpad\multi.mjs 5202` may be gone; instead run `node tools/serve.mjs 5190` in this folder (sign in with the hub login from interview-prep/.secret.json).
2. Validate: `node tools/check.mjs`.
3. Verify code tabs in Chrome: load a page, create a Worker('/learn-python/js/pyworker.js'), post {id, code} and {id, code, kind:'trace'} per lesson (helper used before: window.__pyCheck).
4. Lesson text: single-quoted JS strings, use ’ instead of raw apostrophes; never write `''` inside them (broke m04 once). Code tabs are template literals: no backticks or ${ in Python code; "\\n" inside Python strings.
