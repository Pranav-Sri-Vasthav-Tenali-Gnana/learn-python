# Build plan & resume notes: Dunder (Python in depth, 3.8 → 3.15)

Status 2026-12-24 — S01 and S02 complete. The course has 17 parts, 66 modules and 413 lessons.
90 lessons in 17 modules are ready and 323 remain. Continue with S03 in `SESSIONS.md`.

## Session routine (every session follows this)
1. **Read only**: this file down to “History”, `SESSIONS.md`, `STYLE.md` and the `SYLLABUS.md` lines for your modules. Do not read old lessons or other courses.
2. **Do the first unticked session** in SESSIONS.md (a `⏸ partial` line first).
3. **Write straight to files**, one lesson at a time: lesson (13–15 steps) → its 45-question bank → run its code. Never echo lesson text into chat.
4. **Verify**: `node tools/check.mjs <ids>`, `node tools/checktests.mjs <ids>`, `node tools/verify-python.mjs <ids>`: all 0 problems.
   One quick browser check per module (Claude in Chrome, own tab, read text, not screenshots; `node tools/serve.mjs 5190`).
5. **Stop at a module boundary** when the context feels heavy: mark the line `⏸ partial: <remaining lessons>`.
6. **Finish**: `node tools/balance.mjs` for each new bank, add module ids to `READY` (or `DEEP`) in js/course.js, bump the hub card (`lessons`/`modules` of
   `id:'py'` in ../pranav-sri-vasthav-tenali-gnana.github.io/index.html counts READY lessons only; commit + push there too), commit and push with Git Bash,
   tick the line in SESSIONS.md, add new gotchas below (one line each). Report in 3–5 lines: what was built, checks passed, the next session.

## Decisions (2026-12-24)
- S01 and S02 animation coverage extends to future sessions. Run `node tools/checkflows.mjs` and check the moving example in each module, including Pause, frame navigation and Replay.
- `SYLLABUS.md` is the single source for titles, order and descriptions; `tools/gen-course.mjs` writes js/course.js and keeps `READY` and `DEEP`.
- Module and lesson ids are permanent (saved progress uses them). Displayed module numbers come from the order, so texts name modules by title.
- Progress, “next lesson”, cheatsheets and Test Yourself count only READY modules.
- Verification runs on real CPython (`tools/verify-python.mjs`, newest version of `py -0p`); the browser check with `tools/verify-tests.js` stays for Pyodide.
- Facts checked 2026-12-24: Python 3.15.0 came out in October 2026 (3.15.3 current); Pyodide 314.0.8 runs Python 3.14; Django 6.1 (August 2026), 6.2 LTS planned April 2027.
- Installed here: Python 3.11, 3.13, 3.14 and 3.15. Use `node tools/verify-python.mjs --python=3.14 list-internals` to select an interpreter.
- Never commit the hub repo’s gate.json.

## Gotchas
- On Windows the sandbox can hide installed interpreters from `py -0p`. Run the verifier with the normal user’s launcher before considering an install.
- Keep the operator `~` intact in complement examples. Check both the rendered diagram and the runnable source.
- Frame `f_locals` is a live view since 3.13 (a snapshot in 3.12): copy it with `dict()` in questions. No `/dev/null`: use `io.StringIO()`.
- Local preview: use port 5181 if the browser is already signed in there (`node tools/serve.mjs 5181`); the sign-in is remembered per port.
- Full `verify-python` of the 72 old lessons takes about 5 minutes: run it in the background.
- Pyodide 314.0.8 requires module workers. Top-level `class X[T]:` works. Keep thread and subprocess examples local.
- After sign-in, open `http://localhost:5181/?verify=m18` to check all READY banks plus the next preview.
- Python 3.14 warns about return in finally. CPython 3.15 caches more integers and can retain unused constants. Avoid version-sensitive identity and bytecode assumptions.
- Raw apostrophes inside single-quoted JS strings break files; code is a template literal (`\\n` inside Python strings, no backticks, no `${`).

---

# History (the first build, 2026-11-29 to 2026-11-30)

Static site, no build step. Engine copied from learn-sql (C:\Users\tgpra\Documents\learn-sql), localStorage prefix `dunder:`.
**COMPLETE and LIVE (2026-11-30).**
- Live: https://pranav-sri-vasthav-tenali-gnana.github.io/learn-python/ (behind the shared hub sign-in)
- Repo: https://github.com/Pranav-Sri-Vasthav-Tenali-Gnana/learn-python (public, Pages from main /)
- Hub: https://pranav-sri-vasthav-tenali-gnana.github.io/ (card id 'py', first step of the suggested path; 72 lessons / 15 modules)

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
- [x] m14 banks verified; m11 re-verified clean
- [x] generics Q25 rewritten as a classic Generic[T] class (Pyodide name-mangles its own wrapper inside a top-level `class X[T]:` -> NameError _X___EvalCodeResultException). m12 re-verified: all 14 banks clean
- [x] Visual examiner pass in Chrome (Test Yourself overview, MCQ right/wrong, predict-output, theory reveal + self-grade, coding starter fails / solution passes, Playground, Visualizer full screen, m09/m10/m14 lessons). Fixed two bugs found:
      - current visualizer frame used class `top`, clashing with the header's global `.top` (height 54px) -> frame clipped; renamed to `vtop`
      - <main> kept its scroll position across tab pages (Test Yourself opened half-way down); router now resets view.scrollTop on page change
- [x] git init, committed, public repo learn-python created, pushed, Pages enabled
- [x] Hub card added ('py', Dunder, Python in Depth, backend, 48/14, icon), PATH starts with ['py','Master the language'], text says Eight courses; pushed and verified live

## Tooling
- tools/check.mjs (lessons), tools/checktests.mjs (banks structure), tools/syntax-check.cjs <files> (pinpoints JS syntax errors; run after every bank edit)
- tools/verify-tests.js: open http://127.0.0.1:5190/tools/verify-tests.js in its OWN Chrome tab, then
  `(await import('/tools/verify-tests.js?t='+Date.now())).start(['m14'])` and poll `JSON.stringify(window.__vt)`; 20 s per-snippet timeout
- Gotchas found: raw apostrophes inside single-quoted JS strings break files; no return/break inside except*; Pyodide worker code is not a real __main__ (pickling local functions fails); never put exponential starters in tests without a fast timed check first

## Module 09 "Complete Design Patterns" (added 2026-11-30, at the user's request)
- Course is now 15 modules / 72 lessons / 3240 questions / 47 exercises. Module ids keep their files (m01..m14); the new module is id `m15` with `f: ['m15a','m15b','m15c','m15d']` and sits 9th in MODULES (display numbers come from array order). Old modules 09-14 now display as 10-15; text cross-references ("module 10", ...) were renumbered.
- Lessons: js/lessons/m15a.js (dp-intro + 5 creational), m15b.js (7 structural), m15c.js (chain, command, interpreter, iterator, mediator, memento), m15d.js (observer, state, strategy, template-method, visitor). Ids are `dp-*`. 12 steps each, same template: problem, intent, participants, classic, Pythonic, variants, consequences, pitfalls, compare, real uses, recap.
- Banks: js/tests/m15a..d.js, 45 per lesson (20 m / 12 o / 10 t / 3 c). Verified in Pyodide (verify-tests start(['m15a','m15b','m15c','m15d']) → 360 checked, 0 problems) and with local CPython.
- Exercises: js/exercises3.js (12, lv "Design Patterns"), pushed via exercises.js. All verified in Pyodide.
- Every Build-it program runs and traces in Pyodide under the 500-step cap (flyweight is noviz).
- Fixes made along the way: vizpy.ser never crashes on uninspectable values (dead weakref proxies); diagram notes keep code indentation (scene.js wrap + .bubble-t white-space:pre); sidebar scrolls the current lesson into view; decorator lesson corrected (outermost decorator runs first on write: Compression(Encryption(file)) = compress then encrypt).
- Gotchas: Pyodide has no threads or subprocesses (no ThreadPoolExecutor/subprocess in banks); Git Bash heredocs collapse "\\" so patch JS files containing "
" with the Edit tool, not python heredocs; list(obj) also calls __len__ (length hint) so do not count dunder calls with list().

## Gotcha: Pyodide + PEP 695
A top-level `class X[T]:` in snippets fails in Pyodide (name mangling of its wrapper). Use Generic[T], or define the class inside a function.

## How to resume (for future edits)
1. Local preview: `node C:\Users\tgpra\AppData\Local\Temp\...\scratchpad\multi.mjs 5202` may be gone; instead run `node tools/serve.mjs 5190` in this folder (sign in with the hub login from interview-prep/.secret.json).
2. Validate: `node tools/check.mjs`.
3. Verify code tabs in Chrome: load a page, create a Worker('/learn-python/js/pyworker.js'), post {id, code} and {id, code, kind:'trace'} per lesson (helper used before: window.__pyCheck).
4. Lesson text: single-quoted JS strings, use ’ instead of raw apostrophes; never write `''` inside them (broke m04 once). Code tabs are template literals: no backticks or ${ in Python code; "\\n" inside Python strings.
