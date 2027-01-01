// Validates the animations of lesson steps. Prints only problems, then a summary.
//   node tools/checkplays.mjs [module ids...]     (no ids = everything)
// Hand-made scenes (js/plays): step names exist, node ids exist, nothing outside the canvas or overlapping, text fits,
// (a node with over: 1 is meant to lie on others: water in a basin, a disc on its peg; two texts on each other are reported all the same), flows and tokens only between visible boxes (a token may start or end at a box hidden in the same beat), captions present and short.
// Guided projects: every step of a ready project (or one named on the command line) has a scene; a task's scene ends on a question.
// Automatic ones (js/play.js autoPlay): every other step gets at least two beats.
import { MODULES, files, PLAYS } from '../js/course.js';
import { fold, autoPlay } from '../js/play.js';
import { PROJECTS } from '../js/projects/index.js';
import { size, ICONS } from '../js/scene.js';
const want = process.argv.slice(2), out = new Set(), seen = new Set();
let made = 0, auto = 0, scenes = 0, beats = 0;
function stateAt(L, idx) { // same rules as js/app.js
  const st = { show: Object.keys(L.nodes || {}), n: {}, f: [] };
  for (const s of L.steps.slice(0, idx + 1)) {
    if (s.show) st.show = s.show; if (s.add) st.show = [...new Set([...st.show, ...s.add])]; if (s.hide) st.show = st.show.filter(x => !s.hide.includes(x));
    for (const k in s.o || {}) st.n[k] = s.o[k] === null ? {} : { ...(st.n[k] || {}), ...s.o[k] };
    if (s.f) st.f = s.f;
  }
  return st;
}
function checkScene(at, { nodes, frames }) {
  scenes++;
  let prev = [];
  frames.forEach((fr, k) => {
    beats++;
    const w = `${at} beat ${k + 1}`, P = (...a) => out.add([w, ...a].join(' ')), st = fold({ show: Object.keys(nodes) }, frames, k);
    if (!fr.cap) P('no caption'); else if (fr.cap.length > 125) P(`caption too long (${fr.cap.length})`);
    for (const id of [...Object.keys(fr.o || {}), ...(fr.show || []), ...(fr.add || []), ...(fr.hide || [])]) if (!nodes[id]) P('unknown node', id);
    for (const id in fr.o || {}) if (fr.o[id]?.k && nodes[id] && fr.o[id].k !== nodes[id].k) P(`id ${id} used for a ${nodes[id].k} and a ${fr.o[id].k}`);
    for (const [a, b] of st.f || []) if (!nodes[a] || !nodes[b]) P('flow to unknown node', a, b);
    for (const [a, b] of fr.go || []) for (const id of [a, b]) if (!nodes[id] || !(st.show.includes(id) || prev.includes(id))) P('token at a hidden or unknown box', id);
    prev = st.show;
    const rs = st.show.filter(id => nodes[id]).map(id => { const d = { ...nodes[id], ...(st.n[id] || {}) }, [bw, bh] = size(d), up = d.k === 'cell' && d.i !== undefined ? 16 : 0; return { id, d, x: d.x - bw / 2, y: d.y - bh / 2 - up, w: bw, h: bh + up }; });
    rs.forEach((A, i) => {
      const { d } = A, fit = (t, px, room) => { if (String(t ?? '').length * px > room + 2) P(`text too wide in ${A.id}: “${t}”`); };
      if (d.k === 'tag' && !d.t) return;
      if (d.i && !d.k && !ICONS[d.i]) P('no icon', d.i);
      if (A.x < 0 || A.y < 0 || A.x + A.w > 1000 || A.y + A.h > 520) P(`${A.id} outside the canvas`);
      if (d.k === 'code') { d.lines.forEach(l => fit(l, 7.2, A.w - 40)); if (d.at >= d.lines.length) P('line marker past the end'); }
      if (d.k === 'frame') { fit(d.l, 7.8, A.w - 14); d.rows.forEach(([n, v]) => fit(`${n} ${v ?? ''}`, 7.2, A.w - 16)); }
      if (d.k === 'out') { fit(d.l, 6.3, A.w - 14); d.lines.forEach(l => fit(l, 7.2, A.w - 14)); }
      if (d.k === 'var') fit(d.l, 6.3, A.w - 10);
      rs.slice(i + 1).forEach(B => { if (B.d.k === 'tag' && !B.d.t || (A.d.over || B.d.over) && !(d.k === 'tag' && B.d.k === 'tag')) return; if (A.x < B.x + B.w - 3 && B.x < A.x + A.w - 3 && A.y < B.y + B.h - 3 && B.y < A.y + A.h - 3) P(`overlap ${A.id} / ${B.id}`); });
    });
  });
}
for (const m of MODULES) {
  if (want.length && !want.includes(m.id)) continue;
  const mod = Object.assign({}, ...await Promise.all(files(m).map(f => import(`../js/lessons/${f}.js`).then(x => x.default, e => { if (e.code !== 'ERR_MODULE_NOT_FOUND') throw e; return {}; }))));
  const plays = PLAYS.has(m.id) ? (await import(`../js/plays/${m.id}.js`)).default : {};
  for (const id in plays) if (!mod[id]) out.add(`${m.id}: plays for unknown lesson ${id}`);
  for (const [id] of m.ls) {
    const L = mod[id]; if (!L) continue;
    for (const n in plays[id] || {}) if (!L.steps.some(s => s.n === n)) out.add(`${id}: no step called “${n}”`);
    L.steps.forEach((s, i) => {
      const own = plays[id]?.[s.n];
      if (own) { made++; if (!seen.has(own)) { seen.add(own); checkScene(`${id} “${s.n}”`, own); } return; }
      auto++;
      const fr = autoPlay(L, s, stateAt(L, i));
      if (fr.length < 2) out.add(`${id} step ${i + 1}: nothing moves`);
    });
  }
}
for (const { id, ready } of PROJECTS) {
  if (want.length ? !want.includes(id) : !ready) continue;
  const P = (await import(`../js/projects/${id}.js`)).default, plays = (await import(`../js/plays/${id}.js`)).default[id];
  for (const n in plays) if (!P.steps.some(s => s.n === n)) out.add(`${id}: no step called “${n}”`);
  P.steps.forEach((s, i) => {
    const own = plays[s.n]; if (!own) return out.add(`${id} step ${i + 1} “${s.n}”: no scene`);
    made++; checkScene(`${id} ${i + 1} “${s.n}”`, own);
    if (s.task && !/\?/.test(own.frames.at(-1).cap)) out.add(`${id} ${i + 1} “${s.n}”: a task's scene ends on a question`);
    if (own.frames.length < 4) out.add(`${id} ${i + 1} “${s.n}”: only ${own.frames.length} beats`);
  });
}
for (const p of out) console.log(p);
console.log(`checkplays: ${made} steps with hand-made scenes (${scenes} scenes, ${beats} beats), ${auto} automatic, ${out.size} problems`);
