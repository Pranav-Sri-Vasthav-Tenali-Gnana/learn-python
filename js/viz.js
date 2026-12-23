// Step-through visualizer: runs code under a tracer and draws frames (names) and objects with arrows,
// one step per executed line, so references, mutation, closures, recursion and instances become visible.
import { boot, trace, onStatus } from './pyrun.js';
import { pyhl } from './pyhl.js';
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export const PRESETS = [
  ['Names & objects', `a = [1, 2, 3]\nb = a          # b is another name for the SAME list\nc = list(a)    # c is a NEW list with equal contents\nb.append(4)\nprint(a, c)\nx = 10\ny = x\ny += 1         # ints are immutable: y now names a new object\nprint(x, y)`],
  ['Mutable default trap', `def add(item, items=[]):\n    items.append(item)\n    return items\n\nfirst = add("a")\nsecond = add("b")\nprint(first is second, second)`],
  ['Closure cells', `def make_counter():\n    count = 0\n    def inc():\n        nonlocal count\n        count += 1\n        return count\n    return inc\n\nc1 = make_counter()\nc1()\nc1()\nc2 = make_counter()\nc2()`],
  ['Recursion frames', `def fact(n):\n    if n <= 1:\n        return 1\n    return n * fact(n - 1)\n\nresult = fact(4)\nprint(result)`],
  ['Instances & class attrs', `class Dog:\n    species = "canis"          # class attribute, shared\n    def __init__(self, name):\n        self.name = name       # instance attribute\n        self.tricks = []\n\n    def learn(self, trick):\n        self.tricks.append(trick)\n\nrex = Dog("Rex")\nfido = Dog("Fido")\nrex.learn("sit")\nfido.species = "wolf"        # creates an INSTANCE attribute that shadows\nprint(rex.species, fido.species)`],
  ['Decorator wrapping', `def shout(fn):\n    def wrapper(*args):\n        return fn(*args).upper()\n    return wrapper\n\n@shout\ndef greet(name):\n    return "hi " + name\n\nmsg = greet("ada")\nprint(msg)`],
  ['Generator pausing', `def countdown(n):\n    while n > 0:\n        yield n\n        n -= 1\n\ng = countdown(3)\nfirst = next(g)\nsecond = next(g)\nrest = list(g)\nprint(first, second, rest)`],
  ['Shallow vs deep copy', `import copy\ngrid = [[0, 0], [0, 0]]\nshallow = copy.copy(grid)\ndeep = copy.deepcopy(grid)\nshallow[0][0] = 9\nprint(grid, deep)`],
];

export function renderViz(view) {
  view.innerHTML = `<div class="page wide"><h1 style="font-size:30px">Visualizer</h1>
    <p class="note">Tip: press <b>⛶ Maximize</b> for a full-screen view (editable code on the left, diagram on the right; drag the divider to resize). <b>Ctrl+Enter</b> re-visualizes, <b>Esc</b> exits.</p>
    <p class="note">Run code one line at a time and watch the <b>frames</b> (names) and the <b>objects</b> they point to. Arrows are references: two arrows into one box means two names for the same object. Up to 500 steps; async code is not supported here (use the Playground).</p>
    <div class="vz" id="vz"><div class="card ctl">
      <div class="vzbar"><label>CODE</label><button class="btn" id="vmax" title="Full-screen: code left, diagram right (Esc to exit)">⛶ Maximize</button></div>
      <div class="vpre"><label>EXAMPLES</label><div id="pre" style="display:flex;flex-wrap:wrap;gap:6px">${PRESETS.map(([t], i) => `<button class="btn" data-i="${i}">${esc(t)}</button>`).join('')}</div></div>
      <div class="ved" id="ved"><div class="ved-gut"><div id="vgut"></div></div><div class="ved-main"><div class="ved-hl"><div id="vhl"></div></div><pre class="ved-sx" id="vsx" aria-hidden="true"></pre><textarea id="vcode" wrap="off" spellcheck="false" autocapitalize="off" autocomplete="off" data-gramm="false" data-gramm_editor="false" data-enable-grammarly="false" aria-label="code to visualize (editable)"></textarea></div></div>
      <button class="btn primary" id="go" title="Ctrl+Enter">👁 Visualize</button>
      <div id="vstatus" class="note"></div>
      <div class="vctl"><button class="btn" id="first">⏮</button><button class="btn" id="prev">← Back</button><input type="range" id="slider" min="0" value="0" aria-label="step"><button class="btn primary" id="next">Next →</button><button class="btn" id="last">⏭</button></div>
      <div class="note" id="stepinfo"></div>
      <label>PRINTED OUTPUT</label><pre class="pyout" id="vout" style="min-height:40px"></pre></div><div class="vsplit" id="vsplit" title="Drag to resize"></div>
    <div class="card vstage" id="stage"><div class="vcols"><div><h4 class="note">FRAMES</h4><div id="frames"></div></div><div><h4 class="note">OBJECTS</h4><div id="heap"></div></div></div><svg id="arrows"></svg></div></div></div>`;
  const $ = s => view.querySelector(s);
  const code = $('#vcode');
  code.value = sessionStorage.getItem('dunder:viz') || PRESETS[0][1];
  onStatus(t => { const el = view.querySelector('#vstatus'); if (el) el.textContent = t; });
  boot().catch(() => {});
  let T = null, i = 0, mark = null;   // mark = { cur, prev, ret }: line numbers highlighted inside the editor
  // One editor: a transparent textarea over a layer of line backgrounds and a line-number gutter, scrolled together.
  const gut = $('#vgut'), hl = $('#vhl'), sx = $('#vsx');
  const sync = () => { gut.style.transform = hl.style.transform = `translateY(${-code.scrollTop}px)`; sx.style.transform = `translate(${-code.scrollLeft}px, ${-code.scrollTop}px)`; };
  const paint = () => {
    const n = code.value.split('\n').length, cls = k => !mark ? '' : k === mark.cur ? (mark.ret ? 'ret' : 'cur') : k === mark.prev ? 'prev' : '';
    let g = '', h = '';
    for (let k = 1; k <= n; k++) { const c = cls(k); g += `<div class="${c}">${k}</div>`; h += `<div class="${c}"></div>`; }
    gut.innerHTML = g; hl.innerHTML = h; sx.innerHTML = pyhl(code.value) + '\n'; sync();
  };
  const reveal = line => {
    const lh = 20, top = (line - 1) * lh, h = code.clientHeight;
    if (top < code.scrollTop + lh || top > code.scrollTop + h - 2 * lh) code.scrollTop = Math.max(0, top - h / 3);
    sync();
  };
  code.addEventListener('scroll', sync);
  code.addEventListener('input', () => {
    if (mark) { mark = null; $('#vstatus').innerHTML = '<span style="color:var(--warn)">Code edited. Press 👁 Visualize (Ctrl+Enter) to trace it again.</span>'; }
    paint();
  });

  const val = v => v.ref ? `<span class="vref" data-ref="${v.ref}">●</span>` : `<span class="vval">${esc(v.v)}</span>`;
  const objBox = (key, o) => {
    if (!o) return '';
    let body = '';
    if (o.k === 'seq') body = `<div class="vseq">${o.items.map((x, j) => `<div><small>${j}</small>${val(x)}</div>`).join('')}${o.more ? `<div><small>…</small>+${o.more}</div>` : ''}${o.items.length ? '' : '<div><small>&nbsp;</small>empty</div>'}</div>`;
    else if (o.k === 'map') body = `<table class="vmap">${o.items.map(([a, b]) => `<tr><td>${val(a)}</td><td>${val(b)}</td></tr>`).join('') || '<tr><td>empty</td></tr>'}</table>`;
    else if (o.k === 'obj' || o.k === 'cls') body = `<table class="vmap">${o.items.map(([a, b]) => `<tr><td>${esc(a)}</td><td>${val(b)}</td></tr>`).join('') || '<tr><td class="note">no attributes</td></tr>'}</table>`;
    else if (o.k === 'fn') body = `<div class="vfn">${esc(o.name)}(${esc(o.params.join(', '))})</div>${o.cells.length ? `<table class="vmap"><tr><td colspan="2" class="note">closure cells</td></tr>${o.cells.map(([a, b]) => `<tr><td>${esc(a)}</td><td>${val(b)}</td></tr>`).join('')}</table>` : ''}`;
    else if (o.k === 'gen') body = `<div class="vfn">${esc(o.name)}() · ${o.state}${o.line ? ` at line ${o.line}` : ''}</div>`;
    else body = `<div class="vfn">${esc(o.repr)}</div>`;
    const title = o.k === 'cls' ? `class ${esc(o.name)}${o.bases?.length ? `(${o.bases.map(esc).join(', ')})` : ''}` : esc(o.t);
    return `<div class="vobj vk-${o.k}" data-obj="${key}"><div class="vt">${title}</div>${body}</div>`;
  };
  const draw = () => {
    if (!T || !T.steps.length) return;
    const s = T.steps[i], prevLine = i ? T.steps[i - 1].line : null;
    mark = { cur: s.line, prev: prevLine, ret: s.ev !== 'line' }; paint(); if (s.line) reveal(s.line);
    $('#slider').value = i;
    $('#stepinfo').innerHTML = `Step ${i + 1} of ${T.steps.length} · ${s.ev === 'line' ? `<b style="color:var(--good)">green</b> = line about to run` : s.ev === 'return' ? `<b style="color:var(--acc2)">returning</b> ${s.ret ? (s.ret.v ?? 'an object') : ''}` : `<b style="color:var(--bad)">exception</b> ${esc(s.exc)}`}`;
    $('#vout').textContent = s.out;
    $('#frames').innerHTML = s.frames.map((f, k) => `<div class="vframe ${k === s.frames.length - 1 ? 'vtop' : ''}"><div class="vt">${esc(f.name)}</div><table class="vmap">${f.vars.map(([n, v]) => `<tr><td>${esc(n)}</td><td>${val(v)}</td></tr>`).join('') || '<tr><td class="note">(no names yet)</td></tr>'}${s.ev === 'return' && k === s.frames.length - 1 && s.ret ? `<tr><td style="color:var(--acc2)">return</td><td>${val(s.ret)}</td></tr>` : ''}</table></div>`).join('');
    $('#heap').innerHTML = Object.entries(s.heap).map(([k, o]) => objBox(k, o)).join('') || '<p class="note">No objects yet (small numbers and short strings are shown inline).</p>';
    arrows();
  };
  const arrows = () => {
    const st = $('#stage'), svg = $('#arrows'); if (!st || !svg) return;   // a resize after leaving the page
    const box = st.getBoundingClientRect();
    svg.setAttribute('width', 0); svg.setAttribute('height', 0);
    svg.setAttribute('width', st.scrollWidth); svg.setAttribute('height', st.scrollHeight);
    let paths = '<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10z" fill="var(--acc)"/></marker></defs>';
    st.querySelectorAll('.vref').forEach(dot => {
      const tgt = st.querySelector(`[data-obj="${dot.dataset.ref}"]`); if (!tgt) return;
      const a = dot.getBoundingClientRect(), b = tgt.getBoundingClientRect();
      const x1 = a.left + a.width / 2 - box.left + st.scrollLeft, y1 = a.top + a.height / 2 - box.top + st.scrollTop;
      const toLeft = b.left - box.left + st.scrollLeft, x2 = (a.left < b.left ? toLeft : b.right - box.left + st.scrollLeft) - 2, y2 = b.top - box.top + st.scrollTop + 14;
      const dx = Math.max(40, Math.abs(x2 - x1) / 2) * (x2 >= x1 ? 1 : -1);
      paths += `<path d="M${x1},${y1} C${x1 + dx},${y1} ${x2 - dx},${y2} ${x2},${y2}" fill="none" stroke="var(--acc)" stroke-width="1.6" marker-end="url(#ah)" opacity=".85"/>`;
    });
    svg.innerHTML = paths;
  };
  const go = async () => {
    mark = null; paint();
    $('#go').disabled = true; $('#vstatus').textContent = 'Tracing…';
    sessionStorage.setItem('dunder:viz', code.value);
    const r = await trace(code.value);
    $('#go').disabled = false;
    if (!r.ok) { $('#vstatus').textContent = r.error; return; }
    T = JSON.parse(r.trace); i = 0;
    $('#slider').max = Math.max(0, T.steps.length - 1);
    const asyncCode = /'await' outside/.test(T.error || '');
    $('#vstatus').innerHTML = asyncCode ? '<span style="color:var(--warn)">Async code (top-level await) cannot be stepped through here. Run it in the <a href="#/playground" style="color:var(--acc)">Playground</a> instead.</span>' : T.error ? `<span style="color:var(--bad)">Stopped with ${esc(T.error)}</span> (step through to see where)` : `${T.steps.length} steps recorded.`;
    if (!T.steps.length) { $('#frames').innerHTML = ''; $('#heap').innerHTML = ''; $('#vout').textContent = T.out; return; }
    draw();
  };
  $('#go').onclick = go;
  paint();
  $('#pre').onclick = e => { const b = e.target.closest('button'); if (b) { code.value = PRESETS[+b.dataset.i][1]; go(); } };
  $('#next').onclick = () => { if (T && i < T.steps.length - 1) { i++; draw(); } };
  $('#prev').onclick = () => { if (T && i > 0) { i--; draw(); } };
  $('#first').onclick = () => { if (T) { i = 0; draw(); } };
  $('#last').onclick = () => { if (T) { i = T.steps.length - 1; draw(); } };
  $('#slider').oninput = e => { if (T) { i = +e.target.value; draw(); } };
  // Full-screen "focus" mode: code column on the left (editable), diagram on the right, draggable divider.
  const vz = $('#vz');
  const setMax = on => {
    vz.classList.toggle('max', on); document.body.classList.toggle('vz-open', on);
    $('#vmax').textContent = on ? '✕ Exit full screen' : '⛶ Maximize';
    localStorage.setItem('dunder:vizmax', on ? '1' : '');
    requestAnimationFrame(() => T && arrows());
  };
  $('#vmax').onclick = () => setMax(!vz.classList.contains('max'));
  const w = +localStorage.getItem('dunder:vizw'); if (w) vz.style.setProperty('--vzl', w + '%');
  $('#vsplit').onpointerdown = e => {
    e.preventDefault(); const sp = e.target; sp.setPointerCapture(e.pointerId);
    sp.onpointermove = ev => { const pct = Math.min(60, Math.max(14, ev.clientX / window.innerWidth * 100)); vz.style.setProperty('--vzl', pct.toFixed(1) + '%'); localStorage.setItem('dunder:vizw', pct.toFixed(1)); T && arrows(); };
    sp.onpointerup = () => { sp.onpointermove = null; };
  };
  code.addEventListener('keydown', e => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); go(); }
    else if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); code.setRangeText('    ', code.selectionStart, code.selectionEnd, 'end'); code.dispatchEvent(new Event('input')); }
  });
  view.onkeydown = null;
  const onKey = e => {
    if (!vz.isConnected) return;
    if (e.key === 'Escape' && vz.classList.contains('max')) { setMax(false); return; }
    if (e.target === code || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); $('#next').click(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); $('#prev').click(); }
  };
  document.addEventListener('keydown', onKey);
  window.addEventListener('hashchange', function off() { document.body.classList.remove('vz-open'); document.removeEventListener('keydown', onKey); window.removeEventListener('hashchange', off); });
  if (localStorage.getItem('dunder:vizmax')) setMax(true);
  window.addEventListener('resize', () => T && arrows());
  go();
}
