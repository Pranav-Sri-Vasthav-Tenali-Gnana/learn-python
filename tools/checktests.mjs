// Validates the Test Yourself banks: node tools/checktests.mjs
// Output-prediction answers and coding tasks are verified separately in a browser (Pyodide), see BUILD_PLAN.md.
import { MODULES, files } from '../js/course.js';
let bad = 0, total = 0; const per = [], kinds = { m: 0, o: 0, t: 0, c: 0 };
for (const m of MODULES) {
  const all = {};
  for (const f of files(m)) { try { Object.assign(all, (await import(`../js/tests/${f}.js`)).default); } catch (e) { if (e.code !== 'ERR_MODULE_NOT_FOUND') { console.log(f, 'LOAD ERROR', e.message); bad++; } } }
  for (const [id] of m.ls) {
    const qs = all[id] || [];
    total += qs.length; per.push([id, qs.length]);
    if (qs.length < 40) { console.log(id, `only ${qs.length} questions (minimum 40)`); bad++; }
    const seen = new Set();
    qs.forEach((q, i) => {
      const k = q[0]; kinds[k] = (kinds[k] || 0) + 1;
      const where = `${id} Q${i + 1}`;
      if (!['m', 'o', 't', 'c'].includes(k)) { console.log(where, 'unknown kind', k); bad++; return; }
      const key = k + String(q[1]); if (seen.has(key)) { console.log(where, 'duplicate question'); bad++; } seen.add(key);
      if (k === 'm' || k === 'o') {
        if (!Array.isArray(q[2]) || q[2].length < 2 || !(q[3] >= 0 && q[3] < q[2].length)) { console.log(where, 'bad options/answer'); bad++; }
        if (new Set(q[2]).size !== q[2].length) { console.log(where, 'duplicate options'); bad++; }
        if (!q[4]) { console.log(where, 'missing explanation'); bad++; }
        if (k === 'o' && (/\$\{/.test(q[1]))) { console.log(where, 'template literal in code'); bad++; }
      }
      if (k === 't' && !(q[2] && q[2].length > 60)) { console.log(where, 'model answer too short'); bad++; }
      if (k === 'c' && !(q[1] && q[2] && q[3] && q[4] && q[5])) { console.log(where, 'coding task incomplete'); bad++; }
    });
  }
}
console.log(`${total} questions (${kinds.m} MCQ, ${kinds.o} output, ${kinds.t} theory, ${kinds.c} coding), ${bad} problems`);
const low = per.filter(([, n]) => n < 40);
if (low.length) console.log('below 40:', low.map(([id, n]) => `${id}(${n})`).join(', '));
