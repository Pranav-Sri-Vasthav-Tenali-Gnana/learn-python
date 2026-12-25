// Small pictures that many scenes share, on top of the recorder (rec.js).
export { play } from './rec.js';
export const T = { t: 1200 }, Q = { t: 850 }, S = { t: 1800 }, L = { t: 2600 }, BAD = { s: 'bad' };
export const cell = (r, id, v, x, y, w = 60, s, h = 40) => r.put(id, { k: 'cell', v, x, y, w, h, s });
export const dot = (r, id, v, x, y, rad = 24, s) => r.put(id, { k: 'dot', v, x, y, r: rad, s });
export const obj = (r, id, l, rows, x, y, w = 170, s) => r.put(id, { k: 'frame', l, rows: rows.map(z => [String(z[0]), String(z[1] ?? ''), z[2] || '']), x, y, w, s });
// parts on one line: [[text, width], …]; put(i) shows one
export const belt = (r, p, parts, x, y, gap = 8, h = 40) => { let q = x; const at = parts.map(([v, w]) => { const c = [v, q + w / 2, w]; q += w + gap; return c; }); return { n: parts.length, id: i => p + i, X: i => at[i][1], put: (i, s = 'good') => cell(r, p + i, at[i][0], at[i][1], y, at[i][2], s, h), all(s = '') { at.forEach((_, i) => this.put(i, s)); return this; } }; };
// stations joined by arrows; run(captions) sends a value along
export const pipe = (r, p, names, y, { x = 90, step = 190, w = 140, s = '', h = 44 } = {}) => {
  names.forEach((n, i) => { cell(r, p + i, n, x + i * step, y, w, s, h); if (i) r.edge(p + (i - 1), p + i, 'line>'); });
  return { id: i => p + i, X: i => x + i * step, hot: (i, k) => r.hot(p + i, k), mark: (i, k = '') => r.set(p + i, { s: k }), go: (i, l, k) => r.go(p + (i - 1), p + i, l, k),
    run(caps, labels = [], more = {}, kinds = []) { caps.forEach((c, i) => { if (i) r.go(p + (i - 1), p + i, labels[i - 1] ?? '', kinds[i]); r.hot(p + i, kinds[i] || 'hot'); r.beat(c, more.at?.[i], more.t || {}); if (kinds[i] === 'bad') r.set(p + i, { s: 'bad' }); else r.set(p + i, { s: 'good' }); }); return this; } };
};
// comparison bars standing on a line: rows [[label, height, shown value, state]]
export const bars = (r, p, rows, base = 420, { x = 170, step = 150, w = 80 } = {}) => { rows.forEach(([l], i) => r.tag(p + 't' + i, l, x + i * step, base + 22)); return { put(i, s) { const [, h, v, st] = rows[i]; r.put(p + i, { k: 'bar', x: x + i * step, y: base - h / 2, w, h, v, s: s ?? st ?? '' }); return p + i; }, id: i => p + i, set(i, h, v, s) { r.set(p + i, { h, y: base - h / 2, v, ...(s !== undefined ? { s } : {}) }); } }; };
// a row of bits (or any characters)
export const bits = (r, p, str, x, y, { w = 34, gap = 4, group = 4, h = 40, s = '' } = {}) => { const X = i => x + i * (w + gap) + (group ? Math.floor(i / group) * 10 : 0); [...str].forEach((c, i) => r.put(p + i, { k: 'cell', x: X(i), y, w, h, v: c, s })); return { X, n: str.length, id: i => p + i, mark(i, k = '') { (Array.isArray(i) ? i : [i]).forEach(j => r.set(p + j, { s: k })); return this; }, set(i, v, k) { r.set(p + i, { v, ...(k !== undefined ? { s: k } : {}) }); return this; }, all(t, k) { [...t].forEach((c, i) => r.set(p + i, { v: c, ...(k !== undefined ? { s: k } : {}) })); return this; }, drop() { r.del(...[...str].map((_, i) => p + i)); } }; };
// lanes with blocks over time: put(lane, from, to, text, state)
export const lanes = (r, p, names, { x = 190, y = 130, w = 760, dy = 74, T: total = 10, h = 42 } = {}) => { names.forEach((n, i) => r.tag(p + 'l' + i, n, x - 90, y + i * dy)); let k = 0; const u = w / total; return { X: t => x + t * u, Y: i => y + i * dy, put(l, a, b, v = '', s = '') { const id = p + k++; cell(r, id, v, x + (a + b) / 2 * u, y + l * dy, (b - a) * u - 4, s, h); return id; } }; };
// questions from top to bottom, each with its answer: rows [[question, answer, caption]]
export const choose = (r, rows, intro, outro, { w = 330, aw = 230 } = {}) => { const dy = Math.min(95, 380 / rows.length), Y = i => 80 + i * dy; rows.forEach(([q], i) => { cell(r, 'q' + i, q, 260, Y(i), w); if (i) r.edge('q' + (i - 1), 'q' + i, 'line>'); }); r.beat(intro); rows.forEach(([, a, c], i) => { r.hot('q' + i); cell(r, 'a' + i, a, 760, Y(i), aw, 'good'); r.go('q' + i, 'a' + i, 'yes'); r.beat(c); }); r.beat(outro); };

// background areas and nodes placed inside them
export const GREEN = 'rgba(45,212,191,.12)', VIO = 'rgba(167,139,250,.13)', RED = 'rgba(248,113,113,.18)', AMB = 'rgba(251,191,36,.14)', GREY = 'rgba(148,163,184,.10)';
export const box = (r, id, x, y, w, h, c = GREEN, title, s = 'good') => { r.put(id, { k: 'bar', over: 1, x, y, w, h, c, v: '' }); if (title) r.put(id + '_t', { k: 'tag', over: 1, t: title, x, y: y - h / 2 + 18, s }); return id; };
export const inn = (r, id, v, x, y, w = 120, s, h = 40) => r.put(id, { k: 'cell', over: 1, x, y, w, h, v, s });
export const say = (r, id, t, x, y, s) => r.put(id, { k: 'tag', over: 1, t, x, y, s });
// code on the left, one result per line on the right: vals [[text, state]]
export const results = (r, src, vals, intro, caps, outro, x = 720, w = 220) => { r.code(20, 40, 430, src); r.beat(intro, -1); vals.forEach(([v, s = 'good'], i) => { const id = 'v' + i; cell(r, id, v, x, 70 + i * 72, w, s); r.go('code', id, '', s === 'bad' ? 'bad' : undefined); r.beat(caps[i], i, s === 'bad' ? BAD : S); }); if (outro) r.beat(outro, -1); };
// rows that appear one by one: rows [[text or [text, state], …]], one caption per row
export const rows = (r, heads, data, intro, caps, outro, { x = 160, w = 200, gap = 20, y = 60, dy = 72, ws } = {}) => { const W = ws || data[0].map(() => w), X = []; let q = x - W[0] / 2; W.forEach(k => { X.push(q + k / 2); q += k + gap; }); heads.forEach((h, i) => h && r.tag('h' + i, h, X[i], y, 'hot')); r.beat(intro); data.forEach((d, i) => { d.forEach((c, k) => { const [v, s] = Array.isArray(c) ? c : [c, k ? 'good' : '']; if (v !== '') cell(r, `r${i}_${k}`, v, X[k], y + 60 + i * dy, W[k], s); if (k && v !== '' && d[k - 1] !== '') r.go(`r${i}_${k - 1}`, `r${i}_${k}`, '', s === 'bad' ? 'bad' : undefined); }); r.beat(caps[i], null, d.some(c => c[1] === 'bad' && Array.isArray(c)) ? BAD : S); }); if (outro) r.beat(outro); };
// values travelling through stations: ops [[name, x => new value or undefined (dropped)]]; the first value goes step by step, the others in one go
export const flow = (r, vals, ops, { y = 60, dy = 54, w = 90, intro, first = [], each = [], keep = '', drop = '', outro, x0 = 110, show = v => String(v), end = 'result', walk = 1, at } = {}) => {
  const n = ops.length, step = (890 - x0) / (n + 1), X = i => x0 + i * step, Y = i => y + 60 + i * dy, out = [];
  ['source', ...ops.map(o => o[0]), end].forEach((s, i) => r.tag('st' + i, s, X(i), y, i && i <= n ? 'acc2' : 'dim'));
  vals.forEach((v, i) => cell(r, 'e' + i, show(v), X(0), Y(i), w, '', 38));
  if (intro) r.beat(intro, at);
  vals.forEach((v, i) => {
    let c = v, dead = 0;
    for (let k = 0; k < n && !dead; k++) {
      const o = ops[k][1](c, i); if (o === undefined) dead = 1; else c = o;
      r.set('e' + i, { x: X(k + 1), v: show(c), s: dead ? 'bad' : 'hot' });
      if (i < walk && (first[k] || i === 0)) r.beat(first[k] || (dead ? 'Out.' : 'On to the next one.'), at, S);
    }
    if (!dead) { r.set('e' + i, { x: X(n + 1), v: show(c), s: 'good' }); out.push(c); }
    if (!(i < walk && dead)) r.beat(each[i] || (dead ? drop || `${show(v)}: out.` : keep || `${show(v)} arrives.`), at, { t: 1100 });
  });
  if (outro) r.beat(outro, at);
  return { X, Y, out };
};
// Sequence diagram: messages run between life lines and stay as arrows. msgs [[from, to, label, caption, state]]; from === to: a note
export const seq = (r, names, msgs, intro, outro, { x0 = 130, y0 = 40, dy } = {}) => {
  const n = names.length, X = i => x0 + i * ((1000 - 2 * x0) / (n - 1)), d = dy || Math.min(62, 370 / msgs.length), H = msgs.length * d + 20, Y = k => y0 + 60 + k * d;
  names.forEach((m, i) => { r.put('L' + i, { k: 'bar', over: 1, x: X(i), y: y0 + 22 + H / 2, w: 2, h: H, c: 'var(--line2)', v: '' }); cell(r, 'A' + i, m, X(i), y0, Math.max(110, m.length * 8 + 24), 'acc2', 44); });
  if (intro) r.beat(intro, null, S);
  msgs.forEach(([a, b, l, c, s = 'good'], k) => {
    if (a === b) r.put('n' + k, { k: 'cell', over: 1, x: Math.min(Math.max(X(a), l.length * 4 + 20), 980 - l.length * 4), y: Y(k), w: l.length * 7.4 + 24, h: 32, v: l, s });
    else { r.put(`m${k}a`, { k: 'dot', over: 1, v: '', x: X(a), y: Y(k), r: 4, s }); r.put(`m${k}b`, { k: 'dot', over: 1, v: '', x: X(b), y: Y(k), r: 4, s }); r.edge(`m${k}a`, `m${k}b`, ({ good: 'ok', '': 'line' }[s] ?? s) + '>', l); r.go(`m${k}a`, `m${k}b`, ''); }
    if (c) r.beat(c, null, s === 'bad' ? BAD : S);
  });
  if (outro) r.beat(outro);
  return { X, Y };
};

/* ---- shapes that many lessons share ---- */
/* a row of linked stations k0, k1 … : names [[text, state]] */
export const chain = (r, names, y = 110, w = 150, h = 52) => { const st = 880 / names.length; names.forEach(([n, s], i) => { cell(r, 'k' + i, n, 60 + st * (i + .5), y, w, s, h); if (i) r.edge('k' + (i - 1), 'k' + i, 'line>'); }); };
/* a pipeline that is walked through, one beat per station */
export const tour = (r, names, y, caps, ss, o = {}) => { const p = pipe(r, 'p', names, y, { x: 60 + 440 / names.length, step: 880 / names.length, w: o.w || Math.min(190, 880 / names.length - 40) }); caps.forEach((c, i) => { if (i) p.go(i, ''); p.mark(i, (ss && ss[i]) || 'good'); r.beat(c, null, S); }); return p; };
/* left cells -> right cells, one beat each: [left, right, state, caption, codeLine] */
export const pairs = (r, list, o = {}) => { const { x1 = 280, x2 = 720, y = 70, dy = 75, w1 = 230, w2 = 230, h = 48 } = o; list.forEach(([a, b, s, c, l], i) => { cell(r, 'a' + i, a, x1, y + i * dy, w1, o.s1 || 'acc2', h); cell(r, 'b' + i, b, x2, y + i * dy, w2, s, h); r.go('a' + i, 'b' + i, '', s === 'bad' ? 'bad' : undefined); r.beat(c, l ?? null, s === 'bad' ? BAD : S); }); };
/* a staircase of cells n0, n1 … that light up one after the other */
export const stairs = (r, names, caps, ss, o = {}) => { const n = names.length, { w = 210, y = 45, dy = Math.min(70, 360 / n), dx = Math.min(120, (860 - w) / Math.max(1, n - 1)) } = o, x0 = 500 - dx * (n - 1) / 2; names.forEach((t, i) => { cell(r, 'n' + i, t, x0 + i * dx, y + i * dy, w, 'dim', 46); if (i) r.edge('n' + (i - 1), 'n' + i, 'line>'); }); caps.forEach((c, i) => { r.set('n' + i, { s: (ss && ss[i]) || 'good' }); r.beat(c, null, S); }); };
/* a small tree / net: nodes { id: [x, y, text, state, width] }, edges [[a, b, kind, label]] */
export const net = (r, nodes, edges = [], h = 48) => { Object.entries(nodes).forEach(([k, [x, y, v, s, w]]) => cell(r, k, v, x, y, w || 130, s, h)); edges.forEach(([a, b, k, l]) => r.edge(a, b, k || 'line>', l)); };
/* bars that grow one by one with their captions */
export const grow = (r, list, caps, o = {}) => { const B = bars(r, 'z', list, o.base || 410, { x: o.x || 200, step: o.step || 180, w: o.w || 110 }); caps.forEach((c, i) => { B.put(i); r.beat(c, null, list[i][3] === 'bad' ? BAD : S); }); return B; };
