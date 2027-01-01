// Validates guided projects (js/projects/<id>.js). Usage: node tools/checkprojects.mjs [id …]   (no ids = all ready ones)
// Checks: 40–60 steps, more than half of them tasks; every step has a phase, a unique name, a heading and text; every task has a
// question, a hint, an answer and valid learning links; choice answers are in range and not given away by their length; estimates are
// computable; code names existing project files and has no unfilled output.
// The Python is run by tools/verify-projects.mjs, the scenes are checked by tools/checkplays.mjs.
import { PROJECTS } from '../js/projects/index.js';
import { byId } from '../js/course.js';
import { HUB } from '../js/hub.js';
const ids = process.argv.slice(2), want = ids.length ? ids : PROJECTS.filter(p => p.ready).map(p => p.id);
let problems = 0;
const bad = (P, i, msg) => { problems++; console.log(`${P}${i >= 0 ? ' step ' + (i + 1) : ''}: ${msg}`); };
function checkLinks(id, i, list) {
  for (const l of list) {
    if (l[0] === 'b') { if (!byId[l[1]]) bad(id, i, `lesson ${l[1]} not found`); }
    else if (l[0] === 'h') { if (!HUB[l[1]]?.ls[l[2]]) bad(id, i, `hub link ${l[1]}/${l[2]} not found`); }
    else if (l[0] === 'x') { if (!/^https:\/\//.test(l[2] || '')) bad(id, i, `external link needs https: ${l[2]}`); }
    else bad(id, i, 'unknown link kind ' + l[0]);
  }
}
for (const id of want) {
  const meta = PROJECTS.find(p => p.id === id); if (!meta) { bad(id, -1, 'not in catalogue'); continue; }
  const P = (await import(`../js/projects/${id}.js`)).default, n = P.steps.length, kinds = {}, names = new Set();
  if (n < 40 || n > 60) bad(id, -1, `${n} steps (want 40–60)`);
  if (!P.brief || P.met?.length !== 4) bad(id, -1, 'needs brief and 4 met labels');
  const checkCode = (c, i) => {
    for (const g of [...(c.file ? [c.file] : []), ...(c.given || [])]) if (P.files?.[g] === undefined) bad(id, i, `no project file ${g}`);
    if (c.out === '@OUT') bad(id, i, `output not filled: node tools/verify-projects.mjs ${id} --fill`);
    if (c.run && (!Array.isArray(c.run) || c.out === undefined)) bad(id, i, 'a terminal block needs a list of commands and out');
    if (c.src === undefined && !c.file && !c.run && !c.starter) bad(id, i, 'code without src, file or run');
  };
  P.steps.forEach((s, i) => {
    if (!s.ph || !s.n || !s.h) bad(id, i, 'missing ph/n/h');
    if (names.has(s.n)) bad(id, i, `two steps are called “${s.n}”`); names.add(s.n);
    if (!s.p?.length) bad(id, i, 'no text');
    if (s.m && s.m.length !== 4) bad(id, i, 'm needs 4 values');
    if (s.c && !['key', 'warn', 'tip'].includes(s.c[0])) bad(id, i, 'bad callout kind');
    if (s.table && s.table.some(r => r.length !== s.table[0].length)) bad(id, i, 'uneven table');
    if (/undefined|\[object/.test(JSON.stringify([s.p, s.h, s.c, s.table]))) bad(id, i, '“undefined” in the text');
    if (s.code) checkCode(s.code, i);
    if (s.learn) checkLinks(id, i, s.learn);
    const T = s.task; if (!T) return;
    kinds[T.k] = (kinds[T.k] || 0) + 1;
    if (!T.q || !T.hint || !T.answer) bad(id, i, 'task needs q, hint and answer');
    if (!T.learn?.length) bad(id, i, 'task has no learning links'); else checkLinks(id, i, T.learn);
    if (T.k === 'mcq') {
      if (!(T.ans >= 0 && T.ans < T.opts.length)) bad(id, i, 'mcq answer out of range');
      if (T.why?.[T.ans]) bad(id, i, 'why explains the right option');
      const others = T.opts.filter((_, k) => k !== T.ans).map(o => o.length);
      if (T.opts[T.ans].length > 1.6 * Math.max(...others)) bad(id, i, 'the right option is much longer than the others');
    }
    else if (T.k === 'multi') { if (!Array.isArray(T.ans) || T.ans.some(a => a < 0 || a >= T.opts.length) || T.ans.length === T.opts.length) bad(id, i, 'multi answers bad'); }
    else if (T.k === 'num') { let v; try { v = T.calc ? Function(`return (${T.calc})`)() : T.ans; } catch (e) { bad(id, i, 'calc error ' + e.message); } if (!isFinite(v)) bad(id, i, 'estimate not a number'); }
    else if (T.k === 'order') { if (!(T.items?.length >= 3)) bad(id, i, 'order needs ≥3 items'); }
    else if (T.k === 'code') { if (!T.code?.starter || !T.code?.tests || !T.code?.solution || !T.code?.at) bad(id, i, 'code needs at/starter/tests/solution'); else checkCode(T.code, i); }
    else if (T.k !== 'text') bad(id, i, 'unknown task kind ' + T.k);
  });
  const tasks = Object.values(kinds).reduce((a, b) => a + b, 0);
  if (tasks * 2 <= n) bad(id, -1, `only ${tasks} of ${n} steps are tasks`);
  console.log(`${id}: ${n} steps, ${tasks} tasks (${Object.entries(kinds).map(([k, v]) => `${v} ${k}`).join(', ')})`);
}
console.log(`${want.length} projects, ${problems} problems`);
process.exitCode = problems ? 1 : 0;
