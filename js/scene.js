// SVG scene renderer: nodes persist between steps and animate to new states; flows are redrawn.
const NS = 'http://www.w3.org/2000/svg';
export const W = 1000, H = 520;

const ICONS = {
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

function size(n) {
  switch (n.k) {
    case 'user': return [n.w || 130, n.h || 70];
    case 'chips': return [n.w || 420, n.h || chipsLayout(n).h];
    case 'text': { const w = n.w || 260; return [w, n.h || wrap(n.t || '', Math.floor((w - 22) / 6.9)).length * 16 + 22]; }
    case 'plot': return [n.w || 260, n.h || 200];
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
  constructor(svg) {
    this.svg = svg;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.classList.add('scene');
    const defs = el('defs', {}, svg);
    const pat = el('pattern', { id: 'dots', width: 22, height: 22, patternUnits: 'userSpaceOnUse' }, defs);
    el('circle', { cx: 1, cy: 1, r: 1.1, fill: 'var(--grid)' }, pat);
    el('rect', { width: W, height: H, fill: 'url(#dots)' }, svg);
    this.edgeLayer = el('g', {}, svg);
    this.nodeLayer = el('g', {}, svg);
    this.nodes = {};
    this.uid = 0;
  }

  render(defs, state, instant = false) {
    this.svg.classList.toggle('notrans', instant);
    const shown = new Set(state.show || Object.keys(defs));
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
      g.style.opacity = '';
      const key = JSON.stringify(d);
      if (g._key !== key) { this.drawNode(g, d); g._key = key; }
      g.setAttribute('class', `n-g ${d.s || ''} ${vis ? '' : 'hid'}`);
      if (instant) g.style.transition = 'none'; else g.style.transition = '';
      g.style.transform = `translate(${d.x}px,${d.y}px) scale(${vis ? 1 : .85})`;
      g._d = d;
    }
    if (instant) void this.svg.getBoundingClientRect();
    // flows
    this.edgeLayer.innerHTML = '';
    for (const f of state.f || []) {
      const [a, b, kind = 'good', label] = f;
      const A = this.nodes[a]?._d, B = this.nodes[b]?._d;
      if (!A || !B || !shown.has(a) || !shown.has(b)) continue;
      this.drawEdge(A, B, kind, label);
    }
  }

  // Reuse the step's nodes. Expand the two current roles and leave room for
  // the value in transit. The lower memory picture and code remain in place.
  trace(frames, step, paused, counter, lessonId) {
    cancelAnimationFrame(this.raf);
    this.tracePaused = paused;
    if (!frames?.length) return;
    const boxes = Object.entries(this.nodes).filter(([,g]) => !g._d.k);
    const active = boxes.filter(([k]) => ['good', 'bad'].includes(step.o[k]?.s));
    const pair = active.length ? active : boxes;
    let index = 0, elapsed = 0, last = performance.now();
    const render = () => {
      const [from, value, to, a, b] = frames[index];
      const inspect = !step.flow && !['iterator-protocol','names-objects','list-internals','tuples-namedtuples','slicing'].includes(lessonId);
      const left = boxes[a] || pair.find(([,g]) => g._d.l === from) || pair[0];
      const right = boxes[b] || pair.find(x => x !== left) || boxes.find(x => x !== left);
      counter.textContent = step.n + '  ·  ' + (index + 1) + ' / ' + frames.length;
      this.edgeLayer.replaceChildren();
      for (const [,g] of boxes) {
        g._key = null;
        g.style.opacity = '';
        g.style.transition = 'none';
        g.setAttribute('class', 'n-g hid');
      }
      const roles = [
        [left, 194, from, inspect ? 'SOURCE' : 'INPUT'],
        [right, 806, to, inspect ? 'OBSERVATION' : 'RESULT']
      ];
      const failed = /Error\b|failure|timeout/.test(to) || value === 'raises';
      for (const [[,g], x, content, label] of roles) {
        const target = x > 500;
        // A self transition uses a before/after view of the same role.
        const group = target && left === right ? el('g', {}, this.edgeLayer) : g;
        group.replaceChildren();
        group.setAttribute('class', 'n-g ' + (target ? (failed ? 'bad' : 'good') : 'acc2'));
        group.style.transform = 'translate(' + x + 'px,120px)';
        const lines = wrap(content, 29).flatMap(t => t.match(/.{1,30}/gu) || ['']);
        const height = Math.max(96, Math.min(180, lines.length * 20 + 52));
        el('rect', {x:-170, y:-height/2, width:340, height, rx:15, class:'n-box'}, group);
        const title = a !== undefined ? g._d.l : label;
        txt(group, 0, -height/2 + 25, title, 'trace-label');
        const font = Math.min(17, (height-42) / lines.length - 1);
        lines.forEach((line,j) => {
          const t = txt(group, 0, 20 + (j-(lines.length-1)/2)*(font+2), line, 'trace-text');
          t.style.fontSize = font + 'px';
        });
      }
      const col = failed ? 'var(--bad)' : 'var(--acc)';
      const layer = this.edgeLayer;
      // Retain intermediate values so the current change has visible context.
      if (step.flow && this.nodes.mem && step.tag !== 'RECAP') {
        const mem = this.nodes.mem;
        mem._key = null;
        this.drawNode(mem, { ...mem._d, l: step.n,
          c: frames.map(([,,result], i) => (i + 1) + '  ' + (i <= index ? result : '·')),
          hl: [index], dim: frames.map((_, i) => i).slice(index + 1) });
      }
      // Use the memory area for the cursor and visited slots, not a second panel.
      const reverse = lessonId === 'slicing' && ['Missing frames','Backward defaults','Stride direction'].includes(step.n);
      const loop = lessonId === 'iterator-protocol' && ['One protocol','for, expanded'].includes(step.n);
      if (reverse || loop) {
        const row = loop ? ['1','2'] : Array.from('ABCDE');
        const visits = loop ? [0,1].slice(0,index) :
          step.n === 'Missing frames' ? [] :
          step.n === 'Stride direction' ? [4,2].slice(0,index+1) : [4,3,2,1,0].slice(0,index+1);
        const current = loop && index === 3 ? -1 : visits.at(-1);
        const blocked = step.n === 'Missing frames' || (step.n === 'Stride direction' && index === 2);
        row.forEach((item,j) => {
          const x = 500 + (j-(row.length-1)/2)*102;
          const stop = blocked && j === (step.n === 'Missing frames' ? 4 : 0);
          const color = stop ? 'var(--bad)' : visits.includes(j) ? 'var(--acc)' : 'var(--line2)';
          el('rect',{x:x-40,y:206,width:80,height:42,rx:8,fill:visits.includes(j)?'var(--acc-bg)':'var(--node)',stroke:color,'stroke-width':2},layer);
          txt(layer,x,233,item,'trace-text');
          txt(layer,x,269,stop ? 'STOP' : j===current && !blocked ? '▲ '+j : j,'trace-label');
        });
      }
      el('path', {d:'M364 120H634 M624 113L634 120L624 127',stroke:col,'stroke-width':3,fill:'none'}, layer);
      const packet = el('g', {}, layer);
      const width = Math.min(240, Math.max(44, value.length * 10 + 24));
      el('rect', {x:-width/2,y:-18,width,height:36,rx:18,fill:col},packet);
      const t = txt(packet,0,6,value,'trace-payload');
      if (value.length > 21) t.style.fontSize = Math.max(8, 350/value.length) + 'px';
      const dest = left === right ? layer.firstChild : right[1];
      const lane = 264 - width;
      const track = progress => {
        const t = Math.min(1, Math.max(0, (progress-.08)/.62));
        const x = 367 + width/2 + lane * t*t*(3-2*t);
        packet.setAttribute('transform','translate(' + x + ',120)');
        dest.style.opacity = this.tracePaused || progress > .63 ? '1' : '.36';
      };
      track(0);
      return track;
    };
    let track = render();
    this.advance = delta => {
      index = (index + delta + frames.length) % frames.length;
      elapsed = 0;
      track = render();
    };
    const tick = now => {
      if (!this.svg.isConnected) return;
      // Keep wall-clock pacing on low-refresh displays, including remote desktops.
      elapsed += Math.max(0, now-last);
      last = now;
      if (elapsed >= 3300) this.advance(1);
      track(elapsed / 3300);
      this.raf = requestAnimationFrame(tick);
    };
    this.pauseTrace = value => {
      cancelAnimationFrame(this.raf);
      this.tracePaused = value;
      last = performance.now();
      track(elapsed / 3300);
      if (!value) this.raf = requestAnimationFrame(tick);
    };
    this.pauseTrace(paused);
  }

  drawEdge(A, B, kind, label) {
    const [aw, ah] = size(A), [bw, bh] = size(B);
    const clip = (n, w, h, tx, ty) => {
      const dx = tx - n.x, dy = ty - n.y;
      const s = Math.min(Math.abs((w / 2 + 6) / (dx || 1e-6)), Math.abs((h / 2 + 6) / (dy || 1e-6)));
      return [n.x + dx * s, n.y + dy * s];
    };
    const [x1, y1] = clip(A, aw, ah, B.x, B.y), [x2, y2] = clip(B, bw, bh, A.x, A.y);
    const horiz = Math.abs(x2 - x1) > Math.abs(y2 - y1);
    const k = 0.45;
    const d = horiz
      ? `M${x1},${y1} C${x1 + (x2 - x1) * k},${y1} ${x2 - (x2 - x1) * k},${y2} ${x2},${y2}`
      : `M${x1},${y1} C${x1},${y1 + (y2 - y1) * k} ${x2},${y2 - (y2 - y1) * k} ${x2},${y2}`;
    const id = 'p' + (++this.uid);
    const g = el('g', { class: 'fadein' }, this.edgeLayer);
    el('path', { d, id, class: 'edge ' + kind }, g);
    if (kind !== 'dim') {
      const len = Math.hypot(x2 - x1, y2 - y1);
      const dur = Math.max(1.1, len / 170);
      for (let i = 0; i < 3; i++) {
        const c = el('circle', { r: 4, class: 'dotp ' + kind }, g);
        const am = el('animateMotion', { dur: dur + 's', repeatCount: 'indefinite', begin: (i * dur / 3) + 's' }, c);
        el('mpath', { href: '#' + id }, am);
      }
    }
    if (label) {
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      const w = label.length * 6.4 + 12;
      el('rect', { x: mx - w / 2, y: my - 9, width: w, height: 18, rx: 5, class: 'e-label-bg' }, g);
      txt(g, mx, my + 4, label, 'e-label');
    }
  }

  drawNode(g, d) {
    g.innerHTML = '';
    const [w, h] = size(d);
    const x0 = -w / 2, y0 = -h / 2;
    if (d.k === 'chips') return this.drawChips(g, d, w, h);
    if (d.k === 'text') return this.drawText(g, d, w, h);
    if (d.k === 'plot') return this.drawPlot(g, d, w, h);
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
    const lines = String(d.l || '').split('\n');
    const baseY = d.sub ? -3 - (lines.length - 1) * 7 : 5 - (lines.length - 1) * 7;
    lines.forEach((ln, i) => txt(g, tx, baseY + i * 15, ln, 'n-label', anchor));
    if (d.sub) txt(g, tx, baseY + lines.length * 15 - 1, d.sub, 'n-sub', anchor);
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

  drawChips(g, d, w, h) {
    const { pos } = chipsLayout(d);
    const hl = new Set(d.hl || []), bad = new Set(d.bad || []), dim = new Set(d.dim || []);
    if (d.l) txt(g, -w / 2, -h / 2 - 8, d.l, 'n-sub', 'start');
    (d.c || []).forEach((c, i) => {
      const [x, y, cw] = pos[i];
      let col = d.mono ? 'var(--line2)' : CHIPC[i % CHIPC.length];
      if (hl.has(i)) col = 'var(--good)'; if (bad.has(i)) col = 'var(--bad)';
      const cg = el('g', { opacity: dim.has(i) ? .3 : 1 }, g);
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
