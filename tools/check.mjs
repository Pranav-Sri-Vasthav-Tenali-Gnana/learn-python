// Validates lesson data. Prints only problems, then a summary.
//   node tools/check.mjs [lesson-or-module ids...]     (no ids = everything)
// New modules and DEEP ones: 13–15 steps, known tags, `out` on every Python block. Legacy modules: at least 10 steps.
import { MODULES, files, READY, LEGACY, DEEP } from '../js/course.js';
import { HUB } from '../js/hub.js';
const want = process.argv.slice(2);
const TAGS = new Set(['SETUP', 'THEORY', 'CONCEPT', 'PROBLEM', 'SOLUTION', 'TRADE-OFF', 'CASE', 'BRIDGE', 'RECAP', 'CODE', 'VERSION', 'INTERVIEW']);
let bad = 0, total = 0, done = 0; const missing = [];
const P = (...a) => { bad++; console.log(...a); };
const known = new Set(MODULES.flatMap(m => [m.id, ...m.ls.map(l => l[0])]));
for (const w of want) if (!known.has(w)) P('unknown id', w);
for (const m of MODULES) {
  const strict = !!process.env.STRICT || !LEGACY.has(m.id) || DEEP.has(m.id), whole = !want.length || want.includes(m.id), mod = {};
  if (!whole && !m.ls.some(l => want.includes(l[0]))) continue;
  for (const f of files(m)) { try { Object.assign(mod, (await import(`../js/lessons/${f}.js`)).default); } catch (e) { if (e.code !== 'ERR_MODULE_NOT_FOUND') P(f, 'LOAD ERROR', e.message); } }
  for (const [id] of m.ls) {
    if (!whole && !want.includes(id)) continue;
    total++; const L = mod[id];
    if (!L) { missing.push(id); if (READY.has(m.id)) P(id, 'missing, but its module is READY'); continue; }
    done++;
    const ids = new Set(Object.keys(L.nodes || {})), n = L.steps.length;
    if (strict ? n < 13 || n > 15 : n < 10) P(id, `${n} steps (need ${strict ? '13–15' : 'at least 10'})`);
    L.steps.forEach((s, i) => {
      const at = `${id} step ${i + 1}`;
      for (const k of [...(s.show || []), ...(s.add || []), ...(s.hide || []), ...Object.keys(s.o || {})]) if (!ids.has(k)) P(at, 'unknown node', k);
      for (const f of s.f || []) for (const k of f.slice(0, 2)) if (!ids.has(k)) P(at, 'unknown flow node', k);
      if (!s.n || !s.h || !s.tag) P(at, 'missing n/h/tag');
      if (strict && !TAGS.has(s.tag)) P(at, 'unknown tag', s.tag);
      if (strict && !(s.p || []).filter(Boolean).length) P(at, 'no paragraphs');
      for (const [c, l] of s.hub || []) if (!HUB[c]?.ls[l]) P(at, 'hub link not found:', `${c}:${l}`);
      if (s.c && !['key', 'warn', 'tip'].includes(s.c[0])) P(at, 'bad callout kind', s.c[0]);
    });
    for (const q of L.quiz || []) if (!(q[2] >= 0 && q[2] < q[1].length)) P(id, 'bad quiz answer');
    if (!strict) continue;
    if ((L.quiz || []).length < 3) P(id, 'quiz needs at least 3 questions');
    if (!(L.learn || []).length) P(id, 'missing learn list');
    const codes = [L.code, ...(L.codes || [])].filter(Boolean);
    if (!codes.length) P(id, 'no code block');
    codes.forEach((c, k) => {
      if (!c.src) P(id, `code#${k + 1} has no src`);
      if (/^(PYTHON)?$/i.test(c.title || '') && !c.norun && c.out === undefined) P(id, `code#${k + 1} has no verified out`);
    });
  }
}
console.log(`check: ${done}/${total} lessons written, ${bad} problems${missing.length && want.length ? `\n  missing (${missing.length}): ` + missing.join(', ') : ''}`);
process.exitCode = bad ? 1 : 0;
