// Validates the Test Yourself banks. Prints only problems, then a summary.
//   node tools/checktests.mjs [lesson-or-module ids...]    (no ids = every READY module)
// New and DEEP modules: exactly 45 = 20 m / 12 o / 10 t / 3 c. Legacy modules: at least 40 questions.
// Whether `o` answers and `c` solutions are true is checked by tools/verify-python.mjs.
import { MODULES, files, READY, LEGACY, DEEP } from '../js/course.js';
const want = process.argv.slice(2);
let bad = 0, total = 0; const kinds = { m: 0, o: 0, t: 0, c: 0 };
const P = (...a) => { bad++; console.log(...a); };
for (const m of MODULES) {
  const strict = !!process.env.STRICT || !LEGACY.has(m.id) || DEEP.has(m.id), whole = want.length ? want.includes(m.id) : READY.has(m.id), all = {};
  if (!whole && !m.ls.some(l => want.includes(l[0]))) continue;
  for (const f of files(m)) { try { Object.assign(all, (await import(`../js/tests/${f}.js`)).default); } catch (e) { if (e.code !== 'ERR_MODULE_NOT_FOUND') P(f, 'LOAD ERROR', e.message); } }
  for (const [id] of m.ls) {
    if (!whole && !want.includes(id)) continue;
    const qs = all[id] || [], n = { m: 0, o: 0, t: 0, c: 0 }, seen = new Set(), pos = [0, 0, 0, 0];
    total += qs.length;
    qs.forEach((q, i) => {
      const k = q[0], where = `${id} Q${i + 1}`;
      if (!(k in n)) return P(where, 'unknown kind', k);
      n[k]++; kinds[k]++;
      const key = k + String(q[1]); if (seen.has(key)) P(where, 'duplicate question'); seen.add(key);
      if (k === 'm' || k === 'o') {
        if (!Array.isArray(q[2]) || q[2].length < 2 || !(q[3] >= 0 && q[3] < q[2].length)) return P(where, 'bad options/answer');
        pos[q[3]]++;
        if (new Set(q[2]).size !== q[2].length) P(where, 'duplicate options');
        if (strict && q[2].length !== 4) P(where, 'needs 4 options');
        if (!q[4] || (strict && q[4].length < 20)) P(where, 'missing explanation');
        if (k === 'o' && /\$\{/.test(q[1])) P(where, 'template literal in code');
      }
      if (k === 't' && !(q[2] && q[2].length > (strict ? 200 : 60))) P(where, 'model answer too short');
      if (k === 'c' && !(q[1] && q[2] && q[3] && q[4] && q[5])) P(where, 'coding task incomplete');
    });
    if (strict) {
      if (n.m !== 20 || n.o !== 12 || n.t !== 10 || n.c !== 3) P(id, `has ${n.m}/${n.o}/${n.t}/${n.c}, needs 20 m / 12 o / 10 t / 3 c`);
      if (Math.max(...pos) > 12) P(id, `answer positions ${pos.join('/')}: run tools/balance.mjs`);
    } else if (qs.length < 40) P(id, `only ${qs.length} questions (minimum 40)`);
  }
}
console.log(`checktests: ${total} questions (${kinds.m} MCQ, ${kinds.o} output, ${kinds.t} theory, ${kinds.c} coding), ${bad} problems`);
process.exitCode = bad ? 1 : 0;
