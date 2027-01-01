// Browser-side contact sheet of hand-made scenes (dev only). With the app open on localhost:
//   await (await import('/tools/sheet.js?' + Date.now())).sheet('m19', 'dict-internals', 0, 9, .6)     module, lesson, first step, how many, how far (0–1, 1 = last beat)
// Covers the page with one still per step, captions included; reload to get the page back.
export async function sheet(mod, id, from = 0, count = 9, at = 1) {
  const [{ Scene }, { fold }, L, P] = await Promise.all([import('/js/scene.js'), import('/js/play.js'), import(`/js/lessons/${mod}.js?` + Date.now()), import(`/js/plays/${mod}.js?` + Date.now())]);
  await document.fonts.ready; document.getElementById('sheet')?.remove();
  const root = document.createElement('div'); root.id = 'sheet'; root.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#0d1017;display:grid;grid-template-columns:repeat(4,1fr);gap:4px;overflow:auto'; document.body.append(root);
  L.default[id].steps.slice(from, from + count).forEach(s => {
    const sc = P.default[id]?.[s.n]; if (!sc) return; const k = Math.round((sc.frames.length - 1) * at);
    const d = document.createElement('div'); d.style.cssText = 'border:1px solid #333;color:#ddd;font:11px sans-serif'; d.innerHTML = `<div style="position:relative;width:100%;aspect-ratio:1000/520"><svg viewBox="0 0 1000 520" style="width:100%;height:100%"></svg></div><div></div>`; root.append(d);
    d.lastChild.textContent = `${s.n} ${k + 1}/${sc.frames.length}: ${sc.frames[k].cap}`;
    new Scene(d.querySelector('svg')).render(sc.nodes, fold({ show: Object.keys(sc.nodes), n: {}, f: [] }, sc.frames, k), true);
  });
  return root.children.length;
}
// The same for a guided project:  .project('p1-expenses', 0, 9, 1)
export async function project(id, from = 0, count = 12, at = 1) {
  const [{ Scene }, { fold }, L, P] = await Promise.all([import('/js/scene.js'), import('/js/play.js'), import(`/js/projects/${id}.js?` + Date.now()), import(`/js/plays/${id}.js?` + Date.now())]);
  await document.fonts.ready; document.getElementById('sheet')?.remove();
  const root = document.createElement('div'); root.id = 'sheet'; root.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#0d1017;display:grid;grid-template-columns:repeat(4,1fr);gap:4px;overflow:auto;align-content:start'; document.body.append(root);
  L.default.steps.slice(from, from + count).forEach((s, i) => {
    const sc = P.default[id]?.[s.n]; if (!sc) return; const k = Math.round((sc.frames.length - 1) * at);
    const d = document.createElement('div'); d.style.cssText = 'border:1px solid #333;color:#ddd;font:11px sans-serif'; d.innerHTML = `<div style="position:relative;width:100%;aspect-ratio:1000/520"><svg viewBox="0 0 1000 520" style="width:100%;height:100%"></svg></div><div></div>`; root.append(d);
    d.lastChild.textContent = `${from + i + 1} ${s.n} ${k + 1}/${sc.frames.length}: ${sc.frames[k].cap}`;
    new Scene(d.querySelector('svg')).render(sc.nodes, fold({ show: Object.keys(sc.nodes), n: {}, f: [] }, sc.frames, k), true);
  });
  return root.children.length;
}
