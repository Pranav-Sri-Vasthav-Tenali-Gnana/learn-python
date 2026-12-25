// Plays a lesson step as a short looping animation: a list of beats (frames) over the scene.
// A frame: { cap: caption, t?: ms, o?: { node: overrides }, show/add/hide?: [ids], f?: flows, go?: [[from, to, label, kind], …] }
// Frames build on each other, like lesson steps; `go` sends a labelled value from one box to another.
// Hand-made scenes live in js/plays/<module>.js; every other step gets autoPlay(), built only from what the step itself says.
export function fold(base, frames, k) {
  const st = { show: base.show, n: { ...(base.n || {}) }, f: base.f || [] };
  for (let i = 0; i <= k; i++) {
    const s = frames[i];
    if (s.show) st.show = s.show;
    if (s.add) st.show = [...new Set([...st.show, ...s.add])];
    if (s.hide) st.show = st.show.filter(x => !s.hide.includes(x));
    for (const id in s.o || {}) st.n[id] = { ...(st.n[id] || {}), ...s.o[id] };
    if (s.f) st.f = s.f;
  }
  return st;
}
const time = (s, last) => (s.t || Math.max(1500, 700 + (s.cap || '').length * 38)) + (last ? 2200 : 0);

export class Player {
  static speed = +(globalThis.localStorage?.getItem('dunder:speed') || 1);
  constructor(scene, defs, base, frames, ui) { Object.assign(this, { scene, defs, base, frames, ui, k: 0, el: 0, tokens: [], paused: false, live: false }); }
  start(paused) {
    this.live = true; this.paused = !!paused;
    this.ui.segs.innerHTML = this.frames.length > 1 ? this.frames.map((_, i) => `<i title="Beat ${i + 1}"></i>`).join('') : '';
    this.seek(paused ? this.frames.length - 1 : 0); // paused: show the finished picture
    this.last = performance.now(); this.raf = requestAnimationFrame(this.tick);
  }
  tick = now => {
    if (!this.live) return;
    const dt = Math.min(100, Math.max(0, now - this.last)); this.last = now;
    if (!this.paused) {
      this.el += dt * Player.speed;
      const T = time(this.frames[this.k], this.k === this.frames.length - 1);
      this.place(this.el / Math.min(1300, T * .75));
      if (this.el >= T && this.frames.length > 1) this.seek(this.k + 1 < this.frames.length ? this.k + 1 : 0);
    }
    this.raf = requestAnimationFrame(this.tick);
  };
  place(q) {
    if (!this.tokens.length) return;
    this.tokens.forEach(t => t(Math.min(1, q)));
    if (q >= 1) { for (const [, b] of this.frames[this.k].go) this.scene.nodes[b]?.classList.add('hit'); this.tokens = []; }
  }
  seek(k) {
    if (!this.live) return;
    this.k = k = Math.max(0, Math.min(this.frames.length - 1, k)); this.el = 0;
    const s = this.frames[k];
    this.scene.clearTokens(); this.scene.render(this.defs, fold(this.base, this.frames, k));
    this.tokens = (s.go || []).map(g => this.scene.token(...g)); this.tokens.forEach(t => t(this.paused ? .5 : 0));
    this.ui.cap.textContent = s.cap || '';
    [...this.ui.segs.children].forEach((x, i) => { x.className = i < k ? 'on' : i === k ? 'cur' : ''; });
  }
  pause(p) { this.paused = p; }
  stop() { this.live = false; cancelAnimationFrame(this.raf); this.scene.clearTokens(); }
}

const plain = s => String(s ?? '').replace(/\*\*|`/g, '');
// Beats from the step’s own data, in the author’s order: messages travel one after the other, then the highlighted boxes
// light up, then the state row fills in chip by chip; the last beat is the finished picture with the key sentence.
export function autoPlay(L, s, st) {
  const shown = st.show, node = id => ({ ...L.nodes[id], ...(st.n[id] || {}) }), name = id => String(node(id).l || id).replace(/\n/g, ' ');
  const chips = shown.filter(id => node(id).k === 'chips' && node(id).c?.length && s.o?.[id]);
  const boxes = shown.filter(id => !node(id).k && ['good', 'bad', 'hot', 'acc2'].includes(node(id).s));
  const flows = (st.f || []).filter(f => shown.includes(f[0]) && shown.includes(f[1]));
  const clear = {}, done = new Set(), fr = [];
  for (const id of boxes) clear[id] = { s: '' };
  for (const id of chips) clear[id] = { upto: -1 };
  const lit = id => { if (!boxes.includes(id) || done.has(id)) return {}; done.add(id); return { [id]: { s: node(id).s } }; };
  for (const [a, b, kind = 'good', label] of flows) fr.push({ cap: `${name(a)} → ${name(b)}${label ? `: ${label}` : ''}`, t: 1900, go: [[a, b, label, kind === 'dim' ? 'acc2' : kind]], o: { ...lit(a), ...lit(b) } });
  for (const id of boxes) if (!done.has(id)) fr.push({ cap: name(id) + (node(id).sub ? `: ${node(id).sub}` : ''), t: 1100, o: lit(id) });
  for (const id of chips) node(id).c.forEach((c, i) => fr.push({ cap: plain(c).trim(), t: Math.max(850, 450 + String(c).length * 30), o: { [id]: { upto: i, cur: i } } }));
  if (fr.length) fr[0] = { ...fr[0], o: { ...clear, ...fr[0].o } };
  const end = {}, cap = plain(s.c?.[1] || s.h);
  for (const id of chips) end[id] = { upto: undefined, cur: undefined };
  fr.push({ cap, t: 2600 + cap.length * 30, o: end });
  return fr;
}
