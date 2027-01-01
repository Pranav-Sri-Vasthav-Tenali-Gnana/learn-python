# Build plan & resume notes: Dunder (Python in depth, 3.8 → 3.15)

Status 2026-12-26: S00 to S07 done, others in parallel (see SESSIONS.md). 17 parts, 66 modules, 413 lessons: 304 in `READY` (47 modules). Browser check of all question banks (`verify-tests.js`, 24 files): 1,787 questions checked, 0 problems; m26 (51), m28 (88), m27 (17, the rest is `local`) and m29 (95) passed on their own.
Animations use the learn-java engine. Work queue: `SESSIONS.md`, the next one is the first unticked line (add its modules to PLAYS and READY in js/course.js).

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
7. **End every report with the prompt for the next session**, in its own code block, ready to paste into a new chat. It is always the same, because SESSIONS.md knows what is next:
   `Python course: read BUILD_PLAN.md and do the next unticked session in SESSIONS.md.`

## Decisions (2026-12-24)
- 2026-12-25: rolled back the ChatGPT commits of 24 December (all kept on the local branch backup/chatgpt-2026-12-24). Kept: `list-internals`, `slicing`, the banks of m17 and m19,
  the 3.14 fixes in older banks. Dropped: its animations and 16 lesson texts made from a template. Animations now use the learn-java engine (js/play.js, js/plays).
- `SYLLABUS.md` is the single source for titles, order and descriptions; `tools/gen-course.mjs` writes js/course.js and keeps `READY` and `DEEP`.
- Module and lesson ids are permanent (saved progress uses them). Displayed module numbers come from the order, so texts name modules by title.
- Progress, “next lesson”, cheatsheets and Test Yourself count only READY modules.
- Verification runs on real CPython (`tools/verify-python.mjs`, newest version of `py -0p`); the browser check with `tools/verify-tests.js` stays for Pyodide.
- Facts checked 2026-12-24: Python 3.15.0 came out in October 2026 (3.15.3 current); Pyodide 314.0.8 runs Python 3.14; Django 6.1 (August 2026), 6.2 LTS planned April 2027.
- Installed here: Python 3.11, 3.13, 3.14 and 3.15. `node tools/verify-python.mjs --python=3.14 <ids>` picks one.
- Never commit the hub repo’s gate.json.

## Gotchas
- Box icons in a lesson must exist in `ICONS` of `js/scene.js`; an unknown name (`coins`, `terminal`, `question`) is reported by no check.
- Scenes: the text of a `r.tag` is changed with `r.set(id, { t: 'new' })`. `{ v: 'new' }` only works for cells; on a tag it does nothing, no check reports it, and the old text stays (found in m39 and m63 by looking at the contact sheet). `r.set(box, { s: 'bad' })` fills the whole box red.
- Programs shown with their output must not print exact `zlib` sizes (the browser compresses a few per cent differently), and times to compare need a margin of about 0.1 s: Windows timers have 15 ms steps, Pyodide is slower.
- Browser only: Pyodide prints “never awaited” warnings into the output, and its `time.sleep` lets the event loop go on. Close unused coroutines, and block with a calculation in `=o` questions. (S09)
- `add_all` with generated ids on SQLite sends one INSERT per row; `orm_insert_sentinel()` brings the large statements back. PostgreSQL does it by itself. (S09)
- Scenes: the bend of `r.edge` is a fraction (.12), not pixels. (S09)
- Bank `=o` answers are one line: `\n` in an option is not turned into a line break. Print with `end=" "` instead. (S09)
- Async SQLAlchemy without a driver: a small stand-in module `aiosqlite` around `sqlite3` lets the real `AsyncSession` run, see `async_shop.py` in the lesson Async SQLAlchemy. (S09)
- Frame `f_locals` is a live view since 3.13 (a snapshot in 3.12): copy it with `dict()` in questions. No `/dev/null`: use `io.StringIO()`.
- Local preview: use port 5181 if the browser is already signed in there (`node tools/serve.mjs 5181`); the sign-in is remembered per port.
- Full `verify-python` of the 72 old lessons takes about 5 minutes: run it in the background.
- Pyodide has no threads or subprocesses; Pyodide 314 needs a module worker (js/pyworker.js).
- Raw apostrophes inside single-quoted JS strings break files; code is a template literal (`\\n` inside Python strings, no backticks, no `${`).

## Gotchas from S26 (m64)
- In anaconda3 as well: openpyxl 3.1, xlsxwriter, pypdf 6, PyMuPDF, filelock, platformdirs, typer 0.9, rich 13, PyQt5. Not installed, so their code is only shown (`norun`): reportlab, WeasyPrint, APScheduler, Paramiko, Fabric, Ansible, Textual, PySide6, PyInstaller.
- `one.sh` skips `lib:` questions: run `node tools/verify-python.mjs --lib=<anaconda python> <lesson>` too. `drafts/bin/l64.sh` does both side by side.
- A lesson program with `zoneinfo` needs `PYTHONTZPATH` (anaconda3/share/zoneinfo) when `author.mjs` runs it; `verify-python.mjs` sets it by itself.
- tkinter programs run in the checks with `root.withdraw()`, `button.invoke()` and `root.update()`, a clock of their own and no `mainloop()`; mark them `local: opens a window`.
- `r.set(id, { v: longer text })` keeps the old width and shrinks the text until nobody can read it: give `w` as well. Notes of `seq` near the edge have to be short.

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

## Who writes (since 2026-12-25)
- Claude writes everything: lesson text, question banks and scenes. ChatGPT no longer takes part (it wrote text and questions for S02 and most of S03, always reviewed by Claude).
- Rules for the text: `STYLE.md`, and short plain sentences, two paragraphs of 55–110 words per step, one running example per lesson, `m` boxes with the first example of the step.
- Work order per lesson: 13 steps → programs run with `py -3.14` → bank → verify-python on 3.14 and 3.15 → scenes → checkplays → contact sheet in Chrome.
- `tools/author.mjs` turns plain text files into lessons, banks and scenes (format in its first comment); keep the sources in `drafts/src/` (not committed) and run it again after every change:
  `lesson m16 drafts/src/<id>.txt`, `bank m16 drafts/src/bank-<id>.txt`, `scenes m16 drafts/src/scenes-<id>.js <id> name1,…,name13`. The lessons of m17–m20 were made before it: edit those files by hand.
  A program the browser cannot run gets `local: why` (`#CODE name.py local: subprocess`, after `=o`, at the end of a `=c` title). Every option of an `=o` question is ONE line: print with `end=" "` instead of several lines.
- `bash drafts/bin/build.sh <module> <lesson> <13 scene names>` puts bank and scenes into the module and runs all Node and CPython checks at once (local helper, not committed).
- Scene names must be unique in the whole module file. `r.del(id)` removes a picture (there is no `r.hide`); a tag is always one line.
- The browser runs Python 3.14.2, older than the installed 3.14: the text of some errors differs. Run the lesson programs there too (`code` and `codes`), not only the questions. “Did you mean …” comes from `traceback.format_exception_only`, not from `str(e)`.
- Check facts about versions at the source first (devguide.python.org/versions, What’s New, PEPs, project pages). They change: PyPy follows 3.12, GraalPy 3.13; `optparse` is no longer soft deprecated, `re.match` is since 3.15.
- CPython shares small ints up to 256 until 3.14 and up to 1024 in 3.15: tests of “not the same object” need numbers above 1024.
- Two programs of one lesson share the interpreter in the playground: each must clean up global state (loggers, locale, warnings filters).
- Browser checks: keep the tab in front. Chrome slows hidden tabs, and then asyncio timing questions fail by accident (m10 Q22, Q43, Q45 of `asyncio-internals`, Q45 of `exception-groups`); run those again alone.
- `js/pyworker.js` flushes after each run, so text without a final newline appears (before, it slipped into the next run).
- Run the checks in parallel in one command (`( … )& ( … )& wait`).
- Local helpers, not committed: `bash drafts/bin/one.sh <module> <lesson>` (lesson, bank, scenes and all checks), `bash drafts/bin/again.sh "<lessons>" 3` (repeats the programs under load).
- Thread questions can depend on luck: run `again.sh` before a module is READY. A starter must fail every time, so force the gap with a `Barrier`, never with a short `sleep` or a hope for a switch.
- CPython 3.10+ switches threads only at function starts, loop jumps and calls: `n += 1` never loses updates in a test, `n += f()` does. The free-threaded build is not installed here, so give no measured numbers for it.
- Pyodide’s event loop is not asyncio’s own: `time.sleep` does not make it late, and it prints unhandled task errors itself. Questions about slow callbacks or the exception handler are `local`.
- asyncio timing: keep at least 0.2 s between two moments a program compares, or it fails under load.
- Third-party code (AnyIO): `lib: anyio` in the header. `author.mjs` runs it with the Python in the env variable `LIBPY`; `verify-python.mjs --lib=<python.exe> <ids>` checks it (anaconda3 has AnyIO 4.7), without `--lib` it is skipped. `#CODE name norun` shows code that is never run (Trio, uvloop are not installed).
- Long files (lesson, bank, scenes) go through the Write tool: the shell on Windows refuses very long commands.
- Programs with processes or interpreters: everything that starts them under `if __name__ == "__main__":`, also in tests. `tools/pyrun_one.py` writes such programs to a real file, so that children can import them. Mark them `local`.
- Do not run several `verify-python` of process lessons at the same time (each starts six programs with children): they time out by overload and leave orphans. One lesson after the other, `again.sh` only for lessons without processes.
- Pyodide has no `multiprocessing.shared_memory` and no `concurrent.interpreters`: `local`, even for one-liners.
- Subinterpreters: an object whose class stands in the main file cannot be returned (`<fake __main__>`); inner functions cannot be sent. `interp.call` raises ExecutionFailed, the pool the original type.
- Garbage collector (for m29): 3.14.0 to 3.14.4 had the incremental one, 3.14.5 and later and 3.15 have the generational one of 3.13 again. JIT in 3.15: 7–8 % on x86-64 Linux, off by default (`sys._jit`).
- Very deep nesting in tests: a list nested 50,000 deep made a later `gc.collect()` hang in Pyodide in 9 of 20 runs (5,000: 0 of 20). Stay at 5,000, that is still above the recursion limit.
- `verify-tests.js` that stops counting means a hang: the 20 s limit reports it, but a background tab can take much longer. Rerun it in its own page (`/tools/verify-tests.js`). A hang can come from an earlier snippet, because all share one worker.
- Object sizes, arenas and thresholds are those of 64-bit CPython; Pyodide is 32-bit and its 3.14.2 has the incremental collector: `local`.
- `sys.set_lazy_imports` in 3.15.3 accepts only `normal` and `all`; `none` is a ValueError.
- `py -X help` opens a REPL and hangs a script: use `--help-xoptions` and `</dev/null`.
- Programs that walk up the callers must stop at `<module>`, or they print the frames of the verifier.
- Browser preview: the sign-in is remembered at `http://localhost:5181` (not at 127.0.0.1:5181).
- `warnings.simplefilter("error")` in a question must stand inside `warnings.catch_warnings()`: all questions share one browser worker, and a later one fails.
- Pickling a class of a question fails in the browser: show the effect with `E(*e.args)` instead. A program that causes a SyntaxWarning prints it there.

## Gotchas from S07 (m32, m33)
- Author format: no “ | ” inside `M:` parts or step titles; no literal `\n` in `N:`; an `=o` option is one line, so do not combine print with an uncaught error. `H: course:lesson | course:lesson` makes hub links.
- Always run node and python tools with `</dev/null` (or a heredoc); a tool waiting for stdin hangs until the timeout.
- After the question check, run the lesson programs in the browser too: `(await import('/tools/verify-tests.js')).codes(['m33'])`, result in `window.__vc`.
- Since Python 3.12 `sum()` of floats is compensated; for a question about rounding errors use a loop with `+=`.
- pytest inside a program: `["-s", "-p", "no:terminal", "-p", "no:cacheprovider"]` and a small plugin that prints the reports, so the output is the same everywhere.
- Several sessions in one checkout: rules in drafts/PARALLEL.md; `drafts/bin/one.sh` allows three builds at a time. Commit only your own paths by name.

## Gotchas from S12 (m41, m45)
- A helper called with wrong arguments can leave a scene with no beats, and neither checkplays nor walkplays reports it. Check that every scene in js/plays has at least two frames.
- `r.edge(a, b, kind, label, bend)`: bend counts in units of about 35 px (1 or 2, not 30). `r.go` has no bend.
- Build the lessons of one module one after another: two `one.sh` for the same module write the same three files.
- Programs about waiting: decide by order (`Event`, `task.done()`), not by the clock; under load `sleep` limits fail. `again.sh` finds them.
- `wsgiref.validate` only warns about a short status; wake and join an accept loop before closing its socket.
- The Werkzeug test client sends `Secure` cookies over plain HTTP too, so it proves nothing about `Secure`.
- `argon2-cffi` 21.3 is in anaconda3 as well (`lib: argon2-cffi`).

## Gotchas from S14 (m61, m65)
- Table cells (`T:`) split at " | " like `M:` does: write the operator inside words or as `Optional[X]`, never `a | b` with blanks. Three columns are fine if the head row has three.
- Helper functions shared by the lessons of a module (`K`, `col`) are `function` declarations in the scenes file of the first lesson only; a second declaration breaks the module file.
- `bars`, `lanes`, `queue` and `map` are recorders with methods (`B.put(i)`, `L.put(lane, from, to, text, state)`, `Q.offer(v)`, `Q.poll()`), not finished scenes; look at js/plays/lib.js and rec.js before the first use.
- Predict-the-output tables: write puzzles as `P: code ~~ why` and let a generator run them on two Pythons (drafts/bin/puzzles.py); no output is typed by hand. ⏎ marks a new line, no-break spaces keep the indentation.
- A Bash command longer than about 30,000 characters is refused on Windows: write long files with the Write tool.
- The message for an unhashable member of a set or key changed in 3.14: print the exception type, not the text.
- Lesson programs share one Python worker in the browser: a program that writes and imports its own package must first delete that name from `sys.modules`; write files with `newline="\n"` when sizes or hashes are printed (Windows writes `\r\n`, Pyodide does not).
- Programs with threads, sockets or time must print the same every time: wait for an event of your own (not for any message), and keep rates well below the limit you show; one.sh runs each twice (3.14 and 3.15) and finds the rest. `r.code` in a scene takes one string with `\n`, `M:` exactly 3 parts, RECAP paragraph 1 at least 60 words.

## Gotchas from S08 (m35, m37)
- `r.map(id, label, x, y, w)`: w is a plain number, and `.set(key, value)` takes one pair (chain it). `{ w: 150 }` or an object draws no box, and checkplays does NOT notice it: only walkplays in Chrome does (“text too wide”).
- Helpers use ids of their own: `pairs` a0…/b0…, `choose` q0…/a0…, `rows` h0…/r0_0…, `r.arr('p')` pi0…. Do not use them again in the same scene; `node drafts/bin/dup-ids.mjs <module>` lists such cases. Only one `r.code` per scene.
- Pyodide is a 32-bit build: sizes and capacities differ from a PC. Take the pointer size from `struct.calcsize("P")`.
- Rate limiters and schedules: check the start times that were handed out, not the measured clock; `again.sh` found the difference.
- `drafts/bin/ready.sh <module> "<message>"` does READY, hub card and both pushes.

## Gotchas from S13 (m47, m46)
- Celery, RQ, Dramatiq, arq, pika, aio-pika, confluent-kafka, aiokafka, temporalio, import-linter and stamina are not installed: their real code is `norun`, and beside it stands a small standard-library version that runs (broker, log, replay engine, breaker, outbox with sqlite3).
- `obj(r, id, …)` is ONE frame: change a row with `r.set(id, { rows: [...] })`; `id0`, `id1` do not exist. Never call `obj` twice with the same id.
- The caption tag of `r.arr` belongs about 50 px BELOW the row: above it the index numbers are in the way.
- `N:` is one line, a `\n` in it is shown as text.
- import-linter 2.18: the option is `ignored_imports` (`ignore_imports` is deprecated); contract types layers, forbidden, protected, independence.
- “UNKNOWN: unknown error, open …” from node on Windows is a short lock by another program: run the same command again.

## Gotchas from S16 (m36, m24)
- The browser’s stack is small, and an overflow in C code hangs the worker instead of raising RecursionError: deep recursion through `@cache`, `json.loads("[" * 10_000)` (3,000 is fine), freeing a trie 6,000 levels deep. A recursion in plain Python stops cleanly. Mark such a demo `local` and keep it out of tests.
- `choose(r, [[question, answer, caption], …])`: the third value is the caption, not a state.
- One id in a scene for two things: checkplays reports a cell and a tag with the same id, but not two cells. The second one silently moves the first (a node of `net` called `g` and a cell `g`): look at the contact sheet.
- Red dots at odd places in a contact sheet are no mistake: the moving dots of `bad` edges use path ids that repeat between scenes.
- An `=o` option is one line: print everything with one `print`. `str()` of a whole number with more than 4,300 digits is a ValueError.
- Quick recheck of one bank in the browser: a worker of your own with only the coding tasks of the lesson, instead of `start([module])`.

## Gotchas from S20 (m62)
- Count the steps before running `one.sh`: `grep -c "^#STEP"` must give 13 to 15, and as many scenes.
- `obj` boxes grow downwards: leave 120 px below a cell above them.
- `vars(cls)` contains `__firstlineno__`, an int, since Python 3.13: skip names with `_` when filtering by type.
- An empty option (`- ` alone) in a bank makes checktests crash with “bad question”.
- `dict.values()` cannot be indexed: pass `list(...)` to helpers that use `weights[i]`.
- Chrome puts background tabs to sleep (“zero size”): run verify-tests in the front tab.
- A rejected push may only be another session pushing at the same moment: `git fetch`, look, push again.

## Gotchas from S16, second part (m24)
- `belt` is not in the import line that `author.mjs` writes into js/plays: add it to the module file by hand, or use `cell`. To colour a belt cell later use `r.set(id, { s })`, not `B.put(i)` (dup-ids counts it as a second cell).
- The sign ⏎ is drawn badly in scenes; ↵ is fine.
- anaconda3 also has PyYAML, tomlkit, ruamel.yaml, lxml, defusedxml, openpyxl, msgpack (without its C part, so very slow: no speed claims from it) and protobuf 5.29 (no `protoc` needed: build the classes from a `FileDescriptorProto`). Not there: msgspec, orjson, tomli-w. `one.sh` skips the `lib:` programs in the check: run `verify-python.mjs --lib=…` once more.
- `ET.register_namespace` applies to the whole process: use a different URN for the “before” picture, or a second run in the playground prints something else. `ET.ParseError` is a SyntaxError, not a ValueError.
- `tomllib` reads TOML 1.1 only since 3.15: questions about multi-line inline tables or times without seconds differ between 3.14 and 3.15.
- A lesson page is `#/<lesson id>/<step>`; `#/lesson/<id>` silently shows the start page.

## Gotchas from S20 (m48)
- grpcio, strawberry, websockets, fastapi and standardwebhooks are not installed: real code as `norun`, beside it a small standard-library version (mini RPC, mini executor with DataLoader, frames, hub, SSE, signatures, inbox). The SDK client runs with `lib: httpx 0.28`.
- Pyodide allows `asyncio.run()` inside a running loop: a question about its RuntimeError is `local`.
- The browser clock is coarse: `deadline - now` can equal the full time plus a float rounding error. Compare with a small margin (`< 0.301`, not `<= 0.3`).
- Several blanks in a scene text collapse to one in the SVG: separate with “ · ”.
- `M:` and `norun` texts with `str | None`: write `Optional[str]`, see S14.

## Gotchas from S10 (m43a)
- Django in one file: an `AppConfig` named `Box` with `path = "."` in `INSTALLED_APPS`, sqlite in memory, `django.setup()`, then the models. A model with only an `app_label` and no installed app breaks `on_delete`. Tables: `schema_editor().create_model` in a loop without proxies; `migrate --run-syncdb` makes none for this app.
- With users or the admin: contenttypes, auth (sessions, messages, admin) in `INSTALLED_APPS`, then `migrate`. `create_permissions` does nothing until `app_config.models_module` is set. `ROOT_URLCONF=__name__` needs `urlpatterns` before the first request or login redirect. `response.context` is `None` without the test runner: read the HTML.
- `MigrationAutodetector` changes the states it is given: hand it `.clone()`. A `ModelState` needs `indexes` and `constraints` in its options.
- Fetch modes of 6.1 do not cover `show.bookings.all()`; `DB_CASCADE` and `CASCADE` do not mix (fields.E323); `select_related()` without names and `list_select_related = True` are deprecated in 6.1; admin actions have `location=`.
- `seq` in js/plays/lib.js takes column **numbers**, and the caption stands before the state: `[0, 1, 'label', 'caption', 'bad']`. With names checkplays finds nothing, only walkplays does.
- A class body `reverse(self, name, **kwargs)` clashes with a key called `name`: write `name, /`.
- In a session that was started in a worktree the Write tool refuses files of the main checkout: write the texts under the worktree and copy them. Helpers in drafts/bin: `t43.sh` (run the lesson), `l43.sh` (build and check), `s43.sh` (commit and push), `x43.py` (`@PRE@`, `@PREAUTH@`, `@TAB@` for the Django lines). m43b can use them, after the paths in `l43.sh` and `t43.sh` are changed.

## Gotchas from S19 (m42, m40)
- `drafts/bin/l19.sh <module> <lesson>`: author, then all checks in parallel (3.14, 3.15, the library Python, dup-ids), about 10 s. Count 13 `#STEP` and 13 `= play` first.
- Flask in one file with `app.test_client()` runs without a server. After the first request no route can be added. Under an open app context Flask 3.1 shares `g` between requests. `flask[async]` (asgiref) is not installed: async views only as `norun`.
- A custom Werkzeug converter ties with `<slug>`: give it `weight = 50`. `.html.j2` is not autoescaped. Flask writes dates in JSON as HTTP dates. `from_prefixed_env` reads JSON: a key made of digits becomes an int.
- `scrypt:2:8:1` fails in OpenSSL (memory limit), `scrypt:1024:8:1` is a quick hash for demos.
- The real `redis` client works against a tiny RESP server in `socketserver` (25 lines, see `redis-python`), so no fake library is needed.
- Tests with threads: let them meet by a counter or a `Barrier`, never by short sleeps, or they fail when the checks run in parallel.

## Gotchas from S23 (m55, m56)
- Library lessons: only programs without `lib:` run in the browser and in one.sh. Run the rest with `node tools/verify-python.mjs --lib=<anaconda python.exe> <id>` (numpy 2.1.3, pandas 2.2.3); keep one program and one coding task per lesson in plain Python.
- From a worktree the Write tool may not touch the main checkout, and a very long Bash heredoc is refused on Windows: write the sources in the worktree's `drafts/src` and copy the three own files over.
- author.mjs does not import `dot`, `belt`, `chain` into a new `js/plays/<module>.js`: add them by hand. `pairs` uses the ids a0/b0, `results` needs code as its second argument, `pipe(r, prefix, names, y).run(captions)`; arrays have `.put(i, value, state)`, not `.set`.
- `M:` needs exactly three parts, so no ` | ` inside a part. Count the `#STEP` lines before building: 13 are needed.
- A `bend` on an edge between cells of the same row can leave the canvas, and checkplays does not notice: look at the contact sheet.
- `=o` answers: numpy scalars in a list print as `np.int64(9)`; use `.tolist()` or `int()`.
- pandas 3 (Copy-on-Write, `str` dtype, microseconds) is not installed: the texts say which behaviour is from the documentation and which from pandas 2.2 with `mode.copy_on_write`.

## Gotchas from S18 (m30, m31)
- `drafts/bin/ws.sh <module> <lesson> "<message>"`: copy from the worktree, build, all checks, and save.sh ONLY if every check says 0 problems. Never `… | grep problem && save.sh`: grep succeeds on "1 problems" too, and a flaky lesson was pushed that way.
- `w18.sh` gives norun blocks named .c, .rs, .pyx, .toml, .sh the right title. In a Bash command always `</dev/null` and `timeout`, never `python -` (it waits for stdin).
- A new `js/plays/<module>.js` also lacks `tour` and `flow` in its import line. `choose` needs an intro and an outro, `obj` needs rows `[[name, value]]`, `r.code` one string with `\n`.
- No compiler here: real reference counts through `ctypes.pythonapi` (c_void_p), and mypyc writes its C code without one (`mypycify` in a temp folder). C, Cython and Rust sources are only shown (`norun`).
- Pyodide: `time.process_time()` also counts waiting (mark `local`), and `asyncio.all_tasks()` contains the runner's own task (filter by task name). `sum(map(len, x))` is not faster than a loop there; `sum(numbers)` is.
- Programs with a sampling thread or a time limit: phases of at least 0.5 s and wide limits, or they fail when checks run in parallel. again.sh with six process-heavy lessons at once gives timeouts: two lessons at a time.
- A scratch file named like a standard module (`re.py`) breaks every Python started in that folder.
- `functools.cache` treats 1 and 1.0 as different keys for a single argument. Fake clocks: 0.3 - 0.1 < 0.2, so choose the numbers with care.
- 3.15: `lazy import` only at module level, `sys.set_lazy_imports` takes `normal` or `all`, `profile` warns (removed in 3.17), `python -m profiling.sampling` works on Windows. The incremental GC of 3.14.0 was taken back in 3.14.5 (see NEWS.txt).
- Not installed: pyperf, py-spy, memray, objgraph, line_profiler, pyinstrument, scalene, Cython, pybind11.

## Gotchas from S21 (m49, m50, m51)
- Helper signatures: `cell`, `box`, `r.out` are centre-based; `r.arr(p, vals, x, y, {w, gap})`; `box(r, id, x, y, w, h, COLOR, 'title', state)`, cells inside with `inn`. Only one `r.code` per scene (the second is a double id), and change an existing cell with `r.set`, not by a second `inn`/`cell`. A wrong `r.arr` call is found only by walkplays in the browser.
- Sentry offline: a `Transport` subclass that collects the envelopes, no DSN of a real project. prometheus-client in multiprocess mode needs its own processes (`subprocess`): mark it `local`.
- On Windows `TextIOWrapper` and text files turn `\n` into `\r\n`: `newline=""` when bytes are counted.
- Mutation testing: check that the mutant shown is not equivalent (`> 30` and `>= 30` gave the same price). Several mypy runs in one program time out: two at most.
- YAML 1.1 (PyYAML): the key `on:` of a workflow is read as `True`.
- Hub links that exist for this area: java:deployment-strategies, java:terraform, java:ci-pipelines, java:probes-scaling, docker:multi-stage, docker:ci-cd-docker, docker:zero-downtime-docker, rest:deployments, sys:observability.
- Facts of December 2026: CDK for Terraform was archived in December 2025; setup-uv has no moving major tag (pin `v8.0.0` or a SHA); Ingress NGINX was retired in March 2026.
- Only shown, never run (`norun`): Dockerfiles, Kubernetes manifests, workflows, Argo Rollouts, Alembic, Pulumi, CDK, HCL, structlog, OpenTelemetry SDK.

## Gotchas from S11 (m43b, m44)
- Browser Python (Pyodide 3.14.2) has no `hashlib.pbkdf2_hmac` and cannot start threads: programs without `lib:` use `hmac`/`sha256` by hand and generators or asyncio. For text annotations, tests must put the class into `sys.modules[C.__module__]`, not into `globals()`. Run verify-tests start/codes after the first lessons of a module (30 s), not only at the end.
- Scenes: colours are GREEN VIO RED AMB GREY; never give a `box()` a state with `r.set` (solid area), change its title `X_t` or put a cell in it; `r.cut(a, b)` removes an edge; `stairs(r, [texts], [captions], [states], {w})`; `bars` returns `{put, set}`.
- Bank code must not contain `${`. Programs that measure time print comparisons with wide margins, never the number.
- venv-web: Django 6.1.4, DRF 3.18, FastAPI 0.168, Pydantic 2.14. Not installed: Celery, channels, psycopg, python-multipart, pydantic-settings, Litestar, Robyn (`norun` + a small version of our own).
- DRF 3.18: errors of `many=True` are a dict by position. Django: a user model in a one-file program needs `AppConfig.import_models`.
- FastAPI 0.168: `Depends` has `scope="function" | "request" | "lifespan"` and `max_concurrency`; `app.openapi()` is built again when routes were added; a handler added after the first request has no effect; JSON sent as `text/plain` gives 422; the starlette TestClient warns about httpx.
- Pydantic 2.14: `model_construct` is slower than `validate_json`; computed fields come along with `exclude_unset`; instances of the response model are not checked again.

## Gotchas from S24 (m57, m58)
- `verify-python --lib` with pandas, matplotlib, plotly or streamlit: at most two lessons at a time. Four at once overload the computer, and the 20 s limit reports `timeout`.
- The contact sheet (`tools/sheet.js`) needs the app page `http://localhost:5181/`; on a page under tools/ the CSS is missing.
- In a session that was started in a worktree the Write tool refuses the main checkout: write the sources to the worktree's `drafts/src`, and let a script copy them to the main `drafts/src` before building.
- A new `js/plays/<module>.js` imports only some helpers: add `tour, flow, dot, belt, chain` to its import line (`tour is not defined`). The colour is `GREEN`, not `GRN`; `rows(r, heads, data, intro, caps)` takes the data as rows.
- Explanations in a bank need more than 15 characters. An `=o` answer over two lines is compared only by its first line: print on one line.
- Testable without a window: Streamlit by `AppTest`, Plotly by `to_dict()`, Matplotlib with Agg.
- Not installed, shown as `norun` beside a small version of our own: polars, dash, airflow, dagster, prefect, dbt, pyspark, pandera, pyiceberg, deltalake.
- `hash()` of a text differs in each process: a shuffle in a lesson uses `zlib.crc32`.
- Dated facts to look at again: Airflow 3 (a cron string is a moment, `CronDataIntervalTimetable` for intervals; DagBag in `airflow.dag_processing.dagbag`), Spark 4.2 (Arrow for Python UDFs by default), Prefect's purchase of Dagster Labs (announced July 2026, closing not confirmed), dbt Core 2.0 (alpha).

## Gotchas from S22 (m52, m53, m54)
- AWS without a network: botocore's `Stubber`, or a handler on `before-send` that returns an `AWSResponse`; always obviously made-up keys and a fixed region. boto3, moto, SAM and LocalStack only as `norun`.
- Dated facts to look at again: LocalStack needs an auth token since March 2026; moto 5 has only `mock_aws`; ML-KEM and ML-DSA are in `cryptography` since 2026 (the installed 44.0.1 does not have them); Semgrep CE follows a path only within one function; the garbage collector of 3.14.0-3.14.4 differs from 3.14.5+.
- Helper APIs that are easy to mix up: `bars(...).put(i)`, `r.arr(...)` returns the object with `.mark` and `.put`, `r.code(x, y, w, text)`. `pairs` uses the ids a0.., b0..: give a bar or belt in the same scene another prefix. A second `.put(i)` on a `belt` counts as a double id: use `r.set`. A chain of 6 needs a width of at most 130.
- The check scripts take "Error:" in the output of a program for a failure: print the name without the colon. No `__file__` in programs, the verifier runs them under another name.
- Never print the size of compressed data: zlib differs between the computer and Pyodide. Never time anything in a bank; under load count (how many are waiting) instead of measuring.
- Programs that start processes: short limit only for the endless one, a generous one for the rest, and side by side in a small thread pool. On Windows `TemporaryDirectory(ignore_cleanup_errors=True)`, for a killed child may still hold its folder.
- `again.sh` with 5 lessons starts 10 verifiers at once and reports `timeout` for harmless programs: at most 3 lessons at a time, and not beside the browser check.

## Gotchas from S25 (m59, m60)
- scikit-learn programs hit the verifier's time limit when several run at once (each starts one thread per core): set `OMP_NUM_THREADS`, and repeat a `lib` timeout alone before looking for a mistake.
- `bars(r, prefix, rows)`: a row is `[label, height in px, value text, state]`, and `put(i)` shows ONE bar. No checker notices missing bars, only the contact sheet does.
- `r.code` line markers are 0-based; `r.grid` takes a list of rows; count the 13 `#STEP`s before building.
- The browser's Python cannot start processes: mark the program `local`, and in a bank use `contextlib.redirect_stdout` / `redirect_stderr` with `io.StringIO`. one.sh does not see this, only `verify-tests.js` does.
- No `=o` question may count how many short sleeps fit into a time limit: under load it is often fewer. Print only whether at least one happened.
- No LLM, key or network was used in m60: the real SDK code (`*_real.py`) is `norun` and was never run; beside each one is a small version with a fake client that runs.
- Dated facts to look at again in m60: model names and prices (the factor for cache reads differs per model), MCP specification 2026-07-28 and Python SDK 2 (`MCPServer`, formerly `FastMCP`), LangGraph and Pydantic AI versions, pgvector's iterative scan.

## Gotchas from S27 (m01-m04, deepening)
- `drafts/bin/s27.sh <module> <lesson> "<message>"` builds from the worktree sources, runs every check and commits only when clean. In a lesson text `@1 Name` / `@2 Name` takes over an old paragraph, ` ++ ` appends, ` ~~ a => b` replaces. Exported paragraphs are mostly under 55 words: append a sentence or two.
- `balance.mjs` does not read an authored bank: `rq.mjs` does. Exported `=o` questions that print several lines are compared only by the first: `olines.mjs <ids>` lists them.
- Top-level `await` in a lesson program must stand at the start of a line (`await main()`), or the local run fails.
- `r.hot` lasts one beat, `r.set(id, { s })` stays. A large bend of `r.edge` leaves the canvas: use a cell in between. `results(...)` needs code as its source, it is no table.
- Never `python -` with a heredoc in Git Bash here, it hangs: write a file and run `py -3.14 file </dev/null`.
- Facts new in 3.15 used here: `threading.serialize_iterator`, `synchronized_iterator`, `concurrent_tee`, `[*x for x in xs]`, `ContextDecorator` on coroutine and generator functions. The browser has 3.14: programs print comparisons, never the version-dependent value.

## Gotchas from S28 (m05-m08, deepening)
- The Write tool is blocked for the main checkout: write into the worktree's `drafts/src` and copy over. One shell command takes about 30,000 characters at most: put a whole lesson (text, bank edits, scenes) into one file with the Write tool and split it by a small script.
- Edit a bank question by a line that occurs in exactly one question; explanations under 20 characters count as missing. Old `=o` questions that print several lines need `end=" "` or one printed list.
- Two sessions commit at the same moment: the second finds the git lock. Retry, then verify with `git diff --quiet HEAD -- <files>`, and only then report "saved".
- Scene helpers: `box` takes the centre; `r.stack` takes the base line and grows upwards, its last two numbers are the size of ONE cell; only one `r.code` per scene; `choose` has no y; there is no `r.hide` (set the state to `dim`); two things of a `lanes` row must not overlap in time.
- Version facts used: zero-argument `super()` in a dataclass with `slots=True` fails up to 3.13 and works in 3.14; the check for abstract methods sits in `object.__new__`, so children of `dict` or `Exception` are not checked; `NotImplemented` in a bool context is a TypeError since 3.14.
- m08 is the overview, m15 treats each pattern by itself: what is deepened there should not repeat m08's examples (museum tickets, photo archive, greenhouse, bicycle workshop, library of things).

## Gotchas from S29a (m15a, m15b, deepening)
- Bank blocks have fixed places: 1–20 `=m`, 21–32 `=o`, 33–42 `=t`, 43–45 `=c`. `drafts/bin/bankfix.py` replaces blocks by number from a file `fix-<id>.txt` (`@N`, then the whole new block), so the rest of an old bank stays as it is.
- `balance.mjs` does not move options that the author placed in "m" entries: `drafts/bin/spread.py` spreads the right answers.
- `verify-tests.start` and `.codes` want file names for a split module (`['m15a']`, not `['m15']`); `walkplays` wants the module (`['m15']`).
- Contact sheets: one lesson per browser batch, wait 2 s before the screenshot. A screen shows 12 stills: look at the last steps as well (`sheet(mod, id, 12, 4, 1)`).
- "cannot lock ref" on push is a race with another session's push: fetch, look at origin/main, push again.
- Scenes: `net` makes plain cells with the ids it is given, so they must not exist yet; an `obj` grows downwards and its title needs room above y; never give a `box` a state with `r.set`.
- Version facts used: CPython 3.15 keeps small integers once up to 1024 (256 before; seen by running both, an implementation detail); `lazy import` (3.15) only at the top level, a missing module fails at the first use; `frozendict` is built in since 3.15; `cached_property` has no lock since 3.12.
- m15 structural patterns share one story (a notification system, each recap asks the next pattern's question): keep it when a lesson is changed.

## Gotchas from S29b (m15c, m15d, deepening)
- `#META` box icons: only the keys of ICONS and ALIAS in js/scene.js. An unknown one (`edit`, `star`, `trend`, `zap`) draws nothing, and no check reports it.
- A tag or box title with the state `acc` is almost black on black; use `acc2`, `hot`, `good`, `bad` or `dim`. Only the contact sheet shows it.
- `pipe(r, prefix, names, y)` needs the prefix; `rows` and `choose` want intro, captions and outro; the kinds of `seq` are `''`, `good`, `hot`, `bad`.
- An `=o` question must print ONE line: with two prints the verifier compares against a newline and reports it.
- checkplays always looks at the whole module: in a shared module the messages may come from a lesson that the other session is building at this moment. Read the lesson names before repairing anything.
- Two sessions commit in the same checkout: after a commit `git log -1` may show the other one’s. Look for your own message, and compare with origin/main.
- A spy on `__getattribute__` notes the order of looking up, not of calling: in `a(b(x))` `a` is looked up first. Write one call per line in such programs.
- m15 behavioural patterns are a chain of stories (expenses, editor, shop rule, playlist, film evening, game, Amara’s bakery): each recap asks the question of the next pattern. Keep it when a lesson is changed.

## Gotchas from S30 (m09-m14, deepening)
- Tools: `drafts/bin/x30.py` (a lesson or bank written as a patch on the export: `@old <step> <1|2>`, `++` appends, `@code`, `@quiz`, `@table`; bank `%patch` with `@@ n`, `@@ n x`, `@@ -`), `g30.sh <module> <lesson> "<message>"` builds, checks with both Pythons and the `lib:` Python, and commits only when everything is clean.
- `pipe` is `pipe(r, p, names, y, opts)`. Called with a list of pairs it draws into the top left corner and no checker notices. Write `flow(r, [[title, note]], [captions])` and run `drafts/bin/flow30.py <scenes file>`.
- The bend of `r.edge` is a multiple, not pixels: 0.3 for a pair of arrows, 1.6 to go round one cell. 18 or -40 leaves the canvas, and `walkplays` does not notice. The sheet shows only the last still: `grep -oE "r\.edge\([^()]*, -?[0-9.]+\)" js/plays/<module>.js` finds the rest.
- In `M:` the three parts are split at " | ": no `int | None` in there. `T:` rows have exactly two cells.
- `=o` questions that print several lines: the options of the export have blanks instead of line breaks; `nl30.mjs` repairs them, but in a new question better print one line.
- Differs between 3.14 and 3.15: small ints kept once up to 256 / 1024 (`257 is 257` is no example any more), the repr of a `type` alias with arguments (`Pair[int]` / `__main__.Pair[int]`). Returning from `finally` warns since 3.14: put such code into `exec` with the warning switched off.
- Pyodide is 32-bit: sizes differ, print only comparisons. Its loop gives an exception handler no "message". Timing questions need sleeps of 0.2 s and more.
- `javascript_tool` ends after 45 s: start verify-tests without waiting and ask later.

## Gotchas from S31 (guided projects: engine, P1, P2)
- Write a project first as a real folder in drafts/<id>/ and run its pytest there; then `node drafts/p1/build.mjs drafts/<id> <project id> '<title>'` joins the files and `steps.js` **once**. After `--fill` edit only js/projects/<id>.js.
- No backticks in any project file, README included: the sources stand in template literals.
- `.codeview` is hidden outside the stage of a lesson; projects need the `.pj .pj-code` rule. No walker reports invisible code, only looking does. learn-java has the same CSS without such a rule: its project code blocks are probably invisible (not touched here).
- The browser loads packages (also sqlite3) from import lines only; js/pybundle.js therefore repeats the imports of all files under `if 0:`.
- `w.codes('<id>')` in tools/walkprojects.js runs all browser programs of a project in Pyodide in about 20 seconds; do it in addition to verify-projects.
- Chrome ignores resize_window here (maximised window): check the narrow layout with an `<iframe>` of 420 px.
- sqlite3 with `autocommit=False` (3.12+) makes `CREATE TABLE` and `PRAGMA user_version` part of the transaction; the old mode did not.
- In `sc` a part that begins with `$` is a variable box, so `$argon2id$…` is drawn empty: write `<> text` without the dollar sign. No checker reports it, only the contact sheet does.
- FastAPI runs the part after `yield` of a dependency when the answer is already sent; with the commit there, use `Depends(session, scope="function")` (since 0.121).
- Starlette's TestClient warns that it wants `httpx2` instead of `httpx`; httpx2 is not in venv-web, so P2 silences that one warning in pyproject.toml and says so.
- SQLite and `ADD COLUMN … NOT NULL` without a default: works on an empty table, fails as soon as there is a row. Measure such claims before writing them.
- Look for hints given away by a task's scene: the last beat must not light up (`^x`) the part that is the answer.
