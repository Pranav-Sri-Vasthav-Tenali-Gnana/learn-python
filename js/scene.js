// SVG scene renderer: nodes persist between steps and animate to new states; flows are redrawn.
const NS = 'http://www.w3.org/2000/svg';
export const W = 1000, H = 520;

export const ICONS = {
  server: 'M4 4h16v6H4zM4 14h16v6H4zM8 7h.01M8 17h.01',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
  doc: 'M6 2h9l5 5v15H6zM14 2v6h6M9 13h8M9 17h6',
  db: 'M4 6c0-2 16-2 16 0v12c0 2-16 2-16 0zM4 6c0 2 16 2 16 0M4 12c0 2 16 2 16 0',
  llm: 'M12 3l2.2 5.3L20 9l-4.4 3.8L17 19l-5-3-5 3 1.4-6.2L4 9l5.8-.7z',
  tool: 'M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-5-5',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1',
  shield: 'M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z',
  chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  bolt: 'M13 2L4 14h7l-1 8 9-12h-7z',
  graph: 'M6 6a2 2 0 1 0 0-.1M18 6a2 2 0 1 0 0-.1M12 18a2 2 0 1 0 0-.1M7.5 7.5l3.5 8.5M16.5 7.5L13 16M8 6h8',
  code: 'M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16',
  chat: 'M4 5h16v11H9l-5 4z',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  lock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4',
  globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
  layers: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5',
  filter: 'M3 4h18l-7 9v6l-4 2v-8z',
  check: 'M4 12l5 5L20 6',
  x: 'M6 6l12 12M18 6L6 18',
  chip: 'M7 7h10v10H7zM10 2v5M14 2v5M10 17v5M14 17v5M2 10h5M2 14h5M17 10h5M17 14h5',
  cut: 'M6 9a3 3 0 1 0 0-.1M6 21a3 3 0 1 0 0-.1M8.5 7.5L20 18M8.5 16.5L20 6',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  dollar: 'M12 2v20M17 6H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6',
  route: 'M6 19a2 2 0 1 0 0-.1M18 5a2 2 0 1 0 0-.1M6 17V9a4 4 0 0 1 4-4h6M18 7v8a4 4 0 0 1-4 4H8',
  brain: 'M9 3a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 3 3h1V3zM15 3a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-3 3h-1V3z',
  flag: 'M5 21V4M5 4h11l-2 4 2 4H5',
  key: 'M8 15a4 4 0 1 0 0-.1M11 12l9-9M17 6l3 3',
  folder: 'M3 6h6l2 2h10v11H3z',
  play: 'M7 4l13 8-13 8z',
  bug: 'M8 9h8v8a4 4 0 0 1-8 0zM9 9V7a3 3 0 0 1 6 0v2M4 13h4M16 13h4M5 19l3-2M19 19l-3-2',
  scale: 'M12 3v18M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z',
  sparkle: 'M12 2v6M12 16v6M2 12h6M16 12h6M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3',
};
// Names used by lessons that share a drawing with another icon.
const ALIAS = { alert: 'flag', arrow: 'route', bell: 'chat', book: 'doc', box: 'grid', branch: 'route', cloud: 'globe', cpu: 'chip', disk: 'db', file: 'doc', gauge: 'chart', hash: 'grid', inbox: 'folder', link: 'route', list: 'doc', loop: 'gear', memory: 'chip', net: 'globe', plug: 'bolt', power: 'bolt', queue: 'layers', refresh: 'gear', spark: 'sparkle', tag: 'flag', text: 'doc', users: 'user', warn: 'flag' };
for (const a in ALIAS) ICONS[a] ??= ICONS[ALIAS[a]];
// Plain connections of the animated scenes (tree edges, references): no running dots. A trailing '>' adds an arrowhead.
const PLAIN = new Set(['line', 'hot', 'ok', 'cut', 'ref']);
const CHIPC = ['#2dd4bf', '#a78bfa', '#fbbf24', '#60a5fa', '#f472b6', '#4ade80', '#fb923c'];

const el = (tag, attrs = {}, parent) => {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) if (attrs[k] !== undefined && attrs[k] !== null) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
};
const txt = (parent, x, y, s, cls, anchor = 'middle') => { const t = el('text', { x, y, class: cls, 'text-anchor': anchor }, parent); t.textContent = s; return t; };

function wrap(s, max) {
  const out = [];
  for (const para of String(s).split('\n')) {
    const indent = para.match(/^ */)[0];        // keep code indentation (rendered with white-space: pre)
    let line = '';
    for (const w of para.trim().split(' ')) {
      if ((line + ' ' + w).trim().length + indent.length > max) { if (line) out.push(indent + line); line = w; } else line = (line + ' ' + w).trim();
    }
    out.push(indent + line);
  }
  return out;
}

// UML class boxes: l = name, sub = stereotype («interface», «abstract», «enum») or plain subtitle, fs = fields, ms = methods
function classStereo(n) { return /^«/.test(n.sub || '') ? n.sub : ''; }

export function size(n) {
  switch (n.k) {
    // shapes of the animated scenes (js/plays, helpers in js/plays/kit.js)
    case 'code': return [n.w || 430, n.lines.length * 20 + 34];
    case 'var': return [n.w || 92, 50];
    case 'cell': return [n.w || 52, n.h || 44];
    case 'dot': return [(n.r || 21) * 2, (n.r || 21) * 2];
    case 'bar': return [n.w || 40, n.h];
    case 'ptr': return [Math.max(30, String(n.l).length * 7.4 + 10), 32];
    case 'frame': return [n.w || 190, 30 + Math.max(1, n.rows.length) * 21];
    case 'out': return [n.w || 200, (n.n || 3) * 17 + 30];
    case 'tag': return [String(n.t).length * 7.3 + 4, 18];
    case 'user': return [n.w || 130, n.h || 70];
    case 'chips': return [n.w || 420, n.h || chipsLayout(n).h];
    case 'text': { const w = n.w || 260; return [w, n.h || wrap(n.t || '', Math.floor((w - 22) / 6.9)).length * 16 + 22]; }
    case 'plot': return [n.w || 260, n.h || 200];
    case 'class': { const st = classStereo(n); return [n.w || 200, n.h || 30 + (st ? 13 : 0) + Math.max(1, (n.fs || []).length) * 14 + Math.max(1, (n.ms || []).length) * 14 + 18]; }
    default: return [n.w || 150, n.h || 62];
  }
}

function chipsLayout(n) {
  const w = n.w || 420, items = n.c || [];
  let x = 0, y = 0; const pos = [];
  for (const c of items) {
    const cw = String(c).length * 7 + 14;
    if (x + cw > w && x > 0) { x = 0; y += 28; }
    pos.push([x, y, cw]); x += cw + 6;
  }
  return { pos, h: y + 24 };
}

export class Scene {
  // opts.arrows: draw an arrowhead at the target end of every flow (used by guided projects).
  constructor(svg, opts = {}) {
    this.svg = svg;
    this.arrows = !!opts.arrows;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.classList.add('scene');
    const defs = el('defs', {}, svg);
    if (this.arrows) for (const k of ['good', 'bad', 'acc2', 'dim', 'warn', 'plain', 'line', 'hot', 'ok', 'cut', 'ref']) {
      const m = el('marker', { id: 'arr-' + k, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, defs);
      el('path', { d: 'M0,0 L10,5 L0,10 z', class: 'arrow ' + k }, m);
    }
    const pat = el('pattern', { id: 'dots', width: 22, height: 22, patternUnits: 'userSpaceOnUse' }, defs);
    el('circle', { cx: 1, cy: 1, r: 1.1, fill: 'var(--grid)' }, pat);
    el('rect', { width: W, height: H, fill: 'url(#dots)' }, svg);
    this.edgeLayer = el('g', {}, svg);
    this.nodeLayer = el('g', {}, svg);
    this.tokenLayer = el('g', {}, svg);
    this.nodes = {};
    this.uid = 0;
  }

  render(defs, state, instant = false) {
    this.svg.classList.toggle('notrans', instant);
    const shown = new Set(state.show || Object.keys(defs));
    // nodes of another scene (an animated step has its own set) fade out and go
    for (const id of Object.keys(this.nodes)) if (!(id in defs)) { const g = this.nodes[id]; delete this.nodes[id]; g.setAttribute('class', 'n-g hid'); setTimeout(() => g.remove(), instant ? 0 : 500); }
    // nodes
    for (const id of Object.keys(defs)) {
      const d = { ...defs[id], ...(state.n?.[id] || {}) };
      let g = this.nodes[id];
      if (!g) {
        g = el('g', { class: 'n-g hid' }, this.nodeLayer);
        g.style.transform = `translate(${d.x}px,${d.y}px) scale(.85)`;
        this.nodes[id] = g;
      }
      const vis = shown.has(id);
      const key = JSON.stringify(d);
      if (g._key !== key) { this.drawNode(g, d); g._key = key; }
      g.setAttribute('class', `n-g ${d.s || ''} ${vis ? '' : 'hid'}`);
      if (instant) g.style.transition = 'none'; else g.style.transition = '';
      g.style.transform = `translate(${d.x}px,${d.y}px) scale(${vis ? 1 : .85})`;
      g._d = d;
    }
    if (instant) void this.svg.getBoundingClientRect();
    // flows
    // Several flows between the same two nodes (either direction) bow apart instead of overlapping.
    const live = (state.f || []).filter(([a, b]) => this.nodes[a]?._d && this.nodes[b]?._d && shown.has(a) && shown.has(b));
    const pairKey = ([a, b]) => a < b ? a + '|' + b : b + '|' + a, groups = {};
    for (const f of live) (groups[pairKey(f)] = groups[pairKey(f)] || []).push(f);
    // unchanged flows keep running instead of restarting on every frame
    const ek = JSON.stringify(live.map(f => [f, ...[f[0], f[1]].flatMap(k => { const d = this.nodes[k]._d; return [d.x, d.y, ...size(d)]; })]));
    if (ek === this.edgeKey) return;
    this.edgeKey = ek; this.edgeLayer.innerHTML = '';
    for (const f of live) {
      const [a, b, kind = 'good', label, both, ownBend] = f;
      const g = groups[pairKey(f)], k = g.indexOf(f), n = g.length;
      let bend = n > 1 ? (k - (n - 1) / 2) : 0;
      if (bend && a > b) bend = -bend;          // same side regardless of direction
      this.drawEdge(this.nodes[a]._d, this.nodes[b]._d, kind, label, both === 'both', ownBend ?? bend);
    }
  }

  // Curve from the border of box A to the border of box B.
  route(A, B, bend = 0, plain = false) {
    const [aw, ah] = size(A), [bw, bh] = size(B);
    const clip = (n, w, h, tx, ty) => {
      const dx = tx - n.x, dy = ty - n.y;
      if (n.k === 'dot') { const q = (w / 2 + 2) / (Math.hypot(dx, dy) || 1); return [n.x + dx * q, n.y + dy * q]; }
      const s = Math.min(Math.abs((w / 2 + 6) / (dx || 1e-6)), Math.abs((h / 2 + 6) / (dy || 1e-6)));
      return [n.x + dx * s, n.y + dy * s];
    };
    const [x1, y1] = clip(A, aw, ah, B.x, B.y), [x2, y2] = clip(B, bw, bh, A.x, A.y);
    const horiz = Math.abs(x2 - x1) > Math.abs(y2 - y1);
    if (plain || A.k === 'dot' || B.k === 'dot') { // straight, or one even bow
      const l = Math.hypot(x2 - x1, y2 - y1) || 1, ox = -(y2 - y1) / l * bend * 60, oy = (x2 - x1) / l * bend * 60;
      return { d: `M${x1},${y1} Q${(x1 + x2) / 2 + ox},${(y1 + y2) / 2 + oy} ${x2},${y2}`, x1, y1, x2, y2, horiz, ah, bh, midShift: [ox / 2, oy / 2] };
    }
    const k = 0.45;
    // bend: perpendicular offset (in units of 34px) of both control points, for parallel flows
    const len0 = Math.hypot(x2 - x1, y2 - y1) || 1, px = -(y2 - y1) / len0 * bend * 34, py = (x2 - x1) / len0 * bend * 34;
    const d = horiz
      ? `M${x1},${y1 + py * 0.5} C${x1 + (x2 - x1) * k + px},${y1 + py} ${x2 - (x2 - x1) * k + px},${y2 + py} ${x2},${y2 + py * 0.5}`
      : `M${x1 + px * 0.5},${y1} C${x1 + px},${y1 + (y2 - y1) * k + py} ${x2 + px},${y2 - (y2 - y1) * k + py} ${x2 + px * 0.5},${y2}`;
    return { d, x1, y1, x2, y2, horiz, ah, bh, midShift: [px * 0.75, py * 0.75] };
  }

  // A value travelling from one box to another; returns a function that places it (0 = start, 1 = arrived).
  token(from, to, label, kind = 'good') {
    const a = this.nodes[from], b = this.nodes[to]; if (!a?._d || !b?._d) return () => {};
    const p = el('path', { d: this.route(a._d, b._d).d, class: 'tk-path ' + kind }, this.tokenLayer), len = p.getTotalLength();
    const g = el('g', { class: 'tk ' + kind }, this.tokenLayer), w = Math.max(20, String(label ?? '').length * 7.2 + 16);
    el('rect', { x: -w / 2, y: -11, width: w, height: 22, rx: 11 }, g); if (label !== undefined) txt(g, 0, 4, label, 'tk-t');
    return q => { const e = q < .5 ? 2 * q * q : 1 - (2 - 2 * q) ** 2 / 2, pt = p.getPointAtLength(len * e); g.setAttribute('transform', `translate(${pt.x},${pt.y})`); g.style.opacity = q >= 1 ? 0 : 1; };
  }
  clearTokens() { this.tokenLayer.innerHTML = ''; }

  drawEdge(A, B, kind, label, both = false, bend = 0) {
    const head = kind.endsWith('>'); kind = kind.replace('>', '');
    const { d, x1, y1, x2, y2, horiz, ah, bh, midShift } = this.route(A, B, bend, PLAIN.has(kind));
    const id = 'p' + (++this.uid);
    const g = el('g', { class: 'fadein' }, this.edgeLayer);
    const pa = { d, id, class: 'edge ' + kind };
    if (this.arrows && (head || !PLAIN.has(kind))) { pa['marker-end'] = `url(#arr-${['good', 'bad', 'acc2', 'dim', 'warn'].includes(kind) || PLAIN.has(kind) ? kind : 'plain'})`; if (both) pa['marker-start'] = pa['marker-end']; }
    el('path', pa, g);
    if (kind !== 'dim' && !PLAIN.has(kind)) {
      const len = Math.hypot(x2 - x1, y2 - y1);
      const dur = Math.max(1.1, len / 170);
      for (let i = 0; i < 3; i++) {
        const c = el('circle', { r: 4, class: 'dotp ' + kind }, g);
        const am = el('animateMotion', { dur: dur + 's', repeatCount: 'indefinite', begin: -(i * dur / 3) + 's' }, c);
        el('mpath', { href: '#' + id }, am);
      }
    }
    if (label) {
      const w = label.length * 6.4 + 12, mx = (x1 + x2) / 2 + midShift[0];
      // A label in a row of boxes is often covered by one of them (small gap, or a box between the two ends): put it just above
      // the boxes, or below them for the second of two parallel flows.
      const covered = n => { const [nw, nh] = size(n), y = (y1 + y2) / 2 + midShift[1]; return Math.abs(n.x - mx) < (nw + w) / 2 - 6 && Math.abs(n.y - y) < nh / 2 + 7; };
      const tight = horiz && Math.abs(A.y - B.y) < 20 && Object.values(this.nodes).some(g => g._d && !g.classList.contains('hid') && covered(g._d));
      const my = !tight ? (y1 + y2) / 2 + midShift[1] : midShift[1] > 0 ? Math.max(A.y + ah / 2, B.y + bh / 2) + 13 : Math.min(A.y - ah / 2, B.y - bh / 2) - 13;
      el('rect', { x: mx - w / 2, y: my - 9, width: w, height: 18, rx: 5, class: 'e-label-bg' }, g);
      txt(g, mx, my + 4, label, 'e-label');
    }
  }

  // Shapes of the animated scenes. A changed value flashes; the marker of a code panel slides to the new line.
  drawPlay(g, d, w, h) {
    const x0 = -w / 2, y0 = -h / 2, flash = (e, was, now) => { if (was !== undefined && String(was) !== String(now)) e.classList.add('fresh'); };
    const col = d.s === 'bad' ? 'var(--bad)' : d.s === 'good' ? 'var(--good)' : d.s === 'hot' ? 'var(--warn)' : d.s === 'acc2' ? 'var(--acc2)' : 'var(--line2)';
    if (d.k === 'code') {
      const key = JSON.stringify([d.lines, w]);
      if (g._code !== key) {
        g.innerHTML = ''; g._code = key;
        el('rect', { x: x0, y: y0, width: w, height: h, rx: 10, class: 'bubble' }, g);
        g._bar = el('rect', { x: x0 + 5, y: y0 + 15, width: w - 10, height: 20, rx: 5, class: 'cbar' }, g);
        d.lines.forEach((ln, i) => { txt(g, x0 + 24, y0 + 29 + i * 20, i + 1, 'c-no', 'end'); txt(g, x0 + 34, y0 + 29 + i * 20, ln, 'c-ln', 'start'); });
      }
      g._bar.setAttribute('class', 'cbar ' + (d.s || '')); g._bar.style.opacity = d.at >= 0 ? 1 : 0;
      if (d.at >= 0) g._bar.style.transform = `translateY(${d.at * 20}px)`;
      return;
    }
    g._code = null; const was = g._was || {}; g._was = d; g.innerHTML = '';
    if (d.k === 'dot') {
      const c = el('circle', { r: w / 2, class: 'n-box' + (d.c ? ' rb-' + d.c : ''), style: d.s && d.s !== 'dim' ? `stroke:${col};stroke-width:3${d.c ? '' : `;fill:color-mix(in srgb,${col} 26%,var(--node))`}` : null }, g);
      const t = txt(g, 0, 5, d.v ?? '', 'pv'), need = String(d.v ?? '').length * 9; if (need > w - 8) t.style.fontSize = (15 * (w - 8) / need).toFixed(1) + 'px'; if (d.c) t.style.fill = '#fff';
      if (d.sub !== undefined && d.sub !== '') txt(g, 0, w / 2 + 14, d.sub, 'p-sub');
      if (was.k === 'dot') flash(c, was.v, d.v);
    } else if (d.k === 'bar') {
      const r = el('rect', { x: x0, y: y0, width: w, height: h, rx: 5, class: 'p-bar', style: d.s && d.s !== 'dim' ? `fill:${col}` : d.c ? `fill:${d.c}` : null }, g);
      txt(g, 0, y0 - 6, d.v ?? '', 'pv'); if (was.k === 'bar') flash(r, was.v, d.v);
    } else if (d.k === 'var' || d.k === 'cell') {
      const isVar = d.k === 'var', pic = d.pic, sty = `stroke:${col}${d.s && d.s !== 'dim' ? `;fill:color-mix(in srgb,${col} 16%,var(--node))` : ''}`;
      // pic: a drawing above the text (db = a drum, file = a sheet, otherwise one of ICONS)
      const r = pic === 'db' ? el('path', { d: `M${x0},${y0 + 9} a${w / 2},9 0 0 1 ${w},0 v${h - 18} a${w / 2},9 0 0 1 ${-w},0 z`, class: 'n-box', style: sty }, g) : pic === 'file' ? el('path', { d: `M${x0 + 6},${y0} h${w - 22} l16,16 v${h - 22} a6,6 0 0 1 -6,6 h${12 - w} a6,6 0 0 1 -6,-6 v${12 - h} a6,6 0 0 1 6,-6 z`, class: 'n-box', style: sty }, g) : el('rect', { x: x0, y: y0, width: w, height: h, rx: pic ? 14 : 8, class: 'n-box', style: sty }, g);
      if (pic === 'db') el('path', { d: `M${x0},${y0 + 9} a${w / 2},9 0 0 0 ${w},0`, fill: 'none', style: `stroke:${col}` }, g);
      else if (pic === 'file') el('path', { d: `M${w / 2 - 16},${y0} v16 h16 M${x0 + 14},${y0 + 18} h${w * .4} M${x0 + 14},${y0 + 28} h${w * .55}`, fill: 'none', style: `stroke:${col};opacity:.6` }, g);
      else if (pic) el('path', { d: ICONS[pic], class: 'n-ico', transform: `translate(-16.8,${y0 + 9}) scale(1.4)`, style: `stroke:${d.s ? col : 'var(--acc)'}` }, g);
      if (isVar) txt(g, x0 + 8, y0 + 14, d.l, 'n-sub', 'start');
      else if (d.i !== undefined) txt(g, 0, -h / 2 - 6, d.i, 'n-sub');
      const t = txt(g, 0, isVar ? 14 : pic ? h / 2 - (pic === 'db' ? 22 : 15) : 5, d.v ?? '', 'pv'), need = String(d.v ?? '').length * 9; if (need > w - 10) t.style.fontSize = (15 * (w - 10) / need).toFixed(1) + 'px';
      if (was.k === d.k) flash(r, was.v, d.v);
    } else if (d.k === 'ptr') {
      el('path', { d: 'M0,-16 L7,-5 L-7,-5 z', style: `fill:${d.s ? col : 'var(--warn)'}` }, g); txt(g, 0, 10, d.l, 'p-l').style.fill = d.s ? col : 'var(--warn)';
    } else if (d.k === 'frame') {
      el('rect', { x: x0, y: y0, width: w, height: h, rx: 8, class: 'n-box', style: `stroke:${col}` }, g);
      txt(g, x0 + 10, y0 + 17, d.l, 'n-label', 'start');
      el('line', { x1: x0, x2: x0 + w, y1: y0 + 25, y2: y0 + 25, stroke: 'var(--line2)' }, g);
      const old = Object.fromEntries((was.k === 'frame' && was.l === d.l ? was.rows : []).map(r => [r[0], r[1]]));
      d.rows.forEach(([n, v, s], i) => {
        const y = y0 + 40 + i * 21, bg = el('rect', { x: x0 + 3, y: y - 11, width: w - 6, height: 19, rx: 4, class: 'p-row ' + (s || '') }, g);
        flash(bg, old[n], v); txt(g, x0 + 10, y + 3, n, 'c-ln', 'start'); txt(g, x0 + w - 10, y + 3, v ?? '', 'c-ln', 'end');
      });
    } else if (d.k === 'out') {
      el('rect', { x: x0, y: y0, width: w, height: h, rx: 8, class: 'p-out' }, g); txt(g, x0 + 10, y0 + 14, d.l || 'OUTPUT', 'n-sub', 'start');
      const from = Math.max(0, d.lines.length - (d.n || 3)), n0 = was.k === 'out' ? was.lines.length : d.lines.length;
      d.lines.slice(from).forEach((ln, i) => { const t = txt(g, x0 + 10, y0 + 32 + i * 17, ln, 'c-ln', 'start'); if (from + i >= n0) t.classList.add('fadein'); if (/^✗/.test(ln)) t.style.fill = 'var(--bad)'; });
    } else { const t = txt(g, 0, 5, d.t, 'p-tag'); if (d.s && d.s !== 'dim') t.style.fill = col; }
  }

  drawNode(g, d) {
    if (['code', 'var', 'cell', 'dot', 'bar', 'ptr', 'frame', 'out', 'tag'].includes(d.k)) return this.drawPlay(g, d, ...size(d));
    g._code = g._was = null;
    g.innerHTML = '';
    const [w, h] = size(d);
    const x0 = -w / 2, y0 = -h / 2;
    if (d.k === 'chips') return this.drawChips(g, d, w, h);
    if (d.k === 'text') return this.drawText(g, d, w, h);
    if (d.k === 'plot') return this.drawPlot(g, d, w, h);
    if (d.k === 'class') return this.drawClass(g, d, w, h);
    if (d.k === 'user') {
      const n = d.n || 3;
      for (let i = 0; i < n; i++) {
        const cx = (i - (n - 1) / 2) * 26, col = CHIPC[i % CHIPC.length];
        el('circle', { cx, cy: -16, r: 8, fill: col, opacity: .9 }, g);
        el('path', { d: `M${cx - 11},${10} a11 11 0 0 1 22 0 z`, fill: col, opacity: .75 }, g);
      }
      txt(g, 0, 30, d.l || 'Users', 'n-label');
      if (d.sub) txt(g, 0, 45, d.sub, 'n-sub');
      return;
    }
    // shadow / depth
    el('rect', { x: x0 + 4, y: y0 + 6, width: w, height: h, rx: 12, fill: 'rgba(0,0,0,.18)' }, g);
    if (d.k === 'db') {
      el('path', { d: `M${x0},${y0 + 10} a${w / 2},10 0 0 1 ${w},0 v${h - 20} a${w / 2},10 0 0 1 ${-w},0 z`, class: 'n-box' }, g);
      el('path', { d: `M${x0},${y0 + 10} a${w / 2},10 0 0 0 ${w},0`, fill: 'none', class: 'n-box' }, g);
    } else if (d.k === 'doc') {
      el('path', { d: `M${x0},${y0} h${w - 16} l16,16 v${h - 16} h${-w} z`, class: 'n-box' }, g);
    } else {
      el('rect', { x: x0, y: y0, width: w, height: h, rx: 12, class: 'n-box' }, g);
      el('rect', { x: x0 + 1, y: y0 + 1, width: w - 2, height: 5, rx: 3, class: 'n-top' }, g);
    }
    const hasIco = d.i && ICONS[d.i];
    const tx = hasIco ? x0 + 44 : 0, anchor = hasIco ? 'start' : 'middle';
    if (hasIco) {
      const ig = el('g', { transform: `translate(${x0 + 12},${-12})` }, g);
      el('path', { d: ICONS[d.i], class: 'n-ico' }, ig);
    }
    // IBM Plex Mono is 0.6 em wide: a label or subtitle that is too long for its box wraps (subtitle, two lines) and then shrinks
    const room = hasIco ? w - 52 : w - 16, fit = (t, s, px) => { const need = s.length * px * .6; if (need > room) t.style.fontSize = (px * room / need).toFixed(2) + 'px'; };
    const lines = String(d.l || '').split('\n');
    const baseY = d.sub ? -3 - (lines.length - 1) * 7 : 5 - (lines.length - 1) * 7;
    let sub = d.sub ? [String(d.sub)] : [];
    if (sub.length && sub[0].length * 6.3 > room && lines.length === 1 && h >= 60) {
      const words = sub[0].split(' '); let best = null;
      for (let k = 1; k < words.length; k++) { const two = [words.slice(0, k).join(' '), words.slice(k).join(' ')], len = Math.max(two[0].length, two[1].length); if (!best || len < best.len) best = { two, len }; }
      if (best) sub = best.two;
    }
    const up = sub.length > 1 ? 6 : 0;
    lines.forEach((ln, i) => fit(txt(g, tx, baseY - up + i * 15, ln, 'n-label', anchor), ln, 13));
    sub.forEach((ln, i) => fit(txt(g, tx, baseY - up + lines.length * 15 - 1 + i * 12, ln, 'n-sub', anchor), ln, 10.5));
    // pill above (spec) and meter
    let py = y0 - 14;
    if (d.v !== undefined) {
      const pw = 96;
      el('rect', { x: -pw / 2, y: py - 11, width: pw, height: 22, rx: 11, class: 'pill' }, g);
      el('rect', { x: -pw / 2 + 10, y: py - 3, width: 40, height: 6, rx: 3, class: 'meter-bg' }, g);
      const v = typeof d.v === 'number' ? d.v : 0;
      const col = d.v === 'DOWN' || v >= 90 ? 'var(--bad)' : v >= 70 ? 'var(--warn)' : 'var(--good)';
      el('rect', { x: -pw / 2 + 10, y: py - 3, width: Math.max(2, 40 * Math.min(v, 100) / 100), height: 6, rx: 3, fill: col, class: 'meter' }, g);
      txt(g, pw / 2 - 10, py + 4, typeof d.v === 'number' ? d.v + '%' : d.v, 'pill-t', 'end');
      py -= 27;
    }
    if (d.p) {
      const pw = d.p.length * 6.6 + 18;
      el('rect', { x: -pw / 2, y: py - 11, width: pw, height: 22, rx: 11, class: 'pill' }, g);
      txt(g, 0, py + 4, d.p, 'pill-t');
    }
    if (d.badge) {
      const bw = d.badge.length * 6.6 + 14;
      el('rect', { x: w / 2 - bw + 6, y: y0 - 9, width: bw, height: 18, rx: 9, fill: d.s === 'bad' ? 'var(--bad)' : 'var(--acc)' }, g);
      const t = txt(g, w / 2 - bw / 2 + 6, y0 + 4, d.badge, 'pill-t'); t.style.fill = '#06131a'; t.style.fontWeight = 700;
    }
  }

  drawClass(g, d, w, h) {
    const x0 = -w / 2, y0 = -h / 2, st = classStereo(d), fs = d.fs || [], ms = d.ms || [];
    el('rect', { x: x0 + 4, y: y0 + 6, width: w, height: h, rx: 6, fill: 'rgba(0,0,0,.18)' }, g);
    el('rect', { x: x0, y: y0, width: w, height: h, rx: 6, class: 'n-box' }, g);
    el('rect', { x: x0 + 1, y: y0 + 1, width: w - 2, height: 4, rx: 2, class: 'n-top' }, g);
    let y = y0 + 18;
    if (st) { const t = txt(g, 0, y, st, 'n-sub'); t.style.fontStyle = 'italic'; y += 13; }
    const nm = txt(g, 0, y, d.l || 'Class', 'n-label'); if (/interface|abstract/.test(st)) nm.style.fontStyle = 'italic';
    y += 9;
    const line = yy => el('line', { x1: x0, y1: yy, x2: x0 + w, y2: yy, stroke: 'var(--line2)', 'stroke-width': 1 }, g);
    line(y); y += 14;
    (fs.length ? fs : ['']).forEach(f => { txt(g, x0 + 9, y, f, 'n-sub', 'start'); y += 14; });
    line(y - 9); y += 4;
    (ms.length ? ms : ['']).forEach(m => { txt(g, x0 + 9, y, m, 'n-sub', 'start'); y += 14; });
    if (d.badge) {
      const bw = d.badge.length * 6.6 + 14;
      el('rect', { x: w / 2 - bw + 6, y: y0 - 9, width: bw, height: 18, rx: 9, fill: d.s === 'bad' ? 'var(--bad)' : 'var(--acc)' }, g);
      const t = txt(g, w / 2 - bw / 2 + 6, y0 + 4, d.badge, 'pill-t'); t.style.fill = '#06131a'; t.style.fontWeight = 700;
    }
  }

  drawChips(g, d, w, h) {
    const { pos } = chipsLayout(d);
    const hl = new Set(d.hl || []), bad = new Set(d.bad || []), dim = new Set(d.dim || []);
    if (d.l) txt(g, -w / 2, -h / 2 - 8, d.l, 'n-sub', 'start');
    (d.c || []).forEach((c, i) => {
      const [x, y, cw] = pos[i];
      let col = d.mono ? 'var(--line2)' : CHIPC[i % CHIPC.length];
      if (hl.has(i)) col = 'var(--good)'; if (bad.has(i)) col = 'var(--bad)';
      const cur = d.cur === i, cg = el('g', { opacity: d.upto !== undefined && i > d.upto ? .13 : dim.has(i) ? .3 : 1, class: cur ? 'chip-cur' : null }, g);
      el('rect', { x: -w / 2 + x, y: -h / 2 + y, width: cw, height: 24, rx: 6, class: 'chip', fill: `color-mix(in srgb, ${col} 18%, var(--node))`, stroke: col }, cg);
      txt(cg, -w / 2 + x + cw / 2, -h / 2 + y + 16, c, 'chip-t');
    });
  }

  drawText(g, d, w, h) {
    const lines = wrap(d.t || '', Math.floor((w - 22) / 6.9));
    const cls = d.s === 'bad' ? 'var(--bad)' : d.s === 'good' ? 'var(--good)' : d.s === 'acc2' ? 'var(--acc2)' : null;
    el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 10, class: 'bubble', stroke: cls || undefined }, g);
    if (d.l) {
      const lw = d.l.length * 6.6 + 14;
      el('rect', { x: -w / 2 + 10, y: -h / 2 - 9, width: lw, height: 18, rx: 6, fill: cls || 'var(--chip)' }, g);
      const t = txt(g, -w / 2 + 10 + lw / 2, -h / 2 + 4, d.l, 'pill-t'); if (cls) { t.style.fill = '#06131a'; t.style.fontWeight = 700; }
    }
    lines.forEach((ln, i) => txt(g, -w / 2 + 11, -h / 2 + 22 + i * 16, ln, 'bubble-t', 'start'));
  }

  drawPlot(g, d, w, h) {
    el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 10, class: 'plot-bg' }, g);
    if (d.l) txt(g, -w / 2 + 10, -h / 2 - 8, d.l, 'n-sub', 'start');
    const X = v => -w / 2 + 14 + (w - 28) * v / 100, Y = v => h / 2 - 14 - (h - 28) * v / 100;
    if (d.ring) el('circle', { cx: X(d.ring[0]), cy: Y(d.ring[1]), r: d.ring[2] * (w - 28) / 100, fill: 'var(--acc2-bg)', stroke: 'var(--acc2)', 'stroke-dasharray': '4 4' }, g);
    for (const [px, py, lab, c] of d.pts || []) {
      const col = c === 'q' ? 'var(--acc2)' : c === 'hl' ? 'var(--good)' : c === 'bad' ? 'var(--bad)' : c === 'b' ? '#60a5fa' : c === 'y' ? 'var(--warn)' : 'var(--muted)';
      el('circle', { cx: X(px), cy: Y(py), r: c === 'q' ? 7 : 5.5, fill: col, class: 'pt' }, g);
      if (lab) txt(g, X(px) + 9, Y(py) + 4, lab, 'pt-l', 'start');
    }
  }
}
