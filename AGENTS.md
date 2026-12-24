# Instructions for ChatGPT / Codex: Dunder (Python course)

This file makes the course plan usable by any coding agent. The plan itself is in four files; read them in this order:
1. `BUILD_PLAN.md`: routine, decisions, gotchas (stop at “History”)
2. `SESSIONS.md`: the work queue. Do the first line with `⏸ partial`, otherwise the first `- [ ]` line. One line per run.
3. `STYLE.md`: exact format of lessons and questions
4. `SYLLABUS.md`: only the modules named in your session line

Where those files say “Claude”, it means you. Where they differ from this file, this file wins.

## What differs for you
- **Model hints** in SESSIONS.md: **O** = use your strongest reasoning model, **S** = the standard one is fine.
- **Browser check** (“Claude in Chrome”): if you have a browser, run `node tools/serve.mjs 5181` and open one lesson per module. The site has a sign-in:
  ask the user to sign in, never look for the password and never work around the gate. No browser: skip the check and say so in the report.
- **Commits**: do not add a “Co-Authored-By: Claude” line. Push to `main` puts the site live, so ask the user before the first push of a run.
- **Installing** anything (Python 3.14/3.15, packages): ask the user first.

## Steps for one content session
For every lesson, animate concrete data and intermediate states per STYLE.md. Check with `node tools/checkflows.mjs <module>` and exercise motion, pause, frame navigation and replay during the browser check.
1. Take the module ids from the session line (for example `m19 m17`) and read their lessons in SYLLABUS.md. Ids and titles are fixed.
2. Look at one existing lesson and its bank for the file shape only: `js/lessons/m05.js`, `js/tests/m05.js`. They have 10–12 steps; yours need 13–15.
3. For each lesson write `js/lessons/<module>.js` and `js/tests/<module>.js`: 13–15 steps, then exactly 45 questions (20 m, 12 o, 10 t, 3 c).
   Write a module lesson by lesson. Never shorten, never leave “…” or TODO, never reuse one question with other numbers.
4. Check each lesson as soon as it is written, and fix until everything reports 0 problems:
   ```
   node tools/check.mjs <lesson-id>
   node tools/verify-python.mjs <lesson-id> --print
   node tools/checktests.mjs <lesson-id>
   ```
   `out` in a code block is copied from the `--print` result, never guessed. If an answer is wrong, correct the answer; do not weaken the checker.
5. Module complete: `node tools/balance.mjs js/tests/<module>.js`, run the three checks again with the module id, then add the id to `READY` in js/course.js.
6. Finish as in BUILD_PLAN.md: hub card, tick the line in SESSIONS.md with the date, new gotchas, commit.
   Not finished? Write `⏸ partial: <lesson ids still missing>` on the line. Only tick what passed all checks.
7. Report in 3–5 lines: what was built, the last line of each check, what was skipped, the next session.

## Never
- Change existing lesson or module ids, edit the module list in js/course.js (edit SYLLABUS.md and run `node tools/gen-course.mjs`),
  or touch `js/gate.js` and `js/gate.json`.
- Claim a check passed without having run it.

## If you can only chat (no access to the folder or a terminal)
The user uploads STYLE.md, SYLLABUS.md, `js/lessons/m05.js` and `js/tests/m05.js` and names **one** lesson. Then:
- Answer with two code blocks and nothing else: first the entry `'<lesson-id>': lesson({ … }),`, then the entry `'<lesson-id>': [ … 45 questions … ],`.
- If it does not fit into one answer, stop after a complete step or question and continue when the user writes “continue”.
- Leave `out` as `'TODO-VERIFY'` and say that the code has not been run. The user or an agent with a terminal must run the checks before the lesson is published.
