// Validates lesson data: node tools/check.mjs
import { MODULES, files } from '../js/course.js';
let bad = 0, total = 0, done = 0; const missing = [];
for (const m of MODULES) {
  const mod = {};
  for (const f of files(m)) { try { Object.assign(mod, (await import(`../js/lessons/${f}.js`)).default); } catch (e) { if (e.code !== 'ERR_MODULE_NOT_FOUND') { console.log(f, 'LOAD ERROR', e.message); bad++; } } }
  for (const [id] of m.ls) {
    total++; const L = mod[id]; if (!L) { missing.push(id); continue; } done++;
    const ids = new Set(Object.keys(L.nodes || {}));
    L.steps.forEach((s, i) => {
      for (const k of Object.keys(s.o || {})) if (!ids.has(k)) { console.log(id, 'step', i + 1, 'unknown node', k); bad++; }
      for (const f of s.f || []) for (const k of f.slice(0, 2)) if (!ids.has(k)) { console.log(id, 'step', i + 1, 'unknown flow node', k); bad++; }
      if (!s.n || !s.h || !s.tag) { console.log(id, 'step', i + 1, 'missing n/h/tag'); bad++; }
    });
    for (const q of L.quiz || []) if (q[2] >= q[1].length) { console.log(id, 'bad quiz answer'); bad++; }
    if (L.steps.length < 10) { console.log(id, `only ${L.steps.length} steps (minimum 10)`); bad++; }
  }
}
console.log(`${done}/${total} lessons written, ${bad} problems${missing.length ? `\n  missing (${missing.length}): ` + missing.join(', ') : ''}`);
