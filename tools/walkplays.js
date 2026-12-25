// Browser-side check of the step animations (dev only). With the app open on localhost:
//   await (await import('/tools/walkplays.js?' + Date.now())).walk(['m05'])     no ids = every module (about half a minute)
// Draws every beat of every step in an off-screen scene, tokens included, and reports exceptions, text that is wider than its box and labelled boxes that lie on each other.
// It measures the real fonts; tools/checkplays.mjs (Node) covers names, overlaps and captions. Progress is in window.__plays.
export async function walk(ids) {
  const [{ MODULES, files, PLAYS }, { Scene }, { fold, autoPlay }] = await Promise.all([import('/js/course.js'), import('/js/scene.js'), import('/js/play.js')]);
  const out = new Set(), W = window.__plays = { steps: 0, beats: 0, done: false, problems: [] };
  await document.fonts.ready;
  const box = document.createElement('div'); box.style.cssText = 'position:fixed;left:0;top:0;width:1000px;height:520px;opacity:0;pointer-events:none'; document.body.append(box);
  const stateAt = (L, idx) => { const st = { show: Object.keys(L.nodes), n: {}, f: [] }; for (const s of L.steps.slice(0, idx + 1)) { if (s.show) st.show = s.show; if (s.add) st.show = [...new Set([...st.show, ...s.add])]; if (s.hide) st.show = st.show.filter(x => !s.hide.includes(x)); for (const k in s.o || {}) st.n[k] = s.o[k] === null ? {} : { ...(st.n[k] || {}), ...s.o[k] }; if (s.f) st.f = s.f; } return st; };
  try {
    for (const m of MODULES) {
      if (ids?.length && !ids.includes(m.id)) continue;
      const mod = Object.assign({}, ...await Promise.all(files(m).map(f => import(`/js/lessons/${f}.js`).then(x => x.default, () => ({})))));
      const plays = PLAYS.has(m.id) ? (await import(`/js/plays/${m.id}.js`)).default : {};
      for (const [id] of m.ls) {
        const L = mod[id]; if (!L) continue;
        box.innerHTML = '<svg style="width:1000px;height:520px"></svg>';
        const sc = new Scene(box.firstChild);
        L.steps.forEach((s, i) => {
          const own = plays[id]?.[s.n], st = own ? { show: Object.keys(own.nodes), n: {}, f: [] } : stateAt(L, i), defs = own ? own.nodes : L.nodes, frames = own ? own.frames : autoPlay(L, s, st);
          W.steps++;
          frames.forEach((fr, k) => {
            const at = `${id} “${s.n}” beat ${k + 1}`; W.beats++;
            try {
              sc.clearTokens(); sc.render(defs, fold(st, frames, k), true);
              for (const g of fr.go || []) { const put = sc.token(...g); put(.5); put(1); }
              if (own) { // real overlaps, measured: index numbers above cells and pointers below them included; over: 1 excuses everything except text on text
                const rs = Object.entries(sc.nodes).filter(([n, g]) => !g.classList.contains('hid') && g.textContent.trim()).map(([n, g]) => { const b = g.getBBox(), t = g.style.transform.match(/translate\(([-\d.]+)px,\s*([-\d.]+)px/); return t && { n, x: +t[1] + b.x, y: +t[2] + b.y, w: b.width, h: b.height }; }).filter(Boolean);
                rs.forEach((A, a) => rs.slice(a + 1).forEach(B => { const da = defs[A.n] || {}, db = defs[B.n] || {}; if ((da.over || db.over) && !(da.k === 'tag' && db.k === 'tag')) return; if (A.x < B.x + B.w - 5 && B.x < A.x + A.w - 5 && A.y < B.y + B.h - 7 && B.y < A.y + A.h - 7) out.add(`${at}: overlap ${A.n} / ${B.n}`); }));
              }
              if (own) for (const g of Object.values(sc.nodes)) { const r = g.classList.contains('hid') ? null : g.querySelector('.n-box,.bubble,.p-out'); if (!r) continue; const b = r.getBBox(); for (const t of g.querySelectorAll('text')) { const q = t.getBBox(); if (q.x < b.x - 3 || q.x + q.width > b.x + b.width + 3) out.add(`${at}: text too wide “${t.textContent}”`); } }
            } catch (e) { out.add(`${at}: ${e.message}`); }
          });
        });
        await new Promise(r => setTimeout(r));
      }
    }
  } finally { box.remove(); W.problems = [...out]; W.done = true; }
  return W;
}
