// Compact lesson authoring.
// boxes: [[key, label, icon, sub], ...] laid out automatically (one or two rows).
// extra: hand-placed nodes, e.g. { vals: { k: 'chips', x: 500, y: 330, w: 600, l: 'OBJECTS', c: ['[1, 2]'] } }
// steps: { tag, n, h, p, c, on, bad, dim, note, o, show, add, hide, f, m, table, d, v, hub }
//   v: version tag of the step ('Python 3.12'); hub: [[course, lessonId], ...] links into the learning hub
// code / codes[]: { title: 'PYTHON', name?, src, out, py?: '3.14', local?, norun?, noviz? } (see STYLE.md)
//   on/bad/dim set box states (others reset to normal); o merges raw node overrides (for extra nodes too).
export function lesson(L) {
  const nodes = {}, keys = L.boxes.map(b => b[0]);
  const rows = keys.length > 4 ? [L.boxes.slice(0, Math.ceil(keys.length / 2)), L.boxes.slice(Math.ceil(keys.length / 2))] : [L.boxes];
  const top = L.extra ? 90 : 120, gap = L.extra ? 120 : 150;
  rows.forEach((row, ri) => row.forEach(([k, l, i, sub], ci) => {
    const n = row.length, w = Math.min(220, 900 / n - 20);
    nodes[k] = { x: Math.round(500 + (ci - (n - 1) / 2) * (900 / n)), y: rows.length === 1 ? (L.extra ? 110 : 170) : top + ri * gap, l, i, sub, w };
  }));
  Object.assign(nodes, L.extra || {});
  nodes.note = { k: 'text', x: 500, y: 450, w: 860, l: L.noteLabel || 'CODE', t: '—' };
  const steps = L.steps.map(s => {
    const o = {};
    for (const k of keys) o[k] = { s: (s.on || []).includes(k) ? 'good' : (s.bad || []).includes(k) ? 'bad' : (s.dim || []).includes(k) ? 'dim' : '' };
    if (s.note) o.note = { t: s.note, s: s.bad?.length ? 'bad' : s.on?.length ? 'good' : '' };
    for (const [k, v] of Object.entries(s.o || {})) o[k] = { ...(o[k] || {}), ...v };
    const out = { tag: s.tag, n: s.n, h: s.h, p: s.p, o };
    if (s.flow) out.flow = s.flow;
    for (const k of ['c', 'm', 'table', 'd', 'f', 'notes', 'show', 'add', 'hide', 'v', 'hub']) if (s[k]) out[k] = s[k];
    return out;
  });
  return { min: L.min || 20, learn: L.learn, met: L.met, nodes, steps, code: L.code, codes: L.codes, v: L.v, quiz: L.quiz, cheat: L.cheat };
}
