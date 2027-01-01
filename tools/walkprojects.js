// Browser-side walker for guided projects (dev only). With the app open on localhost, in the page console:
//   (await import('/tools/walkprojects.js?' + Date.now())).walk('p1-expenses')
// Visits every step unsolved and, for tasks, solved; reports empty panels, nodes that overlap or leave the canvas, text
// wider than its box, missing task controls and JS errors. The reader's saved progress is restored afterwards.
export async function walk(id) {
  const errs = [], onErr = e => errs.push(e.message ?? String(e.reason));
  addEventListener('error', onErr); addEventListener('unhandledrejection', onErr);
  const P = (await import(`/js/projects/${id}.js`)).default, out = new Set(), key = 'dunder:proj:' + id;
  const keep = localStorage.getItem(key), wait = ms => new Promise(r => setTimeout(r, ms));
  const look = i => {
    const at = `step ${i + 1}`, gs = [...document.querySelectorAll('#svg .n-g:not(.hid)')];
    if (!document.querySelector('#stepPanel h2')?.textContent || !gs.length) out.add(`${at}: empty`);
    if (/undefined|\[object/.test(document.querySelector('.rcol')?.textContent.replace(/<pre>.*/s, '') || '')) out.add(`${at}: “undefined” in the text`);
    if (P.steps[i].task && !document.querySelector('.pj-task .pj-q')) out.add(`${at}: no task panel`);
    const rs = gs.map(g => { const b = g.getBBox(), m = g.style.transform.match(/translate\(([-\d.]+)px,\s*([-\d.]+)px/); return m ? { x: +m[1] + b.x, y: +m[2] + b.y, w: b.width, h: b.height, t: g.textContent.slice(0, 18) } : null; }).filter(Boolean);
    rs.forEach((A, a) => {
      if (A.x < -2 || A.y < -2 || A.x + A.w > 1004 || A.y + A.h > 526) out.add(`${at}: “${A.t}” outside the canvas`);
      rs.slice(a + 1).forEach(B => { if (A.x < B.x + B.w - 5 && B.x < A.x + A.w - 5 && A.y < B.y + B.h - 7 && B.y < A.y + A.h - 7) out.add(`${at}: overlap “${A.t}” / “${B.t}”`); });
    });
    for (const g of gs) { const box = g.querySelector('.n-box,.bubble'); if (!box) continue; const b = box.getBBox(); for (const t of g.querySelectorAll('text')) { const x = t.getBBox(); if (x.x + x.width > b.x + b.width + 3) out.add(`${at}: text too wide “${t.textContent.slice(0, 40)}”`); } }
  };
  try {
    localStorage.removeItem(key); location.hash = '#/projects'; await wait(500);
    for (let i = 0; i < P.steps.length; i++) {
      location.hash = `#/projects/${id}/${i + 1}`; await wait(110); look(i);
      if (P.steps[i].task) {
        const p = JSON.parse(localStorage.getItem(key)); p.t[i] = { tries: 2, ok: true, hint: true }; localStorage.setItem(key, JSON.stringify(p));
        location.hash = `#/projects/${id}/${i ? i : 2}`; await wait(90); location.hash = `#/projects/${id}/${i + 1}`; await wait(110); look(i); // away and back: draws the step again
        if (!document.querySelector('.pj-answer')) out.add(`step ${i + 1}: solved, but no answer shown`);
      }
    }
  } finally {
    if (keep) localStorage.setItem(key, keep); else localStorage.removeItem(key);
    removeEventListener('error', onErr); removeEventListener('unhandledrejection', onErr);
  }
  return { id, steps: P.steps.length, problems: [...out], errors: errs };
}

// Runs every program of a project that the page offers to run, in the browser's Python: shown programs against `out`, solutions and starters
// against the hidden tests.  (await import('/tools/walkprojects.js')).codes('p1-expenses')
export async function codes(id) {
  const [{ default: P }, { bundle, testsFile, PASS }, { run, needsLocal, norm }] = await Promise.all([import(`/js/projects/${id}.js`), import('/js/pybundle.js'), import('/js/pyrun.js')]);
  const problems = []; let ran = 0; const files = c => (c.given || []).filter(n => n !== c.at).map(name => ({ name, src: P.files[name] }));
  for (const [i, s] of P.steps.entries()) {
    const c = s.code, k = s.task?.code;
    if (c && c.out !== undefined && !c.run && !c.norun && !needsLocal(c)) { const r = await run(bundle([...files(c), { name: 'demo.py', src: c.file ? P.files[c.file] : c.src }], 'demo.py')); ran++; if (norm(r.out) !== norm(c.out)) problems.push(`step ${i + 1}: ${(r.out + (r.error || '')).slice(-300)}`); }
    if (k && !needsLocal(k)) for (const [what, src, want] of [['solution', k.solution, true], ['starter', k.starter, false]]) { const r = await run(bundle([...files(k), { name: k.at, src }, testsFile(k.tests)], 'check_task.py')); ran++; if (PASS.test(r.out) !== want) problems.push(`step ${i + 1} ${what}: ${(r.out + (r.error || '')).slice(-300)}`); }
  }
  return { ran, problems };
}
