// Records an animated scene while a real algorithm runs: change the picture with put/set/go/edge, then call beat(caption) to take the shot.
//   play(r => { r.code(20, 20, 420, src); const a = r.arr('a', [5, 2, 8], 540, 120); …; a.swap(0, 1); r.beat('5 > 2: swap.', 3); })
// hot()/mark with a state lasts one beat; set({ s }) lasts until changed. The recording is an ordinary scene (js/plays/kit.js).
import { code } from './kit.js';
import { size } from '../scene.js';
export const play = fn => { const r = new Rec(); fn(r); return centre({ nodes: r.nodes, frames: r.frames }); };
// Moves the finished recording to the middle of the canvas (y only), measured over all beats.
function centre(sc) {
  let lo = 1e9, hi = -1e9; const st = {}, see = (id, d) => { if (d.k === 'tag' && !d.t) return; const h = size(d)[1] / 2, up = d.k === 'bar' && d.v !== '' ? 20 : 0; lo = Math.min(lo, d.y - h - up); hi = Math.max(hi, d.y + h); };
  for (const id in sc.nodes) see(id, st[id] = { ...sc.nodes[id] });
  for (const f of sc.frames) for (const id in f.o) see(id, Object.assign(st[id], f.o[id]));
  const dy = Math.round(258 - (lo + hi) / 2); if (Math.abs(dy) < 6) return sc;
  for (const id in sc.nodes) sc.nodes[id] = { ...sc.nodes[id], y: sc.nodes[id].y + dy };
  for (const f of sc.frames) for (const id in f.o) if (f.o[id].y !== undefined) f.o[id] = { ...f.o[id], y: f.o[id].y + dy };
  return sc;
}

export class Rec {
  nodes = {}; frames = []; cur = {}; shown = new Set(); edges = new Map(); lastF = '[]'; temp = {};
  p = { o: {}, add: new Set(), hide: new Set(), go: [] };
  put(id, def) {
    if (this.nodes[id]) this.p.o[id] = { ...(this.p.o[id] || {}), s: '', ...def }; else this.nodes[id] = def;
    this.cur[id] = { ...(this.cur[id] || {}), ...def };
    this.shown.add(id); this.p.add.add(id); this.p.hide.delete(id); return id;
  }
  set(id, patch) { this.p.o[id] = { ...(this.p.o[id] || {}), ...patch }; Object.assign(this.cur[id], patch); return this; }
  del(...ids) { for (const id of ids) if (this.shown.delete(id)) { if (!this.p.add.delete(id)) this.p.hide.add(id); for (const k of [...this.edges.keys()]) if (k.split('|').includes(id)) this.edges.delete(k); } return this; }
  hot(id, s = 'hot') { if (Array.isArray(id)) id.forEach(x => this.hot(x, s)); else { this.temp[id] = this.cur[id].s || ''; this.p.o[id] = { ...(this.p.o[id] || {}), s }; } return this; }
  go(a, b, label, kind) { this.p.go.push([a, b, label === undefined ? undefined : String(label), kind || 'good']); return this; }
  edge(a, b, kind = 'line', label, bend) { this.edges.set(a + '|' + b, [a, b, kind, label === undefined ? undefined : String(label), undefined, bend]); return this; }
  cut(a, b) { this.edges.delete(a + '|' + b); return this; }
  beat(cap, at, more = {}) {
    const p = this.p, fr = { cap, o: p.o, ...more };
    if (at !== undefined && at !== null && this.nodes.code) fr.o.code = { ...(fr.o.code || {}), at, s: more.s || '' };
    delete fr.s;
    if (!this.frames.length) fr.show = [...p.add]; else { if (p.add.size) fr.add = [...p.add]; if (p.hide.size) fr.hide = [...p.hide]; }
    if (p.go.length) fr.go = p.go;
    const f = [...this.edges.values()].map(e => { const x = [...e]; while (x.length && x[x.length - 1] === undefined) x.pop(); return x; }), k = JSON.stringify(f);
    if (k !== this.lastF) { fr.f = f.map(x => x.map(y => y ?? undefined)); this.lastF = k; }
    this.frames.push(fr);
    this.p = { o: {}, add: new Set(), hide: new Set(), go: [] };
    for (const id in this.temp) this.p.o[id] = { s: this.cur[id].s || '' };
    this.temp = {}; for (const m of this.maps || []) m.calm();
    return this;
  }
  code(x, y, w, src) { this.put('code', code(x, y, w, src)); return this; }
  tag(id, t, x, y, s) { this.put(id, { k: 'tag', t, x, y, s }); return { say: (t2, s2 = '') => this.set(id, { t: t2, s: s2 }) }; }
  var(id, l, v, x, y, w) { this.put(id, { k: 'var', l, v, x, y, w }); return { set: (v2, s = '') => this.set(id, { v: v2, s }) }; }
  out(id, l, x, y, w, n) { const lines = []; this.put(id, { k: 'out', l, x, y, w, n, lines: [] }); return { add: v => { lines.push(String(v)); this.set(id, { lines: [...lines] }); }, line: v => { lines[Math.max(0, lines.length - 1)] = String(v); this.set(id, { lines: [...lines] }); } }; }
  // array of cells, or of bars with { bar: height per unit }; cells keep their identity when they are swapped
  arr(p, vals, x, y, { w = 52, gap = 8, idx = true, bar = 0, h = 44, s } = {}) {
    const r = this, ids = vals.map((v, i) => p + i), X = i => x + i * (w + gap), v = [...vals];
    vals.forEach((val, i) => { const hh = bar ? Math.max(6, val * bar) : h; r.put(p + i, { k: bar ? 'bar' : 'cell', x: X(i), y: bar ? y - hh / 2 : y, w, h: hh, v: val, s }); if (idx) r.put(p + 'i' + i, { k: 'tag', t: String(i), x: X(i), y: bar ? y + 14 : y - h / 2 - 11, s: 'dim' }); });
    return { X, y, v, w, bar, n: vals.length, id: i => ids[i],
      mark(i, s = '') { (Array.isArray(i) ? i : [i]).forEach(k => r.set(ids[k], { s })); return this; },
      hot(i, s) { (Array.isArray(i) ? i : [i]).forEach(k => r.hot(ids[k], s)); return this; },
      put(i, val, s) { v[i] = val; r.set(ids[i], { v: val, ...(bar ? { h: Math.max(6, val * bar), y: y - Math.max(6, val * bar) / 2 } : {}), ...(s !== undefined ? { s } : {}) }); return this; },
      swap(i, j) { [ids[i], ids[j]] = [ids[j], ids[i]]; [v[i], v[j]] = [v[j], v[i]]; r.set(ids[i], { x: X(i) }); r.set(ids[j], { x: X(j) }); return this; },
      drop() { r.del(...ids, ...ids.map((_, i) => p + 'i' + i)); return this; } };
  }
  // pointer below an array; row 1 sits one line lower so that two pointers can meet
  ptr(id, l, a, i, row = 0, s) { const y = a.bar ? a.y + 42 + row * 32 : a.y + 42 + row * 32; this.put(id, { k: 'ptr', l, x: a.X(i), y, s }); return { to: j => this.set(id, { x: a.X(j) }), i }; }
  // pile of cells, newest on top
  stack(p, l, x, y, w = 90, h = 34) {
    const r = this, st = []; let n = 0; r.put(p + '_l', { k: 'tag', t: l, x, y: y + h / 2 + 14 });
    return { st, push(v, s = '') { const id = p + n++; r.put(id, { k: 'cell', x, y: y - st.length * (h + 5), w, h, v, s }); st.push({ id, v }); return id; }, pop() { const e = st.pop(); r.del(e.id); return e.v; }, top: () => st[st.length - 1], hot(s) { if (st.length) r.hot(st[st.length - 1].id, s); }, set(v, s) { const e = st[st.length - 1]; e.v = v; r.set(e.id, { v, ...(s !== undefined ? { s } : {}) }); } };
  }
  // queue / deque: front at the left
  queue(p, l, x, y, w = 48, gap = 6) {
    const r = this, q = []; let n = 0; r.put(p + '_l', { k: 'tag', t: l, x: x - w / 2 + l.length * 3.65, y: y - 36 });
    const lay = () => q.forEach((e, i) => r.set(e.id, { x: x + i * (w + gap) }));
    return { q, offer(v, s = '') { const id = p + n++; q.push({ id, v }); r.put(id, { k: 'cell', x: x + (q.length - 1) * (w + gap), y, w, h: 38, v, s }); return id; }, poll() { const e = q.shift(); r.del(e.id); lay(); return e.v; }, pollLast() { const e = q.pop(); r.del(e.id); return e.v; }, first: () => q[0], last: () => q[q.length - 1],
      remove(v) { const i = q.findIndex(e => e.v === v); r.del(q[i].id); q.splice(i, 1); lay(); }, sort(f) { q.sort((a, b) => f(a.v, b.v)); lay(); } };
  }
  // key → value panel; changed rows are marked for one beat
  map(id, l, x, y, w = 190, rows = []) {
    const r = this, m = new Map(rows), hi = {}; const paint = () => r.set(id, { rows: [...m].map(([k, v]) => [String(k), String(v), hi[k] || '']) });
    r.put(id, { k: 'frame', l, x, y, w, rows: [...m].map(([k, v]) => [String(k), String(v), '']) }); r.cur[id].top = y;
    const o = { m, get: k => m.get(k), has: k => m.has(k), set(k, v, s = 'good') { m.set(k, v); hi[k] = s; paint(); return o; }, del(k) { m.delete(k); paint(); return o; }, mark(k, s = 'good') { if (m.has(k)) hi[k] = s; paint(); return o; }, calm() { if (Object.keys(hi).length) { for (const k in hi) delete hi[k]; paint(); } } };
    (r.maps ??= []).push(o); return o;
  }
  grid(p, rows, x, y, { w = 44, h = 40, gap = 4 } = {}) {
    const r = this, id = (i, j) => `${p}${i}_${j}`; rows.forEach((row, i) => row.forEach((v, j) => r.put(id(i, j), { k: 'cell', x: x + j * (w + gap), y: y + i * (h + gap), w, h, v })));
    return { id, set: (i, j, v, s) => r.set(id(i, j), { v, ...(s !== undefined ? { s } : {}) }), mark: (i, j, s = '') => r.set(id(i, j), { s }), hot: (i, j, s) => r.hot(id(i, j), s), X: j => x + j * (w + gap), Y: i => y + i * (h + gap) };
  }
  // binary tree drawn from real nodes { v, l, r, c?: 'red' | 'black' }; sync(root) moves, adds and removes dots
  tree(p, x, y, w, dy = 72, { r: rad = 21, key = n => n.v } = {}) {
    const r = this, id = n => p + (n.id ??= key(n)); let have = new Set();
    return { id, sync(root) {
      const order = [], walk = (n, d) => { if (!n) return; walk(n.l, d + 1); order.push([n, d]); walk(n.r, d + 1); }; walk(root, 0);
      const now = new Set(), m = order.length;
      for (const k of [...r.edges.keys()]) { const [a, b] = k.split('|'); if (have.has(a) && have.has(b)) r.edges.delete(k); }
      order.forEach(([n, d], i) => { const nx = m === 1 ? x : x - w / 2 + (i + .5) * w / m, ny = y + d * dy, q = id(n), def = { x: Math.round(nx), y: ny, v: n.v, ...(n.c ? { c: n.c } : {}) }; now.add(q); if (r.shown.has(q)) r.set(q, def); else r.put(q, { k: 'dot', r: rad, ...def }); });
      for (const q of have) if (!now.has(q)) r.del(q);
      order.forEach(([n]) => { for (const c of [n.l, n.r]) if (c) r.edge(id(n), id(c)); }); have = now;
    }, hot(n, s) { r.hot(id(n), s); }, mark(n, s = '') { r.set(id(n), { s }); }, sub(n, t) { r.set(id(n), { sub: String(t) }); } };
  }
  // tree or forest with any number of children: { id, v, ch: [], e?: label of the edge from the parent, k?: 'cell' }; up: arrows from child to parent
  nary(p, x, y, w, dy = 72, { r: rad = 20, up = false } = {}) {
    const r = this, id = n => p + n.id; let have = new Set();
    return { id, sync(...roots) {
      const all = []; let slot = 0; const lay = (n, d, par) => { const e = { n, d, par }; all.push(e); const xs = (n.ch || []).map(c => lay(c, d + 1, n)); return e.x = xs.length ? (xs[0] + xs[xs.length - 1]) / 2 : slot++; }; roots.forEach(n => lay(n, 0));
      for (const k of [...r.edges.keys()]) { const [a, b] = k.split('|'); if (have.has(a) && have.has(b)) r.edges.delete(k); }
      const now = new Set(); for (const { n, d, x: s } of all) { const q = id(n), def = { x: Math.round(x - w / 2 + (s + .5) * w / slot), y: y + d * dy, v: n.v }; now.add(q); if (r.shown.has(q)) r.set(q, def); else r.put(q, n.k ? { k: 'cell', h: 32, w: 60, ...(n.w ? { w: n.w } : {}), ...def } : { k: 'dot', r: rad, ...def }); }
      for (const q of have) if (!now.has(q)) r.del(q);
      for (const { n, par } of all) if (par) up ? r.edge(id(n), id(par), 'ref>') : r.edge(id(par), id(n), 'line', n.e); have = now;
    }, hot: (n, s) => r.hot(id(n), s), mark: (n, s = '') => r.set(id(n), { s }), sub: (n, t) => r.set(id(n), { sub: String(t) }) };
  }
  // binary heap: dots as a tree, the same values below as an array; ids travel with the values
  heap(p, x, y, w, dy, ay, cap, { ax = x - w / 2, less = (a, b) => a < b, show = v => v, cw = 52 } = {}) {
    const r = this, h = []; let n = 0; const pos = i => { const d = Math.floor(Math.log2(i + 1)), k = i + 1 - 2 ** d; return { x: Math.round(x - w / 2 + (k + .5) * w / 2 ** d), y: y + d * dy }; };
    const cells = ay ? r.arr(p + 'c', Array(cap).fill(''), ax + cw / 2, ay, { w: cw }) : null;
    const lay = () => { for (const k of [...r.edges.keys()]) if (k.startsWith(p + 'd')) r.edges.delete(k); h.forEach((e, i) => { r.set(e.id, pos(i)); if (i) r.edge(h[(i - 1) >> 1].id, e.id); }); if (cells) for (let i = 0; i < cap; i++) { const v = i < h.length ? show(h[i].v) : ''; if (cells.v[i] !== v) cells.put(i, v); } };
    const o = { h, cells, top: () => h[0]?.v, less, hot(i, s) { r.hot(h[i].id, s); if (cells) cells.hot(i, s); }, swap(i, j) { [h[i], h[j]] = [h[j], h[i]]; lay(); r.hot([h[i].id, h[j].id]); },
      push(v) { const id = p + 'd' + n++; h.push({ id, v }); r.put(id, { k: 'dot', r: 22, ...pos(h.length - 1), v: show(v) }); lay(); return id; },
      up(cap, at) { let i = h.length - 1; while (i && less(h[i].v, h[(i - 1) >> 1].v)) { const q = (i - 1) >> 1; o.swap(i, q); if (cap) r.beat(cap(show(h[q].v), show(h[i].v)), at, { t: 1500 }); i = q; } },
      down(i, cap, at) { for (;;) { let c = 2 * i + 1; if (c >= h.length) break; if (c + 1 < h.length && less(h[c + 1].v, h[c].v)) c++; if (!less(h[c].v, h[i].v)) break; o.swap(i, c); if (cap) r.beat(cap(show(h[c].v), show(h[i].v)), at, { t: 1500 }); i = c; } },
      take() { const e = h[0], l = h.pop(); if (h.length) h[0] = l; r.del(e.id); lay(); return e.v; } };
    return o;
  }
  // graph: pos { A: [x, y] }, edges [[a, b, weight?]]
  graph(p, pos, edges, { dir = false, r: rad = 22 } = {}) {
    const r = this, K = dir ? '>' : '', base = new Map(); for (const k in pos) r.put(p + k, { k: 'dot', r: rad, x: pos[k][0], y: pos[k][1], v: k });
    const find = (a, b) => base.has(a + '|' + b) ? [a, b] : [b, a];
    for (const [a, b, w] of edges) { base.set(a + '|' + b, w); r.edge(p + a, p + b, 'line' + K, w); }
    return { id: k => p + k, mark: (k, s = '') => r.set(p + k, { s }), hot: (k, s) => r.hot(p + k, s), sub: (k, t) => r.set(p + k, { sub: String(t) }), edge(a, b, kind = 'line') { const [x, y] = find(a, b); r.edge(p + x, p + y, kind + K, base.get(x + '|' + y)); }, cut(a, b) { const [x, y] = find(a, b); r.cut(p + x, p + y); } };
  }
  // singly linked list: boxes with arrows
  list(p, vals, x, y, { step = 86, w = 50 } = {}) {
    const r = this, X = i => x + i * step; vals.forEach((v, i) => r.put(p + i, { k: 'cell', x: X(i), y, w, v })); for (let i = 1; i < vals.length; i++) r.edge(p + (i - 1), p + i, 'ref>');
    return { X, y, w, id: i => p + i, n: vals.length, link: (i, j, kind = 'ref', bend) => r.edge(p + i, p + j, kind + '>', undefined, bend), cut: (i, j) => r.cut(p + i, p + j), mark: (i, s = '') => r.set(p + i, { s }), hot: (i, s) => r.hot(p + i, s) };
  }
}
